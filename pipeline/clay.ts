// A tiny clay-modelling kit: rounded solids with soft normals, baked into the
// engine's 24-byte model vertex. Units are "detail metres" (prototypes) or model
// units (landmarks); z is up, -y is the front.
import earcut from 'earcut';

export type V2 = [number, number];
export type V3 = [number, number, number];
export const MAT = { clay: 0, wallX: 1, wallY: 2, windows: 3, glass: 4, glassX: 5, glassY: 6, glow: 7, cloud: 8, /** a cockpit's: dark by day, faintly lit from inside by night */ bubble: 10, /** goes on and off */ blink: 11, /** what blades leave in the air, see-through */ whirl: 12, /** paint that keeps a little light of its own after dark */ livery: 13 } as const;

type Vert = { p: V3; n: V3; c: V3; tint: number; uv: V2; mat: number; a: V3; ao: number; /** which call of `anchor` it hangs by, and how */ part?: number; by?: (number | 's' | 'f' | null)[]; /** how far below the hip a leg's vertex is; the sign says which pair it steps with */ swing?: number };

export const rect = (w: number, d: number): V2[] => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
export function ngon(n: number, r: number, phase = 0): V2[] {
  return Array.from({ length: n }, (_, i) => { const a = phase + (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r] as V2; });
}
export function ellipse(rx: number, ry: number, n = 32): V2[] {
  return ngon(n, 1).map(([x, y]) => [x * rx, y * ry] as V2);
}
export function roundRect(w: number, d: number, r: number, seg = 3): V2[] {
  r = Math.min(r, w / 2 - 1e-3, d / 2 - 1e-3);
  if (r <= 0) return rect(w, d);
  const out: V2[] = [];
  const cs: [number, number, number][] = [[w / 2 - r, -d / 2 + r, -90], [w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 90], [-w / 2 + r, -d / 2 + r, 180]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= seg; i++) {
    const a = ((a0 + (90 * i) / seg) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}
/** Half-disc arch outline (door / window shape) in x-z, base at z0. */
export function archShape(w: number, h: number, seg = 8, z0 = 0): V2[] {
  const r = w / 2, out: V2[] = [[-r, z0], [r, z0]];
  for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI; out.push([Math.cos(a) * r, z0 + h - r + Math.sin(a) * r]); }
  return out;
}
const area = (p: V2[]) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; } return a / 2; };
const ccw = (p: V2[]) => (area(p) < 0 ? [...p].reverse() : p);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function offsetPoly(p: V2[], d: number): V2[] {
  const n = p.length;
  return p.map((c, i) => {
    const a = p[(i + n - 1) % n], b = p[(i + 1) % n];
    const e0 = edgeN(a, c), e1 = edgeN(c, b);
    let mx = e0[0] + e1[0], my = e0[1] + e1[1];
    const l2 = mx * mx + my * my;
    if (l2 < 1e-6) return c;
    const k = Math.min(2 / l2, 1.6) * d;
    mx *= k; my *= k;
    return [c[0] + mx, c[1] + my] as V2;
  });
}
function edgeN(a: V2, b: V2): V2 { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }

export type SolidOpts = {
  /** top edge rounding */ bevel?: number;
  /** windows: [cell width, cell height] for absolute windows */ win?: V2;
  glass?: boolean;
  /** scale of the top polygon vs the bottom */ taper?: number;
  holes?: V2[][];
  seg?: number;
};
type Mat4 = number[]; // row-major 3x4
const I: Mat4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

export class Clay {
  /** < 1 builds a coarser mesh from the same sculpt (shadow passes, far zoom). */
  static quality = 1;
  verts: Vert[] = [];
  idx: number[] = [];
  private m: Mat4 = I;
  private stack: Mat4[] = [];
  private col: V3 = [0.9, 0.85, 0.75];
  private tintW = 0;
  /** Reference footprint for nine-slice prototypes; null = plain model. */
  private ref: V3 | null = null;
  private anchorMode: (number | 's' | 'f' | null)[] = [null, null, null];
  private part = 0; private stiff = new Set<number>();

  constructor(ref?: V3) { if (ref) this.ref = ref; }
  get size() { return this.ref; }

