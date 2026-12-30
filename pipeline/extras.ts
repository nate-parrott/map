// What today's map gets besides its bake: events and tours, the models for them, and what landmarks are close in. `npm run extras` → public/extras/{city}.bin, small
// and kept in git like the ghosts, so a change is published with the page. The list is content/{city}/events.json; `npx tsx tools/check-events.ts` checks it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { nyTime, type Run } from '../src/shared/events.ts';
import { latToY, lonToX } from '../src/shared/geo.ts';
import type { Card, ExtraSet, Happening, MeshRange } from '../src/shared/format.ts';
import { pack } from '../src/shared/pack.ts';
import { CITY } from './city.ts';
import type { Clay } from './clay.ts';
import { KINDS } from './models/events.ts';
import './models/close.ts';
import { EXTRAS } from './models/extra.ts';
import './models/helicopter.ts';
import './models/tours.ts';

/** `short`: what its balloon says, in one to three words. `start`, `end`, `days`: New York time. `days`: each time it is on, for what comes round more than once. Days without hours are whole days. `open`: nobody says when it ends, so `end` is a guess that only takes its pin away. `lead`: days before that its pin is out. */
export type EventRow = { id: string; name: string; short: string; kind: string; model?: string; place: string; lon: number; lat: number; start: string; end: string; days?: [string, string][]; open?: true; lead?: number; rank: 1 | 2 | 3; when: string; blurb: string; links: Card['links'] };
const vb: Uint8Array[] = [], ib: Uint16Array[] = [], ranges: MeshRange[] = [];
let vOff = 0, iOff = 0;
const made = new Map<Clay, MeshRange>();
const mesh = (clay: Clay): MeshRange => {
  if (made.has(clay)) return made.get(clay)!;
  const k = clay.pack(), r = { vertexOffset: vOff, indexOffset: iOff, indexCount: k.indices.length };
  vb.push(k.vertices); ib.push(k.indices); ranges.push(r); vOff += k.vertices.byteLength; iOff += k.indices.length; made.set(clay, r);
  return r;
};
/** (an event's pin is about as big on a screen at any zoom, so it needs no lighter copy) */
const once = (name: string, clay: Clay, lo: Clay) => { const hi = mesh(clay); return { hi, lo: name.startsWith('event-') ? hi : mesh(lo) }; };
const rows: EventRow[] = JSON.parse(readFileSync(`content/${CITY.id}/events.json`, 'utf8'));
// (a generic one nobody needs just now stays home)
const wanted = new Set(rows.map((e) => `event-${e.model ?? e.kind}`)), names = [...EXTRAS.keys()].filter((n) => !n.startsWith('event-') || n === 'event-stand' || n === 'event-confetti' || wanted.has(n));
const models = names.map((name) => { const { clay, lo } = EXTRAS.get(name)!, b = clay.bounds(); return { name, ...once(name, clay, lo), height: b.hi[2], radius: Math.max(-b.lo[0], b.hi[0], -b.lo[1], b.hi[1]) }; });
const events = rows.map((e): Happening => {
  const model = names.indexOf(`event-${e.model ?? e.kind}`), runs = (e.days ?? [[e.start, e.end]]).map(([a, b]): Run => { const whole = !a.includes('T'), t: [number, number] = [nyTime(whole ? `${a}T00:00` : a), nyTime(b.includes('T') ? b : `${b}T23:59`)]; return whole ? [...t, 2] : e.open ? [...t, 1] : t; });
  if (model < 0) throw new Error(`no model for ${e.id}: ${e.model ?? e.kind}`);
  if (!KINDS[e.kind]) throw new Error(`${e.id}: no such kind as ${e.kind}`);
  if (runs.some(([a, b]) => Number.isNaN(a) || Number.isNaN(b))) throw new Error(`${e.id}: not a time`);
  return { id: `event-${e.id}`, name: e.name, short: e.short, kind: e.kind, color: KINDS[e.kind], model, x: lonToX(e.lon), y: latToY(e.lat), rank: e.rank, lead: e.lead ?? 5, when: e.when, place: e.place, runs, card: { blurb: e.blurb, links: e.links } };
});
const vertices = new Uint8Array(vOff), indices = new Uint16Array(iOff);
ranges.forEach((r, k) => { vertices.set(vb[k], r.vertexOffset); indices.set(ib[k], r.indexOffset); });
const bin = pack({ vertices, indices, ranges }, 0);
const text = new TextEncoder().encode(JSON.stringify({ models, events } satisfies ExtraSet)), from = Math.ceil((4 + text.length) / 4) * 4, all = new Uint8Array(from + bin.length);
new DataView(all.buffer).setUint32(0, text.length, true); all.set(text, 4); all.set(bin, from);
const packed = gzipSync(all, { level: 9 });
mkdirSync('public/extras', { recursive: true });
writeFileSync(`public/extras/${CITY.id}.bin`, packed);
console.log(`${events.length} events, ${models.length} models, ${Math.round(packed.length / 1e3)} KB; triangles (near / far): ${models.map((m) => `${m.name} ${Math.round(m.hi.indexCount / 3)} / ${Math.round(m.lo.indexCount / 3)}`).join(', ')}`);
