// What is on in town, and tours, stand beside whatever landmark or station is in their way, never on it; a place on the map gives way to them.
import type { Camera } from './camera.ts';
import { CLOTH, CLOTH_AT, POLE } from './flags.ts';
import { clamp } from './math.ts';
import type { Scene, SceneNode } from './scene.ts';

/** px: as far as one steps aside; what still can't stand clear isn't shown */
const FAR = 120;
/** px: as far as a balloon goes to clear a landmark that isn't its own; past that it floats before it, rather than far from its spot */
const ALOFT = 46;
/** closer in than this it is shown all the same: it may stand on a landmark's roof, but not be missing from its own street */
const CLOSE = 15.8;
/** ways to step (screen: right, down), the better first: in front of a thing before beside it */
const WAYS: [number, number][] = [[0, 1], [0.45, 0.9], [-0.45, 0.9], [0.8, 0.6], [-0.8, 0.6], [1, 0], [-1, 0], [0.7, -0.7], [-0.7, -0.7], [0, -1]];
/** ways for a balloon to float */
const UP: [number, number][] = [[0, -1], [0.3, -0.95], [-0.3, -0.95], [0.62, -0.78], [-0.62, -0.78]];
/** Which way is chosen once, so nothing swaps sides as one zooms. How far is worked out ahead, at each of these zooms, and changes by at most SLOPE px from one zoom level to the next: a pin that steps out and back as landmarks come and go looks adrift. */
const LOW = 11.2, EACH = 0.2, STEPS = 33, SLOPE = 26;
/** px more that a pin goes to be clear of a name as well */
const NAMED = 26;
const NONE: [number, number, number] = [0, 0, 0];
/** units: how long a balloon's string is at least, and half its girth; and how tall it is, in halves of its girth */
export const STRING = 4.2, GIRTH = 4.3;
const TALL = 2.5;
type Box = [x0: number, y0: number, x1: number, y1: number];
/** `far`: px at each zoom; `shut`: no room at that one; `off`: px (right, down) still to go since the plan changed */
type Spot = { float: boolean; way: [number, number]; far: Float32Array; shut: Uint8Array; off: [number, number] };

/** px its name takes up under it */
function drop(n: SceneNode, zoom: number) {
  const l = n.labels.find((q) => zoom >= q.min && zoom <= q.max);
  return !l || zoom < 13 ? 0 : l.kind === 'sign' ? 62 : l.kind === 'bullets' ? 26 : l.kind === 'event' ? (l.text[0] === '\n' ? 22 : l.text.indexOf('\n') > 17 ? 48 : 34) : l.text.length > 16 ? 32 : 18;
}
/** px a pin may cut into a neighbour's box: out wide, where all of Midtown is a thumb across, more */
const cut = (zoom: number) => 2 + 9 * clamp(13.4 - zoom, 0, 1);

