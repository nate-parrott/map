// Balloons for what is on: latex, on a string, with a title printed on the skin. They are drawn after the city, over it, and only on the screen itself: they are
// kept out of the ground shading and the water's mirror, where drawing pins took Safari's graphics process down.
import type { Buffer, Device, RenderPass, Texture, VertexLayout } from '../gfx/device.ts';
import type { LabelData } from '../shared/format.ts';
import type { TextRasterizer } from './labels.ts';
import { cross, normalize, smoothstep, type Vec3 } from './math.ts';

/** in balloon radii: from its widest place up to its crown, and down to the lip its string is tied over, and to the knot itself */
export const CROWN = 1.04, LIP = 1.60, KNOT = 1.49;
/** `mid`: world px of the widest place. `line`: its string, screen px from the ground up. `ink`: 0..1, how much of the title shows. */
export type Balloon = { id: string; text: string; mid: Vec3; radius: number; up: Vec3; front: Vec3; alpha: number; mark: number; ink: number; far: number; line: [number, number][]; foot: { x: number; y: number; r: number; lie: number } };

const ROUND = 40, MAX = 48, POINTS = 34;
const STRIDE = 24, INSTANCE = 64, LINE = 24;
export const BALLOON_LAYOUT: VertexLayout[] = [
  { stride: STRIDE, step: 'vertex', attributes: [{ location: 0, format: 'float32x4', offset: 0 }, { location: 1, format: 'snorm8x4', offset: 16 }] },
  { stride: INSTANCE, step: 'instance', attributes: [2, 3, 4, 5].map((location, k) => ({ location, format: 'float32x4', offset: k * 16 })) },
];
export const STRING_LAYOUT: VertexLayout[] = [{ stride: LINE, step: 'vertex', attributes: [{ location: 0, format: 'float32x2', offset: 0 }, { location: 1, format: 'float32x2', offset: 8 }, { location: 2, format: 'float32', offset: 16 }, { location: 3, format: 'unorm8x4', offset: 20 }] }];
/** the titles: a texture of cells, one title to each of a cell's four channels */
const CELL_W = 512, CELL_H = 256, ACROSS = 2, DOWN = 4;

/** Its outline from the crown down: [radius, height], and whether it is neck. */
function outline(): [number, number, number][] {
  const out: [number, number, number][] = [], neck = 0.075;
  for (let k = 0; k <= 15; k++) { const a = (k / 15) * (Math.PI / 2); out.push([Math.sin(a), Math.cos(a) * CROWN, 0]); }
  // below the middle it draws in to the neck
  for (let k = 1; k <= 14; k++) { const s = k / 14, a = s * (Math.PI / 2), body = Math.cos(a) ** 0.92 * (1 - 0.13 * s * s), y = -1.40 * Math.sin(a) ** 1.04; out.push([Math.max(body, neck + 0.02 * (1 - s)), y, smoothstep(0.80, 1, s)]); }
  // gathered, tied, and the lip that is left over
  out.push([0.066, -1.435, 1], [0.082, -1.455, 1], [0.108, -1.475, 1], [0.112, -1.495, 1], [0.09, -1.515, 1], [0.062, -1.53, 1], [0.085, -1.55, 1], [0.128, -1.578, 1], [0.158, -LIP, 1], [0.13, -LIP + 0.004, 1], [0.03, -1.56, 1]);
  return out;
}
function mesh(): { vertices: Uint8Array; indices: Uint16Array } {
  const rows = outline(), wide = ROUND + 1, v = new DataView(new ArrayBuffer(rows.length * wide * STRIDE)), index: number[] = [];
  rows.forEach(([r, y, neck], j) => {
    const a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)];
    let nr = -(b[1] - a[1]), ny = b[0] - a[0]; if (j === 0) { nr = 0; ny = 1; }
    const l = Math.hypot(nr, ny) || 1, hem = smoothstep(-1.54, -LIP, y);
    for (let i = 0; i < wide; i++) {
      const t = (i / ROUND) * Math.PI * 2, o = (j * wide + i) * STRIDE;
      // pleats where the skin is gathered into the neck, and a lip that isn't quite round
      const pleat = 1 + 0.10 * smoothstep(-1.22, -1.40, y) * Math.cos(t * 8) * (y > -1.45 ? 1 : 0.4), wave = 1 + 0.16 * hem * Math.cos(t * 3 + 0.6), q = r * pleat * wave;
      v.setFloat32(o, Math.sin(t) * q, true); v.setFloat32(o + 4, y + 0.022 * hem * Math.cos(t * 3 + 1.9), true); v.setFloat32(o + 8, Math.cos(t) * q, true); v.setFloat32(o + 12, neck, true);
      [(nr / l) * Math.sin(t), ny / l, (nr / l) * Math.cos(t)].forEach((c, k) => v.setInt8(o + 16 + k, Math.round(c * 127)));
      if (j < rows.length - 1 && i < ROUND) { const p = j * wide + i; index.push(p, p + wide, p + 1, p + 1, p + wide, p + wide + 1); }
    }
  });
  return { vertices: new Uint8Array(v.buffer), indices: new Uint16Array(index) };
}

