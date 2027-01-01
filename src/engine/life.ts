// The moving city. Live vehicles come from the host app as plain data; boats, birds, clouds
// and planes are simulated here as functions of time, so any backend gets the same city.
import type { City } from '../shared/cities.ts';
import type { Bygones, MapManifest } from '../shared/format.ts';
import { lineWidth, pxPerMeter, TRANSIT_WIDTH, stops, trainUnit, vehicleUnit } from '../shared/style.ts';
import { latToY, lonToX } from '../shared/geo.ts';
import { Bygone } from './bygone.ts';
import type { Camera } from './camera.ts';
import { type Env, nightness } from './env.ts';
import type { Tile } from './tiles.ts';
import { type Cars, Crowd, Pacer, Passing } from './trains.ts';
import type { Spot, TransitNet, Trip } from './transit.ts';

/** `up`: feet above the sea, planes only */
export type Vehicle = { id: string; up?: number; kind: 'bus' | 'ferry' | 'plane'; label: string; route: string; trip: string; stop: string; x: number; y: number; fx: number; fy: number; t0: number; t1: number; hx: number; hy: number; /** planes: mercator units a second at t0 and t1, and feet up at t0 */ course?: { vx0: number; vy0: number; vx1: number; vy1: number; up0: number } };
export type Live = { trips: Trip[]; vehicles: Map<string, Vehicle>; /** when planes were last heard from */ planes: number; now(): number };
/** Where a plane is by now, and its speed: a smooth bend from how it was flying to how it was last heard to. */
export function flown(v: Vehicle, now: number) {
  const c = v.course!, T = v.t1 - v.t0, s = now - v.t0;
  if (s >= T) return { x: v.x + c.vx1 * (s - T), y: v.y + c.vy1 * (s - T), vx: c.vx1, vy: c.vy1, up: v.up! };
  const u = Math.max(0, s / T), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, d = u3 - u2, da = (6 * u2 - 6 * u) / T, db = 3 * u2 - 4 * u + 1, dd = 3 * u2 - 2 * u;
  return { x: a * v.fx + b * T * c.vx0 + (1 - a) * v.x + d * T * c.vx1, y: a * v.fy + b * T * c.vy0 + (1 - a) * v.y + d * T * c.vy1, vx: da * (v.fx - v.x) + db * c.vx0 + dd * c.vx1, vy: da * (v.fy - v.y) + db * c.vy0 + dd * c.vy1, up: c.up0 + (v.up! - c.up0) * u };
}
/** model, world px x/y, rotation, px per unit, height px, anim, tint, casts ground shade? */
export type Put = (model: number, x: number, y: number, rot: number, unit: number, o?: { lift?: number; anim?: number; tint?: [number, number, number]; airborne?: boolean; mark?: number; /** depth bias, see model.wgsl */ front?: number; shadow?: boolean; /** goes on from one year into another */ stays?: boolean }) => void;

type Flock = { x: number; y: number; a: number; n: number; seed: number; on: boolean };
/** Something moving that can be pointed at; x, y in world px, top = px above ground. */
export type Mover = { id: string; kind: 'train' | 'bus' | 'ferry' | 'plane' | /** a past year's */ 'bygone' | /** of a line that isn't built */ 'planned'; label: string; /** a sentence for its card */ note?: string; route: string; x: number; y: number; /** px off the ground */ up?: number; top: number; reach: number; /** world px of each car, flattened */ cars: number[]; /** made way for others: only its berth is drawn */ sunk?: boolean };
/** The stretch of line under a train, in world px, front first; `hidden`: how much of the train is not there. */
export type Berth = { x: number[]; y: number[]; width: number; tint: [number, number, number]; hidden: number };
const SAILS: [number, number, number][] = [[0.84, 0.28, 0.24], [0.18, 0.44, 0.62], [0.96, 0.92, 0.82], [0.25, 0.62, 0.58]];
const frac = (v: number) => v - Math.floor(v);
/** a little larger than trains, so they read from up high */
const planeUnit = (z: number, mpw: number) => 1.2 * Math.max(1.5, pxPerMeter(z, mpw) * 4.5);
const rnd = (i: number) => frac(Math.sin(i * 127.1 + 3.7) * 43758.547);

