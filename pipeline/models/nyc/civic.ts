// City Hall and its neighbours, the Brooklyn Botanic Garden, the museums and concert halls, and the
// odd skyline: towers on stilts, stacked like blocks, or sliced into a pyramid.
import { archShape, ngon, type Clay, type V2, type V3 } from '../../clay.ts';
import { add, columns, flag, P, pediment, ring, steps, tree } from '../landmark.ts';

const ellipse = (a: number, b: number, n: number): V2[] => ngon(n, 1).map(([x, y]) => [x * a, y * b]);
/** a cross standing on z, facing the front */
const crossOn = (c: Clay, x: number, y: number, z: number, s: number) => c.at(x, y, z, () => { c.box(s * 0.16, s * 0.16, 0, s, { bevel: 0.02 }); c.box(s * 0.6, s * 0.15, s * 0.58, s * 0.16, { bevel: 0.02 }); });
const lancet = (w: number, h: number): V2[] => [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.62], [w * 0.28, h * 0.86], [0, h], [-w * 0.28, h * 0.86], [-w / 2, h * 0.62]];

// ------------------------------------------------------------- downtown
add({ id: 'city-hall', name: 'City Hall', lon: -74.00602, lat: 40.71273, rank: 3, front: 209, scale: 0.85, unitMeters: 6.5 }, (c) => {
  // two wings either side of a portico, and Justice up on the cupola
  c.color('#f3ead6').box(11.2, 3.0, 0, 3.0, { bevel: 0.12, win: [0.85, 1.35] }); for (const s of [-1, 1]) c.at(s * 4.35, -0.5, 0, () => c.box(2.9, 4.3, 0, 3.0, { bevel: 0.12, win: [0.85, 1.35] }));
  c.color('#fbf5e8').box(11.5, 3.3, 2.95, 0.4, { bevel: 0.1 }); for (const s of [-1, 1]) c.at(s * 4.35, -0.5, 0, () => c.box(3.2, 4.6, 2.95, 0.4, { bevel: 0.1 }));
  c.color('#f3ead6').box(5.4, 2.9, 3.3, 1.25, { bevel: 0.1, win: [0.85, 1.0] }); c.color('#fbf5e8').box(5.7, 3.1, 4.5, 0.25, { bevel: 0.08 });
  c.color('#fbf5e8').at(0, -1.95, 0, () => { c.box(5.0, 1.2, 0, 0.5, { bevel: 0.05 }); columns(c, 6, 4.4, -0.25, 0.5, 1.75, 0.17); c.box(5.0, 1.15, 2.25, 0.42, { bevel: 0.08 }); }); c.color('#e6dcc4'); steps(c, 4.8, -3.3, 4, 0.12, 0.28);
  c.color('#fbf5e8').box(1.9, 1.9, 4.7, 0.5, { bevel: 0.08 }).cyl(0.72, 5.15, 1.25, { seg: 16, bevel: 0.05 }); ring(8, 0.82, (x, y) => c.at(x, y, 5.15, () => c.cyl(0.1, 0, 1.2, { seg: 6, bevel: 0 }))); c.cyl(0.98, 6.35, 0.2, { seg: 18, bevel: 0.06 });
  c.color(P.verdigris).dome(0.85, 6.5, 0.85, 18, 6); c.color('#fbf5e8').cyl(0.24, 7.25, 0.4, { seg: 10 }); c.color('#cdb98c').cone(0.24, 7.6, 0.95, 8, 0.45).ball(0.15, 8.65, 8, 6); c.tube([[0, 0, 8.3], [0.5, -0.05, 8.55]], 0.06, 5);
  flag(c, -4.35, -0.6, 3.3, 1.9, P.blue); flag(c, 4.35, -0.6, 3.3, 1.9);
});
add({ id: 'municipal-building', name: 'Municipal Building', lon: -74.0037, lat: 40.71294, rank: 4, front: 299, scale: 0.85, unitMeters: 11 }, (c) => {
  // a shallow U over an arch, and a wedding cake of colonnades under a gold figure
  const u: V2[] = [[-5.2, -2.3], [-3.3, -2.3], [-2.4, -1.0], [2.4, -1.0], [3.3, -2.3], [5.2, -2.3], [5.2, 1.0], [3.4, 2.1], [-3.4, 2.1], [-5.2, 1.0]];
  c.color('#ecdfc6').prism(u, 0, 2.2, { bevel: 0.1, win: [0.8, 1.6] }); c.color('#e9dabd').prism(u.map(([x, y]) => [x * 0.98, y * 0.97] as V2), 2.1, 7.4, { bevel: 0.1, win: [0.62, 0.85] }); c.color('#f3e9d2').prism(u.map(([x, y]) => [x * 1.02, y * 1.04] as V2), 9.4, 0.45, { bevel: 0.14 });
  c.color('#51606a').at(0, -1.02, 0, () => c.slab(archShape(1.5, 1.9, 9), 0.14, { bevel: 0.04 })); c.color('#f3e9d2').at(0, -1.45, 0, () => { columns(c, 6, 4.6, 0, 0, 1.9, 0.16); c.box(5.0, 0.7, 1.9, 0.3, { bevel: 0.07 }); });
  c.color('#ecdfc6').at(0, 0.4, 0, () => { c.box(2.9, 2.5, 9.8, 1.5, { bevel: 0.1, win: [0.7, 0.9] }); c.color('#f3e9d2'); for (const [r, z, h] of [[1.05, 11.3, 1.5], [0.72, 13.1, 1.2]] as const) { c.cyl(r * 0.78, z, h, { seg: 16, bevel: 0.03 }); ring(10, r, (x, y) => c.at(x, y, z, () => c.cyl(0.1, 0, h, { seg: 6, bevel: 0 }))); c.cyl(r * 1.16, z + h - 0.05, 0.25, { seg: 18, bevel: 0.07 }); } for (const x of [-1.15, 1.15]) for (const y of [-0.95, 0.95]) c.at(x, y, 11.3, () => { c.cyl(0.25, 0, 0.8, { seg: 10 }); c.cone(0.28, 0.8, 0.5, 10); });
    c.color(P.gold).cone(0.34, 14.45, 1.35, 9, 0.4).ball(0.2, 15.95, 9, 6); c.tube([[0.05, 0, 15.5], [0.45, -0.1, 15.9], [0.5, -0.1, 16.45]], 0.08, 5); });
});
add({ id: 'trinity-church', name: 'Trinity Church', lon: -74.01214, lat: 40.70808, rank: 3, front: 119, scale: 0.8, unitMeters: 7 }, (c) => {
  // brown sandstone, one great spire, the old graves in the grass on either side
  const st = '#a06d52', lt = '#b98364';
  c.color('#93c06c').box(8.6, 9.6, 0, 0.18, { bevel: 0.08, r: 0.6 }); c.color('#d8cdbb'); for (const [x, y] of [[-3.4, -2.6], [-2.7, -1.2], [-3.5, 0.2], [-2.8, 1.8], [-3.4, 3.2], [3.3, -2.8], [2.8, -1.0], [3.5, 0.5], [2.9, 2.2], [3.5, 3.4]]) c.at(x, y, 0.15, () => c.box(0.42, 0.16, 0, 0.6, { bevel: 0.05 }));
  c.color(st).at(0, 1.1, 0, () => { c.box(3.9, 6.2, 0, 2.1, { bevel: 0.08 }); c.box(2.3, 6.2, 2, 1.7, { bevel: 0.06 }); }); c.color('#6d7f86').at(0, 1.1, 0, () => c.gable(2.4, 6.3, 3.65, 1.25, 0.12));
  c.color('#4c5a68'); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) c.at(s * 1.97, -0.9 + i * 1.4, 0.5, () => c.with(() => { c.rotZ(90); c.slab(lancet(0.55, 1.25), 0.1, { bevel: 0.02 }); }));
  c.color(lt); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) c.at(s * 2.02, -1.6 + i * 1.4, 0, () => { c.box(0.28, 0.28, 0, 2.3, { bevel: 0.04 }); c.cone(0.17, 2.3, 0.6, 5); });
  c.color(st).at(0, -2.75, 0, () => { c.box(2.1, 2.1, 0, 6.0, { bevel: 0.08 }); c.color('#4c5a68').at(0, -1.07, 0, () => { c.at(0, 0, 0.1, () => c.slab(lancet(0.95, 1.9), 0.1, { bevel: 0.02 })); c.at(0, 0, 2.4, () => c.slab(lancet(0.8, 1.4), 0.1, { bevel: 0.02 })); c.at(0, 0, 4.2, () => c.slab(lancet(0.75, 1.4), 0.1, { bevel: 0.02 })); }); c.color(lt); for (const x of [-1, 1]) for (const y of [-1, 1]) c.at(x, y, 0, () => { c.box(0.36, 0.36, 0, 6.2, { bevel: 0.05 }); c.cone(0.24, 6.2, 1.5, 6); }); c.color(st).cone(1.02, 5.95, 5.4, 8, 0.03); });
  c.color(P.gold); crossOn(c, 0, -2.75, 11.25, 0.85); tree(c, -3.2, -4.0, 0.62, 0.15); tree(c, 3.3, 4.3, 0.66, 0.15);
});
add({ id: '56-leonard', name: '56 Leonard', lon: -74.00627, lat: 40.71772, rank: 4, front: 209, scale: 0.85, unitMeters: 11 }, (c) => {
  // the Jenga building: each floor a little further out of line, wildest at the top
  let z = 0; const T = ['#dfe3e2', '#cfd8da', '#e9eae6'];
  for (let k = 0; k < 17; k++) { const wild = k < 3 ? 0.5 : k < 11 ? 0.12 : 0.75, r = (n: number) => (((Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1 - 0.5, h = k > 13 ? 1.15 : 1.0, w = 3.3 + r(1) * wild * 1.3, d = 3.1 + r(2) * wild * 1.3, x = r(3) * wild * 1.3, y = r(4) * wild * 1.3;
    c.at(x, y, z, () => { c.color('#86b9c9').box(w, d, 0, h - 0.18, { bevel: 0.03, win: [0.62, 0.8], glass: true }); c.color(T[k % 3]).box(w + 0.4, d + 0.4, h - 0.2, 0.2, { bevel: 0.05 }); if (k % 2) c.at((w / 2) * (r(5) > 0 ? 1 : -1), -d / 2, 0, () => c.box(0.9, 0.8, -0.02, 0.2, { bevel: 0.04 })); }); z += h; }
  c.color('#dfe3e2').box(1.4, 1.3, z, 0.6, { bevel: 0.06 }); c.color('#dfe7ec').blob(1.9, -2.1, 0.45, 0.72, { squash: 0.62, lump: 0.05, seg: 14 });
});
add({ id: 'new-museum', name: 'New Museum', lon: -73.99291, lat: 40.72235, rank: 4, front: 299, scale: 0.75, unitMeters: 6.5 }, (c) => {
  // seven off-kilter boxes in silver mesh, and the faceted glass wing next door
  const B: [number, number, number, number, number][] = [[4.2, 4.0, 1.5, 0, 0], [4.0, 3.7, 1.5, 0.1, 0.1], [3.4, 3.4, 1.7, -0.45, 0.15], [3.6, 3.2, 1.6, 0.35, -0.25], [2.8, 3.0, 1.4, -0.3, 0.2], [3.0, 2.6, 1.6, 0.3, 0.35], [2.0, 2.2, 1.0, -0.15, 0.25]];
  c.at(-1.6, 0, 0, () => { let z = 0; B.forEach(([w, d, h, x, y], k) => { if (!k) c.glow(true).color('#fff0c9').at(0, -2.02, 0.15, () => c.box(3.7, 0.12, 0, 1.15, { bevel: 0.02 })); c.glow(false); c.color(k % 2 ? '#dfe5e6' : '#eef1ef').at(x, y, z, () => c.box(w, d, 0, h - 0.02, { bevel: 0.07 })); z += h; }); });
  c.color('#a9ccd4').at(2.35, 0.1, 0, () => { c.slab([[-1.6, 0], [1.6, 0], [1.6, 3.6], [0.9, 7.3], [-0.5, 8.4], [-1.6, 6.6]], 3.5, { bevel: 0.1 }); c.color('#dfe9ea'); for (const z of [1.5, 3.1, 4.7, 6.2]) c.box(z > 4 ? 2.5 : 3.24, 3.56, z, 0.13, { bevel: 0.02 }); });
  ['#e2574a', '#f6c945', '#4f9fc0', '#7fb950', '#b98ac0', '#f29a4a'].forEach((k, i) => c.color(k).at(-3.15 + i * 0.62, -2.13, 1.32, () => c.box(0.46, 0.1, 0, 0.3, { bevel: 0.02 })));
});
add({ id: 'cooper-union', name: 'Cooper Union', lon: -73.9905, lat: 40.72925, rank: 4, front: 209, scale: 0.75, unitMeters: 7 }, (c) => {
  // brownstone arcades; Peter Cooper sits out front under his canopy
  c.color('#a9705a').box(5.6, 7.4, 0, 2.0, { bevel: 0.1 }); c.color('#b67d64').box(5.4, 7.2, 1.95, 3.6, { bevel: 0.1, win: [0.75, 1.15] }); c.color('#c08a70').box(5.9, 7.7, 5.5, 0.45, { bevel: 0.12 }); c.color('#8f5e4b').box(4.4, 6.2, 5.9, 0.9, { bevel: 0.1, win: [0.7, 0.7] }); c.color('#6d5248').cyl(0.75, 6.7, 0.75, { seg: 18, bevel: 0.08 });
  c.color('#4b3b3a'); for (let i = 0; i < 5; i++) c.at(-2.1 + i * 1.05, -3.72, 0.15, () => c.slab(archShape(0.72, 1.6, 8), 0.12, { bevel: 0.03 })); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) c.at(s * 2.82, -2.9 + i * 1.16, 0.15, () => c.with(() => { c.rotZ(90); c.slab(archShape(0.8, 1.6, 8), 0.12, { bevel: 0.03 }); }));
  c.color('#e8dcc2').at(0, -3.7, 4.65, () => c.box(3.6, 0.12, 0, 0.5, { bevel: 0.03 })); c.at(0, -3.72, 5.9, () => { c.color('#c08a70').box(1.5, 0.5, 0, 1.0, { bevel: 0.07 }); c.color('#fff6dc').at(0, -0.27, 0.5, () => c.with(() => { c.rotX(90); c.cyl(0.33, -0.03, 0.08, { seg: 14, bevel: 0.02 }); })); });
  c.at(0, -5.3, 0, () => { c.color('#93c06c').prism([[-1.9, 0.7], [0, -1.7], [1.9, 0.7]], 0, 0.15, { bevel: 0.05 }); c.color('#e8dcc2').box(1.2, 1.0, 0.12, 0.7, { bevel: 0.06 }); c.color('#6e8f78').blob(0, 0, 1.15, 0.36, { squash: 1.1, lump: 0.04 }).ball(0.2, 1.75, 9, 6); c.color('#e8dcc2'); for (const x of [-0.5, 0.5]) c.at(x, 0.32, 0.8, () => c.cyl(0.09, 0, 1.5, { seg: 6, bevel: 0 })); c.at(0, 0.2, 2.25, () => c.box(1.35, 0.8, 0, 0.18, { bevel: 0.05 })); pediment(c, 1.35, 0.2, 2.4, 0.45, 0.8); });
});

// ------------------------------------------------------------- midtown
add({ id: 'carnegie-hall', name: 'Carnegie Hall', lon: -73.97991, lat: 40.76505, rank: 3, front: 29, scale: 0.8, unitMeters: 7.5 }, (c) => {
  // thin Roman brick and terracotta arches, studios piled on behind
  const br = '#c98058', tr = '#e8b184';
  c.color(br).box(7.4, 6.6, 0, 5.0, { bevel: 0.1 }); c.color(tr).box(7.7, 6.9, 1.75, 0.28, { bevel: 0.07 }).box(7.8, 7.0, 4.95, 0.42, { bevel: 0.12 }); c.color(br).box(7.0, 6.2, 5.3, 1.1, { bevel: 0.1, win: [0.65, 0.8] }); c.color('#8f5a42').hip(7.2, 6.4, 6.35, 0.95, 4.2);
  c.color(br).at(2.5, 1.9, 0, () => { c.box(2.3, 2.3, 5, 6.2, { bevel: 0.08, win: [0.6, 0.85] }); c.color(tr).box(2.6, 2.6, 11.1, 0.3, { bevel: 0.08 }); c.color('#8f5a42').hip(2.4, 2.4, 11.35, 0.9); });
  c.color('#4a3a3c'); for (let i = 0; i < 5; i++) c.at(-2.8 + i * 1.4, -3.34, 2.2, () => c.slab(archShape(0.95, 2.3, 10), 0.14, { bevel: 0.03 })); for (let i = 0; i < 3; i++) c.at(-1.4 + i * 1.4, -3.34, 0.1, () => c.slab(archShape(0.95, 1.45, 8), 0.14, { bevel: 0.03 })); c.color(tr); for (let i = 0; i < 6; i++) c.at(-3.5 + i * 1.4, -3.42, 2.0, () => c.box(0.22, 0.2, 0, 2.95, { bevel: 0.04 }));
  c.color('#a8323a').at(0, -4.0, 1.5, () => c.box(4.4, 1.4, 0, 0.28, { bevel: 0.07 })); c.glow(true).color('#ffe2a0').at(0, -4.72, 1.55, () => c.box(3.9, 0.08, 0, 0.18, { bevel: 0.01 })); c.glow(false); for (const x of [-3.2, 3.2]) flag(c, x, -3.0, 5.4, 2.2, x < 0 ? P.red : P.blue);
});
add({ id: 'moma', name: 'MoMA', lon: -73.97762, lat: 40.76143, rank: 2, front: 209, scale: 0.85, unitMeters: 9.5 }, (c) => {
  // the white 1939 front, its roof canopy full of holes, the tower and the garden behind
  c.color('#4a5258').at(0, 1.1, 0, () => c.box(11.2, 3.6, 0, 4.0, { bevel: 0.08 })); c.color('#90a9b2').at(3.7, 0.9, 0, () => c.box(3.6, 4.2, 0, 4.7, { bevel: 0.08, win: [0.8, 1.0], glass: true })); c.color('#dfe6e6').at(-4.3, 0.7, 0, () => c.box(2.7, 4.3, 0, 5.0, { bevel: 0.08 })); c.color('#566268').at(-4.3, -1.5, 0.5, () => c.box(1.9, 0.14, 0, 3.9, { bevel: 0.03 }));
  c.color('#fbf8f0').at(-0.55, -0.7, 0, () => { c.box(4.7, 1.8, 0, 4.4, { bevel: 0.08 }); c.color('#b8dbe2').at(0, -0.92, 1.55, () => c.box(4.1, 0.12, 0, 1.75, { bevel: 0.03 })); c.color('#4a5258').at(0, -0.92, 0.1, () => c.box(4.1, 0.12, 0, 1.05, { bevel: 0.03 })); c.color('#fbf8f0').at(0, -0.2, 4.95, () => c.prism([[-2.5, -1.2], [2.5, -1.2], [2.5, 0.8], [-2.5, 0.8]], 0, 0.22, { bevel: 0.05, holes: [-1.8, -0.9, 0, 0.9, 1.8].map((x) => ngon(12, 0.3).map(([p, q]) => [p + x, q - 0.4] as V2)) })); for (const x of [-2.2, 2.2]) c.at(x, 0.2, 4.35, () => c.cyl(0.09, 0, 0.65, { seg: 6, bevel: 0 })); c.at(0, -1.35, 1.2, () => c.box(1.8, 1.0, 0, 0.16, { bevel: 0.05 })); });
  c.color('#d5473c').at(2.05, -1.85, 1.1, () => c.box(0.16, 0.75, 0, 3.0, { bevel: 0.03 })); c.color('#5d6d78').at(1.4, 1.7, 3.9, () => c.box(3.0, 2.4, 0, 10.2, { bevel: 0.07, win: [0.6, 0.75], glass: true }));
  c.color('#d8d0c2').at(0, 4.4, 0, () => { c.box(8.0, 2.8, 0, 0.14, { bevel: 0.04 }); c.color('#78bccb'); for (const x of [-1.6, 1.4]) c.at(x, 0, 0.1, () => c.box(2.3, 0.7, 0, 0.09, { bevel: 0.02 })); }); tree(c, -3.2, 4.8, 0.65, 0.1); tree(c, 3.2, 4.0, 0.65, 0.1);
});
add({ id: 'citigroup', name: 'Citigroup Center', lon: -73.97028, lat: 40.75853, rank: 3, front: 209, scale: 1.0, unitMeters: 12 }, (c) => {
  // on four legs at the middles of its sides, the roof cut at forty-five degrees
  c.color('#cfd6d8'); for (const [x, y] of [[0, -1.9], [0, 1.9], [-1.9, 0], [1.9, 0]]) c.at(x, y, 0, () => c.box(1.1, 1.1, 0, 2.9, { bevel: 0.06 })); c.color('#aab6bb').box(1.6, 1.6, 0, 2.9, { bevel: 0.04 });
  for (let k = 0; k < 11; k++) { c.color('#eef1f0').box(4.6, 4.6, 2.8 + k * 1.12, 0.62, { bevel: 0.04 }); c.color('#7ea3b4').box(4.46, 4.46, 3.38 + k * 1.12, 0.6, { bevel: 0.01 }); }
  c.color('#eef1f0').with(() => { c.rotZ(90); c.slab([[-2.3, 15.1], [2.3, 15.1], [2.3, 19.3], [1.8, 19.3], [-2.3, 15.5]], 4.6, { bevel: 0.06 }); });
  c.color('#e9dcc4').at(3.6, 1.6, 0, () => c.box(2.4, 3.2, 0, 2.6, { bevel: 0.1, win: [0.8, 0.9] })); c.color('#c9d2d3').at(-3.4, -2.6, 0, () => { c.prism([[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]], 0, 1.7, { bevel: 0.05, taper: 0.62 }); }); c.color('#d9cdb8').at(0, -3.2, 0, () => c.box(3.6, 1.6, 0, 0.16, { bevel: 0.04 }));
});
add({ id: 'plaza-hotel', name: 'The Plaza', lon: -73.97449, lat: 40.76450, rank: 3, front: 119, scale: 0.85, unitMeters: 8 }, (c) => {
  // a French château, twenty times too big
  c.color('#efe6d3').box(6.8, 5.6, 0, 2.0, { bevel: 0.1, win: [0.9, 1.5] }); c.color('#f7f1e3').box(6.6, 5.4, 1.95, 6.2, { bevel: 0.1, win: [0.62, 0.82] }); c.color('#fbf7ec').box(7.1, 5.9, 8.1, 0.4, { bevel: 0.12 }); c.color('#f7f1e3').box(6.5, 5.3, 8.4, 0.9, { bevel: 0.08, win: [0.7, 0.8] });
  const G = '#5f9d86'; c.color(G).box(6.4, 5.2, 9.2, 2.1, { bevel: 0.08, taper: 0.8 }); c.color('#8fc3ad').box(5.2, 4.2, 11.2, 0.28, { bevel: 0.07 });
  for (const [x, y] of [[-3.05, -2.45], [3.05, -2.45], [3.05, 2.45], [-3.05, 2.45]]) c.at(x, y, 0, () => { c.color('#f7f1e3').cyl(0.82, 2, 7.5, { seg: 14, bevel: 0.05 }); c.color('#fbf7ec').cyl(0.95, 9.3, 0.3, { seg: 14, bevel: 0.08 }); c.color(G).cone(0.9, 9.55, 2.4, 14, 0.06); c.color(P.gold).ball(0.12, 12.0, 6, 5); });
  c.color('#fbf7ec'); for (const x of [-1.5, 0, 1.5]) c.at(x, -2.6, 9.25, () => { c.box(0.8, 0.5, 0, 1.0, { bevel: 0.05 }); c.color(G).cone(0.5, 1.0, 0.75, 4); c.color('#fbf7ec'); });
  c.color('#a8323a').at(0, -3.4, 1.0, () => c.box(3.0, 1.4, 0, 0.2, { bevel: 0.06 })); c.color(P.gold); for (const x of [-1.35, 1.35]) c.at(x, -3.95, 0, () => c.cyl(0.08, 0, 1.0, { seg: 6, bevel: 0 })); for (const [x, k] of [[-2, P.red], [-0.7, P.blue], [0.7, P.gold], [2, P.green]] as const) flag(c, x, -3.05, 2.0, 1.7, k); c.color('#e6dcc4'); steps(c, 2.8, -3.8, 3, 0.1, 0.22);
});
add({ id: 'edge', name: 'Edge at Hudson Yards', lon: -74.001, lat: 40.75385, rank: 2, front: 209, scale: 1.2, unitMeters: 16 }, (c) => {
  // a leaning, faceted tower and the three-cornered deck sticking out of it near the top
  const at = (t: number): V2[] => { const w = 2.5 - t * 0.75, d = 2.3 - t * 0.7, s = t * 0.35; return [[-w + s, -d], [w - t * 0.35 + s, -d], [w + s, -d + 0.5 + t * 0.3], [w + s, d], [-w + s, d]]; };
  const n = 9; for (let k = 0; k < n; k++) c.color(k % 2 ? '#86b2c4' : '#8fbacb').prism(at((k + 0.5) / n), k * 1.7, 1.72, { bevel: 0.02, win: [0.62, 0.78], glass: true });
  c.color('#7ba9bc').with(() => { c.at(0.35, 0, 0); c.slab([[-1.75, 15.2], [1.75, 15.2], [1.75, 19.4], [1.15, 19.4], [-1.75, 16.8]], 3.2, { bevel: 0.06 }); });
  c.color('#f3efe6').prism([[-1.6, -1.6], [1.9, -1.6], [2.0, 0.2], [2.9, -4.6]].slice(0, 2).concat([[2.4, -1.0], [1.2, -5.2]]) as V2[], 13.4, 0.42, { bevel: 0.1 });
  c.color('#d5ecf0').tube([[-1.5, -1.8, 14.2], [1.2, -5.1, 14.2], [2.35, -1.2, 14.2]], 0.1, 5); c.tube([[-1.5, -1.8, 13.95], [1.2, -5.1, 13.95], [2.35, -1.2, 13.95]], 0.1, 5); for (const [x, y, k] of [[0.6, -3.0, '#d5473c'], [1.4, -3.5, '#f6c945'], [1.0, -2.3, '#3f78b5']] as const) c.at(x, y, 13.8, () => { c.color(k).cyl(0.13, 0, 0.32, { seg: 7, bevel: 0.03 }); c.color('#e2b48c').ball(0.11, 0.42, 7, 5); });
  c.color('#d8d0c2').box(6.2, 5.8, 0, 0.5, { bevel: 0.1 });
});
add({ id: 'via-57', name: 'VIA 57 West', lon: -73.99296, lat: 40.77130, rank: 3, front: 209, scale: 0.95, unitMeters: 13 }, (c) => {
  // three low corners and one pulled up to a point, with a green court cut in the slope
  const n = 16, W = 4.6, D = 3.7, H = 11.2, top = (x: number, y: number) => 0.9 + H * Math.pow(((x + W) / (2 * W)) * 0.94 + 0.06, 1.35) * Math.pow(((y + D) / (2 * D)) * 0.9 + 0.1, 1.15);
  const run = (x: number, y0: number, y1: number) => c.at(x, 0, 0, () => c.with(() => { c.rotZ(90); const pts: V2[] = [[y1, 0], ...Array.from({ length: 7 }, (_, i) => { const y = y1 + ((y0 - y1) * i) / 6; return [y, top(x, y)] as V2; }), [y0, 0]]; c.slab([...pts].reverse(), (2 * W) / n - 0.05, { bevel: 0.05 }); }));
  for (let i = 0; i < n; i++) { const x = -W + ((i + 0.5) * 2 * W) / n; c.color(i % 2 ? '#e8ecec' : '#ccd8db'); if (x > -2.5 && x < 1.3) { run(x, -D, -1.35); run(x, 1.35, D); } else run(x, -D, D); }
  // balconies cut into the slope
  c.color('#5d7f8f'); for (const [x, y] of [[2.3, -2.4], [3.4, -1.2], [2.3, 0.2], [3.4, 1.4], [2.3, 2.6], [0.6, -2.5], [-0.9, -2.5], [0.6, 2.4], [-0.9, 2.4], [-3.2, 0.9], [-3.2, -1.1], [3.4, -3.0]]) c.at(x, y, top(x, y) - 0.02, () => c.box(0.5, 0.62, -0.25, 0.32, { bevel: 0.04 }));
  c.color('#7fb356').at(-0.6, 0, 0, () => c.box(3.9, 2.7, 0, 0.7, { bevel: 0.03 })); tree(c, -1.6, -0.3, 0.75, 0.7); tree(c, -0.4, 0.4, 0.85, 0.7); tree(c, 0.6, -0.3, 0.7, 0.7);
});
add({ id: 'whitney', name: 'Whitney Museum', lon: -74.00886, lat: 40.73958, rank: 3, front: 209, scale: 0.8, unitMeters: 7.5 }, (c) => {
  // a grey steel ship with its terraces stepping down to the High Line
  const s = '#cbd6db', d = '#a9b9c1';
  c.color('#87aebc').at(0, 0.2, 0, () => c.box(7.4, 4.6, 0, 1.3, { bevel: 0.05, win: [0.8, 1.0], glass: true })); c.color(s).at(-0.8, 0.2, 0, () => c.box(6.6, 5.2, 1.25, 2.2, { bevel: 0.1 }));
  c.with(() => { c.at(-1.2, 0.2, 0); c.color(s).slab([[-3.2, 3.3], [2.7, 3.3], [2.7, 5.3], [1.4, 5.3], [1.4, 6.9], [0.2, 6.9], [0.2, 8.4], [-2.2, 8.4], [-3.2, 7.4]], 4.9, { bevel: 0.1 }); });
  c.color('#6f8f9f').at(-1.9, -2.28, 3.7, () => c.box(3.0, 0.14, 0, 1.0, { bevel: 0.03 })); c.at(-2.6, -2.28, 5.9, () => c.box(1.8, 0.14, 0, 0.9, { bevel: 0.03 }));
  c.color('#e9e3d6'); for (const [x, z, w] of [[2.15, 3.35, 2.4], [0.9, 5.25, 1.4], [-0.4, 6.85, 1.3]] as const) c.at(x, 0.2, z, () => { c.box(w, 4.6, 0, 0.14, { bevel: 0.03 }); }); c.color(d); for (const [x, z] of [[3.3, 3.45], [1.5, 5.35], [0.2, 6.95]]) { for (const y of [-2, -0.6, 0.9, 2.3]) c.at(x, y, z, () => c.box(0.07, 0.07, 0, 0.6, { bevel: 0 })); c.tube([[x, -2, z + 0.6], [x, 2.35, z + 0.6]], 0.06, 5); } c.tube([[2.6, -1.6, 3.4], [1.35, -1.6, 5.3]], 0.13, 5); c.tube([[1.4, -1.0, 5.3], [0.2, -1.0, 6.9]], 0.13, 5);
  c.color('#e2574a').at(2.6, 1.0, 3.5, () => { c.box(0.7, 0.5, 0, 0.9, { bevel: 0.05 }); }); c.color('#f6c945').at(1.0, 1.2, 5.4, () => c.cone(0.32, 0, 0.9, 5)); c.color(d).at(-2.6, 0.8, 8.35, () => { for (const x of [-0.5, 0.3]) c.at(x, 0, 0, () => c.cyl(0.26, 0, 0.9, { seg: 10 })); });
});

// ------------------------------------------------------------- uptown and the harbor
add({ id: 'riverside-church', name: 'Riverside Church', lon: -73.96305, lat: 40.81185, rank: 3, front: 299, scale: 0.9, unitMeters: 9 }, (c) => {
  const st = '#e6dac0', dk = '#52626e';
  c.color(st).at(2.6, 0, 0, () => { c.box(6.2, 3.4, 0, 2.6, { bevel: 0.08 }); c.box(6.2, 2.4, 2.5, 1.5, { bevel: 0.06 }); c.color('#7f9aa0').with(() => { c.rotZ(90); c.gable(2.5, 6.3, 3.95, 1.0, 0.12); }); }); c.color(dk); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) c.at(1.0 + i * 1.35, s * 1.72, 0.5, () => c.slab(lancet(0.7, 1.7), 0.1, { bevel: 0.02 })); c.color('#f1e8d2'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) c.at(0.35 + i * 1.35, s * 1.8, 0, () => { c.box(0.3, 0.32, 0, 2.8, { bevel: 0.04 }); c.cone(0.18, 2.8, 0.6, 5); });
  // the tower, taller than any other church's in the country
  c.at(-2.1, 0, 0, () => { c.color(st).box(3.0, 3.0, 0, 8.6, { bevel: 0.08 }); c.box(2.6, 2.6, 8.5, 3.2, { bevel: 0.08 }); c.color(dk); for (let q = 0; q < 4; q++) c.with(() => { c.rotZ(q * 90); for (const x of [-0.62, 0.62]) { for (const [z, h] of [[2.9, 2.2], [5.8, 2.2]]) c.at(x, -1.52, z, () => c.slab(lancet(0.5, h), 0.1, { bevel: 0.02 })); c.at(x * 0.85, -1.32, 8.9, () => c.slab(lancet(0.6, 2.4), 0.1, { bevel: 0.02 })); } }); c.at(0, -1.53, 0.1, () => c.slab(lancet(1.1, 2.2), 0.1, { bevel: 0.03 }));
    c.color('#f1e8d2').box(3.3, 3.3, 8.35, 0.3, { bevel: 0.08 }).box(2.9, 2.9, 11.55, 0.3, { bevel: 0.08 }); for (const x of [-1.4, 1.4]) for (const y of [-1.4, 1.4]) c.at(x, y, 0, () => { c.box(0.5, 0.5, 0, 9.4, { bevel: 0.06 }); c.cone(0.3, 9.4, 1.1, 6); }); for (const x of [-1.15, 1.15]) for (const y of [-1.15, 1.15]) c.at(x, y, 11.8, () => c.cone(0.28, 0, 1.2, 6)); c.color('#7f9aa0').cone(1.4, 11.8, 2.9, 8, 0.04); c.color(P.gold); crossOn(c, 0, 0, 14.6, 0.7); });
});
add({ id: 'castle-williams', name: 'Castle Williams', lon: -74.0193, lat: 40.69305, rank: 4, front: 240, snap: false, scale: 0.75, unitMeters: 8 }, (c) => {
  // a round red fort with three tiers of gun ports, open at the back
  const arcRing = (r0: number, r1: number): V2[] => { const n = 34, a0 = -240, a1 = 60, f = (i: number, r: number): V2 => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [Math.cos(a) * r, Math.sin(a) * r]; }; return [...Array.from({ length: n + 1 }, (_, i) => f(i, r1)), ...Array.from({ length: n + 1 }, (_, i) => f(n - i, r0))]; };
  c.color('#8bb56b').cyl(5.9, 0, 0.2, { seg: 36, bevel: 0.1 }); c.color('#cdbfa6').cyl(3.3, 0.15, 0.12, { seg: 30, bevel: 0.03 }); c.color('#b9654a').prism(arcRing(3.2, 4.9), 0.15, 3.7, { bevel: 0.12 }); c.color('#c67a5c').prism(arcRing(3.1, 5.05), 3.75, 0.4, { bevel: 0.1 });
  c.color('#4d3631'); for (let t = 0; t < 3; t++) for (let i = 0; i < 17; i++) { const a = ((-232 + i * 17.8) * Math.PI) / 180; c.at(Math.cos(a) * 4.9, Math.sin(a) * 4.9, 0.55 + t * 1.12, () => c.with(() => { c.rotZ((a * 180) / Math.PI + 90); c.slab(archShape(0.42, 0.6, 4), 0.14, { bevel: 0 }); })); }
  c.color('#b9654a').at(0, 3.95, 0.15, () => c.box(4.6, 0.5, 0, 1.6, { bevel: 0.08 })); flag(c, 0, 0, 0.2, 5.6, P.blue); c.color('#2f2e38'); for (const a of [-140, -90, -40]) c.at(Math.cos((a * Math.PI) / 180) * 4.0, Math.sin((a * Math.PI) / 180) * 4.0, 4.3, () => c.with(() => { c.rotZ(a).rotY(84); c.cyl(0.17, -0.4, 1.1, { top: 0.13, seg: 8, bevel: 0.02 }); }));
});

