// What is on in town: a stand with bunting, in the colour of its kind, and what stands on it. Both turn to the viewer, who sees them from the
// south and above. A thing keeps within 3 units of the middle and about 6 high, and fills that: far out it is some 30 px.
import { type Clay, ngon, type V2, type V3 } from '../clay.ts';
import { extra } from './extra.ts';

/** Kinds of event, and the colour of their stands. */
export const KINDS: Record<string, string> = {
  concert: '#7a4f8c', parade: '#e0662f', market: '#4f8f5a', fireworks: '#2f4a86', film: '#3f4a5c', food: '#d5473c', sport: '#2f7fb0', theater: '#a8324a', winter: '#5fa9c9', talk: '#b98a2e', art: '#3f9d95', holiday: '#c9364f', dance: '#d0578f', run: '#e8913c', animals: '#5b7fc0',
};
const C = { cream: '#fbf3e2', white: '#fffaf0', dark: '#38353f', ink: '#24232b', gold: '#f0bd4f', brass: '#d9a03c', red: '#d5473c', green: '#5fa052', teal: '#3f9d95', blue: '#3f78b5', pink: '#f08aa0', wood: '#a8703f', steel: '#b4c0c7', ice: '#dff1f7', skin: '#e0a37c' };
const arc = (n: number, f: (t: number, i: number) => V3): V3[] => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

extra('event-stand', (c) => {
  c.color('#ffffff', 1).lathe([[2.9, 0], [3.35, 0.1], [3.45, 0.34], [3.2, 0.5], [3.1, 0.6], [3.1, 1.1], [3.3, 1.2], [3.3, 1.38], [3.15, 1.46]], 30);
  c.color(C.cream).lathe([[3.16, 1.42], [3.1, 1.5], [0, 1.5]], 30);
  // bunting round the drum
  for (let i = 0; i < 15; i++) c.with(() => { c.color(i % 3 === 0 ? C.gold : i % 3 === 1 ? C.white : '#8fd0c8').rotZ(i * 24 + 6); c.at(0, -3.2, 0, () => c.slab([[-0.42, 1.18], [0, 0.52], [0.42, 1.18]], 0.1, { bevel: 0 })); });
});
extra('event-confetti', (c) => { c.rotX(38); c.color('#ffffff', 1).box(0.34, 0.22, 0, 0.05, { bevel: 0 }); });

