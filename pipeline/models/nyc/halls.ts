// Courts, customs and castles for the National Guard: the city's official buildings.
import { ERA } from '../../city.ts';
import { Clay, ngon, type V2 } from '../../clay.ts';
import { add, bridge, flag, P, pediment, ring, steps, tree } from '../landmark.ts';
import { along, arched, block, clock, COPPER, DARK, DEEP, dormer, drum, far, figure, fwd, keep, merlons, PALE, pin, pointed, post, posts, RED, row, shed, side, SLATE, square, STONE, through } from './civicKit.ts';

const GRANITE = '#ddd6c8', MARBLE = '#f3ecdc';
const oval = (a: number, b: number, n: number): V2[] => ngon(n, 1).map(([x, y]) => [x * a, y * b]);

// ------------------------------------------------------------- downtown
add({ id: 'federal-hall', name: 'Federal Hall', lon: -74.01025, lat: 40.70733, rank: 4, front: 216, scale: 0.8, unitMeters: 5.6 }, (c) => {
  // a marble temple, and Washington in bronze out on its steps
  c.color(MARBLE).at(0, 0.5, 0, () => c.box(5.0, 9.4, 0, 1.15, { bevel: 0.05 })); c.at(0, 0.6, 0, () => c.box(4.2, 7.2, 1.1, 2.75, { bevel: 0.05 }));
  for (const s of [-1, 1]) side(c, s * 90, 2.1, () => { c.at(s * 0.6, 0, 0); c.color(PALE); row(8, 6.6, (x) => c.at(x, -0.06, 1.15, () => c.box(0.34, 0.2, 0, 2.6, { bevel: 0 }))); c.color(DARK); square(c, 7, 5.7, 1.5, 0.34, 1.7, 0.06); });
  for (const s of [0, 180]) side(c, s, s ? 4.7 : 3.55, () => { c.color(PALE); posts(c, 8, 4.35, -0.05, 1.15, 2.5, 0.23, 9); });
  c.color(PALE).at(0, 0.55, 0, () => c.box(5.0, 9.4, 3.62, 0.5, { bevel: 0.06 })); c.color('#c9c0ac'); through(c, [[-2.55, 4.1], [2.55, 4.1], [0, 5.2]], 5.1, -4.0); c.color(PALE).at(0, 0, 0.06, () => { pediment(c, 5.2, -4.0, 4.08, 1.12, 0.35); pediment(c, 5.2, 5.1, 4.08, 1.12, 0.35); }); c.color('#a9c3cb').at(0, 0.6, 5.02, () => c.box(0.7, 1.5, 0, 0.3, { bevel: 0.05 }));
  c.color('#e4dcc8'); steps(c, 4.7, -4.35, 6, 0.19, 0.27);
  // Washington
  c.color(PALE).at(0, -4.95, 0, () => c.box(0.85, 0.85, 0, 1.25, { bevel: 0.05 })); c.color('#4f6b5c').at(0, -4.95, 1.2, () => { c.cone(0.36, 0, 1.25, 8, 0.6); c.ball(0.2, 1.42, 8, 6); c.tube([[0.12, 0, 0.95], [0.38, -0.3, 0.75]], 0.09, 5); });
});
add({ id: 'custom-house', name: 'Alexander Hamilton Custom House', lon: -74.01373, lat: 40.70406, rank: 3, front: 1, scale: 0.85, unitMeters: 9 }, (c) => {
  // grey columns all the way round, a red roof with a court in it, and the four continents out front
  const base: V2[] = [[-3.45, -4.6], [3.45, -4.6], [4.7, 4.9], [-4.7, 4.9]], u = (k: number): V2[] => [[-3.45 - k, -4.6 - k], [3.45 + k, -4.6 - k], [4.7 + k, 4.9 + k], [1.8 - k, 4.9 + k], [1.55 - k, -1.3 + k], [-1.55 + k, -1.3 + k], [-1.8 + k, 4.9 + k], [-4.7 - k, 4.9 + k]];
  c.color('#cdc6b8').prism(base, 0, 0.95, { bevel: 0.05, seg: 1, win: [0.75, 0.9] }); c.color(GRANITE).prism(u(-0.12), 0.9, 1.95, { bevel: 0.03, seg: 1, win: [0.62, 0.68] }); c.color(GRANITE).at(0, 3.0, 0, () => c.box(3.8, 3.5, 0.9, 0.75, { bevel: 0.05, seg: 1, win: [0.62, 0.68] }));
  c.color(MARBLE); const e = u(0); for (const [k, n] of [[0, 12], [1, 12], [2, 4], [6, 4], [7, 12]] as const) along(e[k], e[(k + 1) % 8], n, -0.02, (x, y) => post(c, x, y, 0.95, 1.8, 0.125, 6));
  c.color(MARBLE).prism(u(0.1), 2.75, 0.24, { bevel: 0.06, seg: 1 }); c.color(GRANITE).prism(u(-0.1), 2.95, 0.42, { bevel: 0.03, seg: 1, win: [0.62, 0.4] }); c.color(MARBLE).prism(u(0.06), 3.34, 0.16, { bevel: 0.05, seg: 1 });
  // mansard: a raised red band on each arm
  const R = '#b0503f'; c.color(R).prism(u(-0.1), 3.48, 0.92, { bevel: 0.24, seg: 1 }); c.color(COPPER).prism(u(-0.28), 4.36, 0.1, { bevel: 0.02, seg: 1 }); c.color('#c9b9a6').prism(u(-0.42), 4.4, 0.1, { bevel: 0.02, seg: 1 });
  const m = u(-0.06); for (const [k, n] of [[0, 5], [1, 5], [2, 2], [6, 2], [7, 5]] as const) along(m[k], m[(k + 1) % 8], n, 0, (x, y, d) => c.at(x, y, 0, () => c.with(() => { c.rotZ(d); dormer(c, 0, 0, 3.5, 0.38, MARBLE, COPPER); })));
  // the rotunda's skylight, down in the court
  c.color(MARBLE).at(0, 1.6, 0, () => { c.prism(oval(1.15, 1.75, 18), 1.6, 0.45, { bevel: 0.05, seg: 1 }); c.glow(true).color('#bfe0e6').with(() => { c.scale(0.98, 1.5, 1); c.dome(1.05, 2.02, 0.55, 18, 3); }); c.glow(false); });
  // the stair, and Asia, America, Europe and Africa
  c.color('#d6cebf'); steps(c, 2.3, -4.95, 5, 0.17, 0.2); side(c, 0, 4.62, () => { c.color(DARK); arched(c, 1, 0, 0.75, 0.75, 1.3, 0.12); c.color(MARBLE).at(0, -0.05, 3.25, () => c.box(1.0, 0.3, 0, 0.75, { bevel: 0.05 })); });
  for (const x of [-2.95, -1.75, 1.75, 2.95]) c.at(x, -5.35, 0, () => { c.color('#cdc6b8').box(0.9, 0.85, 0, 0.6, { bevel: 0.04, seg: 1 }); c.color('#fffaf0').at(0, 0.18, 0.58, () => c.box(0.62, 0.3, 0, 0.75, { bevel: 0.1, seg: 1 })); c.blob(-0.26, -0.12, 0.8, 0.22, { squash: 0.9, lump: 0.12, seg: 7, seed: x }).blob(0.27, -0.1, 0.76, 0.19, { lump: 0.12, seg: 7, seed: x + 1 }); figure(c, 0, -0.08, 0.62, 1.05, '#fffaf0'); });
  c.color(MARBLE); row(12, 6.2, (x) => pin(c, x, -4.62, 2.98, 0.1, 0.42)); flag(c, 0, -4.3, 4.3, 1.5);
});
add({ id: 'tweed', name: 'Tweed Courthouse', lon: -74.00557, lat: 40.71336, rank: 4, due: 13.6, front: 31, scale: 0.8, unitMeters: 8 }, (c) => {
  // white marble, a grand stair, a brick-arched wing on the City Hall side, and the skylight that lights it all
  const u: V2[] = [[-4.8, -3.2], [-2.5, -3.2], [-2.5, -2.6], [2.5, -2.6], [2.5, -3.2], [4.8, -3.2], [4.8, 2.5], [2.5, 2.5], [2.5, 2.0], [-2.5, 2.0], [-2.5, 2.5], [-4.8, 2.5]], g = (k: number): V2[] => u.map(([x, y]) => [x * (1 + k / 5), y * (1 + k / 3)]);
  c.color('#d8d1c4').prism(g(0.06), 0, 0.75, { bevel: 0.05, seg: 1, win: [0.7, 0.75] }); c.color(MARBLE).prism(u, 0.72, 2.7, { bevel: 0.04, seg: 1, win: [0.66, 0.9] }); c.color(PALE).prism(g(0.16), 3.35, 0.36, { bevel: 0.1, seg: 1 }); c.color('#c9c3b4').prism(g(-0.35), 3.68, 0.22, { bevel: 0.05, seg: 1 });
  c.color('#e9d9c0').at(0, 2.9, 0, () => { c.box(2.5, 2.2, 0, 2.95, { bevel: 0.05 }); c.color(PALE).box(2.75, 2.4, 2.9, 0.25, { bevel: 0.07, seg: 1 }); for (const d of [90, 180, -90]) side(c, d, d === 180 ? 1.1 : 1.25, () => { c.color('#b5674f'); arched(c, 3, 1.5, 0.98, 0.6, 1.62, 0.06); c.color(DARK); arched(c, 3, 1.5, 1.06, 0.42, 1.38, 0.11); }); });
  // portico
  c.color(MARBLE).at(0, -3.2, 0, () => { c.box(2.7, 1.3, 0, 0.75, { bevel: 0.04 }); posts(c, 4, 2.2, -0.35, 0.75, 2.45, 0.19, 9); c.box(2.8, 1.2, 3.18, 0.42, { bevel: 0.05 }); pediment(c, 3.0, -0.1, 3.58, 0.85, 1.1); }); c.color(DARK); side(c, 0, 2.62, () => { arched(c, 3, 1.6, 0.8, 0.44, 1.4); }); c.color('#d8d1c4'); steps(c, 2.7, -4.25, 6, 0.12, 0.25);
  // skylight
  c.color(PALE).prism(ngon(8, 1.25, Math.PI / 8), 3.85, 0.5, { bevel: 0.04, seg: 1 }); c.glow(true).color('#a9d3dc').cone(1.15, 4.32, 0.85, 8, 0.12); c.glow(false); c.color(PALE).cyl(0.16, 5.05, 0.3, { seg: 8 });
});
add({ id: 'surrogates', name: 'Surrogate’s Courthouse', lon: -74.00424, lat: 40.71358, rank: 4, beside: ['municipal-building', 15.8], front: 211, scale: 0.8, unitMeters: 6.6 }, (c) => {
  // a Paris opera front, statues along the cornice, and the steepest roof downtown
  c.color('#d9d1c2').box(8.7, 7.2, 0, 1.9, { bevel: 0.05, win: [0.85, 0.95] }); c.color(GRANITE).box(8.5, 7.0, 1.85, 2.7, { bevel: 0.04, win: [0.72, 0.88] }); c.color(MARBLE).box(9.0, 7.5, 1.8, 0.2, { bevel: 0.06, seg: 1 }).box(9.1, 7.6, 4.45, 0.36, { bevel: 0.1, seg: 1 }); c.color(GRANITE).box(8.4, 6.9, 4.78, 0.75, { bevel: 0.04, win: [0.72, 0.75] }); c.color(MARBLE).box(8.8, 7.3, 5.48, 0.2, { bevel: 0.06, seg: 1 });
  c.color(SLATE).box(8.3, 6.8, 5.65, 1.55, { bevel: 0.05, taper: 0.8 }); c.color(COPPER).box(6.75, 5.55, 7.15, 0.12, { bevel: 0.04, seg: 1 }); c.color('#a9adae').box(6.4, 5.2, 7.2, 0.14, { bevel: 0.03, seg: 1 }); for (const x of [-3.1, 3.1]) c.color(MARBLE).at(x, 0, 5.8, () => c.box(0.5, 1.2, 0, 1.9, { bevel: 0.05, seg: 1 }));
  for (const d of [0, 90, 180, -90]) side(c, d, d % 180 ? 4.06 : 3.32, () => row(d % 180 ? 4 : 5, d % 180 ? 4.6 : 5.6, (x) => dormer(c, x, 0, 5.68, 0.62, MARBLE, SLATE, true)));
  side(c, 0, 3.6, () => { c.color(MARBLE); posts(c, 8, 5.6, -0.22, 2.0, 2.45, 0.17, 8); c.at(0, -0.15, 4.45, () => c.box(6.2, 0.7, 0, 0.34, { bevel: 0.05, seg: 1 })); row(6, 5.0, (x) => figure(c, x, -0.2, 4.78, 0.75, MARBLE)); c.color(DARK); arched(c, 3, 2.6, 0.1, 0.85, 1.55, 0.12); }); side(c, 180, 3.52, () => { c.color(MARBLE); posts(c, 6, 5.0, -0.08, 2.0, 2.45, 0.15, 6); });
  c.color('#d8d1c4'); steps(c, 3.8, -3.95, 2, 0.1, 0.25);
});
add({ id: 'county-courthouse', name: 'New York County Courthouse', lon: -74.00156, lat: 40.71428, rank: 3, front: 286, snap: false, scale: 0.85, unitMeters: 10 }, (c) => {
  // six sides, a round hall in the middle, and the steps from every courtroom scene
  const hex = (r: number) => ngon(6, r);
  c.color('#d8d1c4').prism(hex(5.1), 0, 0.7, { bevel: 0.05 }); c.color(GRANITE).prism(hex(4.95), 0.65, 2.75, { bevel: 0.05, seg: 1, win: [0.66, 0.68] }); c.color(MARBLE).prism(hex(5.15), 3.3, 0.36, { bevel: 0.1, seg: 1 }); c.color('#cfc8b9').prism(hex(4.5), 3.62, 0.5, { bevel: 0.05, seg: 1, win: [0.66, 0.5] });
  for (const d of [60, 120, 180, 240, 300]) side(c, d, 4.29, () => { c.color(MARBLE); row(8, 4.1, (x) => c.at(x, -0.05, 0.7, () => c.box(0.2, 0.16, 0, 2.6, { bevel: 0 }))); });
  c.color(GRANITE).cyl(2.35, 4.05, 1.0, { seg: 26, bevel: 0.05 }); c.color(DARK); ring(12, 2.33, (x, y, a) => c.at(x, y, 0, () => c.with(() => { c.rotZ((a * 180) / Math.PI + 90); square(c, 1, 0, 4.3, 0.42, 0.5, 0.06); }))); c.color(MARBLE).cyl(2.5, 5.0, 0.2, { seg: 26, bevel: 0.06 }); c.color('#b9b4a8').cone(2.35, 5.18, 0.75, 26, 0.32); c.color('#a9d3dc').cyl(0.7, 5.85, 0.42, { seg: 14, bevel: 0.1 });
  side(c, 0, 4.2, () => { c.color(MARBLE).at(0, -0.45, 0, () => { c.box(6.2, 1.6, 0, 0.8, { bevel: 0.05 }); posts(c, 10, 5.5, -0.5, 0.8, 2.5, 0.2, 9); c.box(6.1, 1.6, 3.28, 0.46, { bevel: 0.05 }); }); pediment(c, 6.4, -0.55, 3.72, 1.2, 1.4); c.color('#cfc5ae'); row(5, 2.9, (x) => figure(c, x, -1.2, 3.82, 0.36 + 0.42 * (1 - Math.abs(x) / 1.9), '#d9cfb8')); for (const [x, z] of [[-3.0, 3.75], [0, 4.85], [3.0, 3.75]] as const) figure(c, x, -0.55, z, 0.75, MARBLE); c.color(DARK); square(c, 3, 2.4, 0.8, 0.55, 1.7, 0.09); });
  c.color('#d8d1c4'); steps(c, 6.6, -5.55, 7, 0.115, 0.24);
});
add({ id: 'engine-31', name: 'Engine Company 31', lon: -74.00114, lat: 40.71731, rank: 4, due: 14.2, front: 304, scale: 0.72, unitMeters: 3.4 }, (c) => {
  // a château for a fire engine: round tower on the corner, red doors, one engine backing in
  const W = '#ead9b8', T = PALE, R = '#56616c';
  c.color(W).at(0, 0.6, 0, () => { c.box(6.6, 7.6, 0, 4.3, { bevel: 0.06, win: [0.95, 1.35] }); c.color(T).box(6.9, 7.9, 1.75, 0.2, { bevel: 0.06, seg: 1 }).box(7.0, 8.0, 4.2, 0.32, { bevel: 0.09, seg: 1 }); c.color(R).box(6.7, 7.7, 4.5, 2.9, { bevel: 0.08, taper: 0.52 }); c.color('#75828d').box(3.55, 4.05, 7.36, 0.16, { bevel: 0.05, seg: 1 }); });
  c.color(R).at(0, 0.6, 7.5, () => { for (const y of [-1.7, 1.7]) c.at(0, y, 0, () => c.cone(0.12, 0, 0.9, 6)); });
  // tall dormers
  side(c, 0, 3.22, () => { dormer(c, -0.7, 0, 4.5, 1.35, T, R); dormer(c, -2.5, 0, 4.5, 0.8, T, R); dormer(c, 1.05, 0, 4.5, 0.8, T, R); }); side(c, 90, 3.3, () => { for (const x of [-0.6, 1.4, 3.3]) dormer(c, x, 0, 4.5, 1.0, T, R); }); side(c, -90, 3.3, () => { for (const x of [-2.6, 0.2]) dormer(c, x, 0, 4.5, 1.0, T, R); });
  // corner tower, and a slim one at the far corner
  c.at(2.95, -2.85, 0, () => { c.color(W).cyl(1.15, 0, 5.6, { seg: 18, bevel: 0.03 }); c.color(T).cyl(1.28, 1.75, 0.2, { seg: 18, bevel: 0.05 }).cyl(1.36, 5.45, 0.32, { seg: 18, bevel: 0.08 }); c.color(DARK); for (const a of [-55, -15, 25, 65]) c.with(() => { c.rotZ(a); c.at(0, -1.13, 0); square(c, 1, 0, 2.4, 0.4, 0.95, 0.07); square(c, 1, 0, 4.1, 0.4, 0.8, 0.07); }); c.color(R).cone(1.45, 5.75, 3.6, 18, 0.03); c.color(P.gold).ball(0.15, 9.4, 7, 5); c.cone(0.06, 9.4, 0.8, 5); });
  c.at(-3.2, -3.1, 0, () => { c.color(T).cyl(0.4, 2.4, 3.0, { seg: 10, bevel: 0.05 }); c.color(R).cone(0.55, 5.35, 1.8, 10, 0.04); });
  // three red doors
  side(c, 0, 3.22, () => { c.color('#d5382f'); row(3, 3.7, (x) => c.at(x - 0.75, 0, 0, () => fwd(c, [[-0.56, 0], [0.56, 0], [0.56, 1.1], [0.36, 1.42], [-0.36, 1.42], [-0.56, 1.1]], 0.02, 0.09))); c.color(T); row(4, 4.95, (x) => c.at(x - 0.6, -0.05, 0, () => c.box(0.2, 0.26, 0, 1.6, { bevel: 0.03, seg: 1 }))); c.color('#c9b48b').at(-0.75, -0.08, 1.95, () => c.box(3.2, 0.1, 0, 0.32, { bevel: 0.02, seg: 1 })); });
  c.at(-0.75, -4.6, 0, () => { c.color('#d5382f').box(1.05, 2.0, 0.28, 0.75, { bevel: 0.08, seg: 1 }); c.at(0, -0.55, 1.0, () => c.box(1.0, 0.8, 0, 0.35, { bevel: 0.08, seg: 1 })); c.color('#e9edf0').at(0, 0.35, 1.03, () => c.box(0.5, 1.3, 0, 0.14, { bevel: 0.02, seg: 1 })); c.color('#2f2e38'); for (const y of [-0.6, 0.6]) for (const s of [-1, 1]) c.at(s * 0.5, y, 0.28, () => c.with(() => { c.rotY(90); c.cyl(0.27, -0.06, 0.12, { seg: 8, bevel: 0 }); })); });
  flag(c, -0.7, -3.5, 1.9, 1.5);
});

