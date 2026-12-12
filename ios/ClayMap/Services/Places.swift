// Search over what the map knows (knowledge base, stations, neighbourhoods, landmarks), joined by
// MapKit for everything else. Also Core Location.
import CoreLocation
import MapKit

struct SearchHit: Identifiable {
    enum Source { case node(SceneNode), hood(HoodData), apple(MKMapItem) }
    let id: String, name: String, detail: String, icon: String, x, y: Double, source: Source
}
func fold(_ s: String) -> String { s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil).replacingOccurrences(of: "[’'`]", with: "", options: .regularExpression).replacingOccurrences(of: "[^a-z0-9]+", with: " ", options: .regularExpression).trimmingCharacters(in: .whitespaces) }

enum Trade {
    static let names = ["grill": "Grill & barbecue", "noodles": "Noodles", "curry": "Curry & spice", "icecream": "Ice cream", "books": "Books", "theater": "Theater", "deli": "Deli & sandwiches", "taco": "Tacos & Mexican"]
    static func name(_ k: String?) -> String { guard let k else { return "" }; return names[k] ?? k.prefix(1).uppercased() + k.dropFirst() }
    static func icon(_ k: String?) -> String {
        switch k {
        case "coffee": "cup.and.saucer.fill"; case "bakery", "bagel": "birthday.cake.fill"; case "bar": "wineglass.fill"; case "beer": "mug.fill"; case "books": "books.vertical.fill"; case "museum": "building.columns.fill"; case "gallery": "photo.artframe"; case "theater": "theatermasks.fill"; case "music": "music.note"; case "cinema": "film.fill"; case "market": "basket.fill"; case "garden": "leaf.fill"; case "shop": "bag.fill"
        case nil: "mappin"
        default: "fork.knife"
        }
    }
    private static let apple: [(MKPointOfInterestCategory, String)] = [(.cafe, "coffee"), (.bakery, "bakery"), (.restaurant, "restaurant"), (.nightlife, "bar"), (.brewery, "beer"), (.winery, "bar"), (.museum, "museum"), (.theater, "theater"), (.movieTheater, "cinema"), (.library, "books"), (.foodMarket, "market"), (.park, "garden")]
    private static let words: [(String, String)] = [("pizz", "pizza"), ("bagel", "bagel"), ("taco|taqueria|mexic", "taco"), ("ramen|noodle|pho ", "noodles"), ("dumpling|dim sum", "dumpling"), ("burger", "burger"), ("ice cream|gelato|creamery", "icecream"), ("coffee|espresso|roaster", "coffee"), ("bak(ery|ed)|patisserie", "bakery"), ("deli|sandwich", "deli"), ("seafood|oyster|fish|sushi", "seafood"), ("bbq|barbecue|grill|steak", "grill"), ("curry|india|thai", "curry"), ("brew|beer", "beer"), ("wine|cocktail|bar$|tavern", "bar"), ("book", "books"), ("gallery", "gallery"), ("records|music", "music")]
    /// MapKit's category, sharpened by what the place calls itself.
    static func of(_ item: MKMapItem) -> String {
        let name = (item.name ?? "").lowercased(), base = apple.first { $0.0 == item.pointOfInterestCategory }?.1
        if base == nil || ["restaurant", "bakery", "bar", "coffee"].contains(base!), let w = words.first(where: { name.range(of: $0.0, options: .regularExpression) != nil })?.1 { return w }
        return base ?? "shop"
    }
}

@MainActor final class PlaceSearch {
    private struct Entry { let hit: SearchHit, name: String, what: String, boost: Double }
    private var index: [Entry] = []
    private var running: MKLocalSearch?
    /// what people type → how the knowledge base says it
    private static let means: [String: [String]] = ["bookstore": ["books"], "bookstores": ["books"], "cafe": ["coffee"], "drinks": ["bar", "beer"], "cocktails": ["bar"], "tacos": ["taco"], "sushi": ["seafood"], "dumplings": ["dumpling"], "bbq": ["grill"], "barbecue": ["grill"], "movies": ["cinema"], "art": ["gallery", "museum"], "groceries": ["market"], "food": ["restaurant"], "pizzeria": ["pizza"]]

