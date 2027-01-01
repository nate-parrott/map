// On-disk formats shared by the baker and any renderer (WebGL today, Metal later).
// All binary sections are little-endian, 4-byte aligned and uploaded to the GPU as-is.
import type { Run } from './events.ts';
export const TILE_MAGIC = 0x59414c43; // "CLAY"

/** .clay file, gzipped. Inside: u32 magic, u32 version, u32 jsonLength, json, sections. */
export type TileHeader = {
  sections: Record<'fillV' | 'fillI' | 'edgeV' | 'edgeI' | 'lineV' | 'lineI' | 'inst', [offset: number, bytes: number]>;
  fillCount: number;
  edgeCount: number;
  /** index ranges: [first, count] */
  lines: Record<'low' | 'high' | 'transit', [number, number]>;
  /** instances are split into cells × cells sub-tiles for culling */
  cells: number;
  /** runs per prototype and cell, each sorted by birth zoom */
  runs: { proto: number; cell: number; start: number; count: number }[];
  /** places a street name fits: name, tile x/y, direction (radians ccw from east), length of clear block (m), line class */
  /** the buildings small businesses are in: see `Host` */
  hosts: [id: string, w: number, h: number, seed: number, fit: number, early: 0 | 1, born: number][];
  /**
   * small businesses: x, y tile-local, on the front of the building they are in; '' when unknown. `host` indexes hosts
   * (-1: stands by itself), `base` manifest.bases (-1: none). Born at NEVER, one is only listed on its building's card,
   * and `more` is how many of those a sign speaks for.
   */
  pois: [id: string, name: string, kind: VenueKind, x: number, y: number, rot: number, birth: number, website: string, address: string, host: number, along: number, base: number, more: number][];
  streets: [name: string, x: number, y: number, angle: number, length: number, cls: number][];
  /** stretches of road a car can be seen driving along: class, one way?, then x, y, x, y… in the direction of travel */
  drives: [cls: number, oneway: 0 | 1, pts: number[]][];
};
export const INSTANCE_STRIDE = 48;
export const MODEL_STRIDE = 24;

export type LabelKind = 'ghost' | 'planned' | 'event' | 'track' | 'stop' | 'city' | 'hood' | 'park' | 'landmark' | 'sign' | 'bullets' | 'venue' | 'pin' | 'street' | 'train' | 'tour' | 'number' | 'here' | 'balloon' | 'flag';
export type LabelData = {
  text: string; x: number; y: number; kind: LabelKind; min: number; max: number; rank: number;
  /** index into nodes: the label hangs off that object */
  node?: number;
  /** sign / bullets: route ids */
  routes?: string[];
};
export type StationKind = 'under' | 'elevated' | 'cut' | 'ferry';
export const VENUE_KINDS = ['restaurant', 'pizza', 'coffee', 'bakery', 'bagel', 'deli', 'taco', 'noodles', 'dumpling', 'burger', 'seafood', 'grill', 'curry', 'icecream', 'bar', 'beer', 'books', 'museum', 'gallery', 'theater', 'music', 'cinema', 'market', 'garden', 'shop', 'art', 'film', 'photo', 'record', 'writing',
  'bodega', 'slice', 'boba', 'donut', 'liquor', 'florist', 'clothes', 'jewelry', 'optician', 'hardware', 'phones', 'bikes', 'pets', 'barber', 'salon', 'gym', 'laundry', 'bank', 'hotel', 'pharmacy', 'doctor', 'dentist', 'garage', 'gas', 'carwash',
  'lore', 'oddhouse', 'memorial', 'oldtree', 'grave', 'statue', 'whale'] as const;
export type VenueKind = (typeof VENUE_KINDS)[number];
/** The birth of a business that has no sign of its own on the map. */
export const NEVER = 99;
/**
 * The real building a business is in, as the tiles draw it: front width and height (m), what varies its cut, how much of
 * its size it starts at (see `snug`) and the zoom it stands from.
 */
