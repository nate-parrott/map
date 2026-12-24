// Which tiles to bake. Overview levels cover a rectangle around the city; street levels follow
// the city's outline plus a margin: New York's boroughs (NYC Planning, via fetch.ts), or failing
// that the rectangle of its detailed area.
//
// Every level is made of complete sibling groups: a tile refines into all four children or none,
// so the renderer never has to clip a parent around a partial set of children.
import { readFileSync } from 'node:fs';
import { EARTH_CIRCUMFERENCE, latToY, lonToX } from '../src/shared/geo.ts';
import { MAX_LEVEL, MIN_LEVEL, type TileId } from '../src/shared/region.ts';
import { CITY, DATA, ERA, worldBox } from './city.ts';
import { CLOSE, WIDE } from './era/places.ts';
import { villageClose, villageWide } from './era/villages.ts';
import type { Pt } from './osm.ts';
import { Grid } from './raster.ts';

const M = 1 / (EARTH_CIRCUMFERENCE * Math.cos((CITY.center.lat * Math.PI) / 180)); // one metre, world units
export const OUTLINE = CITY.id === 'nyc' ? `${DATA}/boroughs.geojson` : null;
/** how far past the shoreline / city line street detail reaches, and the overview levels */
const MARGIN = 220 * M, AROUND: Record<number, number> = { 12: 9000 * M, 13: 2500 * M };

const AREA = OUTLINE ? worldBox({ west: -74.2557, south: 40.4961, east: -73.7, north: 40.9156 }) : worldBox(CITY.detail);
let land: Grid | null = null;
function outline(file: string): Grid {
  if (land) return land;
  const pad = 2000 * M, size = Math.max(AREA.x1 - AREA.x0, AREA.y1 - AREA.y0) + pad * 2;
  land = new Grid(AREA.x0 - pad, AREA.y0 - pad, size, 3072);
  const g = JSON.parse(readFileSync(file, 'utf8')) as { features: { geometry: { coordinates: [number, number][][][] } }[] };
  for (const f of g.features) for (const poly of f.geometry.coordinates) land.poly(poly.map((r) => r.map(([lon, lat]) => [lonToX(lon), latToY(lat)] as Pt)), 1);
  return land;
}
/** `npm run bake -- near hold [lat,lon]`: only the streets around the centre (or that place), for quick looks at a change. */
const [nearLat, nearLon] = process.argv.find((a) => /^[\d.]+,-?[\d.]+$/.test(a))?.split(',').map(Number) ?? [CITY.center.lat, CITY.center.lon];
const NEAR = process.argv.includes('near') ? { x: lonToX(nearLon), y: latToY(nearLat), r: 2600 * M } : null;
/** Is any of the city within `margin` of this rectangle? */
function touches(x0: number, y0: number, x1: number, y1: number, margin: number) {
  if (NEAR && (x0 > NEAR.x + NEAR.r || x1 < NEAR.x - NEAR.r || y0 > NEAR.y + NEAR.r || y1 < NEAR.y - NEAR.r)) return false;
  if (!OUTLINE) return x0 <= AREA.x1 + margin && x1 >= AREA.x0 - margin && y0 <= AREA.y1 + margin && y1 >= AREA.y0 - margin;
  const g = outline(OUTLINE), c = (v: number) => Math.max(0, Math.min(g.n - 1, Math.floor(v)));
  const i0 = c(g.ix(x0 - margin)), i1 = c(g.ix(x1 + margin)), j0 = c(g.iy(y0 - margin)), j1 = c(g.iy(y1 + margin));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (g.data[j * g.n + i]) return true;
  return false;
}
export const inCity = (x: number, y: number, margin = 0) => touches(x, y, x, y, margin);

export function levelTiles(): Map<number, TileId[]> {
  const out = new Map<number, TileId[]>(), n = 2 ** MIN_LEVEL, first: TileId[] = [];
  // two tiles of surroundings on every side: the camera keeps 1.7 of them between it and the edge
  for (let y = Math.floor(AREA.y0 * n) - 2; y <= Math.floor(AREA.y1 * n) + 2; y++) for (let x = Math.floor(AREA.x0 * n) - 2; x <= Math.floor(AREA.x1 * n) + 2; x++) first.push({ z: MIN_LEVEL, x, y });
  out.set(MIN_LEVEL, first);
  for (let z = MIN_LEVEL + 1; z <= MAX_LEVEL; z++) {
    const k = 1 / 2 ** (z - 1), tiles: TileId[] = [];
    for (const p of out.get(z - 1)!) {
      const [x0, y0, x1, y1] = [p.x * k, p.y * k, (p.x + 1) * k, (p.y + 1) * k], a = AROUND[z];
      // an earlier year is drawn finer only around the harbour, and has streets close up only where it had a town
      const wanted = ERA && z > 12 ? (z > 14 ? [...CLOSE[ERA.id], ...villageClose] : [WIDE, ...villageWide]).some((b) => { const q = worldBox(b), r = NEAR; return x0 < q.x1 && x1 > q.x0 && y0 < q.y1 && y1 > q.y0 && (!r || (x0 < r.x + r.r && x1 > r.x - r.r && y0 < r.y + r.r && y1 > r.y - r.r)); }) : a ? x0 < AREA.x1 + a && x1 > AREA.x0 - a && y0 < AREA.y1 + a && y1 > AREA.y0 - a : touches(x0, y0, x1, y1, MARGIN);
      if (wanted) for (let i = 0; i < 4; i++) tiles.push({ z, x: p.x * 2 + (i & 1), y: p.y * 2 + (i >> 1) });
    }
    out.set(z, tiles);
  }
  return out;
}
/** z15 tiles read for buildings, streets and places. */
export function detailTiles(): TileId[] {
  const n = 2 ** 15, out: TileId[] = [];
  for (let y = Math.floor(latToY(CITY.detail.north) * n); y <= Math.floor(latToY(CITY.detail.south) * n); y++)
    for (let x = Math.floor(lonToX(CITY.detail.west) * n); x <= Math.floor(lonToX(CITY.detail.east) * n); x++) out.push({ z: 15, x, y });
  return out;
}
