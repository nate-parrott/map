// What the old towns had that the city's own streets don't: the Dutch church under its pyramid of a roof, and the mill.
import { archShape } from '../../clay.ts';
import { building, TINT } from '../prototypes.ts';
import { mill } from './parts.ts';

building('dutchChurch', [19, 16, 20], (c, w, d) => {
  const eave = 5.6;
  c.color(TINT, 1).anchor('s', 's', 's'); c.box(w, d, 0, eave, { bevel: 0.2 });
  c.color('#3d4a55').anchor('s', 's', 0); for (const x of [-1, 1]) { c.at(x * w * 0.32, -d / 2 - 0.02, 1.5, () => c.slab(archShape(1.7, 3.2, 8), 0.25, { bevel: 0.05 })); for (const e of [-1, 1]) c.with(() => { c.rotZ(90); c.at(e * d * 0.25, x * w / 2, 1.5, () => c.slab(archShape(1.7, 3.2, 8), 0.25, { bevel: 0.05 })); }); }
  for (const x of [-1, 0, 1]) c.with(() => { c.rotZ(180); c.at(x * w * 0.3, -d / 2 - 0.02, 1.5, () => c.slab(archShape(1.7, 3.2, 8), 0.25, { bevel: 0.05 })); });
  c.color('#efe2c4', 0.1).anchor('s', 's', 1).box(w + 0.7, d + 0.7, eave - 0.2, 0.5, { bevel: 0.12 });
  c.color('#80604a', 0.1).anchor('s', 's', 1).hip(w + 0.9, d + 0.9, eave + 0.2, 8.6, 1.6);
  c.color('#efe2c4').anchor(0, 0, 1).cyl(1.35, eave + 7.4, 2.2, { seg: 8, bevel: 0.1 }); c.color('#6b5142').cone(1.75, eave + 9.5, 3.9, 8); c.color('#d9a441').ball(0.32, eave + 13.3, 8, 6);
  c.color('#5a4032').anchor(0, -1, 0).at(0, -d / 2 - 0.03, 0, () => c.slab(archShape(3.0, 4.0, 8), 0.3, { bevel: 0.08 }));
});
// eight sides under one steep roof, a little open belfry on top: "resembling a haystack"
building('octagon', [18, 18, 19], (c) => {
  const eave = 5.2;
  c.color(TINT, 1).anchor('s', 's', 's').cyl(8.6, 0, eave, { seg: 8, bevel: 0.15 });
  c.color('#6f5442', 0.1).anchor('s', 's', 1).cone(9.6, eave - 0.1, 9.2, 8, 0.12);
  c.color('#efe2c4').anchor(0, 0, 1).cyl(1.3, eave + 7.6, 2.2, { seg: 8, bevel: 0.1 }); c.color('#6b5142').cone(1.75, eave + 9.6, 2.9, 8); c.color('#d9a441').ball(0.32, eave + 12.6, 8, 6);
  c.color('#5a4032').anchor(0, -1, 0).at(0, -8.05, 0, () => c.slab(archShape(2.8, 3.8, 8), 0.5, { bevel: 0.08 }));
});
building('villageMill', [9, 9, 17], (c) => { c.anchor('s', 's', 's'); mill(c, 0, 0, 3); });
