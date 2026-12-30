// What is on in town: from a few days before until it is over, by the clock, and one balloon each: smaller until the day itself.
import { type Happening, NEVER, type NodeData } from '../shared/format.ts';
import { balloonLines, balloonSize, nextRun, nyDay, type Run, soon } from '../shared/events.ts';
import { TILE_PX } from '../shared/geo.ts';
import { eventUnit, STANDS } from '../shared/style.ts';
import type { Extras } from './extras.ts';
import { type Balloons, KNOT, pose, STRING_POINTS } from './balloons.ts';
import { type Pull, Swaying } from './sway.ts';
import { GIRTH, STRING } from './room.ts';
import { clamp, cross, normalize, smoothstep } from './math.ts';
import { type Scene, SceneNode } from './scene.ts';
import type { Camera } from './camera.ts';

type V3 = [number, number, number];
/** the zoom by which one is out, by rank, however many there are; it is out before that, and tiny, where it has room to itself */
const BIRTH = [11.2, 11.2, 12.1, 13];
/** the widest view there is, and a bit */
const WIDEST = 10.6;
/** how big one is that isn't on today */
const LATER = 0.86;
/** One that is over within a day stands before others of its rank from this many days ahead: what runs for weeks can wait. */
const SOON = 3;
/** px: half as wide as this, a balloon has its title on it, in letters one can read; smaller, it is only a balloon. */
const ink = (text: string) => 8.6 / balloonSize(balloonLines(text));
/** the zoom from which a balloon is at least that big */
const inked = (text: string, scale: number, full: number) => { const least = ink(text); let z = WIDEST; while (z < 19 && eventUnit(z, full) * scale * GIRTH < least) z += 0.05; return z; };

