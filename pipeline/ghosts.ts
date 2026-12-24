// The see-through models of what is gone, for today's map: `npm run ghosts` → public/ghosts/{city}.bin. These are small and kept in
// git, so a change to them is published with the page, without a bake. The list is content/{city}/ghosts.json; the models and most of the
// words are the past years'.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { latToY, lonToX } from '../src/shared/geo.ts';
import type { Card, Ghost, GhostSet, MapManifest, MeshRange } from '../src/shared/format.ts';
import { CITY } from './city.ts';
import type { Clay } from './clay.ts';
import './models/era/early.ts';
import './models/era/modern.ts';
import './models/era/more.ts';
import './models/ghosts.ts';
import './models/nyc/landmarks.ts';
import { GONE, IN } from './era/standing.ts';
import { LANDMARKS } from './models/landmark.ts';

type Raw = { id: string; years: string; era?: string; name?: string; as?: string; model?: string; rank?: number; lon?: number; lat?: number; front?: number; scale?: number; blurb?: string; links?: Card['links'] };
const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const list = read<Raw[]>(`content/${CITY.id}/ghosts.json`), told = read<Record<string, Card>>(`content/${CITY.id}/eras/landmarks.json`);
const vb: Uint8Array[] = [], ib: Uint16Array[] = [], models: MapManifest['models'] = [], ghosts: Ghost[] = [];
let vOff = 0, iOff = 0;
const mesh = (clay: Clay): MeshRange => {
  const k = clay.pack(), r = { vertexOffset: vOff, indexOffset: iOff, indexCount: k.indices.length };
  vb.push(k.vertices); ib.push(k.indices); vOff += k.vertices.byteLength; iOff += k.indices.length;
  return r;
};
for (const g of list) {
  const name = g.model ?? g.id, l = LANDMARKS.find((q) => q.id === name), own = told[g.id];
  if (!l) throw new Error(`no model for ${g.id}`);
  if (g.era) {
    const id = g.as ?? g.id, s = GONE[id] ?? (g.id === 'yankee' ? [1923, 2009] : null);
    if (!(id in IN ? IN[id].includes(+g.era) : s && +g.era >= s[0] && +g.era < s[1])) throw new Error(`${g.id} does not stand in ${g.era}`);
  }
  if (!g.blurb && !own) throw new Error(`nothing to say about ${g.id}`);
  let model = models.findIndex((m) => m.name === name);
  if (model < 0) { const b = l.clay.bounds(); model = models.push({ name, hi: mesh(l.clay), lo: mesh(l.lo), height: b.hi[2], radius: Math.max(-b.lo[0], b.hi[0], -b.lo[1], b.hi[1]) }) - 1; }
  let [lon, lat] = [g.lon ?? l.lon, g.lat ?? l.lat], rot = ((180 - (g.front ?? l.front)) * Math.PI) / 180;
  if (l.span) { const [a, b] = l.span.ends!; lon = (a[0] + b[0]) / 2; lat = (a[1] + b[1]) / 2; rot = Math.atan2(latToY(a[1]) - latToY(b[1]), lonToX(b[0]) - lonToX(a[0])); }
  ghosts.push({ id: `ghost-${g.id}`, name: g.name ?? l.name, years: g.years, era: g.era, as: g.era ? g.as ?? g.id : undefined, model, x: lonToX(lon), y: latToY(lat), rot, rank: g.rank ?? l.rank, scale: g.scale ?? l.scale, unitMeters: l.unitMeters, span: l.span?.total ?? 0, card: { blurb: g.blurb ?? own.blurb, links: g.links ?? own.links } });
}
const bin = new Uint8Array(vOff + iOff * 2);
let o = 0;
for (const v of vb) { bin.set(v, o); o += v.byteLength; }
for (const i of ib) { bin.set(new Uint8Array(i.buffer, i.byteOffset, i.byteLength), o); o += i.byteLength; }
// one file, so a browser can't pair an old list with new shapes: how long the list is, the list, the shapes
const text = new TextEncoder().encode(JSON.stringify({ vertexBytes: vOff, models, ghosts } satisfies GhostSet)), from = Math.ceil((4 + text.length) / 4) * 4, all = new Uint8Array(from + bin.length);
new DataView(all.buffer).setUint32(0, text.length, true); all.set(text, 4); all.set(bin, from);
const packed = gzipSync(all, { level: 9 });
mkdirSync('public/ghosts', { recursive: true });
writeFileSync(`public/ghosts/${CITY.id}.bin`, packed);
console.log(`${ghosts.length} ghosts, ${models.length} models, ${(packed.length / 1e6).toFixed(2)} MB; triangles (near / far): ${models.map((m) => `${m.name} ${Math.round(m.hi.indexCount / 3)} / ${Math.round(m.lo.indexCount / 3)}`).join(', ')}`);
