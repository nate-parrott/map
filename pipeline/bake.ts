// OSM vector tiles → clay tiles. Writes public/tiles/{city}/{z}/{x}/{y}.clay, models.bin, map.json.
import { mkdirSync, renameSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { latToY, lonToX, metersPerWorld as mpwAt } from '../src/shared/geo.ts';
import { MAX_LEVEL, MAX_SOURCE_LEVEL, MIN_LEVEL, type TileId, tileKey } from '../src/shared/region.ts';
import { drawnFront, fillKind, frontUnit, isStreet, landmarkUnit, lineClass, lotUnit, pinGap, pinUnit, POI_SCALE, poiGap, REAL, shiftAlong, SIGN_BACK, venueUnit } from '../src/shared/style.ts';
import type { Host, LabelData, MapManifest, MeshRange, Mooring, NodeData, Runway, StationData, Tenant, TileHeader } from '../src/shared/format.ts';
import { NEVER, TILE_MAGIC } from '../src/shared/format.ts';
import type { Clay } from './clay.ts';
import { buildFills, buildLines, Bytes, quadrant, type Ribbon } from './geometry.ts';
import { share } from './models/prototypes.ts';
import { BASES, LANDMARKS, PROTOS, protoIndex, VENUE_STYLE } from './models/index.ts';
import { CITY, ERA, TUNE, worldBox } from './city.ts';
import { fillGaps, oldBuildings, wound } from './era/index.ts';
import { type Business, businessId, findShopping, interest, loadBusinesses, markShopping, type Piece } from './commerce.ts';
import { loadContent, writePoiIndex } from './content.ts';
import { detailTiles, inCity, levelTiles } from './coverage.ts';
import { type Drive, findDrives } from './drives.ts';
import { inside, loadTile, type Pt, signedArea, type SourceTile } from './osm.ts';
import { type Building, face, hash2, makeBuilding, type Instance, placeLevel, type PlacedLandmark, Places, type PlacedPin, RoadIndex, USE } from './placement.ts';
import { survey } from './stock.ts';
import { arriving, crossings, streetNames } from './streets.ts';
import { csv, loadTransit } from './transit.ts';

// baked beside the live set and swapped in at the end, so the site never serves half a city
const SET = ERA ? `${CITY.id}-${ERA.id}` : CITY.id, OUT = (process.argv.includes('near') ? 'data/tiles.near' : 'data/tiles.next') + (ERA ? `-${ERA.id}` : ''), LIVE = `public/tiles/${SET}`, { center: CENTER } = CITY;
const MPW = mpwAt(latToY(CENTER.lat));
const M = 1 / MPW;
const t0 = Date.now();
const log = (s: string) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${s}`);

// ------------------------------------------------------------------ detail pass
const N15 = 2 ** 15;
const D = worldBox(CITY.detail);
const detail = { x0: Math.floor(D.x0 * N15) / N15, x1: (Math.floor(D.x1 * N15) + 1) / N15, y0: Math.floor(D.y0 * N15) / N15, y1: (Math.floor(D.y1 * N15) + 1) / N15 };
const buildings: Building[] = [];
const roads = new RoadIndex(90 * M);
const entrances: [number, number, number][] = [], runways: Runway[] = [], allPois: { name: string; kind: string; detail: string; x: number; y: number }[] = [];
type BridgePts = Map<string, Pt[]>;
const pieces: Piece[] = [];
const bridges: BridgePts = new Map(LANDMARKS.filter((l) => l.span).map((l) => [l.span!.road, []]));

for (const { x: tx, y: ty } of detailTiles()) {
  const t = loadTile({ z: 15, x: tx, y: ty }, true);
  if (!t) continue;
  const w = (p: Pt): Pt => [(tx + p[0]) / N15, (ty + p[1]) / N15];
  for (const l of t.lines) {
    if (!isStreet(l.cls) && !l.bridge) continue;
    if (l.name && bridges.has(l.name) && l.bridge) bridges.get(l.name)!.push(...l.pts.map(w));
    if (!isStreet(l.cls)) continue;
    for (let i = 0; i + 1 < l.pts.length; i++) {
      let p = l.pts[i], r = l.pts[i + 1];
      if (ERA) {
        // cut at the tile's own edges: going by the middle of each piece, below, now and then loses the one across the seam, and a house of that year would stand in the gap
        let t0 = 0, t1 = 1;
        for (const c of [0, 1]) { const d = r[c] - p[c], u = (0 - p[c]) / d, v = (1 - p[c]) / d; if (d) { t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } else if (p[c] < 0 || p[c] >= 1) t1 = -1; }
        if (t1 <= t0) continue;
        [p, r] = [[p[0] + (r[0] - p[0]) * t0, p[1] + (r[1] - p[1]) * t0], [p[0] + (r[0] - p[0]) * t1, p[1] + (r[1] - p[1]) * t1]];
      }
      const a = w(p), b = w(r), k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (60 * M)));
      const at = (q: number): Pt => [a[0] + ((b[0] - a[0]) * q) / k, a[1] + ((b[1] - a[1]) * q) / k];
      // the sliver of neighbouring tiles each tile carries would count twice
      for (let q = 0; q < k; q++) { const A = at(q), B = at(q + 1); if (Math.floor(((A[0] + B[0]) / 2) * N15) === tx && Math.floor(((A[1] + B[1]) / 2) * N15) === ty) pieces.push({ a: A, b: B, cls: l.cls, name: l.bridge ? '' : l.name ?? '', oneway: l.oneway, shops: 0 }); }
    }
  }
  for (const l of t.lines) if (l.cls === lineClass.runway && l.detail === 'runway') for (let i = 0; i + 1 < l.pts.length; i++) { const a = w(l.pts[i]), b = w(l.pts[i + 1]); runways.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], airport: '' }); }
  for (const p of t.pois) {
    const q = w(p.p);
    if (p.kind === 'subway_entrance') entrances.push([q[0], q[1], 0]);
    if (p.name) allPois.push({ name: p.name, kind: p.kind, detail: p.detail, x: q[0], y: q[1] });
  }
  const uses = t.pois.filter((p) => p.kind === 'place_of_worship' || p.kind === 'school').map((p) => ({ p: w(p.p), use: p.kind === 'school' ? USE.school : p.detail === 'christian' ? USE.church : USE.temple }));
  const industry = t.fills.filter((f) => f.kind === fillKind.industrial || f.kind === fillKind.railyard);
  const here: Building[] = [], middle = (r: Pt[]): Pt => [r.reduce((n, p) => n + p[0], 0) / r.length, r.reduce((n, p) => n + p[1], 0) / r.length];
  for (const b of t.buildings) {
    const o = orientedBox(b.ring.map((p) => { const q = w(p); return [q[0] * MPW, -q[1] * MPW] as Pt; }));
    if (!o || o.area < 25) continue;
    // no height, and other buildings on top: it lies underground, like the train shed that reaches from Grand Central to
    // 50th Street, and would keep all of theirs off the map
    if (!b.height && o.area > 3000 && t.buildings.filter((q) => q.height > 0 && inside(middle(q.ring), b.ring)).length > 1) continue;
    const x = o.cx * M, y = -o.cy * M;
    // a building cut by the tile seam appears in both tiles; the one holding its centre keeps it
    if (Math.floor(x * N15) !== tx || Math.floor(y * N15) !== ty) continue;
    const local: Pt = [x * N15 - tx, y * N15 - ty];
    const k = Math.sqrt(Math.min(1, o.area / (o.w * o.d)));
    const height = b.height || (o.area > 900 ? 9 : 8);
    if (height < 4.2 || o.area < 42) continue; // sheds and garages
    const ind = industry.some((f) => f.rings.some((r) => inside(local, r)));
    here.push({ x, y, ax: o.ax, ay: o.ay, w: o.w * k, d: o.d * k, h: height, area: o.area, pri: 0, use: ind ? USE.industrial : USE.none, done: false, rank: hash2(x * 3.3, y * 1.7), notable: false, weight: 1, tall: 0 });
  }
  for (const u of uses) {
    let best: Building | null = null, bd = 30 * M;
    for (const b of here) { const dd = Math.hypot(b.x - u.p[0], b.y - u.p[1]) - Math.sqrt(b.area) * 0.4 * M; if (dd < bd) { bd = dd; best = b; } }
    if (best && best.h < 40) best.use = u.use;
  }
  for (const b of here) {
    const vol = Math.log10(b.area * b.h);
    b.pri ||= hash2(b.x * 2.1, b.y * 5.7) * 1.5 + (vol - 3) * 0.35 + (b.use === USE.church ? 0.75 : b.use === USE.school || b.use === USE.temple ? 0.45 : 0) + (b.h > 60 ? 0.5 : 0);
    // churches, schools and towers carry the skyline, so they jump the queue
    b.notable = b.use === USE.church || b.use === USE.temple || b.h > 90 || (b.use === USE.school && b.rank < 0.5);
    buildings.push(b);
  }
}
const refill = (b: Building[]) => { buildings.length = 0; for (const q of b) buildings.push(q); };
if (CITY.id === 'nyc' && !(ERA && ERA.year < 1900)) log(`${survey(buildings, MPW)} of ${buildings.length} buildings found in the city's records`);
if (ERA && ERA.year >= 1900) { refill(wound(buildings)); log(`${buildings.length} of them, or what they replaced, in ${ERA.year}`); }
// The walls around Times Square wear lit signs: everything that looks onto Broadway or Seventh from 42nd Street to 49th.
if (CITY.id === 'nyc' && (!ERA || ERA.year > 1950)) {
  const a: Pt = [lonToX(-73.98685), latToY(40.7557)], b: Pt = [lonToX(-73.9841), latToY(40.7607)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
  let n = 0;
  for (const q of buildings) {
    const dx = q.x - a[0], dy = q.y - a[1], along = dx * ux + dy * uy, off = Math.abs(dy * ux - dx * uy) * MPW - Math.sqrt(q.area) / 2;
    if (along < 0 || along > l || off > 42 || q.h < 9) continue;
    // (OSM has only the podium, or nothing, for several of these towers)
    q.signs = q.notable = true; q.pri += 1; q.rank = Math.min(q.rank, 0.08); q.h = Math.max(q.h, q.area > 1200 ? 44 : 24); n++;
  }
  log(`${n} buildings with lit signs on Times Square`);
}
const businesses = ERA ? [] : loadBusinesses(allPois);
const shops: ReturnType<typeof findShopping> = ERA ? { index: new RoadIndex(60 * M), lengths: new Map() } : findShopping(pieces, businesses, M);
for (const p of pieces) roads.add(p.a, p.b, p.cls);
if (ERA && ERA.year < 1900) refill(oldBuildings(pieces, roads));
else if (ERA) { const more = fillGaps(buildings, pieces, roads); for (const b of more) buildings.push(b); log(`${more.length} houses where there are none today`); }
log(`${buildings.length} buildings, ${pieces.length} street pieces, ${businesses.length} businesses; ${(([...shops.lengths.values()].reduce((a, b) => a + b, 0)) / 1000).toFixed(0)} km of shopping streets, longest: ${[...shops.lengths].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([n, l]) => `${n} ${(l / 1000).toFixed(1)}`).join(', ')}`);
for (const e of entrances) {
  // stairs run along the pavement
  const r = roads.nearest(e[0], e[1]);
  e[2] = r ? Math.atan2(-r.uy, r.ux) + Math.PI / 2 : 0;
}

/** Minimum-area rectangle over edge directions. */
function orientedBox(r: Pt[]) {
  const area = Math.abs(signedArea(r));
  let best: { w: number; d: number; cx: number; cy: number; ax: number; ay: number; area: number } | null = null, ba = Infinity;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.8) continue;
    const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    let u0 = 1e18, u1 = -1e18, v0 = 1e18, v1 = -1e18;
    for (const [x, y] of r) { const u = x * ux + y * uy, v = -x * uy + y * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const ar = (u1 - u0) * (v1 - v0);
    if (ar < ba) { ba = ar; const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; best = { w: u1 - u0, d: v1 - v0, cx: cu * ux - cv * uy, cy: cu * uy + cv * ux, ax: ux, ay: uy, area }; }
  }
  return best;
}

// -------------------------------------------------------------------- landmarks
function isWater(p: Pt) {
  for (const z of [14, 13]) {
    const n = 2 ** z, tx = Math.floor(p[0] * n), ty = Math.floor(p[1] * n), t = loadTile({ z, x: tx, y: ty });
    if (!t) continue;
    const q: Pt = [p[0] * n - tx, p[1] * n - ty];
    return t.fills.some((f) => f.kind === fillKind.water && f.rings.reduce((c, r) => c !== inside(q, r), false));
  }
  return false;
}
const placed: PlacedLandmark[] = [];
LANDMARKS.forEach((l, landmarkIndex) => {
  let x = lonToX(l.lon), y = latToY(l.lat), rot = ((180 - l.front) * Math.PI) / 180;
  if (l.span) {
    let pts = bridges.get(l.span.road)!;
    if (l.span.ends) pts = l.span.ends.map(([lon, lat]) => [lonToX(lon), latToY(lat)] as Pt);
    if (pts.length < 2) { console.warn(`no road geometry for ${l.name}`); return; }
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    let xx = 0, xy = 0, yy = 0;
    for (const p of pts) { const a = p[0] - mx, b = -(p[1] - my); xx += a * a; xy += a * b; yy += b * b; }
    rot = 0.5 * Math.atan2(2 * xy, xx - yy);
    let lo = 1e9, hi = -1e9;
    for (const p of pts) { const u = (p[0] - mx) * Math.cos(rot) - (p[1] - my) * Math.sin(rot); lo = Math.min(lo, u); hi = Math.max(hi, u); }
    // centre the main span on the water it crosses
    let a = Infinity, b = -Infinity;
    if (!l.span.ends) for (let i = 0; i <= 200; i++) { const u = lo + ((hi - lo) * i) / 200; if (isWater([mx + Math.cos(rot) * u, my - Math.sin(rot) * u])) { a = Math.min(a, u); b = Math.max(b, u); } }
    const mid = a < b ? (a + b) / 2 : (lo + hi) / 2;
    x = mx + Math.cos(rot) * mid; y = my - Math.sin(rot) * mid;
    console.log(`  ${l.name}: OSM extent ${((hi - lo) * MPW).toFixed(0)} m, model ${l.span.total} m`);
  }
  if (!l.span && l.snap !== false) {
    // Square up with the real building: its walls fix the angle, `front` picks which side.
    let best: Building | null = null, bs = 0;
    for (const b of buildings) {
      const dx = (b.x - x) * MPW, dy = (b.y - y) * MPW;
      if (Math.abs(dx) > 120 || Math.abs(dy) > 120) continue;
      const inX = Math.abs(dx * b.ax - dy * b.ay) < b.w / 2 + 4, inY = Math.abs(dx * -b.ay - dy * b.ax) < b.d / 2 + 4;
      const score = (b.area * (inX && inY ? 1 : 0.1)) / (20 + Math.hypot(dx, dy));
      if (score > bs) { bs = score; best = b; }
    }
    if (best) {
      const wall = Math.atan2(best.ay, best.ax);
      const off = wall - rot, turn = off - Math.round(off / (Math.PI / 2)) * (Math.PI / 2);
      if (Math.abs(turn) < 0.45) rot += turn;
      if (Math.hypot(best.x - x, best.y - y) * MPW < 35) { x = best.x; y = best.y; }
    }
  }
  const b = l.clay.bounds();
  placed.push({ x, y, rot, hw: (b.hi[0] - b.lo[0]) / 2, hd: (b.hi[1] - b.lo[1]) / 2, cx: l.span ? 0 : (b.hi[0] + b.lo[0]) / 2, cy: (b.hi[1] + b.lo[1]) / 2, rank: l.rank, scale: l.scale, unitMeters: l.unitMeters, tall: b.hi[2], birth: 0, full: 0, span: l.span?.total, landmarkIndex });
});
// When landmarks appear, and how big. Importance sets when one is due; it also has to clear, at the
// size its model really covers on screen, everything already standing. Two things bend that:
// one with plenty of empty map around it comes early, and one that would fit if it were smaller
// squeezes in. Both start small and reach full size at `full`.
placed.sort((a, b) => a.rank - b.rank);
const SMALL = 0.6, DUE = [0, 10, 10.4, 11, 11.8], EARLY = [0, 10, 10, 10.3, 10.6], ROOM = [0, 0, 60, 60, 64];
/** px a model covers on screen around its own spot, seen at the usual tilt and facing north */
const cover = (l: PlacedLandmark, z: number, k: number) => {
  const u = landmarkUnit(z, l.unitMeters, l.scale, MPW) * k, d = LANDMARKS[l.landmarkIndex], tall = d.clay.bounds().hi[2], c = Math.abs(Math.cos(l.rot)), n = Math.abs(Math.sin(l.rot));
  return { w: (l.hw * c + l.hd * n) * u, down: (l.hw * n + l.hd * c) * 0.88 * u, up: ((l.hw * n + l.hd * c) * 0.88 + tall * 0.48) * u };
};
const radius = (l: PlacedLandmark, z: number, k: number) => (l.span ? 3 : Math.min(l.hw, l.hd) * 0.55 + Math.max(l.hw, l.hd) * 0.35) * landmarkUnit(z, l.unitMeters, l.scale, MPW) * k;
const sizeAt = (l: PlacedLandmark, z: number) => (l.full > l.birth && z < l.full ? SMALL + (1 - SMALL) * ((z - l.birth) / (l.full - l.birth)) ** 2 : 1);
/** px between two spots; a bridge counts from its nearest point */
const apart = (l: { x: number; y: number }, o: PlacedLandmark, z: number) => {
  let dx = l.x - o.x, dy = l.y - o.y;
  if (o.span) { const e = -dy, u = Math.max(-o.span * M * 0.5, Math.min(o.span * M * 0.5, dx * Math.cos(o.rot) + e * Math.sin(o.rot))); dx -= Math.cos(o.rot) * u; dy += Math.sin(o.rot) * u; }
  return Math.hypot(dx, dy) * 512 * 2 ** z;
};
function clears(l: PlacedLandmark, z: number, k: number) {
  const px = 512 * 2 ** z, a = cover(l, z, k);
  return placed.every((o) => {
    if (o === l || o.birth > z) return true;
    if (LANDMARKS[l.landmarkIndex].beside?.[0] === LANDMARKS[o.landmarkIndex].id) return true;
    const ko = sizeAt(o, z);
    if (apart(o, l, z) < (radius(l, z, k) + radius(o, z, ko)) * 1.08 || apart(l, o, z) < (radius(l, z, k) + radius(o, z, ko)) * 1.08) return false;
    if (l.span || o.span) return true;
    const b = cover(o, z, ko), dx = (l.x - o.x) * px, dy = (l.y - o.y) * px;
    const ox = Math.min(dx + a.w, b.w) - Math.max(dx - a.w, -b.w), oy = Math.min(dy + a.down, b.down) - Math.max(dy - a.up, -b.up);
    return ox <= 0 || oy <= 0 || ox * oy < 0.3 * Math.min(a.w * 2 * (a.up + a.down), b.w * 2 * (b.up + b.down));
  });
}
for (const l of placed) l.birth = l.full = 99;
for (let step = 100; step <= 175; step++) {
  const z = step / 10;
  for (const l of placed) if (l.birth > z) {
    const due = z >= (LANDMARKS[l.landmarkIndex].beside?.[1] ?? DUE[l.rank]), alone = !due && z >= EARLY[l.rank] && placed.every((o) => o.birth > z || apart(l, o, z) > ROOM[l.rank]);
    if (!due && !alone) continue;
    if (due && clears(l, z, 1)) { l.birth = l.full = z; continue; }
    if (!clears(l, z, SMALL)) continue;
    l.birth = z;
    // full size once it is due and there is room for it
    let f = Math.max(z + 0.6, DUE[l.rank]);
    while (f < z + 3 && !clears(l, f, 1)) f += 0.1;
    l.full = Math.round(f * 10) / 10;
  }
}
for (const l of placed) if (l.birth > 18) l.birth = l.full = 17.5;
log(`${placed.length} landmarks placed`);

// ------------------------------------------------- transit, venues: what gets a pin, and when
const transit: Awaited<ReturnType<typeof loadTransit>> = ERA ? { lines: [], ferryTrips: {}, stations: [], network: { routes: [], segments: [], before: {} } } : await loadTransit(MPW);
const content = await loadContent(allPois, LANDMARKS, businesses);
log(`${content.venues.length} venues, ${Object.keys(content.cards).length} cards, ${content.hoods.length} neighbourhoods`);
const nodes: NodeData[] = placed.map((l) => {
  const d = LANDMARKS[l.landmarkIndex];
  return { id: d.id, kind: 'landmark', name: d.name, model: PROTOS.length + l.landmarkIndex, x: l.x, y: l.y, rot: l.rot, birth: l.birth, rank: l.rank, height: d.clay.bounds().hi[2], radius: Math.max(l.hw, l.hd), scale: l.scale, unitMeters: l.unitMeters, span: l.span ?? 0, ...(l.full > l.birth ? { full: l.full } : {}) };
});
type Want = Omit<NodeData, 'birth'> & { floor: number };
const want: Want[] = [];
const bounds = PROTOS.map((p) => p.clay.bounds());
const stationData: StationData[] = transit.stations.map((s) => ({ id: s.id, name: s.name, x: s.p[0], y: s.p[1], kind: s.kind, routes: s.routes, stops: s.stops, node: -1 }));
transit.stations.forEach((s, station) => {
  const own = nodes.find((n) => { const st = LANDMARKS.find((l) => l.id === n.id)?.station; return st && s.stops.includes(st); });
  if (own) { own.station = station; stationData[station].node = nodes.indexOf(own); return; }
  const model = protoIndex[`station-${s.kind}`];
  let rot: number;
  if (s.kind === 'ferry') {
    // gangway to the land: the front looks out over the water
    let wx = 0, wy = 0;
    for (let a = 0; a < 24; a++) for (const d of [40, 80]) { const c = Math.cos((a * Math.PI) / 12), sn = Math.sin((a * Math.PI) / 12); if (isWater([s.p[0] + c * d * M, s.p[1] - sn * d * M])) { wx += c; wy += sn; } }
    rot = Math.hypot(wx, wy) > 1 ? Math.atan2(wx, -wy) : 0;
  } else {
    // along its tracks; where a street runs the same way, along the street
    const r = roads.nearest(s.p[0], s.p[1], (ux, uy) => Math.abs(ux * Math.cos(s.along) - uy * Math.sin(s.along)) > 0.94);
    const axis = r && r.d < 60 * M ? Math.atan2(-r.uy, r.ux) : s.along;
    // stairs run along the pavement (y); platforms and headhouses lie along the tracks (x)
    rot = s.kind === 'under' ? axis + Math.PI / 2 : axis;
    if (Math.cos(rot) < 0) rot += Math.PI; // of its two ends, show the one facing south
  }
  const rank = s.kind === 'ferry' ? 3 : s.routes.length >= 5 ? 1 : s.routes.length >= 3 ? 2 : 3;
  want.push({ id: s.id, kind: 'station', name: s.name, model, x: s.p[0], y: s.p[1], rot, rank, height: bounds[model].hi[2], radius: 4, scale: TUNE.stationSize[s.kind], unitMeters: 0, span: 0, station, floor: (s.kind === 'cut' && TUNE.cuts) || TUNE.stations[rank - 1] });
});
// A venue takes over the real building it is in, dressed in whatever that block is built of.
const BASE_OF: Record<string, string> = { brownstone: 'venue-row', bay: 'venue-row', shop: 'venue-brick', shopRow1: 'venue-row', shopRow2: 'venue-row', shopRow3: 'venue-row', shopBrick1: 'venue-brick', shopBrick2: 'venue-brick', shopBrick3: 'venue-brick', shopMid1: 'venue-stone', shopMid2: 'venue-stone', lowrise: 'venue-brick', midrise: 'venue-stone', slabTower: 'venue-brick', stoneTower: 'venue-stone', glassTower: 'venue-tower', houseRed: 'venue-house', houseBlue: 'venue-house', houseBrown: 'venue-house', warehouse: 'venue-ware', factory: 'venue-ware', stripmall: 'venue-ware',
  cape: 'venue-house', capeRed: 'venue-house', colonial: 'venue-house', colonialGreen: 'venue-house', tudor: 'venue-house', victorian: 'venue-house', victorianRed: 'venue-house', victorianBlue: 'venue-house', bungalow: 'venue-house', semi: 'venue-row', twin: 'venue-house', twinBlue: 'venue-house', federal: 'venue-row', rowBrick: 'venue-row', woodRow: 'venue-row',
  tenement: 'venue-brick', tenementShop1: 'venue-brick', tenementShop2: 'venue-brick', walkup: 'venue-brick', walkupShop: 'venue-brick', prewar: 'venue-brick', prewarShop: 'venue-brick', deco: 'venue-stone', prewarTower: 'venue-stone', whiteBrick: 'venue-brick', projects: 'venue-brick', gardenApts: 'venue-brick',
  infill: 'venue-brick', infillShop: 'venue-brick', condo: 'venue-tower', condoTower: 'venue-tower', castIron: 'venue-stone', castIronShop: 'venue-stone', loft: 'venue-ware', loftShop: 'venue-ware', workshop: 'venue-ware', workshopBlue: 'venue-ware', depot: 'venue-ware' };
const CELL = 100 * M, byCell = new Map<string, Building[]>();
for (const b of buildings) { const k = `${Math.floor(b.x / CELL)},${Math.floor(b.y / CELL)}`, a = byCell.get(k); if (a) a.push(b); else byCell.set(k, [b]); }
const tally: Record<string, number> = {};
/** How far (m) a spot is from a building's walls, 0 inside it, and where along its front. */
function beside(b: Building, x: number, y: number) {
  face(b, roads, MPW);
  const dx = (x - b.fx!) * MPW, dy = (y - b.fy!) * MPW, along = dx * b.ax - dy * b.ay, behind = -(dx * b.ay + dy * b.ax);
  return { b, along, gap: Math.hypot(Math.max(0, Math.abs(along) - b.w / 2), Math.max(0, -behind, behind - b.d)) };
}
/** The buildings a business there may be in, likeliest first. */
const hostsOf = (x: number, y: number, reach: number) => { const out: ReturnType<typeof beside>[] = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const b of byCell.get(`${Math.floor(x / CELL) + i},${Math.floor(y / CELL) + j}`) ?? []) { const q = beside(b, x, y); if (q.gap < reach) out.push(q); } return out.sort((p, q) => p.gap - q.gap || p.b.area - q.b.area); };
const frontAt = (b: Building, along: number) => ({ x: b.fx! + b.ax * along * M, y: b.fy! - b.ay * along * M });
const within = (b: Building, along: number) => { const room = Math.max(0, b.w / 2 - 3.2); return Math.max(-room, Math.min(room, along)); };
const hostOfVenue = new Map<string, { b: Building; along: number }>();
for (const v of content.venues) {
  if (v.open) { const model = protoIndex[`pin-${v.kind}`]; want.push({ id: v.id, kind: 'venue', name: v.name, model, x: v.x, y: v.y, rot: 0, rank: v.rank, height: bounds[model].hi[2], radius: 4, scale: 1.1, unitMeters: 0, span: 0, venue: v.kind, floor: TUNE.venues[v.rank - 1] }); continue; }
  const around: { b: Building; d: number; gap: number }[] = [];
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const b of byCell.get(`${Math.floor(v.x / CELL) + i},${Math.floor(v.y / CELL) + j}`) ?? []) { const d = Math.hypot(b.x - v.x, b.y - v.y) * MPW; if (d < 90) around.push({ b, d, gap: d - Math.sqrt(b.area) / 2 }); }
  around.sort((p, q) => p.gap - q.gap);
  const votes: Record<string, number> = {}, looks: { base: string; tint: [number, number, number] }[] = [];
  for (const { b, d } of around.slice(0, 24)) { face(b, roads, MPW); const k = makeBuilding(b, 16), base = BASE_OF[PROTOS[k.proto].name]; if (!base) continue; votes[base] = (votes[base] ?? 0) + 1 / (12 + d); looks.push({ base, tint: k.tint }); }
  const base = Object.entries(votes).sort((p, q) => q[1] - p[1])[0]?.[0] ?? 'venue-row';
  tally[base] = (tally[base] ?? 0) + 1;
  let x = v.x, y = v.y, rot = 0;
  const host = hostsOf(v.x, v.y, 12)[0];
  if (host) {
    const { b } = host, along = within(b, host.along);
    ({ x, y } = frontAt(b, along)); rot = Math.atan2(b.ay, b.ax);
    // its own little building stands for the real one until street zoom; a big one can stand behind it
    if (b.area < 900 && b.h < 45) b.hold = true;
    hostOfVenue.set(v.id, { b, along });
  } else {
    const r = roads.nearest(x, y);
    rot = r ? Math.atan2(-r.uy, r.ux) : 0;
    if (r && Math.sin(rot) * (r.px - x) + Math.cos(rot) * (r.py - y) < 0) rot += Math.PI; // the front looks at the street
  }
  want.push({ id: v.id, kind: 'venue', name: v.name, model: protoIndex[`pin-${v.kind}`], x, y, rot, rank: v.rank, height: BASES.find((q) => q.name === base)!.top + 3.5, radius: 4, scale: 1, unitMeters: 0, span: 0, venue: v.kind, base: BASES.findIndex((q) => q.name === base), tint: looks.find((q) => q.base === base)?.tint ?? [200, 150, 110], floor: TUNE.venues[v.rank - 1] });
}
log(`venue buildings: ${JSON.stringify(tally)}`);
// Each pin appears at the first zoom where it clears everything more important.
want.sort((a, b) => a.floor - b.floor || (a.kind === b.kind ? 0 : a.kind === 'station' ? -1 : 1));
for (const w of want) {
  let z = w.floor;
  for (; z < 17.4; z += 0.1) {
    const px = 1 / (512 * 2 ** z), roomy = w.base !== undefined ? Math.sqrt(venueUnit(z) / pinUnit(z)) : 1; // venues are larger than other pins
    const ok = nodes.every((o) => {
      if (o.birth > z) return true;
      const gap = pinGap(z) * px * (o.kind === 'station' ? 1 : roomy);
      const dx = Math.abs(o.x - w.x), dy = Math.abs(o.y - w.y);
      if (dx > 0.004 || dy > 0.004) return true;
      if (o.span) { const ux = Math.cos(o.rot), uy = -Math.sin(o.rot), u = Math.max(-o.span * M / 2, Math.min(o.span * M / 2, (w.x - o.x) * ux + (w.y - o.y) * uy)); return Math.hypot(w.x - o.x - ux * u, w.y - o.y - uy * u) > gap * 0.4; }
      return Math.hypot(dx, dy) > (o.kind === 'landmark' ? Math.min(o.radius, 8) * 0.8 * landmarkUnit(z, o.unitMeters, o.scale, MPW) * px + gap * 0.4 : gap);
    });
    if (ok) break;
  }
  const { floor: _floor, ...node } = w;
  nodes.push({ ...node, birth: Math.round(z * 10) / 10 });
  if (w.station !== undefined) stationData[w.station].node = nodes.length - 1;
}
// Where the wide views have nothing else to show, a well-known spot stands in: from far out, small
// at first. It steps aside for whatever nearby is due before it would have been itself.
const byRank = [1, 2].flatMap((rank) => nodes.filter((n) => n.kind === 'venue' && n.rank === rank));
for (const w of byRank) {
  const px = (o: NodeData, z: number) => { let dx = o.x - w.x, dy = o.y - w.y; if (o.span) { const u = Math.max(-o.span * M / 2, Math.min(o.span * M / 2, -(dx * Math.cos(o.rot) - dy * Math.sin(o.rot)))); dx += Math.cos(o.rot) * u; dy -= Math.sin(o.rot) * u; } return Math.hypot(dx, dy) * 512 * 2 ** z; };
  const there = (o: NodeData, z: number) => o !== w && o.birth <= z && !(o.away && z >= o.away[0] && z < o.away[1]);
  let early = 0;
  for (let z = w.rank === 1 ? 11 : 11.4; z < w.birth - 0.8 && !early; z += 0.1) if (nodes.every((o) => !there(o, z) || px(o, z) > (w.rank === 1 ? 88 : 108))) early = Math.round(z * 10) / 10;
  if (!early) continue;
  let leave = early;
  while (leave < w.birth && nodes.every((o) => !there(o, leave) || px(o, leave) > (o.kind === 'landmark' ? Math.min(o.radius, 8) * 0.8 * landmarkUnit(leave, o.unitMeters, o.scale, MPW) + pinGap(leave) * 0.4 : pinGap(leave) * 0.8))) leave += 0.1;
  if (leave - early < 0.8) continue;
  if (leave < w.birth - 0.05) w.away = [Math.round(leave * 10) / 10, w.birth];
  w.full = Math.max(early + 1, Math.min(13.3, w.birth));
  w.birth = early;
}
// ---- small businesses. The filling stations first, which have ground of their own; the rest hang their signs
// on the buildings they are in, once those stand (below)
type Sign = Business & { id: string; rot: number; birth: number; host?: Building; along: number; base: number; more: number };
const small = new Places<Sign>(1 / 2 ** 15);
const core = { x: lonToX(CENTER.lon), y: latToY(CENTER.lat) };
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const known = new Places<{ x: number; y: number; name: string }>(1 / 2 ** 15);
for (const n of nodes) known.add({ x: n.x, y: n.y, name: plain(n.name) });
const local = businesses.filter((q) => inCity(q.x, q.y) && !/^(garden|bicycle_rental|post_office|studio)$/.test(q.kind) && !known.within(q.x - 5e-6, q.y - 5e-6, q.x + 5e-6, q.y + 5e-6).some((k) => k.name === plain(q.name))) // (already a venue or landmark)
  .map((q) => ({ q, i: interest(q) })).sort((p, q) => q.i - p.i).map(({ q }) => q);
