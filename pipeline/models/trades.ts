// The everyday trades: what stands on a bodega's sign, a barber's front, a gas station's lot.
// Icons are about 6 units across on their plate, z up, seen from the front (-y) and above. Fronts hang on the
// wall of a real building: y = 0 is the wall, x is centred, 6.4 wide.
import { type Clay, ngon, rect, type V2, type V3 } from '../clay.ts';
import { base, C, pin, TINT } from './pins.ts';
import { prop } from './prototypes.ts';

/** what is built inside faces the viewer: x right, y up, z toward them */
const facing = (c: Clay, x: number, y: number, z: number, fn: () => void) => c.with(() => { c.at(x, y, z).rotX(90); fn(); });
const arc = (r: number, a0: number, a1: number, n: number, f: (x: number, y: number) => V3): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return f(Math.cos(a) * r, Math.sin(a) * r); });
const cross = (s: number, t: number): V2[] => [[-t, -s], [t, -s], [t, -t], [s, -t], [s, t], [t, t], [t, s], [-t, s], [-t, t], [-s, t], [-s, -t], [-t, -t]];

// ------------------------------------------------------------- food and drink
pin('slice', '#e8563a', (c) => {
  // a slice on a paper plate, tip hanging over
  c.color('#fffaf0').lathe([[1.6, 0.05], [2.6, 0.3], [2.65, 0.42], [1.7, 0.25], [0, 0.22]], 26);
  c.at(0, -0.35, 0.4); c.rotX(10);
  c.color('#f2c65a').prism([[0, -2.9], [1.95, 1.5], [-1.95, 1.5]], 0, 0.5, { bevel: 0.18 });
  c.color(C.crust).with(() => { c.at(0, 1.65, 0.4).rotY(90); c.cyl(0.52, -2.1, 4.2, { seg: 12, bevel: 0.35 }); });
  c.color('#c23a2c'); for (const [x, y] of [[-0.75, 0.75], [0.7, 0.45], [-0.15, -0.55], [0.05, -1.7]]) c.at(x, y, 0.46, () => c.cyl(0.4, 0, 0.18, { seg: 12, bevel: 0.07 }));
});
pin('bodega', '#e9a92c', (c) => {
  // the cat, on its crate
  c.color('#b9814a').at(0, 0.3, 0, () => c.box(4.0, 2.7, 0.05, 1.1, { bevel: 0.12 })); c.color('#d7a566'); for (const z of [0.18, 0.7]) c.at(0, -1.08, z, () => c.box(4.1, 0.16, 0, 0.32, { bevel: 0.05 }));
  const fur = '#ef9440', dark = '#c96a24';
  c.at(0.1, 0.35, 1.1, () => {
    c.color(fur).blob(0, 0.35, 0.95, 1.12, { squash: 1.05, lump: 0.02, seg: 14 }).blob(0, -0.35, 2.55, 0.98, { squash: 0.88, lump: 0.02, seg: 14 });
    for (const s of [-1, 1]) { c.at(s * 0.58, -0.3, 3.1, () => c.with(() => { c.rotY(s * 14); c.cone(0.42, 0, 0.75, 5, 0.1); })); c.blob(s * 0.42, -0.75, 0.3, 0.36, { squash: 0.9, lump: 0 }); }
    c.tube([[0.8, 0.8, 0.35], [1.75, 0.5, 0.3], [2.0, -0.4, 0.4], [1.6, -0.9, 0.75]], 0.24, 8);
    c.color('#fff3e0').blob(0, -0.55, 1.15, 0.72, { squash: 1.1, lump: 0 }).blob(0, -1.12, 2.3, 0.42, { squash: 0.75, lump: 0 });
    c.color(dark); for (const x of [-0.3, 0, 0.3]) c.at(x, -0.75, 3.18, () => c.box(0.13, 0.7, 0, 0.18, { bevel: 0.03 }));
    c.color(C.dark); for (const s of [-1, 1]) c.at(s * 0.4, -1.18, 2.72, () => c.ball(0.17, 0, 8, 6)); c.color('#e0707a').at(0, -1.52, 2.42, () => c.ball(0.11, 0, 6, 5));
  });
});
pin('boba', '#b98ac0', (c) => {
  c.color('#e6c7a2').cyl(1.15, 0.05, 3.3, { top: 1.6, seg: 22, bevel: 0.08 }); c.color('#3a2a2c'); for (let i = 0; i < 16; i++) { const a = i * 2.4, z = 0.45 + (i % 3) * 0.42, r = 1.16 + z * 0.12; c.at(Math.cos(a) * r, Math.sin(a) * r, z, () => c.ball(0.25, 0, 8, 6)); }
  c.color('#f6e9f7').cyl(1.7, 3.25, 0.28, { seg: 22, bevel: 0.1 }).dome(1.5, 3.5, 0.75, 22, 5); c.color('#7a4f8c').tube([[0.15, 0, 2.6], [0.75, -0.1, 5.9]], 0.24, 8);
});
pin('donut', '#f08aa0', (c) => c.with(() => {
  c.at(0, 0.1, 0.35).rotX(16);
  c.color('#d99a4c').tube(ngon(28, 1.65).map(([x, y]) => [x, y, 0.75] as V3), 0.92, 12, true); c.color('#f58fb0').tube(ngon(28, 1.65).map(([x, y], i) => [x * (1 + 0.03 * Math.sin(i * 2.3)), y * (1 + 0.03 * Math.sin(i * 2.3)), 1.02] as V3), 0.82, 12, true);
  ['#fff3d6', '#5fb8c9', '#f6c945', '#7fb950', '#8f63b0'].forEach((k, j) => { c.color(k); for (let i = 0; i < 6; i++) { const a = i * 1.047 + j * 0.53, r = 1.2 + ((i * 0.618 + j * 0.37) % 1) * 0.95; c.at(Math.cos(a) * r, Math.sin(a) * r, 1.84 - Math.abs(r - 1.65) * 0.42, () => { c.rotZ(i * 77 + j * 40); c.box(0.42, 0.15, 0, 0.13, { bevel: 0.05 }); }); } });
}));
pin('liquor', '#8c2f45', (c) => {
  c.at(-0.7, 0.3, 0, () => { c.color('#2f5d3f').lathe([[0.95, 0.05], [1.0, 0.2], [1.0, 2.9], [0.85, 3.3], [0.36, 3.9], [0.33, 5.0], [0, 5.0]], 20); c.color('#8c2f45').cyl(0.42, 4.45, 0.95, { seg: 14, bevel: 0.1 }); c.color('#f7ecd2').lathe([[1.03, 1.0], [1.05, 1.05], [1.05, 2.35], [1.03, 2.4]], 20); c.color('#c9a24a').at(0, -1.02, 1.5, () => c.box(0.8, 0.12, 0, 0.35, { bevel: 0.03 })); });
  c.at(1.35, -0.7, 0, () => { c.color('#e4eef0').cyl(0.8, 0.05, 0.14, { seg: 16, bevel: 0.05 }).cyl(0.12, 0.15, 1.4, { seg: 7, bevel: 0 }); c.color('#8e1f3a').lathe([[0.12, 1.45], [0.75, 1.9], [0.95, 2.5], [0.9, 2.75], [0, 2.75]], 18); c.color('#e4eef0').lathe([[0.95, 2.6], [0.82, 3.35], [0.76, 3.35], [0.86, 2.7]], 18); });
});

