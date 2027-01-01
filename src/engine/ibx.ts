// The Interborough Express: a railway that isn't built yet, as a ghost of ruby glass on today's map, with ghosts of its trains.
import type { Buffer, Device, RenderPass, VertexLayout } from '../gfx/device.ts';
import type { LabelData, Planned } from '../shared/format.ts';
import { pxPerMeter, type Stops, stops, trainUnit } from '../shared/style.ts';
import { type Camera, project } from './camera.ts';
import type { Mover } from './life.ts';
import { type Mat4, smoothstep } from './math.ts';
import { SceneNode } from './scene.ts';

export const IBX_LAYOUT: VertexLayout[] = [{ stride: 48, step: 'vertex', attributes: [{ location: 0, format: 'float32x2', offset: 0 }, { location: 1, format: 'float32x3', offset: 8 }, { location: 2, format: 'float32x3', offset: 20 }, { location: 3, format: 'float32x4', offset: 32 }] }];
const FLOATS = 12;
/** px from its middle to its side */
const HALF: Stops = [[10.5, 0.8], [12, 1.25], [13, 1.9], [14, 2.9], [16, 5], [17.5, 8.5], [19, 15]];
/** names come from here, after every live one; before that the line goes by its short name */
const NAMES = 13.1, RANK = 34, SHORT = [11.2, 14.4];
/** trains run from here */
const TRAINS = 12.2;
/** m: a platform; between points of the line */
const PLATFORM = 85, STEP = 50;
/** a train: top speed (m/s), how hard it starts and stops (m/s²), seconds at a station and at either end */
const START = 1.1, DWELL = 25, LIES = 45;
/** px between two gleams, at least */
const GLEAM = 190;

type Ring = { off: [number, number]; n: [number, number] };
const arc = (k: number): Ring[] => Array.from({ length: k + 1 }, (_, i) => { const a = (Math.PI * i) / k, c = Math.cos(a), s = Math.sin(a); return { off: [c, s], n: [c, s] }; });
const ROD = arc(8);
/** a pane with bevelled edges */
type At = { x: number; y: number; /** unit, world (y up) */ tx: number; ty: number; k: number };
export type Trip = { id: string; south: boolean; /** seconds since it left */ t: number; /** m along the line */ at: number; /** the station it stands at, or comes to next */ next: number; stands: boolean; /** seconds until it is there */ eta: number };

