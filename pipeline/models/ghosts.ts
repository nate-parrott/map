// Things that are gone and stood in none of the time machine's years: only `npm run ghosts` uses these.
import type { V2, V3 } from '../clay.ts';
import { add } from './landmark.ts';

const at = { snap: false } as const;
add({ id: 'trylon', name: 'Trylon and Perisphere', lon: -73.84507, lat: 40.74638, rank: 1, front: 200, ...at, scale: 1.0, unitMeters: 14 }, (c) => {
  c.color('#f2efe8').cyl(3.6, 0, 0.12, { seg: 36 });
  c.ball(1.97, 0, 0, 2.35, 28); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; c.at(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0, () => c.cyl(0.13, 0, 0.75)); }
  c.at(-3.3, 1.5, 0, () => c.cone(0.95, 0, 13.6, 3));
  // the bridge from one to the other, and the long ramp down round them
  c.tube([[-2.9, 1.3, 1.9], [-1.4, 0.7, 1.9]] as V3[], 0.16, 6);
  c.tube(Array.from({ length: 28 }, (_, i) => { const t = i / 27, a = 2.7 + t * 4.2, r = 2.7 + t * 0.7; return [Math.cos(a) * r, Math.sin(a) * r, 1.85 * (1 - t) + 0.16] as V3; }), 0.15, 6);
});
add({ id: 'shea', name: 'Shea Stadium', lon: -73.84806, lat: 40.75556, rank: 1, front: 60, ...at, scale: 0.95, unitMeters: 18 }, (c) => {
  // three quarters of a ring, open to center field, higher tiers further out
  const arc = (r: number, a0 = -42, a1 = 222): V2[] => Array.from({ length: 41 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 40) * Math.PI) / 180; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const band = (r0: number, r1: number): V2[] => [...arc(r1), ...arc(r0).reverse()];
  c.color('#86c46c').cyl(3.4, 0, 0.12, { seg: 36 });
  c.color('#ef8432').prism(band(3.2, 3.9), 0, 0.7, { bevel: 0.08 }).color('#2d5fa8').prism(band(3.8, 4.5), 0, 1.6, { bevel: 0.08 }).color('#3f7a4a').prism(band(4.4, 5.1), 0, 2.7, { bevel: 0.08 }).color('#2d5fa8').prism(band(5.0, 5.6), 0, 3.7, { bevel: 0.12, win: [0.7, 1.2] });
  c.color('#2f3d52').at(0, -4.6, 0, () => { c.box(3.2, 0.4, 0, 2.6, { bevel: 0.1 }); });
});
add({ id: 'elmhurst-gas-tanks', name: 'Elmhurst Gas Tanks', lon: -73.885511, lat: 40.729797, rank: 3, front: 180, ...at, scale: 0.9, unitMeters: 13 }, (c) => {
  // two telescoping drums, each rising inside its ring of steel columns: one full, one part empty
  for (const [x, n] of [[-3.3, 5], [3.3, 3]] as const) c.at(x, 0, 0, () => {
    for (let i = 0; i < n; i++) { const r = 2.85 - i * 0.12; c.color(i % 2 ? '#b9c0bd' : '#cdd1cc').cyl(r, i * 0.92, 0.95, { seg: 30, bevel: 0.07 }); } c.color('#b9c0bd').dome(2.7 - (n - 1) * 0.12, n * 0.92 - 0.02, 0.35, 28, 3);
    c.color('#5e6d73'); const N = 14; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; c.at(Math.cos(a) * 3.12, Math.sin(a) * 3.12, 0, () => c.box(0.15, 0.15, 0, 5.2, { bevel: 0 })); } for (const z of [1.7, 3.4, 5.1]) c.tube(Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2; return [Math.cos(a) * 3.12, Math.sin(a) * 3.12, z] as V3; }), 0.08, 4, true);
  });
});
add({ id: 'broken-angel', name: 'Broken Angel', lon: -73.961531, lat: 40.685626, rank: 3, front: 90, ...at, scale: 0.55, unitMeters: 2.2 }, (c) => {
  // a brick tenement with forty feet of plywood, glass and good ideas built on top by hand
  c.color('#b5694f').box(6.0, 5.4, 0, 6.4, { bevel: 0.1, win: [1.4, 1.9] }); c.color('#8a4c3a').box(6.2, 5.6, 6.3, 0.3, { bevel: 0.06 });
  const w = ['#a8703f', '#c39a63', '#8b6a4a']; c.color(w[0]).at(-0.9, 0.2, 6.5, () => c.with(() => { c.rotZ(8); c.box(3.6, 3.6, 0, 2.6, { bevel: 0.05 }); })); c.color(w[1]).at(1.3, -0.5, 6.5, () => c.with(() => { c.rotZ(-14); c.box(2.6, 3.0, 0, 4.2, { bevel: 0.05, taper: 0.9 }); })); c.color(w[2]).at(-0.7, 0.3, 9.0, () => c.with(() => { c.rotZ(-10); c.box(2.7, 2.4, 0, 2.6, { bevel: 0.05, taper: 0.8 }); }));
  c.color(w[1]).at(1.2, -0.4, 10.6, () => c.with(() => { c.rotZ(20); c.box(1.7, 1.7, 0, 1.6, { bevel: 0.04 }); c.color('#7c5638').hip(2.2, 2.2, 1.55, 1.5); })); c.color('#7c5638').at(-0.7, 0.3, 11.5, () => c.with(() => { c.rotZ(30); c.hip(2.9, 2.5, 0, 1.9); }));
  for (const [x, y, z, a, s, k] of [[-1.5, -1.68, 7.2, 8, 1.2, '#7fb98f'], [0.2, -1.5, 9.6, -10, 0.9, '#9fd0da'], [1.2, -2.05, 7.6, -14, 1.1, '#e0b24a'], [1.6, -1.9, 9.2, -14, 0.8, '#9fd0da']] as const) c.color(k).at(x, y, z, () => c.with(() => { c.rotZ(a); c.box(s, 0.14, 0, s, { bevel: 0.03 }); }));
  c.color('#6a5138').tube([[-2.6, -1.5, 6.6], [-1.2, -0.7, 11.8]] as V3[], 0.1, 5).tube([[2.8, 1.2, 6.6], [1.2, 0.2, 12.6]] as V3[], 0.1, 5).tube([[-2.3, -1.9, 8.6], [2.6, -2.0, 8.2]] as V3[], 0.08, 5); c.color('#e0b24a').at(-0.7, 0.3, 13.3, () => { c.slab([[-1.1, 0.9], [0, 0], [1.1, 0.9], [0.35, 0.7], [0, 1.3], [-0.35, 0.7]] as V2[], 0.14, { bevel: 0.02 }); });
});
