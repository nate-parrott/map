// Maths, mercator and file helpers shared by the engine.
import Compression
import Foundation
import simd

typealias V2 = SIMD2<Double>
typealias V3 = SIMD3<Double>
typealias C3 = SIMD3<Double>
typealias Mat4 = simd_double4x4

func clamp(_ v: Double, _ a: Double, _ b: Double) -> Double { max(a, min(b, v)) }
func lerp(_ a: Double, _ b: Double, _ t: Double) -> Double { a + (b - a) * t }
func smoothstep(_ a: Double, _ b: Double, _ v: Double) -> Double { let t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
func frac(_ v: Double) -> Double { v - v.rounded(.down) }
/// Cheap repeatable noise, 0..1.
func rnd(_ i: Double) -> Double { frac(sin(i * 127.1 + 3.7) * 43758.547) }
func rnd(_ i: Int) -> Double { rnd(Double(i)) }

enum Geo {
    static let circumference = 40075016.686
    static let tilePx = 512.0
    static func x(lon: Double) -> Double { (lon + 180) / 360 }
    static func y(lat: Double) -> Double { let s = sin(lat * .pi / 180); return 0.5 - log((1 + s) / (1 - s)) / (4 * .pi) }
    static func lon(x: Double) -> Double { x * 360 - 180 }
    static func lat(y: Double) -> Double { atan(sinh(.pi * (1 - 2 * y))) * 180 / .pi }
    /// Ground metres spanned by the whole mercator square at mercator-y `y`.
    static func metersPerWorld(y: Double) -> Double { circumference * cos(lat(y: y) * .pi / 180) }
}

func hexRGB(_ hex: String) -> C3 {
    let n = UInt32(hex.dropFirst(), radix: 16) ?? 0x888888
    return C3(Double((n >> 16) & 255), Double((n >> 8) & 255), Double(n & 255)) / 255
}

extension Mat4 {
    /// Right-handed perspective with clip z in 0...1.
    static func perspective(fovY: Double, aspect: Double, near n: Double, far f: Double) -> Mat4 {
        let t = 1 / tan(fovY / 2)
        return Mat4(columns: (.init(t / aspect, 0, 0, 0), .init(0, t, 0, 0), .init(0, 0, f / (n - f), -1), .init(0, 0, n * f / (n - f), 0)))
    }
    static func view(right r: V3, up u: V3, back b: V3, eye e: V3) -> Mat4 {
        Mat4(columns: (.init(r.x, u.x, b.x, 0), .init(r.y, u.y, b.y, 0), .init(r.z, u.z, b.z, 0), .init(-dot(r, e), -dot(u, e), -dot(b, e), 1)))
    }
    var float: simd_float4x4 { simd_float4x4(columns: (SIMD4<Float>(columns.0), SIMD4<Float>(columns.1), SIMD4<Float>(columns.2), SIMD4<Float>(columns.3))) }
}

/// World point → screen point (y down), with clip w.
func project(_ m: Mat4, _ x: Double, _ y: Double, _ z: Double, _ w: Double, _ h: Double) -> (x: Double, y: Double, w: Double) {
    let p = m * SIMD4(x, y, z, 1)
    return ((p.x / p.w * 0.5 + 0.5) * w, (0.5 - p.y / p.w * 0.5) * h, p.w)
}

struct BadData: Error { let what: String }

/// Our own gzip files: fixed ten-byte header, sizes well under 4 GB.
func gunzip(_ data: Data) throws -> Data {
    guard data.count > 18, data[data.startIndex] == 0x1f else { throw BadData(what: "not gzip") }
    let n = data.count
    let size = data.suffix(4).enumerated().reduce(0) { $0 | Int($1.element) << (8 * $1.offset) }
    var out = Data(count: size)
    let got = out.withUnsafeMutableBytes { dst in
        data.withUnsafeBytes { src in
            compression_decode_buffer(dst.bindMemory(to: UInt8.self).baseAddress!, size, src.bindMemory(to: UInt8.self).baseAddress! + 10, n - 18, nil, COMPRESSION_ZLIB)
        }
    }
    guard got == size else { throw BadData(what: "truncated gzip") }
    return out
}

enum Assets {
    static let tiles = Bundle.main.bundleURL.appendingPathComponent("tiles")
    static func json<T: Decodable>(_ type: T.Type, _ name: String) throws -> T {
        try JSONDecoder().decode(type, from: Data(contentsOf: tiles.appendingPathComponent(name)))
    }
}
