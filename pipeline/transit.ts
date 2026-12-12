// MTA + NYC Ferry GTFS → trunk lines (merged by colour, bundled side by side), stations,
// and a routable network: stop-to-stop segments that follow the drawn lines exactly.
import { readFileSync } from 'node:fs';
import { latToY, lonToX } from '../src/shared/geo.ts';
import { TRANSIT_COLORS, TRANSIT_FIRST_CLASS } from '../src/shared/style.ts';
import type { FerryTrips, RouteData, SegmentData, StationKind } from '../src/shared/format.ts';
import type { Pt } from './osm.ts';

const OFFICIAL: Record<string, number> = {
  A: 0, C: 0, E: 0, B: 1, D: 1, F: 1, FX: 1, M: 1, G: 2, J: 3, Z: 3, L: 4, GS: 4, FS: 4, H: 4, S: 4,
  N: 5, Q: 5, R: 5, W: 5, 1: 6, 2: 6, 3: 6, 4: 7, 5: 7, 6: 7, '6X': 7, 7: 8, '7X': 8, SI: 0,
};
/** Express variants ride under their parent's bullet. */
const CANON: Record<string, string> = { FX: 'F', '6X': '6', '7X': '7' };
const ORDER = '1234567ACEBDFMGJZLNQRW';
export function csv(path: string) {
  const [head, ...rows] = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const cols = head.split(',');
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
  for (const r of csv('data/gtfs/shapes.txt')) {
    let a = shapes.get(r.shape_id);
    if (!a) shapes.set(r.shape_id, (a = []));
    a.push([lonToX(+r.shape_pt_lon), latToY(+r.shape_pt_lat)]);
  }
  const uses = new Map<string, { route: string; n: number }>();
  const trips = csv('data/gtfs/trips.txt');
  for (const t of trips) {
    if (!t.shape_id) continue;
    const u = uses.get(t.shape_id);
    if (u) u.n++; else uses.set(t.shape_id, { route: t.route_id, n: 1 });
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
  // ---------------------------------------------------------------- stations
  /** what actually serves each stop by day: late-night variants would muddle the bullets */
  const daytime = new Map<string, Set<string>>();
  const byStop = new Map<string, Station>(), stations: Station[] = [], complexes = new Map<string, Record<string, string>[]>();
  for (const r of csv('data/stations.csv')) { const k = r['Complex ID']; const a = complexes.get(k); if (a) a.push(r); else complexes.set(k, [r]); }
  for (const [id, rows] of complexes) {
    const pts = rows.map((r) => [lonToX(+r['GTFS Longitude']), latToY(+r['GTFS Latitude'])] as Pt);
    const p: Pt = [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length];
    const main = rows.reduce((a, b) => (b['Daytime Routes'].length > a['Daytime Routes'].length ? b : a));
    const st = new Set(rows.map((r) => r.Structure));
    const kind: StationKind = st.has('Subway') ? 'under' : st.has('Elevated') || st.has('Viaduct') ? 'elevated' : 'cut';
    const s: Station = { id: `c${id}`, name: main['Stop Name'].replace(/-(?=\S)/g, '–'), p, colors: [], routes: [], stops: rows.map((r) => r['GTFS Stop ID']), kind, along: 0 };
    stations.push(s);
    for (const k of s.stops) byStop.set(k, s);
    for (const r of rows) daytime.set(r['GTFS Stop ID'], new Set(r['Daytime Routes'].split(' ')));
  }
  // ---------------------------------------------------------------- segments
  const parent = new Map<string, string>();
  for (const s of csv('data/gtfs/stops.txt')) parent.set(s.stop_id, s.parent_station || s.stop_id);
  const tripOf = new Map(trips.map((t) => [t.trip_id, t]));
  const routeTrips = new Map<string, number>();
  for (const t of trips) if (t.service_id === 'Weekday') { const r = CANON[t.route_id] ?? t.route_id; routeTrips.set(r, (routeTrips.get(r) ?? 0) + 1); }
  type Agg = { a: string; b: string; n: number; times: number[]; routes: Map<string, number>; shape: string; shapeN: Map<string, number> };
  const agg = new Map<string, Agg>(), beforeN = new Map<string, Map<string, number>>();
  let prev: Record<string, string> | null = null;
  for (const st of csv('data/gtfs/stop_times.txt')) {
    const t = tripOf.get(st.trip_id)!;
    if (prev && prev.trip_id === st.trip_id) {
      const route = CANON[t.route_id] ?? t.route_id, bk = `${route}|${st.stop_id}`;
      let bm = beforeN.get(bk);
      if (!bm) beforeN.set(bk, (bm = new Map()));
      bm.set(prev.stop_id, (bm.get(prev.stop_id) ?? 0) + 1);
      if (t.service_id === 'Weekday') {
        const a = parent.get(prev.stop_id)!, b = parent.get(st.stop_id)!, fwd = a < b, k = fwd ? `${a}|${b}` : `${b}|${a}`;
        let g = agg.get(k);
        if (!g) agg.set(k, (g = { a: fwd ? a : b, b: fwd ? b : a, n: 0, times: [], routes: new Map(), shape: '', shapeN: new Map() }));
        g.n++;
        g.times.push(seconds(st.arrival_time) - seconds(prev.departure_time));
        g.routes.set(route, (g.routes.get(route) ?? 0) + 1);
        if (fwd && t.shape_id) g.shapeN.set(t.shape_id, (g.shapeN.get(t.shape_id) ?? 0) + 1);
      }
    }
    prev = st;
  }
  const stopPt = new Map<string, Pt>();
  for (const s of csv('data/gtfs/stops.txt')) stopPt.set(s.stop_id, [lonToX(+s.stop_lon), latToY(+s.stop_lat)]);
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
  const bullet = (r: string) => (r === 'GS' || r === 'FS' || r === 'H' ? 'S' : r === 'SI' ? 'SIR' : r);
  const segments: SegmentData[] = [], onRoute = new Map<string, Set<string>>();
  for (const g of agg.values()) {
    const routes = [...g.routes].filter(([r, n]) => n > Math.max(6, (routeTrips.get(r) ?? 0) * 0.07)).map(([r]) => r).filter((r) => [g.a, g.b].every((k) => daytime.get(k)?.has(bullet(r)) ?? true));
    if (!routes.length || !byStop.has(g.a) || !byStop.has(g.b)) continue;
    const color = OFFICIAL[routes[0]], A = stopPt.get(g.a)!, B = stopPt.get(g.b)!;
    const shape = [...g.shapeN].sort((x, y) => y[1] - x[1])[0]?.[0];
    let line: Pt[] = [A, B];
    if (shape && shapes.has(shape)) { const s = shapes.get(shape)!, i = locate(s, A), j = locate(s, B, i); if (j > i) line = [A, ...s.slice(i + 1, j), B]; }
    const path = resample(line, 25 * m).map((p) => snap(color, p));
    segments.push({ a: g.a, b: g.b, t: Math.max(30, median(g.times)), routes, pts: pack(path.map((t) => [...t.p, t.ox, t.oy]), 3 * m) });
    for (const r of routes) for (const k of [g.a, g.b]) { let set = onRoute.get(k); if (!set) onRoute.set(k, (set = new Set())); set.add(r); }
  }
  const ids = [...new Set(segments.flatMap((s) => s.routes))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const routes: RouteData[] = ids.map((id) => ({ id, name: bullet(id), color: TRANSIT_COLORS[OFFICIAL[id]], mode: 'subway' }));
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
  for (const [k, v] of beforeN) before[k] = [...v].sort((a, b) => b[1] - a[1])[0][0];

  // ---------------------------------------------------------------- NYC Ferry
  const fr = csv('data/ferry/routes.txt').filter((r) => r.route_type === '4');
  for (const r of fr) routes.push({ id: `ferry-${r.route_id}`, name: r.route_long_name, color: `#${r.route_color}`, mode: 'ferry' });
  const fTrips = new Map(csv('data/ferry/trips.txt').map((t) => [t.trip_id, t]));
  const fShapes = new Map<string, Pt[]>();
  for (const r of csv('data/ferry/shapes.txt')) { const a = fShapes.get(r.shape_id), p: Pt = [lonToX(+r.shape_pt_lon), latToY(+r.shape_pt_lat)]; if (a) a.push(p); else fShapes.set(r.shape_id, [p]); }
  const fStop = new Map(csv('data/ferry/stops.txt').map((s) => [s.stop_id, { name: s.stop_name.replace(/\.$/, ''), p: [lonToX(+s.stop_lon), latToY(+s.stop_lat)] as Pt }]));
  const fAgg = new Map<string, Agg>();
  prev = null;
  for (const st of csv('data/ferry/stop_times.txt')) {
    const t = fTrips.get(st.trip_id), route = t && fr.some((r) => r.route_id === t.route_id) ? `ferry-${t.route_id}` : null;
    if (route && prev && prev.trip_id === st.trip_id) {
      const fwd = prev.stop_id < st.stop_id, k = fwd ? `${prev.stop_id}|${st.stop_id}` : `${st.stop_id}|${prev.stop_id}`;
      let g = fAgg.get(k);
      if (!g) fAgg.set(k, (g = { a: fwd ? prev.stop_id : st.stop_id, b: fwd ? st.stop_id : prev.stop_id, n: 0, times: [], routes: new Map(), shape: '', shapeN: new Map() }));
      g.times.push(seconds(st.arrival_time) - seconds(prev.departure_time));
      g.routes.set(route, (g.routes.get(route) ?? 0) + 1);
      if (fwd) g.shapeN.set(t!.shape_id, (g.shapeN.get(t!.shape_id) ?? 0) + 1);
    }
    prev = st;
  }
  const fRoutes = new Map<string, Set<string>>();
  for (const g of fAgg.values()) {
    const rs = [...g.routes].filter(([, n]) => n > 3).map(([r]) => r);
    if (!rs.length) continue;
    const A = fStop.get(g.a)!.p, B = fStop.get(g.b)!.p, shape = [...g.shapeN].sort((x, y) => y[1] - x[1])[0]?.[0];
    let line: Pt[] = [A, B];
    if (shape && fShapes.has(shape)) { const s = fShapes.get(shape)!, i = locate(s, A), j = locate(s, B, i); if (j > i) line = [A, ...s.slice(i + 1, j), B]; }
    segments.push({ a: `f${g.a}`, b: `f${g.b}`, t: Math.max(120, median(g.times)), routes: rs, pts: pack(resample(line, 60 * m).map((p) => [...p, 0, 0]), 6 * m) });
    for (const r of rs) for (const k of [g.a, g.b]) { let set = fRoutes.get(k); if (!set) fRoutes.set(k, (set = new Set())); set.add(r); }
  }
  for (const [id, set] of fRoutes) { const s = fStop.get(id)!; stations.push({ id: `f${id}`, name: s.name, p: s.p, colors: [], routes: [...set], stops: [`f${id}`], kind: 'ferry', along: 0 }); }
  // Staten Island Ferry: free, not in NYC Ferry's feed
  const SI: Pt[] = [[-74.0131, 40.7006], [-74.0163, 40.6975], [-74.0245, 40.6850], [-74.0420, 40.6640], [-74.0620, 40.6490], [-74.0708, 40.6446]].map(([lon, lat]) => [lonToX(lon), latToY(lat)] as Pt);
  routes.push({ id: 'si-ferry', name: 'Staten Island Ferry', color: '#f27b35', mode: 'ferry' });
  segments.push({ a: 'fWhitehall', b: 'fStGeorge', t: 1500, routes: ['si-ferry'], pts: pack(resample(curve(SI), 60 * m).map((p) => [...p, 0, 0]), 4 * m) });
  stations.push({ id: 'fWhitehall', name: 'Whitehall Terminal', p: SI[0], colors: [], routes: ['si-ferry'], stops: ['fWhitehall'], kind: 'ferry', along: 0 });
  stations.push({ id: 'fStGeorge', name: 'St. George Terminal', p: SI[SI.length - 1], colors: [], routes: ['si-ferry'], stops: ['fStGeorge'], kind: 'ferry', along: 0 });
  const ferryTrips: FerryTrips = {};
  for (const st of csv('data/ferry/stop_times.txt')) (ferryTrips[st.trip_id] ??= []).push([`f${st.stop_id}`, seconds(st.arrival_time)]);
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