export type Host = { id: string; w: number; h: number; seed: number; fit: number; early: boolean; born: number };
/** A business listed on the card of a building or landmark. */
export type Tenant = [id: string, name: string, kind: VenueKind, x: number, y: number, rot: number, website: string, address: string, along: number];
/** Anything you can tap: landmarks, stations and venues share one list and one renderer. */
export type NodeData = {
  id: string; kind: 'landmark' | 'station' | 'venue' | 'ghost' | 'planned' | 'event' | 'tour'; name: string; model: number;
  x: number; y: number; rot: number; birth: number; rank: number;
  height: number; radius: number;
  /** landmarks: size curve multiplier, true size of one unit, bridge length */
  scale: number; unitMeters: number; span: number;
  /** shown early (to fill a gap, or squeezed in; or a balloon, tiny far out): starts small and reaches full size at this zoom */
  full?: number;
  /** steps aside between these zooms for things more useful close up */
  away?: [number, number];
  /** a tour's helicopter: how high it hovers, in its own units */
  flies?: number;
  /** venues: trade, which building (manifest.bases) and its wall colour; rot faces its street */
  venue?: VenueKind; base?: number; tint?: [number, number, number];
  /** venues: the building it is in, and how far along its front (m from the middle, to the right as you face out). x, y are on that front. */
  host?: Host; along?: number;
  /** small businesses, which have no card */
  website?: string; address?: string;
  /** index into transit.stations */
  station?: number;
};
export type Link = { title: string; source: string; url: string; /** the page's own preview picture (https) */ image?: string };
/** What a place is known for: made, shot, painted or set there. */
export type Work = { kind: 'art' | 'film' | 'tv' | 'photo' | 'record' | 'writing'; title: string; by: string; year: string };
export type Card = { blurb: string; work?: Work; built?: string; hood?: string; address?: string; tags?: string[]; website?: string; links: Link[] };
export type RouteData = { id: string; name: string; color: string; mode: 'subway' | 'ferry' };
/** pts: flattened [x, y, offset x, offset y], running a → b. */
export type SegmentData = { a: string; b: string; t: number; routes: string[]; pts: number[] };
export type StationData = { id: string; name: string; x: number; y: number; kind: StationKind; routes: string[]; stops: string[]; node: number };
export type TransitData = { routes: RouteData[]; stations: StationData[]; segments: SegmentData[]; before: Record<string, string> };
export type HoodData = { name: string; x: number; y: number; blurb: string; facts: string[]; borough: string; /** in an earlier year: a town of its own, and what its card rests on */ town?: true; links?: Link[] };
/** Open water a small boat can wander in: centre, reach (world units), birth zoom. */
export type Mooring = [x: number, y: number, reach: number, birth: number];
export type Runway = { x0: number; y0: number; x1: number; y1: number; airport: string };