// ------------------------------------------------------------- shops
pin('florist', '#7dbb6a', (c) => {
  // tulips in paper, tied with a ribbon
  c.color('#f7e3c6').cyl(0.6, 0.05, 2.7, { top: 1.7, seg: 12, bevel: 0.05 }); c.color('#e2574a').cyl(1.12, 1.05, 0.34, { seg: 14, bevel: 0.12 }); for (const s of [-1, 1]) c.blob(s * 0.45, -1.1, 1.25, 0.34, { squash: 0.7, lump: 0 });
  c.color('#4f9a52').blob(0, 0, 2.75, 1.6, { squash: 0.45, lump: 0.25, seg: 12 });
  const tulip = (x: number, y: number, z: number, k: string) => c.color(k).at(x, y, z, () => c.lathe([[0.2, 0], [0.58, 0.32], [0.6, 0.75], [0.42, 1.15], [0.2, 0.95], [0, 0.9]], 10));
  ['#f2799a', '#f6c945', '#e2574a', '#c58be0', '#fff3e0', '#f2799a', '#f29a4a'].forEach((k, i) => { const a = i * 1.047, r = i === 6 ? 0 : 1.15; tulip(Math.cos(a) * r, Math.sin(a) * r, i === 6 ? 3.5 : 2.95, k); });
});
pin('clothes', '#e2879a', (c) => {
  facing(c, 0, 0.35, 0.15, () => {
    const tee: V2[] = [[-1.35, 0], [1.35, 0], [1.35, 2.35], [2.0, 1.95], [2.65, 2.95], [1.5, 4.05], [0.7, 4.2], [0.35, 3.85], [-0.35, 3.85], [-0.7, 4.2], [-1.5, 4.05], [-2.65, 2.95], [-2.0, 1.95], [-1.35, 2.35]];
    c.color('#4f9fc0').prism(tee, 0, 0.95, { bevel: 0.26 }); c.color('#fff6e4'); for (const y of [1.0, 1.75]) c.at(0, y, 0.9, () => c.box(2.62, 0.3, 0, 0.12, { bevel: 0.04 }));
  });
});
pin('jewelry', '#4c5f8f', (c) => {
  facing(c, 0, 0.1, 1.75, () => c.color(C.gold).tube(ngon(30, 1.5).map(([x, y]) => [x, y, 0] as V3), 0.3, 9, true));
  c.color(C.gold).cyl(0.5, 3.1, 0.35, { top: 0.75, seg: 8, bevel: 0.05 }); c.color('#a5e4ee').lathe([[0, 3.3], [1.25, 4.45], [0.85, 4.95], [0, 5.0]], 8); c.color('#e6fbff').cyl(0.8, 4.92, 0.08, { seg: 8, bevel: 0.03 });
});
pin('optician', '#3d8f9f', (c) => {
  for (const s of [-1, 1]) facing(c, s * 1.45, -0.9, 1.5, () => { c.color('#3a2f3f').tube(ngon(26, 1.15).map(([x, y]) => [x, y, 0] as V3), 0.27, 8, true); c.color('#bfe6ee').cyl(1.0, -0.06, 0.12, { seg: 22, bevel: 0.03 }); c.color('#ffffff').at(-0.35, 0.35, 0.06, () => { c.rotZ(-40); c.box(0.22, 0.8, 0, 0.05, { bevel: 0.01 }); }); });
  c.color('#3a2f3f').tube(arc(0.42, 20, 160, 6, (x, y) => [x, -0.9, 1.45 + y * 0.8]), 0.18, 7); for (const s of [-1, 1]) c.tube([[s * 2.6, -0.85, 1.75], [s * 2.6, 1.3, 1.6], [s * 2.5, 2.1, 0.75]], 0.18, 7);
});
pin('hardware', '#d9772e', (c) => {
  c.at(-0.95, 0.55, 0, () => { c.color('#cfd6da').cyl(1.35, 0.05, 2.3, { seg: 22, bevel: 0.08 }); c.color('#4f9fc0').cyl(1.43, 0.6, 1.1, { seg: 22, bevel: 0.03 }).cyl(1.18, 2.28, 0.12, { seg: 20, bevel: 0.03 }); for (const [a, l] of [[-1.2, 1.1], [-1.75, 0.7]]) c.tube([[Math.cos(a) * 1.36, Math.sin(a) * 1.36, 2.35], [Math.cos(a) * 1.42, Math.sin(a) * 1.42, 2.35 - l]], 0.17, 6); c.color('#8d979c').tube(arc(1.35, 0, 180, 10, (x, y) => [x, 0, 2.2 + y * 0.95]), 0.09, 5); });
  c.with(() => { c.at(1.1, -0.9, 0.35).rotZ(-32); c.color('#e0913a').box(0.55, 3.9, 0, 0.5, { bevel: 0.18 }); c.color('#6d767d').at(0, 1.8, -0.1, () => { c.box(2.1, 0.8, 0, 0.8, { bevel: 0.16 }); c.at(1.25, 0, 0, () => c.box(0.6, 1.0, -0.05, 0.9, { bevel: 0.14 })); }); });
});
pin('phones', '#4a68c8', (c) => c.with(() => {
  c.at(0, 0.8, 0.25).rotX(-16); c.at(0, -0.02, 2.35); facing(c, 0, 0, 0, () => { c.at(0, 0, 0); c.color('#2b2d38').box(2.75, 4.75, 0, 0.52, { bevel: 0.14, r: 0.42 }); c.color('#8fd3ec').box(2.3, 4.15, 0.45, 0.14, { bevel: 0.03, r: 0.2 }); ['#f6c945', '#e8563a', '#6fae4e', '#fff6e4', '#b98ac0', '#f29a4a'].forEach((k, i) => c.color(k).at(-0.7 + (i % 3) * 0.7, 1.15 - Math.floor(i / 3) * 0.75, 0.5, () => c.box(0.48, 0.48, 0, 0.14, { bevel: 0.04, r: 0.12 }))); c.color('#fff6e4').at(0, -1.45, 0.5, () => c.box(1.5, 0.42, 0, 0.12, { bevel: 0.04, r: 0.18 })); });
}));
pin('bikes', '#3fa57a', (c) => {
  c.at(0, 0.1, 0.1); c.scale(0.92);
  for (const x of [-1.75, 1.75]) facing(c, x, 0, 1.25, () => { c.color('#2f2e38').tube(ngon(26, 1.12).map(([p, q]) => [p, q, 0] as V3), 0.2, 8, true); c.color('#cfd6da'); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; c.tube([[Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0], [-Math.cos(a) * 1.05, -Math.sin(a) * 1.05, 0]], 0.045, 4); } });
  c.color('#e8563a').tube([[-1.75, 0, 1.25], [-0.65, 0, 2.95], [1.25, 0, 3.0], [-0.1, 0, 1.25], [-1.75, 0, 1.25]], 0.17, 7).tube([[-0.1, 0, 1.25], [-0.8, 0, 3.35]], 0.17, 7).tube([[1.75, 0, 1.25], [1.2, 0, 3.6]], 0.17, 7);
  c.color('#2f2e38').at(-0.85, 0, 3.3, () => c.box(1.15, 0.6, 0, 0.3, { bevel: 0.12, r: 0.25 })); c.tube([[1.2, 0, 3.6], [1.35, -0.75, 3.75], [0.9, -1.0, 3.65]], 0.13, 6).tube([[1.2, 0, 3.6], [1.35, 0.75, 3.75], [0.9, 1.0, 3.65]], 0.13, 6);
});
pin('pets', '#c98a4a', (c) => {
  // a puppy sitting up
  const coat = '#f3dfbf', patch = '#9a6237';
  c.color(coat).blob(0, 0.6, 1.25, 1.35, { squash: 1.0, lump: 0.02, seg: 14 }); for (const s of [-1, 1]) { c.blob(s * 0.55, -0.55, 0.4, 0.45, { squash: 0.8, lump: 0 }); c.tube([[s * 0.5, -0.15, 1.7], [s * 0.52, -0.5, 0.5]], 0.36, 8); }
  c.color('#e2574a').at(0, -0.1, 2.35, () => c.tube(ngon(18, 0.85).map(([x, y]) => [x, y * 0.95, 0] as V3), 0.2, 7, true)); c.color(C.gold).at(0, -1.0, 2.15, () => c.ball(0.24, 0, 8, 6));
  c.color(coat).blob(0, -0.15, 3.45, 1.22, { squash: 0.9, lump: 0.02, seg: 14 }).blob(0, -1.15, 3.1, 0.62, { squash: 0.72, lump: 0 }); c.color(patch).blob(0.55, -0.55, 3.85, 0.62, { squash: 0.8, lump: 0 }); for (const s of [-1, 1]) c.blob(s * 1.22, -0.05, 3.25, 0.5, { squash: 1.55, lump: 0.02 });
  c.color(C.dark); for (const s of [-1, 1]) c.at(s * 0.48, -1.2, 3.62, () => c.ball(0.17, 0, 8, 6)); c.at(0, -1.76, 3.28, () => c.ball(0.22, 0, 8, 6, 0.8)); c.color(patch).tube([[0.5, 1.8, 1.1], [1.0, 2.2, 1.7], [0.95, 2.1, 2.3]], 0.22, 7);
});

