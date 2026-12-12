// The map as a SwiftUI view: a Metal layer, native gesture recognizers, and bindings.
import SwiftUI

struct ClayMapView: UIViewRepresentable {
    let engine: MapEngine
    @Binding var camera: Camera
    var onTap: (MapEngine.Hit?) -> Void = { _ in }
    var onLongPress: (V2) -> Void = { _ in }

    func makeUIView(context: Context) -> MapSurface { MapSurface(engine) }
    func updateUIView(_ v: MapSurface, context: Context) {
        v.onTap = onTap; v.onLongPress = onLongPress
        engine.onCamera = { c in if camera != c { camera = c } }
        // the binding was moved from outside
        var mine = camera; mine.width = engine.camera.width; mine.height = engine.camera.height
        if mine != engine.camera && camera != v.sent { engine.set(mine) }
        v.sent = camera
    }
}

final class MapSurface: UIView, UIGestureRecognizerDelegate {
    override class var layerClass: AnyClass { CAMetalLayer.self }
    private var metal: CAMetalLayer { layer as! CAMetalLayer }
    private let engine: MapEngine
    private var link: CADisplayLink?, last = 0.0
    var onTap: (MapEngine.Hit?) -> Void = { _ in }, onLongPress: (V2) -> Void = { _ in }
    /// the last camera the binding showed us
    var sent = Camera()
    private let scroll = UIPanGestureRecognizer(), spread = UIPinchGestureRecognizer() // trackpads and mice only
    private lazy var fingers = MapTouches(engine)
    #if DEBUG
    private var replay: MotionReplay?
    #endif
    private var spread0 = 0.0, deselect: DispatchWorkItem?

    init(_ e: MapEngine) {
        engine = e
        super.init(frame: .zero)
        metal.device = e.device; metal.pixelFormat = .bgra8Unorm; metal.framebufferOnly = true; metal.maximumDrawableCount = 3
        isMultipleTouchEnabled = true
        isAccessibilityElement = true; accessibilityLabel = "Map of New York City"; accessibilityIdentifier = "map"; accessibilityTraits = .allowsDirectInteraction
        addGestureRecognizer(fingers)
        scroll.allowedScrollTypesMask = .all; scroll.allowedTouchTypes = []; scroll.addTarget(self, action: #selector(scrolled)); addGestureRecognizer(scroll)
        spread.allowedTouchTypes = []; spread.addTarget(self, action: #selector(spreadOut)); addGestureRecognizer(spread)
        let twice = UITapGestureRecognizer(target: self, action: #selector(doubleTapped)); twice.numberOfTapsRequired = 2
        let pair = UITapGestureRecognizer(target: self, action: #selector(twoFingerTapped)); pair.numberOfTouchesRequired = 2
        let once = UITapGestureRecognizer(target: self, action: #selector(tapped))
        let press = UILongPressGestureRecognizer(target: self, action: #selector(pressed)); press.minimumPressDuration = 0.45
        #if DEBUG
        if let m = UserDefaults.standard.string(forKey: "motion") { DispatchQueue.main.asyncAfter(deadline: .now() + 4) { [self] in replay = MotionReplay(m, fingers.hand) } }
        #endif
        for g in [twice, pair, once, press] { g.delegate = self; addGestureRecognizer(g) }
    }
    required init?(coder: NSCoder) { fatalError() }
    override var accessibilityValue: String? { get { let c = engine.camera; return String(format: "zoom %.2f, latitude %.5f, longitude %.5f, bearing %.0f, tilt %.0f", c.zoom, Geo.lat(y: c.y), Geo.lon(x: c.x), c.bearing, c.tilt) } set {} }
    override func didMoveToWindow() {
        super.didMoveToWindow()
        link?.invalidate(); link = nil
        guard window != nil else { return }
        let l = CADisplayLink(target: self, selector: #selector(tick))
        l.preferredFrameRateRange = CAFrameRateRange(minimum: 30, maximum: 120, preferred: 120)
        l.add(to: .main, forMode: .common)
        link = l
    }
    override func layoutSubviews() {
        super.layoutSubviews()
        let s = window?.screen.scale ?? 3
        metal.contentsScale = min(s, 3)
        metal.drawableSize = CGSize(width: bounds.width * metal.contentsScale, height: bounds.height * metal.contentsScale)
        engine.resize(bounds.size)
    }
    @objc private func tick(_ l: CADisplayLink) {
        if bounds.width < 2 || UIApplication.shared.applicationState == .background { return }
        // the idle city runs at 30 fps; anything being touched or easing runs at full rate
        let calm = UIAccessibility.isReduceMotionEnabled, gap = l.timestamp - last, busy = engine.moving || fingers.hand.count > 0
        if !busy && gap < (calm ? 0.95 : 1 / 31.0) { return }
        let dt = last == 0 ? 1 / 60.0 : min(0.05, gap)
        last = l.timestamp
        engine.draw(metal, dt: dt, calm: calm)
    }

    // ---- taps and presses live alongside MapTouches, which owns every drag
    func gestureRecognizer(_ a: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith b: UIGestureRecognizer) -> Bool { b is MapTouches || (a is UITapGestureRecognizer && b is UITapGestureRecognizer) }
    @objc private func tapped(_ g: UITapGestureRecognizer) {
        if fingers.hand.stirred { return }
        let hit = engine.pick(g.location(in: self))
        deselect?.cancel()
        // picking something is instant; letting go waits, in case this is half of a double tap
        if hit != nil { onTap(hit); return }
        let w = DispatchWorkItem { [weak self] in self?.onTap(nil) }
        deselect = w
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.32, execute: w)
    }
    @objc private func doubleTapped(_ g: UITapGestureRecognizer) { deselect?.cancel(); if !fingers.hand.stirred { engine.ease(zoom: 1, at: g.location(in: self)) } }
    @objc private func twoFingerTapped(_ g: UITapGestureRecognizer) { if !fingers.hand.stirred { engine.ease(zoom: -1, at: g.location(in: self)) } }
    @objc private func pressed(_ g: UILongPressGestureRecognizer) {
        if g.state != .began || fingers.hand.stirred { return }
        let p = g.location(in: self)
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        onLongPress(engine.camera.mercator(p.x, p.y))
    }
    @objc private func scrolled(_ g: UIPanGestureRecognizer) {
        let p = g.location(in: self)
        switch g.state {
        case .began: engine.stop()
        case .changed: let d = g.translation(in: self); g.setTranslation(.zero, in: self); engine.scroll(d, at: p)
        case .ended: engine.release(g.velocity(in: self), at: p)
        default: break
        }
    }
    @objc private func spreadOut(_ g: UIPinchGestureRecognizer) {
        let p = g.location(in: self)
        switch g.state {
        case .began: engine.stop(); spread0 = engine.camera.zoom; engine.grab(p)
        case .changed: engine.drag(to: p, zoom: spread0 + log2(max(0.01, g.scale)))
        default: engine.release(.zero, at: p)
        }
    }
}
