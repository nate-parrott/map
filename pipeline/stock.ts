// New York's building stock: what kind of building stands where, from the city's record of every tax lot
// (PLUTO: class, year, attached or not). Cities and places without one go by size alone (`makeBuilding`).
import { existsSync, readFileSync } from 'node:fs';
import { latToY, lonToX } from '../src/shared/geo.ts';
import { isShopping } from '../src/shared/style.ts';
import type { Building } from './placement.ts';

export const LOTS = 'data/nyc/lots.csv';
/** What the city knows about the lot a building stands on. */
export type Lot = {
  /** building class: A one family, B two, C walk-ups, D elevator, R condos, S shops below, L lofts, E F G industry, O offices, H hotels … */
  cls: string;
  /** 0 = unknown */
  year: number;
  /** 1 detached, 2 semi-detached, 3 attached */
  side: number;
  /** public housing */
  nycha: boolean;
  /** share of the houses around it that are wooden, and of the buildings around it that are lofts and factories */
  frame: number; works: number;
};
type Rgb = [number, number, number];
/** `rows`: storeys the model has parts hung at */
export type Dress = { proto: string; tints: Rgb[]; rows?: number; cols?: number };

const hex = (h: string): Rgb => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const T = {
  siding: ['#f6edda', '#f3dfb4', '#cfdde0', '#e7d7c3', '#c5d6c4', '#f2e6d2', '#e3c7b2', '#b9cbd6'],
  painted: ['#7fa7a3', '#d9b65f', '#b9c9d3', '#c97f66', '#a9bb97', '#e2d3b5', '#8aa0b8', '#cf9f8d'],
  porch: ['#e7cf9f', '#a9bfa9', '#c9d5dc', '#d7a58c', '#efe2c6', '#b7a7c0'],
  brown: ['#a8654a', '#9a5a44', '#b9775a', '#8f5a48', '#c08a68', '#a56d52', '#b4624c'],
  lime: ['#dec9a6', '#e6d6b8', '#d3b994', '#cfa988'],
  redBrick: ['#b0604a', '#9f5647', '#bd7257', '#965144', '#b4705a'],
  paleBrick: ['#e3c692', '#d9b27c', '#e9d3a6', '#cf9f70', '#dcbd8c'],
  apartment: ['#c98863', '#b96a4e', '#d9a878', '#a85c46', '#e0bf92', '#c47a58', '#cda27a'],
  tan: ['#ead3a4', '#e0bf8c', '#edddba', '#d9b488'],
  white: ['#efeae0', '#e6e4dc', '#dfe3e2', '#eadfcd'],
  postwar: ['#bd7259', '#b06853', '#cb8a70', '#d5a88a', '#c98f73'],
  nycha: ['#a9614a', '#b56e54', '#9c5a48', '#bd7f63'],
  modern: ['#8d959b', '#c9c0b2', '#5f6871', '#b3563f', '#e2ddd2', '#a08c76', '#737d86', '#cf9a5c'],
  glass: ['#a9c9d3', '#9fbccb', '#b9d3d4', '#8fb0c4', '#c3d2d6'],
  iron: ['#ece4d4', '#dfd3bd', '#d8dcd8', '#e6cfb2', '#c9cfc6'],
  loft: ['#c0755a', '#d8c7aa', '#b9694f', '#cdb79a', '#e0d5c0', '#a96350'],
  works: ['#c4775b', '#d9b48e', '#b06a54', '#a9b4ae', '#d6c4a8', '#b9a596'],
  stone: ['#e9d7b4', '#dcc29b', '#d8ac8a', '#eadfca', '#cfa07c'],
};
const TINT = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v.map(hex)])) as Record<keyof typeof T, Rgb[]>;

type Placed = Lot & { x: number; y: number; r: number };
const letters = (l: string, set: string) => set.includes(l[0]);

