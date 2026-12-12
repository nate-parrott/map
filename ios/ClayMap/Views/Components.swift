import SafariServices
import SwiftUI

extension Color { init(hex: String) { let c = hexRGB(hex); self.init(red: c.x, green: c.y, blue: c.z) } }

struct SafariView: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> SFSafariViewController { SFSafariViewController(url: url) }
    func updateUIViewController(_ v: SFSafariViewController, context: Context) {}
}

struct Bullet: View {
    let route: RouteData
    var size = 22.0
    var body: some View {
        let c = hexRGB(route.color), dark = c.x * 0.3 + c.y * 0.59 + c.z * 0.11 > 0.7
        Text(route.name).font(.system(size: size * (route.name.count > 1 ? 0.5 : 0.64), weight: .bold, design: .rounded)).lineLimit(1).fixedSize()
            .foregroundStyle(dark ? Color(white: 0.15) : .white).padding(.horizontal, route.name.count > 1 ? 6 : 0).frame(minWidth: size, minHeight: size)
            .background(Color(hex: route.color), in: RoundedRectangle(cornerRadius: route.ferry ? size * 0.3 : size / 2))
            .accessibilityLabel(route.ferry ? route.name : "\(route.name) train")
    }
}
struct Bullets: View {
    @Environment(MapModel.self) private var model
    let routes: [String]
    var size = 22.0
    var body: some View { FlowRow(spacing: 4) { ForEach(routes, id: \.self) { id in if let r = model.net?.routes[id] { Bullet(route: r, size: size) } } } }
}
/// Wraps its children like words.
struct FlowRow: Layout {
    var spacing = 6.0
    private func rows(_ p: ProposedViewSize, _ s: Subviews) -> (frames: [CGRect], size: CGSize) {
        var x = 0.0, y = 0.0, h = 0.0, w = 0.0, out: [CGRect] = []
        for v in s {
            let q = v.sizeThatFits(.unspecified)
            if x > 0 && x + q.width > (p.width ?? .infinity) { x = 0; y += h + spacing; h = 0 }
            out.append(CGRect(x: x, y: y, width: q.width, height: q.height))
            x += q.width + spacing; h = max(h, q.height); w = max(w, x - spacing)
        }
        return (out, CGSize(width: w, height: y + h))
    }
    func sizeThatFits(proposal p: ProposedViewSize, subviews s: Subviews, cache: inout ()) -> CGSize { rows(p, s).size }
    func placeSubviews(in b: CGRect, proposal p: ProposedViewSize, subviews s: Subviews, cache: inout ()) { for (v, f) in zip(s, rows(p, s).frames) { v.place(at: CGPoint(x: b.minX + f.minX, y: b.minY + f.minY), proposal: .unspecified) } }
}

func minutes(to t: Double) -> String { let m = (t - Date().timeIntervalSince1970) / 60; return m < 0.7 ? "now" : "\(Int(m.rounded())) min" }
func clock(_ t: Double) -> String { let f = DateFormatter(); f.timeStyle = .short; f.timeZone = TimeZone(identifier: "America/New_York"); return f.string(from: Date(timeIntervalSince1970: t)) }

/// The stops a vehicle still has to make, strung on its line.
struct CallList: View {
    @Environment(MapModel.self) private var model
    let calls: [Call], route: String
    var limit = 40
    var body: some View {
        let shown = Array(calls.prefix(limit)), color = Color(hex: model.net?.routes[route]?.color ?? "#2464b0")
        VStack(spacing: 0) {
            ForEach(shown) { c in
                let s = c.stop.flatMap { model.net?.stationAt($0) }.flatMap { model.net?.stations[$0] }
                Button { if let s, let id = model.engine?.renderer.manifest.nodes[s.node].id { model.go(to: id) } } label: {
                    HStack(spacing: 10) {
                        ZStack {
                            Rectangle().fill(color).frame(width: 5).padding(.top, c.id == shown.first?.id ? 20 : 0).padding(.bottom, c.id == shown.last?.id ? 20 : 0)
                            Circle().fill(c.id == shown.first?.id ? color : Color(.systemBackground)).overlay(Circle().strokeBorder(color, lineWidth: 3)).frame(width: 13, height: 13)
                        }.frame(width: 16)
                        VStack(alignment: .leading, spacing: 3) {
                            Text(c.name).font(.subheadline.weight(.semibold)).multilineTextAlignment(.leading)
                            if let others = s?.routes.filter({ $0 != route }), !others.isEmpty { Bullets(routes: Array(others.prefix(8)), size: 16) }
                        }
                        Spacer(minLength: 4)
                        VStack(alignment: .trailing) { Text(minutes(to: c.time)).font(.subheadline); Text(clock(c.time)).font(.caption).foregroundStyle(.secondary) }.monospacedDigit()
                    }.frame(minHeight: 44).contentShape(Rectangle())
                }.buttonStyle(.plain).disabled(s == nil)
            }
        }
        if calls.count > limit { Text("and \(calls.count - limit) more stops").font(.footnote).foregroundStyle(.secondary) }
    }
}
