// Reads cached OSM vector tiles and normalises them into our cartographic classes.
import { existsSync, readFileSync } from 'node:fs';
import { VectorTile, type VectorTileFeature } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { fillKind, lineClass } from '../src/shared/style.ts';
import { type TileId, tileKey } from '../src/shared/region.ts';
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
  if (buildings) each('buildings', (f, e, kind) => {
    if (f.type !== 3 || kind !== 'building') return;
    const height = Number(f.properties.height ?? 0);
    for (const ring of geom(f, e)) if (signedArea(ring) > 0) out.buildings.push({ ring, height });
  });
  out.fills.sort((a, b) => a.order - b.order);
  return out;
}

export function signedArea(r: Pt[]) {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
  return a / 2;
}
