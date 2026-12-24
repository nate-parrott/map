// The map as it was in an earlier year. Bakes go through the same steps as today's; this stands between them and the
// sources: it repaints each source tile (shores, woods, fields, streets, piers), and says what buildings stood where.
import { existsSync, readFileSync } from 'node:fs';
import { clipRing } from '../geometry.ts';
import { ERA } from '../city.ts';
import type { Piece } from '../commerce.ts';
import { readTile, type Line, type Pt, type SourceTile } from '../osm.ts';
import type { Building, RoadIndex } from '../placement.ts';
import { EARTH_CIRCUMFERENCE, latToY, lonToX, xToLon, yToLat } from '../../src/shared/geo.ts';
import { fillKind as K, isStreet, lineClass as C } from '../../src/shared/style.ts';
import { curve } from '../transit.ts';
import { dated } from './dated.ts';
import { BRIDGES, BROOKS, CLOSE, ELS, LATER, NOT_YET, PATCHES, PIERS, ROADS, TOWNS, VILLAGES, WIDE } from './places.ts';
import { OLD_STREETS } from './oldstreets.ts';
import { called } from './streetnames.ts';
import { VILLAGE } from './villages.ts';

const Y = ERA?.year ?? 9999, M = 1 / (EARTH_CIRCUMFERENCE * Math.cos((40.72 * Math.PI) / 180));
/** nearly all of it countryside */
const RURAL = Y < 1900;
const world = (r: Pt[]): Pt[] => r.map(([lon, lat]) => [lonToX(lon), latToY(lat)]);
type Box = [number, number, number, number];
type Shape = { pts: Pt[]; box: Box };
const boxed = (pts: Pt[]): Shape => { const b: Box = [1, 1, 0, 0]; for (const [x, y] of pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return { pts, box: b }; };
const shape = (r: Pt[]) => boxed(world(r));
const inside = (p: Pt, r: Pt[]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const within = (p: Pt, s: Shape) => p[0] > s.box[0] && p[0] < s.box[2] && p[1] > s.box[1] && p[1] < s.box[3] && inside(p, s.pts);
const now = (d: { from: number; to: number }) => d.from <= Y && Y < d.to;

/** A line given a width. */
function ribbon(line: Pt[], half: number): Pt[] {
  const l: Pt[] = [], r: Pt[] = [];
  line.forEach((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / d) * half, y = ((b[0] - a[0]) / d) * half; l.push([p[0] + x, p[1] + y]); r.push([p[0] - x, p[1] - y]); });
  return [...l, ...r.reverse()];
}
// (for 1609 there is only a drawing that may not be used: the shores of 1660 are the nearest)
const past = ERA ? dated(Math.max(Y, 1660)) : [];
const waters = [...past.filter((d) => d.kind === 'water').map((d) => shape(d.pts)), ...BROOKS.filter((b) => Y < b.to).map((b) => boxed(ribbon(curve(world(b.pts)), b.half * M)))];
const islands = past.filter((d) => d.kind === 'land').map((d) => shape(d.pts));
const towns = TOWNS.filter((t) => t.from <= Y).map((t) => shape(t.pts));
const patches = PATCHES.filter(now).map((p) => ({ ...shape(p.pts), kind: K[p.kind], order: p.over ? 32 : p.kind === 'water' ? 30 : 20 }));
const roads = RURAL ? ROADS.filter(now).map((r) => ({ ...boxed(curve(world(r.pts))), name: typeof r.name === 'string' ? r.name : Object.entries(r.name).filter(([y]) => +y <= Y).pop()?.[1] ?? '' })) : [];
/** closed since, for a housing estate or a highway */
const closed = (Y < 1800 ? [] : OLD_STREETS.filter(now)).map((s) => ({ ...shape(s.pts), name: s.name }));
/** working ground behind the piers, where there are lawns today */
const wharves = Y < 1850 ? [] : PIERS.filter(now).map((p) => boxed(ribbon(world(p.pts), 95 * M)));
const rails = past.filter((d) => d.kind === 'rail').map((d) => ({ ...shape(d.pts), bridge: !!d.bridge }));
const villages = Y < 1650 ? world(VILLAGES) : [];
const CENTRAL_PARK = shape([[-73.9819, 40.7681], [-73.9730, 40.7643], [-73.9493, 40.7969], [-73.9582, 40.8005]]), PROSPECT = shape([[-73.9720, 40.6750], [-73.9590, 40.6640], [-73.9590, 40.6490], [-73.9760, 40.6480], [-73.9830, 40.6610]]);
/** where the civic center, the estates and the bridges' ramps have roads without a name between them now */
const BROOKLYN_CENTER = shape([[-73.9925, 40.7020], [-73.9905, 40.6915], [-73.9780, 40.6925], [-73.9775, 40.6965], [-73.9805, 40.7025]]);
/** Battery Park City: slips and piers until the World Trade Center's soil filled them in */
const LANDFILL = shape([[-74.0230, 40.7030], [-74.0172, 40.7048], [-74.0155, 40.7085], [-74.0137, 40.7130], [-74.0121, 40.7190], [-74.0230, 40.7190]]);
export const inTown = (p: Pt) => !RURAL || towns.some((t) => within(p, t));
const calledThen = called(Y), notYet = NOT_YET.filter((n) => Y < n.to);

// ------------------------------------------------------------- land cover
const hash = (i: number, j: number, k = 0) => { let h = Math.imul(i | 0, 0x9e3779b1) ^ Math.imul(j | 0, 0x85ebca77) ^ Math.imul(k + 1, 0xc2b2ae3d); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const soft = (t: number) => t * t * (3 - 2 * t);
/** smooth noise, 0..1, with features `size` metres across */
function noise(x: number, y: number, size: number, k: number) {
  const u = x / (size * M), v = y / (size * M), i = Math.floor(u), j = Math.floor(v), a = soft(u - i), b = soft(v - j);
  return (hash(i, j, k) * (1 - a) + hash(i + 1, j, k) * a) * (1 - b) + (hash(i, j + 1, k) * (1 - a) + hash(i + 1, j + 1, k) * a) * b;
}
const near = (p: Pt, line: Pt[]) => { let d = 1; for (const q of line) d = Math.min(d, Math.hypot(q[0] - p[0], q[1] - p[1])); return d / M; };
/** how settled the land is around here, 0..1 */
function settled(x: number, y: number) {
  const p: Pt = [x, y];
  if (Y < 1650) return Math.max(0, 1 - near(p, villages) / 420);
  let s = 0;
  for (const t of towns) s = Math.max(s, 1 - near(p, t.pts) / (Y < 1700 ? 1100 : Y < 1800 ? 3600 : 6000));
  for (const r of roads) if (x > r.box[0] - 1500 * M && x < r.box[2] + 1500 * M && y > r.box[1] - 1500 * M && y < r.box[3] + 1500 * M) s = Math.max(s, (Y < 1700 ? 0.55 : 0.9) - near(p, r.pts) / (Y < 1700 ? 1400 : 2600));
  return Math.max(0, s);
}
// ------------------------------------------------------------- the old towns
/** the stretch of a country road that a village stands on */
const along = (pts: Pt[]): Pt[] => {
  const at = (r: Pt[], p: Pt) => r.reduce((b, q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d < b.d ? { i, d } : b; }, { i: 0, d: 1e9 }), off = (r: Pt[]) => pts.reduce((a, p) => a + at(r, p).d, 0) / pts.length / M;
  const r = roads.map((q) => q.pts).sort((a, b) => off(a) - off(b))[0]; if (!r || off(r) > 60) return curve(pts);
  const a = at(r, pts[0]).i, b = at(r, pts[pts.length - 1]).i; return Math.abs(a - b) < 2 ? curve(pts) : a < b ? r.slice(a, b + 1) : r.slice(b, a + 1).reverse();
};
const homes = VILLAGE.map((v) => ({ v, deep: (v.deep ?? 90) + 25, heart: world([v.heart ?? v.raised.find((r) => r.what !== 'hall')?.at ?? v.streets[0].pts[v.streets[0].pts.length >> 1]])[0], streets: v.streets.map((s) => { const b = boxed(s.road ? along(world(s.pts)) : curve(world(s.pts))); return { ...s, ...b, line: b.pts }; }) }));
const offLine = (p: Pt, line: Pt[]) => { let d = 1e9; for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1], x = b[0] - a[0], y = b[1] - a[1], u = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(a[0] + x * u - p[0], a[1] + y * u - p[1]) / M); } return d; };
/** Is it a village's own ground, or within `more` metres of it? */
const inVillage = (p: Pt, more = 0) => homes.some((h) => h.streets.some((s) => s.every && p[0] > s.box[0] - (h.deep + more) * M && p[0] < s.box[2] + (h.deep + more) * M && p[1] > s.box[1] - (h.deep + more) * M && p[1] < s.box[3] + (h.deep + more) * M && offLine(p, s.line) < h.deep + more));
type Lot = { x: number; y: number; rot: number; /** away from the street */ ox: number; oy: number; k: number; q: number; wide: number; strip: Shape; kind: number };
let allLots: Lot[] | null = null;
/** Each house's place along the streets of the villages, and its strip of land behind. */
function lots(): Lot[] {
  if (allLots) return allLots;
  allLots = [];
  const kept = homes.flatMap((h) => [...h.v.ground.map((g) => shape(g.pts)), ...h.v.raised.map((r) => boxed(ribbon([[lonToX(r.at[0]) - 34 * M, latToY(r.at[1])], [lonToX(r.at[0]) + 34 * M, latToY(r.at[1])]], 34 * M)))]);
  for (const h of homes) for (const s of h.streets) if (s.every) for (const e of s.only ? [s.only] : [-1, 1]) {
    let carry = 14 + (e > 0 ? s.every * 0.45 : 0);
    for (let i = 0; i + 1 < s.line.length; i++) {
      const [a, b] = [s.line[i], s.line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) / M, ux = (b[0] - a[0]) / (L * M), uy = (b[1] - a[1]) / (L * M), ox = -uy * e, oy = ux * e;
      for (; carry < L;) {
        const gx = a[0] + ux * carry * M, gy = a[1] + uy * carry * M, k = hash(Math.round(gx * 1e8), Math.round(gy * 1e8), 61), q = hash(Math.round(gy * 1e8), Math.round(gx * 1e8), 62), u = Math.min(1, Math.hypot(gx - h.heart[0], gy - h.heart[1]) / (650 * M)), gapped = hash(Math.round(gx * 1e8), Math.round(gy * 1e8), 64) < 0.04 + 0.26 * u, wide = s.every * (0.5 + 0.55 * k + 0.75 * u * q), at = (along: number, back: number): Pt => [gx + (ux * along + ox * back) * M, gy + (uy * along + oy * back) * M];
        carry += wide;
        const [x, y] = at(0, 10 + 9 * k * q + (q > 0.88 ? 9 : 0)), clear = h.streets.every((o) => o === s || offLine([x, y], o.line) > 17) && !kept.some((g) => within([x, y], g)) && !wetAt([x, y]);
        if (!clear || gapped) continue;
        const deep = h.deep - 25, near = 11, far = near + deep * (0.55 + 0.45 * q), half = wide / 2 - 1;
        allLots.push({ x, y, rot: Math.atan2(-uy * -e, ux * -e), ox, oy, k, q, wide, strip: boxed([at(-half, near), at(half, near), at(half, far), at(-half, far)]), kind: q < 0.3 ? K.crop : q < 0.52 ? K.farm : q < 0.78 ? K.park : K.grass });
      }
      carry -= L;
    }
  }
  return allLots;
}
// ------------------------------------------------------------- edge of town
/** How a town thins out into the country, in metres: how far in and out of its outline that reaches, how far the outline
 * wanders from the one drawn, how much further out it goes along a country road, and how far streets are laid out ahead of the houses. */
