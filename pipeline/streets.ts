// Close-up street furniture: where crosswalks go and where street names fit.
import { latToY, metersPerWorld } from '../src/shared/geo.ts';
import { isStreet, lineClass, lineWidth, pxPerMeter } from '../src/shared/style.ts';
import { CITY } from './city.ts';
import type { Ribbon } from './geometry.ts';
import type { Line, Pt } from './osm.ts';

type Seg = { a: Pt; b: Pt; line: number; i: number; ux: number; uy: number; len: number };
type Node = { p: Pt; ua: Pt; ub: Pt; a: Seg; b: Seg };
const drivable = (l: Line) => isStreet(l.cls);
const ZOOM = 17.6;

/** Where two streets really cross, in tile units. */
function junctions(lines: Line[], meters: number): Node[] {
  const segs: Seg[] = [], CELLS = 24, grid = new Map<number, Seg[]>(), out: Node[] = [], slack = 2.5 / meters;
  lines.forEach((l, line) => {
    if (!drivable(l) || l.bridge) return;
    for (let i = 0; i + 1 < l.pts.length; i++) {
      const a = l.pts[i], b = l.pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 1e-9 || Math.min(a[0], b[0]) > 1.02 || Math.max(a[0], b[0]) < -0.02 || Math.min(a[1], b[1]) > 1.02 || Math.max(a[1], b[1]) < -0.02) continue;
      const s: Seg = { a, b, line, i, ux: (b[0] - a[0]) / len, uy: (b[1] - a[1]) / len, len };
      segs.push(s);
      const c = (v: number) => Math.max(-1, Math.min(CELLS, Math.floor(v * CELLS)));
      for (let y = c(Math.min(a[1], b[1]) - slack); y <= c(Math.max(a[1], b[1]) + slack); y++) for (let x = c(Math.min(a[0], b[0]) - slack); x <= c(Math.max(a[0], b[0]) + slack); x++) { const k = y * 100 + x, g = grid.get(k); if (g) g.push(s); else grid.set(k, [s]); }
    }
  });
  const done = new Set<string>();
  for (const cell of grid.values()) for (let i = 0; i < cell.length; i++) for (let j = i + 1; j < cell.length; j++) {
    const s = cell[i], t = cell[j];
    if (s.line === t.line && Math.abs(s.i - t.i) <= 1) continue;
    const cross = s.ux * t.uy - s.uy * t.ux;
    if (Math.abs(cross) < 0.55) continue;
    const dx = t.a[0] - s.a[0], dy = t.a[1] - s.a[1], u = (dx * t.uy - dy * t.ux) / cross, v = (dx * s.uy - dy * s.ux) / cross;
    if (u < -slack || u > s.len + slack || v < -slack || v > t.len + slack) continue;
    const p: Pt = [s.a[0] + s.ux * u, s.a[1] + s.uy * u];
    const k = `${Math.round((p[0] * meters) / 7)},${Math.round((p[1] * meters) / 7)}`;
    if (done.has(k)) continue;
    done.add(k);
    out.push({ p, ua: [s.ux, s.uy], ub: [t.ux, t.uy], a: s, b: t });
  }
  return out;
}

export function crossings(lines: Line[], meters: number): Ribbon[] {
  const out: Ribbon[] = [], half = (cls: number) => lineWidth(cls, ZOOM) / 2 / PX_PER_M;
  const reach = (p: Pt, u: Pt, sign: number) => lines.some((l) => {
    // does some street carry on at least 16 m this way from the junction?
    if (!drivable(l)) return false;
    const q: Pt = [p[0] + (u[0] * sign * 16) / meters, p[1] + (u[1] * sign * 16) / meters];
    for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-18, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2)); if (Math.hypot(a[0] + dx * t - q[0], a[1] + dy * t - q[1]) * meters < 3) return true; }
    return false;
  });
  for (const n of junctions(lines, meters)) for (const [u, own, other] of [[n.ua, n.a, n.b], [n.ub, n.b, n.a]] as const) for (const sign of [-1, 1]) {
    if (!reach(n.p, u, sign)) continue;
    const cls = lines[own.line].cls, d0 = (half(lines[other.line].cls) + 1.2) / meters, d1 = d0 + 3.2 / meters;
    out.push({ cls: lineClass.crossing, pts: [d0, d1].map((d) => [n.p[0] + u[0] * sign * d, n.p[1] + u[1] * sign * d] as Pt), slots: [cls / 2, cls / 2] });
  }
  return out;
}
/** px per metre at ZOOM */
const PX_PER_M = pxPerMeter(ZOOM, metersPerWorld(latToY(CITY.center.lat)));

const SHORT: [RegExp, string][] = [[/\bStreet$/, 'St'], [/\bAvenue$/, 'Ave'], [/\bPlace$/, 'Pl'], [/\bBoulevard$/, 'Blvd'], [/\bRoad$/, 'Rd'], [/\bDrive$/, 'Dr'], [/\bParkway$/, 'Pkwy'], [/\bCourt$/, 'Ct'], [/\bLane$/, 'Ln'], [/\bTerrace$/, 'Ter'], [/\bSquare$/, 'Sq']];
export const shortName = (s: string) => SHORT.reduce((t, [re, to]) => t.replace(re, to), s);

