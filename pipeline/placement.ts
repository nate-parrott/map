// Nested, collision-free placement of representative objects.
//
// Every object has a continuous `birth` zoom. Walking zoom upward in quarter steps,
// we keep everything already placed (objects shrink in world terms as you zoom, so
// there is always room) and add candidates that now fit between roads, water,
// landmarks and each other at their *exaggerated* size. Tiles then hold a strict
// superset of their parent's objects: no popping and no overlaps at any zoom.
import { trackAt } from './era/index.ts';
import { drawnFront, buildingGap, isShopping, isStreet, buildingSize, effectiveMeters, fillKind, landmarkUnit, leafZoom, lineClass, lineWidth, lotUnit, pinUnit, REAL, snug, stops, venueUnit } from '../src/shared/style.ts';
import { TILE_PX } from '../src/shared/geo.ts';
import { MAX_LEVEL, type TileId } from '../src/shared/region.ts';
import { ERA, TUNE } from './city.ts';
import { protoIndex, sized } from './models/prototypes.ts';
import { Grid } from './raster.ts';
import type { Line, Pt, SourceTile } from './osm.ts';
import type { Mooring } from '../src/shared/format.ts';
import { beyondWide, byHomes, offVillage } from './era/index.ts';
import { dress, type Lot } from './stock.ts';
import { Sights, usualLean } from './sights.ts';
import type { TransitLine } from './transit.ts';

export type Instance = {
  x: number; y: number; rot: number; birth: number; proto: number;
  w: number; d: number; h: number; scale: number;
  tint: [number, number, number]; cols: number; colsD: number; rows: number; seed: number;
  /** footprint radius for props, in detail metres */
  r: number;
  /** vertex animation: whole part = kind (see model_vertex.wgsl), fraction = phase */
  anim: number;
  /** share of its size it stands at until there is room, and whether that is in the wide views (see `snug`) */
  fit?: number; early?: boolean;
};
/** Stations and venues: tall, narrow, and never built over. */
export type PlacedPin = { x: number; y: number; birth: number; rot: number; /** stands behind its point, like a building */ back: boolean; /** a filling station's lot: ground of its own */ lot?: boolean; /** from street zoom on it is a sign on the building it is in, and takes no ground */ hosted?: boolean };
/** a model picked by hand */
export type Wear = { proto: string; tints: [number, number, number][] };
export type Building = { wear?: Wear; x: number; y: number; ax: number; ay: number; w: number; d: number; h: number; area: number; pri: number; use: number; done: boolean; rank: number; notable: boolean; /** zoom at which it first had to wait, or not to hide a landmark */ shy?: number; /** share of its height it stands at, for the same reason */ low?: number; /** on Times Square: wears lit signs */ signs?: boolean; /** how much likelier it is to stand than one in a row of brownstones: where buildings are few and large, each has to do more of the talking */ weight: number; /** 0..1: how much of the city around it is towers */ tall: number; /** set by `face`: class of the street it fronts, and the middle of that front */ cls?: number; fx?: number; fy?: number; /** a venue is in it, whose own little building stands here until street zoom */ hold?: boolean; /** businesses hang their signs on it, so it had better be there */ wanted?: boolean; /** how it stands on the map, once it does */ inst?: Instance; /** what the city's records say about it */ lot?: Lot };
export const USE = { none: 0, church: 1, temple: 2, school: 3, industrial: 4 };
export type PlacedLandmark = { x: number; y: number; rot: number; hw: number; hd: number; cx: number; cy: number; rank: number; scale: number; unitMeters: number; /** its top, in model units */ tall: number; birth: number; /** zoom at which it reaches full size */ full: number; span?: number; landmarkIndex: number };

export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Uncorrelated 0..1 hash of a position (quantised well below a metre). */
export const hash2 = (x: number, y: number) => {
  let h = Math.imul(Math.floor(x * 1.3e9) | 0, 0x9e3779b1) ^ Math.imul(Math.floor(y * 1.3e9) | 0, 0x85ebca77);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const hex = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const pick = <T>(a: readonly T[], t: number) => a[Math.min(a.length - 1, Math.floor(t * a.length))];

const TINTS = {
  pastel: ['#88b4b0', '#f3cb88', '#adc3df', '#e9a89e', '#d8b5cd', '#98b6a1', '#e9debd', '#85a5c4'].map(hex),
  row: ['#a8654a', '#bd7654', '#c98a66', '#9a624e', '#d6aa84', '#dec9a6', '#b95a45', '#b48562', '#d3ad8a', '#8f5f52'].map(hex),
  house: ['#f3dcb4', '#e9b79a', '#b9d3c4', '#f4e8cf', '#d9a98a', '#bcd0dc', '#f0cf9a', '#e6c3b0'].map(hex),
  brick: ['#c46a4c', '#d58d63', '#b9604a', '#e2b98c', '#cf7d5a', '#e9cfa2', '#a96350'].map(hex),
  stone: ['#e9d7b4', '#dcc29b', '#d8ac8a', '#eadfca', '#cfa07c'].map(hex),
  glass: ['#8fc6d6', '#9ed2cf', '#84b4d0', '#b3d8dc', '#7fa8c4'].map(hex),
  /** quiet greys and stone, so the signs do the shouting */
  square: ['#8f95a8', '#c4b49e', '#7a8398', '#d3c3a8', '#a3adba'].map(hex),
  ware: ['#c9785a', '#d9b48e', '#b9a596', '#c4927a', '#a9b4ae', '#d6c4a8'].map(hex),
  church: ['#b9735a', '#d9c3a0', '#a88876', '#e4d4b6', '#9c6a58'].map(hex),
  tree: ['#6fae4e', '#86bd55', '#5d9e4d', '#9cc65c', '#7db560', '#a9c95a'].map(hex),
  conifer: ['#4d8a56', '#5d9a5c', '#458054'].map(hex),
  umbrella: ['#e8463c', '#f2b23e', '#3f8fc5', '#f2799a', '#3fae9b'].map(hex),
  sail: ['#d5473c', '#2f6f9f', '#f6ead2', '#3f9d95'].map(hex),
};

// ------------------------------------------------------------------ road index
export class RoadIndex {
  private cells = new Map<number, number[]>();
  private seg: number[] = [];
  constructor(private cell: number) {}
  private k(x: number, y: number) { return Math.floor(x / this.cell) * 4194304 + Math.floor(y / this.cell); }
  add(a: Pt, b: Pt, cls: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (this.cell * 0.8)));
    for (let i = 0; i < n; i++) {
      const p: Pt = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], r: Pt = [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n];
      const id = this.seg.push(p[0], p[1], r[0], r[1], cls) - 5;
      const k = this.k((p[0] + r[0]) / 2, (p[1] + r[1]) / 2), c = this.cells.get(k);
      if (c) c.push(id); else this.cells.set(k, [id]);
    }
  }
  nearest(x: number, y: number, ok?: (ux: number, uy: number, cls: number) => boolean): { px: number; py: number; d: number; cls: number; ux: number; uy: number } | null {
    let best: { px: number; py: number; d: number; cls: number; ux: number; uy: number } | null = null;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++)
      for (const i of this.cells.get(this.k(x + ox * this.cell, y + oy * this.cell)) ?? []) {
        const s = this.seg, dx = s[i + 2] - s[i], dy = s[i + 3] - s[i + 1], l2 = dx * dx + dy * dy || 1e-30;
        const t = Math.max(0, Math.min(1, ((x - s[i]) * dx + (y - s[i + 1]) * dy) / l2));
        const px = s[i] + dx * t, py = s[i + 1] + dy * t, d = Math.hypot(px - x, py - y);
        if (!best || d < best.d) { const l = Math.sqrt(l2); if (ok && !ok(dx / l, dy / l, s[i + 4])) continue; best = { px, py, d, cls: s[i + 4], ux: dx / l, uy: dy / l }; }
      }
    return best;
  }
}

