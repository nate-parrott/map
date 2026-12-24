// Finds a line's way along the streets that are on that year's map: from one place to the next, by the streets it is said to have run on.
import { existsSync, readdirSync } from 'node:fs';
import { EARTH_CIRCUMFERENCE, latToY, lonToX, yToLat } from '../../../src/shared/geo.ts';
import { FILLS, isStreet, lineClass, lineWidth } from '../../../src/shared/style.ts';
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
const inRing = (p: Pt, r: Pt[]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
/** Is there water here that year? (piers aren't) */
export function wet(p: Pt): boolean {
  const n = 2 ** 14, t = loadTile({ z: 14, x: Math.floor(p[0] * n), y: Math.floor(p[1] * n) }), q: Pt = [p[0] * n - Math.floor(p[0] * n), p[1] * n - Math.floor(p[1] * n)];
  if (!t) return true;
  for (let i = t.fills.length - 1; i >= 0; i--) { const f = t.fills[i]; let c = false; for (const r of f.rings) if (inRing(q, r)) c = !c; if (c) return FILLS[f.kind].name === 'water'; }
  return false;
}
/** A road without the ends that lie in the water: some run on to a landing. */
export function dry(p: Pt[], back = 14): Pt[] {
  const trim = (q: Pt[]): Pt[] => { let gone = 0, at = 0; const L = length(q), fine: Pt[] = []; for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]], n = Math.ceil(length([a, b]) / 4); for (let j = 0; j < n; j++) fine.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); }
    // (the last wet place within reach of this end)
    for (let i = 1; i < fine.length && gone < Math.min(400, L / 3); i++) { gone += length([fine[i - 1], fine[i]]); if (wet(fine[i])) at = i; }
    if (!at && !wet(fine[0])) return q;
    let m = 0; while (at + 1 < fine.length && m < back) { m += length([fine[at], fine[at + 1]]); at++; }
    return thin([...fine.slice(at), q[q.length - 1]], 0.4 * M); };
  return trim(trim(p).reverse()).reverse();
}
/** A crossing from shore to shore: the ends are drawn in to where a boat of this half length floats. */
export function afloat(p: Pt[], half: number): Pt[] {
  const end = (a: Pt, b: Pt): Pt => { const L = length([a, b]), at = (m: number): Pt => [a[0] + ((b[0] - a[0]) * m) / L, a[1] + ((b[1] - a[1]) * m) / L]; let m = 0; while (m < L * 0.45 && !(wet(at(m)) && wet(at(m + 12)))) m += 4; return at(Math.min(L * 0.45, m + half)); };
  return [end(p[0], p[1]), ...p.slice(1, -1), end(p[p.length - 1], p[p.length - 2])];
}
/** Stretches of a way on the water that aren't, for a look. */
export function aground(p: Pt[]): string[] {
  const out: string[] = []; let run = 0, from: Pt = p[0];
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.ceil(length([a, b]) / 10); for (let k = 0; k <= n; k++) { const q: Pt = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], w = wet(q); if (!w) { if (!run) from = q; run += 10; } if ((w || (i === p.length - 1 && k === n)) && run) { out.push(`${run} m at ${yToLat(from[1]).toFixed(4)}/${(from[0] * 360 - 180).toFixed(4)}`); run = 0; } } }
  return out;
}
// ---- the way by water: a grid of the harbour, each square knowing how far it is from the shore
const SIDE = 15, SQ = SIDE * M, HARBOR = { x: lonToX(-74.075), y: latToY(40.895), w: Math.round((lonToX(-73.9) - lonToX(-74.075)) / SQ), h: Math.round((latToY(40.635) - latToY(40.895)) / SQ) };
let deep: Float32Array | null = null;
function depths(): Float32Array {
  if (deep) return deep;
  const { x: x0, y: y0, w, h } = HARBOR, n = 2 ** 14, d = new Float32Array(w * h).fill(1e6), dry = (x: number, y: number, v: number) => { if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = v; };
  for (let ty = Math.floor(y0 * n); ty <= (y0 + h * SQ) * n; ty++) for (let tx = Math.floor(x0 * n); tx <= (x0 + w * SQ) * n; tx++) {
    const t = loadTile({ z: 14, x: tx, y: ty }); if (!t) continue;
    const a = Math.ceil((ty / n - y0) / SQ), b = Math.ceil(((ty + 1) / n - y0) / SQ);
    for (let y = a; y < b; y++) { const q = (y0 + y * SQ) * n - ty; for (const f of t.fills) {
      const cut: number[] = []; for (const r of f.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > q !== r[j][1] > q) cut.push(((r[j][0] - r[i][0]) * (q - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]);
      cut.sort((u, v) => u - v); const v = FILLS[f.kind].name === 'water' ? 1e6 : 0;
      for (let i = 0; i + 1 < cut.length; i += 2) for (let x = Math.ceil(((tx + Math.max(0, cut[i])) / n - x0) / SQ); x < ((tx + Math.min(1, cut[i + 1])) / n - x0) / SQ; x++) dry(x, y, v);
    } }
  }
  const go = (x: number, y: number, s: number) => { const i = y * w + x; let v = d[i]; for (const [dx, dy, c] of [[-s, 0, 1], [0, -s, 1], [-s, -s, 1.41], [s, -s, 1.41]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) v = Math.min(v, d[Y * w + X] + c); } d[i] = v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) go(x, y, 1);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) go(x, y, -1);
  return (deep = d);
}
/** By water from point to point, keeping `room` metres off the shore where there is that much. */
export function sail(via: Pt[], room: number): Pt[] {
  const d = depths(), { x: x0, y: y0, w, h } = HARBOR, want = room / SIDE, out: Pt[] = [via[0]];
  const cost = (i: number) => (d[i] < 1 ? 60 : 1 + 9 * Math.max(0, 1 - d[i] / want) ** 2);
  for (let k = 1; k < via.length; k++) {
    const cell = (p: Pt) => Math.round((p[1] - y0) / SQ) * w + Math.round((p[0] - x0) / SQ), a = cell(via[k - 1]), b = cell(via[k]), g = new Map([[a, 0]]), from = new Map<number, number>(), done = new Set<number>(), heap: [number, number][] = [[0, a]];
    const far = (i: number) => Math.hypot((i % w) - (b % w), Math.floor(i / w) - Math.floor(b / w));
    while (heap.length) {
      const [, i] = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; for (let p = 0; ; ) { let c = 2 * p + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[p][0]) break; [heap[c], heap[p]] = [heap[p], heap[c]]; p = c; } }
      if (i === b) break; if (done.has(i)) continue; done.add(i); const X = i % w, Y = Math.floor(i / w);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { if ((!dx && !dy) || (Math.abs(dx) !== 1 && Math.abs(dy) !== 1) || X + dx < 0 || X + dx >= w || Y + dy < 0 || Y + dy >= h) continue;
        const j = (Y + dy) * w + X + dx, v = g.get(i)! + Math.hypot(dx, dy) * cost(j); if (v < (g.get(j) ?? Infinity)) { g.set(j, v); from.set(j, i); heap.push([v + far(j), j]); for (let c = heap.length - 1; c; ) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[c], heap[p]] = [heap[p], heap[c]]; c = p; } } }
    }
    const back: Pt[] = []; for (let i = from.get(b); i !== undefined && i !== a; i = from.get(i)) back.push([x0 + (i % w) * SQ, y0 + Math.floor(i / w) * SQ]);
    out.push(...back.reverse(), via[k]);
  }
  // no boat turns on a corner
  let p = thin(out, (room < 100 ? 7 : 35) * M); for (let r = 0; r < 3; r++) p = [p[0], ...p.slice(1).flatMap((b, i): Pt[] => { const a = p[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), p[p.length - 1]];
  return thin(p, 2 * M);
}