const pins = new Places<PlacedPin>(1 / 2 ** 14);
const LOT: Partial<Record<Business['trade'], string>> = { gas: 'lot-gas', carwash: 'lot-wash' };
for (const b of local) if (LOT[b.trade]) {
  const r = roads.nearest(b.x, b.y);
  if (!r) continue;
  const d = r.d * MPW, side = Math.sign((b.x - r.px) * -r.uy + (b.y - r.py) * r.ux) || 1, nx = -r.uy * side, ny = r.ux * side, off = Math.max(9, d - 6.6) * M;
  const x = r.px + nx * off, y = r.py + ny * off, mid = { x: x + nx * 6.6 * M, y: y + ny * 6.6 * M }, reach = 26 * M;
  if (small.within(x - reach, y - reach, x + reach, y + reach).length || placed.some((l) => Math.hypot(l.x - x, l.y - y) < reach * 2)) continue;
  let birth = 16.3;
  for (; birth < 18; birth += 0.1) { const gap = (poiGap(birth) * 1.3) / (512 * 2 ** birth); if (nodes.every((n) => n.kind === 'landmark' || n.birth > birth || Math.hypot(n.x - x, n.y - y) > gap) && !small.within(x - gap, y - gap, x + gap, y + gap).some((q) => q.birth <= birth)) break; }
  birth = Math.round(birth * 10) / 10;
  const rot = Math.atan2(-nx, -ny); // the front looks back at the street
  for (const h of hostsOf(mid.x, mid.y, 9)) if (h.b.area < 420) h.b.done = true; // its own roof and kiosk
  small.add({ ...b, id: businessId(b), x, y, rot, birth, along: 0, base: BASES.findIndex((q) => q.name === LOT[b.trade]), more: 0 });
  pins.add({ x, y, birth, rot, back: true, lot: true });
} else { const h = hostsOf(b.x, b.y, 9)[0]; if (h) h.b.wanted = true; }
log(`${small.size} filling stations and car washes`);
const drives = new Places<Drive>(1 / 2 ** 15);
if (!ERA || ERA.year > 1950) for (const d of findDrives(pieces, M)) if (inCity(d.x, d.y)) drives.add(d);
log(`${drives.size} drives`);
// ---- how tall the city is around here, for the camera
const tall = (() => {
  const cell = 1 / 2 ** 17, i0 = Math.floor(detail.x0 / cell), j0 = Math.floor(detail.y0 / cell), cols = Math.ceil(detail.x1 / cell) - i0, rows = Math.ceil(detail.y1 / cell) - j0;
  const all = new Float64Array(cols * rows), high = new Float64Array(cols * rows);
  for (const b of buildings) { const k = (Math.floor(b.y / cell) - j0) * cols + Math.floor(b.x / cell) - i0; if (k < 0 || k >= all.length) continue; all[k] += b.area; high[k] += b.area * Math.max(0, Math.min(1, (b.h - 18) / 30)); }
  const floor = (cell * MPW) ** 2 * 0.12;
  let v = all.map((a, k) => Math.min(1, (high[k] / Math.max(a, floor)) * 1.7));
  for (let pass = 0; pass < 2; pass++) v = v.map((_, k) => { let s = 0, n = 0; const x = k % cols, y = (k / cols) | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (x + i >= 0 && x + i < cols && y + j >= 0 && y + j < rows) { s += v[(y + j) * cols + x + i]; n++; } return s / n; });
  return { x: i0 * cell, y: j0 * cell, cell, cols, rows, digits: Array.from(v, (q) => Math.round(q * 9)).join('') };
})();
// ---- how many buildings share the ground here, against a brownstone neighbourhood
{
  const cell = 1 / 2 ** 16, count = new Map<number, number>(), key = (i: number, j: number) => j * 65536 + i, TYPICAL = 400;
  for (const b of buildings) { const k = key(Math.floor(b.x / cell), Math.floor(b.y / cell)); count.set(k, (count.get(k) ?? 0) + 1); }
  for (const b of buildings) {
    const i = Math.floor(b.x / cell), j = Math.floor(b.y / cell);
    let n = 0, cells = 0;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const c = count.get(key(i + x, j + y)); if (c) { const w = x || y ? 1 : 2; n += c * w; cells += w; } }
    b.weight = Math.max(1, Math.min(7, (TYPICAL * cells) / n));
    b.tall = +tall.digits[Math.max(0, Math.min(tall.rows - 1, Math.floor((b.y - tall.y) / tall.cell))) * tall.cols + Math.max(0, Math.min(tall.cols - 1, Math.floor((b.x - tall.x) / tall.cell)))] / 9;
  }
}
for (const n of nodes) if (n.kind !== 'landmark') pins.add({ x: n.x, y: n.y, birth: n.birth, rot: n.rot, back: n.base !== undefined, hosted: hostOfVenue.has(n.id) });
log(`${nodes.length} nodes: ${[12, 13, 14, 15, 16, 17].map((z) => `${nodes.filter((n) => n.birth <= z).length} by z${z}`).join(', ')}`);

