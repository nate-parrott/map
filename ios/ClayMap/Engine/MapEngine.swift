// Owns the renderer and the camera; gestures, flights and data feeds all go through here.
import Metal
import QuartzCore
import UIKit

@MainActor final class MapEngine {
    let renderer: Renderer
    let device: MTLDevice
    var camera = Camera()
    var onCamera: (Camera) -> Void = { _ in }
    let skies = Skies()
    let feeds: LiveFeeds
    // ---- motion. `raw` may be past a limit; `camera` is what shows (see Camera.softened)
    private var raw = Camera()
    private var touch: (ground: V2, at: CGPoint)?
    private var zoom = Spring(15, response: 0.11), bearing = Spring(0, response: 0.13), tilt = Spring(0, response: 0.13)
    /// the screen point zooming and turning happen around, and the ground under it
    private var pivot: (ground: V2, at: CGPoint)?
    private var coast = V2(0, 0), zoomCoast = 0.0, turnCoast = 0.0
    private var edgeX: Spring?, edgeY: Spring?
    private var flight: (path: FlightPath, progress: Spring, b0: Double, db: Double, t0: Double, dt: Double)?
    /// keeps this vehicle in view until the map is touched
    var following: String?
    var focus = 0.0
    private(set) var moving = false
    /// points covered by the sheet at the bottom
    var bottomInset = 0.0

    static func load(scale: Double) async throws -> MapEngine {
        guard let device = MTLCreateSystemDefaultDevice() else { throw BadData(what: "Metal is not available") }
        let (manifest, version, models) = try await Task.detached(priority: .userInitiated) { () -> (MapManifest, Int, Data) in
            struct V: Decodable { let version: Int }
            let raw = try Data(contentsOf: Assets.tiles.appendingPathComponent("map.json"))
            return (try JSONDecoder().decode(MapManifest.self, from: raw), try JSONDecoder().decode(V.self, from: raw).version, try gunzip(Data(contentsOf: Assets.tiles.appendingPathComponent("models.bin"))))
        }.value
        return try MapEngine(device: device, manifest: manifest, version: version, models: models, scale: scale)
    }
    private init(device: MTLDevice, manifest: MapManifest, version: Int, models: Data, scale: Double) throws {
        self.device = device
        renderer = try Renderer(device: device, manifest: manifest, version: version, models: models, scale: scale, format: .bgra8Unorm, quality: Quality())
        feeds = LiveFeeds()
        let roots = renderer.tiles.roots, n = exp2(Double(manifest.minLevel)), inset = 1.2
        camera.x0 = (Double(roots.map(\.x).min() ?? 0) + inset) / n; camera.x1 = (Double(roots.map(\.x).max() ?? 0) + 1 - inset) / n
        camera.y0 = (Double(roots.map(\.y).min() ?? 0) + inset) / n; camera.y1 = (Double(roots.map(\.y).max() ?? 0) + 1 - inset) / n
        camera.x = manifest.center[0]; camera.y = manifest.center[1]; camera.zoom = 15
        raw = camera
        feeds.onTrips = { [weak self] in self?.renderer.life.trips = $0 }
        feeds.onVehicles = { [weak self] in self?.renderer.life.vehicles = $0 }
        skies.apply(to: &renderer.env)
    }

    // ---- camera
    private func present() { raw.width = camera.width; raw.height = camera.height; let c = raw.softened; if c != camera { camera = c; onCamera(c) } }
    func resize(_ s: CGSize) { camera.width = max(1, s.width); camera.height = max(1, s.height); raw.width = camera.width; raw.height = camera.height }
    /// Jumps straight to a view (restoring, bindings).
    func set(_ c: Camera) { stop(); raw = c; raw.width = camera.width; raw.height = camera.height; raw.clampCenter(); rest(); camera = raw; onCamera(camera) }
    /// Springs start from wherever the map is now, at rest.
    private func rest() { zoom = Spring(raw.zoom, response: 0.11); bearing = Spring(raw.bearing, response: 0.13); tilt = Spring(raw.tilt, response: 0.13) }
    /// Catches the map: whatever it was doing ends here, exactly as it looks.
    func stop() {
        flight = nil; coast = .zero; zoomCoast = 0; turnCoast = 0; edgeX = nil; edgeY = nil; pivot = nil; following = nil
        rest()
    }

