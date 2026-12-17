// What gets baked: San Francisco, with its surroundings sketched in. Which tiles that means is
// worked out in pipeline/coverage.ts.
export const CENTER = { lon: -122.422, lat: 37.776 };
export const MIN_LEVEL = 11;
export const MAX_LEVEL = 16;
/** OSM source tiles stop at z15; z16 output is cut from z15 input. */
export const MAX_SOURCE_LEVEL = 15;

export type TileId = { z: number; x: number; y: number };
export const tileKey = (t: TileId) => `${t.z}/${t.x}/${t.y}`;

/** z15 tiles whose individual buildings and trees feed instance placement. */
export const DETAIL_BBOX = { west: -122.525, south: 37.702, east: -122.35, north: 37.838 };
