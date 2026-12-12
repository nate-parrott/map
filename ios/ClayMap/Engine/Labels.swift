// Map lettering: rasterised with UIKit into an atlas, placed greedily by rank.
import Metal
import UIKit

struct Placed { let label: LabelData, x: Double, y: Double, rank: Double }

@MainActor final class LabelLayer {
    private struct Glyph { let u, v, w, h: Int }
    private let atlasW = 2048, atlasH = 4096, maxTop = 256, maxGround = 128
    private let texture: MTLTexture, scale: Double
    private var glyphs: [ObjectIdentifier: Glyph] = [:], keep: [LabelData] = []
    private var shelf = (x: 0, y: 0, h: 0), shown: Set<ObjectIdentifier> = [], night = false, budget = 0
    private var boxes: [(label: LabelData, rect: CGRect)] = []
    private(set) var top: [Float] = [], ground: [Float] = []
    private(set) var starved = false
    var routes: [String: RouteData] = [:]
    var atlas: MTLTexture { texture }

    init(_ device: MTLDevice, scale: Double) {
        self.scale = scale
        let d = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm, width: atlasW, height: atlasH, mipmapped: false)
        d.storageMode = .shared
        texture = device.makeTexture(descriptor: d)!
    }
    func setNight(_ n: Bool) { if n != night { night = n; clear() } }
    private func clear() { glyphs = [:]; keep = []; shelf = (0, 0, 0) }
    func pick(_ p: CGPoint) -> LabelData? { boxes.first { $0.rect.insetBy(dx: -4, dy: -4).contains(p) }?.label }

    private func glyph(_ l: LabelData) -> Glyph? {
        let id = ObjectIdentifier(l)
        if let g = glyphs[id] { return g }
        if l.kind == .street { budget -= 1; if budget < 0 { starved = true; return nil } }
        let art = LabelArt(routes: routes, night: night, scale: scale).draw(l)
        if shelf.x + art.w > atlasW { shelf = (0, shelf.y + shelf.h + 2, 0) }
        if shelf.y + art.h > atlasH { clear(); return nil }
        art.pixels.withUnsafeBytes { texture.replace(region: MTLRegionMake2D(shelf.x, shelf.y, art.w, art.h), mipmapLevel: 0, withBytes: $0.baseAddress!, bytesPerRow: art.w * 4) }
        let g = Glyph(u: shelf.x, v: shelf.y, w: art.w, h: art.h)
        shelf.x += art.w + 2; shelf.h = max(shelf.h, art.h)
        glyphs[id] = g; keep.append(l) // ids stay unique while the label is alive
        return g
    }
    private func quad(_ g: Glyph, _ c: [Double]) -> [Float] {
        let u0 = Float(g.u) / Float(atlasW), v0 = Float(g.v) / Float(atlasH), u1 = Float(g.u + g.w) / Float(atlasW), v1 = Float(g.v + g.h) / Float(atlasH)
        let f = c.map { Float($0) }
        return [f[0], f[1], u0, v0, f[2], f[3], u1, v0, f[4], f[5], u0, v1, f[6], f[7], u1, v1]
    }
    /// Lettering painted on the ground. `place` turns the word's size into four screen corners, or declines.
    func layoutGround(_ words: [(label: LabelData, place: (Double, Double) -> [Double]?)]) {
        ground.removeAll(keepingCapacity: true); budget = 4; starved = false
        for w in words {
            if ground.count >= maxGround * 16 { break }
            guard let g = glyph(w.label), let c = w.place(Double(g.w) / scale, Double(g.h) / scale) else { continue }
            ground += quad(g, c)
        }
    }
    private func score(_ p: Placed) -> Double {
        let k: Double
        switch p.label.kind { case .hood: k = -0.5; case .park: k = 0.6; case .landmark: k = -0.1; case .sign: k = 0.5; case .bullets: k = 0.7; case .venue: k = 0.9; case .train, .puck: k = -9; default: k = 0 }
        return p.rank + k - (shown.contains(ObjectIdentifier(p.label)) ? 0.3 : 0)
    }
    func layout(_ candidates: [Placed], _ width: Double, _ height: Double, clear landmarks: [CGRect]) {
        let sorted = candidates.map { ($0, score($0)) }.sorted { $0.1 < $1.1 }
        var taken: [CGRect] = [], next: Set<ObjectIdentifier> = []
        top.removeAll(keepingCapacity: true); boxes.removeAll(keepingCapacity: true)
        for (c, _) in sorted {
            if top.count >= maxTop * 16 { break }
            guard let g = glyph(c.label) else { continue }
            let w = Double(g.w) / scale, h = Double(g.h) / scale
            let x = ((c.x - w / 2) * scale).rounded() / scale, y = ((c.y - h / 2) * scale).rounded() / scale
            if x > width || y > height || x + w < 0 || y + h < 0 { continue }
            let rides = c.label.kind == .train || c.label.kind == .puck // never collides, never blocks
            let pad = c.label.kind == .hood ? 9.0 : c.label.kind == .bullets ? 2 : 5
            let r = CGRect(x: x, y: y, width: w, height: h)
            if !rides && taken.contains(where: { $0.intersects(r.insetBy(dx: -pad, dy: -pad * 0.5)) }) { continue }
            if c.label.kind == .hood && landmarks.contains(where: { $0.intersects(r.insetBy(dx: 6, dy: 6)) }) { continue }
            if !rides { taken.append(r); boxes.append((c.label, r)) }
            next.insert(ObjectIdentifier(c.label))
            top += quad(g, [x, y, x + w, y, x, y + h, x + w, y + h])
        }
        shown = next
    }
}