const instances = new Places<Instance>(1 / 2 ** 16), standing = new Places<Building>(1 / 2 ** 14), moorings: Mooring[] = [];
for (const b of buildings) standing.add(b);
const levels = levelTiles();
const marked = new WeakSet<SourceTile>();
const sourceOf = (t: TileId): SourceTile | null => {
  const s = loadTile(t.z <= MAX_SOURCE_LEVEL ? t : { z: t.z - 1, x: t.x >> 1, y: t.y >> 1 });
  if (s && s.id.z >= 12 && !marked.has(s)) { marked.add(s); const k = 1 / 2 ** s.id.z; s.lines = markShopping(s.lines, (p) => [(s.id.x + p[0]) * k, (s.id.y + p[1]) * k], shops.index, M, s.id.z >= 14 ? 12 : 28); }
  return s;
};
const parents = new Set([...levels.values()].flat().map((c) => tileKey({ z: c.z - 1, x: c.x >> 1, y: c.y >> 1 })));
const refined = (t: TileId) => parents.has(tileKey(t));
for (const [z, tiles] of levels) {
  const leaves = new Set(tiles.filter((t) => z < MAX_LEVEL && !refined(t)).map((t) => `${t.x}/${t.y}`));
  placeLevel({ level: z, tiles, leaves, source: sourceOf, instances, buildings: standing, landmarks: placed, pins, transit: transit.lines, moorings, roads, detail, metersPerWorld: MPW });
  log(`level ${z}: ${instances.size} objects so far`);
}
{
  const late = buildings.filter((b) => b.shy !== undefined);
  log(`${late.length} towers waited for a landmark to be seen: ${late.filter((b) => (b.inst?.birth ?? 99) > 16.7).length} until street zoom, ${buildings.filter((b) => b.low).length} stand lower`);
}

