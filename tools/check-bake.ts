// Is a bake fit to publish, and how does it differ from the published one?
//   npx tsx tools/check-bake.ts <new tiles> <published tiles> [set…]     (folders with nyc, sf, nyc-1609 … in them)
// Compares the sets named (all in the new folder otherwise). Fails if one is missing or has lost tiles, or far fewer or more of them
// than the table in AGENT_README.md says, or if a good part of the shops, websites or link pictures has gone.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { PACKED } from '../pipeline/models/packed.ts';
import type { MapManifest, PoiIndex, TileHeader } from '../src/shared/format.ts';

const [fresh, old, ...named] = process.argv.slice(2);
if (!old) throw new Error('usage: check-bake.ts <new tiles> <published tiles> [set…]');
const table = new Map([...readFileSync('AGENT_README.md', 'utf8').matchAll(/^\| `([a-z0-9-]+)` \| ([\d,]+) \|/gm)].map((m) => [m[1], +m[2].replaceAll(',', '')]));
if (!table.has('nyc')) throw new Error('no table of tile counts in AGENT_README.md');
const sets = named.length ? named : readdirSync(fresh).filter((s) => existsSync(`${fresh}/${s}/map.json`)), wrong: string[] = [];
const count = <T>(a: T[], of: (q: T) => string) => { const n: Record<string, number> = {}; for (const q of a) { const k = of(q); n[k] = (n[k] ?? 0) + 1; } return n; };