// ------------------------------------------------------------- services
pin('barber', '#3f6fb5', (c) => {
  c.color('#d6dbde').cyl(1.0, 0.05, 0.5, { seg: 20, bevel: 0.15 }); c.color('#fffaf0').cyl(0.78, 0.5, 3.6, { seg: 22, bevel: 0.02 });
  for (const [k, p] of [['#d5473c', 0], ['#3f6fb5', Math.PI]] as const) c.color(k).tube(Array.from({ length: 34 }, (_, i) => { const a = p + i * 0.42; return [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.68 + i * 0.098] as V3; }), 0.2, 6);
  c.color('#d6dbde').cyl(1.0, 4.05, 0.45, { seg: 20, bevel: 0.14 }); c.glow(true).color('#fff0c8').ball(0.72, 5.05, 14, 9); c.glow(false);
  c.with(() => { c.at(1.55, -0.95, 0.25).rotZ(24); c.color('#cfd6da'); for (const s of [-1, 1]) c.tube([[s * 0.1, -0.2, 0.1 + s * 0.05], [-s * 0.35, 1.9, 0.1 + s * 0.05]], 0.13, 6); c.color('#2f2e38'); for (const s of [-1, 1]) c.at(s * 0.4, -0.65, 0.1, () => c.tube(ngon(14, 0.38).map(([x, y]) => [x, y, 0] as V3), 0.13, 6, true)); });
});
pin('salon', '#d9679a', (c) => {
  c.at(-0.85, 0.2, 0, () => { c.color('#e0407a').box(2.0, 2.0, 0.05, 2.1, { bevel: 0.35, r: 0.55 }); c.color('#2f2e38').cyl(0.52, 2.1, 2.5, { top: 0.4, seg: 16, bevel: 0.15 }); c.color('#fff3f6').at(-0.55, -1.0, 0.7, () => c.box(0.22, 0.1, 0, 0.95, { bevel: 0.03 })); });
  c.at(1.35, -0.55, 0, () => { c.color('#2f2e38').cyl(0.68, 0.05, 1.3, { seg: 16, bevel: 0.08 }); c.color(C.gold).cyl(0.6, 1.3, 0.7, { seg: 16, bevel: 0.05 }); c.color('#d5304a').with(() => { c.at(0, 0, 2.0); c.cyl(0.5, 0, 0.9, { seg: 14, bevel: 0.02 }); c.cone(0.5, 0.85, 0.55, 14, 0.45); }); });
});
pin('gym', '#5a6270', (c) => c.with(() => {
  c.at(0, 0, 1.35).rotZ(-24).rotY(90); c.color('#d6dbde').cyl(0.3, -1.4, 2.8, { seg: 12, bevel: 0.02 });
  for (const s of [-1, 1]) { c.color('#2f2e38').at(0, 0, s * 1.45, () => c.cyl(1.35, -0.32, 0.64, { seg: 8, bevel: 0.14 })); c.color('#e8563a').at(0, 0, s * 2.08, () => c.cyl(1.0, -0.26, 0.52, { seg: 8, bevel: 0.14 })); c.color('#d6dbde').at(0, 0, s * 2.45, () => c.cyl(0.34, -0.2, 0.4, { seg: 10, bevel: 0.08 })); }
}));
pin('laundry', '#5aa9d6', (c) => {
  c.color('#fbfaf5').at(0, 0.3, 0, () => c.box(3.5, 2.7, 0.05, 4.0, { bevel: 0.25 })); c.color('#dfe5e6').at(0, -1.1, 3.1, () => c.box(3.1, 0.2, 0, 0.6, { bevel: 0.06 })); c.color('#e8563a').at(-1.05, -1.22, 3.4, () => c.ball(0.2, 0, 8, 6)); c.color('#3f6fb5').at(0.55, -1.2, 3.25, () => c.box(1.3, 0.12, 0, 0.3, { bevel: 0.04 }));
  facing(c, 0, -1.05, 1.62, () => { c.color('#aab6bd').cyl(1.28, 0, 0.32, { seg: 26, bevel: 0.1 }); c.color('#3d6f93').cyl(1.0, 0.26, 0.12, { seg: 24, bevel: 0.03 }); c.color('#8fd0ea').at(0, -0.18, 0.34, () => c.cyl(0.8, 0, 0.1, { seg: 20, bevel: 0.03 })); c.color('#f2799a').at(-0.25, -0.1, 0.4, () => c.cyl(0.34, 0, 0.09, { seg: 10, bevel: 0.03 })); c.color('#f6c945').at(0.33, -0.3, 0.4, () => c.cyl(0.28, 0, 0.09, { seg: 10, bevel: 0.03 })); });
  c.color('#e9f7fc'); for (const [x, y, z, r] of [[1.95, -0.9, 1.0, 0.42], [2.2, -0.3, 1.9, 0.28], [-2.05, -0.9, 0.6, 0.36], [1.2, 0.2, 4.5, 0.42], [0.45, 0.1, 4.75, 0.3]]) c.at(x, y, z, () => c.ball(r, 0, 10, 7));
});
pin('bank', '#5f8f5f', (c) => {
  const pig = '#f3a0ae';
  c.color(pig).at(0, 0, 0, () => { c.with(() => { c.scale(1.2, 1, 1); c.blob(0, 0, 1.95, 1.5, { squash: 0.88, lump: 0, seg: 16 }); }); for (const [x, y] of [[-0.95, -0.65], [0.95, -0.65], [-0.95, 0.65], [0.95, 0.65]]) c.at(x, y, 0.05, () => c.cyl(0.36, 0, 1.1, { seg: 10, bevel: 0.06 })); for (const s of [-1, 1]) c.at(-1.05, s * 0.72, 2.9, () => c.with(() => { c.rotX(-s * 24); c.cone(0.42, 0, 0.7, 5, 0.15); })); });
  c.color('#e78496').with(() => { c.at(-1.65, 0, 1.95).rotY(-90); c.cyl(0.58, 0, 0.42, { seg: 14, bevel: 0.12 }); }); c.color('#a85262'); for (const s of [-1, 1]) c.at(-2.08, s * 0.22, 1.97, () => c.ball(0.11, 0, 6, 5)); c.color(C.dark); for (const s of [-1, 1]) c.at(-1.38, s * 0.72, 2.45, () => c.ball(0.15, 0, 7, 5));
  c.color('#a85262').at(0.1, 0, 3.18, () => c.box(1.2, 0.26, 0, 0.14, { bevel: 0.03 })); facing(c, 0.1, 0.1, 3.95, () => { c.color(C.gold).cyl(0.82, 0, 0.24, { seg: 20, bevel: 0.07 }); c.color('#d99b2e').cyl(0.5, 0.18, 0.1, { seg: 16, bevel: 0.03 }); }); c.color(pig).tube([[1.75, 0, 2.1], [2.1, 0.15, 2.4], [2.25, -0.1, 2.15]], 0.12, 6);
});
pin('hotel', '#a5814f', (c) => {
  c.at(0, 0.2, 0); c.color('#8a5a3c').at(0, 1.75, 0, () => c.box(4.3, 0.5, 0.05, 3.2, { bevel: 0.2 })); c.box(4.1, 3.6, 0.3, 0.55, { bevel: 0.1 }); for (const x of [-1.8, 1.8]) for (const y of [-1.55, 1.4]) c.at(x, y, 0.05, () => c.cyl(0.2, 0, 0.5, { seg: 8, bevel: 0 }));
  c.color('#fffaf0').box(3.9, 3.5, 0.8, 0.75, { bevel: 0.28, r: 0.3 }); c.color('#c9443a').at(0, -0.6, 0, () => c.box(4.1, 2.5, 0.95, 0.78, { bevel: 0.26, r: 0.25 })); c.color('#f6d58a').at(0, 0.5, 0, () => c.box(4.14, 0.5, 1.02, 0.8, { bevel: 0.2 })); c.color('#ffffff'); for (const s of [-1, 1]) c.at(s * 0.95, 1.1, 1.5, () => c.with(() => { c.rotX(24); c.box(1.55, 0.95, 0, 0.5, { bevel: 0.22, r: 0.25 }); }));
});
pin('pharmacy', '#2f9d6a', (c) => {
  facing(c, -0.35, 0.75, 2.35, () => { c.color('#34b277').prism(cross(1.95, 0.7), 0, 0.85, { bevel: 0.2 }); c.color('#eafaf0').prism(cross(1.45, 0.3), 0.8, 0.12, { bevel: 0.04 }); });
  c.with(() => { c.at(1.0, -1.35, 0.55).rotZ(24).rotY(90); c.color('#e8563a').lathe([[0, -1.3], [0.3, -1.22], [0.52, -0.95], [0.56, -0.6], [0.56, 0]], 14); c.color('#fffaf0').lathe([[0.56, 0], [0.56, 0.6], [0.52, 0.95], [0.3, 1.22], [0, 1.3]], 14); });
});
pin('doctor', '#4fa3b8', (c) => {
  // a house-call bag, stethoscope over the side
  c.color('#4a3a38').at(0, 0.35, 0, () => { c.box(4.2, 2.3, 0.05, 2.5, { bevel: 0.45, r: 0.4 }); c.box(3.7, 1.0, 2.3, 0.65, { bevel: 0.25 }); c.tube(arc(0.85, 0, 180, 10, (x, y) => [x, 0, 2.85 + y * 1.05]), 0.17, 7); c.color(C.gold).at(0, -0.6, 2.35, () => c.box(0.7, 0.3, 0, 0.4, { bevel: 0.08 })); });
  facing(c, -0.75, -0.72, 1.3, () => { c.color('#fffaf0').cyl(0.82, 0, 0.18, { seg: 20, bevel: 0.05 }); c.color('#3f9fb8').prism(cross(0.56, 0.2), 0.15, 0.1, { bevel: 0.03 }); });
  c.color('#5fbfcf').tube([[1.7, 0.7, 2.7], [1.75, -0.6, 2.75], [1.45, -1.1, 1.8], [1.2, -1.6, 0.75], [0.6, -2.0, 0.35], [-0.2, -2.1, 0.3]], 0.17, 7); c.color('#d6dbde').at(-0.55, -2.1, 0.05, () => c.cyl(0.5, 0, 0.32, { seg: 16, bevel: 0.1 }));
});
pin('dentist', '#6fb7c9', (c) => {
  const T = '#fffdf6';
  c.color(T).at(0, 0, 0, () => { for (const [x, y] of [[-0.85, -0.5], [0.85, -0.5], [-0.85, 0.6], [0.85, 0.6]]) c.tube([[x * 1.12, y, 0.35], [x * 1.05, y, 1.2], [x * 0.8, y * 0.9, 2.3]], 0.5, 9); c.melt([[-0.9, -0.45, 3.0, 1.0], [0.9, -0.45, 3.0, 1.0], [-0.9, 0.6, 3.0, 1.0], [0.9, 0.6, 3.0, 1.0], [0, 0, 2.5, 1.2]], { cell: 0.28, blend: 0.5 }); });
  c.color('#ffd23f').at(1.75, -0.9, 3.9, () => { c.rotZ(20); c.box(0.9, 0.16, -0.08, 0.16, { bevel: 0.03 }); c.box(0.16, 0.16, -0.45, 0.9, { bevel: 0.03 }); });
});
pin('garage', '#4b5563', (c) => {
  c.at(-0.35, 0.35, 0.05, () => { c.color('#2c2c33').tube(ngon(30, 1.65).map(([x, y]) => [x, y, 0.68] as V3), 0.72, 12, true); c.color('#cfd6da').cyl(1.05, 0.2, 0.75, { seg: 20, bevel: 0.1 }); c.color('#7c868c'); for (let i = 0; i < 5; i++) { const a = i * 1.257; c.at(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.92, () => c.cyl(0.17, 0, 0.12, { seg: 7, bevel: 0.03 })); } c.color('#2c2c33'); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; c.at(Math.cos(a) * 2.36, Math.sin(a) * 2.36, 0.4, () => { c.rotZ((a * 180) / Math.PI); c.box(0.16, 0.36, 0, 0.6, { bevel: 0.03 }); }); } });
  c.with(() => { c.at(0.55, -0.35, 1.4).rotZ(-40); c.color('#e8563a').box(0.62, 3.0, 0, 0.42, { bevel: 0.14 }); c.color('#d6dbde').at(0, 2.05, 0.21, () => c.tube(arc(0.62, -240, 60, 14, (x, y) => [x, y, 0]).map(([x, y, z]) => [y, -x, z] as V3), 0.27, 8)); c.at(0, -1.85, 0, () => c.with(() => { c.at(0, 0, 0.21); c.tube(ngon(14, 0.52).map(([x, y]) => [x, y, 0] as V3), 0.24, 7, true); })); });
});
pin('gas', '#d5473c', (c) => {
  c.at(-0.35, 0.2, 0); c.color('#d9d2c4').box(3.0, 2.2, 0.05, 0.35, { bevel: 0.1 }); c.color('#e8463c').box(2.4, 1.7, 0.35, 4.1, { bevel: 0.28, r: 0.25 }); c.color('#fffaf0').at(0, -0.86, 2.5, () => c.box(1.8, 0.2, 0, 1.35, { bevel: 0.06 })); c.color('#33414d').at(0, -0.96, 2.95, () => c.box(1.4, 0.12, 0, 0.65, { bevel: 0.03 })); c.color('#fffaf0').at(0, -0.86, 1.0, () => c.box(1.3, 0.16, 0, 0.9, { bevel: 0.05 }));
  c.color('#2f2e38').tube([[1.2, -0.1, 1.2], [1.9, -0.2, 0.75], [2.45, -0.2, 1.5], [2.35, -0.2, 2.9], [1.75, -0.2, 3.35]], 0.17, 7); c.color('#cfd6da').with(() => { c.at(1.55, -0.25, 3.3).rotY(-30); c.box(0.85, 0.36, 0, 0.36, { bevel: 0.1 }); }); c.color('#f6c945').box(2.5, 1.8, 4.2, 0.35, { bevel: 0.12, r: 0.25 });
});
pin('carwash', '#49b3d1', (c) => {
  c.at(0, 0.1, 0.1, () => { c.color('#2d3037'); for (const x of [-1.25, 1.25]) for (const s of [-1, 1]) facing(c, x, s * 0.95 + (s > 0 ? 0.2 : 0), 0.55, () => c.cyl(0.5, 0, 0.24, { seg: 14, bevel: 0.08 })); c.color('#f6c945').box(4.3, 2.1, 0.45, 1.0, { bevel: 0.32, r: 0.5 }); c.color('#33485a').box(2.5, 1.85, 1.35, 0.85, { bevel: 0.28, r: 0.4 }); c.color('#f6c945').box(2.0, 1.75, 2.1, 0.22, { bevel: 0.12, r: 0.35 }); });
  c.color('#eefaff'); for (const [x, y, z, r] of [[-1.0, -0.4, 2.6, 0.72], [-0.1, 0.1, 2.8, 0.85], [0.85, -0.3, 2.6, 0.62], [1.75, -0.4, 1.75, 0.5], [-1.85, -0.5, 1.7, 0.52], [0.2, -1.25, 1.5, 0.36], [0.4, 0.3, 3.7, 0.36], [1.5, 0.2, 3.4, 0.25]]) c.at(x, y, z, () => c.ball(r, 0, 12, 8));
});

