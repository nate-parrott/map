// App state: what is selected, searched for and planned. Views bind to this; the map binds to
// `camera` and `selection`.
import MapKit
import Observation
import SwiftUI

enum MapSelection: Equatable, Identifiable {
    case node(String), hood(HoodData), area(name: String, park: Bool, x: Double, y: Double), ride(id: String, kind: Mover.Kind, label: String, route: String)
    var id: String { switch self { case .node(let s): s; case .hood(let h): "h-\(h.name)"; case .area(let n, _, _, _): "a-\(n)"; case .ride(let i, _, _, _): "r-\(i)" } }
}
struct Page: Identifiable { let url: URL; var id: URL { url } }

@MainActor @Observable final class MapModel {
    private(set) var engine: MapEngine?
    private(set) var failure: String?
    var camera = Camera()
    var selection: MapSelection? { didSet { if selection != oldValue { selectionChanged(oldValue) } } }
    var detent: PresentationDetent = MapModel.peek { didSet { engine?.bottomInset = inset } }
    static let peek = PresentationDetent.height(84)
    var height = 800.0 { didSet { engine?.bottomInset = inset } }
    private var inset: Double { detent == Self.peek ? 84 : height * 0.5 }
    var page: Page?
    var appleItem: MKMapItem?
    var showCredits = false
    var time = TimeMode.auto { didSet { engine?.skies.time = time; dusk() } }
    var weather = WeatherMode.auto { didSet { engine?.skies.weather = weather } }
    /// the interface goes dark with the map
    private(set) var night = false
    private(set) var northTick = 0
    private(set) var recents: [String] = UserDefaults.standard.stringArray(forKey: "recents") ?? []

    // search
    var query = "" { didSet { if query != oldValue { search() } } }
    private(set) var hits: [SearchHit] = []
    private(set) var appleHits: [SearchHit] = []
    private(set) var searching = false
    /// hits close enough to be what you meant
    var nearHits: [SearchHit] { hits.filter { !isFar($0) } }
    var farHits: [SearchHit] { hits.filter(isFar) }
    private func isFar(_ h: SearchHit) -> Bool { hypot(h.x - searchedFrom.x, h.y - searchedFrom.y) * mpw > 4000 && fold(h.name) != fold(query) }
    @ObservationIgnored private var searchedFrom = V2(0, 0)
    @ObservationIgnored private var places: PlaceSearch?
    @ObservationIgnored private var searchTask: Task<Void, Never>?
    @ObservationIgnored var items: [String: MKMapItem] = [:]
    @ObservationIgnored var pois: [String: MapPoi] = [:]

    // directions
    enum Planning { case idle, working, ready(TripPlan), failed(String) }
    private(set) var planning = Planning.idle
    var directionsTo: Waypoint?
    var directionsFrom: Waypoint?
    var mode = TravelMode.transit { didSet { if mode != oldValue { plan() } } }
    @ObservationIgnored private var planner: Directions?
    @ObservationIgnored private var planTask: Task<Void, Never>?
    @ObservationIgnored let location = Location()
    private(set) var hasLocation = false
    private(set) var marked: Set<String> = []
    /// bumped when a live feed arrives, so open cards refresh
    private(set) var tick = 0
    private(set) var reach: [Int: Reach] = [:]

