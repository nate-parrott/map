// Flying tours: the little helicopters that wait over the water, and the flight itself. The helicopter leads, the map comes along
// behind it and then goes slowly round the place the stop is about. The words, the bar and the years are tours.ts's.
import type { Camera } from '../engine/camera.ts';
import { clamp, lerp, smoothstep } from '../engine/math.ts';
import type { Renderer } from '../engine/renderer.ts';
import { latToY, lonToX, metersPerWorld, TILE_PX } from '../shared/geo.ts';
import { heliUnit } from '../shared/style.ts';
import type { Stop, Tour } from '../shared/tours.ts';

const RAD = Math.PI / 180;
/** a tour's color, 0..1 */
const tint = (t: Tour | null) => { const n = parseInt((t?.tint ?? '#eadfc8').slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255) as [number, number, number]; };
/** how far over the view leans, degrees: on the way, and at a place */
const CRUISE = 46, THERE = 51;
/** degrees a second: the map going round a place, and the helicopter */
const ROUND = 3, LOOP = 15;
/** px a unit of the helicopter takes while it leads (it is 8 units long), and how high it flies */
const LEADS = 8.6, ALOFT = 74;
/** how far up a waiting one hovers, in its own units; closer in than this zoom they are gone */
const HOVER = 3.2, GONE = 14.7;
/** the farthest the map turns on one leg */
const TURN = 115;

/** the short way round, degrees */
const swing = (d: number) => ((d % 360) + 540) % 360 - 180;
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
type Point = [x: number, y: number];
export type View = { x: number; y: number; zoom: number; bearing: number; tilt: number };
type Leg = {
  from: { at: Point; zoom: number; bearing: number; pitch: number; sx: number; sy: number; heli: Point };
  /** the way it goes, degrees from north; how much the map turns; how far out it goes in the middle */
  way: number; turn: number; wide: number; ms: number;
};

export class Flight {
  /** 0..1 along the way; 1 at the place */
  part = 1;
  private leg: Leg | null = null;
  private goal: { stop: Stop; at: Point; next: Point | null } | null = null;
  /** ms at the place */
  private there = 0;
  /** the middle of what the bar leaves free; px that a tall place is moved down so its middle is there */
  private mid: Point = [0, 0]; private rise = 0;
  /** degrees a second the map is turning now, and which way it goes round here */
  private spin = 0; private hand = 1;
  /** the helicopter: where, how it is turned, how big, how high */
  private at: Point = [0, 0]; private yaw = 0; private unit = 0; private lift = 0; private out = false; private entry = 0;
  /** what the map was last set to; it isn't there any more once somebody has moved it */
  private left = '';
  /** the one that is flown now */
  tour: Tour | null = null;
  constructor(private cam: Camera, private calm: boolean) {}
  get flying() { return this.part < 1; }

  // ----------------------------------------------------------------- the way
  /** Sets off to a stop from wherever the map is now. `mid`: the middle of what can be seen of the map. `parked`: where its helicopter waits. */
  to(stop: Stop, next: Stop | undefined, mid: Point, parked: Point, cut: boolean) {
    const { cam } = this, at: Point = [lonToX(stop.at[1]), latToY(stop.at[0])], size = Math.hypot(cam.width, cam.height);
    this.goal = { stop, at, next: next ? [lonToX(next.at[1]), latToY(next.at[0])] : null };
    const sx = mid[0], sy = mid[1] + (this.leg ? this.rise : 0), here = cam.toMercator(sx, sy), dx = at[0] - here[0], dy = here[1] - at[1], far = Math.hypot(dx, dy);
    if (!this.out) {
      // it comes from where it waits, or from behind if that is nowhere near
      const [px, py] = cam.toWorld(...parked), b = cam.bearing * RAD, back = cam.height * 0.75 / cam.worldSize;
      this.at = Math.hypot(px, py) < size * 0.8 ? [...parked] : [here[0] - Math.sin(b) * back, here[1] + Math.cos(b) * back];
      this.unit = heliUnit(cam.zoom); this.lift = HOVER * this.unit; this.yaw = Math.PI / 2 - b;
      this.out = true;
    }
    const way = far > 1e-9 ? Math.atan2(dx, dy) / RAD : cam.bearing, near = Math.min(cam.zoom, stop.zoom);
    // so far out that the way there is a few screens at most
    const wide = clamp(Math.log2((size * 2) / Math.max(1e-9, far * TILE_PX)), 12.7, Math.max(12.7, near)), px = far * TILE_PX * 2 ** wide;
    const turn = stop.face !== undefined ? swing(stop.face - cam.bearing) : clamp(swing(way - cam.bearing), -TURN, TURN) * smoothstep(0.25, 0.9, (far * TILE_PX * 2 ** stop.zoom) / size);
    this.leg = { from: { at: here, zoom: cam.zoom, bearing: cam.bearing, pitch: cam.pitch / RAD, sx, sy, heli: [...this.at] }, way, turn, wide, ms: clamp(2800 + (px / size) * 1500 + Math.abs(cam.zoom - stop.zoom) * 450, 3800, 9500) };
    this.mid = mid; this.there = 0;
    this.part = cut || this.calm ? 1 : 0;
    // on it goes round towards the next one
    const on = this.goal.next, arrive = cam.bearing + turn;
    this.hand = on ? Math.sign(swing(Math.atan2(on[0] - at[0], at[1] - on[1]) / RAD - arrive)) || 1 : 1;
    this.entry = way - 90;
    if (this.part === 1) { this.rise = 0; this.leg.turn = 0; this.leg.from.bearing = stop.face ?? 0; this.pose(null, 1e3); this.steer(1e3, 0); }
  }
  /** Over, where the map is now. The helicopter goes; the ones that wait come back by themselves. */
  stop() { this.goal = this.leg = null; this.part = 1; this.spin = 0; this.cam.bearing = swing(this.cam.bearing); }
  /** Has somebody moved the map since the last frame of the flight? */
  get strayed() { return this.left !== this.stands(); }
  private stands() { const c = this.cam; return `${c.x},${c.y},${c.zoom},${c.bearing},${c.width},${c.height}`; }

