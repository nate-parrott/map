// Every finger on the map. Whenever one lands or lifts, the ground is taken again under those that
// remain, so nothing jumps; speeds carry across the hand-over, so a pinch whose fingers leave a
// moment apart still coasts.
import UIKit

/// The hand on the map, free of UIKit so it can be replayed (see MotionReplay).
@MainActor final class Hand {
    enum Mode { case undecided, pan, pinch, tilt, slide }
    private(set) var mode = Mode.undecided
    private(set) var moving = false
    /// this touch has moved the map, so it is no tap
    private(set) var stirred = false
    private let engine: MapEngine
    private var fingers: [(id: Int, p: CGPoint)] = []
    private var start: (p: CGPoint, span: Double, angle: Double) = (.zero, 1, 0)
    private var base: (span: Double, angle: Double, zoom: Double, bearing: Double, tilt: Double, y: Double) = (1, 0, 0, 0, 0, 0)
    private var turning = false, starts: [Int: CGPoint] = [:]
    private var vx = Velocity(), vy = Velocity(), vz = Velocity(), vb = Velocity()
    private var parting: (t: Double, v: CGPoint, zoom: Double, turn: Double)?
    private var lastTap: (t: Double, p: CGPoint) = (0, .zero)
    init(_ e: MapEngine) { engine = e }

    var count: Int { fingers.count }
    private var here: CGPoint { let n = Double(max(1, fingers.count)); return fingers.reduce(.zero) { CGPoint(x: $0.x + $1.p.x / n, y: $0.y + $1.p.y / n) } }
    private var spread: (span: Double, angle: Double) {
        guard fingers.count > 1 else { return (1, 0) }
        let a = fingers[0].p, b = fingers[1].p
        return (max(24, hypot(b.x - a.x, b.y - a.y)), atan2(b.y - a.y, b.x - a.x) * 180 / .pi)
    }
    /// Takes the ground under whichever fingers are down now.
    private func retake() {
        let s = spread
        engine.grab(here)
        base = (s.span, s.angle, engine.held.zoom, engine.held.bearing, engine.held.tilt, here.y)
        start = (here, s.span, s.angle)
        starts = Dictionary(uniqueKeysWithValues: fingers.map { ($0.id, $0.p) })
        turning = false
        vx.reset(); vy.reset(); vz.reset(); vb.reset()
    }
    func down(_ id: Int, _ p: CGPoint, _ t: Double) {
        if !moving { engine.stop() }
        if fingers.isEmpty { stirred = false }
        fingers.append((id, p))
        parting = nil
        mode = !moving && fingers.count == 1 && t - lastTap.t < 0.32 && hypot(p.x - lastTap.p.x, p.y - lastTap.p.y) < 44 ? .slide : fingers.count == 2 || !moving ? .undecided : mode
        retake()
    }
    private func decide() -> Bool {
        let p = here, moved = hypot(p.x - start.p.x, p.y - start.p.y)
        if fingers.count == 1 {
            if moved < (mode == .slide ? 5 : moving ? 2 : 8) { return false }
            if mode != .slide { mode = .pan }
            return true
        }
        let s = spread, grew = abs(s.span - start.span), spun = abs(Self.wrap(s.angle - start.angle))
        let d = fingers.map { f -> CGPoint in let a = starts[f.id] ?? f.p; return CGPoint(x: f.p.x - a.x, y: f.p.y - a.y) }
        // two level fingers moving up or down together, neither pinching nor twisting
        let level = abs(sin(start.angle * .pi / 180)) < 0.62, together = d.count == 2 && d.allSatisfy { abs($0.y) > 9 && abs($0.y) > abs($0.x) * 1.8 } && d[0].y * d[1].y > 0
        if level && together && grew < 14 && spun < 8 { mode = .tilt } else if grew > 9 || spun > 9 || moved > 14 { mode = .pinch } else { return false }
        return true
    }
    private static func wrap(_ d: Double) -> Double { let r = d.truncatingRemainder(dividingBy: 360); return r > 180 ? r - 360 : r < -180 ? r + 360 : r }

