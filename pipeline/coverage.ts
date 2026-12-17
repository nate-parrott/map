// City bounds and complete tile sibling groups.
import { EARTH_CIRCUMFERENCE, latToY, lonToX } from '../src/shared/geo.ts';
import { CENTER, DETAIL_BBOX, MAX_LEVEL, MIN_LEVEL, type TileId } from '../src/shared/region.ts';
const M = 1 / (EARTH_CIRCUMFERENCE * Math.cos((CENTER.lat * Math.PI) / 180)); // one metre, world units
const MARGIN = 220 * M, AROUND: Record<number, number> = { 12: 9000 * M, 13: 2500 * M };

const CITY = { x0: lonToX(DETAIL_BBOX.west), x1: lonToX(DETAIL_BBOX.east), y0: latToY(DETAIL_BBOX.north), y1: latToY(DETAIL_BBOX.south) };
/** `npm run bake -- near`: only the streets around the centre, for quick looks at a change. */
const NEAR = process.argv.includes('near') ? { x: lonToX(CENTER.lon), y: latToY(CENTER.lat), r: 2600 * M } : null;
/** Is any of the city within `margin` of this rectangle? */
function touches(x0: number, y0: number, x1: number, y1: number, margin: number) {
  if (NEAR && (x0 > NEAR.x + NEAR.r || x1 < NEAR.x - NEAR.r || y0 > NEAR.y + NEAR.r || y1 < NEAR.y - NEAR.r)) return false;
  return x0 <= CITY.x1 + margin && x1 >= CITY.x0 - margin && y0 <= CITY.y1 + margin && y1 >= CITY.y0 - margin;
}
export const inCity = (x: number, y: number, margin = 0) => touches(x, y, x, y, margin);

export function levelTiles(): Map<number, TileId[]> {
  const out = new Map<number, TileId[]>(), n = 2 ** MIN_LEVEL, first: TileId[] = [];
  // two tiles of surroundings on every side: the camera keeps 1.7 of them between it and the edge
  for (let y = Math.floor(CITY.y0 * n) - 2; y <= Math.floor(CITY.y1 * n) + 2; y++) for (let x = Math.floor(CITY.x0 * n) - 2; x <= Math.floor(CITY.x1 * n) + 2; x++) first.push({ z: MIN_LEVEL, x, y });
  out.set(MIN_LEVEL, first);
  for (let z = MIN_LEVEL + 1; z <= MAX_LEVEL; z++) {
    const k = 1 / 2 ** (z - 1), tiles: TileId[] = [];
    for (const p of out.get(z - 1)!) {
      const [x0, y0, x1, y1] = [p.x * k, p.y * k, (p.x + 1) * k, (p.y + 1) * k], a = AROUND[z];
      const wanted = a ? x0 < CITY.x1 + a && x1 > CITY.x0 - a && y0 < CITY.y1 + a && y1 > CITY.y0 - a : touches(x0, y0, x1, y1, MARGIN);
      if (wanted) for (let i = 0; i < 4; i++) tiles.push({ z, x: p.x * 2 + (i & 1), y: p.y * 2 + (i >> 1) });
    }
    out.set(z, tiles);
  }
  return out;
}
/** z15 tiles read for buildings, streets and places. */
export function detailTiles(): TileId[] {
  const n = 2 ** 15, out: TileId[] = [];
  for (let y = Math.floor(latToY(DETAIL_BBOX.north) * n); y <= Math.floor(latToY(DETAIL_BBOX.south) * n); y++)
    for (let x = Math.floor(lonToX(DETAIL_BBOX.west) * n); x <= Math.floor(lonToX(DETAIL_BBOX.east) * n); x++) out.push({ z: 15, x, y });
  return out;
}