export class Balloons {
  readonly list: Balloon[] = [];
  private made: { v: Buffer; i: Buffer; count: number; inst: Buffer; line: Buffer; lineI: Buffer; tex: Texture } | null = null;
  private inst = new Float32Array((MAX * INSTANCE) / 4);
  private lines = new DataView(new ArrayBuffer(MAX * (POINTS + 2) * 2 * LINE));
  private drawn = 0; private strip = 0;
  /** whose title each place in the texture has: four to a cell */
  private slots: string[] = Array(ACROSS * DOWN * 4).fill('');
  constructor(private device: Device, private raster: TextRasterizer) {}
  dispose() { for (const r of Object.values(this.made ?? {})) if (typeof r !== 'number') r.destroy(); this.made = null; }
  /** The font came or changed: letter them again. */
  relabel() { this.slots.fill(''); }
  private make() {
    const d = this.device, { vertices, indices } = mesh(), index = new Uint16Array(MAX * (POINTS + 1) * 6);
    let k = 0; for (let b = 0; b < MAX; b++) { const from = b * (POINTS + 2) * 2; const quad = (o: number) => { index.set([0, 1, 2, 2, 1, 3].map((q) => q + o), k); k += 6; }; quad(from); for (let i = 0; i < POINTS - 1; i++) quad(from + 4 + i * 2); }
    const tex = d.createTexture(CELL_W * ACROSS, CELL_H * DOWN, 'rgba8', 'linear-clamp', { mipmaps: true });
    return (this.made = { v: d.createBuffer('vertex', vertices), i: d.createBuffer('index', indices), count: indices.length, inst: d.createBuffer('vertex', this.inst.byteLength), line: d.createBuffer('vertex', this.lines.byteLength), lineI: d.createBuffer('index', index), tex });
  }
  /** Letters what isn't yet, a cell at a time. */
  private letter(tex: Texture) {
    const want = this.list.filter((b) => b.text), here = new Set(want.map((b) => b.text)), stale = new Set<number>();
    for (const { text } of want) {
      if (this.slots.includes(text)) continue;
      let at = this.slots.indexOf(''); if (at < 0) at = this.slots.findIndex((s) => !here.has(s));
      if (at < 0) continue;
      this.slots[at] = text; stale.add(at >> 2);
    }
    for (const c of stale) {
      const all = new Uint8Array(CELL_W * CELL_H * 4);
      for (let k = 0; k < 4; k++) {
        const text = this.slots[c * 4 + k]; if (!text) continue;
        const { data } = this.raster({ text, kind: 'balloon', x: 0, y: 0, min: 0, max: 24, rank: 0 } satisfies LabelData, 1, 'day');
        for (let i = 0; i < CELL_W * CELL_H; i++) all[i * 4 + k] = data[i * 4 + 3];
      }
      this.device.writeTexture(tex, (c % ACROSS) * CELL_W, Math.floor(c / ACROSS) * CELL_H, CELL_W, CELL_H, all);
    }
    if (stale.size) this.device.generateMipmaps(tex);
  }
  /** Hands what is in `list` to the device. Once a frame. */
  upload() {
    this.drawn = this.strip = 0;
    if (!this.list.length) return;
    const m = this.made ?? this.make(), list = this.list.sort((a, b) => b.far - a.far).slice(-MAX), f = this.inst, dv = this.lines;
    this.letter(m.tex);
    list.forEach((b, i) => {
      const at = this.slots.indexOf(b.text), c = at >> 2, on = b.text && at >= 0;
      f.set([b.mid[0], b.mid[1], b.mid[2], b.radius, ...b.up, b.alpha, ...b.front, b.mark, (c % ACROSS) / ACROSS, Math.floor(c / ACROSS) / DOWN, at & 3, on ? b.ink : 0], i * (INSTANCE / 4));
      let v = i * (POINTS + 2) * 2;
      const put = (x: number, y: number, u: number, w: number, half: number, r: number, g: number, bl: number, a: number) => { const o = v++ * LINE; [x, y, u, w, half].forEach((q, k) => dv.setFloat32(o + k * 4, q, true)); [r, g, bl, a].forEach((q, k) => dv.setUint8(o + 20 + k, Math.max(0, Math.min(255, q)))); };
      const { foot, line } = b;
      for (const y of [-1, 1]) for (const x of [-1, 1]) put(foot.x + x * foot.r, foot.y + y * foot.r * foot.lie, x, y, -1, 40, 22, 30, 120 * b.alpha);
      // as wide wherever it is; the paper ribbon's cream, warmer toward the balloon
      const half = Math.max(0.5, Math.min(1.1, b.radius * 0.02));
      for (let k = 0; k < POINTS; k++) {
        const [x, y] = line[k], p = line[Math.max(0, k - 1)], q = line[Math.min(POINTS - 1, k + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, out = half + 1;
        for (const s of [-1, 1]) put(x + nx * out * s, y + ny * out * s, out * s, 0, half, 250, 240, 222, 255 * b.alpha);
      }
    });
    this.drawn = list.length; this.strip = list.length * (POINTS + 1) * 6;
    this.device.writeBuffer(m.inst, 0, f.subarray(0, (list.length * INSTANCE) / 4));
    this.device.writeBuffer(m.line, 0, new Uint8Array(dv.buffer, 0, list.length * (POINTS + 2) * 2 * LINE));
  }
  get any() { return this.drawn > 0; }
  /** Strings first, whosever they are: one that crossed a title would strike it out. */
  drawStrings(p: RenderPass) { const m = this.made!; p.setVertexBuffer(0, m.line); p.setIndexBuffer(m.lineI, 'uint16'); p.drawIndexed(this.strip); }
  draw(p: RenderPass) { const m = this.made!; p.setTexture(0, m.tex); p.setVertexBuffer(0, m.v); p.setVertexBuffer(1, m.inst); p.setIndexBuffer(m.i, 'uint16'); p.drawIndexed(m.count, 0, this.drawn); }
}
/** How many points a string has. */
export const STRING_POINTS = POINTS;
/** Its axis and face: upright on the screen but tipped toward the viewer, so one sees a little of its crown; `roll` and `turn` in radians. */
export function pose(right: Vec3, up: Vec3, back: Vec3, roll: number, turn: number, tip: number): { up: Vec3; front: Vec3 } {
  const add = (...q: [Vec3, number][]): Vec3 => [0, 1, 2].map((k) => q.reduce((s, [v, w]) => s + v[k] * w, 0)) as Vec3;
  const axis = normalize(add([up, Math.cos(roll) * Math.cos(tip)], [right, Math.sin(roll) * Math.cos(tip)], [back, Math.sin(tip)]));
  const face = normalize(add([back, Math.cos(turn)], [right, Math.sin(turn)])), side = normalize(cross(axis, face));
  return { up: axis, front: cross(side, axis) };
}
