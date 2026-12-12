import SwiftUI

@main struct ClayMapApp: App {
    @State private var model = MapModel()
    var body: some Scene { WindowGroup { RootView().environment(model).fontDesign(.rounded) } }
}
