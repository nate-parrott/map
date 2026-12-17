// The zoom levels that get baked. Which tiles that means is worked out in pipeline/coverage.ts.
export const MIN_LEVEL = 11;
export const MAX_LEVEL = 16;
/** OSM source tiles stop at z15; z16 output is cut from z15 input. */
export const MAX_SOURCE_LEVEL = 15;

export type TileId = { z: number; x: number; y: number };
export const tileKey = (t: TileId) => `${t.z}/${t.x}/${t.y}`;
