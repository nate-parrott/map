// The network: where trains are, how far everything is, and which lines to light up.
import Foundation

struct Reach { let minutes: Double, stops: Int, legs: [(route: String, to: Int)]; var transfers: Int { max(0, legs.count - 1) } }
/// A moving thing's place: mercator position, bundle offset (line widths), heading (mercator, y down).
struct Spot { var x = 0.0, y = 0.0, ox = 0.0, oy = 0.0, hx = 1.0, hy = 0.0 }
struct TripStop: Sendable { var id = "", arr = 0.0, dep = 0.0 }
struct Trip: Sendable { let id: String, route: String, stops: [TripStop] }

final class TransitNet {
    let stations: [StationData]
    private(set) var routes: [String: RouteData] = [:]
    private var stationOf: [String: Int] = [:]
    private var seg: [String: SegmentData] = [:]
    private struct Edge { let to: Int, route: String, t: Double, seg: SegmentData }
    private var edges: [[Edge]]
    private let before: [String: String]

    init(_ t: TransitData) {
        stations = t.stations; before = t.before
        edges = Array(repeating: [], count: t.stations.count)
        for r in t.routes { routes[r.id] = r }
        for (i, s) in t.stations.enumerated() { for k in s.stops { stationOf[k] = i } }
        for s in t.segments {
            seg[key(s.a, s.b)] = s
            guard let a = stationOf[s.a], let b = stationOf[s.b] else { continue }
            for r in s.routes { edges[a].append(Edge(to: b, route: r, t: s.t, seg: s)); edges[b].append(Edge(to: a, route: r, t: s.t, seg: s)) }
        }
    }
    private func key(_ a: String, _ b: String) -> String { a < b ? "\(a)|\(b)" : "\(b)|\(a)" }
    private func strip(_ id: String) -> String { id.hasSuffix("N") || id.hasSuffix("S") ? String(id.dropLast()) : id }
    func canon(_ route: String) -> String { route == "FX" ? "F" : route.replacingOccurrences(of: "X", with: "") }
    func stationAt(_ stop: String) -> Int? { stationOf[strip(stop)] }

    /// Point `d` (mercator) along the segment run from stop a to stop b.
    private func at(_ s: SegmentData, _ forward: Bool, _ d: Double) -> Spot {
        let l = s.lengths, n = l.count, total = l[n - 1], q = clamp(forward ? d : total - d, 0, total)
        var i = 1
        while i < n - 1 && l[i] < q { i += 1 }
        let len = l[i] - l[i - 1], t = (q - l[i - 1]) / (len == 0 ? 1 : len), p = s.pts, a = (i - 1) * 4, b = i * 4, k = forward ? 1.0 : -1.0
        let dx = (p[b] - p[a]) * k, dy = (p[b + 1] - p[a + 1]) * k, h = hypot(dx, dy) == 0 ? 1 : hypot(dx, dy)
        return Spot(x: p[a] + (p[b] - p[a]) * t, y: p[a + 1] + (p[b + 1] - p[a + 1]) * t, ox: p[a + 2] + (p[b + 2] - p[a + 2]) * t, oy: p[a + 3] + (p[b + 3] - p[a + 3]) * t, hx: dx / h, hy: dy / h)
    }
    /// Where each car of a trip is now. `length` = car length in mercator units.
    func locate(_ trip: Trip, now: Double, cars: Int, length: Double) -> [Spot]? {
        let route = canon(trip.route)
        guard let k = trip.stops.firstIndex(where: { max($0.arr, $0.dep) > now }) else { return nil }
        let next = trip.stops[k]
        guard let prevId = k > 0 ? trip.stops[k - 1].id : before["\(route)|\(next.id)"] else { return nil }
        let a = strip(prevId), b = strip(next.id)
        guard let s = seg[key(a, b)] else { return nil }
        let left = k > 0 ? trip.stops[k - 1].dep : next.arr - s.t, span = max(20, next.arr - left)
        var f = clamp((now - left) / span, 0, 1)
        f = f * f * (3 - 2 * f) * 0.55 + f * 0.45 // eases out of and into stations
        let front = f * s.lengths.last!
        let ps = before["\(route)|\(prevId)"].flatMap { seg[key(strip($0), a)] }
        func point(_ d: Double) -> Spot { d >= 0 || ps == nil ? at(s, s.a == a, d) : at(ps!, ps!.b == a, ps!.lengths.last! + d) }
        return (0..<cars).map { c in
            // a car sits on its two trucks, so it turns through curves like a real one
            let mid = front - length * (Double(c) + 0.5), p = point(mid + length * 0.34), q = point(mid - length * 0.34)
            let dx = p.x - q.x, dy = p.y - q.y, h = hypot(dx, dy)
            return Spot(x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, ox: (p.ox + q.ox) / 2, oy: (p.oy + q.oy) / 2, hx: h > 1e-12 ? dx / h : p.hx, hy: h > 1e-12 ? dy / h : p.hy)
        }
    }
    /// Along a named two-stop run (the Staten Island Ferry).
    func along(_ a: String, _ b: String, _ f: Double) -> Spot? { seg[key(a, b)].map { at($0, $0.a == a, f * $0.lengths.last!) } }

