// Vector tile layers → GPU-ready vertex data (fills, bevel edges, ribbons).
import { ERA } from './city.ts';
import earcut from 'earcut';
import { FILLS, fillKind, lineClass, lineWidth } from '../src/shared/style.ts';
import { TILE_PX } from '../src/shared/geo.ts';
import { Grid } from './raster.ts';
import { type Fill, type Line, type Pt, signedArea } from './osm.ts';

const EXT = 8192;
const q = (v: number) => Math.max(-32768, Math.min(32767, Math.round(v * EXT)));

export class Bytes {
  private buf = new Uint8Array(1 << 16);
  private dv = new DataView(this.buf.buffer);
  length = 0;
  private grow(n: number) {
    if (this.length + n <= this.buf.length) return;
    const b = new Uint8Array(Math.max(this.buf.length * 2, this.length + n));
    b.set(this.buf); this.buf = b; this.dv = new DataView(b.buffer);
  }
  i16(v: number) { this.grow(2); this.dv.setInt16(this.length, v, true); this.length += 2; return this; }
  u16(v: number) { this.grow(2); this.dv.setUint16(this.length, v, true); this.length += 2; return this; }
  u32(v: number) { this.grow(4); this.dv.setUint32(this.length, v, true); this.length += 4; return this; }
  f32(v: number) { this.grow(4); this.dv.setFloat32(this.length, v, true); this.length += 4; return this; }
  i8(v: number) { this.grow(1); this.dv.setInt8(this.length, v); this.length += 1; return this; }
  u8(v: number) { this.grow(1); this.dv.setUint8(this.length, v); this.length += 1; return this; }
  done() { return this.buf.slice(0, this.length); }
}

/** Sutherland–Hodgman against the square [lo, hi]². */
export function clipRing(ring: Pt[], lo: number, hi: number): Pt[] {
  let out = ring;
  for (const [axis, bound, sign] of [[0, lo, 1], [0, hi, -1], [1, lo, 1], [1, hi, -1]] as const) {
    const src = out; out = [];
    for (let i = 0; i < src.length; i++) {
      const a = src[i], b = src[(i + 1) % src.length];
      const da = (a[axis] - bound) * sign, db = (b[axis] - bound) * sign;
      if (da >= 0) out.push(a);
      if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    if (!out.length) return out;
  }
  return out;
}
const bboxOf = (r: Pt[]) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of r) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d] as const; };

export function groupRings(rings: Pt[][]): Pt[][][] {
  const polys: Pt[][][] = [];
  for (const r of rings) {
    const a = signedArea(r);
    if (a > 0) polys.push([r]);
    else if (a < 0 && polys.length) polys[polys.length - 1].push(r);
  }
  return polys;
}

/** Douglas–Peucker on a closed ring; vertices on the tile cut are kept so seams match. */
export function simplify(r: Pt[], tol: number): Pt[] {
  const n = r.length;
  if (n < 8) return r;
  const keep = new Uint8Array(n);
  const rec = (a: number, b: number) => {
    let md = 0, mi = -1;
    const [x0, y0] = r[a], dx = r[b][0] - x0, dy = r[b][1] - y0, l = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      const d = l < 1e-9 ? Math.hypot(r[i][0] - x0, r[i][1] - y0) : Math.abs((r[i][0] - x0) * dy - (r[i][1] - y0) * dx) / l;
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol) { keep[mi] = 1; rec(a, mi); rec(mi, b); }
  };
  const h = n >> 1;
  keep[0] = keep[h] = keep[n - 1] = 1;
  rec(0, h); rec(h, n - 1);
  const edge = (v: number) => v < 0.001 || v > 0.999;
  return r.filter((p, i) => keep[i] || edge(p[0]) || edge(p[1]));
}