// ------------------------------------------------------------- armories
add({ id: 'park-ave-armory', name: 'Park Avenue Armory', lon: -73.96550, lat: 40.76723, rank: 3, front: 299, scale: 0.85, unitMeters: 11.5 }, (c) => {
  // a red toy fort on the avenue with a train shed behind it
  const B = '#b3523f', T = '#e0cdb0';
  shed(c, 5.3, -2.3, 5.4, 1.35, 1.85, B, '#8d9aa2', '#6f7d86', 7); c.color('#cfe3e6').at(0, 1.55, 3.05, () => c.box(1.1, 6.6, 0, 0.32, { bevel: 0.05, seg: 1 })); c.color(T); for (const z of [0.45, 0.9]) c.at(0, 1.55, z, () => c.box(5.42, 7.8, 0, 0.09, { bevel: 0.02, seg: 1 }));
  c.at(0, 1.55, 1.36, () => { for (const s of [90, -90]) side(c, s, 2.62, () => row(15, 7.2, (x) => c.at(x, 0, 0, () => c.box(0.26, 0.18, 0, 0.26, { bevel: 0 })))); side(c, 180, 3.82, () => row(9, 5.0, (x) => c.at(x, 0, 0, () => c.box(0.26, 0.18, 0, 0.26, { bevel: 0 })))); });
  c.at(0, -3.75, 0, () => { block(c, 5.3, 2.7, 0, 2.15, B, T, [0.42, 0.62], 0.08); c.color(B).at(0, 0.15, 2.2, () => c.box(4.6, 1.9, 0, 0.6, { bevel: 0.04, seg: 1, win: [0.42, 0.6] })); c.color('#9b9a96').at(0, 0.15, 2.76, () => c.box(4.3, 1.6, 0, 0.1, { bevel: 0.03, seg: 1 })); c.color(T).at(0, 0, 0, () => c.box(5.5, 2.9, 0, 0.35, { bevel: 0.04, seg: 1 })); });
  for (const x of [-2.2, 2.2]) keep(c, x, -4.85, 1.0, 3.15, B, T, { merlon: 0.22, win: [0.34, 0.62] }); keep(c, 0, -5.05, 1.35, 3.95, B, T, { d: 1.2, merlon: 0.26 });
  side(c, 0, 5.65, () => { c.color(T); arched(c, 1, 0, 0, 0.95, 1.35, 0.08); c.color('#6d4030'); arched(c, 1, 0, 0, 0.7, 1.15, 0.13); c.color(DARK); arched(c, 2, 0.55, 2.2, 0.24, 1.15); }); c.color(T); steps(c, 1.3, -5.85, 3, 0.09, 0.16); flag(c, 0, -5.05, 4.15, 1.9);
});
add({ id: 'armory-69', name: '69th Regiment Armory', lon: -73.98424, lat: 40.74137, rank: 4, due: 13.6, front: 119, scale: 0.85, unitMeters: 10 }, (c) => {
  // no battlements: one great stone arch, and the vault of the drill hall rising behind
  const B = '#a9654c', T = '#e6d5b6';
  shed(c, 5.7, -2.8, 5.0, 1.75, 2.35, B, '#c3cbcd', '#99a5aa', 8); side(c, 180, 5.0, () => { c.color(DARK); arched(c, 3, 2.6, 1.9, 0.7, 1.35); }); for (const s of [90, -90]) side(c, s, 2.85, () => { c.at(s > 0 ? 1.1 : -1.1, 0, 0); c.color(T); row(8, 7.0, (x) => c.at(x, -0.05, 0, () => c.box(0.26, 0.2, 0, 1.75, { bevel: 0.03, seg: 1 }))); });
  c.at(0, -3.85, 0, () => { c.color(T).box(6.0, 2.5, 0, 0.6, { bevel: 0.05, seg: 1 }); block(c, 5.8, 2.3, 0.55, 1.75, B, T, [0.55, 0.85], 0.1); c.color('#5f7f78').box(5.6, 2.1, 2.42, 0.75, { bevel: 0.05, taper: 0.86, seg: 1 }); c.color('#9aa7a3').box(4.85, 1.85, 3.13, 0.1, { bevel: 0.03, seg: 1 }); });
  for (const x of [-2.4, 2.4]) c.at(x, -4.95, 0, () => { c.color(B).box(1.1, 0.5, 0, 2.55, { bevel: 0.05, seg: 1, win: [0.45, 0.85] }); c.color(T).box(1.25, 0.62, 2.5, 0.18, { bevel: 0.05, seg: 1 }); }); side(c, 0, 4.85, () => { for (const x of [-1.6, -0.0, 1.6]) if (x) dormer(c, x, 0, 2.42, 0.42, T, '#5f7f78'); });
  // the arch, the portcullis in it, the eagle over it
  side(c, 0, 4.98, () => { c.color(T); arched(c, 1, 0, 0, 2.15, 2.65, 0.36); c.color('#5a4038'); arched(c, 1, 0, 0, 1.5, 2.15, 0.42); c.color('#2f2e38'); row(5, 1.0, (x) => c.at(x, -0.44, 0, () => c.box(0.06, 0.05, 0, 1.75, { bevel: 0 }))); for (const z of [0.5, 0.95, 1.4]) c.at(0, -0.45, z, () => c.box(1.3, 0.04, 0, 0.06, { bevel: 0 }));
    c.color('#f6ead2').at(0, -0.36, 2.45, () => { c.ball(0.2, 0.2, 8, 6); for (const s of [-1, 1]) c.with(() => { c.rotY(s * -18); c.at(s * 0.35, 0, 0.12, () => c.box(0.6, 0.16, 0, 0.24, { bevel: 0.05, seg: 1 })); }); }); }); for (const x of [-1.9, 1.9]) flag(c, x, -5.1, 3.1, 1.5, x < 0 ? P.red : P.blue);
});
add({ id: 'kingsbridge-armory', name: 'Kingsbridge Armory', lon: -73.89820, lat: 40.86833, rank: 2, front: 207, scale: 0.95, unitMeters: 18 }, (c) => {
  // the biggest armory of them all: a whole curved field of roof, and two witch-hat towers at the gate
  const B = '#b0583f', T = '#e4d0ad', R = '#6d7d80';
  c.color(B).at(0, 0.45, 0, () => c.box(9.9, 5.5, 0, 1.5, { bevel: 0.05, seg: 1, win: [0.5, 0.75] })); c.color(T).at(0, 0.45, 1.42, () => c.box(10.1, 5.7, 0, 0.16, { bevel: 0.05, seg: 1 }));
  // the roof runs across, not back
  c.with(() => { c.at(0, 0.45, 0); c.rotZ(90); const n = 12, arc = (a: number, b: number): V2[] => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * 2 - 1; return [-t * a, 1.52 + b * (1 - Math.abs(t) ** 1.9)] as V2; }); c.color('#9fb0b2'); through(c, arc(2.65, 1.5), 4.85, -4.85, 0.05); c.color('#85989b'); if (Clay.quality === 1) row(7, 9.0, (y) => c.at(0, y, 0, () => through(c, arc(2.7, 1.56), 0.07, -0.07))); c.color('#d5e6e8').at(0, 0, 2.98, () => c.box(0.7, 8.6, 0, 0.2, { bevel: 0.04, seg: 1 })); });
  // head house along the street
  c.at(0, -2.55, 0, () => { block(c, 9.7, 0.9, 0, 1.1, B, T, [0.42, 0.52], 0.06); merlons(c, 9.7, 0.9, 1.26, 0.2, 2.4); });
  for (const x of [-0.78, 0.78]) drum(c, x, -3.05, 0.5, 2.75, B, T, { cone: 1.7, roof: R }); c.color(B).at(0, -2.75, 0, () => c.box(1.1, 0.9, 0, 2.35, { bevel: 0.04, seg: 1 })); c.color(T).at(0, -2.75, 2.3, () => c.box(1.2, 1.0, 0, 0.16, { bevel: 0.04, seg: 1 })); side(c, 0, 3.2, () => { c.color(T); arched(c, 1, 0, 0, 0.86, 1.4, 0.06); c.color('#2f2e38'); arched(c, 1, 0, 0, 0.62, 1.2, 0.1); c.color(DARK); square(c, 3, 0.6, 1.62, 0.15, 0.42); });
  for (const x of [-3.5, 3.2]) { drum(c, x, -2.5, 0.42, 1.55, B, T, { cone: 0.95, roof: R }); } for (const x of [-4.75, 4.6]) keep(c, x, -2.35, 0.85, 1.9, B, T, { merlon: 0.2 });
  side(c, 180, 3.22, () => { c.color(DARK); arched(c, 12, 8.6, 0.5, 0.36, 0.75); }); c.color('#8ab465').at(0, -3.62, 0, () => { for (const s of [-1, 1]) c.at(s * 2.9, 0.15, 0, () => c.box(3.8, 0.6, 0, 0.08, { bevel: 0.03, seg: 1 })); }); flag(c, 0, -2.75, 2.45, 1.5);
});
add({ id: 'bedford-armory', name: '23rd Regiment Armory', lon: -73.95378, lat: 40.67843, rank: 4, due: 13.2, front: 105, scale: 0.85, unitMeters: 14 }, (c) => {
  // Castle Grayskull: dark red towers of every height, one of them far too tall
  const B = '#93402f', T = '#a9543f', S = '#7d4a3c';
  shed(c, 4.3, -1.6, 5.1, 1.1, 1.3, B, '#77848b', '#626f77', 7); for (const s of [90, -90]) side(c, s, 2.15, () => { c.at(s > 0 ? 1.75 : -1.75, 0, 0); c.color(S); row(11, 6.3, (x) => c.at(x, -0.04, 0, () => c.box(0.16, 0.2, 0, 1.15, { bevel: 0.02, seg: 1 }))); });
  c.at(0, -3.0, 0, () => { c.color(S).box(4.2, 2.9, 0, 0.45, { bevel: 0.05, seg: 1 }); block(c, 4.1, 2.8, 0.4, 1.3, B, T, [0.42, 0.62], 0.06); merlons(c, 4.15, 2.85, 1.85, 0.24, 2.3); c.color('#5c4a48').hip(3.5, 2.2, 1.8, 0.75, 1.6); });
  // the gable and the gate
  c.color(B); through(c, [[-0.75, 0], [0.75, 0], [0.75, 2.15], [0, 2.95], [-0.75, 2.15]], -3.6, -4.55, 0.04); side(c, 0, 4.56, () => { c.color(T); arched(c, 1, 0, 0, 1.0, 1.35, 0.06); c.color('#2a2527'); arched(c, 1, 0, 0, 0.74, 1.15, 0.1); c.color(T); row(4, 0.45, (x) => c.at(x, -0.12, 0, () => c.box(0.05, 0.04, 0, 0.95, { bevel: 0 }))); c.color(DARK); arched(c, 3, 0.7, 1.55, 0.18, 0.55); });
  drum(c, -0.95, -4.45, 0.42, 2.35, B, T, { merlon: 0.2 }); drum(c, 0.95, -4.45, 0.42, 2.35, B, T, { merlon: 0.2 }); drum(c, -1.95, -4.3, 0.58, 4.3, B, T, { merlon: 0.27 }); drum(c, 1.95, -4.2, 0.5, 2.75, B, T, { merlon: 0.24 }); c.at(-1.95, -4.3, 4.65, () => { c.color(B).cyl(0.36, 0, 0.7, { seg: 12, bevel: 0.04 }); c.color(T).cyl(0.44, 0.66, 0.16, { seg: 12, bevel: 0.04 }); });
  for (const s of [-1, 1]) { drum(c, s * 2.05, -1.35, 0.36, 1.9, B, T, { merlon: 0.19, slits: false }); drum(c, s * 2.0, 4.95, 0.36, 1.7, B, T, { merlon: 0.19, slits: false }); }
  c.color('#d8c3a5'); steps(c, 0.9, -4.85, 2, 0.08, 0.15); flag(c, -1.95, -4.3, 5.4, 1.4);
});

