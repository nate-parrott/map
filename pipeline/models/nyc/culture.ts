// Art on the street, and places known from films, photographs, records and paintings.
// Same conventions as landmarks.ts: about 10 units across, -y is the front.
import { archShape, Clay, ngon, rect, type V2, type V3 } from '../../clay.ts';
import { add, flag, P, ring, tree } from '../landmark.ts';

const SKIN = ['#8a5a3f', '#e8b894', '#c68a62', '#6b4331'], COATS = ['#d5473c', '#3f78b5', '#f0bd4f', '#4aa39a', '#7a4f8c', '#fbf5e8', '#3d3a40', '#ee8a3c'];
const person = (c: Clay, x: number, y: number, z: number, i: number, k = 1, hat = '') => c.at(x, y, z, () => { c.scale(k); c.color(COATS[i % COATS.length]).cyl(0.24, 0, 0.78, { top: 0.15, seg: 8, bevel: 0.06 }); c.color(SKIN[(i * 3 + (i >> 2)) % 4]).ball(0.19, 0.95, 8, 6); if (hat) c.color(hat).cyl(0.27, 1.02, 0.06, { seg: 10, bevel: 0.02 }).cyl(0.17, 1.05, 0.19, { seg: 10, bevel: 0.05 }); });
/** the same thing on the front and the back, for buildings whose real front looks away from the usual view */
const both = (c: Clay, fn: () => void) => { c.with(fn); c.with(() => { c.rotZ(180); fn(); }); };
const plaza = (c: Clay, r: number, col = '#d9cdbb') => c.color(col).cyl(r, 0, 0.22, { seg: 32, bevel: 0.1 });
/** stands whatever is built around the origin on one corner, long diagonal upright */
const onCorner = (c: Clay, z: number, fn: () => void, turn = 0) => c.with(() => { c.at(0, 0, z).rotZ(turn).rotX(54.7356).rotZ(45); fn(); });
const windows = (c: Clay, n: number, rows: number, w: number, z0: number, dz: number, y: number, pw: number, ph: number, col = '#47525f') => { c.color(col); for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) c.at(n > 1 ? -w / 2 + (w * i) / (n - 1) : 0, y, z0 + r * dz, () => c.box(pw, 0.16, 0, ph, { bevel: 0.04 })); };
const bench = (c: Clay, x: number, y: number, z: number, rot = 0) => c.at(x, y, z, () => { c.rotZ(rot); c.color('#8f6a3f').box(1.9, 0.55, 0.4, 0.14, { bevel: 0.04 }); c.at(0, 0.3, 0.6, () => c.box(1.9, 0.12, 0, 0.6, { bevel: 0.04 })); c.color('#3d3a40'); for (const s of [-1, 1]) c.at(s * 0.75, 0.05, 0, () => c.box(0.12, 0.5, 0, 0.42, { bevel: 0 })); });
/** letters drawn with a tube, each about 0.6 × 0.72 */
const GLYPH: Record<string, V2[][]> = { R: [[[-0.24, 0], [-0.24, 0.72], [0.2, 0.68], [0.24, 0.42], [-0.2, 0.35]], [[-0.02, 0.35], [0.26, 0]]], A: [[[-0.3, 0], [0, 0.72], [0.3, 0]], [[-0.17, 0.27], [0.17, 0.27]]], D: [[[-0.24, 0.02], [-0.24, 0.7], [0.08, 0.66], [0.26, 0.36], [0.08, 0.05], [-0.22, 0.02]]], I: [[[0, 0], [0, 0.72]]], E: [[[0.24, 0], [-0.22, 0], [-0.22, 0.72], [0.24, 0.72]], [[-0.22, 0.37], [0.16, 0.37]]], S: [[[-0.24, 0.06], [0.1, 0], [0.24, 0.18], [0.1, 0.35], [-0.12, 0.39], [-0.22, 0.56], [-0.06, 0.72], [0.22, 0.66]]], T: [[[0, 0], [0, 0.72]], [[-0.26, 0.72], [0.26, 0.72]]], U: [[[-0.24, 0.72], [-0.22, 0.12], [0, 0], [0.22, 0.12], [0.24, 0.72]]], N: [[[-0.23, 0], [-0.23, 0.72], [0.23, 0], [0.23, 0.72]]], O: [[[-0.28, 0.36], [-0.16, 0.68], [0.16, 0.68], [0.28, 0.36], [0.16, 0.04], [-0.16, 0.04], [-0.28, 0.36]]] };
const letter = (c: Clay, ch: string, x: number, y: number, z: number, k = 1, r = 0.09) => { for (const path of GLYPH[ch]) c.tube(path.map(([a, b]) => [x + a * k, y, z + b * k] as V3), r, 5); };

