// The way a tour takes over the ground, laid out in pebbles, and the numbers of its stops.
import type { Buffer, Device, RenderPass } from '../gfx/device.ts';
import type { LabelData } from '../shared/format.ts';

export type Guide = {
  /** the way, x and y in world units; empty where nobody could walk it */
  path: number[];
  stops: { x: number; y: number; place?: string; label: LabelData; here: LabelData }[];
  /** the stop one is at, and how far down the way the pebbles are coloured (world units) */
  at: number; walked: number;
  /** in another year at each stop: the numbers of the others would stand on nothing */
  lone: boolean;
};
/** px between pebbles, at least; there are twice as many whenever there is room */
const GAP = 13;

export class Trail {
  private v: Buffer | null = null; private i: Buffer | null = null; private count = 0;
  constructor(device: Device, readonly guide: Guide, center: [number, number]) {
    const p = guide.path, n = p.length / 2, v: number[] = [], idx: number[] = [];
    if (n < 2) return;
    const dir = (a: number, b: number) => { const x = p[b * 2] - p[a * 2], y = p[b * 2 + 1] - p[a * 2 + 1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
    for (let i = 0, along = 0; i < n; i++) {
      const a = dir(Math.max(0, i - 1), Math.max(1, i)), b = dir(Math.min(n - 2, i), Math.min(n - 1, i + 1)), mx = a[0] + b[0], my = a[1] + b[1], l = Math.hypot(mx, my) || 1, k = Math.min(1.6, 2 / l);
      if (i) along += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
      for (const side of [1, -1]) v.push(p[i * 2] - center[0], p[i * 2 + 1] - center[1], 0, 0, (mx / l) * k * side, (my / l) * k * side, side, along, 0, 0);
      if (i) { const q = v.length / 10 - 4; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    this.v = device.createBuffer('vertex', new Float32Array(v)); this.i = device.createBuffer('index', new Uint32Array(idx)); this.count = idx.length;
  }
  /** What its shader needs: where the map's centre is, and `ws` px to the world. */
  uniforms(ox: number, oy: number, ws: number, zoom: number): number[] {
    const k = Math.floor(Math.log2(ws / GAP)), gap = ws / 2 ** k, r = Math.min(5, Math.max(2.6, 2.6 + (zoom - 13) * 0.6));
    return [ox, oy, ws, 0, r, gap, 2 ** k, gap / GAP - 1, this.guide.walked, 0, 0, 0];
  }
  get any() { return this.count > 0; }
  draw(p: RenderPass) { p.setVertexBuffer(0, this.v!); p.setIndexBuffer(this.i!, 'uint32'); p.drawIndexed(this.count); }
  dispose() { this.v?.destroy(); this.i?.destroy(); }
}