const FRINGE = Y < 1700 ? { in: 15, out: 170, sway: 25, road: 90, ahead: [0, 0] } : Y < 1800 ? { in: 200, out: 400, sway: 200, road: 640, ahead: [-60, 260] } : { in: 280, out: 430, sway: 210, road: 620, ahead: [-90, 520] };
type Side = { a: Pt; b: Pt; open: boolean };
let sides: Side[] | null = null;
/** The towns' outlines in short pieces: `open` where there is country beyond, and not a river or the next town. */
function outlines(): Side[] {
  if (sides) return sides;
  const all: Side[] = [];
  for (const t of towns) t.pts.forEach((p, i) => {
    const q = t.pts[(i + 1) % t.pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(L / (90 * M))), at = (f: number): Pt => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    let nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L;
    for (let j = 0; j < k; j++) {
      const m = at((j + 0.5) / k), off = (d: number): Pt => [m[0] + nx * d * M, m[1] + ny * d * M];
      if (within(off(8), t)) { nx = -nx; ny = -ny; }
      if (towns.some((o) => o !== t && within(m, o))) continue; // inside another
      all.push({ a: at(j / k), b: at((j + 1) / k), open: [150, 300, 450].filter((d) => wetAt(off(d))).length < 2 && !towns.some((o) => o !== t && within(off(60), o)) });
    }
  });
  return (sides = all);
}
const reach = 2200 * M, townBoxes = towns.map((t): Box => [t.box[0] - reach, t.box[1] - reach, t.box[2] + reach, t.box[3] + reach]);
const byTown = (x: number, y: number) => townBoxes.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
const FAR = 2000;
const segment = (p: Pt, a: Pt, b: Pt) => { const x = b[0] - a[0], y = b[1] - a[1], u = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(a[0] + x * u - p[0], a[1] + y * u - p[1]) / M; };
/** the few pieces that can be the nearest open or shut one, kept for each 200 m square */
const squares = new Map<string, Side[]>();
function about(p: Pt): Side[] {
  const i = Math.floor(p[0] / (200 * M)), j = Math.floor(p[1] / (200 * M)), key = `${i},${j}`;
  let few = squares.get(key);
  if (!few) {
    const c: Pt = [(i + 0.5) * 200 * M, (j + 0.5) * 200 * M], all = outlines().map((s) => ({ s, d: segment(c, s.a, s.b) })), least = [false, true].map((o) => Math.min(FAR, ...all.filter((q) => q.s.open === o).map((q) => q.d)));
    squares.set(key, (few = all.filter((q) => q.d <= least[+q.s.open] + 285).map((q) => q.s)));
  }
  return few;
}
/** metres into town (above 0) or out of it, from the side that faces the country; a strip along the water belongs to the town behind it */
function townward(p: Pt) {
  if (!byTown(p[0], p[1])) return -FAR;
  let open = FAR, shut = FAR;
  for (const s of about(p)) { const d = segment(p, s.a, s.b); if (s.open) open = Math.min(open, d); else shut = Math.min(shut, d); }
  return inTown(p) || (shut < 160 && shut < open) ? open : -open;
}
/** the same from an outline that wanders */
const fringe = (p: Pt) => { const d = townward(p); return Math.abs(d) >= FAR ? d : d + ((noise(p[0], p[1], 460, 31) - 0.5) * 1.5 + (noise(p[0], p[1], 170, 32) - 0.5) * 0.9) * FRINGE.sway; };
const ease = (t: number) => soft(Math.max(0, Math.min(1, t)));
/** share of the lots that are built on, 0..1: the town goes on longest beside the roads out of it */
function built(p: Pt) {
  const d = fringe(p);
  if (d >= FRINGE.in) return 1;
  let by = 1e9;
  for (const r of roads) if (p[0] > r.box[0] - 90 * M && p[0] < r.box[2] + 90 * M && p[1] > r.box[1] - 90 * M && p[1] < r.box[3] + 90 * M) for (let i = 0; i + 1 < r.pts.length; i++) by = Math.min(by, segment(p, r.pts[i], r.pts[i + 1]));
  return Math.max(ease((d + FRINGE.out * 0.8) / (FRINGE.in + FRINGE.out * 0.8)), by < 60 ? 0.5 * ease((d + FRINGE.out + FRINGE.road) / (FRINGE.out + FRINGE.road)) : 0);
}
const spell = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i); return h; };
/** Is a street of today laid out there? Each ends where it likes, some well past the last house. */
const laidOut = (p: Pt, name = '') => { const [a, b] = FRINGE.ahead; if (!a && !b) return inTown(p); const d = townward(p); return d > -(name ? a + (b - a) * hash(spell(name), 3, 33) : 0); };

/** woods where this is above 0 */
const wooded = (x: number, y: number) => noise(x, y, 900, 1) * 0.5 + noise(x, y, 330, 2) * 0.32 + noise(x, y, 120, 3) * 0.18 - (Y < 1650 ? 0.30 : Y < 1700 ? 0.33 : Y < 1800 ? 0.46 : 0.52) - settled(x, y) * (Y < 1700 ? 0.42 : 0.26) - (homes.length && inVillage([x, y], 40) ? 1 : 0);

