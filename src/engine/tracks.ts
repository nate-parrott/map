// The railways of a past year: their lines on the ground, names along them, stations, and what a tap finds.
import type { Bygones, LabelData } from '../shared/format.ts';
import { hexToRgb } from '../shared/style.ts';

type Track = NonNullable<Bygones['tracks']>[number]; type Station = NonNullable<Bygones['stations']>[number];
const KIND = { subway: 0, el: 1, rail: 2, street: 3, road: 3 };
/** from this zoom stations are named */
const NAMED = 14.9;

export class Tracks {
  /** what stations are called, for the map to place among its other names */
  readonly labels: LabelData[];
  private words: LabelData[];
  constructor(private tracks: Track[], private stations: Station[]) {
    this.labels = stations.map((s) => ({ text: s.name, x: s.x, y: s.y, kind: 'stop', min: NAMED, max: 24, rank: 5 }));
    this.words = tracks.map((t) => ({ text: t.name, x: 0, y: 0, kind: 'track', min: 0, max: 24, rank: 9 }));
  }
  station(l: LabelData) { return this.stations[this.labels.indexOf(l)] ?? null; }
  lines(s: Station) { return s.lines.map((i) => this.tracks[i]); }

  /** All of it in one mesh, in the layout of the route shader. */
  mesh(center: [number, number]) {
    const v: number[] = [], idx: number[] = [], colors: number[] = [], [cx, cy] = center;
    for (const t of this.tracks) for (const p of t.ways) {
      const c = hexToRgb(t.color).map((q) => Math.round(q * 255)), n = p.length / 2; let along = 0;
      for (let i = 0; i < n; i++) {
        const dir = (a: number, b: number) => { const x = p[b * 2] - p[a * 2], y = p[b * 2 + 1] - p[a * 2 + 1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
        const a = dir(Math.max(0, i - 1), Math.max(1, i)), b = dir(Math.min(n - 2, i), Math.min(n - 1, i + 1)), mx = a[0] + b[0], my = a[1] + b[1], l = Math.hypot(mx, my) || 1, k = Math.min(1.6, 2 / l);
        if (i) along += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
        for (const side of [1, -1]) { v.push(p[i * 2] - cx, p[i * 2 + 1] - cy, (mx / l) * (t.aside ?? 0), (my / l) * (t.aside ?? 0), (mx / l) * k * side, (my / l) * k * side, side, along, t.under ? 0 : KIND[t.kind], 0); colors.push(...c); }
        if (i) { const q = v.length / 10 - 4; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      }
    }
    for (const s of this.stations) {
      const c = hexToRgb(this.tracks[s.lines[0]].color).map((q) => Math.round(q * 255)), q = v.length / 10;
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { v.push(s.x - cx, s.y - cy, 0, 0, x, y, 0, 0, 4, 0); colors.push(...c); }
      idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
    }
    const n = v.length / 10, vertices = new Float32Array(v), bytes = new Uint8Array(vertices.buffer);
    for (let i = 0; i < n; i++) { bytes.set([colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2], 255], i * 40 + 36); }
    return { vertices, indices: new Uint32Array(idx) };
  }

  /** Where lines are named at this zoom: the word, the middle of a straight stretch in world units, its bearing and its metres. */
  named(zoom: number, each: (word: LabelData, x: number, y: number, angle: number, metres: number) => void) {
    const far = zoom < 13.7;
    // (lines in the street are many and close together: further out their names only pile up. Close in, the old roads have their street names)
    this.tracks.forEach((t, i) => { if (t.kind === 'street' ? zoom < 15.4 : t.kind === 'road' && zoom > 16.4) return; const a = far ? t.far : t.near; for (let k = 0; k < a.length; k += 4) each(this.words[i], a[k], a[k + 1], a[k + 2], a[k + 3]); });
  }

  /** Is there a railway within `reach` world units of a point? */
  near(reach: number) {
    const cells = new Map<number, number[]>(), key = (x: number, y: number) => Math.floor(x / reach) * 2 ** 24 + Math.floor(y / reach);
    for (const t of this.tracks) if (KIND[t.kind] < 3) for (const p of t.ways) for (let i = 2; i < p.length; i += 2) {
      const n = Math.ceil(Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / reach) || 1;
      for (let k = 0; k <= n; k++) { const x = p[i - 2] + ((p[i] - p[i - 2]) * k) / n, y = p[i - 1] + ((p[i + 1] - p[i - 1]) * k) / n, c = key(x, y), had = cells.get(c); if (had) had.push(x, y); else cells.set(c, [x, y]); }
    }
    // the points are no further apart than `reach`, so the line is never more than half of that from one
    const r2 = reach * reach * 1.25;
    return (x: number, y: number) => {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = cells.get(key(x + i * reach, y + j * reach)); if (c) for (let k = 0; k < c.length; k += 2) if ((c[k] - x) ** 2 + (c[k + 1] - y) ** 2 < r2) return true; }
      return false;
    };
  }

  /** The station or line at a point, `px` world units to the pixel. */
  pick(x: number, y: number, px: number, zoom: number): { station?: Station; lines: Track[] } | null {
    let best = 13 * px, hit: Station | null = null;
    for (const s of this.stations) { const d = Math.hypot(s.x - x, s.y - y); if (d < best) { best = d; hit = s; } }
    if (hit) return { station: hit, lines: this.lines(hit) };
    let line: Track | null = null; best = 10 * px;
    for (const t of this.tracks) if (KIND[t.kind] < 3 || zoom > 13.6) for (const p of t.ways) for (let i = 2; i < p.length; i += 2) {
      const ax = p[i - 2], ay = p[i - 1], dx = p[i] - ax, dy = p[i + 1] - ay, f = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + dx * f - x, ay + dy * f - y);
      if (d < best) { best = d; line = t; }
    }
    return line && { lines: [line] };
  }
}