/** Things with a place, found by rectangle. */
export class Places<T extends { x: number; y: number }> {
  private cells = new Map<number, T[]>();
  size = 0;
  constructor(private cell: number) {}
  add(t: T) {
    const k = Math.floor(t.y / this.cell) * 8388608 + Math.floor(t.x / this.cell), a = this.cells.get(k);
    if (a) a.push(t); else this.cells.set(k, [t]);
    this.size++;
  }
  within(x0: number, y0: number, x1: number, y1: number): T[] {
    const out: T[] = [];
    for (let j = Math.floor(y0 / this.cell); j <= Math.floor(y1 / this.cell); j++) for (let i = Math.floor(x0 / this.cell); i <= Math.floor(x1 / this.cell); i++)
      for (const t of this.cells.get(j * 8388608 + i) ?? []) if (t.x >= x0 && t.x < x1 && t.y >= y0 && t.y < y1) out.push(t);
    return out;
  }
  *[Symbol.iterator]() { for (const c of this.cells.values()) yield* c; }
}

/** square metres */
const BIG = 350;
const STREET = 1, OBJ = 2, LAND = 4, BUILT = 8, PIN = 16, RAIL = 32, ROAD = STREET | RAIL;
/** metres: from here on a building is a tower, which hides what is behind it, and is missed where it isn't */
const TALL = 40, GIANT = 100;
/** until this zoom towers keep from hiding landmarks */
const SEEN = 16.8, HIDDEN = 0.45;
/** from here on nothing of LOW metres or more adds to what is in the way of the well-known ones: it stands lower, down to the last of LOWEST of its height. The very tallest are looked for themselves */
const CLOSER = 15.2, LOW = 20, LOWEST = [1, 0.7, 0.5, 0.35, 0.25], KEEP = 200;
const K = fillKind;
const NO_BUILD = new Set([K.water, K.park, K.grass, K.wood, K.cemetery, K.pitch, K.sand, K.wetland, K.pier, K.railyard, K.airport, K.farm, K.crop, 255]);

export type PlacementInput = {
  level: number; tiles: TileId[];
  /** source tile for any tile of this level (null outside the bake) */
  source: (t: TileId) => SourceTile | null;
  instances: Places<Instance>; buildings: Places<Building>; landmarks: PlacedLandmark[]; pins: Places<PlacedPin>;
  transit: TransitLine[]; moorings: Mooring[];
  /** tiles that never refine: they get later arrivals too (see leafZoom) */
  leaves: Set<string>;
  roads: RoadIndex; detail: { x0: number; y0: number; x1: number; y1: number }; metersPerWorld: number;
};