// ------------------------------------------- signs: who hangs one on the building they are in, and from which zoom
const hostId = (b: Building) => businessId({ name: '', x: b.x, y: b.y }).replace('p-', 'b-');
const hosts = new Map<Building, Host>();
const hostOf = (b: Building): Host | undefined => { const i = b.inst; if (!i) return; let h = hosts.get(b); if (!h) hosts.set(b, (h = { id: hostId(b), w: +i.w.toFixed(1), h: +i.h.toFixed(1), seed: i.seed, fit: i.fit ?? 1, early: !!i.early, born: Math.ceil(i.birth * 100) / 100 })); return h; };
/** where a sign is on screen (px, looking north at the usual tilt), so that they can keep clear of each other */
type Claim = { x: number; y: number; birth: number; size: number; spot: (z: number) => [number, number] };
const claims = new Places<Claim>(1 / 2 ** 15), TILT = 0.8, UP = 0.58;
const onRoof = (b: Building, along: number, scale: number) => (z: number): [number, number] => {
  const S = 512 * 2 ** z, d = drawnFront(hostOf(b)!, z, MPW), u = shiftAlong(along, b.inst!.w, d.wide, frontUnit(z, scale, d.wide, MPW)), back = SIGN_BACK * pinUnit(z) * scale;
  return [b.fx! * S + b.ax * u - b.ay * back, (b.fy! * S - b.ay * u - b.ax * back) * TILT - d.roof * UP];
};
const onGround = (x: number, y: number, up: (z: number) => number) => (z: number): [number, number] => { const S = 512 * 2 ** z; return [x * S, y * S * TILT - up(z) * UP]; };
/** does a sign there keep clear of the others from this zoom on? */
const roomy = (at: { x: number; y: number }, spot: Claim['spot'], z: number, k: number, size = 1) => [z, 17.4, 18.2, 18.9].every((q) => {
  if (q < z) return true;
  const gap = poiGap(q) * k, S = 512 * 2 ** q, r = (gap * 1.6 + 170) / S, [X, Y] = spot(q);
  return !claims.within(at.x - r, at.y - r, at.x + r, at.y + r).some((c) => { if (c.birth > q) return false; const p = c.spot(q); return Math.hypot(p[0] - X, (p[1] - Y) * 0.72) < gap * /* (its name goes under it) */ ((c.size + size) / 2); });
});
const extra = new Map<string, number>(), tenants: Record<string, Tenant[]> = {};
for (const n of nodes) if (n.kind === 'station') claims.add({ x: n.x, y: n.y, birth: n.birth, size: 1.1, spot: onGround(n.x, n.y, (z) => 3 * pinUnit(z)) });
for (const q of small) claims.add({ x: q.x, y: q.y, birth: q.birth, size: 1.2, spot: onGround(q.x, q.y, (z) => 5 * lotUnit(z, MPW)) });
let shifted = 0, waits = 0;
for (const n of nodes.filter((q) => q.kind === 'venue').sort((p, q) => p.rank - q.rank || p.birth - q.birth)) {
  const at = hostOfVenue.get(n.id), host = at && hostOf(at.b);
  let spot = onGround(n.x, n.y, (z) => (n.base === undefined ? 0 : BASES[n.base].top * venueUnit(z)));
  if (at && host) {
    const tries = [0, 4, -4, 8, -8, 12, -12].map((d) => within(at.b, at.along + d)), along = tries.find((u) => roomy(n, onRoof(at.b, u, 1), REAL, 1, 1.2));
    if (along !== undefined && along !== at.along) shifted++;
    const u = along ?? at.along;
    Object.assign(n, frontAt(at.b, u), { along: +u.toFixed(1), host: { ...host, born: Math.max(REAL, host.born) } });
    spot = onRoof(at.b, u, 1);
  }
  // no room next to a better known one: it waits until there is
  if (!roomy(n, spot, REAL, 0.8, 1.2) && !n.away && n.birth < REAL) { let z = 17.6; while (z < 18.9 && !roomy(n, spot, z, 0.8, 1.2)) z += 0.1; n.away = [REAL, Math.round(z * 10) / 10]; waits++; }
  claims.add({ x: n.x, y: n.y, birth: n.away?.[0] === REAL ? n.away[1] : n.birth, size: 1.2, spot });
}
log(`venues: ${nodes.filter((n) => n.host).length} on the building they are in, ${shifted} moved along it, ${waits} wait for room`);
const listed: Sign[] = [], signs = new Map<Building, { along: number; add: () => void }[]>();
for (const n of nodes) { const at = hostOfVenue.get(n.id); if (n.host && at) { const a = signs.get(at.b) ?? []; a.push({ along: n.along!, add: () => extra.set(n.id, (extra.get(n.id) ?? 0) + 1) }); signs.set(at.b, a); } }
let ground = 0;
for (const b of local) {
  if (LOT[b.trade]) continue;
  const near = hostsOf(b.x, b.y, 9), in_ = near.find((h) => h.b.inst && h.gap <= near[0].gap + 4), sign: Sign = { ...b, id: businessId(b), rot: 0, birth: NEVER, along: 0, base: -1, more: 0 };
  const loose = Math.hypot(b.x - core.x, b.y - core.y) * MPW < 2600 ? 0 : 0.6, k = (z: number) => 1 + loose * Math.max(0, Math.min(1, 18 - z));
  if (!in_) {
    // in a landmark (which stands in for the building), or out in the open: a stall, a kiosk
    const l = placed.find((q) => { if (q.span || Math.abs(q.x - b.x) > 3e-5 || Math.abs(q.y - b.y) > 3e-5) return false; const dx = (b.x - q.x) * MPW, dy = (b.y - q.y) * MPW, u = dx * Math.cos(q.rot) - dy * Math.sin(q.rot) - q.cx * q.unitMeters, v = -(dx * Math.sin(q.rot) + dy * Math.cos(q.rot)) - q.cy * q.unitMeters; return Math.abs(u) < q.hw * q.unitMeters + 8 && Math.abs(v) < q.hd * q.unitMeters + 8; });
    if (l) { (tenants[LANDMARKS[l.landmarkIndex].id] ??= []).push([sign.id, b.name, b.trade, +b.x.toFixed(9), +b.y.toFixed(9), 0, b.website, b.address, 0]); continue; }
    const spot = onGround(b.x, b.y, () => 0);
    for (let z = 16.3; z < 18.95 && sign.birth === NEVER; z += 0.1) if (roomy(b, spot, z, k(z))) sign.birth = Math.round(z * 10) / 10;
    if (sign.birth === NEVER) continue; // (search still finds it)
    claims.add({ x: b.x, y: b.y, birth: sign.birth, size: 1, spot });
    small.add(sign); ground++;
    continue;
  }
  const h = in_.b, u = within(h, in_.along), born = hostOf(h)!.born;
  sign.host = h; sign.rot = Math.atan2(h.ay, h.ax);
  let along = u;
  for (let z = Math.max(16.3, Math.ceil(born * 10) / 10); z < 18.95 && sign.birth === NEVER; z += 0.1) for (const d of z < 17.8 ? [0] : [0, 3, -3, 6, -6, 9, -9]) {
    const at = within(h, u + d);
    if (d && Math.abs(at - u) < Math.abs(d) - 1) continue; // the wall ends there
    if (roomy(frontAt(h, at), onRoof(h, at, POI_SCALE), z, k(z))) { sign.birth = Math.round(z * 10) / 10; along = at; break; }
  }
  sign.along = +along.toFixed(1);
  Object.assign(sign, frontAt(h, along));
  if (sign.birth === NEVER) listed.push(sign);
  else { claims.add({ x: sign.x, y: sign.y, birth: sign.birth, size: 1, spot: onRoof(h, along, POI_SCALE) }); const a = signs.get(h) ?? []; a.push({ along, add: () => { sign.more++; } }); signs.set(h, a); }
  small.add(sign);
}
for (const q of listed) signs.get(q.host!)?.sort((p, r) => Math.abs(p.along - q.along) - Math.abs(r.along - q.along))[0].add();
{ // the cards of venues open from far out, before any tile with their neighbours has loaded
  const of = new Map([...hostOfVenue.values()].map(({ b }) => [b, hostOf(b)?.id]));
  for (const q of small) { const id = q.host && of.get(q.host); if (id) (tenants[id] ??= []).push([q.id, q.name, q.trade, +q.x.toFixed(9), +q.y.toFixed(9), +q.rot.toFixed(3), q.website, q.address, q.along]); }
}
log(`${small.size} small businesses: ${small.size - listed.length} with a sign (${ground} on open ground), ${listed.length} listed on their building's card (${listed.filter((q) => !signs.has(q.host!)).length} where nobody has a sign); ${Object.values(tenants).reduce((n, t) => n + t.length, 0)} tenants in ${Object.keys(tenants).length} venue buildings and landmarks`);

