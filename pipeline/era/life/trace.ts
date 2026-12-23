// Finds a line's way along the streets that are on that year's map: from one place to the next, by the streets it is said to have run on.
import { existsSync, readdirSync } from 'node:fs';
import { EARTH_CIRCUMFERENCE, latToY, lonToX, yToLat } from '../../../src/shared/geo.ts';
import { isStreet, lineClass, lineWidth } from '../../../src/shared/style.ts';
import { loadTile, type Pt } from '../../osm.ts';

const Z = 15, N = 2 ** Z;
/** one metre here, in world units */
export const M = 1 / (EARTH_CIRCUMFERENCE * Math.cos((40.72 * Math.PI) / 180));
export const world = ([lon, lat]: readonly [number, number] | number[]): Pt => [lonToX(lon), latToY(lat)];
export const length = (p: Pt[]) => { let d = 0; for (let i = 1; i < p.length; i++) d += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return d / M; };

type Node = { x: number; y: number; name: string; cls: number; to: number[] };
const nodes: Node[] = [], cells = new Map<string, number[]>(), CELL = 14 * M, STEP = 12 * M;
const cell = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;
function add(x: number, y: number, name: string, cls: number) { const k = cell(x, y), i = nodes.push({ x, y, name, cls, to: [] }) - 1; const c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]); return i; }
let read = false;
function streets() {
  if (read) return; read = true;
  for (const x of readdirSync(`data/osm/${Z}`).filter((d) => +d >= lonToX(-74.06) * N - 1 && +d <= lonToX(-73.88) * N)) for (const f of readdirSync(`data/osm/${Z}/${x}`)) {
    const y = parseInt(f), t = existsSync(`data/osm/${Z}/${x}/${f}`) ? loadTile({ z: Z, x: +x, y }) : null;
    for (const l of t?.lines ?? []) if (isStreet(l.cls)) {
      let last = -1;
      for (let i = 0; i < l.pts.length; i++) {
        const a = l.pts[Math.max(0, i - 1)], b = l.pts[i], n = i ? Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / N / STEP)) : 1;
        for (let k = 1; k <= n; k++) { const u = a[0] + ((b[0] - a[0]) * k) / n, v = a[1] + ((b[1] - a[1]) * k) / n, at = add((+x + u) / N, (y + v) / N, l.name ?? '', l.cls); if (last >= 0) { nodes[at].to.push(last); nodes[last].to.push(at); } last = at; }
      }
    }
  }
}
const around = (x: number, y: number, r: number) => { const out: number[] = [], n = Math.ceil((r * M) / CELL), i = Math.floor(x / CELL), j = Math.floor(y / CELL); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const k of cells.get(`${i + a},${j + b}`) ?? []) if (Math.hypot(nodes[k].x - x, nodes[k].y - y) < r * M) out.push(k); return out; };

