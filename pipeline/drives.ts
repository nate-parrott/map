// Where cars drive: each street is followed straight on, the way its traffic goes, in runs of a few blocks.
import { isStreet } from '../src/shared/style.ts';
import type { Piece } from './commerce.ts';
import type { Pt } from './osm.ts';
import { hash2 } from './placement.ts';

export type Drive = { cls: number; oneway: boolean; pts: Pt[]; x: number; y: number };
type Step = { p: Piece; a: Pt; b: Pt; used: boolean };

/** `m` = one metre in world units. */
export function findDrives(pieces: Piece[], m: number): Drive[] {
  const CELL = 50 * m, starts = new Map<number, Step[]>(), steps: Step[] = [];
  const key = (x: number, y: number) => Math.floor(y / CELL) * 8388608 + Math.floor(x / CELL);
  for (const p of pieces) {
    if (!isStreet(p.cls) || !p.name) continue;
    for (const [a, b] of p.oneway ? [[p.a, p.b]] : [[p.a, p.b], [p.b, p.a]]) {
      const s: Step = { p, a, b, used: false }, k = key(a[0], a[1]), g = starts.get(k);
      steps.push(s);
      if (g) g.push(s); else starts.set(k, [s]);
    }
  }
  const unit = (s: Step): Pt => { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const next = (s: Step): Step | null => {
    const u = unit(s), i0 = Math.floor(s.b[0] / CELL), j0 = Math.floor(s.b[1] / CELL);
    let best: Step | null = null, bd = 45 * m;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const q of starts.get((j0 + j) * 8388608 + i0 + i) ?? []) {
      if (q.used || q.p === s.p || q.p.name !== s.p.name) continue;
      const v = unit(q), dx = q.a[0] - s.b[0], dy = q.a[1] - s.b[1], d = Math.hypot(dx, dy);
      // pieces of neighbouring source tiles overlap or leave a gap at the seam
      if (d >= bd || v[0] * u[0] + v[1] * u[1] < 0.8 || Math.abs(dx * u[1] - dy * u[0]) > 5 * m || (q.b[0] - s.b[0]) * u[0] + (q.b[1] - s.b[1]) * u[1] < 2 * m) continue;
      best = q; bd = d;
    }
    return best;
  };
  steps.sort((p, q) => hash2(p.a[0] + p.b[1] * 0.37, p.a[1]) - hash2(q.a[0] + q.b[1] * 0.37, q.a[1]));
  const out: Drive[] = [];
  for (const seed of steps) {
    if (seed.used) continue;
    const want = (420 + hash2(seed.b[0], seed.a[1]) * 500) * m, pts: Pt[] = [seed.a];
    let len = 0;
    for (let s: Step | null = seed; s && len < want; s = next(s)) {
      s.used = true;
      const last = pts[pts.length - 1];
      len += Math.hypot(s.b[0] - last[0], s.b[1] - last[1]);
      pts.push(s.b);
    }
    if (len < 110 * m) continue;
    const mid = pts[pts.length >> 1];
    out.push({ cls: seed.p.cls, oneway: seed.p.oneway, pts: simplify(pts, 0.6 * m), x: mid[0], y: mid[1] });
  }
  return out;
}
function simplify(p: Pt[], tol: number): Pt[] {
  if (p.length < 3) return p;
  const a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-18;
  let far = 0, fd = tol;
  for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / l; if (d > fd) { fd = d; far = i; } }
  return far ? [...simplify(p.slice(0, far + 1), tol).slice(0, -1), ...simplify(p.slice(far), tol)] : [a, b];
}
