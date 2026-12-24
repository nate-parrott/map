// Finds a railway line's way along the tracks OpenHistoricalMap has for that year, and the stations on it.
import { readFileSync } from 'node:fs';
import type { Pt } from '../../osm.ts';
import { length, M, thin, world } from './trace.ts';

type File = { ways: [name: string, kind: string, years: string, service: 0 | 1, pts: number[], shared: number[]][]; stations: [name: string, years: string, lon: number, lat: number, from: string, to: string][] };
const YEARS = [1865, 1911, 1955];
let file: File | null = null;
const read = () => (file ??= JSON.parse(readFileSync(new URL('./ohm.json', import.meta.url), 'utf8')) as File);

type Node = { p: Pt; to: [node: number, way: number, metres: number][] };
const graphs = new Map<number, { nodes: Node[]; near: (p: Pt, r: number) => number[] }>();
function graph(year: number) {
  let g = graphs.get(year); if (g) return g;
  const y = `${YEARS.indexOf(year)}`, nodes: Node[] = [], shared = new Map<number, number>(), cells = new Map<string, number[]>(), C = 60 * M, key = (x: number, y: number) => `${Math.floor(x / C)},${Math.floor(y / C)}`;
  read().ways.forEach((w, wi) => {
    if (!w[2].includes(y)) return;
    const ids = new Map<number, number>(); for (let i = 0; i < w[5].length; i += 2) ids.set(w[5][i], w[5][i + 1]);
    let last = -1;
    for (let i = 0; i < w[4].length / 2; i++) {
      const p = world([w[4][i * 2], w[4][i * 2 + 1]]), id = ids.get(i);
      // long straights get points on the way, so that anything can be found near them
      const from = last >= 0 ? nodes[last].p : p, n = Math.max(1, Math.ceil(length([from, p]) / 40));
      for (let k = last >= 0 ? 1 : n; k <= n; k++) {
        const end = k === n, q: Pt = end ? p : [from[0] + ((p[0] - from[0]) * k) / n, from[1] + ((p[1] - from[1]) * k) / n];
        let at = end && id !== undefined ? shared.get(id) : undefined;
        if (at === undefined) { at = nodes.push({ p: q, to: [] }) - 1; const c = key(q[0], q[1]), l = cells.get(c); if (l) l.push(at); else cells.set(c, [at]); if (end && id !== undefined) shared.set(id, at); }
        if (last >= 0 && last !== at) { const m = length([nodes[last].p, q]); nodes[at].to.push([last, wi, m]); nodes[last].to.push([at, wi, m]); }
        last = at;
      }
    }
  });
  const near = (p: Pt, r: number) => { const n = Math.ceil((r * M) / C), i = Math.floor(p[0] / C), j = Math.floor(p[1] / C), out: number[] = []; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const k of cells.get(`${i + a},${j + b}`) ?? []) if (length([p, nodes[k].p]) <= r) out.push(k); return out; };
  // where one mapper's track stops just short of the next one's
  nodes.forEach((n, i) => { if (n.to.length === 1) for (const k of near(n.p, 45)) if (k !== i && !n.to.some(([q]) => q === k)) { const m = length([n.p, nodes[k].p]); n.to.push([k, -1, m]); nodes[k].to.push([i, -1, m]); } });
  graphs.set(year, (g = { nodes, near })); return g;
}
/** From point to point by the tracks with these names; any others cost it dear. */
export function byRail(year: number, via: Pt[], rails: RegExp): { pts: Pt[]; strayed: Map<string, number> } {
  const { nodes, near } = graph(year), ways = read().ways, fits = (w: number) => w >= 0 && rails.test(ways[w][0]), strayed = new Map<string, number>(), out: Pt[] = [];
  const linked: [number, number][] = [];
  const at = via.map((p) => { let best = -1, bd = Infinity; for (const k of near(p, 400)) if (nodes[k].to.some(([, w]) => fits(w))) { const d = length([p, nodes[k].p]); if (d < bd) { bd = d; best = k; } } if (best < 0) throw new Error(`no track by ${rails} near ${p}`);
    // any of the tracks side by side will do
    for (const k of near(nodes[best].p, 30)) if (k !== best && !nodes[best].to.some(([q]) => q === k) && nodes[k].to.some(([, w]) => fits(w))) linked.push([best, k]);
    return best; });
  const side = new Map<number, number[]>(); for (const [a, b] of linked) { side.set(a, [...(side.get(a) ?? []), b]); side.set(b, [...(side.get(b) ?? []), a]); }
  for (let s = 1; s < at.length; s++) {
    const d = new Map([[at[s - 1], 0]]), from = new Map<number, [number, number, number]>(), done = new Set<number>(), heap: [number, number][] = [[0, at[s - 1]]];
    while (heap.length) {
      let bi = 0; const [, i] = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; for (;;) { let c = 2 * bi + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[bi][0]) break; [heap[c], heap[bi]] = [heap[bi], heap[c]]; bi = c; } }
      if (i === at[s]) break; if (done.has(i)) continue; done.add(i);
      for (const [j, w, m] of [...nodes[i].to, ...(side.get(i) ?? []).map((k): [number, number, number] => [k, -2, length([nodes[i].p, nodes[k].p])])]) { const v = d.get(i)! + (w === -2 ? m : w < 0 ? 40 + m * 4 : m * (fits(w) ? 1 : 5) * (ways[w][3] ? 3 : 1)); if (v < (d.get(j) ?? Infinity)) { d.set(j, v); from.set(j, [i, w, m]); let c = heap.push([v, j]) - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } } }
    }
    if (!from.has(at[s])) throw new Error(`no way by ${rails} from ${via[s - 1]} to ${via[s]}`);
    const back: Pt[] = []; for (let i = at[s]; i !== at[s - 1]; ) { back.push(nodes[i].p); const [q, w, m] = from.get(i)!; if (w !== -2 && !fits(w)) { const n = w < 0 ? 'a gap' : ways[w][0]; strayed.set(n, (strayed.get(n) ?? 0) + m); } i = q; }
    if (s === 1) out.push(nodes[at[0]].p); out.push(...back.reverse());
  }
  return { pts: thin(out, 3 * M), strayed };
}
export type Stop = { name: string; x: number; y: number; from: string; to: string; /** metres down the line */ at: number };
/** The stations within `r` metres of a line, in order. `not`: other lines' stations that are as near. */
export function stops(year: number, pts: Pt[], r = 60, not?: RegExp, opened: [number, number] = [0, 9999]): Stop[] {
  const y = `${YEARS.indexOf(year)}`, out: Stop[] = [];
  for (const [name, years, lon, lat, from, to] of read().stations) {
    if (!years.includes(y) || not?.test(name) || +(from || opened[0]) < opened[0] || +(from || 0) > opened[1]) continue;
    const p = world([lon, lat]); let best = Infinity, at = 0, x = 0, yy = 0, run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1e-30, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)), q: Pt = [a[0] + dx * t, a[1] + dy * t], d = length([p, q]);
      if (d < best) { best = d; [x, yy] = q; at = run + Math.sqrt(l) * t / M; } run += Math.sqrt(l) / M;
    }
    if (best <= r) out.push({ name: plain(name), x, y: yy, from, to, at });
  }
  out.sort((a, b) => a.at - b.at);
  // both platforms of a station, or its two names
  return out.filter((s, i) => !out.slice(0, i).some((q) => Math.abs(q.at - s.at) < (q.name === s.name ? 400 : 110)));
}
/** What it was called then: OpenHistoricalMap mostly has today's names, with their second halves. */
const WAS: Record<string, string> = { Newport: 'Erie', 'Brooklyn-Tompkins Avenue': 'Brooklyn and Tompkins Avenues', 'Newkirk Plaza': 'Newkirk Avenue', 'Exchange Place station': 'Exchange Place', 'Hoyt–Schermerhorn Streets': 'Hoyt–Schermerhorn Streets', 'Myrtle–Wyckoff Avenues': 'Wyckoff Avenue', 'Canarsie–Rockaway Parkway': 'Rockaway Parkway', "Garretson's": 'Garretsons', 'Mets–Willets Point': 'Willets Point' };
const KEEP = /^(\d+\w+–\d+|Bedford–|Clinton–|Kingston–|Albany-|Myrtle–Will|Smith–|174th–|Broadway–Laf|Hoyt–|47th|Elm Place|Bridge-Jay|Brooklyn-T)/;
function plain(n: string) {
  if (WAS[n]) return WAS[n]; if (KEEP.test(n)) return n;
  const parts = n.split(/ ?– ?/); if (parts.length < 2) return n;
  return parts.find((p) => /^\d+\w+ (Street|Avenue)$/.test(p)) ?? parts[0];
}
