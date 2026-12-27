// Things that stand for something: venue pins (little cake stands with an icon on top),
// stations, vehicles and wildlife. About 8 units across; -y faces the viewer.
import { archShape, Clay, ngon, rect, type V2, type V3 } from '../clay.ts';
import { jet } from './landmark.ts';
import { prop } from './prototypes.ts';

export const C = { cream: '#fbf3e2', dark: '#3d3a40', wood: '#a8703f', gold: '#f0bd4f', red: '#d5473c', green: '#6fae4e', teal: '#3f9d95', blue: '#3f78b5', pink: '#f08aa0', brown: '#7a4a32', crust: '#d99b4e', white: '#fffaf0', steel: '#aab6bd', plum: '#7a4f8c' };
// A venue is a little building in the local style (a "base"), a street front in its trade's
// colour, and its trade's icon on a roof sign that turns to face you. Bases stand on y = 0.
export const VENUE_STYLE: Record<string, { color: string; front: string }> = {};
const FRONT: Record<string, string> = {
  theater: 'venue-marquee', cinema: 'venue-marquee', music: 'venue-marquee', museum: 'venue-banner', gallery: 'venue-banner',
  bodega: 'front-bodega', slice: 'front-counter', deli: 'front-counter', taco: 'front-counter', icecream: 'front-scoop', boba: 'front-scoop', donut: 'front-scoop', florist: 'front-flowers', market: 'front-bodega',
  laundry: 'front-laundry', barber: 'front-barber', doctor: 'front-clinic', dentist: 'front-clinic', pharmacy: 'front-clinic', optician: 'front-clinic', bank: 'front-bank', hotel: 'front-hotel', garage: 'front-garage', bikes: 'front-bikes',
};
export function pin(kind: string, plate: string, icon: (c: Clay) => void) {
  VENUE_STYLE[kind] = { color: plate, front: FRONT[kind] ?? 'venue-awning' };
  prop(`pin-${kind}`, (c) => {
    c.color(plate).lathe([[2.5, 0], [3.1, 0.12], [3.3, 0.4], [3.2, 0.7], [2.95, 0.8], [0, 0.8]], 26);
    c.color(C.cream).cyl(2.75, 0.7, 0.2, { bevel: 0.08, seg: 26 });
    c.at(0, 0, 0.8, () => { c.scale(0.9); icon(c); });
  }, 4);
}
export const TINT = '#ffffff';
/** Roof height of each base: where the sign stands. */
export const BASES: { name: string; top: number }[] = [];
export function base(name: string, top: number, build: (c: Clay) => void) { BASES.push({ name, top }); prop(name, build, 5); }
const shopfront = (c: Clay, w: number, door = 0.3) => {
  c.color('#fff3dc').at(0, 0.05, 0, () => c.box(w - 0.3, 0.5, 0, 2.5, { bevel: 0.1 }));
  c.color('#39505a').at(-w * 0.16, -0.12, 0, () => c.box(w * 0.5, 0.3, 0.45, 1.6, { bevel: 0.06 }));
  c.color('#6a4232').at(w * door, -0.14, 0, () => c.box(1.1, 0.3, 0, 2.1, { bevel: 0.06 }));
};
base('venue-row', 8.1, (c) => {
  c.color(TINT, 1).at(0, 3, 0, () => c.box(6.4, 6, 0, 8, { bevel: 0.3, win: [1.6, 2.1] }));
  shopfront(c, 6.4, 0.34);
  c.color('#e9d5b4', 0.6).at(0, 0.2, 0, () => c.box(7.0, 1.4, 7.1, 1.1, { bevel: 0.3 })); for (const x of [-2.4, -0.8, 0.8, 2.4]) c.at(x, -0.4, 6.5, () => c.box(0.4, 0.5, 0, 0.7, { bevel: 0.1 }));
  c.color('#b9a58c', 0.3).at(2.4, 5.2, 0, () => c.box(0.9, 1.2, 7.8, 1.5, { bevel: 0.2 }));
});
base('venue-brick', 9.6, (c) => {
  c.color(TINT, 1).at(0, 3, 0, () => c.box(6.8, 6, 0, 9.5, { bevel: 0.25, win: [1.7, 1.9] }));
  shopfront(c, 6.8, 0.34);
  c.color('#efe0c2', 0.35).at(0, 0.15, 0, () => c.box(7.2, 0.9, 8.6, 1.0, { bevel: 0.25 }));
  c.color('#3a3d42'); for (const z of [4.2, 6.3]) c.at(0.4, -0.5, z, () => { c.box(3.0, 0.9, 0, 0.16, { bevel: 0.03 }); c.at(0, -0.42, 0, () => c.box(3.0, 0.1, 0.5, 0.12, { bevel: 0.02 })); for (const x of [-1.4, -0.7, 0, 0.7, 1.4]) c.at(x, -0.42, 0, () => c.box(0.08, 0.08, 0.1, 0.5, { bevel: 0 })); });
  c.color('#3a3d42').tube([[1.6, -0.5, 4.4], [-0.6, -0.5, 6.3]], 0.1, 4);
});
base('venue-house', 6.6, (c) => {
  c.color(TINT, 1).at(0, 3, 0, () => c.box(6.4, 6, 0, 5.2, { bevel: 0.15, win: [1.9, 2.4] }));
  shopfront(c, 6.0, 0.32);
  c.color('#5d7f96').at(0, 3, 0, () => c.prism(rect(7.2, 6.8), 5.0, 1.6, { taper: 0.74, bevel: 0.2 }));
  c.color('#fff4df').at(0, -0.9, 0, () => { c.box(6.4, 1.8, 0, 0.3, { bevel: 0.1 }); for (const x of [-2.9, 2.9]) c.at(x, -0.6, 0, () => c.cyl(0.2, 0.2, 2.4, { seg: 7, bevel: 0 })); });
  c.color('#9a5b48').at(2.3, 4.6, 0, () => c.box(0.9, 0.9, 4.6, 3.0, { bevel: 0.15 }));
});
base('venue-ware', 6.4, (c) => {
  c.color(TINT, 1).at(0, 3.2, 0, () => c.box(8.2, 6.4, 0, 6.2, { bevel: 0.25, win: [2.0, 2.0] }));
  c.color('#d9c8b4', 0.3).at(0, 0.2, 0, () => c.box(8.5, 0.8, 5.5, 0.95, { bevel: 0.2 }));
  c.color('#4f5d66').at(-1.9, -0.05, 0, () => c.box(3.0, 0.4, 0, 2.5, { bevel: 0.08 })); for (const z of [0.5, 1.0, 1.5, 2.0]) c.color('#66757f').at(-1.9, -0.28, z, () => c.box(2.8, 0.12, 0, 0.14, { bevel: 0.02 }));
  c.color('#6a4232').at(2.0, -0.05, 0, () => c.box(1.3, 0.4, 0, 2.2, { bevel: 0.08 }));
  c.color('#8fa6a8'); for (const x of [-2.6, 0, 2.6]) c.at(x, 5.3, 0, () => c.slab([[-1.25, 6.0], [1.25, 6.0], [1.1, 7.2]], 1.9, { bevel: 0.1 }));
});
base('venue-stone', 10.4, (c) => {
  c.color(TINT, 1).at(0, 3, 0, () => c.box(6.8, 6, 0, 10.2, { bevel: 0.2, win: [1.35, 2.5] }));
  shopfront(c, 6.8, 0.34);
  c.color('#f6ecd6', 0.4); for (const x of [-3.1, -1.05, 1.05, 3.1]) c.at(x, -0.1, 0, () => c.box(0.45, 0.45, 0, 9.4, { bevel: 0.12 })); for (const z of [2.6, 5.2, 7.7]) c.at(0, 0, z, () => c.box(7.1, 0.8, 0, 0.4, { bevel: 0.12 }));
  c.at(0, 0.1, 0, () => c.box(7.5, 1.4, 9.4, 1.1, { bevel: 0.3 }));
});
base('venue-tower', 13.2, (c) => {
  c.color('#e8dcc6', 0.3).at(0, 3.1, 0, () => c.box(7.2, 6.4, 0, 3.0, { bevel: 0.25 }));
  shopfront(c, 6.8, 0.34);
  c.color(TINT, 1).at(0, 3.2, 0, () => { c.box(6.6, 5.8, 2.9, 10.2, { bevel: 0.35, win: [1.1, 1.35], glass: true }); });
  c.color('#e6f1f0').at(0, 3.2, 0, () => c.box(5.6, 4.8, 12.9, 0.4, { bevel: 0.12 }));
});
prop('venue-awning', (c) => {
  for (let i = 0; i < 7; i++) { if (i % 2) c.color('#fff6e4'); else c.color(TINT, 1); c.with(() => { c.at(-2.7 + i * 0.9, -0.8, 3.1).rotX(24); c.box(0.92, 2.0, -0.2, 0.3, { bevel: 0.08 }); c.at(0, -0.95, -0.62, () => c.box(0.92, 0.18, 0, 0.6, { bevel: 0.08 })); }); }
}, 3);
prop('venue-marquee', (c) => {
  c.color(TINT, 1).at(0, -1.2, 0, () => c.box(6.4, 2.6, 2.6, 1.3, { bevel: 0.2 })); c.color('#fff8e6').at(0, -2.45, 0, () => c.box(5.6, 0.2, 2.85, 0.8, { bevel: 0.05 }));
  c.color('#4a3d46'); for (const [z, w] of [[3.35, 4.2], [3.05, 3.2]]) c.at(0, -2.57, z, () => c.box(w, 0.08, 0, 0.14, { bevel: 0 }));
  c.glow(true).color('#ffd45c'); for (let i = 0; i < 11; i++) for (const z of [2.68, 3.8]) c.at(-3 + i * 0.6, -2.5, 0, () => c.ball(0.16, z, 6, 4)); c.glow(false);
  c.color(TINT, 1).at(-2.9, -0.7, 0, () => c.box(0.6, 1.5, 4.2, 4.6, { bevel: 0.2 })); c.glow(true).color('#ffd45c'); for (let i = 0; i < 6; i++) c.at(-2.9, -1.5, 4.6 + i * 0.75, () => c.ball(0.17, 0, 6, 4)); c.glow(false);
}, 3);
prop('venue-banner', (c) => {
  for (const x of [-2.3, 2.3]) { c.color('#6f6a66').at(x, -0.45, 6.1, () => c.box(1.6, 0.9, 0, 0.14, { bevel: 0.04 })); c.color(TINT, 1).at(x, -0.75, 0, () => c.slab([[-0.65, 3.2], [0, 2.7], [0.65, 3.2], [0.65, 6.2], [-0.65, 6.2]], 0.2, { bevel: 0.06 })); }
  c.color('#e9dfca'); for (let i = 0; i < 3; i++) c.at(0, -0.4 - i * 0.5, 0, () => c.box(3.6 + i * 0.6, 0.9, 0, 0.75 - i * 0.25, { bevel: 0.08 }));
}, 3);
const hdisc = (n: number, r: number): V2[] => ngon(n, r).filter(([, y]) => y > -0.01);

