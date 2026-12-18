import { COLUMNS, Elevation, HEIGHT, ROWS, WIDTH } from '../engine/elevation.ts';

/** Reads the terrain tiles: height in metres = red × 256 + green + blue / 256 − 32768. The sea bed counts as sea level. */
export async function loadElevation() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH; canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  await Promise.all(COLUMNS.flatMap((x, i) => ROWS.map(async (y, j) => {
    const image = new Image();
    image.src = `${import.meta.env.BASE_URL}terrain/${x}-${y}.png`;
    await image.decode();
    ctx.drawImage(image, i * 256, j * 256);
  })));
  const p = ctx.getImageData(0, 0, WIDTH, HEIGHT).data;
  return new Elevation(Float32Array.from({ length: WIDTH * HEIGHT }, (_, i) => Math.max(0, p[i * 4] * 256 + p[i * 4 + 1] + p[i * 4 + 2] / 256 - 32768)));
}