export function buildFills(fills: Fill[]) {
  // Water polygons often abut (ocean | river | bay). A boundary with water on both
  // sides is not a shore, so it gets no foam or lip.
  const R = 640, PAD = 0.04, wet = new Grid(-PAD, -PAD, 1 + PAD * 2, R);
  for (const f of fills) if (f.kind === fillKind.water) wet.poly(f.rings, 1);
  // A past year is painted over today's ground, whose edges must not show through: what is on top, in paint order.
  let top: Grid | null = null;
  if (ERA) { top = new Grid(-PAD, -PAD, 1 + PAD * 2, R); for (const f of fills) top.poly(f.rings, f.kind + 1); }
  const v = new Bytes(), idx = new Bytes(), e = new Bytes(), ei = new Bytes();
  let nv = 0, ne = 0, ni = 0, nei = 0;
  const minPx = 5 / TILE_PX;
  const tol = 0.7 / TILE_PX;
  for (const f of fills) {
    for (const poly of groupRings(f.rings.map((r) => simplify(r, tol)).filter((r) => r.length > 2))) {
      const bb = bboxOf(poly[0]);
      if (bb[2] < 0 || bb[3] < 0 || bb[0] > 1 || bb[1] > 1) continue;
      if (bb[2] - bb[0] < minPx && bb[3] - bb[1] < minPx) continue;
      const flat: number[] = [], holes: number[] = [];
      poly.forEach((ring, k) => {
        const c = clipRing(ring, -1 / EXT, 1 + 1 / EXT);
        if (c.length < 3) return;
        if (k > 0) { if (!flat.length) return; holes.push(flat.length / 2); }
        for (const [x, y] of c) flat.push(x, y);
      });
      if (!flat.length) continue;
      const tris = earcut(flat, holes.length ? holes : undefined);
      for (let i = 0; i < flat.length; i += 2) v.i16(q(flat[i])).i16(q(flat[i + 1])).u8(f.kind).u8(0).u8(0).u8(0);
      for (const t of tris) idx.u32(nv + t);
      nv += flat.length / 2; ni += tris.length;
      for (const ring of poly) edge(ring, f.kind);
    }
  }
  function edge(ring: Pt[], kind: number) {
    const water = kind === fillKind.water;
    if (!water && FILLS[kind].bevel <= 0) return;
    const r = ring.filter((p, i) => { const n = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - n[0], p[1] - n[1]) > 0.4 / EXT; });
    const n = r.length;
    if (n < 3) return;
    const inward = r.map((p, i) => {
      const a = r[(i + n - 1) % n], b = r[(i + 1) % n];
      const n0 = inN(a, p), n1 = inN(p, b);
      let x = n0[0] + n1[0], y = n0[1] + n1[1];
      const l2 = x * x + y * y;
      if (l2 < 0.05) return n0;
      const k = Math.min(2 / l2, 1.1);
      x *= k; y *= k;
      return [x, y] as Pt;
    });
    // mean width of the shape in px caps how far shallows may reach into it
    let per = 0;
    for (let i = 0; i < n; i++) { const b = r[(i + 1) % n]; per += Math.hypot(b[0] - r[i][0], b[1] - r[i][1]); }
    const meanPx = ((2 * Math.abs(signedArea(r))) / (per || 1)) * TILE_PX;
    const limit = Math.round(127 * Math.min(1, Math.max(0.12, meanPx / 46)));
    const strip = (sgn: number, k: number, mode: number) => {
      let open = -1; // vertex pair ending the previous segment, when contiguous
      const pair = (x: number, y: number, m: Pt) => {
        for (const tt of [0, 127]) e.i16(q(x)).i16(q(y)).i8(Math.round(m[0] * sgn * 63)).i8(Math.round(m[1] * sgn * 63)).i8(tt).i8(mode === 1 ? limit : 127).u8(k).u8(mode).u8(0).u8(0);
        ne += 2;
        return ne - 2;
      };
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, seg = clipSeg(r[i], r[j]);
        // skip edges that only exist because the source tile was cut
        if (!seg || onCut(r[i], r[j])) { open = -1; continue; }
        if (top) {
          const o = inN(r[i], r[j]), d = 2.2 / R, on = top.at((r[i][0] + r[j][0]) / 2 + o[0] * d, (r[i][1] + r[j][1]) / 2 + o[1] * d) - 1;
          if (water ? on >= 0 && on !== kind : on === fillKind.water) { open = -1; continue; }
        }
        if (water) {
          const o = inN(r[i], r[j]), d = 2.6 / R, mx = (r[i][0] + r[j][0]) / 2, my = (r[i][1] + r[j][1]) / 2;
          if (wet.at(mx - o[0] * d, my - o[1] * d) === 1) { open = -1; continue; }
        }
        const at = (t: number) => pair(r[i][0] + (r[j][0] - r[i][0]) * t, r[i][1] + (r[j][1] - r[i][1]) * t, [inward[i][0] + (inward[j][0] - inward[i][0]) * t, inward[i][1] + (inward[j][1] - inward[i][1]) * t]);
        const a = open >= 0 && seg[0] === 0 ? open : at(seg[0]), b = at(seg[1]);
        ei.u32(a).u32(a + 1).u32(b).u32(b).u32(a + 1).u32(b + 1);
        nei += 6;
        open = seg[1] === 1 ? b : -1;
      }
    };
    if (water) { strip(1, kind, 1); strip(-1, fillKind.land, 0); }
    else strip(1, kind, 0);
  }
  return { fillV: v.done(), fillI: idx.done(), fillCount: ni, edgeV: e.done(), edgeI: ei.done(), edgeCount: nei };
}
function inN(a: Pt, b: Pt): Pt { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }
function onCut(a: Pt, b: Pt) {
  for (const k of [0, 1] as const) if (Math.abs(a[k] - b[k]) < 0.2 / 4096 && (a[k] <= 0.0001 || a[k] >= 0.9999)) return true;
  return false;
}
/** Parametric range of a segment inside the unit square. */
export function clipSeg(a: Pt, b: Pt): [number, number] | null {
  let t0 = 0, t1 = 1;
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  for (const k of [0, 1] as const) {
    if (Math.abs(d[k]) < 1e-12) { if (a[k] < 0 || a[k] > 1) return null; continue; }
    let lo = (0 - a[k]) / d[k], hi = (1 - a[k]) / d[k];
    if (lo > hi) [lo, hi] = [hi, lo];
    t0 = Math.max(t0, lo); t1 = Math.min(t1, hi);
    if (t0 >= t1) return null;
  }
  return [t0, t1];
}