pin('restaurant', '#c9553f', (c) => {
  c.color(C.white).lathe([[1.0, 0.1], [2.2, 0.35], [2.35, 0.5], [2.2, 0.55], [1.4, 0.35], [0, 0.35]], 24);
  c.color(C.crust).blob(0, 0.1, 0.65, 0.75, { squash: 0.6, seed: 2 }).color(C.green).blob(0.6, -0.4, 0.6, 0.35, { seed: 5 });
  c.color(C.steel).at(-2.5, 0, 0.15, () => c.box(0.28, 3.6, 0, 0.3, { bevel: 0.1 })).at(2.5, 0, 0.15, () => c.box(0.28, 3.6, 0, 0.3, { bevel: 0.1 }));
  for (const x of [-0.3, 0, 0.3]) c.at(-2.5 + x, 1.6, 0.15, () => c.box(0.16, 1.1, 0, 0.28, { bevel: 0.05 }));
  c.at(2.5, 1.5, 0.15, () => c.box(0.55, 1.5, 0, 0.26, { bevel: 0.1, r: 0.25 }));
});
pin('pizza', '#d5473c', (c) => {
  // a whole pie, one slice on its way out
  const wedge = (a0: number, a1: number, r: number): V2[] => [[0, 0], ...Array.from({ length: 9 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 8; return [Math.cos(a) * r, Math.sin(a) * r] as V2; })];
  c.color(C.steel).cyl(2.8, 0.05, 0.22, { seg: 30, bevel: 0.08 });
  for (let k = 0; k < 6; k++) c.with(() => {
    const a0 = (k / 6) * 6.283 - 1.05, a1 = a0 + 1.047, mid = (a0 + a1) / 2, out = k === 5 ? 0.55 : 0.05, at = (r: number, a: number): V3 => [Math.cos(a) * r, Math.sin(a) * r, 0];
    c.at(Math.cos(mid) * out, Math.sin(mid) * out, k === 5 ? 0.75 : 0.25);
    c.color('#f2c65a').prism(wedge(a0 + 0.02, a1 - 0.02, 2.35), 0, 0.4, { bevel: 0.1 });
    c.color(C.crust).tube(Array.from({ length: 6 }, (_, i) => { const p = at(2.38, a0 + 0.04 + ((a1 - a0 - 0.08) * i) / 5); return [p[0], p[1], 0.35] as V3; }), 0.32, 8);
    c.color('#c23a2c'); for (const [r, d] of [[1.6, -0.22], [1.45, 0.25], [0.8, 0.02]]) { const p = at(r, mid + d); c.at(p[0], p[1], 0.38, () => c.cyl(0.3, 0, 0.16, { seg: 10, bevel: 0.06 })); }
    c.color(C.green); { const p = at(1.12, mid - 0.2); c.blob(p[0], p[1], 0.45, 0.15, { squash: 0.5 }); }
  });
});
pin('coffee', '#8a5a3c', (c) => {
  c.color(C.white).lathe([[0.9, 0.1], [2.5, 0.35], [2.6, 0.5], [0, 0.4]], 22); c.lathe([[0.9, 0.4], [1.5, 0.8], [1.75, 1.7], [1.8, 2.6], [1.6, 2.65], [1.5, 2.3], [0, 2.3]], 22);
  c.color('#5d3724').cyl(1.52, 2.25, 0.2, { seg: 20, bevel: 0.05 }); c.color('#e9c79a').blob(0.1, 0, 2.45, 0.6, { squash: 0.18 });
  c.color(C.white).tube(Array.from({ length: 9 }, (_, i) => { const a = -1.4 + (i / 8) * 2.8; return [1.7 + Math.cos(a) * 0.8, 0, 1.6 + Math.sin(a) * 0.65] as V3; }), 0.2, 7);
});
pin('bakery', '#d99b4e', (c) => {
  for (let i = -3; i <= 3; i++) { const a = i * 0.36, r = 0.95 - Math.abs(i) * 0.14; c.color(i % 2 ? '#d58a3c' : '#e8ad5c').at(Math.sin(a) * 2.5, 1.1 - Math.cos(a) * 1.9 + 0.5, 0.75, () => { c.rotZ((a * 180) / Math.PI); c.blob(0, 0, 0, r, { lump: 0.03, squash: 0.95, seg: 12 }); }); }
});
pin('bagel', '#e0b45a', (c) => {
  c.color('#d99a4c').tube(ngon(26, 1.75).map(([x, y]) => [x, y, 0.95] as V3), 0.95, 12, true);
  c.color('#fff4dc'); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 1.35 + ((i * 0.618) % 1) * 0.9; c.at(Math.cos(a) * r, Math.sin(a) * r, 1.78 - Math.abs(r - 1.75) * 0.25, () => c.ball(0.14, 0, 6, 4, 0.7)); }
});
pin('deli', '#4f8f5a', (c) => {
  c.color('#e2a95c').box(4.4, 2.3, 0.15, 0.7, { bevel: 0.3, r: 0.9 }); c.color('#7fb356').box(4.7, 2.5, 0.8, 0.28, { bevel: 0.1, r: 0.9 }); c.color('#e58b86').box(4.5, 2.35, 1.02, 0.32, { bevel: 0.1, r: 0.9 }); c.color('#f6cf5c').box(4.6, 2.45, 1.28, 0.22, { bevel: 0.08, r: 0.9 }); c.color('#d58f45').box(4.4, 2.3, 1.45, 1.1, { bevel: 0.6, r: 0.9 });
  c.color(C.wood).cyl(0.08, 2.3, 1.2, { seg: 5, bevel: 0 }); c.color('#7aa044').ball(0.36, 3.5, 10, 6);
});
pin('taco', '#e8913c', (c) => {
  c.color('#f0b84e'); for (const s of [-1, 1]) c.at(0, s * 0.65, 0, () => c.with(() => { c.rotX(s * -14); c.slab(hdisc(30, 2.6).map(([x, z]) => [x, z + 0.1] as V2), 0.4, { bevel: 0.14 }); }));
  c.color(C.green).blob(-1.0, 0, 2.0, 0.6, { lump: 0.25 }).blob(0.9, 0, 2.2, 0.55, { lump: 0.25, seed: 4 }); c.color(C.red).blob(0, 0.1, 2.5, 0.5).blob(-1.6, 0, 1.4, 0.35).blob(1.7, 0, 1.4, 0.4); c.color('#f8ecd0').blob(0.4, -0.2, 2.35, 0.32);
});
pin('noodles', '#c8463a', (c) => {
  c.color('#3f5f86').lathe([[0.9, 0.1], [1.0, 0.4], [2.2, 1.1], [2.7, 2.1], [2.45, 2.15], [2.0, 1.6], [0, 1.6]], 24); c.color('#e8c27a').cyl(2.35, 1.55, 0.35, { seg: 24, bevel: 0.1 });
  c.color('#f6e0a0'); for (let k = 0; k < 5; k++) c.tube(Array.from({ length: 9 }, (_, i) => [(-1 + i / 4) * 1.6, Math.sin(i * 1.6 + k) * 0.35 + (k - 2) * 0.5, 2.0 + Math.sin(i * 2 + k * 2) * 0.12] as V3), 0.17, 6);
  c.color(C.white).at(0.9, 0.5, 2.0, () => { c.blob(0, 0, 0, 0.55, { squash: 0.6 }); c.color(C.gold).blob(0, -0.05, 0.22, 0.32, { squash: 0.6 }); });
  c.color(C.wood).tube([[-0.4, 2.2, 1.9], [3.0, -1.2, 3.6]], 0.11, 5).tube([[0.1, 2.4, 1.9], [3.4, -0.8, 3.6]], 0.11, 5);
});
pin('dumpling', '#b98a4e', (c) => {
  c.color('#d9b071').cyl(2.7, 0.1, 1.0, { seg: 26, bevel: 0.15 }); c.color('#c49455').cyl(2.8, 0.75, 0.3, { seg: 26, bevel: 0.1 }); c.color('#f2dfb4').cyl(2.4, 0.95, 0.25, { seg: 24, bevel: 0.05 });
  c.color('#fff6e4'); for (const [x, y] of [[0, 0], [1.4, 0.4], [-1.3, 0.6], [0.3, 1.5], [-0.5, -1.4], [1.0, -1.2]]) c.at(x, y, 1.05, () => { c.lathe([[0.66, 0], [0.78, 0.35], [0.6, 0.8], [0.2, 1.05], [0.14, 1.25], [0, 1.25]], 12); });
});
pin('burger', '#d98a3c', (c) => {
  c.color('#d9933f').cyl(2.1, 0.1, 0.8, { seg: 22, bevel: 0.25 }); c.color('#6b3d2a').cyl(2.25, 0.85, 0.7, { seg: 22, bevel: 0.25 }); c.color('#f7c548').box(3.7, 3.7, 1.5, 0.22, { bevel: 0.08, r: 0.2 }); c.color('#7fb950').cyl(2.35, 1.65, 0.28, { seg: 22, bevel: 0.12 }); c.color('#e2a04a').cyl(2.15, 1.85, 0.3, { seg: 22, bevel: 0.1 }).dome(2.15, 2.1, 1.35, 22, 6);
  c.color('#fff2d4'); for (let i = 0; i < 10; i++) { const a = i * 2.4, r = 0.3 + (i % 4) * 0.35; c.at(Math.cos(a) * r, Math.sin(a) * r, 3.42 - r * r * 0.3, () => c.ball(0.13, 0, 6, 4, 0.7)); }
});
pin('seafood', '#4f9fc0', (c) => {
  c.color('#e2574a').blob(0, 0, 1.1, 1.5, { squash: 0.6, lump: 0.03, seg: 14 }); for (const s of [-1, 1]) { c.tube([[s * 1.1, -0.6, 1.1], [s * 2.1, -1.3, 1.3], [s * 2.2, -2.2, 1.5]], 0.28, 7); c.blob(s * 2.1, -2.6, 1.5, 0.72, { squash: 0.6, lump: 0.05 }); for (let i = 0; i < 3; i++) c.tube([[s * 1.2, 0.2 + i * 0.45, 0.9], [s * 2.3, 0.5 + i * 0.6, 1.2], [s * 2.8, 0.6 + i * 0.7, 0.2]], 0.13, 5); c.color(C.white).at(s * 0.45, -1.15, 1.9, () => c.ball(0.3, 0, 8, 6)); c.color(C.dark).at(s * 0.45, -1.35, 1.98, () => c.ball(0.15, 0, 6, 5)); c.color('#e2574a'); }
});
pin('grill', '#9a4a34', (c) => {
  c.color('#a0522d').blob(-0.2, 0, 0.9, 1.9, { squash: 0.42, lump: 0.1, seg: 14, seed: 3 }); c.color('#c9735a').blob(-0.2, -0.1, 1.2, 1.5, { squash: 0.38, lump: 0.08, seg: 12, seed: 3 }); c.color('#f6e8d2').at(0.6, 0.5, 1.6, () => c.with(() => { c.rotX(80); c.tube(ngon(14, 0.45).map(([x, y]) => [x, y, 0] as V3), 0.16, 6, true); })); c.color('#5d2c1c'); for (const y of [-0.8, -0.1, 0.6]) c.at(-0.3, y, 1.72, () => c.box(2.0, 0.16, 0, 0.12, { bevel: 0.03 }));
});
pin('curry', '#e0a02e', (c) => {
  c.color('#b87333').lathe([[1.0, 0.1], [1.9, 0.5], [2.5, 1.5], [2.6, 1.9], [2.3, 1.85], [0, 1.6]], 24); c.color('#e0762c').cyl(2.3, 1.5, 0.35, { seg: 24, bevel: 0.1 }); c.color('#fff4dc').blob(-0.9, 0.5, 1.95, 1.0, { squash: 0.55, lump: 0.12 }); c.color(C.green).blob(0.8, -0.4, 2.0, 0.3, { squash: 0.5 }).blob(1.1, 0.3, 2.0, 0.22); c.color(C.red).tube([[0.2, 0.9, 2.0], [0.9, 1.0, 2.15], [1.4, 0.7, 2.05]], 0.16, 6);
});
pin('icecream', '#f2a0b5', (c) => {
  c.color('#e0a75a').lathe([[0.12, 0.1], [1.35, 2.6], [1.5, 2.75], [1.3, 2.8], [0, 2.8]], 16); c.color('#f7b3c4').blob(0, 0, 3.3, 1.4, { squash: 0.85, lump: 0.05, seg: 14 }); c.color('#fdf0d5').blob(0.1, 0, 4.6, 1.1, { squash: 0.85, lump: 0.05, seg: 12 }); c.color(C.red).ball(0.36, 5.8, 10, 6);
});
pin('bar', '#7a4f8c', (c) => {
  c.color('#e4eef0').cyl(1.2, 0.1, 0.2, { seg: 18, bevel: 0.08 }).cyl(0.16, 0.2, 1.7, { seg: 8, bevel: 0.02 }); c.color('#f29a4a').lathe([[0.16, 1.8], [2.1, 3.9], [2.2, 4.0], [0, 3.85]], 22); c.color('#e4eef0').tube(ngon(22, 2.15).map(([x, y]) => [x, y, 4.0] as V3), 0.12, 6, true); c.color('#7aa044').at(0.5, -0.2, 4.0, () => c.ball(0.4, 0, 10, 6)); c.color(C.wood).tube([[0.5, -0.2, 4.0], [2.0, -1.2, 4.9]], 0.08, 5);
});
pin('beer', '#e0a73a', (c) => {
  c.color('#f2b53a').cyl(1.5, 0.1, 3.0, { seg: 20, bevel: 0.2 }); c.color('#ffd77a'); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; c.at(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0, () => c.cyl(0.22, 0.3, 2.5, { seg: 6, bevel: 0.1 })); } c.color(C.white).blob(0, 0, 3.2, 1.5, { squash: 0.4, lump: 0.1 }).blob(-0.7, -0.6, 3.4, 0.75).blob(0.8, 0.2, 3.5, 0.7).blob(0.1, 0.8, 3.4, 0.7); c.color('#ffd77a').tube(Array.from({ length: 9 }, (_, i) => { const a = -1.5 + (i / 8) * 3; return [1.5 + Math.cos(a) * 1.0, 0, 1.7 + Math.sin(a) * 1.0] as V3; }), 0.24, 7);
});
pin('books', '#3f78b5', (c) => {
  const book = (col: string, z: number, a: number, w = 3.6, d = 2.6) => c.with(() => { c.at(0, 0, z).rotZ(a); c.color(col).box(w, d, 0, 0.8, { bevel: 0.15 }); c.color('#fdf3dd').at(0.1, -0.1, 0.13, () => c.box(w, d, 0, 0.54, { bevel: 0.03 })); });
  book('#c9493b', 0.1, 6); book('#e0a73a', 0.95, -8, 3.3, 2.4); book('#3f9d95', 1.8, 12, 3.1, 2.3); c.with(() => { c.at(0, 0, 2.7); for (const s of [-1, 1]) c.with(() => { c.rotY(s * 14); c.color('#5d4a7a').at(s * 1.05, 0, 0.02, () => c.box(2.1, 2.5, 0, 0.2, { bevel: 0.08 })); c.color('#fff7e4').at(s * 1.0, 0, 0.2, () => c.box(1.9, 2.3, 0, 0.3, { bevel: 0.12 })); }); });
});
pin('museum', '#d9c3a0', (c) => {
  c.color('#efe2c6').box(5.2, 3.2, 0.1, 0.4, { bevel: 0.1 }).box(4.7, 2.7, 0.45, 0.35, { bevel: 0.1 }); for (const x of [-1.75, -0.6, 0.6, 1.75]) for (const y of [-0.85, 0.85]) c.at(x, y, 0.75, () => c.cyl(0.3, 0, 1.9, { seg: 10, bevel: 0.06 })); c.box(4.6, 2.6, 2.55, 0.4, { bevel: 0.1 }); c.slab([[-2.5, 2.95], [2.5, 2.95], [0, 4.2]], 2.6, { bevel: 0.12 }); c.color('#8fa9b0').box(3.6, 0.5, 0.8, 1.7, { bevel: 0.1 });
});
pin('gallery', '#e88f5a', (c) => c.with(() => { c.at(0, 0.6, 0.2).rotX(-18); c.color(C.gold).slab(rect(4.6, 3.8).map(([x, z]) => [x, z + 2.0] as V2), 0.6, { bevel: 0.2 }); c.color('#7cc3d6').at(0, -0.3, 0.55, () => c.slab(rect(3.5, 2.8).map(([x, z]) => [x, z + 1.45] as V2), 0.2, { bevel: 0.05 })); c.color(C.green).at(0, -0.42, 0.55, () => c.slab([[-1.7, 0.05], [1.7, 0.05], [1.7, 0.8], [0.4, 1.4], [-0.8, 0.7], [-1.7, 1.1]], 0.12, { bevel: 0.04 })); c.color('#f7c548').at(0.9, -0.45, 2.35, () => c.with(() => { c.rotX(90); c.cyl(0.42, 0, 0.14, { seg: 14, bevel: 0.04 }); })); }));
pin('theater', '#b0343f', (c) => {
  const mask = (x: number, col: string, smile: number, a: number) => c.with(() => { c.at(x, 0, 2.2).rotZ(a).rotX(-20); c.color(col).slab([[-1.35, 1.5], [1.35, 1.5], [1.3, -0.2], [0.7, -1.5], [0, -1.9], [-0.7, -1.5], [-1.3, -0.2]].reverse() as V2[], 0.7, { bevel: 0.28 }); c.color(C.dark); for (const s of [-1, 1]) c.at(s * 0.55, -0.36, 0.5, () => c.ball(0.26, 0, 8, 6, 0.7)); c.tube(Array.from({ length: 7 }, (_, i) => { const t = -1 + i / 3; return [t * 0.65, -0.38, -0.65 - smile * 0.35 * (1 - t * t)] as V3; }), 0.14, 6); });
  mask(-1.0, '#f7e7c4', 1, 14); mask(1.15, '#f0bd4f', -1, -14);
});
pin('music', '#5d4a9a', (c) => { c.color('#2f2d38').cyl(2.8, 0.1, 0.4, { seg: 32, bevel: 0.12 }); c.color('#45424f').lathe([[2.3, 0.5], [2.2, 0.56], [2.1, 0.5]], 28).lathe([[1.8, 0.5], [1.7, 0.56], [1.6, 0.5]], 28); c.color(C.red).cyl(0.9, 0.48, 0.15, { seg: 22, bevel: 0.05 }); c.color(C.white).cyl(0.18, 0.6, 0.2, { seg: 8, bevel: 0.04 }); c.color(C.gold); for (const x of [-0.6, 1.2]) c.at(x, 0.3, 0.6, () => { c.blob(0, 0, 0.5, 0.6, { squash: 0.75, lump: 0.02 }); c.at(0.45, 0, 0, () => c.cyl(0.14, 0.5, 2.6, { seg: 6, bevel: 0 })); }); c.at(0.75, 0.3, 3.5, () => c.box(2.0, 0.4, 0, 0.5, { bevel: 0.12 })); });
pin('cinema', '#42404d', (c) => { c.color('#efe6d2').box(4.4, 1.2, 0.1, 2.6, { bevel: 0.2 }); c.color('#2d2b34').at(0, -0.1, 0, () => c.box(4.6, 1.3, 2.6, 0.5, { bevel: 0.1 })); c.with(() => { c.at(-2.2, -0.1, 3.1).rotY(-18); c.color('#2d2b34').at(2.25, 0, 0, () => c.box(4.6, 1.3, 0, 0.5, { bevel: 0.1 })); c.color(C.white); for (let i = 0; i < 4; i++) c.at(0.6 + i * 1.15, -0.06, 0.02, () => c.box(0.5, 1.36, 0, 0.56, { bevel: 0.05 })); }); c.color(C.red).at(0, -0.65, 1.4, () => c.with(() => { c.rotX(90); c.prism([[-0.55, -0.7], [0.8, 0], [-0.55, 0.7]], 0, 0.2, { bevel: 0.06 }); })); });
pin('market', '#6fae4e', (c) => { c.color('#b9814a').box(4.4, 2.8, 0.1, 1.5, { bevel: 0.2 }); c.color('#d7a566'); for (const z of [0.3, 1.0]) c.at(0, -1.42, z, () => c.box(4.6, 0.2, 0, 0.35, { bevel: 0.05 })); c.color(C.red).blob(-1.3, -0.4, 1.8, 0.75).blob(-0.5, 0.6, 1.8, 0.7); c.color('#f29a2e').blob(0.5, -0.5, 1.8, 0.72).blob(1.4, 0.4, 1.8, 0.7); c.color('#7a4f8c').blob(0.4, 0.7, 1.9, 0.5); c.color(C.green).blob(1.6, -0.6, 2.0, 0.6, { lump: 0.3 }).blob(-1.7, 0.5, 2.2, 0.55, { lump: 0.3 }); });
pin('garden', '#4f9a52', (c) => { c.color('#c9693f').cyl(1.3, 0.1, 1.5, { top: 1.7, seg: 18, bevel: 0.1 }).cyl(1.85, 1.4, 0.4, { seg: 18, bevel: 0.12 }); c.color(C.green).cyl(0.14, 1.6, 2.2, { seg: 6, bevel: 0 }).blob(-0.7, 0, 2.5, 0.55, { squash: 0.5 }).blob(0.7, 0.1, 2.9, 0.5, { squash: 0.5 }); c.color('#f2799a'); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; c.blob(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 4.0, 0.58, { squash: 0.6 }); } c.color(C.gold).blob(0, 0, 4.2, 0.55, { squash: 0.7 }); });
// places known for something made there
pin('art', '#e2564c', (c) => { c.color('#efe6d4').box(2.6, 2.0, 0.1, 1.1, { bevel: 0.12 }); c.color('#f0bd4f').at(0, 0, 2.95, () => c.rotX(90).lathe(Array.from({ length: 13 }, (_, i) => [1.5 + 0.38 * Math.cos((i * Math.PI) / 6), 0.38 * Math.sin((i * Math.PI) / 6)] as V2), 28)); c.color('#3f78b5').blob(0.15, -0.1, 2.55, 0.72, { lump: 0, seg: 14 }); c.color('#4aa39a').at(-0.1, 0, 4.4, () => c.cone(0.55, 0, 1.4, 12)); });
pin('film', '#33313d', (c) => { c.color('#6d727c').box(3.4, 1.5, 1.0, 1.9, { bevel: 0.16 }); c.color(C.gold).at(0, -0.75, 1.3, () => c.box(2.2, 0.16, 0, 0.35, { bevel: 0.04 })); for (const [x, r] of [[-0.95, 1.05], [1.0, 0.9]]) c.at(x, 0, 2.75 + r, () => c.with(() => { c.rotX(90); c.color('#2f2e38').cyl(r, -0.35, 0.7, { seg: 22, bevel: 0.1 }); c.color('#d9dde0').cyl(r * 0.72, 0.3, 0.14, { seg: 20, bevel: 0.03 }); c.color('#2f2e38'); for (let k = 0; k < 3; k++) c.at(Math.cos(k * 2.094 + 0.5) * r * 0.4, Math.sin(k * 2.094 + 0.5) * r * 0.4, 0.4, () => c.cyl(r * 0.2, 0, 0.12, { seg: 9, bevel: 0.02 })); })); c.color('#2f2e38').at(-1.7, 0, 1.95, () => c.with(() => { c.rotY(-90); c.cyl(0.45, 0, 0.9, { top: 0.75, seg: 14, bevel: 0.05 }); })); c.color('#4b4a55'); for (const x of [-0.9, 0.9]) c.tube([[0, 0, 1.1], [x * 1.4, x * 0.4, 0.1]], 0.14, 6); c.tube([[0, 0, 1.1], [0, -0.9, 0.1]], 0.14, 6); });
pin('photo', '#e9b23c', (c) => { c.color('#3a3944').box(4.2, 1.5, 0.3, 2.7, { bevel: 0.2, r: 0.35 }); c.color('#cfd4d8').box(4.36, 1.66, 2.2, 0.62, { bevel: 0.1, r: 0.35 }); c.at(0, 0, 2.95, () => c.box(1.5, 1.2, 0, 0.65, { bevel: 0.12 })); c.at(0.1, -0.7, 1.6, () => c.with(() => { c.rotX(90); c.color('#cfd4d8').cyl(1.15, 0, 0.35, { seg: 24, bevel: 0.08 }); c.color('#24232b').cyl(0.95, 0.2, 0.6, { seg: 24, bevel: 0.08 }); c.color('#6fb4d6').cyl(0.66, 0.74, 0.14, { seg: 20, bevel: 0.05 }); c.color(C.white).at(-0.22, 0.24, 0.86, () => c.cyl(0.16, 0, 0.08, { seg: 8, bevel: 0.02 })); })); c.color('#fff2c4').at(0, -0.6, 3.1, () => c.box(0.9, 0.14, 0, 0.34, { bevel: 0.03 })); c.color(C.red).at(1.5, 0, 2.8, () => c.cyl(0.26, 0, 0.35, { seg: 10, bevel: 0.06 })); });
pin('record', '#3f9d95', (c) => c.with(() => { c.at(0, 0.5, 0.2).rotX(-14); c.at(0.95, 0.3, 2.05, () => c.with(() => { c.rotX(90); c.color('#2b2a33').cyl(1.9, -0.1, 0.2, { seg: 30, bevel: 0.05 }); c.color('#4a4856').cyl(1.35, 0.08, 0.08, { seg: 26, bevel: 0.02 }); c.color(C.red).cyl(0.62, 0.12, 0.1, { seg: 18, bevel: 0.03 }); })); c.color('#f4e6c8').at(-0.55, -0.1, 0, () => c.box(3.9, 0.35, 0.1, 3.9, { bevel: 0.07 })); const bar = (x: number, z: number, w: number, h: number, k: string) => c.color(k).at(x, -0.3, z, () => c.box(w, 0.14, 0, h, { bevel: 0.02 })); bar(-0.55, 0.5, 3.1, 0.5, '#e2564c'); bar(-0.55, 1.2, 3.1, 0.5, '#f0bd4f'); bar(-0.55, 1.9, 3.1, 0.5, '#3f78b5'); bar(-1.3, 2.75, 1.6, 0.75, '#3d3a40'); }));
pin('writing', '#7d9c5a', (c) => { c.color('#4a8f8a').box(4.0, 2.6, 0.1, 1.0, { bevel: 0.2, r: 0.4 }); c.at(0, 0.6, 1.0, () => c.box(3.6, 1.4, 0, 0.95, { bevel: 0.2, r: 0.3 })); c.color('#f6eedc'); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) c.at(-1.4 + i * 0.56, -1.05 + j * 0.42, 1.05, () => c.cyl(0.19, 0, 0.2, { seg: 8, bevel: 0.05 })); c.color('#2f2e38').at(0, 0.75, 2.15, () => c.with(() => { c.rotY(90); c.cyl(0.36, -2.1, 4.2, { seg: 14, bevel: 0.06 }); })); c.color('#fffdf6').at(0, 0.55, 2.1, () => c.with(() => { c.rotX(-12); c.box(2.4, 0.12, 0, 2.6, { bevel: 0.02 }); c.color('#8a8790'); for (let k = 0; k < 4; k++) c.at(k === 3 ? -0.4 : 0, -0.09, 2.1 - k * 0.42, () => c.box(k === 3 ? 1.0 : 1.8, 0.1, 0, 0.13, { bevel: 0 })); })); });
pin('shop', '#3f9d95', (c) => { c.color('#f6e3c0').box(3.4, 2.2, 0.1, 3.0, { bevel: 0.15 }); c.color('#e0574a').box(3.45, 2.25, 0.9, 0.9, { bevel: 0.05 }); c.color(C.wood); for (const y of [-0.7, 0.7]) c.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [Math.cos(a) * 0.9, y, 3.0 + Math.sin(a) * 1.3] as V3; }), 0.15, 6); });