// ------------------------------------------------------------- Brooklyn
add({ id: 'bbg', name: 'Brooklyn Botanic Garden', lon: -73.96255, lat: 40.66935, rank: 2, front: 180, snap: false, scale: 0.95, unitMeters: 11 }, (c) => {
  // the Hill-and-Pond Garden's red torii out in its pond, the cherry esplanade, and the Palm House
  c.color('#9ccb74').cyl(6.6, 0, 0.3, { seg: 36, bevel: 0.12 }); c.color('#e8d9b8').tube([[0.2, -6.2, 0.26], [0.5, -4.2, 0.27], [0.3, -2.0, 0.27], [0.7, 0.5, 0.27], [1.6, 1.2, 0.27]], 0.28, 6);
  c.color('#d9cfae').at(-2.7, -1.6, 0.2, () => c.prism(ellipse(2.95, 2.1, 28), 0, 0.14, { bevel: 0.05 })); c.color('#56b8c8').at(-2.7, -1.6, 0.27, () => c.prism(ellipse(2.65, 1.8, 28), 0, 0.14, { bevel: 0.04 })); c.color('#8fbf62').blob(-3.9, -0.9, 0.42, 0.6, { squash: 0.5, lump: 0.1 });
  c.color('#d8432f').at(-2.3, -2.2, 0.38, () => { c.scale(1.35); for (const x of [-0.75, 0.75]) { c.at(x, 0, 0, () => c.cyl(0.14, 0, 2.0, { seg: 8, bevel: 0.02 })); for (const y of [-0.42, 0.42]) c.at(x, y, 0, () => c.cyl(0.08, 0, 1.0, { seg: 6, bevel: 0.01 })); c.at(x, 0, 0.75, () => c.box(0.12, 1.0, 0, 0.12, { bevel: 0.02 })); } c.box(1.9, 0.22, 1.5, 0.18, { bevel: 0.04 }); c.box(2.5, 0.3, 1.95, 0.2, { bevel: 0.05 }); c.color('#2f2e38').tube([[-1.5, 0, 2.38], [-0.7, 0, 2.24], [0, 0, 2.2], [0.7, 0, 2.24], [1.5, 0, 2.38]], 0.16, 6); });
  c.color('#b9b1a7').at(-0.35, -0.3, 0.3, () => { c.cyl(0.2, 0, 0.6, { seg: 6 }); c.box(0.6, 0.6, 0.6, 0.38, { bevel: 0.05 }); c.cone(0.58, 0.95, 0.38, 6); });
  c.color('#2f6b3f'); for (const [x, y, r] of [[-5.3, -0.4, 0.7], [-4.7, 0.7, 0.85], [-3.6, 1.0, 0.6]]) c.blob(x, y, 0.3 + r * 0.75, r, { squash: 0.75, lump: 0.15, seed: x });
  // the Palm House: white, under a long glass vault
  c.at(0.9, 3.2, 0.3, () => {
    c.color('#fbf5e8').box(7.0, 2.4, 0, 1.4, { bevel: 0.1, win: [0.9, 1.0] }); c.box(7.2, 2.6, 1.35, 0.2, { bevel: 0.05 }); const vault: V2[] = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI; return [Math.cos(a) * 1.15, 1.5 + Math.sin(a) * 1.25]; });
    c.with(() => { c.rotZ(90); c.color('#b9e2de').slab(vault, 6.6, { bevel: 0.05 }); c.color('#fbf5e8'); for (let i = 0; i < 8; i++) c.at(0, -3.25 + i * 0.93, 0, () => c.tube(vault.map(([x, z]) => [x * 1.03, 0, 1.5 + (z - 1.5) * 1.03] as V3), 0.07, 4)); }); c.tube([[-3.35, 0, 2.8], [3.35, 0, 2.8]], 0.1, 5);
    c.color('#fbf5e8').at(0, -1.35, 0, () => { c.box(1.9, 0.6, 0, 2.2, { bevel: 0.08 }); pediment(c, 2.1, 0, 2.2, 0.7, 0.65); c.color('#6f9aa4').at(0, -0.32, 0.1, () => c.slab(archShape(0.9, 1.7, 8), 0.08, { bevel: 0.02 })); });
  });
  for (const [x, y, s] of [[2.0, -1.0, 1], [3.6, -0.5, 1.1], [5.1, -0.3, 0.95], [2.1, -3.0, 1.05], [3.7, -2.4, 1.15], [5.2, -2.1, 0.95], [2.6, -4.7, 0.95], [4.2, -4.0, 1]] as const) c.at(x, y, 0.3, () => { c.scale(s); c.color('#6a4636').cyl(0.15, 0, 0.9, { seg: 6, bevel: 0 }); c.color('#f5b3c9').blob(0, 0, 1.45, 0.88, { squash: 0.74, seed: x * 3 + y, seg: 9 }); c.color('#fbd3df').blob(-0.15, -0.2, 1.8, 0.5, { squash: 0.7, seed: x + y * 2, seg: 8 }); });
  tree(c, -4.4, 3.4, 0.8, 0.3); tree(c, -3.4, 4.6, 0.75, 0.3); ['#e2574a', '#f6c945', '#c58be0', '#fff3e0', '#f29a4a', '#f2799a'].forEach((k, i) => c.color(k).at(-1.8 + i * 0.75, 1.05, 0.3, () => c.ball(0.24, 0.12, 7, 5, 0.8)));
});
add({ id: 'janes-carousel', name: 'Jane’s Carousel', lon: -73.99238, lat: 40.70444, rank: 4, front: 330, snap: false, scale: 0.65, unitMeters: 4 }, (c) => {
  // the 1922 merry-go-round in its clear box by the river
  c.color('#d9cdb8').box(9.4, 9.4, 0, 0.35, { bevel: 0.1 }); const sq = (r: number): V2[] => [[-r, -r], [r, -r], [r, r], [-r, r]];
  c.color('#5a5f66').prism(sq(4.5), 6.1, 0.36, { bevel: 0.08, holes: [sq(4.0)] }); for (const x of [-4.2, 4.2]) for (const y of [-4.2, 4.2]) c.at(x, y, 0.3, () => c.box(0.26, 0.26, 0, 5.9, { bevel: 0.03 }));
  c.color('#b0403c').cyl(4.0, 0.35, 0.4, { seg: 32, bevel: 0.08 }); c.glow(true).color('#fff0c4').cyl(1.2, 0.7, 3.6, { seg: 14, bevel: 0.03 }); c.glow(false);
  for (let i = 0; i < 12; i++) { const k = ['#d5473c', '#fff3dc', '#3f9fb5'][i % 3], a0 = (i / 12) * 6.2832, a1 = a0 + 0.5236; c.color(k).prism([[0, 0], [Math.cos(a0) * 2.75, Math.sin(a0) * 2.75], [Math.cos(a1) * 2.75, Math.sin(a1) * 2.75]], 4.2, 0.7, { bevel: 0.05 }); }
  c.color(P.gold).cyl(2.85, 4.1, 0.24, { seg: 28, bevel: 0.07 }).cone(0.5, 4.85, 0.9, 10).ball(0.22, 5.85, 8, 6);
  ring(10, 3.15, (x, y, a) => c.at(x, y, 0, () => { const i = Math.round((a / 6.2832) * 10), z = 1.75 + (i % 3) * 0.35; c.color(P.gold).tube([[0, 0, 0.7], [0, 0, 3.4], [-x * 0.16, -y * 0.16, 4.2]], 0.07, 5); c.with(() => { c.at(0, 0, z).rotZ((a * 180) / Math.PI + 90); c.scale(1.2); c.color(['#fbf5e8', '#8d5b45', '#3d3a40', '#e2c79b'][i % 4]).box(1.15, 0.42, 0, 0.5, { bevel: 0.17 }); c.tube([[0.45, 0, 0.35], [0.72, 0, 0.8], [1.0, 0, 0.72]], 0.17, 7); for (const [p, q] of [[-0.42, -0.35], [0.4, 0.25]]) c.tube([[p, 0, 0.1], [p + q, 0, -0.55]], 0.1, 5); c.color(['#d5473c', '#f6c945', '#3f9fb5'][i % 3]).at(-0.05, 0, 0.42, () => c.box(0.5, 0.5, 0, 0.18, { bevel: 0.06 })); }); }));
});
add({ id: 'transfiguration', name: 'Cathedral of the Transfiguration', lon: -73.95361, lat: 40.71944, rank: 4, front: 299, scale: 0.7, unitMeters: 5.5 }, (c) => {
  // buff brick and five copper onions
  const onion = (r: number, z: number) => { c.color('#6fb39a').lathe([[r * 0.72, z], [r * 1.0, z + r * 0.55], [r * 0.98, z + r * 0.95], [r * 0.55, z + r * 1.6], [r * 0.16, z + r * 2.15], [0.03, z + r * 2.5]], 16); c.color(P.gold); crossOn(c, 0, 0, z + r * 2.35, r * 1.1); };
  c.color('#e4c897').box(6.0, 5.0, 0, 3.8, { bevel: 0.1, win: [0.9, 1.6] }); c.box(3.4, 6.2, 0, 4.4, { bevel: 0.1 }); c.color('#f3e6c6').box(6.3, 5.3, 3.7, 0.35, { bevel: 0.09 }).box(3.7, 6.5, 4.3, 0.35, { bevel: 0.09 }); c.color('#4d5964').at(0, -3.12, 0.1, () => c.slab(archShape(1.2, 2.4, 10), 0.12, { bevel: 0.03 })); for (const x of [-1.05, 1.05]) c.at(x, -3.12, 2.0, () => c.slab(archShape(0.45, 1.3, 8), 0.12, { bevel: 0.02 })); c.color('#e6dcc4'); steps(c, 2.6, -4.0, 4, 0.12, 0.25);
  c.color('#e4c897').cyl(1.35, 4.5, 2.1, { seg: 8, bevel: 0.06 }); c.color('#4d5964'); ring(8, 1.28, (x, y, a) => c.at(x, y, 4.95, () => c.with(() => { c.rotZ((a * 180) / Math.PI + 90); c.slab(archShape(0.42, 1.2, 7), 0.12, { bevel: 0.02 }); }))); c.color('#f3e6c6').cyl(1.5, 6.55, 0.28, { seg: 16, bevel: 0.08 }); onion(1.5, 6.75);
  for (const x of [-2.25, 2.25]) for (const y of [-1.8, 1.8]) c.at(x, y, 0, () => { c.color('#e4c897').cyl(0.68, 3.9, 1.5, { seg: 8, bevel: 0.05 }); c.color('#f3e6c6').cyl(0.8, 5.35, 0.2, { seg: 12, bevel: 0.05 }); onion(0.78, 5.5); });
});

