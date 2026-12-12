// What the sky is doing: New York's real sun and weather, or whatever you picked.
import Foundation

enum TimeMode: String, CaseIterable { case auto = "Now", day = "Day", golden = "Golden", night = "Night" }
extension TimeMode { var icon: String { switch self { case .auto: "clock"; case .day: "sun.max"; case .golden: "sunset"; case .night: "moon.stars" } } }
extension WeatherMode { var icon: String { switch self { case .auto: "dot.radiowaves.left.and.right"; case .clear: "sun.max"; case .cloudy: "cloud"; case .rain: "cloud.rain"; case .snow: "snowflake"; case .fog: "cloud.fog" } } }
enum WeatherMode: String, CaseIterable { case auto = "Live", clear = "Clear", cloudy = "Cloudy", rain = "Rain", snow = "Snow", fog = "Fog" }

@MainActor final class Skies {
    struct Air { var cloud, rain, snow, ground, fog, wet, wind: Double }
    static let preset: [WeatherMode: Air] = [
        .clear: Air(cloud: 0.08, rain: 0, snow: 0, ground: 0, fog: 0, wet: 0, wind: 0.4), .cloudy: Air(cloud: 0.9, rain: 0, snow: 0, ground: 0, fog: 0.04, wet: 0, wind: 0.7),
        .rain: Air(cloud: 1, rain: 0.9, snow: 0, ground: 0, fog: 0.16, wet: 1, wind: 1), .snow: Air(cloud: 0.85, rain: 0, snow: 0.9, ground: 0.9, fog: 0.1, wet: 0.1, wind: 0.6),
        .fog: Air(cloud: 0.6, rain: 0, snow: 0, ground: 0, fog: 0.9, wet: 0.3, wind: 0.2),
    ]
    var time = TimeMode.auto, weather = WeatherMode.auto
    private var real = preset[.clear]!, fetched = 0.0

    /// Sine of the sun's altitude over New York.
    static func sunAltitude(_ d: Date = Date()) -> Double {
        let rad = Double.pi / 180, days = d.timeIntervalSince1970 / 86400 + 2440587.5 - 2451545
        let g = (357.529 + 0.98560028 * days) * rad, L = (280.459 + 0.98564736 * days + 1.915 * sin(g) + 0.02 * sin(2 * g)) * rad, e = 23.439 * rad
        let dec = asin(sin(e) * sin(L)), ra = atan2(cos(e) * sin(L), cos(L)), ha = (280.46062 + 360.98564737 * days - 73.98) * rad - ra, lat = 40.67 * rad
        return sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(ha)
    }
    func refresh() async {
        if Date().timeIntervalSince1970 - fetched < 600 { return }
        struct R: Decodable { struct C: Decodable { let weather_code: Int, cloud_cover, wind_speed_10m: Double, snow_depth: Double? }; let current: C }
        guard let (d, _) = try? await URLSession.shared.data(from: URL(string: "https://api.open-meteo.com/v1/forecast?latitude=40.67&longitude=-73.98&current=weather_code,cloud_cover,wind_speed_10m,snow_depth")!), let c = try? JSONDecoder().decode(R.self, from: d).current else { return }
        fetched = Date().timeIntervalSince1970
        let k = c.weather_code
        let base: WeatherMode = [45, 48].contains(k) ? .fog : [71, 73, 75, 77, 85, 86].contains(k) ? .snow : k >= 51 ? .rain : c.cloud_cover > 60 ? .cloudy : .clear
        let light = [51, 53, 56, 61, 66, 71, 80, 85].contains(k)
        var a = Self.preset[base]!
        a.wind = max(0.15, min(1, c.wind_speed_10m / 35))
        if base == .clear || base == .cloudy { a.cloud = c.cloud_cover / 100 }
        if light { a.rain *= 0.5; a.snow *= 0.55 }
        a.ground = max(a.ground, min(1, (c.snow_depth ?? 0) * 12))
        real = a
    }
    private var target: (sun: Double, air: Air) { ([.auto: Self.sunAltitude(), .day: 0.8, .golden: 0.11, .night: -0.5][time]!, weather == .auto ? real : Self.preset[weather]!) }
    func apply(to e: inout Env) { let t = target; e.sun = t.sun; (e.cloud, e.rain, e.snow, e.ground, e.fog, e.wet, e.wind) = (t.air.cloud, t.air.rain, t.air.snow, t.air.ground, t.air.fog, t.air.wet, t.air.wind) }
    /// Eases toward the target; true while still changing.
    func step(_ e: inout Env, _ dt: Double) -> Bool {
        let t = target, k = 1 - exp(-dt / 0.42)
        var busy = false
        func go(_ v: inout Double, _ to: Double) { if abs(to - v) < 0.002 { v = to } else { v += (to - v) * k; busy = true } }
        go(&e.sun, t.sun); go(&e.cloud, t.air.cloud); go(&e.rain, t.air.rain); go(&e.snow, t.air.snow); go(&e.ground, t.air.ground); go(&e.fog, t.air.fog); go(&e.wet, t.air.wet); go(&e.wind, t.air.wind)
        return busy
    }
}