    func start(scale: Double) async {
        if engine != nil { return }
        do {
            let e = try await MapEngine.load(scale: scale)
            e.feeds.onUpdate = { [weak self] in self?.tick += 1 }
            places = PlaceSearch(e.renderer.scene, e.renderer.manifest)
            planner = Directions(e.renderer.net, Geo.metersPerWorld(y: e.renderer.manifest.center[1]))
            location.onChange = { [weak self, weak e] v in e?.renderer.puck = v; self?.hasLocation = v != nil }
            e.bottomInset = inset
            e.onNorth = { [weak self] in self?.northTick += 1 }
            if let v = UserDefaults.standard.array(forKey: "view") as? [Double], v.count == 3 { var c = e.camera; c.zoom = v[0]; c.y = Geo.y(lat: v[1]); c.x = Geo.x(lon: v[2]); e.set(c) }
            engine = e
            camera = e.camera
            restoreMarks()
            applyLaunchArguments()
            dusk()
        } catch { failure = "The map couldn’t load: \(error.localizedDescription)" }
    }
    var scene: MapScene? { engine?.renderer.scene }
    var net: TransitNet? { engine?.renderer.net }
    var mpw: Double { Geo.metersPerWorld(y: engine?.renderer.manifest.center[1] ?? 0.376) }
    func node(_ id: String) -> SceneNode? { scene?.byId[id] }
    func card(_ id: String) -> Card? { engine?.renderer.manifest.cards[id] }
    private func dusk() { let n = (time == .auto ? Skies.sunAltitude() : [.day: 0.8, .golden: 0.11, .night: -0.5][time]!) < -0.04; if n != night { night = n } }
    func active(_ on: Bool) {
        if !on, engine != nil { UserDefaults.standard.set([camera.zoom, Geo.lat(y: camera.y), Geo.lon(x: camera.x)], forKey: "view") }
        dusk()
        if on { engine?.feeds.start(); Task { await engine?.skies.refresh() } } else { engine?.feeds.stop() }
    }

    // ------------------------------------------------------------- selection
    func tapped(_ hit: MapEngine.Hit?) {
        switch hit {
        case .node(let n): selection = .node(n.data.id)
        case .poi(let p): select(poi: p)
        case .hood(let h): selection = .hood(h)
        case .area(let l): selection = .area(name: l.text, park: l.kind == .park, x: l.x, y: l.y)
        case .mover(let v): selection = .ride(id: v.id, kind: v.kind, label: v.label, route: v.route)
        case nil: selection = nil
        }
    }
    func select(poi p: MapPoi) { pois[p.id] = p; scene?.add(id: p.id, name: p.name, model: "pin-\(p.kind)", x: p.x, y: p.y, venue: p.kind); selection = .node(p.id) }
    func dropPin(_ m: V2) {
        let id = String(format: "drop-%.8f-%.8f", m.x, m.y)
        scene?.add(id: id, name: "Dropped pin", model: "pin-drop", x: m.x, y: m.y)
        selection = .node(id)
    }
    func open(_ h: SearchHit) {
        let q = query.trimmingCharacters(in: .whitespaces)
        if q.count > 1 { recents = Array(([q] + recents.filter { fold($0) != fold(q) }).prefix(8)); UserDefaults.standard.set(recents, forKey: "recents") }
        switch h.source {
        case .hood(let hood): selection = .hood(hood); engine?.fly(x: h.x, y: h.y, zoom: 14.8); return
        case .node(let n): selection = .node(n.data.id)
        case .apple(let item):
            items[h.id] = item
            let address = item.pointOfInterestCategory == nil
            scene?.add(id: h.id, name: h.name, model: address ? "pin-drop" : "pin-\(Trade.of(item))", x: h.x, y: h.y, venue: address ? nil : Trade.of(item))
            selection = .node(h.id)
        }
        engine?.fly(x: h.x, y: h.y, zoom: max(camera.zoom, 16))
    }
    func go(to id: String) { guard let n = node(id) else { return }; selection = .node(id); engine?.fly(x: n.data.x, y: n.data.y, zoom: max(camera.zoom, 15.6)) }
    private func selectionChanged(_ old: MapSelection?) {
        guard let engine else { return }
        if case .node(let id) = old { node(id)?.selected = false }
        engine.renderer.life.selected = nil
        reach = [:]
        engine.focus = 0
        if directionsTo == nil { engine.renderer.setRoute(nil) }
        switch selection {
        case .node(let id):
            guard let n = node(id) else { return }
            n.selected = true
            if let s = n.data.station {
                reach = engine.renderer.net.reach(from: s)
                var r = Ribbon(center: engine.renderer.center)
                engine.renderer.net.highlight(from: s, &r)
                engine.renderer.setRoute(r)
                engine.focus = 1
            }
            reveal(n.data.x, n.data.y)
        case .ride(let id, _, _, _): engine.renderer.life.selected = id; engine.following = id
        default: break
        }
        if selection != nil && detent == Self.peek { detent = .medium }
        if selection == nil && old != nil && query.isEmpty && directionsTo == nil { detent = Self.peek }
    }
    /// Slides the map just enough that a selection isn't under the sheet.
    private func reveal(_ x: Double, _ y: Double) {
        guard let engine else { return }
        let p = engine.camera.screen(x, y), h = engine.camera.height
        if p.y > h * 0.5 - 60 || p.y < 110 || p.x < 40 || p.x > engine.camera.width - 40 { detent = detent == Self.peek ? .medium : detent; engine.fly(x: x, y: y, zoom: engine.camera.zoom) }
    }

