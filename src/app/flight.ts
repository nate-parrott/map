// Flying tours: the little helicopters that wait over the water, and the flight itself. The map goes up to one, one climbs in, and from
// the pilot's seat one flies to each stop and slowly round it. The words, the dashboard's instruments and the years are tours.ts's.
import type { CabinView } from '../engine/cabin.ts';
import { type Camera, FOV, LOW, project } from '../engine/camera.ts';
import { nightness } from '../engine/env.ts';
import { clamp, lerp, smoothstep } from '../engine/math.ts';
import type { Renderer } from '../engine/renderer.ts';
import { latToY, lonToX, metersPerWorld, TILE_PX } from '../shared/geo.ts';
import { eventUnit } from '../shared/style.ts';
import type { Stop, Tour } from '../shared/tours.ts';

const RAD = Math.PI / 180;
/** the light it has of its own at night: over dark water it would be lost */
const LAMP: [number, number, number] = [1, 0.84, 0.45];
/** how far over the view leans, degrees: on the way, and at a place */
const CRUISE = 62, THERE = 57;
/** from the pilot's seat one sees wider, and lower */
const WIDE = 34 * RAD, LOWEST = 66;
/** ms: the map goes up to the waiting helicopter; one gets in, or out; the seat just appears, if there is none near; the helicopter goes off again */
const CLIMB = 1500, SEAT = 1250, APPEAR = 600, AWAY = 650;
/** how much of the climb is over when the cabin starts to open; the size of the cabin then */
const OPENS = 0.66, SMALL = 0.2;
/** how far up the middle of its body is, in its own units */
const MIDDLE = 2.5;
/** the most it banks, degrees */
const BANK = 5;
/** degrees a second: the map going round a place */
const ROUND = 3;
/** how far up a waiting one hovers, in its own units; closer in than this zoom they are gone */
const HOVER = 3.2, GONE = 14.7, BIG = 1.3;
/** the farthest the map turns on one leg */
const TURN = 115;

/** the short way round, degrees */
const swing = (d: number) => ((d % 360) + 540) % 360 - 180;
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
type Point = [x: number, y: number];
export type View = { x: number; y: number; zoom: number; bearing: number; tilt: number };
type Leg = {
  from: { at: Point; zoom: number; bearing: number; pitch: number; sx: number; sy: number };
  /** the way it goes, degrees from north; how much the map turns; how far out it goes in the middle */
  way: number; turn: number; wide: number; ms: number;
};

