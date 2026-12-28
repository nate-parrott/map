// What is on in town: a stand with bunting, in the colour of its kind, and what stands on it. Both turn to the viewer, who sees them from the
// south and above. A thing keeps within 3 units of the middle and about 6 high, and fills that: far out it is some 30 px.
import { type Clay, ngon, type V2, type V3 } from '../clay.ts';
import { extra } from './extra.ts';

/** Kinds of event, and the colour of their stands. */
export const KINDS: Record<string, string> = {
  concert: '#7a4f8c', parade: '#e0662f', market: '#4f8f5a', fireworks: '#2f4a86', film: '#3f4a5c', food: '#d5473c', sport: '#2f7fb0', theater: '#a8324a', winter: '#5fa9c9', talk: '#b98a2e', art: '#3f9d95', holiday: '#c9364f', dance: '#d0578f', run: '#e8913c', walk: '#5b8a4a', animals: '#5b7fc0',
};
const C = { cream: '#fbf3e2', white: '#fffaf0', dark: '#38353f', ink: '#24232b', gold: '#f0bd4f', brass: '#d9a03c', red: '#d5473c', green: '#5fa052', teal: '#3f9d95', blue: '#3f78b5', pink: '#f08aa0', wood: '#a8703f', steel: '#b4c0c7', ice: '#dff1f7', skin: '#e0a37c' };
const arc = (n: number, f: (t: number, i: number) => V3): V3[] => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