export type MeshRange = { vertexOffset: number; indexOffset: number; indexCount: number };
export type MapManifest = {
  version: number; center: [number, number]; minLevel: number; maxLevel: number; tiles: string[];
  models: { name: string; hi: MeshRange; lo: MeshRange; height: number; radius: number }[];
  vertexBytes: number; nodes: NodeData[]; labels: LabelData[]; transit: TransitData;
  moorings: Mooring[]; runways: Runway[]; cards: Record<string, Card>; hoods: HoodData[];
  /** venue buildings (model, roof height) and each trade's colour and street front (model) */
  bases: { model: number; top: number; /** has ground of its own: a filling station */ lot?: boolean }[];
  trades: Record<string, { color: string; front: number }>;
  /** who else is in the building of a venue (by host id) or in a landmark (by its id) */
  tenants: Record<string, Tenant[]>;
  /** subway entrances, shown at street zoom: x, y, rotation */
  entrances: [number, number, number][];
  /** models that things in tiles have only from closer in than WIDE (see pack.ts); a set from before doesn't say */
  closer?: number[];
  /** how built-up with towers each square of the city is: one digit, 0–9, per cell, row by row */
  tall: { x: number; y: number; cell: number; cols: number; rows: number; digits: string };
};
/** map.json has all of MapManifest. The page reads first.json, which goes without what no first view needs, and gets that from rest.json a little later. */
export type Rest = Pick<MapManifest, 'cards' | 'moorings'> & Partial<Pick<MapManifest, 'entrances'>>;
/** pois.json: searchable businesses. kinds[k] is an OSM kind; d = cuisine or detail. */
export type PoiIndex = { kinds: string[]; details: string[]; items: [name: string, kind: number, detail: number, x: number, y: number][]; /** parallel to items; the same ids tiles use */ ids: string[]; /** item index → website / street address */ sites: Record<string, string>; addresses: Record<string, string> };
/** ferry.json: what each scheduled NYC Ferry trip calls at: [stop id, seconds after midnight][] */
export type FerryTrips = Record<string, [stop: string, time: number][]>;
/** Something that stood here once. Today's map shows it see-through, where there is room. */
export type Ghost = {
  id: string; name: string; /** "1910–1963" */ years: string; /** the past year it can be seen whole in, and its id there */ era?: string; as?: string;
  /** index into models */ model: number; x: number; y: number; rot: number; rank: number; scale: number; unitMeters: number; span: number;
  card: Card;
};
/** ghosts/{city}.bin, gzipped: u32 length of this as JSON, the JSON, then from the next whole word the vertices and indices, like models.bin */
export type GhostSet = { vertexBytes: number; models: MapManifest['models']; ghosts: Ghost[] };
/** ghosts/ibx.json: a railway that isn't built yet (pipeline/ibx). Distances are metres along it. */
export type Planned = {
  name: string; blurb: string; /** on a train's card */ trains: string; links: Link[]; /** end to end */ minutes: number;
  /** world x, y */ pts: number[]; /** in tunnels, from and to */ under: [number, number][];
  stations: { id: string; name: string; at: number; x: number; y: number; /** what one could change to */ subway?: string; other?: string; /** where its entrance would be */ door: string; note?: string }[];
};
/** Something on in town. Today's map shows it from `lead` days before until it is over. */
export type Happening = {
  id: string; name: string; /** what its balloon says (packs from before balloons lack it) */ short?: string; kind: string; /** the colour of its stand */ color: string; /** index into models: what stands on it */ model: number; x: number; y: number;
  rank: number; lead: number; /** "Thursday, 6 pm to midnight" */ when: string; place: string; /** seconds since 1970, in order */ runs: Run[]; card: Card;
};
/** extras/{city}.bin, the length of this as JSON, it, and a pack of meshes (see pack.ts) that the ranges point into: models that aren't baked, for any year's map, and what is on in today's. */
export type ExtraSet = { models: MapManifest['models']; events: Happening[] };
/** The traffic of a past year (public/life, see pipeline/era/life): its own models, and the lines they run on. */
export type Bygones = {
  models: MapManifest['models']; vertexBytes: number; /** the size of the .bin that goes with this, and a hash of it */ bytes: number; version: string;
  /** railways to draw, with places for their names: x, y, angle and metres of straight, for far off and close in */
  tracks?: { name: string; kind: 'subway' | 'el' | 'rail' | 'street' | 'road'; color: string; note: string; /** drawn this many widths to the left, where it runs under another */ aside?: number; under?: true; ways: number[][]; far: number[]; near: number[] }[];
  /** `lines`: which of those tracks stop there */
  stations?: { name: string; x: number; y: number; lines: number[] }[];
  lines: { label: string; /** a sentence for its card */ note: string; model: string; tint: [number, number, number]; /** metres between them, metres a second, metres between stops, seconds at each */ gap: number; speed: number; stop: number; wait: number; /** on what; the street if not said */ on?: 'water' | 'rail' | /** keeps to the kerb, off the car tracks */ 'kerb'; /** the narrowest sort of street it takes, as it is drawn */ cls?: number; /** metres to a unit of its model */ unit?: number; /** the zoom the first are out at */ from?: number; /** runs both ways without turning round, and lies at each end */ dock?: boolean; /** what it draws behind it: model, and model units back */ behind?: [string, number][]; source: string; /** world x, y */ pts: number[] }[];
};