    // ---------------------------------------------------------------- search
    private func search() {
        searchTask?.cancel()
        guard let engine, let scene, let places else { return }
        for n in scene.nodes { n.matched = false }
        let text = query.trimmingCharacters(in: .whitespaces)
        if text.count < 2 { hits = []; appleHits = []; scene.searching = false; searching = false; return }
        searchedFrom = V2(engine.camera.x, engine.camera.y)
        hits = places.local(text, engine.camera)
        mark(hits)
        scene.searching = true
        searching = true
        searchTask = Task {
            try? await Task.sleep(for: .milliseconds(320))
            if Task.isCancelled { return }
            let found = await places.apple(text, engine.camera)
            if Task.isCancelled { return }
            // the knowledge base wins over a plainer copy of the same place
            appleHits = found.filter { a in !hits.contains { fold($0.name) == fold(a.name) && hypot($0.x - a.x, $0.y - a.y) < 1.2e-5 } }
            for h in appleHits { if case .apple(let item) = h.source, item.pointOfInterestCategory != nil { items[h.id] = item; scene.add(id: h.id, name: h.name, model: "pin-\(Trade.of(item))", x: h.x, y: h.y, venue: Trade.of(item)).matched = true } }
            searching = false
        }
    }
    private func mark(_ list: [SearchHit]) { for h in list { if case .node(let n) = h.source { n.matched = true } } }
    func clearSearch() { query = ""; selection = nil; detent = Self.peek }

    // ------------------------------------------------------------ directions
    func directions(to w: Waypoint) {
        directionsTo = w
        detent = .medium
        Task {
            if directionsFrom == nil, let p = await location.find() { directionsFrom = Waypoint(name: "My location", x: p.x, y: p.y, here: true) }
            plan()
        }
    }
    func swapEnds() { (directionsFrom, directionsTo) = (directionsTo, directionsFrom); plan() }
    func plan() {
        planTask?.cancel()
        guard let engine, let planner, let to = directionsTo else { return }
        guard let from = directionsFrom else { planning = .failed("Choose a starting point: share your location, or use the middle of the map."); return }
        planning = .working
        let mode = mode
        planTask = Task {
            do {
                let p = try await planner.plan(from, to, mode)
                if Task.isCancelled { return }
                planning = .ready(p)
                var r = Ribbon(center: engine.renderer.center)
                for l in p.lines { r.add(line: l.points, color: l.color, strength: l.strength) }
                for q in p.rides { r.add(segment: q.seg, color: q.color, start: q.forward ? 0 : -(q.seg.lengths.last ?? 0), strength: 1) }
                engine.renderer.setRoute(r)
                engine.focus = mode == .transit ? 0.7 : 0.35
                engine.frame(p.points)
            } catch { if !Task.isCancelled { planning = .failed(error.localizedDescription); engine.renderer.setRoute(nil) } }
        }
    }
    func endDirections() {
        planTask?.cancel()
        directionsTo = nil; directionsFrom = nil; planning = .idle
        engine?.renderer.setRoute(nil); engine?.focus = 0
    }
    func startFromCenter() { directionsFrom = Waypoint(name: "Middle of the map", x: camera.x, y: camera.y, here: false); plan() }
    func locate() { Task { if let p = await location.find() { engine?.fly(x: p.x, y: p.y, zoom: max(15.5, camera.zoom)) } } }