// ------------------------------------------------------------- fronts
/** the wall behind: a dark frame, a lit window and a door */
const shop = (c: Clay, door: number, window = '#ffe2a6') => {
  c.color('#4a3f3c').at(0, -0.08, 0, () => c.box(6.4, 0.42, 0, 3.0, { bevel: 0.06 }));
  const w = 4.0, x = door > 0 ? -0.75 : 0.75; c.glow(true).color(window).at(x, -0.26, 0.6, () => c.box(w, 0.2, 0, 1.85, { bevel: 0.04 })); c.glow(false);
  c.color('#4a3f3c'); for (const q of [-0.7, 0.7]) c.at(x + q, -0.36, 0.55, () => c.box(0.13, 0.14, 0, 1.95, { bevel: 0.02 }));
  c.color('#8a4f36').at(door * 2.2, -0.26, 0, () => c.box(1.15, 0.24, 0, 2.35, { bevel: 0.05 })); c.color(C.gold).at(door * 2.2 - 0.36, -0.42, 1.1, () => c.ball(0.1, 0, 6, 4));
};
const band = (c: Clay, z = 2.75, h = 0.95) => { c.color(TINT, 1).at(0, -0.4, z, () => c.box(6.5, 0.55, 0, h, { bevel: 0.1 })); c.glow(true).color('#fff6dc').at(0, -0.7, z + h * 0.3, () => c.box(3.4, 0.1, 0, h * 0.4, { bevel: 0.02 })); c.glow(false); };
const awning = (c: Clay, colors: string[], n: number, o: { deep?: number; z?: number } = {}) => {
  const deep = o.deep ?? 1.9, z = o.z ?? 3.05, w = 6.4 / n;
  for (let i = 0; i < n; i++) { const k = colors[i % colors.length]; if (k === TINT) c.color(TINT, 1); else c.color(k); c.with(() => { c.at(-3.2 + w * (i + 0.5), -0.45, z).rotX(24); c.at(0, -deep / 2, 0, () => c.box(w + 0.02, deep, 0, 0.26, { bevel: 0.07 })); c.at(0, -deep, -0.42, () => c.box(w + 0.02, 0.16, 0, 0.6, { bevel: 0.07 })); }); }
};
const bucket = (c: Clay, x: number, y: number, k: string, z = 0) => c.at(x, y, z, () => { c.color('#8fa3ad').cyl(0.26, 0, 0.5, { top: 0.34, seg: 9, bevel: 0.02 }); c.color('#4f9a52').blob(0, 0, 0.62, 0.36, { squash: 0.7, lump: 0.2, seg: 7 }); c.color(k); for (let i = 0; i < 4; i++) c.at(Math.cos(i * 1.57) * 0.2, Math.sin(i * 1.57) * 0.2, 0.88, () => c.ball(0.16, 0, 6, 4)); });

