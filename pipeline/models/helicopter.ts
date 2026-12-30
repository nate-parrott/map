// The helicopter of a flying tour: nose to +x like everything that drives, 8 units long. The page paints it in its tour's color (`tint` in flights.json), turns its
// rotor and draws the blur of the blades (src/app/flight.ts).
import { type Clay, MAT, type V2 } from '../clay.ts';
import { extra } from './extra.ts';

const PAINT = '#ffffff', BELLY = '#f3ead9', LINE = '#3f4c66', DARK = '#55535c', GLASS = '#25333e';
/** how high its rotor turns */
const MAST = 4.62;
/** the small rotor on the left of its tail */
const TAIL = { x: -4.55, y: 0.42, z: 3.5, r: 0.86 };

/** [x, how wide, how high to either side of the middle, where that is], from the cabin to the end of the tail */
const HULL = [[0.9, 1.3, 1.26, 2.5], [0.3, 1.32, 1.28, 2.53], [-0.4, 1.2, 1.2, 2.6], [-1.0, 0.92, 0.98, 2.74], [-1.6, 0.6, 0.68, 2.92], [-2.2, 0.4, 0.46, 3.04], [-3.0, 0.3, 0.34, 3.13], [-4.0, 0.23, 0.26, 3.24], [-5.0, 0.17, 0.19, 3.34]];
const NOSE = 2.95, TIP = -5;
function hull(x: number): [number, number, number] {
  if (x > HULL[0][0]) {
    // a round nose that dips a little
    const t = (x - HULL[0][0]) / (NOSE - HULL[0][0]), k = Math.sqrt(Math.max(0, 1 - t ** 2.3));
    return [HULL[0][1] * k, HULL[0][2] * k, HULL[0][3] - 0.42 * t * t];
  }
  const n = HULL.length; let i = 0;
  while (i < n - 2 && x < HULL[i + 1][0]) i++;
  const a = HULL[i], b = HULL[i + 1], d = b[0] - a[0], t = Math.max(0, Math.min(1, (x - a[0]) / d));
  const slope = (q: number, c: number) => q === 0 ? 0 : (HULL[Math.min(n - 1, q + 1)][c] - HULL[q - 1][c]) / (HULL[Math.min(n - 1, q + 1)][0] - HULL[q - 1][0]);
  const at = (c: number) => { const m = slope(i, c) * d, o = slope(i + 1, c) * d; return (2 * t ** 3 - 3 * t * t + 1) * a[c] + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * b[c] + (t ** 3 - t * t) * o; };
  const end = Math.sqrt(Math.max(0, 1 - Math.max(0, (TIP + 0.15 - x) / 0.15) ** 2));
  return [at(1) * end, at(2) * end, at(3)];
}
const NEAR = [2.95, 2.93, 2.87, 2.78, 2.62, 2.4, 2.12, 1.8, 1.45, 1.12, 0.98, 0.6, 0.2, -0.16, -0.3, -0.7, -1.0, -1.3, -1.6, -1.9, -2.2, -2.6, -3.1, -4, -4.85, -4.95, -5];
const FAR = [2.95, 2.87, 2.62, 2.12, 1.45, 1.12, 0.98, 0.2, -0.16, -0.7, -1.3, -1.9, -2.6, -4.85, -5];
const AROUND = [-90, -68, -48, -33, -25, -10, 2, 18, 35, 52, 68, 84, 90];

