// What is on in town: from a few days before until it is over, by the clock, and one balloon each: smaller until the day itself.
import { type Happening, type LabelData, NEVER } from '../shared/format.ts';
import { balloonLines, balloonSize, nextRun, nyDay, type Run, soon } from '../shared/events.ts';
import { eventUnit } from '../shared/style.ts';
import type { Extras } from './extras.ts';
import { type Balloons, KNOT, pose, STRING_POINTS } from './balloons.ts';
import { GIRTH, STRING } from './room.ts';
import { clamp, cross, normalize, smoothstep } from './math.ts';
import { type Scene, SceneNode } from './scene.ts';
import type { Camera } from './camera.ts';

type V3 = [number, number, number];
/** the zoom one is out at, by rank */
const BIRTH = [0, 11.2, 12.1, 13];
/** how big one is that isn't on today */
const LATER = 0.86;
/** px: half as wide as this, a balloon has its title on it, in letters one can read; smaller, it is named at its foot. */
const ink = (text: string) => 7.7 / balloonSize(balloonLines(text));
/** the zoom from which a balloon is at least that big */
const inked = (text: string, scale: number) => { const least = ink(text); let z = 11; while (z < 19 && eventUnit(z) * scale * GIRTH < least) z += 0.05; return z; };

export class Events {
  readonly nodes: SceneNode[];
  private told = -1; private said: string[] = []; private least: number[] = [];
  /** how much of each title shows, 0..1; and since when (s) one has had no name at its foot either */
  private inks: number[] = []; private bare: number[] = []; private seen: number[] = [];
  /** `from`: where the extras' models begin among the map's */
  constructor(private scene: Scene, private extras: Extras, from: number, private clock: () => number, private balloons: Balloons) {
    this.nodes = extras.set.events.map((e) => {
      const n = new SceneNode({ id: e.id, kind: 'event', name: e.name, model: from + e.model, x: e.x, y: e.y, rot: 0, birth: NEVER, rank: e.rank, height: STRING + 2.5 * GIRTH, radius: 3.4, scale: 1, unitMeters: 0, span: 0 });
      n.home = [e.x, e.y]; n.float = [0, 0];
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
    this.nodes.forEach((n, i) => {
      const e = this.extras.set.events[i], run = nextRun(e.runs, now), days = run ? nyDay(run[0]) - nyDay(now) : Infinity, d = n.data;
      d.birth = run && days <= e.lead ? BIRTH[e.rank] : NEVER;
      d.scale = days <= 0 ? 1 : LATER;
      const when = run ? soon(run, now) : 'Over', told = e.short ? Math.max(inked(e.short, d.scale), d.birth) : 24, key = `${when},${d.birth},${told}`;
      if (this.said[i] === key) return;
      this.said[i] = key;
      // (no name of a place comes before this one.) small, it is named at its foot; once its title can be read, only when it is on is told there. (its min follows the birth; a forced one names itself anyway)
      const label = (text: string, min: number, max: number) => ({ text, x: d.x, y: d.y, kind: 'event' as const, min, max, rank: e.rank * 0.04 - (days <= 0 ? 1.95 : 1.8) });
      n.labels = [label(`${e.name}\n${when}`, d.birth, told), label(`\n${when}`, told, 24)].filter((l) => l.max > l.min || l.max === 24);
    });
  }
  /** One that is out: a balloon on a string over x, y (world px), swaying on the wind. Its height on the screen, not over the ground, is what stays the same. `land`: px the ground is up there; `at`: where a point is on the screen. Returns its middle. */
  fly(n: SceneNode, x: number, y: number, full: number, land: number, cam: Camera, time: number, wind: number, mark: number, named: (l: LabelData) => boolean, at: (p: V3) => [number, number]): V3 {
    // (it comes by filling up as it rises)
    const grown = smoothstep(0, 1, n.show), unit = full * grown, i = this.nodes.indexOf(n), { right, up, fwd2 } = cam.basis(), lie = Math.cos(cam.pitch), rise = Math.sin(cam.pitch), t = time + i * 2.3, radius = GIRTH * unit;
    // the knot, px right and up on the screen, then in the world: it leans a little away from the viewer, more the more one looks down
    const u = n.float![0] * grown, v = STRING * unit - n.float![1] * grown + n.lift, long = Math.hypot(u, v), gust = 0.5 + wind;
    const swing = 0.05 * gust * Math.sin(t * 0.62) + 0.03 * gust * Math.sin(t * 1.07 + 1), sway = Math.min(long, 6 * unit) * swing, bob = 0.012 * long * Math.sin(t * 0.8 + 2), high = (v + bob) * 0.8, away = (v + bob - high * rise) / lie;
    // the string hangs a little slack, and still has the curl of its spool in it near the knot
    const slack = (i % 2 ? 1 : -1) * 0.055 * long, curl = Math.min(0.17 * radius, 0.05 * long), line: [number, number][] = [];
    const along = (k: number): V3 => {
      const bump = smoothstep(0.1, 0.65, k) * (1 - smoothstep(0.62, 1, k)), turn = k * 13 + i, s = u * k + sway * k * k + slack * Math.sin(Math.PI * k) * (1.2 - 0.6 * k) + curl * bump * Math.sin(turn), a = away * k, c = curl * 0.35 * bump * Math.cos(turn);
      return [x + right[0] * s + fwd2[0] * a + up[0] * c, y + right[1] * s + fwd2[1] * a + up[1] * c, land + high * k + up[2] * c];
    };
    for (let k = 0; k < STRING_POINTS; k++) line.push(at(along(k / (STRING_POINTS - 1))));
    // it faces the eye, not just the way the map looks: at the side of the screen one would see past its title
    const knot = along(1), eye = cam.eye(), to = normalize([eye[0] - knot[0], eye[1] - knot[1], eye[2] - knot[2]]), side = normalize(cross(up, to));
    const lean = pose(side, cross(to, side), to, swing * 1.5 + clamp(u / Math.max(long, 1), -1, 1) * 0.16, 0.07 * gust * Math.sin(t * 0.41 + 3), 0.32), mid = knot.map((q, k) => q + lean.up[k] * KNOT * radius) as V3, foot = at([x, y, land]);
    const text = this.extras.set.events[i].short ?? '', least = this.least[i] ??= ink(text);
    // too small to read, it is blank and named at its foot; but if there was no room for the name either, small letters are better than none
    const small = radius < least - 0.5 && n.labels[0]?.text[0] !== '\n', lost = small && !named(n.labels[0]);
    this.bare[i] = lost ? this.bare[i] || time : 0;
    const want = !small || (lost && time - this.bare[i] > 0.5) ? 1 : 0, dt = clamp(time - (this.seen[i] ?? -9), 0, 9);
    this.seen[i] = time;
    const shown = (this.inks[i] = dt > 1 ? want : (this.inks[i] ?? want) + (want - (this.inks[i] ?? want)) * (1 - Math.exp(-dt * 7)));
    this.balloons.list.push({ id: n.data.id, text, mid, radius, ...lean, alpha: Math.min(1, grown * 1.6), mark, ink: shown, far: x * fwd2[0] + y * fwd2[1] - (this.scene.forced(n) ? 1e6 : 0), line, foot: { x: foot[0], y: foot[1], r: Math.max(3, radius * 0.24), lie } });
    return mid;
  }
}
