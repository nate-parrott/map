import MapKit
import SwiftUI

struct PlaceView: View {
    @Environment(MapModel.self) private var model
    let selection: MapSelection

    var body: some View {
        VStack(spacing: 0) {
            header.padding(.horizontal, 18).padding(.top, 22).padding(.bottom, 12)
            Divider()
            ScrollView { VStack(alignment: .leading, spacing: 14) { content }.frame(maxWidth: .infinity, alignment: .leading).padding(18).padding(.bottom, 24) }
        }
    }
    private var node: SceneNode? { if case .node(let id) = selection { model.node(id) } else { nil } }
    private var title: (kicker: String, name: String) {
        switch selection {
        case .node(let id):
            guard let d = node?.data else { return ("", "") }
            let c = model.card(id)
            if let s = d.station, let st = model.net?.stations[s] { return (["under": "Subway station", "elevated": "Elevated station", "cut": "Open-cut station", "ferry": "Ferry landing"][st.kind.rawValue] ?? "Station", d.name) }
            if d.kind == .landmark { return (c?.built.map { "Landmark · \($0)" } ?? "Landmark", d.name) }
            if id.hasPrefix("drop-") { return ("Dropped pin", near?.hood.name ?? "Dropped pin") }
            return ([c?.hood ?? "", Trade.name(d.venue)].filter { !$0.isEmpty }.joined(separator: " · "), d.name)
        case .hood(let h): return ("Neighborhood · \(h.borough)", h.name)
        case .area(let n, let park, _, _): return (park ? "Park" : "Neighborhood", n)
        case .ride(let id, let kind, let label, let route):
            if kind == .train { let end = model.trainCalls(id).last?.name; return ("Subway train", end.map { "\(label) to \($0)" } ?? label) }
            return (kind == .bus ? "Bus" : "Ferry", kind == .ferry ? model.net?.routes[route]?.name ?? label : label)
        }
    }
    private var header: some View {
        HStack(alignment: .top) {
            VStack(alignment: .leading, spacing: 1) { Text(title.kicker).font(.subheadline).foregroundStyle(.secondary); Text(title.name).font(.title2.weight(.semibold)) }
            Spacer()
            if case .node(let id) = selection {
                let on = model.marked.contains(id)
                Button { model.setMark(id, !on) } label: { Image(systemName: on ? "bookmark.fill" : "bookmark").font(.system(size: 18, weight: .semibold)).foregroundStyle(on ? Color.orange : .primary).contentTransition(.symbolEffect(.replace)).frame(width: 44, height: 44).contentShape(Circle()) }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: .circle).accessibilityLabel(on ? "Remove mark" : "Mark")
            }
            Button { model.selection = nil } label: { Image(systemName: "xmark").font(.system(size: 15, weight: .bold)).foregroundStyle(.secondary).frame(width: 44, height: 44).contentShape(Circle()) }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: .circle).accessibilityLabel("Close")
        }
    }
    @ViewBuilder private var content: some View {
        switch selection {
        case .node(let id): if let d = node?.data { NodeBody(id: id, d: d) }
        case .hood(let h):
            Text(h.blurb)
            ForEach(h.facts, id: \.self) { Text($0).font(.subheadline).foregroundStyle(.secondary) }
            Nearby(x: h.x, y: h.y, except: "")
        case .area(_, _, let x, let y): Nearby(x: x, y: y, except: "")
        case .ride(let id, let kind, _, let route): RideBody(id: id, kind: kind, route: route)
        }
    }
    private var near: (hood: HoodData, d: Double)? {
        guard let n = node?.data, let hoods = model.engine?.renderer.manifest.hoods else { return nil }
        return hoods.map { ($0, hypot($0.x - n.x, $0.y - n.y)) }.min { $0.1 < $1.1 }
    }
}

private struct NodeBody: View {
    @Environment(MapModel.self) private var model
    let id: String, d: NodeData
    @State private var item: MKMapItem?
    @State private var look: MKLookAroundScene?
    private var card: Card? { model.card(id) }
    private var poi: MapPoi? { model.pois[id] }
    private var business: Bool { d.kind == .venue && !id.hasPrefix("drop-") }
    private var address: String { card?.address ?? poi.flatMap { $0.address.isEmpty ? nil : $0.address } ?? item?.placemark.title ?? "" }
    private var website: URL? { (card?.website ?? poi.flatMap { $0.website.isEmpty ? nil : $0.website }).flatMap(URL.init(string:)) ?? item?.url }