    init(_ scene: MapScene, _ m: MapManifest) {
        for n in scene.nodes {
            let d = n.data, c = m.cards[d.id]
            let detail = d.kind == .station ? "Station" : d.kind == .landmark ? "Landmark" : [c?.hood ?? "", Trade.name(d.venue)].filter { !$0.isEmpty }.joined(separator: " · ")
            let icon = d.kind == .station ? "tram.fill" : d.kind == .landmark ? "star.fill" : Trade.icon(d.venue)
            index.append(Entry(hit: SearchHit(id: d.id, name: d.name, detail: detail, icon: icon, x: d.x, y: d.y, source: .node(n)), name: fold(d.name), what: fold(([d.venue ?? "", c?.hood ?? "", d.kind == .landmark ? "landmark" : ""] + (c?.tags ?? [])).joined(separator: " ")), boost: d.kind == .station ? 0.6 : 1.3))
        }
        for h in m.hoods { index.append(Entry(hit: SearchHit(id: "h-\(h.name)", name: h.name, detail: "Neighborhood · \(h.borough)", icon: "map.fill", x: h.x, y: h.y, source: .hood(h)), name: fold(h.name), what: "", boost: 1.6)) }
    }
    /// Instant results. `reach` = half-width of the view in mercator units; nearer is better.
    func local(_ text: String, _ cam: Camera) -> [SearchHit] {
        let q = fold(text)
        if q.count < 2 { return [] }
        let words = q.split(separator: " ").map(String.init), sense = words.map { w in Self.means[w] ?? [w.count > 4 && w.hasSuffix("s") ? String(w.dropLast()) : w] }
        let reach = min(cam.width, cam.height) / cam.worldSize * 0.7
        var out: [(SearchHit, Double)] = []
        for e in index {
            var s = e.boost
            let isA = sense.allSatisfy { ms in ms.contains { " \(e.what) ".contains(" \($0)") } }
            if isA { s += 1.2 }
            if e.name == q { s += 6 } else if "\(e.name) ".hasPrefix("\(q) ") { s += 3 } else if " \(e.name) ".contains(" \(q) ") { s += 2.2 } else if e.name.hasPrefix(q) { s += 1.4 } else if !isA {
                var ok = true
                for (i, w) in words.enumerated() { if " \(e.name)".contains(" \(w)") { s += 0.9 } else if sense[i].contains(where: { " \(e.what)".contains(" \($0)") }) { s += 1.1 } else { ok = false; break } }
                if !ok { continue }
            }
            s -= min(4, hypot(e.hit.x - cam.x, e.hit.y - cam.y) / reach * 0.9)
            out.append((e.hit, s))
        }
        return out.sorted { $0.1 > $1.1 }.prefix(24).map(\.0)
    }
    static let region = MKCoordinateRegion(center: .init(latitude: 40.70, longitude: -73.95), span: .init(latitudeDelta: 0.5, longitudeDelta: 0.6))
    /// MapKit's places near the view.
    func apple(_ text: String, _ cam: Camera) async -> [SearchHit] {
        running?.cancel()
        let r = MKLocalSearch.Request()
        r.naturalLanguageQuery = text
        let w = cam.width / cam.worldSize
        r.region = MKCoordinateRegion(center: .init(latitude: Geo.lat(y: cam.y), longitude: Geo.lon(x: cam.x)), span: .init(latitudeDelta: max(0.01, w * 360), longitudeDelta: max(0.01, w * 360)))
        r.resultTypes = [.pointOfInterest, .address]
        let s = MKLocalSearch(request: r)
        running = s
        guard let res = try? await s.start() else { return [] }
        return res.mapItems.compactMap { item in
            let c = item.placemark.coordinate
            guard abs(c.latitude - Self.region.center.latitude) < 0.28, abs(c.longitude - Self.region.center.longitude) < 0.34 else { return nil }
            let kind = Trade.of(item)
            return SearchHit(id: "mk-\(c.latitude),\(c.longitude),\(item.name ?? "")", name: item.name ?? "Place", detail: item.placemark.title ?? "", icon: Trade.icon(item.pointOfInterestCategory == nil ? nil : kind), x: Geo.x(lon: c.longitude), y: Geo.y(lat: c.latitude), source: .apple(item))
        }
    }
}

@MainActor final class Location: NSObject, CLLocationManagerDelegate {
    private let manager = CLLocationManager()
    var onChange: (V2?) -> Void = { _ in }
    private(set) var here: V2?
    private var waiting: [CheckedContinuation<V2?, Never>] = []
    override init() { super.init(); manager.delegate = self; manager.desiredAccuracy = kCLLocationAccuracyNearestTenMeters }
    var denied: Bool { manager.authorizationStatus == .denied || manager.authorizationStatus == .restricted }
    /// Asks once; nil if the answer is no.
    func find() async -> V2? {
        if denied { return nil }
        if let here { return here }
        return await withCheckedContinuation { c in waiting.append(c); manager.requestWhenInUseAuthorization(); manager.startUpdatingLocation() }
    }
    private func answer(_ v: V2?) { waiting.forEach { $0.resume(returning: v) }; waiting = [] }
    nonisolated func locationManager(_ m: CLLocationManager, didUpdateLocations l: [CLLocation]) {
        guard let c = l.last?.coordinate else { return }
        MainActor.assumeIsolated { here = V2(Geo.x(lon: c.longitude), Geo.y(lat: c.latitude)); onChange(here); answer(here) }
    }
    nonisolated func locationManagerDidChangeAuthorization(_ m: CLLocationManager) { MainActor.assumeIsolated { if denied { here = nil; onChange(nil); answer(nil) } else if m.authorizationStatus != .notDetermined { manager.startUpdatingLocation() } } }
    nonisolated func locationManager(_ m: CLLocationManager, didFailWithError e: Error) { MainActor.assumeIsolated { answer(here) } }
}
