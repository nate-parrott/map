// San Francisco's terrain: AWS Terrarium tiles of zoom 12 in public/terrain, heights in metres.
// The CPU sampler and the vertex shader interpolate the same quarter-metre grid.
export const COLUMNS = [653, 654, 655, 656], ROWS = [1582, 1583, 1584];
export const WIDTH = COLUMNS.length * 256, HEIGHT = ROWS.length * 256;
export const originX = COLUMNS[0] / 4096, originY = ROWS[0] / 4096;
export const density = 4096 * 256;

export class Elevation {
  readonly pixels = new Uint8Array(WIDTH * HEIGHT * 4);
  constructor(heights: Float32Array) {
    // Smooth across tile boundaries to remove terraces and isolated spikes.
    const tmp = new Float32Array(heights.length);
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 1; i < heights.length - 1; i++)
        tmp[i] = (heights[i-1] + 2*heights[i] + heights[i+1]) / 4;
      for (let i = WIDTH; i < heights.length - WIDTH; i++)
        heights[i] = (tmp[i-WIDTH] + 2*tmp[i] + tmp[i+WIDTH]) / 4;
    }
    for (let i=0; i<heights.length; i++) {
      const x = i % WIDTH, y = Math.floor(i/WIDTH);
      const fade = Math.min(1, x/40, y/40, (WIDTH-1-x)/40, (HEIGHT-1-y)/40);
      const q = Math.round(4 * heights[i] * fade);
      this.pixels[i*4] = q >> 8;
      this.pixels[i*4+1] = q & 255;
      this.pixels[i*4+3] = 255;
    }
  }
  at(x: number, y: number) {
    const u = (x-originX)*density-0.5, v = (y-originY)*density-0.5;
    if (u < 0 || v < 0 || u >= WIDTH-1 || v >= HEIGHT-1) return 0;
    const i = Math.floor(u), j = Math.floor(v), a = u-i, b = v-j;
    const value = (k: number) => this.pixels[4*k]*64 + this.pixels[4*k+1]*0.25;
    const k = j*WIDTH+i;
    return (1-b)*((1-a)*value(k)+a*value(k+1)) + b*((1-a)*value(k+WIDTH)+a*value(k+WIDTH+1));
  }
}
