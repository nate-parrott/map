// The network: where trains are, how far everything is, and which lines to light up.
import type { MapManifest, RouteData, SegmentData, StationData } from '../shared/format.ts';
import { hexToRgb } from '../shared/style.ts';

export type Reach = { minutes: number; stops: number; legs: { route: string; to: number }[]; transfers: number };
/** A moving thing's place: mercator position + bundle offset (line widths) + heading vector (mercator, y down). */
export type Spot = { x: number; y: number; ox: number; oy: number; hx: number; hy: number };
export type TripStop = { id: string; arr: number; dep: number };
/** `stops` keeps the ones already called at, so a place along them stays the same between updates. */
export type Trip = { id: string; route: string; stops: TripStop[]; /** unix seconds it was last in the feed */ seen: number };

const TRANSFER_MIN = 4.5, WAIT: Record<RouteData['mode'], number> = { subway: 3, ferry: 14 };
const strip = (stop: string) => stop.replace(/[NS]$/, '');
const segKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

export class TransitNet {
  readonly stations: StationData[];
  readonly routes = new Map<string, RouteData>();
  readonly stationOf = new Map<string, number>();
  private seg = new Map<string, SegmentData>();
  private len = new Map<SegmentData, Float64Array>();
  /** station → edges */
  private edges: { to: number; route: string; t: number; seg: SegmentData }[][];
  private before: Record<string, string>;