export class Room {
  private spots = new Map<SceneNode, Spot>();
  private planned = '';
  constructor(private scene: Scene, private mpw: number) {}
  /** The screen box of something standing at (u, v), px right and down. */
  private box(n: SceneNode, u: number, v: number, zoom: number, lie: number, rise: number, slack: number, named = false): Box {
    const d = n.data, k = this.scene.unit(n, zoom, this.mpw) / (1 + n.pop * 0.3);
    if (n.float) return [u - GIRTH * k + slack, v - (STRING + TALL * GIRTH) * k + slack, u + GIRTH * k - slack, v - (STRING + 0.3 * GIRTH) * k - slack];
    if (n.flag) return [u - 0.5 * k + slack, v - (POLE + 0.5) * k + slack, u + n.flag * k - slack, v - (CLOTH_AT - CLOTH - 1) * k];
    const r = Math.max(8, Math.min(d.radius, 9) * k * 0.82) - slack;
    return [u - r, v - d.height * k * rise * 0.94 + slack, u + r, v + r * 0.62 * lie + (named ? drop(n, zoom) : 0)];
  }
  /** px half across, tall, and what its name takes up */
  private extent(n: SceneNode, zoom: number): [number, number, number] { const d = n.data, k = this.scene.size(d, zoom, this.mpw); return [Math.min(d.radius, 9) * k * 0.82, d.height * k, drop(n, zoom)]; }
  /** px to go that way until clear of them all, or Infinity */
  private slide(own: Box, way: [number, number], others: Box[]) {
    let t = 0;
    for (let round = 0; round < 12; round++) {
      let on = false;
      for (const b of others) {
        const [x0, y0, x1, y1] = [own[0] + way[0] * t, own[1] + way[1] * t, own[2] + way[0] * t, own[3] + way[1] * t];
        if (x0 >= b[2] || x1 <= b[0] || y0 >= b[3] || y1 <= b[1]) continue;
        const across = way[0] > 0 ? (b[2] - x0) / way[0] : way[0] < 0 ? (x1 - b[0]) / -way[0] : Infinity, along = way[1] > 0 ? (b[3] - y0) / way[1] : way[1] < 0 ? (y1 - b[1]) / -way[1] : Infinity;
        t += Math.min(across, along) + 0.5; on = true;
        if (t > FAR * 1.6) return Infinity;
      }
      if (!on) return t;
    }
    return Infinity;
  }
  /** Works out where each stands at every zoom. */
  private plan(all: SceneNode[], solid: SceneNode[], cam: Camera) {
    const { scene } = this, { right, fwd2 } = cam.basis(), was = this.spots, done: SceneNode[] = [], sizes = new Map<SceneNode, [number, number, number][]>();
    this.spots = new Map();
    for (const n of all) {
      // (a flag stays where it is planted)
      if (n.flag) { this.spots.set(n, { float: false, way: WAYS[0], far: new Float32Array(STEPS), shut: new Uint8Array(STEPS), off: [0, 0] }); done.push(n); continue; }
      const h = n.home!, views = new Map<number, { size: number; lie: number; rise: number }>();
      const view = (z: number) => { let v = views.get(z); if (!v) { const p = cam.elevation ? cam.pitch : cam.leaning(z, h[0], h[1]); views.set(z, (v = { size: 512 * 2 ** z, lie: Math.cos(p), rise: Math.sin(p) })); } return v; };
      const at = (q: [number, number], z: number): [number, number] => { const { size, lie } = view(z), a = (q[0] - h[0]) * size, b = -(q[1] - h[1]) * size; return [a * right[0] + b * right[1], -(a * fwd2[0] + b * fwd2[1]) * lie]; };
      const boxes = (z: number, k: number, named: boolean) => {
        const out: Box[] = [], under: Box[] = [], { size, lie, rise } = view(z), reach = (FAR * 3) / size;
        for (const q of solid) {
          if (Math.abs(q.data.x - h[0]) > reach || Math.abs(q.data.y - h[1]) > reach * 1.6) continue;
          let e = sizes.get(q); if (!e) sizes.set(q, (e = []));
          const [r, up, name] = (e[k] ??= scene.due(q.data, z) > 0.5 ? this.extent(q, z) : NONE);
          if (!r) continue;
          const [u, v] = at([q.data.x, q.data.y], z), c = cut(z), w = Math.max(8, r) - c; out.push([u - w, v - up * rise * 0.94 + c, u + w, v + w * 0.62 * lie + (named ? name : 0)]);
          // (the one it is on, or right in front of)
          if (Math.abs(u) < w * 1.3 && Math.abs(v) < w * 1.5) under.push(out[out.length - 1]);
        }
        return { out, under };
      };
      const own = (z: number, named: boolean) => { const { lie, rise } = view(z); return this.box(n, 0, 0, z, lie, rise, 2, named); };
      // (what is around it is the same whichever way it goes)
      const zs = Array.from({ length: STEPS }, (_, k) => LOW + k * EACH), out = zs.map((z, k) => {
        if (z < n.data.birth - 0.2) return null;
        const { lie, rise } = view(z), mine: Box[] = [], named: Box[] = [];
        for (const q of done) {
          const [u, v] = at(q.home!, z), s = this.spots.get(q)!;
          if (Math.abs(u) > FAR * 3 || Math.abs(v) > FAR * 3 || z < q.data.birth || s.shut[k]) continue;
          const a = u + s.way[0] * s.far[k], b = v + s.way[1] * s.far[k]; const bare = this.box(q, a, b, z, lie, rise, 2), wide = this.box(q, a, b, z, lie, rise, 2, true), more = q.float || q.flag ? 0 : (bare[2] - bare[0]) * 0.17;
          // (from pin to pin all of a stand counts)
          for (const e of [bare, wide]) { e[1] -= more * 2.4; e[3] += more * 1.4; }
          mine.push(bare); named.push(wide);
          // (what stands on the ground keeps off a balloon's string too, and off its name)
          if (q.float && !n.float) { const w = 2.2 * this.scene.size(q.data, z, this.mpw), foot: Box = [u - w, v - 2 * w, u + w, v + w * 0.6], name = drop(q, z), wide = Math.max(w, 44); mine.push(foot); named.push(foot); if (name) { const told: Box = [u - wide, v, u + wide, v + w * 0.6 + name]; mine.push(told); named.push(told); } }
        }
        const near = boxes(z, k, false);
        return { kin: mine, mine: [...near.under, ...mine], bare: [...near.out, ...mine], wide: [...boxes(z, k, true).out, ...named], own: own(z, false), all: own(z, true) };
      });
      let best = Infinity, way = WAYS[0] as [number, number], far = new Float32Array(STEPS), shut = new Uint8Array(STEPS);
      const ways = n.float ? UP : WAYS;
      ways.forEach((w, i) => {
        const f = new Float32Array(STEPS), no = new Uint8Array(STEPS);
        out.forEach((o, k) => {
          if (!o) return;
          // clear of their names too if that isn't much further
          const bare = this.slide(o.own, w, o.bare), wide = bare <= FAR && !n.float ? this.slide(o.all, w, o.wide) : bare, to = wide <= FAR && wide <= bare + NAMED ? wide : bare;
          if (to <= (n.float ? ALOFT : FAR)) f[k] = to;
          // (a balloon is always out: where there is no way round the landmarks it floats before them, clear of the others)
          else if (n.float) { const over = this.slide(o.own, w, o.mine); f[k] = over <= FAR ? over : Math.min(FAR, this.slide(o.own, w, o.kin)); }
          else if (zs[k] <= CLOSE) no[k] = 1;
        });
        for (let k = 1; k < STEPS; k++) f[k] = Math.max(f[k], f[k - 1] - SLOPE * EACH);
        for (let k = STEPS - 2; k >= 0; k--) f[k] = Math.max(f[k], f[k + 1] - SLOPE * EACH);
        // (what flickers in and out is out)
        let last = -99; for (let k = 0; k < STEPS; k++) if (no[k]) { if (k - last < 4) no.fill(1, last + 1, k); last = k; }
        let sum = 0, top = 0, lost = 0; for (let k = 0; k < STEPS; k++) if (out[k]) { sum += f[k]; top = Math.max(top, f[k]); lost += no[k]; }
        const cost = i * 3 + top + sum / STEPS + lost * 12;
        if (cost < best) { best = cost; way = w; far = f; shut = no; }
      });
      const s: Spot = { float: !!n.float, way, far, shut, off: [0, 0] }, before = was.get(n);
      if (before && before.float === s.float) { const f = (q: Spot) => this.reach(q, cam.zoom); s.off = [before.off[0] + before.way[0] * f(before) - way[0] * f(s), before.off[1] + before.way[1] * f(before) - way[1] * f(s)]; }
      this.spots.set(n, s); done.push(n);
    }
  }
  private reach(s: Spot, zoom: number) { const t = clamp((zoom - LOW) / EACH, 0, STEPS - 1), k = Math.min(STEPS - 2, Math.floor(t)); return s.far[k] + (s.far[k + 1] - s.far[k]) * (t - k); }
  /** Moves them for this view; true while one is still on its way. Call once a frame, after `scene.step`. */
  step(cam: Camera, zoom: number, dt: number): boolean {
    const { scene } = this, ws = cam.worldSize, { right, fwd2 } = cam.basis(), p = cam.pitch, lie = Math.cos(p), rise = Math.sin(p), all = scene.nodes.filter((n) => n.home && n.data.birth < 99);
    let busy = false;
    if (!all.length) { for (const n of scene.nodes) n.aside = false; return false; }
    const solid = scene.nodes.filter((n) => !n.home && !n.local && !n.data.span && (n.data.kind === 'landmark' || n.data.kind === 'station')), placed: { n: SceneNode; box: Box }[] = [];
    const key = `${solid.length},${Math.round(cam.bearing / 30)},${Math.round(cam.tilt / 8)},${all.map((n) => (n.float ? '^' : '') + n.data.id)}`;
    if (key !== this.planned) { this.planned = key; all.sort((a, b) => Number(!!b.flag) - Number(!!a.flag) || Number(!!b.float) - Number(!!a.float) || a.data.rank - b.data.rank || (a.data.id < b.data.id ? -1 : 1)); this.plan(all, solid, cam); }
    /** px on a screen of `size` world px, from the middle of `h` */
    const at = (x: number, y: number, h: [number, number], size: number): [number, number] => { const a = (x - h[0]) * size, b = -(y - h[1]) * size; return [a * right[0] + b * right[1], -(a * fwd2[0] + b * fwd2[1]) * lie]; };
    for (const [n, s] of this.spots) {
      const h = n.home!, [wx, wy] = cam.toWorld(h[0], h[1]), far = this.reach(s, zoom);
      n.hidden = !!s.shut[clamp(Math.round((zoom - LOW) / EACH), 0, STEPS - 1)];
      const ease = Math.exp(-dt / 110);
      s.off = Math.hypot(...s.off) < 0.3 ? [0, 0] : [s.off[0] * ease, s.off[1] * ease];
      const u = s.way[0] * far + s.off[0], v = s.way[1] * far + s.off[1], b = -v / lie;
      if (n.float) { n.float = [u, v]; n.data.x = h[0]; n.data.y = h[1]; }
      else { n.data.x = h[0] + (u * right[0] + b * fwd2[0]) / ws; n.data.y = h[1] - (u * right[1] + b * fwd2[1]) / ws; }
      if (Math.abs(wx) > cam.width * 1.4 || Math.abs(wy) > cam.height * 2 || (n.show <= 0.01 && scene.due(n.data, zoom) <= 0)) continue;
      busy ||= s.off[0] !== 0 || s.off[1] !== 0;
      if (!n.hidden || scene.forced(n)) placed.push({ n, box: this.box(n, u, v, zoom, lie, rise, 2) });
    }
    // (a place that has stepped aside needs a little more room to come back than it had when it left)
    for (const n of scene.nodes) {
      if (n.data.kind !== 'venue') continue;
      const [wx, wy] = cam.toWorld(n.data.x, n.data.y);
      if (Math.abs(wx) > cam.width || Math.abs(wy) > cam.height * 1.6) { n.aside = false; continue; }
      n.aside = placed.some(({ n: e, box: b }) => {
        const [u, v] = at(n.data.x, n.data.y, e.home!, ws);
        if (Math.abs(u) > FAR * 2 || Math.abs(v) > FAR * 2) return false;
        const q = this.box(n, u, v, zoom, lie, rise, n.aside ? 0 : clamp((b[2] - b[0]) * 0.12, 2, 6));
        return q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1];
      });
    }
    return busy;
  }
}
