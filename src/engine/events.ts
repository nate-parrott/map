// What is on in town: from a few days before until it is over, by the clock, and lit up on the day.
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

export class Events {
  readonly nodes: SceneNode[];
  /** on this very day, New York's */
  private today = new Set<SceneNode>();
  private tint: [number, number, number][];
  private told = -1; private stand: number; private lights: number;
  /** `from`: where the extras' models begin among the map's */
  constructor(private scene: Scene, private extras: Extras, from: number, private clock: () => number) {
    this.stand = scene.modelIndex('event-stand'); this.lights = scene.modelIndex('event-lights');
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
  put(n: SceneNode, x: number, y: number, face: number, unit: number, put: Put, mark: number, glow: [number, number, number]) {
    const i = this.nodes.indexOf(n), here = this.today.has(n);
    // airborne: keep it. It leaves the pins out of the ground shading and the water's mirror. Drawn there, they took Safari's graphics process down
    // on every trip to 1911 (seen in a virtual machine, whose driver gives up on an assertion; other Macs and phones weren't tried).
    put(this.stand, x, y, face, unit, { tint: this.tint[i], lift: n.lift, front: 252, airborne: true });
    put(n.data.model, x, y, face, unit, { tint: glow, lift: n.lift + STAND * unit, front: 252, airborne: true, mark });
    // on the day its stand is lit all round. Nothing of it moves: a pin that hops or drifts looks loose.
    if (here) put(this.lights, x, y, face, unit, { lift: n.lift, front: 252, airborne: true, shadow: false });
  }
}