// ------------------------------------------------------------------- write tiles
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
const tileIds: string[] = [];
const shopsOf = (closeUp: boolean, t: TileId): Pick<TileHeader, 'hosts' | 'pois'> => {
  if (!closeUp) return { hosts: [], pois: [] };
  const n = 2 ** t.z, list: Building[] = [], index = (b: Building) => { const i = list.indexOf(b); return i < 0 ? list.push(b) - 1 : i; };
  const pois = small.within(t.x / n, t.y / n, (t.x + 1) / n, (t.y + 1) / n).map((q): TileHeader['pois'][number] => [q.id, q.name, q.trade, +(q.x * n - t.x).toFixed(5), +(q.y * n - t.y).toFixed(5), +q.rot.toFixed(3), q.birth, q.website, q.address, q.host ? index(q.host) : -1, q.along, q.base, q.more]);
  return { hosts: list.map((b) => { const h = hostOf(b)!; return [h.id, h.w, h.h, h.seed, +h.fit.toFixed(2), h.early ? 1 : 0, h.born]; }), pois };
};
/** How far buildings may be from the size of their model so that neighbours can share one, by level (see `share`). */
const EASE: Record<number, number> = { 12: 2, 13: 1.8, 14: 1.3, 15: 1.1, 16: 0.65 };
let totalBytes = 0;
for (const [z, tiles] of levels) {
  let levelBytes = 0, levelInst = 0;
  const named = new Map<string, Pt[]>();
  const n = 2 ** z;
  const leafTiles = new Set(tiles.filter((t) => z < MAX_LEVEL && !refined(t)).map(tileKey));
  for (const t of tiles) {
    const src = sourceOf(t);
    if (!src) { console.warn(`missing source for ${tileKey(t)}`); continue; }
    const geo = z <= MAX_SOURCE_LEVEL ? src : quadrant(src, t.x & 1, t.y & 1);
    const fills = buildFills(geo.fills);
    const low: Ribbon[] = [], high: Ribbon[] = [], tr: Ribbon[] = [];
    for (const l of geo.lines) (l.cls === lineClass.motorway || l.cls === lineClass.link || l.cls === lineClass.rail ? high : low).push(l);
    for (const l of transit.lines) {
      const pts = l.pts.map((p) => [p[0] * n - t.x, p[1] * n - t.y] as Pt);
      if (pts.some((p) => p[0] > -0.3 && p[0] < 1.3 && p[1] > -0.3 && p[1] < 1.3)) tr.push({ cls: l.cls, pts, slots: l.slots });
    }
    if (z < MAX_SOURCE_LEVEL) for (const r of arriving(geo.lines, [0, 1, 2, 3].flatMap((q) => { const s = sourceOf({ z: z + 1, x: t.x * 2 + (q & 1), y: t.y * 2 + (q >> 1) }); return s && s.id.z === z + 1 ? [{ lines: s.lines, qx: q & 1, qy: q >> 1 }] : []; }), z)) (r.cls === lineClass.motorway || r.cls === lineClass.link || r.cls === lineClass.rail ? high : low).push(r);
    const closeUp = z === MAX_LEVEL || (z >= 14 && leafTiles.has(tileKey(t)));
    if (closeUp && !ERA) low.push(...crossings(geo.lines, MPW / n));
    const lines = buildLines({ low, high, transit: tr }, z);
    // instances grouped by prototype, sorted by birth so the engine can draw a prefix
    const last = z === MAX_LEVEL || leafTiles.has(tileKey(t)) ? 30 : z + 1; // (moored boats, born at 99, are drawn live)
    const mine = instances.within(t.x / n, t.y / n, (t.x + 1) / n, (t.y + 1) / n).filter((i) => i.birth <= last);
    const ib = new Bytes(), runs: TileHeader['runs'] = [];
    let start = 0;
    const most = z === MAX_LEVEL ? 3 : leafTiles.has(tileKey(t)) ? 5 : 2;
    // (every kind of thing is a draw of its own in each square: open country gets by with few)
    const cells = ERA ? Math.min(most, Math.max(1, Math.round(Math.sqrt(mine.length / 200)))) : most, groups = new Map<number, Instance[]>();
    const squares = new Map<number, Instance[]>();
    for (const i of mine) {
      const cx = Math.min(cells - 1, Math.floor((i.x * n - t.x) * cells)), cy = Math.min(cells - 1, Math.floor((i.y * n - t.y) * cells)), k = cy * cells + cx, a = squares.get(k);
      if (a) a.push(i); else squares.set(k, [i]);
    }
    for (const [k, all] of squares) for (const i of share(all, EASE[z] ?? 2.5)) { const a = groups.get(i.proto * 64 + k); if (a) a.push(i); else groups.set(i.proto * 64 + k, [i]); }
    for (let p = 0; p < PROTOS.length; p++) {
     for (let cell = 0; cell < cells * cells; cell++) {
      const g = (groups.get(p * 64 + cell) ?? []).sort((a, b) => a.birth - b.birth);
      if (!g.length) continue;
      for (const i of g) {
        ib.f32(i.x * n - t.x).f32(i.y * n - t.y).f32(i.rot).f32(i.birth).f32(i.w).f32(i.d).f32(i.h).f32(i.scale);
        ib.u8(i.tint[0]).u8(i.tint[1]).u8(i.tint[2]).u8(255).u8(i.cols).u8(i.colsD).u8(i.rows).u8(i.seed).f32(0).f32(i.anim);
      }
      runs.push({ proto: p, cell, start, count: g.length });
      start += g.length;
     }
    }
    levelInst += mine.length;
    const sections: Record<string, Uint8Array> = { fillV: fills.fillV, fillI: fills.fillI, edgeV: fills.edgeV, edgeI: fills.edgeI, lineV: lines.lineV, lineI: lines.lineI, inst: ib.done() };
    const head: TileHeader = { sections: {} as TileHeader['sections'], fillCount: fills.fillCount, edgeCount: fills.edgeCount, lines: lines.ranges as TileHeader['lines'], cells, runs, ...shopsOf(closeUp, t), drives: closeUp ? drives.within(t.x / n, t.y / n, (t.x + 1) / n, (t.y + 1) / n).map((q) => [q.cls, q.oneway ? 1 : 0, q.pts.flatMap((p) => [+(p[0] * n - t.x).toFixed(5), +(p[1] * n - t.y).toFixed(5)])]) : [], streets: closeUp ? streetNames(geo.lines, MPW / n, named, (t.x * MPW) / n, (t.y * MPW) / n) : [] };
    let off = 0;
    for (const [k, v] of Object.entries(sections)) { head.sections[k as keyof TileHeader['sections']] = [off, v.byteLength]; off += (v.byteLength + 3) & ~3; }
    // (names aren't all ASCII: lengths are in bytes)
    let json = new TextEncoder().encode(JSON.stringify(head));
    if (json.length % 4) { const pad = new Uint8Array((json.length + 3) & ~3).fill(32); pad.set(json); json = pad; }
    const out = new Uint8Array(12 + json.length + off), dv = new DataView(out.buffer);
    dv.setUint32(0, TILE_MAGIC, true); dv.setUint32(4, 1, true); dv.setUint32(8, json.length, true);
    out.set(json, 12);
    for (const [k, v] of Object.entries(sections)) out.set(v, 12 + json.length + head.sections[k as keyof TileHeader['sections']][0]);
    mkdirSync(`${OUT}/${z}/${t.x}`, { recursive: true });
    const packed = gzipSync(out, { level: 9 });
    writeFileSync(`${OUT}/${tileKey(t)}.clay`, packed);
    tileIds.push(tileKey(t));
    levelBytes += packed.byteLength;
  }
  totalBytes += levelBytes;
  log(`z${z}: ${tiles.length} tiles, ${(levelBytes / 1e6).toFixed(2)} MB, ${levelInst} objects`);
}

