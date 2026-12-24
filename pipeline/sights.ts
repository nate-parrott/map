// Which buildings may stand between you and a landmark people come to look for, and how high.
import { buildingSize, drawnFront, effectiveMeters, landmarkUnit, snug, stops } from '../src/shared/style.ts';
import { TILE_PX } from '../src/shared/geo.ts';
import type { V3 } from './clay.ts';
import { LANDMARKS } from './models/landmark.ts';
import type { Instance, PlacedLandmark, Places } from './placement.ts';

/** the usual camera's lean in degrees: straighter over the towers of midtown, see Camera.pitch */
export const usualLean = (s: number) => stops([[11, 24], [15.5, 40]], s) - 15 * Math.max(0, Math.min(1, (s - 14.6) / 1.8));
/** Looked at from where people do: north to east of north, as the map leans and as far as a drag leans it. The first is how it opens. */
const VIEWS: { turn: number; more: number }[] = [0, -30, 30, 60].flatMap((t) => [0, 20].map((more) => ({ turn: (t * Math.PI) / 180, more })));
/** most of a landmark that may be hidden: as the map opens, over all turns, and over all turns with the map leant right over */
const MOST = { first: 0.2, usual: 0.22, leant: 0.42 };
/** px: nothing further off is high enough to matter */
const REACH = 440;
const LITTLE = 0.12;
const SPOTS = 160;

type View = { spots: Float32Array; n: number; dir: V3; hid: Uint8Array; count: number };
type Sight = { l: PlacedLandmark; r: number; views: View[] };
type Box = { x: number; y: number; c: number; s: number; w: number; d: number; h: number };

/** Points on the outline of a model as seen from `dir`, each on the part of it that is nearest: model units, turned to the map. */
const outlines = new Map<string, Float32Array>();
function outline(l: PlacedLandmark, dir: V3, key: string): Float32Array {
  const have = outlines.get(key); if (have) return have;
  const { verts, idx } = LANDMARKS[l.landmarkIndex].clay, c = Math.cos(l.rot), s = Math.sin(l.rot);
  const flat = Math.hypot(dir[0], dir[1]) || 1, rx = -dir[1] / flat, ry = dir[0] / flat, ux = -dir[2] * ry, uy = dir[2] * rx, uz = rx * dir[1] - ry * dir[0];
  const P = verts.map((v) => { const x = v.p[0] * c - v.p[1] * s, y = v.p[0] * s + v.p[1] * c, z = v.p[2]; return [x, y, z, x * rx + y * ry, x * ux + y * uy + z * Math.abs(uz), x * dir[0] + y * dir[1] + z * dir[2]]; });
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of P) { a0 = Math.min(a0, p[3]); a1 = Math.max(a1, p[3]); b0 = Math.min(b0, p[4]); b1 = Math.max(b1, p[4]); }
  const step = Math.sqrt(((a1 - a0) * (b1 - b0)) / SPOTS), W = Math.max(1, Math.ceil((a1 - a0) / step)), H = Math.max(1, Math.ceil((b1 - b0) / step)), near = new Float64Array(W * H).fill(-1e9), out = new Float32Array(W * H * 3);
  for (let t = 0; t < idx.length; t += 3) {
    const A = P[idx[t]], B = P[idx[t + 1]], D = P[idx[t + 2]], area = (B[3] - A[3]) * (D[4] - A[4]) - (D[3] - A[3]) * (B[4] - A[4]);
    if (Math.abs(area) < 1e-9) continue;
    const i0 = Math.max(0, Math.ceil((Math.min(A[3], B[3], D[3]) - a0) / step - 0.5)), i1 = Math.min(W - 1, Math.floor((Math.max(A[3], B[3], D[3]) - a0) / step - 0.5));
    const j0 = Math.max(0, Math.ceil((Math.min(A[4], B[4], D[4]) - b0) / step - 0.5)), j1 = Math.min(H - 1, Math.floor((Math.max(A[4], B[4], D[4]) - b0) / step - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const X = a0 + (i + 0.5) * step, Y = b0 + (j + 0.5) * step;
      const e0 = ((D[3] - B[3]) * (Y - B[4]) - (X - B[3]) * (D[4] - B[4])) / area, e1 = ((A[3] - D[3]) * (Y - D[4]) - (X - D[3]) * (A[4] - D[4])) / area, e2 = 1 - e0 - e1;
      if (e0 < 0 || e1 < 0 || e2 < 0) continue;
      const z = e0 * A[5] + e1 * B[5] + e2 * D[5], q = j * W + i;
      if (z > near[q]) { near[q] = z; for (let k = 0; k < 3; k++) out[q * 3 + k] = e0 * A[k] + e1 * B[k] + e2 * D[k]; }
    }
  }
  const spots = Float32Array.from([...near.keys()].filter((q) => near[q] > -1e8).flatMap((q) => [out[q * 3], out[q * 3 + 1], out[q * 3 + 2]]));
  outlines.set(key, spots);
  return spots;
}
/** does the way from a spot to the eye go through the box? */
function blocks(b: Box, x: number, y: number, z: number, dir: V3): boolean {
  const px = x - b.x, py = y - b.y, u = px * b.c + py * b.s, v = -px * b.s + py * b.c, du = dir[0] * b.c + dir[1] * b.s, dv = -dir[0] * b.s + dir[1] * b.c;
  let t0 = 0, t1 = (b.h - z) / dir[2];
  for (const [p, d, half] of [[u, du, b.w], [v, dv, b.d]]) {
    if (Math.abs(d) < 1e-6) { if (Math.abs(p) > half) return false; continue; }
    const a = (-half - p) / d, e = (half - p) / d;
    t0 = Math.max(t0, Math.min(a, e)); t1 = Math.min(t1, Math.max(a, e));
  }
  return t1 > t0 + 0.5;
}

