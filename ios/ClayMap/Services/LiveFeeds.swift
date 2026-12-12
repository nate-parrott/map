// Realtime feeds → plain data for the engine. A native app has no cross-origin limits, so every
// feed is read straight from its publisher.
import Foundation

/// Just enough protobuf for GTFS-realtime.
struct Proto {
    let data: Data
    var i: Int, end: Int
    init(_ d: Data) { data = d; i = d.startIndex; end = d.endIndex }
    private init(_ d: Data, _ i: Int, _ end: Int) { data = d; self.i = i; self.end = end }
    mutating func varint() -> UInt64 { var r: UInt64 = 0, s: UInt64 = 0; while i < end { let b = data[i]; i += 1; if s < 64 { r |= UInt64(b & 0x7f) << s }; if b & 0x80 == 0 { break }; s += 7 }; return r }
    mutating func float() -> Float { guard i + 4 <= end else { i = end; return 0 }; let v = (0..<4).reduce(UInt32(0)) { $0 | UInt32(data[i + $1]) << UInt32(8 * $1) }; i += 4; return Float(bitPattern: v) }
    mutating func sub() -> Proto { let n = Int(clamping: varint()), e = min(end, i + n), p = Proto(data, i, e); i = e; return p }
    mutating func string() -> String { let p = sub(); return String(decoding: data[p.i..<p.end], as: UTF8.self) }
    /// Visits each field; anything the body doesn't read is skipped.
    mutating func each(_ body: (Int, inout Proto) -> Void) {
        while i < end {
            let tag = Int(clamping: varint()), at = i
            body(tag >> 3, &self)
            if i == at { switch tag & 7 { case 0: _ = varint(); case 1: i = min(end, i + 8); case 2: _ = sub(); case 5: i = min(end, i + 4); default: i = end } }
        }
    }
}

struct Call: Identifiable, Hashable { let id: Int, name: String, time: Double, stop: String? }

@MainActor final class LiveFeeds {
    var onTrips: ([Trip]) -> Void = { _ in }, onVehicles: ([String: Vehicle]) -> Void = { _ in }, onUpdate: () -> Void = {}
    private(set) var trips: [Trip] = [], vehicles: [String: Vehicle] = [:]
    private var perFeed: [String: [Trip]] = [:], tasks: [Task<Void, Never>] = []
    private var ahead: [String: (at: Double, trips: [String: [TripStop]])] = [:]
    private lazy var busNames = (try? Assets.json([String: String].self, "busstops.json")) ?? [:]
    private static let subway = ["", "-ace", "-bdfm", "-g", "-jz", "-nqrw", "-l", "-si"].map { "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs\($0)" }
    private static let bus = "https://gtfsrt.prod.obanyc.com/vehiclePositions", busTrips = "https://gtfsrt.prod.obanyc.com/tripUpdates"
    private static let ferry = "https://nycferry.connexionz.net/rtt/public/utility/gtfsrealtime.aspx/vehicleposition", ferryTrips = "https://nycferry.connexionz.net/rtt/public/utility/gtfsrealtime.aspx/tripupdate"
    private var now: Double { Date().timeIntervalSince1970 }

