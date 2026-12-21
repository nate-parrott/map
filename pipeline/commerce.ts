// Shops: which streets are lined with them, and which ones get a place of their own on the map.
import { existsSync, readFileSync } from 'node:fs';
import { latToY, lonToX } from '../src/shared/geo.ts';
import type { VenueKind } from '../src/shared/format.ts';
import { isStreet, shopping } from '../src/shared/style.ts';
import { pinFor } from '../src/shared/trades.ts';
import { type Business as Raw, BUSINESSES } from './enrich.ts';
import type { Line, Pt } from './osm.ts';
import { CONTENT } from './city.ts';
import { hash2, RoadIndex } from './placement.ts';

export type Piece = { a: Pt; b: Pt; cls: number; name: string; oneway: boolean; shops: number };
export type Business = { name: string; kind: string; detail: string; x: number; y: number; website: string; address: string; trade: VenueKind };

const NOT_SHOPS = /^(hotel|garden|library|post_office|attraction|zoo|aquarium|studio|sports_centre|bicycle_rental|vacant|storage_rental|bank|doctors|dentist|clinic|fuel|car_wash)$/;
/** what the basemap names that nobody would look for */
export const SKIP = /^(crossing|tree|stop|bench|traffic_signals|street_lamp|bus_stop|bicycle|waste|navigationaid|switch|subway_entrance|post_box|parking|platform|information|vending|motorway|level_crossing|railway|memorial|residential|pitch|buffer|atm|toilets|station|signal|holding|give_way|entrance|construction|vacant)/;
/** what the Overpass extract may not have, and the basemap does */
const CARE = /^(doctors|dentist|clinic|fuel|car_wash)$/;
/** Every named business: Overpass when `npm run enrich` has been run, otherwise the basemap's places. */
export function loadBusinesses(pois: { name: string; kind: string; detail: string; x: number; y: number }[]): Business[] {
  const raw: Omit<Business, 'trade'>[] = existsSync(BUSINESSES)
    ? [...(JSON.parse(readFileSync(BUSINESSES, 'utf8')) as Raw[]).map(({ lon, lat, ...b }) => ({ ...b, x: lonToX(lon), y: latToY(lat) })), ...pois.filter((p) => CARE.test(p.kind)).map((p) => ({ ...p, website: '', address: '' }))]
    : pois.filter((p) => !SKIP.test(p.kind)).map((p) => ({ ...p, website: '', address: '' }));
  const seen = new Set<string>(), out: Business[] = [];
  for (const b of raw) {
    const k = `${b.name.toLowerCase()}:${Math.round(b.x * 1.2e6)}:${Math.round(b.y * 1.2e6)}`; // ~25 m
    if (seen.has(k) || b.kind === 'vacant') continue;
    seen.add(k);
    out.push({ ...b, trade: pinFor(b.kind, b.detail, b.name) });
  }
  return out;
}
/** Stable across bakes: the same shop keeps its id, so marks survive. */
export const businessId = (b: { name: string; x: number; y: number }) => {
  let h = 2166136261;
  for (const c of `${b.name}|${Math.round(b.x * 4e6)}|${Math.round(b.y * 4e6)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return `p-${(h >>> 0).toString(36)}`;
};

/**
 * Marks street pieces as shopping streets: at least `STRONG` shops per 100 m on the same street
 * nearby, plus quieter stretches that continue one. OSM lists few shops in some parts of the city,
 * so shopping-streets.json in content/ names well-known ones too: [street, lon, lat, metres around].
 * Returns an index of just those pieces.
 */
export function findShopping(pieces: Piece[], businesses: Business[], m: number): { index: RoadIndex; lengths: Map<string, number> } {
  const STRONG = 6, WEAK = 3.2, WINDOW = 150 * m, cell = 160 * m;
  const key = (x: number, y: number) => Math.floor(y / cell) * 8388608 + Math.floor(x / cell);
  const grid = new Map<number, Piece[]>(), mid = (p: Piece): Pt => [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2];
  for (const p of pieces) { const c = mid(p), k = key(c[0], c[1]), a = grid.get(k); if (a) a.push(p); else grid.set(k, [p]); }
  const around = function* (x: number, y: number) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) yield* grid.get(key(x + i * cell, y + j * cell)) ?? []; };
  for (const b of businesses) {
    if (NOT_SHOPS.test(b.kind)) continue;
    let best: Piece | null = null, bd = 38 * m;
    for (const p of around(b.x, b.y)) {
      const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], l2 = dx * dx + dy * dy || 1e-30, t = Math.max(0, Math.min(1, ((b.x - p.a[0]) * dx + (b.y - p.a[1]) * dy) / l2)), d = Math.hypot(p.a[0] + dx * t - b.x, p.a[1] + dy * t - b.y);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) best.shops++;
  }
  const near = (p: Piece) => { const c = mid(p); return [...around(c[0], c[1])].filter((q) => q.name === p.name && Math.hypot(mid(q)[0] - c[0], mid(q)[1] - c[1]) < WINDOW); };
  const density = new Map<Piece, number>(), on = new Set<Piece>();
  for (const p of pieces) if (p.name) { const n = near(p).reduce((s, q) => s + q.shops, 0); if (n >= 6) density.set(p, n / 3); }
  for (const [p, d] of density) if (d >= STRONG) on.add(p);
  const told = new Map<string, { x: number; y: number; r: number }[]>();
  for (const [name, lon, lat, r] of JSON.parse(readFileSync(`${CONTENT}/shopping-streets.json`, 'utf8')) as [string, number, number, number][]) { const t = { x: lonToX(lon), y: latToY(lat), r: r * m }, a = told.get(name); if (a) a.push(t); else told.set(name, [t]); }
  for (const p of pieces) if (told.get(p.name)?.some((t) => Math.hypot(mid(p)[0] - t.x, mid(p)[1] - t.y) < t.r)) on.add(p);
  let edge = [...on];
  while (edge.length) { const next: Piece[] = []; for (const p of edge) for (const q of near(p)) if (!on.has(q) && (density.get(q) ?? 0) >= WEAK) { on.add(q); next.push(q); } edge = next; }
  // one busy corner is not a shopping street
  const index = new RoadIndex(60 * m), lengths = new Map<string, number>();
  const len = (p: Piece) => Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]) / m;
  for (const p of on) {
    if (near(p).filter((q) => on.has(q)).reduce((s, q) => s + len(q), 0) < 170) continue;
    p.cls = shopping(p.cls);
    index.add(p.a, p.b, p.cls);
    lengths.set(p.name, (lengths.get(p.name) ?? 0) + len(p));
  }
  return { index, lengths };
}

/** Splits a tile's streets where they enter and leave a shopping stretch. */
export function markShopping(lines: Line[], toWorld: (p: Pt) => Pt, index: RoadIndex, m: number, slack: number): Line[] {
  const out: Line[] = [];
  for (const l of lines) {
    if (!isStreet(l.cls) || l.bridge) { out.push(l); continue; }
    // sample every ~35 m
    const pts: Pt[] = [l.pts[0]], on: boolean[] = [];
    for (let i = 0; i + 1 < l.pts.length; i++) {
      const a = l.pts[i], b = l.pts[i + 1], A = toWorld(a), B = toWorld(b), L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / (L || 1), uy = (B[1] - A[1]) / (L || 1), n = Math.max(1, Math.ceil(L / (35 * m)));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, r = index.nearest(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, (x, y) => Math.abs(x * ux + y * uy) > 0.93);
        on.push(!!r && r.d < slack * m);
        pts.push([a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n]);
      }
    }
    if (!on.includes(true)) { out.push(l); continue; }
    const dist = [0];
    for (let i = 0; i < on.length; i++) { const A = toWorld(pts[i]), B = toWorld(pts[i + 1]); dist.push(dist[i] + Math.hypot(B[0] - A[0], B[1] - A[1]) / m); }
    const flip = (value: boolean, limit: number) => { for (let i = 0; i < on.length;) { let j = i; while (j < on.length && on[j] === on[i]) j++; if (on[i] === value && i > 0 && j < on.length && dist[j] - dist[i] < limit) on.fill(!value, i, j); i = j; } };
    flip(false, 160); flip(true, 60);
    for (let i = 0; i < on.length;) {
      let j = i;
      while (j < on.length && on[j] === on[i]) j++;
      out.push({ ...l, cls: on[i] ? shopping(l.cls) : l.cls, pts: pts.slice(i, j + 1) });
      i = j;
    }
  }
  return out;
}

const WEIGHT: Partial<Record<VenueKind, number>> = { books: 1.2, cinema: 1.4, theater: 1.4, museum: 1.4, music: 1.2, gallery: 0.8, restaurant: 0.6, pizza: 0.8, coffee: 0.8, bakery: 0.8, bagel: 0.9, icecream: 0.8, bar: 0.6, beer: 0.8, market: 0.5, taco: 0.6, noodles: 0.6, dumpling: 0.6, curry: 0.6, slice: 0.8, bodega: 0.5, boba: 0.8, donut: 0.8, florist: 0.7, liquor: 0.45, bikes: 0.6, pets: 0.5, barber: 0.5, hotel: 0.5, laundry: 0.35, salon: 0.2, clothes: 0.35, bank: 0.1, phones: 0.1, doctor: 0.3, dentist: 0.3, shop: 0 };
export const interest = (b: Business) => (WEIGHT[b.trade] ?? 0.4) + (b.website ? 0.5 : 0) + hash2(b.x, b.y) * 1.1 + (/\b(citibank|chase|dunkin|starbucks|mcdonald|subway|duane|walgreens|cvs|rite aid|t-mobile|verizon|at&t|metro by|7-eleven|popeyes|domino)/i.test(b.name) ? -1.2 : 0);