// ---------------------------------------------------------------- one for each kind
extra('event-concert', (c) => {
  // a guitar leaning on its amplifier
  c.color(C.dark).at(-0.9, 0.9, 0, () => { c.box(3.4, 1.7, 0, 3.5, { bevel: 0.18, r: 0.2 }); c.color('#8f8a86').at(0, -0.84, 0, () => c.box(2.9, 0.12, 0.3, 2.2, { bevel: 0.05 })); c.color('#c9b06a').at(0, -0.86, 0, () => c.box(2.9, 0.12, 2.65, 0.45, { bevel: 0.04 })); c.color(C.ink); for (const x of [-1, -0.5, 0]) c.at(x, -0.94, 2.87, () => c.ball(0.13, 0, 6, 4)); c.glow(true).color('#ff6a4a').at(1.1, -0.94, 2.87, () => c.ball(0.13, 0, 6, 4)).glow(false); });
  c.with(() => {
    c.at(1.0, -0.6, 0.15).rotX(-13).rotY(14);
    const body: V2[] = [[-1.0, 0.2], [-0.5, 0], [0.5, 0], [1.0, 0.2], [1.25, 0.8], [1.1, 1.35], [0.75, 1.7], [0.85, 2.1], [0.8, 2.5], [0.4, 2.7], [-0.4, 2.7], [-0.8, 2.5], [-0.85, 2.1], [-0.75, 1.7], [-1.1, 1.35], [-1.25, 0.8]];
    c.color('#e2872f').slab(body, 0.6, { bevel: 0.14 });
    c.color('#5d2c1c').at(0, -0.3, 1.75).with(() => { c.rotX(90); c.cyl(0.42, 0, 0.06, { seg: 12, bevel: 0 }); });
    c.color('#4a2c20').at(0, -0.3, 0.75 - 1.75, () => c.box(0.95, 0.12, 0, 0.2, { bevel: 0.03 }));
    c.color('#7a4a32').at(0, -0.2, 0, () => { c.box(0.4, 0.26, 0, 4.0 - 1.0, { bevel: 0.05 }); c.color(C.cream); for (const z of [1.3, 1.8, 2.3]) c.at(0, -0.14, z, () => c.box(0.34, 0.05, 0, 0.09, { bevel: 0 })); c.color('#4a2c20').box(0.72, 0.28, 2.9, 0.8, { bevel: 0.08 }); });
  });
});
extra('event-parade', (c) => {
  // a marching drum, its sticks, and balloons
  c.color(C.red).cyl(1.75, 0.2, 1.9, { seg: 22, bevel: 0.05 }); c.color(C.gold).cyl(1.86, 0.1, 0.32, { seg: 22, bevel: 0.06 }).cyl(1.86, 1.85, 0.32, { seg: 22, bevel: 0.06 }); c.color(C.white).cyl(1.62, 2.05, 0.2, { seg: 22, bevel: 0.05 });
  c.color(C.white); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, b = a + 0.314, d = a + 0.628; c.tube([[Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0.42], [Math.cos(b) * 1.8, Math.sin(b) * 1.8, 1.85], [Math.cos(d) * 1.8, Math.sin(d) * 1.8, 0.42]], 0.055, 4); }
  c.color(C.wood).tube([[-1.7, -0.9, 2.55], [0.5, 0.3, 2.42]], 0.1, 5).tube([[1.7, -0.9, 2.55], [-0.4, 0.4, 2.42]], 0.1, 5); c.at(0.5, 0.3, 2.42, () => c.ball(0.2, 0, 7, 5)); c.at(-0.4, 0.4, 2.42, () => c.ball(0.2, 0, 7, 5));
  for (const [x, y, z, col] of [[-1.3, 1.6, 5.2, C.gold], [0.15, 1.9, 5.9, C.teal], [1.5, 1.5, 5.1, C.pink]] as const) { c.color(C.dark).tube([[x * 0.3, 1.75, 1.2], [x * 0.8, 1.85, 3], [x, y, z - 0.9]], 0.035, 4); c.color(col).at(x, y, 0, () => { c.lathe([[0.08, z - 1.05], [0.5, z - 0.62], [0.82, z], [0.72, z + 0.5], [0.4, z + 0.8], [0, z + 0.9]], 14); }); }
});
extra('event-market', (c) => {
  // a stall under a striped roof
  c.color(C.wood).at(0, -0.3, 0, () => { c.box(4.6, 1.7, 0, 1.6, { bevel: 0.08 }); }); c.color('#c08a55').at(0, -0.3, 0, () => c.box(5.0, 2.1, 1.55, 0.22, { bevel: 0.07 }));
  c.color(C.white); for (const x of [-2.3, 2.3]) for (const y of [-1.1, 1.3]) c.at(x, y, 0, () => c.box(0.17, 0.17, 0, 4.0, { bevel: 0 }));
  for (let i = 0; i < 7; i++) { c.color(i % 2 ? C.white : C.red).at(-2.22 + i * 0.74, 0.1, 0, () => c.with(() => { c.rotZ(90); c.slab([[-1.9, 3.7], [1.5, 4.7], [1.5, 4.95], [-1.9, 3.95]], 0.74, { bevel: 0 }); })); c.at(-2.22 + i * 0.74, -1.78, 3.42, () => c.box(0.74, 0.12, 0, 0.42, { bevel: 0 })); }
  for (const [x, col, n] of [[-1.55, '#e8913c', 1], [0, C.red, 2], [1.55, '#8fbf4f', 3]] as const) { c.color('#8a5a34').at(x, -0.75, 1.75, () => c.box(1.35, 1.0, 0, 0.28, { bevel: 0.04 })); c.color(col); for (let k = 0; k < 6; k++) c.at(x - 0.42 + (k % 3) * 0.42, -0.98 + Math.floor(k / 3) * 0.44, 2.08 + (k === 4 ? 0.12 : 0), () => c.ball(0.25, 0, 7, 5)); void n; }
});
const burst = (c: Clay, x: number, y: number, z: number, r: number, cols: string[], n = 11) => c.at(x, y, z, () => {
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, d: V3 = [Math.cos(a) * r, -0.25 * r * Math.sin(a * 2), Math.sin(a) * r]; c.color(cols[i % cols.length]).tube([[d[0] * 0.3, d[1] * 0.3, d[2] * 0.3], d], 0.09 * Math.min(1.4, r), 4); c.at(d[0], d[1], d[2], () => c.ball(0.15 * Math.min(1.4, r) + 0.04, 0, 6, 4)); }
  c.color(C.white).ball(r * 0.17, 0, 8, 6);
});
extra('event-fireworks', (c) => {
  c.glow(true); burst(c, 0.5, 0.3, 4.4, 2.1, ['#ffd45c', '#ff8a5c'], 13); burst(c, -1.9, 0.0, 2.5, 1.15, ['#7fe0d6', '#fff3c9'], 9); burst(c, 2.2, -0.6, 1.9, 0.9, ['#ff9ec0', '#fff3c9'], 9); c.glow(false);
  c.with(() => { c.at(-0.4, -1.2, 0).rotY(-12); c.color(C.wood).at(0.28, 0.1, 0, () => c.box(0.14, 0.14, 0, 2.0, { bevel: 0 })); c.color(C.red).cyl(0.42, 0.7, 1.5, { seg: 12, bevel: 0.03 }); c.color(C.white).cyl(0.45, 1.2, 0.3, { seg: 12, bevel: 0.02 }); c.color(C.gold).cone(0.58, 2.15, 0.9, 12); });
});
extra('event-film', (c) => {
  // a clapperboard in front of a reel
  c.color('#c6ced2').at(0.9, 1.0, 2.95, () => c.with(() => { c.rotX(80); c.prism(ngon(26, 2.05), -0.25, 0.5, { bevel: 0.1, holes: [0, 1, 2, 3, 4].map((i) => ngon(9, 0.5).map(([x, y]) => [x + Math.cos(i * 1.2566 + 0.31) * 1.22, y + Math.sin(i * 1.2566 + 0.31) * 1.22] as V2)) }); c.color(C.dark).cyl(0.3, 0.2, 0.14, { seg: 10, bevel: 0.03 }).prism(ngon(26, 1.85), -0.1, 0.2, { bevel: 0 }); }));
  c.with(() => { c.at(-0.5, -0.7, 0.1).rotX(-10); c.color(C.dark).at(0, 0, 0, () => c.box(4.2, 0.35, 0, 2.6, { bevel: 0.08 })); c.color(C.white); for (const z of [0.55, 1.15]) c.at(0, -0.19, z, () => c.box(3.6, 0.05, 0, 0.09, { bevel: 0 })); for (const x of [-0.6, 0.7]) c.at(x, -0.19, 0.55, () => c.box(0.08, 0.05, 0, 0.65, { bevel: 0 }));
    const bar = (z: number) => { c.color(C.ink).box(4.2, 0.4, z, 0.55, { bevel: 0.05 }); c.color(C.white); for (let i = 0; i < 4; i++) c.at(-1.5 + i * 1.05, -0.2, 0, () => c.slab([[-0.25, z + 0.04], [0.15, z + 0.04], [0.4, z + 0.5], [0, z + 0.5]], 0.08, { bevel: 0 })); };
    c.at(0, 0, 1.95, () => bar(0)); c.at(-2.0, 0, 2.55, () => c.with(() => { c.rotY(-19); c.at(2.0, 0, 0); bar(0); })); });
});
extra('event-food', (c) => {
  // a steaming pot
  c.color(C.red).lathe([[1.7, 0.25], [2.15, 0.4], [2.35, 1.2], [2.35, 2.5], [2.45, 2.6], [2.45, 2.8], [2.2, 2.8], [2.1, 2.4]], 24); c.color('#f0b04a').cyl(2.15, 2.2, 0.35, { seg: 20, bevel: 0.08 });
  c.color('#8e2f28'); for (const s of [-1, 1]) c.tube([[s * 2.3, -0.5, 2.1], [s * 2.95, -0.4, 2.15], [s * 2.95, 0.4, 2.15], [s * 2.3, 0.5, 2.1]], 0.17, 6);
  c.color(C.green).blob(-0.8, -0.6, 2.6, 0.42, { squash: 0.6 }).blob(1.1, 0.4, 2.6, 0.36, { squash: 0.6, seed: 4 }); c.color('#e8703a').blob(0.4, -0.9, 2.6, 0.45, { squash: 0.6, seed: 7 }).blob(-0.3, 0.7, 2.6, 0.5, { squash: 0.6, seed: 2 });
  c.color(C.wood).tube([[0.5, 0.2, 2.4], [1.8, 1.0, 5.0]], 0.15, 6); c.at(1.88, 1.05, 5.15, () => c.ball(0.3, 0, 8, 6));
  c.color('#ffffff'); for (const [x, y, k] of [[-0.9, 0.4, 0], [0.1, 0.9, 1.4]]) c.tube(arc(8, (t) => [x + Math.sin(t * 6 + k) * 0.28, y, 3.1 + t * 2.4]), 0.16, 6);
});
extra('event-sport', (c) => {
  // a cup with a ball at its foot
  c.color('#7a4a32').box(2.2, 1.8, 0, 0.75, { bevel: 0.1 }); c.color(C.gold).at(0, -0.92, 0.2, () => c.box(1.3, 0.08, 0, 0.35, { bevel: 0 }));
  c.color(C.gold).lathe([[0.9, 0.7], [0.75, 0.95], [0.3, 1.2], [0.28, 1.9], [0.55, 2.15], [1.35, 2.8], [1.6, 3.8], [1.62, 4.7], [1.72, 4.85], [1.5, 4.85], [1.4, 3.9], [0, 3.2]], 24);
  for (const s of [-1, 1]) c.tube(arc(8, (t) => { const a = -1.35 + t * 2.7; return [s * (1.45 + Math.cos(a) * 0.85), 0, 3.75 + Math.sin(a) * 0.8]; }), 0.16, 6);
  c.color('#e07a2f').at(1.75, -1.35, 0, () => c.ball(1.05, 1.05, 16, 10)); c.color(C.ink).at(1.75, -1.35, 1.05, () => { c.tube(arc(16, (t) => [Math.cos(t * 6.283) * 1.06, Math.sin(t * 6.283) * 1.06, 0]).slice(0, 16), 0.035, 4, true); c.tube(arc(16, (t) => [Math.cos(t * 6.283) * 1.06, 0, Math.sin(t * 6.283) * 1.06]).slice(0, 16), 0.035, 4, true); c.tube(arc(16, (t) => [0, Math.cos(t * 6.283) * 1.06, Math.sin(t * 6.283) * 1.06]).slice(0, 16), 0.035, 4, true); });
});
const face = (c: Clay, col: string, up: number) => {
  c.color(col).with(() => { c.scale(1, 0.62, 1); c.lathe([[0, -1.75], [0.75, -1.45], [1.3, -0.6], [1.45, 0.4], [1.25, 1.2], [0.7, 1.55], [0, 1.65]], 20); });
  c.color(C.ink); for (const s of [-1, 1]) c.tube(arc(5, (t) => { const x = s * (0.3 + t * 0.6); return [x, -0.86 + (x * x) * 0.16, 0.45 + Math.sin(t * 3.14) * 0.22 * up]; }), 0.13, 5);
  c.tube(arc(8, (t) => { const x = -0.72 + t * 1.44; return [x, -0.84 + x * x * 0.18, -0.55 + (up > 0 ? -1 : 1) * (0.5 - x * x) * 0.62]; }), 0.16, 6);
  c.color('#e58b86'); for (const s of [-1, 1]) c.at(s * 0.98, -0.62, -0.1, () => c.ball(0.2, 0, 7, 5));
};
extra('event-theater', (c) => {
  // the two masks, before a bit of curtain
  c.color('#a8324a'); for (let i = 0; i < 9; i++) c.at(-2.4 + i * 0.6, 1.4 + (i % 2) * 0.12, 0, () => c.cyl(0.36, 0, 4.9 - Math.abs(4 - i) * 0.12, { seg: 8, bevel: 0.1 })); c.color(C.gold).at(0, 1.35, 4.75, () => c.box(5.7, 0.8, 0, 0.45, { bevel: 0.12 }));
  c.at(1.15, 0.1, 2.0, () => c.with(() => { c.rotZ(10).rotY(10); face(c, '#8fc3d6', -1); })); c.at(-1.0, -0.8, 2.35, () => c.with(() => { c.rotZ(-8).rotY(-10); face(c, '#ffe2a0', 1); }));
});
extra('event-winter', (c) => {
  // a skate on the ice
  c.color(C.ice).cyl(2.75, 0, 0.3, { seg: 28, bevel: 0.1 }); c.color(C.white).tube(arc(14, (t) => [-2.0 + t * 3.6, -1.9 + Math.sin(t * 5) * 0.35, 0.3]), 0.06, 4);
  c.at(0.1, 0.2, 0.3, () => {
    c.color(C.steel).slab([[-2.2, 0], [1.9, 0], [2.4, 0.4], [2.2, 0.5], [1.8, 0.22], [-2.2, 0.22]], 0.16, { bevel: 0 }); for (const x of [-1.4, 1.1]) c.at(x, 0, 0.15, () => c.box(0.55, 0.3, 0, 0.6, { bevel: 0.04 }));
    c.color(C.dark).slab([[-2.0, 0.68], [2.1, 0.68], [2.1, 0.95], [-2.0, 0.95]], 1.15, { bevel: 0.08 });
    c.color('#fffdf7').slab([[-1.9, 0.92], [2.0, 0.92], [2.15, 1.35], [1.75, 1.85], [0.55, 2.35], [0.35, 4.3], [-1.75, 4.5], [-1.65, 2.6], [-2.0, 1.7]], 1.35, { bevel: 0.3 });
    c.color('#e9eef2').at(-0.7, 0, 4.2, () => c.blob(0, 0, 0.15, 1.05, { squash: 0.42, lump: 0.16 }));
    c.color(C.red); for (const [x, z] of [[1.0, 2.25], [0.72, 2.75], [0.58, 3.25], [0.5, 3.75]]) c.tube([[x, -0.5, z], [x + 0.12, 0, z + 0.06], [x, 0.5, z]], 0.09, 5); c.tube([[1.1, -0.55, 2.2], [1.7, -0.95, 1.6]], 0.08, 5).tube([[1.1, -0.55, 2.2], [0.9, -1.0, 1.4]], 0.08, 5);
  });
});
extra('event-talk', (c) => {
  // a lectern and what is said there
  c.color('#9a6238').slab([[-1.0, 0], [1.0, 0], [0.8, 2.7], [-0.8, 2.7]], 1.1, { bevel: 0.08 }); c.color('#b87a48').at(0, 0, 2.65, () => c.with(() => { c.rotX(24); c.box(2.5, 1.7, 0, 0.22, { bevel: 0.07 }); c.color(C.white).at(0, 0, 0.2, () => c.box(1.7, 1.2, 0, 0.08, { bevel: 0.02 })); }));
  c.color(C.dark).tube([[0.75, 0.6, 2.9], [0.8, 0.4, 3.6], [0.6, -0.1, 3.9]], 0.06, 5); c.at(0.55, -0.2, 3.92, () => c.ball(0.2, 0, 8, 6));
  c.color(C.white).at(-0.9, 1.3, 0, () => c.slab([[-1.7, 4.2], [0.5, 4.2], [1.1, 3.5], [1.2, 4.2], [1.9, 4.3], [2.2, 4.7], [2.2, 5.9], [1.8, 6.3], [-1.6, 6.3], [-2.0, 5.9], [-2.0, 4.6]], 0.5, { bevel: 0.14 })); c.color(C.teal); for (const [z, w] of [[5.65, 2.9], [5.15, 3.2], [4.65, 1.9]]) c.at(-0.8 - (3.2 - w) / 2, 1.02, z, () => c.box(w, 0.08, 0, 0.2, { bevel: 0.03 }));
});
extra('event-art', (c) => {
  // an easel
  c.color(C.wood).tube([[-1.7, -0.7, 0], [-0.2, 0.3, 5.4]], 0.16, 5).tube([[1.7, -0.7, 0], [0.2, 0.3, 5.4]], 0.16, 5).tube([[0, 2.0, 0], [0, 0.4, 5.2]], 0.16, 5);
  c.with(() => { c.at(0, -0.65, 1.15).rotX(-11); c.color(C.wood).at(0, -0.1, 0, () => c.box(3.4, 0.6, -0.2, 0.2, { bevel: 0.04 })); c.color(C.white).box(4.2, 0.28, 0, 3.2, { bevel: 0.05 }); c.color('#7cc0d8').at(0, -0.15, 0.2, () => c.box(3.8, 0.06, 1.2, 1.6, { bevel: 0 })); c.color('#6fae4e').at(0, -0.15, 0, () => c.slab([[-1.9, 0.2], [1.9, 0.2], [1.9, 1.7], [0.8, 1.3], [-0.6, 2.0], [-1.9, 1.4]], 0.12, { bevel: 0 })); c.color('#f0bd4f').at(1.0, -0.2, 2.35, () => c.with(() => { c.rotX(90); c.cyl(0.36, 0, 0.08, { seg: 12, bevel: 0 }); })); });
  c.color('#c08a55').at(-1.9, -1.75, 0, () => { c.cyl(0.95, 0.05, 0.22, { seg: 16, bevel: 0.06 }); for (const [i, col] of [C.red, C.gold, C.blue, C.white].entries()) c.color(col).at(Math.cos(i * 1.3) * 0.55, Math.sin(i * 1.3) * 0.55, 0.28, () => c.ball(0.2, 0, 7, 4, 0.6)); });
});
extra('event-holiday', (c) => {
  // a wrapped present with a big bow
  c.color(C.red).box(3.8, 3.4, 0, 2.7, { bevel: 0.15 }); c.color('#e2574a').box(4.15, 3.75, 2.5, 0.7, { bevel: 0.15 }); c.color(C.gold).box(0.75, 3.82, 0, 3.26, { bevel: 0.06 }).box(4.22, 0.75, 0, 3.26, { bevel: 0.06 });
  for (const s of [-1, 1]) c.tube(arc(10, (t) => { const a = t * 6.283; return [s * (1.0 - Math.cos(a) * 1.0), -Math.sin(a) * 0.25, 3.9 + Math.sin(a) * 0.62 + (1 - Math.cos(a)) * 0.22]; }), 0.24, 6); c.at(0, 0, 3.75, () => c.ball(0.5, 0, 10, 7)); for (const s of [-1, 1]) c.tube([[0, -0.2, 3.6], [s * 0.7, -1.0, 3.4], [s * 1.0, -1.7, 3.3]], 0.2, 6);
});
extra('event-dance', (c) => {
  // two pointe shoes, crossed, and their ribbons
  const shoe = (s: number) => c.with(() => { c.at(s * 0.75, 0, 0.1).rotY(s * -11); c.color('#f3a3b8').with(() => { c.scale(1, 0.8, 1); c.lathe([[0.38, 0], [0.62, 0.3], [0.78, 1.1], [0.72, 2.2], [0.66, 2.9], [0.5, 2.9], [0.45, 2.5]], 16); }); c.color(C.skin).cyl(0.42, 2.3, 2.7, { seg: 12, bevel: 0.05 }); c.color('#e07f9a'); for (const k of [0, 1]) c.tube(arc(12, (t) => [Math.cos(t * 6.283 + k * 3.14) * 0.5, Math.sin(t * 6.283 + k * 3.14) * 0.5, 2.7 + t * 1.6]), 0.1, 5); });
  shoe(-1); shoe(1);
  c.color('#fbd7e0').at(0, 0, 4.9, () => { for (let i = 0; i < 14; i++) c.with(() => { c.rotZ(i * 25.7); c.rotX(14 + (i % 2) * 9); c.at(0, 1.3, 0, () => c.box(1.0, 2.3, 0, 0.12, { bevel: 0 })); }); c.color('#d0578f').cyl(0.95, -0.1, 0.9, { seg: 14, bevel: 0.2 }); });
});
extra('event-run', (c) => {
  // a running shoe breaking the tape
  c.at(0, 0, 0.5, () => c.with(() => { c.rotY(-10);
    c.color(C.white).slab([[-2.5, 0.1], [2.0, 0], [2.8, 0.45], [2.7, 0.75], [-2.6, 0.85]], 1.75, { bevel: 0.18 }); c.color('#e8913c').slab([[-2.4, 0.8], [2.6, 0.7], [2.3, 1.35], [1.1, 1.75], [0.1, 2.7], [-0.6, 2.75], [-1.7, 2.45], [-2.2, 3.0], [-2.6, 2.8]], 1.45, { bevel: 0.3 }); c.color(C.blue).at(0, -0.74, 0, () => c.slab([[-1.9, 1.0], [-0.6, 1.0], [0.9, 1.7], [0.5, 1.95], [-0.9, 1.4], [-1.7, 1.5]], 0.12, { bevel: 0 })); c.color(C.white); for (const [x, z] of [[1.0, 1.85], [0.65, 2.2], [0.3, 2.55]]) c.tube([[x, -0.5, z], [x + 0.1, 0, z + 0.12], [x, 0.5, z]], 0.09, 5); }));
  c.color(C.red).tube(arc(12, (t) => [2.6 - Math.sin(t * 3.14) * 0.15, -2.2 + t * 4.4, 2.1 + Math.sin(t * 9) * 0.22]), 0.12, 5); for (const y of [-2.2, 2.2]) c.color(C.white).at(2.1, y, 0, () => c.cyl(0.13, 0, 2.9, { seg: 7, bevel: 0 }));
});
extra('event-animals', (c) => {
  // a bird on a perch, and somebody's field glasses
  c.color(C.wood).tube([[-2.4, 0.7, 0], [-2.2, 0.7, 2.2], [0.2, 0.6, 2.6], [2.3, 0.4, 3.2]], 0.24, 6).tube([[0.8, 0.55, 2.8], [1.5, 0.6, 3.9]], 0.13, 5); c.color(C.green).blob(1.6, 0.6, 4.1, 0.55, { squash: 0.7 }).blob(2.4, 0.4, 3.5, 0.5, { squash: 0.7, seed: 3 });
  c.at(-0.6, 0.5, 2.6, () => { c.color('#d5473c').blob(0, 0, 1.15, 1.0, { lump: 0.02, seg: 14 }).blob(0.1, -0.35, 2.2, 0.68, { lump: 0.02, seg: 12 }); c.with(() => { c.at(0.12, -0.2, 2.6); c.cone(0.42, 0, 0.9, 8); }); c.color(C.ink).blob(0.1, -0.85, 2.15, 0.32, { lump: 0, seg: 8 }); c.color('#f0903c').with(() => { c.at(0.1, -1.0, 2.1).rotX(100); c.cone(0.24, 0, 0.55, 8); }); c.color(C.white); for (const s of [-1, 1]) c.at(0.1 + s * 0.3, -0.92, 2.42, () => c.ball(0.11, 0, 6, 4)); c.color('#a8322a').with(() => { c.at(-0.5, 0.7, 0.6).rotX(-28).rotY(-14); c.box(0.6, 0.25, -1.4, 1.8, { bevel: 0.06 }); }); });
  c.color(C.dark); for (const s of [-1, 1]) c.with(() => { c.at(1.2 + s * 0.48, -1.5, 0.55).rotX(82); c.cyl(0.5, -0.6, 1.1, { seg: 12, bevel: 0.05 }).cyl(0.34, 0.4, 0.7, { seg: 10, bevel: 0.05 }); }); c.at(1.2, -1.5, 0.5, () => c.box(0.6, 0.4, 0, 0.3, { bevel: 0.05 }));
});
