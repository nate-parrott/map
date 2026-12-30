import type { Elevation } from './elevation.ts';
import { metersPerWorld, TILE_PX } from '../shared/geo.ts';
import { clamp, cross, lerp, type Mat4, mul, perspective, smoothstep, type Vec3, view } from './math.ts';

export const FOV = (24 * Math.PI) / 180; // long lens: nearly isometric, still a touch of depth
const RAD = Math.PI / 180;
/** how far over the map leans at most, degrees */
export const LOW = 58;

/**
 * World space is CSS pixels relative to the map centre at the current zoom:
 * x east, y north, z up. Doubles stay on the CPU, so the GPU never sees big numbers.
 */
export class Camera {
  x = 0.5; y = 0.5; zoom = 12; bearing = 0;
  /** user tilt added to the zoom-driven default */
  tilt = 0;
  width = 1; height = 1;
  /** how wide it sees, up and down, radians; how far over it can lean, degrees; and how far it is tipped to its right, radians (all of them a flying tour's) */
  fov = FOV; low = LOW; roll = 0;
  minZoom = 10.8; maxZoom = 19;
  bounds = { x0: 0, y0: 0, x1: 1, y1: 1 };
  /** how full of towers a place is, 0..1 */
  towers: (x: number, y: number) => number = () => 0;

  /** hills, in a city that has them */
  elevation?: Elevation;
  /** px per metre of elevation: exaggerated, the more the further out */
  get gain() { return this.elevation ? this.worldSize / metersPerWorld(this.y) * lerp(2.65, 1.12, smoothstep(13, 17, this.zoom)) : 0; }
  /** The ground stays within this many px of the middle of the view's. */
  get relief() { return this.elevation ? this.height * 0.145 : 0; }
  heightAt(x: number, y: number) {
    if (!this.elevation) return 0;
    const s = this.worldSize, dz = this.elevation.at(this.x + x / s, this.y - y / s) - this.elevation.at(this.x, this.y);
    return this.relief * Math.tanh((dz * this.gain) / this.relief);
  }
  get worldSize() { return TILE_PX * 2 ** this.zoom; }
  /** Mostly top-down: flatter for the overview, leaning in as buildings take over, upright again over streets between towers. */
  get pitch() {
    if (this.elevation) {
      // lower, to see the hills; downtown it eases to overhead
      const wide = lerp(34, 46, smoothstep(11, 15.5, this.zoom)), dense = smoothstep(0.08, 0.72, this.towers(this.x, this.y));
      return clamp(lerp(wide, 13, dense * smoothstep(14, 17.35, this.zoom)) + this.tilt, 0, this.low) * RAD;
    }
    return this.leaning(this.zoom, this.x, this.y);
  }
  /** What the pitch is, without hills, with the middle of the view at x, y. */
  leaning(zoom: number, x: number, y: number) {
    const near = smoothstep(14.6, 16.4, zoom);
    return clamp(lerp(24, 40, smoothstep(11, 15.5, zoom)) - (near && 19 * near * this.towers(x, y)) + this.tilt, 0, this.low) * RAD;
  }
  get distance() { return this.height / 2 / Math.tan(this.fov / 2); }

  /** The nearest and farthest that is drawn. */
  get depths(): [near: number, far: number] { return [this.distance * 0.25, this.distance * 3]; }
  /** Is a point of the ground, in world px, far past all that can be seen? Such points are drawn near the horizon, which close in, leaning over, is within a big landmark's reach of the screen. */
  beyond(x: number, y: number, reach: number) { return Math.hypot(x, y) > this.depths[1] * 1.5 + reach; }

  basis() {
    const b = this.bearing * RAD, p = this.pitch;
    const right: Vec3 = [Math.cos(b), -Math.sin(b), 0];
    const fwd2: Vec3 = [Math.sin(b), Math.cos(b), 0];
    const back: Vec3 = [-fwd2[0] * Math.sin(p), -fwd2[1] * Math.sin(p), Math.cos(p)];
    return { right, up: cross(back, right), back, fwd2 };
  }
  eye(): Vec3 { const { back } = this.basis(), d = this.distance; return [back[0] * d, back[1] * d, back[2] * d]; }

  /** The screen's own right and up. */
  private tipped() {
    const { right, up, back } = this.basis(), c = Math.cos(this.roll), s = Math.sin(this.roll);
    return { back, right: right.map((v, k) => v * c - up[k] * s) as Vec3, up: up.map((v, k) => v * c + right[k] * s) as Vec3 };
  }
  viewProj(zeroToOne: boolean): Mat4 {
    const { right, up, back } = this.tipped();
    return mul(perspective(this.fov, this.width / this.height, ...this.depths, zeroToOne), view(right, up, back, this.eye()));
  }
  /** What a screen point looks along, from the eye, in world px. */
  ray(sx: number, sy: number): { from: Vec3; dir: Vec3 } {
    const { right, up, back } = this.tipped(), t = Math.tan(this.fov / 2);
    const nx = ((sx / this.width) * 2 - 1) * t * (this.width / this.height), ny = (1 - (sy / this.height) * 2) * t;
    return { from: this.eye(), dir: [right[0] * nx + up[0] * ny - back[0], right[1] * nx + up[1] * ny - back[1], right[2] * nx + up[2] * ny - back[2]] };
  }
  /** Screen point → world px on the ground plane. */
  plane(sx: number, sy: number): [number, number] {
    const { from: e, dir } = this.ray(sx, sy), k = -e[2] / Math.min(dir[2], -0.05);
    return [e[0] + dir[0] * k, e[1] + dir[1] * k];
  }
  /** First intersection of a screen ray with the heightfield. */
  ground(sx: number, sy: number): [number, number] {
    if (!this.elevation) return this.plane(sx,sy);
    const {from,dir} = this.ray(sx,sy);
    const cap = this.relief;
    const at = (z: number) => (z-from[2])/dir[2];
    const gap = (t: number) => from[2]+t*dir[2]-this.heightAt(from[0]+t*dir[0],from[1]+t*dir[1]);
    let lo = at(cap), hi = at(-cap);
    const step = (hi-lo)/24;
    for (let i=1; i<=24; i++) {
      if (gap(lo+step) <= 0) { hi=lo+step; break; }
      lo += step;
    }
    for (let i=0; i<14; i++) {
      const t = (lo+hi)/2;
      if (gap(t)>0) lo=t; else hi=t;
    }
    return [from[0]+dir[0]*hi,from[1]+dir[1]*hi];
  }
  toMercator(sx: number, sy: number): [number, number] {
    const [gx, gy] = this.ground(sx, sy), s = this.worldSize;
    return [this.x + gx / s, this.y - gy / s];
  }
  /** Moves the map so mercator point `m` sits under the screen point. */
  anchor(m: [number, number], sx: number, sy: number) {
    // Solve for the centre at the grabbed point's height. Damping keeps a
    // steep face from making successive corrections alternate across the ridge.
    const ws = this.worldSize;
    for (let i = 0; i < (this.elevation ? 48 : 1); i++) {
      const [x, y] = this.toWorld(...m);
      const {from, dir} = this.ray(sx, sy);
      const t = (this.heightAt(x,y)-from[2])/dir[2];
      const dx = x-from[0]-dir[0]*t, dy = y-from[1]-dir[1]*t;
      const weight = i === 0 ? 1 : 0.72;
      this.x += weight*dx/ws;
      this.y -= weight*dy/ws;
      this.clampCenter();
      if (Math.abs(dx)+Math.abs(dy) < 0.02) break;
    }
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
