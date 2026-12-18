// How trains move and make room. The feed changes its mind every few seconds; here that becomes a
// train running a little faster or slower, never a jump and hardly ever a halt. Trains that would
// run through each other lean apart, car by car; where there is no room for that, one makes way.
import type { Trip, TransitNet, TripStop } from './transit.ts';

/** `v`: stops per second */
type Pace = { stops: TripStop[]; at: number; v: number; now: number };
export class Pacer {
  private known = new Map<string, Pace>();
  constructor(private net: TransitNet) {}
  /** Progress to draw a trip at (see TransitNet.progress). */
  step(trip: Trip, now: number): number | null {
    const target = this.net.progress(trip, now);
    if (target === null) { this.known.delete(trip.id); return null; }
    let p = this.known.get(trip.id);
    if (p && p.stops !== trip.stops) {
      // new predictions: find the same place among the new stops
      const i = Math.max(0, Math.min(p.stops.length - 1, Math.floor(p.at) + 1)), j = trip.stops.findIndex((s) => s.id === p!.stops[i].id);
      if (j < 0) p = undefined; else { p.at += j - i; p.stops = trip.stops; }
    }
    // first seen, nobody was looking for a while, or so far behind that it would never catch up
    if (!p || now - p.now > 5 || target - p.at > 3) { p = { stops: trip.stops, at: target, v: this.speed(trip, target, now), now }; this.known.set(trip.id, p); return target; }
    const dt = Math.max(0, now - p.now);
    p.now = now;
    p.v += (this.speed(trip, p.at, now) - p.v) * (1 - Math.exp(-dt / 1.5));
    p.at = Math.min(trip.stops.length - 1, p.at + p.v * dt);
    return p.at;
  }
  /**
   * Fast enough to reach the next stop just when it is due. A train that is ahead of a late
   * prediction dawdles instead of waiting for it, and one right outside a station is already
   * looking to the stop after.
   */
  private speed(trip: Trip, at: number, now: number) {
    const n = trip.stops.length, k = Math.max(0, Math.min(n - 1, Math.floor(at) + 1)), usual = 1 / this.net.ride(trip, k);
    const due = (i: number) => (i - at) / Math.max(1, trip.stops[i].arr - now);
    return Math.min(usual * 2.5, Math.max(due(k), k + 1 < n ? due(k + 1) * 0.5 : 0));
  }
  forget(live: Set<string>) { for (const id of this.known.keys()) if (!live.has(id)) this.known.delete(id); }
}

/** A train on the drawn map, in world px. x, y, and the unit heading of each car, front first. */
export type Cars = { id: string; n: number; x: Float64Array; y: Float64Array; tx: Float64Array; ty: Float64Array; /** px to the right of its track, px up */ off: Float64Array; up: Float64Array };
const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Passing {
  /** car offsets as last drawn, in car widths, so corrections glide */
  private eased = new Map<string, Float64Array>();
  /** which side of the other a train chose, for as long as they are close */
  private sides = new Map<string, number>();
  private scratch: number[] = [];
  /** The side of B that A has to be on, given a third train already known to run between them. */
  private between(A: Cars, B: Cars, i: number, trains: Cars[]): number | undefined {
    for (const C of trains) {
      if (C === A || C === B) continue;
      const ac = this.sideOf(A, C, i), cb = this.sideOf(C, B, 0);
      if (ac !== undefined && cb !== undefined && ac === cb * (A.tx[i] * C.tx[0] + A.ty[i] * C.ty[0] < 0 ? -1 : 1)) return ac;
    }
  }
  /** Which side of Q train P is on (1: right, as P travels), if they have met. */
  private sideOf(P: Cars, Q: Cars, i: number): number | undefined {
    if (P.id < Q.id) return this.sides.get(`${P.id}|${Q.id}`);
    const s = this.sides.get(`${Q.id}|${P.id}`);
    return s === undefined ? undefined : s * (P.tx[i] * Q.tx[0] + P.ty[i] * Q.ty[0] < 0 ? 1 : -1);
  }
  /** Sets `off` and `up` of every train. `W`, `L` = car width and length, px. */
  step(trains: Cars[], W: number, L: number, dt: number) {
    const pairs: [Cars, Cars][] = [], held = new Set<string>();
    for (let a = 0; a < trains.length; a++) for (let b = a + 1; b < trains.length; b++) {
      // always the same one first, whatever order the feed has them in
      const flip = trains[a].id > trains[b].id, A = trains[flip ? b : a], B = trains[flip ? a : b], reach = L * (A.n + B.n + 2);
      if (Math.abs(A.x[0] - B.x[0]) < reach && Math.abs(A.y[0] - B.y[0]) < reach) pairs.push([A, B]);
    }
    for (let pass = 0; pass < 12; pass++) for (const [A, B] of pairs) {
      const key = `${A.id}|${B.id}`;
      for (let i = 0; i < A.n; i++) for (let j = 0; j < B.n; j++) {
        const tx = A.tx[i], ty = A.ty[i], ux = B.tx[j], uy = B.ty[j], cos = tx * ux + ty * uy, c = Math.abs(cos), sin = Math.abs(tx * uy - ty * ux);
        // right of travel
        const nx = ty, ny = -tx, mx = uy, my = -ux;
        const dx = A.x[i] - B.x[j], dy = A.y[i] - B.y[j];
        if (Math.abs(dx) > L * 2.4 || Math.abs(dy) > L * 2.4) continue;
        if (c < 0.55) {
          // a real crossing: one rides over the other
          if (pass) continue;
          const over = A.id > B.id ? A : B, k = over === A ? i : j;
          over.up[k] = Math.max(over.up[k], W * 1.4 * (1 - smooth(L * 0.75, L * 1.9, Math.hypot(dx, dy))));
          continue;
        }
        const ex = dx + nx * A.off[i] - mx * B.off[j], ey = dy + ny * A.off[i] - my * B.off[j];
        const along = Math.abs(ex * tx + ey * ty), reach = L * (0.5 + 0.5 * c) + W * 0.5 * sin, near = 1 - smooth(reach * 0.98, reach + L * 0.95, along);
        if (near <= 0) continue;
        held.add(key);
        const lat = ex * nx + ey * ny, need = W * (0.5 + 0.5 * c) + L * 0.5 * sin * Math.min(1, near * 1.2) * 0.35 + W * 0.12;
        let side = this.sides.get(key);
        // oncoming trains keep right; trains running the same way keep the order of their tracks
        if (side === undefined) { const own = dx * nx + dy * ny; side = Math.abs(own) > W * (cos < 0 ? 0.6 : 0.12) ? Math.sign(own) : cos < 0 || A.id > B.id ? 1 : -1;
          side = this.between(A, B, i, trains) ?? side; this.sides.set(key, side); }
        const push = (need - lat * side) * near * 0.5;
        if (push <= 0) continue;
        A.off[i] += side * push;
        B.off[j] -= side * push * (nx * mx + ny * my);
      }
    }
    for (const k of this.sides.keys()) if (!held.has(k)) this.sides.delete(k);
    const seen = new Set<string>(), k = 1 - Math.exp(-dt / 260);
    for (const t of trains) {
      seen.add(t.id);
      // neighbouring cars follow one another into the bend
      const s = this.scratch;
      for (let i = 0; i < t.n; i++) s[i] = (t.off[Math.max(0, i - 1)] + t.off[i] * 2 + t.off[Math.min(t.n - 1, i + 1)]) / 4;
      let e = this.eased.get(t.id);
      const fresh = !e || e.length !== t.n * 2;
      if (fresh) this.eased.set(t.id, (e = new Float64Array(t.n * 2)));
      for (let i = 0; i < t.n; i++) {
        const o = Math.max(-3, Math.min(3, s[i] / W)), u = t.up[i] / W;
        if (fresh) { e![i] = o; e![t.n + i] = u; } else { e![i] += (o - e![i]) * k; e![t.n + i] += (u - e![t.n + i]) * k; }
        t.off[i] = e![i] * W; t.up[i] = e![t.n + i] * W;
      }
    }
    for (const id of this.eased.keys()) if (!seen.has(id)) this.eased.delete(id);
  }
}

