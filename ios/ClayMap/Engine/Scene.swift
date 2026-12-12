// Everything tappable: what is showing, how big, and in what state.
import Foundation

final class SceneNode {
    let data: NodeData
    var labels: [LabelData] = []
    var marked = false, selected = false, matched = false
    /// eased 0...1
    var show = 0.0
    /// selection bounces a little, like something picked up
    var popSpring = Spring(0, response: 0.36, damping: 0.62), liftSpring = Spring(0, response: 0.36, damping: 0.62)
    var pop: Double { popSpring.value }
    var lift: Double { max(0, liftSpring.value) }
    /// last drawn screen box, for picking
    var sx = 0.0, sy = 0.0, top = 0.0, half = 0.0, seen = false
    /// dropped pins and search results that have no place on the map of their own
    var temporary = false
    init(_ d: NodeData) { data = d }
    var forced: Bool { marked || selected || matched }
}

final class MapScene {
    private(set) var nodes: [SceneNode]
    private(set) var byId: [String: SceneNode] = [:]
    private(set) var labels: [LabelData] = []
    private let m: MapManifest
    private var index: [String: Int] = [:]
    /// Search results are up: other venues step aside.
    var searching = false

    init(_ m: MapManifest) {
        self.m = m
        nodes = m.nodes.map(SceneNode.init)
        for n in nodes { byId[n.data.id] = n }
        for (i, q) in m.models.enumerated() { index[q.name] = i }
        for l in m.labels { if let k = l.node { nodes[k].labels.append(l) } else { labels.append(l) } }
    }
    func model(_ name: String) -> Int { index[name] ?? 0 }
    var prefixed: (String) -> [Int] { { p in self.index.filter { $0.key.hasPrefix(p) }.map(\.value) } }
    /// Adds something that is not baked: a dropped pin or a search hit.
    @discardableResult func add(id: String, name: String, model: String, x: Double, y: Double, venue: String? = nil) -> SceneNode {
        if let have = byId[id] { return have }
        let k = self.model(model), mm = m.models[k]
        var d = NodeData(id: id, kind: .venue, name: name, model: k, x: x, y: y, rot: 0, birth: 99, rank: 2, height: mm.height, radius: mm.radius, scale: 1, unitMeters: 0, span: 0, venue: venue)
        // search hits are built like the nearest venue we know
        if venue != nil, let near = nodes.filter({ !$0.temporary && $0.data.base != nil }).min(by: { hypot($0.data.x - x, $0.data.y - y) < hypot($1.data.x - x, $1.data.y - y) })?.data { d.base = near.base; d.tint = near.tint; d.rot = near.rot; d.height = near.height }
        let n = SceneNode(d)
        n.temporary = true
        n.labels = [LabelData(text: name, x: x, y: y, kind: model == "pin-drop" ? .pin : .venue)]
        nodes.append(n)
        byId[id] = n
        return n
    }
    func unit(_ n: SceneNode, _ z: Double, _ mpw: Double) -> Double {
        let d = n.data, s = Style.shared
        return (d.kind == .landmark ? s.landmarkUnit(z, d.unitMeters, d.scale, mpw) : max(s.pinUnit(z) * d.scale, d.base == nil ? 0 : s.pxPerMeter(z, mpw) * 1.45)) * (1 + n.pop * 0.42)
    }
    /// Eases states; returns true while anything is still moving.
    func step(_ dt: Double, _ zoom: Double) -> Bool {
        var busy = false
        let k = 1 - exp(-dt / 0.07)
        func approach(_ v: Double, _ to: Double) -> Double { let n = v + (to - v) * k; return abs(n - to) < 0.004 ? to : n }
        for n in nodes {
            let d = n.data
            var show = n.forced ? 1 : clamp((zoom - d.birth) / Style.shared.growZooms, 0, 1)
            if searching && d.kind == .venue && !n.forced { show = 0 }
            let pop = n.selected ? 1.0 : n.matched ? 0.5 : 0, lift = (n.selected ? 10.0 : 0) + (n.marked ? 11 : 0) + (n.matched ? 4 : 0)
            if abs(show - n.show) > 0.02 { n.show = approach(n.show, show); if n.show != show { busy = true } } else { n.show = show }
            n.popSpring.target = pop; n.liftSpring.target = lift
            if !n.popSpring.settled || !n.liftSpring.settled { n.popSpring.step(dt); n.liftSpring.step(dt); busy = true }
        }
        let gone = nodes.filter { $0.temporary && !$0.forced && $0.show == 0 }
        if !gone.isEmpty { for n in gone { byId[n.data.id] = nil }; nodes.removeAll { $0.temporary && !$0.forced && $0.show == 0 } }
        return busy
    }
    func pick(_ x: Double, _ y: Double) -> SceneNode? {
        var best: SceneNode?, bd = Double.infinity
        for n in nodes where n.seen && n.show >= 0.3 {
            let pad = 8.0
            if x < n.sx - n.half - pad || x > n.sx + n.half + pad || y < n.top - pad || y > n.sy + n.half * 0.6 + pad { continue }
            let d = hypot(x - n.sx, y - (n.sy + n.top) / 2) / (n.half + 10) + (n.data.span > 0 ? 1.5 : 0)
            if d < bd { bd = d; best = n }
        }
        return best
    }
}
