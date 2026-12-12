// Web-mercator helpers shared by the pipeline and the engine.
export const EARTH_CIRCUMFERENCE = 40075016.686;
/** One tile is this many CSS pixels wide at its own integer zoom. */
export const TILE_PX = 512;

export const lonToX = (lon: number) => (lon + 180) / 360;
export const latToY = (lat: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
};
export const xToLon = (x: number) => x * 360 - 180;
export const yToLat = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;

/** Ground metres spanned by the whole mercator square at mercator-y `y`. */
export const metersPerWorld = (y: number) => EARTH_CIRCUMFERENCE * Math.cos((yToLat(y) * Math.PI) / 180);
