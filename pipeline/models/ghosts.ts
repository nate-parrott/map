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
