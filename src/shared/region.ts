// What gets baked: New York City, with its surroundings sketched in. Which tiles that means is
// worked out in pipeline/coverage.ts.
export const CENTER = { lon: -73.9795, lat: 40.6695 };
export const MIN_LEVEL = 11;
export const MAX_LEVEL = 16;
/** OSM source tiles stop at z15; z16 output is cut from z15 input. */
export const MAX_SOURCE_LEVEL = 15;

export type TileId = { z: number; x: number; y: number };
export const tileKey = (t: TileId) => `${t.z}/${t.x}/${t.y}`;

/** z15 tiles whose individual buildings and trees feed instance placement. */
export const DETAIL_BBOX = { west: -74.265, south: 40.49, east: -73.69, north: 40.925 };
