// Tile pyramid: what to draw, what to fetch. Tiles come from the app bundle when they are there,
// otherwise from the tile server (cached on disk by URLSession).
import Foundation
import Metal
import simd

enum TileStore {
    /// Info.plist `TileServer`, overridable with the `tileServer` default.
    static let server: URL? = (UserDefaults.standard.string(forKey: "tileServer") ?? Bundle.main.object(forInfoDictionaryKey: "TileServer") as? String).flatMap(URL.init(string:))
    private static let session: URLSession = {
        let c = URLSessionConfiguration.default
        c.urlCache = URLCache(memoryCapacity: 8 << 20, diskCapacity: 600 << 20)
        c.requestCachePolicy = .returnCacheDataElseLoad
        return URLSession(configuration: c)
    }()
    static func load(_ key: String, version: Int) async throws -> Data {
        let local = Assets.tiles.appendingPathComponent("\(key).clay")
        if let d = try? Data(contentsOf: local) { return d }
        guard let server else { throw BadData(what: "no tile server") }
        var url = server.appendingPathComponent("\(key).clay")
        url.append(queryItems: [.init(name: "v", value: String(version))])
        let (d, r) = try await session.data(from: url)
        guard (r as? HTTPURLResponse)?.statusCode == 200 else { throw BadData(what: key) }
        return d
    }
}

struct TileRun { let proto, cell, offset: Int; let births: [Float] }
final class Tile {
    enum State { case idle, loading, ready, failed }
    let key: String, z: Int, x: Int, y: Int
    var state = State.idle, children: [Tile] = []
    weak var parent: Tile?
    var lastUsed = 0, retryAt = 0.0
    var head: TileHeader?, runs: [TileRun] = []
    var buffers: [String: MTLBuffer] = [:]
    init(_ key: String, _ z: Int, _ x: Int, _ y: Int) { self.key = key; self.z = z; self.x = x; self.y = y }
}

@MainActor final class TileSet {
    private(set) var all: [String: Tile] = [:]
    private(set) var roots: [Tile] = []
    private(set) var visible: [Tile] = []
    private let device: MTLDevice, version: Int
    private var frame = 0, loading = 0, ready: [Tile] = [], wanted: [(Tile, Int)] = []
    private let maxReady = 110, parallel = 8
    var onLoad: () -> Void = {}

    init(device: MTLDevice, manifest: MapManifest, version: Int) {
        self.device = device; self.version = version
        for key in manifest.tiles {
            let p = key.split(separator: "/").map { Int($0)! }
            all[key] = Tile(key, p[0], p[1], p[2])
        }
        for t in all.values {
            if let p = all["\(t.z - 1)/\(t.x >> 1)/\(t.y >> 1)"] { t.parent = p; p.children.append(t) } else { roots.append(t) }
        }
        roots.sort { ($0.y, $0.x) < ($1.y, $1.x) }
        for t in all.values { t.children.sort { ($0.y, $0.x) < ($1.y, $1.x) } }
    }

    /// Is this part of a tile (fractions of its side) in or near view?
    func inView(_ t: Tile, _ cam: Camera, _ vp: Mat4, _ fx: Double = 0, _ fy: Double = 0, _ f: Double = 1) -> Bool {
        let k = exp2(-Double(t.z)), o = cam.world((Double(t.x) + fx) * k, (Double(t.y) + fy) * k), w = k * cam.worldSize * f
        var l = true, r = true, b = true, tp = true
        for i in 0..<8 {
            let c = vp * SIMD4(o.x + (i & 1 != 0 ? w : 0), o.y - (i & 2 != 0 ? w : 0), i & 4 != 0 ? 130 : 0, 1)
            let e = abs(c.w) * 1.12 // slack so shadows and oversized buildings from neighbours still appear
            if c.x > -e { l = false }; if c.x < e { r = false }; if c.y > -e { b = false }; if c.y < e { tp = false }
        }
        return !(l || r || b || tp)
    }