// places known for a story: an old book lying open, a house that doesn't fit in, a stone with a wreath, a tree with a sign, a grave with flowers, a statue, a whale
pin('lore', '#2f5d4a', (c) => c.with(() => { c.at(0, 0.35, 0.95).rotX(34); for (const s of [-1, 1]) c.with(() => { c.rotY(-s * 13); c.color('#8c3b3b').at(s * 1.45, 0, 0, () => c.box(3.0, 3.9, 0, 0.3, { bevel: 0.1 })); c.color('#fdf3dd').at(s * 1.36, 0, 0.28, () => c.box(2.66, 3.5, 0, 0.55, { bevel: 0.2 })); c.color('#a08a6c'); for (let k = 0; k < 5; k++) c.at(s * (k === 4 ? 1.1 : 1.4), 1.15 - k * 0.55, 0.8, () => c.box(k === 4 ? 1.1 : 1.75, 0.16, 0, 0.09, { bevel: 0 })); }); c.color(C.gold).at(0.32, -1.5, 0.62, () => c.box(0.5, 2.1, 0, 0.16, { bevel: 0.04 })); }));
pin('oddhouse', '#7f8fc9', (c) => { c.color('#8a6a4f').box(4.4, 2.6, 0, 0.3, { bevel: 0.1 }); c.at(0, 0, 0.2, () => c.with(() => { c.rotY(5); c.color('#f0c987').box(2.0, 2.1, 0, 3.6, { bevel: 0.12 }); c.color('#b4553f').with(() => { c.at(0, 0, 3.45).rotY(-7); c.gable(2.0, 2.0, 0, 1.9, 0.35); }); c.color('#6d4b3a').at(0.65, 0.3, 3.9, () => c.box(0.45, 0.45, 0, 1.6, { bevel: 0.06 })); c.color('#5a3d33').at(-0.35, -1.06, 0, () => c.slab(archShape(0.75, 1.35, 8), 0.16, { bevel: 0.04 })); c.glow(true).color('#ffd66b').at(0.35, -1.07, 2.1, () => c.box(0.7, 0.14, 0, 0.8, { bevel: 0.04 })).glow(false); })); c.color(C.green).blob(-1.65, -0.3, 0.75, 0.6, { squash: 0.9 }).blob(1.7, 0.2, 0.7, 0.5, { squash: 0.9, seed: 3 }); });
pin('memorial', '#8d97a3', (c) => { c.color('#d9d4ca').box(4.2, 2.2, 0, 0.45, { bevel: 0.12 }); c.color('#ece7dc').at(0, 0.2, 0.4, () => c.slab(archShape(2.7, 3.7, 12), 0.75, { bevel: 0.18 })); c.color('#5f8f5a').at(0, -0.35, 2.35, () => c.with(() => { c.rotX(90); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.blob(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0, 0.3, { squash: 0.7, seg: 7, seed: i }); } })); c.color('#f4eee0').at(0, -0.62, 1.32, () => c.box(0.5, 0.12, 0, 0.35, { bevel: 0.03 })); c.color('#a39c90'); for (const z of [0.75, 1.05]) c.at(0, -0.2, z, () => c.box(1.6, 0.1, 0, 0.12, { bevel: 0 })); });
pin('oldtree', '#a9814f', (c) => { c.color(C.green).cyl(2.5, 0, 0.3, { seg: 24, bevel: 0.12 }); c.color('#7a5138').tube([[0.35, 0, 0.1], [0.15, 0, 1.3], [-0.35, 0, 2.3], [-0.2, 0, 3.2]], 0.5, 8).tube([[-0.25, 0, 2.1], [0.9, 0, 2.9], [1.5, 0, 3.5]], 0.26, 6).tube([[-0.3, 0, 2.3], [-1.3, 0, 3.0]], 0.24, 6); for (const [x, y] of [[0.9, -0.5], [-0.35, -0.75], [-0.4, 0.5]]) c.tube([[0.3, 0, 0.5], [x, y, 0.2]], 0.22, 5); c.color('#5f9c4a').blob(-1.35, 0, 3.6, 1.05, { squash: 0.75, lump: 0.15 }).blob(1.5, 0.1, 4.0, 1.15, { squash: 0.75, lump: 0.15, seed: 2 }).blob(0, 0.2, 4.5, 1.3, { squash: 0.75, lump: 0.15, seed: 3 }); c.color('#f0c44a').at(1.25, -0.62, 0.5, () => c.with(() => { c.rotX(-12); c.box(1.35, 0.14, 0.35, 0.85, { bevel: 0.05 }); c.color('#8a6a4f').box(0.16, 0.12, -0.3, 0.7, { bevel: 0 }); })); });
pin('grave', '#6d8f7a', (c) => { c.color('#8fbf6a').box(4.0, 2.8, 0, 0.35, { bevel: 0.14, r: 0.5 }); c.at(-0.1, 0.5, 0.25, () => c.with(() => { c.rotY(-5); c.color('#b9b4ab').slab(archShape(2.5, 3.6, 12), 0.65, { bevel: 0.15 }); c.color('#8d877d'); for (const [z, w] of [[2.35, 1.4], [1.9, 1.6], [1.45, 1.1]]) c.at(0, -0.33, z, () => c.box(w, 0.12, 0, 0.16, { bevel: 0 })); })); c.color('#5f9c4a').blob(0.75, -0.6, 0.55, 0.42, { squash: 0.7 }); c.color('#e2564c').ball(0.24, 0.9, 8, 6); for (const [x, y, z, k] of [[0.55, -0.85, 0.85, '#e2564c'], [0.95, -0.75, 0.9, '#f0bd4f'], [0.75, -0.55, 1.05, '#f4ede0']] as const) c.at(x, y, 0, () => c.color(k).ball(0.24, z, 8, 6)); });
pin('statue', '#7fa08c', (c) => { const b = '#5fa08a'; c.color('#d9d4ca').box(2.9, 2.5, 0, 0.35, { bevel: 0.1 }).box(2.2, 1.9, 0.3, 1.2, { bevel: 0.12 }); c.color(b).cyl(0.85, 1.45, 1.75, { top: 0.5, seg: 14, bevel: 0.08 }); c.at(0, 0, 0, () => c.cyl(0.55, 3.0, 0.75, { top: 0.6, seg: 12, bevel: 0.12 })); c.ball(0.42, 4.2, 12, 8); c.tube([[0.5, 0, 3.55], [1.0, -0.1, 4.2], [1.15, -0.1, 5.1]], 0.19, 6).tube([[-0.5, 0, 3.55], [-0.9, -0.35, 2.9], [-0.55, -0.7, 2.5]], 0.19, 6); c.at(0, 0, 4.42, () => c.box(0.16, 0.85, 0, 0.4, { bevel: 0.05 })); });
pin('whale', '#4f8fb0', (c) => { c.color('#7fc0cf').cyl(2.7, 0, 0.42, { seg: 24, bevel: 0.16 }); c.with(() => { c.at(-0.25, 0, 1.15).rotY(90); c.color('#53687a').lathe([[0, -2.0], [0.75, -1.75], [1.15, -0.9], [1.15, 0.1], [0.75, 1.2], [0.32, 2.0], [0, 2.3]], 18); }); c.color('#dfe8ea').at(-0.9, 0, 0, () => c.box(1.9, 1.55, 0.36, 0.42, { bevel: 0.15, r: 0.5 })); c.color('#53687a').tube([[1.5, 0, 1.2], [2.1, 0, 1.9], [2.2, 0, 2.5]], 0.27, 7); for (const q of [-1, 1]) c.at(2.2, q * 0.5, 2.55, () => c.blob(0, 0, 0, 0.55, { squash: 0.35, lump: 0.05 })); c.color('#24232b'); for (const q of [-1, 1]) c.at(-1.55, q * 0.86, 0, () => c.ball(0.14, 1.3, 7, 5)); c.color('#eaf6f8').tube([[-0.9, 0, 2.2], [-0.9, 0, 3.3], [-1.45, 0, 3.75]], 0.17, 6).tube([[-0.9, 0, 3.2], [-0.35, 0, 3.75]], 0.17, 6); });