// ------------------------------------------------------------- Art
add({ id: 'alamo-cube', name: 'The Cube', lon: -73.99102, lat: 40.72988, rank: 3, front: 190, snap: false, scale: 0.6, unitMeters: 0.8 }, (c) => {
  plaza(c, 4.4); c.color('#4a4a52').cyl(0.9, 0.2, 0.28, { seg: 20, bevel: 0.08 }).cyl(0.35, 0.4, 0.6, { seg: 12, bevel: 0.05 });
  const a = 2.15, z = 0.75 + a * Math.sqrt(3);
  onCorner(c, z, () => {
    c.color('#2f3038'); c.box(a * 2, a * 2, -a, a * 2, { bevel: 0.14 });
    // ledges and hollows, a different arrangement on every face
    const faces: [() => void, number][] = [[() => {}, 0], [() => c.rotX(90), 1], [() => c.rotX(-90), 2], [() => c.rotY(90), 3], [() => c.rotY(-90), 4]];
    for (const [turn, i] of faces) c.with(() => { turn(); c.rotZ(i * 90); c.color('#4c4e59').at(-0.55, 0.5, a - 0.02, () => c.box(2.3, 2.3, 0, 0.2, { bevel: 0.07 })); c.color('#1d1e24').at(-0.75, 0.75, a + 0.1, () => c.box(1.2, 1.2, 0, 0.16, { bevel: 0.04 })); c.color('#4c4e59').at(1.3, -1.2, a - 0.02, () => c.box(0.75, 1.1, 0, 0.26, { bevel: 0.07 })); c.at(-1.0, -1.45, a - 0.02, () => c.cyl(0.42, 0, 0.2, { seg: 14, bevel: 0.06 })); });
  }, 8);
  person(c, -2.2, -2.5, 0.2, 2, 1.05); person(c, 2.7, -2.0, 0.2, 1, 1.05); tree(c, 3.2, 1.9, 0.7, 0.2);
});
add({ id: 'balloon-rabbit', name: 'Balloon Rabbit', lon: -73.99000, lat: 40.73036, rank: 4, front: 200, snap: false, scale: 0.6, unitMeters: 1.1 }, (c) => {
  plaza(c, 4.6, '#cfc8bd'); c.color('#39434e').at(0, 2.2, 0.15, () => c.box(6.4, 2.6, 0, 8.2, { bevel: 0.14, win: [1.0, 1.1], glass: true }));
  c.color('#f1ece0').at(0, -1.1, 0.15, () => c.cyl(2.7, 0, 0.4, { seg: 28, bevel: 0.12 }));
  c.at(0, -1.1, 0.55, () => {
    const red = '#e2272f', sausage = (p: V3, q: V3, r: number) => { c.color(red).tube([p, q], r, 14); for (const [x, y, z] of [p, q]) c.blob(x, y, z, r, { lump: 0, seg: 14 }); };
    for (const s of [-1, 1]) { sausage([s * 0.75, 0.5, 0.6], [s * 0.95, -0.9, 0.55], 0.55); sausage([s * 0.5, -0.5, 2.5], [s * 0.6, -1.15, 1.5], 0.38); sausage([s * 0.42, 0.1, 4.6], [s * 0.62, 0.35, 7.1], 0.44); }
    sausage([0, 0.5, 1.2], [0, -0.1, 2.7], 0.85); sausage([0, -0.15, 3.7], [0, -0.75, 3.75], 0.62); c.blob(0, 1.35, 1.0, 0.42, { lump: 0, seg: 10 }); c.blob(0, -1.45, 3.7, 0.16, { lump: 0, seg: 8 });
    c.color('#ffd9d2'); for (const [x, y, z, r] of [[-0.35, -0.72, 4.25, 0.14], [-0.5, -0.45, 2.5, 0.17], [-0.75, 0.0, 6.4, 0.1], [0.4, 0.0, 6.2, 0.1]]) c.blob(x, y, z, r, { lump: 0, seg: 7 });
  });
});
add({ id: 'red-cube', name: 'Red Cube', lon: -74.01041, lat: 40.70891, rank: 4, front: 200, snap: false, scale: 0.6, unitMeters: 1.1, beside: ['nyse', 14.6] }, (c) => {
  plaza(c, 4.6, '#e3dccd'); c.color('#8b8d92').cyl(0.6, 0.2, 0.2, { seg: 14, bevel: 0.05 });
  // a cube on its corner, pulled tall, with a hole clean through
  c.with(() => {
    c.at(0, 0, 0.35).scale(1, 1, 1.42);
    const a = 1.95; onCorner(c, a * Math.sqrt(3), () => {
      const face = rect(a * 2, a * 2), hole = ngon(26, 0.92);
      c.color('#e0312b').slab(face, a * 2, { bevel: 0.05, holes: [hole] });
      c.color('#b9bec4'); for (let k = -3; k <= 3; k++) c.tube([...ngon(26, 0.9).map(([x, z]) => [x, k * a * 0.3, z] as V3)], 0.06, 5, true);
    }, 138);
  });
  person(c, -2.6, -2.3, 0.2, 3, 1.0); person(c, -2.0, -2.8, 0.2, 5, 1.0); person(c, 2.8, -1.7, 0.2, 6, 1.0);
});
add({ id: 'fearless-girl', name: 'Fearless Girl', lon: -74.01060, lat: 40.70668, rank: 4, front: 205, snap: false, scale: 0.5, unitMeters: 0.35, beside: ['nyse', 14.9] }, (c) => {
  c.color('#b4aa9c').cyl(3.4, 0, 0.25, { seg: 30, bevel: 0.1 }); c.color('#a2988b'); for (const [x, y] of [[-1.6, -1.5], [0.2, -2.2], [1.9, -1.3], [2.2, 0.7], [-2.2, 0.5], [0.9, 2.0], [-1.0, 1.9]]) c.at(x, y, 0.18, () => c.box(0.8, 0.6, 0, 0.12, { bevel: 0.05, r: 0.15 }));
  c.color('#a67a48'); for (const s of [-1, 1]) { c.at(s * 0.55, 0, 0.2, () => { c.cyl(0.3, 0, 2.3, { top: 0.26, seg: 10, bevel: 0.04 }); c.blob(0, -0.22, 0.25, 0.42, { squash: 0.6, lump: 0 }); }); c.tube([[s * 0.72, 0, 5.2], [s * 1.75, 0.15, 4.3]], 0.24, 8); c.tube([[s * 1.75, 0.15, 4.3], [s * 0.85, -0.12, 3.75]], 0.22, 8); c.blob(s * 1.72, 0.14, 4.3, 0.25, { lump: 0 }); }
  c.at(0, 0, 0, () => c.lathe([[1.7, 2.15], [1.62, 2.3], [1.15, 3.2], [0.78, 3.9], [0.82, 4.8], [0.66, 5.45], [0.3, 5.7], [0, 5.7]], 22)); c.cyl(0.27, 5.5, 0.6, { seg: 10, bevel: 0.02 });
  c.blob(0, -0.05, 6.75, 0.92, { squash: 1.04, lump: 0, seg: 16 }); c.color('#85602f').blob(0, 0.3, 7.04, 0.96, { lump: 0.03, seg: 14 }); c.tube([[0, 1.0, 7.4], [0, 1.65, 7.35], [0.2, 2.0, 6.6], [0.35, 1.95, 5.8]], 0.33, 8); c.color('#a67a48').blob(0, -0.98, 6.65, 0.15, { lump: 0 });
});
add({ id: 'crack-is-wack', name: 'Crack Is Wack', lon: -73.93183, lat: 40.80475, rank: 4, front: 200, snap: false, scale: 0.6, unitMeters: 1.2 }, (c) => {
  c.color('#7fae86').box(10, 9, 0, 0.2, { bevel: 0.08 }); c.color('#5f97a8').at(0, -1.2, 0.1, () => c.box(7.4, 5.4, 0, 0.18, { bevel: 0.03 })); c.color(P.white); for (const s of [-1, 1]) c.at(s * 3.3, -1.2, 0.2, () => c.box(0.12, 5.2, 0, 0.14, { bevel: 0 })); c.at(0, -2.4, 0.2, () => c.box(6.6, 0.12, 0, 0.14, { bevel: 0 }));
  c.color('#f2742b').at(0, 1.9, 0.1, () => c.box(8, 0.8, 0, 5.4, { bevel: 0.12 }));
  // our own squiggles, front and back
  c.at(0, 1.9, 0, () => both(c, () => {
    const ink = (pts: V2[], r = 0.13, closed = false) => c.tube(pts.map(([x, z]) => [x, -0.45, z] as V3), r, 6, closed);
    c.color('#2b2a30'); ink([[-3.7, 0.5], [3.7, 0.5], [3.7, 5.1], [-3.7, 5.1]], 0.1, true);
    for (const [x, f] of [[-2.5, 1], [0.1, -1], [2.5, 1]]) { ink(ngon(12, 0.42).map(([a, b]) => [x + a, 3.9 + b] as V2), 0.12, true); ink([[x, 3.45], [x + f * 0.15, 2.3]]); ink([[x + f * 0.15, 2.3], [x - 0.6, 1.6], [x - 0.5, 0.95]]); ink([[x + f * 0.15, 2.3], [x + 0.7, 1.7], [x + 1.0, 1.0]]); ink([[x - 0.85, 3.1 + f * 0.5], [x - 0.3, 2.9], [x, 3.1], [x + 0.4, 2.85], [x + 0.85, 3.2 - f * 0.4]]); }
    for (const x of [-1.2, 1.3]) ink([[x - 0.25, 4.6], [x + 0.2, 4.1], [x - 0.2, 3.5], [x + 0.2, 2.9], [x - 0.1, 2.3]], 0.09);
  }));
  person(c, -1.6, -2.6, 0.25, 1, 1.3); person(c, 1.7, -1.2, 0.25, 2, 1.3); c.color('#e8f06a').ball(0.16, 2.6, 8, 6); tree(c, -4.2, 3.4, 0.9, 0.1); tree(c, 4.3, 3.0, 0.8, 0.1);
});
add({ id: 'days-end', name: 'Day’s End', lon: -74.0106, lat: 40.7391, rank: 4, front: 209, snap: false, scale: 0.7, unitMeters: 9.5, water: true, beside: ['little-island', 14.4] }, (c) => {
  // a pier shed with everything but its edges gone
  const W = 5.2, D = 1.25, H = 1.5, T = 2.35, r = 0.09; c.color('#c9d0d4');
  for (let i = 0; i <= 6; i++) { const x = -W + (i * W) / 3; c.tube([[x, -D, 0], [x, -D, H], [x, -D * 0.45, H + 0.15], [x, -D * 0.45, T - 0.15], [x, 0, T], [x, D * 0.45, T - 0.15], [x, D * 0.45, H + 0.15], [x, D, H], [x, D, 0]], r, 6); }
  for (const [y, z] of [[-D, H], [D, H], [-D * 0.45, T - 0.15], [D * 0.45, T - 0.15], [0, T]]) c.tube([[-W, y, z], [W, y, z]], r, 6);
  c.color('#8a8076'); for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) c.at(-W + (i * W) / 3, s * D, 0, () => c.cyl(0.16, 0, 0.28, { seg: 8, bevel: 0.04 }));
});
add({ id: 'alice', name: 'Alice in Wonderland', lon: -73.96656, lat: 40.77503, rank: 4, front: 200, snap: false, scale: 0.55, unitMeters: 0.6 }, (c) => {
  plaza(c, 4.8, '#cfc5b3'); const B = '#9a7646', D = '#7b5c36', cap = (x: number, y: number, r: number, h: number) => c.at(x, y, 0.2, () => { c.color(D).cyl(r * 0.28, 0, h, { seg: 12, bevel: 0.02 }); c.color(B).lathe([[r * 0.2, h - r * 0.12], [r * 0.95, h - r * 0.08], [r, h + r * 0.06], [r * 0.82, h + r * 0.28], [r * 0.45, h + r * 0.42], [0, h + r * 0.46]], 20); });
  cap(0, 0.4, 2.0, 1.7); cap(-2.2, -1.1, 1.0, 1.0); cap(2.3, -1.2, 0.9, 0.85); cap(1.0, -2.4, 0.65, 0.5); cap(-0.9, -2.6, 0.5, 0.4);
  c.at(0, 0.5, 2.6, () => { // Alice
    c.color(B).lathe([[1.35, 0], [1.25, 0.25], [0.62, 1.25], [0.6, 1.9], [0.3, 2.3], [0, 2.3]], 18); for (const s of [-1, 1]) { c.tube([[s * 0.5, 0, 2.0], [s * 1.2, -0.3, 1.8], [s * 1.75, -0.35, 2.15]], 0.17, 7); c.tube([[s * 0.4, -0.7, 0.4], [s * 0.45, -1.5, 0.15], [s * 0.45, -1.6, -0.7]], 0.2, 7); }
    c.blob(0, -0.05, 2.9, 0.62, { lump: 0, seg: 14 }); c.color(D).blob(0, 0.2, 2.95, 0.68, { lump: 0.04, seg: 12 }); c.tube([[-0.5, 0.35, 3.0], [-0.65, 0.5, 2.2], [-0.5, 0.5, 1.5]], 0.28, 7); c.tube([[0.5, 0.35, 3.0], [0.65, 0.5, 2.2], [0.5, 0.5, 1.5]], 0.28, 7);
  });
  c.at(2.7, 0.1, 0.2, () => { c.color(B).cyl(0.62, 0, 2.2, { top: 0.42, seg: 12, bevel: 0.1 }); c.blob(0, 0, 2.55, 0.5, { lump: 0 }); c.color(D).cyl(0.75, 2.8, 0.1, { seg: 16, bevel: 0.03 }).cyl(0.48, 2.85, 1.0, { top: 0.6, seg: 16, bevel: 0.06 }); }); // Hatter
  c.at(-2.8, 0.2, 0.2, () => { c.color(B).blob(0, 0, 0.9, 0.75, { squash: 1.25, lump: 0 }); c.blob(0, -0.1, 2.1, 0.5, { lump: 0 }); for (const s of [-1, 1]) c.tube([[s * 0.2, 0.05, 2.4], [s * 0.28, 0.15, 3.1], [s * 0.45, 0.1, 3.6]], 0.15, 7); c.color(P.gold).at(0.55, -0.6, 1.1, () => c.with(() => { c.rotX(90); c.cyl(0.32, 0, 0.12, { seg: 14, bevel: 0.04 }); })); }); // White Rabbit
  tree(c, -3.6, 2.6, 0.85, 0.15); tree(c, 3.7, 2.5, 0.9, 0.15);
});
add({ id: 'balto', name: 'Balto', lon: -73.97103, lat: 40.76997, rank: 4, front: 205, snap: false, scale: 0.55, unitMeters: 0.5 }, (c) => {
  c.color('#9ccb74').cyl(4.4, 0, 0.25, { seg: 28, bevel: 0.1 }); c.color('#8d8780').blob(0, 0.3, 0.5, 3.0, { squash: 0.5, lump: 0.16, seg: 14, seed: 4 }); c.color('#9c968e').blob(0.6, 0, 1.2, 2.1, { squash: 0.55, lump: 0.14, seg: 12, seed: 2 });
  c.at(0, 0, 2.1, () => {
    const B = '#7a5a38', G = '#d9a441'; c.color(B); for (const [x, y] of [[-1.15, -0.42], [-1.15, 0.42], [1.3, -0.42], [1.3, 0.42]]) { c.tube([[x, y, 1.6], [x + 0.08, y, 0.8], [x - 0.06, y, 0]], 0.24, 7); c.blob(x - 0.15, y, 0.1, 0.27, { squash: 0.65, lump: 0 }); }
    c.blob(0.9, 0, 1.75, 0.88, { squash: 0.9, lump: 0.03, seg: 12 }); c.blob(-0.8, 0, 1.85, 0.98, { squash: 0.95, lump: 0.03, seg: 12 }); c.color(G).blob(0.05, 0, 2.08, 0.93, { squash: 0.68, lump: 0.02, seg: 12 }).blob(0.95, 0, 2.18, 0.6, { squash: 0.65, lump: 0.02 });
    c.color(B).tube([[-1.2, 0, 2.2], [-1.7, 0, 2.95]], 0.55, 9); c.blob(-1.9, 0, 3.3, 0.6, { lump: 0.02, seg: 12 }); c.blob(-2.45, 0, 3.15, 0.34, { squash: 0.8, lump: 0 }); c.color(G).blob(-2.75, 0, 3.22, 0.15, { lump: 0 }); for (const s of [-1, 1]) { c.color(B).at(-1.75, s * 0.33, 3.65, () => c.cone(0.22, 0, 0.55, 7)); c.color(G).at(-1.75, s * 0.33, 4.0, () => c.ball(0.09, 0, 6, 4)); }
    c.color(B).tube([[1.55, 0, 2.1], [2.1, 0, 2.7], [1.9, 0, 3.35], [1.4, 0, 3.4]], 0.3, 8); c.color('#b8863c').tube([[-1.35, -0.7, 1.7], [-1.45, -0.55, 2.4], [-1.3, 0, 2.75], [-1.45, 0.55, 2.4], [-1.35, 0.7, 1.7]], 0.1, 5);
  });
  person(c, -3.0, -2.2, 0.2, 3, 1.25); tree(c, 3.2, 2.0, 0.9, 0.2); tree(c, -3.2, 2.3, 0.8, 0.2);
});
add({ id: 'rocket-thrower', name: 'Rocket Thrower', lon: -73.8421, lat: 40.7474, rank: 4, front: 200, snap: false, scale: 0.7, unitMeters: 1.5, beside: ['unisphere', 14.4] }, (c) => {
  plaza(c, 4.2, '#d8d0c0'); c.color('#6b6f73').cyl(1.9, 0.2, 0.9, { seg: 24, bevel: 0.15 }); const B = '#8d8a5c';
  c.at(0, 0, 1.1, () => {
    c.color(B); c.tube([[0.1, 0, 4.0], [1.0, 0, 2.2], [2.1, 0, 0.5]], 0.36, 9); c.tube([[-0.1, 0, 4.0], [-1.1, 0, 2.6], [-0.9, 0, 0.2]], 0.36, 9); c.blob(-1.1, 0, 0.15, 0.4, { squash: 0.55, lump: 0 }); c.blob(2.2, 0, 0.35, 0.4, { squash: 0.55, lump: 0 });
    c.tube([[0, 0, 3.9], [-0.15, 0, 5.4]], 0.62, 10); c.blob(-0.2, 0, 5.4, 0.78, { squash: 0.7, lump: 0 }); c.blob(-0.35, 0, 6.5, 0.5, { squash: 1.1, lump: 0 }); c.tube([[0.3, 0, 5.6], [1.3, 0, 6.3], [2.1, 0, 7.4]], 0.24, 8); c.tube([[-0.7, 0, 5.5], [-1.8, 0, 5.9], [-2.7, 0, 5.4]], 0.24, 8);
    // the rocket leaves a ribbon of gold, and stars wait at the other hand
    c.color('#e3b548').tube(Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = -0.5 + t * 2.1; return [2.1 - (Math.sin(a) + 0.48) * 2.7, 0, 7.4 + (1 - Math.cos(a)) * 1.5 + t * 1.6] as V3; }), 0.14, 6); c.at(-1.8, 0, 10.6, () => c.with(() => { c.rotY(-75); c.cone(0.38, 0, 1.5, 10); })); ring(5, 0.75, (x, z) => c.color('#f3d27a').blob(-3.2 + x, 0, 5.7 + z, 0.17, { lump: 0, seg: 7 }));
  });
  person(c, -2.8, -2.1, 0.2, 1, 1.0); person(c, 2.7, -2.3, 0.2, 4, 1.0);
});
add({ id: 'postcards', name: 'Postcards', lon: -74.07649, lat: 40.64679, rank: 4, front: 235, snap: false, scale: 0.65, unitMeters: 1.6, beside: ['snug', 14.2] }, (c) => {
  plaza(c, 4.8, '#ddd5c6');
  // two white wings with the view of Lower Manhattan between them
  for (const s of [-1, 1]) { const at = (t: number, off: number): V2 => [s * (1.15 + t * t * 2.3 + off), 1.9 - t * 4.6]; for (let k = 0; k < 30; k++) { const a = k / 30, b = (k + 1) / 30 + 0.002, h = 7.2 - Math.abs(a - 0.35) * 2.6; c.color('#fbf8f0').prism([at(a, 0), at(b, 0), at(b, 0.34), at(a, 0.34)], 0.2, h, { bevel: 0 }); } c.tube(Array.from({ length: 16 }, (_, k) => { const t = k / 15, [x, y] = at(t, 0.17); return [x, y, 7.3 - Math.abs(t - 0.35) * 2.6] as V3; }), 0.24, 8); }
  c.color('#cbbfa9').at(0, -0.2, 0.15, () => c.box(1.6, 4.6, 0, 0.16, { bevel: 0.04 })); person(c, 0.1, -2.6, 0.2, 6, 1.05);
});