export class Life {
  private ids: Record<string, number>;
  private flocks: Flock[] = [0, 1, 2].map((i) => ({ x: 0, y: 0, a: 0, n: 5 + i * 2, seed: i * 31 + 1, on: false }));
  private spots: Spot[] = [];
  private pacer: Pacer;
  private passing = new Passing();
  private crowd = new Crowd();
  private known: Trip[] = [];
  /** the couple of trains shown wider out than z12, and how far each has faded in (0..1) */
  private few = new Map<string, number>();
  private chosen = new Set<string>();
  /** metres along each drive, worked out when first seen */
  private runs = new WeakMap<number[], Float64Array>();
  private strips: { x0: number; y0: number; x1: number; y1: number }[] = [];
  live: Live = { trips: [], vehicles: new Map(), planes: 0, now: () => Date.now() / 1000 };
  /** what was drawn, for hover, tap and train signs */
  drawn: Mover[] = [];
  berths: Berth[] = [];
  show = { cars: true, vehicles: true, wildlife: true, clouds: true };
  /** id of the vehicle whose card is open */
  selected: string | null = null;

  private bygone: Bygone | null = null;

  constructor(private m: MapManifest, private net: TransitNet, private mpw: number, beyond: City['runway'] | null, bygones: Bygones | null = null) {
    this.pacer = new Pacer(net);
    this.ids = Object.fromEntries(m.models.map((x, i) => [x.name, i]));
    if (bygones) this.bygone = new Bygone(bygones, m.models, this.ids, mpw);
    // the longest strip of each airport, plus one outside the detailed area
    const by = new Map<string, (typeof m.runways)[number]>();
    for (const r of m.runways) { const o = by.get(r.airport); if (!o || Math.hypot(r.x1 - r.x0, r.y1 - r.y0) > Math.hypot(o.x1 - o.x0, o.y1 - o.y0)) by.set(r.airport, r); }
    this.strips = !beyond ? [] : [...by.values(), { x0: lonToX(beyond[0][0]), y0: latToY(beyond[0][1]), x1: lonToX(beyond[1][0]), y1: latToY(beyond[1][1]) }];
  }