/** the cabin itself: the clay of the page's own panels, by day and by night, linear */
const DAY = [0.86, 0.76, 0.58], NIGHT = [0.040, 0.050, 0.098];
const clay = (r: Renderer) => DAY.map((c, k) => lerp(c, NIGHT[k], nightness(r.env))) as [number, number, number];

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
  /** the helicopter, seen from outside on the way in and out: where, how it is turned, how big, how high */
  private at: Point = [0, 0]; private yaw = 0; private unit = 0; private lift = 0;
  /** one is on board, or getting there */
  private out = false;
  /** the way to it: ms so far, where from, and what comes after */
  private climb: { t: number; from: { at: Point; zoom: number; pitch: number; yaw: number; unit: number; sx: number; sy: number }; then: () => void } | null = null;
  /** 0..1: how far in one is; whether through its back, or the seat just appears; how far the view has widened; ms since one got out */
  private seat = 0; private through = false; private wide = 0; private off = AWAY;
  /** the bank now, and the cabin a little behind it; its nudge, px */
  private bank = 0; private late = 0; private nudge = 0;
  /** half the dashboard's width, its height and the sill's, px; the tour's color, linear: its trim */
  dash: [number, number, number] = [0, 0, 0]; trim: [number, number, number] = [0.6, 0.4, 0.3];
  /** what the map was last set to; it isn't there any more once somebody has moved it */
  private left = '';
  constructor(private cam: Camera, private calm: boolean) {}
  get flying() { return this.part < 1; }
  /** One sits in it: the dashboard can be read. */
  get seated() { return this.out && this.seat > 0.9; }
  /** The helicopter is large in the view, on the way in or out. */
  get passing() { return this.through && (this.climb ? this.climb.t > CLIMB * 0.45 : this.out ? this.seat < 0.8 : this.seat > 0 && this.seat < 0.9); }
  /** Getting out, or it is still going off. */
  get leaving() { return !this.out && (this.seat > 0 || this.off < AWAY || this.wide > 0); }

  // ----------------------------------------------------------------- the way
  /** Sets off to a stop from wherever the map is now. `mid`: the middle of what can be seen of the map. `parked`: where its helicopter waits, `reach`: how big it is there, px a unit (0: it isn't). */
  to(stop: Stop, next: Stop | undefined, mid: Point, parked: Point, reach: number, cut: boolean) {
    const { cam } = this, at: Point = [lonToX(stop.at[1]), latToY(stop.at[0])], size = Math.hypot(cam.width, cam.height);
    this.goal = { stop, at, next: next ? [lonToX(next.at[1]), latToY(next.at[0])] : null };
    const sx = mid[0], sy = mid[1] + (this.leg ? this.rise : 0), here = cam.toMercator(sx, sy), dx = at[0] - here[0], dy = here[1] - at[1], far = Math.hypot(dx, dy);
    if (!this.out) {
      this.out = true; cam.low = LOWEST; this.off = AWAY; this.bank = this.late = this.nudge = 0;
      const [px, py] = cam.toWorld(...parked);
      if (cut || this.calm) { this.through = false; if (this.calm) this.seat = this.wide = 1; }
      else if (reach && Math.hypot(px, py) < size * 0.8) {
        this.through = true; this.seat = 0; this.at = [...parked];
        const yaw = Math.PI / 2 - cam.bearing * RAD, [sx, sy] = project(cam.viewProj(false), px, py, 0, cam.width, cam.height);
        this.yaw = yaw + swing(((this.parkedYaw ?? yaw) - yaw) / RAD) * RAD;
        this.climb = { t: 0, from: { at: [...parked], zoom: cam.zoom, pitch: cam.pitch / RAD, yaw: this.yaw, unit: reach, sx, sy }, then: () => {} };
      } else { this.through = false; this.seat = 0; }
    }
    if (this.climb) { this.climb.then = () => this.to(stop, next, this.mid, parked, 0, false); this.mid = mid; this.part = 0; return; }
    const way = far > 1e-9 ? Math.atan2(dx, dy) / RAD : cam.bearing, near = Math.min(cam.zoom, stop.zoom);
    // so far out that the way there is a few screens at most
    const wide = clamp(Math.log2((size * 2) / Math.max(1e-9, far * TILE_PX)), 12.7, Math.max(12.7, near)), px = far * TILE_PX * 2 ** wide;
    const turn = stop.face !== undefined ? swing(stop.face - cam.bearing) : clamp(swing(way - cam.bearing), -TURN, TURN) * smoothstep(0.25, 0.9, (far * TILE_PX * 2 ** stop.zoom) / size);
    this.leg = { from: { at: here, zoom: cam.zoom, bearing: cam.bearing, pitch: cam.pitch / RAD, sx, sy }, way, turn, wide, ms: clamp(2800 + (px / size) * 1500 + Math.abs(cam.zoom - stop.zoom) * 450, 3800, 9500) };
    this.mid = mid; this.there = 0;
    this.part = cut || this.calm ? 1 : 0;
    // on it goes round towards the next one
    const on = this.goal.next, arrive = cam.bearing + turn;
    this.hand = on ? Math.sign(swing(Math.atan2(on[0] - at[0], at[1] - on[1]) / RAD - arrive)) || 1 : 1;
    if (this.part === 1) { this.rise = 0; this.leg.turn = 0; this.leg.from.bearing = stop.face ?? 0; this.pose(null, 1e3); }
  }
  /** Over, where the map is now: one gets out, and the helicopter goes. */
  stop() {
    const { cam } = this;
    this.goal = this.leg = this.climb = null; this.part = 1; this.spin = 0; cam.bearing = swing(cam.bearing);
    if (this.out && !this.calm && this.seat > 0) { this.through = true; this.off = 0; }
    this.out = false;
    if (this.calm) { this.seat = this.wide = this.bank = 0; this.off = AWAY; cam.fov = FOV; cam.low = LOW; cam.roll = 0; }
  }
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
  /** Once a frame. `held`: nothing moves. `pace`: 0..1, slower while something is still loading. */
  step(dt: number, held: boolean, pace: number, r: Renderer) {
    const { cam, climb } = this;
    this.aboard(dt, held);
    if (climb) {
      climb.t += dt;
      const u = Math.min(1, climb.t / CLIMB), e = ease(u), { from } = climb, big = Math.min(cam.width, cam.height) * 0.075;
      this.unit = from.unit * (big / from.unit) ** (u * u * (3 - 2 * u)); this.lift = HOVER * Math.min(this.unit, 14);
      this.yaw = lerp(from.yaw, Math.PI / 2 - cam.bearing * RAD, smoothstep(0, 0.7, u));
      if (!held) {
        const zoom = lerp(from.zoom, clamp(from.zoom + 0.9, 12.4, 14.4), e), pitch = lerp(from.pitch, 54, e);
        cam.zoom = zoom; cam.tilt = pitch - this.lean(zoom, ...from.at);
        // (its middle comes to the middle, not its shadow)
        [cam.x, cam.y] = cam.centerFor(from.at, zoom, lerp(from.sx, this.mid[0], e), lerp(from.sy, this.mid[1] + (this.lift + this.unit * MIDDLE) * Math.sin(cam.pitch), e));
        cam.clampCenter();
        this.left = this.stands();
      }
      if (u >= 1) { this.climb = null; climb.then(); }
      return;
    }
    if (!this.goal || !this.leg) return;
    if (!held) {
      if (this.part < 1) { this.part = Math.min(1, this.part + (dt / this.leg.ms) * pace); } else this.there += dt;
      if (!this.calm || this.strayed) this.pose(r, dt);
    }
  }
  /** Getting in and out of the cabin, and how it hangs in the air. */
  private aboard(dt: number, held: boolean) {
    const { cam, calm } = this;
    if (calm) return;
    const turned = this.wide > 0 ? swing(cam.bearing - this.faced) / Math.max(dt, 1) * 1000 : 0;
    this.faced = cam.bearing;
    if (this.out) {
      if (!this.climb || this.climb.t > CLIMB * OPENS) this.seat = Math.min(1, this.seat + dt / (this.through ? SEAT : APPEAR));
      this.wide = Math.min(1, this.wide + dt / (this.through ? CLIMB : APPEAR * 1.6));
    } else {
      this.seat = Math.max(0, this.seat - dt / 620); this.wide = Math.max(0, this.wide - dt / 900);
      if (!this.seat) this.off = Math.min(AWAY, this.off + dt);
    }
    const t = (this.airy += held ? 0 : dt) / 1000, w = smoothstep(0, 1, this.wide);
    if (!held || !this.out) this.bank += ((this.out ? clamp(turned * 0.13, -BANK, BANK) + Math.sin(t * 0.61) * 0.28 : 0) - this.bank) * (1 - Math.exp(-dt / 650));
    this.late += (this.bank - this.late) * (1 - Math.exp(-dt / 420));
    this.nudge += (clamp(-turned * 0.35, -9, 9) - this.nudge) * (1 - Math.exp(-dt / 380));
    // (a tall window sees as much more, up and down, already)
    cam.fov = lerp(FOV, WIDE, w); cam.roll = this.bank * RAD * w;
    if (!this.out && cam.low > LOW && cam.pitch / RAD <= LOW) cam.low = LOW;
  }
  private faced = 0; private airy = 0;
  /** Out of it: the last frames. True while there are more. */
  after(dt: number): boolean {
    if (!this.leaving) { if (this.cam.low !== LOW && this.cam.pitch / RAD <= LOW) this.cam.low = LOW; return false; }
    this.aboard(dt, false);
    const { cam } = this, u = this.off / AWAY, big = Math.min(cam.width, cam.height) * 0.075;
    // up and away, getting smaller
    this.yaw = Math.PI / 2 - cam.bearing * RAD;
    this.at = cam.toMercator(cam.width / 2, cam.height * lerp(0.56, 0.5, u)); this.unit = big * (1 - u) ** 1.6; this.lift = HOVER * 14 + cam.height * 0.34 * u * u;
    return true;
  }
  /** The middle of the helicopter on the screen. */
  private sits(): Point {
    const { cam } = this, [x, y] = cam.toWorld(...this.at), p = project(cam.viewProj(false), x, y, this.lift + this.unit * MIDDLE, cam.width, cam.height);
    return [p[0], p[1]];
  }
  /** How the cabin stands in this frame; null: one is outside. */
  cabin(r: Renderer): CabinView | null {
    const { cam, seat, through } = this;
    if (seat <= 0) return null;
    const u = through ? ease(seat) : 1, [ax, ay] = u < 1 ? this.sits() : [0, 0], t = this.airy / 1000, sway = this.calm ? 0 : 1;
    return {
      x: lerp(ax, cam.width / 2, smoothstep(0.5, 0.95, u)) + this.nudge, y: lerp(ay, cam.height / 2, smoothstep(0.5, 0.95, u)) + Math.sin(t * 0.9) * 1.6 * sway, w: cam.width, h: cam.height,
      size: SMALL ** (1 - u), turn: (this.late - this.bank) * RAD * 0.8 * sway, alpha: through ? smoothstep(0.36, 0.56, SMALL ** (1 - u)) : smoothstep(0, 1, seat), shut: through ? 1 - smoothstep(0.56, 0.96, SMALL ** (1 - u)) : 0,
      tint: this.trim, clay: clay(r), rotor: this.calm ? 0.1 : (this.airy / 1000 * 1.9) % 1, dash: this.dash, wide: cam.width > 640,
    };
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
    this.rise += (Math.min(this.mid[1] * 0.5, (tall * Math.sin(pitch * RAD)) / 2) - this.rise) * (1 - Math.exp(-dt / 500));
    const x = lerp(from.at[0], at[0], e), y = lerp(from.at[1], at[1], e);
    cam.zoom = zoom; cam.bearing = bearing; cam.tilt = pitch - this.lean(zoom, x, y);
    [cam.x, cam.y] = cam.centerFor([x, y], zoom, lerp(from.sx, this.mid[0], e), lerp(from.sy, this.mid[1] + this.rise, e));
    cam.clampCenter();
    this.left = this.stands();
  }

  // ------------------------------------------------------------ helicopters
  /** how the one that is being got into was turned while it waited */
  parkedYaw?: number;
  private lent = new WeakSet<Renderer>();
  /** Has a year's map draw the helicopters: the one that one gets into, and on today's the ones that wait. `current`: is this the map one is on? */
  lend(r: Renderer, waiting: () => Tour[], current: () => Renderer) {
    if (this.lent.has(r) || !r.adopted) return;
    this.lent.add(r);
    const body = r.scene.modelIndex('helicopter'), night = r.scene.modelIndex('helicopter-night'), rotor = r.scene.modelIndex('helicopter-rotor');
    r.guests.push((cam, put, near) => {
      if (current() !== r) return;
      const t = r.env.time, dark = nightness(r.env);
      const draw = (x: number, y: number, yaw: number, unit: number, lift: number, turns: number, mark = 0, leads = false, hull = true) => {
        if (!near(x, y, lift + unit * 9)) return;
        const o = { lift, airborne: true, mark, tint: LAMP, stays: leads };
        if (hull) put(dark > 0.5 ? night : body, x, y, yaw, unit, { ...o, mark: Math.max(mark, dark * 0.5) });
        put(rotor, x, y, yaw + turns, unit, { ...o, shadow: false });
      };
      if ((this.climb || this.leaving || (this.through && this.seat < 0.85)) && this.unit > 0.01) {
        // (its body grows until the cabin takes over; the blades go on over it until they are past the edge of the screen)
        const k = this.seat > 0 ? SMALL ** -ease(this.seat) : 1;
        draw(...cam.toWorld(...this.at), this.yaw, this.unit * k, this.lift - this.unit * (k - 1) * MIDDLE, t * 11, 0, true, k * SMALL < 0.56);
      }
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
        draw(x + Math.sin(t * 0.23 + p) * u * 0.5, y + Math.cos(t * 0.31 + p) * u * 0.35, (i % 2 ? 0.45 : 2.75) + Math.sin(t * 0.17 + p) * 0.16, u, (HOVER + Math.sin(t * 0.7 + p) * 0.18) * u + n.lift, t * 5.5 + p, n.selected ? 0.1 : n.matched || n.hovered ? 0.08 : 0);
      });
    });
  }
  /** Puts a tour's helicopter among the places of the map, so it has a label, can be tapped and is found. */
  park(r: Renderer, t: Tour, sub: string) {
    // (a browser may still have an older extras pack, without helicopters)
    if (r.scene.modelIndex('helicopter') < 0) return;
    const [lat, lon] = t.fly!, n = r.scene.add(`tour-${t.id}`, t.title, 'helicopter', lonToX(lon), latToY(lat), { kind: 'tour', birth: t.from ?? 0, away: [GONE, 99], rank: 1, scale: BIG });
    n.temporary = false; n.drawn = false;
    n.data.height += HOVER; n.data.radius = 3.4;
    n.tour = { sub, words: `flying tour helicopter ${t.line} ${t.words ?? ''}`, at: [lonToX(lon), latToY(lat)] };
    n.labels = [{ text: t.title, x: n.data.x, y: n.data.y, kind: 'tour', min: t.from ?? 0, max: GONE - 0.2, rank: 0 }];
  }
}