/** Outlines of where f > 0 on a square, tile-local, exteriors the way source tiles wind them. */
function contour(f: (u: number, v: number) => number, n: number): Pt[][] {
  const lo = -0.03, size = 1.06 / n, w = n + 3, val = new Float64Array(w * w).fill(-1);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) val[(j + 1) * w + i + 1] = f(lo + i * size, lo + j * size);
  const at = (i: number, j: number) => val[j * w + i], next = new Map<number, number>(), spot = new Map<number, Pt>();
  // each crossed edge once: 2 × cell corner, +1 for the edge going down
  const edge = (i: number, j: number, down: boolean) => {
    const k = (j * w + i) * 2 + (down ? 1 : 0);
    if (!spot.has(k)) { const a = at(i, j), b = down ? at(i, j + 1) : at(i + 1, j), t = a / (a - b); const x = i + (down ? 0 : t), y = j + (down ? t : 0); spot.set(k, [Math.max(lo, Math.min(1 - lo, lo + (x - 1) * size)), Math.max(lo, Math.min(1 - lo, lo + (y - 1) * size))]); }
    return k;
  };
  for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = at(i, j) > 0, b = at(i + 1, j) > 0, c = at(i + 1, j + 1) > 0, d = at(i, j + 1) > 0, m = +a | (+b << 1) | (+c << 2) | (+d << 3);
    if (!m || m === 15) continue;
    const T = () => edge(i, j, false), B = () => edge(i, j + 1, false), L = () => edge(i, j, true), R = () => edge(i + 1, j, true), go = (p: number, q: number) => next.set(p, q);
    // wood on the right hand going along (y down): clockwise on screen
    switch (m) {
      case 1: go(T(), L()); break; case 2: go(R(), T()); break; case 3: go(R(), L()); break; case 4: go(B(), R()); break;
      case 5: go(T(), L()); go(B(), R()); break; case 6: go(B(), T()); break; case 7: go(B(), L()); break; case 8: go(L(), B()); break;
      case 9: go(T(), B()); break; case 10: go(R(), T()); go(L(), B()); break; case 11: go(R(), B()); break; case 12: go(L(), R()); break; case 13: go(T(), R()); break; case 14: go(L(), T()); break;
    }
  }
  const out: Pt[][] = [];
  while (next.size) { const ring: Pt[] = [], start = next.keys().next().value!; let k = start; do { ring.push(spot.get(k)!); const q = next.get(k); next.delete(k); if (q === undefined) break; k = q; } while (k !== start); if (ring.length > 3) out.push(ring); }
  const area = (r: Pt[]) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a / 2; };
  // holes follow the outline they are in
  const all = out.map((r) => ({ r, a: area(r) })).filter((q) => Math.abs(q.a) > 2e-5), outer = all.filter((q) => q.a > 0).sort((p, q) => p.a - q.a), holes = new Map(outer.map((o) => [o, [] as Pt[][]]));
  for (const h of all) if (h.a < 0) { const o = outer.find((q) => q.a > -h.a && inside(h.r[0], q.r)); if (o) holes.get(o)!.push(h.r); }
  return outer.flatMap((o) => [o.r, ...holes.get(o)!]);
}
/** Fields, fenced off square to one another; bigger and fewer the earlier. */
const FIELD: Pt = Y < 1700 ? [95, 150] : Y < 1800 ? [130, 210] : [120, 230], TURN = 0.5061; // (the island's own angle)
const cs = Math.cos(TURN), sn = Math.sin(TURN);
function fields(x0: number, y0: number, side: number, put: (kind: number, ring: Pt[], order: number) => void) {
  const mid: Pt = [x0 + side / 2, y0 + side / 2], r = side * 0.75, [fw, fh] = FIELD.map((m) => m * M), u0 = mid[0] * cs + mid[1] * sn, v0 = -mid[0] * sn + mid[1] * cs;
  const back = (u: number, v: number): Pt => [u * cs - v * sn, u * sn + v * cs];
  for (let j = Math.floor((v0 - r) / fh); j <= (v0 + r) / fh; j++) for (let i = Math.floor((u0 - r) / fw); i <= (u0 + r) / fw; i++) {
    const c = back((i + 0.5) * fw, (j + 0.5) * fh);
    if (Math.abs(c[0] - mid[0]) > side * 0.6 + fh || Math.abs(c[1] - mid[1]) > side * 0.6 + fh) continue;
    const s = settled(c[0], c[1]), k = hash(i, j, 7), into = Y > 1650 ? fringe(c) : -FAR, ours = inVillage(c, 130);
    if (into > FRINGE.in * 1.6 || (!ours && s < 0.12) || wooded(c[0], c[1]) > 0.10) continue;
    // whole fields are few at first; between them and the last houses are gardens, orchards and paddocks, and lots nobody uses
    if (!ours && k > s * (Y < 1700 ? 0.75 : 1.05) * ease((-into - FRINGE.out * 0.35) / (FRINGE.out * 1.5))) {
      if (into < -FRINGE.out * 2) continue;
      const often = into > 0 ? 0.34 * (1 - into / (FRINGE.in * 1.6)) : 0.34 + 0.2 * ease(-into / FRINGE.out) - 0.4 * ease(-into / FRINGE.out - 1);
      for (let q = 0; q < 6; q++) {
        const h = hash(i * 2 + (q & 1), j * 3 + (q >> 1), 34), g = hash(i * 2 + (q & 1), j * 3 + (q >> 1), 35), m = back((i + 0.25 + (q & 1) * 0.5) * fw, (j + 1 / 6 + (q >> 1) / 3) * fh);
        if (h > often * (Y < 1800 ? 1.25 : 1) || wetAt(m) || (Y > 1857 && within(m, CENTRAL_PARK))) continue;
        const inset = (5 + 9 * hash(i * 2 + (q & 1), j * 3 + (q >> 1), 36)) * M, a = (i + (q & 1) * 0.5) * fw + inset, b = (i + (q & 1) * 0.5 + 0.5) * fw - inset, t = (j + (q >> 1) / 3) * fh + inset, e = (j + (q >> 1) / 3 + 1 / 3) * fh - inset;
        put(g < (Y < 1800 ? 0.44 : 0.36) ? K.park : g < 0.62 ? K.crop : g < 0.74 ? K.farm : K.grass, [back(a, t), back(b, t), back(b, e), back(a, e)], 17);
      }
      continue;
    }
    if (wetAt(c)) continue;
    const kind = hash(i, j, 8), gap = 4 * M, a = i * fw + gap, b = (i + 1) * fw - gap, t = j * fh + gap, e = (j + 1) * fh - gap;
    put(kind < 0.42 ? K.farm : kind < 0.7 ? K.crop : kind < 0.94 ? K.grass : K.park, [back(a, t), back(b, t), back(b, e), back(a, e)], into > -FRINGE.out * 2 && !(Y > 1857 && within(c, CENTRAL_PARK)) ? 17 : 12);
  }
}

// ----------------------------------------------------------------- piers
type Pier = Shape & { mid: Pt; ax: number; ay: number; w: number; d: number };
let piers: Pier[] | null = null;
const GROUND = 14, sheets = new Map<string, SourceTile | null>();
/** Is it water there? Asks the repainted tiles, bar their fields and piers, which are laid out by asking this. */
export function wetAt(p: Pt) {
  const n = 2 ** GROUND, x = Math.floor(p[0] * n), y = Math.floor(p[1] * n), key = `${x}/${y}`;
  let t = sheets.get(key);
  if (t === undefined) { const raw = readTile({ z: GROUND, x, y }); sheets.set(key, (t = raw && historic(raw, true))); }
  return !t || isWet(t, [p[0] * n - x, p[1] * n - y]);
}
function kindOf(t: SourceTile, p: Pt) {
  for (let i = t.fills.length - 1; i >= 0; i--) { let c = false; for (const r of t.fills[i].rings) if (inside(p, r)) c = !c; if (c) return t.fills[i].kind; }
  return K.land;
}
/** What the ground is there, in the year being baked. */
function groundAt(p: Pt) {
  wetAt(p); // (reads the sheet)
  const n = 2 ** GROUND, x = Math.floor(p[0] * n), y = Math.floor(p[1] * n), t = sheets.get(`${x}/${y}`);
  return t ? kindOf(t, [p[0] * n - x, p[1] * n - y]) : K.water;
}
const LAWN = new Set([K.park, K.grass, K.wood, K.cemetery]), OPEN = new Set([...LAWN, K.water, K.pier, K.pitch, K.sand, K.wetland, K.railyard, K.airport, K.plaza, K.campus, K.hospital]);
/** the streets of New Amsterdam, as they are called now */
const EARLY = /^(Broadway|Broad|Pearl|Stone|Wall|Beaver|Bridge|William|Marketfield|Whitehall|South William|New)( Street)?$/;
function isWet(t: SourceTile, p: Pt) {
  let wet = false;
  for (const f of t.fills) if (f.kind === K.water || f.order >= 32) { let c = false; for (const r of f.rings) if (inside(p, r)) c = !c; if (c) wet = f.kind === K.water; }
  return wet;
}
export function allPiers(): Pier[] {
  if (piers) return piers;
  piers = [];
  const out: Pier[] = [];
  PIERS.filter(now).forEach((g, n) => {
    const line = world(g.pts), a = (g.out * Math.PI) / 180, dx = Math.cos(a), dy = -Math.sin(a);
    let carry = g.gap / 2;
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]) / M;
      for (; carry < L; carry += g.gap) {
        const x = p[0] + ((q[0] - p[0]) * carry) / L, y = p[1] + ((q[1] - p[1]) * carry) / L, k = hash(i * 1000 + Math.round(carry), n, 11);
        // out from dry land to the first water, and only where there is room beyond
        let s = 0;
        while (s < 520 && !wetAt([x + dx * s * M, y + dy * s * M])) s += 8;
        const long = g.long[0] + (g.long[1] - g.long[0]) * k, w = Y < 1800 ? 11 : 24 + 8 * hash(n, Math.round(carry), 12);
        if (s >= 520 || k < 0.07 || ![0.35, 0.7, 1.15, 1.5].every((f) => wetAt([x + dx * (s + long * f) * M, y + dy * (s + long * f) * M]))) continue;
        const from = s - 14, to = s + long, at = (d: number, o: number): Pt => [x + (dx * d - dy * o) * M, y + (dy * d + dx * o) * M];
        out.push({ ...boxed([at(from, -w / 2), at(to, -w / 2), at(to, w / 2), at(from, w / 2)]), mid: at(s + long / 2, 0), ax: dx, ay: -dy, w: long, d: w });
      }
      carry -= L;
    }
  });
  return (piers = out);
}