/** tiles per side of a chunk, and how far (tiles) it sees into its neighbours */
const CHUNK = 6, RIM = 0.4;
/** Chunks are placed one after another; each collides with whatever its neighbours already hold. */
export function placeLevel(p: PlacementInput) {
  const chunks = new Map<string, TileId[]>();
  for (const t of p.tiles) { const k = `${Math.floor(t.x / CHUNK)},${Math.floor(t.y / CHUNK)}`, c = chunks.get(k); if (c) c.push(t); else chunks.set(k, [t]); }
  // checkerboard-free reading order, so a re-bake gives the same city
  for (const [k, tiles] of [...chunks].sort((a, b) => a[1][0].y - b[1][0].y || a[1][0].x - b[1][0].x)) { const [cx, cy] = k.split(',').map(Number); placeChunk(p, cx, cy, tiles); }
}
function placeChunk(p: PlacementInput, chunkX: number, chunkY: number, tiles: TileId[]) {
  const { level, landmarks, metersPerWorld: mpw } = p;
  const n = 2 ** level;
  // the raster's square, and the core this chunk may place things in
  const x0 = (chunkX * CHUNK - RIM) / n, y0 = (chunkY * CHUNK - RIM) / n, size = (CHUNK + RIM * 2) / n;
  const cx0 = (chunkX * CHUNK) / n, cy0 = (chunkY * CHUNK) / n, cx1 = cx0 + CHUNK / n, cy1 = cy0 + CHUNK / n;
  const ring: SourceTile[] = [], have = new Set<string>();
  for (let ty = chunkY * CHUNK - 1; ty <= (chunkY + 1) * CHUNK; ty++) for (let tx = chunkX * CHUNK - 1; tx <= (chunkX + 1) * CHUNK; tx++) {
    const s = p.source({ z: level, x: tx, y: ty });
    if (s && !have.has(`${s.id.z}/${s.id.x}/${s.id.y}`)) { have.add(`${s.id.z}/${s.id.x}/${s.id.y}`); ring.push(s); }
  }
  const owned = new Set(tiles.map((t) => `${t.x}/${t.y}`));
  const own = (set: Set<string>) => (x: number, y: number) => set.has(`${Math.floor(x * n)}/${Math.floor(y * n)}`);
  const anywhere = own(owned), leaves = new Set([...owned].filter((k) => p.leaves.has(k))), inLeaf = own(leaves);
  const m = 1 / mpw;

  // land-cover raster for the whole level
  const kinds = new Grid(x0, y0, size, 2560);
  kinds.data.fill(K.water);
  const toWorld = (t: TileId) => { const k = 1 / 2 ** t.z; return (q: Pt): Pt => [(t.x + q[0]) * k, (t.y + q[1]) * k]; };
  const layers = ring.flatMap((s) => { const w = toWorld(s.id); return s.fills.map((f) => ({ order: f.order, kind: f.kind, rings: f.rings.map((r) => r.map(w)) })); });
  layers.sort((a, b) => a.order - b.order);
  for (const f of layers) kinds.poly(f.rings, f.kind);
  const lines = ring.flatMap((s) => { const w = toWorld(s.id); return s.lines.filter((l) => l.cls !== lineClass.ferry && l.cls !== lineClass.path).map((l) => ({ ...l, pts: l.pts.map(w) })); }) as Line[];
  const local = p.buildings.within(cx0, cy0, cx1, cy1).filter((b) => !b.done && anywhere(b.x, b.y));
  for (const b of local) face(b, p.roads, mpw);
  local.sort((a, b) => b.pri - a.pri);
  const inst = p.instances.within(x0, y0, x0 + size, y0 + size);
  const rand = rng(level * 7919 + chunkX * 104729 + chunkY * 1299709);
  const pins = p.pins.within(x0, y0, x0 + size, y0 + size);
  const transit = p.transit.filter((l) => l.pts.some((q) => q[0] > x0 && q[1] > y0 && q[0] < x0 + size && q[1] < y0 + size));
  const stones = new Set(Object.keys(MONUMENT).map((k) => protoIndex[k])), monuments = inst.filter((i) => stones.has(i.proto)).map((i) => [i.x, i.y]);
  const near = (x: number, y: number, d: number) => monuments.some((q) => Math.abs(q[0] - x) < d && Math.abs(q[1] - y) < d);

  const steps = level === 11 ? [10, 10.5, 11, 11.25, 11.5, 11.75, 12] : [0.25, 0.5, 0.75, 1].map((f) => level + f);
  if (level === MAX_LEVEL) steps.push(17.25, 17.5, 17.75, 18, 18.25, 18.5);
  else if (leaves.size) for (let s = level + 1.4; s <= leafZoom(level) + 0.01; s += 0.45) steps.push(s);

  for (const s of steps) {
    const worldPx = TILE_PX * 2 ** s;            // px per world unit
    const px = 1 / worldPx;
    const N = Math.min(level === MAX_LEVEL ? 3584 : 5120, Math.round((size * worldPx) / 1.4));
    const g = new Grid(x0, y0, size, N);
    const late = level < MAX_LEVEL && s > level + 1, inLevel = late ? inLeaf : anywhere;
    const bs = buildingSize(s, mpw);
    for (const l of lines) {
      const w = lineWidth(l.cls, s);
      if (w < 0.3 || (s < 13 && l.cls < lineClass.primary)) continue;
      // Illustrated-map rule: larger-than-life buildings may stand across side streets, never across
      // main roads, and they settle onto their own lots (without moving) as you come closer.
      // From street zoom on, every carriageway stays clear.
      const hard = l.cls >= lineClass.link ? 1 : s >= 15.75 && l.cls >= lineClass.minor ? 0.86 : l.cls >= lineClass.secondary ? 0.5 : l.cls >= lineClass.minor && s >= 15 ? 0.3 : 0;
      if (!hard) continue;
      for (let i = 0; i + 1 < l.pts.length; i++) g.line(l.pts[i], l.pts[i + 1], Math.max(0.8, (w / 2) * hard + 0.5) * px, STREET);
    }
    // keep the subway readable: nothing stands on it until street zoom
    if (s >= 11.5 && s < 17) {
      for (const l of transit) for (let i = 0; i + 1 < l.pts.length; i++) {
        const a = l.pts[i];
        if (a[0] < x0 || a[1] < y0 || a[0] > x0 + size || a[1] > y0 + size) continue;
        g.line(a, l.pts[i + 1], (lineWidth(l.cls, s) * (0.9 + Math.abs(l.slots[i])) + 1) * px, RAIL);
      }
    }
    for (const t of pins) if (!(t.hosted && s >= REAL) && t.birth <= (t.lot ? s + 0.2 : Math.max(s + 0.6, Math.min(14, s + 1.8)))) {
      // the wide views look further ahead, and keep clear what a pin will need when it appears
      const z = Math.max(s, Math.min(t.birth, 14)), r = (t.lot ? 5.2 * lotUnit(z, mpw) : 3.6 * (t.back ? venueUnit : pinUnit)(z)) / (TILE_PX * 2 ** z);
      // taller than it is wide: leaves the ground in front clear so nothing hides it
      if (s < 17.5 && !t.lot) g.obb(t.x, t.y + r * 0.9, 1, 0, r, r * 1.9, (i) => { if (i >= 0) g.data[i] |= PIN; });
      if (t.back) g.obb(t.x - Math.sin(t.rot) * r * 0.9, t.y - Math.cos(t.rot) * r * 0.9, Math.cos(t.rot), -Math.sin(t.rot), r * 0.9, r * 0.8, (i) => { if (i >= 0) g.data[i] |= PIN; });
    }
    for (const l of landmarks) {
      // reserve the plot even before the landmark appears, at the size it will be born
      const z = Math.max(s, l.birth), u = landmarkUnit(z, l.unitMeters, l.scale, mpw) / (TILE_PX * 2 ** z);
      const c = Math.cos(l.rot), sn = Math.sin(l.rot);
      const hw = l.span ? (l.span * m) / 2 : l.hw * u, hd = l.hd * u;
      const cx = l.x + (l.cx * c - l.cy * sn) * u, cy = l.y - (l.cx * sn + l.cy * c) * u;
      g.obb(cx, cy, c, -sn, hw + 2 * px, hd + 2 * px, (i) => { if (i >= 0) g.data[i] |= LAND; });
    }
    const extent = (i: Instance): [number, number] => i.w > 0
      ? [(effectiveMeters(i.w, bs.pow) * bs.unit * px * snug(i.fit ?? 1, s, i.early)) / 2, (effectiveMeters(i.d, bs.pow) * bs.unit * px * snug(i.fit ?? 1, s, i.early)) / 2]
      : [i.r * i.scale * bs.prop * px, i.r * i.scale * bs.prop * px];
    // buildings stand behind their front; everything else is centred
    const stamp = (i: Instance) => { const [hw, hd] = extent(i), back = i.w > 0 ? hd : 0; g.obb(i.x - Math.sin(i.rot) * back, i.y - Math.cos(i.rot) * back, Math.cos(i.rot), -Math.sin(i.rot), hw, hd, (k) => { if (k >= 0) g.data[k] |= i.w > 0 ? OBJ | BUILT : OBJ; }); };
    for (const i of inst) stamp(i);

    const free = (x: number, y: number, rot: number, hw: number, hd: number, mask: number, bad: Set<number> | null) => {
      const c0 = g.at(x, y);
      if (c0 & mask) return false;
      if (bad && bad.has(kinds.at(x, y))) return false;
      const c = Math.cos(rot), sn = -Math.sin(rot);
      if (bad) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) if (bad.has(kinds.at(x + (a * hw * c - b * hd * sn) * 0.8, y + (a * hw * sn + b * hd * c) * 0.8))) return false;
      return !g.obb(x, y, c, sn, hw, hd, (k) => k < 0 || (g.data[k] & mask) !== 0);
    };
    const known = s > CLOSER && s < SEEN ? new Sights(landmarks, s, mpw, p.instances) : null;
    const accept = (i: Instance) => { p.instances.add(i); inst.push(i); stamp(i); known?.built(i); };
    const raise = (b: Building, i: Instance) => { b.done = true; b.inst = i; accept(i); };

    // --- landmarks stay in sight: a tower that would cover about half of one waits, or stands smaller
    const lean = usualLean(s) * (Math.PI / 180), flat = Math.cos(lean), up = Math.sin(lean);
    const sights = s < SEEN ? landmarks.filter((l) => !l.span && l.birth <= s + 0.5).map((l) => ({ l, u: landmarkUnit(Math.max(s, l.birth), l.unitMeters, l.scale, mpw) })) : [];
    const hides = (b: Building, i: Instance) => {
      if (b.h < TALL || !sights.length) return false;
      const [hw, hd] = extent(i), W = hw * worldPx, D = hd * worldPx, roof = drawnFront({ w: i.w, h: i.h, seed: i.seed, fit: i.fit ?? 1, early: !!i.early }, s, mpw).roof;
      const bx = i.x - Math.sin(i.rot) * hd, by = i.y - Math.cos(i.rot) * hd;
      return sights.some(({ l, u }) => {
        const dx = (bx - l.x) * worldPx, dy = -(by - l.y) * worldPx;
        if (Math.hypot(dx, dy) > 400) return false;
        let sum = 0;
        for (const turn of [0, 0.26, 0.52]) {
          const c = Math.cos(turn), n = Math.sin(turn), x = dx * c - dy * n, y = dx * n + dy * c;
          if (y > 0) continue; // behind it
          const spread = (rot: number, w: number, d: number) => { const a = Math.abs(Math.cos(rot + turn)), o = Math.abs(Math.sin(rot + turn)); return [w * a + d * o, w * o + d * a]; };
          const [bw, bd] = spread(i.rot, W, D), [lw, ld] = spread(l.rot, l.hw * u, l.hd * u), top = ld * flat + l.tall * u * up;
          const wide = Math.min(x + bw, lw) - Math.max(x - bw, -lw), high = Math.min(y * flat + bd * flat + roof * up, top) - Math.max((y - bd) * flat, -ld * flat);
          if (wide > 0 && high > 0) sum += (wide * high) / (2 * lw * (top + ld * flat));
        }
        return sum / 3 > HIDDEN;
      });
    };
    /** the building as it may stand here, at the size it was tried at, or null if it has to wait */
    const inSight = (b: Building, i: Instance): Instance | null => {
      if (!known || b.h < LOW || b.h >= KEEP) { if (!hides(b, i)) return i; b.shy ??= s; return null; }
      const lower = LOWEST.filter((k) => k === 1 || b.h * k >= LOW * 0.6);
      for (const k of lower) {
        const j = k === 1 ? i : { ...makeBuilding({ ...b, h: b.h * k }, s), fit: i.fit, early: i.early, anim: i.anim };
        if (!hides(b, j) && !known.hides(j, k === lower[lower.length - 1])) { if (k < 1) b.low = k; return j; }
      }
      b.shy ??= s; return null;
    };

    // --- buildings
    const pad = buildingGap(s) * px;
    const share = stops(TUNE.share, s);
    const real = s >= REAL, spread = Math.max(0, Math.min(1, (15.7 - s) / 1.2)), likely = (b: Building) => share * (1 + (b.weight - 1) * spread);
    // The tallest are missed if they aren't there, so they choose first. The subway may run through one, signs
    // stand in front, and a corner may touch a street or a neighbour: its plan is seldom as square as its box.
    if (s >= 15.5 && !real) for (const b of local) {
      if (b.done || b.h < GIANT || !inLevel(b.x, b.y)) continue;
      const rot = Math.atan2(b.ay, b.ax), W = (effectiveMeters(b.w, bs.pow) * bs.unit * px) / 2, D = (effectiveMeters(b.d, bs.pow) * bs.unit * px) / 2;
      for (const fit of [0.99, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4]) {
        const hw = W * snug(fit, s), hd = D * snug(fit, s);
        const cx = b.fx! - Math.sin(rot) * hd, cy = b.fy! - Math.cos(rot) * hd;
        let all = 0, hit = 0;
        if (g.obb(cx, cy, Math.cos(rot), -Math.sin(rot), hw * 0.75, hd * 0.75, (k) => { if (k < 0 || g.data[k] & LAND) return true; all++; if (g.data[k] & (STREET | BUILT)) hit++; }) || hit > all * 0.1) continue;
        const i = { ...makeBuilding(b, s), fit, anim: 5 + fit };
        const j = inSight(b, i);
        if (!j) continue;
        raise(b, j);
        break;
      }
    }
    for (const b of local) {
      if (b.done || (b.hold && !real) || (b.rank > likely(b) * (b.notable ? 5 : 1) && !(b.wanted && s >= 16)) || !inLevel(b.x, b.y)) continue;
      const hw = (effectiveMeters(b.w, bs.pow) * bs.unit * px) / 2, hd = (effectiveMeters(b.d, bs.pow) * bs.unit * px) / 2;
      const rot = Math.atan2(b.ay, b.ax), cx = b.fx! - Math.sin(rot) * hd, cy = b.fy! - Math.cos(rot) * hd;
      // Once at true scale, trust OSM instead of the collision raster.
      const ok = real ? !(g.at(b.x, b.y) & (b.hold || b.area > BIG ? LAND | BUILT : LAND | PIN | OBJ)) : free(cx, cy, rot, hw * 0.9 + pad, hd * 0.9 + pad, BUILT, null) && free(cx, cy, rot, hw * 0.9, hd * 0.9, ROAD | OBJ | LAND | PIN, b.area > 1500 && s >= 15.5 ? null : NO_BUILD_SOFT);
      if (!ok) continue;
      const i = makeBuilding(b, s);
      const j = real ? i : inSight(b, i);
      if (j) raise(b, j);
    }
    // A big footprint nearly always touches something: a tree, or the shops on its own front. Neither
    // stands in its way, and where its neighbours do, it starts out smaller. Otherwise blocks of a few
    // big buildings would stay empty.
    if (s >= 15.75 && !real) for (const b of local) {
      if (b.done || b.hold || b.area <= BIG || (b.rank > share * (b.area > 800 ? 1.8 : 1.2) && !(b.wanted && s >= 16)) || !inLevel(b.x, b.y)) continue;
      const rot = Math.atan2(b.ay, b.ax), W = (effectiveMeters(b.w, bs.pow) * bs.unit * px) / 2, D = (effectiveMeters(b.d, bs.pow) * bs.unit * px) / 2;
      for (const fit of [0.99, 0.9, 0.8, 0.7, 0.6, 0.5]) {
        const hw = W * snug(fit, s) * 0.9, hd = D * snug(fit, s) * 0.9, cx = b.fx! - Math.sin(rot) * hd / 0.9, cy = b.fy! - Math.cos(rot) * hd / 0.9;
        // low roofs don't hide a tree
        if (!free(cx, cy, rot, hw + pad, hd + pad, BUILT, null) || !free(cx, cy, rot, hw, hd, ROAD | LAND | (b.h < 14 ? OBJ : 0), b.area > 1500 ? null : NO_BUILD_SOFT)) continue;
        const i = { ...makeBuilding(b, s), fit, anim: 5 + fit };
        const j = inSight(b, i);
        if (!j) continue;
        raise(b, j);
        break;
      }
    }

    // Between avenues there is rarely room for a whole tower in the wide views: there they stand
    // smaller and closer together. Before z14 anything may, as small cover around the bigger models:
    // sparse at z13, where the landmarks lead, and filling in towards z14.
    const wide = Math.max(0, Math.min(1, (14.2 - s) / 0.8)), cover = s < 14, extra = wide * (5 - 3 * Math.max(0, Math.min(1, 14 - s)));
    if (s >= TUNE.fill && s < 15.5 && share) for (const b of local) {
      if (b.done || b.hold || (!cover && b.weight < 1.25 && b.tall < 0.2 && b.area < 1500) || b.rank > likely(b) * (1 + extra * b.weight) || !inLevel(b.x, b.y)) continue;
      const rot = Math.atan2(b.ay, b.ax), W = (effectiveMeters(b.w, bs.pow) * bs.unit * px) / 2, D = (effectiveMeters(b.d, bs.pow) * bs.unit * px) / 2;
      for (const fit of cover ? [0.62, 0.5, 0.4] : [0.85, 0.7, 0.55]) {
        const hw = W * fit * 0.9, hd = D * fit * 0.9, cx = b.fx! - Math.sin(rot) * hd / 0.9, cy = b.fy! - Math.cos(rot) * hd / 0.9, gap = pad * (cover ? 0.25 : 0.45);
        if (!free(cx, cy, rot, hw + gap, hd + gap, BUILT, null) || !free(cx, cy, rot, hw, hd, ROAD | OBJ | LAND | PIN, NO_BUILD_SOFT)) continue;
        const i = { ...makeBuilding(b, s), fit, early: true, anim: 6 + fit };
        const j = inSight(b, i);
        if (!j) continue;
        raise(b, j);
        break;
      }
    }

    // --- stand-ins where we have no individual footprints
    if (s >= TUNE.standIns[0] && s <= TUNE.standIns[1]) {
      const step = 34 * px;
      for (let y = cy0; y < cy1; y += step) for (let x = cx0; x < cx1; x += step) {
        const cx = x + rand() * step, cy = y + rand() * step, r0 = rand(), r1 = rand(), r2 = rand();
        if (cx > p.detail.x0 && cx < p.detail.x1 && cy > p.detail.y0 && cy < p.detail.y1) continue;
        const k = kinds.at(cx, cy);
        if (NO_BUILD.has(k) || !inLevel(cx, cy)) continue;
        if (r0 > (k === K.industrial ? 0.22 : 0.4)) continue;
        const ind = k === K.industrial, a = r1 < 0.2 ? 16 : 9;
        const w = ind ? 26 : a, d = ind ? 20 : a * 1.15, rot = Math.floor(r2 * 4) * (Math.PI / 2) + 0.5 + hash2(Math.floor(cx * 4e4), Math.floor(cy * 4e4));
        const hw = (effectiveMeters(w, bs.pow) * bs.unit * px) / 2, hd = (effectiveMeters(d, bs.pow) * bs.unit * px) / 2;
        if (!free(cx, cy, rot, hw + pad, hd + pad, ROAD | OBJ | LAND | PIN, NO_BUILD)) continue;
        accept(makeBuilding({ x: cx, y: cy, fx: cx + Math.sin(rot) * hd, fy: cy + Math.cos(rot) * hd, cls: -1, ax: Math.cos(rot), ay: Math.sin(rot), w, d, h: ind ? 9 : a > 10 ? 15 : 8, area: w * d, pri: 0, use: ind ? USE.industrial : USE.none, done: true, rank: 0, notable: false, weight: 1, tall: 0 }, s));
      }
    }

    // --- trees, graves, umbrellas, moorings
    if (late && (level < 13 || (level === 13 && s > 14.9))) continue; // beyond the city line stays light
    const step = (s < 13 ? 15 : s < 16 ? 13 : s < 18 ? 15 : 25) * px;
    const unitW = bs.prop * px;
    for (let y = cy0; y < cy1; y += step) for (let x = cx0; x < cx1; x += step) {
      const cx = x + rand() * step, cy = y + rand() * step, r0 = rand(), r1 = rand(), r2 = rand(), r3 = rand();
      const k = kinds.at(cx, cy);
      const bare = k === K.land || k === K.residential;
      const yard = bare && (s >= 18 || (s >= 13.25 && s <= 15.25));
      if (k === 255 || k === K.pitch || (bare && !yard)) continue;
      let prob = 0, proto = 'treeRound';
      if (yard) { prob = s >= 18 ? 0.2 : 0.03; proto = pick(['treeRound', 'bush', 'treeOval', 'treeRound'], r1); }
      if (k === K.wood) { prob = s < 17 ? (ERA ? (s < 14 ? 0.5 : 0.32) : 0.8) : 0.16; proto = pick(['treeRound', 'treeBig', 'treeOval', 'treeBig', 'conifer'], r1); }
      else if (k === K.park) { prob = s < 17 ? 0.2 : 0.06; proto = pick(['treeRound', 'treeBig', 'treeOval', 'bush'], r1); }
      else if (k === K.cemetery) {
        // from above a cemetery is trees and a few great stones; rows of graves belong to street zoom
        const near = s >= 16, big = s < 15.6 && r1 < 0.26;
        prob = s >= 17 ? 0.14 : near ? 0.24 : 0.16;
        proto = big ? pick(['headstone', 'headstone', 'headstone', 'obelisk', 'obelisk', 'mausoleum'], r1 / 0.26) : near ? pick(['treeRound', 'conifer', 'graves', 'treeOval', 'graves', 'graves'], r1) : pick(['treeRound', 'conifer', 'treeOval', 'treeBig'], r1);
      }
      else if (k === K.farm || k === K.crop) { prob = 0.02; proto = pick(['treeRound', 'bush', 'treeOval'], r1); }
      else if (k === K.grass) { prob = s < 17 ? 0.035 : 0.015; proto = pick(['treeRound', 'treeBig', 'bush'], r1); }
      else if (k === K.wetland) { prob = 0.09; proto = 'bush'; }
      else if (k === K.campus || k === K.hospital) { prob = s >= 14.5 && s < 17 ? 0.07 : 0; proto = pick(['treeRound', 'treeOval'], r1); }
      else if (k === K.sand) { prob = s >= 13 ? 0.10 : 0; proto = 'umbrella'; }
      else if (k === K.water) { if (s > 15 || late) continue; prob = 0.012; proto = 'sailboat'; }
      if (r0 > prob || !inLevel(cx, cy)) continue;
      if (ERA && ((s > 15.2 && r0 > prob * (s > 17 ? 0.04 : s > 16 ? 0.14 : 0.6) && offVillage(cx, cy)) || (s > 13 && s < 15.1 && r0 > prob * 0.5 && beyondWide(cx, cy)))) continue;
      if (ERA && (proto === 'treeBig' || proto === 'conifer' || MONUMENT[proto]) && byHomes(cx, cy)) proto = r3 < 0.5 ? 'treeRound' : 'treeOval';
      const boat = k === K.water, stone = MONUMENT[proto];
      const scale = boat ? 1.25 + r2 * 0.3 : proto === 'umbrella' ? 1.1 : stone ? 1.15 + r2 * 0.4 : yard ? 0.5 + r2 * 0.25 : 0.72 + r2 * 0.5;
      const r = boat ? 6 : stone ?? (proto === 'treeBig' ? 3.6 : proto === 'bush' ? 1.8 : proto === 'graves' ? 3 : 2.7);
      const hw = r * scale * unitW;
      if (boat) {
        // open water only
        let open = true;
        for (let a = 0; a < 8 && open; a++) if (kinds.at(cx + Math.cos(a * 0.785) * 26 * px, cy + Math.sin(a * 0.785) * 26 * px) !== K.water) open = false;
        if (!open || kinds.at(cx + 1e-9, cy) === 255) continue;
      } else {
        if (ERA && trackAt(cx, cy)) continue;
        const road = p.roads.nearest(cx, cy);
        if (stone && near(cx, cy, 95 * px)) continue;
        if (road && road.d < (yard && s >= 18 ? 20 : yard ? 11 : 8) * m) continue;
        if (yard && s >= 18 && ERA && ERA.year > 1800 && r0 > 0.07 && (!road || road.d > 42 * m)) continue; // a big block's yards are no wood
      }
      if (!free(cx, cy, 0, boat ? 60 * px : hw * 0.72, boat ? 60 * px : hw * 0.72, boat ? ROAD | OBJ | LAND | PIN : ROAD | OBJ | LAND | PIN, null)) continue;
      const tint = boat ? pick(TINTS.sail, r3) : proto === 'umbrella' ? pick(TINTS.umbrella, r3) : proto === 'conifer' ? pick(TINTS.conifer, r3) : pick(TINTS.tree, (r3 * 0.6 + hash2(Math.floor(cx * 3e4), Math.floor(cy * 3e4)) * 0.4));
      if (boat) { p.moorings.push([cx, cy, 24 * px, s - rand() * 0.2]); accept({ ...prop('sailboat', cx, cy, 0, 99, scale, r, tint) }); continue; }
      if (stone) monuments.push([cx, cy]);
      accept(prop(proto, cx, cy, stone ? (hash2(Math.floor(cx * 6e4), Math.floor(cy * 6e4)) - 0.5) * 0.9 : proto === 'graves' ? hash2(Math.floor(cx * 2e5), Math.floor(cy * 2e5)) * 6 : r2 * 6.28, s - rand() * 0.2, scale, r, tint));
    }
    // street trees
    const leafy = s < 15.6 ? 0.1 : s < 16.1 ? 0.14 : s < 16.6 ? 0.2 : 0.45; // few until the street itself is wide enough to read past them
    if (s >= 15.5 && s <= 17.25) for (const l of lines) {
      if (!isStreet(l.cls) || l.cls > lineClass.tertiaryShops) continue;
      const off = 8.1 * m, gap = 21 * m;
      let carry = gap * 0.5;
      for (let i = 0; i + 1 < l.pts.length; i++) {
        const a = l.pts[i], b = l.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (!L) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        for (; carry < L; carry += gap) for (const side of [-1, 1]) {
          const cx = a[0] + ux * carry - uy * off * side, cy = a[1] + uy * carry + ux * off * side;
          if (rand() > leafy || (ERA && trackAt(cx, cy)) || !inLevel(cx, cy) || NO_BUILD.has(kinds.at(cx, cy))) continue;
          const scale = 0.55 + rand() * 0.25;
          if (!free(cx, cy, 0, 1.6 * scale * unitW, 1.6 * scale * unitW, ROAD | OBJ | LAND | PIN, null)) continue;
          accept(prop(rand() < 0.7 ? 'treeRound' : 'treeOval', cx, cy, rand() * 6, s - rand() * 0.2, scale, 1.6, pick(TINTS.tree, rand())));
        }
        carry -= L;
      }
    }
  }
}
/** big stones and their footprint radius */
const MONUMENT: Record<string, number | undefined> = { headstone: 2.7, obelisk: 2.4, mausoleum: 3.8 };
const NO_BUILD_SOFT = new Set([K.water, K.pitch, 255]);