// ------------------------------------------------------------- Film and television
add({ id: 'ghostbusters-firehouse', name: 'Ghostbusters Firehouse', lon: -74.00662, lat: 40.71957, rank: 3, front: 209, scale: 0.65, unitMeters: 1.9 }, (c) => {
  c.color('#c9bfae').box(7.4, 8.6, 0, 0.25, { bevel: 0.1 }); c.color('#b5563e').at(0, 0.8, 0.2, () => c.box(4.8, 6.2, 0, 9.2, { bevel: 0.12 })); c.color('#e9dcc2').at(0, 0.8, 0, () => { c.box(5.1, 6.5, 9.2, 0.45, { bevel: 0.12 }); c.box(4.95, 6.35, 4.0, 0.3, { bevel: 0.08 }); });
  c.at(0, 0.8, 0.2, () => both(c, () => {
    c.color('#e9dcc2').at(0, -3.15, 0, () => c.slab(archShape(3.7, 3.8, 12, 0.02), 0.3, { bevel: 0.06 })); c.color('#c7302a').at(0, -3.3, 0, () => c.slab(archShape(3.1, 3.4, 12, 0.02), 0.3, { bevel: 0.05 })); c.color('#ffe1a0').glow(true); for (const x of [-1.0, -0.35, 0.35, 1.0]) c.at(x, -3.46, 1.95, () => c.box(0.44, 0.1, 0, 0.6, { bevel: 0.02 })); c.glow(false);
    c.color('#e9dcc2').at(0, -3.12, 4.75, () => c.box(4.0, 0.18, 0, 1.8, { bevel: 0.05 })); windows(c, 3, 1, 2.5, 4.95, 0, -3.22, 0.85, 1.4); for (const x of [-1.25, 0, 1.25]) c.at(x, -3.12, 7.0, () => { c.color('#e9dcc2').slab(archShape(1.0, 1.75, 8, 0.02), 0.18, { bevel: 0.04 }); c.color('#47525f').at(0, -0.1, 0.12, () => c.slab(archShape(0.72, 1.45, 8, 0.02), 0.16, { bevel: 0.03 })); });
  }));
  c.color('#7a4a3a').at(1.3, 2.4, 9.5, () => c.box(0.8, 0.8, 0, 1.2, { bevel: 0.1 }));
  // an old white ambulance with fins, and something green that got away
  c.at(-1.4, -4.6, 0.2, () => { c.color(P.white).box(3.6, 1.35, 0.35, 0.75, { bevel: 0.16, r: 0.3 }); c.at(0.35, 0, 1.0, () => c.box(2.5, 1.15, 0, 0.65, { bevel: 0.18, r: 0.25 })); c.color('#c7302a').at(0, -0.68, 0.62, () => c.box(3.3, 0.08, 0, 0.16, { bevel: 0 })); c.color('#47525f').at(0.35, -0.56, 1.15, () => c.box(2.1, 0.1, 0, 0.35, { bevel: 0.02 })); c.color('#3f78b5').glow(true); for (const x of [-0.4, 1.1]) c.at(x, 0, 1.62, () => c.cyl(0.16, 0, 0.22, { seg: 8, bevel: 0.05 })); c.glow(false); c.color('#2f2e38'); for (const x of [-1.15, 1.15]) for (const y of [-0.62, 0.62]) c.at(x, y, 0.36, () => c.with(() => { c.rotX(90); c.cyl(0.36, -0.12, 0.24, { seg: 12, bevel: 0.05 }); })); });
  c.at(2.9, -3.6, 0.4, () => { c.glow(true).color('#8fd65a').blob(0, 0, 1.5, 0.72, { squash: 0.9, lump: 0.1, seg: 12 }); c.tube([[0.2, 0.1, 1.1], [0.5, 0.3, 0.5], [0.3, 0.4, 0.15]], 0.26, 7); for (const s of [-1, 1]) c.tube([[s * 0.5, -0.1, 1.4], [s * 1.0, -0.4, 1.8]], 0.13, 6); c.glow(false); c.color(P.white); for (const s of [-1, 1]) c.blob(s * 0.22, -0.6, 1.75, 0.16, { lump: 0, seg: 8 }); c.color('#3d3a40').blob(0, -0.66, 1.35, 0.2, { squash: 0.6, lump: 0, seg: 8 }); });
});
add({ id: 'joker-stairs', name: 'Joker Stairs', lon: -73.9239, lat: 40.8359, rank: 3, front: 150, snap: false, scale: 0.65, unitMeters: 2.4 }, (c) => {
  c.color('#bdb3a3').box(9.4, 10, 0, 0.22, { bevel: 0.1 });
  // the long climb, in flights with landings between
  let y = -3.6, z = 0.2; const n = 6, run = 0.2, rise = 0.2;
  for (let f = 0; f < 4; f++) { for (let k = 0; k < n; k++) { z += rise; c.color(k % 2 ? '#d6cdbd' : '#c7bdac').at(0, y + run / 2, 0, () => c.box(2.6, run + 0.02, 0.1, z - 0.1, { bevel: 0.02 })); y += run; } c.color('#ddd4c5').at(0, y + 0.3, 0, () => c.box(2.6, 0.62, 0.1, z - 0.1, { bevel: 0.03 })); y += 0.6; }
  c.color('#cfc4b2').at(0, y + 0.7, 0, () => c.box(8.8, 1.5, 0.1, z - 0.1, { bevel: 0.05 }));
  c.color('#4d6a5a'); for (const x of [-1.25, 0, 1.25]) c.tube([[x, -3.6, 1.1], [x, y, z + 0.75]], 0.07, 5); c.color('#4a4a50'); for (const t of [0.1, 0.55, 0.95]) c.at(1.5, -3.6 + (y + 3.6) * t, 0.2 + (z - 0.2) * t, () => { c.cyl(0.07, 0, 2.2, { seg: 6, bevel: 0 }); c.glow(true).color('#ffe2a0').ball(0.2, 2.3, 8, 6); c.glow(false).color('#4a4a50'); });
  // houses climbing either side
  c.color('#a8604a').at(-3.1, -1.6, 0.1, () => c.box(3.0, 3.6, 0, 4.0, { bevel: 0.12, win: [0.95, 1.2] })); c.color('#c98f63').at(-3.1, 2.2, 0.1, () => c.box(3.0, 3.6, 0, 7.4, { bevel: 0.12, win: [0.95, 1.2] })); c.color('#b9744f').at(3.2, -1.4, 0.1, () => c.box(3.0, 4.0, 0, 7.0, { bevel: 0.12, win: [0.95, 1.2] })); c.color('#9c5a48').at(3.2, 2.5, 0.1, () => c.box(3.0, 3.3, 0, 9.6, { bevel: 0.12, win: [0.95, 1.2] }));
  c.color('#e8dcc6'); c.at(-3.1, -1.6, 4.0, () => c.box(3.2, 3.8, 0, 0.3, { bevel: 0.08 })); c.at(-3.1, 2.2, 7.4, () => c.box(3.2, 3.8, 0, 0.3, { bevel: 0.08 })); c.at(3.2, -1.4, 7.0, () => c.box(3.2, 4.2, 0, 0.3, { bevel: 0.08 })); c.at(3.2, 2.5, 9.6, () => c.box(3.2, 3.5, 0, 0.3, { bevel: 0.08 }));
  // mid-dance, in a red suit
  c.at(0.1, -0.15, 2.95, () => { c.scale(1.5); c.color('#b3202c'); for (const s of [-1, 1]) c.tube([[s * 0.1, 0, 0.55], [s * 0.2, -0.14 * s, 0.3], [s * 0.16, 0, 0]], 0.085, 6); c.cyl(0.2, 0.5, 0.6, { top: 0.16, seg: 8, bevel: 0.06 }); c.tube([[-0.16, 0, 1.0], [-0.55, 0, 1.25], [-0.5, 0, 1.65]], 0.07, 6); c.tube([[0.16, 0, 1.0], [0.6, 0, 0.95], [0.85, 0, 1.2]], 0.07, 6); c.color('#f3c25a').at(0, -0.15, 0.72, () => c.box(0.14, 0.1, 0, 0.3, { bevel: 0.03 })); c.color('#fbf5e8').ball(0.15, 1.28, 10, 7); c.color('#3f9a55').blob(0, 0.06, 1.36, 0.17, { lump: 0.1, seg: 8 }); });
});
add({ id: 'manhattan-bench', name: 'The Manhattan Bench', lon: -73.95936, lat: 40.75793, rank: 4, front: 170, snap: false, scale: 0.6, unitMeters: 1.6, beside: ['tram', 14.6] }, (c) => {
  c.color('#4aa7c4').cyl(4.8, 0, 0.18, { seg: 32, bevel: 0.08 }); c.color('#d6cbb8').at(0, -1.9, 0, () => c.box(6.6, 3.6, 0, 1.0, { bevel: 0.12, r: 0.6 }));
  // the bridge, as it looked at dawn
  c.at(0, 2.4, 0, () => { const col = '#7c8994', tops: [number, number][] = [[-4.4, 4.2], [-2.6, 7.6], [0, 4.6], [2.6, 7.6], [4.4, 4.2]]; c.color('#e2d3b6'); for (const x of [-2.6, 2.6]) c.at(x, 0, 0.1, () => c.box(1.1, 1.5, 0, 2.7, { bevel: 0.12 })); c.color('#96a1a9').at(0, 0, 2.7, () => c.box(9.4, 1.4, 0, 0.35, { bevel: 0.06 })); c.color(col); for (const s of [-0.6, 0.6]) { c.tube(tops.map(([x, z]) => [x, s, z] as V3), 0.15, 6); for (const x of [-3.5, -2.6, -1.7, -0.85, 0, 0.85, 1.7, 2.6, 3.5]) { const i = tops.findIndex((q, k) => k + 1 < tops.length && x >= q[0] && x <= tops[k + 1][0]), [a, b] = [tops[i], tops[i + 1]], z = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); c.tube([[x, s, 3.0], [x, s, z]], Math.abs(x) === 2.6 ? 0.2 : 0.09, 6); } } for (const x of [-2.6, 2.6]) for (const s of [-0.6, 0.6]) c.at(x, s, 7.5, () => c.cone(0.22, 0, 1.0, 8)); });
  bench(c, -0.1, -1.6, 1.0); for (const [x, i] of [[-0.45, 6], [0.35, 5]]) c.at(x, -1.65, 1.5, () => { c.color(COATS[i]).cyl(0.26, 0, 0.75, { top: 0.17, seg: 8, bevel: 0.05 }); c.color(i === 5 ? '#c98d4a' : '#5a4032').ball(0.21, 0.92, 9, 6); }); c.at(1.4, -1.4, 1.0, () => { c.color('#3d3a40').cyl(0.08, 0, 2.6, { seg: 6, bevel: 0 }); c.glow(true).color('#ffe2a0').ball(0.28, 2.75, 10, 7); c.glow(false); }); c.color('#4d5a5f'); for (const x of [-3, -1.5, 0, 1.5, 3]) c.at(x, -0.3, 1.0, () => c.cyl(0.06, 0, 0.7, { seg: 5, bevel: 0 })); c.tube([[-3.1, -0.3, 1.7], [3.1, -0.3, 1.7]], 0.06, 5); tree(c, -2.6, -2.4, 0.75, 1.0);
});
add({ id: 'dumbo-view', name: 'The Dumbo View', lon: -73.98958, lat: 40.7032, rank: 3, front: 165, snap: false, scale: 0.65, unitMeters: 4 }, (c) => {
  c.color('#a79c90').box(8.6, 9, 0, 0.22, { bevel: 0.1 }); c.color('#bcb0a2'); for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) c.at(-0.8 + i * 0.8 + (j % 2) * 0.2, -4.0 + j * 1.0, 0.16, () => c.box(0.55, 0.6, 0, 0.12, { bevel: 0.04, r: 0.1 }));
  for (const s of [-1, 1]) { c.color(s > 0 ? '#a94f39' : '#b95d42').at(s * 2.95, -0.4, 0.15, () => c.box(2.7, 7.0, 0, s > 0 ? 7.2 : 5.6, { bevel: 0.12, win: [0.95, 1.2] })); c.color('#e3d2b4').at(s * 2.95, -0.4, s > 0 ? 7.3 : 5.7, () => c.box(2.95, 7.25, 0, 0.35, { bevel: 0.1 })); }
  c.color('#8b5a3c').at(3.1, 0.6, 7.6, () => { for (const [x, y] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) c.at(x, y, 0, () => c.cyl(0.07, 0, 0.7, { seg: 5, bevel: 0 })); c.cyl(0.75, 0.6, 1.2, { seg: 14, bevel: 0.05 }).cone(0.85, 1.75, 0.6, 14); });
  // a tower of the Manhattan Bridge fills the gap
  c.at(0, 3.6, 0.1, () => { c.color('#e6dac2').box(3.2, 1.3, 0, 1.6, { bevel: 0.1 }); c.color('#5f8fb0'); for (const x of [-1.05, 1.05]) c.at(x, 0, 1.5, () => c.box(0.5, 0.8, 0, 7.8, { bevel: 0.08 })); for (const z of [2.6, 5.6, 8.7]) c.at(0, 0, z, () => c.box(2.6, 0.6, 0, 0.4, { bevel: 0.06 })); c.color('#4f7fa0'); for (const z of [3.0, 6.0]) for (const s of [-1, 1]) c.tube([[-0.9 * s, -0.1, z], [0.9 * s, -0.1, z + 2.6]], 0.09, 5); c.color('#5f8fb0'); for (const x of [-1.05, 1.05]) c.at(x, 0, 9.3, () => c.ball(0.32, 0.2, 10, 7)); });
  // everyone takes the same picture
  person(c, -0.6, -3.9, 0.25, 0, 1.15); person(c, 0.55, -1.9, 0.25, 2, 1.15); person(c, 0.95, -2.2, 0.25, 4, 1.15); c.at(-0.15, -4.1, 0.25, () => { c.color('#3d3a40'); for (const [x, y] of [[-0.3, -0.15], [0.3, -0.15], [0, 0.35]]) c.tube([[x, y, 0], [0, 0, 0.95]], 0.04, 4); c.box(0.42, 0.3, 0.95, 0.3, { bevel: 0.06 }); });
});
add({ id: 'toms-restaurant', name: 'Tom’s Restaurant', lon: -73.96525, lat: 40.8055, rank: 4, front: 205, snap: false, scale: 0.6, unitMeters: 2.2, beside: ['st-john', 14.6] }, (c) => {
  c.color('#c9bfae').box(9.4, 8.6, 0, 0.22, { bevel: 0.1 }); c.color('#b96a4c').at(0.2, 0.8, 0.15, () => c.box(7.6, 5.8, 2.6, 6.2, { bevel: 0.12, win: [1.0, 1.35] })); c.color('#e9dcc2').at(0.2, 0.8, 8.8, () => c.box(7.95, 6.15, 0, 0.45, { bevel: 0.12 }));
  c.color('#e4d6bb').at(0.2, 0.8, 0.15, () => c.box(7.5, 5.7, 0, 2.7, { bevel: 0.05 })); c.glow(true).color('#ffdf9a').at(0.2, -2.1, 0.75, () => c.box(6.6, 0.12, 0, 1.25, { bevel: 0.02 })); c.at(-3.6, 0.8, 0.75, () => c.with(() => { c.rotZ(-90); c.box(4.8, 0.12, 0, 1.25, { bevel: 0.02 }); })); c.glow(false);
  // the band of red neon round the corner
  const band = (w: number) => { c.color('#f4ead6').at(0, 0, 2.3, () => c.box(w, 0.4, 0, 1.15, { bevel: 0.06 })); c.glow(true).color('#e8322c'); [...'RESTAURANT'].forEach((ch, i) => letter(c, ch, -w / 2 + (w * (i + 0.6)) / 10.2, -0.28, 2.52, 1, 0.075)); c.glow(false); };
  c.color('#8b5a3c').at(2.2, 2.2, 9.2, () => { for (const [x, y] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) c.at(x, y, 0, () => c.cyl(0.07, 0, 0.7, { seg: 5, bevel: 0 })); c.cyl(0.75, 0.6, 1.2, { seg: 14, bevel: 0.05 }).cone(0.85, 1.75, 0.6, 14); });
  c.at(0.2, -2.3, 0, () => band(7.8)); c.at(-3.8, 0.8, 0, () => c.with(() => { c.rotZ(-90); band(6.0); }));
  // coffee, as ever
  c.at(-2.9, -3.6, 0.2, () => { c.color(P.white).cyl(0.95, 0, 0.12, { seg: 20, bevel: 0.04 }).cyl(0.55, 0.1, 0.8, { top: 0.68, seg: 18, bevel: 0.05 }); c.color('#6b4331').cyl(0.5, 0.86, 0.12, { seg: 16, bevel: 0.01 }); c.color(P.white).tube([[0.6, 0, 0.75], [1.0, 0, 0.65], [0.95, 0, 0.35], [0.58, 0, 0.3]], 0.09, 6); }); person(c, 1.2, -3.2, 0.2, 1, 1.25); person(c, 2.1, -3.3, 0.2, 0, 1.25); person(c, 2.9, -3.0, 0.2, 5, 1.25);
});
add({ id: 'tiffanys', name: 'Tiffany’s', lon: -73.9738, lat: 40.7626, rank: 4, front: 209, snap: false, scale: 0.65, unitMeters: 3.4 }, (c) => {
  c.color('#cfc5b5').box(8.8, 8.8, 0, 0.22, { bevel: 0.1 }); c.color('#e6dcc8').at(0, 0.8, 0.15, () => { c.box(6.6, 6.0, 0, 3.3, { bevel: 0.08 }); c.box(6.3, 5.7, 3.2, 5.0, { bevel: 0.1, win: [0.95, 1.2] }); c.color('#f1e8d6').box(6.7, 6.1, 3.2, 0.35, { bevel: 0.08 }).box(6.6, 6.0, 8.2, 0.4, { bevel: 0.1 }); }); c.color('#bfe4dc').at(0, 1.0, 8.5, () => c.box(5.0, 4.4, 0, 2.0, { bevel: 0.1, win: [0.8, 1.0], glass: true }));
  const front = (w: number, door: boolean) => { for (const x of door ? [-w * 0.36, w * 0.36] : [-w * 0.32, 0, w * 0.32]) c.at(x, 0, 0.8, () => { c.color('#8b9aa0').box(1.2, 0.14, 0, 1.1, { bevel: 0.04 }); c.glow(true).color('#ffe9b8').at(0, -0.1, 0.12, () => c.box(0.95, 0.1, 0, 0.84, { bevel: 0.02 })); c.glow(false); }); if (door) { c.color('#8b9aa0').at(0, 0, 0.1, () => c.box(1.8, 0.2, 0, 2.2, { bevel: 0.05 })); c.color('#3d4a50').at(0, -0.14, 0.1, () => c.box(1.35, 0.12, 0, 1.8, { bevel: 0.02 })); } };
  c.at(0, -2.2, 0, () => front(6, true)); c.at(-3.3, 0.8, 0, () => c.with(() => { c.rotZ(-90); front(5.4, false); }));
  // the figure with the clock on his shoulders
  c.at(0, -2.45, 2.35, () => { c.color('#5f7d6a').cyl(0.22, 0, 0.9, { top: 0.28, seg: 8, bevel: 0.06 }); for (const s of [-1, 1]) c.tube([[s * 0.2, 0, 0.8], [s * 0.55, 0, 1.1], [s * 0.5, 0, 1.6]], 0.09, 6); c.ball(0.18, 1.05, 8, 6); c.at(0, 0, 1.95, () => c.with(() => { c.rotX(90); c.cyl(0.72, -0.14, 0.28, { seg: 22, bevel: 0.06 }); c.color(P.white).cyl(0.56, 0.12, 0.1, { seg: 20, bevel: 0.02 }); })); c.color('#3d3a40').tube([[0, -0.28, 1.95], [0, -0.28, 2.35]], 0.05, 4); c.tube([[0, -0.28, 1.95], [0.26, -0.28, 1.85]], 0.05, 4); });
  // breakfast: a black dress, a paper bag, and a little blue box
  c.at(-2.1, -3.5, 0.2, () => { c.scale(1.35); c.color('#26252c').cyl(0.3, 0, 0.95, { top: 0.14, seg: 10, bevel: 0.05 }); c.color('#f0c8a4').ball(0.16, 1.2, 9, 6); c.color('#4a3128').blob(0, 0.03, 1.36, 0.17, { lump: 0, seg: 8 }); c.color(P.white).tube(ngon(10, 0.15).map(([x, y]) => [x, y, 1.0] as V3), 0.05, 5, true); }); c.at(2.6, -3.4, 0.2, () => { c.color('#7fd0c8').box(1.3, 1.3, 0, 0.95, { bevel: 0.07 }); c.color(P.white).box(1.36, 0.22, 0, 1.0, { bevel: 0.02 }).box(0.22, 1.36, 0, 1.0, { bevel: 0.02 }); for (const s of [-1, 1]) c.blob(s * 0.25, 0, 1.12, 0.22, { squash: 0.6, lump: 0, seg: 8 }); });
});
add({ id: 'dakota', name: 'The Dakota', lon: -73.97639, lat: 40.77667, rank: 3, front: 209, scale: 0.75, unitMeters: 6.5 }, (c) => {
  c.color('#d8b276'); const ringWall = (z0: number, h: number, win?: V2) => c.prism(rect(9, 8.4), z0, h, { bevel: 0.1, holes: [rect(3.0, 2.6)], win }); c.color('#c79e68'); ringWall(0, 1.5); c.color('#dcb87c'); ringWall(1.4, 4.2, [0.85, 1.05]); c.color('#efe0bd').prism(rect(9.3, 8.7), 5.5, 0.35, { bevel: 0.1, holes: [rect(2.8, 2.4)] });
  const roof = '#5c6f6b', stone = '#e2c38c'; c.color(roof); for (const s of [-1, 1]) { c.at(0, s * 2.85, 5.8, () => c.hip(8.9, 2.8, 0, 2.1, 6.4)); c.at(s * 3.0, 0, 5.8, () => c.with(() => { c.rotZ(90); c.hip(8.3, 2.8, 0, 2.1, 5.8); })); }
  // steep gables and dormers on every side
  const gable = (x: number, w: number, h: number) => c.at(x, -4.15, 0, () => { c.color(stone).slab([[-w / 2, 5.7], [w / 2, 5.7], [w / 2, 6.7], [0, 6.7 + h], [-w / 2, 6.7]], 0.9, { bevel: 0.08 }); c.color('#4d4f58').at(0, -0.48, 6.0, () => c.box(w * 0.42, 0.12, 0, 0.8, { bevel: 0.03 })); }); const side = () => { gable(-3.4, 1.9, 1.9); gable(3.4, 1.9, 1.9); gable(0, 2.3, 2.5); for (const x of [-1.75, 1.75]) c.at(x, -3.7, 6.1, () => { c.color(stone).box(0.7, 0.9, 0, 0.8, { bevel: 0.06 }); c.color(roof).hip(0.9, 1.1, 0.78, 0.7); }); };
  both(c, side); c.with(() => { c.rotZ(90); c.scale(0.94, 1.07, 1); both(c, side); });
  both(c, () => { c.color('#b98f5c').at(0, -4.2, 0, () => c.slab(archShape(2.2, 2.7, 12, 0.02), 0.4, { bevel: 0.07 })); c.color('#3a3238').at(0, -4.36, 0, () => c.slab(archShape(1.5, 2.3, 12, 0.02), 0.3, { bevel: 0.04 })); c.glow(true).color('#ffd98a'); for (const s of [-1, 1]) c.at(s * 1.3, -4.6, 1.5, () => c.ball(0.17, 0, 8, 6)); c.glow(false); });
  c.color('#a86048'); for (const [x, y] of [[-2.4, -2.8], [2.4, -2.8], [-2.4, 2.8], [2.4, 2.8]]) c.at(x, y, 7.2, () => c.box(0.55, 0.55, 0, 1.6, { bevel: 0.08 })); flag(c, 0, -2.85, 7.8, 2.4);
});
add({ id: 'do-the-right-thing', name: 'Do the Right Thing Way', lon: -73.93363, lat: 40.68941, rank: 4, front: 205, snap: false, scale: 0.65, unitMeters: 2.2 }, (c) => {
  c.color('#8d8682').box(10, 8.6, 0, 0.2, { bevel: 0.1 }); c.color('#cfc4b4').at(0, 2.0, 0.1, () => c.box(10, 4.6, 0, 0.22, { bevel: 0.05 }));
  for (let i = 0; i < 3; i++) c.at(-3.2 + i * 2.35, 2.3, 0.25, () => { c.color(['#a4593f', '#8d5b45', '#b5694a'][i]).box(2.25, 3.4, 0, 5.4, { bevel: 0.1, win: [0.72, 1.35] }); c.color('#5f4034').box(2.4, 3.6, 5.3, 0.4, { bevel: 0.1 }); c.color('#9b6a52').at(0.5, -2.1, 0, () => { for (let k = 0; k < 4; k++) c.at(0, -0.6 + k * 0.28, 0, () => c.box(0.8, 0.3, 0, 0.3 * (k + 1), { bevel: 0.03 })); }); });
  // the corner pizzeria
  c.at(3.7, 1.9, 0.25, () => { c.color('#d6493a').box(2.4, 4.0, 0, 3.2, { bevel: 0.1 }); c.color(P.cream).box(2.6, 4.2, 3.1, 0.35, { bevel: 0.08 }); c.glow(true).color('#ffe3a0').at(0, -2.02, 0.5, () => c.box(1.8, 0.12, 0, 1.2, { bevel: 0.02 })); c.glow(false); for (let i = 0; i < 5; i++) c.color(i % 2 ? P.white : '#3f9a55').at(-0.96 + i * 0.48, -2.4, 1.95, () => c.box(0.48, 0.9, 0, 0.2, { bevel: 0.04 })); c.color('#e8b45c').at(0, -0.6, 3.4, () => c.with(() => { c.rotX(62); c.prism([[-1.0, 1.2], [1.0, 1.2], [0, -1.3]], 0, 0.28, { bevel: 0.08 }); c.color('#f7d774').prism([[-0.8, 0.95], [0.8, 0.95], [0, -1.0]], 0.2, 0.2, { bevel: 0.05 }); c.color('#c7402f'); for (const [x, y] of [[-0.3, 0.6], [0.35, 0.45], [0, -0.1]]) c.at(x, y, 0.36, () => c.cyl(0.2, 0, 0.1, { seg: 10, bevel: 0.03 })); })); });
  // an open hydrant on the hottest day of the summer
  c.at(-2.4, -1.6, 0.2, () => { c.color('#d8322b').cyl(0.32, 0, 1.0, { seg: 12, bevel: 0.05 }).dome(0.32, 1.0, 0.3, 12, 4); c.with(() => { c.at(0, 0, 0.65).rotX(90); c.cyl(0.18, -0.1, 0.55, { seg: 10, bevel: 0.03 }); }); c.color('#b9ecf5'); for (const [dx, r] of [[-0.35, 0.16], [0, 0.22], [0.35, 0.16]]) c.tube(Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [dx * t * 2.6, -0.4 - t * 2.5, 0.7 + t * 1.5 - t * t * 2.15] as V3; }), r, 7); }); c.color('#7fd0e2').at(-2.4, -4.0, 0.14, () => c.cyl(1.35, 0, 0.12, { seg: 22, bevel: 0.04 }));
  person(c, -3.6, -3.4, 0.2, 2, 1.15); person(c, -1.1, -3.6, 0.2, 0, 1.0); c.at(1.7, -2.0, 0.2, () => { person(c, 0, 0, 0, 5, 1.3); c.color('#3d3a40').at(0.65, 0, 0, () => c.box(0.95, 0.4, 0, 0.65, { bevel: 0.08 })); c.color('#9aa3a8'); for (const s of [-1, 1]) c.at(0.65 + s * 0.26, -0.2, 0.3, () => c.with(() => { c.rotX(90); c.cyl(0.18, 0, 0.08, { seg: 10, bevel: 0.02 }); })); });
});

