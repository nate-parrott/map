// Single source of truth for cartographic sizing and colour. Used by the baker
// (collision / placement) and by the engine (uniforms), so they always agree.
import { TILE_PX } from './geo.ts';

export type Stops = readonly (readonly [zoom: number, value: number])[];

/** Piecewise-linear interpolation over zoom. */
export function stops(s: Stops, z: number): number {
  if (z <= s[0][0]) return s[0][1];
  for (let i = 1; i < s.length; i++) {
    if (z <= s[i][0]) {
      const [z0, v0] = s[i - 1], [z1, v1] = s[i];
      return v0 + ((v1 - v0) * (z - z0)) / (z1 - z0);
    }
  }
  return s[s.length - 1][1];
}

/** CSS pixels per ground metre. */
export const pxPerMeter = (zoom: number, metersPerWorld: number) => (TILE_PX * 2 ** zoom) / metersPerWorld;

// ---------------------------------------------------------------- buildings
// A building of real size d metres is drawn at BASE·(d/BASE)^p · E metres. At low
// zoom p compresses the range so one house and one block both read; by z18 p = 1
// and E = 1, i.e. the map converges on reality as you zoom in.
export const BUILDING_BASE = 10;
// Below z13.6 a building keeps its size on the ground, so the wide views get a fine, small-scale
// grain of them with the pins standing large on top.
const BUILDING_PX: Stops = [[11, 4.4], [11.5, 6.2], [12, 8.8], [12.4, 11.6], [12.8, 15.3], [13.2, 20.1], [13.6, 26.4], [14, 27.5], [14.5, 26.5], [15, 24], [15.4, 21.5], [15.7, 19.5], [16, 19], [16.5, 22.5], [17, 28], [17.5, 35], [18, 47], [19, 90]];
/** Trees, boats, graves: px per 10 m. */
const PROP_PX: Stops = [[11, 18], [13, 24], [14, 28], [15, 28], [15.7, 24], [16, 23.5], [17, 28], [17.5, 35], [18, 47], [19, 90]];
const BUILDING_POW: Stops = [[11, 0.42], [14, 0.5], [15, 0.58], [16, 0.74], [17, 0.92], [18, 1]];
const HEIGHT_BOOST: Stops = [[11, 1.35], [15, 1.3], [17, 1.15], [19, 1]];

export type SizeParams = { /** px per effective metre */ unit: number; /** the same, for trees and other props */ prop: number; pow: number; heightBoost: number };
export function buildingSize(zoom: number, metersPerWorld: number): SizeParams {
  const real = pxPerMeter(zoom, metersPerWorld);
  return {
    unit: Math.max(stops(BUILDING_PX, zoom) / BUILDING_BASE, real),
    prop: Math.max(stops(PROP_PX, zoom) / BUILDING_BASE, real),
    pow: stops(BUILDING_POW, zoom),
    heightBoost: stops(HEIGHT_BOOST, zoom),
  };
}
/**
 * Close in, buildings end this many metres up, so streets between towers stay visible.
 * Far out the limit is out of reach.
 */
export const cutMeters = (zoom: number) => { const t = Math.max(0, Math.min(1, (zoom - 15.9) / 1.4)); return 24 * 2 ** (5 * (1 - t * t * (3 - 2 * t))); };
/**
 * How far apart real buildings stand (px). How many may is up to the city: `share` in pipeline/city.ts. Several
 * neighbourhoods in view: a scattering for texture. One: enough to catch its character. Street: all of them.
 */
export const buildingGap = (zoom: number) => stops([[11.7, 12], [12.4, 15], [13.2, 28], [13.6, 34], [14, 29], [14.5, 22], [14.8, 16], [15.2, 9], [15.7, 2], [16, 1.2], [16.5, 0.4], [17, 0]], zoom);
/**
 * A building that has no room yet stands smaller than it is until there is (also in model_vertex.wgsl):
 * big ones met close in reach their size by z18, ones squeezed into the wide views (`early`) by z15.6.
 */
