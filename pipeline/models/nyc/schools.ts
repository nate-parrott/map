// Schools and colleges with a history: C. B. J. Snyder's Gothic castles, and the ones that came after.
import { archShape, Clay, ngon, type V2 } from '../../clay.ts';
import { add, flag, P, ring, steps, tree } from '../landmark.ts';
import { arched, block, BUFF, clock, COPPER, DARK, DEEP, dormer, drum, far, fwd, keep, lancet, merlons, PALE, pin, pointed, posts, RED, row, side, SLATE, square, STONE, through, turret } from './civicKit.ts';

const LIME = '#eee0c4';
/** an arm of a building with a pitched roof, running along y (deg 0) or x (deg 90) */
const wing = (c: Clay, x: number, y: number, w: number, d: number, h: number, roof: number, col: string, trim: string, top: string, win: V2 = [0.5, 0.62], deg = 0) => c.at(x, y, 0, () => c.with(() => { c.rotZ(deg); c.color(col).box(w, d, 0, h, { bevel: 0.04, seg: 1, win }); c.color(trim).box(w + 0.16, d + 0.16, h - 0.06, 0.2, { bevel: 0.05, seg: 1 }); if (roof) { c.color(top); through(c, [[-w / 2 - 0.04, h + 0.1], [w / 2 + 0.04, h + 0.1], [0, h + 0.1 + roof]], d / 2 + 0.03, -d / 2 - 0.03); } }));
/** a stepped or pointed gable standing on the front wall */
const gable = (c: Clay, x: number, z: number, w: number, h: number, col: string, trim: string) => { c.color(trim); fwd(c, [[x - w / 2 - 0.08, z], [x + w / 2 + 0.08, z], [x, z + h + 0.12]], 0.32, 0.36); c.color(col); fwd(c, [[x - w / 2 + 0.06, z], [x + w / 2 - 0.06, z], [x, z + h - 0.08]], 0, 0.1); };
/** a square tower in the Gothic manner, with a turret at each corner */
const gothic = (c: Clay, x: number, y: number, w: number, h: number, col: string, trim: string, o: { win?: V2; tip?: string; shaft?: string; r?: number; rise?: number } = {}) => c.at(x, y, 0, () => {
  const r = o.r ?? w * 0.17, rise = o.rise ?? h * 0.16; c.color(col).box(w, w, 0, h, { bevel: 0.04, seg: 1 }); c.color(trim).box(w + 0.16, w + 0.16, h - 0.08, 0.24, { bevel: 0.05, seg: 1 }).box(w + 0.1, w + 0.1, h * 0.6, 0.12, { bevel: 0.03, seg: 1 }); if (!far()) merlons(c, w, w, h + 0.14, w * 0.15, 2.4);
  for (const d of [0, 90, 180, 270]) side(c, d, w / 2, () => { c.color(trim); pointed(c, 1, 0, h * 0.63, w * 0.5, h * 0.31, 0.04); c.color(DARK); pointed(c, 2, w * 0.22, h * 0.645, w * 0.17, h * 0.265, 0.08); });
  for (const a of [-1, 1]) for (const b of [-1, 1]) turret(c, (a * w) / 2, (b * w) / 2, r, h + rise * 0.5, rise, o.shaft ?? col, o.tip ?? trim, r < 0.2 ? 6 : 8);
});

