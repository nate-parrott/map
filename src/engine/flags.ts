// Flags for the tours, planted where each begins, with its name on the cloth. Drawn like the balloons: after the city, over it, and only on the screen itself.
import type { Buffer, Device, RenderPass, Texture, VertexLayout } from '../gfx/device.ts';
import type { LabelData } from '../shared/format.ts';
import type { TextRasterizer } from './labels.ts';
import type { Vec3 } from './math.ts';

/** units: the pole up to its knob, the middle of the cloth, and half the cloth's height (HALF in flag.wgsl) */
export const POLE = 9.7, CLOTH_AT = 7.1, CLOTH = 2.15;
/** units: before the title, and after it, with the cut in the cloth's end */
const BEFORE = 0.85, AFTER = 1.45;
/** The titles: a row of the texture each, four on top of each other in its channels. (A row is as tall as the cloth.) */
export const FLAG_W = 768, FLAG_H = 192;
const ROWS = 4, UNIT = FLAG_H / (CLOTH * 2);
/** how long a cloth is, by a guess, until its title has been lettered */
export const clothLength = (title: string) => BEFORE + AFTER + Math.max(6, title.length * 0.6) * 0.8;
/** `foot`: world px. `out`: 0..1, how far the cloth has unrolled. `told`: hears how long its cloth is. */
export type Flag = { text: string; foot: Vec3; unit: number; up: Vec3; front: Vec3; alpha: number; mark: number; out: number; phase: number; far: number; told: (long: number) => void };

const MAX = 16, STRIDE = 20, INSTANCE = 80;
export const FLAG_LAYOUT: VertexLayout[] = [
  { stride: STRIDE, step: 'vertex', attributes: [{ location: 0, format: 'float32x4', offset: 0 }, { location: 1, format: 'snorm8x4', offset: 16 }] },
  { stride: INSTANCE, step: 'instance', attributes: [2, 3, 4, 5, 6].map((location, k) => ({ location, format: 'float32x4', offset: k * 16 })) },
];

function mesh(): { vertices: Uint8Array; indices: Uint16Array } {
  const v: number[][] = [], index: number[] = [];
  // (nothing tests depth here: what comes later covers what came before)
  const grid = (wide: number, tall: number, at: (i: number, j: number) => number[]) => { const from = v.length; for (let j = 0; j <= tall; j++) for (let i = 0; i <= wide; i++) { v.push(at(i, j)); if (i < wide && j < tall) { const p = from + j * (wide + 1) + i, q = p + wide + 1; index.push(p, q, p + 1, p + 1, q, q + 1); } } };
  const turned = (part: number, rows: [number, number][]) => grid(14, rows.length - 1, (i, j) => {
    const t = (i / 14) * Math.PI * 2, [r, y] = rows[j], a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], nr = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nr, ny) || 1;
    return [Math.sin(t) * r, y, Math.cos(t) * r, part, (nr / l) * Math.sin(t), ny / l, (nr / l) * Math.cos(t)];
  });
  const dome = (r: number, y: number, tall: number, down: number) => Array.from({ length: 9 }, (_, k): [number, number] => { const a = (k / 8) * down; return [Math.sin(a) * r, y + Math.cos(a) * tall]; });
  grid(1, 1, (i, j) => [i * 2 - 1, 1 - j * 2, 0, 0, 0, 0, 1]);
  turned(1, dome(1.15, 0, 0.75, Math.PI / 2));
  turned(2, [[0.25, POLE], [0.27, 4], [0.31, 0.55]]);
  turned(3, dome(0.52, POLE + 0.3, 0.52, Math.PI));
  for (const part of [4, 5]) grid(28, 4, (i, j) => [i / 28, 1 - j / 2, 0, part, 0, 0, 1]);
  const out = new DataView(new ArrayBuffer(v.length * STRIDE));
  v.forEach((q, k) => { for (let i = 0; i < 4; i++) out.setFloat32(k * STRIDE + i * 4, q[i], true); for (let i = 0; i < 3; i++) out.setInt8(k * STRIDE + 16 + i, Math.round(q[4 + i] * 127)); });
  return { vertices: new Uint8Array(out.buffer), indices: new Uint16Array(index) };
}

