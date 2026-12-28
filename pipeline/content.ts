// Hand-written and researched content: neighbourhoods, landmark cards and venues, plus the
// search index of every named business OSM has. Venue addresses are matched to OSM first and
// otherwise geocoded with NYC Planning's public GeoSearch (cached in data/geocode.json); outside
// New York each venue says where it is (`at`).
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { latToY, lonToX } from '../src/shared/geo.ts';
import { type Card, type Link, type PoiIndex, VENUE_KINDS, type VenueKind, type Work } from '../src/shared/format.ts';
import { type Business, SKIP } from './commerce.ts';
import { IMAGES } from './enrich.ts';
import { picture } from './pictures.ts';
import { CITY, CONTENT, ERA } from './city.ts';
import type { Landmark } from './models/landmark.ts';

type Poi = { name: string; kind: string; detail: string; x: number; y: number };
type RawVenue = { name: string; kind: string; neighborhood: string; address: string; /** lon/lat, where the geocoder can't help */ at?: [number, number]; rank: number; blurb: string; tags: string[]; links: Link[]; /** stands in the open: a pin on the ground, not a building */ open?: boolean; work?: Work };
export type Venue = { id: string; name: string; kind: VenueKind; x: number; y: number; rank: number; open: boolean };
type RawHood = { name: string; borough: string; rank: 1 | 2 | 3; lon: number; lat: number; blurb: string; facts: string[]; town?: true; links?: Link[] };

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/^the /, '').replace(/[^a-z0-9]+/g, '');
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const json = <T>(path: string, fallback: T): T => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback);

export async function loadContent(pois: Poi[], landmarks: Landmark[], businesses: Business[]) {
  const cards: Record<string, Card> = {}, venues: Venue[] = [];
  const byName = new Map<string, Poi[]>();
  for (const p of pois) if (!SKIP.test(p.kind)) { const k = plain(p.name), a = byName.get(k); if (a) a.push(p); else byName.set(k, [p]); }
  const cachePath = 'data/geocode.json', cache = json<Record<string, [number, number] | null>>(cachePath, {});
  const geocode = async (address: string): Promise<[number, number] | null> => {
    if (address in cache) return cache[address];
    const r = await fetch(`https://geosearch.planninglabs.nyc/v2/search?size=1&text=${encodeURIComponent(address)}`);
    if (!r.ok) return null;
    const f = (await r.json()).features?.[0];
    const want = address.match(/^(\d+)/)?.[1], got = f?.properties?.housenumber;
    return (cache[address] = f && (!want || String(got ?? '').replace(/\D.*$/, '') === want) ? f.geometry.coordinates : null);
  };
  const raw: RawVenue[] = readdirSync(CONTENT).filter((f) => /^venues.*\.json$/.test(f)).sort().flatMap((f) => json<RawVenue[]>(`${CONTENT}/${f}`, []));
  let matched = 0, coded = 0;
  for (const v of raw) {
    let id = `v-${slug(v.name)}`;
    if (cards[id]) id += `-${slug(v.neighborhood)}`; // a second branch
    if (cards[id] || !VENUE_KINDS.includes(v.kind as VenueKind)) continue;
    const g = v.at ?? (CITY.id !== 'nyc' || /NJ/.test(v.address) ? null : await geocode(v.address));
    const home = g ? { x: lonToX(g[0]), y: latToY(g[1]) } : null;
    const options = byName.get(plain(v.name)) ?? [];
    const near = home ? options.map((p) => ({ p, d: Math.hypot(p.x - home.x, p.y - home.y) })).sort((a, b) => a.d - b.d).find((o) => o.d < 1.2e-5)?.p : options.length === 1 ? options[0] : undefined;
    const at = near ?? home;
    if (!at) { console.warn(`  no location for ${v.name} (${v.address})`); continue; }
    if (near) matched++; else coded++;
    venues.push({ id, name: v.name, kind: v.kind as VenueKind, x: at.x, y: at.y, rank: Math.max(1, Math.min(3, v.rank)), open: !!v.open || v.kind === 'garden' });
    cards[id] = { blurb: v.blurb, hood: v.neighborhood, address: v.address.replace(/,? NY(,? USA)?$/, ''), tags: v.tags, links: v.links ?? [], work: v.work };
  }
  // A venue that *is* a landmark lends its reporting to the landmark's card.
  const words = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter((w) => w.length > 2 && !/^(the|and|new|york|brooklyn)$/.test(w)));
  const SEPARATE = new Set(['v-grand-central-oyster-bar', 'v-coney-island-usa', 'v-jefferson-market-garden', 'v-the-whispering-gallery', 'v-city-hall-s-closed-station', 'v-houdini-s-grave', 'v-a-piece-of-the-berlin-wall']); // tenants and neighbours, not twins
  const twin = new Map<string, string>([['v-national-museum-of-the-american-indian', 'custom-house']].filter(([v, l]) => cards[v] && landmarks.some((q) => q.id === l)) as [string, string][]); // by name they'd never meet
  for (const v of venues) for (const l of landmarks) {
    const dx = Math.hypot(lonToX(l.lon) - v.x, latToY(l.lat) - v.y);
    if (l.span || dx > 8e-6 || SEPARATE.has(v.id)) continue;
    const a = words(v.name), b = words(l.name), same = [...a].filter((w) => b.has(w)).length;
    if (same && same >= Math.min(a.size, b.size) * 0.5) twin.set(v.id, l.id);
  }
  for (const [v, l] of twin) console.log(`  ${v} is landmark ${l}`);
  writeFileSync(cachePath, JSON.stringify(cache));
  console.log(`  venues: ${matched} matched to OSM, ${coded} placed by address or by hand`);
  type Told = Record<string, { built?: string; work?: Work; blurb: string; links: Link[] }>;
  // a past year tells its own story of a place, then what all past years share, then today's
  const lm: Told = Object.assign({}, ...(ERA ? [`content/${CITY.id}`, `content/${CITY.id}/eras`, CONTENT] : [CONTENT]).flatMap((d) => ['landmarks', 'landmarks-lore'].map((f) => json<Told>(`${d}/${f}.json`, {}))));
  for (const l of landmarks) { const c = lm[l.id]; if (c) cards[l.id] = { blurb: c.blurb, built: c.built, work: c.work, links: [...(c.links ?? [])] }; }
  for (const [v, l] of twin) { const c = cards[l]; if (c) c.links = [...c.links, ...cards[v].links.filter((k) => !c.links.some((q) => q.url === k.url))].slice(0, 4); delete cards[v]; }
  // websites, from the OSM business of the same name close by
  const named = new Map<string, Business[]>();
  for (const b of businesses) if (b.website) { const k = plain(b.name), a = named.get(k); if (a) a.push(b); else named.set(k, [b]); }
  const site = (name: string, x: number, y: number, reach: number) => (named.get(plain(name)) ?? []).map((b) => ({ b, d: Math.hypot(b.x - x, b.y - y) })).filter((q) => q.d < reach).sort((a, b) => a.d - b.d)[0]?.b.website;
  for (const v of venues) { const w = site(v.name, v.x, v.y, 6e-6); if (w && cards[v.id]) cards[v.id].website = w; }
  for (const l of landmarks) { const w = site(l.name, lonToX(l.lon), latToY(l.lat), 1.4e-5) ?? venues.map((v) => (twin.get(v.id) === l.id ? site(v.name, v.x, v.y, 1.4e-5) : undefined)).find(Boolean); if (w && cards[l.id]) cards[l.id].website = w; }
  const pics = json<Record<string, string>>(IMAGES, {});
  for (const c of Object.values(cards)) c.links = c.links.map((k) => { const image = pics[k.url] && picture(pics[k.url]); return image ? { ...k, image } : k; });
  console.log(`  websites for ${Object.values(cards).filter((c) => c.website).length} of ${Object.keys(cards).length} cards; pictures for ${Object.values(cards).flatMap((c) => c.links).filter((k) => k.image).length} of ${Object.values(cards).flatMap((c) => c.links).length} links`);
  const hoods = json<RawHood[]>(`${CONTENT}/neighborhoods.json`, []).map((h) => ({ ...h, x: lonToX(h.lon), y: latToY(h.lat) }));
  return { cards, venues: venues.filter((v) => !twin.has(v.id)), hoods };
}