// -------------------------------------------------------------- models + manifest
const vb: Uint8Array[] = [], ibs: Uint16Array[] = [], models: MapManifest['models'] = [];
let vOff = 0, iOff = 0;
const addMesh = (name: string, clay: Clay): MeshRange => {
  const k = clay.pack();
  if (k.vertexCount > 65535) throw new Error(`${name} too big`);
  const r = { vertexOffset: vOff, indexOffset: iOff, indexCount: k.indices.length };
  vb.push(k.vertices); ibs.push(k.indices);
  vOff += k.vertices.byteLength; iOff += k.indices.length;
  return r;
};
for (const m of [...PROTOS, ...LANDMARKS.map((l) => ({ name: l.id, clay: l.clay, lo: l.lo }))])
  { const b = m.clay.bounds(); models.push({ name: m.name, hi: addMesh(m.name, m.clay), lo: addMesh(m.name, m.lo), height: b.hi[2], radius: Math.max(-b.lo[0], b.hi[0], -b.lo[1], b.hi[1]) }); }
const bin = new Uint8Array(vOff + iOff * 2);
let o = 0;
for (const v of vb) { bin.set(v, o); o += v.byteLength; }
for (const i of ibs) { bin.set(new Uint8Array(i.buffer, i.byteOffset, i.byteLength), o); o += i.byteLength; }
writeFileSync(`${OUT}/models.bin`, gzipSync(bin, { level: 9 }));