  /** What the map will show in the middle of the way, and at the end of it: the tiles for that are asked for early. */
  ahead(stop: Stop): View[] {
    const c = this.cam, at: Point = [lonToX(stop.at[1]), latToY(stop.at[0])], far = Math.hypot(at[0] - c.x, at[1] - c.y), way = Math.atan2(at[0] - c.x, c.y - at[1]) / RAD;
    const wide = clamp(Math.log2((Math.hypot(c.width, c.height) * 2) / Math.max(1e-9, far * TILE_PX)), 12.7, stop.zoom), b = stop.face ?? c.bearing + clamp(swing(way - c.bearing), -TURN, TURN);
    const view = (x: number, y: number, zoom: number, pitch: number): View => ({ x, y, zoom, bearing: b, tilt: pitch - this.lean(zoom, x, y) });
    return [view((at[0] + c.x) / 2, (at[1] + c.y) / 2, wide, CRUISE), view(at[0], at[1], stop.zoom, THERE)];
  }
  private lean(zoom: number, x: number, y: number) { const { cam } = this, t = cam.tilt; cam.tilt = 0; const p = cam.leaning(zoom, x, y) / RAD; cam.tilt = t; return p; }

  // --------------------------------------------------------------- each frame
  /** Once a frame. `held`: nothing moves but the helicopter's rotor. `pace`: 0..1, slower while something is still loading. */
  step(dt: number, held: boolean, pace: number, r: Renderer) {
    if (!this.goal || !this.leg) return;
    if (!held) {
      if (this.part < 1) { this.part = Math.min(1, this.part + (dt / this.leg.ms) * pace); } else this.there += dt;
      if (!this.calm || this.strayed) this.pose(r, dt);
    }
    this.steer(held ? 0 : dt, dt);
  }
  /** Sets the map. */
  private pose(r: Renderer | null, dt: number) {
    const { cam, goal, leg, part: u } = this, { from } = leg!, { stop, at } = goal!, e = ease(u);
    // (away from a place it stops going round, and it starts again as it gets there)
    this.spin += ((this.calm ? 0 : ROUND * this.hand * smoothstep(0.85, 1, u)) - this.spin) * (1 - Math.exp(-dt / 900));
    from.bearing += (this.spin * dt) / 1000;
    const base = lerp(from.zoom, stop.zoom, e), wide = smoothstep(0, 0.42, u) * (1 - smoothstep(0.52, 1, u)), zoom = lerp(base, Math.min(base, leg!.wide), wide);
    const bearing = from.bearing + leg!.turn * smoothstep(0, 0.6, u), pitch = lerp(from.pitch, lerp(CRUISE, THERE, smoothstep(0.5, 1, u)), smoothstep(0, 0.5, u));
    const n = stop.place && r ? r.scene.byId.get(stop.place) : undefined, tall = n ? n.data.height * r!.scene.unit(n, zoom, metersPerWorld(n.data.y)) : 0;
    this.tall = n ? { up: tall, wide: n.data.radius * r!.scene.unit(n, zoom, metersPerWorld(n.data.y)) } : { up: 60, wide: 40 };
    this.rise += (Math.min(this.mid[1] * 0.5, (tall * Math.sin(pitch * RAD)) / 2) - this.rise) * (1 - Math.exp(-dt / 500));
    const x = lerp(from.at[0], at[0], e), y = lerp(from.at[1], at[1], e);
    cam.zoom = zoom; cam.bearing = bearing; cam.tilt = pitch - this.lean(zoom, x, y);
    [cam.x, cam.y] = cam.centerFor([x, y], zoom, lerp(from.sx, this.mid[0], e), lerp(from.sy, this.mid[1] + this.rise, e));
    cam.clampCenter();
    this.focus = [x, y];
    this.left = this.stands();
  }
  private focus: Point = [0, 0]; private tall = { up: 60, wide: 40 };
  /** Moves the helicopter: ahead of the map, then in circles round the place. */
  private steer(dt: number, real: number) {
    const { leg, part: u, cam } = this;
    if (!leg) return;
    const ws = cam.worldSize, w = leg.way * RAD, lead = Math.min(cam.width, cam.height) * 0.2, [fx, fy] = this.focus, [gx, gy] = this.goal!.at;
    if (dt) {
      const a = (this.entry + (LOOP * (this.there - (1 - u) * leg.ms * 0.5)) / 1000) * RAD, R = clamp(this.tall.wide + 34, 60, Math.min(cam.width, cam.height) * 0.36);
      const round: Point = [gx + (Math.sin(a) * R) / ws, gy - (Math.cos(a) * R) / ws], ahead: Point = [fx + (Math.sin(w) * lead) / ws, fy - (Math.cos(w) * lead) / ws];
      const off = smoothstep(0, 0.34, u), on = smoothstep(0.55, 1, u), mix = (i: 0 | 1) => lerp(lerp(leg.from.heli[i], ahead[i], off), round[i], on);
      const [x, y] = [mix(0), mix(1)], vx = (x - this.at[0]) * ws, vy = (this.at[1] - y) * ws, k = 1 - Math.exp(-dt / 320);
      if (Math.hypot(vx, vy) > dt * 0.004) this.yaw += swing((Math.atan2(vy, vx) - this.yaw) / RAD) * RAD * k;
      this.at = [x, y];
      const high = lerp(ALOFT, clamp(this.tall.up * 0.9, 66, cam.height * 0.26), on);
      this.lift += (high - this.lift) * (1 - Math.exp(-dt / 700));
    }
    this.unit += (LEADS - this.unit) * (1 - Math.exp(-real / 500));
  }