export class Events {
  readonly nodes: SceneNode[];
  private told = -1; private said: string[] = []; private least: number[] = [];
  private swaying = new Swaying();
  /** how much of each title shows, 0..1 */
  private inks: number[] = []; private seen: number[] = [];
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
    this.thin(now);
    this.nodes.forEach((n, i) => {
      const e = this.extras.set.events[i], run = nextRun(e.runs, now), days = run ? nyDay(run[0]) - nyDay(now) : Infinity, d = n.data;
      const when = run ? soon(run, now) : 'Over', told = e.short ? Math.max(inked(e.short, d.scale, d.full!), d.birth) : 24, key = `${when},${d.birth},${told}`;
      if (this.said[i] === key) return;
      this.said[i] = key;
      // (no name of a place comes before this one.) small, nothing is written: a name at its foot only when it is chosen or found, whatever the zoom. Once its title can be read, when it is on is told there.
      const label = (text: string, min: number, max: number) => ({ text, x: d.x, y: d.y, kind: 'event' as const, min, max, rank: e.rank * 0.04 - (days <= 0 ? 1.95 : 1.8) });
      n.labels = [...(told > d.birth ? [label(`${e.name}\n${when}`, NEVER, NEVER)] : []), label(`\n${when}`, told, 24)];
    });
  }
  /** Who is out, and from which zoom. Where they crowd, one stands for the others until there is room: the biggest, then what is on once and soon, then the soonest. It goes by the ground between them, so it is the same wherever one looks. */
  private thin(now: number) {
    const out: { n: SceneNode; rank: number; once: number; start: number }[] = [];
    this.nodes.forEach((n, i) => {
      const e = this.extras.set.events[i], run = nextRun(e.runs, now), days = run ? nyDay(run[0]) - nyDay(now) : Infinity, d = n.data;
      d.birth = NEVER; d.scale = days <= 0 ? 1 : LATER; d.full = BIRTH[e.rank] + STANDS;
      if (run && days <= e.lead) out.push({ n, rank: e.rank, once: Number(days <= SOON && e.runs[e.runs.length - 1][1] - e.runs[0][0] <= 86400), start: Math.max(run[0], now) });
    });
    out.sort((a, b) => a.rank - b.rank || b.once - a.once || a.start - b.start || (a.n.data.id < b.n.data.id ? -1 : 1));
    out.forEach(({ n: { data: d }, rank }, i) => {
      let z = BIRTH[rank];
      const wide = (q: NodeData) => eventUnit(z, q.full) * q.scale * GIRTH, crowded = () => out.slice(0, i).some(({ n: { data: q } }) => q.birth <= z && Math.hypot(q.x - d.x, q.y - d.y) * TILE_PX * 2 ** z < 1.4 * (wide(q) + wide(d)) + 6);
      while (z > WIDEST && !crowded()) z -= 0.05;
      d.birth = Math.min(BIRTH[rank], z + 0.05);
    });
  }
  /** Where one hangs once all is still, from the foot to the knot, in its own size: its height on the screen, not over the ground, is what stays the same, so it leans away from the viewer, more the more one looks down. */
  private rest(n: SceneNode, unit: number, grown: number, cam: Camera): V3 {
    const { right, fwd2 } = cam.basis(), lie = Math.cos(cam.pitch), rise = Math.sin(cam.pitch), u = n.float![0] * grown, v = STRING * unit - n.float![1] * grown + n.lift, high = v * 0.8, away = (v - high * rise) / lie;
    return [(right[0] * u + fwd2[0] * away) / unit, (right[1] * u + fwd2[1] * away) / unit, high / unit];
  }
  /** Moves all that are out. Once a frame, before they `fly`. `unit`: how big one is; `at`: where a point is on the screen. True while one is on its way. */
  sway(cam: Camera, time: number, dt: number, wind: number, unit: (n: SceneNode) => number, at: (p: V3) => [number, number]): boolean {
    const { right, up } = cam.basis(), pulls: Pull[] = [];
    for (const n of this.nodes) {
      if (n.show <= 0.01) continue;
      const grown = smoothstep(0, 1, n.show), size = unit(n) * grown, [x, y] = cam.toWorld(n.data.x, n.data.y);
      if (size <= 0 || Math.abs(x) > cam.width * 1.5 || Math.abs(y) > cam.height * 2.5) continue;
      const rest = this.rest(n, size, grown, cam), land = cam.heightAt(x, y);
      pulls.push({ id: n.data.id, rest, unit: size, at: at([x, y, land].map((c, k) => c + rest[k] * size + up[k] * KNOT * GIRTH * size) as V3), x: n.data.x * 1e6, y: n.data.y * 1e6 });
    }
    return this.swaying.step(pulls, time, dt, wind, right, up, (cam.bearing * Math.PI) / 180, [cam.x, cam.y, cam.worldSize]);
  }
  /** One that is out: a balloon on a string over x, y (world px). `land`: px the ground is up there; `at`: where a point is on the screen. Returns its middle. */
  fly(n: SceneNode, x: number, y: number, full: number, land: number, cam: Camera, time: number, mark: number, at: (p: V3) => [number, number]): V3 | null {
    // (it comes by filling up as it rises)
    const b = this.swaying.get(n.data.id); if (!b) return null;
    const grown = smoothstep(0, 1, n.show), unit = full * grown, i = this.nodes.indexOf(n), { right, up, fwd2 } = cam.basis(), lie = Math.cos(cam.pitch), radius = GIRTH * unit, turn = (cam.bearing * Math.PI) / 180 - b.yaw;
    // taut, the string is all but straight; what it has to spare hangs in a bow, on the side the balloon comes from
    const chord = Math.hypot(...b.p), spare = Math.max(0, b.long - chord), across = b.v[0] * right[0] + b.v[1] * right[1], side = Math.abs(across) > 0.5 ? -Math.sign(across) : i % 2 ? 1 : -1, bow = Math.min(Math.sqrt(0.375 * spare * chord), 0.30 * chord) * side * Math.min(1, Math.abs(across) * 0.3 + 0.35) - clamp(across * 0.02, -0.05, 0.05) * chord + (i % 2 ? 0.012 : -0.012) * chord, line: [number, number][] = [];
    const along = (k: number): V3 => { const s = bow * unit * Math.sin(Math.PI * k ** 0.85), q = k * unit; return [x + b.p[0] * q + right[0] * s, y + b.p[1] * q + right[1] * s, land + b.p[2] * q]; };
    for (let k = 0; k < STRING_POINTS; k++) line.push(at(along(k / (STRING_POINTS - 1))));
    // it faces the eye, not just the way the map looks: at the side of the screen one would see past its title
    const knot = along(1), eye = cam.eye(), to = normalize([eye[0] - knot[0], eye[1] - knot[1], eye[2] - knot[2]]), sidle = normalize(cross(up, to));
    const lean = pose(sidle, cross(to, sidle), to, b.roll, turn, 0.32), mid = knot.map((q, k) => q + lean.up[k] * KNOT * radius) as V3, foot = at([x, y, land]);
    const text = this.extras.set.events[i].short ?? '', least = this.least[i] ??= ink(text);
    // (too small to read, it is blank)
    const want = radius < least - 0.5 ? 0 : 1, dt = clamp(time - (this.seen[i] ?? -9), 0, 9);
    this.seen[i] = time;
    const shown = (this.inks[i] = dt > 1 ? want : (this.inks[i] ?? want) + (want - (this.inks[i] ?? want)) * (1 - Math.exp(-dt * 7)));
    this.balloons.list.push({ id: n.data.id, text, mid, radius, ...lean, alpha: Math.min(1, grown * 1.6), mark, ink: shown, far: x * fwd2[0] + y * fwd2[1] - (this.scene.forced(n) ? 1e6 : 0), line, foot: { x: foot[0], y: foot[1], r: Math.max(Math.min(3, radius * 0.36), radius * 0.24), lie } });
    return mid;
  }
}