// ------------------------------------------------------------- Photographs, records, paintings
add({ id: 'great-day-harlem', name: 'A Great Day in Harlem', lon: -73.94086, lat: 40.80691, rank: 4, front: 200, snap: false, scale: 0.6, unitMeters: 1.5, beside: ['fire-watchtower', 14.8] }, (c) => {
  c.color('#cbbfae').box(9.2, 8.6, 0, 0.22, { bevel: 0.1 }); for (const x of [-2.15, 2.15]) c.at(x, 1.9, 0.15, () => { c.color(x < 0 ? '#8a5542' : '#96604a').box(4.2, 4.2, 0, 6.6, { bevel: 0.1 }); c.color('#6b4234').box(4.35, 4.4, 6.5, 0.45, { bevel: 0.12 }); windows(c, 3, 2, 2.7, 2.6, 2.0, -2.12, 0.72, 1.35); });
  const top = 1.5; for (const x of [-1.5, 2.8]) c.at(x, -0.2, 0.15, () => { c.color('#7a4a3a').at(0, -0.02, top, () => c.box(1.2, 0.2, 0, 1.9, { bevel: 0.05 })); c.color('#a67560'); for (let k = 0; k < 5; k++) c.at(0, -2.1 + k * 0.42, 0, () => c.box(1.7, 0.44, 0, 0.3 * (k + 1), { bevel: 0.03 })); for (const s of [-1, 1]) c.color('#7a4a3a').tube([[s * 0.9, -2.2, 0.9], [s * 0.9, -0.2, 2.3]], 0.12, 6); });
  // fifty-seven musicians, more or less, and the neighbourhood's children on the kerb
  const hats = ['', '#3d3a40', '', '#8a7358', '#f3ecdc', '']; let i = 0; for (let k = 0; k < 5; k++) for (const x of [-1.95, -1.5, -1.05]) person(c, x, -2.3 + k * 0.42, 0.15 + 0.3 * (k + 1), 3 + i * 5, 0.95, hats[i++ % 6]); for (let k = 0; k < 11; k++) person(c, -3.6 + k * 0.68, -2.95 + (k % 2) * 0.3, 0.2, 1 + k * 3, 0.98, hats[(k * 5) % 6]); for (let k = 0; k < 6; k++) person(c, -0.1 + k * 0.5, -2.3 + (k % 2) * 0.25, 0.2, 2 + k * 5, 0.98, hats[(k + 1) % 6]); for (let k = 0; k < 8; k++) person(c, -2.1 + k * 0.5, -3.65, 0.2, k * 7, 0.62);
  c.color(P.gold).at(3.6, -3.5, 1.2, () => { c.tube([[-0.5, 0.15, 0], [0.35, -0.2, 0.1]], 0.07, 6); c.with(() => { c.at(0.35, -0.2, 0.1).rotY(90).rotX(20); c.lathe([[0.07, 0], [0.12, 0.2], [0.32, 0.42]], 12); }); }); person(c, 3.1, -3.3, 0.2, 6, 1.1, '#3d3a40');
});
add({ id: 'hip-hop-1520', name: '1520 Sedgwick Avenue', lon: -73.92444, lat: 40.84722, rank: 3, front: 209, scale: 0.75, unitMeters: 5 }, (c) => {
  c.color('#a8cf83').box(9.6, 8, 0, 0.2, { bevel: 0.1 }); c.color('#b4694c').at(0, 0.6, 0.1, () => c.box(7.6, 4.2, 0, 9.2, { bevel: 0.12, win: [0.85, 0.95] })); c.color('#c98560'); for (const x of [-2.6, 2.6]) c.at(x, -1.6, 0.1, () => c.box(1.7, 0.7, 0, 9.0, { bevel: 0.08, win: [0.85, 0.95] })); c.color('#e6d7bb').at(0, 0.6, 9.2, () => c.box(8.0, 4.7, 0, 0.4, { bevel: 0.12 })); c.color('#f0e4cc').at(0, -2.2, 0.1, () => c.box(2.2, 1.4, 0, 1.4, { bevel: 0.1 }));
  // two turntables and a mixer, where everyone can see them
  c.at(0, 0.4, 9.6, () => { c.with(() => { c.rotX(24); c.at(0, 0, 0.75); c.color('#3a3945').box(7.4, 3.0, 0, 0.6, { bevel: 0.14 }); for (const s of [-1, 1]) c.at(s * 2.3, 0, 0.55, () => { c.color('#c9ced2').cyl(1.3, 0, 0.16, { seg: 28, bevel: 0.05 }); c.color('#23222a').cyl(1.18, 0.14, 0.14, { seg: 28, bevel: 0.04 }); c.color('#45424f').cyl(0.8, 0.24, 0.09, { seg: 24, bevel: 0.02 }); c.color(s < 0 ? '#e5483b' : '#f0bd4f').cyl(0.46, 0.3, 0.12, { seg: 18, bevel: 0.03 }); c.color('#e8ecee').tube([[1.2, 1.1, 0.4], [1.15, 0.1, 0.45], [0.75, -0.55, 0.42]], 0.07, 5); }); c.color('#57566a').at(0, 0, 0.55, () => c.box(1.4, 2.5, 0, 0.16, { bevel: 0.04 })); c.color('#ffd45c'); for (const x of [-0.35, 0, 0.35]) c.at(x, 0.5, 0.7, () => c.cyl(0.12, 0, 0.16, { seg: 8, bevel: 0.03 })); c.color(P.white).at(0.15, -0.8, 0.7, () => c.box(0.25, 0.16, 0, 0.16, { bevel: 0.03 })); }); });
  for (const s of [-1, 1]) c.at(s * 3.6, -2.9, 0.15, () => { c.color('#34333c').box(1.2, 1.0, 0, 2.3, { bevel: 0.1 }); c.color('#8d919a'); for (const [z, r] of [[0.7, 0.4], [1.65, 0.28]]) c.at(0, -0.5, z, () => c.with(() => { c.rotX(90); c.cyl(r, 0, 0.1, { seg: 14, bevel: 0.03 }); })); }); for (let k = 0; k < 6; k++) person(c, -2.2 + k * 0.85, -3.3 + (k % 2) * 0.35, 0.15, k * 3 + 1, 1.1);
});
add({ id: 'chelsea-hotel', name: 'Hotel Chelsea', lon: -73.99694, lat: 40.74444, rank: 3, front: 209, scale: 0.7, unitMeters: 5 }, (c) => {
  c.color('#a9432f').box(10, 4.4, 0, 9.4, { bevel: 0.12, win: [0.95, 1.12] }); c.color('#e5d6bb').box(10.3, 4.7, 1.4, 0.25, { bevel: 0.06 });
  const face = () => { c.color('#b64c36'); for (const x of [-3.9, 0, 3.9]) c.at(x, -2.2, 0, () => c.box(1.9, 0.6, 1.5, x ? 8.6 : 9.4, { bevel: 0.08, win: [0.95, 1.12] })); for (const x of [-3.9, 3.9]) c.at(x, -1.5, 10.0, () => { c.color('#b64c36').slab([[-1.1, 0], [1.1, 0], [0, 1.7]], 1.5, { bevel: 0.07 }); }); c.at(0, -1.3, 10.8, () => { c.color('#4f5a5f').hip(2.2, 2.2, 0, 2.2); });
    // iron balconies, floor after floor
    for (let f = 0; f < 6; f++) for (const x of [-1.95, 1.95]) c.at(x, -2.45, 2.6 + f * 1.12, () => { c.color('#26252c').box(1.9, 0.6, 0, 0.1, { bevel: 0.02 }); c.tube([[-0.92, -0.28, 0.45], [0.92, -0.28, 0.45]], 0.05, 4); for (let k = 0; k < 6; k++) c.at(-0.9 + k * 0.36, -0.28, 0.08, () => c.cyl(0.03, 0, 0.36, { seg: 4, bevel: 0 })); });
    c.color('#e5d6bb').at(0, -2.5, 0, () => c.box(2.2, 0.5, 0.05, 1.5, { bevel: 0.05 })); c.color('#3a2f34').at(0, -2.75, 0.05, () => c.box(1.1, 0.16, 0, 1.2, { bevel: 0.03 })); for (const x of [-3.2, -1.9, 1.9, 3.2]) c.glow(true).color('#ffd98f').at(x, -2.22, 0.25, () => c.box(1.0, 0.12, 0, 0.9, { bevel: 0.02 })); c.glow(false); for (let k = 0; k < 4; k++) c.color(k % 2 ? P.white : '#c9382f').at(-0.75 + k * 0.5, -3.1, 1.35, () => c.box(0.5, 0.9, 0, 0.2, { bevel: 0.03 })); };
  both(c, face);
  // the long sign
  c.at(1.15, -3.0, 2.3, () => { c.color('#f4ead6').box(0.28, 1.0, 0, 5.2, { bevel: 0.06 }); c.glow(true).color('#e8322c'); for (let k = 0; k < 5; k++) for (const q of [-1, 1]) c.at(q * 0.17, 0, 0.35 + k * 0.95, () => c.box(0.07, 0.6, 0, 0.6, { bevel: 0.02 })); c.glow(false); });
});
add({ id: 'radiator-building', name: 'American Radiator Building', lon: -73.98378, lat: 40.75281, rank: 4, front: 209, scale: 0.75, unitMeters: 7, beside: ['nypl', 14.4] }, (c) => {
  const K = '#33323b', G = '#e8b53c', lit: V2 = [0.62, 0.85]; c.color('#4a4650').box(4.4, 4.2, 0, 1.6, { bevel: 0.1 }); c.color('#d9c59a').box(4.5, 4.3, 1.5, 0.22, { bevel: 0.05 }); c.color(K).box(4.0, 3.8, 1.6, 7.6, { bevel: 0.1, win: lit }); for (const s of [-1, 1]) { c.at(s * 1.2, 0, 0, () => c.box(0.6, 4.05, 1.6, 8.0, { bevel: 0.08 })); c.at(0, s * 1.1, 0, () => c.box(4.25, 0.6, 1.6, 8.0, { bevel: 0.08 })); }
  // black brick below, gold above, lit from within at night
  c.glow(true).color(G); const crown = (w: number, z: number, h: number) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) c.at((x * w) / 2, (y * w) / 2, z, () => { c.box(0.42, 0.42, 0, h, { bevel: 0.06 }); c.cone(0.26, h, 0.5, 6); }); for (const s of [-1, 1]) { c.at(0, (s * w) / 2, z, () => c.box(0.5, 0.35, 0, h * 1.1, { bevel: 0.06 })); c.at((s * w) / 2, 0, z, () => c.box(0.35, 0.5, 0, h * 1.1, { bevel: 0.06 })); } }; crown(3.8, 9.2, 0.9); c.glow(false).color(K).box(3.0, 2.9, 9.1, 2.3, { bevel: 0.08, win: lit }); c.glow(true).color(G); crown(2.8, 11.3, 0.85); c.glow(false).color(K).box(2.1, 2.1, 11.3, 1.9, { bevel: 0.08, win: lit }); c.glow(true).color(G); crown(2.0, 13.1, 0.7); c.prism(ngon(8, 0.95, Math.PI / 8), 13.1, 1.5, { bevel: 0.1 }); c.cone(0.75, 14.5, 1.5, 8); c.glow(false);
  c.glow(true).color('#ffdb8a'); both(c, () => { for (const x of [-1.2, 0, 1.2]) c.at(x, -2.14, 0.25, () => c.slab(archShape(0.8, 1.1, 8, 0.02), 0.12, { bevel: 0.02 })); }); c.glow(false);
});
add({ id: 'illmatic', name: 'Queensbridge Houses', lon: -73.945, lat: 40.755, rank: 4, front: 200, snap: false, scale: 0.75, unitMeters: 14 }, (c) => {
  c.color('#a3cd7e').cyl(5.6, 0, 0.22, { seg: 32, bevel: 0.1 }); const arms = (x: number, y: number, turn: number, h: number, col: string) => c.at(x, y, 0.15, () => { c.rotZ(turn); c.color(col); for (let k = 0; k < 3; k++) c.with(() => { c.rotZ(k * 120); c.at(0, 0.95, 0, () => c.box(1.0, 1.9, 0, h - k * 0.06, { bevel: 0.07, win: [0.48, 0.62] })); }); c.color('#8f4f3d').cyl(0.62, 0, h + 0.4, { seg: 6, bevel: 0.06 }); });
  arms(-2.8, -1.5, 10, 2.9, '#b96a4e'); arms(0.5, -2.7, 70, 2.8, '#c0745a'); arms(3.2, -0.9, 20, 3.0, '#b4634a'); arms(-0.2, 1.0, 40, 3.0, '#bd6e52'); arms(-3.2, 2.0, 80, 2.9, '#c27a5c'); arms(2.9, 2.4, 0, 3.1, '#b96a4e');
  // a microphone for the neighbourhood's rappers
  c.at(0.2, -0.9, 0.2, () => { c.scale(1.35); c.color('#3d3a40').cyl(0.75, 0, 0.16, { seg: 20, bevel: 0.05 }).cyl(0.1, 0.1, 4.6, { seg: 8, bevel: 0 }); c.with(() => { c.at(0, 0, 4.6).rotX(18); c.color('#3d3a40').cyl(0.26, 0, 1.6, { top: 0.4, seg: 12, bevel: 0.05 }); c.color('#b9c2c8').ball(0.6, 2.0, 14, 9); c.color('#f0bd4f').cyl(0.47, 1.5, 0.16, { seg: 14, bevel: 0.03 }); }); }); for (const [x, y] of [[-4.4, -0.2], [4.6, 0.9], [1.6, 3.9], [-1.6, 3.6], [-1.4, -4.2], [3.0, -3.7]]) tree(c, x, y, 0.55, 0.15);
});

