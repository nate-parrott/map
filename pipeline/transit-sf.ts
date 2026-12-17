// San Francisco: BART within the city, Muni Metro, the F streetcars and the cable cars.
import { latToY, lonToX } from '../src/shared/geo.ts';
import type { Pt } from './osm.ts';
import { buildRail, csv, type Pair, seconds, type Station } from './transit.ts';

const OFFICIAL: Record<string, number> = {
  N: 0, J: 1, K: 2, F: 3, CA: 3, PH: 3, PM: 3, T: 6, M: 7, L: 8,
  Yellow: 5, Blue: 0, Green: 7, Red: 6,
};

export function loadSf(m: number) {
  const shapes = new Map<string, Pt[]>();
  const stations: Station[] = [], byStop = new Map<string, Station>();
  const stopPt = new Map<string, Pt>();
  const uses = new Map<string, { route: string; n: number }>();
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
  const { lines, segments, routes } = buildRail({
    shapes, uses, stations, byStop, stopPt, pairs: agg.values(), colors: OFFICIAL,
    serves: (g) => [...g.routes].filter(([, n]) => n >= 4).map(([r]) => r),
    bullet: (id) => (id.length > 2 ? `${id[0]}B` : id), // BART's lines go by colour
  }, m);
  return { lines, ferryTrips: {}, stations: stations.filter((s) => s.routes.length), network: { routes, segments, before: {} } };
}
