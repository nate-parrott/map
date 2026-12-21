import type { Buffer, Device, RenderPass, Texture } from '../gfx/device.ts';
import type { LabelData } from '../shared/format.ts';

/** Platform hook: turns text into premultiplied RGBA. Canvas2D here, CoreText on Apple. */
export type Theme = 'day' | 'night';
export type TextRasterizer = (label: LabelData, scale: number, theme: Theme) => { width: number; height: number; data: Uint8ClampedArray };
export type Placed = { label: LabelData; x: number; y: number; rank: number };

const ATLAS = 2048, ATLAS_H = 4096;
const MAX = 256, MAX_GROUND = 128;
type Glyph = { u: number; v: number; w: number; h: number };

export class LabelLayer {
  private tex: Texture;
  private vb: Buffer;
  private ib: Buffer;
  private glyphs = new Map<LabelData, Glyph>();
  private shelf = { x: 0, y: 0, h: 0 };
  private shown = new Set<LabelData>();
  private quads = 0;
  private ground = 0;
  /** rasterising text is the one slow thing here, so new words are spread over frames */
  private budget = 0;
  starved = false;
  private theme: Theme = 'day';
  private boxes: { label: LabelData; x0: number; y0: number; x1: number; y1: number }[] = [];
  private verts = new Float32Array(MAX * 16);
  private groundVerts = new Float32Array(MAX_GROUND * 16);
  private groundBuf: Buffer;

