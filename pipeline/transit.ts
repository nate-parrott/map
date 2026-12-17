// Transit for the map: trunk lines (merged by colour, bundled side by side), stations, and a
// routable network of stop-to-stop segments that follow the drawn lines exactly. What runs where
// comes from the city's own timetables: transit-nyc.ts, transit-sf.ts.
import { readFileSync } from 'node:fs';
import { TRANSIT_COLORS, TRANSIT_FIRST_CLASS } from '../src/shared/style.ts';
import type { FerryTrips, RouteData, SegmentData, StationKind } from '../src/shared/format.ts';
import { CITY } from './city.ts';
import type { Pt } from './osm.ts';

export function csv(path: string) {
  const [head, ...rows] = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const cols = head.replaceAll('"', '').split(',');
  return rows.map((r) => {
    if (!r.includes('"')) { const c = r.split(','); return Object.fromEntries(cols.map((k, i) => [k, c[i] ?? ''])); }
    const cells = [...r.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]);
    return Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? '']));
  }) as Record<string, string>[];
}
export const seconds = (t: string) => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
export const median = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];

export type TransitLine = { cls: number; pts: Pt[]; slots: number[] };
export type Station = { id: string; name: string; p: Pt; colors: number[]; routes: string[]; stops: string[]; kind: StationKind; /** direction of the tracks, radians ccw from east */ along: number };
export type Network = { routes: RouteData[]; segments: SegmentData[]; before: Record<string, string> };

/** Trains between two neighbouring stops: a → b is the way `shapeN` was counted. */
export type Pair = { a: string; b: string; times: number[]; routes: Map<string, number>; shapeN: Map<string, number> };
/** A city's rail timetable, read and counted. */
export type Timetable = {
  shapes: Map<string, Pt[]>;
  /** the route that uses each shape, and how often */
  uses: Map<string, { route: string; n: number }>;
  stations: Station[]; byStop: Map<string, Station>; stopPt: Map<string, Pt>;
  pairs: Iterable<Pair>;
  /** route → index in TRANSIT_COLORS */
  colors: Record<string, number>;
  /** which of a pair's routes really call there, leaving out odd trips */
  serves(p: Pair): string[];
  bullet(route: string): string;
  order?: (a: string, b: string) => number;
};