    /// Fastest way from one station to every other: riding time + waits + transfers.
    func reach(from: Int) -> [Int: Reach] {
        struct N { let cost: Double, stops: Int, legs: [(route: String, to: Int)], s: Int, r: String }
        var best: [String: Double] = [:], done: [Int: Reach] = [:], heap: [N] = []
        func push(_ n: N) {
            let k = "\(n.s)|\(n.r)"
            if (best[k] ?? .infinity) <= n.cost { return }
            best[k] = n.cost
            heap.append(n)
            var i = heap.count - 1
            while i > 0, heap[(i - 1) >> 1].cost > heap[i].cost { heap.swapAt(i, (i - 1) >> 1); i = (i - 1) >> 1 }
        }
        func pop() -> N {
            heap.swapAt(0, heap.count - 1)
            let top = heap.removeLast()
            var i = 0
            while true {
                var c = i * 2 + 1
                if c >= heap.count { break }
                if c + 1 < heap.count, heap[c + 1].cost < heap[c].cost { c += 1 }
                if heap[i].cost <= heap[c].cost { break }
                heap.swapAt(i, c); i = c
            }
            return top
        }
        push(N(cost: 0, stops: 0, legs: [], s: from, r: ""))
        while !heap.isEmpty {
            let n = pop()
            if n.cost > best["\(n.s)|\(n.r)"] ?? .infinity { continue }
            if done[n.s] == nil { done[n.s] = Reach(minutes: n.cost, stops: n.stops, legs: n.legs) }
            for e in edges[n.s] {
                let change = e.route != n.r, wait = change ? (routes[e.route]!.ferry ? 14.0 : 3.0) + (n.r.isEmpty ? 0 : 4.5) : 0
                let legs = (change ? n.legs : Array(n.legs.dropLast())) + [(route: e.route, to: e.to)]
                push(N(cost: n.cost + e.t / 60 + wait, stops: n.stops + 1, legs: legs, s: e.to, r: e.route))
            }
        }
        return done
    }
    /// The run of segments a train on `route` uses between two stations (breadth first).
    func path(_ route: String, _ from: Int, _ to: Int) -> [(seg: SegmentData, forward: Bool)] {
        var back: [Int: (Int, SegmentData, Bool)] = [:], q = [from], i = 0
        while i < q.count, back[to] == nil {
            let s = q[i]; i += 1
            for e in edges[s] where e.route == route && e.to != from && back[e.to] == nil { back[e.to] = (s, e.seg, stationOf[e.seg.a] == s); q.append(e.to) }
        }
        var out: [(SegmentData, Bool)] = [], at = to
        while at != from, let b = back[at] { out.append((b.1, b.2)); at = b.0 }
        return out.reversed()
    }

