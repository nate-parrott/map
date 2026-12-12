// Cartographic sizing and colour. The numbers come from src/shared/style.ts via style.json, so the
// web and iOS maps always agree; only the arithmetic is repeated here.
import Foundation

typealias Table = [[Double]]
/// Piecewise-linear interpolation over zoom.
func stops(_ s: Table, _ z: Double) -> Double {
    if z <= s[0][0] { return s[0][1] }
    for i in 1..<s.count where z <= s[i][0] {
        let a = s[i - 1], b = s[i]
        return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0])
    }
    return s[s.count - 1][1]
}

struct Style: Decodable {
    struct Fill: Decodable { let name: String, color: String, bevel: Double, pattern: Double }
    struct Line: Decodable { let name: String, color: String, casing: String, width: Table, profile: Int, paved: String?, pavement: String? }
    struct Tables: Decodable { let buildingPx, buildingPow, heightBoost, landmarkPx, pinPx, vehiclePx, trainPx: Table }
    let fills: [Fill], lines: [Line], transitFirst: Int, transitWidth: Table, sidewalk: String, growZooms: Double, buildingBase: Double, tables: Tables

    static let shared: Style = {
        let url = Bundle.main.url(forResource: "style", withExtension: "json")!
        return try! JSONDecoder().decode(Style.self, from: Data(contentsOf: url))
    }()

    func pxPerMeter(_ z: Double, _ mpw: Double) -> Double { Geo.tilePx * exp2(z) / mpw }
    func building(_ z: Double, _ mpw: Double) -> (unit: Double, pow: Double, boost: Double) {
        (max(stops(tables.buildingPx, z) / buildingBase, pxPerMeter(z, mpw)), stops(tables.buildingPow, z), stops(tables.heightBoost, z))
    }
    func landmarkUnit(_ z: Double, _ unitMeters: Double, _ scale: Double, _ mpw: Double) -> Double { max(stops(tables.landmarkPx, z) * scale, pxPerMeter(z, mpw) * unitMeters) }
    func pinUnit(_ z: Double) -> Double { stops(tables.pinPx, z) }
    func trainUnit(_ z: Double) -> Double { stops(tables.trainPx, z) }
    func vehicleUnit(_ z: Double, _ unitMeters: Double, _ mpw: Double) -> Double { max(stops(tables.vehiclePx, z), pxPerMeter(z, mpw) * unitMeters) }
    func lineWidth(_ cls: Int, _ z: Double) -> Double { stops(lines[cls].width, z) }
    func leafZoom(_ level: Int) -> Double { min(16.6, Double(level) + 3.2) }
    /// 0 = map line … 1 = asphalt and pavements.
    func streetness(_ z: Double) -> Double { smoothstep(15.3, 16.1, z) }
}
