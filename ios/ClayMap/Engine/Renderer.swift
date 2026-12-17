// The Metal backend: the same passes, uniforms and shaders as the web renderer
// (src/engine/renderer.ts), with the shaders generated from the same WGSL.
import Metal
import QuartzCore
import simd
import UIKit

private let occlHeight = 150.0, fillAt = 140, lineAt = 140 + 256, frameFloats = 140 + 32 * 4 * 4 + 20
private let drawStride = 256, maxDraws = 384, maxDyn = 6144, inFlight = 3
private let vsFrame = 8, vsDraw = 9

/// A tile's small business, placed in the world.
struct MapPoi: Hashable { let id, name, kind: String, x, y: Double, website, address: String }

struct Quality { var shadow = 2048, occlusion = 384, shadeEvery = 2, msaa = 4 }

@MainActor final class Renderer {
    let device: MTLDevice, manifest: MapManifest, tiles: TileSet, scene: MapScene, net: TransitNet, life: Life
    let labels: LabelLayer
    var env = Env()
    /// the viewer's location, if shared
    var puck: V2?
    private let queue: MTLCommandQueue, style = Style.shared, mpw: Double, q: Quality
    private var pipes: [String: MTLRenderPipelineState] = [:]
    private let depthWrite: MTLDepthStencilState, depthOff: MTLDepthStencilState
    private let shadowTex, occlTex, occlTmp, occlDepth, grainTex: MTLTexture
    private let compare, linear, repeating: MTLSamplerState
    private let modelV, modelI, quadI: MTLBuffer
    private struct Ring { let frame, draws, dyn, labels, ground: MTLBuffer }
    private let rings: [Ring]
    private var slot = 0
    private let gate = DispatchSemaphore(value: inFlight)
    private var msaaColor: MTLTexture?, msaaDepth: MTLTexture?
    private var frame = [Float](repeating: 0, count: frameFloats)
    private var drawCount = 0, dyn: [Dyn] = []
    private struct Batch { let model: Int, coarse: Bool, airborne: Bool, shadow: Bool, buffer: MTLBuffer, offset: Int; var count: Int; let draw: Int; var full: Bool }
    private var batches: [Batch] = []
    private var foliage: Set<Int> = [], trains: Set<Int> = []
    private var route: (v: MTLBuffer, i: MTLBuffer, n: Int)?
    private var words: [String: LabelData] = [:], signs: [String: LabelData] = [:], tints: [String: C3] = [:]
    private let puckLabel = LabelData(text: "", kind: .puck)
    private let fillColors: [C3], lineColors: [(C3, C3, C3?, C3)]
    private var shadeKey = "", shadeAge = 0
    private var poiLabels: [String: (label: LabelData, poi: MapPoi)] = [:]
    private var poiBoxes: [(poi: MapPoi, x: Double, y: Double, top: Double, half: Double)] = []
    func poi(for l: LabelData) -> MapPoi? { poiLabels.values.first { $0.label === l }?.poi }
    func pickPoi(_ p: CGPoint) -> MapPoi? { poiBoxes.first { abs(p.x - $0.x) < $0.half + 6 && p.y > $0.top - 6 && p.y < $0.y + 6 }?.poi }