/**
 * Which trains to show where there is no room for all. Up close (`pairs`) two can lean apart, but
 * not three, and not where lines cross. Whoever has been showing stays; the others go down until there is room again.
 */
export class Crowd {
  /** `size`: 0..1 as drawn */
  private known = new Map<string, { on: boolean; size: number }>();
  sunk(id: string) { return !this.known.get(id)?.on; }
  /** How big to draw each train. `W`, `L` = car width and length, px. */
  step(trains: Cars[], W: number, L: number, dt: number, first: string | null, pairs: boolean): Map<string, number> {
    const rank = (t: Cars) => (t.id === first ? 0 : this.known.get(t.id)?.on ? 1 : 2), order = [...trains].sort((a, b) => rank(a) - rank(b) || (a.id < b.id ? -1 : 1));
    const up: { t: Cars; pals: number }[] = [], sizes = new Map<string, number>();
    for (const t of order) {
      // coming back up takes some more room than staying
      const was = this.known.get(t.id), slack = was && !was.on ? 1.45 : 1.15;
      let pal: { t: Cars; pals: number } | null = null, fits = true;
      for (const q of up) {
        const m = this.meet(t, q.t, W * slack, L * slack);
        if (!m) continue;
        if (!pairs || m === 'cross' || pal || q.pals) { fits = false; break; }
        pal = q;
      }
      const on = fits || t.id === first;
      if (on) { up.push({ t, pals: pal ? 1 : 0 }); if (pal) pal.pals++; }
      const size = was ? Math.max(0, Math.min(1, was.size + ((on ? 1 : -1) * dt) / 260)) : on ? 1 : 0;
      this.known.set(t.id, { on, size });
      sizes.set(t.id, size * size * (3 - 2 * size));
    }
    for (const id of this.known.keys()) if (!sizes.has(id)) this.known.delete(id);
    return sizes;
  }
  /** Whether two trains, each on its own track, would run through one another, and how. */
  private meet(A: Cars, B: Cars, W: number, L: number): 'pass' | 'cross' | null {
    const far = L * (A.n + B.n);
    if (Math.abs(A.x[0] - B.x[0]) > far || Math.abs(A.y[0] - B.y[0]) > far) return null;
    let met: 'pass' | null = null;
    for (let i = 0; i < A.n; i++) for (let j = 0; j < B.n; j++) {
      const dx = A.x[i] - B.x[j], dy = A.y[i] - B.y[j], c = Math.abs(A.tx[i] * B.tx[j] + A.ty[i] * B.ty[j]), s = Math.sqrt(Math.max(0, 1 - c * c));
      const along = Math.abs(dx * A.tx[i] + dy * A.ty[i]), across = Math.abs(dx * A.ty[i] - dy * A.tx[i]);
      if (along > L * (0.5 + 0.5 * c) + W * 0.5 * s || across > W * (0.5 + 0.5 * c) + L * 0.5 * s) continue;
      if (c < 0.8) return 'cross';
      met = 'pass';
    }
    return met;
  }
}