/** Keeps count, at one zoom, of how much of each landmark the buildings that stand so far hide. */
export class Sights {
  private sights = new Map<PlacedLandmark, Sight>();
  private ws: number;
  constructor(landmarks: PlacedLandmark[], private s: number, private mpw: number, private standing: Places<Instance>) {
    this.ws = TILE_PX * 2 ** s;
    this.watched = landmarks.filter((l) => !l.span && l.birth <= s + 0.5);
  }
  private watched: PlacedLandmark[];
  private box(i: Instance, l: PlacedLandmark): Box {
    const bs = buildingSize(this.s, this.mpw), k = snug(i.fit ?? 1, this.s, i.early) * bs.unit, w = (effectiveMeters(i.w, bs.pow) * k) / 2, d = (effectiveMeters(i.d, bs.pow) * k) / 2, c = Math.cos(i.rot), s = Math.sin(i.rot);
    return { x: (i.x - l.x) * this.ws - s * d, y: -(i.y - l.y) * this.ws + c * d, c, s, w, d, h: drawnFront({ w: i.w, h: i.h, seed: i.seed, fit: i.fit ?? 1, early: !!i.early }, this.s, this.mpw).roof };
  }
  private sight(l: PlacedLandmark): Sight {
    const have = this.sights.get(l); if (have) return have;
    const u = landmarkUnit(Math.max(this.s, l.birth), l.unitMeters, l.scale, this.mpw);
    const views = VIEWS.map(({ turn, more }) => {
      const lean = ((usualLean(this.s) + more) * Math.PI) / 180, dir: V3 = [-Math.sin(turn) * Math.sin(lean), -Math.cos(turn) * Math.sin(lean), Math.cos(lean)], spots = outline(l, dir, `${l.landmarkIndex} ${turn} ${lean.toFixed(3)}`).map((v) => v * u), n = spots.length / 3;
      return { spots, n, dir, hid: new Uint8Array(n), count: 0 };
    });
    const sight = { l, r: Math.max(l.hw, l.hd) * u, views }, far = (REACH + sight.r) / this.ws;
    this.sights.set(l, sight);
    for (const i of this.standing.within(l.x - far, l.y - far, l.x + far, l.y + far)) if (i.h > 0) this.shade(sight, this.box(i, l), true);
    return sight;
  }
  /** how much more of each view a box hides */
  private shade(a: Sight, b: Box, keep: boolean): number[] | null {
    const r = Math.hypot(b.w, b.d), gap = Math.hypot(b.x, b.y) - r - a.r;
    if (gap > REACH) return null;
    let any = false;
    const more = a.views.map((v) => {
      // on the far side, or too low to reach
      if (b.x * v.dir[0] + b.y * v.dir[1] < -(r + a.r) * Math.hypot(v.dir[0], v.dir[1]) || gap * v.dir[2] > b.h * Math.hypot(v.dir[0], v.dir[1])) return 0;
      let n = 0;
      for (let q = 0; q < v.n; q++) if (!v.hid[q] && blocks(b, v.spots[q * 3], v.spots[q * 3 + 1], v.spots[q * 3 + 2], v.dir)) { n++; if (keep) v.hid[q] = 1; }
      if (keep) v.count += n;
      if (n) any = true;
      return n / Math.max(1, v.n);
    });
    return any ? more : null;
  }
  /** Would too much of a landmark be hidden, were this built too? A building as low as it goes (`least`) may add a little even so, rather than leave a hole. */
  hides(i: Instance, least = false): boolean {
    const far = (REACH + 200) / this.ws;
    for (const l of this.watched) {
      if (Math.abs(l.x - i.x) > far || Math.abs(l.y - i.y) > far) continue;
      const a = this.sight(l), more = this.shade(a, this.box(i, l), false);
      if (!more) continue;
      if (least && Math.max(...more) < LITTLE) continue;
      const now = a.views.map((v, k) => v.count / Math.max(1, v.n) + more[k]), mean = (list: number[], leant: number) => { let sum = 0; for (let k = leant; k < list.length; k += 2) sum += list[k]; return (sum * 2) / list.length; };
      if ((more[0] > 0.02 && now[0] > MOST.first) || (mean(more, 0) > 0.015 && mean(now, 0) > MOST.usual) || (mean(more, 1) > 0.02 && mean(now, 1) > MOST.leant)) return true;
    }
    return false;
  }
  built(i: Instance) {
    if (i.h <= 0) return;
    for (const a of this.sights.values()) this.shade(a, this.box(i, a.l), true);
  }
}