    init(device: MTLDevice, manifest: MapManifest, version: Int, models: Data, scale: Double, format: MTLPixelFormat, quality: Quality) throws {
        self.device = device; self.manifest = manifest; q = quality
        queue = device.makeCommandQueue()!
        mpw = Geo.metersPerWorld(y: manifest.center[1])
        tiles = TileSet(device: device, manifest: manifest, version: version)
        let scene = MapScene(manifest)
        self.scene = scene
        net = TransitNet(manifest.transit)
        life = Life(manifest, net, mpw, model: { scene.model($0) })
        labels = LabelLayer(device, scale: scale)
        labels.routes = net.routes
        for (i, m) in manifest.models.enumerated() {
            if ["tree", "conifer", "bush", "graves", "umbrella", "headstone", "obelisk"].contains(where: m.name.hasPrefix) { foliage.insert(i) }
            if m.name.hasPrefix("train") { trains.insert(i) }
        }
        fillColors = Style.shared.fills.map { hexRGB($0.color) }
        lineColors = Style.shared.lines.map { (hexRGB($0.color), hexRGB($0.casing), $0.paved.map(hexRGB), hexRGB($0.pavement ?? Style.shared.sidewalk)) }

        // ---- pipelines
        let lib = device.makeDefaultLibrary()!
        func layout(_ strides: [(Int, Bool)], _ attrs: [(Int, MTLVertexFormat, Int, Int)]) -> MTLVertexDescriptor {
            let d = MTLVertexDescriptor()
            for (i, s) in strides.enumerated() { d.layouts[i].stride = s.0; d.layouts[i].stepFunction = s.1 ? .perInstance : .perVertex }
            for a in attrs { d.attributes[a.0].format = a.1; d.attributes[a.0].offset = a.2; d.attributes[a.0].bufferIndex = a.3 }
            return d
        }
        let model = layout([(modelStride, false), (instanceStride, true)], [(0, .char4Normalized, 0, 0), (1, .short4, 4, 0), (2, .char4Normalized, 12, 0), (3, .uchar4Normalized, 16, 0), (4, .short2, 20, 0), (5, .float4, 0, 1), (6, .float4, 16, 1), (7, .uchar4Normalized, 32, 1), (8, .uchar4, 36, 1), (9, .float2, 40, 1)])
        let fill = layout([(8, false)], [(0, .short2, 0, 0), (1, .uchar4, 4, 0)])
        let edge = layout([(12, false)], [(0, .short2, 0, 0), (1, .char4Normalized, 4, 0), (2, .uchar4, 8, 0)])
        let line = layout([(16, false)], [(0, .short2, 0, 0), (1, .char4Normalized, 4, 0), (2, .uchar4, 8, 0), (3, .ushort2, 12, 0)])
        let ribbon = layout([(40, false)], [(0, .float2, 0, 0), (1, .float2, 8, 0), (2, .float2, 16, 0), (3, .float3, 24, 0), (4, .uchar4Normalized, 36, 0)])
        let label = layout([(16, false)], [(0, .float2, 0, 0), (1, .float2, 8, 0)])
        enum Blend { case none, alpha, multiply }
        var made: [String: MTLRenderPipelineState] = [:]
        func pipe(_ name: String, _ shader: String, _ v: MTLVertexDescriptor?, _ blend: Blend, color: MTLPixelFormat?, depth: MTLPixelFormat, samples: Int) throws {
            let d = MTLRenderPipelineDescriptor()
            d.label = name
            d.vertexFunction = lib.makeFunction(name: "\(shader)::vs_main")
            d.fragmentFunction = color == nil ? nil : lib.makeFunction(name: "\(shader)::fs_main")
            guard d.vertexFunction != nil else { throw BadData(what: "shader \(shader)") }
            d.vertexDescriptor = v
            d.rasterSampleCount = samples
            d.depthAttachmentPixelFormat = depth
            if let color, let a = d.colorAttachments[0] {
                a.pixelFormat = color
                if blend != .none {
                    a.isBlendingEnabled = true
                    a.sourceRGBBlendFactor = blend == .alpha ? .one : .zero; a.sourceAlphaBlendFactor = a.sourceRGBBlendFactor
                    a.destinationRGBBlendFactor = blend == .alpha ? .oneMinusSourceAlpha : .sourceColor; a.destinationAlphaBlendFactor = blend == .alpha ? .oneMinusSourceAlpha : .sourceAlpha
                }
            }
            made[name] = try device.makeRenderPipelineState(descriptor: d)
        }
        let n = quality.msaa
        try pipe("fill", "fill", fill, .none, color: format, depth: .depth32Float, samples: n)
        try pipe("edge", "edge", edge, .alpha, color: format, depth: .depth32Float, samples: n)
        try pipe("line", "line", line, .alpha, color: format, depth: .depth32Float, samples: n)
        try pipe("ground", "ground", nil, .multiply, color: format, depth: .depth32Float, samples: n)
        try pipe("model", "model", model, .none, color: format, depth: .depth32Float, samples: n)
        try pipe("route", "route", ribbon, .alpha, color: format, depth: .depth32Float, samples: n)
        try pipe("weather", "weather", nil, .alpha, color: format, depth: .depth32Float, samples: n)
        try pipe("label", "label", label, .alpha, color: format, depth: .depth32Float, samples: n)
        try pipe("shadow", "model_shadow", model, .none, color: nil, depth: .depth32Float, samples: 1)
        try pipe("occl", "model_occl", model, .none, color: .rgba8Unorm, depth: .depth32Float, samples: 1)
        try pipe("blur", "blur", nil, .none, color: .rgba8Unorm, depth: .invalid, samples: 1)
        pipes = made
        func depthState(_ test: Bool, _ write: Bool) -> MTLDepthStencilState { let d = MTLDepthStencilDescriptor(); d.depthCompareFunction = test ? .lessEqual : .always; d.isDepthWriteEnabled = write; return device.makeDepthStencilState(descriptor: d)! }
        depthWrite = depthState(true, true); depthOff = depthState(false, false)

        // ---- textures and samplers
        func tex(_ f: MTLPixelFormat, _ n: Int, _ usage: MTLTextureUsage, mips: Bool = false, shared: Bool = false) -> MTLTexture {
            let d = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: f, width: n, height: n, mipmapped: mips)
            d.usage = usage; d.storageMode = shared ? .shared : .private
            return device.makeTexture(descriptor: d)!
        }
        shadowTex = tex(.depth32Float, quality.shadow, [.renderTarget, .shaderRead])
        occlTex = tex(.rgba8Unorm, quality.occlusion, [.renderTarget, .shaderRead]); occlTmp = tex(.rgba8Unorm, quality.occlusion, [.renderTarget, .shaderRead]); occlDepth = tex(.depth32Float, quality.occlusion, .renderTarget)
        grainTex = tex(.rgba8Unorm, 256, .shaderRead, mips: true, shared: true)
        let grain = grainTex
        makeGrain(256).withUnsafeBytes { grain.replace(region: MTLRegionMake2D(0, 0, 256, 256), mipmapLevel: 0, withBytes: $0.baseAddress!, bytesPerRow: 1024) }
        let cb = queue.makeCommandBuffer()!, blit = cb.makeBlitCommandEncoder()!
        blit.generateMipmaps(for: grainTex); blit.endEncoding(); cb.commit()
        func sampler(_ mode: MTLSamplerAddressMode, mips: Bool, compare: Bool) -> MTLSamplerState {
            let d = MTLSamplerDescriptor(); d.minFilter = .linear; d.magFilter = .linear; d.mipFilter = mips ? .linear : .notMipmapped; d.sAddressMode = mode; d.tAddressMode = mode
            if compare { d.compareFunction = .lessEqual }
            return device.makeSamplerState(descriptor: d)!
        }
        compare = sampler(.clampToEdge, mips: false, compare: true); linear = sampler(.clampToEdge, mips: false, compare: false); repeating = sampler(.repeat, mips: true, compare: false)