export function helicopter(c: Clay, far = false) {
  c.loft(far ? FAR : NEAR, AROUND, hull, (x, up) => {
    // windscreen to either side of its post, then the doors' windows
    if (x > 1.12 && x < 2.87 && up > -10 && up < 84) return [GLASS, 0, MAT.bubble];
    if (x > -0.16 && x < 0.98 && up > 2 && up < 52) return [GLASS, 0, MAT.bubble];
    return up < -33 ? [BELLY, 0, MAT.livery] : up < -25 && x < 2.62 ? [LINE] : [PAINT, 1, MAT.livery];
  });
  // the engine's housing on its back, and the mast
  c.finish(MAT.livery).color(PAINT, 1).at(-0.62, 0, 0, () => c.scale(1.9, 1, 1).ball(0.66, 3.66, 20, 12, 0.72)).finish();
  c.color(DARK).at(-1.78, 0, 3.72, () => { c.rotY(-90); c.cyl(0.17, 0, 0.3, { seg: 10, bevel: 0.04 }); });
  c.color(DARK).cyl(0.13, 3.9, MAST - 3.9, { seg: 10, bevel: 0.03 });
  // skids that turn up in front, on two bent struts
  for (const s of [-1, 1]) {
    c.color(DARK).tube([[2.5, s * 1.22, 0.62], [2.3, s * 1.22, 0.36], [2.0, s * 1.22, 0.19], [1.6, s * 1.22, 0.12], [-1.45, s * 1.22, 0.12]], 0.105, 7).at(-1.45, s * 1.22, 0, () => c.ball(0.105, 0.12, 8, 5));
    for (const x of [1.25, -0.75]) c.tube([[x, s * 1.22, 0.14], [x, s * 1.14, 0.5], [x, s * 0.9, 0.95], [x, s * 0.45, 1.5]], 0.085, 6);
  }
  // a swept fin above and a small one below, and a little wing
  const fin: V2[] = [[-5.2, 4.62], [-4.78, 4.62], [-3.95, 3.3], [-4.7, 3.2]], keel: V2[] = [[-4.95, 3.3], [-4.3, 3.2], [-4.75, 2.5], [-5.05, 2.5]];
  c.finish(MAT.livery).color(PAINT, 1).slab(fin, 0.16, { bevel: 0.06 }).slab(keel, 0.14, { bevel: 0.05 });
  c.color(BELLY).at(-3.55, 0, 0, () => c.box(0.62, 2.0, 3.14, 0.12, { bevel: 0.05, r: 0.22 })).finish();
  // the small rotor
  c.with(() => {
    c.at(TAIL.x, 0, TAIL.z).rotX(-90);
    c.color(DARK).cyl(0.1, 0.05, TAIL.y, { seg: 8, bevel: 0.03 });
    for (const a of [20, 110]) c.with(() => { c.rotZ(a); c.box(TAIL.r * 2, 0.15, TAIL.y - 0.05, 0.05, { bevel: 0.02, r: 0.06 }); });
  });
  // the one light that blinks
  c.loft([-4.86, -4.9, -5.0, -5.1, -5.14], [-90, -30, 30, 90], (x) => { const k = Math.sqrt(Math.max(0, 1 - ((x + 5) / 0.14) ** 2)); return [0.14 * k, 0.14 * k, 4.72]; }, () => ['#ff7a5c', 0, MAT.blink]);
}
extra('helicopter', (c) => helicopter(c), 3);
// (what a page from before 29 December 2026 draws after dark)
extra('helicopter-night', 'helicopter');

/** A thin blade that droops and narrows a little. */
extra('helicopter-rotor', (c) => {
  c.color(DARK).cyl(0.24, MAST - 0.1, 0.26, { bevel: 0.08, seg: 12 });
  for (let k = 0; k < 3; k++) c.with(() => {
    c.rotZ(k * 120).rotY(1.5);
    c.color(DARK).at(0.42, 0, 0, () => c.box(0.6, 0.16, MAST - 0.01, 0.09, { bevel: 0.03 }));
    c.color(DARK).at(2.45, 0, 0, () => c.box(3.6, 0.27, MAST, 0.07, { bevel: 0.03, r: 0.1 }));
    c.color(BELLY).at(4.0, 0, 0, () => c.box(0.5, 0.28, MAST - 0.005, 0.08, { bevel: 0.03, r: 0.1 }));
  });
}, 2);
/** Where the blades go round, drawn by itself after everything solid. */
extra('helicopter-whirl', (c) => {
  c.color('#f4f1ea').whirl(4.3, MAST + 0.04);
  c.with(() => { c.at(TAIL.x, 0, TAIL.z).rotX(-90); c.whirl(TAIL.r * 1.04, TAIL.y, 20); });
}, 2);
