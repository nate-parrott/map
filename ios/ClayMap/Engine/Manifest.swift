// What the baker writes (src/shared/format.ts).
import Foundation

struct MeshRange: Decodable { let vertexOffset, indexOffset, indexCount: Int }
struct ModelInfo: Decodable { let name: String, hi: MeshRange, lo: MeshRange, height: Double, radius: Double }
enum NodeKind: String, Decodable { case landmark, station, venue }
struct NodeData: Decodable {
    var id: String, kind: NodeKind, name: String, model: Int
    var x, y, rot, birth, rank, height, radius, scale, unitMeters, span: Double
    var venue: String?, base: Int?, tint: [Double]?, station: Int?
}
enum LabelKind: String, Decodable { case city, hood, park, landmark, sign, bullets, venue, pin, street, train, puck }
final class LabelData: Decodable {
    let text: String, x: Double, y: Double, kind: LabelKind, min: Double, max: Double, rank: Double, node: Int?, routes: [String]?
    init(text: String, x: Double = 0, y: Double = 0, kind: LabelKind, min: Double = 0, max: Double = 24, rank: Double = 0, routes: [String]? = nil) {
        (self.text, self.x, self.y, self.kind, self.min, self.max, self.rank, self.node, self.routes) = (text, x, y, kind, min, max, rank, nil, routes)
    }
}
struct Link: Decodable, Hashable { let title, source, url: String; let image: String? }
struct Card: Decodable { let blurb: String, built: String?, hood: String?, address: String?, tags: [String]?, links: [Link], website: String? }
struct RouteData: Decodable { let id, name, color, mode: String; var ferry: Bool { mode == "ferry" } }
final class SegmentData: Decodable {
    let a, b: String, t: Double, routes: [String], pts: [Double]
    /// Distance along at each point, mercator.
    lazy var lengths: [Double] = {
        var l = [Double](repeating: 0, count: pts.count / 4)
        for i in l.indices.dropFirst() { l[i] = l[i - 1] + hypot(pts[i * 4] - pts[i * 4 - 4], pts[i * 4 + 1] - pts[i * 4 - 3]) }
        return l
    }()
    private enum CodingKeys: String, CodingKey { case a, b, t, routes, pts }
}
enum StationKind: String, Decodable { case under, elevated, cut, ferry }
struct StationData: Decodable { let id, name: String, x, y: Double, kind: StationKind, routes, stops: [String], node: Int }
struct TransitData: Decodable { let routes: [RouteData], stations: [StationData], segments: [SegmentData], before: [String: String] }
struct HoodData: Decodable, Hashable { let name: String, x, y: Double, blurb: String, facts: [String], borough: String }
struct Runway: Decodable { let x0, y0, x1, y1: Double, airport: String }
struct BaseInfo: Decodable { let model: Int, top: Double }
struct TradeInfo: Decodable { let color: String, front: Int }
struct MapManifest: Decodable {
    let center: [Double], minLevel, maxLevel: Int, tiles: [String], models: [ModelInfo], vertexBytes: Int
    let nodes: [NodeData], labels: [LabelData], transit: TransitData, moorings: [[Double]], runways: [Runway]
    let cards: [String: Card], hoods: [HoodData], entrances: [[Double]], bases: [BaseInfo], trades: [String: TradeInfo]
}
struct TileHeader: Decodable {
    struct Run: Decodable { let proto, cell, start, count: Int }
    struct Street: Decodable {
        let name: String, x, y, angle, length: Double, cls: Int
        init(from d: Decoder) throws { var c = try d.unkeyedContainer(); name = try c.decode(String.self); x = try c.decode(Double.self); y = try c.decode(Double.self); angle = try c.decode(Double.self); length = try c.decode(Double.self); cls = try c.decode(Int.self) }
    }
    /// A neighbourhood business, small and local: it lives and goes with its tile.
    struct Poi: Decodable {
        let id, name, kind: String, x, y, rot: Double, base: Int, tint: String, birth: Double, website, address: String
        init(from d: Decoder) throws { var c = try d.unkeyedContainer(); id = try c.decode(String.self); name = try c.decode(String.self); kind = try c.decode(String.self); x = try c.decode(Double.self); y = try c.decode(Double.self); rot = try c.decode(Double.self); base = try c.decode(Int.self); tint = try c.decode(String.self); birth = try c.decode(Double.self); website = try c.decode(String.self); address = try c.decode(String.self) }
    }
    let pois: [Poi]?
    let sections: [String: [Int]], fillCount, edgeCount: Int, lines: [String: [Int]], cells: Int, runs: [Run], streets: [Street]
}
let instanceStride = 48, modelStride = 24