export class Ibx {
  readonly nodes: SceneNode[];
  readonly names: LabelData[];
  /** m from Brooklyn Army Terminal, per point */
  private run: number[] = [0]; private px: number[] = []; private py: number[] = [];
  private v: Buffer; private i: Buffer; private glowV: Buffer; private glowI: Buffer;
  private moving: Buffer; private movingI: Buffer; private mv: number[] = []; private mi: number[] = [];
  private from = 0; private to = 0;
  private draw = { glass: 0, behind: 0, light: 0, moving: 0, movingBehind: 0 };
  private profile: Ring[];
  /** seconds after leaving the southern end that it gets to each station */
  private times: number[] = [0]; private top: number;
  private world: number;
  private hours = new Map<number, number>();
  constructor(private device: Device, readonly plan: Planned, private center: [number, number], mpw: number) {
    const { pts } = plan;
    this.world = mpw;
    this.profile = ROD;
    const X = this.px, Y = this.py;
    X.push(pts[0]); Y.push(pts[1]);
    for (let i = 2; i < pts.length; i += 2) {
      const x0 = X[X.length - 1], y0 = Y[Y.length - 1], l = Math.hypot(pts[i] - x0, pts[i + 1] - y0) * mpw, n = Math.max(1, Math.ceil(l / STEP)), a = this.run[this.run.length - 1];
      for (let k = 1; k <= n; k++) { X.push(x0 + ((pts[i] - x0) * k) / n); Y.push(y0 + ((pts[i + 1] - y0) * k) / n); this.run.push(a + (l * k) / n); }
    }
    // the line itself
    const P = this.profile.length, v: number[] = [], idx: number[] = [], g: number[] = [], gi: number[] = [];
    for (let i = 0; i < X.length; i++) {
      const { ox, oy, nx, ny, k } = this.side(i), strong = this.strong(this.run[i]);
      for (const { off, n } of this.profile) v.push(ox, oy, nx * off[0] * k, ny * off[0] * k, off[1], nx * n[0], ny * n[0], n[1], this.run[i], strong, 0, off[0]);
      for (const s of [1, 0, -1]) g.push(ox, oy, nx * s * k, ny * s * k, 0, 0, 0, 1, this.run[i], strong, 0, s);
      if (i) {
        for (let j = 0; j + 1 < P; j++) { const a = (i - 1) * P + j, b = a + P; idx.push(a, b, a + 1, a + 1, b, b + 1); }
        for (let j = 0; j < 2; j++) { const a = (i - 1) * 3 + j, b = a + 3; gi.push(a, b, a + 1, a + 1, b, b + 1); }
      }
    }
    this.v = device.createBuffer('vertex', new Float32Array(v)); this.i = device.createBuffer('index', new Uint16Array(idx));
    this.glowV = device.createBuffer('vertex', new Float32Array(g)); this.glowI = device.createBuffer('index', new Uint16Array(gi));
    this.moving = device.createBuffer('vertex', MAX_VERTS * FLOATS * 4); this.movingI = device.createBuffer('index', MAX_VERTS * 12);
    this.nodes = plan.stations.map((s, k) => {
      const n = new SceneNode({ id: s.id, kind: 'planned', name: s.name, model: -1, x: s.x, y: s.y, rot: 0, birth: 12.3, rank: 3, height: 0, radius: 1, scale: 1, unitMeters: 0, span: 0 });
      // (the ends come first, then where one can change)
      n.labels = [{ text: s.name, x: s.x, y: s.y, kind: 'planned', min: NAMES, max: 24, rank: RANK + (k === 0 || k === plan.stations.length - 1 ? 0 : s.subway ? 1 : 2) }];
      return n;
    });
    this.names = [0.27, 0.56, 0.84].map((f) => { const q = this.place(f * this.long); return { text: 'IBX', x: q.x, y: q.y, kind: 'planned', min: SHORT[0], max: SHORT[1], rank: RANK }; });
    // as fast as it takes to get there in the minutes they say
    const S = plan.stations, legs = S.slice(1).map((s, i) => s.at - S[i].at), total = (top: number) => legs.reduce((t, d) => t + d / top + top / START, DWELL * (legs.length - 1));
    let lo = 8, hi = 40;
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (total(m) > plan.minutes * 60) lo = m; else hi = m; }
    this.top = hi;
    legs.forEach((d, i) => this.times.push(this.times[i] + (i ? DWELL : 0) + d / this.top + this.top / START));
  }
  dispose() { for (const b of [this.v, this.i, this.glowV, this.glowI, this.moving, this.movingI]) b.destroy(); }
  get long() { return this.run[this.run.length - 1]; }
  of(id: string) { return this.plan.stations.find((s) => s.id === id); }
  /** how much shows: it is fainter in a tunnel */
  private strong(at: number) { let s = 1; for (const [a, b] of this.plan.under) s = Math.min(s, 1 - 0.55 * smoothstep(-40, 40, Math.min(at - a, b - at))); return s; }
  private side(i: number) {
    const X = this.px, Y = this.py, n = X.length, dir = (a: number, b: number) => { const x = X[b] - X[a], y = Y[a] - Y[b], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
    const a = dir(Math.max(0, i - 1), Math.max(1, i)), b = dir(Math.min(n - 2, i), Math.min(n - 1, i + 1)), mx = a[0] + b[0], my = a[1] + b[1], l = Math.hypot(mx, my) || 1;
    return { ox: X[i] - this.center[0], oy: Y[i] - this.center[1], nx: mx / l, ny: my / l, k: Math.min(1.5, 2 / l) };
  }
  /** the spot `at` metres along */
  place(at: number): At {
    const r = this.run, d = Math.max(0, Math.min(this.long, at));
    let lo = 0, hi = r.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r[m] <= d) lo = m; else hi = m; }
    const t = (d - r[lo]) / (r[hi] - r[lo] || 1), dx = this.px[hi] - this.px[lo], dy = this.py[hi] - this.py[lo], l = Math.hypot(dx, dy) || 1;
    // (past either end it goes on straight)
    const over = (at - d) / this.world;
    return { x: this.px[lo] + dx * t + (dx / l) * over, y: this.py[lo] + dy * t + (dy / l) * over, tx: dx / l, ty: -dy / l, k: lo };
  }

  // ---------------------------------------------------------------- timetable
  /** Seconds between trains when one leaves at this time. */
  private apart(at: number) {
    const hour = Math.floor(at / 3600);
    let q = this.hours.get(hour);
    if (q === undefined) {
      const [day, h] = new Date(at * 1000).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hour12: false }).split(/,? /), n = +h % 24;
      q = n < 5 ? 900 : !/^S/.test(day) && ((n >= 7 && n < 10) || (n >= 16 && n < 19)) ? 300 : 600;
      if (this.hours.size > 60) this.hours.clear();
      this.hours.set(hour, q);
    }
    return q;
  }
  /** How far along a leg of `d` metres after `t` seconds. */
  private leg(d: number, t: number) {
    const v = this.top, up = v / START, all = d / v + up;
    if (t <= 0) return 0;
    if (t >= all) return d;
    if (t < up) return 0.5 * START * t * t;
    if (t > all - up) return d - 0.5 * START * (all - t) ** 2;
    return 0.5 * v * up + v * (t - up);
  }
  trips(now: number): Trip[] {
    const out: Trip[] = [], S = this.plan.stations, last = this.times.length - 1, all = this.times[last];
    for (const south of [false, true]) {
      // (they leave either end at different times, so that they meet all along the line)
      const shift = south ? 130 : 0;
      for (let k = Math.floor((now - shift + LIES) / 300); k * 300 + shift > now - all - LIES; k--) {
        const leaves = k * 300 + shift;
        if ((k * 300) % this.apart(leaves)) continue;
        const t = now - leaves, u = Math.max(0, Math.min(all, t));
        // (southbound the same legs, the other way round)
        const time = (j: number) => (south ? all - this.times[last - j] : this.times[j]), metres = (j: number) => S[south ? last - j : j].at;
        let j = 0;
        while (j < last - 1 && time(j + 1) + DWELL <= u) j++;
        const left = time(j) + (j ? DWELL : 0), d = Math.abs(metres(j + 1) - metres(j)), gone = this.leg(d, u - left), stands = gone === 0 || gone === d;
        const at = metres(j) + (south ? -gone : gone), to = gone === 0 ? j : j + 1;
        out.push({ id: `ibx:${south ? 's' : 'n'}${k}`, south, t, at, next: south ? last - to : to, stands, eta: Math.max(0, time(to) - u) });
      }
    }
    return out;
  }
  trip(id: string, now: number) { return this.trips(now).find((q) => q.id === id); }

  // ------------------------------------------------------------------- shapes
  /** A rounded length of glass lying along the line: middle (m along), half its length and width and its height in px, px to the left. */
  private bead(mid: number, half: number, wide: number, tall: number, left: number, ppm: number, kind: number, strong: number) {
    const cap = Math.min(half, wide), ends = [0, 0.06, 0.24, 0.55, 1], inner = Math.ceil((half - cap) / 14), es = ends.map((e) => -half + e * cap);
    const us = [...es, ...Array.from({ length: Math.max(0, inner) }, (_, i) => (-half + cap) * (1 - (2 * (i + 1)) / (inner + 1))), ...es.map((e) => -e).reverse()];
    const base = this.mv.length / FLOATS, P = ROD.length, ws = this.ws;
    if (base + us.length * P > MAX_VERTS) return;
    us.forEach((u, j) => {
      const q = this.place(mid + u / ppm), nx = -q.ty, ny = q.tx, e = (half - Math.abs(u)) / cap, c = Math.max(0, 1 - e), s = Math.sqrt(Math.max(0, 1 - c * c)), f = Math.sign(u) * c;
      const x = q.x - this.center[0] + (nx * left) / ws, y = q.y - this.center[1] - (ny * left) / ws;
      for (const { off } of ROD) {
        const n: [number, number, number] = [nx * off[0] * s + q.tx * f, ny * off[0] * s + q.ty * f, off[1] * s];
        this.mv.push(x, y, nx * off[0] * s * wide, ny * off[0] * s * wide, off[1] * s * tall, ...n, mid + u / ppm, strong, kind, off[0]);
      }
      if (j) for (let p = 0; p + 1 < P; p++) { const a = base + (j - 1) * P + p, b = a + P; this.mi.push(a, b, a + 1, a + 1, b, b + 1); }
    });
  }
  private ws = 1;
  any = false;
  /** Finds what is on screen this frame, and puts its trains among those one can point at. `there` 0..1: how much of it there is. */
  collect(cam: Camera, vp: Mat4, now: number, there: number, drawn: Mover[], selected: string | null, trains: boolean, push: (v: number[]) => number) {
    const ws = (this.ws = cam.worldSize), W = cam.width, H = cam.height, z = cam.zoom, ppm = pxPerMeter(z, this.world), r = stops(HALF, z), X = this.px, Y = this.py;
    this.any = false; this.from = Infinity; this.to = -1;
    for (const n of this.nodes) n.seen = false;
    if (there <= 0.01) return;
    const on = (x: number, y: number, reach: number) => { if (cam.beyond(x, y, reach)) return null; const q = project(vp, x, y, cam.heightAt(x, y), W, H); return q[0] > -reach && q[1] > -reach && q[0] < W + reach && q[1] < H + reach ? q : null; };
    const reach = STEP * ppm + 40;
    for (let i = 0; i < X.length; i++) if (on(...cam.toWorld(X[i], Y[i]), reach)) { this.from = Math.min(this.from, i); this.to = Math.max(this.to, i); }
    if (this.to < 0) return;
    this.any = true; this.mv.length = this.mi.length = 0;
    const size = smoothstep(11.6, 12.8, z);
    this.plan.stations.forEach((s, k) => {
      const n = this.nodes[k], [x, y] = cam.toWorld(s.x, s.y), wide = r * (1.75 - 0.25 * smoothstep(15, 17, z)), half = Math.max(wide, (PLATFORM / 2) * ppm), q = on(x, y, half + 40);
      if (!q) return;
      n.sx = q[0]; n.sy = q[1]; n.top = project(vp, x, y, cam.heightAt(x, y) + wide * 0.6, W, H)[1]; n.half = Math.max(7, Math.min(half, 46)); n.seen = true;
      if (size > 0) this.bead(s.at, half * size, wide * size, wide * 0.55 * size, 0, ppm, 1, 0.5 + 0.5 * this.strong(s.at) + Math.min(1, n.pop));
    });
    const grow = smoothstep(TRAINS, TRAINS + 0.5, z);
    if (trains && grow > 0) {
      const u = trainUnit(z) * 0.94 * grow, cars = z < 13.6 ? 2 : 3, len = CAR * u;
      for (const t of this.trips(now)) {
        const q = this.place(t.at), [x, y] = cam.toWorld(q.x, q.y);
        if (!on(x, y, len * cars + 30)) continue;
        const fade = smoothstep(-LIES, -LIES + 6, t.t) * (1 - smoothstep(-6, 0, t.t - this.times[this.times.length - 1] - LIES)), at: number[] = [], left = (t.south ? 1 : -1) * u * 0.72, bright = this.strong(t.at) * fade;
        for (let c = 0; c < cars; c++) {
          const mid = t.at + ((c - (cars - 1) / 2) * len) / ppm, p = this.place(mid), [cx, cy] = cam.toWorld(p.x, p.y);
          at.push(cx - p.ty * left, cy + p.tx * left);
          this.bead(mid, len * 0.475, u * 1.12, u * 2.15, left, ppm, 2, bright + (selected === t.id ? 1 : 0));
        }
        if (fade > 0.3) drawn.push({ id: t.id, kind: 'planned', label: `To ${this.plan.stations[t.south ? 0 : this.plan.stations.length - 1].name}`, route: '', x, y, top: u * 2.1, reach: len * 0.6, cars: at });
      }
    }
    if (this.mi.length) { this.device.writeBuffer(this.moving, 0, new Float32Array(this.mv)); this.device.writeBuffer(this.movingI, 0, new Uint16Array(this.mi)); }
    const [ox, oy] = cam.toWorld(this.center[0], this.center[1]), far = GLEAM / ppm, k = Math.floor(Math.log2(far)), apart = 2 ** k, on2 = smoothstep(0.35, 1, far / apart - 1);
    const row = (unit: number, mode: number) => push([ox, oy, ws, there, unit, apart, on2, 0, mode, r * 3.1 + 3.5, ppm, 0]);
    this.draw = { glass: row(r, 0), behind: row(r, 1), light: row(r, 2), moving: row(1, 0), movingBehind: row(1, 1) };
  }
  /** Draws it with whichever pipeline is set. */
  draws(p: RenderPass, what: 'light' | 'behind' | 'glass', bind: (p: RenderPass, draw: number) => void) {
    const light = what === 'light', per = light ? 12 : (this.profile.length - 1) * 6, a = Math.max(0, this.from - 1), b = Math.min(this.px.length - 1, this.to + 1);
    bind(p, this.draw[what]);
    p.setVertexBuffer(0, light ? this.glowV : this.v); p.setIndexBuffer(light ? this.glowI : this.i, 'uint16');
    p.drawIndexed((b - a) * per, a * per);
    if (light || !this.mi.length) return;
    bind(p, what === 'glass' ? this.draw.moving : this.draw.movingBehind);
    p.setVertexBuffer(0, this.moving); p.setIndexBuffer(this.movingI, 'uint16');
    p.drawIndexed(this.mi.length);
  }
  /** Whether a spot on the screen is on the line. */
  hit(cam: Camera, vp: Mat4, x: number, y: number, pad = 9): boolean {
    if (!this.any) return false;
    let was: number[] | null = null;
    for (let i = Math.max(0, this.from - 1); i <= Math.min(this.px.length - 1, this.to + 1); i++) {
      const [wx, wy] = cam.toWorld(this.px[i], this.py[i]), q = project(vp, wx, wy, cam.heightAt(wx, wy), cam.width, cam.height);
      if (was) { const dx = q[0] - was[0], dy = q[1] - was[1], t = Math.max(0, Math.min(1, ((x - was[0]) * dx + (y - was[1]) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(was[0] + dx * t - x, was[1] + dy * t - y) < pad) return true; }
      was = q;
    }
    return false;
  }
}
/** how long a car is, in its own units (as in life.ts) */
const CAR = 5.9;
const MAX_VERTS = 24000;
