// SFMTA and BART rail schedules, bundled by color.
import { readFileSync } from 'node:fs';
import { latToY, lonToX } from '../src/shared/geo.ts';
import { TRANSIT_COLORS, TRANSIT_FIRST_CLASS } from '../src/shared/style.ts';
import type { FerryTrips, RouteData, SegmentData, StationKind } from '../src/shared/format.ts';
import type { Pt } from './osm.ts';

const OFFICIAL: Record<string, number> = {
  N: 0, J: 1, K: 2, F: 3, CA: 3, PH: 3, PM: 3, T: 6, M: 7, L: 8,
  Yellow: 5, Blue: 0, Green: 7, Red: 6,
};
export function csv(path: string) {
  const [head, ...rows] = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const cols = head.replaceAll('"', '').split(',');
  return rows.map((r) => {
    if (!r.includes('"')) { const c = r.split(','); return Object.fromEntries(cols.map((k, i) => [k, c[i] ?? ''])); }
    const cells = [...r.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]);
    return Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? '']));
  }) as Record<string, string>[];
}
const seconds = (t: string) => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
const median = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];

export type TransitLine = { cls: number; pts: Pt[]; slots: number[] };
export type Station = { id: string; name: string; p: Pt; colors: number[]; routes: string[]; stops: string[]; kind: StationKind; /** direction of the tracks, radians ccw from east */ along: number };
export type Network = { routes: RouteData[]; segments: SegmentData[]; before: Record<string, string> };