  /** `clear`: no place is drawn within `r` px of this world px spot */
  step(cam: Camera, env: Env, dt: number, put: Put, visible: (x: number, y: number, r: number) => boolean, tiles: Tile[], clear: (x: number, y: number, r: number) => boolean = () => true) {
    const t = env.time, z = cam.zoom, ws = cam.worldSize, mpw = this.mpw, night = nightness(env);
    this.drawn = []; this.berths = [];
    const place = (x: number, y: number) => cam.toWorld(x, y);
    const heading = (hx: number, hy: number) => Math.atan2(-hy, hx);

    const pick = (id: string, x: number, y: number, r: number): { mark: number; front?: number } => {
      if (id !== this.selected) return { mark: 0 };
      put(this.ids.halo, x, y, 0, r / 5, { anim: 4, tint: [1, 0.95, 0.8], lift: 0.5 });
      return { mark: 0.2, front: 255 };
    };
    // ---- trains, riding the drawn ribbons
    const now = this.live.now();
    if (this.live.trips !== this.known) { this.known = this.live.trips; this.pacer.forget(new Set(this.known.map((q) => q.id))); }
    // Every train from z12; wider out, only a couple, out where no place is drawn (see `few`).
    if (z > 10.6 && this.show.vehicles) {
      const grow = Math.max(0, Math.min(1, (z - 12) / 0.4)), u = trainUnit(z), cars = z < 13.6 ? 2 : z < 15.6 ? 3 : 4, width = stops(TRANSIT_WIDTH, z) * 1.02, len = (CAR * u) / ws;
      const out: (Cars & { trip: Trip; berth: Berth; k: number })[] = [], heads: { id: string; x: number; y: number }[] = [];
      for (const trip of this.live.trips) {
        const at = this.pacer.step(trip, now);
        if (at === null || !this.net.locate(trip, at, cars, len, this.spots)) continue;
        const [hx, hy] = place(this.spots[0].x, this.spots[0].y);
        if (!visible(hx, hy, CAR * u * cars)) continue;
        heads.push({ id: trip.id, x: hx, y: hy });
        const k = Math.max(grow, this.few.get(trip.id) ?? 0);
        if (k <= 0 && grow < 1) continue;
        const tint = hex(this.net.routes.get(this.net.canon(trip.route))?.color ?? '#9a9ea3'), berth: Berth = { x: [], y: [], width: Math.max(width * 1.35, 1.45 * u), tint, hidden: 0 };
        const c = { trip, berth, id: trip.id, n: cars, x: new Float64Array(cars), y: new Float64Array(cars), tx: new Float64Array(cars), ty: new Float64Array(cars), off: new Float64Array(cars), up: new Float64Array(cars) };
        this.spots.forEach((s, i) => { const [x, y] = place(s.x, s.y); c.x[i] = x + s.ox * width; c.y[i] = y - s.oy * width; c.tx[i] = s.hx; c.ty[i] = -s.hy; });
        const bits = cars * 3;
        this.net.locate(trip, at, bits, (len * cars) / bits, this.spots);
        for (const s of this.spots) { const [x, y] = place(s.x, s.y); berth.x.push(x + s.ox * width); berth.y.push(y - s.oy * width); }
        this.berths.push(berth);
        out.push({ ...c, k });
      }
      if (grow < 1) this.pickFew(heads, cam, dt, clear); else { this.few.clear(); this.chosen.clear(); }
      const shown = this.crowd.step(out, 2.5 * u, CAR * u, dt, this.selected, z > 15.4), above = out.filter((c) => shown.get(c.id)! > 0);
      this.passing.step(above, 2.5 * u, CAR * u, dt);
      for (const c of out) {
        const size = u * c.k * shown.get(c.id)!;
        c.berth.hidden = 1 - c.k * shown.get(c.id)!;
        const r = this.net.routes.get(this.net.canon(c.trip.route)), tint = c.berth.tint, sunk = this.crowd.sunk(c.id), at: number[] = [];
        for (let i = 0; i < cars; i++) at.push(c.x[i] + c.ty[i] * c.off[i], c.y[i] - c.tx[i] * c.off[i]);
        const look = pick(c.id, at[0], at[1], CAR * u * c.k * 0.8);
        for (let i = 0; i < cars; i++) {
          // each car turns with the bend it makes around the other train
          const end = i === cars - 1, lean = Math.atan2(c.off[Math.max(0, i - 1)] - c.off[Math.min(cars - 1, i + 1)], CAR * u * (i === 0 || end ? 1 : 2));
          put(this.ids[z < 13.4 ? 'train-far' : i === 0 || end ? 'train-cab' : 'train-car'], at[i * 2], at[i * 2 + 1], Math.atan2(c.ty[i], c.tx[i]) - lean + (end ? Math.PI : 0), size, { tint, lift: 0.8 + c.up[i], front: 253, ...look });
        }
        this.drawn.push({ id: c.id, kind: 'train', label: `${r?.name ?? c.trip.route} train`, route: r?.id ?? '', x: at[0], y: at[1], top: 3.6 * size + c.up[0], reach: CAR * u * c.k * (sunk ? 0.4 : 0.6), cars: at, sunk });
      }
    }
    // ---- a few cars, once you are down among the streets
    if (z > 16.9 && this.show.vehicles && this.show.cars) this.traffic(z, t, tiles, place, put, visible);
    if (this.bygone && this.show.vehicles) this.bygone.step(cam, t, put, visible, this.drawn, this.selected, this.ids.halo);
    // ---- buses and ferries, gliding between reports
    if (this.show.vehicles) for (const v of this.live.vehicles.values()) {
      if (v.kind === 'plane') continue;
      const bus = v.kind === 'bus';
      if (z < (bus ? 14.2 : 10.8)) continue;
      const f = Math.max(0, Math.min(1.15, (now - v.t0) / (v.t1 - v.t0))), mx = v.fx + (v.x - v.fx) * f, my = v.fy + (v.y - v.fy) * f;
      const [x, y] = place(mx, my);
      if (!visible(x, y, 60)) continue;
      const u = bus ? vehicleUnit(z, 1.7, mpw) * 0.8 * Math.min(1, (z - 14.2) / 0.4) : vehicleUnit(z, 2.2, mpw) * 1.15;
      put(this.ids[bus ? 'bus' : 'ferry-nyc'], x, y, heading(v.hx, v.hy), u, { anim: bus ? 0 : 2 + rnd(v.id.length) * 0.9, ...pick(v.id, x, y, 5 * u) });
      this.drawn.push({ id: v.id, kind: v.kind, label: v.label, route: v.route, x, y, top: 3 * u, reach: 4 * u, cars: [x, y] });
    }
    // ---- Staten Island Ferry, on its half-hourly timetable
    const minutes = (now / 60) % 30;
    if (this.show.vehicles) for (const [a, b] of [['fWhitehall', 'fStGeorge'], ['fStGeorge', 'fWhitehall']] as const) {
      const f = Math.min(1, minutes / SI_CROSSING), e = f * f * (3 - 2 * f) * 0.3 + f * 0.7, s = this.net.along(a, b, e);
      if (!s) continue;
      const side = 3e-6, [x, y] = place(s.x - s.hy * side * Math.sin(f * Math.PI), s.y + s.hx * side * Math.sin(f * Math.PI));
      if (!visible(x, y, 80)) continue;
      const u = vehicleUnit(z, 4.5, mpw) * 1.15;
      put(this.ids['ferry-si'], x, y, heading(s.hx, s.hy), u, { anim: 2.3, ...pick(`si:${b}`, x, y, 9 * u) });
      this.drawn.push({ id: `si:${b}`, kind: 'ferry', label: 'Staten Island Ferry', route: 'si-ferry', x, y, top: 5 * u, reach: 7 * u, cars: [x, y] });
    }
    // ---- sailboats wandering their patch of water
    if (this.show.wildlife && night < 0.9 && env.rain < 0.6) this.m.moorings.forEach(([bx, by, reach, birth], i) => {
      if (z < birth) return;
      const [hx, hy] = place(bx, by);
      if (!visible(hx, hy, reach * 1.2 * ws)) return;
      const s = 0.035 + rnd(i) * 0.03, p = rnd(i + 7) * 6.283;
      const X = (k: number) => Math.sin(k * s + p) + 0.4 * Math.sin(k * s * 2.3 + p * 2), Y = (k: number) => Math.cos(k * s * 0.83 + p * 1.7) + 0.35 * Math.sin(k * s * 1.9 + p);
      const mx = bx + X(t) * reach * 0.7, my = by + Y(t) * reach * 0.7, [x, y] = place(mx, my);
      if (!visible(x, y, 40)) return;
      const dx = X(t + 0.5) - X(t), dy = Y(t + 0.5) - Y(t);
      // boats belong to the water, so past their home zoom they grow with the map
      const u = Math.min(1, (z - birth) / 0.3) * (1.5 + rnd(i + 3) * 0.5) * Math.min(1.9, Math.max(1, 2 ** ((z - birth) * 0.5)));
      put(this.ids.sailboat, x, y, heading(dx, dy), u, { anim: 2 + rnd(i + 11) * 0.99, tint: SAILS[i % 4] });
    });
    // ---- gulls
    if (this.show.wildlife && z > 12.2 && night < 0.5 && env.rain < 0.5 && env.snow < 0.5) for (const f of this.flocks) {
      const r = Math.hypot(cam.width, cam.height) * 0.62;
      let [x, y] = place(f.x, f.y);
      if (!f.on || Math.hypot(x, y) > r * 1.25) {
        const a = rnd(t * 0.37 + f.seed) * 6.283, off = (rnd(t * 0.11 + f.seed * 3) - 0.5) * r;
        f.a = a; x = -Math.cos(a) * r - Math.sin(a) * off; y = -Math.sin(a) * r + Math.cos(a) * off;
        if (!f.on) { const k = rnd(f.seed) * r * 1.6; x += Math.cos(a) * k; y += Math.sin(a) * k; f.on = true; }
        f.x = cam.x + x / ws; f.y = cam.y - y / ws;
      }
      f.a += Math.sin(t * 0.23 + f.seed) * 0.0035 * dt * 0.06;
      const v = (30 * dt) / 1000;
      f.x += (Math.cos(f.a) * v) / ws; f.y -= (Math.sin(f.a) * v) / ws;
      for (let i = 0; i < f.n; i++) {
        const row = (i + 1) >> 1, side = i & 1 ? 1 : -1, bx = -row * 17 + Math.sin(t * 0.8 + i * 2 + f.seed) * 6, by = side * row * 13 + Math.cos(t * 0.6 + i * 1.3) * 5;
        const c = Math.cos(f.a), s = Math.sin(f.a);
        put(this.ids.bird, x + bx * c - by * s, y + bx * s + by * c, f.a + Math.sin(t + i) * 0.12, 2.5 + rnd(i + f.seed) * 0.7, { lift: 64 + Math.sin(t * 0.7 + i) * 5, anim: 3 + rnd(i * 3 + f.seed) * 0.99, airborne: true });
      }
    }
    // ---- planes: the real ones where the feed can be had, otherwise made up ones using the real runways
    const real = now - this.live.planes < 90;
    if (real && this.show.vehicles && z > 10.6) for (const v of this.live.vehicles.values()) {
      if (v.kind !== 'plane') continue;
      const p = flown(v, now), [x, y] = place(p.x, p.y), up = 1 + 150 * (1 - Math.exp(-p.up / 7000)), taxi = Math.hypot(p.vx, p.vy) * mpw < 12;
      if (!visible(x, y, 180)) continue;
      const u = planeUnit(z, mpw);
      put(this.ids.plane, x, y, taxi ? heading(v.hx, v.hy) : heading(p.vx, p.vy), u, { lift: up, airborne: p.up > 0, mark: v.id === this.selected ? 0.2 : 0 });
      this.drawn.push({ id: v.id, kind: 'plane', label: v.label, route: '', x, y, up, top: 0, reach: 3.5 * u, cars: [x, y] });
    }
    if (!real && this.show.wildlife && z > 10.6) this.strips.forEach((s, i) => {
      const L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), ux = (s.x1 - s.x0) / L, uy = (s.y1 - s.y0) / L, period = 46;
      for (const k of [0, 0.5]) {
        const p = frac(t / period + i * 0.31 + k), leaving = k === 0;
        const q = leaving ? p : 1 - p;                               // 0 at rest on the runway … 1 far out
        const d = q < 0.2 ? (q / 0.2) ** 2 * L * 0.75 : L * 0.75 + (q - 0.2) * L * 5.5;
        const dir = leaving ? 1 : -1, ox = leaving ? s.x0 : s.x1, oy = leaving ? s.y0 : s.y1, climb = Math.max(0, q - 0.2);
        const [x, y] = place(ox + ux * dir * d, oy + uy * dir * d);
        if (!visible(x, y, 150)) continue;
        const fade = Math.min(1, (1 - q) * 6, 0.25 + q * 20);
        put(this.ids.plane, x, y, heading(ux, uy), planeUnit(z, mpw) * fade, { lift: 1 + Math.min(150, climb * 260), airborne: climb > 0.02 });
      }
    });
    // ---- clouds: each has its own place over the city and only drifts with the wind, so
    // zooming moves them exactly as it moves the ground
    const cover = Math.min(1, env.cloud * 1.1), gone = Math.max(0, Math.min(1, (14.3 - z) / 0.9));
    if (this.show.clouds && cover > 0.15 && gone > 0) {
      const S = 2.2e-4, drift = t * 2.6e-6 * (0.5 + env.wind), hw = (cam.width * 0.85) / ws, hh = (cam.height * 1.1) / ws;
      for (let j = Math.floor((cam.y - hh) / S); j <= (cam.y + hh) / S; j++) for (let i = Math.floor((cam.x - hw - drift) / S); i <= (cam.x + hw - drift) / S; i++) {
        const k = i * 71 + j * 913, show = Math.min(1, (z - 10.2 - rnd(k + 2) * 2.1) / 0.4) * gone * Math.min(1, (cover * 0.85 - rnd(k)) * 8);
        if (show <= 0) continue;
        const [x, y] = place((i + 0.15 + rnd(k + 1) * 0.7) * S + drift, (j + 0.15 + rnd(k + 3) * 0.7) * S), big = 0.75 + rnd(k + 4) * 0.6;
        if (!visible(x, y, 220)) continue;
        put(this.ids[rnd(k + 5) < 0.5 ? 'cloud-a' : 'cloud-b'], x, y, rnd(k + 6) * 0.9 - 0.45, 5.4 * big * 2 ** ((z - 12.4) * 0.4) * Math.min(1, show), { lift: 130 + big * 30, airborne: true, shadow: false });
      }
    }
  }
  /**
   * Wider out than z12 only a couple of trains show, and only where no place is drawn near them:
   * a train keeps its place while it stays clear, and new ones are picked near the middle of the
   * view and well apart. Each fades in and out rather than popping.
   */
  private pickFew(heads: { id: string; x: number; y: number }[], cam: Camera, dt: number, clear: (x: number, y: number, r: number) => boolean) {
    const MAX = 2, near = Math.min(cam.width, cam.height) * 0.42, apart = Math.min(cam.width, cam.height) * 0.3;
    const at = new Map(heads.map((h) => [h.id, h]));
    for (const id of this.chosen) { const h = at.get(id); if (!h || !clear(h.x, h.y, 60)) this.chosen.delete(id); }
    if (this.chosen.size < MAX) {
      const free = heads.filter((h) => !this.chosen.has(h.id) && Math.hypot(h.x, h.y) < near && clear(h.x, h.y, 90)).sort((a, b) => (a.id < b.id ? -1 : 1));
      for (const h of free) {
        if (this.chosen.size >= MAX) break;
        if ([...this.chosen].every((id) => { const o = at.get(id)!; return Math.hypot(o.x - h.x, o.y - h.y) > apart; })) this.chosen.add(h.id);
      }
    }
    for (const id of new Set([...this.few.keys(), ...this.chosen])) {
      const v = Math.max(0, Math.min(1, (this.few.get(id) ?? 0) + ((this.chosen.has(id) ? 1 : -1) * dt) / 400));
      if (v <= 0 && !this.chosen.has(id)) this.few.delete(id); else this.few.set(id, v);
    }
  }
  private traffic(z: number, t: number, tiles: Tile[], place: (x: number, y: number) => [number, number], put: Put, visible: (x: number, y: number, r: number) => boolean) {
    const ppm = pxPerMeter(z, this.mpw), unit = Math.max(ppm * 1.12, 2.7);
    for (const tile of tiles) tile.head!.drives.forEach(([cls, oneway, pts], d) => {
      const k = 1 / 2 ** tile.z, seed = tile.x * 13 + tile.y * 57 + d * 7;
      let run = this.runs.get(pts);
      if (!run) { run = new Float64Array(pts.length / 2); for (let i = 1; i < run.length; i++) run[i] = run[i - 1] + Math.hypot(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]) * k * this.mpw; this.runs.set(pts, run); }
      const len = run[run.length - 1], slots = Math.max(1, Math.floor(len / HEADWAY)), speed = 6 + rnd(seed) * 4, w = lineWidth(cls, z);
      const at = (m: number): [number, number] => {
        const q = Math.max(0, Math.min(len, m));
        let i = 1;
        while (i < run!.length - 1 && run![i] < q) i++;
        const f = (q - run![i - 1]) / (run![i] - run![i - 1] || 1);
        return place((tile.x + pts[i * 2 - 2] + (pts[i * 2] - pts[i * 2 - 2]) * f) * k, (tile.y + pts[i * 2 - 1] + (pts[i * 2 + 1] - pts[i * 2 - 1]) * f) * k);
      };
      for (let s = 0; s < slots; s++) {
        const h = rnd(seed + s * 3.7 + 1), shown = Math.min(1, (z - 16.9 - 1.5 * h ** 0.6) / 0.15);
        if (shown <= 0) continue;
        const m = frac((t * speed) / len + (s + h * 0.4) / slots) * len, [ax, ay] = at(m + 1.4), [bx, by] = at(m - 1.4), x = (ax + bx) / 2, y = (ay + by) / 2;
        if (!visible(x, y, 20)) continue;
        const l = Math.hypot(ax - bx, ay - by) || 1, hx = (ax - bx) / l, hy = (ay - by) / l;
        // keep right; on one-way streets pick a lane
        const lane = w * (oneway ? (rnd(seed + 2) < 0.5 ? -0.1 : 0.1) : 0.14), paint = PAINT[Math.floor(rnd(seed + s * 5.1 + 3) * PAINT.length)];
        put(this.ids.car, x + hy * lane, y - hx * lane, Math.atan2(hy, hx), unit * shown * Math.min(1, m / 9, (len - m) / 9), { tint: paint });
      }
    });
  }
}
/** one car to this much road, m; what they are painted */
const HEADWAY = 85;
const PAINT: [number, number, number][] = [[0.93, 0.92, 0.89], [0.2, 0.21, 0.24], [0.55, 0.58, 0.62], [0.72, 0.2, 0.18], [0.2, 0.36, 0.58], [0.98, 0.76, 0.16], [0.98, 0.76, 0.16], [0.35, 0.5, 0.42], [0.85, 0.83, 0.78]];
/** length of a subway car model; minutes a Staten Island ferry takes to cross */
const CAR = 5.9;
export const SI_CROSSING = 25;
const cache = new Map<string, [number, number, number]>();
function hex(h: string): [number, number, number] {
  let c = cache.get(h);
  if (!c) { const n = parseInt(h.slice(1), 16); cache.set(h, (c = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255])); }
  return c;
}