function prop(name: string, x: number, y: number, rot: number, birth: number, scale: number, r: number, tint: [number, number, number]): Instance {
  return { x, y, rot, birth, proto: protoIndex[name], w: 0, d: 0, h: 0, scale, tint, cols: 1, colsD: 1, rows: 1, seed: Math.floor(hash2(x, y) * 255), r, anim: /^(tree|conifer|bush)/.test(name) ? 1 + hash2(y, x) * 0.99 : 0 };
}

/** Turns a building to face its nearest street, squares it up with that street and finds its front. */
export function face(b: Building, roads: RoadIndex, mpw: number) {
  if (b.cls !== undefined) return;
  let road = roads.nearest(b.x, b.y);
  // a corner building looks onto the busier street
  if (road && !isShopping(road.cls)) { const shop = roads.nearest(b.x, b.y, (_x, _y, cls) => isShopping(cls)); if (shop && shop.d < road.d + 10 / mpw) road = shop; }
  let { ax, ay, w, d } = b;
  b.cls = -1;
  if (road) {
    // choose among the four box axes for the front (-y)
    b.cls = road.cls;
    const tx = road.px - b.x, ty = -(road.py - b.y), l = Math.hypot(tx, ty) || 1;
    let best = -2, bi = 0;
    for (let k = 0; k < 4; k++) {
      const c = [ax, -ay, -ax, ay][k], sn = [ay, ax, -ay, -ax][k]; // x-axis rotated k·90°
      const dot = (sn * tx - c * ty) / l;
      if (dot > best) { best = dot; bi = k; }
    }
    if (bi % 2) [w, d] = [d, w];
    [ax, ay] = [[ax, ay], [-ay, ax], [-ax, -ay], [ay, -ax]][bi];
    // Traced footprints wobble, and odd shapes have odd boxes: square up with the street it fronts.
    if (road.d < 70 / mpw) {
      let off = Math.atan2(-road.uy, road.ux) - Math.atan2(ay, ax);
      off -= Math.round(off / (Math.PI / 2)) * (Math.PI / 2);
      if (Math.abs(off) < 0.3) { const c = Math.cos(off), sn = Math.sin(off); [ax, ay] = [ax * c - ay * sn, ax * sn + ay * c]; }
    }
  }
  Object.assign(b, { ax, ay, w, d });
  const half = (Math.min(d, 150) * 0.985) / 2 / mpw;
  b.fx = b.x + ay * half; b.fy = b.y + ax * half;
}

