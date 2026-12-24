// The traffic of a past year, beside its tiles: `npx tsx pipeline/era/life/bake.ts 1865` writes public/life/nyc-1865.{json,bin}.
// It is kept in git and goes out with the page. Needs data/osm (`npm run fetch`).
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Bygones, MapManifest, MeshRange } from '../../../src/shared/format.ts';
import type { Pt } from '../../osm.ts';
import type { Clay } from '../../clay.ts';
import { ERA } from '../../city.ts';
import { LINES, STRAYS } from './lines.ts';
import { LIFE } from './models.ts';
import { network } from './network.ts';
import { along, roadClass } from './roads.ts';
import { afloat, aground, length, narrowest, offStreet, sail, trace, wander, world } from './trace.ts';

if (!ERA) throw new Error('which year?');
const rgb = (h = '#ffffff') => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => +v.toFixed(3)) as [number, number, number]; };
const flat = (p: Pt[]) => p.flatMap(([x, y]) => [+x.toFixed(9), +y.toFixed(9)]), traced: Pt[][] = [];
const boatWay = (v: Pt[], dock = false, room = 150) => { const p = dock ? afloat(v, 17) : v; return dock && !aground(p).length ? p : sail(p, dock ? 45 : room); };
const lines: Bygones['lines'] = (LINES[ERA.year] ?? []).map((l) => {
  const { pts, strayed } = l.road ? { pts: along(l.road), strayed: new Map<string, number>() } : l.by ? trace(l.via, l.by) : { pts: l.on === 'water' ? boatWay(l.via.map(world), l.dock, l.room) : l.via.map(world), strayed: new Map<string, number>() }, m = length(pts);
  console.log(`${l.label}: ${(m / 1000).toFixed(1)} km, ${pts.length} points${[...strayed].filter(([, d]) => d > 15).map(([n, d]) => `, ${Math.round(d)} m on ${n || 'a street without a name'}`).join('')}`);
  if (l.by) for (const o of offStreet(pts)) console.log('   off the streets:', o);
  if (l.on === 'water') for (const o of aground(pts)) console.log('   aground:', o);
  if (l.by) traced.push(pts);
  const { via: _, by: __, room: ___, road: ____, tint, ...rest } = l;
  return { ...rest, tint: rgb(tint), ...(l.by && { cls: narrowest(pts) }), ...(l.road && { cls: roadClass }), pts: flat(pts) };
});
(STRAYS[ERA.year] ?? []).forEach((s, seed) => {
  const ways = wander(s.box, s.ways, s.long, 7 + seed, traced), all = s.of.reduce((a, o) => a + o.share, 0);
  console.log(`${ways.length} ways for ${[...new Set(s.of.map((o) => o.label))].join(', ')}: ${(ways.reduce((a, w) => a + length(w), 0) / 1000).toFixed(0)} km`);
  ways.forEach((w, i) => { let k = (((i * 0.618034) % 1) * all), j = 0; while (j < s.of.length - 1 && (k -= s.of[j].share) > 0) j++; const { share: _, tint, ...o } = s.of[j]; lines.push({ ...o, tint: rgb(tint), on: 'kerb', from: 15.2, cls: narrowest(w), stop: 1e4, wait: 6, source: s.source, pts: flat(w) }); });
});
const rails = network(ERA.year);
lines.push(...rails.lines);
const used = LIFE.filter((m) => lines.some((l) => l.model === m.name || l.behind?.some(([q]) => q === m.name))), vb: Uint8Array[] = [], ib: Uint16Array[] = [], models: MapManifest['models'] = [];
let v = 0, i = 0;
const mesh = (c: Clay): MeshRange => { const k = c.pack(), r = { vertexOffset: v, indexOffset: i, indexCount: k.indices.length }; vb.push(k.vertices); ib.push(k.indices); v += k.vertices.byteLength; i += k.indices.length; return r; };
for (const m of used) { const b = m.clay.bounds(); models.push({ name: m.name, hi: mesh(m.clay), lo: mesh(m.lo), height: b.hi[2], radius: Math.max(-b.lo[0], b.hi[0], -b.lo[1], b.hi[1]) }); }
const bin = new Uint8Array(v + i * 2); let o = 0;
for (const b of vb) { bin.set(b, o); o += b.byteLength; }
for (const b of ib) { bin.set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength), o); o += b.byteLength; }
mkdirSync('public/life', { recursive: true });
writeFileSync(`public/life/nyc-${ERA.id}.bin`, bin);
writeFileSync(`public/life/nyc-${ERA.id}.json`, JSON.stringify({ models, vertexBytes: v, bytes: bin.byteLength, version: createHash('sha256').update(bin).digest('hex').slice(0, 10), ...(rails.tracks!.length && { tracks: rails.tracks, stations: rails.stations }), lines } satisfies Bygones));
console.log(models.map((m) => `${m.name} ${m.hi.indexCount / 3}/${m.lo.indexCount / 3} triangles`).join(', '), `· ${(bin.byteLength / 1000).toFixed(0)} kB`);