export class Flags {
  readonly list: Flag[] = [];
  private made: { v: Buffer; i: Buffer; count: number; inst: Buffer; tex: Texture } | null = null;
  private inst = new Float32Array((MAX * INSTANCE) / 4);
  private drawn = 0;
  /** whose title each place in the texture has, and px it is wide */
  private slots: { text: string; wide: number }[] = [];
  constructor(private device: Device, private raster: TextRasterizer) {}
  dispose() { for (const r of Object.values(this.made ?? {})) if (typeof r !== 'number') r.destroy(); this.made = null; this.slots = []; }
  /** The font came or changed: letter them again. */
  relabel() { this.slots = []; }
  private make() {
    const d = this.device, { vertices, indices } = mesh();
    return (this.made = { v: d.createBuffer('vertex', vertices), i: d.createBuffer('index', indices), count: indices.length, inst: d.createBuffer('vertex', this.inst.byteLength), tex: d.createTexture(FLAG_W, FLAG_H * ROWS, 'rgba8', 'linear-clamp', { mipmaps: true }) });
  }
  /** Letters them all when there is a new one. (There are only a few, and they stay.) */
  private letter(tex: Texture) {
    const want = [...new Set(this.list.map((f) => f.text))], fresh = want.filter((t) => !this.slots.some((s) => s.text === t));
    if (!fresh.length) return;
    const all = [...this.slots.map((s) => s.text), ...fresh], keep = all.length > MAX ? want.slice(0, MAX) : all, px = new Uint8Array(FLAG_W * FLAG_H * ROWS * 4);
    this.slots = keep.map((text, k) => {
      const { width, height, data } = this.raster({ text, kind: 'flag', x: 0, y: 0, min: 0, max: 24, rank: 0 } satisfies LabelData, 1, 'day'), top = (k >> 2) * FLAG_H;
      for (let y = 0; y < Math.min(height, FLAG_H); y++) for (let x = 0; x < Math.min(width, FLAG_W); x++) px[((top + y) * FLAG_W + x) * 4 + (k & 3)] = data[(y * width + x) * 4 + 3];
      return { text, wide: Math.min(width, FLAG_W) };
    });
    this.device.writeTexture(tex, 0, 0, FLAG_W, FLAG_H * ROWS, px);
    this.device.generateMipmaps(tex);
  }
  /** Hands what is in `list` to the device. Once a frame. */
  upload() {
    this.drawn = 0;
    if (!this.list.length) return;
    const m = this.made ?? this.make(), list = this.list.sort((a, b) => b.far - a.far).slice(-MAX), f = this.inst;
    this.letter(m.tex);
    list.forEach((b, i) => {
      const k = Math.max(0, this.slots.findIndex((s) => s.text === b.text)), wide = this.slots[k].wide, title = wide / UNIT, long = BEFORE + title + AFTER;
      b.told(long);
      f.set([...b.foot, b.unit, ...b.up, b.alpha, ...b.front, b.mark, (k >> 2) / ROWS, k & 3, wide / FLAG_W, title, long, b.out, b.phase, CLOTH_AT], i * (INSTANCE / 4));
    });
    this.drawn = list.length;
    this.device.writeBuffer(m.inst, 0, f.subarray(0, (list.length * INSTANCE) / 4));
  }
  get any() { return this.drawn > 0; }
  draw(p: RenderPass) { const m = this.made!; p.setTexture(0, m.tex); p.setVertexBuffer(0, m.v); p.setVertexBuffer(1, m.inst); p.setIndexBuffer(m.i, 'uint16'); p.drawIndexed(m.count, 0, this.drawn); }
}