export const snug = (fit: number, zoom: number, early = false) => { const t = Math.max(0, Math.min(1, early ? (zoom - 14) / 1.6 : zoom - 17)); return fit + (1 - fit) * t * t * (3 - 2 * t); };
export const effectiveMeters = (d: number, pow: number) => BUILDING_BASE * (d / BUILDING_BASE) ** pow;

// ---------------------------------------------------------------- landmarks
// Pixels per model unit. Models are authored ~10 units across.
const LANDMARK_PX: Stops = [[11, 2.6], [12, 3.6], [13, 4.8], [14, 6.2], [15, 7.8], [16, 10.5], [17, 15], [18, 24], [19, 44]];
/** Height in px that buildings end at, before each varies it a little; 0 = they don't. */
export function cutPx(zoom: number, metersPerWorld: number, sized = zoom) { const m = cutMeters(zoom), bs = buildingSize(sized, metersPerWorld); return m < 700 ? effectiveMeters(m, bs.pow) * bs.unit * bs.heightBoost : 0; }
/** px a building's front is wide, and its roof is up, as drawn (see model_vertex.wgsl). */
export function drawnFront(b: { w: number; h: number; seed: number; fit: number; early: boolean }, zoom: number, metersPerWorld: number, sized = zoom): { wide: number; roof: number } {
  const bs = buildingSize(sized, metersPerWorld), k = bs.unit * snug(b.fit, zoom, b.early), vary = b.seed * 0.381966, cut = cutPx(zoom, metersPerWorld, sized) * (0.82 + 0.36 * (vary - Math.floor(vary)));
  const high = effectiveMeters(b.h, bs.pow) * k * bs.heightBoost;
  return { wide: effectiveMeters(b.w, bs.pow) * k, roof: cut ? Math.min(high, cut) : high };
}
/** `unitMeters` is the true size of one model unit; landmarks never shrink below ~real size. */
export const landmarkUnit = (zoom: number, unitMeters: number, scale: number, metersPerWorld: number) =>
  Math.max(stops(LANDMARK_PX, zoom) * scale, pxPerMeter(zoom, metersPerWorld) * unitMeters);