    var body: some View {
        actions
        if let s = d.station { StationBody(station: s) }
        if let c = card { Text(c.blurb) }
        if !address.isEmpty { Text(address).font(.subheadline).foregroundStyle(.secondary).textSelection(.enabled) }
        if let look { LookAroundPreview(scene: .constant(look)).frame(height: 170).clipShape(.rect(cornerRadius: 18)).transition(.opacity) }
        if let links = card?.links, !links.isEmpty { VStack(spacing: 10) { ForEach(links, id: \.url) { LinkCard(link: $0) } } }
        if card == nil && d.station == nil { Nearby(x: d.x, y: d.y, except: id) }
    }
    private var actions: some View {
        ScrollView(.horizontal) {
            HStack(spacing: 8) {
                Button { model.directions(to: Waypoint(name: d.name, x: d.x, y: d.y, here: false)) } label: { Label("Directions", systemImage: "arrow.triangle.turn.up.right.diamond.fill") }.buttonStyle(.glassProminent)
                if let w = website { Button { open(w) } label: { Label("Website", systemImage: "safari") } }
                if let tel = item?.phoneNumber?.filter({ $0.isNumber || $0 == "+" }), let u = URL(string: "tel:\(tel)") { SwiftUI.Link(destination: u) { Label("Call", systemImage: "phone.fill") } }
                if let item { Button { model.appleItem = item } label: { Label("Hours & more", systemImage: "info.circle") } }
                SwiftUI.Link(destination: maps("https://maps.apple.com/", ["q": d.name, "ll": "\(Geo.lat(y: d.y)),\(Geo.lon(x: d.x))"])) { Label("Apple Maps", systemImage: "map") }
                SwiftUI.Link(destination: maps("https://www.google.com/maps/search/", ["api": "1", "query": business || d.kind == .landmark ? [d.name, address.isEmpty ? "New York, NY" : address].joined(separator: " ") : "\(Geo.lat(y: d.y)),\(Geo.lon(x: d.x))"])) { Label("Google Maps", systemImage: "map") }
            }.buttonStyle(.glass).font(.subheadline.weight(.semibold)).labelStyle(.titleAndIcon).padding(.vertical, 2)
        }.scrollIndicators(.hidden).scrollClipDisabled()
        .task {
            item = model.items[id]
            if item == nil && (business || d.kind == .landmark) { item = await lookUp() }
            if d.station == nil { let s = try? await MKLookAroundSceneRequest(coordinate: .init(latitude: Geo.lat(y: d.y), longitude: Geo.lon(x: d.x))).scene; withAnimation(.smooth) { look = s } }
        }
    }
    private func open(_ u: URL) { if ["http", "https"].contains(u.scheme?.lowercased()) { model.page = Page(url: u) } else { UIApplication.shared.open(u) } }
    private func maps(_ base: String, _ q: [String: String]) -> URL { var c = URLComponents(string: base)!; c.queryItems = q.sorted { $0.key < $1.key }.map { .init(name: $0.key, value: $0.value) }; return c.url! }
    /// Finds the same business in MapKit, for its phone, site and hours.
    private func lookUp() async -> MKMapItem? {
        let r = MKLocalSearch.Request(), c = CLLocationCoordinate2D(latitude: Geo.lat(y: d.y), longitude: Geo.lon(x: d.x))
        r.naturalLanguageQuery = d.name; r.resultTypes = .pointOfInterest
        r.region = MKCoordinateRegion(center: c, latitudinalMeters: 500, longitudinalMeters: 500)
        let here = CLLocation(latitude: c.latitude, longitude: c.longitude), want = Set(fold(d.name).split(separator: " "))
        return try? await MKLocalSearch(request: r).start().mapItems.first { m in
            guard let l = m.placemark.location, l.distance(from: here) < (d.kind == .landmark ? 400 : 150) else { return false }
            return !want.isDisjoint(with: fold(m.name ?? "").split(separator: " ").filter { $0.count > 2 && $0 != "the" })
        }
    }
}
private struct LinkCard: View {
    @Environment(MapModel.self) private var model
    let link: Link
    var body: some View {
        Button { if let u = URL(string: link.url), u.scheme == "https" || u.scheme == "http" { model.page = Page(url: u) } } label: {
            VStack(alignment: .leading, spacing: 0) {
                if let s = link.image, let u = URL(string: s) { AsyncImage(url: u) { p in if let i = p.image { i.resizable().aspectRatio(contentMode: .fill).frame(height: 140).frame(maxWidth: .infinity).clipped() } } }
                VStack(alignment: .leading, spacing: 2) { Text(link.title).font(.subheadline.weight(.semibold)); Text(link.source).font(.footnote).foregroundStyle(.tint) }.padding(12).frame(maxWidth: .infinity, alignment: .leading).multilineTextAlignment(.leading)
            }.background(.fill.tertiary).clipShape(.rect(cornerRadius: 18)).contentShape(Rectangle())
        }.buttonStyle(.plain)
    }
}
private struct StationBody: View {
    @Environment(MapModel.self) private var model
    let station: Int
    var body: some View {
        let _ = model.tick
        if let s = model.net?.stations[station] {
            Bullets(routes: s.routes, size: 30)
            ForEach(model.arrivals(station)) { a in
                HStack { if let r = model.net?.routes[a.route] { Bullet(route: r) }; Text(a.to).lineLimit(1); Spacer(); Text(minutes(to: a.time)).monospacedDigit().foregroundStyle(.secondary) }.font(.subheadline)
            }
            let one = model.reach.values.filter { $0.transfers == 0 && $0.stops > 0 }.count, half = max(0, model.reach.values.filter { $0.minutes <= 30 }.count - 1)
            Text("\(one) stations on a one-seat ride (bright lines), \(half) within 30 minutes. Fainter lines are one change away.").font(.footnote).foregroundStyle(.secondary)
        }
    }
}
private struct RideBody: View {
    @Environment(MapModel.self) private var model
    let id: String, kind: Mover.Kind, route: String
    @State private var calls: [Call]?
    @State private var note: String?
    var body: some View {
        let _ = model.tick
        let list = kind == .train ? model.trainCalls(id) : calls?.filter { $0.time > Date().timeIntervalSince1970 - 30 }
        HStack {
            if let r = model.net?.routes[route], kind != .bus { Bullet(route: r, size: 32) }
            Spacer()
            Button { model.follow(id) } label: { Label("Follow", systemImage: "scope") }.buttonStyle(.glass).font(.subheadline.weight(.semibold))
        }
        if let list {
            if let f = list.first { Text("Next **\(f.name)**, \(minutes(to: f.time) == "now" ? "arriving now" : "in \(minutes(to: f.time))")"); CallList(calls: list, route: route, limit: kind == .bus ? 14 : 40) }
            else { Text(kind == .train ? "This train has finished its run." : "No upcoming stops are published for this one right now.").foregroundStyle(.secondary) }
        } else { ProgressView() }
        if let note { Text(note).font(.footnote).foregroundStyle(.secondary) }
        Color.clear.frame(height: 0).task {
            if kind == .train { return }
            while !Task.isCancelled { await load(); try? await Task.sleep(for: .seconds(20)) }
        }
    }
    private func load() async {
        if id.hasPrefix("si:") {
            let now = Date().timeIntervalSince1970, m = (now / 60).truncatingRemainder(dividingBy: 30), to = String(id.dropFirst(3)), back = to == "fStGeorge" ? "fWhitehall" : "fStGeorge"
            let arrive = now + (Life.siCrossing - m) * 60, home = now + (30 - m + Life.siCrossing) * 60
            calls = (m < Life.siCrossing ? [Call(id: 0, name: model.stopName(to), time: arrive, stop: to)] : []) + [Call(id: 1, name: model.stopName(back), time: home, stop: back)]
            note = "There is no live feed for this boat. Times assume a departure every half hour."
            return
        }
        guard let v = model.engine?.feeds.vehicles[id] else { calls = []; return }
        if kind == .bus { do { calls = try await model.engine!.feeds.busCalls(v); note = nil } catch { calls = calls ?? []; note = "Couldn’t reach the live feed just now." } }
        else { let r = await model.engine!.feeds.ferryCalls(v) { model.stopName($0) }; calls = r.calls.filter { !$0.name.isEmpty }; note = r.scheduled && !r.calls.isEmpty ? "Timetable times; live predictions aren’t available for this trip." : nil }
    }
}
/// Describes any spot from what the map already knows.
struct Nearby: View {
    @Environment(MapModel.self) private var model
    let x: Double, y: Double, except: String
    var body: some View {
        let dist = { (a: Double, b: Double) in hypot(a - x, b - y) * model.mpw }
        if let m = model.engine?.renderer.manifest, let scene = model.scene {
            if let h = m.hoods.min(by: { dist($0.x, $0.y) < dist($1.x, $1.y) }), dist(h.x, h.y) < 2500, dist(h.x, h.y) > 5 { Button("In or near \(h.name)") { model.selection = .hood(h) } }
            ForEach(m.transit.stations.map { ($0, dist($0.x, $0.y)) }.filter { $0.1 < 1800 }.sorted { $0.1 < $1.1 }.prefix(3), id: \.0.id) { s, d in
                Button { model.go(to: m.nodes[s.node].id) } label: { HStack { VStack(alignment: .leading, spacing: 3) { Text(s.name).font(.subheadline.weight(.semibold)); Bullets(routes: Array(s.routes.prefix(8)), size: 18) }; Spacer(); Text("\(max(1, Int(d / 80))) min walk").font(.footnote).foregroundStyle(.secondary) }.frame(minHeight: 44).contentShape(Rectangle()) }.buttonStyle(.plain)
            }
            ForEach(scene.nodes.filter { !$0.temporary && $0.data.kind != .station && $0.data.id != except }.map { ($0, dist($0.data.x, $0.data.y)) }.filter { $0.1 < 900 }.sorted { $0.1 < $1.1 }.prefix(6), id: \.0.data.id) { n, d in
                PlaceRow(name: n.data.name, detail: "\(n.data.kind == .landmark ? "Landmark" : Trade.name(n.data.venue)) · \(max(1, Int(d / 80))) min walk", icon: n.data.kind == .landmark ? "star.fill" : Trade.icon(n.data.venue)) { model.go(to: n.data.id) }
            }
        }
    }
}