// ------------------------------------------------------------- colleges
add({ id: 'city-college', name: 'City College', lon: -73.94828, lat: 40.82053, rank: 2, front: 75, snap: false, scale: 0.95, unitMeters: 15 }, (c) => {
  // Shepard Hall: a tower with its arms swept back like an anchor, black rock dug from the subway and bright white trim
  const K = '#6d6863', W = PALE, R = 6.7, arc = (r0: number, r1: number, t0: number, t1: number, n = far() ? 5 : 8): V2[] => { const f = (r: number, t: number): V2 => [Math.sin(t) * r, R - 2.15 - Math.cos(t) * r]; return [...Array.from({ length: n + 1 }, (_, i) => f(r1, t0 + ((t1 - t0) * i) / n)), ...Array.from({ length: n + 1 }, (_, i) => f(r0, t1 + ((t0 - t1) * i) / n))]; };
  for (const s of [-1, 1]) {
    const a = (k: number, t0 = 0.12, t1 = 0.78) => (s > 0 ? arc(R - 0.62 - k, R + 0.62 + k, t0, t1) : arc(R - 0.62 - k, R + 0.62 + k, -t1, -t0));
    c.color(K).prism(a(0), 0, 1.75, { bevel: 0, win: [0.46, 0.58] }); c.color(W).prism(a(0.07), 0.92, 0.09, { bevel: 0 }).prism(a(0.14), 1.7, 0.2, { bevel: 0 }); c.color('#8f8a84').prism(a(-0.14), 1.86, 0.18, { bevel: 0.05, seg: 1 });
    // bays, gables and the end pavilion with its turrets
    for (const t of [0.24, 0.38, 0.52, 0.66]) c.at(Math.sin(s * t) * R, R - 2.15 - Math.cos(t) * R, 0, () => c.with(() => { c.rotZ((s * t * 180) / Math.PI); c.at(0, -0.62, 0); gable(c, 0, 1.68, 0.62, 0.5, K, W); c.color(W); for (const x of [-0.42, 0.42]) c.at(x, -0.06, 0, () => { c.box(0.12, 0.2, 0, 1.95, { bevel: 0, seg: 1 }); pin(c, 0, 0, 1.95, 0.1, 0.35); }); }));
    c.at(Math.sin(s * 0.82) * R, R - 2.15 - Math.cos(0.82) * R, 0, () => c.with(() => { c.rotZ((s * 0.82 * 180) / Math.PI); keep(c, 0, 0, 1.0, 2.25, K, W, { d: 1.5, win: [0.42, 0.6] }); for (const x of [-0.5, 0.5]) for (const y of [-0.75, 0.75]) turret(c, x, y, 0.17, 2.5, 0.55, K, W, 7); }));
  }
  // the Great Hall behind, with its forty-foot windows
  c.at(0, 0.75, 0, () => { c.color(K).box(1.9, 4.2, 0, 1.85, { bevel: 0.03, seg: 1 }); c.color(W).box(2.04, 4.34, 1.78, 0.16, { bevel: 0.04, seg: 1 }); c.color('#7d8f94'); through(c, [[-0.94, 1.93], [0.94, 1.93], [0, 2.85]], 2.1, -2.1); for (const s of [90, -90]) side(c, s, 0.95, () => { c.color(W); pointed(c, 5, 3.0, 0.3, 0.52, 1.42, 0.03); c.color(DARK); pointed(c, 5, 3.0, 0.38, 0.36, 1.22, 0.07); c.color(W); row(6, 3.75, (x) => c.at(x, -0.08, 0, () => { c.box(0.13, 0.24, 0, 2.05, { bevel: 0, seg: 1 }); pin(c, 0, 0, 2.05, 0.1, 0.35); })); }); });
  c.color(K).at(0, 2.75, 0, () => c.cyl(0.92, 0, 1.75, { seg: 12, bevel: 0.03 })); c.color(W).at(0, 2.75, 0, () => c.cyl(1.0, 1.7, 0.16, { seg: 12, bevel: 0.04 })); c.color('#7d8f94').at(0, 2.75, 0, () => c.cone(0.92, 1.84, 0.8, 12, 0.05));
  // the great tower, and the slim bell tower beside it
  gothic(c, 0, -2.0, 2.1, 3.6, K, W, { rise: 0.95, r: 0.31 }); side(c, 0, 3.05, () => { c.color(W); pointed(c, 1, 0, 0, 1.25, 1.95, 0.08); c.color('#4d3b33'); pointed(c, 1, 0, 0, 0.85, 1.55, 0.13); c.color(W); fwd(c, [[-0.75, 2.05], [0.75, 2.05], [0.75, 2.2], [-0.75, 2.2]], 0, 0.06); }); clockless(c);
  gothic(c, 1.55, -0.55, 0.62, 3.35, K, W, { rise: 0.75, r: 0.12 }); c.color('#d8d0c2'); steps(c, 1.6, -3.3, 3, 0.08, 0.18); flag(c, 0, -2.0, 3.75, 1.5, '#7d4aa0'); for (const [x, y] of [[-3.2, 1.6], [3.4, 1.7], [-2.0, 2.6], [2.3, 2.9]]) tree(c, x, y, 0.42);
});
/** two rows of small windows on Shepard Hall's tower */
function clockless(c: Clay) { c.color(PALE); square(c, 2, 0.9, 2.35, 0.34, 0.42, 0.04); c.color(DARK); square(c, 2, 0.9, 2.39, 0.22, 0.32, 0.08); }

