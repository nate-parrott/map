// What a landmark becomes close in, where the real buildings stand at their true size and it has none of its own to bring:
// `extra('close-' + its id)`, in the units of the landmark it takes over from.
import type { Clay } from '../clay.ts';
import { extra } from './extra.ts';

const SKIN = ['#8a5a3f', '#e8b894', '#c68a62', '#6b4331'], COATS = ['#d5473c', '#3f78b5', '#f0bd4f', '#4aa39a', '#7a4f8c', '#fbf5e8'];
const person = (c: Clay, x: number, y: number, z: number, i: number, k = 1) => c.at(x, y, z, () => { c.scale(k); c.color(COATS[i % COATS.length]).cyl(0.24, 0, 0.78, { top: 0.15, seg: 8, bevel: 0.06 }); c.color(SKIN[(i * 3 + (i >> 2)) % 4]).ball(0.19, 0.95, 8, 6); });

// Washington Street without its walls: they are really there
extra('close-dumbo-view', (c) => {
  c.color('#a79c90').box(3.4, 9, 0, 0.18, { bevel: 0.08 });
  for (let j = 0; j < 11; j++) for (let i = 0; i < 4; i++) c.color((i * 5 + j * 3) % 4 ? '#bcb0a2' : '#aa9d8f').at(-1.17 + i * 0.75 + (j % 2) * 0.16 - 0.04, -4.05 + j * 0.62, 0.12, () => c.box(0.66, 0.52, 0, 0.12, { bevel: 0.04, r: 0.08 }));
  // a tower of the Manhattan Bridge at the end of it
  c.at(0, 3.6, 0.1, () => {
    c.color('#e6dac2').box(3.2, 1.3, 0, 1.6, { bevel: 0.1 });
    c.color('#5f8fb0');
    for (const x of [-1.05, 1.05]) c.at(x, 0, 1.5, () => c.box(0.5, 0.8, 0, 7.8, { bevel: 0.08 }));
    for (const z of [2.6, 5.6, 8.7]) c.at(0, 0, z, () => c.box(2.6, 0.6, 0, 0.4, { bevel: 0.06 }));
    c.color('#4f7fa0');
    for (const z of [3.0, 6.0]) for (const s of [-1, 1]) c.tube([[-0.9 * s, -0.1, z], [0.9 * s, -0.1, z + 2.6]], 0.09, 5);
    c.color('#5f8fb0');
    for (const x of [-1.05, 1.05]) c.at(x, 0, 9.3, () => c.ball(0.32, 0.2, 10, 7));
  });
  // everyone takes the same picture
  person(c, -0.7, -3.7, 0.25, 0, 0.9); person(c, 0.5, -1.7, 0.25, 2, 0.9); person(c, 0.95, -2.0, 0.25, 4, 0.9); person(c, -0.9, 0.2, 0.25, 1, 0.9);
  c.at(-0.2, -4.0, 0.25, () => { c.color('#3d3a40'); for (const [x, y] of [[-0.25, -0.13], [0.25, -0.13], [0, 0.3]]) c.tube([[x, y, 0], [0, 0, 0.75]], 0.035, 4); c.box(0.36, 0.26, 0.75, 0.26, { bevel: 0.05 }); });
});