  // ---- state
  private glowing = false; private coat = 0;
  /** What everything sculpted from now on is made of; without a number, clay again. */
  finish(mat = 0) { this.coat = mat; return this; }
  /** Surfaces sculpted while on light up after dark: globes, screens, lamps. */
  glow(on: boolean) { this.glowing = on; return this; }
  /** A leg hanging from a hip at height `hip` (after any moving about): it swings as the thing goes along (animation 7). */
  leg(hip: number, side: 1 | -1, fn: () => void) {
    const from = this.verts.length;
    fn();
    for (const v of this.verts.slice(from)) v.swing = side * Math.max(0.004, hip - v.p[2]);
    return this;
  }
  color(hex: string, tint = 0) {
    const n = parseInt(hex.slice(1), 16);
    this.col = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    this.tintW = tint;
    return this;
  }
  /** Nine-slice anchoring: 's' = stretch by sign, 'f' = scale proportionally, number = pinned there. */
  anchor(x: number | 's' | 'f', y: number | 's' | 'f', z: number | 's' | 'f') { this.anchorMode = [x, y, z]; this.part++; return this; }
  /** What `fn` makes is never drawn out or squeezed: only its place goes with the building (see `settle`). */
  rigid(fn: () => void) { this.part++; this.stiff.add(this.part); fn(); this.part++; return this; }
  push() { this.stack.push(this.m); return this; }
  pop() { this.m = this.stack.pop()!; return this; }
  with(fn: () => void) { this.push(); fn(); this.pop(); return this; }
  at(x: number, y: number, z = 0, fn?: () => void) {
    const go = () => { const m = this.m; this.m = mul(m, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); };
    if (fn) { this.push(); go(); fn(); this.pop(); } else go();
    return this;
  }
  rotZ(deg: number) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); this.m = mul(this.m, [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); return this; }
  rotX(deg: number) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); this.m = mul(this.m, [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); return this; }
  rotY(deg: number) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); this.m = mul(this.m, [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); return this; }
  scale(x: number, y = x, z = x) { this.m = mul(this.m, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); return this; }

  // ---- low level
  private vert(p: V3, n: V3, uv: V2 = [0, 0], mat = 0): number {
    const m = this.m;
    const q: V3 = [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
    // normals via cofactor matrix (handles non-uniform scale)
    const cx: V3 = [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8]];
    const cy: V3 = [m[2] * m[9] - m[1] * m[10], m[0] * m[10] - m[2] * m[8], m[1] * m[8] - m[0] * m[9]];
    const cz: V3 = [m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]];
    const nn = norm([cx[0] * n[0] + cx[1] * n[1] + cx[2] * n[2], cy[0] * n[0] + cy[1] * n[1] + cy[2] * n[2], cz[0] * n[0] + cz[1] * n[1] + cz[2] * n[2]]);
    const a: V3 = [0, 0, 0];
    if (this.ref) for (let k = 0; k < 3; k++) {
      const mode = this.anchorMode[k];
      const half = k === 2 ? this.ref[2] / 2 : 0;
      if (mode === 's') a[k] = k === 2 ? (q[2] > half + 1e-4 ? 1 : 0) : Math.abs(q[k]) < 1e-4 ? 0 : Math.sign(q[k]);
      else if (mode === 'f') a[k] = Math.max(-1, Math.min(1, q[k] / (k === 2 ? this.ref[2] : this.ref[k] / 2))); // (it's packed as -1…1: what stands out beyond is detail)
      else if (typeof mode === 'number') a[k] = mode;
    }
    this.verts.push({ p: q, n: nn, c: this.col, tint: this.tintW, uv, mat: mat || (this.glowing ? MAT.glow : this.coat), a, ao: 1, part: this.part, by: this.anchorMode });
    return this.verts.length - 1;
  }
  private tri(a: number, b: number, c: number) { this.idx.push(a, b, c); }
  private quad(a: number, b: number, c: number, d: number) { this.idx.push(a, b, c, a, c, d); }

  // ---- solids
  /** Vertical prism of a polygon from z0 with a rounded top edge. */
  prism(polyIn: V2[], z0: number, h: number, o: SolidOpts = {}) {
    const poly = ccw(polyIn);
    const bevel = Math.min(o.bevel ?? 0.25, h * 0.49);
    // (on ordinary buildings, which come by the thousand, small edges get no more than they need to look round)
    const seg = Clay.quality < 1 ? 1 : o.seg ?? (this.ref ? (bevel <= 0.15 ? 1 : 2) : 3);
    const t = o.taper ?? 1;
    const wallTop = h - bevel;
    const at = (p: V2, z: number): V2 => { const k = 1 + (t - 1) * (z / h); return [p[0] * k, p[1] * k]; };
    this.walls(poly, z0, wallTop, at, o);
    for (const hole of o.holes ?? []) this.walls(ccw(hole).reverse(), z0, h, at, { ...o, win: undefined, glass: false });
    // rounded shoulder: rings of inset polygons
    const top = poly.map((p) => at(p, wallTop));
    const n = top.length;
    let prev: number[] = [];
    if (bevel > 1e-4) for (let s = 0; s <= seg; s++) {
      const a = (s / seg) * (Math.PI / 2);
      const ring = offsetPoly(top, -bevel * (1 - Math.cos(a)));
      const z = z0 + wallTop + bevel * Math.sin(a);
      const cur: number[] = [];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const e = edgeN(top[i], top[j]);
        const soft = this.smoothNormals(top, i, e), softJ = this.smoothNormals(top, j, e);
        cur.push(this.vert([ring[i][0], ring[i][1], z], norm([soft[0] * Math.cos(a), soft[1] * Math.cos(a), Math.sin(a)])));
        cur.push(this.vert([ring[j][0], ring[j][1], z], norm([softJ[0] * Math.cos(a), softJ[1] * Math.cos(a), Math.sin(a)])));
      }
      if (s > 0) for (let i = 0; i < n; i++) this.quad(prev[i * 2], prev[i * 2 + 1], cur[i * 2 + 1], cur[i * 2]);
      prev = cur;
    }
    this.cap(offsetPoly(top, -bevel), z0 + h, o.holes?.map((hh) => hh.map((p) => at(p, h))));
    return this;
  }
  /** Average normals across shallow corners so curves stay smooth and real corners stay crisp. */
  private smoothNormals(p: V2[], i: number, e: V2): V2 {
    const n = p.length, e0 = edgeN(p[(i + n - 1) % n], p[i]), e1 = edgeN(p[i], p[(i + 1) % n]);
    if (e0[0] * e1[0] + e0[1] * e1[1] < 0.62) return e;
    const x = e0[0] + e1[0], y = e0[1] + e1[1], l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  }
  private walls(poly: V2[], z0: number, h: number, at: (p: V2, z: number) => V2, o: SolidOpts) {
    if (h < 1e-4) return;
    const n = poly.length;
    let run = 0;
    for (let i = 0; i < n; i++) {
      const p = poly[i], q = poly[(i + 1) % n];
      const e = edgeN(p, q);
      const n0 = this.smoothNormals(poly, i, e), n1 = this.smoothNormals(poly, (i + 1) % n, e);
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const slope = (1 - (o.taper ?? 1)) * 0.3;
      let mat: number = MAT.clay, u0 = 0, u1 = 0, v1 = 0;
      if (o.win) {
        mat = o.glass ? MAT.glass : MAT.windows;
        const straight = len > o.win[0] * 1.2;
        if (straight) { const cols = Math.max(1, Math.round(len / o.win[0])); u0 = 0; u1 = cols; }
        else if (o.glass) { u0 = run / o.win[0]; u1 = (run + len) / o.win[0]; }
        else if (len > o.win[0] * 0.7) { u0 = 0; u1 = 1; }
        else mat = MAT.clay;
        v1 = Math.max(1, Math.round(h / o.win[1]));
      } else if (this.ref && this.slice) {
        // nine-slice walls: whole window counts come from the instance
        const main = Math.abs(e[1]) > 0.9 ? MAT.wallX : Math.abs(e[0]) > 0.9 ? MAT.wallY : MAT.clay;
        if (main !== MAT.clay && len > 1) { mat = o.glass ? main + 4 : main; u1 = 1; v1 = 1; }
      }
      run += len;
      const a = at(p, 0), b = at(q, 0), c = at(q, h), d = at(p, h);
      const A = this.vert([a[0], a[1], z0], norm([n0[0], n0[1], slope]), [u0, 0], mat);
      const B = this.vert([b[0], b[1], z0], norm([n1[0], n1[1], slope]), [u1, 0], mat);
      const C = this.vert([c[0], c[1], z0 + h], norm([n1[0], n1[1], slope]), [u1, v1], mat);
      const D = this.vert([d[0], d[1], z0 + h], norm([n0[0], n0[1], slope]), [u0, v1], mat);
      this.quad(A, B, C, D);
    }
  }
  /** Set while building nine-slice walls that should carry windows. */
  slice = false;

  cap(poly: V2[], z: number, holes: V2[][] = [], down = false) {
    const flat: number[] = [], hi: number[] = [];
    poly.forEach((p) => flat.push(p[0], p[1]));
    for (const h of holes) { hi.push(flat.length / 2); h.forEach((p) => flat.push(p[0], p[1])); }
    const base = this.verts.length;
    for (let i = 0; i < flat.length; i += 2) this.vert([flat[i], flat[i + 1], z], [0, 0, down ? -1 : 1]);
    const tris = earcut(flat, hi.length ? hi : undefined);
    for (let i = 0; i < tris.length; i += 3) {
      let [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]];
      const cr = (flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) - (flat[c * 2] - flat[a * 2]) * (flat[b * 2 + 1] - flat[a * 2 + 1]);
      if (cr < 0 !== down) [b, c] = [c, b];
      this.tri(base + a, base + b, base + c);
    }
    return this;
  }
  box(w: number, d: number, z0: number, h: number, o: SolidOpts & { r?: number } = {}) {
    return this.prism(o.r ? roundRect(w, d, o.r, 2) : rect(w, d), z0, h, o);
  }
  /** Upright silhouette in x-z, extruded along y, centred, with both faces rounded. */
  slab(shape: V2[], depth: number, o: SolidOpts = {}) {
    const bevel = o.bevel ?? 0.12;
    // openings must stay inside the bevelled face
    const floor = Math.min(...shape.map((p) => p[1])) + bevel + 0.03;
    o = { ...o, holes: o.holes?.map((h) => h.map(([x, z]) => [x, Math.max(z, floor)] as V2)) };
    // front half and back half as prisms of half depth, so both faces get the soft edge
    for (const side of [1, -1]) {
      this.push();
      this.m = mul(this.m, side === 1 ? [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0] : [-1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0]);
      const mir = (p: V2[]) => (side === 1 ? p : p.map(([x, y]) => [-x, y] as V2));
      this.prism(mir(shape), 0, depth / 2, { ...o, bevel, holes: o.holes?.map(mir) });
      this.pop();
    }
    return this;
  }
  /** Surface of revolution. Sharp profile corners (> 35°) stay creased. */
  lathe(profile: V2[], seg = 20) {
    if (Clay.quality < 1) seg = Math.max(5, Math.round(seg * 0.5));
    const pn: [V2, V2][] = profile.map(() => [[0, 0], [0, 0]]);
    for (let i = 0; i + 1 < profile.length; i++) {
      const dr = profile[i + 1][0] - profile[i][0], dz = profile[i + 1][1] - profile[i][1], l = Math.hypot(dr, dz) || 1;
      const nn: V2 = [dz / l, -dr / l];
      pn[i][1] = nn; pn[i + 1][0] = nn;
    }
    pn[0][0] = pn[0][1]; pn[profile.length - 1][1] = pn[profile.length - 1][0];
    for (const p of pn) if (p[0][0] * p[1][0] + p[0][1] * p[1][1] > 0.8) {
      const x = p[0][0] + p[1][0], y = p[0][1] + p[1][1], l = Math.hypot(x, y) || 1;
      p[0] = p[1] = [x / l, y / l];
    }
    for (let i = 0; i + 1 < profile.length; i++) {
      const rows: number[][] = [[], []];
      for (let k = 0; k < 2; k++) for (let s = 0; s <= seg; s++) {
        const a = (s / seg) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), [r, z] = profile[i + k], nn = pn[i + k][k === 0 ? 1 : 0];
        rows[k].push(this.vert([r * c, r * sn, z], [nn[0] * c, nn[0] * sn, nn[1]]));
      }
      for (let s = 0; s < seg; s++) this.quad(rows[0][s], rows[0][s + 1], rows[1][s + 1], rows[1][s]);
    }
    return this;
  }
  cyl(r: number, z0: number, h: number, o: { bevel?: number; top?: number; seg?: number } = {}) {
    const b = Math.min(o.bevel ?? 0.15, h * 0.45, (o.top ?? r) * 0.9), t = o.top ?? r;
    const prof: V2[] = [[r, z0]];
    for (let s = 0; s <= 3; s++) { const a = (s / 3) * (Math.PI / 2); prof.push([t - b + Math.cos(a) * b, z0 + h - b + Math.sin(a) * b]); }
    prof.push([0, z0 + h]);
    return this.lathe(prof, o.seg ?? 18);
  }
  cone(r: number, z0: number, h: number, seg = 18, tip = 0.08) {
    const t = r * tip;
    return this.lathe([[r * 0.9, z0 - 0.01], [r, z0 + r * 0.06], [t * 1.6, z0 + h * 0.97], [t, z0 + h], [0, z0 + h + t * 0.4]], seg);
  }
  dome(r: number, z0: number, h = r, seg = 20, rings = 6) {
    const prof: V2[] = [];
    for (let i = 0; i <= rings; i++) { const a = (i / rings) * (Math.PI / 2); prof.push([Math.cos(a) * r, z0 + Math.sin(a) * h]); }
    return this.lathe(prof, seg);
  }
  ball(r: number, z: number, seg = 14, rings = 8, squash = 1) {
    const prof: V2[] = [];
    for (let i = 0; i <= rings; i++) { const a = -Math.PI / 2 + (i / rings) * Math.PI; prof.push([Math.max(0, Math.cos(a) * r), z + Math.sin(a) * r * squash]); }
    return this.lathe(prof, seg);
  }
  /** Lumpy sphere - trees, clouds, bushes. */
  blob(x: number, y: number, z: number, r: number, o: { lump?: number; seed?: number; squash?: number; seg?: number } = {}) {
    const seg = Math.max(6, Math.round((o.seg ?? 10) * (Clay.quality < 1 ? 0.6 : 1))), rings = Math.max(4, Math.round(seg * 0.7)), lump = o.lump ?? 0.1, sd = o.seed ?? 1, sq = o.squash ?? 1;
    const f = (a: number, b: number): V3 => {
      const d: V3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
      const k = 1 + lump * (Math.sin(d[0] * 3.1 + sd) * Math.sin(d[1] * 3.7 + sd * 2.1) + Math.sin(d[2] * 4.3 + sd * 1.3) * 0.5 + Math.sin(d[0] * 5 + d[1] * 4 + sd) * 0.4);
      return [x + d[0] * r * k, y + d[1] * r * k, z + d[2] * r * k * sq];
    };
    const grid: number[][] = [];
    for (let j = 0; j <= rings; j++) {
      const row: number[] = [];
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, b = -Math.PI / 2 + (j / rings) * Math.PI;
        const e = 0.02, b2 = Math.max(-1.55, Math.min(1.55, b));
        const n = norm(cross(sub(f(a + e, b2), f(a - e, b2)), sub(f(a, b2 + e), f(a, b2 - e))));
        row.push(this.vert(f(a, b), n));
      }
      grid.push(row);
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) this.quad(grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]);
    return this;
  }
  /** Balls melted into one smooth skin (surface nets over a smooth-minimum field). `cell` = mesh size. */
  melt(balls: [x: number, y: number, z: number, r: number][], o: { cell: number; blend: number; floor?: number; squash?: number }) {
    const cell = o.cell * (Clay.quality < 1 ? 2 : 1), sq = o.squash ?? 1, pad = cell * 2;
    const f = (x: number, y: number, z: number) => {
      let d = 1e9;
      for (const b of balls) {
        const e = Math.hypot(x - b[0], y - b[1], (z - b[2]) / sq) - b[3], h = Math.max(0, Math.min(1, 0.5 + (0.5 * (d - e)) / o.blend));
        d = d > 1e8 ? e : d + (e - d) * h - o.blend * h * (1 - h);
      }
      if (o.floor !== undefined) { const e = o.floor - z, h = Math.max(0, Math.min(1, 0.5 - (0.5 * (d - e)) / 0.9)); d = e + (d - e) * (1 - h) + 0.9 * h * (1 - h); }
      return d;
    };
    const lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9];
    for (const b of balls) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b[k] - b[3] - pad); hi[k] = Math.max(hi[k], b[k] + b[3] + pad); }
    const n = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / cell) + 1), at = (i: number, j: number, k: number) => (k * n[1] + j) * n[0] + i;
    const g = new Float32Array(n[0] * n[1] * n[2]);
    for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) g[at(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
    const id = new Int32Array(g.length).fill(-1);
    for (let k = 0; k + 1 < n[2]; k++) for (let j = 0; j + 1 < n[1]; j++) for (let i = 0; i + 1 < n[0]; i++) {
      let cx = 0, cy = 0, cz = 0, m = 0;
      const c = (a: number) => g[at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))];
      for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) {
        const u = c(a), v = c(a | bit);
        if (u < 0 === v < 0) continue;
        const t = u / (u - v);
        cx += (a & 1) + (bit === 1 ? t : 0); cy += ((a >> 1) & 1) + (bit === 2 ? t : 0); cz += (a >> 2) + (bit === 4 ? t : 0); m++;
      }
      if (!m) continue;
      const x = lo[0] + (i + cx / m) * cell, y = lo[1] + (j + cy / m) * cell, z = lo[2] + (k + cz / m) * cell, e = 0.05;
      id[at(i, j, k)] = this.vert([x, y, z], norm([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]), [0, 0], MAT.cloud);
    }
    for (let k = 1; k + 1 < n[2]; k++) for (let j = 1; j + 1 < n[1]; j++) for (let i = 1; i + 1 < n[0]; i++) {
      const u = g[at(i, j, k)] < 0;
      const face = (other: boolean, q: number[]) => { if (u === other || q.some((v) => v < 0)) return; if (u) this.quad(q[0], q[1], q[2], q[3]); else this.quad(q[3], q[2], q[1], q[0]); };
      face(g[at(i + 1, j, k)] < 0, [id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)]]);
      face(g[at(i, j + 1, k)] < 0, [id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)]]);
      face(g[at(i, j, k + 1)] < 0, [id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)]]);
    }
    return this;
  }
  tube(path: V3[], r: number, seg = 6, closed = false) {
    if (Clay.quality < 1) seg = Math.max(3, seg - 3);
    const n = path.length, rings: number[][] = [];
    for (let i = 0; i < n; i++) {
      const a = path[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const t = norm(sub(b, a));
      const up: V3 = Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      const u = norm(cross(up, t)), w = cross(t, u);
      const ring: number[] = [];
      for (let s = 0; s <= seg; s++) {
        const g = (s / seg) * Math.PI * 2, c = Math.cos(g), sn = Math.sin(g);
        const d: V3 = [u[0] * c + w[0] * sn, u[1] * c + w[1] * sn, u[2] * c + w[2] * sn];
        ring.push(this.vert([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r], d));
      }
      rings.push(ring);
    }
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) { const A = rings[i], B = rings[(i + 1) % n]; for (let s = 0; s < seg; s++) this.quad(A[s], A[s + 1], B[s + 1], B[s]); }
    return this;
  }
  /** A body along x, from its nose (`xs` go down) to its tail: at each x how wide and high it is to either side of its middle, and how high that is. `around`: degrees from its keel
   *  (-90) to its back (90), the same on both sides. `skin` says what each patch is made of, so paint, windows and stripes lie flush. */
  loft(xs: number[], around: number[], at: (x: number) => [wide: number, high: number, mid: number], skin: (x: number, up: number) => [hex: string, tint?: number, mat?: number]) {
    const deg = [...around, ...around.slice(0, -1).reverse().map((a) => 180 - a)], RAD = Math.PI / 180;
    const point = (x: number, a: number): V3 => { const [w, h, m] = at(x); return [x, Math.cos(a) * w, m + Math.sin(a) * h]; };
    const normal = (x: number, a: number): V3 => {
      const e = 0.004, p = point(Math.min(xs[0], x + e), a), q = point(Math.max(xs[xs.length - 1], x - e), a), [w, h] = at(x);
      if (w < 1e-3) return [x > xs[1] ? 1 : -1, 0, 0];
      const n = norm(cross(sub(p, q), [0, -Math.sin(a) * w, Math.cos(a) * h]));
      return n[1] * Math.cos(a) + n[2] * Math.sin(a) < 0 ? [-n[0], -n[1], -n[2]] : n;
    };
    for (let i = 0; i + 1 < xs.length; i++) for (let k = 0; k + 1 < deg.length; k++) {
      const mid = (deg[k] + deg[k + 1]) / 2, [hex, tint = 0, mat = 0] = skin((xs[i] + xs[i + 1]) / 2, mid > 90 ? 180 - mid : mid);
      this.color(hex, tint);
      const v = (x: number, a: number) => this.vert(point(x, a * RAD), normal(x, a * RAD), [0, 0], mat);
      this.quad(v(xs[i], deg[k]), v(xs[i + 1], deg[k]), v(xs[i + 1], deg[k + 1]), v(xs[i], deg[k + 1]));
    }
    return this;
  }
  /** What blades turning in a circle look like: see-through, less so towards their tips. */
  whirl(r: number, z: number, seg = 40) {
    for (let s = 0; s < seg; s++) {
      const v = (k: number, q: number) => { const a = (q / seg) * Math.PI * 2; return this.vert([Math.cos(a) * r * k, Math.sin(a) * r * k, z], [0, 0, 1], [k, 0], MAT.whirl); };
      this.tri(v(0, s), v(1, s), v(1, s + 1));
    }
    return this;
  }
  /** Hipped roof: rectangle rising to a ridge along x (ridge = 0 gives a pyramid). */
  hip(w: number, d: number, z0: number, h: number, ridge = 0) {
    const R = ridge / 2;
    const b: V3[] = [[-w / 2, -d / 2, z0], [w / 2, -d / 2, z0], [w / 2, d / 2, z0], [-w / 2, d / 2, z0]];
    const r0: V3 = [-R, 0, z0 + h], r1: V3 = [R, 0, z0 + h];
    const face = (...ps: V3[]) => {
      const n = norm(cross(sub(ps[1], ps[0]), sub(ps[2], ps[0])));
      const id = ps.map((p) => this.vert(p, n));
      for (let i = 2; i < id.length; i++) this.tri(id[0], id[i - 1], id[i]);
    };
    if (R > 1e-4) { face(b[0], b[1], r1, r0); face(b[2], b[3], r0, r1); face(b[1], b[2], r1); face(b[3], b[0], r0); }
    else for (let i = 0; i < 4; i++) face(b[i], b[(i + 1) % 4], r0);
    return this;
  }
  /** Gable roof with ridge along y, soft slab thickness. */
  gable(w: number, d: number, z0: number, h: number, over = 0.3) {
    const s: V2[] = [[-w / 2 - over, z0], [w / 2 + over, z0], [0, z0 + h]];
    return this.slab(s, d + over * 2, { bevel: 0.12 });
  }

  // ---- bake
  /**
   * Far out a building is drawn at less than its plan (see BUILDING_POW), and what is anchored to one spot of it is not.
   * That suits a door or a water tank. A roof light half as long as the shed would stick out on either side,
   * so anything big goes with the plan instead, and so does its place if that is a long way from its anchor.
   */
  settle() {
    if (!this.ref) return this;
    const parts = new Map<number, Vert[]>(), ease = (x: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (const v of this.verts) { const p = parts.get(v.part!); if (p) p.push(v); else parts.set(v.part!, [v]); }
    // how much of a distance `t` from an edge stays as it is: all of it near by, none far in
    const near = (t: number, keep: number) => (t <= keep ? t : Math.max(0, keep - 0.3 * (t - keep)));
    for (const [part, vs] of parts) for (let k = 0; k < 3; k++) {
      let by = vs[0].by![k];
      const size = this.ref[k], half = k === 2 ? size : size / 2, at = vs.map((v) => v.p[k]), lo = Math.min(...at), hi = Math.max(...at), mid = (lo + hi) / 2, r = (hi - lo) / 2, stiff = this.stiff.has(part);
      // something small on a stretched part is just somewhere on it
      if (k < 2 && (by === 's' || (by === 'f' && stiff)) && (stiff || r < Math.min(3.2, half * 0.5))) by = half - Math.abs(mid) < 3.2 ? Math.sign(mid) : mid / half;
      if (by === 's') for (const v of vs) {
        const p = v.p[k], a = p - (k === 2 ? 0 : -half), b = half - p, keep = Math.min(k === 2 ? 4 : 1.5, size / 3);
        if (a >= 0 && b >= 0) v.a[k] = (p - (a < b ? near(a, keep) : -near(b, keep))) / half;
      } else if (typeof by === 'number' && k < 2) {
        const c = mid - by * half, wide = stiff ? 0 : ease(r, 1.6, 3.2), off = ease(Math.abs(c), 1.6, 3.2);
        for (const v of vs) v.a[k] = Math.max(-1, Math.min(1, by + (off * c + wide * (v.p[k] - mid)) / half));
      }
    }
    return this;
  }
  /** Ray-traced vertex AO against the mesh itself plus the ground plane. */
  bakeAO(rays = 40, reach = 0) {
    const bvh = new BVH(this.verts.map((v) => v.p), this.idx);
    const size = bvh.size();
    const far = reach || size * 0.45, eps = size * 0.0025;
    const dirs: V3[] = [];
    for (let i = 0; i < rays; i++) { // cosine-weighted hemisphere, Fibonacci
      const u = (i + 0.5) / rays, phi = i * 2.399963, r = Math.sqrt(u);
      dirs.push([r * Math.cos(phi), r * Math.sin(phi), Math.sqrt(1 - u)]);
    }
    const memo = new Map<string, number>();
    for (const v of this.verts) {
      const key = [...v.p, ...v.n].map((x) => x.toFixed(3)).join();
      let ao = memo.get(key);
      if (ao === undefined) {
        const n = v.n, up: V3 = Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
        const t = norm(cross(up, n)), b = cross(n, t);
        let open = 0;
        const o: V3 = [v.p[0] + n[0] * eps * 3, v.p[1] + n[1] * eps * 3, Math.max(v.p[2] + n[2] * eps * 3, eps)];
        for (const d of dirs) {
          const w: V3 = [t[0] * d[0] + b[0] * d[1] + n[0] * d[2], t[1] * d[0] + b[1] * d[1] + n[1] * d[2], t[2] * d[0] + b[2] * d[1] + n[2] * d[2]];
          let dist = bvh.hit(o, w, far);
          if (w[2] < -1e-4) dist = Math.min(dist, o[2] / -w[2]);
          open += dist >= far ? 1 : Math.pow(dist / far, 0.8) * 0.9;
        }
        ao = open / rays;
        memo.set(key, ao);
      }
      v.ao = Math.pow(ao, 1.25) * 0.94 + 0.06;
    }
    return this;
  }
  bounds() {
    const lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9];
    for (const v of this.verts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v.p[k]); hi[k] = Math.max(hi[k], v.p[k]); }
    return { lo, hi };
  }
  /** 24-byte vertices: anchor snorm8x4, offset sint16x4, normal snorm8x4, color unorm8x4, uv sint16x2. */
  pack() {
    const dedupe = new Map<string, number>(), rows: Uint8Array[] = [], remap: number[] = [];
    for (const v of this.verts) {
      const row = new Uint8Array(24), dv = new DataView(row.buffer);
      const half: V3 = this.ref ? [this.ref[0] / 2, this.ref[1] / 2, this.ref[2]] : [0, 0, 0];
      const s8 = (x: number) => Math.max(-127, Math.min(127, Math.round(x * 127)));
      for (let k = 0; k < 3; k++) dv.setInt8(k, s8(v.a[k]));
      dv.setInt8(3, v.mat);
      for (let k = 0; k < 3; k++) dv.setInt16(4 + k * 2, Math.max(-32768, Math.min(32767, Math.round((v.p[k] - v.a[k] * half[k]) * 256))), true);
      for (let k = 0; k < 3; k++) dv.setInt8(12 + k, s8(v.n[k]));
      dv.setInt8(15, s8(v.ao));
      for (let k = 0; k < 3; k++) dv.setUint8(16 + k, Math.round(v.c[k] * 255));
      dv.setUint8(19, Math.round(v.tint * 255));
      if (v.swing) dv.setInt16(10, Math.round(v.swing * 256), true);
      dv.setInt16(20, Math.round(v.uv[0] * 256), true);
      dv.setInt16(22, Math.round(v.uv[1] * 256), true);
      const key = row.join();
      let i = dedupe.get(key);
      if (i === undefined) { i = rows.length; rows.push(row); dedupe.set(key, i); }
      remap.push(i);
    }
    const vertices = new Uint8Array(rows.length * 24);
    rows.forEach((r, i) => vertices.set(r, i * 24));
    const indices: number[] = [];
    for (let i = 0; i < this.idx.length; i += 3) {
      const [a, b, c] = [remap[this.idx[i]], remap[this.idx[i + 1]], remap[this.idx[i + 2]]];
      if (a !== b && b !== c && a !== c) indices.push(a, b, c);
    }
    return { vertices, indices: Uint16Array.from(indices), vertexCount: rows.length };
  }
}

