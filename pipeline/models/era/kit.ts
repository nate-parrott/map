// Ordinary things that many of the past's smaller places are made of: farmhouses, taverns, halls, ball fields, graves.
import { archShape, ellipse, ngon, type Clay, type V2, type V3 } from '../../clay.ts';
import { columns, flag, P, pediment, tree } from '../landmark.ts';

export const STONE = '#c9bfae', BRICK = '#b5654c', SHINGLE = '#8b6a52', BOARD = '#d9c7a2', DARK = '#4a3a30';
type Wall = { x?: number; y?: number; w?: number; d?: number; h?: number; wall?: string; roof?: string; turn?: number; pitch?: number; chimney?: 0 | 1 | 2 };
const placed = (c: Clay, x: number, y: number, turn: number, f: () => void) => c.at(x, y, 0, () => c.with(() => { c.rotZ(turn); f(); }));
/** a house with its long side and its door to the front */
export const house = (c: Clay, { x = 0, y = 0, w = 3.2, d = 2, h = 1.3, wall = BOARD, roof = SHINGLE, turn = 0, pitch = 0.6, chimney = 1 }: Wall = {}) => placed(c, x, y, turn, () => {
  c.color(wall).box(w, d, 0, h, { bevel: 0.05, win: [0.6, 0.75] }).with(() => { c.rotZ(90); c.gable(d * 0.97, w * 0.97, h - 0.06, d * pitch - 0.08, 0); });
  c.color(roof).with(() => { c.rotZ(90); for (const s of [-1, 1]) c.slab([[0, h + d * pitch - 0.12], [s * d * 0.6, h - d * pitch * 0.2 - 0.06], [s * d * 0.6, h - d * pitch * 0.2 + 0.1], [0, h + d * pitch + 0.08]], w * 1.06, { bevel: 0.03 }); });
  c.color('#9b5844'); for (const s of chimney === 2 ? [-1, 1] : chimney ? [1] : []) c.at(s * w * 0.4, 0, 0, () => c.box(0.34, 0.42, h, d * pitch + 0.42, { bevel: 0.03 }));
  c.color(DARK).at(0, -d / 2 - 0.02, 0, () => c.box(0.42, 0.1, 0, h * 0.68, { bevel: 0.02 }));
});
/** the wide-hipped farmhouse of the Dutch villages, its roof kicking out over the front */
export const farmhouse = (c: Clay, { x = 0, y = 0, w = 4.4, d = 2.4, h = 1.2, wall = STONE, roof = SHINGLE, turn = 0 }: Wall = {}) => placed(c, x, y, turn, () => {
  c.color(wall).box(w, d, 0, h, { bevel: 0.05, win: [0.75, 0.8] }).with(() => { c.rotZ(90); c.slab([[-d * 0.48, h - 0.05], [d * 0.48, h - 0.05], [d * 0.26, h + 0.95], [0, h + 1.25], [-d * 0.26, h + 0.95]], w * 0.97, { bevel: 0.02 }); });
  c.color(roof).with(() => { c.rotZ(90); c.slab([[-d * 0.82, h - 0.28], [-d * 0.52, h + 0.1], [-d * 0.27, h + 0.98], [0, h + 1.28], [d * 0.27, h + 0.98], [d * 0.52, h + 0.1], [d * 0.7, h - 0.12], [d * 0.7, h + 0.05], [d * 0.29, h + 1.14], [0, h + 1.46], [-d * 0.29, h + 1.14], [-d * 0.82, h - 0.1]], w * 1.05, { bevel: 0.03 }); });
  c.color('#9b5844'); for (const s of [-1, 1]) c.at(s * w * 0.42, 0, 0, () => c.box(0.36, 0.46, h + 0.8, 1.1, { bevel: 0.03 })); c.color('#3f6150').at(0, -d / 2 - 0.02, 0, () => c.box(0.5, 0.1, 0, h * 0.72, { bevel: 0.02 }));
});
export const barn = (c: Clay, x: number, y: number, turn = 0, s = 1) => placed(c, x, y, turn, () => { c.scale(s); c.color('#a7825c').box(2.4, 2.8, 0, 1.2, { bevel: 0.05 }); c.color('#c9a866').gable(2.6, 3.0, 1.15, 1.4, 0.1); c.color(DARK).at(0, -1.42, 0, () => c.box(1.0, 0.08, 0, 1.0, { bevel: 0.02 })); });
/** a post-and-rail fence through these points */
export const fence = (c: Clay, pts: V2[], h = 0.55) => { c.color('#a5835c'); for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.95)); for (let k = 0; k <= n; k++) c.at(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, 0, () => c.cyl(0.06, 0, h, { seg: 4, bevel: 0 })); for (const z of [0.5, 0.85]) c.tube([[a[0], a[1], h * z], [b[0], b[1], h * z]], 0.035, 4); } };
/** rows of plain stones */
export const graves = (c: Clay, x: number, y: number, nx: number, ny: number, col = '#d3cbbd', z = 0.12) => { c.color(col); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) c.at(x + i * 0.62 + (j % 2) * 0.12, y + j * 0.72, z, () => c.box(0.3, 0.1, 0, 0.34 + 0.08 * ((i * 5 + j * 3) % 3), { bevel: 0.03 })); };
export const sign = (c: Clay, x: number, y: number, h = 2.2, col = '#c98a3c') => c.at(x, y, 0, () => { c.color('#6f4f3a').cyl(0.07, 0, h, { seg: 5, bevel: 0 }).at(0.4, 0, h - 0.12, () => c.box(0.9, 0.08, 0, 0.08, { bevel: 0 })); c.color(col).at(0.5, 0, h - 0.8, () => c.box(0.62, 0.08, 0, 0.56, { bevel: 0.03 })); });
export const cannon = (c: Clay, x: number, y: number, turn = 0, s = 1) => placed(c, x, y, turn, () => { c.scale(s); c.color('#7a5a40').box(0.5, 1.5, 0.3, 0.2, { bevel: 0.03 }); for (const e of [-0.42, 0.42]) c.at(e, 0, 0.42, () => c.with(() => { c.rotY(90); c.cyl(0.42, -0.05, 0.1, { seg: 12, bevel: 0 }); })); c.color('#3b3a3d').at(0, 0.45, 0.72, () => c.with(() => { c.rotX(96); c.cyl(0.2, -0.2, 1.7, { seg: 8, top: 0.13, bevel: 0.02 }); })); });
/** water with a shore round it */
export const pond = (c: Clay, rx: number, ry: number, z = 0.16) => { c.color('#6fb4c4').prism(ellipse(rx, ry, 26).map(([x, y], i) => [x * (1 + 0.07 * Math.sin(i * 1.9)), y * (1 + 0.08 * Math.cos(i * 1.3))] as V2), z - 0.02, 0.06, { bevel: 0 }); };
/** a brook along these points, seen from above */
export const brook = (c: Clay, pts: V2[], w: number, z = 0.17) => { c.color('#6fb4c4'); for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w; c.prism([[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]], z - 0.02, 0.05, { bevel: 0 }).at(b[0], b[1], 0, () => c.cyl(w, z - 0.02, 0.049, { seg: 10, bevel: 0 })); } };
/** a tide mill: the house on its dam, the wheel beside it, the pond behind */
export const tideMill = (c: Clay, wall = '#b08a5f') => { c.color('#b7b07c').box(9.4, 1.3, 0, 0.5, { bevel: 0.15 }); c.at(0, 2.6, 0, () => pond(c, 4.4, 2.2)); c.at(-0.4, 0, 0.35, () => house(c, { w: 3.4, d: 2.3, h: 1.9, wall, pitch: 0.75, chimney: 0 })); c.at(2.0, -0.2, 0.9, () => c.with(() => { c.rotY(90); c.color('#6f4f3a').cyl(0.16, -0.5, 1.1, { seg: 6, bevel: 0 }); for (const z of [-0.2, 0.35]) c.at(0, 0, z, () => c.tube(ngon(16, 1.1).map(([a, b]) => [a, b, 0] as V3), 0.08, 4, true)); for (const [a, b] of ngon(10, 1.0)) c.at(a, b, -0.22, () => c.box(0.2, 0.2, 0, 0.6, { bevel: 0 })); })); c.at(-3.6, -1.8, 0, () => c.scale(1)); };
export const boulder = (c: Clay, x: number, y: number, r: number, col = '#a39a8c', seed = 3) => c.color(col).blob(x, y, r * 0.62, r, { seed, squash: 0.78, seg: 12, lump: 0.2 });
/** a church: gabled nave, and a tower on the front if `tower` says how high */
export const church = (c: Clay, { w = 3.2, d = 5.4, h = 2.2, wall = STONE, roof = '#6f6a66', tower = 3.6, spire = 3, pitch = 1.8 }: Wall & { tower?: number; spire?: number } = {}) => {
  c.color(wall).box(w, d, 0, h, { bevel: 0.06, win: [0.85, 1.5] }); c.color(roof).gable(w * 1.06, d * 1.03, h - 0.05, pitch, 0.08);
  if (tower) c.at(0, -d / 2 + 0.2, 0, () => { c.color(wall).box(1.5, 1.5, 0, tower, { bevel: 0.06, win: [0.6, 1.4] }); if (spire) c.color(roof).cone(0.92, tower - 0.02, spire, 4); });
  c.color(DARK).at(0, -d / 2 - (tower ? 0.58 : 0.02), 0, () => c.slab(archShape(0.8, 1.3, 6), 0.12, { bevel: 0.02 }));
};
/** a block of the city with a cornice; `sign` over the door, `upright` a blade sign */
export const block = (c: Clay, { x = 0, y = 0, w = 5, d = 3.6, h = 3, wall = BRICK, turn = 0, trim = '#e6d6b8', marquee, upright, bays = 0.7 }: Wall & { trim?: string; marquee?: string; upright?: string; bays?: number } = {}) => placed(c, x, y, turn, () => {
  c.color(wall).box(w, d, 0, h, { bevel: 0.06, win: [bays, 0.9] }); c.color(trim).box(w * 1.04, d * 1.05, h - 0.04, 0.24, { bevel: 0.05 }).box(w * 1.02, d * 1.03, 0.85, 0.12, { bevel: 0.03 });
  if (marquee) { c.color(trim).at(0, -d / 2 - 0.5, 0, () => c.box(w * 0.52, 1.1, 0.95, 0.42, { bevel: 0.05 })); c.color(marquee).at(0, -d / 2 - 0.5, 0, () => c.box(w * 0.55, 1.18, 1.34, 0.16, { bevel: 0.03 })); }
  if (upright) c.color(upright).at(w * 0.3, -d / 2 - 0.35, 1.5, () => c.box(0.34, 0.6, 0, h * 0.95, { bevel: 0.06 }));
});
/** a race track or ball ground seen from the stand side */
export const oval = (c: Clay, rx: number, ry: number) => { c.color('#c9a071').prism(ellipse(rx, ry, 40), 0, 0.16, { bevel: 0.04 }); c.color('#8fbf66').prism(ellipse(rx * 0.76, ry * 0.64, 36), 0.1, 0.1, { bevel: 0 }); c.color('#f3ead6').tube(ellipse(rx * 0.77, ry * 0.66, 36).map(([x, y]) => [x, y, 0.42] as V3), 0.045, 4, true); };
export const grandstand = (c: Clay, x: number, y: number, len: number, turn = 0, roof = '#b5654c', rows = 4) => placed(c, x, y, turn, () => {
  for (let i = 0; i < rows; i++) c.color(i % 2 ? '#e9dcc0' : '#c9a97c').at(0, i * 0.42, 0, () => c.box(len, 0.44, 0, 0.35 + i * 0.36, { bevel: 0.02 }));
  c.color('#efe4cc'); for (let i = 0; i <= 5; i++) c.at(-len / 2 + 0.15 + (i * (len - 0.3)) / 5, 0.1, 0, () => c.cyl(0.06, 0.3, 2.1, { seg: 4, bevel: 0 })); c.color(roof).at(0, 0.75, 0, () => c.hip(len * 1.04, rows * 0.5 + 0.7, 2.35, 0.7, len * 0.75));
});
export const infield = (c: Clay, x: number, y: number, s: number, z = 0.12) => c.at(x, y, z, () => c.with(() => { c.rotZ(45); c.color('#c98f5e').box(s * 1.35, s * 1.35, 0, 0.05, { bevel: 0 }); c.color('#7fb05a').box(s * 0.85, s * 0.85, 0.04, 0.04, { bevel: 0 }); c.color(P.white); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) c.at((a * s) / 2, (b * s) / 2, 0.07, () => c.box(0.15, 0.15, 0, 0.06, { bevel: 0 })); }));
/** an enclosed wooden ball ground: fence, grass, stand in an L behind home plate */
export const ballGround = (c: Clay, roof = '#8fae98', wall = '#b08a5f') => {
  c.color('#8cbc62').box(9, 9, 0, 0.14, { bevel: 0.05 }); infield(c, 0, -1.6, 2.4); c.color(wall); for (const s of [-1, 1]) { c.at(s * 4.45, 0, 0, () => c.box(0.16, 9, 0.1, 0.85, { bevel: 0.02 })); } c.at(0, 4.45, 0, () => c.box(9, 0.16, 0.1, 0.85, { bevel: 0.02 }));
  grandstand(c, 0, -4.0, 6.4, 180, roof, 3); grandstand(c, 4.0, -0.6, 4.4, -90, roof, 3); c.color('#efe4cc').at(-3.9, -0.4, 0.1, () => { for (let i = 0; i < 3; i++) c.at(-i * 0.0 - 0.0 + i * -0.18, 0, 0, () => c.box(0.34, 4.6, 0, 0.25 + i * 0.25, { bevel: 0.02 })); });
};
export const wheel = (c: Clay, x: number, y: number, r: number, cars = 10) => c.at(x, y, 0, () => { c.color('#7f8d95'); for (const s of [-0.35, 0.35]) for (const e of [-1, 1]) c.tube([[e * r * 0.6, s, 0], [0, s, r + 0.5]], 0.09, 5); c.at(0, 0, r + 0.5, () => c.with(() => { c.rotX(90); c.color('#e8e2d4'); for (const z of [-0.25, 0.25]) c.tube(ngon(24, r).map(([a, b]) => [a, b, z] as V3), 0.07, 4, true); ngon(cars, r).forEach(([a, b], i) => { c.color('#e8e2d4').tube([[0, 0, 0], [a, b, 0]], 0.04, 4); c.color(['#d9574a', '#e6b04a', '#5f86ad', '#6fa06a'][i % 4]).at(a, b, -0.25, () => c.box(0.42, 0.42, 0, 0.5, { bevel: 0.05 })); }); })); });
/** timber hills with a track over them */
export const coaster = (c: Clay, x: number, y: number, len: number, high = 3) => c.at(x, y, 0, () => { const N = 26, z = (u: number) => 0.5 + high * Math.abs(Math.cos(u * 7.5)) * (1 - u * 0.55); for (const [k, s] of [-0.6, 0.6].entries()) { const pts: V3[] = Array.from({ length: N + 1 }, (_, i) => [(k ? 1 : -1) * (-len / 2 + (len * i) / N), s, z(i / N)]); c.color('#d9574a').tube(pts, 0.09, 4); c.color('#f0e6d2'); for (let i = 0; i <= N; i += 2) c.at(pts[i][0], s, 0, () => c.box(0.09, 0.5, 0, pts[i][2], { bevel: 0 })); } });
export const stack = (c: Clay, x: number, y: number, h: number, r = 0.32, col = '#a85c48') => c.at(x, y, 0, () => { c.color(col).cyl(r, 0, h, { seg: 10, top: r * 0.7 }); c.color('#5b4a42').cyl(r * 0.82, h - 0.3, 0.32, { seg: 10, bevel: 0.02 }); });
export const sheet = (c: Clay, w: number, d: number, col = '#9fc079', h = 0.14) => c.color(col).box(w, d, 0, h, { bevel: 0.06 });
export const trees = (c: Clay, pts: [number, number, number][]) => { for (const [x, y, s] of pts) tree(c, x, y, s, 0.1); };
export { columns, flag, pediment, tree, P };