  // ------------------------------------------------------------ helicopters
  private lent = new WeakSet<Renderer>();
  /** Has a year's map draw the helicopters: the one that leads, and on today's the ones that wait. `current`: is this the map one is on? */
  lend(r: Renderer, waiting: () => Tour[], current: () => Renderer) {
    if (this.lent.has(r) || !r.adopted) return;
    this.lent.add(r);
    const body = r.scene.modelIndex('helicopter'), rotor = r.scene.modelIndex('helicopter-rotor'), whirl = r.scene.modelIndex('helicopter-whirl');
    r.guests.push((cam, put, near) => {
      if (current() !== r) return;
      const t = r.env.time;
      const draw = (q: Tour | null, x: number, y: number, yaw: number, unit: number, lift: number, turns: number, mark = 0, leads = false) => {
        if (!near(x, y, lift + unit * 9)) return;
        const o = { lift, airborne: true, mark, tint: tint(q), stays: leads };
        put(body, x, y, yaw, unit, o); put(rotor, x, y, yaw + turns, unit, { ...o, shadow: false }); put(whirl, x, y, yaw, unit, { ...o, shadow: false });
      };
      if (this.goal) draw(this.tour, ...cam.toWorld(...this.at), this.yaw, this.unit, this.lift + Math.sin(t * 1.3) * 2.2, t * 11, 0, true);
      waiting().forEach((q, i) => {
        const n = r.scene.byId.get(`tour-${q.id}`);
        if (!n) return;
        if (q.wide) {
          const near = smoothstep(12.1, 12.8, cam.zoom), l = n.labels![0];
          n.data.x = l.x = lonToX(lerp(q.wide[1], q.fly![1], near)); n.data.y = l.y = latToY(lerp(q.wide[0], q.fly![0], near));
        }
        if (n.show <= 0.01) return;
        const [x, y] = cam.toWorld(n.data.x, n.data.y), u = r.scene.unit(n, cam.zoom, 1) * n.show, p = i * 2.1;
        // (a slow, small drift: it hovers)
        draw(q, x + Math.sin(t * 0.23 + p) * u * 0.5, y + Math.cos(t * 0.31 + p) * u * 0.35, (i % 2 ? 0.45 : 2.75) + Math.sin(t * 0.17 + p) * 0.16, u, (HOVER + Math.sin(t * 0.7 + p) * 0.18) * u + n.lift, t * 9 + p, n.selected ? 0.1 : n.matched || n.hovered ? 0.08 : 0);
      });
    });
  }
  /** Puts a tour's helicopter among the places of the map, so it has a label, can be tapped and is found. */
  park(r: Renderer, t: Tour, sub: string) {
    // (a browser may still have an older extras pack, without helicopters)
    if (r.scene.modelIndex('helicopter') < 0) return;
    const [lat, lon] = t.fly!, n = r.scene.add(`tour-${t.id}`, t.title, 'helicopter', lonToX(lon), latToY(lat), { kind: 'tour', birth: t.from ?? 0, away: [GONE, 99], rank: 1, scale: 1, flies: HOVER });
    n.temporary = false; n.drawn = false;
    n.data.height += HOVER; n.data.radius = 3.4;
    n.tour = { sub, words: `flying tour helicopter ${t.line} ${t.words ?? ''}`, at: [lonToX(lon), latToY(lat)] };
    n.labels = [{ text: t.title, x: n.data.x, y: n.data.y, kind: 'tour', min: t.from ?? 0, max: GONE - 0.2, rank: 0 }];
  }
}
