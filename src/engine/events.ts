// What is on in town: from a few days before until it is over, by the clock, and lively on the day.
import { type Happening, NEVER } from '../shared/format.ts';
import { nextRun, nyDay, type Run, soon } from '../shared/events.ts';
import { hexToRgb } from '../shared/style.ts';
import type { Extras } from './extras.ts';
import type { Put } from './life.ts';
import { type Scene, SceneNode } from './scene.ts';

/** the zoom one is out at, by rank */
const BIRTH = [0, 11.2, 12.1, 13];
/** units: the top of the stand */
export const STAND = 1.5;
const CONFETTI = ['#d5473c', '#f0bd4f', '#3f9d95', '#f08aa0', '#fbf5e8', '#3f78b5'].map(hexToRgb);

export class Events {
  readonly nodes: SceneNode[];
  /** on this very day, New York's */
  private today = new Set<SceneNode>();
  private tint: [number, number, number][];
  private told = -1; private stand: number; private bit: number;
  /** `from`: where the extras' models begin among the map's */
  constructor(private scene: Scene, private extras: Extras, from: number, private clock: () => number) {
    this.stand = scene.modelIndex('event-stand'); this.bit = scene.modelIndex('event-confetti');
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
      if (run && days <= 0) this.today.add(n);
      const text = run ? `${e.name}\n${soon(run, now)}` : `${e.name}\nOver`;
      // (its min follows the birth; a forced one names itself anyway)
      if (n.labels[0]?.text !== text || n.labels[0].min !== d.birth) n.labels = [{ text, x: d.x, y: d.y, kind: 'event', min: d.birth, max: 24, rank: e.rank * 0.7 - 1.1 }];
    });
  }
  /** One of them, standing at x, y (world px). */
  put(n: SceneNode, x: number, y: number, face: number, unit: number, time: number, put: Put, mark: number, glow: [number, number, number]) {
    const i = this.nodes.indexOf(n), here = this.today.has(n), t = time + i * 1.7, hop = here ? Math.abs(Math.sin(t * 2.1)) * 0.35 * unit : 0;
    // airborne: keep it. It leaves the pins out of the ground shading and the water's mirror. Drawn there, they took Safari's graphics process down
    // on every trip to 1911 (seen in a virtual machine, whose driver gives up on an assertion; other Macs and phones weren't tried).
    put(this.stand, x, y, face, unit, { tint: this.tint[i], lift: n.lift, front: 252, airborne: true });
    put(n.data.model, x, y, face + (here ? Math.sin(t * 1.05) * 0.09 : 0), unit, { tint: glow, lift: n.lift + STAND * unit + hop, front: 252, airborne: true, mark });
    if (!here || n.show < 0.9) return;
    for (let k = 0; k < 18; k++) {
      const r = (q: number) => { const v = Math.sin((k + 1) * 12.9898 + q * 78.233 + i) * 43758.5453; return v - Math.floor(v); };
      const fall = (t * (0.16 + r(1) * 0.1) + r(2)) % 1, a = r(3) * 6.283 + Math.sin(t * 1.3 + k) * 0.25, out = (1.6 + r(4) * 3.2) * unit, size = Math.min(1, fall * 8, (1 - fall) * 8);
      put(this.bit, x + Math.cos(a) * out, y + Math.sin(a) * out * 0.7, t * (1 + r(5) * 2) + k, unit * size * (0.8 + r(6) * 0.5), { tint: CONFETTI[k % CONFETTI.length], lift: n.lift + (1 - fall) * (n.data.height + 2.5) * unit, front: 252, airborne: true, shadow: false });
    }
  }
}
