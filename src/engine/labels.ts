import type { Buffer, Device, RenderPass, Texture } from '../gfx/device.ts';
import type { LabelData } from '../shared/format.ts';

/** Platform hook: turns text into premultiplied RGBA. Canvas2D here, CoreText on Apple. */
export type Theme = 'day' | 'night';
export type TextRasterizer = (label: LabelData, scale: number, theme: Theme) => { width: number; height: number; data: Uint8ClampedArray };
export type Placed = { label: LabelData; x: number; y: number; rank: number };

const ATLAS = 2048, ATLAS_H = 4096;
const MAX = 256, MAX_GROUND = 128;
/** ms to fade a label in / out */
const FADE_IN = 160, FADE_OUT = 130;
type Glyph = { u: number; v: number; w: number; h: number; theme: Theme };

export class LabelLayer {
  private tex: Texture;
  private vb: Buffer;
  private ib: Buffer;
  private glyphs = new Map<LabelData, Glyph>();
  private shelf = { x: 0, y: 0, h: 0 };
  private shown = new Set<LabelData>();
  private quads = 0;
  private ground = 0;
  /** the last of the ground's lettering, which goes over the buildings with the other names */
  private above = 0;
  /** rasterising text is the one slow thing here, so new words are spread over frames */
  private budget = 0;
  starved = false;
  /** let every new word wait its turn, not just the streets' */
  thrifty = false;
  /** some label is part way through fading in or out: draw another frame */
  fading = false;
  /** every label on screen or fading out: how opaque (0..1) and where it last stood */
  private fades = new Map<LabelData, { a: number; x: number; y: number }>();
  private theme: Theme = 'day';
  private boxes: { label: LabelData; x0: number; y0: number; x1: number; y1: number }[] = [];
  private verts = new Float32Array(MAX * 16);
  private groundVerts = new Float32Array(MAX_GROUND * 16);
  private groundBuf: Buffer;