  constructor(private m: MapManifest) {
    const t = m.transit;
    this.stations = t.stations;
    this.before = t.before;
    for (const r of t.routes) this.routes.set(r.id, r);
    t.stations.forEach((s, i) => s.stops.forEach((k) => this.stationOf.set(k, i)));
    this.edges = t.stations.map(() => []);
    for (const s of t.segments) {
      this.seg.set(segKey(s.a, s.b), s);
      const A = this.stationOf.get(s.a), B = this.stationOf.get(s.b);
      if (A === undefined || B === undefined) continue;
      for (const route of s.routes) { this.edges[A].push({ to: B, route, t: s.t, seg: s }); this.edges[B].push({ to: A, route, t: s.t, seg: s }); }
    }
  }
  private lengths(s: SegmentData) {
    let l = this.len.get(s);
    if (l) return l;
    const n = s.pts.length / 4;
    l = new Float64Array(n);
    for (let i = 1; i < n; i++) l[i] = l[i - 1] + Math.hypot(s.pts[i * 4] - s.pts[i * 4 - 4], s.pts[i * 4 + 1] - s.pts[i * 4 - 3]);
    this.len.set(s, l);
    return l;
  }
  /** Point `d` (mercator) along the segment run from stop a to stop b. */
  private at(s: SegmentData, forward: boolean, d: number): Spot {
    const l = this.lengths(s), n = l.length, total = l[n - 1], q = Math.max(0, Math.min(total, forward ? d : total - d));
    let i = 1;
    while (i < n - 1 && l[i] < q) i++;
    const t = (q - l[i - 1]) / (l[i] - l[i - 1] || 1), p = s.pts, a = (i - 1) * 4, b = i * 4, k = forward ? 1 : -1;
    const dx = (p[b] - p[a]) * k, dy = (p[b + 1] - p[a + 1]) * k, h = Math.hypot(dx, dy) || 1;
    return { x: p[a] + (p[b] - p[a]) * t, y: p[a + 1] + (p[b + 1] - p[a + 1]) * t, ox: p[a + 2] + (p[b + 2] - p[a + 2]) * t, oy: p[a + 3] + (p[b + 3] - p[a + 3]) * t, hx: dx / h, hy: dy / h };
  }
  canon(route: string) { return route === 'FX' ? 'F' : route.replace('X', ''); }
  stationAt(stop: string) { return this.stationOf.get(strip(stop)); }
  /** How far along its stops a trip should be by now: 2.5 = halfway from stop 2 to stop 3. Null once it has finished. */
  progress(trip: Trip, now: number): number | null {
    const k = trip.stops.findIndex((s) => Math.max(s.arr, s.dep) > now);
    if (k < 0) return null;
    const next = trip.stops[k], left = k > 0 ? trip.stops[k - 1].dep : next.arr - (this.leg(trip, 0)?.seg.t ?? 90);
    return k - 1 + Math.max(0, Math.min(1, (now - left) / Math.max(20, next.arr - left)));
  }
  /** Seconds the ride into stop k of a trip usually takes. */
  ride(trip: Trip, k: number) { return Math.max(20, this.leg(trip, k)?.seg.t ?? 90); }
  /** The track into stop k of a trip. */
  private leg(trip: Trip, k: number): { seg: SegmentData; from: string } | null {
    const next = trip.stops[k], prev = k > 0 ? trip.stops[k - 1].id : this.before[`${this.canon(trip.route)}|${next.id}`];
    if (!prev) return null;
    const a = strip(prev), seg = this.seg.get(segKey(a, strip(next.id)));
    return seg ? { seg, from: a } : null;
  }
  /** Where each car of a trip is when it has come `progress` far. `length` = car length in mercator units. */
  locate(trip: Trip, progress: number, cars: number, length: number, out: Spot[]): boolean {
    out.length = 0;
    const k = Math.max(0, Math.min(trip.stops.length - 1, Math.floor(progress) + 1)), leg = this.leg(trip, k);
    if (!leg) return false;
    const { seg, from: a } = leg, l = this.lengths(seg), total = l[l.length - 1];
    let f = Math.max(0, Math.min(1, progress - (k - 1)));
    f = f * f * (3 - 2 * f) * 0.55 + f * 0.45; // eases out of and into stations
    const front = f * total;
    const pp = k > 1 ? trip.stops[k - 2].id : k === 1 ? this.before[`${this.canon(trip.route)}|${trip.stops[0].id}`] : undefined;
    const behind = pp ?? (k === 0 ? this.before[`${this.canon(trip.route)}|${this.before[`${this.canon(trip.route)}|${trip.stops[0].id}`]}`] : undefined);
    const prevSeg = behind ? this.seg.get(segKey(strip(behind), a)) : undefined;
    const point = (d: number) => {
      if (d >= 0 || !prevSeg) return this.at(seg, seg.a === a, d);
      const pl = this.lengths(prevSeg);
      return this.at(prevSeg, prevSeg.b === a, pl[pl.length - 1] + d);
    };
    for (let c = 0; c < cars; c++) {
      // a car sits on its two trucks, so it turns through curves like a real one
      const mid = front - length * (c + 0.5), p = point(mid + length * 0.34), q = point(mid - length * 0.34);
      const dx = p.x - q.x, dy = p.y - q.y, h = Math.hypot(dx, dy);
      out.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, ox: (p.ox + q.ox) / 2, oy: (p.oy + q.oy) / 2, hx: h > 1e-12 ? dx / h : p.hx, hy: h > 1e-12 ? dy / h : p.hy });
    }
    return true;
  }
  /** Along a named two-stop run (the Staten Island Ferry). */
  along(a: string, b: string, f: number): Spot | null {
    const s = this.seg.get(segKey(a, b));
    if (!s) return null;
    const l = this.lengths(s);
    return this.at(s, s.a === a, f * l[l.length - 1]);
  }

  /** Fastest way from one station to every other: riding time + waits + transfers. */
  reach(from: number): Map<number, Reach> {
    type Node = { cost: number; stops: number; legs: Reach['legs']; s: number; r: string };
    const best = new Map<string, number>(), done = new Map<number, Reach>(), heap: Node[] = [];
    const push = (n: Node) => { const k = `${n.s}|${n.r}`; if ((best.get(k) ?? 1e9) <= n.cost) return; best.set(k, n.cost); let i = heap.push(n) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p].cost <= heap[i].cost) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].cost < heap[c].cost) c++; if (heap[i].cost <= heap[c].cost) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return top; };
    push({ cost: 0, stops: 0, legs: [], s: from, r: '' });
    while (heap.length) {
      const n = pop();
      if (n.cost > (best.get(`${n.s}|${n.r}`) ?? 1e9)) continue;
      if (!done.has(n.s)) done.set(n.s, { minutes: n.cost, stops: n.stops, legs: n.legs, transfers: Math.max(0, n.legs.length - 1) });
      for (const e of this.edges[n.s]) {
        const change = e.route !== n.r, wait = change ? WAIT[this.routes.get(e.route)!.mode] + (n.r ? TRANSFER_MIN : 0) : 0;
        const legs = change ? [...n.legs, { route: e.route, to: e.to }] : [...n.legs.slice(0, -1), { route: e.route, to: e.to }];
        push({ cost: n.cost + e.t / 60 + wait, stops: n.stops + 1, legs, s: e.to, r: e.route });
      }
    }
    return done;
  }

  /**
   * Ribbons for everything you can ride from here: one-seat rides at full strength, lines a
   * single change away at lower strength. 11 floats per vertex, see route.wgsl.
   */
  highlight(from: number, center: [number, number]) {
    const direct = new Set(this.stations[from].routes);
    const oneSeat = new Map<SegmentData, { route: string; d: number }>(), twoSeat = new Map<SegmentData, { route: string; d: number }>();
    const directStops = new Set<number>([from]), secondStops = new Set<number>();
    const flood = (route: string, start: number, into: Map<SegmentData, { route: string; d: number }>, stops: Set<number>, base: number) => {
      const dist = new Map<number, number>([[start, base]]), q = [start];
      while (q.length) {
        const s = q.shift()!;
        for (const e of this.edges[s]) if (e.route === route) {
          const L = this.lengths(e.seg), d = dist.get(s)!, forward = this.stationOf.get(e.seg.a) === s;
          if (!into.has(e.seg)) into.set(e.seg, { route, d: forward ? d : -(d + L[L.length - 1]) });
          if (!dist.has(e.to)) { dist.set(e.to, d + L[L.length - 1]); stops.add(e.to); q.push(e.to); }
        }
      }
    };
    for (const r of direct) flood(r, from, oneSeat, directStops, 0);
    for (const s of directStops) for (const r of this.stations[s].routes) if (!direct.has(r)) flood(r, s, twoSeat, secondStops, 1e-5);
    const v: number[] = [], idx: number[] = [], colors: number[] = [];
    const emit = (seg: SegmentData, route: string, d0: number, strength: number) => {
      const p = seg.pts, n = p.length / 4, L = this.lengths(seg), c = hexToRgb(this.routes.get(route)!.color);
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1) * 4, b = Math.min(n - 1, i + 1) * 4;
        let nx = -(p[b + 1] - p[a + 1]), ny = p[b] - p[a];
        const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        const along = d0 >= 0 ? d0 + L[i] : -d0 - L[i];
        for (const side of [1, -1]) { v.push(p[i * 4] - center[0], p[i * 4 + 1] - center[1], p[i * 4 + 2], p[i * 4 + 3], nx * side, ny * side, side, along, strength, 0); colors.push(c[0], c[1], c[2]); }
        if (i) { const k = v.length / 10 - 4; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
    };
    for (const [s, q] of twoSeat) if (!oneSeat.has(s)) emit(s, q.route, q.d, 0.3);
    for (const [s, q] of oneSeat) emit(s, q.route, q.d, 1);
    const buf = new ArrayBuffer((v.length / 10) * 40), f = new Float32Array(buf), u = new Uint8Array(buf);
    for (let i = 0; i < v.length / 10; i++) { for (let k = 0; k < 9; k++) f[i * 10 + k] = v[i * 10 + k]; for (let k = 0; k < 3; k++) u[i * 40 + 36 + k] = Math.round(colors[i * 3 + k] * 255); u[i * 40 + 39] = 255; }
    return { vertices: new Uint8Array(buf), indices: Uint32Array.from(idx), directStops, secondStops };
  }
}
