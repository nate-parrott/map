import type { Camera } from './camera.ts';
import { clamp, smoothstep } from './math.ts';
import type { Renderer } from './renderer.ts';

/** How long one year takes to give way to another, ms. */
const LASTS = 2300;
/** The front moves this share of the way to the farthest corner in one beat. All that happens to a place is counted in beats from when it passes. */
const BEAT = 0.4;
/** what is there goes down from this long before the front (see `standing` in model_vertex.wgsl), what is coming has settled this long after */
const BEFORE = 1.35, AFTER = 1.7;

/** Where the front is, as one of the two maps needs to know it. */
export type Wave = {
  leaving: boolean;
  /** where it started, world px; how far out it is, px; 1 / the px it covers in a beat, below 0 while it closes in */
  x: number; y: number; r: number; k: number;
  /** how far the labels have faded out; how far along everything is */
  hush: number; part: number;
  /** its shade is redrawn this frame (the two take turns); px: how much farther out the front will be in the next, which has to do with the same shade */
  turn: boolean; ahead: number;
};
/** Beats since the front came by. The same as `since_front` in common.wgsl. */
export function sinceFront(w: Wave, x: number, y: number) {
  const dx = x - w.x, dy = y - w.y;
  return (w.r - Math.hypot(dx, dy) - 13 * Math.sin(dx * 0.021 + 1.3 * Math.sin(dy * 0.013)) - 11 * Math.sin(dy * 0.027 - dx * 0.011)) * w.k;
}
/** 0..1, a little more as it lands: how far something that is placed afresh each frame is up. `late` 0..1: its own time. */
export function up(w: Wave, x: number, y: number, late: number) {
  const t = sinceFront(w, x, y);
  if (w.leaving) { const u = clamp((t + BEFORE - 0.7 * late) / 0.85, 0, 1); return 1 - u * u; }
  const u = clamp((t + 0.3 - 0.75 * late) / 1.25, 0, 1) - 1;
  return 1 + 2.3 * u * u * u + 1.3 * u * u;
}
/** Could any of this map show inside a square (its north-west corner and side)? */
export function present(w: Wave, x: number, y: number, side: number) {
  const nx = clamp(w.x, x, x + side), ny = clamp(w.y, y - side, y), near = Math.hypot(nx - w.x, ny - w.y), far = Math.hypot(Math.max(w.x - x, x + side - w.x), Math.max(y - w.y, w.y - y + side)), slack = 26;
  // the last place the front comes to for what leaves, the first for what arrives
  const d = w.leaving === w.k > 0 ? far + slack : near - slack, t = (w.r - d) * w.k;
  return w.leaving ? t < 0.36 : t > -0.4;
}

/** One year giving way to another: a front crosses the map, and behind it stands the other city. */
export class Passage {
  private t = 0; private pace = 1; private odd = false; private r = NaN;
  /** `forward`: later years spread out from the middle, earlier ones close in on it */
  constructor(readonly from: Renderer, readonly to: Renderer, private x: number, private y: number, private forward: boolean) {}
  /** 0..1 */
  get part() { return Math.min(1, this.t / LASTS); }
  /** Somebody wants to be elsewhere already. */
  hurry() { this.pace = 2.4; }
  /** Sets both maps up for the next frame; false once there is nothing left of the old one. */
  step(cam: Camera, dt: number): boolean {
    this.t += dt * this.pace;
    this.odd = !this.odd;
    const { part } = this, [x, y] = cam.toWorld(this.x, this.y), W = cam.width, H = cam.height;
    const reach = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => { const p = cam.plane(a, b); return Math.hypot(p[0] - x, p[1] - y); })), beat = reach * BEAT;
    // out from the middle it sets off gently; closing in it first has the far corners to get through
    const s = this.forward ? part - 0.06 * Math.sin(part * Math.PI * 2) : 1 - (1 - part) ** 1.3, out = (reach + (BEFORE + AFTER) * beat) * s;
    const r = this.forward ? out - BEFORE * beat : reach + BEFORE * beat - out, k = (this.forward ? 1 : -1) / beat, ahead = r - this.r || 0;
    this.r = r;
    this.from.wave = { leaving: true, x, y, r, k, part, hush: smoothstep(0, 0.14, part), turn: this.odd, ahead };
    this.to.wave = { leaving: false, x, y, r, k, part, hush: 1 - smoothstep(0.84, 1, part), turn: !this.odd, ahead };
    if (part >= 1) this.to.wave = null;
    return part < 1;
  }
}