// ----------------------------------------------------------------- tiles
/** `bare`: only the ground, without fields, piers and streets */
export function historic(t: SourceTile, bare = false): SourceTile {
  if (!ERA) return t;
  const n = 2 ** t.id.z, side = 1 / n, x0 = t.id.x / n, y0 = t.id.y / n, pad = 0.04, toW = (p: Pt): Pt => [x0 + p[0] * side, y0 + p[1] * side];
  const local = (r: Pt[]) => clipRing(r.map(([x, y]) => [x * n - t.id.x, y * n - t.id.y] as Pt), -pad, 1 + pad);
  const here = (s: Shape, m = pad * side) => s.box[0] < x0 + side + m && s.box[2] > x0 - m && s.box[1] < y0 + side + m && s.box[3] > y0 - m;
  const area = (r: Pt[]) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a; };
  const out: SourceTile = { id: t.id, fills: [], lines: [], pois: [], places: [], buildings: Y >= 1900 ? t.buildings : [] };
  const paint = (kind: number, r: Pt[], order: number) => { const q = local(r); if (q.length > 2) out.fills.push({ kind, order, rings: [area(q) < 0 ? q.reverse() : q] }); };
  const small = (rings: Pt[][], m2: number) => rings.every((r) => (Math.abs(area(r)) / 2) * (side / M) ** 2 < m2);

  // ---- ground, bottom to top
  for (const f of t.fills) {
    if (f.kind === K.pier) continue;
    if (RURAL && f.kind !== K.land && f.kind !== K.water && f.kind !== K.sand && f.kind !== K.wetland && !(Y > 1850 && f.kind === K.cemetery)) continue;
    // ponds and pools of today's parks
    if (f.kind === K.water && small(f.rings, Y < 1930 ? 5e4 : 5000)) continue;
    // lawns between housing blocks, and squares without cars
    if (f.kind === K.plaza || (f.kind === K.grass && small(f.rings, 2e4))) continue;
    if (f.kind === K.water && f.rings.flat().every((p) => { const w = toW(p); return (Y < 1859 && within(w, CENTRAL_PARK)) || (Y < 1867 && within(w, PROSPECT)); })) continue;
    if (Y < 1940 && (f.kind === K.airport || f.kind === K.pitch)) continue;
    out.fills.push({ ...f, order: f.kind === K.water ? 30 : f.order });
  }
  if (RURAL) {
    const res = t.id.z >= 13 ? 56 : 72, woods = contour((u, v) => wooded(x0 + u * side, y0 + v * side), res);
    // (outlines first, each with its holes)
    const spread = (kind: number, rings: Pt[][], order: number) => {
      let poly: Pt[][] = [];
      const flush = () => { if (poly.length) out.fills.push({ kind, order, rings: poly }); poly = []; };
      for (const r of rings) { if (area(r) > 0) flush(); poly.push(r); }
      flush();
    };
    spread(K.wood, woods, 11);
    if (t.id.z >= 12 && !bare) fields(x0, y0, side, paint);
    if (Y > 1857 && here(CENTRAL_PARK)) paint(K.park, CENTRAL_PARK.pts, 14);
    for (const v of villages) paint(K.grass, Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, r = (150 + 60 * hash(i, Math.round(v[0] * 1e6), 5)) * M; return [v[0] + Math.cos(a) * r, v[1] + Math.sin(a) * r] as Pt; }), 13);
    // (`bare` is what the outlines themselves are worked out from)
    if (bare || Y < 1650) { for (const s of towns) if (here(s)) paint(K.residential, s.pts, 15); }
    else if (towns.some((s) => here(s, 900 * M))) {
      const at = (f: (p: Pt) => number) => contour((u, v) => f([x0 + u * side, y0 + v * side]), res);
      spread(K.residential, at((p) => (fringe(p) + FRINGE.out * 0.3) / 100), 15);
      // commons: rough grass between the last houses and the first fields, in patches
      if (t.id.z >= 12) spread(K.grass, at((p) => noise(p[0], p[1], 260, 37) * 0.6 + noise(p[0], p[1], 95, 38) * 0.4 - (Y < 1800 ? 0.44 : 0.5) - 0.35 * Math.abs(fringe(p) / FRINGE.out + 0.45)), 16);
    }
    // a village: worn ground along its streets, a strip of land behind each house, and its churchyard
    if (!bare) for (const h of homes) {
      for (const s of h.streets) if (s.every && here(s, 200 * M)) paint(K.residential, ribbon(s.line, 12 * M), 17);
      for (const g of h.v.ground) { const q = shape(g.pts); if (here(q)) paint(K[g.kind], q.pts, 19); }
    }
    if (!bare && t.id.z >= 12) for (const l of lots()) if (here(l.strip)) paint(l.kind, l.strip.pts, 18);
  }
  // (marsh drawn along a shore that has been drawn too lies on what is left of today's)
  for (const p of patches) if (here(p)) paint(p.kind, p.pts, p.order);
  for (const w of wharves) if (here(w)) paint(K.industrial, w.pts, 21);
  for (const s of waters) if (here(s)) paint(K.water, s.pts, 31);
  for (const s of islands) if (here(s)) paint(Y < 1800 && s.box[2] - s.box[0] > 500 * M ? K.wood : K.land, s.pts, 32);
  if (!bare) for (const p of allPiers()) if (here(p)) paint(K.pier, p.pts, 33);
  out.fills.sort((a, b) => a.order - b.order);

  if (bare) return out;

  // ---- streets
  const ground = { ...out, fills: [...out.fills] }, wetHere = (p: Pt) => isWet(ground, p);
  /** water anywhere under it, not just at the middle: a long span's may be on a pier or an island */
  const spans = (a: Pt, b: Pt) => { const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (25 * M * n))); for (let j = 0; j < k; j++) { const u = (j + 0.5) / k; if (wetHere([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])) return true; } return false; };
  const drops = (l: Line) => {
    const name = l.name ?? '';
    if (l.cls === C.service) return true;
    if (l.cls === C.path && !(Y > 1900 && l.pts.length > 1 && LAWN.has(kindOf(ground, l.pts[l.pts.length >> 1])))) return !(Y < 1700 && EARLY.test(name));
    if (l.cls === C.rail || l.cls === C.ferry || (l.cls === C.runway && Y < 1940)) return true;
    if (Y < 1930 && (l.cls === C.motorway || l.cls === C.link)) return true;
    if (LATER.test(name) || notYet.some((q) => q.road.test(name))) return true;
    if (!name && isStreet(l.cls) && here(BROOKLYN_CENTER) && within(toW(l.pts[l.pts.length >> 1]), BROOKLYN_CENTER) && Y < 1935) return true;
    if (RURAL && ((!isStreet(l.cls) && l.cls !== C.path) || (Y < 1800 && !name))) return true;
    return Y < 1700 && !EARLY.test(name);
  };
  const motorway = t.lines.filter((l) => l.cls === C.motorway && !LATER.test(l.name ?? '')).flatMap((l) => l.pts), close = 260 * M * n;
  /** a numbered street that was straight then, and winds among the towers now */
  const winds = (p: Pt, name?: string) => /\d(st|nd|rd|th) Street$/.test(name ?? '') && closed.some((s) => s.name === name && s.pts.slice(1).some((b, i) => {
    const a = s.pts[i], x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y), along = ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / d, off = Math.abs((p[0] - a[0]) * y - (p[1] - a[1]) * x) / d;
    return along > 0 && along < d && off > 5 * M && off < 90 * M;
  }));
  for (const l of t.lines) {
    if (drops(l)) continue;
    const at = toW(l.pts[l.pts.length >> 1]), then = l.name ? calledThen(l.name, [xToLon(at[0]), yToLat(at[1])]) : {};
    if (then.gone) continue;
    if (l.cls === C.link && !l.name && !motorway.some((p) => Math.hypot(p[0] - l.pts[0][0], p[1] - l.pts[0][1]) < close)) continue;
    const known = BRIDGES.find(([re]) => re.test(l.name ?? ''))?.[1], opened = known ?? (Y >= 1950 ? 0 : 9999);
    if ((l.bridge || RURAL) && known !== undefined && known > Y && /Bridge/.test(l.name!)) continue; // its ramps on land too
    const grid = Y > 1850 && /Avenue$|^Broadway$/.test(l.name ?? '');
    const name = known !== undefined && known > Y && /Bridge/.test(l.name!) ? undefined : then.name; // (an unbuilt bridge's ramps on land go without)
    let run: Pt[] = [];
    const flush = () => { if (run.length > 1) out.lines.push({ ...l, cls: RURAL ? Math.min(Math.max(l.cls, C.minor), Y < 1800 ? C.minor : C.tertiary) : l.cls, name, pts: run }); run = []; };
    for (let i = 0; i + 1 < l.pts.length; i++) {
      const m: Pt = [(l.pts[i][0] + l.pts[i + 1][0]) / 2, (l.pts[i][1] + l.pts[i + 1][1]) / 2], w = toW(m);
      const ok = !within(w, LANDFILL) && !winds(w, l.name) && (!RURAL || (laidOut(w, l.name) && !(Y > 1857 && within(w, CENTRAL_PARK))) || (grid && w[0] > lonToX(-74.01) && w[0] < lonToX(-73.93) && w[1] > latToY(40.80) && w[1] < latToY(40.74) && !within(w, CENTRAL_PARK))) && (l.bridge ? opened <= Y || !spans(l.pts[i], l.pts[i + 1]) : !wetHere(m));
      if (!ok) { flush(); continue; }
      if (!run.length) run.push(l.pts[i]);
      run.push(l.pts[i + 1]);
    }
    flush();
    for (const e of ELS) if (now(e) && l.name && e.road.test(l.name)) {
      const pts = l.pts.filter((p) => { const [x, y] = toW(p); return y < latToY(e.south) && y > latToY(e.north) && x > lonToX(e.west ?? -75) && x < lonToX(e.east ?? -73); });
      if (pts.length > 1) out.lines.push({ cls: C.rail, pts, bridge: true, oneway: false });
    }
  }
  const lay = (s: Shape, l: Omit<Line, 'pts'>, dry: boolean) => {
    if (!here(s, side * 0.1)) return;
    let run: Pt[] = [];
    const flush = () => { if (run.length > 1) out.lines.push({ ...l, pts: run }); run = []; };
    for (let i = 0; i + 1 < s.pts.length; i++) {
      const [a, b] = [s.pts[i], s.pts[i + 1]].map(([x, y]) => [x * n - t.id.x, y * n - t.id.y] as Pt), steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08));
      for (let k = 0; k < steps; k++) {
        const p: Pt = [a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps], q: Pt = [a[0] + ((b[0] - a[0]) * (k + 1)) / steps, a[1] + ((b[1] - a[1]) * (k + 1)) / steps], m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (m[0] < -pad || m[0] > 1 + pad || m[1] < -pad || m[1] > 1 + pad || (dry && wetHere(m))) { flush(); continue; }
        if (!run.length) run.push(p);
        run.push(q);
      }
    }
    flush();
  };
  // streets closed since, but not where one still runs
  const kept = out.lines.filter((l) => isStreet(l.cls)), metre = M * n, plain = (name = '') => name.replace(/^(East|West) (?=\D)/, '');
  for (const s of closed) {
    if (!here(s)) continue;
    const [bx0, by0, bx1, by1] = [(s.box[0] - 50 * M) * n - t.id.x, (s.box[1] - 50 * M) * n - t.id.y, (s.box[2] + 50 * M) * n - t.id.x, (s.box[3] + 50 * M) * n - t.id.y];
    const beside = kept.flatMap((l) => l.pts.slice(1).map((b, i) => ({ a: l.pts[i], b, same: plain(l.name) === plain(s.name) }))).filter(({ a, b }) => Math.max(a[0], b[0]) > bx0 && Math.min(a[0], b[0]) < bx1 && Math.max(a[1], b[1]) > by0 && Math.min(a[1], b[1]) < by1);
    /** still there, if perhaps wider now and so a little to one side */
    const stands = (p: Pt, ux: number, uy: number) => beside.some(({ a, b, same }) => {
      const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y), along = ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (d || 1);
      return along >= 0 && along <= d && Math.abs(x * ux + y * uy) > 0.94 * d && Math.abs((p[0] - a[0]) * y - (p[1] - a[1]) * x) / d < (same && !/^\d|t \d/.test(s.name) ? 40 : 15) * metre;
    });
    const edge = (p: Pt) => p[0] < 0 || p[0] > 1 || p[1] < 0 || p[1] > 1; // (it goes on in the next tile)
    let run: Pt[] = [], began = 0;
    const flush = () => { if (run.length > 1 && Math.hypot(run[0][0] - run[run.length - 1][0], run[0][1] - run[run.length - 1][1]) > (edge(run[0]) || edge(run[run.length - 1]) ? 14 : 35) * metre) out.lines.push({ cls: C.minor, name: s.name, bridge: false, oneway: false, pts: run }); run = []; };
    for (let i = 0; i + 1 < s.pts.length; i++) {
      const [a, b] = [s.pts[i], s.pts[i + 1]].map(([x, y]) => [x * n - t.id.x, y * n - t.id.y] as Pt), d = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.max(1, Math.ceil(d / Math.max(12 * metre, 0.01)));
      for (let k = 0; k < steps; k++) {
        const at = (u: number): Pt => [a[0] + ((b[0] - a[0]) * u) / steps, a[1] + ((b[1] - a[1]) * u) / steps], m = at(k + 0.5);
        if (m[0] < -pad || m[0] > 1 + pad || m[1] < -pad || m[1] > 1 + pad || wetHere(m) || (RURAL && !laidOut(toW(m), s.name)) || stands(m, (b[0] - a[0]) / d, (b[1] - a[1]) / d)) { flush(); continue; }
        // (long pieces, for the houses to stand along)
        if (!run.length) { run.push(at(k), at(k + 1)); began = i; } else if (began === i) run[run.length - 1] = at(k + 1); else { run.push(at(k + 1)); began = i; }
      }
    }
    flush();
  }
  for (const r of roads) lay(r, { cls: Y < 1650 ? C.minor : C.tertiary, name: r.name, bridge: false, oneway: false }, true);
  if (!bare) for (const h of homes) for (const s of h.streets) if (!s.road) lay(s, { cls: C.minor, name: s.name ?? '', bridge: false, oneway: false }, true);
  for (const r of rails) lay(r, { cls: C.rail, bridge: r.bridge, oneway: false }, !r.bridge);
  return out;
}

