// Reads cached OSM vector tiles and normalises them into our cartographic classes.
import { existsSync, readFileSync } from 'node:fs';
import { VectorTile, type VectorTileFeature } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { fillKind, lineClass } from '../src/shared/style.ts';
import { type TileId, tileKey } from '../src/shared/region.ts';
import { EARTH_CIRCUMFERENCE } from '../src/shared/geo.ts';
import { historic } from './era/index.ts';

export type Pt = [number, number];
/** Coordinates are tile-local, 0..1, y down. Rings keep MVT winding (exterior positive). */
export type Fill = { kind: number; rings: Pt[][]; order: number };
export type Line = { cls: number; pts: Pt[]; name?: string; detail?: string; bridge: boolean; /** travel only along the points */ oneway: boolean };
export type Poi = { kind: string; detail: string; name?: string; p: Pt; minZoom: number };
export type Place = { kind: string; name: string; p: Pt; minZoom: number; rank: number };
export type BuildingPoly = { ring: Pt[]; height: number };
export type SourceTile = { id: TileId; fills: Fill[]; lines: Line[]; pois: Poi[]; places: Place[]; buildings: BuildingPoly[] };

const LANDUSE: Record<string, string> = {
  residential: 'residential', industrial: 'industrial', commercial: 'commercial', retail: 'commercial',
  park: 'park', garden: 'park', nature_reserve: 'park', zoo: 'park', recreation_ground: 'grass', golf_course: 'grass', dog_park: 'grass',
  grass: 'grass', grassland: 'grass', meadow: 'grass', village_green: 'grass', wood: 'wood', forest: 'wood', scrub: 'wood',
  cemetery: 'cemetery', pitch: 'pitch', playground: 'pitch', sand: 'sand', beach: 'sand', wetland: 'wetland', pedestrian: 'plaza', platform: 'plaza',
  school: 'campus', university: 'campus', college: 'campus', kindergarten: 'campus', hospital: 'hospital', railway: 'railyard',
  aerodrome: 'airport', runway: 'airport', pier: 'pier', bare_rock: 'rock', military: 'industrial', naval_base: 'industrial',
};
// Painter's order, bottom to top.
const ORDER = ['land', 'residential', 'industrial', 'commercial', 'railyard', 'airport', 'campus', 'hospital', 'park', 'cemetery', 'grass', 'wetland', 'wood', 'sand', 'rock', 'plaza', 'pitch', 'water', 'pier'];

function lineClassOf(kind: string, detail: string): number | null {
  if (kind === 'highway') return detail.endsWith('_link') ? lineClass.link : lineClass.motorway;
  if (kind === 'major_road') {
    if (detail.endsWith('_link')) return detail === 'trunk_link' ? lineClass.link : lineClass.tertiary;
    if (detail === 'trunk' || detail === 'primary') return lineClass.primary;
    return detail === 'secondary' ? lineClass.secondary : lineClass.tertiary;
  }
  if (kind === 'minor_road') return detail === 'service' ? lineClass.service : lineClass.minor;
  if (kind === 'path') return detail === 'sidewalk' || detail === 'crossing' ? null : lineClass.path;
  if (kind === 'rail') return detail === 'rail' || detail === 'light_rail' || detail === 'narrow_gauge' ? lineClass.rail : null;
  if (kind === 'ferry') return lineClass.ferry;
  if (kind === 'aeroway') return lineClass.runway;
  return null;
}
const geom = (f: VectorTileFeature, ext: number): Pt[][] => f.loadGeometry().map((r) => r.map((p) => [p.x / ext, p.y / ext] as Pt));
const str = (v: unknown) => (typeof v === 'string' ? v : '');

const cache = new Map<string, SourceTile | null>(), KEEP = 400;
/** `buildings`: also parse footprints (only the detail pass needs them). Others are kept for a while. */
export function loadTile(id: TileId, buildings = false): SourceTile | null {
  const key = tileKey(id);
  if (!buildings && cache.has(key)) { const t = cache.get(key)!; cache.delete(key); cache.set(key, t); return t; }
  const now = readTile(id, buildings), out = now && historic(now);
  if (!buildings) { cache.set(key, out); if (cache.size > KEEP) cache.delete(cache.keys().next().value!); }
  return out;
}