// the pin you drop yourself
prop('pin-drop', (c) => { c.color('#f6bd2e').lathe([[0.04, 0], [0.5, 1.2], [2.3, 4.6], [2.9, 6.2], [2.6, 8.0], [1.4, 9.2], [0, 9.5]], 24); c.color(C.white).ball(1.25, 6.6, 16, 10).at(0, -1.9, 0, () => c.ball(1.15, 6.5, 14, 8)); }, 4);

// ------------------------------------------------------------------- stations
const G = '#2f6b4f';
prop('station-under', (c) => {
  // green stair kiosk: railings, two globes and a board
  c.color('#d8cfc0').box(6.2, 7.2, 0, 0.35, { bevel: 0.12 });
  c.color('#2b2a31').box(3.4, 5.4, 0.2, 0.25, { bevel: 0.02 }); for (let i = 0; i < 5; i++) c.color(i % 2 ? '#8d877f' : '#a39d94').at(0, -2.2 + i * 1.0, 0.4, () => c.box(3.2, 0.7, 0, 0.12 + (4 - i) * 0.02, { bevel: 0.03 }));
  c.color(G); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) c.at(s * 2.1, -2.6 + i * 1.8, 0.2, () => c.cyl(0.16, 0, 2.2, { seg: 6, bevel: 0 })); c.at(s * 2.1, 0.1, 0, () => { c.box(0.3, 5.8, 2.1, 0.35, { bevel: 0.1 }); c.box(0.22, 5.6, 1.1, 0.22, { bevel: 0.05 }); }); }
  c.at(0, 2.8, 0, () => { c.box(4.4, 0.3, 2.1, 0.35, { bevel: 0.1 }); c.box(4.2, 0.25, 0.3, 1.6, { bevel: 0.05 }); });
  for (const s of [-1, 1]) c.at(s * 2.1, -2.9, 0, () => { c.color(G).cyl(0.28, 0, 3.4, { seg: 8, bevel: 0.05 }).cyl(0.5, 3.2, 0.3, { seg: 10, bevel: 0.1 }); c.glow(true).color('#4fbf6a').ball(0.85, 4.1, 14, 9); c.glow(false).color(C.white).lathe([[0.86, 3.9], [0.88, 4.05], [0.6, 3.5], [0.3, 3.4]].reverse() as V2[], 14); });
  c.color('#26252c').at(0, -2.9, 2.5, () => c.box(3.3, 0.35, 0, 1.0, { bevel: 0.1 })); c.color(C.white).at(0, -2.95, 3.25, () => c.box(3.1, 0.4, 0, 0.1, { bevel: 0.02 }));
}, 4);
prop('station-elevated', (c) => {
  // platforms on legs with a train-long canopy; tracks run along x
  c.color('#6f8f86'); for (const x of [-4, 0, 4]) for (const y of [-1.8, 1.8]) c.at(x, y, 0, () => c.box(0.5, 0.5, 0, 3.0, { bevel: 0.08 })); for (const x of [-4, 0, 4]) c.at(x, 0, 2.5, () => c.box(0.5, 5.2, 0, 0.5, { bevel: 0.08 }));
  c.color('#8a7c72').box(11.5, 2.0, 2.95, 0.3, { bevel: 0.08 }); c.color('#e6dcc8'); for (const y of [-2.1, 2.1]) c.at(0, y, 0, () => c.box(10.6, 1.8, 2.95, 0.6, { bevel: 0.12 })); c.color('#f2c230'); for (const y of [-1.28, 1.28]) c.at(0, y, 0, () => c.box(10.6, 0.2, 3.4, 0.2, { bevel: 0.03 }));
  c.color(G); for (const y of [-2.5, 2.5]) for (const x of [-3.4, 0, 3.4]) c.at(x, y, 3.5, () => c.cyl(0.14, 0, 1.9, { seg: 6, bevel: 0 })); c.color('#b5523f'); for (const y of [-1, 1]) c.with(() => { c.at(0, y * 2.2, 5.3).rotX(y * 10); c.box(8.6, 2.4, 0, 0.35, { bevel: 0.15 }); });
  c.color('#4c6f64'); for (const y of [-3, 3]) c.at(0, y, 3.5, () => c.box(10.4, 0.16, 0, 0.9, { bevel: 0.04 })); c.color('#d8cbb4').at(-4.6, -4.0, 0, () => { for (let i = 0; i < 6; i++) c.at(i * 0.75, 0, 0, () => c.box(0.8, 1.6, 0, 3.1 - i * 0.5, { bevel: 0.05 })); });
  c.glow(true).color('#fff0b8'); for (const x of [-4.6, 4.6]) for (const y of [-2.6, 2.6]) c.at(x, y, 3.5, () => c.ball(0.28, 1.5, 8, 6)); c.glow(false);
}, 4);
prop('station-cut', (c) => {
  // brick headhouse over an open cut
  c.color('#b8664a').box(7, 4.4, 0, 3.0, { bevel: 0.15 }); c.color('#ecdcbd').box(7.3, 4.7, 2.5, 0.58, { bevel: 0.15 }).box(7.2, 4.6, 0, 0.5, { bevel: 0.1 }); c.color('#6f8c84').hip(7.8, 5.2, 2.95, 2.0, 4);
  c.color('#4f6a73'); for (const x of [-2.5, 2.5]) c.at(x, -2.2, 0.6, () => c.slab(archShape(1.2, 1.7, 8), 0.25, { bevel: 0.05 })); c.color('#26252c').at(0, -2.25, 0, () => c.slab(archShape(2.0, 2.4, 10, 0.02), 0.3, { bevel: 0.06 })); c.color('#26252c').at(0, -2.75, 2.45, () => c.box(3.6, 0.5, 0, 0.75, { bevel: 0.1 })); c.glow(true).color('#4fbf6a'); for (const s of [-1, 1]) c.at(s * 1.6, -2.9, 0, () => c.ball(0.5, 1.9, 10, 7)); c.glow(false).color(G); for (const s of [-1, 1]) c.at(s * 1.6, -2.9, 0, () => c.cyl(0.14, 0, 1.5, { seg: 6, bevel: 0 }));
}, 4);
prop('station-ferry', (c) => {
  c.color('#8f9aa0').box(9, 4.6, 0, 0.8, { bevel: 0.25 }); c.color('#d9b98a').box(8.6, 4.2, 0.75, 0.2, { bevel: 0.06 }); c.color('#f6f1e4'); for (const x of [-3, 0, 3]) for (const y of [-1.3, 1.3]) c.at(x, y, 0.9, () => c.cyl(0.16, 0, 2.4, { seg: 6, bevel: 0 })); c.color('#1d7fa8').slab([[-4.2, 3.2], [4.2, 3.2], [4.2, 3.55], [0, 4.3], [-4.2, 3.55]], 3.8, { bevel: 0.15 });
  c.color('#4f7f96'); for (const [x, y] of [[-4.6, -2.4], [4.6, -2.4], [-4.6, 2.4], [4.6, 2.4]]) c.at(x, y, 0, () => { c.color('#a8744a').cyl(0.4, 0, 3.0, { seg: 9 }); c.color(C.white).cyl(0.46, 2.5, 0.58, { seg: 9 }); }); c.color(C.white).at(0, 2.0, 1, () => { c.tube(ngon(16, 0.75).map(([x, y]) => [x, 0, y + 1.2] as V3), 0.24, 7, true); }); c.color('#c8c2b6').with(() => { c.at(0, 4.0, 0.85).rotX(8); c.box(1.8, 4.4, 0, 0.22, { bevel: 0.05 }); });
  c.glow(true).color('#fff0b8').at(0, 0, 4.1, () => c.ball(0.4, 0.2, 10, 7)); c.glow(false);
}, 4);
prop('entrance', (c) => {
  c.color('#2b2a31').box(1.6, 3.0, 0, 0.08, { bevel: 0.01 }); for (let i = 0; i < 4; i++) c.color('#a39d94').at(0, -1.1 + i * 0.7, 0.06, () => c.box(1.5, 0.45, 0, 0.12 - i * 0.02, { bevel: 0.02 })); c.color(G); for (const s of [-1, 1]) { c.at(s * 0.9, 0, 0, () => c.box(0.1, 3.0, 0.8, 0.14, { bevel: 0.03 })); c.at(s * 0.9, 0, 0, () => c.box(0.07, 2.9, 0.1, 0.6, { bevel: 0.02 })); c.at(s * 0.9, -1.6, 0, () => { c.color(G).cyl(0.1, 0, 2.2, { seg: 6, bevel: 0 }); c.glow(true).color('#4fbf6a').ball(0.34, 2.4, 10, 7); c.glow(false).color(G); }); } c.at(0, 1.5, 0, () => c.box(1.9, 0.1, 0.1, 0.85, { bevel: 0.02 }));
}, 3);

