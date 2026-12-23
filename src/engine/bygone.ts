// What went by in past years: horsecars and the like on the lines they ran on, worked out from the clock alone.
import type { Bygones, MapManifest } from '../shared/format.ts';
import { lineClass, lineWidth, pxPerMeter, vehicleUnit } from '../shared/style.ts';
import type { Camera } from './camera.ts';
import type { Mover, Put } from './life.ts';

type Run = Bygones['lines'][number] & { model: string; id: number; /** metres from its start at each point */ along: Float64Array; box: [number, number, number, number]; /** how many are out, all told */ count: number; first: number };
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 5.3) * 43758.547; return v - Math.floor(v); };
/** metres to a unit of theirs: half as big again as life, or they would be lost among the houses */
const UNIT = 2;
/** the first come out at this zoom, the last this much later */
const OUT = 14.3, ALL = 1.7;

/** Puts a year's traffic models behind the map's own, whose numbers stay as they are. */
export function joined(m: MapManifest, bin: ArrayBuffer, extra: Bygones, more: ArrayBuffer): ArrayBuffer {
  const V = m.vertexBytes, indices = (bin.byteLength - V) / 2, out = new Uint8Array(bin.byteLength + more.byteLength), a = new Uint8Array(bin), b = new Uint8Array(more);
  out.set(a.subarray(0, V)); out.set(b.subarray(0, extra.vertexBytes), V); out.set(a.subarray(V), V + extra.vertexBytes); out.set(b.subarray(extra.vertexBytes), bin.byteLength + extra.vertexBytes);
  const moved = (r: MapManifest['models'][number]['hi']) => ({ ...r, vertexOffset: r.vertexOffset + V, indexOffset: r.indexOffset + indices });
  for (const q of extra.models) m.models.push({ ...q, hi: moved(q.hi), lo: moved(q.lo) });
  m.vertexBytes = V + extra.vertexBytes;
  return out.buffer;
}

export class Bygone {
  private runs: Run[];
  /** used over and over: one for each that can be pointed at, and what `put` is told */
  private pool: (Mover & { hx: number; hy: number })[] = [];
  private look = { anim: 0, tint: [1, 1, 1] as [number, number, number], mark: 0, front: 1 };
  private spot = new Float64Array(2);

  constructor(data: Bygones, ids: Record<string, number>, private mpw: number) {
    let first = 0;
    this.runs = data.lines.map((l) => {
      const along = new Float64Array(l.pts.length / 2), box: Run['box'] = [1, 1, 0, 0];
      for (let i = 0; i < along.length; i++) {
        const x = l.pts[i * 2], y = l.pts[i * 2 + 1];
        if (i) along[i] = along[i - 1] + Math.hypot(x - l.pts[i * 2 - 2], y - l.pts[i * 2 - 1]) * mpw;
        box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
      }
      const count = Math.max(2, Math.round((along[along.length - 1] * 2) / l.gap)), run = { ...l, id: ids[l.model], along, box, count, first };
      first += count;
      return run;
    });
  }