  constructor(private device: Device, private raster: TextRasterizer, private scale: number) {
    this.tex = device.createTexture(ATLAS, ATLAS_H, 'rgba8', 'linear-clamp');
    this.vb = device.createBuffer('vertex', this.verts.byteLength);
    this.groundBuf = device.createBuffer('vertex', this.groundVerts.byteLength);
    const idx = new Uint16Array(MAX * 6);
    for (let i = 0; i < MAX; i++) idx.set([0, 1, 2, 2, 1, 3].map((k) => k + i * 4), i * 6);
    this.ib = device.createBuffer('index', idx);
  }
  private glyph(l: LabelData): Glyph | null {
    let g = this.glyphs.get(l);
    if (g) return g;
    if (l.kind === 'street' && this.budget-- <= 0) { this.starved = true; return null; }
    const r = this.raster(l, this.scale, this.theme), s = this.shelf;
    if (s.x + r.width > ATLAS) { s.x = 0; s.y += s.h + 2; s.h = 0; }
    if (s.y + r.height > ATLAS_H) { this.clear(); return null; }
    this.device.writeTexture(this.tex, s.x, s.y, r.width, r.height, r.data);
    g = { u: s.x, v: s.y, w: r.width, h: r.height };
    s.x += r.width + 2; s.h = Math.max(s.h, r.height);
    this.glyphs.set(l, g);
    return g;
  }
  /** Forget every rasterised label (theme change, a font arrived). */
  clear() { this.glyphs.clear(); this.shelf = { x: 0, y: 0, h: 0 }; }
  pick(x: number, y: number): LabelData | null { const b = this.boxes.find((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1); return b?.label ?? null; }
  /** Lettering painted on the ground. `place` turns the word's size (css px) into four screen corners, or declines. */
  layoutGround(words: { label: LabelData; place: (w: number, h: number) => number[] | null }[]) {
    this.ground = 0; this.budget = 6; this.starved = false;
    for (const q of words) {
      if (this.ground >= MAX_GROUND) break;
      const g = this.glyph(q.label);
      if (!g) continue;
      const c = q.place(g.w / this.scale, g.h / this.scale);
      if (!c) continue;
      const u0 = g.u / ATLAS, v0 = g.v / ATLAS_H, u1 = (g.u + g.w) / ATLAS, v1 = (g.v + g.h) / ATLAS_H;
      this.groundVerts.set([c[0], c[1], u0, v0, c[2], c[3], u1, v0, c[4], c[5], u0, v1, c[6], c[7], u1, v1], this.ground++ * 16);
    }
    if (this.ground) this.device.writeBuffer(this.groundBuf, 0, this.groundVerts.subarray(0, this.ground * 16));
  }
  drawGround(p: RenderPass) {
    if (!this.ground) return;
    p.setTexture(0, this.tex);
    p.setVertexBuffer(0, this.groundBuf);
    p.setIndexBuffer(this.ib, 'uint16');
    p.drawIndexed(this.ground * 6);
  }
  /** Call before the frame's first layout. */
  setTheme(theme: Theme) { if (theme !== this.theme) { this.theme = theme; this.clear(); } }
  /**
   * Greedy placement by rank. Labels already on screen win ties and put up with a tighter squeeze than
   * new ones, so nothing blinks while panning. `moving`: the map is, and lettering goes with it
   * smoothly; at rest it sits on whole pixels, which is sharper.
   */
  layout(candidates: Placed[], width: number, height: number, landmarks: [number, number, number, number][] = [], moving = false, signs: [number, number, number, number][] = []) {
    candidates.sort((a, b) => score(a) - score(b) - (this.shown.has(a.label) ? 0.3 : 0) + (this.shown.has(b.label) ? 0.3 : 0));
    const boxes: [number, number, number, number][] = [];
    const next = new Set<LabelData>();
    let n = 0;
    this.boxes = [];
    for (const c of candidates) {
      if (n >= MAX) break;
      const g = this.glyph(c.label);
      if (!g) continue;
      const w = g.w / this.scale, h = g.h / this.scale;
      const rides = c.label.kind === 'train'; // moves with its train: never collides, never blocks
      const snap = (v: number) => (moving || rides ? v : Math.round(v * this.scale) / this.scale), x = snap(c.x - w / 2), y = snap(c.y - h / 2);
      if (x > width || y > height || x + w < 0 || y + h < 0) continue;
      const here = this.shown.has(c.label), pad = (c.label.kind === 'hood' ? 9 : c.label.kind === 'bullets' ? 2 : 5) - (here ? 8 : 0), give = here ? 14 : 6;
      if (!rides && boxes.some((b) => x - pad < b[2] && x + w + pad > b[0] && y - pad * 0.5 < b[3] && y + h + pad * 0.5 > b[1])) continue;
      // neighbourhood names make way for landmarks in the wide view
      if (c.label.kind === 'hood' && landmarks.some((b) => x + give < b[2] && x + w - give > b[0] && y + give < b[3] && y + h - give > b[1])) continue;
      if (c.label.kind === 'venue' && c.rank > -2 && signs.some((b) => x + give / 2 < b[2] && x + w - give / 2 > b[0] && y + give / 2 < b[3] && y + h - give / 2 > b[1])) continue;
      if (!rides) boxes.push([x, y, x + w, y + h]);
      next.add(c.label);
      if (!rides) this.boxes.push({ label: c.label, x0: x, y0: y, x1: x + w, y1: y + h });
      const u0 = g.u / ATLAS, v0 = g.v / ATLAS_H, u1 = (g.u + g.w) / ATLAS, v1 = (g.v + g.h) / ATLAS_H;
      this.verts.set([x, y, u0, v0, x + w, y, u1, v0, x, y + h, u0, v1, x + w, y + h, u1, v1], n * 16);
      n++;
    }
    this.shown = next;
    this.quads = n;
    if (n) this.device.writeBuffer(this.vb, 0, this.verts.subarray(0, n * 16));
  }
  draw(p: RenderPass) {
    if (!this.quads) return;
    p.setTexture(0, this.tex);
    p.setVertexBuffer(0, this.vb);
    p.setIndexBuffer(this.ib, 'uint16');
    p.drawIndexed(this.quads * 6);
  }
}
// Neighbourhood names win over almost everything: they are how you know where you are.
const score = (p: Placed) => p.rank + { city: 0, hood: -0.5, park: 0.6, landmark: -0.1, sign: 0.5, bullets: 0.7, venue: 0.9, pin: 0, street: 0, train: -9 }[p.label.kind];
