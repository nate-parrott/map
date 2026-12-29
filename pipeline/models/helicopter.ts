// The helicopter of a flying tour, nose to +x like everything that drives, and its rotor, which the page turns (src/app/flight.ts).
import type { Clay, V2 } from '../clay.ts';
import { extra } from './extra.ts';

const PAINT = '#f4b23c', TRIM = '#fbf3e2', DARK = '#4d4a55', GLASS = '#3f6c86', LIT = '#ffe6a3', CABIN = '#ffc861';
/** how high its mast ends */
const MAST = 4.55;

const body = (night: boolean) => (c: Clay) => {
  // skids, on bent struts
  for (const s of [-1, 1]) {
    c.color(DARK).tube([[2.35, s * 1.25, 0.62], [2.05, s * 1.25, 0.22], [1.5, s * 1.25, 0.14], [-1.5, s * 1.25, 0.14]], 0.15, 6);
    for (const x of [1.0, -0.9]) c.tube([[x, s * 1.25, 0.2], [x, s * 1.05, 0.7], [x, s * 0.5, 1.15]], 0.13, 6);
  }
  // a fat body that runs out into the tail
  c.color(PAINT).at(0.35, 0, 0, () => c.scale(1.42, 1, 1).ball(1.55, 2.3, 22, 14));
  c.color(PAINT).tube([[-0.9, 0, 2.75], [-2.4, 0, 2.95], [-4.3, 0, 3.2]], 0.42, 10);
  c.color(PAINT).at(-0.95, 0, 0, () => c.scale(1.5, 1, 1).ball(0.92, 2.75, 16, 10));
  // the bubble in front, a little proud of the paint
  c.glow(night).color(night ? CABIN : GLASS).at(1.02, 0, 0, () => c.scale(1.24, 1, 1).ball(1.36, 2.46, 22, 14)).glow(false);
  c.color(PAINT).tube([[2.74, 0, 2.5], [2.45, 0, 3.2], [1.85, 0, 3.72], [1.0, 0, 3.92]], 0.13, 6);
  c.color(TRIM).at(0.2, 0, 0, () => c.scale(1.5, 1, 1).ball(1.5, 2.06, 22, 14, 0.86));
  // side windows
  for (const s of [-1, 1]) c.glow(true).color(LIT).at(-0.42, s * 1.3, 2.62, () => c.scale(1.25, 0.42, 1).ball(0.66, 0, 12, 8)).glow(false);
  // tail: a fin, a little wing, the small rotor in its ring
  const fin: V2[] = [[-4.95, 4.75], [-4.4, 4.75], [-3.7, 3.35], [-4.25, 3.0], [-4.75, 2.35], [-5.05, 2.35]];
  c.color(PAINT).slab(fin, 0.26, { bevel: 0.08 });
  c.color(TRIM).at(-3.5, 0, 3.02, () => c.box(0.7, 2.1, 0, 0.16, { bevel: 0.05, r: 0.2 }));
  c.color(DARK).at(-4.5, -0.3, 3.55, () => { c.rotY(25); c.box(1.7, 0.1, -0.13, 0.26, { bevel: 0.03 }); c.box(0.26, 0.1, -0.85, 1.7, { bevel: 0.03 }); });
  // lamps: white under the nose and on the fin, red to its left and green to its right, like any aircraft's
  const lamp = (x: number, y: number, z: number, r: number, col: string) => c.glow(true).color(col).at(x, y, z, () => c.ball(r, 0, 10, 7)).glow(false);
  lamp(2.35, 0, 1.12, 0.42, '#fff1b8'); lamp(-4.7, 0, 4.78, 0.32, '#fff6e0'); lamp(0.1, 1.62, 1.75, 0.34, '#ff4a34'); lamp(0.1, -1.62, 1.75, 0.34, '#46d87a');
  // engine and mast
  c.color(TRIM).at(-0.35, 0, 0, () => c.box(1.7, 1.15, 3.45, 0.62, { bevel: 0.2, r: 0.4 }));
  c.color(DARK).at(-0.1, 0, 0, () => c.cyl(0.17, 3.9, MAST - 3.9, { seg: 10 }));
};
extra('helicopter', body(false), 3);
// with the light on in the cabin
extra('helicopter-night', body(true), 3);

extra('helicopter-rotor', (c) => {
  c.color(DARK).cyl(0.36, MAST - 0.12, 0.34, { bevel: 0.08, seg: 12 });
  for (let k = 0; k < 3; k++) c.with(() => {
    c.rotZ(k * 120);
    c.color(DARK).at(2.0, 0, 0, () => c.box(3.7, 0.42, MAST, 0.13, { bevel: 0.05, r: 0.18 }));
    c.color(TRIM).at(3.68, 0, 0, () => c.box(0.5, 0.44, MAST - 0.01, 0.16, { bevel: 0.05, r: 0.16 }));
  });
}, 2);