// ------------------------------------------------------------- buildings
type Rgb = [number, number, number];
const hex = (h: string): Rgb => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const PAINT = {
  dutch: ['#c4674a', '#d9a066', '#b4553e', '#e0c08e', '#cf7f56', '#e8d3a4'].map(hex), timber: ['#a9825c', '#b8946a', '#94704f', '#c9ab80'].map(hex),
  georgian: ['#b5604a', '#a5523f', '#c27a5c', '#e6d3ac', '#d8c092', '#b0584a'].map(hex), shed: ['#a7785a', '#8f9a93', '#b98a62', '#9c6b55'].map(hex), works: ['#b8654c', '#a95c48', '#c98a63'].map(hex),
};
const bare = { pri: 1, use: 0, done: false, notable: false, weight: 1.3, tall: 0 };
const make = (x: number, y: number, rot: number, w: number, d: number, h: number, more: Partial<Building>): Building => ({ ...bare, x, y, ax: Math.cos(rot), ay: Math.sin(rot), w, d, h, area: w * d, rank: hash(Math.round(x * 1e9), Math.round(y * 1e9), 20), ...more });
class Taken {
  private cells = new Map<number, Building[]>();
  constructor(all: Building[] = []) { all.forEach((b) => this.add(b)); }
  private k(x: number, y: number) { return Math.floor(x / (40 * M)) * 8388608 + Math.floor(y / (40 * M)); }
  add(b: Building) { const k = this.k(b.x, b.y), a = this.cells.get(k); if (a) a.push(b); else this.cells.set(k, [b]); }
  free(x: number, y: number, r: number) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const b of this.cells.get(this.k(x + i * 40 * M, y + j * 40 * M)) ?? []) if (Math.hypot(b.x - x, b.y - y) < (r + Math.min(b.w, b.d) / 2) * M) return false; return true; }
}
const lot = (cls: string, year: number, side = 3, frame = 0.3, works = 0) => ({ cls, year, side, nycha: false, frame, works });
/** One house in a row, by where and when. */
function rowHouse(p: Pt, k: number, q: number): { w: number; d: number; h: number; gap: number; more: Partial<Building> } {
  if (Y < 1700) return { w: 6.5 + 2.5 * k, d: 10 + 4 * q, h: 7.5 + 2.5 * k, gap: 0.3, more: q < 0.72 ? { wear: { proto: 'dutchHouse', tints: PAINT.dutch } } : { wear: { proto: 'houseBrown', tints: PAINT.timber } } };
  if (Y < 1800) return { w: 7 + 2 * k, d: 11 + 4 * q, h: 8.5 + 3 * k, gap: 0.1, more: q < 0.18 ? { wear: { proto: 'dutchHouse', tints: PAINT.dutch } } : q < 0.72 ? { wear: { proto: 'federal', tints: PAINT.georgian } } : { wear: { proto: q < 0.86 ? 'houseRed' : 'houseBrown', tints: PAINT.georgian } } };
  const manhattan = p[0] < lonToX(-73.97) && p[1] < latToY(40.7) && p[0] > lonToX(-74.02), downtown = manhattan && p[1] > latToY(40.7195);
  if (downtown && p[0] < lonToX(-74.0005)) return { w: 8 + 4 * k, d: 20 + 8 * q, h: 14 + 7 * k, gap: 0.02, more: { lot: lot('L1', 1858), wear: q < 0.34 ? { proto: 'castIron', tints: ['#ece4d4', '#dfd3bd', '#d8dcd8', '#e6cfb2'].map(hex) } : q < 0.66 ? { proto: 'loft', tints: ['#c0755a', '#d8c7aa', '#b9694f', '#cdb79a', '#a96350'].map(hex) } : { proto: 'tenement', tints: PAINT.georgian } } };
  if (manhattan && p[1] > latToY(40.7300)) return { w: 7.5 + 1.5 * k, d: 13 + 4 * q, h: 11 + 5 * k, gap: 0.03, more: { lot: q < 0.4 ? lot('C4', 1862) : lot(q < 0.6 ? 'B2' : 'A4', 1850) } };
  if (manhattan) return { w: 7 + 1.5 * k, d: 14 + 3 * q, h: 11.5 + 2.5 * k, gap: p[1] < latToY(40.752) ? 0.35 : 0.06, more: { lot: lot('A4', q < 0.75 ? 1875 : 1860) } };
  return { w: 6.8 + 1.5 * k, d: 12 + 3 * q, h: 9 + 3 * k, gap: 0.14, more: { lot: lot(q < 0.45 ? 'B2' : 'A4', q < 0.7 ? 1855 : 1875) } };
}
const CLAPBOARD = ['#f6edda', '#f3dfb4', '#e7d7c3', '#f2e6d2', '#dcc7a6'].map(hex), SHINGLES = ['#b08d68', '#a07f5e', '#c2a27c', '#94735a'].map(hex);
/** The villages' churches and halls, then a house on each lot, most with a barn behind. */
function villageHouses(taken: Taken, add: (b: Building) => void) {
  for (const { v } of homes) for (const r of v.raised) {
    const x = lonToX(r.at[0]), y = latToY(r.at[1]), a = ((180 - r.front) * Math.PI) / 180, top = { weight: 9, notable: true, rank: 0, pri: 1e6 };
    add(r.what === 'dutchChurch' ? make(x, y, a, 25, 21, 25, { ...top, wear: { proto: 'dutchChurch', tints: ['#b9ab95', '#c4b59c'].map(hex) } }) : r.what === 'octagon' ? make(x, y, a, 23, 23, 24, { ...top, wear: { proto: 'octagon', tints: (v.id === 'new-utrecht' ? ['#b9ab95', '#c4b59c'] : ['#a98a68', '#b39674']).map(hex) } }) : r.what === 'church' ? make(x, y, a, 18, 32, 18, { ...top, use: 1 }) : r.what === 'mill' ? make(x, y, a, 9, 9, 17, { ...top, wear: { proto: 'villageMill', tints: SHINGLES } })
      : r.what === 'meeting' ? make(x, y, a, 13, 11, 9, { ...top, wear: { proto: 'colonial', tints: SHINGLES } }) : r.what === 'hall' ? make(x, y, a, 15, 11, 11, { ...top, wear: { proto: 'federal', tints: CLAPBOARD } }) : make(x, y, a, 14, 9, 8, { ...top, wear: { proto: 'dutchFarm', tints: PAINT.dutch } }));
  }
  for (const l of lots()) {
    const { x, y, k, q } = l, old = Y < 1700 ? k < 0.75 : Y < 1800 ? k < 0.62 : k < 0.24;
    if (!taken.free(x, y, 9)) continue;
    // gable or long side to the road, in three sizes
    const size = k < 0.2 ? 0.82 : k > 0.8 ? 1.2 : 1, turned = hash(Math.round(x * 1e8), Math.round(y * 1e8), 65) < 0.35 ? Math.PI / 2 : 0;
    add(make(x, y, l.rot + turned, (old ? 13 : 10) * size, 9 * size, (old ? 7.5 : 8.5) * size, { weight: 3 + 4 * q, notable: true, pri: 1e5 + 1e4 * q, wear: old ? { proto: 'dutchFarm', tints: k < 0.3 ? PAINT.dutch : SHINGLES } : { proto: Y < 1700 ? 'houseBrown' : 'colonial', tints: Y < 1700 ? PAINT.timber : CLAPBOARD } }));
    const side = k < 0.5 ? -1 : 1, back = 36 + 8 * q, bx = x + (l.ox * back - l.oy * side * l.wide * 0.2) * M, by = y + (l.oy * back + l.ox * side * l.wide * 0.2) * M;
    // a barn to every two or three houses, well behind them, and only once the houses stand
    if (hash(Math.round(x * 1e8), Math.round(y * 1e8), 63) < 0.4 && !wetAt([bx, by]) && homes.every((h) => h.streets.every((s) => offLine([bx, by], s.line) > 30)) && taken.free(bx, by, 9)) add(make(bx, by, l.rot, 9, 12, 7.5, { weight: 1, rank: 0.85, pri: -1, wear: { proto: 'barn', tints: ['#a7825c', '#9c7350', '#8d6a4b', '#a8553f'].map(hex) } }));
  }
}
/** Past the villages' own lots, on ground baked for their sake alone: it gets no more trees up close than it had from afar. */
export const offVillage = (x: number, y: number) => homes.length > 0 && !inVillage([x, y], 45) && !CLOSE[ERA!.id].some((b) => x > lonToX(b.west) && x < lonToX(b.east) && y > latToY(b.north) && y < latToY(b.south));
/** in or by a village baked close up: few kinds of tree and no great stones, to be quick to draw */
export const byHomes = (x: number, y: number) => homes.length > 0 && !CLOSE[ERA!.id].some((b) => x > lonToX(b.west) && x < lonToX(b.east) && y > latToY(b.north) && y < latToY(b.south)) && inVillage([x, y], 400);
/** outside what was baked at z13 and z14 before */
export const beyondWide = (x: number, y: number) => !!ERA && !(x > lonToX(WIDE.west) && x < lonToX(WIDE.east) && y > latToY(WIDE.north) && y < latToY(WIDE.south));
/** One at the edge of town, on its own lot. */
const cottage = (k: number, q: number): ReturnType<typeof rowHouse> => ({ w: 8 + 3 * k, d: 8 + 2 * q, h: 5.5 + 2.5 * k, gap: 0.35, more: { weight: 1.8, wear: q < 0.45 ? { proto: 'houseBrown', tints: PAINT.timber } : q < 0.75 ? { proto: Y < 1700 ? 'dutchHouse' : 'houseRed', tints: PAINT.dutch } : { proto: Y < 1700 ? 'dutchFarm' : 'colonial', tints: ['#f6edda', '#f3dfb4', '#e7d7c3', '#f2e6d2'].map(hex) } } });
/** squares of 2 m within 8 m of a railroad in the open, from the lines that the year's trains run on (public/life) */
const beds = (() => {
  // `els`: only under the middle of one, for the few buildings that would stand in its street
  const els = new Set<number>(), file = `public/life/nyc-${Y}.json`, side = 2 * M, key = (x: number, y: number) => Math.floor(y / side) * 67108864 + Math.floor(x / side), beds = new Set<number>();
  const tracks: { kind: string; under?: boolean; ways: number[][] }[] = (existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).tracks) || [];
  for (const t of tracks) if ((t.kind === 'rail' || t.kind === 'el') && !t.under) for (const w of t.ways) for (let i = 0; i + 3 < w.length; i += 2) {
    const dx = w[i + 2] - w[i], dy = w[i + 3] - w[i + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / side));
    if (t.kind === 'el') { for (let q = 0; q <= n; q++) els.add(key(w[i] + (dx * q) / n, w[i + 1] + (dy * q) / n)); continue; }
    for (let q = 0; q <= n; q++) for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (u * u + v * v <= 17) beds.add(key(w[i] + (dx * q) / n + u * side, w[i + 1] + (dy * q) / n + v * side));
  }
  return { any: beds.size > 0, at: (x: number, y: number) => beds.has(key(x, y)), el: (x: number, y: number) => els.has(key(x, y)) };
})();
export const trackAt = beds.at;
/** Does an el run through it? Its outer metres don't count: corners of real buildings come close. */
function underEl(b: Building) {
  const w = b.w - 4, d = b.d - 4, nu = Math.ceil(w), nv = Math.ceil(d);
  if (w > 0 && d > 0) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - 0.5) * w, v = (j / nv - 0.5) * d; if (beds.el(b.x + (b.ax * u + b.ay * v) * M, b.y - (b.ay * u - b.ax * v) * M)) return true; }
  return false;
}
function onTrack(b: Building) {
  if (!beds.any) return false;
  const nu = Math.ceil(b.w / 2), nv = Math.ceil(b.d / 2);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - 0.5) * b.w, v = (j / nv - 0.5) * b.d; if (beds.at(b.x + (b.ax * u + b.ay * v) * M, b.y - (b.ay * u - b.ax * v) * M)) return true; }
  return false;
}
const manhattan = (x: number, y: number) => x > lonToX(-74.02) && x < lonToX(-73.93) && y < latToY(40.7) && (x < lonToX(-73.97) || y < latToY(40.745));
/** Behind the houses, where a block is deeper than two rows of them: workshops, stables and rear houses, in rows of their own, with yards between. */
function backLots(pieces: Piece[], index: RoadIndex, free: (b: Building) => boolean, put: (b: Building) => void) {
  for (const row of [47, 71, 95, 119]) for (const s of pieces) {
    const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / M;
    if (L < 6 || !isStreet(s.cls) || built([(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2]) < 0.95) continue;
    const ux = (s.b[0] - s.a[0]) / (L * M), uy = (s.b[1] - s.a[1]) / (L * M);
    for (const e of [-1, 1]) for (let run = 0; run < L;) {
      const k = hash(Math.round((s.a[0] + ux * run * M) * 1e8), Math.round((s.a[1] + uy * run * M) * 1e8), e + row), q = hash(Math.round(k * 1e6), row, 62), wide = 8 + 5 * k, at = run + wide / 2;
      run += wide;
      if (at > L || hash(Math.round(q * 1e6), row, 63) < (Y < 1900 || manhattan(s.a[0], s.a[1]) ? 0.3 : 0.85)) continue;
      const x = s.a[0] + (ux * at - uy * row * e) * M, y = s.a[1] + (uy * at + ux * row * e) * M, r = index.nearest(x, y);
      if (r && r.d / M < row - 2.5) continue; // no deeper than that
      const b = make(x, y, Math.atan2(-uy, ux), wide * 0.97, 9 + 3 * q, Y < 1900 ? 5.5 + 4.5 * k : q < 0.75 ? 7 + 6 * k : 5 + 2 * k, { wear: q < 0.4 ? { proto: 'loft', tints: ['#c0755a', '#b9694f', '#a96350', '#cdb79a'].map(hex) } : q < 0.75 ? { proto: 'tenement', tints: PAINT.georgian } : { proto: Y < 1900 ? 'barn' : 'loft', tints: ['#b5533f', '#a8553f', '#a7825c', '#9c7350'].map(hex) } });
      if (free(b) && !OPEN.has(groundAt([x, y]))) put(b);
    }
  }
}
/** Rows of houses along the streets of the towns, farms along the roads between them, sheds on the piers. */
export function oldBuildings(pieces: Piece[], index: RoadIndex): Building[] {
  const out: Building[] = [], taken = new Taken(), add = (b: Building) => { if (onTrack(b)) return; out.push(b); taken.add(b); };
  const setback = Y < 1700 ? 5.5 : Y < 1800 ? 7 : 9.5;
  if (Y > 1650) for (const s of pieces) {
    const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / M, share = L < 6 ? 0 : built([(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2]);
    if (share < 0.02) continue;
    const ux = (s.b[0] - s.a[0]) / (L * M), uy = (s.b[1] - s.a[1]) / (L * M);
    for (const e of [-1, 1]) for (let run = 0, i = 0; run < L; i++) {
      const g: Pt = [s.a[0] + ux * run * M, s.a[1] + uy * run * M], k = hash(Math.round(g[0] * 1e8), Math.round(g[1] * 1e8), e), q = hash(Math.round(g[1] * 1e8), Math.round(g[0] * 1e8), e + 5), alone = share < 0.2 + 0.5 * hash(Math.round(g[0] * 1e8), e, 39), h = alone ? cottage(k, q) : rowHouse(g, k, q);
      const at = run + h.w / 2, off = setback + h.d / 2, x = s.a[0] + (ux * at - uy * off * e) * M, y = s.a[1] + (uy * at + ux * off * e) * M;
      run += h.w;
      if (at > L || hash(i, Math.round(g[0] * 1e8), 9) < h.gap || (share < 1 && hash(Math.round(g[1] * 1e8), i, 40) > share) || !taken.free(x, y, h.w * 0.46)) continue;
      const r = index.nearest(x, y);
      if (r && r.d / M < off - 2.5) continue; // a cross street
      if (wetAt([x, y]) || wetAt([x - uy * e * h.d * 0.5 * M, y + ux * e * h.d * 0.5 * M])) continue;
      const church = Y > 1700 && k > 0.9945 && !alone;
      add(church ? make(x, y, Math.atan2(-uy, ux), 13, 24, 13, { use: 1, notable: true }) : make(x, y, Math.atan2(-uy, ux), h.w, h.d, h.h, h.more));
    }
  }
  villageHouses(taken, add);
  if (Y > 1800) backLots(pieces, index, (b) => taken.free(b.x, b.y, b.w * 0.46), add);
  // farms: a house and a barn a little way off the road
  const farm = (x: number, y: number, rot: number, k: number) => {
    if (wetAt([x, y]) || inVillage([x, y], 20) || fringe([x, y]) > -FRINGE.out * 0.5 || within([x, y], CENTRAL_PARK) || !taken.free(x, y, 40)) return;
    add(make(x, y, rot, 11 + 3 * k, 9, 8, { wear: Y < 1700 || k < 0.35 ? { proto: Y < 1800 ? 'dutchFarm' : 'houseRed', tints: PAINT.dutch } : { proto: k < 0.7 ? 'colonial' : 'houseBlue', tints: ['#f6edda', '#f3dfb4', '#e7d7c3', '#f2e6d2'].map(hex) }, weight: 5, notable: true }));
    const bx = x + (Math.cos(rot) * 24 - Math.sin(rot) * 12) * M, by = y - (Math.sin(rot) * 24 + Math.cos(rot) * 12) * M;
    if (!wetAt([bx, by])) add(make(bx, by, rot + 1.57, 11, 16, 8.5, { wear: { proto: 'barn', tints: ['#b5533f', '#a8553f', '#a7825c', '#9c7350'].map(hex) }, weight: 3 }));
  };
  if (Y > 1650) for (const r of roads) {
    let carry = 120;
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const [a, b] = [r.pts[i], r.pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) / M, ux = (b[0] - a[0]) / (L * M), uy = (b[1] - a[1]) / (L * M);
      for (; carry < L;) {
        const x = a[0] + ux * carry * M, y = a[1] + uy * carry * M, k = hash(Math.round(x * 1e8), Math.round(y * 1e8), 31), e = k < 0.5 ? -1 : 1;
        farm(x - uy * e * 34 * M, y + ux * e * 34 * M, Math.atan2(-uy, ux), hash(Math.round(y * 1e8), Math.round(x * 1e8), 32));
        carry += (Y < 1700 ? 900 : Y < 1800 ? 330 : 210) * (0.6 + k);
      }
      carry -= L;
    }
  }
  if (Y > 1700) {
    const step = (Y < 1800 ? 620 : 380) * M, a = [lonToX(-74.26), latToY(40.92)], b = [lonToX(-73.69), latToY(40.49)];
    for (let j = 0; a[1] + j * step < b[1]; j++) for (let i = 0; a[0] + i * step < b[0]; i++) {
      const x = a[0] + (i + hash(i, j, 41)) * step, y = a[1] + (j + hash(i, j, 42)) * step;
      if (hash(i, j, 43) < settled(x, y) * 0.8 && wooded(x, y) < 0.05) farm(x, y, TURN + (hash(i, j, 44) < 0.5 ? 0 : 1.57), hash(i, j, 45));
    }
  }
  out.push(...pierSheds());
  return out;
}
const pierSheds = () => (Y < 1800 ? [] : allPiers().filter((_, i) => i % 5).map((p) => make(p.mid[0] + p.ax * 4 * M, p.mid[1] - p.ay * 4 * M, Math.atan2(p.ay, p.ax), p.w * 0.82, p.d * 0.7, Y < 1900 ? 7 : 11, { wear: { proto: 'pierShed', tints: PAINT.shed }, weight: 4 })));

/** Houses along the streets of 1911 and 1955 where nothing stands today: car parks, plazas and building sites. */
export function fillGaps(all: Building[], pieces: Piece[], index: RoadIndex): Building[] {
  const x0 = lonToX(-74.05), y0 = latToY(40.90), cell = 4 * M, w = Math.ceil((lonToX(-73.75) - x0) / cell), h = Math.ceil((latToY(40.57) - y0) / cell), full = new Uint8Array(w * h);
  // Manhattan, and in 1911 all that was town already in 1865, Brooklyn's housing projects among it
  const core = (p: Pt) => (p[0] > lonToX(-74.02) && p[0] < lonToX(-73.93) && p[1] > latToY(40.835) && p[1] < latToY(40.70)) || (Y < 1930 && towns.some((t) => within(p, t)));
  /** every square of a building's plan, grown by `pad` metres: takes them, or says whether all are free */
  const plan = (b: Building, pad: number, take: boolean) => {
    const hw = b.w / 2 + pad, hd = b.d / 2 + pad;
    for (let v = -hd; v <= hd + 0.01; v += Math.min(3, hd)) for (let u = -hw; u <= hw + 0.01; u += Math.min(3, hw)) {
      const i = Math.floor((b.x + (b.ax * u + b.ay * v) * M - x0) / cell), j = Math.floor((b.y - (b.ay * u - b.ax * v) * M - y0) / cell);
      if (i < 0 || j < 0 || i >= w || j >= h) return false;
      if (take) full[j * w + i] = 1; else if (full[j * w + i]) return false;
    }
    return true;
  };
  for (const b of all) plan(b, 1, true);
  const added: Building[] = [], period = Y < 1930 ? 1898 : 1922;
  for (const s of pieces) {
    const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / M;
    if (L < 12 || !isStreet(s.cls) || !core(s.a)) continue;
    const ux = (s.b[0] - s.a[0]) / (L * M), uy = (s.b[1] - s.a[1]) / (L * M);
    const island = Y > 1930 || manhattan(s.a[0], s.a[1]) || s.a[1] < latToY(40.75);
    for (const e of [-1, 1]) for (let run = 6; run < L - 6;) {
      const k = hash(Math.round((s.a[0] + ux * run * M) * 1e8), Math.round((s.a[1] + uy * run * M) * 1e8), e + 60), q = hash(Math.round(k * 1e6), e, 61), wide = 7.6 + 5 * k, deep = 17 + 6 * q, at = run + wide / 2, off = 10.5 + deep / 2;
      run += wide;
      const b = make(s.a[0] + (ux * at - uy * off * e) * M, s.a[1] + (uy * at + ux * off * e) * M, Math.atan2(-uy, ux), wide * 0.99, deep, island ? 13 + 6 * q : 9.5 + 4 * q, { lot: lot(island ? (q < 0.62 ? 'C4' : q < 0.85 ? 'C7' : 'L1') : q < 0.5 ? 'B2' : 'A4', period) });
      if (!island && hash(Math.round(q * 1e6), e, 64) < 0.38) continue; // (rows with gaps: enough to say town, at a price)
      if (!plan(b, -0.5, false) || onTrack(b) || underEl(b) || overWater(b)) continue;
      const r = index.nearest(b.x, b.y);
      if ((r && r.d / M < off - 3) || OPEN.has(groundAt([b.x, b.y]))) continue;
      plan(b, 0, true); added.push(b);
    }
  }
  if (Y < 1930) {
    // elsewhere only where the houses stand close: much of the rest was still fields
    const side = 100 * M, count = new Map<string, number>(), key = (x: number, y: number) => `${Math.floor(x / side)},${Math.floor(y / side)}`;
    for (const b of all) count.set(key(b.x, b.y), (count.get(key(b.x, b.y)) ?? 0) + 1);
    const close = (b: Building) => { let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) n += count.get(key(b.x + i * side, b.y + j * side)) ?? 0; return n > 90; };
    backLots(pieces, index, (b) => (core([b.x, b.y]) || close(b)) && plan(b, 2, false) && !onTrack(b) && !underEl(b) && !overWater(b), (b) => { plan(b, 0, true); added.push(b); });
  }
  return added;
}