    // ----------------------------------------------------------------- marks
    private struct Saved: Codable { let id, name: String, model: String?, venue: String?, x, y: Double }
    func setMark(_ id: String, _ on: Bool) {
        guard let n = node(id), let engine else { return }
        n.marked = on
        if on { marked.insert(id) } else { marked.remove(id) }
        let all = engine.renderer.scene.nodes.filter(\.marked).map { Saved(id: $0.data.id, name: $0.data.name, model: $0.temporary ? engine.renderer.manifest.models[$0.data.model].name : nil, venue: $0.data.venue, x: $0.data.x, y: $0.data.y) }
        UserDefaults.standard.set(try? JSONEncoder().encode(all), forKey: "marks")
    }
    private func restoreMarks() {
        guard let d = UserDefaults.standard.data(forKey: "marks"), let all = try? JSONDecoder().decode([Saved].self, from: d), let scene else { return }
        for s in all { let n = s.model.map { scene.add(id: s.id, name: s.name, model: $0, x: s.x, y: s.y, venue: s.venue) } ?? scene.byId[s.id]; n?.marked = true; if n != nil { marked.insert(s.id) } }
    }

    // --------------------------------------------------------------- vehicles
    func follow(_ id: String) { engine?.following = id; if detent == .large { detent = .medium } }
    func stopName(_ id: String) -> String { net.flatMap { n in n.stationAt(id).map { n.stations[$0].name } } ?? "" }
    func trainCalls(_ id: String) -> [Call] {
        let now = Date().timeIntervalSince1970
        guard let t = engine?.feeds.trips.first(where: { $0.id == id }) else { return [] }
        return t.stops.filter { max($0.arr, $0.dep) > now }.enumerated().map { Call(id: $0, name: stopName($1.id), time: $1.arr, stop: $1.id) }.filter { !$0.name.isEmpty }
    }
    struct Arrival: Identifiable { let id: Int, route: String, to: String, time: Double }
    func arrivals(_ station: Int) -> [Arrival] {
        guard let net, let trips = engine?.feeds.trips else { return [] }
        let now = Date().timeIntervalSince1970, mine = Set(net.stations[station].stops.flatMap { ["\($0)N", "\($0)S"] })
        var rows: [(String, String, Double)] = []
        for t in trips { for q in t.stops where mine.contains(q.id) && q.arr > now - 20 && q.arr < now + 1800 { let end = t.stops.last!.id; rows.append((net.canon(t.route), mine.contains(end) ? "Last stop" : stopName(end), q.arr)) } }
        return rows.sorted { $0.2 < $1.2 }.prefix(8).enumerated().map { Arrival(id: $0, route: $1.0, to: $1.1, time: $1.2) }
    }

    /// Debug conveniences for screenshots: -at zoom/lat/lon, -time Day, -weather Clear, -select id, -query text.
    private func applyLaunchArguments() {
        let d = UserDefaults.standard
        if let at = d.string(forKey: "at")?.split(separator: "/").compactMap({ Double($0) }), at.count == 3 { var c = engine!.camera; c.zoom = at[0]; c.x = Geo.x(lon: at[2]); c.y = Geo.y(lat: at[1]); engine!.set(c); camera = c }
        if let t = d.string(forKey: "time").flatMap(TimeMode.init) { time = t }
        if let w = d.string(forKey: "weather").flatMap(WeatherMode.init) { weather = w }
        if let e = engine { e.skies.apply(to: &e.renderer.env) }
        if let s = d.string(forKey: "select") { Task { try? await Task.sleep(for: .seconds(2)); self.go(to: s) } }
        if let q = d.string(forKey: "query") { Task { try? await Task.sleep(for: .seconds(2)); self.detent = .medium; self.query = q } }
        if let t = d.string(forKey: "routeTo") { Task { try? await Task.sleep(for: .seconds(2)); if let m = d.string(forKey: "mode").flatMap(TravelMode.init) { self.mode = m }; if let n = self.node(t) { self.directionsFrom = Waypoint(name: "Park Slope", x: self.camera.x, y: self.camera.y, here: false); self.directions(to: Waypoint(name: n.data.name, x: n.data.x, y: n.data.y, here: false)) } } }
    }
}
