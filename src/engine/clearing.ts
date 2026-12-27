// Close in, buildings stand at their true size whatever they touch, and landmarks are larger than life. So nameless
// buildings make way for what is worth looking at, and it draws in where a neighbour with a name can't.
import { INSTANCE_STRIDE, MODEL_STRIDE, type MapManifest, type MeshRange } from '../shared/format.ts';
import type { Device } from '../gfx/device.ts';
import type { Meshes } from '../shared/pack.ts';
import { buildingSize, effectiveMeters, lotUnit, pxPerMeter, snug } from '../shared/style.ts';
import type { Scene, SceneNode } from './scene.ts';
import type { Tile } from './tiles.ts';

/** Bounds in plan: middle, half sides and turn. World px, y north. */
export type Plan = { x: number; y: number; c: number; s: number; hw: number; hd: number };
/** From this zoom on; how much of either may be covered; sizes to try; m² over which a nameless building is a landmark in all but name; how much of a building a landmark that is that very building covers. */
const FROM = 17, TOUCH = 0.1, SIZES = [1, 0.88, 0.76, 0.66, 0.58], HUGE = 2600, SAME = 0.7;
/** How much of a place's own building may stand in a named one, how close in that is looked at, and from which zoom. */
const INTO = 0.3, CLOSE = 17.5, EARLY = 16.15;
/** Model units: what is lower than this (paving, kerbs) covers nothing; half of what the stand of an event or a tour covers. */
const LOW = 0.6, STAND = 2.4, STEP = 0.1, EASE = 260;

/** What a mesh covers, in plan: x0, y0, x1, y1. */
export type Cover = [number, number, number, number];
export function cover(vertices: Uint8Array, index: Uint16Array, m: MeshRange): Cover | null {
  const at = new Int16Array(vertices.buffer, vertices.byteOffset, vertices.byteLength >> 1), b: Cover = [9e9, 9e9, -9e9, -9e9];
  for (let i = m.indexOffset; i < m.indexOffset + m.indexCount; i++) {
    const o = (m.vertexOffset + index[i] * MODEL_STRIDE) / 2 + 2;
    if (at[o + 2] < LOW * 256) continue;
    const x = at[o] / 256, y = at[o + 1] / 256;
    b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y);
  }
  return b[2] > b[0] ? b : null;
}
const corners = (p: Plan): number[] => [-1, -1, 1, -1, 1, 1, -1, 1].map((_, i, a) => (i % 2 ? p.y + a[i - 1] * p.hw * p.s + a[i] * p.hd * p.c : p.x + a[i] * p.hw * p.c - a[i + 1] * p.hd * p.s));
/** What part of the smaller of two the other covers, 0–1. */
export function overlap(a: Plan, b: Plan): number {
  const r = Math.hypot(a.hw, a.hd) + Math.hypot(b.hw, b.hd);
  if (Math.abs(a.x - b.x) > r || Math.abs(a.y - b.y) > r) return 0;
  let poly = corners(a);
  // cut by each side of b in turn
  for (const [nx, ny, h] of [[b.c, b.s, b.hw], [-b.c, -b.s, b.hw], [-b.s, b.c, b.hd], [b.s, -b.c, b.hd]]) {
    const out: number[] = [], far = (i: number) => (poly[i] - b.x) * nx + (poly[i + 1] - b.y) * ny - h;
    for (let i = 0; i < poly.length; i += 2) {
      const j = (i + 2) % poly.length, p = far(i), q = far(j);
      if (p <= 0) out.push(poly[i], poly[i + 1]);
      if (p < 0 !== q < 0 && p !== q) out.push(poly[i] + ((poly[j] - poly[i]) * p) / (p - q), poly[i + 1] + ((poly[j + 1] - poly[i + 1]) * p) / (p - q));
    }
    if (out.length < 6) return 0;
    poly = out;
  }
  let area = 0;
  for (let i = 0; i < poly.length; i += 2) { const j = (i + 2) % poly.length; area += poly[i] * poly[j + 1] - poly[j] * poly[i + 1]; }
  return Math.abs(area) / 2 / Math.max(1e-6, 4 * Math.min(a.hw * a.hd, b.hw * b.hd));
}