/** Everything searchable that isn't already on the map. Ids match the ones tiles carry. */
export function writePoiIndex(path: string, businesses: Business[], pois: Poi[], venues: Venue[], idOf: (b: { name: string; x: number; y: number }) => string) {
  const kinds: string[] = [], details: string[] = [''], items: PoiIndex['items'] = [], ids: string[] = [], sites: Record<string, string> = {}, addresses: Record<string, string> = {};
  const id = (a: string[], v: string) => { let i = a.indexOf(v); if (i < 0) i = a.push(v) - 1; return i; };
  const keep = /^(playground|garden|school|place_of_worship|park|hotel|attraction|library|post_office|zoo|aquarium|arts_centre)$/;
  const have = new Set(venues.map((v) => plain(v.name)));
  const seen = new Set<string>();
  const add = (p: Poi & { website?: string; address?: string }) => {
    const n = plain(p.name), k = `${n}:${Math.round(p.x * 1e6)}:${Math.round(p.y * 1e6)}`;
    if (!n || seen.has(k) || (have.has(n) && venues.some((v) => plain(v.name) === n && Math.hypot(v.x - p.x, v.y - p.y) < 6e-6))) return;
    seen.add(k);
    const i = items.push([p.name, id(kinds, p.kind), id(details, p.detail), +p.x.toFixed(8), +p.y.toFixed(8)]) - 1;
    ids.push(idOf(p));
    if (p.website) sites[i] = p.website;
    if (p.address) addresses[i] = p.address;
  };
  businesses.forEach(add);
  for (const p of pois) if (keep.test(p.kind)) add(p);
  writeFileSync(path, JSON.stringify({ kinds, details, items, ids, sites, addresses } satisfies PoiIndex));
  console.log(`  search index: ${items.length} places`);
}