    /// The view before edges soften it: what fingers push against.
    var held: Camera { raw }
    // Fingers. `began` again whenever one lands or lifts: the ground is re-taken under those that remain.
    func grab(_ p: CGPoint) { edgeX = nil; edgeY = nil; coast = .zero; touch = (raw.mercator(p.x, p.y), p); pivot = nil; zoom.target = zoom.value; bearing.target = bearing.value; tilt.target = tilt.value }
    /// Moves what is held to `p`, and eases toward a new zoom, bearing and tilt around it.
    func drag(to p: CGPoint, zoom z: Double? = nil, bearing b: Double? = nil, tilt t: Double? = nil) {
        touch?.at = p
        if let z { zoom.target = clamp(z, raw.minZoom - 2, raw.maxZoom + 2) }
        if let b { bearing.target = b }
        if let t { tilt.target = clamp(t, -60, 40) }
        hold()
    }
    private func hold() { if let h = touch { raw.anchor(h.ground, h.at.x, h.at.y) }; present() }
    /// Lets go with momentum: points, zoom levels and degrees per second.
    func release(_ v: CGPoint, zoom zv: Double = 0, turn: Double = 0, at p: CGPoint) {
        touch = nil
        pivot = (raw.mercator(p.x, p.y), p)
        zoomCoast = clamp(zv, -9, 9); turnCoast = clamp(turn, -260, 260)
        zoom.target = zoom.value; bearing.target = bearing.value; tilt.target = clamp(tilt.value, -40, 20)
        coast = hypot(v.x, v.y) > 40 ? V2(clamp(v.x, -5200, 5200), clamp(v.y, -5200, 5200)) : .zero
    }
    /// A step of zoom around a point (double tap, two-finger tap).
    func ease(zoom dz: Double, at p: CGPoint) {
        flight = nil; following = nil; coast = .zero; zoomCoast = 0
        pivot = (raw.mercator(p.x, p.y), p)
        zoom.response = 0.42
        zoom.target = clamp(zoom.target + dz, raw.minZoom, raw.maxZoom)
    }
    /// Scroll wheels and trackpads.
    func scroll(_ d: CGPoint, at p: CGPoint) { let m = raw.mercator(p.x, p.y); raw.anchor(m, p.x + d.x, p.y + d.y); present() }

    /// Glides somewhere; the place lands in the middle of what the sheet leaves visible.
    func fly(x: Double, y: Double, zoom z: Double, bearing b: Double? = nil) {
        stop()
        var to = raw
        to.zoom = clamp(z, raw.minZoom, raw.maxZoom); to.x = x; to.y = y
        if let b { to.bearing = b; to.tilt = 0 }
        let m = to.mercator(to.width / 2, to.height / 2 - bottomInset / 2)
        to.x += x - m.x; to.y += y - m.y
        to.clampCenter()
        let path = FlightPath(from: raw, to: to)
        var p = Spring(0, response: 0.55 + min(1.5, path.length * 0.28)); p.target = 1
        flight = (path, p, raw.bearing, b == nil ? 0 : turn(from: raw.bearing, to: to.bearing), raw.tilt, to.tilt - raw.tilt)
    }
    private func turn(from a: Double, to b: Double) -> Double { let d = (b - a).truncatingRemainder(dividingBy: 360); return d > 180 ? d - 360 : d < -180 ? d + 360 : d }
    func frame(_ pts: [V2]) {
        guard let x0 = pts.map(\.x).min(), let x1 = pts.map(\.x).max(), let y0 = pts.map(\.y).min(), let y1 = pts.map(\.y).max() else { return }
        let room = max(160, camera.height - bottomInset - 150), z = min(log2((camera.width - 80) / max(1e-9, x1 - x0) / 512), log2(room / max(1e-9, (y1 - y0) * 0.8) / 512))
        fly(x: (x0 + x1) / 2, y: (y0 + y1) / 2, zoom: min(16.5, z), bearing: 0)
    }
    func faceNorth() {
        pivot = nil; turnCoast = 0
        bearing.response = 0.45; bearing.target = bearing.value + turn(from: bearing.value, to: 0)
        tilt.response = 0.45; tilt.target = 0
        let c = CGPoint(x: raw.width / 2, y: (raw.height - bottomInset) / 2)
        pivot = (raw.mercator(c.x, c.y), c)
    }