  dispose() { for (const r of [this.tex, this.vb, this.ib, this.groundBuf]) r.destroy(); }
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
    if (g?.theme === this.theme) return g;
    // (until its turn comes a word keeps the colours it had by day, or by night)
    if ((g || this.thrifty || l.kind === 'street' || l.kind === 'track') && this.budget-- <= 0) { this.starved = true; return g ?? null; }
    const r = this.raster(l, this.scale, this.theme), s = this.shelf;
    if (g && g.w === r.width && g.h === r.height) { this.device.writeTexture(this.tex, g.u, g.v, g.w, g.h, r.data); g.theme = this.theme; return g; }
    if (s.x + r.width > ATLAS) { s.x = 0; s.y += s.h + 2; s.h = 0; }
    if (s.y + r.height > ATLAS_H) { this.clear(); return null; }
    this.device.writeTexture(this.tex, s.x, s.y, r.width, r.height, r.data);
    g = { u: s.x, v: s.y, w: r.width, h: r.height, theme: this.theme };
    s.x += r.width + 2; s.h = Math.max(s.h, r.height);
    this.glyphs.set(l, g);
    return g;
  }
  /** Forget every rasterised label (a font arrived). */
  clear() { this.glyphs.clear(); this.shelf = { x: 0, y: 0, h: 0 }; }
  /** on screen, or still fading out */
  has(l: LabelData) { return this.fades.has(l); }
  /** how tall a name stands on screen, in points */
  tall(label: LabelData) { return (this.glyph(label)?.h ?? 0) / this.scale; }
  pick(x: number, y: number): LabelData | null { const b = this.boxes.find((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1); return b?.label ?? null; }
  /** Lettering painted on the ground. `place` turns the word's size (css px) into four screen corners, or declines. */
  layoutGround(words: { label: LabelData; place: (w: number, h: number) => number[] | null }[]) { this.ground = this.above = 0; this.budget = 6; this.starved = false; this.letter(words); }
  /** Lettering that lies along something but isn't hidden by what stands there. Call after `layout`: it gives way to those names, and to itself. */
  layoutAbove(words: { label: LabelData; place: (w: number, h: number) => number[] | null }[]) { const from = this.ground; this.letter(words, true); this.above = this.ground - from; }
  /** whether a word with these corners would touch another */
  private taken(c: number[], from: number) {
    const v = this.groundVerts;
    for (let k = 0; k <= 6; k++) {
      const f = k / 6, x = ((c[0] + c[4]) * (1 - f) + (c[2] + c[6]) * f) / 2, y = ((c[1] + c[5]) * (1 - f) + (c[3] + c[7]) * f) / 2;
      for (const b of this.boxes) if (x > b.x0 - 5 && x < b.x1 + 5 && y > b.y0 - 5 && y < b.y1 + 5) return true;
      for (let i = from; i < this.ground; i++) for (let j = 0; j <= 6; j++) { const g = j / 6, o = i * 16; if (Math.hypot(((v[o] + v[o + 8]) * (1 - g) + (v[o + 4] + v[o + 12]) * g) / 2 - x, ((v[o + 1] + v[o + 9]) * (1 - g) + (v[o + 5] + v[o + 13]) * g) / 2 - y) < 17) return true; }
    }
    return false;
  }
  private letter(words: { label: LabelData; place: (w: number, h: number) => number[] | null }[], above = false) {
    const from = this.ground;
    for (const q of words) {
      if (this.ground >= MAX_GROUND) break;
      const g = this.glyph(q.label);
      if (!g) continue;
      const c = q.place(g.w / this.scale, g.h / this.scale);
      if (!c || (above && this.taken(c, from))) continue;
      const u0 = g.u / ATLAS, v0 = g.v / ATLAS_H, u1 = (g.u + g.w) / ATLAS, v1 = (g.v + g.h) / ATLAS_H;
      this.groundVerts.set([c[0], c[1], u0, v0, c[2], c[3], u1, v0, c[4], c[5], u0, v1, c[6], c[7], u1, v1], this.ground++ * 16);
    }
    if (this.ground > from) this.device.writeBuffer(this.groundBuf, from * 64, this.groundVerts.subarray(from * 16, this.ground * 16));
  }
  drawGround(p: RenderPass) {
    if (this.ground <= this.above) return;
    p.setTexture(0, this.tex);
    p.setVertexBuffer(0, this.groundBuf);
    p.setIndexBuffer(this.ib, 'uint16');
    p.drawIndexed((this.ground - this.above) * 6);
  }
  /** Call before the frame's first layout. */
  setTheme(theme: Theme) { this.theme = theme; }
  /**
   * Greedy placement by rank. Labels already on screen win ties and put up with a tighter squeeze than
   * new ones, so nothing blinks while panning. `moving`: the map is, and lettering goes with it
   * smoothly; at rest it sits on whole pixels, which is sharper.
   *
   * Nothing pops: a label that wins its place fades in, and one that loses it (crowded out, or out of
   * its zoom range) fades out where it last stood. `leaving` are such labels' places this frame, so a
   * name fading out goes on moving with the map; they never take part in placement. `dt`: ms since
   * the last layout.
   */
  layout(candidates: Placed[], width: number, height: number, landmarks: [number, number, number, number][] = [], moving = false, dt = 16, leaving: Placed[] = [], signs: [number, number, number, number][] = [], pins: [number, number, number, number][] = []) {
    candidates.sort((a, b) => score(a) - score(b) - (this.shown.has(a.label) ? 0.3 : 0) + (this.shown.has(b.label) ? 0.3 : 0));
    const boxes: [number, number, number, number][] = [];
    const next = new Set<LabelData>(), at = new Map<LabelData, Placed>();
    for (const c of leaving) at.set(c.label, c);
    const placed: { label: LabelData; g: Glyph; x: number; y: number }[] = [];
    this.boxes = [];
    const snapper = (rides: boolean) => (v: number) => (moving || rides ? v : Math.round(v * this.scale) / this.scale);
    for (const c of candidates) {
      at.set(c.label, c);
      if (placed.length >= MAX) continue;
      const g = this.glyph(c.label);
      if (!g) continue;
      const w = g.w / this.scale, h = g.h / this.scale;
      const rides = c.label.kind === 'train'; // moves with its train: never collides, never blocks
      const snap = snapper(rides), x = snap(c.x - w / 2), y = snap(c.y - (c.label.kind === 'event' ? 9 : h / 2));
      if (x > width || y > height || x + w < 0 || y + h < 0) continue;
      const here = this.shown.has(c.label), pad = (c.label.kind === 'hood' ? 9 : c.label.kind === 'bullets' ? 2 : c.label.kind === 'ghost' ? 10 : c.label.kind === 'planned' ? 7 : 5) - (here ? 8 : 0), give = here ? 14 : 6;
      if (!rides && boxes.some((b) => x - pad < b[2] && x + w + pad > b[0] && y - pad * 0.5 < b[3] && y + h + pad * 0.5 > b[1])) continue;
      if (c.rank > -2 && pins.some((b) => x + 8 < b[2] && x + w - 8 > b[0] && y + 6 < b[3] && y + h - 6 > b[1])) continue;
      // neighbourhood names make way for landmarks in the wide view
      if (c.label.kind === 'hood' && landmarks.some((b) => x + give < b[2] && x + w - give > b[0] && y + give < b[3] && y + h - give > b[1])) continue;
      if ((c.label.kind === 'venue' || c.label.kind === 'ghost' || c.label.kind === 'planned' || c.label.kind === 'park') && c.rank > -2 && signs.some((b) => x + give / 2 < b[2] && x + w - give / 2 > b[0] && y + give / 2 < b[3] && y + h - give / 2 > b[1])) continue;
      if (!rides) boxes.push([x, y, x + w, y + h]);
      next.add(c.label);
      if (!rides) this.boxes.push({ label: c.label, x0: x, y0: y, x1: x + w, y1: y + h });
      placed.push({ label: c.label, g, x, y });
    }
    // opacity: placed labels rise towards 1, the rest sink towards 0 and are forgotten there
    const up = dt / FADE_IN, down = dt / FADE_OUT, going: typeof placed = [];
    this.fading = false;
    for (const q of placed) {
      const f = this.fades.get(q.label);
      if (f) { f.a = Math.min(1, f.a + up); f.x = q.x; f.y = q.y; } else this.fades.set(q.label, { a: Math.min(1, up), x: q.x, y: q.y });
    }
    for (const [label, f] of this.fades) {
      if (next.has(label)) { if (f.a < 1) this.fading = true; continue; }
      f.a -= down;
      const g = this.glyphs.get(label), c = at.get(label);
      // a train's sign goes with its train
      if (f.a <= 0 || !g || (label.kind === 'train' && !c)) { this.fades.delete(label); continue; }
      if (c) { const snap = snapper(label.kind === 'train'); f.x = snap(c.x - g.w / this.scale / 2); f.y = snap(c.y - (c.label.kind === 'event' ? 9 : g.h / this.scale / 2)); }
      this.fading = true;
      going.push({ label, g, x: f.x, y: f.y });
    }
    // what is leaving goes underneath what is arriving
    let n = 0;
    for (const q of [...going, ...placed]) {
      if (n >= MAX) break;
      const { g, x, y } = q, w = g.w / this.scale, h = g.h / this.scale, a = this.fades.get(q.label)!.a;
      // how far from opaque, in 255ths, rides on u in whole steps of 2 (label.wgsl takes it off again)
      const k = 2 * Math.round((1 - a * a * (3 - 2 * a)) * 255);
      const u0 = g.u / ATLAS + k, v0 = g.v / ATLAS_H, u1 = (g.u + g.w) / ATLAS + k, v1 = (g.v + g.h) / ATLAS_H;
      this.verts.set([x, y, u0, v0, x + w, y, u1, v0, x, y + h, u0, v1, x + w, y + h, u1, v1], n * 16);
      n++;
    }
    this.shown = next;
    this.quads = n;
    if (n) this.device.writeBuffer(this.vb, 0, this.verts.subarray(0, n * 16));
  }
  draw(p: RenderPass) {
    if (this.above) { p.setTexture(0, this.tex); p.setVertexBuffer(0, this.groundBuf); p.setIndexBuffer(this.ib, 'uint16'); p.drawIndexed(this.above * 6, (this.ground - this.above) * 6); }
    if (!this.quads) return;
    p.setTexture(0, this.tex);
    p.setVertexBuffer(0, this.vb);
    p.setIndexBuffer(this.ib, 'uint16');
    p.drawIndexed(this.quads * 6);
  }
}
// Neighbourhood names win over almost everything: they are how you know where you are.
const score = (p: Placed) => p.rank + { ghost: 0, planned: 0, event: 0, balloon: 0, flag: 0, city: 0, hood: -0.5, park: 0.6, landmark: -0.1, sign: 0.5, bullets: 0.7, venue: 0.9, pin: 0, street: 0, track: 0, stop: 0.4, train: -9, tour: 0, number: 0, here: 0 }[p.label.kind];