// Pins and stations: pixels per model unit (they are ~8 units across). Vehicles likewise,
// with a floor at `unitMeters` so they never shrink below real size.
const PIN_PX: Stops = [[11, 2.8], [13, 3.5], [14.5, 4.4], [16, 5.2], [17, 5.9], [18, 7], [19, 9]];
export const pinUnit = (zoom: number) => stops(PIN_PX, zoom);
/** Venues stand larger than the buildings around them in the neighbourhood views, and join them by street zoom. */
const VENUE_PX: Stops = [[11, 2.8], [12, 3.4], [12.8, 6], [13, 6.4], [14, 7.4], [14.5, 7], [15.5, 5.5], [16, 5.2], [17, 5.9], [18, 7], [19, 9]];
export const venueUnit = (zoom: number) => stops(VENUE_PX, zoom);
/** What is on in town stands above the venues, wide out too. */
const EVENT_PX: Stops = [[11, 4], [12, 5.4], [13, 7], [14, 8.4], [15, 9.2], [16, 9.8], [17, 10.8], [18, 13], [19, 16]];
/** and far out, where there is room for no more than the look of one */
const TINY_PX: Stops = [[10.8, 1.3], [12, 1.55], [13, 1.8]];
/** how many zoom levels one takes to grow from tiny to its full size */
const SWELLS = 1.1;
/** `full`: the zoom from which a balloon has its size; before that it is tiny. A tour's flag has none. */
export const eventUnit = (zoom: number, full?: number) => { const own = stops(EVENT_PX, zoom); if (full === undefined || zoom >= full) return own; const t = Math.max(0, 1 - (full - zoom) / SWELLS), wee = stops(TINY_PX, zoom); return wee + (own - wee) * t * t * (3 - 2 * t); };
/** From this much before its full size on, the rest of the map makes way for it; before that it is tiny, and gives way itself. */
export const STANDS = 0.7;
export const tiny = (d: { kind: string; full?: number }, zoom: number) => d.kind === 'event' && zoom < d.full! - STANDS - 0.001;
/** The helicopters of flying tours: toys over the harbor from afar, never as big as what stands around them. */
const HELI_PX: Stops = [[10, 2.2], [11, 3.0], [12, 4.25], [13, 5.5], [14, 6.75], [15, 7.6]];
export const heliUnit = (zoom: number) => stops(HELI_PX, zoom);
const VEHICLE_PX: Stops = [[11, 0.95], [13, 1.35], [14.5, 1.9], [16, 2.5], [17, 3.2], [18, 4.6], [19, 8]];
/** Trains are toys: chunky enough to read as subway cars from the whole-neighbourhood view. */
const TRAIN_PX: Stops = [[11, 1.5], [12, 2.1], [13, 3.1], [14, 3.7], [15, 4.1], [16, 4.6], [17, 5.4], [18, 6.6], [19, 9]];
export const trainUnit = (zoom: number) => stops(TRAIN_PX, zoom);
export const vehicleUnit = (zoom: number, unitMeters: number, metersPerWorld: number) => Math.max(stops(VEHICLE_PX, zoom), pxPerMeter(zoom, metersPerWorld) * unitMeters);
/** From this zoom on buildings stand where OSM has them, at their true size, whatever they touch, and venues move into theirs. */
export const REAL = 17.4;
/** Small businesses' signs, against a venue's. */
export const POI_SCALE = 0.74;
/** Signs on a building stand this far (model units) behind its front, at the edge of the roof. */
export const SIGN_BACK = 2.9;
/** px a model unit of a storefront on a wall `wide` px across takes: 6.4 units, no smaller than life, and never wider than the wall */
export const frontUnit = (zoom: number, scale: number, wide: number, metersPerWorld: number) => Math.min(Math.max(pinUnit(zoom) * scale, pxPerMeter(zoom, metersPerWorld)), wide / 6.9);
/** A filling station and the like, on a lot of its own: px per model unit, about life size. */
export const lotUnit = (zoom: number, metersPerWorld: number) => Math.max(pinUnit(zoom) * 0.6, pxPerMeter(zoom, metersPerWorld) * 2.2);
/** px from the middle of the wall a storefront stands, for one that is `along` metres from it */
export const shiftAlong = (along: number, w: number, wide: number, unit: number) => { const room = Math.max(0, wide / 2 - 3.4 * unit); return Math.max(-room, Math.min(room, (along * wide) / w)); };
export const poiGap = (zoom: number) => stops([[16.2, 84], [16.8, 60], [17.4, 42], [18, 37], [19, 47]], zoom);
/** Pins keep this many px between each other while zoomed out; by street zoom everything shows. */
export const pinGap = (zoom: number) => stops([[11, 96], [13, 80], [14.5, 64], [16, 50], [17, 24], [17.5, 0]], zoom);

// -------------------------------------------------------------------- lines
export type LineClass = {
  name: string; color: string; casing: string; width: Stops;
  /** 0 flat path, 1 rounded "clay coil", 2 sleepers (rail), 3 dashes (ferry), 4 street, 5 avenue (centre line), 6 highway (lanes), 7 crosswalk */
  profile: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** what it is paved with once you are close enough to see paving */
  paved?: string;
  /** colour of its pavements (default SIDEWALK) */
  pavement?: string;
};
const road = (name: string, color: string, casing: string, width: Stops, profile: LineClass['profile'] = 0, paved?: string): LineClass => ({ name, color, casing, width, profile, paved });
/** 0 = map line … 1 = asphalt and pavements. */
export const streetness = (zoom: number) => { const t = Math.max(0, Math.min(1, (zoom - 15.3) / 0.8)); return t * t * (3 - 2 * t); };
export const SIDEWALK = '#e3dacb';

