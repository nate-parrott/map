// Gets back from a published set what `enrich` and the geocoder once asked thousands of sites for, so that a bake elsewhere
// keeps the same shops, websites, pictures and venue addresses:  npx tsx tools/seeds.ts <site>/tiles
// → data/nyc/business.json, data/og.json, data/geocode.json (replaces what is there)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { latToY, lonToX, xToLon, yToLat } from '../src/shared/geo.ts';
import type { MapManifest, PoiIndex, TileHeader } from '../src/shared/format.ts';
import { pinFor } from '../src/shared/trades.ts';
import { businessId } from '../pipeline/commerce.ts';
import type { Business } from '../pipeline/enrich.ts';

const from = process.argv[2];
if (!from) throw new Error('where are the published tiles?');
const read = <T>(p: string): T => JSON.parse(readFileSync(p, 'utf8'));
const map = read<MapManifest>(`${from}/nyc/map.json`), index = read<PoiIndex>(`${from}/nyc/pois.json`);
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---- businesses. The index lists them first, then the basemap's own clinics and filling stations, then its parks and schools
const CARE = /^(doctors|dentist|clinic|fuel|car_wash)$/, kindOf = (i: number) => index.kinds[index.items[i][1]];
let end = index.items.length - 1;
while (end >= 0 && !CARE.test(kindOf(end))) end--;
while (end >= 0 && CARE.test(kindOf(end))) end--;
let moved = 0;
/** The place (six decimals, as OSM's was kept) that rounds to x, y and gives the same id: marks hang on it. */
function place(name: string, x: number, y: number, id: string): [number, number] {
  const lon = Math.round(xToLon(x) * 1e6), lat = Math.round(yToLat(y) * 1e6), near = [0, 1, -1, 2, -2];
  for (const i of near) for (const j of near) { const a = (lon + i) / 1e6, b = (lat + j) / 1e6; if (+lonToX(a).toFixed(8) === x && +latToY(b).toFixed(8) === y && businessId({ name, x: lonToX(a), y: latToY(b) }) === id) return [a, b]; }
  moved++;
  return [lon / 1e6, lat / 1e6];
}
const out: Business[] = [], ids = new Set(index.ids);
for (let i = 0; i <= end; i++) {
  const [name, k, d, x, y] = index.items[i], [lon, lat] = place(name, x, y, index.ids[i]);
  out.push({ name, kind: index.kinds[k], detail: index.details[d], lon, lat, website: index.sites[i] ?? '', address: index.addresses[i] ?? '' });
}
const listed = out.length;
// Names without a Latin letter, and second ones on a spot, aren't in the index. The tiles have them, on the front of their building
const usual = new Map<string, Map<string, number>>();
for (const b of out) { const t = pinFor(b.kind, b.detail, b.name), m = usual.get(t) ?? new Map<string, number>(), k = `${b.kind}|${b.detail}`; m.set(k, (m.get(k) ?? 0) + 1); usual.set(t, m); }
const kindFor = (trade: string) => ([...(usual.get(trade) ?? new Map([[`${trade}|`, 1]]))].sort((a, b) => b[1] - a[1])[0][0]).split('|');
let lost = 0;
function more(id: string, name: string, trade: string, x: number, y: number, website: string, address: string) {
  if (ids.has(id)) return;
  ids.add(id);
  const cx = Math.round(x * 4e6), cy = Math.round(y * 4e6);
  let best: { x: number; y: number; d: number } | undefined;
  for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const q = { x: (cx + i) / 4e6, y: (cy + j) / 4e6, d: i * i + j * j }; if ((!best || q.d < best.d) && businessId({ name, ...q }) === id) best = q; }
  if (!best) { lost++; return; }
  const [kind, detail] = kindFor(trade);
  out.push({ name, kind, detail, lon: +xToLon(best.x).toFixed(6), lat: +yToLat(best.y).toFixed(6), website, address });
}
for (const key of map.tiles) {
  const raw = gunzipSync(readFileSync(`${from}/nyc/${key}.clay`)), head: TileHeader = JSON.parse(raw.subarray(12, 12 + raw.readUInt32LE(8)).toString()), [z, tx, ty] = key.split('/').map(Number);
  for (const [id, name, trade, x, y, , , website, address] of head.pois) if (!CARE.test(kindFor(trade)[0])) more(id, name, trade, (tx + x) / 2 ** z, (ty + y) / 2 ** z, website, address);
}
for (const [id, name, trade, x, y, , website, address] of Object.values(map.tenants).flat()) if (id.startsWith('p-') && !CARE.test(kindFor(trade)[0])) more(id, name, trade, x, y, website, address);
const only = out.length - listed;
// A venue's own entry isn't in the index either; its website is on its card
let own = 0;
for (const n of map.nodes) { const website = n.kind === 'venue' && map.cards[n.id]?.website; if (website) { const [kind, detail] = kindFor(n.venue!); out.push({ name: n.name, kind, detail, lon: +xToLon(n.x).toFixed(6), lat: +yToLat(n.y).toFixed(6), website, address: '' }); own++; } }
mkdirSync('data/nyc', { recursive: true });
writeFileSync('data/nyc/business.json', JSON.stringify(out));
console.log(`${out.length} businesses, ${out.filter((b) => b.website).length} with a website, ${out.filter((b) => b.address).length} with an address: ${listed} from the index, ${only} only in tiles, ${own} venues (${moved} have a new id, ${lost} not placed)`);

// ---- preview pictures. '' = looked at, has none; a past year's own links without one may never have been looked at, so the next enrich does
const pics: Record<string, string> = {}, sets = readdirSync(from).filter((s) => s !== '.DS_Store');
for (const s of sets) for (const c of Object.values(read<MapManifest>(`${from}/${s}/map.json`).cards)) for (const l of c.links) if (l.image || !s.includes('-')) pics[l.url] ||= l.image ?? '';
writeFileSync('data/og.json', JSON.stringify(pics, null, 1));
console.log(`${Object.values(pics).filter(Boolean).length} of ${Object.keys(pics).length} links have a picture`);

// ---- venue addresses
const at = new Map(map.nodes.filter((n) => n.kind === 'venue').map((n) => [n.id, n])), codes: Record<string, [number, number]> = {}, seen = new Set<string>();
let ask = 0;
for (const f of readdirSync('content/nyc').filter((q) => /^venues.*\.json$/.test(q)).sort()) for (const v of read<{ name: string; neighborhood: string; address: string; at?: unknown }[]>(`content/nyc/${f}`)) {
  let id = `v-${slug(v.name)}`;
  if (seen.has(id)) id += `-${slug(v.neighborhood)}`;
  if (seen.has(id)) continue;
  seen.add(id);
  const n = at.get(id);
  if (n) codes[v.address] ??= [+xToLon(n.x).toFixed(6), +yToLat(n.y).toFixed(6)];
  else if (!v.at) ask++;
}
writeFileSync('data/geocode.json', JSON.stringify(codes));
console.log(`${Object.keys(codes).length} venue addresses; ${ask} more venues are landmarks or were never placed, and the bake looks those up`);