    func start() {
        if !tasks.isEmpty { return }
        func every(_ s: Double, _ f: @escaping @MainActor () async -> Void) { tasks.append(Task { while !Task.isCancelled { await f(); try? await Task.sleep(for: .seconds(s)) } }) }
        every(20) { [weak self] in await self?.updateSubway() }
        every(30) { [weak self] in await self?.update(.bus, Self.bus) }
        every(15) { [weak self] in await self?.update(.ferry, Self.ferry) }
    }
    func stop() { tasks.forEach { $0.cancel() }; tasks = [] }
    private nonisolated static func get(_ url: String) async throws -> Data {
        let (d, r) = try await URLSession.shared.data(for: URLRequest(url: URL(string: url)!, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 20))
        guard (r as? HTTPURLResponse)?.statusCode == 200 else { throw BadData(what: url) }
        return d
    }
    private func updateSubway() async {
        await withTaskGroup(of: (String, [Trip]?).self) { g in
            for u in Self.subway { g.addTask { (u, (try? await Self.get(u)).map(Self.parseSubway)) } }
            for await (u, t) in g { if let t { perFeed[u] = t } }
        }
        trips = perFeed.values.flatMap { $0 }
        onTrips(trips); onUpdate()
    }
    private nonisolated static func stopTime(_ t: inout Proto) -> TripStop {
        var s = TripStop(), p = t.sub()
        func time(_ q: inout Proto) -> Double { var v = 0.0, e = q.sub(); e.each { n, y in if n == 2 { v = Double(Int64(bitPattern: y.varint())) } }; return v }
        p.each { n, x in switch n { case 2: s.arr = time(&x); case 3: s.dep = time(&x); case 4: s.id = x.string(); default: break } }
        if s.arr == 0 { s.arr = s.dep }; if s.dep == 0 { s.dep = s.arr }
        return s
    }
    private nonisolated static func parseSubway(_ d: Data) -> [Trip] {
        var out: [Trip] = [], p = Proto(d)
        let now = Date().timeIntervalSince1970
        p.each { n, q in
            guard n == 2 else { return }
            var e = q.sub()
            e.each { n, u in
                guard n == 3 else { return }
                var id = "", route = "", assigned = false, stops: [TripStop] = [], m = u.sub()
                m.each { n, t in
                    if n == 1 { var d = t.sub(); d.each { n, x in if n == 1 { id = x.string() } else if n == 5 { route = x.string() } else if n == 1001 { var y = x.sub(); y.each { n, z in if n == 2 { assigned = z.varint() != 0 } } } } }
                    else if n == 2 { let s = stopTime(&t); if !s.id.isEmpty { stops.append(s) } }
                }
                // trips a dispatcher has not assigned a train to yet are only predictions
                if assigned, let f = stops.first, f.arr < now + 600 { out.append(Trip(id: id, route: route == "SS" ? "SI" : route, stops: stops)) }
            }
        }
        return out
    }
    private func update(_ kind: Vehicle.Kind, _ url: String) async {
        guard let d = try? await Self.get(url) else { return }
        var p = Proto(d), seen: Set<String> = []
        let now = now
        let span = kind == .bus ? 34.0 : 18
        p.each { n, q in
            guard n == 2 else { return }
            var id = "", route = "", trip = "", stop = "", lat = 0.0, lon = 0.0, bearing = -1.0, label = "", e = q.sub()
            e.each { n, x in
                if n == 1 { id = x.string() } else if n == 4 {
                    var v = x.sub()
                    v.each { n, t in
                        switch n {
                        case 1: var y = t.sub(); y.each { n, z in if n == 1 { trip = z.string() } else if n == 5 { route = z.string() } }
                        case 2: var y = t.sub(); y.each { n, z in if n == 1 { lat = Double(z.float()) } else if n == 2 { lon = Double(z.float()) } else if n == 3 { bearing = Double(z.float()) } }
                        case 7: stop = t.string()
                        case 8: var y = t.sub(); y.each { n, z in if n == 2 { label = z.string() } }
                        default: break
                        }
                    }
                }
            }
            if lat == 0 || lon == 0 { return }
            let key = "\(kind.rawValue):\(id)", x = Geo.x(lon: lon), y = Geo.y(lat: lat)
            seen.insert(key)
            var v = vehicles[key] ?? { let a = (bearing < 0 ? 90 : bearing) * .pi / 180; return Vehicle(id: key, kind: kind, x: x, y: y, fx: x, fy: y, t0: now - 1, t1: now, hx: sin(a), hy: -cos(a)) }()
            let f = clamp((now - v.t0) / (v.t1 - v.t0), 0, 1.15)
            v.fx += (v.x - v.fx) * f; v.fy += (v.y - v.fy) * f
            let dx = x - v.fx, dy = y - v.fy, dist = hypot(dx, dy)
            if dist > 3e-7 { v.hx = dx / dist; v.hy = dy / dist }
            if dist > 4e-5 { v.fx = x; v.fy = y }
            v.x = x; v.y = y; v.t0 = now; v.t1 = now + span; v.trip = trip; v.stop = stop
            v.route = kind == .ferry ? "ferry-\(route)" : route
            v.label = kind == .bus ? "\(route) bus" : "NYC Ferry \(label)".trimmingCharacters(in: .whitespaces)
            vehicles[key] = v
        }
        vehicles = vehicles.filter { $0.value.kind != kind || seen.contains($0.key) }
        onVehicles(vehicles); onUpdate()
    }

    // ---- upcoming stops, on demand
    private func predictions(_ url: String) async throws -> [String: [TripStop]] {
        if let h = ahead[url], now - h.at < 25 { return h.trips }
        let d = try await Self.get(url)
        let out = await Task.detached { () -> [String: [TripStop]] in
            var out: [String: [TripStop]] = [:], p = Proto(d)
            p.each { n, q in
                guard n == 2 else { return }
                var e = q.sub()
                e.each { n, u in
                    guard n == 3 else { return }
                    var id = "", stops: [TripStop] = [], m = u.sub()
                    m.each { n, t in
                        if n == 1 { var d = t.sub(); d.each { n, x in if n == 1 { id = x.string() } } } else if n == 2 { let s = Self.stopTime(&t); if !s.id.isEmpty && s.arr > 0 { stops.append(s) } }
                    }
                    if !id.isEmpty { out[id] = stops }
                }
            }
            return out
        }.value
        ahead[url] = (now, out)
        return out
    }
    func busCalls(_ v: Vehicle) async throws -> [Call] {
        (try await predictions(Self.busTrips)[v.trip] ?? []).enumerated().map { Call(id: $0, name: busNames[$1.id] ?? "Stop \($1.id)", time: $1.arr, stop: nil) }
    }
    /// Predictions when NYC Ferry publishes them, otherwise the trip's timetable.
    func ferryCalls(_ v: Vehicle, name: (String) -> String) async -> (calls: [Call], scheduled: Bool) {
        if let live = try? await predictions(Self.ferryTrips)[v.trip], !live.isEmpty { return (live.enumerated().map { Call(id: $0, name: name("f\($1.id)"), time: $1.arr, stop: "f\($1.id)") }, false) }
        struct Stop: Decodable { let id: String, t: Double; init(from d: Decoder) throws { var c = try d.unkeyedContainer(); id = try c.decode(String.self); t = try c.decode(Double.self) } }
        let plan = (try? Assets.json([String: [Stop]].self, "ferry.json"))?[v.trip] ?? []
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "America/New_York")!
        let midnight = cal.startOfDay(for: Date()).timeIntervalSince1970
        return (plan.enumerated().map { Call(id: $0, name: name($1.id), time: midnight + $1.t, stop: $1.id) }, true)
    }
}
