// The moving city: live vehicles, and boats, birds, clouds and planes as functions of time.
import Foundation

struct Vehicle: Sendable {
    enum Kind: String, Sendable { case bus, ferry }
    let id: String, kind: Kind
    var label = "", route = "", trip = "", stop = ""
    var x = 0.0, y = 0.0, fx = 0.0, fy = 0.0, t0 = 0.0, t1 = 1.0, hx = 1.0, hy = 0.0
}
struct Mover: Identifiable {
    enum Kind { case train, bus, ferry }
    let id: String, kind: Kind, label: String, route: String
    /// world points; `top` = points above ground; one position per car
    let x, y, top, reach: Double, cars: [V2]
}
/// One thing to draw this frame.
struct Dyn {
    var model: Int, x: Double, y: Double, rot: Double, unit: Double
    var span = 0.0, lift = 0.0, anim = 0.0, tint = C3(1, 1, 1), mark = 0.0, front: UInt8 = 1, airborne = false, shadow = true
}
let markTint = C3(1, 0.70, 0.16)

@MainActor final class Life {
    static let siCrossing = 25.0
    private let car = 5.9
    private struct Flock { var x = 0.0, y = 0.0, a = 0.0, on = false; let n: Int, seed: Int }
    private let m: MapManifest, net: TransitNet, mpw: Double, id: (String) -> Int
    private var flocks = [0, 1, 2].map { Flock(n: 5 + $0 * 2, seed: $0 * 31 + 1) }
    private var strips: [Runway]
    private let sails = [C3(0.84, 0.28, 0.24), C3(0.18, 0.44, 0.62), C3(0.96, 0.92, 0.82), C3(0.25, 0.62, 0.58)]
    var trips: [Trip] = [], vehicles: [String: Vehicle] = [:]
    var drawn: [Mover] = []
    var selected: String?
    
    func now() -> Double { Date().timeIntervalSince1970 }

    init(_ m: MapManifest, _ net: TransitNet, _ mpw: Double, model: @escaping (String) -> Int) {
        self.m = m; self.net = net; self.mpw = mpw; id = model
        var by: [String: Runway] = [:]
        for r in m.runways { if let o = by[r.airport], hypot(r.x1 - r.x0, r.y1 - r.y0) <= hypot(o.x1 - o.x0, o.y1 - o.y0) { continue }; by[r.airport] = r }
        strips = by.sorted { $0.key < $1.key }.map(\.value) + [Runway(x0: Geo.x(lon: -74.18), y0: Geo.y(lat: 40.6777), x1: Geo.x(lon: -74.1665), y1: Geo.y(lat: 40.705), airport: "EWR")]
    }

