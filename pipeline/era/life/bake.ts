// The traffic of a past year, beside its tiles: `npx tsx pipeline/era/life/bake.ts 1865` writes public/life/nyc-1865.{json,bin}.
// It is kept in git and goes out with the page. Needs data/osm (`npm run fetch`).
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Bygones, MapManifest, MeshRange } from '../../../src/shared/format.ts';
import type { Clay } from '../../clay.ts';
import { ERA } from '../../city.ts';
import { LINES } from './lines.ts';
import { LIFE } from './models.ts';
import { length, offStreet, trace } from './trace.ts';

if (!ERA) throw new Error('which year?');
const rgb = (h = '#ffffff') => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => +v.toFixed(3)) as [number, number, number]; };
const lines: Bygones['lines'] = (LINES[ERA.year] ?? []).map((l) => {
  const { pts, strayed } = trace(l.via, l.by), m = length(pts);
  console.log(`${l.label}: ${(m / 1000).toFixed(1)} km, ${pts.length} points${[...strayed].filter(([, d]) => d > 15).map(([n, d]) => `, ${Math.round(d)} m on ${n || 'a street without a name'}`).join('')}`);
  for (const o of offStreet(pts)) console.log('   off the streets:', o);
  return { label: l.label, note: l.note, model: l.model, tint: rgb(l.tint), gap: l.gap, speed: l.speed, stop: l.stop, wait: l.wait, source: l.source, pts: pts.flatMap(([x, y]) => [+x.toFixed(9), +y.toFixed(9)]) };
});
const used = LIFE.filter((m) => lines.some((l) => l.model === m.name)), vb: Uint8Array[] = [], ib: Uint16Array[] = [], models: MapManifest['models'] = [];
let v = 0, i = 0;
const mesh = (c: Clay): MeshRange => { const k = c.pack(), r = { vertexOffset: v, indexOffset: i, indexCount: k.indices.length }; vb.push(k.vertices); ib.push(k.indices); v += k.vertices.byteLength; i += k.indices.length; return r; };
for (const m of used) { const b = m.clay.bounds(); models.push({ name: m.name, hi: mesh(m.clay), lo: mesh(m.lo), height: b.hi[2], radius: Math.max(-b.lo[0], b.hi[0], -b.lo[1], b.hi[1]) }); }
const bin = new Uint8Array(v + i * 2); let o = 0;
for (const b of vb) { bin.set(b, o); o += b.byteLength; }
for (const b of ib) { bin.set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength), o); o += b.byteLength; }
mkdirSync('public/life', { recursive: true });
writeFileSync(`public/life/nyc-${ERA.id}.bin`, bin);
writeFileSync(`public/life/nyc-${ERA.id}.json`, JSON.stringify({ models, vertexBytes: v, lines } satisfies Bygones));
console.log(models.map((m) => `${m.name} ${m.hi.indexCount / 3}/${m.lo.indexCount / 3} triangles`).join(', '), `· ${(bin.byteLength / 1000).toFixed(0)} kB`);