    /// Returns true once the map is being moved.
    @discardableResult func move(_ moves: [(id: Int, p: CGPoint)], _ t: Double) -> Bool {
        if fingers.isEmpty { return false }
        for m in moves { if let i = fingers.firstIndex(where: { $0.id == m.id }) { fingers[i].p = m.p } }
        if !moving || mode == .undecided {
            if !decide() { return moving }
            let keep = mode
            retake() // the few points spent deciding don't count, so the map never lurches
            mode = keep; moving = true; stirred = true
            return true
        }
        let p = here
        switch mode {
        case .pan: engine.drag(to: p); vx.add(p.x, t); vy.add(p.y, t)
        case .slide: let z = base.zoom + (p.y - base.y) / 105; engine.drag(to: start.p, zoom: z); vz.add(z, t)
        case .tilt: engine.drag(to: start.p, tilt: base.tilt - (p.y - base.y) * 0.16)
        case .pinch:
            let s = spread, z = base.zoom + log2(s.span / base.span)
            if !turning, abs(Self.wrap(s.angle - base.angle)) > 11 + min(16, abs(z - base.zoom) * 18) { turning = true; base.angle = s.angle; base.bearing = engine.held.bearing }
            let b = turning ? base.bearing - Self.wrap(s.angle - base.angle) : nil
            engine.drag(to: p, zoom: z, bearing: b)
            vx.add(p.x, t); vy.add(p.y, t); vz.add(z, t)
            if let b { vb.add(b, t) }
        case .undecided: break
        }
        return true
    }
    func up(_ id: Int, _ t: Double) {
        guard fingers.contains(where: { $0.id == id }) else { return }
        let before = here, v = CGPoint(x: vx.at(t), y: vy.at(t)), zv = vz.at(t), tv = turning ? vb.at(t) : 0
        fingers.removeAll { $0.id == id }
        if !fingers.isEmpty {
            // one finger is still down: remember the speed, hand the map to it
            if moving, mode == .pinch { parting = (t, v, zv, tv) }
            mode = .undecided
            retake()
            return
        }
        defer { moving = false; mode = .undecided; parting = nil }
        if !moving { lastTap = (t, before); return }
        lastTap.t = 0
        if let q = parting, t - q.t < 0.14 { engine.release(q.v, zoom: q.zoom, turn: q.turn, at: before); return }
        engine.release(mode == .pan || mode == .pinch ? v : .zero, zoom: mode == .pinch || mode == .slide ? zv : 0, turn: mode == .pinch ? tv : 0, at: mode == .slide || mode == .tilt ? start.p : before)
    }
}

/// Feeds a Hand from real touches.
final class MapTouches: UIGestureRecognizer {
    let hand: Hand
    private var touches: [ObjectIdentifier: UITouch] = [:]
    init(_ e: MapEngine) { hand = Hand(e); super.init(target: nil, action: nil); cancelsTouchesInView = false; delaysTouchesEnded = false }
    private func id(_ t: UITouch) -> Int { ObjectIdentifier(t).hashValue }
    override func touchesBegan(_ touches: Set<UITouch>, with e: UIEvent) { for t in touches { if hand.count < 2 { hand.down(id(t), t.location(in: view), e.timestamp) } else { ignore(t, for: e) } } }
    override func touchesMoved(_ touches: Set<UITouch>, with e: UIEvent) {
        // all of them, every time: one finger's move must be read with the other where it now is
        let now = (e.touches(for: self) ?? touches).filter { $0.phase != .ended && $0.phase != .cancelled }
        if hand.move(now.map { (id($0), $0.location(in: view)) }, e.timestamp) { state = state == .possible ? .began : .changed }
    }
    override func touchesEnded(_ touches: Set<UITouch>, with e: UIEvent) { lift(touches, e, .ended) }
    override func touchesCancelled(_ touches: Set<UITouch>, with e: UIEvent) { lift(touches, e, .cancelled) }
    private func lift(_ touches: Set<UITouch>, _ e: UIEvent, _ end: UIGestureRecognizer.State) {
        for t in touches { hand.up(id(t), e.timestamp) }
        if hand.count == 0 { state = state == .possible ? .failed : end } else if state != .possible { state = .changed }
    }
    override func canPrevent(_ g: UIGestureRecognizer) -> Bool { true }
    override func canBePrevented(by g: UIGestureRecognizer) -> Bool { false }
}