/** squares of 2 m in the roadway of a street that is gone, where houses of today's plan may stand */
const roadway = (() => {
  const side = 2 * M, key = (x: number, y: number) => Math.floor(y / side) * 67108864 + Math.floor(x / side), on = new Set<number>();
  for (const { pts } of closed) for (let i = 0; i + 1 < pts.length; i++) {
    const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / side));
    for (let q = 0; q <= n; q++) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (u * u + v * v <= 10) on.add(key(pts[i][0] + (dx * q) / n + u * side, pts[i][1] + (dy * q) / n + v * side));
  }
  return (b: Building, less = 0) => {
    const w = Math.max(0, b.w - less), d = Math.max(0, b.d - less), nu = Math.max(1, Math.ceil(w / 2)), nv = Math.max(1, Math.ceil(d / 2));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - 0.5) * w, v = (j / nv - 0.5) * d; if (on.has(key(b.x + (b.ax * u + b.ay * v) * M, b.y - (b.ay * u - b.ax * v) * M))) return true; }
    return false;
  };
})();

/** The East River piers of 23rd to 28th Street, where Waterside Plaza and its neighbours stand today: nobody lived out there */
const WATERSIDE = shape([[-73.97456, 40.73555], [-73.97442, 40.73519], [-73.97356, 40.73490], [-73.97244, 40.73580], [-73.97232, 40.73818], [-73.97327, 40.73818], [-73.97333, 40.73688], [-73.97380, 40.73652], [-73.97380, 40.73616], [-73.97404, 40.73562]]), overWater = (b: Building) => Y < 1930 && within([b.x, b.y], WATERSIDE);