    /// Advances every motion by one frame; true while anything moves.
    private func move(_ dt: Double) -> Bool {
        if var f = flight {
            f.progress.step(dt)
            let k = f.progress.value, v = f.path.at(k, raw)
            raw.x = v.x; raw.y = v.y; raw.zoom = v.zoom
            raw.bearing = f.b0 + f.db * k; raw.tilt = f.t0 + f.dt * k
            rest()
            flight = f.progress.settled ? nil : f
            present()
            return true
        }
        var busy = touch != nil
        // ---- zoom, bearing, tilt: springs chase the fingers, then momentum, then the limits
        if touch == nil {
            if abs(zoomCoast) > 0.02 {
                zoom.target += zoomCoast * dt
                zoomCoast *= exp(-dt / 0.13)
                if zoom.target < raw.minZoom || zoom.target > raw.maxZoom { zoomCoast *= exp(-dt / 0.03) }
                zoom.response = 0.11
            } else {
                zoomCoast = 0
                let legal = clamp(zoom.target, raw.minZoom, raw.maxZoom)
                if legal != zoom.target { zoom.target = legal; zoom.response = 0.45 }
            }
            if abs(turnCoast) > 2 {
                bearing.target += turnCoast * dt
                turnCoast *= exp(-dt / 0.18)
                // about to come to rest near north: let it
                if abs(turnCoast) <= 40, abs(turn(from: bearing.target, to: 0)) < 9 { turnCoast = 0 }
            } else if turnCoast != 0 { turnCoast = 0 }
            if turnCoast == 0, bearing.target != 0 {
                let d = turn(from: bearing.target, to: 0)
                if abs(d) < 8, abs(d) > 0.0001 { bearing.response = 0.4; bearing.target += d; onNorth() }
            }
        }
        if !zoom.settled || !bearing.settled || !tilt.settled || zoomCoast != 0 || turnCoast != 0 {
            zoom.step(dt); bearing.step(dt); tilt.step(dt)
            raw.zoom = zoom.value; raw.bearing = bearing.value; raw.tilt = tilt.value
            if touch == nil, let p = pivot { raw.anchor(p.ground, p.at.x, p.at.y) }
            busy = true
        } else if touch == nil { zoom.response = 0.11; bearing.response = 0.13; tilt.response = 0.13 }
        if touch != nil { hold() }

        // ---- panning momentum and edges
        if touch == nil {
            let s = raw.worldSize
            if coast != .zero {
                let c = CGPoint(x: raw.width / 2, y: raw.height / 2), m = raw.mercator(c.x, c.y)
                raw.anchor(m, c.x + coast.x * dt, c.y + coast.y * dt)
                if let p = pivot { pivot = (raw.mercator(p.at.x, p.at.y), p.at) }
                let out = raw.x < raw.x0 || raw.x > raw.x1 || raw.y < raw.y0 || raw.y > raw.y1
                coast *= exp(-dt / (out ? 0.06 : 0.40)) // UIScrollView's deceleration, a little firmer
                if hypot(coast.x, coast.y) < 6 { coast = .zero }
                busy = true
            }
            func edge(_ v: inout Double, _ lo: Double, _ hi: Double, _ spring: inout Spring?) {
                if coast != .zero { return }
                if spring == nil, v < lo || v > hi { spring = Spring((v - clamp(v, lo, hi)) * s, response: 0.5) ; spring!.target = 0 }
                if spring != nil {
                    let limit = v < (lo + hi) / 2 ? lo : hi
                    spring!.step(dt); v = limit + spring!.value / s; busy = true
                    if abs(spring!.value) < 0.4 { v = limit; spring = nil }
                }
            }
            edge(&raw.x, raw.x0, raw.x1, &edgeX); edge(&raw.y, raw.y0, raw.y1, &edgeY)
        }
        // ---- riding along with a vehicle
        if touch == nil, let id = following, let v = renderer.life.drawn.first(where: { $0.id == id }) {
            let want = V2(raw.x + v.x / raw.worldSize, raw.y - v.y / raw.worldSize), m = raw.mercator(raw.width / 2, (raw.height - bottomInset) / 2), k = 1 - exp(-dt / 0.5)
            raw.x += (want.x - m.x) * k; raw.y += (want.y - m.y) * k
        }
        present()
        return busy
    }
    var onNorth: () -> Void = {}