prop('front-bodega', (c) => {
  // yellow awning, fruit and flowers out on the pavement, an ice chest
  shop(c, 1); awning(c, [TINT], 1, { z: 3.15 }); c.color('#c9352f').with(() => { c.at(0, -0.45, 3.15).rotX(24); c.at(0, -1.99, -0.36, () => c.box(6.56, 0.14, 0, 0.44, { bevel: 0.04 })); });
  c.color('#b9814a'); for (const [x, z] of [[-2.35, 0.55], [-1.05, 0.55]]) c.at(x, -0.95, 0, () => { c.box(1.2, 0.95, 0, z, { bevel: 0.05 }); });
  const fruit = (x: number, k: string) => { c.color(k); for (let i = 0; i < 6; i++) c.at(x - 0.38 + (i % 3) * 0.38, -1.15 + Math.floor(i / 3) * 0.4, 0.66, () => c.ball(0.21, 0, 7, 5)); };
  fruit(-2.35, '#f29a2e'); fruit(-1.05, '#d5473c'); bucket(c, 0.2, -1.05, '#f2799a'); bucket(c, 0.85, -1.1, '#f6c945');
  c.glow(true).color('#ff5a4a').at(-0.75, -0.42, 1.9, () => c.box(1.1, 0.08, 0, 0.36, { bevel: 0.02 })); c.glow(false);
  c.color('#e6f2f6').at(2.85, -1.0, 0, () => { c.box(0.75, 0.9, 0, 1.5, { bevel: 0.08 }); c.color('#4f9fc0').at(0, -0.46, 0.75, () => c.box(0.6, 0.08, 0, 0.45, { bevel: 0.02 })); });
}, 3);
prop('front-counter', (c) => {
  // a hatch onto the street, red, white and green, with somewhere to lean
  shop(c, 1, '#ffd890'); awning(c, [TINT, '#fff6e4'], 9, { deep: 1.6, z: 3.1 });
  c.color('#d6dbde').at(-0.75, -0.75, 1.0, () => c.box(4.3, 0.75, 0, 0.18, { bevel: 0.05 })); c.color('#fffaf0').at(-1.9, -0.85, 1.18, () => c.box(0.75, 0.55, 0, 0.42, { bevel: 0.03 })); c.color('#e8563a').at(0.4, -0.85, 1.18, () => c.cyl(0.18, 0, 0.42, { seg: 8, bevel: 0.05 }));
  c.color('#d5473c'); for (const x of [-1.9, -0.6]) c.at(x, -1.75, 0, () => { c.cyl(0.32, 0.72, 0.18, { seg: 12, bevel: 0.06 }); c.color('#8d979c').cyl(0.08, 0, 0.74, { seg: 6, bevel: 0 }).cyl(0.26, 0, 0.08, { seg: 10, bevel: 0.02 }); c.color('#d5473c'); });
}, 3);
prop('front-scoop', (c) => {
  // scallops, a big cone by the door, a bench
  shop(c, -1, '#ffe9d0'); awning(c, [TINT, '#fffaf0'], 8, { deep: 1.7 });
  for (let i = 0; i < 8; i++) { if (i % 2) c.color('#fffaf0'); else c.color(TINT, 1); c.with(() => { c.at(-2.8 + i * 0.8, -0.45, 3.05).rotX(24); c.at(0, -1.7, -0.42, () => c.with(() => { c.rotX(90); c.cyl(0.38, -0.08, 0.16, { seg: 12, bevel: 0.04 }); })); }); }
  c.at(2.75, -1.35, 0, () => { c.color('#e0a75a').lathe([[0.1, 0], [0.5, 1.35], [0, 1.35]], 12); c.color('#fff3e0').blob(0, 0, 1.6, 0.56, { squash: 0.85, lump: 0.03 }); c.color('#f58fb0').blob(0, 0, 2.15, 0.44, { squash: 0.85, lump: 0.03 }); });
  c.color('#fffaf0').at(0.1, -1.3, 0, () => { c.box(2.4, 0.55, 0.5, 0.14, { bevel: 0.05 }); for (const x of [-0.95, 0.95]) c.at(x, 0, 0, () => c.box(0.14, 0.45, 0, 0.5, { bevel: 0.02 })); });
}, 3);
prop('front-flowers', (c) => {
  shop(c, 1, '#fff0c8'); awning(c, [TINT, '#fffaf0'], 7, { deep: 1.7 });
  c.color('#8a5a3c').at(-1.0, -0.8, 0, () => c.box(4.0, 0.5, 0, 0.55, { bevel: 0.05 })); ['#f2799a', '#f6c945', '#c58be0', '#e8563a', '#fff3e0'].forEach((k, i) => bucket(c, -2.6 + i * 0.8, -0.8, k, 0.55)); ['#e8563a', '#fff3e0', '#f2799a', '#f29a4a', '#8fb8ee'].forEach((k, i) => bucket(c, -2.6 + i * 0.8, -1.45, k)); bucket(c, 3.0, -0.8, '#f6c945'); c.color('#4f9a52').at(3.0, -1.6, 0, () => { c.color('#c9693f').cyl(0.26, 0, 0.45, { top: 0.36, seg: 9, bevel: 0.03 }); c.color('#5d9a5c').cone(0.42, 0.4, 1.4, 9); });
}, 3);
prop('front-laundry', (c) => {
  // a wall of glass with the machines going behind it
  c.color('#4a3f3c').at(0, -0.08, 0, () => c.box(6.4, 0.42, 0, 3.0, { bevel: 0.06 })); c.glow(true).color('#dff3f4').at(-0.55, -0.26, 0.35, () => c.box(4.9, 0.2, 0, 2.2, { bevel: 0.04 })); c.glow(false);
  for (let i = 0; i < 4; i++) for (const z of [0.95, 1.95]) facing(c, -2.35 + i * 1.18, -0.34, z, () => { c.color('#fbfaf5').cyl(0.44, 0, 0.12, { seg: 16, bevel: 0.03 }); c.color('#4f86a8').cyl(0.3, 0.09, 0.08, { seg: 14, bevel: 0.02 }); }); c.color('#8a4f36').at(2.5, -0.26, 0, () => c.box(1.0, 0.24, 0, 2.35, { bevel: 0.05 }));
  band(c, 2.85, 1.0); c.color('#cfd6da').at(2.6, -1.1, 0, () => { c.box(0.9, 0.6, 0.35, 0.5, { bevel: 0.05 }); c.color('#fff6e4').blob(0, 0, 0.9, 0.4, { squash: 0.6 }); c.color('#8d979c'); for (const x of [-0.35, 0.35]) c.at(x, 0, 0, () => c.ball(0.12, 0.13, 6, 4)); });
}, 3);
prop('front-barber', (c) => {
  shop(c, 1); band(c); c.at(-3.0, -0.75, 1.1, () => { c.color('#d6dbde').cyl(0.34, -0.22, 0.24, { seg: 12, bevel: 0.06 }); c.color('#fffaf0').cyl(0.26, 0, 1.7, { seg: 14, bevel: 0.01 }); for (const [k, p] of [['#d5473c', 0], ['#3f6fb5', Math.PI]] as const) c.color(k).tube(Array.from({ length: 20 }, (_, i) => { const a = p + i * 0.6; return [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.08 + i * 0.08] as V3; }), 0.07, 5); c.color('#d6dbde').cyl(0.34, 1.7, 0.22, { seg: 12, bevel: 0.06 }); c.glow(true).color('#fff0c8').ball(0.24, 2.05, 10, 7); c.glow(false); });
}, 3);
prop('front-clinic', (c) => {
  // white, tidy, with a lit cross out over the pavement
  c.color('#f4f6f2').at(0, -0.08, 0, () => c.box(6.4, 0.42, 0, 3.1, { bevel: 0.08 })); c.glow(true).color('#e6f4f2').at(-0.9, -0.26, 0.7, () => c.box(3.7, 0.2, 0, 1.75, { bevel: 0.04 })); c.glow(false); c.color('#f4f6f2'); for (const x of [-1.55, -0.25]) c.at(x, -0.36, 0.65, () => c.box(0.12, 0.14, 0, 1.85, { bevel: 0.02 })); c.color('#7fb3bf').at(2.1, -0.26, 0, () => c.box(1.5, 0.24, 0, 2.4, { bevel: 0.05 })); c.color('#f4f6f2').at(2.1, -0.4, 0, () => c.box(0.1, 0.06, 0, 2.4, { bevel: 0 }));
  band(c, 2.95, 0.95); c.color('#8d979c').at(-2.9, -1.0, 4.35, () => c.box(0.12, 1.3, 0, 0.12, { bevel: 0.02 })); c.with(() => { c.at(-2.9, -1.25, 5.0).rotX(90); c.glow(true).color(TINT, 1).prism(cross(0.85, 0.3), -0.14, 0.28, { bevel: 0.05 }); c.glow(false); }); c.color('#c9c2b6').at(2.1, -0.85, 0, () => c.box(1.7, 0.9, 0, 0.14, { bevel: 0.05 }));
}, 3);
prop('front-bank', (c) => {
  c.color('#e9dfca').at(0, -0.15, 0, () => c.box(6.6, 0.6, 0, 4.0, { bevel: 0.1 })); c.glow(true).color('#ffe9b8'); for (const x of [-1.6, 1.6]) c.at(x, -0.42, 0.7, () => c.box(1.6, 0.14, 0, 2.1, { bevel: 0.03 })); c.glow(false); c.color('#5a4a3c').at(0, -0.45, 0, () => c.box(1.1, 0.16, 0, 2.6, { bevel: 0.03 })); c.color('#f6eedd'); for (const x of [-2.85, -0.75, 0.75, 2.85]) c.at(x, -0.75, 0.2, () => c.lathe([[0.36, 0], [0.36, 0.15], [0.27, 0.22], [0.24, 2.8], [0.36, 2.95], [0.36, 3.1]], 10)); c.at(0, -0.6, 3.2, () => c.box(6.9, 1.1, 0, 0.35, { bevel: 0.08 })); c.color(TINT, 1).at(0, -0.65, 3.5, () => c.box(6.5, 0.9, 0, 0.75, { bevel: 0.1 })); c.color('#f6eedd').at(0, -0.6, 4.2, () => c.slab([[-3.4, 0], [3.4, 0], [0, 1.15]], 1.0, { bevel: 0.07 })); c.color('#d9cdb4').at(0, -0.95, 0, () => c.box(6.9, 1.1, 0, 0.2, { bevel: 0.06 }));
}, 3);
prop('front-hotel', (c) => {
  // a canopy to the kerb and two flags
  shop(c, 1, '#ffdf9c'); c.color(TINT, 1).at(0, -1.6, 2.65, () => c.slab([[-1.4, 0], [1.4, 0], [1.4, 0.45], [0.9, 0.95], [-0.9, 0.95], [-1.4, 0.45]], 3.0, { bevel: 0.1 })); c.color('#fff6e4').at(0, -3.14, 2.85, () => c.box(1.9, 0.08, 0, 0.26, { bevel: 0.02 })); c.color(C.gold); for (const x of [-1.25, 1.25]) c.at(x, -2.95, 0, () => c.cyl(0.09, 0, 2.7, { seg: 7, bevel: 0 })); c.color('#a8323a').at(0, -1.7, 0, () => c.box(1.7, 3.0, 0, 0.07, { bevel: 0.02 }));
  for (const [x, k] of [[-2.5, '#d5473c'], [2.5, '#3f6fb5']] as const) { c.color('#d9b45a').tube([[x, -0.3, 3.5], [x, -1.7, 4.7]], 0.08, 5); c.color(k).at(x, -1.25, 3.0, () => c.box(0.1, 1.0, 0, 1.3, { bevel: 0.02 })); } for (const x of [-2.2, 2.2]) c.at(x, -0.95, 0, () => { c.color('#6a5f58').cyl(0.36, 0, 0.5, { seg: 10, bevel: 0.05 }); c.color('#4f8a48').ball(0.5, 0.95, 10, 7); });
}, 3);
prop('front-garage', (c) => {
  // two roll-up doors, one open on a car up on the lift
  c.color('#8a8f94').at(0, -0.1, 0, () => c.box(6.8, 0.5, 0, 3.4, { bevel: 0.08 })); c.color('#d6dbde').at(-1.6, -0.32, 0, () => c.box(2.7, 0.18, 0, 2.7, { bevel: 0.03 })); c.color('#aab3b8'); for (let i = 0; i < 6; i++) c.at(-1.6, -0.43, 0.25 + i * 0.42, () => c.box(2.6, 0.08, 0, 0.14, { bevel: 0.02 }));
  c.color('#2f3238').at(1.6, -0.3, 0, () => c.box(2.7, 0.14, 0, 2.7, { bevel: 0.02 })); c.color('#d5473c').at(1.6, -0.55, 0.95, () => { c.box(2.1, 0.5, 0, 0.55, { bevel: 0.16 }); c.color('#9fd0e0').box(1.3, 0.45, 0.5, 0.45, { bevel: 0.14 }); }); c.color('#6d767d').at(1.6, -0.5, 0, () => c.box(0.3, 0.3, 0, 0.95, { bevel: 0.03 })); c.glow(true).color('#ffe9b0').at(1.6, -0.42, 2.35, () => c.box(1.8, 0.1, 0, 0.16, { bevel: 0.02 })); c.glow(false);
  band(c, 3.1, 1.1); c.color('#2c2c33'); for (let i = 0; i < 3; i++) c.at(-3.15, -1.15, 0.2 + i * 0.36, () => c.tube(ngon(14, 0.34).map(([x, y]) => [x, y, 0] as V3), 0.19, 7, true)); c.at(3.0, -1.2, 0.2, () => c.tube(ngon(14, 0.34).map(([x, y]) => [x, y, 0] as V3), 0.19, 7, true)); c.color('#f29a2e').at(0, -1.3, 0, () => { c.box(0.5, 0.5, 0, 0.06, { bevel: 0.01 }); c.cone(0.2, 0.05, 0.75, 10); });
}, 3);
prop('front-bikes', (c) => {
  shop(c, -1); band(c); const bike = (x: number, k: string) => c.at(x, -1.25, 0, () => { c.scale(0.5); for (const q of [-1.1, 1.1]) facing(c, q, 0, 0.95, () => c.color('#2f2e38').tube(ngon(16, 0.82).map(([a, b]) => [a, b, 0] as V3), 0.15, 6, true)); c.color(k).tube([[-1.1, 0, 0.95], [-0.4, 0, 2.1], [0.8, 0, 2.15], [0, 0, 0.95], [-1.1, 0, 0.95]], 0.13, 5).tube([[1.1, 0, 0.95], [0.75, 0, 2.6]], 0.13, 5); c.color('#2f2e38').at(-0.5, 0, 2.3, () => c.box(0.8, 0.4, 0, 0.2, { bevel: 0.07 })); });
  bike(-1.7, '#e8563a'); bike(0.2, '#4f9fc0'); bike(2.1, '#f6c945'); c.color('#8d979c').at(0.2, -0.95, 0.75, () => c.box(5.6, 0.08, 0, 0.08, { bevel: 0.01 }));
}, 3);