// ------------------------------------------------------------- Businesses
add({ id: 'nyt-building', name: 'The New York Times', lon: -73.99, lat: 40.75611, rank: 3, front: 209, scale: 0.8, unitMeters: 12, beside: ['times-sq', 14.6] }, (c) => {
  c.color('#93a9b5').box(5.6, 5.4, 0, 1.7, { bevel: 0.1, win: [0.8, 0.8], glass: true }); c.color('#a7c3cf').box(3.9, 3.7, 1.6, 12.2, { bevel: 0.08, win: [0.6, 0.6], glass: true }); c.color('#d7dde0').box(3.2, 3.0, 13.7, 0.8, { bevel: 0.08 });
  // the screens of white rods stand off the glass and carry on past the roof
  const rods = (w: number) => { c.color('#eef1f1'); for (let k = 0; k < 24; k++) if (k % 8 !== 7) c.at(0, 0, 2.0 + k * 0.56, () => c.box(w, 0.1, 0, 0.26, { bevel: 0 })); c.color('#cdd5d8'); for (const s of [-1, 0, 1]) c.at((s * w) / 2, 0.06, 1.9, () => c.box(0.1, 0.1, 0, 13.5, { bevel: 0 })); };
  both(c, () => c.at(0, -2.15, 0, () => rods(3.3))); c.with(() => { c.rotZ(90); both(c, () => c.at(0, -2.25, 0, () => rods(3.1))); });
  c.color('#eef1f1').cyl(0.13, 14.4, 5.0, { top: 0.04, seg: 8, bevel: 0.01 }); c.color('#7d6a3c').at(0, -2.85, 1.2, () => c.box(3.4, 0.5, 0, 0.16, { bevel: 0.03 }));
  // today's paper
  c.at(-3.1, -3.6, 0.1, () => { c.rotZ(14); for (let k = 0; k < 4; k++) c.color(k % 2 ? '#ece6d8' : '#faf6ec').at((k % 2) * 0.06, 0, k * 0.22, () => c.box(2.1, 1.5, 0, 0.22, { bevel: 0.06 })); c.color('#4a4850').at(0.05, 0.45, 0.86, () => c.box(1.6, 0.18, 0, 0.1, { bevel: 0 })); c.color('#9aa0a4').at(-0.4, -0.12, 0.86, () => c.box(0.75, 0.65, 0, 0.1, { bevel: 0 })); for (const y of [0.1, -0.12, -0.34]) c.at(0.5, y, 0.86, () => c.box(0.7, 0.08, 0, 0.1, { bevel: 0 })); });
});
add({ id: 'radio-city', name: 'Radio City Music Hall', lon: -73.97955, lat: 40.75995, rank: 3, front: 209, snap: false, scale: 0.75, unitMeters: 6, beside: ['rock', 14.4] }, (c) => {
  c.color('#cfc4b2').box(10, 8.8, 0, 0.2, { bevel: 0.1 }); c.color('#dccdb0').at(0.2, 0.9, 0.1, () => { c.box(8.0, 5.8, 0, 5.2, { bevel: 0.1 }); c.box(5.4, 4.4, 5.1, 2.6, { bevel: 0.1, win: [0.8, 1.0] }); c.color('#eadfc8').box(8.3, 6.1, 5.0, 0.35, { bevel: 0.1 }); }); c.color('#6f6572'); for (let i = 0; i < 5; i++) c.at(0.4 + i * 0.75, -2.05, 2.8, () => c.box(0.34, 0.16, 0, 1.9, { bevel: 0.04 }));
  // the marquee wraps the corner in neon
  const wrap = (w: number) => { c.color('#34303c').at(0, 0, 1.6, () => c.box(w, 1.1, 0, 0.95, { bevel: 0.08 })); c.glow(true); c.color('#fff0d0').at(0, -0.56, 1.78, () => c.box(w - 0.3, 0.1, 0, 0.5, { bevel: 0.01 })); c.color('#ff4034').at(0, -0.6, 2.42, () => c.box(w, 0.14, 0, 0.14, { bevel: 0.02 })); c.color('#3f8df0').at(0, -0.6, 1.58, () => c.box(w, 0.14, 0, 0.12, { bevel: 0.02 })); c.color('#ffd45c'); for (let k = 0; k < w / 0.5 - 1; k++) c.at(-w / 2 + 0.5 + k * 0.5, 0, 1.56, () => c.ball(0.11, 0, 6, 4)); c.glow(false); };
  c.at(0.2, -2.5, 0, () => wrap(8.2)); c.at(-4.35, 0.6, 0, () => c.with(() => { c.rotZ(-90); wrap(6.2); })); c.glow(true).color('#ffcf7a').at(0.2, -2.04, 0.25, () => c.box(6.6, 0.12, 0, 1.2, { bevel: 0.02 })); c.glow(false);
  // the tall sign on the corner
  c.at(-4.1, -3.1, 2.5, () => { c.rotZ(14); c.color('#3a2f4a').box(1.25, 0.7, 0, 6.8, { bevel: 0.12 }); c.glow(true); for (const q of [-1, 1]) { c.color('#3f8df0').at(q * 0.5, -0.36, 0.2, () => c.box(0.08, 0.16, 0, 6.4, { bevel: 0 })); } c.color('#ff5a48'); [...'RADIO'].forEach((ch, k) => letter(c, ch, 0, -0.42, 5.55 - k * 1.22, 1.15, 0.09)); c.color('#ffd45c').at(0, 0, 6.75, () => c.ball(0.3, 0.2, 10, 7)); c.glow(false); });
  // a short kick line
  for (let k = 0; k < 6; k++) c.at(-0.6 + k * 0.78, -3.8, 0.2, () => { c.scale(1.15); c.color(SKIN[k % 3]).tube([[-0.06, 0, 0], [-0.06, 0, 0.5]], 0.07, 5); c.tube([[0.06, -0.02, 0.5], [0.22, -0.4, 0.95]], 0.07, 5); c.color('#e2352f').cyl(0.21, 0.45, 0.5, { top: 0.14, seg: 9, bevel: 0.05 }); c.color(SKIN[k % 3]).ball(0.15, 1.1, 8, 6); c.color(P.white).cyl(0.23, 0.42, 0.09, { seg: 9, bevel: 0.03 }); });
});
