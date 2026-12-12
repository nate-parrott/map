import MapKit
import SwiftUI

struct RootView: View {
    @Environment(MapModel.self) private var model
    @Environment(\.displayScale) private var scale
    @Environment(\.scenePhase) private var phase

    var body: some View {
        @Bindable var model = model
        GeometryReader { geo in
            ZStack(alignment: .topTrailing) {
                Color(hex: model.night ? "#0e1d31" : "#56b8c8").ignoresSafeArea()
                if let e = model.engine {
                    ClayMapView(engine: e, camera: $model.camera, onTap: model.tapped, onLongPress: model.dropPin).ignoresSafeArea().transition(.opacity)
                    MapControls().padding(.trailing, 14).padding(.top, 6)
                    Attribution().frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading).padding(.leading, 16).padding(.bottom, 92).opacity(model.detent == MapModel.peek ? 1 : 0)
                } else if let f = model.failure {
                    ContentUnavailableView("Map unavailable", systemImage: "map", description: Text(f))
                } else { ProgressView().controlSize(.large).tint(.white).frame(maxWidth: .infinity, maxHeight: .infinity) }
            }
            .animation(.smooth(duration: 0.5), value: model.engine == nil)
            .animation(.smooth, value: model.detent)
            .onChange(of: geo.size.height, initial: true) { model.height = geo.size.height + geo.safeAreaInsets.top + geo.safeAreaInsets.bottom }
        }
        .sheet(isPresented: .constant(model.engine != nil && !UserDefaults.standard.bool(forKey: "nosheet"))) {
            SheetView()
                .presentationDetents([MapModel.peek, .medium, .large], selection: $model.detent)
                .presentationBackgroundInteraction(.enabled(upThrough: .medium))
                .presentationDragIndicator(.visible)
                .presentationContentInteraction(.scrolls)
                .interactiveDismissDisabled()
        }
        .preferredColorScheme(model.night ? .dark : .light)
        .task { await model.start(scale: scale); model.active(phase != .background) }
        .onChange(of: phase) { model.active(phase == .active) }
        .sensoryFeedback(.selection, trigger: model.selection?.id)
        .sensoryFeedback(.impact(weight: .light), trigger: model.northTick)
    }
}

/// Floating Liquid Glass: one lens for sky and location, and a compass that buds off it.
private struct MapControls: View {
    @Environment(MapModel.self) private var model
    @Namespace private var glass
    var body: some View {
        let turned = abs(model.camera.bearing.truncatingRemainder(dividingBy: 360)) > 0.5 || abs(model.camera.tilt) > 0.5
        GlassEffectContainer(spacing: 14) {
            VStack(spacing: 10) {
                VStack(spacing: 0) {
                    Menu {
                        Picker("Time of day", systemImage: "clock", selection: Binding { model.time } set: { model.time = $0 }) { ForEach(TimeMode.allCases, id: \.self) { Label($0.rawValue, systemImage: $0.icon) } }.pickerStyle(.menu)
                        Picker("Weather", systemImage: "cloud.sun", selection: Binding { model.weather } set: { model.weather = $0 }) { ForEach(WeatherMode.allCases, id: \.self) { Label($0.rawValue, systemImage: $0.icon) } }.pickerStyle(.menu)
                        Divider()
                        Button("Credits", systemImage: "info.circle") { model.showCredits = true }
                    } label: { icon(model.night ? "moon.stars.fill" : "cloud.sun.fill") }.accessibilityLabel("Time and weather")
                    Divider().frame(width: 28).opacity(0.5)
                    Button { model.locate() } label: { icon(model.hasLocation ? "location.fill" : "location").contentTransition(.symbolEffect(.replace)) }.accessibilityLabel("My location")
                }
                .glassEffect(.regular.interactive(), in: .capsule).glassEffectID("main", in: glass)
                if turned {
                    Button { model.engine?.faceNorth() } label: {
                        ZStack {
                            Image(systemName: "triangle.fill").resizable().frame(width: 9, height: 13).foregroundStyle(.red).offset(y: -8)
                            Image(systemName: "triangle.fill").resizable().frame(width: 9, height: 13).foregroundStyle(.secondary).rotationEffect(.degrees(180)).offset(y: 8)
                        }.rotationEffect(.degrees(-model.camera.bearing)).rotation3DEffect(.degrees(model.engine.map { $0.camera.pitch * 180 / .pi * 0.7 } ?? 0), axis: (1, 0, 0)).frame(width: 50, height: 50).contentShape(Circle())
                    }
                    .glassEffect(.regular.interactive(), in: .circle).glassEffectID("compass", in: glass).accessibilityLabel("Face north")
                }
            }
        }
        .buttonStyle(.plain)
        .animation(.bouncy(duration: 0.45), value: turned)
    }
    private func icon(_ name: String) -> some View { Image(systemName: name).font(.system(size: 19, weight: .semibold)).foregroundStyle(.primary).frame(width: 50, height: 50).contentShape(Rectangle()) }
}
private struct Attribution: View {
    @Environment(MapModel.self) private var model
    var body: some View { Button { model.showCredits = true } label: { Text("© OpenStreetMap").font(.caption2.weight(.medium)).foregroundStyle(.secondary).padding(.horizontal, 8).padding(.vertical, 3).glassEffect(.regular, in: .capsule) }.buttonStyle(.plain) }
}

/// One sheet for everything: search, a place, a train, directions.
private struct SheetView: View {
    @Environment(MapModel.self) private var model
    var body: some View {
        @Bindable var model = model
        ZStack {
            // glass at rest; firmer once there is something to read
            Rectangle().fill(.background).opacity(model.detent == MapModel.peek ? 0 : 0.62).ignoresSafeArea()
            if model.directionsTo != nil { DirectionsView().transition(.move(edge: .trailing).combined(with: .opacity)) }
            else if let s = model.selection { PlaceView(selection: s).id(s.id).transition(.opacity.combined(with: .scale(scale: 0.97))) }
            else { SearchView().transition(.opacity) }
        }
        .animation(.smooth(duration: 0.32), value: model.selection?.id)
        .animation(.smooth(duration: 0.32), value: model.directionsTo == nil)
        .fontDesign(.rounded)
        .preferredColorScheme(model.night ? .dark : .light)
        .sheet(item: $model.page) { SafariView(url: $0.url).ignoresSafeArea() }
        .sheet(isPresented: $model.showCredits) { CreditsView() }
        .mapItemDetailSheet(item: $model.appleItem)
    }
}
private struct CreditsView: View {
    @Environment(\.dismiss) private var dismiss
    private let rows = [("Map data", "© OpenStreetMap contributors, via Protomaps", "https://www.openstreetmap.org/copyright"), ("Subway and buses", "Metropolitan Transportation Authority", "https://www.mta.info/developers"), ("Ferries", "NYC Ferry", "https://www.ferry.nyc"), ("Weather", "Open-Meteo", "https://open-meteo.com"), ("Addresses", "NYC Planning GeoSearch", "https://geosearch.planninglabs.nyc"), ("Place search, directions, Look Around", "Apple Maps", "https://www.apple.com/maps/")]
    var body: some View {
        NavigationStack {
            List(rows, id: \.0) { r in SwiftUI.Link(destination: URL(string: r.2)!) { VStack(alignment: .leading, spacing: 2) { Text(r.0).font(.headline); Text(r.1).font(.subheadline).foregroundStyle(.secondary) } }.tint(.primary) }
                .navigationTitle("Credits").navigationBarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", role: .close) { dismiss() } } }
        }.presentationDetents([.medium, .large])
    }
}