  /** Where one is that has come `m` metres down the line, into `spot`. */
  private at(r: Run, m: number) {
    const a = r.along; let lo = 1, hi = a.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (a[mid] < m) lo = mid + 1; else hi = mid; }
    const f = Math.max(0, Math.min(1, (m - a[lo - 1]) / (a[lo] - a[lo - 1] || 1)));
    this.spot[0] = r.pts[lo * 2 - 2] + (r.pts[lo * 2] - r.pts[lo * 2 - 2]) * f; this.spot[1] = r.pts[lo * 2 - 1] + (r.pts[lo * 2 + 1] - r.pts[lo * 2 - 1]) * f;
  }

  /** Lines that share a street run into each other now and then: the later one shrinks out of the way. 0 no room … 1 free, against the `n` placed before it. */
  private room(x: number, y: number, hx: number, hy: number, unit: number, n: number) {
    let k = 1;
    for (let i = 0; i < n && k > 0; i++) {
      const o = this.pool[i], dx = (o.x - x) / unit, dy = (o.y - y) / unit;
      if (dx * dx + dy * dy > 81) continue;
      const ahead = Math.abs(dx * hx + dy * hy), beside = Math.abs(dx * hy - dy * hx), along = Math.abs(hx * o.hx + hy * o.hy) > 0.7;
      k = Math.min(k, Math.max(0, along ? Math.max((ahead - 7.4) / 1.4, (beside - 2) / 0.5) : (Math.hypot(ahead, beside) - 4) / 1.5));
    }
    return k;
  }

  step(cam: Camera, t: number, put: Put, visible: (x: number, y: number, r: number) => boolean, drawn: Mover[], selected: string | null, halo: number) {
    const z = cam.zoom, ws = cam.worldSize;
    if (z < OUT) return;
    const ppm = pxPerMeter(z, this.mpw), unit = Math.max(vehicleUnit(z, UNIT, this.mpw), vehicleUnit(z, 0, this.mpw) * 1.45), side = Math.max(lineWidth(lineClass.primary, z) * 0.1, 1.4 * unit), half = (3 * unit) / ppm, reach = Math.hypot(cam.width, cam.height) / ws;
    let used = 0;
    for (const r of this.runs) {
      const b = r.box;
      if (b[2] < cam.x - reach || b[0] > cam.x + reach || b[3] < cam.y - reach || b[1] > cam.y + reach) continue;
      // out and back: a round trip, cut into stretches from one stop to the next
      const L = r.along[r.along.length - 1], round = L * 2, stops = 2 * Math.max(1, Math.round(L / r.stop)), S = round / stops, going = S / r.speed, turn = going + r.wait, strides = Math.max(1, Math.round((S * ppm) / (1.75 * unit)));
      for (let i = 0; i < r.count; i++) {
        const shown = Math.min(1, (z - OUT - ALL * ((i * 0.618034) % 1)) / 0.2);
        if (shown <= 0) continue;
        // all keep to one timetable, evenly apart, so none runs into the next
        const c = t / turn + (i * stops) / r.count + rnd(r.first) * stops, n = Math.floor(c), q = Math.min(1, ((c - n) * turn) / going), e = q + (Math.sin(q * 2 * Math.PI) / (2 * Math.PI)) * -0.7;
        const m = (((n % stops) + e) * S) % round, back = m > L, d = back ? round - m : m, end = Math.min(d, L - d);
        this.at(r, d);
        const px = (this.spot[0] - cam.x) * ws, py = (cam.y - this.spot[1]) * ws;
        if (!visible(px, py, 12 * unit)) continue;
        // it lies along the way from its tail to its nose
        this.at(r, Math.min(L, d + half)); const ax = (this.spot[0] - cam.x) * ws, ay = (cam.y - this.spot[1]) * ws;
        this.at(r, Math.max(0, d - half)); let hx = ax - (this.spot[0] - cam.x) * ws, hy = ay - (cam.y - this.spot[1]) * ws;
        const l = Math.hypot(hx, hy) || 1; hx /= l; hy /= l; if (back) { hx = -hx; hy = -hy; }
        const x = (ax + (this.spot[0] - cam.x) * ws) / 2 + hy * side, y = (ay + (cam.y - this.spot[1]) * ws) / 2 - hx * side;
        const u = unit * shown * Math.min(1, end / 14) * this.room(x, y, hx, hy, unit, used);
        if (u <= 0.02 * unit) continue;
        const o = this.pool[used] ?? (this.pool[used] = { id: '', kind: 'bygone', label: '', route: '', x: 0, y: 0, top: 0, reach: 0, cars: [0, 0], hx: 0, hy: 0 }); used++;
        o.id = `bygone:${r.first + i}`; o.label = r.label; o.note = r.note; o.x = o.cars[0] = x; o.y = o.cars[1] = y; o.hx = hx; o.hy = hy; o.top = 3 * u; o.reach = 4.4 * u;
        const on = o.id === selected, k = this.look;
        if (on) put(halo, x, y, 0, (4.6 * u) / 5, { anim: 4, tint: [1, 0.95, 0.8], lift: 0.5 });
        k.anim = 7 + ((e * strides) % 1) * 0.999; k.tint = r.tint; k.mark = on ? 0.2 : 0; k.front = on ? 255 : 1;
        put(r.id, x, y, Math.atan2(hy, hx), u, k);
        drawn.push(o);
      }
    }
  }
}