/** One spot per stretch, mid-block, spaced so a name never repeats on top of itself. */
/** `used` is shared by a whole level; `ox`, `oy` place this tile in it (metres). */
export function streetNames(lines: Line[], meters: number, used: Map<string, Pt[]>, ox: number, oy: number): [string, number, number, number, number, number][] {
  const nodes = junctions(lines, meters), out: [string, number, number, number, number, number][] = [];
  const options: { name: string; p: Pt; a: number; len: number; cls: number }[] = [];
  for (const l of lines) {
    if (!l.name || !drivable(l)) continue;
    const name = shortName(l.name);
    // straight runs: until the heading has drifted by 10°
    let s = 0;
    const dir = (i: number) => Math.atan2(l.pts[i + 1][1] - l.pts[i][1], l.pts[i + 1][0] - l.pts[i][0]);
    for (let i = 0; i + 1 < l.pts.length; i++) {
      const last = i + 2 === l.pts.length, turn = last ? 0 : Math.abs(((dir(i + 1) - dir(s) + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (!last && turn < 0.17) continue;
      const a = l.pts[s], b = l.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      s = i + 1;
      if (L * meters < 34) continue;
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, stopsAt = [0, L];
      for (const n of nodes) { const dx = n.p[0] - a[0], dy = n.p[1] - a[1], t = dx * ux + dy * uy; if (t > 0 && t < L && Math.abs(dx * uy - dy * ux) * meters < 5) stopsAt.push(t); }
      stopsAt.sort((p, q) => p - q);
      for (let k = 0; k + 1 < stopsAt.length; k++) {
        const len = stopsAt[k + 1] - stopsAt[k], mid = (stopsAt[k] + stopsAt[k + 1]) / 2, p: Pt = [a[0] + ux * mid, a[1] + uy * mid];
        if (len * meters > 34 && p[0] >= 0 && p[0] < 1 && p[1] >= 0 && p[1] < 1) options.push({ name, p, a: Math.atan2(-uy, ux), len: len * meters, cls: l.cls });
      }
    }
  }
  options.sort((p, q) => q.len - p.len);
  for (const o of options) {
    const have = used.get(o.name) ?? [];
    const at: Pt = [ox + o.p[0] * meters, oy + o.p[1] * meters];
    if (have.some((q) => Math.hypot(q[0] - at[0], q[1] - at[1]) < 150)) continue;
    used.set(o.name, [...have, at]);
    out.push([o.name, +o.p[0].toFixed(5), +o.p[1].toFixed(5), +o.a.toFixed(3), Math.round(o.len), o.cls]);
  }
  return out;
}

/** Which lines can stand in for one another: a street is not "there already" because a footpath is. */
const sort = (cls: number) => (cls === lineClass.path ? 1 : cls === lineClass.service ? 2 : cls === lineClass.rail ? 4 : cls === lineClass.motorway || cls === lineClass.link || isStreet(cls) ? 8 : 0);
/**
 * Streets the next level has and this one lacks (OSM's tiles leave small ones out), so they can
 * fade in over this level instead of all being there at once when the next takes over.
 * `next`: that level's tiles, with their place in this one (0 or 1 across and down).
 */
export function arriving(here: Line[], next: { lines: Line[]; qx: number; qy: number }[], z: number): Ribbon[] {
  const cell = 1.5 / 512, N = Math.ceil(1.04 / cell), seen = new Uint8Array(N * N), out: Ribbon[] = [];
  const at = (v: number) => Math.floor((v + 0.02) / cell);
  const walk = (a: Pt, b: Pt, step: number, fn: (p: Pt, q: Pt) => void) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), p = (i: number): Pt => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    for (let i = 0; i < n; i++) fn(p(i), p(i + 1));
  };
  for (const l of here) { const s = sort(l.cls); if (s) for (let i = 0; i + 1 < l.pts.length; i++) walk(l.pts[i], l.pts[i + 1], cell * 0.7, (p) => { const x = at(p[0]), y = at(p[1]); if (x >= 0 && y >= 0 && x < N && y < N) seen[y * N + x] |= s; }); }
  const known = (x: number, y: number, s: number) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (i >= 0 && j >= 0 && i < N && j < N && seen[j * N + i] & s) return true; return false; };
  for (const t of next) for (const l of t.lines) {
    const s = sort(l.cls);
    if (!s || lineWidth(l.cls, z + 1) < 0.6) continue;
    let run: Pt[] = [], length = 0;
    const end = () => { if (length > 6 / 512) out.push({ cls: l.cls, pts: run, from: z + 0.25 }); run = []; length = 0; };
    const place = (p: Pt): Pt => [(p[0] + t.qx) / 2, (p[1] + t.qy) / 2];
    for (let i = 0; i + 1 < l.pts.length; i++) walk(place(l.pts[i]), place(l.pts[i + 1]), 4 / 512, (p, q) => {
      const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
      // (tiles carry a sliver of their neighbours)
      if (x * 2 < t.qx || y * 2 < t.qy || x * 2 > t.qx + 1 || y * 2 > t.qy + 1 || known(at(x), at(y), s)) { end(); return; }
      if (!run.length) run.push(p);
      run.push(q); length += Math.hypot(q[0] - p[0], q[1] - p[1]);
    });
    end();
  }
  return out;
}
