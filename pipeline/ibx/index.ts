// The Interborough Express, which isn't built yet: `npx tsx pipeline/ibx/index.ts` writes public/ghosts/ibx.json. See SOURCES.md.
import { readFileSync, writeFileSync } from 'node:fs';
import type { Planned } from '../../src/shared/format.ts';
import { latToY, lonToX, metersPerWorld } from '../../src/shared/geo.ts';

type Station = { name: string; at: [number, number]; subway?: string; other?: string; door: string; note?: string };
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const line: { name: string; blurb: string; trains: string; links: Planned['links']; minutes: number; stations: Station[] } = read('content/nyc/ibx.json');
/** lat, lon, OpenStreetMap way, in a tunnel? */
const rails: [number, number, number, number][] = read('pipeline/ibx/rails.json').points;

type P = { x: number; y: number; at: number; under: number };
const M = metersPerWorld(latToY(40.68)), far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y) * M;
const raw: P[] = [];
for (const [lat, lon, , under] of rails) { const p = { x: lonToX(lon), y: latToY(lat), at: 0, under }, q = raw[raw.length - 1]; p.at = q ? q.at + far(p, q) : 0; if (!q || p.at > q.at + 0.5) raw.push(p); }
const along = (ps: P[], d: number): P => {
  let i = 1;
  while (i < ps.length - 1 && ps[i].at < d) i++;
  const a = ps[i - 1], b = ps[i], t = Math.max(0, Math.min(1, (d - a.at) / (b.at - a.at)));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, at: d, under: d <= a.at ? a.under : b.under };
};
// a point every 10 m, each the middle of its neighbours: switches from one track to the next come out as bends
const STEP = 10, REACH = 6, end = raw[raw.length - 1].at, even = Array.from({ length: Math.floor(end / STEP) + 1 }, (_, i) => along(raw, i * STEP));
const smooth = even.map((p, i) => { const r = Math.min(REACH, i, even.length - 1 - i); let x = 0, y = 0, w = 0; for (let k = -r; k <= r; k++) { const v = 1 - Math.abs(k) / (r + 1); x += even[i + k].x * v; y += even[i + k].y * v; w += v; } return { ...p, x: x / w, y: y / w }; });
// short bridges overhead count as open air
const roofs: [number, number][] = [];
for (const p of smooth) if (p.under) { const q = roofs[roofs.length - 1]; if (q && p.at - q[1] <= STEP * 1.5) q[1] = p.at; else roofs.push([p.at, p.at]); }
const under = roofs.filter(([a, b]) => b - a > 120);
// fewer points where it is straight: none more than 0.4 m off
const keep = new Set([0, smooth.length - 1]), cut = (a: number, b: number) => {
  let k = -1, most = 0.4;
  for (let i = a + 1; i < b; i++) { const A = smooth[a], B = smooth[b], dx = B.x - A.x, dy = B.y - A.y, d = (Math.abs((smooth[i].x - A.x) * dy - (smooth[i].y - A.y) * dx) / Math.hypot(dx, dy)) * M; if (d > most) { most = d; k = i; } }
  if (k < 0) { if (b - a > 40) k = (a + b) >> 1; else return; }
  keep.add(k); cut(a, k); cut(k, b);
};
cut(0, smooth.length - 1);
const pts = [...keep].sort((a, b) => a - b).map((i) => smooth[i]);
let run = 0;
pts.forEach((p, i) => { if (i) run += far(p, pts[i - 1]); });
const out: Planned = {
  name: line.name, blurb: line.blurb, trains: line.trains, links: line.links, minutes: line.minutes,
  pts: pts.flatMap((p) => [+p.x.toFixed(9), +p.y.toFixed(9)]), under: [],
  stations: line.stations.map((s) => {
    const q = { x: lonToX(s.at[1]), y: latToY(s.at[0]) }, near = smooth.reduce((a, b) => (far(b, q) < far(a, q) ? b : a));
    if (far(near, q) > 130) throw new Error(`${s.name} is ${far(near, q).toFixed(0)} m from the line`);
    return { id: `ibx-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name: s.name, at: 0, x: near.x, y: near.y, subway: s.subway, other: s.other, door: s.door, note: s.note };
  }),
};
// distances along the line as it is drawn
const ends: P[] = []; run = 0;
pts.forEach((p, i) => { if (i) run += far(p, pts[i - 1]); ends.push({ ...p, at: run }); });
const place = (q: { x: number; y: number }) => { let best = 0, d = Infinity; for (let a = 0; a <= run; a += 2) { const e = far(along(ends, a), q); if (e < d) { d = e; best = a; } } return best; };
for (const s of out.stations) { s.at = place(s); const p = along(ends, s.at); s.x = +p.x.toFixed(9); s.y = +p.y.toFixed(9); }
out.under = under.map(([a, b]) => [place(along(smooth, a)), place(along(smooth, b))]);
if (out.stations.some((s, i) => i && s.at <= out.stations[i - 1].at)) throw new Error('stations out of order');
writeFileSync('public/ghosts/ibx.json', JSON.stringify(out));
console.log(`${(run / 1000).toFixed(1)} km, ${pts.length} points, ${out.stations.length} stations, tunnels ${JSON.stringify(out.under)}`);
console.log(out.stations.map((s) => `${s.name} ${s.at}`).join(' · '));
