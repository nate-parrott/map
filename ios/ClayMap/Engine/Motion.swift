// The physics of touch, matched to UIScrollView: momentum that decays, edges that give, and
// critically damped springs that take over without a seam.
import Foundation

/// A damped spring in Apple's terms: `response` ≈ seconds to settle, `damping` 1 = no overshoot.
struct Spring {
    var value: Double, velocity = 0.0, target: Double
    var response = 0.35, damping = 1.0
    init(_ v: Double, response: Double = 0.35, damping: Double = 1) { value = v; target = v; self.response = response; self.damping = damping }
    var settled: Bool { abs(value - target) < 0.0004 && abs(velocity) < 0.004 }
    /// Exact solution over dt, so it behaves the same at 30 and 120 fps.
    mutating func step(_ dt: Double) {
        if settled { value = target; velocity = 0; return }
        let w = 2 * .pi / response, x = value - target
        if damping >= 1 {
            let c = velocity + w * x, e = exp(-w * dt)
            value = target + (x + c * dt) * e
            velocity = (c - w * (x + c * dt)) * e
        } else {
            let wd = w * (1 - damping * damping).squareRoot(), g = damping * w, e = exp(-g * dt), b = (velocity + g * x) / wd, s = sin(wd * dt), k = cos(wd * dt)
            value = target + e * (x * k + b * s)
            velocity = e * ((b * wd - g * x) * k - (x * wd + g * b) * s)
        }
    }
}
/// How far past an edge something shows when pulled `x` past it (UIScrollView's curve).
func rubber(_ x: Double, _ dimension: Double) -> Double { x == 0 ? 0 : (x < 0 ? -1 : 1) * (1 - 1 / (abs(x) * 0.55 / dimension + 1)) * dimension }
func rubberClamp(_ v: Double, _ lo: Double, _ hi: Double, _ dimension: Double) -> Double { v < lo ? lo + rubber(v - lo, dimension) : v > hi ? hi + rubber(v - hi, dimension) : v }

/// Recent samples of a moving value → its speed when let go.
struct Velocity {
    private var samples: [(t: Double, v: Double)] = []
    mutating func reset() { samples = [] }
    mutating func add(_ v: Double, _ t: Double) { samples.append((t, v)); while samples.count > 2 && t - samples[0].t > 0.1 { samples.removeFirst() } }
    /// per second; zero if the finger had already stopped
    func at(_ t: Double) -> Double {
        guard let a = samples.first, let b = samples.last, b.t - a.t > 0.006, t - b.t < 0.07 else { return 0 }
        return (b.v - a.v) / (b.t - a.t)
    }
}

/// The smooth way between two views (van Wijk & Nuij): pulls back for long trips, then lands.
struct FlightPath {
    private let x0, y0, dx, dy, w0, u1, S, r0, k: Double, straight: Bool, rho = 1.35
    init(from a: Camera, to b: Camera) {
        x0 = a.x; y0 = a.y; dx = b.x - a.x; dy = b.y - a.y
        let view = max(a.width, a.height) / Geo.tilePx
        w0 = view * exp2(-a.zoom)
        let w1 = view * exp2(-b.zoom)
        u1 = hypot(dx, dy)
        straight = u1 < w0 * 1e-4
        k = w1 < w0 ? -1 : 1
        if straight { S = abs(log(w1 / w0)) / rho; r0 = 0; return }
        let d2 = rho * rho
        let b0 = (w1 * w1 - w0 * w0 + d2 * d2 * u1 * u1) / (2 * w0 * d2 * u1), b1 = (w1 * w1 - w0 * w0 - d2 * d2 * u1 * u1) / (2 * w1 * d2 * u1)
        r0 = log((b0 * b0 + 1).squareRoot() - b0)
        let r1 = log((b1 * b1 + 1).squareRoot() - b1)
        S = (r1 - r0) / rho
    }
    var length: Double { S }
    /// Progress 0…1 → centre and zoom.
    func at(_ f: Double, _ cam: Camera) -> (x: Double, y: Double, zoom: Double) {
        let s = f * S, view = max(cam.width, cam.height) / Geo.tilePx
        if straight { return (x0 + dx * f, y0 + dy * f, log2(view / (w0 * exp(k * rho * s)))) }
        let u = w0 / (rho * rho) * (cosh(r0) * tanh(rho * s + r0) - sinh(r0)), w = w0 * cosh(r0) / cosh(rho * s + r0), t = u / u1
        return (x0 + dx * t, y0 + dy * t, log2(view / w))
    }
}