function mul(a: Mat4, b: Mat4): Mat4 {
  const o: Mat4 = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++)
    o.push(a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0));
  return o;
}

class BVH {
  private nodes: { lo: V3; hi: V3; l: number; r: number; s: number; e: number }[] = [];
  private order: number[];
  constructor(private p: V3[], private idx: number[]) {
    const n = idx.length / 3;
    this.order = Array.from({ length: n }, (_, i) => i);
    const cen = this.order.map((t) => [0, 1, 2].map((k) => (p[idx[t * 3]][k] + p[idx[t * 3 + 1]][k] + p[idx[t * 3 + 2]][k]) / 3) as V3);
    const build = (s: number, e: number): number => {
      const lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9];
      for (let i = s; i < e; i++) for (let v = 0; v < 3; v++) for (let k = 0; k < 3; k++) { const x = p[idx[this.order[i] * 3 + v]][k]; lo[k] = Math.min(lo[k], x); hi[k] = Math.max(hi[k], x); }
      const id = this.nodes.push({ lo, hi, l: -1, r: -1, s, e }) - 1;
      if (e - s > 4) {
        const ext = sub(hi, lo), ax = ext[0] > ext[1] ? (ext[0] > ext[2] ? 0 : 2) : ext[1] > ext[2] ? 1 : 2;
        const part = this.order.slice(s, e).sort((a, b) => cen[a][ax] - cen[b][ax]);
        for (let i = 0; i < part.length; i++) this.order[s + i] = part[i];
        const m = (s + e) >> 1;
        this.nodes[id].l = build(s, m);
        this.nodes[id].r = build(m, e);
      }
      return id;
    };
    build(0, n);
  }
  size() { const e = sub(this.nodes[0].hi, this.nodes[0].lo); return Math.hypot(...e); }
  hit(o: V3, d: V3, far: number): number {
    let best = far;
    const stack = [0];
    while (stack.length) {
      const n = this.nodes[stack.pop()!];
      let t0 = 0, t1 = best;
      for (let k = 0; k < 3 && t0 <= t1; k++) {
        const inv = 1 / (d[k] || 1e-12), a = (n.lo[k] - o[k]) * inv, b = (n.hi[k] - o[k]) * inv;
        t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
      }
      if (t0 > t1) continue;
      if (n.l >= 0) { stack.push(n.l, n.r); continue; }
      for (let i = n.s; i < n.e; i++) {
        const t = this.order[i] * 3, a = this.p[this.idx[t]], e1 = sub(this.p[this.idx[t + 1]], a), e2 = sub(this.p[this.idx[t + 2]], a);
        const h = cross(d, e2), det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
        if (det < 1e-12) continue; // back faces don't occlude: vertices buried in a plinth still see out
        const f = 1 / det, s = sub(o, a), u = f * (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]);
        if (u < 0 || u > 1) continue;
        const q = cross(s, e1), v = f * (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]);
        if (v < 0 || u + v > 1) continue;
        const dist = f * (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]);
        if (dist > 1e-5 && dist < best) best = dist;
      }
    }
    return best;
  }
}
