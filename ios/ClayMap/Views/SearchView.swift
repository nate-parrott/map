import SwiftUI

struct SearchView: View {
    @Environment(MapModel.self) private var model
    @FocusState private var typing: Bool
    private let ideas = [("Pizza", "pizza"), ("Coffee", "coffee"), ("Bookstores", "bookstores"), ("Bars", "bar"), ("Museums", "museum"), ("Music", "music"), ("Bakeries", "bakery"), ("Parks", "parks")]

    var body: some View {
        @Bindable var model = model
        VStack(spacing: 0) {
            HStack(spacing: 10) {
                HStack(spacing: 9) {
                    Image(systemName: "magnifyingglass").font(.system(size: 17, weight: .semibold)).foregroundStyle(.secondary)
                    TextField("Pizza, bookstores, a place…", text: $model.query).focused($typing).submitLabel(.search).autocorrectionDisabled()
                        .onSubmit { if let h = model.nearHits.first ?? model.appleHits.first ?? model.farHits.first { model.open(h) } }
                    if model.searching { ProgressView().transition(.opacity) }
                    if !model.query.isEmpty && !typing { Button { model.clearSearch() } label: { Image(systemName: "xmark.circle.fill").foregroundStyle(.secondary) }.accessibilityLabel("Clear search") }
                }
                .padding(.horizontal, 16).frame(height: 50).background(.fill.tertiary, in: .capsule).contentShape(.capsule).onTapGesture { typing = true }
                if typing { Button { typing = false; model.clearSearch() } label: { Image(systemName: "xmark").font(.system(size: 16, weight: .semibold)).frame(width: 50, height: 50) }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: .circle).transition(.scale(scale: 0.5).combined(with: .opacity)).accessibilityLabel("Cancel search") }
            }
            .animation(.bouncy(duration: 0.35), value: typing)
            .padding(.horizontal, 16).padding(.top, 17).padding(.bottom, 12)
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 0) {
                    if model.query.count < 2 { home } else { results }
                }.padding(.horizontal, 16).padding(.bottom, 30)
            }.scrollDismissesKeyboard(.immediately)
        }
        .onChange(of: typing) { if typing && model.detent == MapModel.peek { model.detent = .large } }
    }
    @ViewBuilder private var home: some View {
        FlowRow(spacing: 8) {
            ForEach(ideas, id: \.0) { i in
                Button { model.query = i.0; model.detent = .medium } label: { Label(i.0, systemImage: Trade.icon(i.1 == "parks" ? "garden" : i.1)).font(.subheadline.weight(.medium)).padding(.horizontal, 12).frame(height: 40).background(.fill.tertiary, in: .capsule) }.buttonStyle(.plain)
            }
        }.padding(.vertical, 8)
        if !model.recents.isEmpty {
            Text("Recent").font(.headline).padding(.top, 14)
            ForEach(model.recents.prefix(5), id: \.self) { q in PlaceRow(name: q, detail: "", icon: "clock.arrow.circlepath") { model.query = q; model.detent = .medium } }
        }
        if !model.marked.isEmpty {
            Text("Marked").font(.headline).padding(.top, 14)
            ForEach(model.marked.sorted(), id: \.self) { id in if let n = model.node(id) { PlaceRow(name: n.data.name, detail: model.card(id)?.hood ?? "", icon: "bookmark.fill") { model.go(to: id) } } }
        }
    }
    @ViewBuilder private var results: some View {
        ForEach(model.nearHits) { h in PlaceRow(name: h.name, detail: h.detail, icon: h.icon) { model.open(h) } }
        if !model.appleHits.isEmpty {
            Text("From Apple Maps").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary).padding(.top, 16).padding(.bottom, 2)
            ForEach(model.appleHits) { h in PlaceRow(name: h.name, detail: h.detail, icon: h.icon) { model.open(h) } }
        }
        if !model.farHits.isEmpty {
            Text("Farther away").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary).padding(.top, 16).padding(.bottom, 2)
            ForEach(model.farHits) { h in PlaceRow(name: h.name, detail: h.detail, icon: h.icon) { model.open(h) } }
        }
        if model.hits.isEmpty && model.appleHits.isEmpty && !model.searching { ContentUnavailableView.search(text: model.query).padding(.top, 20) }
    }
}
struct PlaceRow: View {
    let name: String, detail: String, icon: String
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                Image(systemName: icon).font(.system(size: 15, weight: .semibold)).foregroundStyle(.tint).frame(width: 36, height: 36).background(.tint.opacity(0.12), in: Circle())
                VStack(alignment: .leading, spacing: 1) { Text(name).font(.body.weight(.semibold)).lineLimit(2); if !detail.isEmpty { Text(detail).font(.subheadline).foregroundStyle(.secondary).lineLimit(2) } }.multilineTextAlignment(.leading)
                Spacer(minLength: 0)
            }.frame(minHeight: 54).contentShape(Rectangle())
        }.buttonStyle(.plain)
    }
}