        // ---- buffers
        (modelV, modelI) = models.withUnsafeBytes { raw in
            (device.makeBuffer(bytes: raw.baseAddress!, length: manifest.vertexBytes)!, device.makeBuffer(bytes: raw.baseAddress! + manifest.vertexBytes, length: raw.count - manifest.vertexBytes)!)
        }
        quadI = device.makeBuffer(bytes: (0..<256).flatMap { i in [0, 1, 2, 2, 1, 3].map { UInt16($0 + i * 4) } }, length: 256 * 12)!
        rings = (0..<inFlight).map { _ in Ring(frame: device.makeBuffer(length: frameFloats * 4)!, draws: device.makeBuffer(length: maxDraws * drawStride)!, dyn: device.makeBuffer(length: maxDyn * instanceStride)!, labels: device.makeBuffer(length: 256 * 64)!, ground: device.makeBuffer(length: 128 * 64)!) }
        for (i, f) in style.fills.enumerated() { frame[fillAt + 128 + i * 4] = Float(f.pattern) }
    }

    var center: V2 { V2(manifest.center[0], manifest.center[1]) }
    func setRoute(_ r: Ribbon?) {
        guard let r, !r.indices.isEmpty else { route = nil; return }
        route = (device.makeBuffer(bytes: r.vertices, length: r.vertices.count)!, device.makeBuffer(bytes: r.indices, length: r.indices.count * 4)!, r.indices.count)
    }

    private func set(_ at: Int, _ v: [Double]) { for (i, x) in v.enumerated() { frame[at + i] = Float(x) } }
    private func set(_ at: Int, _ m: Mat4) { for c in 0..<4 { for r in 0..<4 { frame[at + c * 4 + r] = Float(m[c][r]) } } }
    private func pushDraw(_ v: [Double]) -> Int {
        if drawCount >= maxDraws { return maxDraws - 1 }
        let p = rings[slot].draws.contents().advanced(by: drawCount * drawStride).assumingMemoryBound(to: Float.self)
        for (i, x) in v.enumerated() { p[i] = Float(x) }
        drawCount += 1
        return drawCount - 1
    }

    /// Returns true while an eased state change still needs frames.
    func render(_ cam: Camera, layer: CAMetalLayer, dt: Double) -> Bool {
        gate.wait()
        var committed = false
        defer { if !committed { gate.signal() } }
        guard let drawable = layer.nextDrawable(), let cb = queue.makeCommandBuffer() else { return true }
        slot = (slot + 1) % inFlight
        let ring = rings[slot], lit = env.light, dpr = layer.contentsScale
        let busy = scene.step(dt, cam.zoom), vp = cam.viewProj, ws = cam.worldSize
        tiles.update(cam, vp)

        // ---- per-draw constants
        drawCount = 0
        batches.removeAll(keepingCapacity: true)
        var tileDraws: [(t: Tile, d: Int, casing: Int)] = []
        for t in tiles.visible {
            guard let head = t.head else { continue }
            let k = exp2(-Double(t.z)), o = cam.world(Double(t.x) * k, Double(t.y) * k)
            let sizeZoom = !t.children.isEmpty || t.z >= manifest.maxLevel ? cam.zoom : min(cam.zoom, style.leafZoom(t.z))
            let bs = style.building(sizeZoom, mpw), unit = bs.unit * exp2(cam.zoom - sizeZoom)
            func row(_ mode: Double) -> [Double] { [o.x, o.y, k * ws, 0, unit, unit, bs.pow, bs.boost, cam.zoom, style.growZooms, mode, 0] }
            let d = pushDraw(row(0)), casing = pushDraw(row(1)), n = head.cells
            tileDraws.append((t, d, casing))
            guard let inst = t.buffers["inst"] else { continue }
            let seen = (0..<n * n).map { tiles.inView(t, cam, vp, Double($0 % n) / Double(n), Double($0 / n) / Double(n), 1 / Double(n)) }
            let z = Float(cam.zoom)
            for r in t.runs where seen[r.cell] {
                let count = upperBound(r.births, z)
                if count == 0 { continue }
                let full = count == r.births.count
                if let l = batches.last, l.full, l.draw == d, l.model == r.proto, l.offset + l.count * instanceStride == r.offset { batches[batches.count - 1].count += count; batches[batches.count - 1].full = full; continue }
                batches.append(Batch(model: r.proto, coarse: unit < (foliage.contains(r.proto) ? 3 : 2.85), airborne: false, shadow: true, buffer: inst, offset: r.offset, count: count, draw: d, full: full))
            }
        }
        let ppm = style.pxPerMeter(cam.zoom, mpw)
        collect(cam, vp, ppm, dt, ring)
        batches.sort { $0.model < $1.model }

        // ---- frame constants
        let b = cam.basis
        let sun = simd_normalize(V3(-0.60 * b.right.x - 0.16 * b.fwd.x, -0.60 * b.right.y - 0.16 * b.fwd.y, lerp(0.86, 0.46, lit.gold)))
        let corners = [cam.ground(0, 0), cam.ground(cam.width, 0), cam.ground(0, cam.height), cam.ground(cam.width, cam.height)]
        let x0 = corners.map(\.x).min()!, x1 = corners.map(\.x).max()!, y0 = corners.map(\.y).min()!, y1 = corners.map(\.y).max()!
        let light = lightMatrix(sun, corners, cam)
        let bias = Mat4(columns: (.init(0.5, 0, 0, 0), .init(0, -0.5, 0, 0), .init(0, 0, 1, 0), .init(0.5, 0.5, 0, 1)))
        let pad = 70.0, ow = x1 - x0 + pad * 2, oh = y1 - y0 + pad * 2
        var occl = Mat4(0)
        occl[0][0] = 2 / ow; occl[1][1] = 2 / oh; occl[2][2] = -1.0 / 400
        occl[3] = .init(-(x0 + x1) / 2 * 2 / ow, -(y0 + y1) / 2 * 2 / oh, 1, 1)
        set(0, vp); set(16, light); set(32, bias * light); set(48, occl); set(64, bias * occl)
        let eye = cam.eye, street = style.streetness(cam.zoom)
        set(80, [eye.x, eye.y, eye.z, 0]); set(84, [sun.x, sun.y, sun.z, 1 / Double(q.shadow)])
        set(88, [lit.key.x, lit.key.y, lit.key.z, 0]); set(92, [lit.sky.x, lit.sky.y, lit.sky.z, 0]); set(96, [lit.bounce.x, lit.bounce.y, lit.bounce.z, 0])
        set(100, [cam.zoom, occlHeight, Double(dpr), street])
        let fz = cam.zoom.rounded(.down), fr = cam.zoom - fz
        func grain(_ z: Double) -> [Double] { let k = 512 * exp2(z) / 256; return [frac(cam.x * k), frac(-cam.y * k), exp2(z - cam.zoom) / 256] }
        set(104, grain(fz) + [fr]); set(108, grain(fz + 1) + [0])
        set(112, [x0 - 4, y0 - 4, x1 + 4, y1 + 4]); set(116, [cam.width, cam.height, 0, 1])
        set(120, [env.time.truncatingRemainder(dividingBy: 4000), lit.night, env.wet, env.ground]); set(124, [env.cloud, env.fog, env.wind, env.focus]); set(128, [env.rain, env.snow, 2, 1])
        let drift = env.time * 0.0035 * (0.4 + env.wind)
        func cloud(_ z: Double) -> [Double] { let k = 512 * exp2(z) / 1500; return [frac(cam.x * k - drift), frac(-cam.y * k + drift * 0.4), exp2(z - cam.zoom) / 1500] }
        set(132, cloud(fz) + [fr]); set(136, cloud(fz + 1) + [0])
        for (i, f) in style.fills.enumerated() { let c = env.grade(fillColors[i], f.name == "water" ? .water : .land, lit); set(fillAt + i * 4, [c.x, c.y, c.z, f.bevel]) }
        for (i, l) in style.lines.enumerated() {
            let src = lineColors[i]
            var c = env.grade(src.0, i >= style.transitFirst ? .transit : l.profile == 7 ? .paving : .road, lit), e = env.grade(src.1, .casing, lit)
            if let p = src.2, street > 0 { c += (env.grade(p, .paving, lit) - c) * street; e += (env.grade(l.profile == 6 ? src.1 : src.3, .paving, lit) - e) * street }
            set(lineAt + i * 4, [c.x, c.y, c.z, style.lineWidth(i, cam.zoom)]); set(lineAt + 128 + i * 4, [e.x, e.y, e.z, Double(l.profile)])
        }
        let texel = 1 / Double(q.occlusion)
        let blurH = pushDraw([0, 0, 0, 0, 0, 0, 0, 0, texel, 0, 0, 1]), blurV = pushDraw([0, 0, 0, 0, 0, 0, 0, 0, 0, texel, 0, 1])
        let o = cam.world(center.x, center.y), tw = stops(style.transitWidth, cam.zoom) * 1.15
        let routeGlow = pushDraw([o.x, o.y, ws, 0, tw, 0, 0, 0, 0, 0, 1, 0]), routeCore = pushDraw([o.x, o.y, ws, 0, tw, 0, 0, 0, 0, 0, 0, 0])
        layoutLabels(cam, vp, night: lit.night > 0.5)
        frame.withUnsafeBytes { ring.frame.contents().copyMemory(from: $0.baseAddress!, byteCount: $0.count) }
        labels.top.withUnsafeBytes { if $0.count > 0 { ring.labels.contents().copyMemory(from: $0.baseAddress!, byteCount: $0.count) } }
        labels.ground.withUnsafeBytes { if $0.count > 0 { ring.ground.contents().copyMemory(from: $0.baseAddress!, byteCount: $0.count) } }

        // ---- shade: a still view can reuse last frame's
        let key = "\(cam.x),\(cam.y),\(cam.zoom),\(cam.bearing),\(cam.tilt),\(cam.width),\(cam.height),\(sun),\(batches.count)"
        shadeAge += 1
        if busy || key != shadeKey || shadeAge >= q.shadeEvery {
            shadeAge = 0
            pass(cb, "shadow", color: nil, depth: shadowTex) { e in
                e.setRenderPipelineState(pipes["shadow"]!); e.setDepthStencilState(depthWrite); e.setCullMode(.back); e.setDepthBias(80, slopeScale: 2.2, clamp: 0.01)
                drawModels(e, ring, airborne: true, casting: true, coarse: true)
            }
            pass(cb, "occlusion", color: occlTex, depth: occlDepth) { e in
                e.setRenderPipelineState(pipes["occl"]!); e.setDepthStencilState(depthWrite); e.setCullMode(.back)
                drawModels(e, ring, airborne: false, casting: false, coarse: true)
            }
            for (src, dst, d) in [(occlTex, occlTmp, blurH), (occlTmp, occlTex, blurV)] {
                pass(cb, "blur", color: dst, depth: nil) { e in
                    e.setRenderPipelineState(pipes["blur"]!); bind(e, ring, d)
                    e.setFragmentTexture(src, index: 0); e.setFragmentSamplerState(linear, index: 0)
                    e.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 3)
                }
            }
        }
        shadeKey = key

        // ---- main
        let water = env.grade(fillColors[0], .water, lit), desc = MTLRenderPassDescriptor()
        makeTargets(drawable.texture)
        desc.colorAttachments[0].loadAction = .clear
        desc.colorAttachments[0].clearColor = MTLClearColor(red: water.x, green: water.y, blue: water.z, alpha: 1)
        if let ms = msaaColor { desc.colorAttachments[0].texture = ms; desc.colorAttachments[0].resolveTexture = drawable.texture; desc.colorAttachments[0].storeAction = .multisampleResolve }
        else { desc.colorAttachments[0].texture = drawable.texture; desc.colorAttachments[0].storeAction = .store }
        desc.depthAttachment.texture = msaaDepth; desc.depthAttachment.loadAction = .clear; desc.depthAttachment.clearDepth = 1; desc.depthAttachment.storeAction = .dontCare
        if let e = cb.makeRenderCommandEncoder(descriptor: desc) {
            e.label = "main"; e.setFrontFacing(.counterClockwise)
            // where the web engine has terrain (elevation.wgsl): New York is flat, but something has to be bound
            e.setVertexTexture(grainTex, index: 3); e.setVertexSamplerState(repeating, index: 3)
            e.setDepthStencilState(depthOff)
            e.setFragmentTexture(grainTex, index: 2); e.setFragmentSamplerState(repeating, index: 2)
            e.setRenderPipelineState(pipes["fill"]!)
            for q in tileDraws { if let v = q.t.buffers["fillV"], let i = q.t.buffers["fillI"], let h = q.t.head, h.fillCount > 0 { bind(e, ring, q.d); e.setVertexBuffer(v, offset: 0, index: 0); e.drawIndexedPrimitives(type: .triangle, indexCount: h.fillCount, indexType: .uint32, indexBuffer: i, indexBufferOffset: 0) } }
            e.setRenderPipelineState(pipes["edge"]!)
            for q in tileDraws { if let v = q.t.buffers["edgeV"], let i = q.t.buffers["edgeI"], let h = q.t.head, h.edgeCount > 0 { bind(e, ring, q.d); e.setVertexBuffer(v, offset: 0, index: 0); e.drawIndexedPrimitives(type: .triangle, indexCount: h.edgeCount, indexType: .uint32, indexBuffer: i, indexBufferOffset: 0) } }
            e.setRenderPipelineState(pipes["line"]!)
            for group in ["low", "high", "transit"] { for casing in [true, false] { for q in tileDraws {
                guard let r = q.t.head?.lines[group], r[1] > 0, let v = q.t.buffers["lineV"], let i = q.t.buffers["lineI"] else { continue }
                bind(e, ring, casing ? q.casing : q.d)
                e.setVertexBuffer(v, offset: 0, index: 0)
                e.drawIndexedPrimitives(type: .triangle, indexCount: r[1], indexType: .uint32, indexBuffer: i, indexBufferOffset: r[0] * 4)
            } } }
            func lights() {
                e.setFragmentTexture(shadowTex, index: 0); e.setFragmentSamplerState(compare, index: 0)
                e.setFragmentTexture(occlTex, index: 1); e.setFragmentSamplerState(linear, index: 1)
            }
            lights()
            e.setRenderPipelineState(pipes["ground"]!); bind(e, ring, 0)
            e.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 6)
            drawLabels(e, ring, ring.ground, labels.ground.count / 16)
            if let r = route {
                e.setRenderPipelineState(pipes["route"]!); e.setVertexBuffer(r.v, offset: 0, index: 0)
                for d in [routeGlow, routeCore] { bind(e, ring, d); e.drawIndexedPrimitives(type: .triangle, indexCount: r.n, indexType: .uint32, indexBuffer: r.i, indexBufferOffset: 0) }
            }
            lights()
            e.setRenderPipelineState(pipes["model"]!); e.setDepthStencilState(depthWrite); e.setCullMode(.back)
            drawModels(e, ring, airborne: true, casting: false, coarse: false)
            e.setDepthStencilState(depthOff); e.setCullMode(.none)
            if env.rain + env.snow + env.fog > 0.02 { e.setRenderPipelineState(pipes["weather"]!); bind(e, ring, 0); e.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 3) }
            drawLabels(e, ring, ring.labels, labels.top.count / 16)
            e.endEncoding()
        }
        cb.present(drawable)
        let gate = gate
        cb.addCompletedHandler { _ in gate.signal() }
        cb.commit()
        committed = true
        return busy || labels.starved
    }
    private func makeTargets(_ t: MTLTexture) {
        if msaaDepth?.width == t.width && msaaDepth?.height == t.height { return }
        func make(_ f: MTLPixelFormat) -> MTLTexture? {
            let d = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: f, width: t.width, height: t.height, mipmapped: false)
            d.usage = .renderTarget; d.storageMode = .memoryless
            if q.msaa > 1 { d.textureType = .type2DMultisample; d.sampleCount = q.msaa }
            return device.makeTexture(descriptor: d)
        }
        msaaDepth = make(.depth32Float); msaaColor = q.msaa > 1 ? make(t.pixelFormat) : nil
    }
    private func pass(_ cb: MTLCommandBuffer, _ label: String, color: MTLTexture?, depth: MTLTexture?, _ body: (MTLRenderCommandEncoder) -> Void) {
        let d = MTLRenderPassDescriptor()
        if let color { d.colorAttachments[0].texture = color; d.colorAttachments[0].loadAction = .clear; d.colorAttachments[0].clearColor = MTLClearColorMake(0, 0, 0, 0); d.colorAttachments[0].storeAction = .store }
        if let depth { d.depthAttachment.texture = depth; d.depthAttachment.loadAction = .clear; d.depthAttachment.clearDepth = 1; d.depthAttachment.storeAction = color == nil ? .store : .dontCare }
        guard let e = cb.makeRenderCommandEncoder(descriptor: d) else { return }
        e.label = label; e.setFrontFacing(.counterClockwise)
        body(e)
        e.endEncoding()
    }
    private func bind(_ e: MTLRenderCommandEncoder, _ r: Ring, _ draw: Int) {
        e.setVertexBuffer(r.frame, offset: 0, index: vsFrame); e.setFragmentBuffer(r.frame, offset: 0, index: vsFrame)
        e.setVertexBuffer(r.draws, offset: draw * drawStride, index: vsDraw); e.setFragmentBuffer(r.draws, offset: draw * drawStride, index: vsDraw)
    }
    private func drawLabels(_ e: MTLRenderCommandEncoder, _ r: Ring, _ v: MTLBuffer, _ n: Int) {
        if n == 0 { return }
        e.setRenderPipelineState(pipes["label"]!); bind(e, r, 0)
        e.setFragmentTexture(labels.atlas, index: 0); e.setFragmentSamplerState(linear, index: 0)
        e.setVertexBuffer(v, offset: 0, index: 0)
        e.drawIndexedPrimitives(type: .triangle, indexCount: n * 6, indexType: .uint16, indexBuffer: quadI, indexBufferOffset: 0)
    }
    private func drawModels(_ e: MTLRenderCommandEncoder, _ r: Ring, airborne: Bool, casting: Bool, coarse: Bool) {
        e.setVertexBuffer(r.frame, offset: 0, index: vsFrame); e.setFragmentBuffer(r.frame, offset: 0, index: vsFrame)
        e.setVertexBuffer(r.draws, offset: 0, index: vsDraw); e.setFragmentBuffer(r.draws, offset: 0, index: vsDraw)
        e.setVertexBuffer(modelV, offset: 0, index: 0)
        var last: MTLBuffer?
        for b in batches {
            if (b.airborne && !airborne) || (casting && !b.shadow) { continue }
            let info = manifest.models[b.model], m = coarse || b.coarse ? info.lo : info.hi
            e.setVertexBufferOffset(b.draw * drawStride, index: vsDraw); e.setFragmentBufferOffset(b.draw * drawStride, index: vsDraw)
            e.setVertexBufferOffset(m.vertexOffset, index: 0)
            if last === b.buffer { e.setVertexBufferOffset(b.offset, index: 1) } else { e.setVertexBuffer(b.buffer, offset: b.offset, index: 1); last = b.buffer }
            e.drawIndexedPrimitives(type: .triangle, indexCount: m.indexCount, indexType: .uint16, indexBuffer: modelI, indexBufferOffset: m.indexOffset * 2, instanceCount: b.count)
        }
    }
    private func near(_ vp: Mat4, _ cam: Camera, _ x: Double, _ y: Double, _ r: Double) -> Bool {
        let p = project(vp, x, y, 0, cam.width, cam.height), m = r + 60
        return p.x > -m && p.x < cam.width + m && p.y > -m && p.y < cam.height + m
    }
    /// Orthographic sun fitted to the visible ground, snapped to texels so shadows don't crawl.
    private func lightMatrix(_ sun: V3, _ corners: [V2], _ cam: Camera) -> Mat4 {
        let lx = simd_normalize(cross(V3(0, 1, 0), sun)), ly = cross(sun, lx), H = 260.0
        var ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9, az = 1e9, bz = -1e9
        for c in corners { for z in [0, H] {
            let p = V3(c.x, c.y, z), u = dot(p, lx), v = dot(p, ly), w = dot(p, sun)
            if z == 0 { ax = min(ax, u); bx = max(bx, u); ay = min(ay, v); by = max(by, v) }
            az = min(az, w); bz = max(bz, w)
        } }
        ax -= 30; bx += 60; ay -= 60; by += 60
        let n = Double(q.shadow), tx = (bx - ax) / n, ty = (by - ay) / n, s = cam.worldSize, mx = cam.x * s, my = -cam.y * s
        func snap(_ v: Double, _ o: Double, _ t: Double) -> Double { ((v + o) / t).rounded(.down) * t - o }
        let w = bx - ax, h = by - ay
        ax = snap(ax, (mx * lx.x + my * lx.y).truncatingRemainder(dividingBy: tx * 65536), tx)
        ay = snap(ay, (mx * ly.x + my * ly.y).truncatingRemainder(dividingBy: ty * 65536), ty)
        let dz = bz - az + 80, sx = 2 / w, sy = 2 / h, sz = -1 / dz
        return Mat4(columns: (.init(lx.x * sx, ly.x * sy, sun.x * sz, 0), .init(lx.y * sx, ly.y * sy, sun.y * sz, 0), .init(lx.z * sx, ly.z * sy, sun.z * sz, 0), .init(-(ax + w / 2) * sx, -(ay + h / 2) * sy, (bz + 40) / dz, 1)))
    }
    private func tint(_ h: String) -> C3 { if let c = tints[h] { return c }; let c = hexRGB(h); tints[h] = c; return c }

    /// Landmarks, pins, vehicles, wildlife: gathered fresh each frame into one instance buffer.
    private func collect(_ cam: Camera, _ vp: Mat4, _ ppm: Double, _ dt: Double, _ ring: Ring) {
        let z = cam.zoom, face = -cam.bearing * .pi / 180
        dyn.removeAll(keepingCapacity: true)
        let put = { (d: Dyn) in if self.dyn.count < maxDyn && d.unit > 0 { self.dyn.append(d) } }
        let visible = { (x: Double, y: Double, r: Double) in self.near(vp, cam, x, y, r) }
        let halo = scene.model("halo")
        for n in scene.nodes {
            let d = n.data
            n.seen = false
            if n.show <= 0.01 { continue }
            var p = cam.world(d.x, d.y)
            let unit = scene.unit(n, z, mpw) * n.show
            if !visible(p.x, p.y, max(d.span * ppm * 0.6, d.radius * unit) + d.height * unit) { continue }
            let mark = n.marked ? 0.42 : n.selected ? 0.22 : n.matched ? 0.14 : 0, forced = n.forced
            if let venue = d.venue, let b = d.base, let trade = manifest.trades[venue] {
                // building, street front, and a roof sign that turns to the viewer
                let base = manifest.bases[b], wall = n.marked ? markTint : d.tint.map { C3($0[0], $0[1], $0[2]) / 255 } ?? C3(1, 1, 1), bias: UInt8 = forced ? 255 : 254
                put(Dyn(model: base.model, x: p.x, y: p.y, rot: d.rot, unit: unit, lift: n.lift, tint: wall, mark: mark, front: bias))
                put(Dyn(model: trade.front, x: p.x, y: p.y, rot: d.rot, unit: unit, lift: n.lift, tint: tint(trade.color), front: bias))
                p += V2(-sin(d.rot), cos(d.rot)) * 3.1 * unit
                put(Dyn(model: d.model, x: p.x, y: p.y, rot: face, unit: unit, lift: n.lift + base.top * unit, tint: markTint, mark: mark * 0.5, front: 255))
            } else {
                put(Dyn(model: d.model, x: p.x, y: p.y, rot: n.temporary ? face : d.rot, unit: unit, span: d.span * n.show, lift: n.lift, tint: markTint, mark: mark, front: d.kind != .landmark || (d.span == 0 && forced) ? 255 : 1))
            }
            if (n.selected || n.marked) && d.span == 0 { put(Dyn(model: halo, x: p.x, y: p.y, rot: 0, unit: max(3.4, min(d.radius, 7)) * unit / 4.4, lift: 0.5, anim: n.selected ? 4 : 0, tint: n.marked ? markTint : C3(1, 0.95, 0.8))) }
            let s = project(vp, p.x, p.y, 0, cam.width, cam.height), top = project(vp, p.x, p.y, d.height * unit + n.lift, cam.width, cam.height)
            n.seen = true; n.sx = s.x; n.sy = s.y; n.top = top.y; n.half = d.span > 0 ? max(24, d.span * ppm * 0.22) : max(10, min(d.radius, 9) * unit * 0.85)
        }
        poiBoxes.removeAll(keepingCapacity: true)
        if !scene.searching { for t in tiles.visible {
            let k = exp2(-Double(t.z))
            for q in t.head?.pois ?? [] where z > q.birth {
                let mx = (Double(t.x) + q.x) * k, my = (Double(t.y) + q.y) * k
                if scene.byId[q.id] != nil { continue } // picked out by a search or a mark
                var p = cam.world(mx, my)
                let unit = max(style.pinUnit(z) * 0.74, ppm * 1.1) * min(1, (z - q.birth) / style.growZooms)
                guard visible(p.x, p.y, 12 * unit), let trade = manifest.trades[q.kind], manifest.bases.indices.contains(q.base) else { continue }
                let base = manifest.bases[q.base]
                put(Dyn(model: base.model, x: p.x, y: p.y, rot: q.rot, unit: unit, tint: tint(q.tint), front: 254))
                put(Dyn(model: trade.front, x: p.x, y: p.y, rot: q.rot, unit: unit, tint: tint(trade.color), front: 254))
                p += V2(-sin(q.rot), cos(q.rot)) * 3.1 * unit
                put(Dyn(model: scene.model("pin-\(q.kind)"), x: p.x, y: p.y, rot: face, unit: unit * 0.85, lift: base.top * unit, front: 255))
                let s = project(vp, p.x, p.y, 0, cam.width, cam.height), top = project(vp, p.x, p.y, (base.top + 3) * unit, cam.width, cam.height)
                poiBoxes.append((MapPoi(id: q.id, name: q.name, kind: q.kind, x: mx, y: my, website: q.website, address: q.address), s.x, s.y + 2.6 * unit, top.y, 3.4 * unit))
            }
        } }
        if z > 16.2 { let m = scene.model("entrance"); for e in manifest.entrances { let p = cam.world(e[0], e[1]); if visible(p.x, p.y, 30) { put(Dyn(model: m, x: p.x, y: p.y, rot: e[2], unit: max(2.6, ppm * 1.4) * min(1, (z - 16.2) / 0.4))) } } }
        life.step(cam, env, dt, put, visible)
        dyn.sort { ($0.airborne ? 1 : 0, $0.model, $0.shadow ? 1 : 0) < ($1.airborne ? 1 : 0, $1.model, $1.shadow ? 1 : 0) }
        let draw = pushDraw([0, 0, 1, 0, 1, ppm, 1, 1, z, style.growZooms, 0, 0]), base = ring.dyn.contents()
        for (i, d) in dyn.enumerated() {
            let p = base.advanced(by: i * instanceStride), f = p.assumingMemoryBound(to: Float.self), b = p.assumingMemoryBound(to: UInt8.self)
            f[0] = Float(d.x); f[1] = Float(-d.y); f[2] = Float(d.rot); f[3] = -1 // all there: see grow_factor in model_vertex.wgsl
            f[4] = Float(d.span); f[5] = 0; f[6] = 0; f[7] = Float(d.unit)
            b[32] = UInt8(clamp(d.tint.x, 0, 1) * 255); b[33] = UInt8(clamp(d.tint.y, 0, 1) * 255); b[34] = UInt8(clamp(d.tint.z, 0, 1) * 255); b[35] = UInt8(255 * (1 - d.mark))
            b[36] = d.front; b[37] = 1; b[38] = 1; b[39] = UInt8(truncatingIfNeeded: d.model * 37)
            f[10] = Float(d.lift); f[11] = Float(d.anim)
            if let l = batches.last, l.buffer === ring.dyn, l.model == d.model, l.airborne == d.airborne, l.shadow == d.shadow { batches[batches.count - 1].count += 1 }
            else { batches.append(Batch(model: d.model, coarse: d.unit < (trains.contains(d.model) ? 3.3 : 1.4), airborne: d.airborne, shadow: d.shadow, buffer: ring.dyn, offset: i * instanceStride, count: 1, draw: draw, full: false)) }
        }
    }
    private func layoutLabels(_ cam: Camera, _ vp: Mat4, night: Bool) {
        let z = cam.zoom, W = cam.width, H = cam.height, ppm = style.pxPerMeter(z, mpw), right = cam.basis.right
        labels.setNight(night)
        var ground: [(label: LabelData, place: (Double, Double) -> [Double]?)] = []
        if z > 16 { for t in tiles.visible {
            let k = exp2(-Double(t.z))
            for s in t.head?.streets ?? [] {
                let w = style.lineWidth(s.cls, z)
                if w < 12.5 { continue }
                let p = cam.world((Double(t.x) + s.x) * k, (Double(t.y) + s.y) * k)
                if !near(vp, cam, p.x, p.y, 40) { continue }
                let label = words[s.name] ?? LabelData(text: s.name, kind: .street)
                words[s.name] = label
                var c = cos(s.angle), sn = sin(s.angle)
                if c * right.x + sn * right.y < 0 { c = -c; sn = -sn }
                ground.append((label, { lw, lh in
                    let size = clamp(w * 0.62 / lh, 0.72, 1.5), hw = lw * size / 2, hh = lh * size / 2
                    if hw * 2 > s.length * ppm * 0.96 { return nil }
                    return [(-hw, hh), (hw, hh), (-hw, -hh), (hw, -hh)].flatMap { a, b -> [Double] in let q = project(vp, p.x + c * a - sn * b, p.y + sn * a + c * b, 0, W, H); return [q.x, q.y] }
                }))
            }
        } }
        labels.layoutGround(ground)
        var out: [Placed] = []
        if let k = puck { let w = cam.world(k.x, k.y), p = project(vp, w.x, w.y, 0, W, H); out.append(Placed(label: puckLabel, x: p.x, y: p.y, rank: -50)) }
        if z > 12.6 { for v in life.drawn where v.kind == .train && net.routes[v.route] != nil {
            let l = signs[v.route] ?? LabelData(text: v.route, kind: .train, routes: [v.route])
            signs[v.route] = l
            let p = project(vp, v.x, v.y, v.top, W, H)
            if p.x > -20 && p.y > -20 && p.x < W + 20 && p.y < H + 20 { out.append(Placed(label: l, x: p.x, y: p.y - 4, rank: 0)) }
        } }
        for l in scene.labels where z >= l.min && z <= l.max {
            let w = cam.world(l.x, l.y)
            if abs(w.x) > W * 1.6 + 400 || abs(w.y) > H * 2.2 { continue }
            let p = project(vp, w.x, w.y, 0, W, H)
            if p.x < -120 || p.y < -30 || p.x > W + 120 || p.y > H + 30 { continue }
            out.append(Placed(label: l, x: p.x, y: p.y, rank: l.rank))
        }
        if z > 16.7 { for b in poiBoxes {
            let e = poiLabels[b.poi.id] ?? (LabelData(text: b.poi.name, kind: .venue, rank: 4), b.poi)
            poiLabels[b.poi.id] = e
            out.append(Placed(label: e.label, x: b.x, y: b.y + 11, rank: 4))
        } }
        for n in scene.nodes where n.seen && n.show >= 0.5 {
            let strong = n.forced, d = n.data, unit = scene.unit(n, z, mpw), pick = strong ? n.labels.first { $0.kind != .bullets } : nil
            for l in pick.map({ [$0] }) ?? n.labels {
                if pick == nil && (z < l.min || z > l.max) { continue }
                let foot = d.span > 0 ? 3 * unit : min(d.radius, 7) * 0.72 * unit
                out.append(Placed(label: l, x: n.sx, y: n.sy + foot * cos(cam.pitch) + (l.kind == .sign || l.kind == .bullets ? 10 : 11), rank: strong ? -2 : env.focus > 0.5 && d.station == nil ? 9 : l.rank))
            }
        }
        let clear = z < 13.5 ? scene.nodes.filter { $0.seen && $0.data.kind == .landmark && $0.data.span == 0 && $0.show > 0.5 }.map { CGRect(x: $0.sx - $0.half * 0.7, y: $0.top, width: $0.half * 1.4, height: max(1, $0.sy - $0.top)) } : []
        labels.layout(out, W, H, clear: clear)
    }
}

