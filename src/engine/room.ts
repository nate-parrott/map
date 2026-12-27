// What is on in town, and tours, stand beside whatever landmark or station is in their way, never on it; a place on the map gives way to them.
import type { Camera } from './camera.ts';
import { clamp } from './math.ts';
import type { Scene, SceneNode } from './scene.ts';

/** px: as far as one steps aside; what still can't stand clear isn't shown */
const FAR = 120;
/** closer in than this it is shown all the same: it may stand on a landmark's roof, but not be missing from its own street */
const CLOSE = 15.8;
/** ways to step (screen: right, down), the better first: in front of a thing before beside it */
const WAYS: [number, number][] = [[0, 1], [0.8, 0.6], [-0.8, 0.6], [1, 0], [-1, 0], [0.7, -0.7], [-0.7, -0.7]];
/** zooms at which a way is tried out: it is chosen once, so nothing swaps sides as one zooms */
const TRIES = [11.6, 12.2, 12.8, 13.4, 14, 14.6, 15.2, 16, 17];
type Box = [x0: number, y0: number, x1: number, y1: number];
type Spot = { way: [number, number]; far: number; of: number };

/** px its name takes up under it */
function drop(n: SceneNode, zoom: number) {
  const l = n.labels.find((q) => zoom >= q.min && zoom <= q.max);
  return !l || zoom < 13 ? 0 : l.kind === 'sign' ? 62 : l.kind === 'bullets' ? 26 : l.kind === 'event' ? (l.text.indexOf('\n') > 17 ? 48 : 34) : l.text.length > 16 ? 32 : 18;
}
/** px a pin may cut into a neighbour's box: out wide, where all of Midtown is a thumb across, more */
const cut = (zoom: number) => 2 + 9 * clamp(13.4 - zoom, 0, 1);

export class Room {
  private spots = new Map<SceneNode, Spot>();
  constructor(private scene: Scene, private mpw: number) {}
  /** The screen box of something standing at (u, v), px right and down. */
  private box(n: SceneNode, u: number, v: number, zoom: number, lie: number, rise: number, slack: number, named = false): Box {
    const d = n.data, k = this.scene.unit(n, zoom, this.mpw) / (1 + n.pop * 0.3), r = Math.max(8, Math.min(d.radius, 9) * k * 0.82) - slack;
    return [u - r, v - d.height * k * rise * 0.94 + slack, u + r, v + r * 0.62 * lie + (named ? drop(n, zoom) : 0)];
  }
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
  /** Moves them for this view; true while one is still on its way. Call once a frame, after `scene.step`. */
  step(cam: Camera, zoom: number, dt: number): boolean {
    const { scene } = this, mine: SceneNode[] = [], ws = cam.worldSize, { right, fwd2 } = cam.basis(), p = cam.pitch, lie = Math.cos(p), rise = Math.sin(p);
    for (const n of scene.nodes) if (n.home && (n.show > 0.01 || scene.due(n.data, zoom) > 0)) mine.push(n);
    let busy = false;
    if (!mine.length) { for (const n of scene.nodes) n.aside = false; return false; }
    mine.sort((a, b) => a.data.rank - b.data.rank || (a.data.id < b.data.id ? -1 : 1));
    const solid = scene.nodes.filter((n) => !n.home && !n.local && !n.data.span && (n.data.kind === 'landmark' || n.data.kind === 'station')), placed: { n: SceneNode; box: Box }[] = [];
    /** px on a screen of `size` world px, from the middle of `h` */
    const at = (x: number, y: number, h: [number, number], size: number): [number, number] => { const a = (x - h[0]) * size, b = -(y - h[1]) * size; return [a * right[0] + b * right[1], -(a * fwd2[0] + b * fwd2[1]) * lie]; };
    const nearby = (n: SceneNode, z: number, size: number, named: boolean, there: (q: SceneNode) => boolean) => {
      const out: Box[] = [];
      for (const q of solid) { const [u, v] = at(q.data.x, q.data.y, n.home!, size); if (Math.abs(u) < FAR * 2.4 && Math.abs(v) < FAR * 2.8 && there(q)) out.push(this.box(q, u, v, z, lie, rise, cut(z), named)); }
      return out;
    };
    for (const n of mine) {
      const h = n.home!, [wx, wy] = cam.toWorld(h[0], h[1]);
      if (Math.abs(wx) > cam.width * 1.4 || Math.abs(wy) > cam.height * 2) continue;
      let s = this.spots.get(n);
      if (!s || s.of !== solid.length) {
        const cost = WAYS.map((way, i) => TRIES.reduce((sum, z) => {
          if (z < n.data.birth) return sum;
          const t = this.slide(this.box(n, 0, 0, z, lie, rise, 2), way, nearby(n, z, 512 * 2 ** z, true, (q) => scene.due(q.data, z) > 0.5));
          return sum + Math.min(t, FAR * 2.5);
        }, i * 9));
        s = { way: WAYS[cost.indexOf(Math.min(...cost))], far: s?.far ?? -1, of: solid.length };
        this.spots.set(n, s);
      }
      // clear of their names too if it can be (and the least of them only then)
      const go = (named: boolean) => {
        const others = nearby(n, zoom, ws, named, (q) => q.show > 0.5 || scene.forced(q));
        for (const q of placed) { const [u, v] = at(q.n.home![0], q.n.home![1], h, ws), b = q.box; if (Math.abs(u) < FAR * 3 && Math.abs(v) < FAR * 3) others.push([b[0] + u, b[1] + v, b[2] + u, b[3] + v + (named ? drop(q.n, zoom) : 0)]); }
        return this.slide(named ? this.box(n, 0, 0, zoom, lie, rise, 2, true) : own, s!.way, others);
      };
      const own = this.box(n, 0, 0, zoom, lie, rise, 2), wide = go(true), to = wide <= FAR ? wide : n.data.rank < 3 || zoom > CLOSE ? go(false) : Infinity, open = zoom > CLOSE || to <= FAR * (n.hidden ? 0.92 : 1), far = Math.min(to, FAR);
      n.hidden = !open;
      if (s.far < 0) s.far = far; else { const next = s.far + (far - s.far) * (1 - Math.exp(-dt / 90)); s.far = Math.abs(far - next) < 0.3 ? far : next; busy ||= s.far !== far; }
      const [a, b] = [s.way[0] * s.far, (-s.way[1] * s.far) / lie];
      n.data.x = h[0] + (a * right[0] + b * fwd2[0]) / ws; n.data.y = h[1] - (a * right[1] + b * fwd2[1]) / ws;
      if (open || scene.forced(n)) placed.push({ n, box: [own[0] + s.way[0] * s.far, own[1] + s.way[1] * s.far, own[2] + s.way[0] * s.far, own[3] + s.way[1] * s.far] });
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