function simplifyLine(r: Ribbon, tol: number): Ribbon {
  if (r.slots || r.pts.length < 4) return r;
  const keep = new Set([0, r.pts.length - 1]);
  const rec = (a: number, b: number) => {
    let md = 0, mi = -1;
    const [x0, y0] = r.pts[a], dx = r.pts[b][0] - x0, dy = r.pts[b][1] - y0, l = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) { const d = l < 1e-9 ? Math.hypot(r.pts[i][0] - x0, r.pts[i][1] - y0) : Math.abs((r.pts[i][0] - x0) * dy - (r.pts[i][1] - y0) * dx) / l; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep.add(mi); rec(a, mi); rec(mi, b); }
  };
  rec(0, r.pts.length - 1);
  return { ...r, pts: r.pts.filter((_, i) => keep.has(i)) };
}
export type Ribbon = { cls: number; pts: Pt[]; slots?: number[]; /** zoom it starts to fade in at */ from?: number };
/** Clips a polyline to the tile; marks which ends are real so caps aren't drawn at tile seams. */
function clipLine(r: Ribbon): { pts: Pt[]; slots?: number[]; capStart: boolean; capEnd: boolean }[] {
  const out: { pts: Pt[]; slots?: number[]; capStart: boolean; capEnd: boolean }[] = [];
  let cur: (typeof out)[number] | null = null;
  const { pts, slots } = r;
  const lerpSlot = (i: number, t: number) => (slots ? slots[i] + (slots[i + 1] - slots[i]) * t : 0);
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], c = clipSeg(a, b);
    if (!c) { if (cur) { out.push(cur); cur = null; } continue; }
    const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    if (!cur) cur = { pts: [at(c[0])], slots: slots ? [lerpSlot(i, c[0])] : undefined, capStart: c[0] === 0, capEnd: false };
    cur.pts.push(at(c[1]));
    cur.slots?.push(lerpSlot(i, c[1]));
    if (c[1] < 1) { cur.capEnd = false; out.push(cur); cur = null; }
    else cur.capEnd = true;
  }
  if (cur) out.push(cur);
  return out;
}

