import type { Pt } from './osm.ts';

/** Byte raster over a square of any coordinate space. */
export class Grid {
  data: Uint8Array;
  constructor(readonly x0: number, readonly y0: number, readonly size: number, readonly n: number) { this.data = new Uint8Array(n * n); }
  ix(x: number) { return ((x - this.x0) / this.size) * this.n; }
  iy(y: number) { return ((y - this.y0) / this.size) * this.n; }
  at(x: number, y: number): number {
    const i = Math.floor(this.ix(x)), j = Math.floor(this.iy(y));
    return i < 0 || j < 0 || i >= this.n || j >= this.n ? 255 : this.data[j * this.n + i];
  }
  poly(rings: Pt[][], v: number) {
    let lo = 1e9, hi = -1e9;
    const rs = rings.map((r) => r.map(([x, y]) => { const p: Pt = [this.ix(x), this.iy(y)]; lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); return p; }));
    for (let j = Math.max(0, Math.floor(lo)); j <= Math.min(this.n - 1, Math.ceil(hi)); j++) {
      const yc = j + 0.5, xs: number[] = [];
      for (const r of rs) for (let i = 0, k = r.length - 1; i < r.length; k = i++) {
        const a = r[k], b = r[i];
        if (a[1] <= yc !== b[1] <= yc) xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const a = Math.max(0, Math.ceil(xs[k] - 0.5)), b = Math.min(this.n - 1, Math.floor(xs[k + 1] - 0.5));
        if (b >= a) this.data.fill(v, j * this.n + a, j * this.n + b + 1);
      }
    }
  }
  /** Visits cells of an oriented rect; stops early when fn returns true. */
  obb(x: number, y: number, ux: number, uy: number, hw: number, hd: number, fn: (i: number) => boolean | void): boolean {
    const s = this.n / this.size, cx = this.ix(x), cy = this.iy(y), a = hw * s, b = hd * s;
    const ex = Math.abs(ux) * a + Math.abs(uy) * b, ey = Math.abs(uy) * a + Math.abs(ux) * b;
    const i0 = Math.floor(cx - ex), i1 = Math.floor(cx + ex), j0 = Math.floor(cy - ey), j1 = Math.floor(cy + ey);
    const pa = Math.max(a, 0.5), pb = Math.max(b, 0.5);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = i + 0.5 - cx, dy = j + 0.5 - cy;
      if (Math.abs(dx * ux + dy * uy) > pa || Math.abs(dy * ux - dx * uy) > pb) continue;
      if (i < 0 || j < 0 || i >= this.n || j >= this.n) { if (fn(-1)) return true; continue; }
      if (fn(j * this.n + i)) return true;
    }
    return false;
  }
  line(a: Pt, b: Pt, hw: number, v: number) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    if (l < 1e-15) return;
    this.obb((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, dx / l, dy / l, l / 2 + hw * 0.6, hw, (i) => { if (i >= 0) this.data[i] |= v; });
  }
}
