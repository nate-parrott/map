// Ordinary buildings of the past, and what floats. (Stretched to each footprint like the ones in prototypes.ts.)
import { archShape, type V2 } from '../../clay.ts';
import { ERA } from '../../city.ts';
import { body, building, prop, TINT } from '../prototypes.ts';
import { canoe, ship } from './parts.ts';

building('dutchHouse', [7, 11, 11], (c, w, d, h) => {
  // narrow brick front with a stepped gable to the street
  const eave = 6.2, n = 5;
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, eave, { bevel: 0.12 }); c.slice = false;
  c.color('#b5523c', 0.15).anchor('s', 's', 1); for (const s of [1, -1]) c.slab([[0, h - 1.2], [s * (w / 2 + 0.25), eave - 0.35], [s * (w / 2 + 0.25), eave + 0.2], [0, h - 0.6]], d - 0.6, { bevel: 0.1 });
  for (const s of [-1, 1]) { c.color(TINT, 1).anchor('s', s, 1).at(0, s * (d / 2 - 0.25), 0, () => { for (let i = 0; i < n; i++) c.box(w * (1 - i / n) + 0.12, 0.55, eave - 0.05 + ((h - eave) * i) / n, (h - eave) / n + 0.08, { bevel: 0.06 }); }); }
  c.color('#efe2c4', 0.1).anchor('s', -1, 1).at(0, -d / 2, 0, () => c.box(w + 0.15, 0.35, eave - 0.4, 0.35, { bevel: 0.06 }));
  c.color('#4f6f5d').anchor(0, -1, 1).at(0, -d / 2 - 0.02, eave + 0.7, () => c.slab(archShape(1.0, 1.4, 5), 0.2, { bevel: 0.05 }));
  c.color('#efe2c4').anchor(0, -1, 0).at(-w * 0.18, -d / 2 - 0.55, 0, () => c.box(2.1, 1.1, 0, 0.7, { bevel: 0.1 }));
  c.color('#46614f').anchor(0, -1, 0).at(-w * 0.18, -d / 2 - 0.02, 0.7, () => c.slab(archShape(1.3, 2.4, 5), 0.3, { bevel: 0.06 }));
  c.color('#a65440').anchor('s', 1, 1).at(0, d * 0.28, 0, () => c.box(1.0, 1.0, h - 1.4, 1.9, { bevel: 0.12 }));
});
building('dutchFarm', [12, 9, 8], (c, w, d, h) => {
  // low walls under a big roof that kicks out over a porch
  const eave = 3.2, roof: V2[] = [[-d / 2 - 1.5, eave - 0.5], [-d / 2 - 0.2, eave + 0.5], [-d * 0.26, h - 1.6], [0, h - 0.4], [d * 0.26, h - 1.6], [d / 2 + 0.2, eave + 0.5], [d / 2 + 1.0, eave - 0.3], [d / 2 + 1.0, eave + 0.05], [d * 0.28, h - 1.1], [0, h + 0.1], [-d * 0.28, h - 1.1], [-d / 2 - 1.5, eave - 0.1]];
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, eave + 0.4, { bevel: 0.1 }); c.slice = false;
  c.anchor('s', 's', 1).color(TINT, 0.9).with(() => { c.rotZ(90); c.slab([[-d / 2, eave], [d / 2, eave], [d * 0.26, h - 1.5], [0, h - 0.4], [-d * 0.26, h - 1.5]], w - 0.1, { bevel: 0.05 }); });
  c.color('#8b6a52', 0.1).with(() => { c.rotZ(90); c.slab(roof, w + 0.5, { bevel: 0.08 }); });
  c.color('#a8573f').anchor('s', 0, 1); for (const s of [-1, 1]) c.at(s * w * 0.42, 0, 0, () => c.box(0.9, 1.1, h - 1.2, 2.0, { bevel: 0.12 }));
  c.color('#3f6150').anchor(0, -1, 0).at(0, -d / 2 - 0.02, 0.2, () => c.box(1.3, 0.3, 0, 2.4, { bevel: 0.06 }));
});
building('barn', [11, 15, 9], (c, w, d, h) => {
  const eave = 4.4;
  c.color(TINT, 1).anchor('s', 's', 's'); c.box(w, d, 0, eave, { bevel: 0.1 });
  c.anchor('s', 's', 1).slab([[-w / 2, eave - 0.1], [w / 2, eave - 0.1], [w * 0.3, h - 1.6], [0, h - 0.4], [-w * 0.3, h - 1.6]], d, { bevel: 0.05 });
  c.color('#8d8579', 0.05); for (const s of [1, -1]) c.slab([[0, h - 0.4], [s * w * 0.31, h - 1.7], [s * (w / 2 + 0.6), eave - 0.4], [s * (w / 2 + 0.6), eave + 0.1], [s * w * 0.33, h - 1.2], [0, h + 0.15]], d + 0.8, { bevel: 0.1 });
  c.color('#f0e3c6').anchor(0, -1, 0).at(0, -d / 2 - 0.02, 0, () => { c.box(4.0, 0.25, 0, 3.7, { bevel: 0.04 }); c.color('#6d4434').box(3.4, 0.34, 0.1, 3.3, { bevel: 0.04 }); });
});
building('pierShed', [40, 18, 9], (c, w, d, h) => {
  body(c, w, d, h - 2, 0.2);
  c.color('#9aa09a', 0.2).anchor('s', 's', 1).with(() => { c.rotZ(90); c.slab([[-d / 2 - 0.4, h - 2.2], [d / 2 + 0.4, h - 2.2], [d * 0.18, h - 0.4], [-d * 0.18, h - 0.4]], w + 0.6, { bevel: 0.15 }); });
  c.color('#7d6a5a', 0.1).anchor('s', 0, 1).box(w * 0.86, 3.2, h - 0.6, 1.4, { bevel: 0.15 });
  c.color('#5a4436').anchor('s', -1, 0).at(0, -d / 2, 0, () => c.box(w * 0.8, 0.3, 0.3, 3, { bevel: 0.05 }));
});
const Y = ERA!.year;
// whatever sails about the harbour takes the sailboat's place
prop('sailboat', (c) => {
  if (Y < 1650) { canoe(c, 0, 0, 0, 2.5); c.color('#b5784f'); for (const x of [-1.6, 0.4, 2.0]) c.at(x, 0, 0.8, () => { c.cyl(0.36, 0, 1.0, { seg: 8, top: 0.24 }); c.color('#5b3a28').ball(0.28, 1.2, 8, 6); c.color('#b5784f'); }); }
  else if (Y < 1900) ship(c, { hull: Y < 1700 ? '#8a5f3c' : '#5b4638', trim: Y < 1700 ? '#d9a94f' : '#e6d6b0', flag: Y < 1700 ? '#e08a3c' : '#c9443a', len: 9.5, masts: Y < 1800 ? [[0.3, 5.6], [-0.35, 5.0]] : undefined });
  else { // a tug, funnel and all
    c.color('#7d3a30').prism([[-4, -1.2], [2.6, -1.3], [4.4, 0], [2.6, 1.3], [-4, 1.2]], 0, 1.3, { bevel: 0.2 }); c.color('#f0e4c8').box(3.6, 1.7, 1.2, 1.4, { bevel: 0.15 }); c.at(1.1, 0, 0, () => c.box(1.5, 1.6, 2.5, 1.2, { bevel: 0.12 }));
    c.color('#2f3a45').at(-0.7, 0, 0, () => c.cyl(0.5, 2.5, 2.4, { seg: 12 })); c.color('#d9a03c').at(-0.7, 0, 0, () => c.cyl(0.56, 3.7, 0.5, { seg: 12, bevel: 0 }));
  }
}, 8);
