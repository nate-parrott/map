// Shorelines, ponds and railways by date, from OpenHistoricalMap (CC0): `npx tsx pipeline/era/fetch.ts`.
// Its shoreline and streams of 1609 come from the Welikia Project, whose data may only be used
// non-commercially, so whatever says so is left out; pipeline/era/places.ts has our own sketch of those.
import { writeFileSync } from 'node:fs';
import { OHM, type Dated } from './dated.ts';

const HARBOR = '40.49,-74.27,40.93,-73.68', TAGS = ['water', 'coastline'];
type P = { lat: number; lon: number };
type El = { type: string; id: number; tags?: Record<string, string>; geometry?: (P | null)[]; members?: { role: string; geometry?: (P | null)[] }[] };
async function ask(body: string): Promise<El[]> {
  for (let turn = 0; ; turn++) {
    const r = await fetch('https://overpass-api.openhistoricalmap.org/api/interpreter', { method: 'POST', headers: { 'User-Agent': 'map-pipeline/1.0' }, body: new URLSearchParams({ data: `[out:json][timeout:50];${body}out geom;` }), signal: AbortSignal.timeout(55000) }).catch(() => null);
    if (r?.ok) return (await r.json()).elements;
    if (turn === 3) throw new Error(`OpenHistoricalMap: ${r?.status ?? 'no answer'}`);
    await new Promise((f) => setTimeout(f, 3000 * (turn + 1)));
  }
}
const line = (g: (P | null)[] = []) => g.filter((p) => p !== null).map((p) => [+p.lon.toFixed(6), +p.lat.toFixed(6)] as [number, number]);
/** Joins the ways of a relation into rings. */
function rings(e: El) {
  if (e.type === 'way') return [line(e.geometry)];
  const parts = (e.members ?? []).filter((m) => m.role !== 'inner').map((m) => line(m.geometry)).filter((l) => l.length > 1), out: [number, number][][] = [], same = (a: number[], b: number[]) => a[0] === b[0] && a[1] === b[1];
  while (parts.length) {
    let r = parts.pop()!;
    for (let i = 0; i < parts.length && !same(r[0], r[r.length - 1]);) {
      const p = parts[i], end = r[r.length - 1];
      if (same(p[0], end)) r = [...r, ...p.slice(1)]; else if (same(p[p.length - 1], end)) r = [...r, ...p.reverse().slice(1)];
      else if (same(p[p.length - 1], r[0])) r = [...p.slice(0, -1), ...r]; else if (same(p[0], r[0])) r = [...p.reverse().slice(0, -1), ...r]; else { i++; continue; }
      parts.splice(i, 1); i = 0;
    }
    out.push(r);
  }
  return out;
}
const year = (s: string | undefined, or: number) => (s && /^\d{4}/.test(s) ? +s.slice(0, 4) : or);
const free = (e: El) => !/w[ei]likia|non-?commercial/i.test(JSON.stringify(e.tags ?? {}));
const [shore, rail] = await Promise.all([
  ask(`(${TAGS.map((t) => `way["natural"="${t}"]["end_date"](${HARBOR});relation["natural"="${t}"]["end_date"](${HARBOR});`).join('')}way["place"="island"]["end_date"](${HARBOR}););`),
  ask(`way["railway"~"^(rail|subway|light_rail)$"]["tunnel"!="yes"](${HARBOR});`),
]);
const ground = shore.filter(free), out: Dated[] = [];
for (const e of ground) for (const pts of rings(e)) if (pts.length > 3) out.push({ kind: e.tags!.natural === 'water' ? 'water' : 'land', name: e.tags!.name ?? '', from: year(e.tags!.start_date, 0), to: year(e.tags!.end_date, 9999), pts });
for (const e of rail) if (free(e) && !e.tags?.service) { const pts = line(e.geometry); if (pts.length > 1) out.push({ kind: 'rail', name: e.tags!.name ?? '', from: year(e.tags!.start_date, 1900), to: year(e.tags!.end_date, 9999), pts, ...(e.tags!.bridge ? { bridge: true } : {}) }); }
writeFileSync(OHM, JSON.stringify(out));
console.log(`${shore.length} shores and ponds (${shore.length - ground.length} not free to use, left out), ${rail.length} pieces of railway → ${OHM}, ${out.length} in all`);
