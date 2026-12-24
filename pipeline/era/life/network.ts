// The year's railways for the page: every line's way with places for its name, its stations, and the trains on it.
import type { Bygones } from '../../../src/shared/format.ts';
import type { Pt } from '../../osm.ts';
import { byRail, stops } from './rails.ts';
import { LINES } from './lines.ts';
import { along } from './roads.ts';
import { CARS, HIGHWAYS, TRACKS } from './tracks.ts';
import { length, M, thin, trace, world } from './trace.ts';

const flat = (p: Pt[]) => p.flatMap(([x, y]) => [+x.toFixed(8), +y.toFixed(8)]);
/** the middles of its straight stretches: every `every` metres, how long the way stays within `off` metres of straight */
function straights(p: Pt[], every: number, off: number, least: number) {
  const along = [0]; for (let i = 1; i < p.length; i++) along.push(along[i - 1] + length([p[i - 1], p[i]]));
  const L = along[along.length - 1], at = (d: number): Pt => { let i = 1; while (i < p.length - 1 && along[i] < d) i++; const f = (d - along[i - 1]) / (along[i] - along[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; };
  const out: number[] = [], n = Math.max(1, Math.round(L / every));
  for (let k = 0; k < n; k++) {
    const d = ((k + 0.5) * L) / n;
    for (let h = Math.min(4000, d, L - d); h > least / 2; h *= 0.88) {
      const a = at(d - h), b = at(d + h), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let ok = l > 1.9 * h * M;
      for (let e = -h; ok && e <= h; e += Math.max(10, h / 24)) { const q = at(d + e); ok = Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) / l < off * M; }
      if (ok) { out.push(+((a[0] + b[0]) / 2).toFixed(8), +((a[1] + b[1]) / 2).toFixed(8), +Math.atan2(dy, dx).toFixed(4), Math.round(2 * h)); break; }
    }
  }
  return out;
}
export function network(year: number): Pick<Bygones, 'tracks' | 'stations' | 'lines'> {
  const tracks: NonNullable<Bygones['tracks']> = [], stations: NonNullable<Bygones['stations']> = [], lines: Bygones['lines'] = [];
  (TRACKS[year] ?? []).forEach((t, i) => {
    const ways: Pt[][] = [];
    for (const w of t.ways) {
      const pts = thin(w.rails ? byRail(w.as ?? year, w.via.map(world), w.rails).pts : w.by ? trace(w.via, w.by).pts : w.via.map(world), 3 * M), last = ways[ways.length - 1];
      if (last && length([last[last.length - 1], pts[0]]) < 200) last.push(...pts); else ways.push(pts);
    }
    const seen: string[] = [];
    for (const p of ways) for (const s of stops(t.stood ?? year, p, t.reach, t.not, t.opened).map((q) => ({ ...q, name: t.called?.[q.name] ?? q.name }))) {
      if (ways.length === 1 && seen.includes(s.name)) continue; seen.push(s.name);
      const same = stations.find((q) => (length([[q.x, q.y], [s.x, s.y]]) < (q.name === s.name ? 160 : 25)));
      if (same) { if (!same.lines.includes(i)) same.lines.push(i); } else stations.push({ name: s.name, x: +s.x.toFixed(8), y: +s.y.toFixed(8), lines: [i] });
    }
    console.log(`${t.name}: ${(ways.reduce((a, p) => a + length(p), 0) / 1000).toFixed(1)} km in ${ways.length}, ${seen.length} stations`);
    tracks.push({ name: t.name, kind: t.kind, color: t.color, note: `${t.years} ${t.now}`, ...(t.aside && { aside: t.aside }), ...(t.under && { under: t.under }), ways: ways.map(flat), far: ways.flatMap((p) => straights(p, 4200, 45, 900)), near: ways.flatMap((p) => straights(p, 800, 7, 120)) });
    if (t.train) for (const p of ways) if (length(p) > 1500) lines.push({ label: `${t.name} train`, note: t.years, ...t.train, source: 'OpenHistoricalMap (CC0), OpenStreetMap (ODbL)', on: 'rail', pts: flat(p) });
  });
  // the horsecar and trolley lines, under their cars: a line in two pieces is one
  for (const l of LINES[year] ?? []) {
    const says = CARS[`${year} ${l.label}`] ?? CARS[l.label]; if (!says || !l.by) continue;
    const p = thin(trace(l.via, l.by).pts, 3 * M), had = tracks.find((t) => t.name === l.label), near = straights(p, 900, 7, 120);
    if (had) { had.ways.push(flat(p)); had.near.push(...near); } else tracks.push({ name: l.label, kind: 'street', color: l.tint!, note: `${says.years} ${says.now}`.trim(), ways: [flat(p)], far: [], near });
  }
  // the roads out of town
  for (const r of HIGHWAYS[year] ?? []) { const p = thin(along(r.road), 3 * M); tracks.push({ name: r.name, kind: 'road', color: '#8a5c3a', note: r.note, ways: [flat(p)], far: straights(p, 2600, 45, 900), near: straights(p, 900, 12, 120) }); }
  return { tracks, stations, lines };
}