    /// Ribbons for everything you can ride from here: one-seat rides at full strength, lines a
    /// single change away at lower strength.
    func highlight(from: Int, _ rib: inout Ribbon) {
        let direct = Set(stations[from].routes)
        var one: [ObjectIdentifier: (SegmentData, String, Double)] = [:], two: [ObjectIdentifier: (SegmentData, String, Double)] = [:]
        var directStops: Set<Int> = [from]
        func flood(_ route: String, _ start: Int, _ into: inout [ObjectIdentifier: (SegmentData, String, Double)], _ base: Double, _ seen: (Int) -> Void) {
            var dist = [start: base], q = [start], i = 0
            while i < q.count {
                let s = q[i]; i += 1
                for e in edges[s] where e.route == route {
                    let L = e.seg.lengths.last!, d = dist[s]!, forward = stationOf[e.seg.a] == s, id = ObjectIdentifier(e.seg)
                    if into[id] == nil { into[id] = (e.seg, route, forward ? d : -(d + L)) }
                    if dist[e.to] == nil { dist[e.to] = d + L; seen(e.to); q.append(e.to) }
                }
            }
        }
        for r in direct { flood(r, from, &one, 0) { directStops.insert($0) } }
        for s in directStops { for r in stations[s].routes where !direct.contains(r) { flood(r, s, &two, 1e-5) { _ in } } }
        for (id, q) in two where one[id] == nil { rib.add(segment: q.0, color: hexRGB(routes[q.1]!.color), start: q.2, strength: 0.3) }
        for q in one.values { rib.add(segment: q.0, color: hexRGB(routes[q.1]!.color), start: q.2, strength: 1) }
    }
}

/// Geometry for route.wgsl: 40 bytes a vertex, positions relative to the map centre.
struct Ribbon {
    let center: V2
    var vertices: [UInt8] = [], indices: [UInt32] = []
    init(center: V2) { self.center = center }
    private mutating func emit(_ pts: [(p: V2, off: V2, along: Double)], _ c: C3, _ strength: Double) {
        if pts.count < 2 { return }
        for i in pts.indices {
            let a = pts[max(0, i - 1)].p, b = pts[min(pts.count - 1, i + 1)].p
            var n = V2(-(b.y - a.y), b.x - a.x)
            let l = hypot(n.x, n.y); if l > 0 { n /= l }
            for side in [1.0, -1.0] {
                let f = [pts[i].p.x - center.x, pts[i].p.y - center.y, pts[i].off.x, pts[i].off.y, n.x * side, n.y * side, side, pts[i].along, strength].map { Float($0) }
                f.withUnsafeBytes { vertices.append(contentsOf: $0) }
                vertices += [UInt8(c.x * 255), UInt8(c.y * 255), UInt8(c.z * 255), 255]
            }
            if i > 0 { let k = UInt32(vertices.count / 40 - 4); indices += [k, k + 1, k + 2, k + 1, k + 3, k + 2] }
        }
    }
    mutating func add(segment s: SegmentData, color: C3, start: Double, strength: Double) {
        emit(s.lengths.indices.map { i in (V2(s.pts[i * 4], s.pts[i * 4 + 1]), V2(s.pts[i * 4 + 2], s.pts[i * 4 + 3]), start >= 0 ? start + s.lengths[i] : -start - s.lengths[i]) }, color, strength)
    }
    mutating func add(line: [V2], color: C3, strength: Double = 1) {
        var d = 0.0, out: [(p: V2, off: V2, along: Double)] = []
        for (i, p) in line.enumerated() { if i > 0 { let q = line[i - 1]; let step = hypot(p.x - q.x, p.y - q.y); if step < 1e-10 { continue }; d += step }; out.append((p, .zero, d)) }
        emit(out, color, strength)
    }
}
