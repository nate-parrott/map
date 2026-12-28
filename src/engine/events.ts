// What is on in town: from a few days before until it is over, by the clock, and a balloon on the day.
import { type Happening, NEVER } from '../shared/format.ts';
import { nextRun, nyDay, type Run, soon } from '../shared/events.ts';
import { hexToRgb } from '../shared/style.ts';
import type { Extras } from './extras.ts';
import type { Put } from './life.ts';
import { HALF, STRING } from './room.ts';
import { smoothstep } from './math.ts';
import { type Scene, SceneNode } from './scene.ts';
import type { Camera } from './camera.ts';

type V3 = [number, number, number];
const MARK: V3 = [1, 1, 1], CREAM: V3 = [0.99, 0.95, 0.87];
/** the zoom one is out at, by rank */
const BIRTH = [0, 11.2, 12.1, 13];
/** units: the top of the stand */
export const STAND = 1.5;

export class Events {
  readonly nodes: SceneNode[];
  /** on this very day, New York's */
  private today = new Set<SceneNode>();
  private tint: [number, number, number][];
  private told = -1; private stand: number; private balloon: number; private string: number;
  /** `from`: where the extras' models begin among the map's */
  constructor(private scene: Scene, private extras: Extras, from: number, private clock: () => number) {
    this.stand = scene.modelIndex('event-stand'); this.balloon = scene.modelIndex('event-balloon'); this.string = scene.modelIndex('event-string');
    this.tint = extras.set.events.map((e) => hexToRgb(e.color));
    this.nodes = extras.set.events.map((e) => {
      const m = extras.set.models[e.model], n = new SceneNode({ id: e.id, kind: 'event', name: e.name, model: from + e.model, x: e.x, y: e.y, rot: 0, birth: NEVER, rank: e.rank, height: m.height + STAND, radius: 3.4, scale: 1, unitMeters: 0, span: 0 });
      n.home = [e.x, e.y];
      return n;
    });
    for (const n of this.nodes) { scene.nodes.push(n); scene.byId.set(n.data.id, n); scene.manifest.cards[n.data.id] = this.of(n.data.id)!.card; }
    this.look();
  }
  get now() { return this.clock(); }
  of(id: string): Happening | undefined { return this.extras.set.events.find((e) => e.id === id); }
  /** Those still to come, or on, with when: the next first. */
  coming(): { n: SceneNode; e: Happening; run: Run }[] {
    const now = this.now;
    return this.extras.set.events.flatMap((e, i) => { const run = nextRun(e.runs, now); return run ? [{ n: this.nodes[i], e, run }] : []; }).sort((a, b) => a.run[0] - b.run[0] || a.e.rank - b.e.rank);
  }
  /** Once a second: who is out, and what their pins say. */
  look() {
    const now = this.now, second = Math.floor(now);
    if (second === this.told) return;
    this.told = second;
    this.today.clear();
    this.nodes.forEach((n, i) => {
      const e = this.extras.set.events[i], run = nextRun(e.runs, now), days = run ? nyDay(run[0]) - nyDay(now) : Infinity, d = n.data;
      d.birth = run && days <= e.lead ? BIRTH[e.rank] : NEVER;
      const today = !!run && days <= 0;
      if (today) this.today.add(n);
      n.float = today ? n.float ?? [0, 0] : null;
      const text = run ? `${e.name}\n${soon(run, now)}` : `${e.name}\nOver`;
      // (its min follows the birth; a forced one names itself anyway)
      if (n.labels[0]?.text !== text || n.labels[0].min !== d.birth) n.labels = [{ text, x: d.x, y: d.y, kind: 'event', min: d.birth, max: 24, rank: e.rank * 0.7 - 1.1 }];
    });
  }
  /** One of them, standing at x, y (world px). */
  put(n: SceneNode, x: number, y: number, face: number, unit: number, put: Put, mark: number, glow: [number, number, number]) {
    const i = this.nodes.indexOf(n);
    // airborne: keep it. It leaves the pins out of the ground shading and the water's mirror. Drawn there, they took Safari's graphics process down
    // on every trip to 1911 (seen in a virtual machine, whose driver gives up on an assertion; other Macs and phones weren't tried).
    put(this.stand, x, y, face, unit, { tint: this.tint[i], lift: n.lift, front: 252, airborne: true });
    put(n.data.model, x, y, face, unit, { tint: glow, lift: n.lift + STAND * unit, front: 252, airborne: true, mark });
  }
  /** One that is on today: a balloon on a string over x, y (world px), swaying on the wind. Its height on the screen, not over the ground, is what stays the same, as it does for a pin. */
  fly(n: SceneNode, x: number, y: number, face: number, full: number, cam: Camera, time: number, wind: number, put: Put, mark: number) {
    // (it comes by filling up as it rises)
    const grown = smoothstep(0, 1, n.show), unit = full * grown, i = this.nodes.indexOf(n), { right, up, back, fwd2 } = cam.basis(), lie = Math.cos(cam.pitch), rise = Math.sin(cam.pitch), t = time + i * 2.3, o = { front: 252, airborne: true };
    // the lower end of the balloon, px right and up on the screen, then in the world: it leans a little away from the viewer, more the more one looks down
    const u = n.float![0] * grown, v = STRING * unit - n.float![1] * grown + n.lift, long = Math.hypot(u, v), gust = 0.5 + wind;
    const sway = long * (0.05 * gust * Math.sin(t * 0.62) + 0.03 * gust * Math.sin(t * 1.07 + 1)), bob = 0.012 * long * Math.sin(t * 0.8 + 2), high = (v + bob) * 0.8, away = (v + bob - high * rise) / lie;
    const end = (k: number): V3 => { const s = u * k + sway * k * k, a = away * k; return [x + right[0] * s + fwd2[0] * a, y + right[1] * s + fwd2[1] * a, high * k]; };
    const place = (from: V3, a: number, b: number, c: number): V3 => [0, 1, 2].map((q) => from[q] + (right[q] * a + up[q] * b + back[q] * c) * unit) as V3;
    put(this.stand, x, y, face, unit * 0.36, { ...o, tint: this.tint[i] });
    const steps = Math.min(64, Math.ceil(Math.hypot(...end(1).map((q, k) => q - [x, y, 0][k])) / (0.26 * unit)));
    for (let k = 0; k < steps; k++) { const [a, b, c] = end((k + 0.5) / steps); put(this.string, a, b, face, unit, { ...o, tint: this.tint[i], lift: c, shadow: false }); }
    const low = end(1), mid = place(low, 0, HALF, 0), front = place(mid, 0, 0, 1.25), m = n.data.height - STAND, size = Math.min(0.86, 4.9 / m), at = place(mid, 0, -0.2, 4.3 + m * size * lie * 0.3);
    put(this.string, low[0], low[1], face, unit * 4.5, { ...o, tint: this.tint[i], lift: low[2] });
    put(this.balloon, mid[0], mid[1], face, unit, { ...o, tint: this.tint[i], lift: mid[2], mark });
    put(this.balloon, front[0], front[1], face, unit * 0.8, { ...o, tint: CREAM, lift: front[2], shadow: false });
    put(n.data.model, at[0], at[1], face, unit * size, { ...o, tint: MARK, lift: at[2] - (m / 2) * size * unit, mark: mark * 0.5 });
    return mid;
  }
}
