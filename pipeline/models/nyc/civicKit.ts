// Parts for schools, courts and armories: thin openings, columns by the dozen, round towers, drill sheds.
// They are lighter than the ones in landmark.ts, because these buildings have so many of them.
import { archShape, Clay, type V2 } from '../../clay.ts';
import { ring } from '../landmark.ts';

export const DARK = '#46525c', STONE = '#eadcc0', PALE = '#fbf5e8', RED = '#b5573f', DEEP = '#9a4537', BUFF = '#dcb98a', COPPER = '#7fbfa8', SLATE = '#5c6d7a';
/** true while the light version is made, for far away and for shadows: the small things are left off it */
export const far = () => Clay.quality < 1;
/** work on the wall that looks along `deg` (0 = front, 90 = right), `d` out from the middle */
export const side = (c: Clay, deg: number, d: number, fn: () => void) => c.with(() => { c.rotZ(deg); c.at(0, -d, 0); fn(); });
export const row = (n: number, w: number, f: (x: number, i: number) => void) => { for (let i = 0; i < n; i++) f(n < 2 ? 0 : -w / 2 + (w * i) / (n - 1), i); };
/** a shape seen from the front, drawn out from y = y0 toward the viewer. Its back is open. */
export const fwd = (c: Clay, shape: V2[], y0: number, len: number, bevel = 0) => c.with(() => { c.at(0, y0, 0); c.rotX(90); c.prism(shape, 0, len, { bevel, seg: 1 }); });
/** the same, closed at both ends */
export const through = (c: Clay, shape: V2[], y0: number, y1: number, bevel = 0) => { const m = (y0 + y1) / 2, l = Math.abs(y1 - y0) / 2; fwd(c, shape, m, l, bevel); c.with(() => { c.at(0, m, 0); c.rotZ(180); fwd(c, shape.map(([x, z]) => [-x, z] as V2), 0, l, bevel); }); };
export const lancet = (w: number, h: number): V2[] => [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.62], [w * 0.28, h * 0.86], [0, h], [-w * 0.28, h * 0.86], [-w / 2, h * 0.62]];
const up = (s: V2[], x: number, z: number) => s.map(([a, b]) => [a + x, b + z] as V2);
/** how long a thin piece must be so that it stands far enough off its wall, and off the next piece, not to flicker from far away */
const proud = (out: number) => 0.04 + (out < 0.3 ? out * 1.3 : out);
/** openings on the wall you are on: n of them, w from first to last */
export const arched = (c: Clay, n: number, w: number, z: number, aw: number, ah: number, out = 0.07) => row(n, w, (x) => fwd(c, up(archShape(aw, ah, 6), x, z), 0.02, proud(out)));
export const pointed = (c: Clay, n: number, w: number, z: number, aw: number, ah: number, out = 0.07) => row(n, w, (x) => fwd(c, up(lancet(aw, ah), x, z), 0.02, proud(out)));
export const square = (c: Clay, n: number, w: number, z: number, aw: number, ah: number, out = 0.07) => row(n, w, (x) => fwd(c, up([[-aw / 2, 0], [aw / 2, 0], [aw / 2, ah], [-aw / 2, ah]], x, z), 0.02, proud(out)));
/** columns with a flared head */
export const post = (c: Clay, x: number, y: number, z: number, h: number, r: number, seg = 8) => c.at(x, y, z, () => c.lathe(far() ? [[r, 0], [r, h]] : [[r, 0], [r * 0.86, h * 0.88], [r * 1.3, h]], seg));
export const posts = (c: Clay, n: number, w: number, y: number, z: number, h: number, r: number, seg = 8) => row(n, w, (x) => post(c, x, y, z, h, r, seg));
/** a pinnacle: a plain point, r wide and h tall */
export const pin = (c: Clay, x: number, y: number, z: number, r: number, h: number, seg = 5) => c.at(x, y, 0, () => c.lathe([[r, z], [0, z + h]], seg));
/** a corner turret: a shaft to h, and a flared cap that comes to a point */
export const turret = (c: Clay, x: number, y: number, r: number, h: number, rise: number, col: string, tip: string, seg = 8) => c.at(x, y, 0, () => { c.color(col).lathe([[r, 0], [r, h]], seg); c.color(tip).lathe(far() ? [[r * 1.15, h], [0, h + 0.2 + rise]] : [[r, h], [r * 1.22, h + 0.14], [0, h + 0.2 + rise]], seg); });
/** walls with a cornice on top */
export const block = (c: Clay, w: number, d: number, z: number, h: number, col: string, trim: string, win?: V2, lip = 0.12) => {
  c.color(col).box(w, d, z, h, { bevel: 0.05, seg: 1, win }); c.color(trim).box(w + lip * 2, d + lip * 2, z + h - 0.1, 0.28, { bevel: 0.07, seg: 1 });
};
/** battlements round a flat top */
export const merlons = (c: Clay, w: number, d: number, z: number, s = 0.32, every = 2.1) => {
  if (far()) { s *= 1.7; }
  for (const [len, off, deg] of [[w, d, 0], [d, w, 90], [w, d, 180], [d, w, 270]] as const) { const n = Math.max(2, Math.round(len / (s * every))); side(c, deg, off / 2 - s * 0.3, () => row(n, len - s, (x, i) => { if (i < n - 1 || n === 2) c.at(x, 0, z, () => c.box(s, s * 0.6, 0, s * 0.9, { bevel: 0 })); })); }
};
/** a square tower: corner posts, a cornice, and battlements if wanted */
export const keep = (c: Clay, x: number, y: number, w: number, h: number, col: string, trim: string, o: { d?: number; merlon?: number; win?: V2; z?: number } = {}) => c.at(x, y, o.z ?? 0, () => {
  const d = o.d ?? w; c.color(col).box(w, d, 0, h, { bevel: 0.05, seg: 1, win: o.win }); c.color(trim).box(w + 0.22, d + 0.22, h - 0.08, 0.3, { bevel: 0.05, seg: 1 }); if (o.merlon) merlons(c, w + 0.2, d + 0.2, h + 0.2, o.merlon);
});
/** a round tower under a cone or battlements */
export const drum = (c: Clay, x: number, y: number, r: number, h: number, col: string, trim: string, o: { cone?: number; roof?: string; merlon?: number; slits?: boolean; z?: number } = {}) => c.at(x, y, o.z ?? 0, () => {
  const n = r < 0.45 ? 9 : 14; c.color(col).lathe([[r * 1.06, 0], [r, h]], n); c.color(trim).lathe([[r, h - 0.03], [r * 1.17, h + 0.14], [r * 1.17, h + 0.38], [0, h + 0.38]], n);
  if (o.slits !== false && !far()) { c.color(DARK); for (const a of [-70, -25, 20, 65]) c.with(() => { c.rotZ(a); for (const k of h > 3 ? [0.32, 0.66] : [0.5]) fwd(c, up([[-r * 0.14, 0], [r * 0.14, 0], [r * 0.14, h * 0.17], [-r * 0.14, h * 0.17]], 0, h * k), -r * 0.9, r * 0.17); }); }
  if (o.merlon) { c.color(trim); const s = o.merlon; ring(far() ? 4 : 6, r * 1.02, (a, b, t) => c.at(a, b, h + 0.36, () => c.with(() => { c.rotZ((t * 180) / Math.PI + 90); c.box(s, s * 0.6, 0, s * 0.95, { bevel: 0 }); }))); }
  if (o.cone) c.color(o.roof ?? SLATE).lathe([[r * 0.9, h + 0.35], [r * 1.24, h + 0.4], [0, h + 0.38 + o.cone]], n);
});
/** a dormer facing the front, on a roof at (x, y, z) */
export const dormer = (c: Clay, x: number, y: number, z: number, s: number, wall: string, roof: string, round = false) => c.at(x, y, z, () => {
  c.color(wall); fwd(c, round ? archShape(s, s * 1.35, 5) : [[-s / 2, 0], [s / 2, 0], [s / 2, s], [0, s * 1.55], [-s / 2, s]], s * 0.9, s * 1.1); if (far()) return; c.color(DARK).with(() => { c.at(0, -s * 0.2, 0); square(c, 1, 0, s * 0.22, s * 0.46, s * 0.62, 0.05); });
  if (!round) c.color(roof), fwd(c, [[-s * 0.62, s * 0.93], [0, s * 1.5], [s * 0.62, s * 0.93], [s * 0.62, s * 1.07], [0, s * 1.72], [-s * 0.62, s * 1.07]], s * 0.9, s * 1.2);
});
/** a drill shed: a round roof running front to back, w wide, springing at z and rising h, with ribs */
export const shed = (c: Clay, w: number, y0: number, y1: number, z: number, h: number, wall: string, roof: string, rib: string, ribs = 6, win?: V2) => {
  const m = (y0 + y1) / 2, l = y1 - y0, arc = (a: number, b: number, n = 12): V2[] => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI; return [Math.cos(t) * a, z + Math.sin(t) * b] as V2; });
  c.color(wall).at(0, m, 0, () => c.box(w, l, 0, z + 0.05, { bevel: 0.04, seg: 1, win })); c.color(roof); through(c, arc(w / 2 - 0.08, h), y1 - 0.1, y0 + 0.1, 0.05);
  if (far()) return; c.color(rib); for (let i = 0; i < ribs; i++) { const y = y0 + 0.5 + ((l - 1) * i) / (ribs - 1); c.at(0, y, 0, () => through(c, [...arc(w / 2, h + 0.1, 10)], 0.09, -0.09)); }
};
/** a seated or standing figure, in one lump and a head */
export const figure = (c: Clay, x: number, y: number, z: number, s: number, col: string) => c.at(x, y, z, () => { c.color(col).lathe([[s * 0.3, 0], [s * 0.2, s * 0.62], [0, s * 0.85]], 6); c.at(0, 0, s * 0.92, () => c.ball(s * 0.15, 0, 5, 3)); });
/** the points along an edge, `out` off it, with the way it faces (degrees, as for side) */
export const along = (a: V2, b: V2, n: number, out: number, f: (x: number, y: number, deg: number) => void) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; f(a[0] + dx * t + (dy / l) * out, a[1] + dy * t - (dx / l) * out, (Math.atan2(dy, dx) * 180) / Math.PI); } };
/** a clock face on the wall you are on */
export const clock = (c: Clay, z: number, r: number) => { c.color('#fff6dc'); c.with(() => { c.at(0, 0.02, z); c.rotX(90); c.cyl(r, 0, 0.1, { seg: 14, bevel: 0 }); }); c.color('#3d3a40').at(0, -0.1, z, () => { c.box(r * 0.14, 0.05, -r * 0.05, r * 0.75, { bevel: 0 }); c.with(() => { c.rotY(70); c.box(r * 0.14, 0.05, -r * 0.05, r * 0.55, { bevel: 0 }); }); }); };