    func step(_ cam: Camera, _ env: Env, _ dt: Double, _ put: (Dyn) -> Void, _ visible: (Double, Double, Double) -> Bool) {
        let t = env.time, z = cam.zoom, ws = cam.worldSize, night = env.night, style = Style.shared
        drawn.removeAll(keepingCapacity: true)
        func heading(_ hx: Double, _ hy: Double) -> Double { atan2(-hy, hx) }
        func look(_ vid: String, _ x: Double, _ y: Double, _ r: Double) -> (Double, UInt8?) {
            if vid != selected { return (0, nil) }
            put(Dyn(model: id("halo"), x: x, y: y, rot: 0, unit: r / 5, lift: 0.5, anim: 4, tint: C3(1, 0.95, 0.8)))
            return (0.2, 255)
        }
        let now = now()
        if z > 12 {
            let u = style.trainUnit(z) * min(1, (z - 12) / 0.4), cars = z < 13.6 ? 2 : z < 15.6 ? 3 : 4, width = stops(style.transitWidth, z) * 1.02
            for trip in trips {
                guard let spots = net.locate(trip, now: now, cars: cars, length: car * u / ws) else { continue }
                let h = cam.world(spots[0].x, spots[0].y)
                if !visible(h.x, h.y, car * u * Double(cars)) { continue }
                let r = net.routes[net.canon(trip.route)], tint = hexRGB(r?.color ?? "#9a9ea3"), X = h.x + spots[0].ox * width, Y = h.y - spots[0].oy * width
                let (mark, front) = look(trip.id, X, Y, car * u * 0.8)
                var at: [V2] = []
                for (i, s) in spots.enumerated() {
                    let p = cam.world(s.x, s.y), end = i == cars - 1, q = V2(p.x + s.ox * width, p.y - s.oy * width)
                    at.append(q)
                    put(Dyn(model: id(z < 13.4 ? "train-far" : i == 0 || end ? "train-cab" : "train-car"), x: q.x, y: q.y, rot: heading(s.hx, s.hy) + (end ? .pi : 0), unit: u, lift: 0.8, tint: tint, mark: mark, front: front ?? 253))
                }
                drawn.append(Mover(id: trip.id, kind: .train, label: "\(r?.name ?? trip.route) train", route: r?.id ?? "", x: X, y: Y, top: 3.6 * u, reach: car * u * 0.6, cars: at))
            }
        }
        for v in vehicles.values {
            let bus = v.kind == .bus
            if z < (bus ? 14.2 : 10.8) { continue }
            let f = clamp((now - v.t0) / (v.t1 - v.t0), 0, 1.15), p = cam.world(v.fx + (v.x - v.fx) * f, v.fy + (v.y - v.fy) * f)
            if !visible(p.x, p.y, 60) { continue }
            let u = bus ? style.vehicleUnit(z, 1.7, mpw) * 0.8 * min(1, (z - 14.2) / 0.4) : style.vehicleUnit(z, 2.2, mpw) * 1.15
            let (mark, front) = look(v.id, p.x, p.y, 5 * u)
            put(Dyn(model: id(bus ? "bus" : "ferry-nyc"), x: p.x, y: p.y, rot: heading(v.hx, v.hy), unit: u, anim: bus ? 0 : 2 + rnd(v.id.count) * 0.9, mark: mark, front: front ?? 1))
            drawn.append(Mover(id: v.id, kind: bus ? .bus : .ferry, label: v.label, route: v.route, x: p.x, y: p.y, top: 3 * u, reach: 4 * u, cars: [p]))
        }
        // Staten Island Ferry, on an assumed half-hourly timetable
        let minutes = (now / 60).truncatingRemainder(dividingBy: 30)
        for (a, b) in [("fWhitehall", "fStGeorge"), ("fStGeorge", "fWhitehall")] {
            let f = min(1, minutes / Life.siCrossing), e = f * f * (3 - 2 * f) * 0.3 + f * 0.7
            guard let s = net.along(a, b, e) else { continue }
            let side = 3e-6 * sin(f * .pi), p = cam.world(s.x - s.hy * side, s.y + s.hx * side)
            if !visible(p.x, p.y, 80) { continue }
            let u = style.vehicleUnit(z, 4.5, mpw) * 1.15, (mark, front) = look("si:\(b)", p.x, p.y, 9 * u)
            put(Dyn(model: id("ferry-si"), x: p.x, y: p.y, rot: heading(s.hx, s.hy), unit: u, anim: 2.3, mark: mark, front: front ?? 1))
            drawn.append(Mover(id: "si:\(b)", kind: .ferry, label: "Staten Island Ferry", route: "si-ferry", x: p.x, y: p.y, top: 5 * u, reach: 7 * u, cars: [p]))
        }
        if night < 0.9 && env.rain < 0.6 {
            for (i, q) in m.moorings.enumerated() where z >= q[3] {
                let s = 0.035 + rnd(i) * 0.03, p = rnd(i + 7) * 6.283
                let X = { (k: Double) in sin(k * s + p) + 0.4 * sin(k * s * 2.3 + p * 2) }, Y = { (k: Double) in cos(k * s * 0.83 + p * 1.7) + 0.35 * sin(k * s * 1.9 + p) }
                let w = cam.world(q[0] + X(t) * q[2] * 0.7, q[1] + Y(t) * q[2] * 0.7)
                if !visible(w.x, w.y, 40) { continue }
                let u = min(1, (z - q[3]) / 0.3) * (1.5 + rnd(i + 3) * 0.5) * min(1.9, max(1, exp2((z - q[3]) * 0.5)))
                put(Dyn(model: id("sailboat"), x: w.x, y: w.y, rot: heading(X(t + 0.5) - X(t), Y(t + 0.5) - Y(t)), unit: u, anim: 2 + rnd(i + 11) * 0.99, tint: sails[i % 4]))
            }
        }
        if z > 12.2 && night < 0.5 && env.rain < 0.5 && env.snow < 0.5 {
            for k in flocks.indices {
                let r = hypot(cam.width, cam.height) * 0.62
                var f = flocks[k], p = cam.world(f.x, f.y)
                if !f.on || hypot(p.x, p.y) > r * 1.25 {
                    let a = rnd(t * 0.37 + Double(f.seed)) * 6.283, off = (rnd(t * 0.11 + Double(f.seed) * 3) - 0.5) * r
                    f.a = a; p = V2(-cos(a) * r - sin(a) * off, -sin(a) * r + cos(a) * off)
                    if !f.on { let d = rnd(f.seed) * r * 1.6; p += V2(cos(a), sin(a)) * d; f.on = true }
                    f.x = cam.x + p.x / ws; f.y = cam.y - p.y / ws
                }
                let v = 30 * dt
                f.x += cos(f.a) * v / ws; f.y -= sin(f.a) * v / ws
                for i in 0..<f.n {
                    let row = Double((i + 1) >> 1), side = i & 1 == 1 ? 1.0 : -1, bx = -row * 17 + sin(t * 0.8 + Double(i) * 2 + Double(f.seed)) * 6, by = side * row * 13 + cos(t * 0.6 + Double(i) * 1.3) * 5
                    put(Dyn(model: id("bird"), x: p.x + bx * cos(f.a) - by * sin(f.a), y: p.y + bx * sin(f.a) + by * cos(f.a), rot: f.a + sin(t + Double(i)) * 0.12, unit: 2.5 + rnd(i + f.seed) * 0.7, lift: 64 + sin(t * 0.7 + Double(i)) * 5, anim: 3 + rnd(i * 3 + f.seed) * 0.99, airborne: true))
                }
                flocks[k] = f
            }
        }
        if z > 10.9 {
            for (i, s) in strips.enumerated() {
                let L = hypot(s.x1 - s.x0, s.y1 - s.y0), u = V2(s.x1 - s.x0, s.y1 - s.y0) / L
                for k in [0.0, 0.5] {
                    let p = frac(t / 46 + Double(i) * 0.31 + k), leaving = k == 0, q = leaving ? p : 1 - p
                    let d = q < 0.2 ? pow(q / 0.2, 2) * L * 0.75 : L * 0.75 + (q - 0.2) * L * 5.5, dir = leaving ? 1.0 : -1, climb = max(0, q - 0.2)
                    let w = cam.world((leaving ? s.x0 : s.x1) + u.x * dir * d, (leaving ? s.y0 : s.y1) + u.y * dir * d)
                    if !visible(w.x, w.y, 150) { continue }
                    put(Dyn(model: id("plane"), x: w.x, y: w.y, rot: heading(u.x, u.y), unit: max(1.5, style.pxPerMeter(z, mpw) * 4.5) * min(1, (1 - q) * 6, 0.25 + q * 20), lift: 1 + min(150, climb * 260), airborne: climb > 0.02))
                }
            }
        }
        // each cloud has its own place over the city and only drifts with the wind
        let cover = min(1, env.cloud * 1.1), gone = clamp((14.3 - z) / 0.9, 0, 1)
        if cover > 0.15 && gone > 0 {
            let S = 2.2e-4, drift = t * 2.6e-6 * (0.5 + env.wind), hw = cam.width * 0.85 / ws, hh = cam.height * 1.1 / ws
            for j in Int(((cam.y - hh) / S).rounded(.down))...Int((cam.y + hh) / S) { for i in Int(((cam.x - hw - drift) / S).rounded(.down))...Int((cam.x + hw - drift) / S) {
                let k = i * 71 + j * 913, show = min(1, (z - 10.2 - rnd(k + 2) * 2.1) / 0.4) * gone * min(1, (cover * 0.85 - rnd(k)) * 8)
                if show <= 0 { continue }
                let p = cam.world((Double(i) + 0.15 + rnd(k + 1) * 0.7) * S + drift, (Double(j) + 0.15 + rnd(k + 3) * 0.7) * S), big = 0.75 + rnd(k + 4) * 0.6
                if !visible(p.x, p.y, 220) { continue }
                put(Dyn(model: id(rnd(k + 5) < 0.5 ? "cloud-a" : "cloud-b"), x: p.x, y: p.y, rot: rnd(k + 6) * 0.9 - 0.45, unit: 5.4 * big * exp2((z - 12.4) * 0.4) * min(1, show), lift: 130 + big * 30, airborne: true, shadow: false))
            } }
        }
    }
}
