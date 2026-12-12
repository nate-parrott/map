// Getting somewhere: walking and driving from MapKit; subway and ferry from our own network,
// because MapKit only hands apps a time for transit, not the trip.
import MapKit

enum TravelMode: String, CaseIterable, Identifiable {
    case transit = "Transit", walk = "Walk", drive = "Drive"
    var id: String { rawValue }
    var icon: String { switch self { case .transit: "tram.fill"; case .walk: "figure.walk"; case .drive: "car.fill" } }
}
struct Waypoint: Equatable { let name: String, x, y: Double, here: Bool
    var coordinate: CLLocationCoordinate2D { .init(latitude: Geo.lat(y: y), longitude: Geo.lon(x: x)) }
}
struct TripPlan {
    struct Step: Identifiable { let id: Int, icon: String, text: String, detail: String, route: String? }
    struct Line { let points: [V2], color: C3, strength: Double }
    let minutes: Double, meters: Double, steps: [Step], lines: [Line], rides: [(seg: SegmentData, forward: Bool, color: C3)]
    var points: [V2] { lines.flatMap(\.points) + rides.flatMap { r in r.seg.lengths.indices.map { V2(r.seg.pts[$0 * 4], r.seg.pts[$0 * 4 + 1]) } } }
}
struct NoRoute: LocalizedError { let errorDescription: String? }

@MainActor final class Directions {
    let net: TransitNet, mpw: Double
    init(_ net: TransitNet, _ mpw: Double) { self.net = net; self.mpw = mpw }

    func plan(_ from: Waypoint, _ to: Waypoint, _ mode: TravelMode) async throws -> TripPlan { mode == .transit ? try await transit(from, to) : try await mapKit(from, to, mode) }

    private func mapKit(_ from: Waypoint, _ to: Waypoint, _ mode: TravelMode) async throws -> TripPlan {
        let r = MKDirections.Request()
        r.source = MKMapItem(placemark: MKPlacemark(coordinate: from.coordinate)); r.destination = MKMapItem(placemark: MKPlacemark(coordinate: to.coordinate))
        r.transportType = mode == .walk ? .walking : .automobile
        guard let route = try await MKDirections(request: r).calculate().routes.first else { throw NoRoute(errorDescription: "No route found") }
        let steps = route.steps.filter { !$0.instructions.isEmpty }.enumerated().map { TripPlan.Step(id: $0, icon: Self.turn($1.instructions), text: $1.instructions, detail: Self.distance($1.distance), route: nil) }
        return TripPlan(minutes: route.expectedTravelTime / 60, meters: route.distance, steps: steps, lines: [.init(points: Self.points(route.polyline), color: C3(0.20, 0.48, 0.96), strength: 1)], rides: [])
    }
    private static func turn(_ s: String) -> String { let t = s.lowercased(); return t.contains("left") ? "arrow.turn.up.left" : t.contains("right") ? "arrow.turn.up.right" : t.contains("arrive") || t.contains("destination") ? "flag.checkered" : "arrow.up" }
    static func distance(_ m: Double) -> String { let f = MKDistanceFormatter(); f.unitStyle = .abbreviated; return m > 0 ? f.string(fromDistance: m) : "" }
    private static func points(_ line: MKPolyline) -> [V2] {
        var c = [CLLocationCoordinate2D](repeating: .init(), count: line.pointCount)
        line.getCoordinates(&c, range: NSRange(location: 0, length: line.pointCount))
        return c.map { V2(Geo.x(lon: $0.longitude), Geo.y(lat: $0.latitude)) }
    }
    /// Best of the nearby stations at each end, allowing for the walk (80 m a minute, streets not crow).
    private func transit(_ from: Waypoint, _ to: Waypoint) async throws -> TripPlan {
        func near(_ w: Waypoint) -> [(i: Int, min: Double)] {
            var all: [(i: Int, min: Double)] = []
            for (i, s) in net.stations.enumerated() { let m: Double = hypot(s.x - w.x, s.y - w.y) * mpw * 1.25 / 80; if m < 35 { all.append((i, m)) } }
            return Array(all.sorted { $0.min < $1.min }.prefix(8))
        }
        let starts = near(from), ends = near(to), onFoot = hypot(from.x - to.x, from.y - to.y) * mpw * 1.25 / 80
        var best: (total: Double, a: Int, b: Int, wa: Double, wb: Double, r: Reach)?
        for s in starts {
            let reach = net.reach(from: s.i)
            for e in ends { if let r = reach[e.i], r.stops > 0 { let t = s.min + r.minutes + e.min; if t < best?.total ?? .infinity { best = (t, s.i, e.i, s.min, e.min, r) } } }
        }
        guard let b = best, b.total < onFoot else {
            if onFoot < 45 { return try await mapKit(from, to, .walk) }
            throw NoRoute(errorDescription: "No subway or ferry route found")
        }
        let A = net.stations[b.a], B = net.stations[b.b]
        let a = Waypoint(name: A.name, x: A.x, y: A.y, here: false), z = Waypoint(name: B.name, x: B.x, y: B.y, here: false)
        // a walking leg MapKit can't give is drawn straight
        func walk(_ p: Waypoint, _ q: Waypoint, _ minutes: Double) async -> (Double, [V2]) { if let w = try? await mapKit(p, q, .walk) { return (w.minutes, w.lines[0].points) }; return (minutes, [V2(p.x, p.y), V2(q.x, q.y)]) }
        async let first = walk(from, a, b.wa), last = walk(z, to, b.wb)
        let (w1, w2) = await (first, last), grey = C3(0.36, 0.42, 0.55)
        func min(_ m: Double) -> String { "\(Swift.max(1, Int(m.rounded()))) min" }
        var steps: [TripPlan.Step] = [.init(id: 0, icon: "figure.walk", text: "Walk to \(A.name)", detail: min(w1.0), route: nil)], rides: [(seg: SegmentData, forward: Bool, color: C3)] = [], at = b.a
        for leg in b.r.legs {
            guard let r = net.routes[leg.route] else { continue }
            let path = net.path(leg.route, at, leg.to)
            rides += path.map { ($0.seg, $0.forward, hexRGB(r.color)) }
            steps.append(.init(id: steps.count, icon: r.ferry ? "ferry.fill" : "tram.fill", text: "\(r.ferry ? "Ferry" : "\(r.name) train") to \(net.stations[leg.to].name)", detail: "\(path.count) stop\(path.count == 1 ? "" : "s")", route: leg.route))
            at = leg.to
        }
        steps.append(.init(id: steps.count, icon: "figure.walk", text: "Walk to \(to.name)", detail: min(w2.0), route: nil))
        return TripPlan(minutes: w1.0 + b.r.minutes + w2.0, meters: 0, steps: steps, lines: [.init(points: w1.1, color: grey, strength: 0.75), .init(points: w2.1, color: grey, strength: 0.75)], rides: rides)
    }
}