export function buildLines(groups: Record<string, Ribbon[]>, z: number) {
  const v = new Bytes(), idx = new Bytes();
  let nv = 0, ni = 0;
  const ranges: Record<string, [number, number]> = {};
  for (const [name, ribbons] of Object.entries(groups)) {
    const start = ni;
    for (const r of [...ribbons].sort((a, b) => a.cls - b.cls)) {
      if (lineWidth(r.cls, z + 1) < 0.2) continue;
      for (const c of clipLine(simplifyLine(r, 0.4 / TILE_PX))) {
        const eps = 0.35 / EXT, pts: Pt[] = [], slots: number[] = [];
        c.pts.forEach((p, i) => { const l = pts[pts.length - 1]; if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > eps) { pts.push(p); slots.push(c.slots?.[i] ?? 0); } });
        if (pts.length < 2) continue;
        // split at sharp turns; each piece gets round caps, which read as round joins
        let s = 0;
        for (let i = 1; i < pts.length; i++) {
          const last = i === pts.length - 1;
          let sharp = false;
          if (!last) { const a = dir(pts[i - 1], pts[i]), b = dir(pts[i], pts[i + 1]); sharp = a[0] * b[0] + a[1] * b[1] < 0.35; }
          if (last || sharp) {
            emit(r.cls, pts.slice(s, i + 1), slots.slice(s, i + 1), s > 0 || c.capStart, !last || c.capEnd, Math.round((r.from ?? 0) * 1024));
            s = i;
          }
        }
      }
    }
    ranges[name] = [start, ni - start];
  }
  function emit(cls: number, pts: Pt[], slots: number[], capA: boolean, capB: boolean, from: number) {
    const n = pts.length;
    let dist = 0;
    const vert = (p: Pt, ex: number, ey: number, cross: number, cap: number, slot: number, sn: Pt) => {
      v.i16(q(p[0])).i16(q(p[1])).i8(Math.round(ex * 63)).i8(Math.round(ey * 63)).i8(cross * 127).i8(cap * 127)
        .u8(cls).u8(Math.round(128 + slot * 2)).u8(Math.round((sn[0] + 1) * 127.5)).u8(Math.round((sn[1] + 1) * 127.5)).u16(Math.min(65535, Math.round(dist * EXT))).u16(from);
      return nv++;
    };
    const quad = (a: number, b: number, c: number, d: number) => { idx.u32(a).u32(b).u32(c).u32(b).u32(d).u32(c); ni += 6; };
    let pl = -1, pr = -1;
    for (let i = 0; i < n; i++) {
      const a = i > 0 ? dir(pts[i - 1], pts[i]) : dir(pts[0], pts[1]), b = i < n - 1 ? dir(pts[i], pts[i + 1]) : a;
      let nx = -(a[1] + b[1]), ny = a[0] + b[0];
      const l2 = nx * nx + ny * ny, k = Math.min(2 / (l2 || 1), 0.95);
      nx *= k; ny *= k;
      const l = Math.hypot(nx, ny) || 1;
      // canonical normal, so parallel transit lines offset to consistent sides
      const flip = nx < -1e-6 || (Math.abs(nx) <= 1e-6 && ny < 0) ? -1 : 1;
      const sn: Pt = [(nx / l) * flip, (ny / l) * flip];
      if (i > 0) dist += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const L = vert(pts[i], nx, ny, 1, 0, slots[i], sn), R = vert(pts[i], -nx, -ny, -1, 0, slots[i], sn);
      if (i === 0 && capA && cls !== lineClass.crossing) { const c = vert(pts[0], nx - a[0], ny - a[1], 1, 1, slots[0], sn), d = vert(pts[0], -nx - a[0], -ny - a[1], -1, 1, slots[0], sn); quad(c, d, L, R); }
      if (i > 0) quad(pl, pr, L, R);
      if (i === n - 1 && capB && cls !== lineClass.crossing) { const c = vert(pts[i], nx + a[0], ny + a[1], 1, 1, slots[i], sn), d = vert(pts[i], -nx + a[0], -ny + a[1], -1, 1, slots[i], sn); quad(L, R, c, d); }
      pl = L; pr = R;
    }
  }
  return { lineV: v.done(), lineI: idx.done(), ranges };
}
function dir(a: Pt, b: Pt): Pt { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }

/** Re-express a z15 source tile in one of its z16 quadrants. */
export function quadrant<T extends { fills: Fill[]; lines: Line[] }>(t: T, qx: number, qy: number) {
  const m = (p: Pt): Pt => [p[0] * 2 - qx, p[1] * 2 - qy];
  return {
    fills: t.fills.map((f) => ({ ...f, rings: f.rings.map((r) => r.map(m)) })),
    lines: t.lines.map((l) => ({ ...l, pts: l.pts.map(m) })),
  };
}