export async function loadTransit(metersPerWorld: number): Promise<{ lines: TransitLine[]; ferryTrips: FerryTrips; stations: Station[]; network: Network }> {
  const m = 1 / metersPerWorld; // one metre, world units
  return CITY.id === 'sf' ? (await import('./transit-sf.ts')).loadSf(m) : (await import('./transit-nyc.ts')).loadNyc(m);
}
export function buildRail(t: Timetable, m: number) {
  const { shapes, uses, stations, byStop, stopPt } = t;
  // Per colour: add shapes most-used first, keeping only parts not already covered.
  const CELL = 60 * m;
  const key = (p: Pt) => `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`;
  const covered = TRANSIT_COLORS.map(() => new Map<string, Pt[]>());
  const near = (map: Map<string, Pt[]>, p: Pt, d: number) => {
    const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL);
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++)
      for (const o of map.get(`${cx + x},${cy + y}`) ?? []) if (Math.hypot(o[0] - p[0], o[1] - p[1]) < d) return true;
    return false;
  };
  const put = (map: Map<string, Pt[]>, p: Pt) => { const k = key(p), a = map.get(k); if (a) a.push(p); else map.set(k, [p]); };
  const lines: TransitLine[] = [];
  for (const [id, u] of [...uses].sort((a, b) => b[1].n - a[1].n)) {
    const color = t.colors[u.route];
    if (color === undefined || u.n < 4) continue;
    const pts = resample(smooth(shapes.get(id)!), 25 * m);
    const fresh = pts.map((p) => !near(covered[color], p, 45 * m));
    // absorb short gaps and drop short leftovers so trunks stay clean
    let i = 0;
    while (i < pts.length) {
      if (!fresh[i]) { i++; continue; }
      let j = i;
      while (j + 1 < pts.length && (fresh[j + 1] || fresh.slice(j + 1, j + 4).some(Boolean))) j++;
      if (j - i > 8) lines.push({ cls: TRANSIT_FIRST_CLASS + color, pts: pts.slice(Math.max(0, i - 2), Math.min(pts.length, j + 3)), slots: [] });
      i = j + 1;
    }
    for (const p of pts) put(covered[color], p);
  }
  // Bundle: where several colours run together, spread them symmetrically.
  for (const l of lines) {
    const own = l.cls - TRANSIT_FIRST_CLASS;
    const raw = l.pts.map((p) => {
      const here = TRANSIT_COLORS.map((_, c) => c).filter((c) => c === own || near(covered[c], p, 34 * m));
      return here.indexOf(own) - (here.length - 1) / 2;
    });
    const w = 10;
    l.slots = raw.map((_, k) => { let s = 0, n = 0; for (let q = Math.max(0, k - w); q <= Math.min(raw.length - 1, k + w); q++) { s += raw[q]; n++; } return s / n; });
  }
  // Snap to the drawn trunk: position, plus the sideways slot it is bundled into.
  type Trunk = { p: Pt; ox: number; oy: number };
  const trunk = TRANSIT_COLORS.map(() => new Map<string, Trunk[]>());
  for (const l of lines) l.pts.forEach((p, i) => {
    const a = l.pts[Math.max(0, i - 1)], b = l.pts[Math.min(l.pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const len = Math.hypot(nx, ny) || 1, flip = nx < -1e-12 || (Math.abs(nx) <= 1e-12 && ny < 0) ? -1 : 1;
    nx = (nx / len) * flip; ny = (ny / len) * flip;
    const map = trunk[l.cls - TRANSIT_FIRST_CLASS], k = key(p), t = { p, ox: nx * l.slots[i], oy: ny * l.slots[i] }, c = map.get(k);
    if (c) c.push(t); else map.set(k, [t]);
  });
  const snap = (color: number, p: Pt): Trunk => {
    const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL);
    let best: Trunk = { p, ox: 0, oy: 0 }, bd = 55 * m;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) for (const t of trunk[color].get(`${cx + x},${cy + y}`) ?? []) { const d = Math.hypot(t.p[0] - p[0], t.p[1] - p[1]); if (d < bd) { bd = d; best = t; } }
    return best;
  };
  const segments: SegmentData[] = [], onRoute = new Map<string, Set<string>>();
  for (const g of t.pairs) {
    const routes = t.serves(g);
    if (!routes.length || !byStop.has(g.a) || !byStop.has(g.b)) continue;
    const color = t.colors[routes[0]], A = stopPt.get(g.a)!, B = stopPt.get(g.b)!;
    const shape = [...g.shapeN].sort((x, y) => y[1] - x[1])[0]?.[0];
    let line: Pt[] = [A, B];
    if (shape && shapes.has(shape)) { const s = shapes.get(shape)!, i = locate(s, A), j = locate(s, B, i); if (j > i) line = [A, ...s.slice(i + 1, j), B]; }
    const path = resample(line, 25 * m).map((p) => snap(color, p));
    segments.push({ a: g.a, b: g.b, t: Math.max(30, median(g.times) ?? 90), routes, pts: pack(path.map((q) => [...q.p, q.ox, q.oy]), 3 * m) });
    for (const r of routes) for (const k of [g.a, g.b]) { let set = onRoute.get(k); if (!set) onRoute.set(k, (set = new Set())); set.add(r); }
  }
  const ids = [...new Set(segments.flatMap((s) => s.routes))].sort(t.order);
  const routes: RouteData[] = ids.map((id) => ({ id, name: t.bullet(id), color: TRANSIT_COLORS[t.colors[id]], mode: 'subway' }));
  for (const s of stations) {
    const set = new Set(s.stops.flatMap((k) => [...(onRoute.get(k) ?? [])]));
    s.routes = ids.filter((r) => set.has(r));
    s.colors = [...new Set(s.routes.map((r) => t.colors[r]))];
    // the direction most of its routes run in, measured over the 90 m either side
    const dirs: { a: number; w: number; p: Pt }[] = [];
    for (const q of segments) for (const end of [0, 1]) {
      if (!s.stops.includes(end ? q.b : q.a)) continue;
      const P = Array.from({ length: q.pts.length / 4 }, (_, i) => [q.pts[i * 4], q.pts[i * 4 + 1]] as Pt);
      if (end) P.reverse();
      let i = 1;
      while (i < P.length - 1 && Math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]) < 90 * m) i++;
      dirs.push({ a: Math.atan2(-(P[i][1] - P[0][1]), P[i][0] - P[0][0]), w: q.routes.length, p: P[0] });
    }
    const agree = (a: number, b: number) => Math.cos(2 * (a - b));
    let best = dirs[0], bw = -1;
    for (const d of dirs) { const w = dirs.reduce((n, q) => n + (agree(q.a, d.a) > 0.75 ? q.w : 0), 0); if (w > bw) { bw = w; best = d; } }
    if (best) {
      const mates = dirs.filter((q) => agree(q.a, best.a) > 0.75);
      s.along = 0.5 * Math.atan2(mates.reduce((t, q) => t + q.w * Math.sin(2 * q.a), 0), mates.reduce((t, q) => t + q.w * Math.cos(2 * q.a), 0));
      // stand on the drawn line rather than beside it
      if (Math.hypot(best.p[0] - s.p[0], best.p[1] - s.p[1]) < 130 * m) s.p = best.p;
    }
  }
  return { lines, segments, routes };
}
/** The point of a line closest to `p`, looking from `from` on. */
export const locate = (pts: Pt[], p: Pt, from = 0) => { let bi = from, bd = 1e9; for (let i = from; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - p[0], pts[i][1] - p[1]); if (d < bd) { bd = d; bi = i; } } return bi; };
/** Simplified, flattened [x, y, offset x, offset y]; offsets are in line widths. */
export function pack(p: number[][], tol: number): number[] {
  const keep = new Set([0, p.length - 1]);
  const rec = (a: number, b: number) => {
    let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) {
      const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], l = Math.hypot(dx, dy) || 1e-12, t = Math.max(0, Math.min(1, ((p[i][0] - p[a][0]) * dx + (p[i][1] - p[a][1]) * dy) / (l * l)));
      const d = Math.hypot(p[i][0] - p[a][0] - dx * t, p[i][1] - p[a][1] - dy * t) + Math.hypot(p[i][2] - p[a][2] - (p[b][2] - p[a][2]) * t, p[i][3] - p[a][3] - (p[b][3] - p[a][3]) * t) * tol * 5;
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol) { keep.add(mi); rec(a, mi); rec(mi, b); }
  };
  rec(0, p.length - 1);
  return p.filter((_, i) => keep.has(i)).flatMap(([x, y, a, b]) => [+x.toFixed(9), +y.toFixed(9), +a.toFixed(2), +b.toFixed(2)]);
}
/** Catmull-Rom through a handful of control points. */
export function curve(p: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < 12; k++) {
    const t = k / 12, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)) as Pt);
  }
  return [...out, p[p.length - 1]];
}
function smooth(p: Pt[]): Pt[] {
  const out = p.filter((x, i) => i === 0 || x[0] !== p[i - 1][0] || x[1] !== p[i - 1][1]);
  return out;
}
export function resample(p: Pt[], step: number): Pt[] {
  const out: Pt[] = [p[0]];
  let carry = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let t = step - carry;
    for (; t < L; t += step) out.push([a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L]);
    carry = L - (t - step);
  }
  out.push(p[p.length - 1]);
  return out;
}