export function makeBuilding(b: Building, s: number): Instance {
  const { ax, ay, w, d } = b, cls = b.cls!;
  const r = hash2(b.x, b.y), r2 = hash2(b.y * 1.3, b.x * 0.7), hood = hash2(Math.floor(b.x * 9e4), Math.floor(b.y * 9e4));
  const h = b.h, a = b.area;
  let proto: string, tints = TINTS.brick;
  const known = b.wear ? { ...b.wear, rows: undefined, cols: undefined } : b.signs || b.use === USE.church || b.use === USE.temple || b.use === USE.school ? null : dress(b, r, r2, hood);
  if (b.signs) { proto = h >= 30 ? (Math.max(w, d) > 44 && h < Math.max(w, d) * 1.6 ? `signBlock${1 + Math.floor(r * 2)}` : `signTower${1 + Math.floor(r * 3)}`) : `signLow${1 + Math.floor(r * 2)}`; tints = TINTS.square; }
  else if (b.use === USE.church) { proto = 'church'; tints = TINTS.church; }
  else if (b.use === USE.temple) { proto = 'temple'; tints = TINTS.stone; }
  else if (b.use === USE.school) { proto = 'school'; tints = TINTS.brick; }
  else if (known) { proto = known.proto; tints = known.tints; }
  else if (h >= 70) { if (r < 0.5) { proto = 'glassTower'; tints = TINTS.glass; } else { proto = 'stoneTower'; tints = TINTS.stone; } }
  else if (h >= 36) { proto = r < 0.3 ? 'slabTower' : r < 0.5 ? 'stoneTower' : r < 0.62 ? 'glassTower' : 'midrise'; tints = proto === 'glassTower' ? TINTS.glass : proto === 'stoneTower' ? TINTS.stone : TINTS.brick; }
  else if (b.use === USE.industrial || (a > 1100 && h < 14)) { proto = r < 0.28 && a > 300 ? 'factory' : 'warehouse'; tints = TINTS.ware; if (a < 220) proto = 'lowrise'; }
  else if (h >= 20) { proto = r < 0.5 ? 'midrise' : r < 0.75 ? 'slabTower' : 'lowrise'; tints = r2 < 0.4 ? TINTS.stone : TINTS.brick; }
  else if (TUNE.victorian && w < 14 && a < 310 && h < 15 && !isShopping(cls)) { proto = r < 0.55 ? 'sfGable' : 'sfMarina'; tints = TINTS.pastel; }
  else if (Math.min(w, d) <= 9.2 && h >= 7.6 && a < 260) {
    proto = isShopping(cls) ? `shopRow${1 + Math.floor(r * 3)}` : cls >= lineClass.tertiary && isStreet(cls) && r < 0.2 ? 'shop' : r < 0.28 + hood * 0.3 ? 'bay' : 'brownstone';
    tints = TINTS.row;
  }
  else if (a < 260 && h < 11) { proto = pick(['houseRed', 'houseBlue', 'houseBrown'], (r + hood) / 2); tints = TINTS.house; }
  else if (h < 7) { proto = 'stripmall'; tints = TINTS.stone; }
  else { proto = 'lowrise'; tints = r2 < 0.35 ? TINTS.stone : TINTS.brick; }
  if (isShopping(cls) && !b.signs && !known) {
    if (/^(lowrise|stripmall|house)/.test(proto)) { proto = a < 170 ? `shopRow${1 + Math.floor(r * 3)}` : `shopBrick${1 + Math.floor(r * 3)}`; if (tints === TINTS.house || tints === TINTS.stone) tints = r2 < 0.4 ? TINTS.stone : TINTS.brick; }
    else if (/^(midrise|slabTower)/.test(proto)) proto = `shopMid${1 + Math.floor(r * 2)}`;
  }
  if (ERA && /^(glassTower|condoTower|condo|slabTower)$/.test(proto)) { proto = h >= 36 ? 'stoneTower' : 'midrise'; tints = TINTS.stone; }
  if (ERA && proto === 'stoneTower' && r < 0.6) proto = 'prewarTower'; // gilded crowns, but not on all of them
  const t = pick(tints, r2);
  const v = 0.94 + r * 0.12;
  const m = sized(proto, w, d, h, known);
  return {
    x: b.fx!, y: b.fy!, rot: Math.atan2(ay, ax), birth: s - r * 0.2, proto: protoIndex[m.proto],
    w: Math.min(w, 150) * 0.985, d: Math.min(d, 150) * 0.985, h: Math.max(h, 5) * (0.965 + r2 * 0.07), scale: 1, tint: t.map((c) => Math.min(255, Math.round(c * v))) as [number, number, number],
    cols: m.cols, colsD: m.colsD, rows: m.rows,
    seed: Math.floor(r * 255), r: 0, anim: 0,
  };
}