function look(dir: string) {
  const map: MapManifest = JSON.parse(readFileSync(`${dir}/map.json`, 'utf8')), pois: PoiIndex = JSON.parse(readFileSync(`${dir}/pois.json`, 'utf8'));
  const n: Record<string, number> = { tiles: map.tiles.length }, uses: Record<string, number> = {}, signs = new Set<string>();
  let missing = 0, bytes = ['models.bin', ...PACKED.filter((f) => existsSync(`${dir}/${f}`))].reduce((q, f) => q + statSync(`${dir}/${f}`).size, 0);
  for (const key of map.tiles) {
    const file = `${dir}/${key}.clay`, z = key.split('/')[0];
    if (!existsSync(file)) { missing++; continue; }
    const raw = readFileSync(file), all = gunzipSync(raw), head: TileHeader = JSON.parse(all.subarray(12, 12 + all.readUInt32LE(8)).toString());
    bytes += raw.length;
    for (const r of head.runs) { n[`objects z${z}`] = (n[`objects z${z}`] ?? 0) + r.count; if (z === '16') uses[map.models[r.proto].name] = (uses[map.models[r.proto].name] ?? 0) + r.count; }
    for (const p of head.pois) if (p[6] < 90) signs.add(p[0]);
    n['street names'] = (n['street names'] ?? 0) + head.streets.length;
    n.drives = (n.drives ?? 0) + head.drives.length;
  }
  const cards = Object.values(map.cards), links = cards.flatMap((c) => c.links);
  for (const [k, v] of Object.entries(count(map.nodes, (q) => q.kind))) n[`${k}s`] = v;
  for (const [k, v] of Object.entries(count(map.labels, (q) => q.kind))) n[`labels: ${k}`] = v;
  Object.assign(n, { cards: cards.length, 'cards with a website': cards.filter((c) => c.website).length, links: links.length, 'links with a picture': links.filter((k) => k.image).length, 'signs of shops': signs.size, 'places to search': pois.items.length, 'their websites': Object.keys(pois.sites).length, 'their addresses': Object.keys(pois.addresses).length,
    tenants: Object.values(map.tenants).flat().length, 'stations and landings': map.transit.stations.length, 'track pieces': map.transit.segments.length, 'subway entrances': map.entrances.length, 'bus stops': Object.keys(JSON.parse(readFileSync(`${dir}/busstops.json`, 'utf8'))).length, 'ferry trips': Object.keys(JSON.parse(readFileSync(`${dir}/ferry.json`, 'utf8'))).length, moorings: map.moorings.length, runways: map.runways.length, neighbourhoods: map.hoods.length, models: map.models.length, MB: Math.round(bytes / 1e6) });
  return { n, uses, missing, tiles: new Set(map.tiles), names: { landmark: new Map(map.nodes.filter((q) => q.kind === 'landmark').map((q) => [q.id, q.name])), venue: new Map(map.nodes.filter((q) => q.kind === 'venue').map((q) => [q.id, q.name])), station: new Map(map.nodes.filter((q) => q.kind === 'station').map((q) => [q.id, q.name])), model: new Map(map.models.map((q) => [q.name, q.name])), label: new Map(map.labels.map((q) => [`${q.kind}: ${q.text}`, `${q.kind}: ${q.text}`])), shop: new Map(pois.ids.map((id, i) => [id, pois.items[i][0]])) } };
}
const some = (a: string[]) => `${a.length}${a.length ? `: ${a.slice(0, 12).join(', ')}${a.length > 12 ? ' …' : ''}` : ''}`;
for (const set of sets) {
  if (!existsSync(`${fresh}/${set}/map.json`)) { wrong.push(`${set} is missing`); continue; }
  const b = look(`${fresh}/${set}`), due = table.get(set);
  if (b.missing) wrong.push(`${set}: ${b.missing} tiles are listed but not there`);
  for (const f of PACKED) if (!existsSync(`${fresh}/${set}/${f}`)) wrong.push(`${set}/${f} is missing`);
  if (set === 'nyc' && existsSync(`${fresh}/nyc/models-late.bin`) && statSync(`${fresh}/nyc/models-late.bin`).size < 1e4) wrong.push('nyc/models-late.bin is empty: landmarks for closer in weigh on the first view');
  if (!due) wrong.push(`${set} isn't in the table in AGENT_README.md`);
  else if (Math.abs(b.n.tiles / due - 1) > 0.05) wrong.push(`${set}: ${b.n.tiles} tiles, where AGENT_README.md says ${due}`);
  if (!existsSync(`${old}/${set}/map.json`)) { console.log(`\n## ${set}: not published before, ${b.n.tiles} tiles, ${b.n.MB} MB`); continue; }
  const a = look(`${old}/${set}`);
  console.log(`\n## ${set}\n\n| | published | new | |\n|---|---|---|---|`);
  for (const k of new Set([...Object.keys(a.n), ...Object.keys(b.n)])) { const p = a.n[k] ?? 0, q = b.n[k] ?? 0; console.log(`| ${k} | ${p} | ${q} | ${p === q ? '' : `${q > p ? '+' : ''}${q - p}${p ? ` (${(((q - p) / p) * 100).toFixed(1)}%)` : ''}`} |`); }
  // (NYC Ferry's feed drops days gone by: a third of its trips went with the 2026 holiday timetable)
  for (const k of ['cards', 'cards with a website', 'links with a picture', 'signs of shops', 'places to search', 'their websites', 'their addresses', 'bus stops', 'ferry trips', 'stations and landings', 'landmarks']) if ((b.n[k] ?? 0) < (a.n[k] ?? 0) * (k === 'ferry trips' ? 0.5 : 0.85)) wrong.push(`${set}: ${k} went from ${a.n[k]} to ${b.n[k] ?? 0}`);
  console.log(`\ntiles gone ${some([...a.tiles].filter((t) => !b.tiles.has(t)))}; new ${some([...b.tiles].filter((t) => !a.tiles.has(t)))}`);
  for (const k of Object.keys(a.names) as (keyof typeof a.names)[]) console.log(`${k}s gone ${some([...a.names[k]].filter(([id]) => !b.names[k].has(id)).map(([, v]) => v))}; new ${some([...b.names[k]].filter(([id]) => !a.names[k].has(id)).map(([, v]) => v))}`);
  const shift = [...new Set([...Object.keys(a.uses), ...Object.keys(b.uses)])].map((m) => ({ m, p: a.uses[m] ?? 0, q: b.uses[m] ?? 0 })).filter((u) => Math.abs(u.q - u.p) > Math.max(20, u.p * 0.03)).sort((u, v) => Math.abs(v.q - v.p) - Math.abs(u.q - u.p));
  console.log(`models used more or less at z16 (over 3%): ${some(shift.map((u) => `${u.m} ${u.p}→${u.q}`))}`);
}
if (wrong.length) { console.log(`\nNot fit to publish:\n${wrong.map((w) => `- ${w}`).join('\n')}`); process.exitCode = 1; }
else console.log('\nFit to publish.');