const labels: LabelData[] = [];
nodes.forEach((n, node) => {
  const base = { text: n.name, x: n.x, y: n.y, rank: n.rank, node };
  if (n.station !== undefined) {
    const routes = stationData[n.station].routes;
    if (n.kind === 'station') labels.push({ ...base, kind: 'bullets', routes, min: n.birth + 0.15, max: Math.max(n.birth + 0.5, 15.45) });
    labels.push({ ...base, kind: 'sign', routes, min: Math.max(n.birth + 0.5, 15.45), max: 24 });
    if (n.kind === 'station') return;
  }
  if (n.kind === 'landmark') labels.push({ ...base, kind: 'landmark', min: Math.max(n.birth + (n.rank === 1 ? 0.6 : 0.5), (n.full ?? 0) - 0.4), max: n.station !== undefined ? Math.max(n.birth + 0.5, 15.45) : 24 });
  else {
    const min = Math.max(14.6, n.birth + 0.5), more = extra.get(n.id);
    labels.push({ ...base, kind: 'venue', min, max: more ? REAL : 24 });
    if (more) labels.push({ ...base, text: `${n.name} +${more}`, kind: 'venue', min: Math.max(min, REAL + 0.001), max: 24 });
  }
});
const taken = new Set(LANDMARKS.map((l) => l.name.toLowerCase()));
const seen = new Set<string>();
const addLabel = (l: LabelData) => {
  const k = `${l.kind}:${l.text.toLowerCase()}`;
  if (seen.has(k) || (taken.has(l.text.toLowerCase()) && l.kind !== 'hood')) return;
  seen.add(k); labels.push(l);
};
// Neighbourhoods we know show from borough zoom; the rest of OSM's
// list joins in close up, and only in the city and where `beyond` says.
for (const h of content.hoods) addLabel({ text: h.name, x: h.x, y: h.y, kind: 'hood', min: [0, 10.8, 12.1, 13][h.rank], max: 16.8, rank: 0.4 + h.rank * 0.5 });
const beyond = TUNE.beyond && worldBox(TUNE.beyond);
for (const [text, lon, lat] of TUNE.names) addLabel({ text, x: lonToX(lon), y: latToY(lat), kind: 'city', min: 9, max: 12.6, rank: -1 });
for (const [z, tiles] of levels) if (z <= MAX_SOURCE_LEVEL) for (const t of tiles) {
  const s = loadTile(t);
  if (!s) continue;
  const w = (p: Pt): Pt => [(t.x + p[0]) / 2 ** z, (t.y + p[1]) / 2 ** z];
  for (const p of s.places) {
    const [x, y] = w(p.p);
    if (p.kind === 'locality' && p.rank >= 9 && p.name !== CITY.name) addLabel({ text: p.name, x, y, kind: 'city', min: 9, max: 12.5, rank: 1 });
    else if (p.kind === 'neighbourhood' && !TUNE.names.some(([t]) => t === p.name) && (inCity(x, y, 100 * M) || (beyond && x > beyond.x0 && x < beyond.x1 && y < beyond.y1 && y > beyond.y0))) addLabel({ text: p.name, x, y, kind: 'hood', min: content.hoods.some((h) => Math.hypot(h.x - x, h.y - y) < 1500 * M) ? 14.2 : 13.2, max: 16.8, rank: 3.4 });
  }
  for (const p of s.pois) {
    if (!p.name || (p.kind !== 'park' && p.kind !== 'cemetery' && p.kind !== 'beach' && p.kind !== 'zoo')) continue;
    const [x, y] = w(p.p);
    addLabel({ text: p.name, x, y, kind: 'park', min: Math.max(12, p.minZoom + 0.8, z), max: 18, rank: p.minZoom <= 12 ? 2 : 4 });
  }
}
// airports' real runways, for take-offs
const strips = runways.filter((r) => Math.hypot(r.x1 - r.x0, r.y1 - r.y0) * MPW > 250).flatMap((r) => { const f = TUNE.airports.find(([, lon, lat]) => Math.hypot(lonToX(lon) - r.x0, latToY(lat) - r.y0) * MPW < 4500); return f ? [{ ...r, airport: f[0] }] : []; });
writePoiIndex(`${OUT}/pois.json`, businesses, allPois, content.venues, businessId);
writeFileSync(`${OUT}/ferry.json`, JSON.stringify(transit.ferryTrips));
const busStops: Record<string, string> = {};
if (CITY.live && !ERA) for (const k of ['b', 'm', 'q', 'bx', 'si', 'busco']) if (existsSync(`data/bus-${k}/stops.txt`)) for (const r of csv(`data/bus-${k}/stops.txt`)) busStops[r.stop_id] = r.stop_name.toLowerCase().replace(/(^|[\s/(.-])([a-z])/g, (_, a, c) => a + c.toUpperCase()).replace(/\b(\d+)(St|Nd|Rd|Th)\b/g, (_, a, c) => a + c.toLowerCase());
writeFileSync(`${OUT}/busstops.json`, JSON.stringify(busStops));
const manifest: MapManifest = {
  version: t0, center: [lonToX(CENTER.lon), latToY(CENTER.lat)], minLevel: MIN_LEVEL, maxLevel: MAX_LEVEL, tiles: tileIds, models, vertexBytes: vOff, nodes, labels,
  transit: { routes: transit.network.routes, stations: stationData, segments: transit.network.segments, before: transit.network.before },
  bases: BASES.map((q) => ({ model: protoIndex[q.name], top: q.top, ...(q.name.startsWith('lot-') ? { lot: true } : {}) })), trades: Object.fromEntries(Object.entries(VENUE_STYLE).map(([k, v]) => [k, { color: v.color, front: protoIndex[v.front] }])),
  tenants, moorings, tall, runways: strips, cards: content.cards, hoods: content.hoods.map(({ name, x, y, blurb, facts, borough, town, links }) => ({ name, x, y, blurb, facts, borough, town, links })), entrances,
};
writeFileSync(`${OUT}/map.json`, JSON.stringify(manifest));
// `hold` leaves the new set where it is, to look over or swap in by hand
if (!process.argv.includes('hold')) {
  if (existsSync(LIVE)) renameSync(LIVE, `${OUT}.old`);
  mkdirSync('public/tiles', { recursive: true });
  renameSync(OUT, LIVE);
  rmSync(`${OUT}.old`, { recursive: true, force: true });
}
log(`done: ${tileIds.length} tiles, ${(totalBytes / 1e6).toFixed(1)} MB; models ${(bin.byteLength / 1e6).toFixed(2)} MB; ${labels.length} labels, ${strips.length} runway pieces, ${entrances.length} subway entrances, ${moorings.length} moorings`);