    func update(_ cam: Camera, _ vp: Mat4) {
        frame += 1
        visible.removeAll(keepingCapacity: true)
        wanted.removeAll(keepingCapacity: true)
        let dist0 = cam.distance, eye = cam.eye, s = cam.worldSize
        func wantsChildren(_ t: Tile) -> Bool {
            if t.children.count < 4 { return false }
            let k = exp2(-Double(t.z)), c = cam.world((Double(t.x) + 0.5) * k, (Double(t.y) + 0.5) * k), half = k * s / 2
            let dx = max(abs(eye.x - c.x) - half, 0), dy = max(abs(eye.y - c.y) - half, 0)
            let far = max(0, log2(sqrt(dx * dx + dy * dy + eye.z * eye.z) / dist0) - 0.12)
            return Double(t.z) < (cam.zoom - far + 1e-6).rounded(.down)
        }
        func covers(_ t: Tile) -> Bool { !inView(t, cam, vp) || t.state == .ready || (wantsChildren(t) && t.children.allSatisfy(covers)) }
        func want(_ t: Tile, _ priority: Int) { t.lastUsed = frame; if t.state == .idle { wanted.append((t, priority)) } }
        func draw(_ t: Tile) { t.lastUsed = frame; visible.append(t) }
        func drawLoaded(_ t: Tile, _ depth: Int) { if !inView(t, cam, vp) { return }; if t.state == .ready { draw(t) } else if depth > 0 { t.children.forEach { drawLoaded($0, depth - 1) } } }
        func request(_ t: Tile) { if !inView(t, cam, vp) { return }; if wantsChildren(t) { t.children.forEach(request) } else { want(t, 0) } }
        func visit(_ t: Tile) {
            if !inView(t, cam, vp) { return }
            if wantsChildren(t) {
                if t.z % 2 == 1 { want(t, 100 - t.z) } // a stand-in keeps fast zoom-outs covered
                if t.state != .ready || t.children.allSatisfy(covers) { t.children.forEach(visit) } else { draw(t); t.children.forEach(request) }
                return
            }
            want(t, 0)
            if t.state == .ready { draw(t) } else { t.children.forEach { drawLoaded($0, 2) } }
        }
        roots.forEach(visit)
        pump()
        evict()
    }
    private func pump() {
        let now = ProcessInfo.processInfo.systemUptime
        wanted.sort { $0.1 < $1.1 }
        for (t, _) in wanted where loading < parallel && t.state == .idle && t.retryAt < now {
            t.state = .loading
            loading += 1
            let key = t.key, device = device, version = version
            Task.detached(priority: .userInitiated) {
                let parsed = try? await parseTile(TileStore.load(key, version: version), device)
                await MainActor.run { [weak self] in
                    guard let self else { return }
                    self.loading -= 1
                    if let p = parsed { t.head = p.head; t.runs = p.runs; t.buffers = p.buffers; t.state = .ready; self.ready.append(t) }
                    else { t.state = .idle; t.retryAt = ProcessInfo.processInfo.systemUptime + 6 }
                    self.onLoad()
                }
            }
        }
    }
    private func evict() {
        if ready.count <= maxReady { return }
        ready.sort { $0.lastUsed > $1.lastUsed }
        while ready.count > maxReady, let t = ready.last, t.lastUsed < frame - 1 {
            ready.removeLast()
            t.buffers = [:]; t.runs = []; t.head = nil; t.state = .idle
        }
    }
}

struct ParsedTile: @unchecked Sendable { let head: TileHeader, runs: [TileRun], buffers: [String: MTLBuffer] }
private func parseTile(_ packed: Data, _ device: MTLDevice) throws -> ParsedTile {
    let data = try gunzip(packed)
    return try data.withUnsafeBytes { raw in
        guard raw.loadUnaligned(fromByteOffset: 0, as: UInt32.self) == 0x59414c43 else { throw BadData(what: "not a clay tile") }
        let n = Int(raw.loadUnaligned(fromByteOffset: 8, as: UInt32.self)), base = 12 + n
        let head = try JSONDecoder().decode(TileHeader.self, from: Data(bytes: raw.baseAddress! + 12, count: n))
        var buffers: [String: MTLBuffer] = [:]
        for (name, r) in head.sections where r[1] > 0 { buffers[name] = device.makeBuffer(bytes: raw.baseAddress! + base + r[0], length: r[1], options: .storageModeShared) }
        let inst = base + (head.sections["inst"]?[0] ?? 0)
        let runs = head.runs.map { r in
            TileRun(proto: r.proto, cell: r.cell, offset: r.start * instanceStride, births: (0..<r.count).map { raw.loadUnaligned(fromByteOffset: inst + (r.start + $0) * instanceStride + 12, as: Float.self) })
        }
        return ParsedTile(head: head, runs: runs, buffers: buffers)
    }
}
