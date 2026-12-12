import { TILE_PX } from '../shared/geo.ts';
import { clamp, cross, lerp, type Mat4, mul, perspective, smoothstep, type Vec3, view } from './math.ts';

const FOV = (24 * Math.PI) / 180; // long lens: nearly isometric, still a touch of depth
const RAD = Math.PI / 180;

/**
 * World space is CSS pixels relative to the map centre at the current zoom:
 * x east, y north, z up. Doubles stay on the CPU, so the GPU never sees big numbers.
 */
export class Camera {
  x = 0.5; y = 0.5; zoom = 12; bearing = 0;
  /** user tilt added to the zoom-driven default */
  tilt = 0;
  width = 1; height = 1;
  minZoom = 10.8; maxZoom = 19;
  bounds = { x0: 0, y0: 0, x1: 1, y1: 1 };
  /** how full of towers a place is, 0..1 */
  towers: (x: number, y: number) => number = () => 0;

  get worldSize() { return TILE_PX * 2 ** this.zoom; }
  /** Mostly top-down: flatter for the overview, leaning in as buildings take over, upright again over streets between towers. */
  get pitch() {
    const near = smoothstep(14.6, 16.4, this.zoom);
    return clamp(lerp(24, 40, smoothstep(11, 15.5, this.zoom)) - (near && 19 * near * this.towers(this.x, this.y)) + this.tilt, 0, 58) * RAD;
  }
  get distance() { return this.height / 2 / Math.tan(FOV / 2); }

  basis() {
    const b = this.bearing * RAD, p = this.pitch;
    const right: Vec3 = [Math.cos(b), -Math.sin(b), 0];
    const fwd2: Vec3 = [Math.sin(b), Math.cos(b), 0];
    const back: Vec3 = [-fwd2[0] * Math.sin(p), -fwd2[1] * Math.sin(p), Math.cos(p)];
    return { right, up: cross(back, right), back, fwd2 };
  }
  eye(): Vec3 { const { back } = this.basis(), d = this.distance; return [back[0] * d, back[1] * d, back[2] * d]; }

  viewProj(zeroToOne: boolean): Mat4 {
    const { right, up, back } = this.basis(), d = this.distance;
    return mul(perspective(FOV, this.width / this.height, d * 0.25, d * 3, zeroToOne), view(right, up, back, this.eye()));
  }
  /** What a screen point looks along, from the eye, in world px. */
  ray(sx: number, sy: number): { from: Vec3; dir: Vec3 } {
    const { right, up, back } = this.basis(), t = Math.tan(FOV / 2);
    const nx = ((sx / this.width) * 2 - 1) * t * (this.width / this.height), ny = (1 - (sy / this.height) * 2) * t;
    return { from: this.eye(), dir: [right[0] * nx + up[0] * ny - back[0], right[1] * nx + up[1] * ny - back[1], right[2] * nx + up[2] * ny - back[2]] };
  }
  /** Screen point → world px on the ground plane. */
  ground(sx: number, sy: number): [number, number] {
    const { from: e, dir } = this.ray(sx, sy), k = -e[2] / Math.min(dir[2], -0.05);
    return [e[0] + dir[0] * k, e[1] + dir[1] * k];
  }
  toMercator(sx: number, sy: number): [number, number] {
    const [gx, gy] = this.ground(sx, sy), s = this.worldSize;
    return [this.x + gx / s, this.y - gy / s];
  }
  /** Moves the map so mercator point `m` sits under the screen point. */
  anchor(m: [number, number], sx: number, sy: number) {
    const n = this.toMercator(sx, sy);
    this.x += m[0] - n[0]; this.y += m[1] - n[1];
    this.clampCenter();
  }
  /** Where the centre has to be for mercator point `m` to sit under the screen point at `zoom`. */
  centerFor(m: [number, number], zoom: number, sx: number, sy: number): [number, number] {
    const c = Object.assign(new Camera(), this, { zoom, x: m[0], y: m[1] });
    // the tilt depends on the place, so settle in
    for (let i = 0; i < 3; i++) c.anchor(m, sx, sy);
    return [c.x, c.y];
  }
  zoomAt(zoom: number, sx: number, sy: number) {
    const m = this.toMercator(sx, sy);
    this.zoom = clamp(zoom, this.minZoom, this.maxZoom);
    this.anchor(m, sx, sy);
  }
  clampCenter() {
    this.x = clamp(this.x, this.bounds.x0, this.bounds.x1);
    this.y = clamp(this.y, this.bounds.y0, this.bounds.y1);
  }
  toWorld(mx: number, my: number): [number, number] { const s = this.worldSize; return [(mx - this.x) * s, (this.y - my) * s]; }
}

export function project(m: Mat4, x: number, y: number, z: number, w: number, h: number): [number, number, number] {
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / cw * 0.5 + 0.5) * w, (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / cw * 0.5) * h, cw];
}