// ------------------------------------------------------------- Queens
add({ id: 'ps1', name: 'MoMA PS1', lon: -73.94706, lat: 40.74556, rank: 4, front: 299, scale: 0.75, unitMeters: 7.5 }, (c) => {
  // a red-brick school behind concrete walls, with its pointed gables
  const b = '#b9553f', t = '#e2b48c';
  c.color(b).at(0, 1.2, 0, () => { c.box(8.6, 3.4, 0, 4.4, { bevel: 0.1, win: [0.85, 1.25] }); for (const x of [-3.2, 3.2]) c.at(x, -0.7, 0, () => { c.box(2.4, 4.2, 0, 4.6, { bevel: 0.1, win: [0.85, 1.25] }); c.color('#6b4a45').gable(2.5, 4.3, 4.55, 1.5, 0.12); c.color(b); }); c.color('#6b4a45').hip(8.7, 3.5, 4.35, 1.3, 5.5); });
  c.color(b).at(0, -0.8, 0, () => { c.box(1.9, 1.5, 0, 5.8, { bevel: 0.08 }); c.color('#6b4a45').cone(1.35, 5.75, 1.7, 4); c.color('#4a3a3c').at(0, -0.77, 0.1, () => c.slab(archShape(1.1, 2.0, 10), 0.1, { bevel: 0.03 })); }); c.color(t).at(0, 1.2, 0, () => c.box(9.0, 3.6, 1.45, 0.2, { bevel: 0.05 }));
  c.color('#d3cec5'); for (const [x, y, w, d] of [[-3.0, -4.2, 3.6, 0.3], [3.0, -4.2, 3.6, 0.3], [-4.7, -2.6, 0.3, 3.4], [4.7, -2.6, 0.3, 3.4]]) c.at(x, y, 0, () => c.box(w, d, 0, 1.5, { bevel: 0.05 })); c.color('#fbf5e8').at(3.0, -4.38, 0.5, () => c.box(2.2, 0.08, 0, 0.55, { bevel: 0.01 })); c.color('#d8ccb6').at(0, -2.4, 0, () => c.box(9.2, 3.4, 0, 0.1, { bevel: 0.02 }));
  c.color('#e2574a').at(-2.2, -2.7, 0.1, () => c.cone(0.5, 0, 1.3, 4)); c.color('#f6c945').blob(-0.9, -2.9, 0.5, 0.42, { lump: 0.02 }); c.color('#4f9fc0').at(2.0, -2.8, 0.1, () => c.box(0.7, 0.7, 0, 1.0, { bevel: 0.08 }));
});
add({ id: 'moving-image', name: 'Museum of the Moving Image', lon: -73.92396, lat: 40.75634, rank: 4, front: 215, scale: 0.7, unitMeters: 7 }, (c) => {
  // a white loft, a pale blue addition, a camera on the roof
  c.color('#f4f1e8').box(7.6, 4.8, 0, 4.4, { bevel: 0.1, win: [1.0, 1.3] }); c.color('#cfe4ec').at(0, 2.7, 0, () => c.box(7.3, 2.4, 0, 5.2, { bevel: 0.16 })); c.color('#fbf8f0').box(7.8, 5.0, 4.3, 0.3, { bevel: 0.08 }); c.color('#3b4b58').at(-1.6, -2.45, 0.1, () => c.box(3.2, 0.14, 0, 1.5, { bevel: 0.03 })); c.glow(true).color('#bfe9f5').at(1.9, -2.46, 0.15, () => c.box(3.0, 0.14, 0, 1.45, { bevel: 0.03 })); c.glow(false); c.color('#f29ab0').at(0, -2.75, 1.75, () => c.box(6.4, 0.7, 0, 0.25, { bevel: 0.06 }));
  c.at(-0.4, -0.4, 4.6, () => { c.color('#3d3a40'); for (const [x, y] of [[-0.9, -0.7], [0.9, -0.7], [0, 1.0]]) c.tube([[x, y, 0], [0, 0, 1.6]], 0.12, 5); c.at(0, 0, 1.5, () => { c.box(2.6, 1.0, 0, 1.4, { bevel: 0.12 }); for (const x of [-0.75, 0.65]) c.with(() => { c.at(x, 0, 2.05).rotX(90); c.cyl(0.78, -0.25, 0.5, { seg: 20, bevel: 0.08 }); c.color('#8fa3ad').cyl(0.3, -0.32, 0.64, { seg: 10, bevel: 0.04 }); c.color('#3d3a40'); }); c.color('#8fa3ad').at(-1.25, 0, 0.7, () => c.with(() => { c.rotY(-90); c.cyl(0.42, 0, 0.8, { top: 0.55, seg: 14, bevel: 0.05 }); })); }); });
});
add({ id: 'ashe-stadium', name: 'Arthur Ashe Stadium', lon: -73.84698, lat: 40.74989, rank: 3, front: 209, snap: false, scale: 0.9, unitMeters: 14 }, (c) => {
  // eight-sided bowl, blue court, and the white roof standing round it on its own legs
  const oct = (r: number): V2[] => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * 6.2832; return [Math.cos(a) * r, Math.sin(a) * r]; });
  c.color('#c9b79b').prism(oct(6.0), 0, 0.2, { bevel: 0.08 });
  for (let k = 0; k < 5; k++) c.color(k % 2 ? '#3f6a9c' : '#4a78ad').prism(oct(3.1 + k * 0.52), 0.15, 0.7 + k * 0.62, { bevel: 0.04, holes: [oct(2.6 + k * 0.5)] }); c.color('#8d5b45').prism(oct(5.45), 0.15, 2.9, { bevel: 0.08, holes: [oct(5.05)] });
  c.color('#4c9a6a').box(4.6, 3.6, 0.15, 0.16, { bevel: 0.02 }); c.color('#2f66b0').box(3.3, 1.8, 0.28, 0.1, { bevel: 0.01 }); c.color('#fbf8f0'); for (const y of [-0.85, 0.85]) c.at(0, y, 0.36, () => c.box(3.2, 0.06, 0, 0.09, { bevel: 0 })); for (const x of [-1.6, 1.6, -0.8, 0.8]) c.at(x, 0, 0.36, () => c.box(0.06, 1.7, 0, 0.08, { bevel: 0 })); c.box(0.07, 2.0, 0.36, 0.32, { bevel: 0.01 });
  c.color('#e9edec'); for (const p of oct(5.75)) c.at(p[0], p[1], 0.1, () => c.box(0.34, 0.34, 0, 4.6, { bevel: 0.04 })); c.color('#fbfaf5').prism(oct(6.05), 4.6, 0.55, { bevel: 0.12, holes: [oct(3.5)] }); c.color('#dfe6e8'); for (const s of [-1, 1]) c.at(0, s * 3.9, 5.15, () => c.box(7.6, 1.2, 0, 0.45, { bevel: 0.1 }));
});
add({ id: 'armstrong-house', name: 'Louis Armstrong House', lon: -73.86153, lat: 40.75461, rank: 4, front: 299, scale: 0.55, unitMeters: 3 }, (c) => {
  // Louis and Lucille's place in Corona, and his horn
  c.color('#93c06c').box(8.4, 9.0, 0, 0.18, { bevel: 0.08, r: 0.4 }); c.at(-0.9, 1.2, 0.1, () => { c.color('#b4583f').box(5.0, 5.4, 0, 2.9, { bevel: 0.09, win: [1.0, 1.4] }); c.color('#c26a4e').box(4.9, 5.3, 2.85, 2.4, { bevel: 0.09, win: [1.0, 1.3] }); c.color('#5a5f66').hip(5.4, 5.8, 5.2, 1.5, 1.2); c.color('#fbf5e8').box(5.3, 5.7, 5.0, 0.18, { bevel: 0.06 }); c.color('#b4583f').at(1.6, 1.4, 5.4, () => c.box(0.6, 0.6, 0, 1.6, { bevel: 0.05 })); c.color('#d5473c').at(0, -3.2, 2.3, () => c.with(() => { c.rotX(20); c.box(3.4, 1.5, 0, 0.16, { bevel: 0.05 }); })); c.color('#4a3a3c').at(1.4, -2.72, 0.5, () => c.box(0.9, 0.1, 0, 1.75, { bevel: 0.02 })); c.color('#b4583f').at(1.4, -3.3, 0, () => c.box(1.6, 1.3, 0, 0.5, { bevel: 0.05 })); });
  // the trumpet, standing on the lawn
  c.at(3.0, -2.7, 0.15, () => { c.color('#e6dcc4').cyl(0.85, 0, 0.35, { seg: 16, bevel: 0.08 }); c.color('#f0b93a').with(() => { c.at(0, 0, 0.5); c.tube([[0, 0, 0], [0, 0, 3.3]], 0.15, 8); c.tube([[0.75, 0, 0.7], [0.75, 0, 2.3], [0.55, 0, 2.7], [0.1, 0, 2.75]], 0.13, 7); c.tube([[0.75, 0, 0.8], [0.55, 0, 0.4], [0.05, 0, 0.4]], 0.13, 7); for (const z of [1.2, 1.55, 1.9]) c.at(0.38, 0, z, () => c.with(() => { c.rotX(90); c.cyl(0.15, -0.38, 0.76, { seg: 8, bevel: 0.03 }); })); c.at(0, 0, 3.2, () => c.lathe([[0.15, 0], [0.22, 0.6], [0.45, 1.05], [0.95, 1.4], [0.9, 1.45], [0.35, 1.05], [0, 0.8]], 18)); }); }); tree(c, 3.2, 2.8, 0.9, 0.15);
});