// ------------------------------------------------------------- high schools
add({ id: 'brooklyn-tech', name: 'Brooklyn Technical High School', lon: -73.97645, lat: 40.68895, rank: 2, front: 262, snap: false, scale: 0.9, unitMeters: 16 }, (c) => {
  // twelve floors over the brownstones, and a radio mast three times as tall on its roof
  const B = '#cfa27a', T = LIME, S = '#cb4335';
  c.color(T).box(10.02, 3.7, 0, 0.55, { bevel: 0.05, seg: 1, win: [0.5, 0.5] }); c.color(B).box(9.8, 3.5, 0.5, 2.6, { bevel: 0.05, seg: 1, win: [0.42, 0.4] }); c.color(T).box(9.95, 3.65, 3.02, 0.14, { bevel: 0.04, seg: 1 }); c.color(B).box(8.4, 3.0, 3.1, 0.75, { bevel: 0.05, seg: 1, win: [0.42, 0.4] }); c.color(T).box(8.5, 3.1, 3.78, 0.12, { bevel: 0.03, seg: 1 });
  c.color(B); for (const x of [-4.2, 4.2]) c.at(x, 0, 0, () => c.box(1.5, 3.75, 0, 3.5, { bevel: 0.05, seg: 1, win: [0.42, 0.4] })); c.color(T); for (const x of [-4.2, 4.2]) c.at(x, 0, 3.45, () => c.box(1.6, 3.85, 0, 0.13, { bevel: 0.03, seg: 1 }));
  // limestone piers and the setback tower in the middle
  c.color(B).box(3.1, 3.9, 0, 4.15, { bevel: 0.05, seg: 1, win: [0.42, 0.4] }).box(2.3, 2.6, 4.1, 0.75, { bevel: 0.05, seg: 1, win: [0.42, 0.4] }); c.color(T).box(3.2, 4.0, 4.08, 0.13, { bevel: 0.03, seg: 1 }).box(2.4, 2.7, 4.78, 0.13, { bevel: 0.03, seg: 1 }); for (const s of [0, 180]) side(c, s, 1.95, () => row(5, 2.6, (x) => c.at(x, -0.03, 0, () => c.box(0.16, 0.14, 0, 4.4, { bevel: 0.02, seg: 1 })))); side(c, 0, 1.97, () => { c.color('#3f4a52'); square(c, 3, 1.4, 0, 0.36, 0.75, 0.1); });
  // the mast
  const z0 = 4.85, H = 6.6, at = (t: number) => 0.62 * (1 - t) ** 1.25 + 0.07; for (const a of [-1, 1]) for (const b of [-1, 1]) c.color(S).tube([0, 0.3, 0.6, 1].map((t) => [a * at(t), b * at(t), z0 + t * H]), 0.055, 4);
  for (let i = 0; i < 9; i++) { const t = i / 9, u = (i + 1) / 9; c.color(i % 2 ? '#fbf5e8' : S); for (let k = 0; k < 4; k++) c.with(() => { c.rotZ(k * 90); c.tube([[-at(t), -at(t), z0 + t * H], [at(u), -at(u), z0 + u * H], [-at(u), -at(u), z0 + u * H]], 0.04, 3); }); }
  c.color('#fbf5e8').cyl(0.05, z0 + H, 1.2, { seg: 5, bevel: 0 }); c.glow(true).color('#ff5a4a'); c.ball(0.16, z0 + H + 1.25, 8, 5); for (const [a, b] of [[-1, -1], [1, 1]]) c.at(a * at(0.5), b * at(0.5), z0 + H / 2, () => c.ball(0.11, 0, 6, 4)); c.glow(false); flag(c, 3.6, 0, 3.6, 1.2);
});
add({ id: 'erasmus-hall', name: 'Erasmus Hall', lon: -73.95717, lat: 40.64961, rank: 3, front: 267, scale: 0.9, unitMeters: 19 }, (c) => {
  // a Gothic fort built around a small white wooden school from 1787
  const B = BUFF, T = LIME, ringOf = (w: number, d: number, t: number, z: number, h: number, win?: V2) => c.prism([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], z, h, { bevel: 0.03, seg: 1, win, holes: [[[-w / 2 + t, -d / 2 + t], [w / 2 - t, -d / 2 + t], [w / 2 - t, d / 2 - t], [-w / 2 + t, d / 2 - t]]] });
  c.color(B); ringOf(4.7, 10.5, 1.0, 0, 1.45, [0.4, 0.48]); c.color(T); ringOf(4.86, 10.66, 1.16, 1.4, 0.16); c.color('#a9a59a'); ringOf(4.4, 10.2, 0.7, 1.54, 0.1); c.color('#93c06c').box(2.75, 8.5, 0, 0.06, { bevel: 0.01, seg: 1 }); 
  for (const s of [90, -90]) side(c, s, 2.35, () => row(8, 8.8, (x) => gable(c, x, 1.42, 0.62, 0.42, B, T))); for (const s of [0, 180]) side(c, s, 5.25, () => { for (const x of [-1.7, 1.7]) gable(c, x, 1.42, 0.75, 0.5, B, T); });
  // the gate towers on Flatbush and on Bedford
  gothic(c, 0, -5.0, 1.45, 3.3, B, T, { rise: 0.6, r: 0.22 }); side(c, 0, 5.72, () => { c.color(T); pointed(c, 1, 0, 0, 1.0, 1.35, 0.05); c.color('#6b5546'); pointed(c, 1, 0, 0, 0.74, 1.12, 0.1); c.color(T).at(0, -0.12, 1.35, () => c.box(0.62, 0.3, 0, 0.62, { bevel: 0.04, seg: 1 })); c.color(DARK); c.at(0, -0.26, 0); square(c, 2, 0.26, 1.46, 0.16, 0.4); }); gothic(c, 0, 4.95, 1.15, 2.5, B, T, { rise: 0.45, r: 0.17 });
  // the academy, drawn a little larger than life
  c.at(0, 0.3, 0.05, () => { c.color('#fffdf6').box(2.2, 1.75, 0, 1.25, { bevel: 0.03, seg: 1, win: [0.36, 0.6] }); c.color('#fffdf6').box(2.32, 1.87, 1.2, 0.1, { bevel: 0.03, seg: 1 }); c.color('#6b5b52').hip(2.4, 1.95, 1.29, 0.62, 0.8); side(c, 0, 0.86, () => { dormer(c, 0, 0.12, 1.42, 0.3, '#fffdf6', '#6b5b52'); c.color('#fffdf6'); posts(c, 4, 0.75, -0.2, 0, 0.6, 0.05, 6); c.at(0, -0.12, 0.58, () => c.box(0.95, 0.42, 0, 0.09, { bevel: 0.02, seg: 1 })); c.color('#3f6b52'); square(c, 1, 0, 0, 0.28, 0.5); }); c.color('#b9705a'); for (const x of [-0.75, 0.75]) c.at(x, 0.2, 1.4, () => c.box(0.18, 0.18, 0, 0.6, { bevel: 0 })); });
  for (const [x, y] of [[-0.8, -2.6], [0.85, -2.2], [-0.85, 2.6], [0.8, 3.0], [-0.8, -3.4], [0.9, 1.9]]) tree(c, x, y, 0.42);
});
add({ id: 'boys-high', name: 'Boys High School', lon: -73.94788, lat: 40.68461, rank: 4, due: 13.4, front: 81, scale: 0.85, unitMeters: 11 }, (c) => {
  // red Romanesque, lopsided on purpose: a round tower on one corner, a soaring square one on the other
  const B = '#a94f3a', T = '#c87a55', S = '#8a5a48', R = '#5a5f68';
  wing(c, 0.1, -3.7, 2.6, 4.0, 2.2, 1.0, B, T, R, [0.48, 0.68], 90); wing(c, 0.1, 0.4, 4.1, 5.6, 2.1, 1.15, B, T, R, [0.48, 0.68]); wing(c, 0, 4.1, 4.4, 2.0, 2.2, 0.9, B, T, R, [0.48, 0.68], 0); c.color(S).at(0, -3.7, 0, () => c.box(4.1, 2.75, 0, 0.5, { bevel: 0.04, seg: 1 }));
  side(c, 0, 5.0, () => { c.color(DARK); arched(c, 4, 2.3, 1.15, 0.36, 0.85); gable(c, 0.35, 2.2, 1.5, 1.35, B, T); c.color(DARK); arched(c, 3, 0.62, 2.35, 0.2, 0.55, 0.14); c.color(T); arched(c, 1, 0.35, 0, 1.15, 1.15, 0.1); c.color('#4a332d'); arched(c, 1, 0.35, 0, 0.78, 0.9, 0.15); });
  for (const s of [90, -90]) side(c, s, 2.12, () => { for (const x of [-1.6, 0.2, 2.0]) { const X = s > 0 ? x + 0.4 : -x - 0.4; gable(c, X, 2.1, 0.95, 0.85, B, T); c.color(DARK); arched(c, 1, 0, 0, 0, 0); c.at(X, 0, 0, () => arched(c, 2, 0.32, 2.2, 0.18, 0.42, 0.13)); } });
  // the campanile and the round tower
  c.at(1.95, -4.75, 0, () => { c.color(B).box(1.15, 1.15, 0, 5.2, { bevel: 0.04, seg: 1 }); c.color(T); for (const z of [2.1, 4.0]) c.box(1.27, 1.27, z, 0.14, { bevel: 0.03, seg: 1 }); c.color(T).box(1.4, 1.4, 5.15, 0.22, { bevel: 0.05, seg: 1 }); for (const d of [0, 90, 180, 270]) side(c, d, 0.575, () => { c.color(DARK); arched(c, 2, 0.46, 4.2, 0.27, 0.8); square(c, 1, 0, 2.6, 0.16, 0.85); }); for (const a of [-1, 1]) for (const b of [-1, 1]) c.at(a * 0.55, b * 0.55, 5.3, () => { c.color(B).cyl(0.13, 0, 0.35, { seg: 7, bevel: 0 }); c.color(T).cone(0.17, 0.34, 0.4, 7, 0.05); }); c.color(R).cone(0.92, 5.35, 1.9, 4, 0.03); });
  drum(c, -1.75, -4.75, 0.72, 2.9, B, T, { cone: 1.75, roof: R }); flag(c, 0.35, -4.9, 3.6, 1.1);
});
add({ id: 'girls-high', name: 'Girls High School', lon: -73.94937, lat: 40.68144, rank: 4, due: 14.2, front: 261, scale: 0.75, unitMeters: 6 }, (c) => {
  // pointed windows and a mansard, and a bell tower over the front door
  const B = '#a5503c', T = '#c98b68', R = '#565d68';
  for (const [x, y, w, d] of [[0, -2.9, 8.7, 2.7], [-0.7, 1.3, 3.4, 5.7], [-0.4, 3.0, 5.4, 2.2]] as const) c.at(x, y, 0, () => { c.color('#8a5d4c').box(w + 0.1, d + 0.1, 0, 0.6, { bevel: 0.05, seg: 1 }); c.color(B).box(w, d, 0.55, 2.75, { bevel: 0.04, seg: 1, win: [0.62, 0.92] }); c.color(T).box(w + 0.24, d + 0.24, 3.22, 0.22, { bevel: 0.06, seg: 1 }); c.color(R).box(w, d, 3.4, 1.0, { bevel: 0.06, taper: 0.86, seg: 1 }); });
  for (const x of [-3.6, 3.6]) c.at(x, -3.0, 0, () => { c.color(B).box(1.5, 3.1, 0.5, 3.0, { bevel: 0.04, seg: 1 }); c.color(R).hip(1.7, 3.3, 3.5, 1.6, 1.3); side(c, 0, 1.55, () => { gable(c, 0, 3.3, 1.3, 1.1, B, T); c.color(T); pointed(c, 1, 0, 0.9, 1.0, 2.2, 0.03); c.color(DARK); pointed(c, 2, 0.46, 1.0, 0.36, 1.85, 0.08); }); });
  side(c, 0, 4.25, () => { for (const x of [-1.9, 1.9]) dormer(c, x, 0, 3.42, 0.6, T, R); }); side(c, 180, 4.12, () => { for (const x of [-1.5, 0.4, 2.3]) dormer(c, x, 0, 3.42, 0.6, T, R); });
  c.at(0, -4.0, 0, () => { c.color(B).box(1.7, 1.7, 0, 5.6, { bevel: 0.04, seg: 1 }); c.color(T); for (const z of [1.9, 3.5]) c.box(1.84, 1.84, z, 0.16, { bevel: 0.03, seg: 1 }); c.color(T).box(1.95, 1.95, 5.5, 0.24, { bevel: 0.06, seg: 1 }); for (const d of [0, 90, 180, 270]) side(c, d, 0.85, () => { c.color(T); pointed(c, 1, 0, 3.8, 1.1, 1.65, 0.03); c.color(DARK); pointed(c, 2, 0.5, 3.88, 0.38, 1.4, 0.08); }); c.color(R).box(1.75, 1.75, 5.7, 0.85, { bevel: 0.05, taper: 0.72, seg: 1 }); c.color(T); for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) c.at(a, b, 0, () => c.box(0.2, 0.2, 6.5, 0.8, { bevel: 0 })); c.box(1.35, 1.35, 7.25, 0.14, { bevel: 0.03, seg: 1 }); c.color(P.gold).ball(0.27, 6.85, 7, 5); c.with(() => { c.at(0, 0, 0); c.rotZ(45); c.color(R).lathe([[0.98, 7.38], [0.3, 8.6], [0, 9.9]], 4); }); side(c, 0, 0.86, () => { c.color(T); pointed(c, 1, 0, 0, 1.3, 1.85, 0.08); c.color('#4a332d'); pointed(c, 1, 0, 0, 0.85, 1.45, 0.13); c.color(DARK); pointed(c, 1, 0, 2.2, 0.5, 1.15); }); });
  c.color('#cdb8a0'); steps(c, 1.6, -5.2, 3, 0.12, 0.22); tree(c, 2.7, 0.6, 0.8); tree(c, -3.4, 1.2, 0.75);
});
add({ id: 'morris-high', name: 'Morris High School', lon: -73.90393, lat: 40.82738, rank: 4, due: 13.6, front: 197, scale: 0.85, unitMeters: 10 }, (c) => {
  // Snyder's masterpiece: five floors with a square tower and four turrets in the middle, under a green roof
  const B = '#d8c3a0', T = PALE, R = '#79b39b';
  wing(c, 0, -3.2, 2.2, 9.0, 2.3, 0.8, B, T, R, [0.46, 0.46], 90); wing(c, 3.3, 1.2, 2.2, 6.6, 2.2, 0.75, B, T, R, [0.46, 0.46]); wing(c, 0, -0.9, 2.6, 2.6, 1.5, 0.75, B, T, R, [0.5, 1.0]); for (const s of [90, -90]) side(c, s, 1.3, () => { c.at(s > 0 ? -0.9 : 0.9, 0, 0); c.color(DARK); pointed(c, 3, 1.5, 0.35, 0.34, 1.0); });
  // gabled bays along the front
  for (const x of [-3.75, 3.75]) c.at(x, -3.3, 0, () => { c.color(B).box(1.4, 2.6, 0, 2.55, { bevel: 0.04, seg: 1, win: [0.46, 0.46] }); c.color(T).box(1.52, 2.72, 2.48, 0.16, { bevel: 0.04, seg: 1 }); side(c, 0, 1.3, () => gable(c, 0, 2.55, 1.25, 0.95, B, T)); side(c, 180, 1.3, () => gable(c, 0, 2.55, 1.25, 0.95, B, T)); c.color(R); through(c, [[-0.7, 2.6], [0.7, 2.6], [0, 3.5]], 1.25, -1.25); });
  side(c, 0, 4.3, () => { for (const x of [-2.2, 2.2]) gable(c, x, 2.28, 0.8, 0.6, B, T); c.color(T); row(8, 7.0, (x) => { if (Math.abs(x) > 1.2) c.at(x, -0.05, 0, () => c.box(0.12, 0.16, 0, 2.3, { bevel: 0, seg: 1 })); }); });
  gothic(c, 0, -4.0, 1.75, 3.3, PALE, T, { rise: 0.1, r: 0.27, tip: PALE }); c.at(0, -4.0, 3.3, () => gothic(c, 0, 0, 1.7, 1.45, '#6f6d6b', '#8a8783', { rise: 0.95, r: 0.27, tip: '#5a5957' })); side(c, 0, 4.88, () => { c.color(T); pointed(c, 1, 0, 0, 1.15, 1.5, 0.06); c.color('#5a4a3e'); pointed(c, 1, 0, 0, 0.8, 1.2, 0.11); c.color(DARK); square(c, 3, 0.7, 1.7, 0.2, 0.75); }); c.color('#d8c9ac'); steps(c, 1.5, -5.15, 3, 0.09, 0.17); for (const [x, y] of [[-2.6, 0.2], [-3.4, 1.8], [-1.6, 2.4], [0.9, 2.6]]) tree(c, x, y, 0.55); flag(c, 0, -4.0, 4.9, 1.3);
});
add({ id: 'stuyvesant', name: 'Stuyvesant High School', lon: -74.01394, lat: 40.71796, rank: 4, due: 13.2, front: 190, scale: 0.85, unitMeters: 12 }, (c) => {
  // ten floors by the river, and the footbridge that carries everyone over West Street
  const B = '#d3a67e', T = LIME, G = '#a7ccd4', plan = (k: number): V2[] => [[4.35 - k, -3.05 + k], [4.35 - k, 3.05 - k], [-3.2 + k, 3.05 - k], [-4.4 + k, 0.7 - k * 0.3], [-4.4 + k, 0.2 + k * 0.6]];
  c.color(T).prism(plan(-0.05), 0, 0.6, { bevel: 0.05, seg: 1, win: [0.6, 0.55] }); c.color(B).prism(plan(0), 0.55, 2.5, { bevel: 0.05, seg: 1, win: [0.46, 0.42] }); c.color(T).prism(plan(-0.06), 1.85, 0.1, { bevel: 0.02, seg: 1 }).prism(plan(-0.08), 2.98, 0.16, { bevel: 0.04, seg: 1 }); c.color(B).prism(plan(0.6), 3.1, 0.9, { bevel: 0.05, seg: 1, win: [0.46, 0.44] }); c.color(T).prism(plan(0.54), 3.94, 0.14, { bevel: 0.04, seg: 1 });
  // stepped stone pavilion at the door, studios of glass on the roof
  c.at(2.2, -2.35, 0, () => { c.color(T).box(1.9, 1.3, 0, 3.4, { bevel: 0.05, seg: 1, win: [0.46, 0.44] }); c.color(B).box(1.2, 1.1, 3.35, 0.9, { bevel: 0.05, seg: 1 }); c.color(T).box(1.32, 1.22, 4.2, 0.14, { bevel: 0.04, seg: 1 }); side(c, 0, 0.66, () => { c.color(DARK); square(c, 1, 0, 0, 1.0, 0.6); }); side(c, 0, 0.55, () => clock(c, 3.82, 0.27)); });
  c.color(G); for (const [x, y, w, d] of [[1.7, 0.9, 2.6, 1.5], [-1.6, 1.1, 1.9, 1.2]]) c.at(x, y, 4.0, () => c.with(() => { c.rotZ(90); c.box(d, w, 0, 0.35, { bevel: 0.03, seg: 1, win: [0.35, 0.4], glass: true }); through(c, [[-d / 2, 0.33], [d / 2, 0.33], [-d / 2 + 0.15, 0.85]], w / 2, -w / 2); }));
  // the Tribeca Bridge: a white bowstring with a covered walk
  c.at(6.35, -0.9, 0, () => { c.color('#e8ecec').box(4.3, 0.75, 0.78, 0.14, { bevel: 0.03, seg: 1 }); c.color('#a7ccd4').box(4.3, 0.55, 0.9, 0.42, { bevel: 0.04, seg: 1, win: [0.3, 0.42], glass: true }); c.color('#fbf7ee'); for (const s of [-0.38, 0.38]) { c.tube(Array.from({ length: 9 }, (_, i) => { const t = -1 + i / 4; return [t * 2.1, s, 0.85 + 1.15 * (1 - t * t)] as [number, number, number]; }), 0.075, 5); for (const t of [-0.6, -0.2, 0.2, 0.6]) c.tube([[t * 2.1, s, 0.85], [t * 2.1, s, 0.85 + 1.15 * (1 - t * t)]], 0.03, 3); } c.color('#c9cdc9'); c.at(1.95, 0, 0, () => c.box(0.5, 0.9, 0, 1.45, { bevel: 0.05, seg: 1 })); c.at(-1.95, 0, 0, () => c.box(0.35, 0.6, 0, 0.8, { bevel: 0.03, seg: 1 })); });
});
add({ id: 'laguardia-hs', name: 'LaGuardia High School', lon: -73.98596, lat: 40.77419, rank: 4, due: 13.6, front: 119, scale: 0.8, unitMeters: 12 }, (c) => {
  // the Fame school: a concrete shoebox full of dancers
  const C = '#d3cdc1', G = '#5f7f8c';
  c.color('#b9b2a5').box(4.6, 11.0, 0, 0.55, { bevel: 0.05, seg: 1 }); c.color(G).box(4.35, 10.8, 0.5, 3.1, { bevel: 0.03, seg: 1 }); c.color(C); for (const [z, h] of [[0.5, 0.42], [1.2, 0.34], [1.8, 0.34], [2.4, 0.34], [3.0, 0.62]] as const) c.box(4.62, 11.05, z, h, { bevel: 0.05, seg: 1 }); for (const s of [90, -90]) side(c, s, 2.3, () => row(7, 9.6, (x) => c.at(x, -0.03, 0, () => c.box(0.3, 0.14, 0, 3.4, { bevel: 0.02, seg: 1 })))); c.at(0, 3.4, 0, () => c.box(4.75, 2.1, 0, 4.0, { bevel: 0.05, seg: 1 })); c.color('#b9b2a5').at(0.3, -1.0, 3.55, () => c.box(2.2, 3.4, 0, 0.5, { bevel: 0.05, seg: 1 }));
  side(c, 0, 5.55, () => { c.color('#3d3a40'); square(c, 4, 2.6, 0, 0.5, 0.45, 0.05); });
  // the cab from the film, with somebody up on it, and two more on the roof
  c.at(-0.5, -6.5, 0, () => { c.color('#2f2e38'); for (const x of [-0.42, 0.42]) c.at(x, 0, 0, () => c.box(0.26, 0.74, 0, 0.24, { bevel: 0.04, seg: 1 })); c.color('#f6c02f').box(1.5, 0.66, 0.12, 0.3, { bevel: 0.08, seg: 1 }); c.box(0.8, 0.58, 0.4, 0.3, { bevel: 0.08, seg: 1, win: [0.3, 0.3] }); c.at(0, 0, 0.7, () => { const s = '#a56c4c'; c.color('#e2574a').tube([[-0.32, 0, 0.28], [0, 0, 0.45], [0.05, 0, 0]], 0.06, 5); c.tube([[0, 0, 0.45], [0, 0, 0.85]], 0.09, 6); c.color(s).at(0, 0, 1.02, () => c.ball(0.11, 0, 7, 5)); c.tube([[-0.35, 0, 1.15], [0, 0, 0.82], [0.35, 0, 1.15]], 0.04, 4); }); });
  c.at(-0.9, -4.0, 3.62, () => { const L = '#e2574a', s = '#e2b48c'; c.color(L).tube([[-0.35, 0, 0], [0, 0, 0.55], [0.5, 0, 0.62]], 0.07, 5); c.tube([[0, 0, 0.55], [0.02, 0, 1.0]], 0.1, 6); c.color(s).at(0.03, 0, 1.2, () => c.ball(0.12, 0, 7, 5)); c.tube([[-0.42, 0, 1.25], [0.02, 0, 0.97], [0.45, 0, 1.3]], 0.045, 4); }); c.at(0.9, -4.2, 3.62, () => { const s = '#8d5b45'; c.color('#4f9fc0').tube([[0, 0, 0], [0, 0, 0.55], [-0.45, 0, 0.75]], 0.07, 5); c.tube([[0, 0, 0.55], [0.05, 0, 1.0]], 0.1, 6); c.color(s).at(0.06, 0, 1.2, () => c.ball(0.12, 0, 7, 5)); c.tube([[-0.3, 0, 1.45], [0.05, 0, 0.98], [0.5, 0, 1.05]], 0.045, 4); });
});
add({ id: 'hunter-hs', name: 'Hunter College High School', lon: -73.95427, lat: 40.78597, rank: 4, due: 14.2, front: 299, snap: false, scale: 0.8, unitMeters: 11 }, (c) => {
  // a castle wall with nothing behind it but a playground, and the Brick Prison built to match
  const B = '#a9533f', T = '#c98a68';
  c.color('#93a08c').at(0, -1.0, 0, () => c.box(5.6, 3.8, 0, 0.07, { bevel: 0.01, seg: 1 })); c.color('#d98a5f').at(-1.3, -1.1, 0.06, () => c.box(1.9, 2.9, 0, 0.03, { bevel: 0 })); c.color('#5f93ad').at(1.3, -1.1, 0.06, () => c.box(1.9, 2.9, 0, 0.03, { bevel: 0 }));
  c.at(0, -4.0, 0, () => { c.color(B).box(4.6, 0.7, 0, 1.6, { bevel: 0.04, seg: 1 }); c.color(T).box(4.7, 0.8, 1.52, 0.14, { bevel: 0.03, seg: 1 }); merlons(c, 4.7, 0.75, 1.62, 0.25, 2.2); for (const s of [0, 180]) side(c, s, 0.35, () => { c.color(T); arched(c, 1, 0, 0, 1.15, 1.25, 0.04); c.color(DARK); arched(c, 1, 0, 0, 0.85, 1.05, 0.08); arched(c, 2, 2.4, 0.5, 0.36, 0.75); }); });
  for (const x of [-2.35, 2.35]) { drum(c, x, -4.05, 0.62, 2.7, B, T, { merlon: 0.27 }); c.at(x + 0.35, -3.85, 3.0, () => { c.color(B).cyl(0.26, 0, 0.75, { seg: 10, bevel: 0.03 }); c.color(T).cyl(0.33, 0.7, 0.16, { seg: 10, bevel: 0.03 }); }); }
  c.at(0, 3.5, 0, () => { c.color(B).box(5.6, 5.0, 0, 2.0, { bevel: 0.05, seg: 1 }).box(4.2, 3.4, 1.95, 0.55, { bevel: 0.05, seg: 1 }); c.color('#8d8880').box(5.2, 4.6, 1.96, 0.1, { bevel: 0.02, seg: 1 }); for (const x of [-2.6, 2.6]) for (const y of [-2.3, 2.3]) c.at(x, y, 0, () => { c.color(B).box(1.0, 1.0, 0, 2.55, { bevel: 0.05, seg: 1 }); c.color(T).box(1.08, 1.08, 2.45, 0.12, { bevel: 0.03, seg: 1 }); }); c.color(DARK); for (const [d, o] of [[0, 2.5], [180, 2.5], [90, 2.8], [-90, 2.8]] as const) side(c, d, o, () => { for (const z of [0.35, 1.15]) square(c, 9, d % 180 ? 3.2 : 3.8, z, 0.1, 0.55); }); });
  tree(c, 0, -1.2, 0.5); tree(c, -2.4, 0.3, 0.5); tree(c, 2.4, 0.2, 0.5);
});