/** Gives every building the lot it stands on, and evens out which ones come first so that each area shows its true mix. */
export function survey(buildings: Building[], mpw: number) {
  if (!existsSync(LOTS)) throw new Error(`${LOTS} is missing: run npm run fetch`);
  const cell = 100 / mpw, key = (i: number, j: number) => i * 4194304 + j, grid = new Map<number, Placed[]>();
  const wide = 400 / mpw, around = new Map<number, { frame: number; brick: number; works: number; all: number }>();
  const lots: Placed[] = [];
  for (const line of readFileSync(LOTS, 'utf8').split('\n').slice(1)) {
    const [lat, lon, area, cls, year, , , side, nycha] = line.replaceAll('"', '').split(',');
    if (!cls || letters(cls, 'VQTUZY')) continue; // vacant land, parks, streets
    const x = lonToX(+lon), y = latToY(+lat), r = Math.sqrt(Math.max(400, +area) * 0.0929 / Math.PI);
    const l: Placed = { x, y, r, cls, year: +year, side: +side, nycha: nycha === 'true', frame: 0, works: 0 };
    lots.push(l);
    const reach = Math.min(2 * r, 400) / mpw;
    for (let j = Math.floor((y - reach) / cell); j <= Math.floor((y + reach) / cell); j++) for (let i = Math.floor((x - reach) / cell); i <= Math.floor((x + reach) / cell); i++) {
      const k = key(i, j), a = grid.get(k); if (a) a.push(l); else grid.set(k, [l]);
    }
    const k = key(Math.floor(x / wide), Math.floor(y / wide)); let n = around.get(k);
    if (!n) around.set(k, (n = { frame: 0, brick: 0, works: 0, all: 0 }));
    n.all++; if (cls === 'B2') n.frame++; if (cls === 'B1') n.brick++; if (letters(cls, 'LEF')) n.works++;
  }
  for (const l of lots) { const n = around.get(key(Math.floor(l.x / wide), Math.floor(l.y / wide)))!; l.frame = n.frame + n.brick > 4 ? n.frame / (n.frame + n.brick) : 0.4; l.works = n.works / n.all; }

  let found = 0;
  const strata = new Map<string, Building[]>();
  for (const b of buildings) {
    // The smallest lot whose middle is about here; failing that (deep plots, odd ones) the nearest for its size.
    let best: Placed | null = null, inside = false, near = 2;
    for (const l of grid.get(key(Math.floor(b.x / cell), Math.floor(b.y / cell))) ?? []) {
      const d = (Math.hypot(l.x - b.x, l.y - b.y) * mpw) / l.r;
      if (d < 0.85) { if (!inside || l.r < best!.r) best = l; inside = true; } else if (!inside && d < near) { near = d; best = l; }
    }
    if (best) { b.lot = best; found++; }
    const c = best?.cls ?? '', k = `${Math.floor((b.x * mpw) / 500)},${Math.floor((b.y * mpw) / 500)},${letters(c || ' ', 'AB') ? 'home' + best!.side : c[0]},${era(best?.year ?? 0)}`, s = strata.get(k);
    if (s) s.push(b); else strata.set(k, [b]);
  }
  // Left to chance, a dozen buildings standing for a whole neighbourhood come out lopsided. Dealt out kind by
  // kind, any share of them holds each kind in proportion.
  for (const s of strata.values()) { const u = s[0].rank; s.sort((a, b) => a.rank - b.rank).forEach((b, i) => (b.rank = (i + (i ? b.rank : u)) / s.length)); }
  return found;
}
/** before the war, after it, and since the nineties */
const era = (year: number) => (year >= 1995 ? 2 : year >= 1946 ? 1 : 0);

const ironDistrict = (b: Building) => b.x > lonToX(-74.0125) && b.x < lonToX(-73.9915) && b.y > latToY(40.7305) && b.y < latToY(40.7125); // SoHo, Tribeca, NoHo
const village = (b: Building) => b.x > lonToX(-74.0105) && b.x < lonToX(-73.996) && b.y > latToY(40.742) && b.y < latToY(40.7265);

