// Optional extras for cards, fetched once and cached in data/:
//   npm run enrich   business websites and addresses (OpenStreetMap via Overpass), preview images for links
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CITY, CONTENT, DATA, ERA } from './city.ts';
import { HEAVY } from './pictures.ts';

const UA = 'clay-map-bake/1.0 (one-off map build)';
export const BUSINESSES = `${DATA}/business.json`, IMAGES = 'data/og.json';
export type Business = { name: string; kind: string; detail: string; lon: number; lat: number; website: string; address: string };

const cleanUrl = (u: string): string => {
  u = u.split(';')[0].trim();
  if (u && !/^[a-z]+:/i.test(u)) u = `https://${u}`;
  try { const p = new URL(u); return p.protocol === 'https:' || p.protocol === 'http:' ? p.href : ''; } catch { return ''; }
};

async function businesses() {
  if (existsSync(BUSINESSES)) return;
  const { south, west, north, east } = CITY.detail, box = [south, west, north, east].join();
  const q = `[out:json][timeout:300][maxsize:800000000];(nwr["name"]["shop"](${box});nwr["name"]["amenity"~"^(restaurant|cafe|bar|pub|fast_food|ice_cream|biergarten|cinema|theatre|library|arts_centre|music_venue|nightclub|pharmacy|bank|marketplace|events_venue|veterinary|bicycle_rental|studio|post_office|doctors|dentist|clinic|fuel|car_wash)$"](${box});nwr["name"]["tourism"~"^(museum|gallery|hotel|attraction|zoo|aquarium)$"](${box});nwr["name"]["leisure"~"^(fitness_centre|sports_centre|garden|dance)$"](${box});nwr["name"]["craft"](${box}););out center tags;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: `data=${encodeURIComponent(q)}` });
  if (!r.ok) throw new Error(`Overpass: ${r.status} ${(await r.text()).slice(0, 200)}`);
  const els = (await r.json()).elements as { lat?: number; lon?: number; center?: { lat: number; lon: number }; tags: Record<string, string> }[];
  const out: Business[] = els.flatMap((e) => {
    const t = e.tags, p = e.center ?? (e as { lat: number; lon: number });
    if (!t?.name || p.lat === undefined) return [];
    return [{ name: t['name:en'] ?? t.name, kind: t.amenity ?? t.shop ?? t.tourism ?? t.leisure ?? t.craft ?? '', detail: t.cuisine ?? '', lon: +p.lon.toFixed(6), lat: +p.lat.toFixed(6), website: cleanUrl(t.website ?? t['contact:website'] ?? t.url ?? ''), address: t['addr:housenumber'] && t['addr:street'] ? `${t['addr:housenumber']} ${t['addr:street']}` : '' }];
  });
  mkdirSync(DATA, { recursive: true });
  writeFileSync(BUSINESSES, JSON.stringify(out));
  console.log(`${out.length} businesses, ${out.filter((b) => b.website).length} with a website, ${out.filter((b) => b.address).length} with an address`);
}

/** Bytes of a picture, as its site tells them; 0 if it doesn't. */
const weight = async (u: string) => Number((await fetch(u, { method: 'HEAD', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) }).catch(() => null))?.headers.get('content-length') ?? 0);

/** The preview picture a page offers for itself. Only the address is kept. */
async function images() {
  const have: Record<string, string> = existsSync(IMAGES) ? JSON.parse(readFileSync(IMAGES, 'utf8')) : {};
  const urls = new Set<string>();
  // (a past year's landmarks are partly in what all of them share)
  for (const d of ERA ? [CONTENT, `content/${CITY.id}/eras`] : [CONTENT]) for (const f of readdirSync(d).filter((q) => q.endsWith('.json'))) for (const m of readFileSync(`${d}/${f}`, 'utf8').matchAll(/"url":\s*"([^"]+)"/g)) urls.add(m[1]);
  const queue = [...urls].filter((u) => !(u in have));
  console.log(`${urls.size} links, ${queue.length} to look at`);
  const host = (u: string) => { try { return new URL(u).host; } catch { return ''; } }, busy = new Map<string, number>();
  const one = async (u: string) => {
    // at most one request a second to any one site
    const h = host(u), at = Math.max(Date.now(), busy.get(h) ?? 0);
    busy.set(h, at + 1000);
    await new Promise((r) => setTimeout(r, at - Date.now()));
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA, Accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
      if (!r.ok || !r.body) return '';
      // the tags live in <head>: 400 kB is plenty
      let html = '';
      const dec = new TextDecoder();
      for await (const chunk of r.body as unknown as AsyncIterable<Uint8Array>) { html += dec.decode(chunk, { stream: true }); if (html.length > 400000 || /<\/head>/i.test(html)) break; }
      for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
        if (!/(?:property|name)\s*=\s*["']?(?:og:image(?::secure_url|:url)?|twitter:image(?::src)?)["'\s]/i.test(tag[0])) continue;
        const c = tag[0].match(/content\s*=\s*"([^"]*)"/i)?.[1] ?? tag[0].match(/content\s*=\s*'([^']*)'/i)?.[1];
        if (!c) continue;
        const img = new URL(c.replace(/&amp;|&#0?38;/g, '&').replace(/&#x2F;/gi, '/'), r.url);
        if (img.protocol === 'http:') img.protocol = 'https:';
        if (img.protocol === 'https:' && img.href.length < 900 && !/placeholder/i.test(img.pathname)) return (await weight(img.href)) > HEAVY ? '' : img.href;
      }
    } catch { /* unreachable or too slow: no picture */ }
    return '';
  };
  let done = 0;
  await Promise.all(Array.from({ length: 12 }, async () => { for (let u = queue.pop(); u; u = queue.pop()) { have[u] = await one(u); if (++done % 100 === 0) console.log(`  ${done}`); } }));
  mkdirSync('data', { recursive: true });
  writeFileSync(IMAGES, JSON.stringify(have, null, 1));
  console.log(`${Object.values(have).filter(Boolean).length} of ${Object.keys(have).length} links have a picture`);
}
if (process.argv[1]?.endsWith('enrich.ts')) { await businesses(); await images(); }