private func upperBound(_ a: [Float], _ v: Float) -> Int { var lo = 0, hi = a.count; while lo < hi { let m = (lo + hi) >> 1; if a[m] < v { lo = m + 1 } else { hi = m } }; return lo }

/// Tileable clay surface: r = broad mottling, g = fine speckle, ba = normal of thumb-dented height.
private func makeGrain(_ n: Int) -> [UInt8] {
    func hash(_ x: Int, _ y: Int, _ s: Int) -> Double {
        var h = Int32(truncatingIfNeeded: x &* 374761393 &+ y &* 668265263 &+ s &* 2147483647)
        h = (h ^ Int32(bitPattern: UInt32(bitPattern: h) >> 13)) &* 1274126177
        return Double(UInt32(bitPattern: h) ^ (UInt32(bitPattern: h) >> 16)) / 4294967296
    }
    func noise(_ x: Double, _ y: Double, _ cells: Int, _ s: Int) -> Double {
        let u = x / Double(n) * Double(cells), v = y / Double(n) * Double(cells), i = Int(u.rounded(.down)), j = Int(v.rounded(.down))
        func q(_ t: Double) -> Double { t * t * t * (t * (t * 6 - 15) + 10) }
        let a = q(u - Double(i)), b = q(v - Double(j))
        func g(_ p: Int, _ r: Int) -> Double { hash(((p % cells) + cells) % cells, ((r % cells) + cells) % cells, s) }
        return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b
    }
    func fbm(_ x: Double, _ y: Double, _ c: Int, _ o: Int, _ s: Int) -> Double { var v = 0.0, w = 0.5, t = 0.0; for k in 0..<o { v += noise(x, y, c << k, s + k) * w; t += w; w *= 0.5 }; return v / t }
    var h = [Double](repeating: 0, count: n * n), out = [UInt8](repeating: 0, count: n * n * 4)
    for y in 0..<n { for x in 0..<n { h[y * n + x] = fbm(Double(x), Double(y), 8, 3, 11) * 0.75 + noise(Double(x), Double(y), 40, 71) * 0.25 } }
    for y in 0..<n { for x in 0..<n {
        func at(_ i: Int, _ j: Int) -> Double { h[((j + n) % n) * n + (i + n) % n] }
        let k = (y * n + x) * 4
        out[k] = UInt8(fbm(Double(x), Double(y), 4, 4, 3) * 255)
        out[k + 1] = UInt8((noise(Double(x), Double(y), 64, 31) * 0.55 + noise(Double(x), Double(y), 24, 47) * 0.45) * 255)
        out[k + 2] = UInt8(127.5 + clamp((at(x - 1, y) - at(x + 1, y)) * 7, -1, 1) * 127)
        out[k + 3] = UInt8(127.5 + clamp((at(x, y - 1) - at(x, y + 1)) * 7, -1, 1) * 127)
    } }
    return out
}
