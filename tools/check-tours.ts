// Whether the tours hold together: places that exist in the year they are visited in, stops by their places and on their way, and texts that fit the bar. `npx tsx tools/check-tours.ts`
import { readdirSync, readFileSync } from 'node:fs';
import { eraOf } from '../src/shared/eras.ts';
import { decodePath, type Tour } from '../src/shared/tours.ts';

const read = (f: string) => JSON.parse(readFileSync(`content/nyc/${f}`, 'utf8'));
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); // (as in pipeline/content.ts)
const flights: Tour[] = read('flights.json'), tours: Tour[] = [...read('tours.json'), ...flights], past = read('eras/landmarks.json');
const now = new Set<string>([...readdirSync('content/nyc').filter((n) => /^landmarks.*\.json$/.test(n)).flatMap((n) => Object.keys(read(n))), ...read('ghosts.json').map((g: { id: string }) => `ghost-${g.id}`)]);
const where = new Map<string, [number, number]>();
for (const f of readdirSync('content/nyc').filter((n) => n.startsWith('venues-'))) for (const v of read(f)) { const id = `v-${slug(v.name)}`; now.add(id); if (v.at && !where.has(id)) where.set(id, [v.at[1], v.at[0]]); }
const WORN = /\b(iconic|vibrant|must-see|hidden gem|bustling|nestled|testament|tapestry|legendary)\b|—|'|"/i;
const metres = (a: [number, number], b: [number, number]) => Math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 84400);
let bad = 0;
const fail = (what: string) => { bad++; console.error(`FAIL ${what}`); };

if (new Set(tours.map((t) => t.id)).size !== tours.length) fail('two tours with one id');
for (const t of tours) {
  if (!/^[a-z0-9-]+$/.test(t.id)) fail(`${t.id}: its id does not fit an address`);
  if (t.title.length > 28) fail(`${t.id}: its title is ${t.title.length} letters long, for a label`);
  if (t.line.length > 170) fail(`${t.id}: its line is ${t.line.length} letters long`);
  if (t.stops.length < 3 || t.stops.length > 8) fail(`${t.id}: ${t.stops.length} stops`);
  if (t.stops[0].year && t.stops.every((s) => s.year)) fail(`${t.id}: never comes back to today`);
  if (flights.includes(t) !== !!t.fly) fail(`${t.id}: a flying tour has a place where its helicopter waits, and no other tour does`);
  if (t.fly && (t.path || t.view)) fail(`${t.id}: flown, so without a way or a view of its own`);
  const way = t.path ? decodePath(t.path) : null;
  if (!way !== !t.metres) fail(`${t.id}: a way and its length go together`);
  if (way) {
    let sum = 0;
    for (let i = 1; i < way.length; i++) sum += metres(way[i - 1], way[i]);
    if (Math.abs(sum / t.metres! - 1) > 0.03) fail(`${t.id}: its way is ${Math.round(sum)} m, and it says ${t.metres}`);
    const said = /^([\d.]+) miles? on foot$/.exec(t.length);
    if (!said || Math.abs(+said[1] - t.metres! / 1609.344) > 0.3) fail(`${t.id}: “${t.length}”, but it is ${(t.metres! / 1609.344).toFixed(2)} miles`);
  }
  for (const w of [t.title, t.line, t.length, ...t.stops.flatMap((s) => [s.name, s.text])]) { const m = WORN.exec(w); if (m) fail(`${t.id}: “${m[0]}” in “${w.slice(0, 40)}…”`); }
  for (const s of t.stops) {
    const me = `${t.id} / ${s.name}`;
    if (s.text.length > 300) fail(`${me}: ${s.text.length} letters`);
    if (s.zoom < 12 || s.zoom > 18) fail(`${me}: zoom ${s.zoom}`);
    if (s.face !== undefined && (!t.fly || Math.abs(s.face) > 180)) fail(`${me}: it faces ${s.face}`);
    if (s.year && !eraOf(s.year)) fail(`${me}: no year ${s.year}`);
    if (s.year && s.time === 'night') fail(`${me}: the past has no night`);
    if (s.place && !(now.has(s.place) || (s.year && s.place in past))) fail(`${me}: no place ${s.place} in ${s.year ?? 'the present'}`);
    const p = s.place && !s.year && where.get(s.place);
    if (p && metres(p, s.at) > 250) fail(`${me}: ${Math.round(metres(p, s.at))} m from its place`);
    if (way) { const d = Math.min(...way.map((q) => metres(q, s.at))); if (d > 130) fail(`${me}: ${Math.round(d)} m off the way`); }
  }
}
if (bad) process.exit(1);
console.log(`tours ok: ${tours.map((t) => `${t.id} (${t.stops.length})`).join(', ')}`);