/** Idlewild and La Guardia: hangars and terminals of today, where there was a field or a marsh */
const AIRFIELDS = [shape([[-73.8230, 40.6480], [-73.8200, 40.6620], [-73.7860, 40.6625], [-73.7470, 40.6520], [-73.7450, 40.6300], [-73.7700, 40.6200], [-73.8000, 40.6280]]), shape([[-73.8890, 40.7690], [-73.8710, 40.7690], [-73.8580, 40.7650], [-73.8530, 40.7720], [-73.8700, 40.7870], [-73.8900, 40.7800]])];

/** What stands now, less whatever came later: a later building gives way to the sort it replaced, where the area was built up by then. */
export function wound(all: Building[]): Building[] {
  const cell = 380 * M, share = new Map<string, [number, number]>(), key = (b: { x: number; y: number }) => `${Math.floor(b.x / cell)},${Math.floor(b.y / cell)}`;
  const old = (b: Building) => { const y = b.lot?.year ?? 0; return y ? y <= Y : b.h < 19 && b.area < 1500; };
  for (const b of all) { const s = share.get(key(b)) ?? [0, 0]; s[1]++; if (old(b)) s[0]++; share.set(key(b), s); }
  const out: Building[] = [], stood: Building[] = [];
  for (const b of all) {
    if (wetAt([b.x, b.y]) || AIRFIELDS.some((a) => within([b.x, b.y], a))) continue;
    if (old(b)) { if (roadway(b, 12)) { stood.push(b); continue; } if (Y < 1930 && b.h > 45) b.h = Math.min(b.h, 62); out.push(b); continue; }
    const [n, of] = share.get(key(b))!, core = b.x > lonToX(-74.02) && b.x < lonToX(-73.93) && b.y > latToY(40.83) && b.y < latToY(40.70);
    if (!core && n / of < (Y < 1930 ? 0.42 : 0.3)) continue;
    const k = b.rank, mid = b.y < latToY(40.77) && b.y > latToY(40.74), works = (b.lot?.works ?? 0) > 0.12, period = Y < 1930 ? 1898 : 1922;
    const dress = (front: number, q: number) => (works || (mid && q < 0.45) ? lot('L1', period) : front > 14 ? lot('C1', period) : lot(q < 0.7 ? 'C4' : 'A4', period, 3, b.lot?.frame ?? 0.3, 0));
    const tall = (q: number) => (works ? 16 + 10 * q : 13.8 + 5 * q);
    if (b.area < 380) { if (!onTrack(b) && !roadway(b)) out.push({ ...b, h: Math.min(b.h, tall(k)), lot: dress(b.w, k), notable: false, signs: false }); continue; }
    // a big one stands on a row's worth of lots, facing out both ways
    const long = Math.max(b.w, b.d), wide = Math.min(b.w, b.d), turned = b.d > b.w, rot = Math.atan2(b.ay, b.ax) + (turned ? Math.PI / 2 : 0), c = Math.cos(rot), s = Math.sin(rot), two = wide > 26, deep = two ? wide / 2 - 1.5 : Math.min(wide, 24);
    for (const e of two ? [-1, 1] : [0]) for (let at = -long / 2, i = 0; at < long / 2 - 5; i++) {
      const q = hash(Math.round(b.x * 1e9) + i, Math.round(b.y * 1e9) + e, 51), w = Math.min(works ? 12 + 6 * q : 7.6 + 5 * q, long / 2 - at), u = at + w / 2, v = e * (deep / 2 + 1);
      at += w;
      if (w < 5) continue;
      const one = make(b.x + (c * u - s * v) * M, b.y - (s * u + c * v) * M, rot, w * 0.99, Math.min(deep, works ? 26 : 20), tall(q), { lot: dress(w, q), weight: b.weight });
      if (!onTrack(one) && !roadway(one)) out.push(one);
    }
  }
  console.log(`${stood.length} buildings said to be older than ${Y} left out of streets closed since: ${stood.slice(0, 60).map((b) => `${b.lot?.year ?? '?'} ${Math.round(b.w)}x${Math.round(b.d)}@${yToLat(b.y).toFixed(4)},${xToLon(b.x).toFixed(4)}`).join(' ')}`);
  const dry = out.filter((b) => !overWater(b)), clear = dry.filter((b) => !underEl(b));
  if (clear.length < dry.length) console.log(`${dry.length - clear.length} buildings in the way of an el left out: ${dry.filter(underEl).slice(0, 40).map((b) => `${Math.round(b.w)}x${Math.round(b.d)}@${((Math.atan(Math.sinh(Math.PI * (1 - 2 * b.y))) * 180) / Math.PI).toFixed(4)},${(b.x * 360 - 180).toFixed(4)}`).join(' ')}`);
  return [...clear, ...pierSheds()];
}