/** How much of a thing is left, and will be. */
type Going = { to: number; now: number };
const W = new Float32Array(1);
export class Clearing {
  /** what each model covers */
  private plans = new Map<number, Cover>();
  private named = new WeakMap<object, Set<number>>();
  /** things that have made way, by where they are in the tile's `things`: how much of each is left */
  private gone = new WeakMap<object, Map<number, Going>>();
  /** tiles that have been drawn before */
  private seen = new WeakSet<object>();
  /** what each has to draw in to */
  private sizes = new Map<SceneNode, number>();
  private moving = new Set<Tile>(); private key = ''; private crowd = '';
  /** `meshes`: the coarse ones, one per model */
  constructor(private manifest: MapManifest, meshes: Meshes, private mpw: number) { this.learn(meshes); }
  /** What these meshes cover. Some landmarks' come later than the rest (models-late.bin); the empty ones say nothing. */
  learn({ vertices, indices, ranges }: Meshes) {
    const { nodes, bases } = this.manifest;
    for (const m of new Set([...nodes.filter((n) => n.kind === 'landmark' && !n.span).map((n) => n.model), ...bases.map((b) => b.model)])) {
      const b = ranges[m]?.indexCount ? cover(vertices, indices, ranges[m]) : null;
      if (b) this.plans.set(m, b);
    }
    this.key = '';
  }
  /** A landmark has another model for close in. */
  know(n: SceneNode, model: number, b: Cover) { n.close = model; this.plans.set(model, b); this.key = ''; }
  /** Does it stand on ground of its own here? (A place on its way into the building it is in still does.) */
  stands(n: SceneNode, scene: Scene, zoom: number) { const d = n.data; return !!n.home || (d.kind === 'landmark' && !d.span) || (d.kind === 'venue' && d.base !== undefined && scene.hosted(d, zoom) < 1); }
  /** The ground it covers, drawn `k` times its size. */
  plan(n: SceneNode, scene: Scene, zoom: number, k = 1): Plan | null {
    const d = n.data, ws = 512 * 2 ** zoom;
    if (n.home) { const h = STAND * scene.size(d, zoom, this.mpw) * k; return { x: n.home[0] * ws, y: -n.home[1] * ws, c: 1, s: 0, hw: h, hd: h }; }
    const base = d.kind === 'venue' ? this.manifest.bases[d.base!] : null, b = this.plans.get(base ? base.model : n.close ?? d.model);
    if (!b) return null;
    const u = (base?.lot ? lotUnit(zoom, this.mpw) : scene.size(n.data, zoom, this.mpw)) * k, c = Math.cos(d.rot), s = Math.sin(d.rot), x = ((b[0] + b[2]) / 2) * u, y = ((b[1] + b[3]) / 2) * u;
    return { x: d.x * ws + x * c - y * s, y: -d.y * ws + x * s + y * c, c, s, hw: ((b[2] - b[0]) / 2) * u, hd: ((b[3] - b[1]) / 2) * u };
  }
  building(t: Tile, o: number, zoom: number, bs = buildingSize(zoom, this.mpw)): Plan {
    const f = t.things!, k = 1 / 2 ** t.z, ws = 512 * 2 ** zoom, kind = Math.floor(f[o + 11]), fit = kind === 5 || kind === 6 ? snug(f[o + 11] - kind, zoom, kind === 6) : 1;
    const c = Math.cos(f[o + 2]), s = Math.sin(f[o + 2]), hw = (effectiveMeters(f[o + 4], bs.pow) * bs.unit * fit) / 2, hd = (effectiveMeters(f[o + 5], bs.pow) * bs.unit * fit) / 2;
    return { x: (t.x + f[o]) * k * ws - s * hd, y: -(t.y + f[o + 1]) * k * ws + c * hd, c, s, hw, hd };
  }
  /** Which of a tile's buildings have someone in them. */
  names(t: Tile): Set<number> {
    const have = this.named.get(t.things!);
    if (have) return have;
    const f = t.things!, out = new Set<number>(), n = 2 ** t.z, m = 1 / this.mpw, fronts = new Map<string, number>(), cell = 3 * m * n, key = (x: number, y: number) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
    const add = (x: number, y: number, rot: number, along: number, w: number) => fronts.set(key(x - Math.cos(rot) * along * m * n, y + Math.sin(rot) * along * m * n), w);
    for (const p of t.head!.pois) if (p[9] >= 0) add(p[3], p[4], p[5], p[10], t.head!.hosts[p[9]][1]);
    for (const { x, y, rot, along, host } of this.manifest.nodes) if (host && Math.abs(x * n - t.x - 0.5) < 0.6 && Math.abs(y * n - t.y - 0.5) < 0.6) add(x * n - t.x, y * n - t.y, rot, along ?? 0, host.w);
    for (const r of t.runs!) for (let i = 0, o = r.offset / 4; i < r.births.length; i++, o += INSTANCE_STRIDE / 4) {
      if (f[o + 4] <= 0) continue;
      for (let j = -1; j < 2; j++) for (let q = -1; q < 2; q++) { const w = fronts.get(key(f[o] + q * cell, f[o + 1] + j * cell)); if (w !== undefined && Math.abs(w - f[o + 4]) < 0.2) out.add(o); }
    }
    this.named.set(t.things!, out);
    return out;
  }
  /** A place whose own little building would stand in a real one with a name goes to its front, as those that are baked there do. */
  moveIn(tiles: Tile[], nodes: SceneNode[], scene: Scene) {
    const bs = buildingSize(CLOSE, this.mpw);
    for (const n of nodes) {
      const d = n.data, p = d.kind === 'venue' && d.base !== undefined && !d.host && !n.temporary && !this.manifest.bases[d.base].lot ? this.plan(n, scene, CLOSE) : null;
      if (!p) continue;
      let best = INTO, at: { t: Tile; o: number } | null = null;
      for (const t of tiles) this.each(t, p, CLOSE, bs, (o, q) => {
        const f = t.things!, v = overlap(q, p);
        if (v > best && (this.names(t).has(o) || f[o + 4] * f[o + 5] > HUGE)) { best = v; at = { t, o }; }
      });
      if (!at) continue;
      const { t, o } = at as { t: Tile; o: number }, f = t.things!, k = 1 / 2 ** t.z, m = 1 / this.mpw, seed = new Uint8Array(f.buffer, f.byteOffset + o * 4 + 39, 1)[0], kind = Math.floor(f[o + 11]);
      const c = Math.cos(f[o + 2]), s = Math.sin(f[o + 2]), x = (t.x + f[o]) * k, y = (t.y + f[o + 1]) * k, half = Math.max(0, f[o + 4] / 2 - 2), along = Math.max(-half, Math.min(half, ((d.x - x) * c - (d.y - y) * s) / m));
      const same = t.head!.hosts.find(([, w, h, q]) => q === seed && Math.abs(w - f[o + 4]) < 0.2 && Math.abs(h - f[o + 6]) < 0.2);
      d.host = { id: same?.[0] ?? `${t.key}:${o}`, w: f[o + 4], h: f[o + 6], seed, fit: kind === 5 || kind === 6 ? f[o + 11] - kind : 1, early: kind === 6, born: Math.max(FROM, f[o + 3]) };
      d.along = along; d.rot = f[o + 2]; d.x = x + c * along * m; d.y = y - s * along * m;
      for (const l of n.labels) { l.x = d.x; l.y = d.y; }
      this.names(t).add(o);
    }
  }
  /** Every building of a tile that comes near a plan. */
  private each(t: Tile, p: Plan, zoom: number, bs: ReturnType<typeof buildingSize>, hit: (o: number, q: Plan) => void, small?: (o: number, x: number, y: number) => void) {
    const ws = 512 * 2 ** zoom, k = ws / 2 ** t.z, cells = t.head!.cells, u = p.x / k - t.x, v = -p.y / k - t.y, f = t.things!, reach = Math.hypot(p.hw, p.hd), r0 = (reach + (120 * ws) / this.mpw) / k;
    if (u < -r0 || v < -r0 || u > 1 + r0 || v > 1 + r0) return;
    for (const r of t.runs!) {
      const cx = r.cell % cells, cy = Math.floor(r.cell / cells);
      if (u * cells < cx - r0 * cells || u * cells > cx + 1 + r0 * cells || v * cells < cy - r0 * cells || v * cells > cy + 1 + r0 * cells) continue;
      for (let i = 0, o = r.offset / 4; i < r.births.length && r.births[i] <= zoom + STEP; i++, o += INSTANCE_STRIDE / 4) {
        if (f[o + 4] <= 0) { small?.(o, (t.x + f[o]) * k, -(t.y + f[o + 1]) * k); continue; }
        const dx = f[o] - u, dy = f[o + 1] - v, far = (reach + (f[o + 4] / 2 + f[o + 5]) * bs.unit * 1.2) / k;
        if (dx > far || dx < -far || dy > far || dy < -far) continue;
        hit(o, this.building(t, o, zoom, bs));
      }
    }
  }
  /** Who stands where, and what has to go. `k`: how much of its size each node keeps. */
  settle(tiles: Tile[], nodes: SceneNode[], scene: Scene, zoom: number): { size: Map<SceneNode, number>; gone: Map<Tile, Set<number>> } {
    const bs = buildingSize(zoom, this.mpw), size = new Map<SceneNode, number>(), gone = new Map<Tile, Set<number>>(), kept: Plan[] = [];
    for (const n of nodes.slice().sort((a, b) => a.data.rank - b.data.rank || (a.data.id < b.data.id ? -1 : 1))) {
      const full = this.plan(n, scene, zoom);
      if (!full) continue;
      const lot = n.data.base !== undefined && this.manifest.bases[n.data.base].lot, stay: Plan[] = [], go: { t: Tile; o: number; p: Plan }[] = [];
      for (const t of tiles) {
        const names = this.names(t), f = t.things!;
        this.each(t, full, zoom, bs, (o, p) => {
          const over = overlap(p, full);
          if (over <= TOUCH) return;
          // a landmark's own building would be there twice, and so would a filling station's; whoever is in it keeps the sign
          const part = (p.hw * p.hd) / (full.hw * full.hd), same = n.data.kind === 'landmark' ? (over > SAME && part < 1.15) || (over > 0.25 && part < 0.4) : lot && over > 0.25 && f[o + 6] < 12;
          if (!same && (names.has(o) || f[o + 4] * f[o + 5] > HUGE)) stay.push(p); else go.push({ t, o, p });
        }, (o, x, y) => {
          const p = { ...full, x, y, hw: 1, hd: 1 };
          if (f[o + 11] < 1 && overlap(p, full) > 0.5) go.push({ t, o, p });
        });
      }
      const take = (p: Plan | null) => { for (const g of go) if (!p || overlap(g.p, p) > TOUCH) { let a = gone.get(g.t); if (!a) gone.set(g.t, (a = new Set())); a.add(g.o); } };
      // (what is on is as big on screen at any zoom, and steps aside for landmarks by itself: see Room)
      if (n.home) { take(null); continue; }
      let k = 1;
      // (never smaller than life)
      if (stay.length || kept.some((p) => overlap(p, full) > TOUCH)) for (const q of SIZES) {
        const p = this.plan(n, scene, zoom, q)!;
        if (q < 1 && n.data.kind === 'landmark' && scene.size(n.data, zoom, this.mpw) * q < n.data.unitMeters * pxPerMeter(zoom, this.mpw)) break;
        k = q;
        if (![...stay, ...kept].some((b) => overlap(b, p) > TOUCH)) break;
      }
      const p = k < 1 ? this.plan(n, scene, zoom, k)! : full;
      if (k < 1) size.set(n, k);
      kept.push(p);
      take(k === 1 ? null : p);
    }
    return { size, gone };
  }
  /** What is left of a thing in a tile, 0–1. */
  left(t: Tile, o: number) { return this.gone.get(t.inst!)?.get(o)?.now ?? 1; }
  /** Makes room in what is on screen; returns true while anything is on its way. */
  update(tiles: Tile[], scene: Scene, zoom: number, dt: number, device: Device): boolean {
    const on = zoom >= FROM, close = on ? tiles.filter((t) => t.z === this.manifest.maxLevel && t.inst) : [], z = Math.round(zoom / STEP) * STEP;
    const here = zoom < EARLY ? [] : on ? close : tiles.filter((t) => t.z === this.manifest.maxLevel && t.inst), crowd = `${scene.nodes.length},${here.map((t) => t.key)}`, key = on ? `${z},${crowd},${scene.nodes.filter((n) => n.home && scene.due(n.data, zoom) > 0).map((n) => n.data.id)}` : '';
    const near = (n: SceneNode) => here.some((t) => Math.abs(n.data.x * 2 ** t.z - t.x - 0.5) < 0.6 && Math.abs(n.data.y * 2 ** t.z - t.y - 0.5) < 0.6);
    if (here.length && crowd !== this.crowd) { this.crowd = crowd; this.moveIn(here, scene.nodes.filter(near), scene); }
    if (key !== this.key) {
      this.key = key;
      const { size, gone } = on ? this.settle(close, scene.nodes.filter((n) => scene.due(n.data, zoom) > 0 && this.stands(n, scene, zoom) && near(n)), scene, z) : { size: new Map<SceneNode, number>(), gone: new Map<Tile, Set<number>>() };
      this.sizes = size;
      for (const t of new Set([...this.moving, ...close, ...tiles])) {
        const want = gone.get(t), had = this.gone.get(t.inst ?? t);
        if (!want && !had) continue;
        const now = had ?? new Map<number, Going>();
        // (in a tile that has only just come they were never there)
        if (want) for (const o of want) { const g = now.get(o); if (g) g.to = 0; else now.set(o, { to: 0, now: this.seen.has(t.inst!) ? 1 : 0.001 }); }
        for (const [o, g] of now) if (!want?.has(o)) g.to = 1;
        this.gone.set(t.inst ?? t, now); this.moving.add(t);
      }
    }
    for (const t of tiles) if (t.inst) this.seen.add(t.inst);
    // (on its way into a building it gets its size back bit by bit: at once, its own little one would grow just before it goes)
    for (const n of scene.nodes) { const k = this.sizes.get(n) ?? 1; n.room = k < 1 && n.data.kind === 'venue' ? k + (1 - k) * scene.hosted(n.data, zoom) : k; }
    let busy = false;
    for (const n of scene.nodes) if (n.fits !== n.room) { if (n.show <= 0.01) n.fits = n.room; else { n.fits += Math.sign(n.room - n.fits) * Math.min(Math.abs(n.room - n.fits), dt / EASE); busy = true; } }
    for (const n of scene.nodes) if (n.close !== undefined && n.closer !== +on) { n.closer = n.show <= 0.01 ? +on : on ? Math.min(1, n.closer + dt / EASE) : Math.max(0, n.closer - dt / EASE); busy ||= n.closer !== +on; }
    for (const t of this.moving) {
      const now = t.inst && this.gone.get(t.inst); let still = false;
      if (now) for (const [o, g] of now) {
        if (g.now === g.to) continue;
        g.now += Math.sign(g.to - g.now) * Math.min(Math.abs(g.to - g.now), dt / EASE); still = true;
        const back = g.now === 1;
        // (0 and below: how much of it is out, see grow_factor)
        W[0] = back ? t.things![o + 3] : -g.now * g.now * (3 - 2 * g.now);
        device.writeBuffer(t.inst!, o * 4 + 12, W);
        if (back) now.delete(o);
      }
      if (!still) this.moving.delete(t);
      busy ||= still;
    }
    return busy;
  }
}
