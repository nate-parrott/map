// New York: the MTA's subway, NYC Ferry and the Staten Island Ferry.
import { latToY, lonToX } from '../src/shared/geo.ts';
import type { FerryTrips, StationKind } from '../src/shared/format.ts';
import type { Pt } from './osm.ts';
import { buildRail, csv, curve, locate, median, pack, type Pair, resample, seconds, type Station } from './transit.ts';

const OFFICIAL: Record<string, number> = {
  A: 0, C: 0, E: 0, B: 1, D: 1, F: 1, FX: 1, M: 1, G: 2, J: 3, Z: 3, L: 4, GS: 4, FS: 4, H: 4, S: 4,
  N: 5, Q: 5, R: 5, W: 5, 1: 6, 2: 6, 3: 6, 4: 7, 5: 7, 6: 7, '6X': 7, 7: 8, '7X': 8, SI: 0,
};
/** Express variants ride under their parent's bullet. */
const CANON: Record<string, string> = { FX: 'F', '6X': '6', '7X': '7' };
const ORDER = '1234567ACEBDFMGJZLNQRW';
const bullet = (r: string) => (r === 'GS' || r === 'FS' || r === 'H' ? 'S' : r === 'SI' ? 'SIR' : r);

export function loadNyc(m: number) {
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
  // ---------------------------------------------------------------- stations
  /** what actually serves each stop by day: late-night variants would muddle the bullets */
  const daytime = new Map<string, Set<string>>();
  const byStop = new Map<string, Station>(), stations: Station[] = [], complexes = new Map<string, Record<string, string>[]>();
  for (const r of csv('data/stations.csv')) { const k = r['Complex ID']; const a = complexes.get(k); if (a) a.push(r); else complexes.set(k, [r]); }
  /** 59 St, New Utrecht Av, Chambers St and Metropolitan Av: as many trains stop under their other names, and the
   *  list comes in no fixed order */
  const NAMED_AFTER = new Set(['629', 'N04', 'A36', 'G29']);
  for (const [id, rows] of complexes) {
    const pts = rows.map((r) => [lonToX(+r['GTFS Longitude']), latToY(+r['GTFS Latitude'])] as Pt);
    const p: Pt = [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length];
    const main = rows.find((r) => NAMED_AFTER.has(r['GTFS Stop ID'])) ?? rows.reduce((a, b) => (b['Daytime Routes'].length > a['Daytime Routes'].length ? b : a));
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
  const agg = new Map<string, Pair>(), beforeN = new Map<string, Map<string, number>>();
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
        if (!g) agg.set(k, (g = { a: fwd ? a : b, b: fwd ? b : a, times: [], routes: new Map(), shapeN: new Map() }));
        g.times.push(seconds(st.arrival_time) - seconds(prev.departure_time));
        g.routes.set(route, (g.routes.get(route) ?? 0) + 1);
        if (fwd && t.shape_id) g.shapeN.set(t.shape_id, (g.shapeN.get(t.shape_id) ?? 0) + 1);
      }
    }
    prev = st;
  }
  const stopPt = new Map<string, Pt>();
  for (const s of csv('data/gtfs/stops.txt')) stopPt.set(s.stop_id, [lonToX(+s.stop_lon), latToY(+s.stop_lat)]);
  const { lines, segments, routes } = buildRail({
    shapes, uses, stations, byStop, stopPt, pairs: agg.values(), colors: OFFICIAL, bullet, order: (a, b) => ORDER.indexOf(a) - ORDER.indexOf(b),
    serves: (g) => [...g.routes].filter(([r, n]) => n > Math.max(6, (routeTrips.get(r) ?? 0) * 0.07)).map(([r]) => r).filter((r) => [g.a, g.b].every((k) => daytime.get(k)?.has(bullet(r)) ?? true)),
  }, m);
  const before: Record<string, string> = {};
  for (const [k, v] of beforeN) before[k] = [...v].sort((a, b) => b[1] - a[1])[0][0];

  // ---------------------------------------------------------------- NYC Ferry
  const fr = csv('data/ferry/routes.txt').filter((r) => r.route_type === '4');
  for (const r of fr) routes.push({ id: `ferry-${r.route_id}`, name: r.route_long_name, color: `#${r.route_color}`, mode: 'ferry' });
  const fTrips = new Map(csv('data/ferry/trips.txt').map((t) => [t.trip_id, t]));
  const fShapes = new Map<string, Pt[]>();
  for (const r of csv('data/ferry/shapes.txt')) { const a = fShapes.get(r.shape_id), p: Pt = [lonToX(+r.shape_pt_lon), latToY(+r.shape_pt_lat)]; if (a) a.push(p); else fShapes.set(r.shape_id, [p]); }
  const fStop = new Map(csv('data/ferry/stops.txt').map((s) => [s.stop_id, { name: s.stop_name.replace(/\.$/, ''), p: [lonToX(+s.stop_lon), latToY(+s.stop_lat)] as Pt }]));
  const fAgg = new Map<string, Pair>();
  prev = null;
  for (const st of csv('data/ferry/stop_times.txt')) {
    const t = fTrips.get(st.trip_id), route = t && fr.some((r) => r.route_id === t.route_id) ? `ferry-${t.route_id}` : null;
    if (route && prev && prev.trip_id === st.trip_id) {
      const fwd = prev.stop_id < st.stop_id, k = fwd ? `${prev.stop_id}|${st.stop_id}` : `${st.stop_id}|${prev.stop_id}`;
      let g = fAgg.get(k);
      if (!g) fAgg.set(k, (g = { a: fwd ? prev.stop_id : st.stop_id, b: fwd ? st.stop_id : prev.stop_id, times: [], routes: new Map(), shapeN: new Map() }));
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
