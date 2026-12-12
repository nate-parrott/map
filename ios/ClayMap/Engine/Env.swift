// Time of day and weather → light.
import Foundation

struct Env {
    var time = 0.0
    /// -1 deep night … 0 horizon … 1 midday
    var sun = 0.8
    var cloud = 0.0, rain = 0.0, snow = 0.0, ground = 0.0, fog = 0.0, wet = 0.0, wind = 0.4
    /// 1 while a station is selected: the rest of the map steps back
    var focus = 0.0

    struct Look { let key, sky, bounce: C3 }
    private static let day = Look(key: C3(1.38, 1.20, 0.98), sky: C3(0.58, 0.64, 0.76), bounce: C3(0.56, 0.47, 0.40))
    private static let gold = Look(key: C3(1.42, 0.92, 0.52), sky: C3(0.50, 0.48, 0.62), bounce: C3(0.52, 0.38, 0.34))
    private static let dark = Look(key: C3(0.24, 0.29, 0.46), sky: C3(0.17, 0.22, 0.38), bounce: C3(0.22, 0.17, 0.18))
    private static let dull = Look(key: C3(0.56, 0.57, 0.60), sky: C3(0.66, 0.70, 0.77), bounce: C3(0.42, 0.40, 0.40))

    var night: Double { 1 - smoothstep(-0.14, 0.06, sun) }
    /// Descending ramp, like the web's `step(0.42, 0.08, …)`.
    private var goldness: Double { let t = clamp((sun - 0.42) / (0.08 - 0.42), 0, 1); return t * t * (3 - 2 * t) * (1 - night) }
    struct Light { let key, sky, bounce: C3, night, gold: Double }
    var light: Light {
        let n = night, g = goldness, d = min(1, cloud * 0.75 + fog * 0.6) * (1 - n)
        func pick(_ k: KeyPath<Look, C3>) -> C3 {
            let a = Env.day[keyPath: k] + (Env.gold[keyPath: k] - Env.day[keyPath: k]) * g
            let b = a + (Env.dull[keyPath: k] - a) * d
            return b + (Env.dark[keyPath: k] - b) * n
        }
        return Light(key: pick(\.key), sky: pick(\.sky), bounce: pick(\.bounce), night: n, gold: g)
    }
    enum Kind { case water, land, road, casing, transit, paving }
    /// Ground colours shift with the light too: moonlit blue, golden hour, snow cover.
    func grade(_ color: C3, _ kind: Kind, _ l: Light) -> C3 {
        var c = color
        func mix(_ a: C3, _ b: C3, _ t: Double) -> C3 { a + (b - a) * t }
        func lum(_ c: C3) -> Double { c.x * 0.3 + c.y * 0.59 + c.z * 0.11 }
        if kind == .transit { return mix(c, c * C3(0.95, 0.95, 1.02), l.night) }
        if kind != .water && ground > 0 { c = mix(c, kind == .road || kind == .paving ? C3(0.82, 0.83, 0.86) : kind == .casing ? C3(0.62, 0.62, 0.66) : C3(0.93, 0.95, 0.98), ground * (kind == .paving ? 0.42 : kind == .road ? 0.55 : 0.86)) }
        if kind == .water && ground > 0 { c = mix(c, C3(0.45, 0.62, 0.72), ground * 0.5) }
        if l.gold > 0 { c = mix(c, c * C3(1.03, 0.93, 0.82), l.gold * 0.8) }
        let dull = min(1, cloud * 0.5 + fog * 0.5)
        if dull > 0 { c = mix(c, C3(0.93, 0.95, 0.98) * lum(c), dull * 0.32) }
        if l.night > 0 {
            let g = lum(c)
            var n: C3
            switch kind {
            case .water: n = C3(0.06, 0.135, 0.235)
            case .road: n = c * C3(0.47, 0.385, 0.33)
            case .paving: n = c * C3(0.33, 0.33, 0.40); if c.x > c.z * 1.14 { n *= C3(1.22, 1.08, 0.9) } // shopping streets stay warm
            case .casing: n = C3(0.15, 0.14, 0.19)
            default: n = C3((c.x * 0.8 + g * 0.2) * 0.285, (c.y * 0.8 + g * 0.2) * 0.30, (c.z * 0.6 + g * 0.4) * 0.45)
            }
            if kind == .land && c.y > c.x * 1.06 { n.y *= 1.32; n.z *= 0.8 } // parks stay green in the dark
            c = mix(c, n, l.night)
        }
        return c
    }
}