extra('event-stand', (c) => {
  c.color('#ffffff', 1).lathe([[3.0, 0], [3.4, 0.1], [3.5, 0.34], [3.25, 0.5], [3.15, 0.6], [3.15, 1.05], [3.42, 1.2], [3.46, 1.42], [3.3, 1.54], [2.82, 1.5]], 30);
  c.color(C.cream).lathe([[2.84, 1.44], [2.8, 1.5], [0, 1.5]], 26);
  // bunting round the drum
  for (let i = 0; i < 15; i++) c.with(() => { c.color(i % 3 === 0 ? C.gold : i % 3 === 1 ? C.white : '#8fd0c8').rotZ(i * 24 + 6); c.at(0, -3.27, 0, () => c.slab([[-0.42, 1.18], [0, 0.52], [0.42, 1.18]], 0.1, { bevel: 0 })); });
});
// bulbs along the rim, for the day itself
extra('event-lights', (c) => { c.glow(true); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; c.color(i % 2 ? '#ffe9a8' : '#ffc94f').at(Math.cos(a) * 3.42, Math.sin(a) * 3.42, 1.72, () => c.ball(0.34, 0, 8, 6)); } c.glow(false); });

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
  c.with(() => { c.at(-0.4, -1.2, 0).rotY(-12); c.color(C.wood).at(0.28, 0.1, 0, () => c.box(0.14, 0.14, 0, 2.0, { bevel: 0 })); c.color(C.red).cyl(0.42, 0.7, 1.5, { seg: 12, bevel: 0.03 }); c.color(C.white).cyl(0.47, 1.2, 0.3, { seg: 12, bevel: 0.02 }); c.color(C.gold).cone(0.58, 2.15, 0.9, 12); });
});
extra('event-film', (c) => {
  // a clapperboard in front of a reel
  c.color('#c6ced2').at(0.9, 1.0, 2.95, () => c.with(() => { c.rotX(80); c.prism(ngon(26, 2.05), -0.25, 0.5, { bevel: 0.1, holes: [0, 1, 2, 3, 4].map((i) => ngon(9, 0.5).map(([x, y]) => [x + Math.cos(i * 1.2566 + 0.31) * 1.22, y + Math.sin(i * 1.2566 + 0.31) * 1.22] as V2)) }); c.color(C.dark).cyl(0.3, 0.2, 0.14, { seg: 10, bevel: 0.03 }).prism(ngon(26, 1.85), -0.1, 0.2, { bevel: 0 }); }));
  c.with(() => { c.at(-0.5, -0.7, 0.1).rotX(-10); c.color(C.dark).at(0, 0, 0, () => c.box(4.2, 0.35, 0, 2.6, { bevel: 0.08 })); c.color(C.white); for (const z of [0.55, 1.15]) c.at(0, -0.19, z, () => c.box(3.6, 0.05, 0, 0.09, { bevel: 0 })); for (const x of [-0.6, 0.7]) c.at(x, -0.19, 0.55, () => c.box(0.08, 0.05, 0, 0.65, { bevel: 0 }));
    const bar = (z: number) => { c.color(C.ink).box(4.3, 0.44, z, 0.55, { bevel: 0.05 }); c.color(C.white); for (let i = 0; i < 4; i++) c.at(-1.5 + i * 1.05, -0.23, 0, () => c.slab([[-0.25, z + 0.04], [0.15, z + 0.04], [0.4, z + 0.5], [0, z + 0.5]], 0.08, { bevel: 0 })); };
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
  c.with(() => { c.at(0, -0.65, 1.15).rotX(-11); c.color(C.wood).at(0, -0.1, 0, () => c.box(3.4, 0.6, -0.2, 0.2, { bevel: 0.04 })); c.color(C.white).box(4.2, 0.28, 0, 3.2, { bevel: 0.05 }); c.color('#7cc0d8').at(0, -0.15, 0.2, () => c.box(3.8, 0.06, 1.2, 1.6, { bevel: 0 })); c.color('#6fae4e').at(0, -0.15, 0, () => c.slab([[-1.9, 0.2], [1.9, 0.2], [1.9, 1.7], [0.8, 1.3], [-0.6, 2.0], [-1.9, 1.4]], 0.17, { bevel: 0 })); c.color('#f0bd4f').at(1.0, -0.2, 2.35, () => c.with(() => { c.rotX(90); c.cyl(0.36, 0, 0.08, { seg: 12, bevel: 0 }); })); });
  c.color('#c08a55').at(-1.9, -1.75, 0, () => { c.cyl(0.95, 0.05, 0.22, { seg: 16, bevel: 0.06 }); for (const [i, col] of [C.red, C.gold, C.blue, C.white].entries()) c.color(col).at(Math.cos(i * 1.3) * 0.55, Math.sin(i * 1.3) * 0.55, 0.28, () => c.ball(0.2, 0, 7, 4, 0.6)); });
});
extra('event-holiday', (c) => {
  // a wrapped present with a big bow
  c.color(C.red).box(3.8, 3.4, 0, 2.7, { bevel: 0.15 }); c.color('#e2574a').box(4.15, 3.75, 2.5, 0.7, { bevel: 0.15 }); c.color(C.gold).box(0.75, 3.82, 0, 3.26, { bevel: 0.06 }).box(4.22, 0.75, 0, 3.26, { bevel: 0.06 });
  for (const s of [-1, 1]) c.tube(arc(10, (t) => { const a = t * 6.283; return [s * (1.0 - Math.cos(a) * 1.0), -Math.sin(a) * 0.25, 3.9 + Math.sin(a) * 0.62 + (1 - Math.cos(a)) * 0.22]; }), 0.24, 6); c.at(0, 0, 3.75, () => c.ball(0.5, 0, 10, 7)); for (const s of [-1, 1]) c.tube([[0, -0.2, 3.6], [s * 0.7, -1.0, 3.4], [s * 1.0, -1.7, 3.3]], 0.2, 6);
});
extra('event-dance', (c) => {
  // a dancer on her toes, arms over her head
  c.color('#f7c9b4'); c.tube([[0.12, 0.05, 1.0], [0.1, 0.05, 2.6]], 0.2, 7).tube([[-0.1, 0, 2.6], [-1.15, 0.1, 2.0], [-0.12, -0.05, 1.45]], 0.19, 7);
  c.color('#e8638f').at(0.12, 0.05, 0, () => c.lathe([[0.1, 0], [0.17, 0.2], [0.24, 0.75], [0.22, 1.1]], 8)); c.tube([[-0.35, -0.02, 1.58], [0.08, -0.12, 1.3]], 0.16, 6);
  for (const [z, r, col] of [[2.6, 2.05, '#fbd7e0'], [2.78, 1.75, '#f6a9c2'], [2.94, 1.3, '#fbd7e0']] as const) c.color(col).at(0, 0, z, () => c.lathe([[0, 0], [r * 0.6, 0.03], [r, -0.12], [r, 0], [r * 0.5, 0.2], [0, 0.24]], 18));
  c.color('#e8638f').at(0, 0, 0, () => c.lathe([[0.42, 2.95], [0.36, 3.3], [0.5, 3.85], [0.42, 4.1], [0, 4.15]], 12)); c.color('#f7c9b4').tube([[0, 0, 4.0], [0, 0, 4.5]], 0.15, 6).tube([[0.4, 0, 3.95], [1.15, -0.1, 4.6], [0.95, -0.1, 5.5], [0.2, -0.1, 5.95]], 0.14, 6).tube([[-0.4, 0, 3.95], [-1.15, -0.1, 4.6], [-0.95, -0.1, 5.5], [-0.2, -0.1, 5.95]], 0.14, 6);
  c.at(0, -0.02, 4.8, () => c.ball(0.48, 0, 11, 8)); c.color('#4a2c20').at(0, 0.09, 4.9, () => c.ball(0.49, 0, 11, 8)); c.at(0, 0.22, 5.42, () => c.ball(0.22, 0, 7, 5)); c.color(C.ink); for (const s of [-1, 1]) c.at(s * 0.17, -0.46, 4.78, () => c.ball(0.06, 0, 5, 3)); c.color('#e58b86').at(0, -0.48, 4.6, () => c.ball(0.08, 0, 5, 3));
});
extra('event-run', (c) => {
  // a running shoe breaking the tape
  c.rotZ(-38);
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

// ---------------------------------------------------------------- made for one event
/** Digits as bent tubes, standing in the xz plane; 1 wide by 1.7 high. */
const DIGIT: Record<string, [number, number][]> = { '0': [[0.15, 0], [0, 0.3], [0, 1.4], [0.15, 1.7], [0.85, 1.7], [1, 1.4], [1, 0.3], [0.85, 0], [0.15, 0]], '2': [[0, 1.3], [0.2, 1.7], [0.8, 1.7], [1, 1.35], [0.9, 0.95], [0, 0], [1, 0]], '7': [[0, 1.7], [1, 1.7], [0.4, 0]] };
extra('event-nye-ball', (c) => {
  // the ball on its pole, over the year in lights
  c.color(C.dark).box(5.0, 1.5, 0, 0.5, { bevel: 0.1 }); c.color(C.steel).at(0, 0.5, 0, () => c.cyl(0.2, 0.3, 6.6, { seg: 10, bevel: 0.05 }));
  c.color(C.ink).at(0, 0.1, 0.45, () => c.box(4.9, 0.3, 0, 1.75, { bevel: 0.08 }));
  c.glow(true).color('#fff1b8'); for (const [i, d] of [...'2027'].entries()) c.at(-2.1 + i * 1.13, -0.15, 0.62, () => c.tube(DIGIT[d].map(([x, z]): V3 => [x * 0.78, 0, z * 0.8]), 0.13, 5)); c.glow(false);
  // (triangles of crystal, in the colours it plays through)
  const R = 1.7, at = (u: number, v: number): V3 => [Math.cos(u) * Math.cos(v) * R, Math.sin(u) * Math.cos(v) * R, Math.sin(v) * R];
  c.at(0, 0.5, 4.75, () => {
    c.color('#cfe6f5').ball(R * 0.95, 0, 14, 9); c.glow(true);
    const cols = ['#ffffff', '#9fd8ff', '#ff9ed0', '#ffe08a', '#a9f0dc'];
    for (let j = -3; j <= 3; j++) { const v = j * 0.4, n = Math.max(5, Math.round(12 * Math.cos(v))); for (let i = 0; i < n; i++) { const u = ((i + (j & 1) / 2) / n) * 6.283, p = at(u, v); c.color(cols[(i * 2 + (j + 3) * 3) % 5]).at(p[0] * 0.97, p[1] * 0.97, p[2] * 0.97, () => c.ball(0.27, 0, 5, 3)); } }
    c.glow(false);
  });
  c.color(C.gold).at(0, 0.5, 6.35, () => c.cyl(0.32, 0, 0.3, { seg: 10, bevel: 0.05 }));
});
extra('event-polar-bear-swimmer', (c) => {
  // a polar bear in swim trunks, arms up, up to the shins in the Atlantic
  c.color('#4f9fc4').cyl(2.75, 0, 0.35, { seg: 26, bevel: 0.12 }); c.color(C.white); for (const [x, y, r] of [[-0.75, 0, 0.85], [0.75, 0, 0.85]]) c.tube(arc(12, (t) => [x + Math.cos(t * 6.283) * r, y + Math.sin(t * 6.283) * r * 0.8, 0.38]).slice(0, 12), 0.1, 4, true);
  const fur = '#fbf6ea'; c.color(fur);
  for (const s of [-1, 1]) c.at(s * 0.72, 0, 0.2, () => c.lathe([[0.62, 0], [0.68, 0.6], [0.72, 1.4]], 12));
  c.at(0, 0.05, 0, () => c.with(() => { c.scale(1, 0.85, 1); c.lathe([[0, 1.1], [1.25, 1.2], [1.55, 1.9], [1.5, 2.8], [1.15, 3.7], [0.75, 4.2], [0, 4.3]], 18); }));
  for (const s of [-1, 1]) { c.tube([[s * 0.95, 0, 3.5], [s * 1.85, -0.2, 3.9], [s * 2.2, -0.3, 5.0]], 0.42, 8); c.at(s * 2.22, -0.32, 5.1, () => c.ball(0.5, 0, 9, 6)); }
  // trunks
  c.color('#e8703a').at(0, 0.05, 0, () => c.with(() => { c.scale(1, 0.87, 1); c.lathe([[1.2, 1.12], [1.5, 1.4], [1.62, 1.9], [1.6, 2.3], [1.4, 2.3]], 18); })); for (const s of [-1, 1]) c.at(s * 0.74, 0, 0.85, () => c.lathe([[0.84, 0], [0.86, 0.1], [0.9, 0.8]], 12));
  c.color(C.white).at(0, 0.05, 2.2, () => c.with(() => { c.scale(1, 0.87, 1); c.lathe([[1.63, 0], [1.66, 0.1], [1.63, 0.24]], 18); })); c.tube([[0, -1.42, 2.3], [-0.3, -1.6, 1.8]], 0.07, 4).tube([[0, -1.42, 2.3], [0.3, -1.6, 1.75]], 0.07, 4);
  c.color(C.gold); for (const [x, y, z] of [[-1.0, -1.13, 1.75], [0.95, -1.17, 1.7], [-0.45, -1.36, 1.35], [0.6, -1.32, 2.0]]) c.at(x, y, z, () => c.ball(0.17, 0, 6, 4));
  // head
  c.color(fur).at(0, -0.15, 4.75, () => { c.blob(0, 0, 0, 0.98, { lump: 0.01, seg: 14 }); for (const s of [-1, 1]) c.at(s * 0.68, 0.1, 0.75, () => c.ball(0.3, 0, 8, 6)); c.at(0, -0.8, -0.18, () => c.ball(0.5, 0, 10, 7, 0.8)); c.color(C.ink).at(0, -1.24, -0.02, () => c.ball(0.19, 0, 7, 5)); for (const s of [-1, 1]) c.at(s * 0.36, -0.86, 0.3, () => c.ball(0.12, 0, 6, 4)); c.tube([[-0.25, -1.2, -0.36], [0, -1.24, -0.45], [0.25, -1.2, -0.36]], 0.05, 4); });
});
extra('event-lion', (c) => {
  // a lion dancer: the head held high, a fringe of fur, somebody's legs
  c.color('#d63a2e'); for (const s of [-1, 1]) { c.at(s * 0.65, 0.2, 0, () => c.lathe([[0.34, 0.3], [0.42, 1.0], [0.5, 1.9]], 9)); } c.color(C.gold); for (const s of [-1, 1]) for (const z of [0.55, 1.1]) c.at(s * 0.65, 0.2, z, () => c.lathe([[0.42, 0], [0.62, 0.05], [0.5, 0.3]], 9)); c.color(C.ink); for (const s of [-1, 1]) c.at(s * 0.65, 0.05, 0, () => c.box(0.6, 1.0, 0, 0.32, { bevel: 0.1 }));
  // the cloth behind
  c.color('#e0503a').with(() => { c.at(0, 1.4, 0).scale(1, 1, 1); c.blob(0, 0, 2.3, 1.5, { squash: 0.85, lump: 0.05, seg: 10 }); }); for (const [i, col] of [C.gold, C.white, C.gold].entries()) c.color(col).tube(arc(10, (t) => { const a = t * 3.14; return [Math.cos(a) * 1.58, 0.9 + i * 0.55, 1.9 + Math.sin(a) * (1.72 - i * 0.12)]; }), 0.15, 5);
  c.color('#fff4d8').at(0, 2.9, 2.6, () => c.blob(0, 0, 0, 0.42, { lump: 0.1, seg: 8 }));
  // the head
  c.at(0, -0.4, 3.5, () => {
    c.color('#d63a2e').with(() => { c.scale(1.12, 0.95, 1); c.blob(0, 0, 0.2, 1.75, { lump: 0.02, seg: 11 }); });
    c.color('#8e1f1f').at(0, -1.25, -0.75, () => c.box(2.3, 1.0, 0, 0.7, { bevel: 0.1 })); // mouth
    c.color('#fff4d8'); for (let i = 0; i < 6; i++) c.at(-0.85 + i * 0.34, -1.78, -0.32, () => c.box(0.26, 0.12, 0, 0.28, { bevel: 0.03 }));
    c.color(C.gold).at(0, -1.35, -1.15, () => c.box(2.6, 1.15, 0, 0.42, { bevel: 0.18 })).tube([[-1.35, -1.5, 0.1], [0, -1.95, 0.18], [1.35, -1.5, 0.1]], 0.24, 7); c.color(C.green).at(0, -1.95, 0.42, () => c.ball(0.42, 0, 10, 6, 0.75));
    for (const s of [-1, 1]) { c.color('#fff4d8').at(s * 0.88, -1.35, 0.88, () => c.ball(0.56, 0, 9, 6)); c.color(C.ink).at(s * 0.9, -1.82, 0.92, () => c.ball(0.24, 0, 8, 5)); c.color(C.gold).tube([[s * 0.3, -1.6, 1.4], [s * 0.95, -1.55, 1.68], [s * 1.6, -1.1, 1.3]], 0.17, 6); c.color('#f0903c').with(() => { c.at(s * 1.75, -0.2, 1.1).rotY(s * 42); c.cone(0.5, 0, 1.2, 8); }); c.color(C.white); }
    c.color(C.gold).at(0, -0.9, 1.75, () => c.cone(0.42, 0, 1.0, 9)); c.color('#dff4ff').at(0, -1.52, 1.35, () => c.ball(0.27, 0, 9, 6)); // horn, mirror
    c.color('#fffaf0'); for (let i = 0; i < 13; i++) { const a = -0.25 + (i / 12) * 3.64; c.at(Math.cos(a) * 2.0, 0.15, 0.2 + Math.sin(a) * 1.85, () => c.blob(0, 0, 0, 0.42, { lump: 0.12, seg: 6 })); } // fur
    for (let i = 0; i < 7; i++) c.with(() => { c.at(-1.2 + i * 0.4, -1.75, -1.2); c.rotX(180).cone(0.22, -0.1, 0.65, 6); });
  });
});
extra('event-show-dog', (c) => {
  // a poodle, clipped, on the winner's box, with its rosette
  c.color('#4a3f7a').box(5.0, 2.6, 0, 1.0, { bevel: 0.12 }); c.color(C.gold).at(0, 0, 0.92, () => c.box(5.2, 2.8, 0, 0.18, { bevel: 0.05 }));
  const coat = '#fbf6ea', skin = '#e9c9b4', z = 1.1; const puff = (x: number, y: number, h: number, r: number, k = 0) => c.color(coat).blob(x, y, z + h, r, { lump: 0.07, seg: r > 0.6 ? 10 : 7, seed: k });
  for (const [x, k] of [[-0.95, 0], [1.25, 1]]) for (const s of [-1, 1]) { c.color(skin).at(x, s * 0.42, z, () => c.cyl(0.15, 0, 1.6, { seg: 7, bevel: 0 })); puff(x, s * 0.42, 0.42, 0.37, k * 2 + s); }
  c.color(skin).tube([[1.35, 0, z + 1.75], [-0.6, 0, z + 1.85]], 0.52, 10); puff(1.3, 0, 1.75, 0.68, 5); puff(-0.75, 0, 2.05, 1.05, 3);
  c.color(skin).tube([[1.6, 0, z + 2.1], [2.0, 0, z + 2.9]], 0.1, 5); puff(2.05, 0, 3.1, 0.42, 6);
  // head, looking out to the left and round to us
  c.color(skin).tube([[-1.0, 0, z + 2.6], [-1.25, -0.15, z + 3.5]], 0.34, 8); c.at(-1.3, -0.2, z + 3.65, () => c.with(() => { c.rotZ(32); c.color(skin).ball(0.48, 0, 10, 7); c.tube([[0, 0, 0], [-1.15, 0, -0.18]], 0.2, 7); c.color(C.ink).at(-1.25, 0, -0.12, () => c.ball(0.17, 0, 7, 5)); for (const s of [-1, 1]) c.at(-0.38, s * 0.3, 0.12, () => c.ball(0.1, 0, 6, 4)); }));
  puff(-1.0, 0.12, 4.45, 0.68, 8); puff(-0.92, -0.62, 3.2, 0.4, 9); puff(-0.8, 0.45, 3.35, 0.42, 10);
  c.color(C.pink).at(-1.0, -0.52, z + 4.72, () => { for (const s of [-1, 1]) c.with(() => { c.at(s * 0.26, 0, 0).rotY(s * 90); c.cone(0.22, -0.26, 0.5, 7); }); });
  c.at(1.35, -1.45, 0.62, () => c.with(() => { c.rotX(90); c.color(C.blue); for (let i = 0; i < 12; i++) c.with(() => { c.rotZ(i * 30); c.at(0.42, 0, 0, () => c.cyl(0.2, 0, 0.14, { seg: 7, bevel: 0 })); }); c.color(C.gold).cyl(0.36, 0.05, 0.2, { seg: 12, bevel: 0.03 }); }));
});
extra('event-walk', (c) => {
  // a hiking boot, and a stick
  c.at(0, 0, 0).rotZ(-24);
  c.color('#4a3528').slab([[-2.0, 0], [2.3, 0], [2.6, 0.3], [2.5, 0.6], [-2.1, 0.6]], 1.7, { bevel: 0.1 }); for (let i = 0; i < 6; i++) c.at(-1.6 + i * 0.75, 0, -0.02, () => c.box(0.34, 1.8, 0, 0.3, { bevel: 0.03 }));
  c.color('#b5702f').slab([[-2.0, 0.55], [2.35, 0.55], [2.4, 1.1], [1.9, 1.65], [0.6, 2.05], [0.3, 2.9], [0.35, 4.0], [-1.85, 4.0], [-1.8, 2.4]], 1.45, { bevel: 0.32 }); c.color('#7d4a20').slab([[1.3, 0.56], [2.45, 0.56], [2.45, 1.05], [1.95, 1.5], [1.4, 1.4]], 1.52, { bevel: 0.2 }).slab([[-2.05, 0.56], [-1.2, 0.56], [-1.3, 1.7], [-2.0, 1.7]], 1.5, { bevel: 0.12 });
  c.color('#e9dcc0').at(-0.75, 0, 3.75, () => c.blob(0, 0, 0.15, 1.08, { squash: 0.36, lump: 0.1, seg: 11 })); c.color(C.red); for (const [x, z] of [[1.15, 1.95], [0.75, 2.2], [0.55, 2.7], [0.5, 3.2]]) c.tube([[x - 0.1, -0.62, z], [x + 0.18, 0, z + 0.1], [x - 0.1, 0.62, z]], 0.1, 5);
  c.color(C.wood).tube([[-2.4, 0.9, 0], [-2.3, 1.1, 5.6]], 0.14, 6); c.color(C.gold).tube([[-2.32, 1.08, 4.4], [-2.31, 1.09, 4.9]], 0.19, 6);
});
extra('event-kinara', (c) => {
  // seven candles: red, black, green
  c.color('#8a5a34').box(4.4, 1.5, 0, 0.45, { bevel: 0.1 }).slab([[-0.5, 0.4], [0.5, 0.4], [0.7, 1.2], [2.9, 1.9], [2.9, 2.35], [-2.9, 2.35], [-2.9, 1.9], [-0.7, 1.2]], 0.9, { bevel: 0.1 }); c.color(C.gold).at(0, -0.46, 1.35, () => c.slab([[0, 0.55], [0.42, 0], [0, -0.55], [-0.42, 0]], 0.1, { bevel: 0 }));
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.82, h = i === 3 ? 2.1 : 1.7; c.color('#6d4426').at(x, 0, 2.25, () => c.cyl(0.36, 0, 0.3, { seg: 10, bevel: 0.04 })); c.color(i < 3 ? '#d5342e' : i === 3 ? '#2b2930' : '#2f9150').at(x, 0, 2.5, () => c.cyl(0.26, 0, h, { seg: 10, bevel: 0.04 })); c.glow(true).color('#ffd76a').at(x, 0, 2.5 + h, () => c.lathe([[0, 0], [0.2, 0.22], [0.13, 0.5], [0, 0.85]], 8)); c.glow(false); }
});
extra('event-silk-lantern', (c) => {
  // a crane of lit silk, standing among lit reeds
  c.color('#4f8a4f').cyl(2.75, 0, 0.25, { seg: 24, bevel: 0.08 }); c.color('#33303a').tube([[-0.25, 0, 0.2], [-0.1, 0, 2.2]], 0.1, 5).tube([[0.45, 0.1, 0.2], [0.35, 0.1, 2.2]], 0.1, 5);
  c.glow(true).color('#fff3dc').with(() => { c.at(0.2, 0, 2.75).rotY(18); c.scale(1.5, 0.95, 0.95); c.ball(0.95, 0, 12, 8); }); c.color('#ffd9c4'); for (const s of [-1, 1]) c.with(() => { c.at(0.4, s * 0.55, 3.0).rotX(s * -22).rotY(-34); for (let k = 0; k < 4; k++) c.at(0.5 + k * 0.35, s * 0.05 * k, 0.35 - k * 0.12, () => c.with(() => { c.rotY(k * 14); c.box(2.6 - k * 0.35, 0.18, 0, 0.42, { bevel: 0.08 }); })); });
  c.color('#fff3dc').tube([[-0.75, 0, 3.0], [-1.55, -0.1, 3.7], [-1.3, -0.2, 4.7], [-1.45, -0.25, 5.4]], 0.24, 8); c.at(-1.55, -0.25, 5.55, () => c.ball(0.4, 0, 9, 6)); c.color('#ff5a4a').at(-1.5, -0.25, 5.85, () => c.ball(0.27, 0, 8, 5, 0.6));
  c.color('#ff9ec0'); for (const [x, y, r] of [[1.9, -1.3, 0.5], [-1.4, -1.6, 0.45], [2.2, 0.6, 0.4]]) c.at(x, y, 0.36, () => { for (let i = 0; i < 6; i++) c.with(() => { c.rotZ(i * 60).rotX(28); c.at(0, r * 0.8, 0, () => c.ball(r * 0.6, 0, 6, 4, 0.5)); }); }); c.color('#ffe08a'); for (const [x, y] of [[1.9, -1.3], [-1.4, -1.6], [2.2, 0.6]]) c.at(x, y, 0.55, () => c.ball(0.26, 0, 6, 4)); c.glow(false);
  c.color(C.ink).with(() => { c.at(-1.95, -0.33, 5.5).rotZ(-10).rotY(-96); c.cone(0.14, 0, 0.95, 6); }); for (const s of [-1, 1]) c.at(-1.68, -0.25 + s * 0.34, 5.62, () => c.ball(0.09, 0, 5, 3)); c.tube([[1.5, 0, 2.55], [2.3, 0, 2.1]], 0.3, 6);
});
extra('event-garden-train', (c) => {
  // a little engine on a trestle of twigs
  c.color('#6d4a2c'); for (const x of [-2.4, -0.8, 0.8, 2.4]) { c.tube([[x, -1.0, 0], [x, -0.45, 1.9]], 0.13, 5).tube([[x, 1.0, 0], [x, 0.45, 1.9]], 0.13, 5).tube([[x, -0.8, 0.7], [x, 0.8, 0.7]], 0.1, 4); } for (const [a, b] of [[-2.4, -0.8], [0.8, 2.4]]) c.tube([[a, -0.95, 0.2], [b, -0.5, 1.8]], 0.09, 4);
  c.color('#8a6238'); for (let i = 0; i < 9; i++) c.at(-2.8 + i * 0.7, 0, 1.85, () => c.box(0.3, 1.9, 0, 0.18, { bevel: 0.03 })); c.color(C.steel); for (const y of [-0.55, 0.55]) c.at(0, y, 2.02, () => c.box(6, 0.12, 0, 0.13, { bevel: 0 }));
  const z = 2.35; c.color('#2f7a4a').at(-0.6, 0, z + 0.95, () => c.with(() => { c.rotY(-90); c.cyl(0.72, -1.2, 2.7, { seg: 14, bevel: 0.08 }); })); c.color(C.gold); for (const x of [-1.6, -0.6, 0.35]) c.at(x, 0, z + 0.95, () => c.with(() => { c.rotY(90); c.cyl(0.76, 0, 0.14, { seg: 14, bevel: 0 }); }));
  c.color(C.red).at(1.4, 0, 0, () => { c.box(1.7, 1.55, z + 0.15, 1.9, { bevel: 0.08 }); c.color(C.dark).box(2.1, 1.95, z + 2.05, 0.24, { bevel: 0.1 }); c.color('#ffe9a8').at(0, -0.79, z + 1.05, () => c.box(0.95, 0.06, 0, 0.7, { bevel: 0 })); }); c.color(C.dark).at(-0.3, 0, 0, () => c.box(4.4, 1.2, z + 0.05, 0.35, { bevel: 0.06 }));
  c.at(-1.35, 0, z + 1.5, () => c.lathe([[0.22, 0], [0.24, 0.7], [0.45, 1.05], [0.45, 1.2], [0.2, 1.2]], 11)); c.color(C.gold).at(-0.35, 0, z + 1.6, () => c.ball(0.32, 0.05, 9, 6)); c.at(-2.1, 0, z + 1.0, () => c.ball(0.24, 0, 8, 5));
  c.color('#24232b'); for (const x of [-1.5, -0.55, 0.55, 1.6]) for (const y of [-0.72, 0.72]) c.at(x, y, z + 0.05, () => c.with(() => { c.rotX(90); c.cyl(x > 1 ? 0.36 : 0.42, -0.1, 0.2, { seg: 11, bevel: 0 }); c.color(C.red).cyl(0.2, -0.13, 0.26, { seg: 8, bevel: 0 }); c.color('#24232b'); }));
  c.color('#ffffff').blob(-1.2, 0.1, z + 3.15, 0.42, { lump: 0.1, seg: 8 }).blob(-0.65, 0.2, z + 3.65, 0.55, { lump: 0.1, seg: 8, seed: 2 }); c.color(C.green); for (const [x, y, r] of [[-2.5, -1.4, 0.55], [0, -1.7, 0.4], [2.4, -1.4, 0.6]]) c.blob(x, y, r * 0.7, r, { lump: 0.12, seg: 8, seed: x });
});
extra('event-r1-subway-car', (c) => {
  // a car of 1932, coming at an angle
  c.rotZ(-32); const L = 5.4, W = 2.2, dk = '#39463a', body = '#53624a';
  c.color('#2a2a30'); for (const x of [-1.8, 1.8]) c.at(x, 0, 0.1, () => c.box(1.6, 1.8, 0, 0.7, { bevel: 0.1 })); c.color(C.steel); for (const y of [-0.8, 0.8]) c.at(0, y, 0, () => c.box(6.2, 0.13, 0, 0.14, { bevel: 0 }));
  c.color(body).box(L, W, 0.6, 2.75, { bevel: 0.12 }); c.color(dk).box(L + 0.12, W + 0.12, 0.6, 0.32, { bevel: 0.04 }).box(L + 0.1, W + 0.1, 3.2, 0.2, { bevel: 0.05 }); c.color('#767a6c').with(() => { c.scale(1, 1, 0.62); c.at(0, 0, 5.3); c.rotY(90); c.cyl(1.08, -L / 2 + 0.05, L - 0.1, { seg: 16, bevel: 0.08 }); }); c.color('#5c6156').at(0, 0, 3.75, () => c.box(L * 0.8, 0.85, 0, 0.42, { bevel: 0.1 }));
  c.glow(true).color('#ffe6a3'); for (const s of [-1, 1]) for (const x of [-2.05, -0.75, 0.55, 1.85]) c.at(x, s * (W / 2 + 0.02), 1.85, () => c.box(0.62, 0.06, 0, 0.95, { bevel: 0 })); c.glow(false); c.color(dk); for (const x of [-1.4, -0.1, 1.2]) c.at(x, -W / 2 - 0.01, 0.95, () => c.box(0.5, 0.07, 0, 2.05, { bevel: 0 })); c.color('#ffe6a3'); for (const x of [-1.4, -0.1, 1.2]) c.at(x, -W / 2 - 0.07, 1.95, () => c.box(0.32, 0.06, 0, 0.8, { bevel: 0 }));
  c.at(L / 2, 0, 0, () => { c.color(dk).box(0.12, 0.72, 0.8, 2.3, { bevel: 0 }); c.glow(true).color('#ffe6a3'); for (const y of [-0.72, 0, 0.72]) c.at(0.05, y, 1.95, () => c.box(0.1, 0.42, 0, 0.85, { bevel: 0 })); for (const y of [-0.75, 0.75]) c.at(0.06, y, 1.2, () => c.ball(0.17, 0, 7, 5)); c.glow(false); c.color('#f4f0e0').at(0.05, -0.72, 2.92, () => c.box(0.1, 0.62, 0, 0.26, { bevel: 0 })); c.at(0.05, 0.72, 2.92, () => c.box(0.1, 0.62, 0, 0.26, { bevel: 0 })); });
});
extra('event-shredder', (c) => {
  // 2026, going
  c.color('#4b5563').box(3.6, 2.2, 2.6, 1.7, { bevel: 0.2 }); c.color('#2f3540').box(3.2, 0.5, 4.2, 0.18, { bevel: 0.03 }); c.color(C.steel); for (const x of [-1.55, 1.55]) for (const y of [-0.85, 0.85]) c.at(x, y, 0, () => c.box(0.24, 0.24, 0, 2.7, { bevel: 0.03 })); c.color(C.red).at(1.25, -1.12, 3.4, () => c.ball(0.24, 0, 8, 5)); c.color('#6fd08a').at(0.65, -1.12, 3.4, () => c.ball(0.16, 0, 7, 4));
  c.color('#fff6df').at(-0.1, 0, 4.25, () => c.with(() => { c.rotY(4); c.box(2.4, 0.12, 0, 1.75, { bevel: 0 }); const red = '#c9364f'; c.color(red); for (const [i, d] of ['2', '0', '2'].entries()) c.at(-1.0 + i * 0.52, -0.1, 0.62, () => c.tube(DIGIT[d].map(([x, z]): V3 => [x * 0.36, 0, z * 0.5]), 0.055, 4)); c.at(0.56, -0.1, 0.62, () => c.tube([[0.34, 0, 0.8], [0.02, 0, 0.35], [0.04, 0, 0.05], [0.32, 0, 0.05], [0.34, 0, 0.35], [0.04, 0, 0.38]], 0.055, 4)); }));
  for (let i = 0; i < 13; i++) { const x = -1.3 + i * 0.217, w = Math.sin(i * 2.4) * 0.22; c.color(['#fff6df', '#fff6df', '#f3b6bf'][i % 3]).tube([[x, -0.1 - (i % 3) * 0.06, 2.65], [x + w, -0.3 - (i % 3) * 0.06, 1.7], [x - w, -0.2 - (i % 4) * 0.15, 0.7]], 0.075, 3); } for (let i = 0; i < 7; i++) c.color(i % 3 ? '#fff6df' : '#f3b6bf').blob(-1.35 + i * 0.45, -0.3 + (i % 2) * 0.35, 0.25, 0.42, { squash: 0.6, lump: 0.3, seg: 6, seed: i });
});
extra('event-harbor-seal', (c) => {
  // a seal on its rock, in the shape of a banana
  c.color('#4f9fc4').cyl(2.85, 0, 0.25, { seg: 26, bevel: 0.1 }); c.color('#6b6660').blob(0, 0.1, 0.65, 2.2, { squash: 0.5, lump: 0.14, seg: 10 });
  const g = '#a9aeb2'; c.color(g).with(() => { c.at(0, -0.1, 2.35); const at: [number, number, number][] = [[-2.3, 1.35, 0.3], [-1.75, 0.8, 0.62], [-0.9, 0.2, 0.92], [0.1, 0, 1.0], [1.1, 0.2, 0.75], [1.85, 0.75, 0.42], [2.3, 1.3, 0.2]]; for (let k = 0; k < at.length - 1; k++) { const a = at[k], b = at[k + 1]; c.tube([[a[0], 0, a[1]], [b[0], 0, b[1]]], (a[2] + b[2]) / 2, 10); c.at(b[0], 0, b[1], () => c.ball(b[2], 0, 10, 7)); } });
  c.at(-2.2, -0.2, 3.95, () => { c.ball(0.72, 0, 12, 8); c.color('#c3c7c9').at(-0.2, -0.55, -0.15, () => c.ball(0.38, 0, 9, 6, 0.8)); c.color(C.ink).at(-0.24, -0.93, -0.02, () => c.ball(0.13, 0, 6, 4)); for (const [x, y] of [[-0.55, -0.5], [0.22, -0.62]]) c.at(x, y, 0.2, () => c.ball(0.14, 0, 7, 5)); c.color(C.white); for (const s of [-1, 1]) c.tube([[-0.22 + s * 0.3, -0.82, -0.18], [-0.22 + s * 0.75, -0.85, -0.1]], 0.025, 3); });
  c.color(g).at(-0.7, -1.0, 2.0, () => c.with(() => { c.rotY(24).rotX(20); c.box(1.1, 0.2, 0, 0.55, { bevel: 0.1 }); })); for (const s of [-1, 1]) c.with(() => { c.at(2.3, -0.1, 3.65).rotY(30).rotX(s * 26); c.box(0.4, 0.22, 0, 0.95, { bevel: 0.1 }); });
  c.color('#62676d'); for (const [x, y, z] of [[-0.5, -0.88, 2.85], [0.3, -1.02, 2.6], [0.9, -0.85, 2.75], [-0.05, -0.8, 3.0], [-1.2, -0.72, 3.0], [1.4, -0.62, 2.9], [0.55, -0.75, 3.05]]) c.at(x, y, z, () => c.ball(0.15, 0, 5, 3));
});
extra('event-bald-eagle', (c) => {
  c.color(C.wood).tube([[-2.7, 0.4, 0.4], [-1.0, 0.2, 1.1], [1.0, 0.1, 1.25], [2.8, 0.2, 2.0]], 0.26, 7).tube([[1.4, 0.1, 1.4], [2.0, 0.3, 0.6]], 0.13, 5).tube([[-1.4, 0.2, 1.0], [-2.0, 0.5, 2.1]], 0.12, 5);
  c.color('#4a3426').with(() => { c.at(0, 0.1, 2.9).rotX(-8); c.scale(1, 0.92, 1.45); c.ball(1.15, 0, 14, 9); }); c.color('#38271c'); for (const s of [-1, 1]) c.with(() => { c.at(s * 0.98, 0.2, 3.9).rotY(s * -5); c.slab([[-0.3, 0.1], [0.34, 0.1], [0.42, -1.2], [0.1, -3.0], [-0.34, -1.6]], 1.25, { bevel: 0.16 }); }); c.color(C.white).at(0, 0.7, 0.6, () => c.slab([[-0.55, 1.1], [0.55, 1.1], [0.75, 0], [-0.75, 0]], 0.3, { bevel: 0.08 }));
  c.at(0, -0.1, 4.75, () => { c.color('#fffdf6').ball(0.82, 0, 13, 9); c.with(() => { c.at(0, 0.1, -0.85); c.lathe([[1.0, 0], [0.92, 0.3], [0.7, 0.7]], 13); }); c.color('#f5b52e').at(0, -0.72, -0.05, () => { c.tube([[0, 0, 0.08], [0, -0.52, 0.02], [0, -0.68, -0.32]], 0.2, 7); }); for (const s of [-1, 1]) { c.color('#f5d25a').at(s * 0.4, -0.65, 0.22, () => c.ball(0.17, 0, 7, 5)); c.color(C.ink).at(s * 0.42, -0.79, 0.21, () => c.ball(0.09, 0, 5, 3)); c.color('#fffdf6').tube([[s * 0.12, -0.8, 0.3], [s * 0.66, -0.56, 0.52]], 0.11, 5); } });
  c.color('#f5b52e'); for (const s of [-1, 1]) { c.at(s * 0.45, -0.25, 1.25, () => c.cyl(0.18, 0, 0.6, { seg: 7, bevel: 0 })); for (const k of [-1, 0, 1]) c.tube([[s * 0.45 + k * 0.17, -0.2, 1.5], [s * 0.45 + k * 0.2, -0.42, 1.2]], 0.09, 4); }
});
extra('event-camel', (c) => {
  // a camel dressed for the parade
  const fur = '#d9a566'; c.color(fur); for (const [x, k] of [[-1.15, 0], [1.15, 1]]) for (const y of [-0.5, 0.5]) { c.tube([[x, y, 2.4], [x + (y < 0 ? -0.12 : 0.12), y, 1.2], [x + (y < 0 ? 0.05 : -0.05), y, 0.15]], 0.22, 7); c.color('#a87440').at(x + (y < 0 ? 0.05 : -0.05), y - 0.05, 0, () => c.cyl(0.32, 0, 0.26, { seg: 8, bevel: 0.05 })); c.color(fur); void k; }
  c.with(() => { c.at(0, 0, 2.85).scale(1.65, 0.85, 0.85); c.ball(1.05, 0, 14, 9); }); c.with(() => { c.at(0.25, 0, 3.55).scale(1, 0.75, 1); c.ball(0.85, 0, 12, 8); });
  c.tube([[-1.35, 0, 2.9], [-2.0, -0.05, 2.85], [-2.35, -0.1, 3.6], [-2.2, -0.15, 4.7]], 0.36, 8); c.at(-2.3, -0.2, 4.95, () => c.with(() => { c.rotZ(28); c.with(() => { c.scale(1.15, 0.85, 0.85); c.ball(0.55, 0, 10, 7); }); c.tube([[-0.2, 0, -0.05], [-0.85, 0, -0.2]], 0.33, 8); for (const s of [-1, 1]) c.with(() => { c.at(0.25, s * 0.35, 0.35).rotX(s * -28); c.cone(0.14, 0, 0.4, 6); }); c.color(C.ink); for (const s of [-1, 1]) c.at(-0.2, s * 0.42, 0.14, () => c.ball(0.11, 0, 6, 4)); c.at(-1.1, -0.14, -0.1, () => c.ball(0.06, 0, 4, 3)); c.color(C.red).tube([[-0.55, -0.36, 0.12], [-0.55, 0, 0.28], [-0.55, 0.36, 0.12]], 0.07, 4).tube([[-0.55, -0.36, 0.12], [-0.6, -0.34, -0.4]], 0.07, 4); }));
  // blanket, tassels, and a crown for a saddle
  c.color('#c9304a').with(() => { c.at(0.25, 0, 0); for (const s of [-1, 1]) c.at(0, s * 0.93, 0, () => c.slab([[-0.95, 1.95], [0.95, 1.95], [0.85, 3.5], [-0.85, 3.5]], 0.12, { bevel: 0.03 })); c.with(() => { c.at(0, 0, 3.6).scale(1.04, 0.84, 1.02); c.ball(0.88, 0, 12, 7); }); }); c.color(C.gold); for (const s of [-1, 1]) { c.at(0.25, s * 1.0, 2.05, () => c.box(1.9, 0.08, 0, 0.18, { bevel: 0 })); c.at(0.25, s * 1.0, 2.9, () => c.slab([[0, 0.35], [0.35, 0], [0, -0.35], [-0.35, 0]], 0.09, { bevel: 0 })); } for (let i = 0; i < 6; i++) c.color(i % 2 ? '#3f9d95' : C.gold).at(-0.6 + i * 0.34, -1.0, 1.72, () => c.cone(0.13, 0, 0.3, 5));
  c.color('#7a4f8c').with(() => { c.at(0.25, 0, 4.45); c.blob(0, 0, 0.1, 0.72, { squash: 0.35, lump: 0.03, seg: 9 }); }); c.color(C.gold).at(0.25, 0, 4.6, () => { c.lathe([[0.55, 0], [0.62, 0.05], [0.6, 0.42], [0.5, 0.42], [0.45, 0.05]], 12); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 - 1.571; c.color(C.gold).with(() => { c.at(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.36).rotZ((a * 180) / Math.PI + 90); c.slab([[-0.24, 0], [0.24, 0], [0, 0.62]], 0.1, { bevel: 0 }); }); c.color(i % 2 ? '#e0457a' : '#5fd0c0').at(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 1.0, () => c.ball(0.12, 0, 5, 3)); } }); c.color('#a87440').tube([[1.65, 0, 3.0], [2.15, 0, 2.6], [2.2, 0, 1.9]], 0.09, 5);
});
extra('event-telescope', (c) => {
  // a telescope under a few stars
  c.color(C.wood); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.52; c.tube([[Math.cos(a) * 1.7, Math.sin(a) * 1.4, 0], [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 2.9]], 0.15, 6); } c.color(C.dark).at(0, 0, 2.8, () => c.cyl(0.36, 0, 0.4, { seg: 10, bevel: 0.05 }));
  c.at(0, 0, 3.45, () => c.with(() => { c.rotZ(-18).rotY(-52); c.color('#3a5a9a').cyl(0.52, -1.0, 2.4, { seg: 14, bevel: 0.05 }); c.color(C.gold).cyl(0.6, 1.2, 0.34, { seg: 14, bevel: 0.05 }).cyl(0.56, -1.05, 0.25, { seg: 14, bevel: 0.04 }); c.color('#cfe9f5').cyl(0.46, 1.5, 0.08, { seg: 12, bevel: 0 }); c.color(C.dark).cyl(0.26, -1.65, 0.7, { seg: 10, bevel: 0.05 }); }));
  c.glow(true).color('#ffe08a'); for (const [x, z, r] of [[1.5, 5.0, 0.55], [2.3, 3.7, 0.35], [0.2, 5.8, 0.38]]) c.at(x, 0.4, z, () => c.slab(Array.from({ length: 10 }, (_, i): V2 => { const a = (i / 10) * 6.283 + 1.571, q = i % 2 ? r * 0.45 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.2, { bevel: 0 })); c.color('#fff3c9').tube([[2.75, 0.4, 5.75], [1.85, 0.4, 5.2]], 0.06, 4); c.glow(false);
});

// ---------------------------------------------------------------- and for January and February
extra('event-firecrackers', (c) => {
  // a string of them on a pole, going off from the bottom
  c.color(C.wood).tube([[-1.9, 0.4, 0], [-1.7, 0.3, 5.9], [0.3, 0.1, 6.3]], 0.15, 6); c.color('#8a5a34').at(-1.9, 0.4, 0, () => c.cyl(0.8, 0, 0.3, { seg: 12, bevel: 0.08 }));
  c.color(C.gold).at(0.3, 0.1, 5.7, () => c.ball(0.36, 0, 9, 6)); c.tube([[0.3, 0.1, 6.3], [0.3, 0.1, 1.9]], 0.07, 4);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) c.color(i % 3 === 1 && s > 0 ? '#f0903c' : '#d62f2c').with(() => { c.at(0.3, 0.1, 5.25 - i * 0.37).rotZ(i * 34).rotY(s * 122); c.cyl(0.17, 0.1, 0.85, { seg: 6, bevel: 0 }); });
  c.glow(true); for (let i = 0; i < 9; i++) { const a = i * 0.698, r = i % 2 ? 1.75 : 1.15; c.color(i % 2 ? '#ffd45c' : '#fff3c9').tube([[0.3 + Math.cos(a) * 0.3, 0, 1.5 + Math.sin(a) * 0.3], [0.3 + Math.cos(a) * r, -0.15, 1.5 + Math.sin(a) * r * 0.8]], 0.12, 4); } c.color('#fff3c9').at(0.3, 0, 1.5, () => c.ball(0.45, 0, 8, 6)); c.glow(false);
  c.color('#d62f2c'); for (let i = 0; i < 12; i++) c.with(() => { c.at(Math.cos(i * 2.4) * (0.8 + (i % 4) * 0.5) + 0.2, Math.sin(i * 2.4) * (0.7 + (i % 3) * 0.5) - 0.2, 0.02).rotZ(i * 50); c.box(0.4, 0.2, 0, 0.08, { bevel: 0 }); });
});
extra('event-parade-dragon', (c) => {
  // green and gold, up on its poles
  const N = 16, spine = (t: number): V3 => [2.9 - t * 5.0, 0.55 - Math.sin(t * 6.6) * 0.75, 3.1 + Math.sin(t * 7.4 + 0.4) * 1.0 + t * 0.55], pts = arc(N, spine);
  c.color('#2f9150').tube(pts, 0.5, 9); c.color(C.gold); for (let i = 1; i < N; i++) { const p = pts[i]; c.at(p[0], p[1], p[2] + 0.42, () => c.cone(0.26, 0, 0.55, 5)); } for (let i = 1; i < N; i += 2) { const p = pts[i], q = pts[i + 1]; c.tube([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]], 0.56, 9); }
  c.color(C.wood); for (const i of [2, 6, 10, 14]) c.tube([[pts[i][0], pts[i][1], pts[i][2] - 0.3], [pts[i][0] + 0.1, pts[i][1] - 0.1, 0]], 0.1, 5); c.color('#d5342e').tube([pts[0], [3.2, 0.6, 3.9], [3.0, 0.6, 4.5]], 0.2, 5);
  c.at(-2.15, -0.45, 4.25, () => c.with(() => { c.rotZ(24); c.color('#2f9150').blob(0, 0, 0.1, 0.95, { squash: 0.85, lump: 0.03, seg: 11 }); c.color('#d5342e').at(-0.7, -0.2, -0.45, () => c.box(1.2, 0.95, 0, 0.35, { bevel: 0.1 })); c.color(C.gold).at(-0.75, -0.2, -0.1, () => c.box(1.35, 1.05, 0, 0.35, { bevel: 0.13 })).at(-0.7, -0.2, -0.72, () => c.box(1.15, 0.9, 0, 0.28, { bevel: 0.1 })); c.color(C.white); for (let i = 0; i < 4; i++) c.at(-1.15 + i * 0.3, -0.68, -0.22, () => c.cone(0.09, -0.12, 0.2, 4));
    for (const s of [-1, 1]) { c.color(C.white).at(-0.35, s * 0.58 - 0.15, 0.62, () => c.ball(0.33, 0, 9, 6)); c.color(C.ink).at(-0.48, s * 0.58 - 0.42, 0.66, () => c.ball(0.16, 0, 6, 4)); c.color(C.gold).tube([[0.1, s * 0.4, 0.8], [0.6, s * 0.75, 1.5], [0.45, s * 0.95, 2.0]], 0.13, 5).tube([[-1.3, s * 0.4 - 0.2, 0.1], [-1.9, s * 0.8 - 0.2, 0.5], [-2.0, s * 1.0 - 0.2, 0.0]], 0.055, 4); }
    c.color('#d5342e'); for (let i = 0; i < 7; i++) c.with(() => { c.at(0.75, 0, 0.1).rotX(-105 + i * 35).rotY(18); c.cone(0.3, 0.5, 0.85, 5); }); }));
  c.color('#fff1c4').at(-2.6, -1.9, 2.6, () => c.ball(0.42, 0, 10, 7)); c.color(C.wood).tube([[-2.6, -1.9, 2.3], [-2.4, -1.8, 0]], 0.08, 4);
});
extra('event-agility-dog', (c) => {
  // a border collie over the bar
  c.color(C.white); for (const x of [-1.2, 1.4]) c.at(x * 1.7, 0.5, 0, () => { c.box(0.3, 0.3, 0, 2.6, { bevel: 0.04 }); c.box(0.4, 1.7, 0, 0.22, { bevel: 0.04 }); c.color(C.blue).box(0.36, 0.36, 2.6, 0.35, { bevel: 0.08 }).color(C.white); });
  for (let i = 0; i < 7; i++) c.color(i % 2 ? C.white : C.red).at(-1.84 + i * 0.64, 0.5, 1.75, () => c.box(0.64, 0.2, 0, 0.22, { bevel: 0 }));
  const blk = '#2b2930', wh = '#fffaf0'; c.at(0.1, -0.1, 3.6, () => c.with(() => { c.rotY(14);
    c.color(blk).with(() => { c.scale(1.75, 0.78, 0.78); c.ball(0.95, 0, 12, 8); }); c.color(wh).at(-1.15, 0, 0.05, () => c.blob(0, 0, 0, 0.8, { squash: 0.95, lump: 0.05, seg: 10 })); c.color(blk).tube([[1.4, 0, 0.1], [2.2, 0.1, 0.5], [2.75, 0.1, 0.35]], 0.28, 7); c.color(wh).at(2.8, 0.1, 0.32, () => c.ball(0.3, 0, 7, 5));
    for (const s of [-1, 1]) { c.color(wh).tube([[-1.2, s * 0.35, -0.35], [-1.95, s * 0.35, -0.55], [-2.55, s * 0.35, -0.3]], 0.2, 6); c.color(blk).tube([[1.2, s * 0.35, -0.2], [1.9, s * 0.4, -0.6]], 0.27, 6); c.color(wh).tube([[1.9, s * 0.4, -0.6], [2.6, s * 0.4, -0.75]], 0.17, 6); }
    c.at(-1.85, -0.12, 0.85, () => c.with(() => { c.rotZ(30); c.color(blk).ball(0.62, 0, 11, 8); c.color(wh).with(() => { c.at(-0.42, 0, -0.08); c.scale(1.5, 0.8, 0.8); c.ball(0.36, 0, 8, 6); }); c.at(-0.32, 0, 0.36, () => c.box(0.6, 0.2, 0, 0.24, { bevel: 0.05 })); c.color(C.ink).at(-0.98, 0, 0.0, () => c.ball(0.14, 0, 6, 4)); for (const s of [-1, 1]) { c.color(blk).with(() => { c.at(0.12, s * 0.38, 0.42).rotX(s * -22).rotY(20); c.cone(0.24, 0, 0.6, 5); }); c.color(C.white).at(-0.42, s * 0.42, 0.16, () => c.ball(0.12, 0, 6, 4)); c.color(C.ink).at(-0.5, s * 0.47, 0.16, () => c.ball(0.075, 0, 5, 3)); } c.color('#e8707f').at(-0.8, -0.05, -0.32, () => c.box(0.35, 0.22, -0.18, 0.22, { bevel: 0.03 })); })); }));
});
extra('event-sousaphone', (c) => {
  c.color(C.brass); c.at(0, 0.1, 2.0, () => { c.tube(arc(18, (t) => [Math.cos(t * 6.283 - 1.2) * 1.6, 0.1 - t * 0.35, Math.sin(t * 6.283 - 1.2) * 1.6]), 0.33, 8); c.tube([[-0.2, 0.3, 1.55], [0.9, 0.35, 2.0], [0.75, 0.3, 2.9]], 0.4, 8); });
  c.color(C.gold).at(0.5, 0.35, 4.55, () => c.with(() => { c.rotX(72); c.lathe([[0.38, -0.9], [0.5, -0.2], [0.85, 0.5], [1.6, 0.95], [2.1, 1.1], [2.15, 1.22], [1.55, 1.1], [0.8, 0.75], [0.3, 0.1], [0, 0]], 22); }));
  c.color(C.steel); for (let i = 0; i < 3; i++) c.at(-0.45 + i * 0.45, -0.35, 1.3, () => { c.cyl(0.19, 0, 1.05, { seg: 8, bevel: 0.03 }); c.color(C.white).cyl(0.16, 1.15, 0.12, { seg: 8, bevel: 0 }).color(C.steel); }); c.color(C.brass).tube([[-1.5, 0.0, 2.4], [-2.1, -0.6, 3.1], [-1.75, -0.9, 3.5]], 0.13, 6); c.color(C.steel).at(-1.72, -0.95, 3.5, () => c.ball(0.2, 0, 7, 5));
  c.color(C.dark).at(0, 0.1, 0, () => c.box(1.9, 1.5, 0, 0.32, { bevel: 0.08 }));
  c.color('#7a4f8c'); for (const [x, y, z] of [[-1.9, -0.9, 5.0], [2.6, -1.3, 2.5]]) { c.at(x, y, z, () => { c.with(() => { c.scale(1.2, 0.8, 0.85); c.ball(0.3, 0, 7, 5); }); c.tube([[0.28, 0, 0.05], [0.34, 0, 1.0], [0.72, 0, 0.78]], 0.08, 4); }); }
});
extra('event-heart-steps', (c) => {
  // the red steps, and a heart to stand under
  c.glow(true); for (let i = 0; i < 5; i++) c.color(i % 2 ? '#ff5a4a' : '#e8362e').at(0, -1.5 + i * 0.75, 0, () => c.box(5.4 - i * 0.12, 0.76, 0, 0.42 * (i + 1), { bevel: 0.03 })); c.glow(false); c.color(C.steel); for (const x of [-2.75, 2.75]) c.at(x, 0, 0, () => c.slab([[0, 0], [0.12, 0], [0.12, 0.5], [0, 0.5]], 3.7, { bevel: 0 }));
  const heart: V2[] = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283; return [-(16 * Math.sin(a) ** 3) * 0.118, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.118] as V2; });
  c.color('#e0315a').at(0, 1.2, 4.1, () => c.slab(heart, 0.9, { bevel: 0.24 })); c.color('#ff8aa6').at(-0.85, 0.72, 4.9, () => c.ball(0.26, 0, 8, 5));
  for (const [x, col, hair] of [[-0.45, C.white, '#4a2c20'], [0.45, C.ink, '#8a5a34']] as const) c.at(x, -0.7, 0.85, () => { c.color(col).cone(0.36, 0, 0.95, 9); c.color(C.skin).at(0, 0, 1.05, () => c.ball(0.27, 0, 8, 6)); c.color(hair).at(0, 0.07, 1.13, () => c.ball(0.27, 0, 7, 5)); });
});
extra('event-orchid', (c) => {
  // a moth orchid in its pot
  c.color('#c8693c').lathe([[0.9, 0], [1.25, 1.35], [1.4, 1.4], [1.4, 1.75], [1.2, 1.75], [1.1, 1.5]], 16); c.color('#6d4a2c').cyl(1.15, 1.4, 0.2, { seg: 14, bevel: 0.05 });
  c.color('#3f8f4a'); for (const [a, l] of [[10, 2.1], [165, 2.2], [255, 1.7], [320, 1.9]]) c.with(() => { c.rotZ(a); c.tube([[0.2, 0, 1.55], [l * 0.55, 0, 2.15], [l, 0, 1.75]], 0.27, 5); }); c.color('#5a8a3a').tube([[0.1, 0, 1.5], [-0.35, 0, 3.6], [0.2, -0.1, 5.4], [1.5, -0.3, 5.9], [2.4, -0.5, 5.2]], 0.1, 6);
  const bloom = (x: number, y: number, z: number, r: number, tilt: number) => c.with(() => { c.at(x, y, z).rotZ(tilt).rotX(78);
    c.color('#fbe3ef'); for (const a of [90, 214, 326]) c.with(() => { c.rotZ(a - 90); c.at(0, r * 0.62, 0, () => c.with(() => { c.scale(0.55, 1, 0.22); c.ball(r * 0.6, 0, 7, 5); })); }); c.color('#d6418f'); for (const s of [-1, 1]) c.at(s * r * 0.62, r * 0.14, r * 0.1, () => c.with(() => { c.scale(1, 0.82, 0.22); c.ball(r * 0.62, 0, 9, 5); })); c.color('#8f1f5f').at(0, -r * 0.18, r * 0.24, () => c.ball(r * 0.26, 0, 7, 5)); c.color(C.gold).at(0, r * 0.04, r * 0.4, () => c.ball(r * 0.13, 0, 5, 3)); });
  bloom(-0.35, -0.55, 4.2, 1.15, -8); bloom(1.0, -0.65, 4.85, 1.05, 10); bloom(2.2, -0.7, 4.2, 0.85, 20); c.color('#d6418f').at(2.55, -0.5, 5.2, () => c.ball(0.24, 0, 7, 5));
});
extra('event-track-runner', (c) => {
  // three lanes of a banked turn, and one ahead
  for (let i = 0; i < 3; i++) c.color('#c9482f').at(0, -1.35 + i * 1.3, 0, () => c.box(5.7, 1.28, 0, 0.28 + i * 0.22, { bevel: 0.02 })); c.color(C.white); for (let i = 0; i < 4; i++) c.at(0, -1.98 + i * 1.3, 0.2, () => c.box(5.8, 0.1, 0, 0.12 + Math.min(2, i) * 0.22, { bevel: 0 }));
  c.at(0, -0.1, 0.5, () => { const sk = '#8a5a3c'; c.color(sk).tube([[0.15, -0.12, 2.3], [0.95, -0.12, 1.9], [0.75, -0.12, 0.85]], 0.23, 7).tube([[-0.05, 0.15, 2.3], [-0.75, 0.15, 1.6], [-1.7, 0.15, 1.75]], 0.23, 7); c.color('#f5e04a').at(0.88, -0.12, 0.62, () => c.box(0.65, 0.3, 0, 0.27, { bevel: 0.08 })).with(() => { c.at(-1.8, 0.15, 1.75).rotY(70); c.box(0.65, 0.3, -0.13, 0.27, { bevel: 0.08 }); });
    c.color('#2f5fb0').with(() => { c.at(0, 0, 2.15).rotY(12); c.scale(1, 0.72, 1); c.lathe([[0.42, 0], [0.5, 0.25], [0.44, 0.9], [0.6, 1.5], [0.35, 1.75], [0, 1.8]], 12); }); c.color(C.white).at(0.22, -0.46, 2.85, () => c.box(0.6, 0.08, 0, 0.5, { bevel: 0 })); c.color(sk).tube([[0.45, -0.42, 3.7], [0.0, -0.75, 3.0], [0.75, -0.85, 2.85]], 0.16, 6).tube([[0.35, 0.42, 3.7], [0.95, 0.7, 3.15], [1.45, 0.6, 3.75]], 0.16, 6); c.tube([[0.4, 0, 3.8], [0.48, 0, 4.15]], 0.17, 6); c.at(0.55, 0, 4.5, () => c.ball(0.46, 0, 11, 8)); c.color('#2b2024').at(0.45, 0.04, 4.62, () => c.ball(0.46, 0, 10, 7)); c.color(C.red).at(0.52, 0, 4.58, () => c.cyl(0.49, 0, 0.13, { seg: 12, bevel: 0 })); c.color(C.ink); c.at(0.78, -0.36, 4.47, () => c.ball(0.07, 0, 5, 3)); c.at(0.97, -0.13, 4.47, () => c.ball(0.07, 0, 5, 3)); });
});
extra('event-sauna-towel', (c) => {
  // hot stones, a bucket, and the towel in the air
  c.color('#6d4426').at(-0.9, 0.2, 0, () => c.box(3.2, 2.6, 0, 1.3, { bevel: 0.08 })); c.color('#a8703f'); for (let i = 0; i < 4; i++) c.at(-0.9, -1.14, 0.12 + i * 0.3, () => c.box(3.3, 0.12, 0, 0.2, { bevel: 0.02 })); c.glow(true).color('#ff7a3c').at(-0.9, 0.2, 1.25, () => c.box(2.7, 2.1, 0, 0.12, { bevel: 0 })); c.glow(false);
  for (let i = 0; i < 9; i++) c.color(i % 2 ? '#77736f' : '#8f8a84').blob(-1.8 + (i % 3) * 0.9, -0.5 + Math.floor(i / 3) * 0.7, 1.6 + (i === 4 ? 0.25 : 0), 0.52, { squash: 0.75, lump: 0.12, seg: 7, seed: i });
  c.color('#d9a566').at(1.85, -1.0, 0, () => { c.lathe([[0.72, 0], [0.85, 1.25], [0.75, 1.25], [0.68, 0.95], [0, 0.95]], 13); c.color(C.steel).cyl(0.8, 0.3, 0.12, { seg: 13, bevel: 0 }).cyl(0.84, 0.9, 0.12, { seg: 13, bevel: 0 }); }); c.color('#b9803f').tube([[1.7, -1.0, 1.0], [2.5, -0.6, 2.4]], 0.11, 5);
  const wave = (v: number): V3[] => arc(12, (t) => [-2.3 + t * 4.4, 0.1 + Math.sin(t * 7) * 0.5, 4.1 + v + Math.sin(t * 6.283) * 0.75 + t * 0.7]); for (let k = 0; k < 6; k++) c.color(k === 1 || k === 4 ? '#8fc3d6' : '#fffaf0').tube(wave(k * 0.24), 0.17, 4);
  c.color('#ffffff'); for (const [x, k] of [[-1.7, 0], [-0.6, 2]]) c.tube(arc(6, (t) => [x + Math.sin(t * 5 + k) * 0.25, 0.4, 2.2 + t * 1.6]), 0.14, 5);
});
extra('event-wood-chipper', (c) => {
  // last month's tree, on its way to being mulch
  c.color('#e8782f').at(0.4, 0, 0, () => { c.box(2.3, 1.7, 1.0, 1.7, { bevel: 0.14 }); }); c.color(C.dark).at(0.4, -0.88, 1.35, () => c.box(1.3, 0.1, 0, 0.75, { bevel: 0.03 })); c.color('#e8782f').at(-1.05, 0, 1.75, () => c.with(() => { c.rotY(-90); c.lathe([[0.55, 0], [1.05, 1.1], [0.95, 1.1], [0.45, 0]], 4); })); c.tube([[1.0, 0, 2.6], [1.1, 0, 3.9], [1.7, 0, 4.5], [2.3, 0, 4.3]], 0.33, 7);
  c.color('#24232b'); for (const y of [-0.98, 0.98]) c.at(0.5, y, 0.62, () => c.with(() => { c.rotX(90); c.cyl(0.62, -0.16, 0.32, { seg: 14, bevel: 0.05 }); c.color(C.steel).cyl(0.28, -0.19, 0.38, { seg: 9, bevel: 0 }).color('#24232b'); })); c.tube([[1.5, 0, 1.0], [2.8, 0, 0.55]], 0.12, 5);
  c.with(() => { c.at(-1.35, 0, 1.75).rotY(-80); c.color('#7a4a2c').cyl(0.16, 1.2, 0.8, { seg: 6, bevel: 0 }); c.color('#2f7a44'); for (const [z, r, h] of [[-0.3, 0.6, 0.8], [0.2, 0.85, 0.9], [0.75, 1.05, 0.9]]) c.at(0, 0, z, () => c.lathe([[0, 0], [r * 0.45, h * 0.35], [r, h], [0, h * 0.9]], 9)); });
  for (let i = 0; i < 12; i++) c.color(i % 3 ? '#d9a566' : '#5fa052').with(() => { const t = (i + 1) / 12; c.at(2.4 + Math.sin(i * 3) * 0.35, Math.sin(i * 1.7) * 0.5, 4.1 - t * t * 3.3).rotZ(i * 40).rotY(i * 60); c.box(0.26, 0.16, 0, 0.1, { bevel: 0 }); }); c.color('#c08a55').blob(2.35, 0, 0.25, 0.8, { squash: 0.6, lump: 0.12, seg: 8 });
});
extra('event-water-tower', (c) => {
  // Highbridge: eight sides of granite and a green hat
  const O = (r: number) => ngon(8, r, 0.3927); c.color('#5b8a4a').blob(0, 0.2, 0.1, 2.6, { squash: 0.3, lump: 0.06, seg: 11 }); c.color('#b9ab95').prism(O(1.45), 0.4, 0.7, { bevel: 0.05 }).prism(O(1.15), 1.0, 3.1, { bevel: 0.03 }); c.color('#cfc2ab').prism(O(1.32), 1.9, 0.16, { bevel: 0 }).prism(O(1.45), 3.95, 0.3, { bevel: 0.05 }); c.color('#b9ab95').prism(O(1.08), 4.2, 0.85, { bevel: 0.03 }); c.color('#cfc2ab').prism(O(1.3), 4.95, 0.16, { bevel: 0 });
  c.color('#6fae98').lathe([[1.28, 5.1], [0.6, 5.95], [0.42, 6.05], [0.42, 6.35], [0.3, 6.45], [0, 6.95]], 8); c.color('#4a4038'); for (const a of [-45, 0, 45]) c.with(() => { c.rotZ(a); for (const [z, h] of [[1.2, 0.45], [2.3, 0.5], [3.15, 0.5], [4.4, 0.42]]) c.at(0, -1.07, z, () => c.box(0.24, 0.1, 0, h, { bevel: 0 })); }); c.at(0, -1.36, 0.45, () => c.box(0.5, 0.12, 0, 0.6, { bevel: 0 }));
  c.color('#4f8f4a'); for (const [x, y, r] of [[-1.9, -0.7, 0.6], [1.95, -0.5, 0.7], [-1.6, 1.2, 0.7]]) c.blob(x, y, 0.9, r, { lump: 0.1, seg: 7, seed: r * 10 });
});
extra('event-bumper-car', (c) => {
  c.color(C.ice).cyl(2.8, 0, 0.25, { seg: 26, bevel: 0.1 }); c.color(C.white).tube(arc(12, (t) => [-2.2 + t * 3.2, -2.0 + Math.sin(t * 4) * 0.3, 0.26]), 0.05, 4);
  c.at(0, 0.1, 0.35, () => { c.color('#2f78c4').tube(arc(20, (t) => [Math.cos(t * 6.283) * 1.8, Math.sin(t * 6.283) * 1.5, 0.55]).slice(0, 20), 0.52, 9, true); c.color(C.gold); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.4; c.at(Math.cos(a) * 2.28, Math.sin(a) * 1.98, 0.55, () => c.ball(0.17, 0, 6, 4)); } c.color('#1f4f8a').cyl(1.45, 0.3, 0.7, { seg: 16, bevel: 0.1 }); c.color(C.red).at(0, 0.75, 0.9, () => c.box(1.7, 0.45, 0, 1.6, { bevel: 0.2 })).at(0, 0.2, 0.9, () => c.box(1.6, 1.0, 0, 0.35, { bevel: 0.12 }));
    // a driver, holding on
    c.color('#e8913c').at(0, 0.25, 1.2, () => c.lathe([[0.5, 0], [0.55, 0.6], [0.35, 1.15], [0, 1.2]], 10)); c.color(C.skin).at(0, 0.2, 2.75, () => c.ball(0.45, 0, 10, 7)); c.color('#7a4f8c').at(0, 0.24, 2.9, () => c.lathe([[0.5, 0], [0.46, 0.25], [0.25, 0.5], [0, 0.55]], 11)); c.color(C.white).at(0, 0.24, 3.5, () => c.ball(0.2, 0, 7, 5)); c.color(C.ink); for (const s of [-1, 1]) c.at(s * 0.16, -0.22, 2.75, () => c.ball(0.06, 0, 5, 3)); for (const s of [-1, 1]) { c.color('#e8913c').tube([[s * 0.45, 0.2, 2.1], [s * 0.85, -0.5, 1.75]], 0.15, 6); c.color(C.dark).tube([[s * 0.9, -0.55, 0.9], [s * 0.9, -0.6, 1.75]], 0.08, 5); c.color(C.red).at(s * 0.9, -0.6, 1.8, () => c.ball(0.17, 0, 7, 5)); } });
});
extra('event-elvis-jumpsuit', (c) => {
  const w = '#fffdf6'; c.color(w); for (const s of [-1, 1]) c.with(() => { c.at(s * 0.52, 0, 0.1).rotY(s * -6); c.lathe([[0.82, 0], [0.45, 1.0], [0.5, 2.2]], 11); }); c.with(() => { c.scale(1, 0.68, 1); c.lathe([[0.85, 2.0], [0.82, 2.6], [1.25, 4.0], [0.95, 4.4], [0.4, 4.6]], 15); });
  c.tube([[1.05, 0, 4.15], [1.75, -0.2, 3.5], [1.15, -0.85, 3.2]], 0.34, 7).tube([[-1.05, 0, 4.15], [-1.85, -0.1, 4.6], [-2.3, -0.2, 5.6]], 0.33, 7); c.color(C.skin).at(1.0, -0.95, 3.2, () => c.ball(0.27, 0, 7, 5)).at(-2.35, -0.2, 5.85, () => c.ball(0.28, 0, 7, 5)); c.color('#f5d9c4').at(0, -0.62, 3.45, () => c.slab([[0, 0], [0.42, 1.0], [-0.42, 1.0]], 0.25, { bevel: 0 }));
  c.color('#c9304a').at(0, 0.62, 0, () => c.slab([[-1.7, 1.6], [1.7, 1.6], [1.0, 4.45], [-1.0, 4.45]], 0.16, { bevel: 0.03 })); c.color(w); for (const s of [-1, 1]) c.with(() => { c.at(s * 0.52, 0.05, 4.35).rotY(s * 20).rotZ(s * -18); c.slab([[-0.45, 0], [0.42, 0], [0.55, 1.0], [-0.1, 0.85]], 0.14, { bevel: 0.03 }); });
  c.color(C.gold).with(() => { c.scale(1, 0.7, 1); c.lathe([[0.9, 2.15], [1.0, 2.2], [1.0, 2.62], [0.9, 2.65]], 15); }); c.color(C.red).at(0, -0.72, 2.4, () => c.ball(0.25, 0, 8, 5)); c.color(C.gold); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) c.at(s * (0.55 + i * 0.12), -0.72 - i * 0.01, 3.05 + i * 0.32, () => c.ball(0.11, 0, 5, 3)); for (let i = 0; i < 4; i++) c.at(s * (0.78 + (3 - i) * 0.07), -0.42 - (3 - i) * 0.06, 0.4 + i * 0.4, () => c.ball(0.1, 0, 5, 3)); }
  c.color(C.skin).at(0, -0.05, 5.1, () => { c.ball(0.55, 0, 12, 8); c.color('#1f1b24').blob(0, 0.08, 0.32, 0.6, { squash: 0.75, lump: 0.05, seg: 10 }); c.at(0.12, -0.42, 0.52, () => c.ball(0.27, 0, 8, 5)); for (const s of [-1, 1]) c.at(s * 0.5, -0.08, -0.1, () => c.box(0.14, 0.3, -0.25, 0.5, { bevel: 0.03 })); c.color(C.gold); c.at(0, -0.53, 0.0, () => c.box(0.8, 0.08, 0, 0.24, { bevel: 0.03 })); c.color('#5a3a5a'); for (const s of [-1, 1]) c.at(s * 0.21, -0.57, 0.04, () => c.box(0.3, 0.06, 0, 0.17, { bevel: 0 })); });
  c.color(C.dark).at(1.75, -1.35, 0, () => { c.cyl(0.45, 0, 0.12, { seg: 11, bevel: 0.03 }); c.cyl(0.06, 0.1, 3.3, { seg: 6, bevel: 0 }); }); c.color(C.steel).at(1.65, -1.4, 3.5, () => c.ball(0.23, 0, 8, 6));
});
extra('event-beach-sled', (c) => {
  // a dog sled, on sand
  c.color('#ecd08a').cyl(2.85, 0, 0.3, { seg: 24, bevel: 0.14 }); for (const y of [-0.65, 0.65]) c.color('#b9803f').tube([[2.2, y, 0.42], [-1.7, y, 0.42], [-2.35, y, 0.75], [-2.5, y, 1.35]], 0.13, 6); c.color('#a8703f'); for (const x of [-1.3, 0, 1.3]) for (const y of [-0.65, 0.65]) c.tube([[x, y, 0.42], [x + 0.1, y * 0.95, 1.2]], 0.1, 5); for (let i = 0; i < 4; i++) c.at(0.1, -0.58 + i * 0.39, 1.2, () => c.box(3.7, 0.3, 0, 0.16, { bevel: 0.03 }));
  c.color('#b9803f').tube([[1.9, -0.65, 1.2], [2.3, -0.65, 2.9], [2.3, 0.65, 2.9], [1.9, 0.65, 1.2]], 0.12, 6).tube([[-1.7, -0.65, 1.3], [1.95, -0.65, 2.0]], 0.09, 5).tube([[-1.7, 0.65, 1.3], [1.95, 0.65, 2.0]], 0.09, 5);
  c.color(C.red).at(0.9, 0, 1.36, () => c.box(1.2, 0.95, 0, 0.6, { bevel: 0.2 })); c.color('#5b8a4a').at(-0.3, 0, 1.36, () => c.box(0.95, 0.9, 0, 0.8, { bevel: 0.2 })); c.color(C.gold).at(-1.15, 0, 1.36, () => c.box(0.6, 0.8, 0, 0.45, { bevel: 0.1 }));
  c.color(C.dark).tube([[1.75, 0.75, 1.3], [1.8, 0.8, 5.4]], 0.08, 5); c.color('#3f78b5').at(0.95, 0.8, 4.35, () => c.slab([[-0.9, 0.5], [0.85, 0], [0.85, 1.05]], 0.1, { bevel: 0 })); c.color('#e9dcc0').tube([[-2.4, -0.65, 1.0], [-2.75, -1.2, 0.4], [-1.9, -1.8, 0.36], [-0.8, -1.6, 0.36]], 0.09, 5); c.tube([[-2.4, 0.65, 1.0], [-2.85, 0.2, 0.45], [-2.75, -1.2, 0.4]], 0.09, 5);
  c.color('#ff8f7a').at(1.2, -1.75, 0.3, () => c.with(() => { c.rotX(12); c.prism(Array.from({ length: 10 }, (_, i): V2 => { const a = (i / 10) * 6.283, r = i % 2 ? 0.2 : 0.48; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0, 0.14, { bevel: 0 }); }));
});
extra('event-acme-rocket', (c) => {
  // mail order, some assembly required
  c.color('#b9803f').at(-1.2, 0.9, 0, () => { c.box(2.6, 1.9, 0, 1.9, { bevel: 0.05 }); c.color('#a06a32'); for (const z of [0.1, 1.55]) c.box(2.7, 2.0, z, 0.24, { bevel: 0.03 }); }); c.color(C.ink).at(-1.2, -0.1, 0, () => { for (const [x, p] of [[-0.85, [[-0.18, 0], [0, 0.6], [0.18, 0]]], [-0.28, [[0.18, 0.5], [-0.05, 0.6], [-0.18, 0.3], [-0.05, 0], [0.18, 0.1]]], [0.3, [[-0.2, 0], [-0.18, 0.6], [0, 0.3], [0.18, 0.6], [0.2, 0]]], [0.88, [[0.17, 0.6], [-0.15, 0.6], [-0.15, 0.3], [0.1, 0.3], [-0.15, 0.3], [-0.15, 0], [0.17, 0]]]] as [number, [number, number][]][]) c.tube(p.map(([u, v]): V3 => [x + u, 0, 0.62 + v]), 0.07, 4); });
  c.with(() => { c.at(0.5, -0.5, 1.4).rotY(48); c.color('#d5342e').lathe([[0.45, -0.3], [0.72, 0.4], [0.75, 1.9], [0.5, 3.0], [0, 3.8]], 14); c.color(C.white).cyl(0.78, 1.1, 0.3, { seg: 14, bevel: 0 }); c.lathe([[0.55, 2.8], [0.52, 3.05], [0, 3.85]], 14); c.color(C.gold); for (let i = 0; i < 4; i++) c.with(() => { c.rotZ(i * 90 + 45); c.at(0.6, 0, 0, () => c.slab([[0, 1.1], [0.95, 0], [0.95, -0.6], [0, 0]], 0.14, { bevel: 0 })); }); c.color(C.dark).lathe([[0.4, -0.3], [0.55, -0.7], [0.4, -0.65]], 11); c.glow(true).color('#ffb03c').lathe([[0, -2.0], [0.42, -1.1], [0.36, -0.55], [0, -0.5]], 9); c.color('#fff3c9').lathe([[0, -1.5], [0.24, -0.95], [0, -0.5]], 7); c.glow(false); });
  c.color('#ffffff'); for (const [x, y, z, r] of [[-1.6, -1.4, 0.5, 0.6], [-0.8, -1.7, 0.4, 0.5], [-2.2, -0.9, 0.4, 0.45]]) c.blob(x, y, z, r, { lump: 0.1, seg: 7, seed: r * 9 });
});
extra('event-speedboat', (c) => {
  c.rotZ(-22); c.color(C.steel); for (const y of [-0.55, 0.55]) c.tube([[2.3, y, 0.62], [-1.2, y, 0.62], [-2.9, 0, 0.55]], 0.11, 5); c.color('#24232b'); for (const x of [0.7, 1.6]) for (const y of [-1.0, 1.0]) c.at(x, y, 0.42, () => c.with(() => { c.rotX(90); c.cyl(0.42, -0.13, 0.26, { seg: 12, bevel: 0.04 }); c.color(C.steel).cyl(0.18, -0.16, 0.32, { seg: 8, bevel: 0 }).color('#24232b'); }));
  const hull = (z: number, k: number): V3[] => [[2.6, -1.1 * k, z], [0, -1.15 * k, z], [-1.8, -0.75 * k, z + 0.12], [-3.0 - (z - 1) * 0.35, 0, z + 0.32], [-1.8, 0.75 * k, z + 0.12], [0, 1.15 * k, z], [2.6, 1.1 * k, z]];
  const deck = (k: number): V2[] => hull(0, k).map(([x, y]) => [x, y]); c.color(C.white).prism(deck(0.72), 0.75, 0.45, { bevel: 0.05 }).prism(deck(0.92), 1.15, 0.5, { bevel: 0.05 }); c.color('#d5342e').prism(deck(1.0), 1.6, 0.3, { bevel: 0.04 }); c.color(C.white).prism(deck(1.02), 1.88, 0.35, { bevel: 0.08 });
  c.color('#e9dcc0').at(1.1, 0, 2.15, () => c.box(2.3, 1.7, 0, 0.12, { bevel: 0.03 })); c.color('#2f5fb0'); for (const y of [-0.45, 0.45]) c.at(0.9, y, 2.2, () => { c.box(0.6, 0.65, 0, 0.35, { bevel: 0.08 }); c.at(0.32, 0, 0.1, () => c.box(0.2, 0.65, 0, 0.9, { bevel: 0.07 })); }); c.color('#9fd0e6').at(-0.35, 0, 2.15, () => c.with(() => { c.rotY(24); c.box(0.14, 1.75, 0, 1.0, { bevel: 0.03 }); })); c.color(C.dark).at(2.75, 0, 1.0, () => { c.box(0.6, 0.7, 0.9, 1.2, { bevel: 0.15 }); c.box(0.35, 0.3, 0, 1.0, { bevel: 0.03 }); });
});
extra('event-penguin-runner', (c) => {
  c.color('#eef6fa').cyl(2.8, 0, 0.25, { seg: 24, bevel: 0.12 }); c.color('#f0903c'); for (const [x, y, z] of [[-0.6, -0.5, 0.3], [0.65, 0.2, 0.6]]) { c.at(x, y, z, () => c.box(0.85, 1.15, 0, 0.26, { bevel: 0.1 })); }
  c.at(0, 0, 0.4, () => c.with(() => { c.rotY(-6).rotX(6); c.color('#2f3640').with(() => { c.scale(1, 0.88, 1); c.lathe([[0, 0], [1.1, 0.25], [1.5, 1.2], [1.35, 2.5], [0.95, 3.4], [0, 3.6]], 16); }); c.color('#fffdf6').with(() => { c.at(0, -0.38, 0.2); c.scale(0.8, 0.75, 0.88); c.lathe([[0, 0], [1.1, 0.25], [1.5, 1.2], [1.35, 2.5], [0.8, 3.2], [0, 3.3]], 14); });
    c.color('#2f3640').at(0, -0.02, 4.1, () => c.ball(1.05, 0, 13, 9)); c.color('#fffdf6'); for (const s of [-1, 1]) c.at(s * 0.36, -0.55, 4.05, () => c.ball(0.55, 0, 9, 7)); c.color('#f0903c').with(() => { c.at(0, -0.95, 3.95).rotX(98); c.cone(0.27, 0, 0.6, 7); }); c.color(C.ink); for (const s of [-1, 1]) c.at(s * 0.4, -1.05, 4.25, () => c.ball(0.13, 0, 6, 4));
    c.color(C.red).at(0, 0, 3.15, () => c.lathe([[1.0, 0], [1.2, 0.15], [1.15, 0.42], [0.95, 0.5]], 14)).tube([[0.8, 0.6, 3.4], [1.7, 0.9, 3.6], [2.5, 0.8, 3.2]], 0.24, 5); c.color(C.white).at(0, -1.3, 1.35, () => c.box(1.5, 0.1, 0, 1.0, { bevel: 0.02 })); c.color(C.blue).at(0, -1.36, 2.1, () => c.box(1.5, 0.08, 0, 0.25, { bevel: 0 })); c.color(C.ink).at(-0.38, -1.4, 1.47, () => { for (const x of [0, 0.55]) c.at(x, 0, 0, () => c.tube([[0.2, 0, 0.5], [0, 0, 0.5], [0, 0, 0.27], [0.22, 0, 0.27], [0.22, 0, 0], [0, 0, 0]], 0.05, 4)); });
    c.color('#2f3640').tube([[-1.2, 0, 2.7], [-2.0, -0.6, 2.3], [-1.9, -1.2, 2.7]], 0.25, 6).tube([[1.2, 0, 2.7], [2.0, 0.6, 2.2]], 0.27, 6); }));
});
extra('event-disco-ball', (c) => {
  const R = 1.9, z = 3.3; c.color('#6d7a86').at(0, 0, z, () => c.ball(R * 0.97, 0, 18, 12)); const cols = ['#dfe8ee', '#b4c4d0', '#f3f7f9', '#ffb3d1', '#dfe8ee', '#9fd8ff', '#c9d5dd', '#ffe08a'];
  for (let j = -4; j <= 3; j++) { const v = (j + 0.5) * 0.35, n = Math.max(4, Math.round(17 * Math.cos(v))); for (let i = 0; i < n; i++) { const u = (i / n) * 6.283; if (Math.sin(u) > 0.35) continue; c.color(cols[(i * 3 + (j + 4) * 5) % 8]).with(() => { c.at(0, 0, z).rotZ((u * 180) / Math.PI).rotY((-v * 180) / Math.PI); c.at(R * 0.97, 0, -0.25, () => c.box(0.12, 0.56, 0, 0.5, { bevel: 0 })); }); } }
  c.color(C.steel).at(0, 0, z + R - 0.1, () => c.cyl(0.35, 0, 0.3, { seg: 9, bevel: 0.05 })); c.tube([[0, 0, z + R], [0, 0, 6.4]], 0.08, 5); c.glow(true); for (const [x, y, r, col] of [[-2.0, -1.3, 0.42, '#ff7fb0'], [1.9, -1.5, 0.5, '#7fd0ff'], [0.2, -2.2, 0.36, '#ffe08a'], [2.3, 0.6, 0.36, '#a9f0a0'], [-2.3, 0.6, 0.34, '#c9a0ff']] as const) c.color(col).at(x, y, 0, () => c.cyl(r, 0, 0.09, { seg: 11, bevel: 0 })); c.glow(false);
});
extra('event-talking-drum', (c) => {
  c.color('#8a5230').lathe([[1.6, 0.3], [1.5, 0.7], [0.75, 2.1], [0.75, 2.7], [1.5, 4.1], [1.6, 4.5]], 18); c.color('#f3e2c0').cyl(1.5, 4.42, 0.2, { seg: 18, bevel: 0.05 }).cyl(1.5, 0.15, 0.2, { seg: 18, bevel: 0.05 }); c.color('#4a2c20'); for (const z of [0.42, 4.4]) c.tube(arc(18, (t) => [Math.cos(t * 6.283) * 1.66, Math.sin(t * 6.283) * 1.66, z]).slice(0, 18), 0.14, 5, true);
  c.color('#e9c98a'); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; c.tube([[Math.cos(a) * 1.68, Math.sin(a) * 1.68, 0.45], [Math.cos(a + 0.1) * 1.02, Math.sin(a + 0.1) * 1.02, 2.4], [Math.cos(a + 0.2) * 1.68, Math.sin(a + 0.2) * 1.68, 4.35]], 0.07, 3); } c.color('#c9364f').at(0, 0, 2.25, () => c.lathe([[1.02, 0], [1.14, 0.1], [1.14, 0.3], [1.02, 0.4]], 16));
  c.color(C.wood).tube([[2.4, -0.9, 5.7], [1.6, -0.7, 5.75], [0.6, -0.4, 5.4], [0.25, -0.3, 4.75]], 0.14, 6); c.color('#4a2c20').at(0.24, -0.3, 4.75, () => c.ball(0.24, 0, 7, 5));
});
extra('event-butter-churn', (c) => {
  c.color('#a8703f').at(-0.85, 0.3, 0, () => { c.lathe([[1.15, 0], [0.85, 3.0], [0.95, 3.05], [0.95, 3.35], [0, 3.4]], 14); c.color(C.steel); for (const [z, r] of [[0.35, 1.16], [1.5, 1.05], [2.6, 0.94]]) c.at(0, 0, z, () => c.lathe([[r, 0], [r + 0.05, 0.05], [r + 0.04, 0.22], [r - 0.03, 0.25]], 14)); c.color('#d9a566').cyl(0.13, 3.3, 2.5, { seg: 7, bevel: 0.03 }).cyl(0.36, 3.35, 0.25, { seg: 9, bevel: 0.05 }); });
  c.color('#c98a45').at(1.4, 0.6, 0, () => { c.blob(0, 0, 0.6, 1.15, { squash: 0.7, lump: 0.03, seg: 12 }); }); c.color('#f0d6a0'); for (const x of [-0.4, 0, 0.4]) c.tube([[1.4 + x - 0.15, -0.25, 1.28], [1.4 + x + 0.1, 0.9, 1.35]], 0.09, 4);
  c.color(C.white).at(0.9, -1.45, 0, () => c.cyl(1.05, 0, 0.15, { seg: 16, bevel: 0.05 })); c.color('#ffe27a').at(0.8, -1.4, 0.13, () => c.box(1.15, 0.7, 0, 0.55, { bevel: 0.08 })); c.color(C.steel).tube([[1.5, -2.0, 0.22], [1.95, -1.0, 0.24]], 0.08, 4);
});