// It has stood since 1909, so the years after take it too, with the spires it has since lost.
bridge({ id: 'queensboro-bridge', name: 'Queensboro Bridge', rank: 1, span: { road: 'Queensboro Bridge', main: 360, total: 1130, ends: [[-73.9606, 40.7588], [-73.9493, 40.7537]] } }, { tower: '', deck: '', cable: '', towerH: 8, width: 2.6, build: (c, H) => {
  // a cantilever: chords that rise to four towers, two on the island and one on each shore, and no cables at all
  const B = ERA ? '#a98a6c' : '#c6ab86', towers = [-0.74, -0.11, 0.23, 0.75], top = (u: number) => { let h = 2.9; for (const t of towers) h = Math.max(h, 6.0 - Math.abs(u - t) * 18); return h; };
  c.color('#8f7760').box(H * 2, 2.3, 1.5, 0.35, { bevel: 0.05 }); c.color(B).box(H * 1.9, 2.1, 2.35, 0.14, { bevel: 0 });
  // each stretch of truss starts and ends at a tower, so the peaks are sharp
  const us: number[] = [], ends = [-0.96, ...towers, 0.97]; for (let k = 0; k < 5; k++) { const n = [4, 12, 8, 10, 4][k]; for (let i = 0; i < n; i++) us.push(ends[k] + ((ends[k + 1] - ends[k]) * i) / n); } us.push(0.97);
  for (const s of [-1.1, 1.1]) { c.color(B); c.tube(us.map((u) => [u * H, s, top(u) + 0.3] as [number, number, number]), 0.12, 4); for (let i = 0; i + 1 < us.length; i++) { const [u, v] = [us[i], us[i + 1]], up = i % 2 ? 1 : 0; c.tube([[(up ? u : v) * H, s, 1.8], [(up ? v : u) * H, s, top(up ? v : u) + 0.3]], 0.06, 3); if (!far()) c.tube([[u * H, s, 1.8], [u * H, s, top(u) + 0.3]], 0.045, 3); } }
  for (const t of towers) { c.at(t * H, 0, 0, () => { c.color('#c9bda9').box(1.0, 2.9, 0, 1.6, { bevel: 0.05, seg: 1 }); c.color(B); for (const z of [4.4, 6.0]) c.box(0.3, 2.3, z, 0.22, { bevel: 0 }); }); for (const s of [-1.1, 1.1]) c.at(t * H, s, 0, () => { c.color(B).box(0.42, 0.42, 1.6, 4.9, { bevel: 0.03, seg: 1 }); if (ERA) pin(c, 0, 0, 6.5, 0.26, 1.2, 6); else c.color('#e0cba8').dome(0.27, 6.48, 0.36, 7, 2); }); }
} });