    #if DEBUG
    /// `-motionlog YES`: one line per frame, for checking that nothing jumps (see MotionTests).
    private let log: FileHandle? = { guard UserDefaults.standard.bool(forKey: "motionlog") else { return nil }; let u = FileManager.default.temporaryDirectory.appendingPathComponent("motion.csv"); FileManager.default.createFile(atPath: u.path, contents: nil); return try? FileHandle(forWritingTo: u) }()
    #endif
    /// Advances one frame and draws it.
    func draw(_ layer: CAMetalLayer, dt: Double, calm: Bool) {
        var busy = move(dt)
        #if DEBUG
        if let log { let c = camera; log.write(Data(String(format: "%.4f,%.5f,%.9f,%.9f,%.3f,%.3f,%d\n", CACurrentMediaTime(), c.zoom, c.x, c.y, c.bearing, c.tilt, touch == nil ? 0 : 1).utf8)) }
        #endif
        if !calm { renderer.env.time += dt }
        busy = skies.step(&renderer.env, dt) || busy
        let df = focus - renderer.env.focus
        if abs(df) > 0.004 { renderer.env.focus += df * (1 - exp(-dt / 0.09)); busy = true } else { renderer.env.focus = focus }
        busy = renderer.render(camera, layer: layer, dt: dt) || busy
        moving = busy
    }

    // ---- picking
    enum Hit { case node(SceneNode), poi(MapPoi), hood(HoodData), area(LabelData), mover(Mover) }
    func pick(_ p: CGPoint) -> Hit? {
        let label = renderer.labels.pick(p), node = renderer.scene.pick(p.x, p.y), vp = camera.viewProj
        if let l = label, ![.hood, .park, .city].contains(l.kind) {
            if let n = renderer.scene.nodes.first(where: { $0.labels.contains { $0 === l } }) { return .node(n) }
            if let q = renderer.poi(for: l) { return .poi(q) }
        }
        var ride: (v: Mover, d: Double)?
        for v in renderer.life.drawn { for c in v.cars {
            let s = project(vp, c.x, c.y, 0, camera.width, camera.height), d = max(0, hypot(s.x - p.x, s.y - v.top * 0.35 - p.y) - v.reach * 0.5)
            if d < 18 && d < ride?.d ?? .infinity { ride = (v, d) }
        } }
        // on a station, only a tap right on the train means the train
        if let r = ride, node == nil || r.d < 9 { return .mover(r.v) }
        if let node { return .node(node) }
        if let q = renderer.pickPoi(p) { return .poi(q) }
        if let l = label {
            if l.kind == .hood, let h = renderer.manifest.hoods.first(where: { $0.name == l.text }) { return .hood(h) }
            if l.kind != .city { return .area(l) }
        }
        return nil
    }
}