// ------------------------------------------------------------------- vehicles (length along x, nose at +x)
// Stubby stainless-steel subway cars. The cab carries its route colour on the bulkhead.
const CAR = 5.6;
function subwayCar(c: Clay, cab: boolean) {
  c.color('#3b3e46').box(CAR - 0.5, 1.9, 0.25, 0.5, { bevel: 0.1 }); for (const x of [-1.7, 1.7]) for (const s of [-1, 1]) { c.color('#2d3037').at(x, s * 0.9, 0, () => c.box(1.5, 0.35, 0.05, 0.55, { bevel: 0.1 })); for (const w of [-0.45, 0.45]) c.color('#55595f').at(x + w, s * 1.05, 0.34, () => c.with(() => { c.rotX(90); c.cyl(0.32, -0.12, 0.24, { seg: 10, bevel: 0.05 }); })); }
  c.color('#d5dadc').box(CAR, 2.5, 0.6, 2.35, { bevel: 0.5, r: 0.22, seg: 4 });
  c.color('#b4bcc1'); for (const z of [0.78, 1.0, 1.22]) c.at(0, 0, z, () => c.box(CAR + 0.04, 2.56, 0, 0.1, { bevel: 0.03, r: 0.22 }));
  c.color('#26323c'); for (const s of [-1, 1]) c.at(0, s * 1.2, 1.5, () => c.box(CAR - 0.7, 0.16, 0, 0.8, { bevel: 0.05 }));
  for (const s of [-1, 1]) for (const x of [-1.75, 0, 1.75]) { c.color('#c3cace').at(x, s * 1.22, 0, () => c.box(0.86, 0.2, 0.75, 1.75, { bevel: 0.06 })); c.color('#26323c'); for (const q of [-0.2, 0.2]) c.at(x + q, s * 1.3, 0, () => c.box(0.26, 0.14, 1.55, 0.72, { bevel: 0.04 })); }
  c.color('#aab2b6').box(CAR - 1.0, 1.2, 2.85, 0.22, { bevel: 0.1 }); c.color('#8f989d'); for (const x of [-1.5, 1.5]) c.at(x, 0, 0, () => c.box(1.3, 1.3, 2.9, 0.34, { bevel: 0.12 }));
  if (!cab) { c.color('#3b3e46'); for (const s of [-1, 1]) c.at(s * (CAR / 2 + 0.02), 0, 0.8, () => c.box(0.2, 0.9, 0, 1.7, { bevel: 0.05 })); return; }
  c.color('#3b3e46').at(-CAR / 2 - 0.02, 0, 0.8, () => c.box(0.2, 0.9, 0, 1.7, { bevel: 0.05 }));
  c.color('#1f2228').at(CAR / 2 - 0.02, 0, 0, () => c.box(0.3, 2.2, 1.2, 1.45, { bevel: 0.1 })); c.color('#5d7c8e').at(CAR / 2 + 0.1, 0, 0, () => { for (const s of [-1, 1]) c.at(0, s * 0.72, 0, () => c.box(0.14, 0.6, 1.5, 0.8, { bevel: 0.04 })); c.box(0.14, 0.5, 1.5, 0.75, { bevel: 0.04 }); });
  c.color('#d5dadc').at(CAR / 2 + 0.06, 0, 0, () => { for (const s of [-1, 1]) c.at(0, s * 0.36, 0, () => c.box(0.16, 0.1, 0.8, 1.7, { bevel: 0.03 })); });
  c.with(() => { c.at(CAR / 2 + 0.14, 0.72, 1.06).rotY(90); c.color(TINT, 1).cyl(0.38, 0, 0.14, { seg: 16, bevel: 0.05 }); });
  c.glow(true).color('#fff3c4'); for (const s of [-1, 1]) c.at(CAR / 2 + 0.14, s * 0.95, 0.82, () => c.ball(0.16, 0, 8, 5)); c.color('#ff5a3c'); for (const s of [-1, 1]) c.at(CAR / 2 + 0.05, s * 0.95, 2.62, () => c.ball(0.15, 0, 8, 5)); c.color('#ffb03a').at(CAR / 2 + 0.12, 0, 2.42, () => c.box(0.1, 1.2, 0, 0.2, { bevel: 0.02 })); c.glow(false);
}
prop('train-cab', (c) => subwayCar(c, true), 3);
prop('train-car', (c) => subwayCar(c, false), 3);
// the same train seen from a whole borough away
prop('train-far', (c) => {
  c.color('#2d3037').box(CAR - 0.4, 2.0, 0, 0.7, { bevel: 0.05, seg: 1 }); c.color('#d5dadc').box(CAR, 2.5, 0.6, 2.35, { bevel: 0.45, seg: 1 }); c.color('#26323c'); for (const s of [-1, 1]) c.at(0, s * 1.24, 1.5, () => c.box(CAR - 0.6, 0.12, 0, 0.8, { bevel: 0 })); c.color('#8f989d'); for (const x of [-1.5, 1.5]) c.at(x, 0, 0, () => c.box(1.3, 1.3, 2.9, 0.3, { bevel: 0 })); c.color('#1f2228').at(CAR / 2, 0, 0, () => c.box(0.14, 2.1, 1.2, 1.4, { bevel: 0 }));
}, 3);
prop('bus', (c) => {
  c.color('#33363d'); for (const x of [-2, 2]) for (const s of [-1, 1]) c.at(x, s * 1.02, 0.5, () => c.with(() => { c.rotX(90); c.cyl(0.5, -0.2, 0.4, { seg: 12, bevel: 0.1 }); })); c.color('#2464b0').box(7, 2.3, 0.35, 1.1, { bevel: 0.1, r: 0.3 }); c.color('#f4f1e8').box(7, 2.3, 1.3, 1.3, { bevel: 0.45, r: 0.3 }); c.color('#f2c230').box(7.06, 2.36, 1.32, 0.22, { bevel: 0.03, r: 0.3 }); c.color('#33414d'); for (const s of [-1, 1]) c.at(0, s * 1.12, 1.55, () => c.box(5.8, 0.14, 0, 0.65, { bevel: 0.06 })); c.at(3.46, 0, 1.4, () => c.box(0.14, 1.8, 0, 0.85, { bevel: 0.05 })); c.color('#e8e4d8').box(3, 1.2, 2.55, 0.3, { bevel: 0.1 }); c.glow(true).color('#ffb03a').at(3.46, 0, 2.25, () => c.box(0.16, 1.5, 0, 0.25, { bevel: 0.03 })); c.color('#fff3c4'); for (const s of [-1, 1]) c.at(3.5, s * 0.8, 0.8, () => c.ball(0.18, 0, 8, 5)); c.glow(false);
}, 3);
const hull = (L: number, B: number): V2[] => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); return [x * L * 0.5 * (x > 0 ? 1 : 0.86), Math.sign(y) * Math.pow(Math.abs(y), 0.7) * B * 0.5 * (x > 0 ? 1 - 0.4 * x * x : 1)] as V2; });
prop('ferry-nyc', (c) => {
  c.color('#f6f3ea').prism(hull(12, 4.4).map(([x, y]) => [x * 0.9, y * 0.85] as V2), 0, 1.5, { taper: 1.12, bevel: 0.2 }); c.color('#1d5f9a').prism(hull(12.2, 4.5), 0.9, 0.5, { bevel: 0.1 }); c.color('#f6f3ea').box(8, 3.5, 1.4, 1.5, { bevel: 0.35, r: 0.8, win: [0.9, 1.2] }); c.color('#1d5f9a').box(7.6, 3.4, 2.8, 0.3, { bevel: 0.1, r: 0.8 }); c.color('#f6f3ea').at(1.8, 0, 0, () => c.box(2.6, 2.2, 3.0, 1.1, { bevel: 0.25, r: 0.4 })); c.color('#33414d').at(3.0, 0, 3.4, () => c.box(0.3, 1.8, 0, 0.5, { bevel: 0.08 })); c.color('#f2a03d').at(-2.4, 0, 0, () => c.box(3.0, 2.6, 3.05, 0.2, { bevel: 0.06 })); c.glow(true).color('#fff0b8').at(1.8, 0, 4.1, () => c.ball(0.25, 0.2, 8, 6)); c.glow(false);
}, 4);
prop('ferry-si', (c) => {
  c.color('#f27b35').prism(hull(16, 5.4).map(([x, y]) => [Math.max(-7.2, Math.min(7.2, x * 1.05)), y] as V2), 0, 2.2, { taper: 1.06, bevel: 0.25 }); c.box(13.4, 4.9, 2.1, 1.6, { bevel: 0.3, r: 1.2, win: [1.1, 1.3] }).box(12, 4.4, 3.6, 1.4, { bevel: 0.3, r: 1.2, win: [1.1, 1.2] }); for (const x of [-4.4, 4.4]) c.at(x, 0, 0, () => c.box(2.0, 2.4, 4.9, 1.1, { bevel: 0.25 })); c.color('#2f4a66').cyl(0.8, 4.9, 2.0, { seg: 14 }); c.color(C.white); for (const s of [-1, 1]) c.at(0, s * 2.45, 2.7, () => c.box(5, 0.2, 0, 0.7, { bevel: 0.05 })); c.glow(true).color('#fff0b8'); for (const x of [-4.4, 4.4]) c.at(x, 0, 6.0, () => c.ball(0.3, 0.2, 8, 6)); c.glow(false);
}, 4);
prop('plane', (c) => jet(c, '#d5473c'), 4);
prop('bird', (c) => {
  c.color('#fbf7ee').with(() => { c.at(0, 0, 0).rotY(90); c.lathe([[0, -1.3], [0.3, -1.0], [0.42, -0.2], [0.34, 0.6], [0.18, 1.1], [0, 1.2]], 8); });
  for (const s of [-1, 1]) { c.prism([[0.45, 0], [-0.45, 0], [-0.7, s * 1.5], [0.1, s * 1.6]], -0.05, 0.14, { bevel: 0.04 }); c.color('#8f979c').prism([[0.1, s * 1.55], [-0.7, s * 1.45], [-0.9, s * 2.5]], -0.05, 0.12, { bevel: 0.03 }); c.color('#fbf7ee'); } c.color('#f2a03d').at(1.2, 0, -0.05, () => c.box(0.35, 0.16, 0, 0.12, { bevel: 0.03 }));
}, 2);
const puffs = (...b: [number, number, number, number][]) => (c: Clay) => { c.color('#ffffff').melt(b, { cell: 0.46, blend: 0.75, floor: -0.7 }); };
prop('cloud-a', puffs([0, 0.2, 1.4, 2.9], [3.2, 0.3, 0.6, 2.2], [-3.1, 0.2, 0.7, 2.4], [1.5, -1.9, 0.3, 1.8], [-1.5, -1.8, 0.4, 1.9], [5.6, 0, -0.1, 1.4], [-5.7, 0.2, -0.1, 1.5], [1.6, 0.3, 3.0, 1.7], [-1.3, 0.5, 3.2, 1.5], [3.6, -1.6, -0.1, 1.2], [-3.9, -1.5, 0, 1.3], [0.3, 2.1, 0.5, 1.9]), 5);
prop('cloud-b', puffs([-1.7, 0.1, 1.1, 2.5], [1.7, 0.2, 1.6, 2.8], [4.4, -0.1, 0.4, 1.9], [-4.4, 0.2, 0.2, 1.8], [0.1, -1.9, 0.3, 1.7], [3.0, -1.7, 0.1, 1.4], [-2.8, -1.5, 0.1, 1.3], [6.3, 0.1, -0.2, 1.0], [2.6, 0.5, 3.2, 1.5], [-0.4, 0.4, 2.9, 1.4], [0.4, 1.9, 0.3, 1.8]), 5);
prop('halo', (c) => { c.glow(true).color('#ffffff', 1).tube(ngon(40, 5).map(([x, y]) => [x, y, 0.35] as V3), 0.35, 8, true); c.glow(false); }, 3);
// a car, one unit to the metre; the instance tint paints it
prop('car', (c) => {
  c.color('#2d3037'); for (const x of [-1.35, 1.35]) for (const s of [-1, 1]) c.at(x, s * 0.82, 0.36, () => c.with(() => { c.rotX(90); c.cyl(0.36, -0.14, 0.28, { seg: 10, bevel: 0.06 }); }));
  c.color(TINT, 1).box(4.4, 1.85, 0.28, 0.72, { bevel: 0.26, r: 0.5 });
  c.color('#2b3a46').at(-0.25, 0, 0, () => c.box(2.5, 1.62, 0.9, 0.58, { bevel: 0.24, r: 0.4 }));
  c.color(TINT, 1).at(-0.3, 0, 0, () => c.box(1.9, 1.5, 1.36, 0.22, { bevel: 0.14, r: 0.35 }));
  c.glow(true).color('#fff3c4'); for (const s of [-1, 1]) c.at(2.14, s * 0.6, 0.62, () => c.ball(0.17, 0, 8, 5)); c.color('#ff4a36'); for (const s of [-1, 1]) c.at(-2.14, s * 0.62, 0.66, () => c.ball(0.15, 0, 8, 5)); c.glow(false);
}, 2);
