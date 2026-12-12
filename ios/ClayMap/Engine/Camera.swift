// World space is points relative to the map centre at the current zoom: x east, y north, z up.
import Foundation
import simd

struct Camera: Equatable {
    var x = 0.5, y = 0.5, zoom = 12.0, bearing = 0.0
    /// user tilt added to the zoom-driven default
    var tilt = 0.0
    var width = 1.0, height = 1.0
    var minZoom = 10.8, maxZoom = 19.0
    var x0 = 0.0, y0 = 0.0, x1 = 1.0, y1 = 1.0
    static let fov = 24 * Double.pi / 180 // long lens: nearly isometric, still a touch of depth

    var worldSize: Double { Geo.tilePx * exp2(zoom) }
    /// Mostly top-down: flatter for the overview, leaning in as buildings take over.
    var pitch: Double { clamp(lerp(24, 40, smoothstep(11, 15.5, zoom)) + tilt, 0, 58) * .pi / 180 }
    var distance: Double { height / 2 / tan(Camera.fov / 2) }
    var basis: (right: V3, up: V3, back: V3, fwd: V3) {
        let b = bearing * .pi / 180, p = pitch
        let right = V3(cos(b), -sin(b), 0), fwd = V3(sin(b), cos(b), 0)
        let back = V3(-fwd.x * sin(p), -fwd.y * sin(p), cos(p))
        return (right, cross(back, right), back, fwd)
    }
    var eye: V3 { basis.back * distance }
    var viewProj: Mat4 {
        let b = basis, d = distance
        return Mat4.perspective(fovY: Camera.fov, aspect: width / height, near: d * 0.25, far: d * 3) * Mat4.view(right: b.right, up: b.up, back: b.back, eye: b.back * d)
    }
    /// Screen point → world point on the ground plane.
    func ground(_ sx: Double, _ sy: Double) -> V2 {
        let b = basis, e = b.back * distance, t = tan(Camera.fov / 2)
        let nx = (sx / width * 2 - 1) * t * (width / height), ny = (1 - sy / height * 2) * t
        let dir = b.right * nx + b.up * ny - b.back
        let k = -e.z / min(dir.z, -0.05)
        return V2(e.x + dir.x * k, e.y + dir.y * k)
    }
    func mercator(_ sx: Double, _ sy: Double) -> V2 { let g = ground(sx, sy), s = worldSize; return V2(x + g.x / s, y - g.y / s) }
    /// Moves the map so mercator point `m` sits under the screen point.
    mutating func anchor(_ m: V2, _ sx: Double, _ sy: Double) { let n = mercator(sx, sy); x += m.x - n.x; y += m.y - n.y }
    mutating func clampCenter() { x = clamp(x, x0, x1); y = clamp(y, y0, y1) }
    /// What to show: past any limit, less and less the further you pull.
    var softened: Camera {
        var c = self
        let s = worldSize
        c.zoom = rubberClamp(zoom, minZoom, maxZoom, 0.8)
        c.tilt = rubberClamp(tilt, -40, 20, 10)
        c.x = rubberClamp(x, x0, x1, width / s); c.y = rubberClamp(y, y0, y1, height / s)
        return c
    }
    func world(_ mx: Double, _ my: Double) -> V2 { let s = worldSize; return V2((mx - x) * s, (y - my) * s) }
    func screen(_ mx: Double, _ my: Double, _ z: Double = 0) -> CGPoint { let w = world(mx, my), p = project(viewProj, w.x, w.y, z, width, height); return CGPoint(x: p.x, y: p.y) }
}