/** A shopping street: a warmer, slightly wider sibling of the road it is, seen from further out. */
const shops = (r: LineClass): LineClass => ({
  ...r, name: `${r.name}Shops`, color: '#ffd9a0', casing: '#d98f4c', paved: '#9b8a80', pavement: '#f0cda0',
  width: r.width.map(([z, w], i) => [i === 0 ? z - 0.7 : z, w * (z < 15 ? 1.35 : z < 16 ? 1.22 : 1.1)] as const),
});
const withShops = (r: LineClass): LineClass[] => [r, shops(r)];

export const LINE_CLASSES: LineClass[] = [
  road('path', '#f3e2bd', '#b59a6c', [[14, 0], [14.6, 1], [16, 2.6], [18, 7], [19, 12]]),
  road('service', '#fdf3df', '#c7ab85', [[14.8, 0], [15.4, 1.3], [16, 2.6], [17, 6.4], [18, 13], [19, 25]], 4, '#a8a29b'),
  ...withShops(road('minor', '#fff8ea', '#cdb08a', [[13.3, 0], [14, 2], [14.5, 3.6], [15, 5.4], [15.5, 8], [16, 11.5], [16.5, 18], [17, 26], [18, 47], [19, 86]], 4, '#8d898a')),
  ...withShops(road('tertiary', '#fffaf0', '#cbaa82', [[11.9, 0], [12.8, 1.6], [13.4, 2.6], [14, 4], [15, 7.2], [16, 14], [16.5, 21], [17, 30], [18, 54], [19, 98]], 5, '#858183')),
  ...withShops(road('secondary', '#fff3d2', '#cfa56c', [[10.6, 0], [11.4, 1.2], [12, 2.2], [13, 3.5], [14, 5.4], [15, 9], [16, 16.5], [16.5, 24], [17, 34], [18, 61], [19, 112]], 5, '#828082')),
  ...withShops(road('primary', '#ffe6ac', '#d29a56', [[9.5, 0], [11, 2], [12, 3], [13, 4.4], [14, 6.6], [15, 10.4], [16, 18], [16.5, 26], [17, 36], [18, 65], [19, 120]], 5, '#807e81')),
  road('link', '#ffd27f', '#cf8a45', [[11.8, 0], [13, 2], [14, 3.4], [15, 5.4], [16, 10], [17, 18], [18, 32], [19, 58]], 4, '#8a8689'),
  road('motorway', '#ffc45f', '#cc7c34', [[9, 1], [11, 3.4], [12, 4.4], [13, 6], [14, 8], [15, 11.5], [16, 19], [17, 33], [18, 60], [19, 110]], 6, '#7d7b7f'),
  { name: 'rail', color: '#8f7a68', casing: '#6d5a4c', width: [[11, 0], [12.5, 1.4], [14, 2.6], [16, 5], [18, 13], [19, 24]], profile: 2 },
  { name: 'ferry', color: '#f4fbf6', casing: '#3e93a6', width: [[10, 0.9], [13, 1.4], [16, 2.6], [19, 5]], profile: 3 },
  { name: 'runway', color: '#cfc6bd', casing: '#a79c92', width: [[10, 1.5], [12, 4], [14, 11], [16, 40], [18, 150]], profile: 0 },
  // takes its width from the street it crosses (class in the slot byte)
  { name: 'crossing', color: '#f1ece2', casing: '#f1ece2', width: [[10, 1]], profile: 7 },
];
export const lineClass = Object.fromEntries(LINE_CLASSES.map((c, i) => [c.name, i])) as Record<string, number>;

/** minor … primary, shopping or not */
export const isStreet = (cls: number) => cls >= lineClass.minor && cls <= lineClass.primaryShops;
export const isShopping = (cls: number) => isStreet(cls) && (cls - lineClass.minor) % 2 === 1;
/** the shopping sibling of a street class */
export const shopping = (cls: number) => (isShopping(cls) ? cls : cls + 1);

