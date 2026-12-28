// How balloons move: each is pulled up and held by its string. What the layout and the camera ask for is only where the pull goes; the balloon gets there
// in its own time, swings past a little, and bumps into its neighbours. All in units of the balloon's own size, about its string's foot, so a zoom isn't a push.
import { GIRTH } from './room.ts';
import { clamp, type Vec3 } from './math.ts';

/** what one frame asks of a balloon. `rest`: from the foot to the knot, once all is still. `at`: px on the screen, of its middle if it were at rest */
export type Pull = { id: string; rest: Vec3; unit: number; at: [number, number]; x: number; y: number };
/** `p`: from the foot to the knot, `v` a second; `yaw`: rad, the way it faces, by the compass; `roll`: rad, how it leans on the screen */
export type Sway = { p: Vec3; v: Vec3; yaw: number; spin: number; roll: number; tip: number; long: number; seen: number };

const STEP = 1 / 120;
/** a balloon on its string swings this fast (rad/s) and loses this much of it; how it turns and leans; and how stiff two are that touch */
const SWING = 3.7, DRAG = 2 * 0.40 * SWING, TURN = 4.2, LEAN = 6, TOUCH = 15, LOST = 5;
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export class Swaying {
  private all = new Map<string, Sway>();
  private owed = 0; private clock = -1; private frame = 0; private was: [number, number] | null = null;
  get(id: string) { return this.all.get(id)!; }
  /** Moves them on to `time` (s). `right`, `up`: the screen's; `bearing`: rad; `spot`: the middle of the map and px to the world. True while one is on its way, and not just stirring. */
  step(pulls: Pull[], time: number, dt: number, wind: number, right: Vec3, up: Vec3, bearing: number, spot: [number, number, number]): boolean {
    // (the city's clock stands still for those who would rather not see things move)
    const calm = time === this.clock, last = this.was; this.clock = time; this.frame++;
    this.was = [spot[0], spot[1]];
    const s = dt / 1000, list: { q: Pull; b: Sway; sx: number; sy: number }[] = [];
    for (const q of pulls) {
      let b = this.all.get(q.id); const long = Math.hypot(...q.rest);
      // let go of at the ground when it first comes out; one that was only out of sight has long since settled
      if (!b || b.seen !== this.frame - 1 || calm) { const k = b || calm ? 1 : 0.45; this.all.set(q.id, (b = { p: q.rest.map((c) => c * k) as Vec3, v: [0, 0, 0], yaw: bearing, spin: 0, roll: 0, tip: 0, long, seen: 0 })); }
      b.seen = this.frame; b.long = long;
      while (b.yaw - bearing > Math.PI) b.yaw -= 2 * Math.PI;
      while (bearing - b.yaw > Math.PI) b.yaw += 2 * Math.PI;
      list.push({ q, b, sx: 0, sy: 0 });
    }
    if (calm || !list.length) { this.owed = 0; return false; }
    // dragging the map drags them through the air
    const tow: Vec3 = last && s > 0 ? [((spot[0] - last[0]) * spot[2]) / s, (-(spot[1] - last[1]) * spot[2]) / s, 0] : [0, 0, 0], fast = Math.hypot(...tow);
    this.owed = Math.min(this.owed + s, 0.06);
    while (this.owed >= STEP) {
      this.owed -= STEP;
      for (const e of list) { const { q, b } = e, d: Vec3 = [b.p[0] - q.rest[0], b.p[1] - q.rest[1], b.p[2] - q.rest[2]]; e.sx = q.at[0] + dot(d, right) * q.unit; e.sy = q.at[1] - dot(d, up) * q.unit; }
      // those that touch on the screen push each other off, a bit softly
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], c = list[j], reach = (a.q.unit + c.q.unit) * GIRTH * 1.03;
        let x = c.sx - a.sx, y = c.sy - a.sy; const far = Math.hypot(x, y);
        if (far >= reach) continue;
        if (far < 1) { x = 1; y = 0; } else { x /= far; y /= far; }
        const meet = ((dot(c.b.v, right) * x - dot(c.b.v, up) * y) * c.q.unit - (dot(a.b.v, right) * x - dot(a.b.v, up) * y) * a.q.unit), push = Math.max(0, (reach - far) * TOUCH * TOUCH - meet * LOST) * 0.5 * STEP;
        for (const [e, sign] of [[a, -1], [c, 1]] as const) { const k = (sign * push) / e.q.unit; for (let n = 0; n < 3; n++) e.b.v[n] += (right[n] * x - up[n] * y) * k; e.b.tip += sign * x * push * 0.012 / e.q.unit; }
      }
      for (const { q, b } of list) {
        const { rest } = q, lift = SWING * SWING, long = b.long, t = time + q.x * 0.004;
        // gusts come across town, so neighbours sway together, only not quite
        const gust = (0.35 + wind) * long * lift * (0.030 * Math.sin(t * 0.9 + q.y * 0.003) + 0.018 * Math.sin(t * 2.1 + q.y * 0.007)), pull = fast > 1 ? -Math.min(0.055 * DRAG * (fast / q.unit), 0.30 * lift * long) / fast : 0;
        for (let k = 0; k < 3; k++) {
          b.v[k] += (rest[k] * lift + right[k] * gust + tow[k] * pull - b.v[k] * DRAG) * STEP;
          b.p[k] += b.v[k] * STEP;
        }
        // a string doesn't stretch: at its end it stops the balloon, with a small tug back
        const out = Math.hypot(...b.p);
        if (out > long) { const n = b.p.map((c) => c / out) as Vec3, away = dot(b.v, n); for (let k = 0; k < 3; k++) { b.p[k] = n[k] * long; if (away > 0) b.v[k] -= n[k] * away * 1.15; } }
        b.spin += ((bearing + 0.06 * Math.sin(t * 0.41) - b.yaw) * TURN * TURN - b.spin * 2 * 0.42 * TURN) * STEP;
        b.yaw = clamp(b.yaw + b.spin * STEP, bearing - 0.75, bearing + 0.75);
        // it leans with its string, and back from where it is going
        const across = dot(b.p, right), lean = 0.40 * Math.atan2(across, Math.max(dot(b.p, up), long * 0.3)) - clamp(dot(b.v, right) * 0.010, -0.25, 0.25);
        b.tip += ((lean - b.roll) * LEAN * LEAN - b.tip * 2 * 0.4 * LEAN) * STEP;
        b.roll += b.tip * STEP;
      }
    }
    return list.some(({ q, b }) => Math.hypot(...b.v) * q.unit > 7 || Math.abs(b.spin) > 0.12 || Math.abs(b.tip) > 0.15);
  }
}