// ------------------------------------------------------------- lots: what has the ground to itself
base('lot-gas', 5.4, (c) => {
  c.color('#a9a39b').at(0, 3.0, 0, () => c.box(10.6, 8.4, 0, 0.14, { bevel: 0.05, r: 0.5 }));
  // the canopy over two pumps, with the shop behind
  c.color('#f7f2e6'); for (const x of [-2.8, 2.8]) c.at(x, 1.2, 0.1, () => c.box(0.42, 0.42, 0, 4.2, { bevel: 0.06 })); c.color('#fbf7ee').at(0, 1.2, 4.2, () => c.box(8.6, 4.4, 0, 0.95, { bevel: 0.16 })); c.color('#d5473c').at(0, 1.2, 4.42, () => c.box(8.7, 4.5, 0, 0.42, { bevel: 0.04 })); c.glow(true).color('#fff3cf').at(0, 1.2, 4.12, () => c.box(7.2, 3.0, 0, 0.1, { bevel: 0.02 })); c.glow(false);
  for (const x of [-2.8, 2.8]) for (const s of [-1, 1]) c.at(x, 1.2 + s * 0.95, 0.1, () => { c.color('#d9d2c4').box(0.95, 1.1, 0, 0.2, { bevel: 0.05 }); c.color('#e8463c').box(0.72, 0.6, 0.2, 1.7, { bevel: 0.1 }); c.color('#fffaf0').at(0, s * 0.31, 1.15, () => c.box(0.5, 0.06, 0, 0.45, { bevel: 0.01 })); });
  c.color('#efe4cd').at(0, 5.7, 0, () => c.box(7.4, 2.4, 0, 2.6, { bevel: 0.14 })); c.glow(true).color('#ffe2a6').at(-0.4, 4.46, 0.45, () => c.box(4.8, 0.1, 0, 1.4, { bevel: 0.02 })); c.glow(false); c.color('#d5473c').at(0, 5.7, 2.3, () => c.box(7.6, 2.6, 0, 0.5, { bevel: 0.1 }));
  // the price board
  c.at(4.7, -0.5, 0.1, () => { c.color('#8d979c').box(0.3, 0.3, 0, 2.2, { bevel: 0.03 }); c.color('#d5473c').box(1.3, 0.35, 2.2, 1.7, { bevel: 0.08 }); c.color('#fffaf0'); for (const z of [2.45, 2.95]) c.at(0, -0.2, z, () => c.box(0.95, 0.06, 0, 0.32, { bevel: 0.01 })); });
  c.at(-2.2, -1.4, 0.12, () => { c.scale(0.55); c.color('#2d3037'); for (const x of [-1.35, 1.35]) for (const s of [-1, 1]) facing(c, x, s * 0.92 + 0.14, 0.4, () => c.cyl(0.4, 0, 0.28, { seg: 10, bevel: 0.06 })); c.color('#4f86c8').box(4.4, 2.0, 0.3, 0.8, { bevel: 0.26, r: 0.5 }); c.color('#2b3a46').box(2.5, 1.75, 1.0, 0.62, { bevel: 0.24, r: 0.4 }); });
});
base('lot-wash', 4.6, (c) => {
  c.color('#a9a39b').at(0, 3.0, 0, () => c.box(9.6, 8.0, 0, 0.14, { bevel: 0.05, r: 0.5 }));
  // a tunnel, brushes showing at the mouth
  c.color('#eaf4f6').at(-0.7, 3.4, 0.1, () => { c.slab([[-3.2, 0], [-2.2, 0], [-2.2, 2.6], [2.2, 2.6], [2.2, 0], [3.2, 0], [3.2, 3.8], [-3.2, 3.8]], 6.0, { bevel: 0.12 }); }); c.color('#49b3d1').at(-0.7, 3.4, 3.5, () => c.box(6.7, 6.3, 0, 0.75, { bevel: 0.16 })); c.color('#2f3d47').at(-0.7, 5.8, 0.1, () => c.box(4.5, 0.6, 0, 2.7, { bevel: 0.02 }));
  for (const [x, k] of [[-2.35, '#e8563a'], [0.95, '#3f6fb5']] as const) c.at(x, 0.75, 0.1, () => { c.color(k).cyl(0.58, 0, 2.5, { seg: 12, bevel: 0.1 }); for (let i = 0; i < 4; i++) c.tube(ngon(12, 0.62).map(([p, q]) => [p, q, 0.35 + i * 0.6] as V3), 0.13, 5, true); });
  c.glow(true).color('#fff6dc').at(-0.7, 0.18, 3.72, () => c.box(3.6, 0.12, 0, 0.36, { bevel: 0.02 })); c.glow(false);
  c.at(-0.7, -1.5, 0.12, () => { c.scale(0.62); c.color('#2d3037'); for (const x of [-0.92, 0.92]) for (const y of [-1.3, 1.3]) c.at(x, y, 0.4, () => c.with(() => { c.rotY(90); c.cyl(0.4, -0.14, 0.28, { seg: 10, bevel: 0.06 }); })); c.color('#f6c945').box(2.0, 4.3, 0.3, 0.8, { bevel: 0.26, r: 0.5 }); c.color('#2b3a46').box(1.75, 2.4, 1.0, 0.62, { bevel: 0.24, r: 0.4 }); });
  c.color('#eefaff'); for (const [x, y, z, r] of [[-1.5, -0.2, 0.5, 0.45], [0.3, -0.1, 0.6, 0.5], [-0.6, 0.1, 1.2, 0.4], [1.0, -0.7, 0.35, 0.3], [-2.2, -0.9, 0.3, 0.28]]) c.at(x, y, z, () => c.ball(r, 0, 10, 7)); c.color('#8d979c').at(3.9, 1.2, 0.1, () => { c.box(0.7, 0.6, 0, 1.6, { bevel: 0.08 }); c.color('#49b3d1').box(0.74, 0.64, 1.1, 0.35, { bevel: 0.04 }); });
});
