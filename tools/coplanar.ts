// Finds z-fighting before it ships: different-coloured faces that lie on the same plane,
// overlap and look the same way. Run with `npx tsx tools/coplanar.ts [sf]`.
import { type Clay } from '../pipeline/clay.ts';
import { LANDMARKS, PROTOS } from '../pipeline/models/index.ts';
import { EXTRAS } from '../pipeline/models/extra.ts';
import '../pipeline/models/events.ts';
import '../pipeline/models/tours.ts';

type V3 = [number, number, number];
const NEAR = 0.035; // model units; below this the depth buffer can't separate them far out
let bad = 0;
/** Nine-slice models are checked at several footprints, since pieces slide past each other. */
function check(name: string, c: Clay, dims: V3 | null) {
  const pos = (i: number): V3 => {
    const v = c.verts[i];
    if (!dims) return v.p;
    const ref = (c as unknown as { ref: V3 }).ref, half: V3 = [ref[0] / 2, ref[1] / 2, ref[2]], d: V3 = [dims[0] / 2, dims[1] / 2, dims[2]];
    return [0, 1, 2].map((k) => v.p[k] - v.a[k] * half[k] + v.a[k] * d[k]) as V3;
  };
  type T = { p: V3[]; n: V3; w: number; col: string; lo: V3; hi: V3 };
  const tris: T[] = [];
  for (let i = 0; i < c.idx.length; i += 3) {
    const p = [0, 1, 2].map((k) => pos(c.idx[i + k])), e1 = p[1].map((x, k) => x - p[0][k]), e2 = p[2].map((x, k) => x - p[0][k]);
    const n: V3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n);
    if (l < 0.04) continue;
    const u = n.map((x) => x / l) as V3;
    if (u[2] < -0.3) continue; // never seen from above
    const v = c.verts[c.idx[i]];
    tris.push({ p, n: u, w: u[0] * p[0][0] + u[1] * p[0][1] + u[2] * p[0][2], col: `${v.c.map((x) => x.toFixed(2))}/${v.tint}/${v.mat}`, lo: [0, 1, 2].map((k) => Math.min(...p.map((q) => q[k]))) as V3, hi: [0, 1, 2].map((k) => Math.max(...p.map((q) => q[k]))) as V3 });
  }
  const inside = (t: T, q: V3) => { for (let k = 0; k < 3; k++) { const a = t.p[k], b = t.p[(k + 1) % 3], e = b.map((x, j) => x - a[j]), f = q.map((x, j) => x - a[j]); const cr = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (cr[0] * t.n[0] + cr[1] * t.n[1] + cr[2] * t.n[2] < 1e-4) return false; } return true; };
  const found = new Map<string, number>();
  for (let i = 0; i < tris.length; i++) for (let j = 0; j < tris.length; j++) {
    const a = tris[i], b = tris[j];
    if (i === j || a.col === b.col || a.n[0] * b.n[0] + a.n[1] * b.n[1] + a.n[2] * b.n[2] < 0.9995 || Math.abs(a.w - b.w) > NEAR) continue;
    if (a.lo[0] > b.hi[0] || a.hi[0] < b.lo[0] || a.lo[1] > b.hi[1] || a.hi[1] < b.lo[1] || a.lo[2] > b.hi[2] + NEAR || a.hi[2] < b.lo[2] - NEAR) continue;
    for (const [s, t, r] of [[1 / 3, 1 / 3, 1 / 3], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6]]) {
      const q = [0, 1, 2].map((k) => a.p[0][k] * s + a.p[1][k] * t + a.p[2][k] * r) as V3;
      if (inside(b, q)) { const key = `normal ${a.n.map((x) => x.toFixed(1))} at ${q.map((x) => x.toFixed(1))} gap ${Math.abs(a.w - b.w).toFixed(3)}`; found.set(`${a.col}~${b.col}`, 1); if (found.size < 4) console.log(`  ${name}${dims ? ` @${dims}` : ''}: ${a.col} vs ${b.col}, ${key}`); bad++; return; }
    }
  }
}
for (const p of PROTOS) {
  const ref = (p.clay as unknown as { ref: V3 | null }).ref;
  if (!ref) check(p.name, p.clay, null);
  else for (const k of [[1, 1, 1], [1.7, 1.4, 1.2], [0.75, 0.8, 0.8], [2.2, 1, 2]] as V3[]) check(p.name, p.clay, ref.map((x, i) => x * k[i]) as V3);
}
for (const l of LANDMARKS) if (!l.span) check(l.id, l.clay, null);
for (const [name, { clay }] of EXTRAS) check(name, clay, null);
console.log(bad ? `${bad} models with coplanar faces` : 'no coplanar faces');