/** `by`: the streets it ran on (the rest cost it dear). Also says which other streets the way is on, and for how many metres. */
export function trace(via: Pt[], by: RegExp): { pts: Pt[]; strayed: Map<string, number> } {
  streets();
  const pts: Pt[] = []; const strayed = new Map<string, number>();
  const stops = via.map((p) => { const [x, y] = world(p); let best = -1, d = 1e9; for (const r of [60, 200, 500]) { for (const k of around(x, y, r)) { const q = Math.hypot(nodes[k].x - x, nodes[k].y - y); if (by.test(nodes[k].name) && q < d) { d = q; best = k; } } if (best >= 0) return best; } throw new Error(`none of its streets near ${p}`); });
  for (let s = 0; s + 1 < stops.length; s++) {
    const from = stops[s], goal = stops[s + 1], cost = new Map([[from, 0]]), back = new Map<number, number>(), done = new Set<number>(), heap: [number, number][] = [[0, from]];
    const pop = () => { const top = heap[0], end = heap.pop()!; if (heap.length) { heap[0] = end; for (let i = 0;;) { let m = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
    const push = (e: [number, number]) => { let i = heap.push(e) - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { [heap[i], heap[(i - 1) >> 1]] = [heap[(i - 1) >> 1], heap[i]]; i = (i - 1) >> 1; } };
    while (heap.length) {
      const [, at] = pop();
      if (at === goal) break;
      if (done.has(at)) continue; done.add(at);
      const n = nodes[at], c = cost.get(at)!;
      const go = (k: number, dear: number) => { const q = nodes[k], w = c + (Math.hypot(q.x - n.x, q.y - n.y) / M) * (by.test(q.name) ? 1 : 9) * dear; if (w < (cost.get(k) ?? 1e12)) { cost.set(k, w); back.set(k, at); push([w, k]); } };
      for (const k of n.to) go(k, 1);
      for (const k of around(n.x, n.y, 13)) go(k, 1.7);
      // over a gap that later works left in one of its streets
      if (by.test(n.name)) for (const k of around(n.x, n.y, 70)) if (nodes[k].name === n.name) go(k, 3);
    }
    if (!back.has(goal)) throw new Error(`no way from ${via[s]} to ${via[s + 1]}`);
    const leg: Pt[] = []; for (let at: number | undefined = goal; at !== undefined; at = at === from ? undefined : back.get(at)) { leg.push([nodes[at].x, nodes[at].y]); const b = back.get(at); if (at !== from && b !== undefined && !by.test(nodes[at].name)) strayed.set(nodes[at].name, (strayed.get(nodes[at].name) ?? 0) + Math.hypot(nodes[at].x - nodes[b].x, nodes[at].y - nodes[b].y) / M); }
    pts.push(...leg.reverse());
  }
  return { pts: thin(pts, 1.6 * M), strayed };
}
/** Fewer points, none further than `tol` from where the line was. */
export function thin(p: Pt[], tol: number): Pt[] {
  const keep = new Set([0, p.length - 1]);
  const rec = (a: number, b: number) => { let md = 0, mi = -1; for (let i = a + 1; i < b; i++) { const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], l = dx * dx + dy * dy || 1e-30, t = Math.max(0, Math.min(1, ((p[i][0] - p[a][0]) * dx + (p[i][1] - p[a][1]) * dy) / l)), d = Math.hypot(p[i][0] - p[a][0] - dx * t, p[i][1] - p[a][1] - dy * t); if (d > md) { md = d; mi = i; } } if (md > tol) { keep.add(mi); rec(a, mi); rec(mi, b); } };
  rec(0, p.length - 1);
  return p.filter((_, i) => keep.has(i));
}
/** The streets by a place, nearest first: for finding what the map calls one. */
export const near = ([x, y]: Pt, r: number) => { streets(); const d = new Map<string, number>(); for (const k of around(x, y, r)) d.set(nodes[k].name, Math.min(d.get(nodes[k].name) ?? 1e9, Math.hypot(nodes[k].x - x, nodes[k].y - y) / M)); return [...d].sort((a, b) => a[1] - b[1]).map(([n, m]) => `${n || '-'} ${Math.round(m)}`); };
/** Where a way leaves the streets on the map, for a look: places and how many metres. */
export function offStreet(p: Pt[]): string[] {
  const out: string[] = []; let run = 0, from: Pt | null = null;
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.ceil(length([a, b]) / 4); for (let k = 0; k < n; k++) { const q: Pt = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; if (around(q[0], q[1], 10).length) { if (run > 16) out.push(`${Math.round(run)} m at ${yToLat(from![1]).toFixed(5)}/${(from![0] * 360 - 180).toFixed(5)}`); run = 0; from = null; } else { from ??= q; run += 4; } } }
  return out;
}
const mix = (n: number) => () => { n = (n + 0x6d2b79f5) | 0; let q = Math.imul(n ^ (n >>> 15), 1 | n); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
/** `n` ways of `long` metres or so along the streets inside a box, straight on more often than not, for carts and carriages with no line to keep to. None shares a street with `avoid`, or with one before it. */
export function wander(box: { west: number; south: number; east: number; north: number }, n: number, long: number, seed: number, avoid: Pt[][]): Pt[][] {
  streets();
  const [x0, y0] = world([box.west, box.north]), [x1, y1] = world([box.east, box.south]), rand = mix(seed), taken = new Set<number>(), out: Pt[][] = [];
  const take = (p: Pt[], r: number) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], k = Math.ceil(length([a, b]) / 8); for (let j = 0; j <= k; j++) for (const q of around(a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k, r)) taken.add(q); } };
  for (const p of avoid) take(p, 11);
  const inside = nodes.flatMap((q, i) => (q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1 && q.name && q.to.length ? [i] : []));
  for (let tries = 0; out.length < n && tries < n * 30; tries++) {
    let at = inside[Math.floor(rand() * inside.length)], hx = 0, hy = 0, gone = 0, over = 0;
    if (taken.has(at)) continue;
    const way: Pt[] = [[nodes[at].x, nodes[at].y]], been = new Set([at]);
    while (gone < long * M) {
      const a = nodes[at], next = [...a.to, ...around(a.x, a.y, 4)].filter((k) => !been.has(k) && k !== at).map((k) => { const dx = nodes[k].x - a.x, dy = nodes[k].y - a.y, l = Math.hypot(dx, dy) || 1e-12; return { k, l, dx: dx / l, dy: dy / l, dot: hx || hy ? (dx * hx + dy * hy) / l : 1 }; }).filter((q) => q.dot > -0.2 || q.l < 2 * M);
      if (!next.length) break;
      const turn = rand() < 0.04, best = next.sort((p, q) => (turn ? p.dot - q.dot : q.dot - p.dot))[0];
      over = taken.has(best.k) ? over + best.l : 0;
      if (over > 34 * M) { way.length = Math.max(1, way.length - 3); break; }
      been.add(best.k); at = best.k; gone += best.l; if (best.l > 2 * M) { hx = best.dx; hy = best.dy; } way.push([nodes[at].x, nodes[at].y]);
    }
    if (length(way) < 260) continue;
    const p = thin(way, 1.6 * M); out.push(p); take(p, 9);
  }
  return out;
}
/** The narrowest sort of street that a good part of a way is on. */
export function narrowest(p: Pt[]): number {
  const m = new Map<number, number>(); let all = 0;
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.ceil(length([a, b]) / 8); for (let k = 0; k < n; k++) { const x = a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, y = a[1] + ((b[1] - a[1]) * (k + 0.5)) / n, near = around(x, y, 13).sort((p, q) => Math.hypot(nodes[p].x - x, nodes[p].y - y) - Math.hypot(nodes[q].x - x, nodes[q].y - y))[0]; if (near !== undefined) { all++; m.set(nodes[near].cls, (m.get(nodes[near].cls) ?? 0) + 1); } } }
  return [...m].filter(([, n]) => n > all * 0.12).sort((a, b) => lineWidth(a[0], 18) - lineWidth(b[0], 18))[0]?.[0] ?? lineClass.minor;
}
