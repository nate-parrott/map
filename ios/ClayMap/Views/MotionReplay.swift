#if DEBUG
// Replays scripted fingers through the real Hand and engine in real time: `-motion lift -motionlog YES`.
// tools: ios/motion-check.py reads the log.
import UIKit

@MainActor final class MotionReplay: NSObject {
    typealias Key = (t: Double, x: Double, y: Double)
    static let scripts: [String: [(keys: [Key], up: Double)]] = [
        "lift": [([(0, 200, 400), (0.15, 200, 400), (0.6, 130, 320), (1.5, 130, 320)], 1.5), ([(0.03, 240, 460), (0.15, 240, 460), (0.6, 320, 600)], 0.62)],
        "flick": [([(0, 200, 400), (0.1, 200, 400), (0.35, 130, 300)], 0.36), ([(0.02, 240, 460), (0.1, 240, 460), (0.40, 320, 640)], 0.41)],
        "swap": [([(0, 120, 600), (0.5, 180, 480), (0.9, 180, 480)], 0.9), ([(0.6, 300, 300), (0.9, 300, 300), (1.4, 240, 420)], 1.45)],
        "slide": [([(0, 200, 400)], 0.06), ([(0.16, 200, 400), (0.22, 200, 400), (0.8, 200, 520)], 0.82)],
        "tilt": [([(0, 120, 500), (0.1, 120, 500), (0.6, 120, 380)], 0.65), ([(0.01, 280, 505), (0.1, 280, 505), (0.6, 280, 385)], 0.65)],
        "swipe": [([(0, 320, 600), (0.16, 120, 380)], 0.165)],
        "out": [([(0, 190, 400), (0.5, 100, 250)], 0.5), ([(0.02, 210, 430), (0.5, 320, 640)], 0.52)],
        "edge": [([(0, 60, 400), (0.12, 380, 400)], 0.125), ([(0.4, 60, 400), (0.52, 380, 400)], 0.525), ([(0.8, 60, 400), (0.92, 380, 400)], 0.925)],
        "twist": [([(0, 120, 400), (0.5, 160, 300)], 0.52), ([(0, 280, 400), (0.5, 240, 500)], 0.52)],
    ]
    private let hand: Hand, script: [(keys: [Key], up: Double)], t0 = CACurrentMediaTime()
    private var isDown: Set<Int> = [], done: Set<Int> = [], link: CADisplayLink?
    init?(_ name: String, _ h: Hand) { guard let s = Self.scripts[name] else { return nil }; hand = h; script = s; super.init(); link = CADisplayLink(target: self, selector: #selector(tick)); link!.add(to: .main, forMode: .common) }
    @objc private func tick() {
        let t = CACurrentMediaTime() - t0, now = CACurrentMediaTime()
        var moves: [(id: Int, p: CGPoint)] = []
        for (i, f) in script.enumerated() where !done.contains(i) && t >= f.keys[0].t {
            let j = f.keys.lastIndex { $0.t <= t } ?? 0, a = f.keys[j], b = f.keys[min(j + 1, f.keys.count - 1)], k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0
            let p = CGPoint(x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k)
            if isDown.insert(i).inserted { hand.down(i, p, now) } else if t >= f.up { done.insert(i); moves.append((i, p)); hand.move(moves, now); hand.up(i, now) } else { moves.append((i, p)) }
        }
        if !moves.isEmpty { hand.move(moves, now) }
        if done.count == script.count { link?.invalidate() }
    }
}
#endif