/** Which model a building wears; null where its size says as much as its lot. `r`, `q`, `hood`: 0..1, the last one shared by neighbours. */
export function dress(b: Building, r: number, q: number, hood: number): Dress | null {
  const lot = b.lot;
  if (!lot) return null;
  const { cls, year } = lot, h = b.h, a = b.area, front = b.w, when = era(year), shop = isShopping(b.cls!) || /^(S|C7|D6|D7|K4)/.test(cls);
  const is = (proto: string, tints: Rgb[], more: Partial<Dress> = {}): Dress => ({ proto, tints, ...more });
  const some = (...ps: string[]) => ps[Math.min(ps.length - 1, Math.floor(q * ps.length))];
  const frameHouse = () => is(['houseRed', 'houseBlue', 'houseBrown'][Math.floor(((r + hood) / 2) * 2.999)], TINT.siding);
  const semi = () => is(year < 1936 + r * 34 ? some('twin', 'twinBlue') : 'semi', q < 0.62 ? (hood < 0.5 ? TINT.postwar : TINT.brown) : TINT.paleBrick);
  const row = (): Dress => {
    if (when) return semi();
    if (shop) return is(`shopRow${1 + Math.floor(r * 3)}`, q < lot.frame * 0.6 ? TINT.painted : TINT.brown);
    if (cls === 'B2' || r < lot.frame * 0.8 - 0.12) return is('woodRow', TINT.painted);
    if ((year && year <= 1870) || (village(b) && q < 0.5)) return is('federal', TINT.redBrick);
    if (year > 1905 && year < 1946 && r < 0.75) return is('rowBrick', hood < 0.7 ? TINT.paleBrick : TINT.redBrick);
    return q < 0.22 + hood * 0.3 ? is('bay', hood < 0.5 ? TINT.lime : TINT.brown) : is('brownstone', TINT.brown);
  };
  const castIron = () => is(isShopping(b.cls!) ? 'castIronShop' : 'castIron', TINT.iron, { rows: 5, cols: 4 });
  const works = (): Dress => {
    if (h >= 50) return is('stoneTower', TINT.stone);
    return is(isShopping(b.cls!) ? 'loftShop' : 'loft', TINT.loft);
  };

  if (ironDistrict(b) && year < 1916 && h >= 13 && h < 36 && a > 150 && letters(cls, 'LEFDRKO')) return front < 32 ? castIron() : is(isShopping(b.cls!) ? 'loftShop' : 'loft', TINT.iron);
  if (letters(cls, 'AB') && h < 14 && a < 600) {
    const one = cls[0] === 'A', grand = cls === 'A3' || cls === 'A7' || a > 190;
    if (lot.side === 3 || cls === 'A4') return row();
    if (lot.side === 2) return year >= 1936 ? semi() : cls === 'B2' || r < lot.frame ? frameHouse() : is('rowBrick', TINT.paleBrick);
    if (/^A[268]/.test(cls)) return year < 1946 && h < 7.5 ? is('bungalow', TINT.siding) : is(some('cape', 'capeRed'), TINT.siding);
    if (cls === 'A0') return is(some('cape', 'capeRed'), r < 0.3 ? TINT.redBrick : TINT.siding);
    const colonial = () => is(some('colonial', 'colonialGreen'), r < 0.25 ? TINT.redBrick : TINT.siding);
    if (year < 1920) return a > 88 && r < (grand ? 0.9 : 0.5) ? is(['victorian', 'victorianRed', 'victorianBlue'][Math.floor(q * 2.999)], TINT.porch) : frameHouse();
    if (year < 1946) return r < (one ? (grand ? 0.65 : 0.42) : 0.12) ? is('tudor', q < 0.6 ? TINT.redBrick : TINT.paleBrick) : r < (one ? (grand ? 1 : 0.68) : 0.25) ? colonial() : frameHouse();
    if (!one) return r < 0.55 ? semi() : r < 0.8 ? colonial() : frameHouse();
    return grand || r < 0.55 ? colonial() : r < 0.88 ? is(some('cape', 'capeRed'), TINT.siding) : frameHouse();
  }
  if (lot.nycha) {
    if (h < 13) return is('gardenApts', TINT.nycha);
    return h >= 20 && a > 380 && Math.max(b.w, b.d) < 1.7 * Math.min(b.w, b.d) ? is('projects', TINT.nycha) : is('slabTower', TINT.nycha);
  }
  if (letters(cls, 'ABCDRS')) {
    if (/^D[02]/.test(cls)) return works();
    if (when === 2) {
      if (h >= 42) return is('condoTower', TINT.glass, { rows: 16 });
      if (a > 520 || front > 19) return h < 9.5 ? null : is('condo', TINT.modern);
      return h < 11.5 && a < 260 ? row() : is(shop ? 'infillShop' : 'infill', TINT.modern, { rows: 5 });
    }
    if (when === 1) {
      if (h >= 14) return front >= 14 ? is('whiteBrick', h > 24 && r < 0.6 ? TINT.white : TINT.postwar, { rows: 12 }) : null;
      return front >= 16 && !shop ? is('gardenApts', TINT.postwar) : a < 260 ? row() : null;
    }
    // before 1946
    if (lot.works > 0.16 && a > 260 && h > 11 && letters(cls, 'DRCO')) return works();
    if (h >= 29) return is('prewarTower', r < 0.7 ? TINT.apartment : TINT.lime);
    if (h >= 13 && (a > 640 || front > 25)) return year >= 1928 && !shop && r < 0.6 ? is('deco', TINT.tan, { rows: 6 }) : is(shop ? 'prewarShop' : 'prewar', TINT.apartment);
    if (h >= 13.5) return front < 13 ? is(shop ? `tenementShop${1 + Math.floor(r * 2)}` : 'tenement', q < 0.45 ? TINT.redBrick : q < 0.7 ? TINT.brown : TINT.paleBrick, { rows: 6 }) : is(shop ? 'walkupShop' : 'walkup', TINT.apartment);
    if (a < 330) return row();
    return h > 10.5 && front > 13 ? is(shop ? 'walkupShop' : 'walkup', TINT.apartment) : null;
  }
  if (letters(cls, 'LEFG')) {
    if (letters(cls, 'G') && h >= 11) return null; // parking garages
    if (h >= 11 && a > 180) return works();
    if (h >= 11) return null;
    if (a > 1400 && year >= 1975) return is('depot', TINT.white);
    if (a < 520) return is(some('workshop', 'workshopBlue'), TINT.works);
    return is(r < 0.38 ? 'factory' : 'warehouse', TINT.works);
  }
  if (letters(cls, 'OH')) {
    if (h >= 30 && year >= 1950) return cls[0] === 'H' && r < 0.5 ? is('condoTower', TINT.glass, { rows: 16 }) : is('glassTower', TINT.glass);
    if (h >= 36) return cls[0] === 'H' && r < 0.6 ? is('prewarTower', TINT.apartment) : is('stoneTower', TINT.stone);
    if (when === 2 && h >= 12) return a > 520 ? is('condo', TINT.modern) : is('infill', TINT.modern, { rows: 5 });
  }
  return null;
}