/** The tile as OSM has it, today. */
export function readTile(id: TileId, buildings = false): SourceTile | null {
  const path = `data/osm/${tileKey(id)}.mvt`;
  if (!existsSync(path)) return null;
  const buf = readFileSync(path);
  return buf.length ? parse(id, buf, buildings) : null;
}
function parse(id: TileId, buf: Uint8Array, buildings: boolean): SourceTile {
  const vt = new VectorTile(new PbfReader(buf) as never);
  const out: SourceTile = { id, fills: [], lines: [], pois: [], places: [], buildings: [] };
  const each = (layer: string, fn: (f: VectorTileFeature, ext: number, kind: string, detail: string) => void) => {
    const L = vt.layers[layer];
    if (L) for (let i = 0; i < L.length; i++) { const f = L.feature(i); fn(f, L.extent, str(f.properties.kind), str(f.properties.kind_detail)); }
  };
  const fill = (name: string, rings: Pt[][]) => out.fills.push({ kind: fillKind[name], rings, order: ORDER.indexOf(name) });
  each('earth', (f, e) => { if (f.type === 3) fill('land', geom(f, e)); });
  each('landuse', (f, e, kind) => { if (f.type === 3 && LANDUSE[kind]) fill(LANDUSE[kind], geom(f, e)); });
  each('water', (f, e, kind) => {
    if (f.type !== 3 || kind === 'reef' || (kind === 'swimming_pool' && id.z < 15)) return;
    fill('water', geom(f, e));
  });
  each('roads', (f, e, kind, detail) => {
    if (f.type !== 2 || f.properties.is_tunnel) return;
    const cls = lineClassOf(kind, detail);
    if (cls === null) return;
    const name = str(f.properties.name) || undefined, bridge = !!f.properties.is_bridge, dir = str(f.properties.oneway), oneway = dir === 'yes' || dir === '-1';
    for (const pts of geom(f, e)) if (pts.length > 1) out.lines.push({ cls, pts: dir === '-1' ? pts.reverse() : pts, name, detail, bridge, oneway });
  });
  each('pois', (f, e, kind, detail) => { if (f.type === 1) out.pois.push({ kind, detail, name: str(f.properties['name:en']) || str(f.properties.name) || undefined, p: geom(f, e)[0][0], minZoom: Number(f.properties.min_zoom ?? id.z) }); });
  each('places', (f, e, kind) => {
    const name = str(f.properties['name:en']) || str(f.properties.name);
    if (f.type === 1 && name) out.places.push({ kind, name, p: geom(f, e)[0][0], minZoom: Number(f.properties.min_zoom ?? id.z), rank: Number(f.properties.population_rank ?? 0) });
  });
  if (buildings) {
    const m2 = (EARTH_CIRCUMFERENCE / 2 ** id.z / Math.cosh(Math.PI * (1 - (2 * (id.y + 0.5)) / 2 ** id.z))) ** 2, parts: BuildingPoly[] = [];
    each('buildings', (f, e, kind) => {
      if (f.type !== 3 || (kind !== 'building' && kind !== 'building_part')) return;
      const to = kind === 'building' ? out.buildings : parts, height = Number(f.properties.height ?? 0);
      if (Number(f.properties.layer ?? 0) < 0) return; // underground
      for (const ring of geom(f, e)) if (signedArea(ring) > 0) to.push({ ring, height });
    });
    out.buildings = whole(out.buildings, parts, m2);
  }
  out.fills.sort((a, b) => a.order - b.order);
  return out;
}

/**
 * Many a tower is drawn only as a stack of parts: its outline has no height, or there is none. An outline takes its height
 * from the parts that stand on it, and parts without an outline are the building themselves, the widest of them its ground floor.
 */
function whole(outlines: BuildingPoly[], parts: BuildingPoly[], m2: number): BuildingPoly[] {
  type Stack = BuildingPoly & { area: number; on: { area: number; height: number }[] };
  const stack = (b: BuildingPoly): Stack => ({ ...b, area: signedArea(b.ring) * m2, on: [] });
  const middle = (r: Pt[]): Pt => { let a = 0, x = 0, y = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const c = r[j][0] * r[i][1] - r[i][0] * r[j][1]; a += c; x += (r[j][0] + r[i][0]) * c; y += (r[j][1] + r[i][1]) * c; } return [x / (3 * a), y / (3 * a)]; };
  const kept = outlines.map(stack), up = parts.filter((p) => p.height > 0).map(stack).sort((a, b) => b.area - a.area);
  const on = (p: Stack, of: Stack[]) => { const c = middle(p.ring); let best: Stack | null = null; for (const b of of) if (b.area * 1.05 >= p.area && inside(c, b.ring) && (!best || b.area < best.area)) best = b; return best; };
  // share of a part that lies on outlines
  const covered = (r: Pt[]) => {
    const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    const by = kept.filter((b) => b.ring.some((p) => p[0] > x0) && b.ring.some((p) => p[0] < x0 + w) && b.ring.some((p) => p[1] > y0) && b.ring.some((p) => p[1] < y0 + h));
    let all = 0, hit = 0;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const c: Pt = [x0 + ((i + 0.5) / 8) * w, y0 + ((j + 0.5) / 8) * h]; if (inside(c, r)) { all++; if (by.some((b) => inside(c, b.ring))) hit++; } }
    return all ? hit / all : 0;
  };
  const own: Stack[] = [];
  for (const p of up) {
    const under = on(p, kept) ?? on(p, own);
    if (under) under.on.push(p); else if (covered(p.ring) < 0.4) { own.push(p); p.on.push({ area: p.area, height: p.height }); p.height = 0; }
  }
  for (const b of [...kept, ...own]) if (!b.height && b.on.length) {
    b.on.sort((a, c) => c.height - a.height);
    // a deck under taller buildings of their own stays without, and the bake leaves it out
    if (kept.filter((q) => q !== b && q.height > b.on[0].height && inside(middle(q.ring), b.ring)).length > 1) continue;
    // the highest floor that still has a fair share of the plan, so no spire or water tank
    let sum = 0;
    for (const p of b.on) if ((sum += p.area) > b.area * 0.15) { b.height = p.height; break; }
  }
  return [...kept, ...own].map(({ ring, height }) => ({ ring, height }));
}
export function inside(p: Pt, r: Pt[]) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }
export function signedArea(r: Pt[]) {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
  return a / 2;
}