// Subway trunk colours: official hue, nudged toward painted clay.
export const TRANSIT_COLORS = ['#2f6fd0', '#f5822c', '#6cbe45', '#a7713c', '#9a9ea3', '#fbc531', '#e8463c', '#1f9d5b', '#b04bb5'];
export const TRANSIT_WIDTH: Stops = [[10.5, 1.4], [12, 2.2], [14, 3.4], [16, 5.4], [18, 9], [19, 14]];
export const TRANSIT_FIRST_CLASS = LINE_CLASSES.length;
for (const color of TRANSIT_COLORS) {
  LINE_CLASSES.push({ name: `transit${color}`, color, casing: '#5b4636', width: TRANSIT_WIDTH, profile: 1 });
}
export const lineWidth = (cls: number, zoom: number) => stops(LINE_CLASSES[cls].width, zoom);

// -------------------------------------------------------------------- fills
/** bevel > 0: raised cushion edge in px; < 0: pressed in; pattern: see fill.wgsl */
export type FillKind = { name: string; color: string; bevel: number; pattern: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 };
export const FILLS: FillKind[] = [
  { name: 'water', color: '#56b8c8', bevel: 0, pattern: 1 },
  { name: 'land', color: '#f3dfbd', bevel: 4.5, pattern: 0 },
  { name: 'residential', color: '#f4dcb6', bevel: 0, pattern: 0 },
  { name: 'industrial', color: '#e3cdbb', bevel: 0, pattern: 0 },
  { name: 'commercial', color: '#f6d3ac', bevel: 0, pattern: 0 },
  { name: 'park', color: '#a6ce72', bevel: 3.4, pattern: 2 },
  { name: 'grass', color: '#bcdb82', bevel: 1.6, pattern: 2 },
  { name: 'wood', color: '#83b860', bevel: 1.6, pattern: 2 },
  { name: 'cemetery', color: '#a8c88b', bevel: 3.0, pattern: 2 },
  { name: 'pitch', color: '#8fd08a', bevel: 1.2, pattern: 3 },
  { name: 'sand', color: '#fbe3a0', bevel: 2, pattern: 4 },
  { name: 'wetland', color: '#9cc29a', bevel: 0.8, pattern: 2 },
  { name: 'plaza', color: '#f2d8bb', bevel: 0, pattern: 0 },
  { name: 'campus', color: '#f5d7a6', bevel: 0, pattern: 0 },
  { name: 'hospital', color: '#f6cfc0', bevel: 0, pattern: 0 },
  { name: 'railyard', color: '#d8c6b4', bevel: 0, pattern: 0 },
  { name: 'airport', color: '#dccfbd', bevel: 2, pattern: 0 },
  { name: 'pier', color: '#e0bd8c', bevel: 1.5, pattern: 5 },
  { name: 'rock', color: '#cdbba8', bevel: 1.5, pattern: 0 },
  // fields, ploughed one way or the other (only the time machine has any)
  { name: 'farm', color: '#d9bf74', bevel: 0.8, pattern: 6 },
  { name: 'crop', color: '#bfc476', bevel: 0.8, pattern: 7 },
];
export const fillKind = Object.fromEntries(FILLS.map((f, i) => [f.name, i])) as Record<string, number>;

/**
 * Where the baked tiles stop, the deepest tile stands in for closer zooms. It carries arrivals
 * up to this zoom; past it, objects scale with the map instead of shrinking apart.
 */
export const leafZoom = (level: number) => Math.min(16.6, level + 3.2);

/** Instances spend this many zoom levels growing from nothing to full size after `birth`. */
export const GROW_ZOOMS = 0.3;

export function hexToLinear(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)];
}
export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** The raw tables, for renderers in other languages (see tools/ios.ts). */
export const TABLES = { buildingPx: BUILDING_PX, propPx: PROP_PX, buildingPow: BUILDING_POW, heightBoost: HEIGHT_BOOST, landmarkPx: LANDMARK_PX, pinPx: PIN_PX, vehiclePx: VEHICLE_PX, trainPx: TRAIN_PX };