/// Draws one label.
@MainActor private struct LabelArt {
    let routes: [String: RouteData], night: Bool, scale: Double
    struct Art { let w, h: Int, pixels: [UInt8] }
    private struct Ink { let size: Double, weight: UIFont.Weight, day: String, dark: String, halo: UIColor, width: Double; var upper = false, spacing = 0.0 }
    private static let cream = UIColor(red: 1, green: 0.975, blue: 0.91, alpha: 0.95), dusk = UIColor(red: 0.06, green: 0.08, blue: 0.14, alpha: 0.9)
    private func ink(_ k: LabelKind) -> Ink {
        switch k {
        case .city: Ink(size: 25, weight: .bold, day: "#5b3a2a", dark: "#f4e3c4", halo: Self.cream, width: 5)
        case .hood: Ink(size: 12.5, weight: .bold, day: "#7a4c38", dark: "#dcbfa8", halo: Self.cream, width: 4, upper: true, spacing: 1.6)
        case .park: Ink(size: 13, weight: .semibold, day: "#2f6a35", dark: "#a5d29a", halo: Self.cream, width: 4)
        case .street: Ink(size: 13, weight: .semibold, day: "#fbf7ee", dark: "#d8d3cc", halo: UIColor(red: 0.33, green: 0.31, blue: 0.31, alpha: 0.5), width: 2.5)
        case .venue: Ink(size: 12, weight: .semibold, day: "#4d3a52", dark: "#e9d8f2", halo: Self.cream, width: 4)
        case .pin: Ink(size: 13.5, weight: .bold, day: "#b02a22", dark: "#ff9c8c", halo: Self.cream, width: 4.5)
        default: Ink(size: 13.5, weight: .bold, day: "#8a2f26", dark: "#ffc59a", halo: Self.cream, width: 4.5)
        }
    }
    static func font(_ size: Double, _ w: UIFont.Weight) -> UIFont { let f = UIFont.systemFont(ofSize: size, weight: w); return f.fontDescriptor.withDesign(.rounded).map { UIFont(descriptor: $0, size: size) } ?? f }
    private func color(_ hex: String) -> UIColor { let c = hexRGB(hex); return UIColor(red: c.x, green: c.y, blue: c.z, alpha: 1) }
    private func canvas(_ w: Double, _ h: Double, _ body: (CGContext) -> Void) -> Art {
        let W = max(1, Int((w * scale).rounded(.up))), H = max(1, Int((h * scale).rounded(.up)))
        var px = [UInt8](repeating: 0, count: W * H * 4)
        px.withUnsafeMutableBytes { raw in
            let c = CGContext(data: raw.baseAddress, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
            c.translateBy(x: 0, y: CGFloat(H)); c.scaleBy(x: scale, y: -scale)
            UIGraphicsPushContext(c); body(c); UIGraphicsPopContext()
        }
        return Art(w: W, h: H, pixels: px)
    }
    private func wrap(_ t: String, _ limit: Int) -> [String] {
        let words = t.split(separator: " ").map(String.init)
        if t.count <= limit || words.count < 2 { return [t] }
        return (1..<words.count).map { [words[..<$0].joined(separator: " "), words[$0...].joined(separator: " ")] }.min { max($0[0].count, $0[1].count) < max($1[0].count, $1[1].count) }!
    }
    func draw(_ l: LabelData) -> Art {
        switch l.kind {
        case .sign, .bullets: return station(l)
        case .train:
            let r = 7.2, m = 2.5, w = bulletWidth(l.routes![0], r)
            return canvas(w + m * 2, r * 2 + m * 2) { c in
                c.setShadow(offset: .zero, blur: 2 * scale, color: UIColor.black.withAlphaComponent(0.5).cgColor)
                UIColor.white.setFill(); UIBezierPath(roundedRect: CGRect(x: m - 1.3, y: m - 1.3, width: w + 2.6, height: r * 2 + 2.6), cornerRadius: r + 1.3).fill()
                c.setShadow(offset: .zero, blur: 0, color: nil)
                bullet(l.routes![0], m, m + r, r)
            }
        case .puck:
            return canvas(26, 26) { c in
                c.setShadow(offset: CGSize(width: 0, height: 1), blur: 4 * scale, color: UIColor.black.withAlphaComponent(0.4).cgColor)
                UIColor.white.setFill(); UIBezierPath(ovalIn: CGRect(x: 3, y: 3, width: 20, height: 20)).fill()
                c.setShadow(offset: .zero, blur: 0, color: nil)
                UIColor.systemBlue.setFill(); UIBezierPath(ovalIn: CGRect(x: 6, y: 6, width: 14, height: 14)).fill()
            }
        default:
            let s = ink(l.kind), f = Self.font(s.size, s.weight), text = s.upper ? l.text.uppercased() : l.text, lines = l.kind == .street ? [text] : wrap(text, 16)
            let fill = color(night ? s.dark : s.day), halo = night && l.kind != .street ? Self.dusk : s.halo, lh = s.size * 1.14, pad = s.width
            let base: [NSAttributedString.Key: Any] = [.font: f, .kern: s.spacing]
            let w = lines.map { ($0 as NSString).size(withAttributes: base).width }.max()! + pad * 2
            return canvas(w, lh * Double(lines.count) + pad * 2) { c in
                c.setLineJoin(.round)
                for stroke in [true, false] {
                    for (i, t) in lines.enumerated() {
                        var a = base
                        if stroke { c.setTextDrawingMode(.stroke); c.setLineWidth(s.width); a[.foregroundColor] = halo; c.setStrokeColor(halo.cgColor) } else { c.setTextDrawingMode(.fill); a[.foregroundColor] = fill }
                        let tw = (t as NSString).size(withAttributes: base)
                        (t as NSString).draw(at: CGPoint(x: (w - tw.width + s.spacing) / 2, y: pad + lh * (Double(i) + 0.5) - tw.height / 2), withAttributes: a)
                    }
                }
            }
        }
    }
    private func bulletName(_ id: String) -> String { let r = routes[id]; return r?.ferry == true ? (id == "si-ferry" ? "SI" : id.replacingOccurrences(of: "ferry-", with: "")) : r?.name ?? id }
    private func bulletWidth(_ id: String, _ r: Double) -> Double { let n = bulletName(id); return routes[id]?.ferry == true || n.count > 1 ? r * (n.count > 2 ? 2.9 : 2.5) : r * 2 }
    private func bullet(_ id: String, _ x: Double, _ y: Double, _ r: Double) {
        let route = routes[id], n = bulletName(id), w = bulletWidth(id, r), c = hexRGB(route?.color ?? "#888888")
        color(route?.color ?? "#888888").setFill()
        UIBezierPath(roundedRect: CGRect(x: x, y: y - r, width: w, height: r * 2), cornerRadius: route?.ferry == true ? r * 0.6 : r).fill()
        let f = Self.font(r * (n.count > 1 ? 1.05 : 1.42), .bold), ink = c.x * 0.3 + c.y * 0.59 + c.z * 0.11 > 0.7 ? UIColor(white: 0.15, alpha: 1) : .white
        let a: [NSAttributedString.Key: Any] = [.font: f, .foregroundColor: ink], s = (n as NSString).size(withAttributes: a)
        (n as NSString).draw(at: CGPoint(x: x + (w - s.width) / 2, y: y - s.height / 2), withAttributes: a)
    }
    private func station(_ l: LabelData) -> Art {
        let ids = l.routes ?? [], sign = l.kind == .sign, r = sign ? 8.2 : 7.4, gap = 2.2
        let per = sign ? (ids.count > 7 ? (ids.count + 1) / 2 : 7) : ids.count > 6 ? (ids.count + 1) / 2 : 6
        let rows = stride(from: 0, to: ids.count, by: max(1, per)).map { Array(ids[$0..<min(ids.count, $0 + per)]) }
        func rowW(_ row: [String]) -> Double { row.reduce(-gap) { $0 + bulletWidth($1, r) + gap } }
        let f = Self.font(12, .semibold), lines = sign ? wrap(l.text, 20) : [], tw = lines.map { ($0 as NSString).size(withAttributes: [.font: f]).width }.max() ?? 0
        let pad = sign ? 8.0 : 3.5, lh = 14.0, m = 3.0, inner = max(tw, rows.map(rowW).max() ?? 0)
        let w = inner + pad * 2 + m * 2, textH = Double(lines.count) * lh + (sign ? 5 : 0)
        let h = m * 2 + (sign ? 5 : pad) + textH + Double(rows.count) * (r * 2 + gap) - gap + (sign ? 7 : pad)
        return canvas(w, h) { c in
            c.setShadow(offset: CGSize(width: 0, height: 1), blur: 3 * scale, color: UIColor(red: 0.08, green: 0.05, blue: 0.04, alpha: 0.45).cgColor)
            (sign ? UIColor(red: 0.133, green: 0.129, blue: 0.157, alpha: 1) : night ? Self.dusk : Self.cream).setFill()
            UIBezierPath(roundedRect: CGRect(x: m, y: m, width: w - m * 2, height: h - m * 2), cornerRadius: sign ? 4 : 10).fill()
            c.setShadow(offset: .zero, blur: 0, color: nil)
            var y = m + (sign ? 5 : pad)
            if sign {
                UIColor.white.withAlphaComponent(0.92).setFill(); UIRectFill(CGRect(x: m + 4, y: m + 3, width: w - m * 2 - 8, height: 1.1))
                y += 2
                for t in lines { let s = (t as NSString).size(withAttributes: [.font: f]); (t as NSString).draw(at: CGPoint(x: (w - s.width) / 2, y: y + lh / 2 - s.height / 2), withAttributes: [.font: f, .foregroundColor: UIColor.white]); y += lh }
                y += 3
            }
            for row in rows { var x = (w - rowW(row)) / 2; for id in row { bullet(id, x, y + r, r); x += bulletWidth(id, r) + gap }; y += r * 2 + gap }
        }
    }
}
