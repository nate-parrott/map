import SwiftUI

struct DirectionsView: View {
    @Environment(MapModel.self) private var model
    var body: some View {
        @Bindable var model = model
        VStack(spacing: 12) {
            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 8) {
                    end("circle", model.directionsFrom?.name ?? "Choose a starting point")
                    end("mappin.circle.fill", model.directionsTo?.name ?? "")
                }
                Spacer()
                Button { model.swapEnds() } label: { Image(systemName: "arrow.up.arrow.down").frame(width: 44, height: 44).contentShape(Circle()) }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: .circle).disabled(model.directionsFrom == nil).accessibilityLabel("Swap start and end")
                Button { model.endDirections() } label: { Image(systemName: "xmark").fontWeight(.bold).foregroundStyle(.secondary).frame(width: 44, height: 44).contentShape(Circle()) }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: .circle).accessibilityLabel("End directions")
            }
            Picker("Travel mode", selection: $model.mode) { ForEach(TravelMode.allCases) { Label($0.rawValue, systemImage: $0.icon).tag($0) } }.pickerStyle(.segmented)
            ScrollView { VStack(alignment: .leading, spacing: 12) { result }.frame(maxWidth: .infinity, alignment: .leading).padding(.bottom, 24) }
        }.padding(.horizontal, 18).padding(.top, 22)
    }
    private func end(_ icon: String, _ name: String) -> some View { Label { Text(name).font(.body.weight(.semibold)).lineLimit(1) } icon: { Image(systemName: icon).foregroundStyle(.tint) } }
    @ViewBuilder private var result: some View {
        switch model.planning {
        case .idle, .working: ProgressView().frame(maxWidth: .infinity).padding(.top, 20)
        case .failed(let m):
            Text(m).foregroundStyle(.secondary)
            if model.directionsFrom == nil { Button("Use the middle of the map") { model.startFromCenter() }.buttonStyle(.bordered).buttonBorderShape(.capsule) }
        case .ready(let p):
            HStack(alignment: .firstTextBaseline) { Text(p.minutes >= 60 ? "\(Int(p.minutes) / 60) h \(Int(p.minutes) % 60) min" : "\(max(1, Int(p.minutes.rounded()))) min").font(.title.weight(.semibold)); if p.meters > 0 { Text(Directions.distance(p.meters)).foregroundStyle(.secondary) } }
            ForEach(p.steps) { s in
                HStack(spacing: 12) {
                    if let r = s.route.flatMap({ model.net?.routes[$0] }) { Bullet(route: r, size: 28).frame(minWidth: 34) } else { Image(systemName: s.icon).frame(width: 34).foregroundStyle(.secondary) }
                    Text(s.text).font(.subheadline)
                    Spacer()
                    Text(s.detail).font(.footnote).foregroundStyle(.secondary)
                }.frame(minHeight: 40)
            }
            if model.mode == .transit { Text("Times are estimates from schedules plus typical waits. Subway, NYC Ferry and the Staten Island Ferry only.").font(.footnote).foregroundStyle(.secondary) }
        }
    }
}