export function loadTransit(metersPerWorld: number): { lines: TransitLine[]; ferryTrips: FerryTrips; stations: Station[]; network: Network } {
  const m = 1 / metersPerWorld; // one metre, world units
  const shapes = new Map<string, Pt[]>();

  const stations: Station[] = [], byStop = new Map<string, Station>();
  const stopPt = new Map<string, Pt>();
  const uses = new Map<string, { route: string; n: number }>();
  type Pair = { a: string; b: string; times: number[]; routes: Map<string, number>; shapeN: Map<string, number> };
  const agg = new Map<string, Pair>();
  const shared: Record<string, string> = { Embarcadero: 'EMBR', Montgomery: 'MONT', Powell: 'POWL', 'Civic Center': 'CIVC' };
  for (const agency of ['bart', 'muni']) {
    const read = (table: string) => csv('data/' + agency + '/' + table + '.txt');
    const rail = new Map<string, string>();
    for (const r of read('routes')) {
      const name = r.route_short_name.split('-')[0];
      if (Object.hasOwn(OFFICIAL, name) && ['0','1','5'].includes(r.route_type)) rail.set(r.route_id, name);
    }
    const trips = new Map<string, { route: string; shape: string }>();
    for (const t of read('trips')) {
      const route = rail.get(t.route_id);
      if (!route || !t.shape_id) continue;
      const shape = agency + t.shape_id;
      trips.set(t.trip_id, { route, shape });
      uses.set(shape, { route, n: (uses.get(shape)?.n ?? 0) + 1 });
    }
    for (const r of read('shapes')) {
      const id = agency + r.shape_id;
      if (!uses.has(id)) continue;
      const pts = shapes.get(id) ?? [];
      pts.push([lonToX(+r.shape_pt_lon), latToY(+r.shape_pt_lat)]);
      shapes.set(id, pts);
    }
    const parent = new Map<string, string>();
    for (const r of read('stops')) {
      const name = r.stop_name.replace(/^Metro /, '').replace(/ Station.*/, '');
      const hub = agency === 'muni' && r.stop_name.startsWith('Metro ') ? shared[name] : undefined;
      const id = hub || r.parent_station || r.stop_id;
      parent.set(r.stop_id, id);
      if (id !== r.stop_id || +r.stop_lat < 37.702 || +r.stop_lon > -122.35) continue;
      const p: Pt = [lonToX(+r.stop_lon), latToY(+r.stop_lat)];
      if (agency === 'muni' && !/Station/.test(r.stop_name)) {
        // Merge platforms on opposite sides of a street.
        const other = stations.find(q => q.name === name && Math.hypot(q.p[0]-p[0],q.p[1]-p[1]) < 110*m);
        if (other) { parent.set(id, other.id); continue; }
      }
      const station: Station = { id, name, p, colors: [], routes: [], stops: [id], kind: agency === 'bart' || /Station/.test(r.stop_name) ? 'under' : 'cut', along: 0 };
      stations.push(station);
      byStop.set(id, station);
      stopPt.set(id, p);
    }
    let prev: Record<string,string> | undefined;
    for (const row of read('stop_times')) {
      const t = trips.get(row.trip_id);
      if (!t) continue;
      const last = prev;
      prev = row;
      if (last?.trip_id !== row.trip_id) continue;
      const a = parent.get(last.stop_id)!, b = parent.get(row.stop_id)!;
      if (a === b || !byStop.has(a) || !byStop.has(b)) continue;
      const key = [a,b].sort().join('|');
      const g: Pair = agg.get(key) ?? { a,b,times: [], routes: new Map(), shapeN: new Map() };
      agg.set(key,g);
      const time = seconds(row.arrival_time) - seconds(last.departure_time);
      if (Number.isFinite(time)) g.times.push(time);
      g.routes.set(t.route, (g.routes.get(t.route) ?? 0)+1);
      if (a === g.a) g.shapeN.set(t.shape, (g.shapeN.get(t.shape) ?? 0)+1);
    }
  }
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
    const color = OFFICIAL[u.route];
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
  const locate = (pts: Pt[], p: Pt, from = 0) => { let bi = from, bd = 1e9; for (let i = from; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - p[0], pts[i][1] - p[1]); if (d < bd) { bd = d; bi = i; } } return bi; };
  const segments: SegmentData[] = [], onRoute = new Map<string, Set<string>>();
  for (const g of agg.values()) {
    const routes = [...g.routes].filter(([, n]) => n >= 4).map(([r]) => r);
    if (!routes.length || !byStop.has(g.a) || !byStop.has(g.b)) continue;
    const color = OFFICIAL[routes[0]], A = stopPt.get(g.a)!, B = stopPt.get(g.b)!;
    const shape = [...g.shapeN].sort((x, y) => y[1] - x[1])[0]?.[0];
    let line: Pt[] = [A, B];
    if (shape && shapes.has(shape)) { const s = shapes.get(shape)!, i = locate(s, A), j = locate(s, B, i); if (j > i) line = [A, ...s.slice(i + 1, j), B]; }
    const path = resample(line, 25 * m).map((p) => snap(color, p));
    segments.push({ a: g.a, b: g.b, t: Math.max(30, median(g.times) ?? 90), routes, pts: pack(path.map((t) => [...t.p, t.ox, t.oy]), 3 * m) });
    for (const r of routes) for (const k of [g.a, g.b]) { let set = onRoute.get(k); if (!set) onRoute.set(k, (set = new Set())); set.add(r); }
  }
  const ids = [...new Set(segments.flatMap((s) => s.routes))].sort();
  const routes: RouteData[] = ids.map((id) => ({ id, name: id.length > 2 ? id[0] + 'B' : id, color: TRANSIT_COLORS[OFFICIAL[id]], mode: 'subway' }));
  for (const s of stations) {
    const set = new Set(s.stops.flatMap((k) => [...(onRoute.get(k) ?? [])]));
    s.routes = ids.filter((r) => set.has(r));
    s.colors = [...new Set(s.routes.map((r) => OFFICIAL[r]))];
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
    for (const d of dirs) { const w = dirs.reduce((t, q) => t + (agree(q.a, d.a) > 0.75 ? q.w : 0), 0); if (w > bw) { bw = w; best = d; } }
    if (best) {
      const mates = dirs.filter((q) => agree(q.a, best.a) > 0.75);
      s.along = 0.5 * Math.atan2(mates.reduce((t, q) => t + q.w * Math.sin(2 * q.a), 0), mates.reduce((t, q) => t + q.w * Math.cos(2 * q.a), 0));
      // stand on the drawn line rather than beside it
      if (Math.hypot(best.p[0] - s.p[0], best.p[1] - s.p[1]) < 130 * m) s.p = best.p;
    }
  }
  const before: Record<string, string> = {};
  const ferryTrips: FerryTrips = {};
  return { lines, ferryTrips, stations: stations.filter((s) => s.routes.length), network: { routes, segments, before } };
}
/** Simplified, flattened [x, y, offset x, offset y]; offsets are in line widths. */
function pack(p: number[][], tol: number): number[] {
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
function curve(p: Pt[]): Pt[] {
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
function resample(p: Pt[], step: number): Pt[] {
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
