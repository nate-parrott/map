// What went by in the streets and on the water. Length along x, front at +x, in the same units as today's bus (about 1.36 m).
import { Clay, ngon, type SolidOpts, type V2, type V3 } from '../../clay.ts';

/** these are small on screen: one step round each edge does */
class Small extends Clay { prism(p: V2[], z0: number, h: number, o: SolidOpts = {}) { return super.prism(p, z0, h, { seg: 1, ...o }); } }
const made: { name: string; clay: Clay; lo: Clay }[] = [];
export const LIFE = made;
/** `far`: what stands in for it below about zoom 17, when there can be a hundred on screen: a few plain boxes */
function thing(name: string, build: (c: Clay) => void, far: (c: Clay) => void, reach = 3) { const make = (f: (c: Clay) => void) => { const c = new Small(); f(c); return c.bakeAO(48, reach); }; made.push({ name, clay: make(build), lo: make(far) }); }
const block = (c: Clay, x: number, y: number, z: number, l: number, w: number, h: number) => c.at(x, y, 0, () => c.box(l, w, z, h, { bevel: 0 }));
const farHorse = (c: Clay, x: number, y: number, [coat, , sock]: Coat, s = 1) => c.at(x, y, 0, () => { c.scale(s); c.color(coat); block(c, 0, 0, 0.72, 1.6, 0.6, 0.72); block(c, 0.95, 0, 1.2, 0.5, 0.36, 0.9); c.color(sock); for (const e of [1, -1] as const) c.leg(HIP * s, e, () => block(c, e * 0.5, 0, 0, 0.2, 0.5, 0.8)); });
/** a tapered post without cyl's rounded shoulder: a third of its triangles */
const post = (c: Clay, r: number, z0: number, h: number, seg = 6, top = r) => c.lathe([[r, z0], [top, z0 + h], [0, z0 + h]], seg);
const HIP = 0.86;
type Coat = [body: string, mane: string, sock: string];
const BAY: Coat = ['#8a5233', '#2f221d', '#3a2a22'], GREY: Coat = ['#c9c4ba', '#8d8882', '#77716b'], CHESTNUT: Coat = ['#a8653a', '#c98f58', '#e2d3bb'], BLACK: Coat = ['#4b3d38', '#231d1c', '#2b2423'];
/** nose at about x + 1.1; the far pair of legs steps against the near one, as at a trot */
export const horse = (c: Clay, x: number, y: number, [coat, mane, sock]: Coat, s = 1) => c.at(x, y, 0, () => {
  c.scale(s);
  c.color(coat).with(() => { c.at(0, 0, 1.06); c.scale(1.72, 0.74, 0.86); c.ball(0.46, 0, 8, 5); });
  c.at(-0.5, 0, 1.12, () => { c.scale(1, 0.86, 1); c.ball(0.36, 0, 7, 5); }); c.at(0.5, 0, 1.08, () => { c.scale(1, 0.8, 1.05); c.ball(0.35, 0, 7, 5); });
  c.with(() => { c.at(0.58, 0, 1.2).rotY(38); c.scale(1.15, 0.68, 1); post(c, 0.25, 0, 0.72, 8, 0.17); });
  c.with(() => { c.at(1.12, 0, 1.78).rotY(118); c.scale(1, 0.8, 1); post(c, 0.17, -0.14, 0.58, 8, 0.115); });
  for (const e of [-1, 1]) c.at(0.98, e * 0.08, 1.9, () => c.cone(0.06, 0, 0.2, 5));
  c.color(mane).with(() => { c.at(0.5, 0, 1.38).rotY(38); c.box(0.13, 0.09, 0, 0.66, { bevel: 0.03 }); });
  c.tube([[-0.8, 0, 1.3], [-0.98, 0, 1.12], [-1.02, 0, 0.62]], 0.085, 6);
  for (const [lx, ly] of [[0.52, 0.19], [0.52, -0.19], [-0.55, 0.2], [-0.55, -0.2]] as const) c.leg(HIP * s, lx * ly > 0 ? 1 : -1, () => c.at(lx, ly, 0, () => { c.color(coat); post(c, 0.085, 0.36, HIP - 0.3, 6, 0.13); c.color(sock); post(c, 0.075, 0, 0.38, 6); }));
});
/** two abreast, with their collars, the pole between them and the traces back to what they pull */
const team = (c: Clay, x: number, back: number, a: Coat, b: Coat, z = 0.62) => {
  horse(c, x, 0.42, a); horse(c, x, -0.42, b);
  c.color('#3b2b24').tube([[back, 0, z], [x + 0.6, 0, 0.95]], 0.05, 5);
  for (const y of [0.42, -0.42]) { c.tube(ngon(10, 0.33).map(([p, q]) => [x + 0.6 + q * 0.3, y + p * 0.86, 1.14 + q] as V3), 0.06, 5, true); for (const e of [-0.33, 0.33]) c.tube([[back, y + e * 0.8, z], [x + 0.55, y + e, 1.02]], 0.028, 4); }
};
const wheel = (c: Clay, x: number, y: number, r: number, col = '#c89a4e') => c.at(x, y, r, () => c.with(() => {
  c.rotX(90); c.color('#40342e').tube(ngon(14, r - 0.05).map(([p, q]) => [p, q, 0] as V3), 0.065, 5, true);
  c.color(col); post(c, 0.13, -0.09, 0.18, 7); for (let i = 0; i < 4; i++) c.with(() => { c.rotZ(i * 45); c.box(r * 2 - 0.1, 0.06, -0.03, 0.06, { bevel: 0 }); });
}));
const man = (c: Clay, x: number, y: number, z: number, coat = '#2f3b52', hat = '#26242a') => c.at(x, y, z, () => { c.color(coat); post(c, 0.2, 0, 0.62, 7, 0.15); c.color('#e3b590').ball(0.14, 0.74, 7, 5); c.color(hat); post(c, 0.2, 0.8, 0.05, 8).cyl(0.13, 0.82, 0.2, { seg: 8, bevel: 0.02 }); });

// A two-horse car: closed body on four small wheels, open platforms, clerestory. The body takes its line's colour.
thing('horsecar', (c) => {
  c.color('#4a3b33').box(4.9, 1.3, 0.32, 0.2, { bevel: 0.04 }); for (const x of [-0.85, 0.85]) for (const y of [-0.72, 0.72]) c.at(x, y, 0.34, () => c.with(() => { c.rotX(90); c.color('#5a5350'); post(c, 0.34, -0.07, 0.14, 10); }));
  c.color('#ffffff', 1).box(3.5, 1.72, 0.5, 0.78, { bevel: 0.05, r: 0.12 }); c.color('#f3e6c8').box(3.54, 1.76, 0.86, 0.12, { bevel: 0.02, r: 0.12 });
  c.color('#2f3e49').box(3.36, 1.56, 1.26, 0.66, { bevel: 0, r: 0.1 }); c.color('#f3e6c8'); for (let i = 0; i <= 6; i++) for (const y of [-0.8, 0.8]) c.at(-1.65 + i * 0.55, y, 0, () => c.box(0.13, 0.1, 1.26, 0.68, { bevel: 0.02 })); c.box(3.5, 1.72, 1.9, 0.14, { bevel: 0.04, r: 0.12 });
  c.color('#ffffff', 0.7).box(5.0, 1.86, 2.02, 0.13, { bevel: 0.05, r: 0.4 }); c.color('#e9dcc0').box(3.5, 0.95, 2.13, 0.2, { bevel: 0.03 }); c.color('#8b7f72').box(3.7, 1.15, 2.31, 0.12, { bevel: 0.05 });
  for (const e of [-1, 1]) { c.color('#6d5140').at(e * 2.12, 0, 0, () => c.box(0.78, 1.5, 0.42, 0.1, { bevel: 0.03 })); c.color('#ffffff', 1).at(e * 2.48, 0, 0, () => c.box(0.08, 1.4, 0.48, 0.62, { bevel: 0.03 })); c.color('#b98d45'); for (const y of [-0.72, 0.72]) c.at(e * 2.42, y, 0.5, () => post(c, 0.04, 0, 1.55, 5)); }
  man(c, 2.12, 0.1, 0.62); man(c, -2.12, -0.2, 0.62, '#37465f'); c.glow(true).color('#ffdf9a').at(2.44, 0, 0, () => c.ball(0.12, 1.98, 7, 5)); c.glow(false);
  team(c, 3.75, 2.5, BAY, GREY, 0.5);
}, (c) => {
  c.color('#ffffff', 1); block(c, 0, 0, 0.4, 4.8, 1.6, 0.85); c.color('#3d4a53'); block(c, 0, 0, 1.25, 3.5, 1.5, 0.75); c.color('#ffffff', 0.7); block(c, 0, 0, 2, 5, 1.86, 0.2); c.color('#8b7f72'); block(c, 0, 0, 2.2, 3.7, 1.1, 0.22);
  farHorse(c, 3.75, 0.42, BAY); farHorse(c, 3.75, -0.42, GREY);
});

// ---- 1865 and before, on the street
/** one horse between two shafts */
const shafts = (c: Clay, x: number, back: number, coat: Coat, z = 0.7) => { horse(c, x, 0, coat); c.color('#5b4030'); for (const y of [-0.34, 0.34]) c.tube([[back, y, z], [x + 0.55, y, 0.98]], 0.045, 4); c.color('#3b2b24').tube(ngon(10, 0.34).map(([p, q]) => [x + 0.6 + q * 0.3, p * 0.86, 1.14 + q] as V3), 0.065, 5, true); };
const farWheels = (c: Clay, xs: number[], y: number, r: number, col: string) => { c.color(col); for (const x of xs) block(c, x, 0, 0.02, r * 1.4, y * 2, r * 1.7); };
// A Broadway stage: high body on big wheels, driver up front, a door behind.
thing('omnibus', (c) => {
  for (const s of [-1, 1]) { wheel(c, 1.25, s * 0.82, 0.55, '#d8a63f'); wheel(c, -1.05, s * 0.84, 0.72, '#d8a63f'); }
  c.color('#4a3b33').box(3.7, 1.0, 0.72, 0.16, { bevel: 0.04 });
  c.color('#ffffff', 1).box(3.0, 1.44, 0.86, 0.66, { bevel: 0.06, r: 0.16 }); c.color('#f3e6c8').box(3.04, 1.48, 1.14, 0.1, { bevel: 0.02, r: 0.16 });
  c.color('#2f3e49').box(2.84, 1.34, 1.5, 0.6, { bevel: 0, r: 0.12 }); c.color('#f3e6c8'); for (let i = 0; i <= 5; i++) for (const y of [-0.68, 0.68]) c.at(-1.4 + i * 0.56, y, 0, () => c.box(0.13, 0.1, 1.5, 0.62, { bevel: 0.02 }));
  c.color('#f3e6c8').box(3.2, 1.6, 2.1, 0.18, { bevel: 0.07, r: 0.2 }); c.color('#6d5140').at(1.72, 0, 0, () => c.box(0.6, 1.1, 1.5, 0.12, { bevel: 0.03 })); c.at(2.0, 0, 0, () => c.box(0.1, 1.1, 0.95, 0.6, { bevel: 0.03 })); man(c, 1.7, 0, 1.62, '#5a4636'); c.color('#6d5140').at(-1.75, 0, 0, () => c.box(0.4, 0.6, 0.55, 0.08, { bevel: 0.02 }));
  team(c, 3.45, 1.9, CHESTNUT, BLACK, 0.8);
}, (c) => { farWheels(c, [1.25, -1.05], 0.84, 0.66, '#c89a4e'); c.color('#ffffff', 1); block(c, 0, 0, 0.8, 3, 1.44, 0.74); c.color('#3d4a53'); block(c, 0, 0, 1.5, 2.9, 1.36, 0.6); c.color('#f3e6c8'); block(c, 0, 0, 2.1, 3.2, 1.6, 0.2); farHorse(c, 3.45, 0.42, CHESTNUT); farHorse(c, 3.45, -0.42, BLACK); });
// A carter's wagon with its load.
thing('wagon', (c) => {
  for (const s of [-1, 1]) { wheel(c, 0.72, s * 0.72, 0.46, '#a8462f'); wheel(c, -0.95, s * 0.74, 0.58, '#a8462f'); }
  c.color('#ffffff', 1).box(2.9, 1.24, 0.74, 0.12, { bevel: 0.03 }); for (const s of [-1, 1]) c.at(0, s * 0.6, 0, () => c.box(2.9, 0.09, 0.84, 0.4, { bevel: 0.03 })); for (const x of [-1.42, 1.0]) c.at(x, 0, 0, () => c.box(0.09, 1.2, 0.84, 0.42, { bevel: 0.03 }));
  c.color('#d8c08c'); for (const [x, y] of [[-1, 0.25], [-0.95, -0.28], [-0.35, 0.24], [-0.38, -0.26]]) c.at(x, y, 0, () => c.ball(0.33, 1.14, 7, 5, 0.9)); c.color('#9b6b43'); for (const y of [-0.26, 0.28]) c.at(0.35, y, 0, () => { c.cyl(0.25, 0.86, 0.66, { seg: 8, bevel: 0.04 }); });
  c.color('#6d5140').at(1.16, 0, 0, () => c.box(0.4, 1.1, 1.16, 0.1, { bevel: 0.02 })); man(c, 1.14, 0.1, 1.24, '#7a5a3c', '#8a6a44');
  shafts(c, 2.75, 1.4, BAY);
}, (c) => { farWheels(c, [0.72, -0.95], 0.74, 0.52, '#8f4a34'); c.color('#ffffff', 1); block(c, 0, 0, 0.74, 2.9, 1.24, 0.5); c.color('#d8c08c'); block(c, -0.4, 0, 1.2, 1.9, 0.95, 0.42); c.color('#5a4636'); block(c, 1.1, 0, 1.2, 0.36, 0.4, 0.8); farHorse(c, 2.75, 0, BAY); });
// A private carriage with its hood up.
thing('carriage', (c) => {
  for (const s of [-1, 1]) { wheel(c, 0.8, s * 0.66, 0.44, '#d9c48e'); wheel(c, -0.75, s * 0.68, 0.6, '#d9c48e'); }
  c.color('#ffffff', 1).box(1.9, 1.1, 0.66, 0.5, { bevel: 0.12, r: 0.3 }); c.color('#7c3f35').at(-0.1, 0, 0, () => c.box(1.2, 0.86, 1.08, 0.2, { bevel: 0.08 }));
  c.color('#3a3236').with(() => { c.at(-0.62, 0, 1.12); c.box(1.05, 1.14, 0, 0.9, { bevel: 0.2, r: 0.2 }); }); c.color('#6d5140').at(0.92, 0, 0, () => c.box(0.45, 0.8, 1.1, 0.12, { bevel: 0.03 })); man(c, 0.9, 0, 1.2, '#2b3242');
  shafts(c, 2.5, 1.1, BLACK);
}, (c) => { farWheels(c, [0.8, -0.75], 0.68, 0.52, '#b7a478'); c.color('#ffffff', 1); block(c, 0, 0, 0.66, 1.9, 1.1, 0.5); c.color('#3a3236'); block(c, -0.6, 0, 1.12, 1.05, 1.1, 0.85); block(c, 0.9, 0, 1.1, 0.34, 0.36, 0.85); farHorse(c, 2.5, 0, BLACK); });

// ---- on the water: about 2.4 m a unit, bow at +x, the waterline at 0
const boat = (l: number, w: number, blunt = 0.45): V2[] => [[-l / 2, -w * blunt * 0.6], [-l * 0.36, -w / 2], [l * 0.2, -w / 2], [l * 0.4, -w * blunt * 0.6], [l / 2, 0], [l * 0.4, w * blunt * 0.6], [l * 0.2, w / 2], [-l * 0.36, w / 2], [-l / 2, w * blunt * 0.6]];
const both = (l: number, w: number): V2[] => [[-l / 2, -w * 0.24], [-l * 0.4, -w * 0.42], [-l * 0.2, -w / 2], [l * 0.2, -w / 2], [l * 0.4, -w * 0.42], [l / 2, -w * 0.24], [l / 2, w * 0.24], [l * 0.4, w * 0.42], [l * 0.2, w / 2], [-l * 0.2, w / 2], [-l * 0.4, w * 0.42], [-l / 2, w * 0.24]];
const flat = (c: Clay, p: V2[], z: number, h: number, taper = 1) => c.prism(p, z, h, { bevel: 0, taper });
const smoke = (c: Clay, x: number, z: number, s = 1) => { c.color('#d9d4cb'); for (const [dx, dz, r] of [[-0.15, 0.3, 0.32], [-0.75, 0.75, 0.46], [-1.6, 1.15, 0.6]]) c.at(x + dx * s, 0, 0, () => c.ball(r * s, z + dz * s, 7, 5)); };
const paddle = (c: Clay, x: number, w: number, r: number, col: string, seg = 14) => { for (const s of [-1, 1]) c.at(x, s * w, 0, () => c.with(() => { c.rotX(90); c.color('#fbf6ea'); c.lathe([[0, -0.36], [r, -0.36], [r, 0.36], [0, 0.36]], seg); c.color(col); c.lathe([[0, 0.38 * -s], [r * 0.55, 0.38 * -s], [r * 0.55, 0.42 * -s], [0, 0.42 * -s]], 10); })); };
// A double-ended paddle ferry.
const ferry = (far: boolean) => (c: Clay) => {
  c.color('#3d4a45'); flat(c, both(13.2, 4), -0.4, 1.1, 1.08); c.color('#fbf6ea'); flat(c, both(13.6, 4.8), 0.7, 0.3); c.color('#b9986a'); flat(c, both(13.2, 4.5), 1, 0.06);
  if (far) { c.color('#fbf6ea'); block(c, 0, 0, 1, 9.6, 3.9, 1.5); c.color('#4d5b63'); block(c, 0, 0, 1.5, 9.2, 3.96, 0.5); } else { c.color('#fbf6ea').box(9.6, 3.9, 1, 1.5, { bevel: 0.12, r: 0.4 }); c.color('#4d5b63'); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) c.at(-4.1 + i * 0.91, s * 1.96, 0, () => c.box(0.42, 0.06, 1.5, 0.6, { bevel: 0 })); }
  c.color('#ffffff', 1); block(c, 0, 0, 2.5, 10.4, 4.3, 0.22); c.color('#fbf6ea');
  for (const e of [-1, 1]) { c.at(e * 3.7, 0, 0, () => { c.color('#fbf6ea'); post(c, 0.62, 2.7, 0.95, far ? 6 : 8); c.color('#4d5b63'); post(c, 0.64, 3.05, 0.35, far ? 6 : 8); c.color('#ffffff', 0.8); c.lathe([[0.76, 3.6], [0, 4.05]], far ? 6 : 8); }); }
  paddle(c, 0, 2.2, 1.75, '#c9a24f', far ? 8 : 14); c.color('#2f2b2a'); c.at(0.9, 0, 0, () => post(c, 0.42, 2.7, 2.6, far ? 6 : 10)); smoke(c, 0.9, 5.2, 0.9);
  c.color('#6b5a48'); for (const s of [-0.4, 0.4]) c.tube([[-1.3, s, 2.7], [-0.7, 0, 4.3]], 0.09, 4); c.with(() => { c.at(-0.7, 0, 4.3).rotY(12); c.box(2.4, 0.22, 0, 0.26, { bevel: 0 }); });
};
thing('paddle-ferry', ferry(false), ferry(true));
// The Staten Island boat of the fifties: the same at both ends, two decks and one tall stack.
const island = (far: boolean) => (c: Clay) => {
  c.color('#4a4440'); flat(c, boat(15, 5.2), -0.4, 0.9, 1.1); c.color('#ffffff', 1); flat(c, boat(14.8, 5.2), 0.5, 0.9); for (const [z, l, w] of [[1.4, 11.6, 4.2], [2.7, 9.6, 3.6]] as const) { c.color('#ffffff', 1); block(c, 0, 0, z, l, w, 1.1); c.color('#3e4b54'); if (far) block(c, 0, 0, z + 0.4, l * 0.94, w + 0.06, 0.45); else for (let i = 0; i < l - 1; i++) for (const s of [-1, 1]) c.at(-l / 2 + 1 + i, s * w * 0.503, 0, () => c.box(0.6, 0.05, z + 0.4, 0.48, { bevel: 0 })); c.color('#e6dfcf'); block(c, 0, 0, z + 1.1, l + 0.9, w + 0.5, 0.18); }
  c.color('#ffffff', 1); for (const x of [-3.6, 3.6]) c.at(x, 0, 0, () => { c.box(1.2, 1.8, 3.95, 0.9, { bevel: far ? 0 : 0.08 }); }); c.color('#2f2b2a'); post(c, 0.5, 3.9, 2.1, far ? 6 : 12); smoke(c, 0, 6.2, 0.7);
};
thing('island-ferry', island(false), island(true));
// A Hudson River sidewheeler: long, low and white, two tall stacks abreast.
const steamer = (far: boolean) => (c: Clay) => {
  c.color('#fbf6ea'); flat(c, boat(19, 3.4), -0.4, 1.3, 1.1); flat(c, boat(18.4, 4.6), 0.9, 0.26); c.color('#b9986a'); flat(c, boat(17.8, 4.2), 1.16, 0.05);
  for (const [z, l, w, x] of [[1.16, 13, 3.4, -1.2], [2.6, 11, 2.7, -1.4]] as const) { c.color('#fbf6ea'); block(c, x, 0, z, l, w, 1.2); c.color('#56646b'); if (far) block(c, x, 0, z + 0.4, l * 0.95, w + 0.06, 0.5); else for (let i = 0; i < l - 1; i++) for (const s of [-1, 1]) c.at(x - l / 2 + 1 + i, s * w * 0.503, 0, () => c.box(0.45, 0.05, z + 0.4, 0.55, { bevel: 0 })); c.color('#e9ddc4'); block(c, x, 0, z + 1.2, l + 1.2, w + 0.9, 0.18); }
  c.color('#fbf6ea'); c.at(3.4, 0, 0, () => { post(c, 0.6, 3.95, 0.95, 8); c.color('#4d5b63'); post(c, 0.62, 4.3, 0.34, 8); c.color('#b5523f'); c.lathe([[0.74, 4.85], [0, 5.25]], 8); });
  paddle(c, 0.2, 2.35, 2.2, '#b5523f', far ? 8 : 16); for (const s of [-0.95, 0.95]) c.at(1.6, s, 0, () => { c.color('#2f2b2a'); post(c, 0.36, 2.8, 3.8, far ? 6 : 10); smoke(c, 0, 6.5, 0.8); });
  c.color('#6b5a48'); c.with(() => { c.at(-0.9, 0, 5.1).rotY(-14); c.box(3, 0.24, 0, 0.3, { bevel: 0 }); }); c.tube([[-1.7, 0, 3.9], [-0.9, 0, 5.2], [-0.1, 0, 3.9]], 0.1, 4);
  c.color('#4a6d9a'); c.at(-8.4, 0, 0, () => { post(c, 0.05, 1.2, 2.6, 4); c.at(-0.55, 0, 0, () => c.box(1, 0.05, 3.1, 0.6, { bevel: 0 })); });
};
thing('sidewheeler', steamer(false), steamer(true));
/** a fore-and-aft sail: gaff above, boom below, swung out `out` */
const gaff = (c: Clay, x: number, z: number, h: number, boom: number, out: number, col = '#f7eedb') => { c.color(col); const a: V3 = [x - boom, out, z], b: V3 = [x - boom * 0.72, out * 0.9, z + h * 0.98]; const s: V3[] = [[x - 0.1, 0, z + 0.06], a, b, [x - 0.1, 0, z + h * 0.76]]; sheet(c, s); c.color('#8a6a48').tube([[x, 0, z], a], 0.06, 4).tube([[x, 0, z + h * 0.76], b], 0.05, 4); };
/** cloth between points, with a face on each side */
function sheet(c: Clay, p: V3[]) {
  const [a, b] = p, yaw = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const q = p.map(([x, y, z]) => [((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l, z] as V2);
  for (const s of [1, -1]) c.with(() => { c.at(a[0], a[1], 0); c.rotZ(yaw).rotX(90 * s).prism(q.map(([x, z]) => [x, z * s]), 0, 0.05, { bevel: 0 }); });
}
const jib = (c: Clay, x: number, z: number, h: number, l: number, out: number, col = '#f7eedb') => { c.color(col); sheet(c, [[x + l, 0, z], [x + 0.25, out, z + 0.1], [x + 0.1, 0, z + h]]); };
const hullOf = (c: Clay, l: number, w: number, col: string, trim: string, deck = '#c79f68') => { c.color(col); flat(c, boat(l * 0.94, w * 0.9, 0.4), -0.35, 0.95, 1.1); c.color(trim); flat(c, boat(l, w, 0.4), 0.6, 0.2); c.color(deck); flat(c, boat(l * 0.95, w * 0.86, 0.4), 0.8, 0.04); };
const mast = (c: Clay, x: number, h: number, seg = 5) => c.color('#8a6a48').at(x, 0, 0, () => post(c, 0.11, 0.7, h, seg, 0.05));
// Two masts, for the coasting trade.
const schooner = (far: boolean) => (c: Clay) => {
  hullOf(c, 11.5, 2.9, '#3f4a4a', '#e9ddc4'); if (!far) { c.color('#e9ddc4').at(-3.6, 0, 0, () => c.box(1.6, 1.4, 0.8, 0.5, { bevel: 0.06 })); c.color('#8f6a45').at(0.3, 0, 0, () => c.box(1.1, 1.1, 0.8, 0.3, { bevel: 0.04 })); man(c, -4.6, 0.2, 0.84, '#5a4636'); }
  c.color('#8a6a48').tube([[5.2, 0, 0.9], [7.6, 0, 1.5]], 0.08, 4); mast(c, 2.1, 7.4); mast(c, -1.9, 7.8);
  gaff(c, 2.1, 1.7, 5.2, 3.3, 0.75); gaff(c, -1.9, 1.7, 5.6, 4.3, 0.9); jib(c, 2.1, 1.5, 5.6, 5.1, 0.35);
};
thing('schooner', schooner(false), schooner(true));
// One mast: the river's carrier for two hundred years.
const sloop = (far: boolean) => (c: Clay) => {
  hullOf(c, 9, 2.7, '#7a4a35', '#e9ddc4'); if (!far) { c.color('#e9ddc4').at(-2.9, 0, 0, () => c.box(1.3, 1.3, 0.8, 0.5, { bevel: 0.06 })); man(c, -3.8, 0.2, 0.84, '#46526b'); }
  c.color('#8a6a48').tube([[4.1, 0, 0.9], [6.4, 0, 1.45]], 0.08, 4); mast(c, 1.2, 8); gaff(c, 1.2, 1.6, 6, 5, 0.9); jib(c, 1.2, 1.4, 5.8, 5, 0.35);
};
thing('sloop', sloop(false), sloop(true));
// ---- before the steamboat
// Someone on horseback.
thing('rider', (c) => {
  horse(c, 0, 0, CHESTNUT); c.color('#5b4030').box(0.62, 0.62, 1.42, 0.1, { bevel: 0.04 }); c.color('#3b2b24'); for (const y of [-0.34, 0.34]) c.at(0.12, y, 0, () => post(c, 0.1, 0.72, 0.8, 5)); man(c, 0, 0, 1.46, '#ffffff', '#3b332c'); c.color('#3b2b24').tube([[0.1, 0.18, 1.95], [0.75, 0.1, 1.72]], 0.03, 4);
}, (c) => { farHorse(c, 0, 0, CHESTNUT); c.color('#6d5a46'); block(c, 0, 0, 1.44, 0.4, 0.42, 0.8); });
/** an open boat: hull, thwarts, and `n` at the oars */
const open = (c: Clay, l: number, w: number, n: number, far: boolean) => {
  c.color('#7a4a35'); flat(c, boat(l * 0.94, w * 0.86, 0.5), -0.25, 0.6, 1.1); c.color('#c79f68'); flat(c, boat(l, w, 0.5), 0.35, 0.12); c.color('#8a6a48'); flat(c, boat(l * 0.82, w * 0.66, 0.5), 0.47, 0.02);
  for (let i = 0; i < n; i++) { const x = l * 0.2 - i * 1.25; if (far) { c.color('#5a4636'); block(c, x, 0, 0.45, 0.4, 0.45, 0.8); } else man(c, x, 0, 0.45, i % 2 ? '#7a5a3c' : '#46526b', '#6d5140'); c.color('#d9b98a'); for (const s of [-1, 1]) c.tube([[x + 0.3, s * w * 0.4, 0.75], [x - 0.5, s * (w * 0.5 + 1.7), 0.05]], 0.06, 4); }
};
thing('rowboat', (c) => open(c, 6.4, 1.9, 2, false), (c) => open(c, 6.4, 1.9, 2, true));
// A ferry of the 1700s: a broad open boat with one sail, and people standing in it.
const sailing = (far: boolean) => (c: Clay) => { open(c, 8.4, 2.6, 0, far); mast(c, 1, 5.6); gaff(c, 1, 1.4, 4, 3.6, 0.8, '#efe2c6'); for (const [x, y, q] of [[-2.6, 0.2, '#46526b'], [-1.2, -0.5, '#7c3f35'], [2.4, 0.2, '#7a5a3c']] as const) if (far) { c.color(q); block(c, x, y, 0.45, 0.4, 0.4, 0.85); } else man(c, x, y, 0.45, q); };
thing('sail-ferry', sailing(false), sailing(true));
// A dugout with two paddlers.
thing('canoe', (c) => { c.color('#8a5f3c'); flat(c, boat(5.6, 0.95, 0.35), -0.15, 0.6, 1.1); c.color('#5b3d29'); flat(c, boat(4.9, 0.6, 0.35), 0.45, 0.03); for (const [x, s] of [[1.3, 1], [-1.4, -1]] as const) { c.color('#a5764f').at(x, 0, 0.35, () => { post(c, 0.19, 0, 0.6, 7, 0.15); }); c.color('#a5764f').at(x, 0, 0.35, () => c.ball(0.14, 0.74, 7, 5)); c.color('#2b2320').at(x - 0.03, 0, 0.35, () => c.ball(0.145, 0.79, 7, 5)); c.color('#d9b98a').tube([[x + 0.15, s * 0.15, 1], [x + 0.35, s * 0.75, 0]], 0.05, 4); } }, (c) => { c.color('#8a5f3c'); flat(c, boat(5.6, 0.95, 0.35), -0.15, 0.6, 1.1); c.color('#a5764f'); for (const x of [1.3, -1.4]) block(c, x, 0, 0.4, 0.34, 0.36, 0.8); });

// ---- on rails
// An el car: wooden, clerestory, an open gated platform at each end. The subway's and the railways' electric cars pass for the same at this size.
thing('el-car', (c) => {
  c.color('#3b322e').box(7.0, 1.5, 0.5, 0.22, { bevel: 0.04 }); for (const x of [-2.5, 2.5]) c.at(x, 0, 0, () => c.box(1.7, 1.3, 0.08, 0.44, { bevel: 0.06 }));
  c.color('#ffffff', 1).box(6.0, 1.86, 0.7, 0.72, { bevel: 0.05 }); c.color('#2f3e49').box(5.86, 1.72, 1.42, 0.6, { bevel: 0 }); c.color('#ffffff', 1); for (let i = 0; i <= 10; i++) for (const y of [-0.87, 0.87]) c.at(-2.9 + i * 0.58, y, 0, () => c.box(0.16, 0.1, 1.42, 0.62, { bevel: 0 })); c.box(6.0, 1.86, 2.0, 0.16, { bevel: 0.03 });
  c.color('#8f8478').box(7.0, 1.96, 2.14, 0.14, { bevel: 0.06, r: 0.3 }).box(6.2, 1.0, 2.26, 0.24, { bevel: 0.07 });
  c.color('#5a5350'); for (const e of [-1, 1]) { for (const y of [-0.8, 0, 0.8]) c.at(e * 3.42, y, 0.7, () => post(c, 0.045, 0, 1.46, 4)); c.at(e * 3.42, 0, 0, () => c.box(0.05, 1.6, 1.18, 0.07, { bevel: 0 })); }
}, (c) => { c.color('#3b322e'); block(c, 0, 0, 0.1, 6.8, 1.3, 0.6); c.color('#ffffff', 1); block(c, 0, 0, 0.7, 6.4, 1.86, 0.72); c.color('#3d4a53'); block(c, 0, 0, 1.42, 6.1, 1.76, 0.6); c.color('#8f8478'); block(c, 0, 0, 2.02, 7, 1.96, 0.3); });
// A subway car of the fifties: closed ends, a rounded roof, doors along the side.
thing('subway-car', (c) => {
  c.color('#2b2a2d').box(6.4, 1.4, 0.12, 0.44, { bevel: 0.05 }); c.color('#ffffff', 1).box(7.0, 1.9, 0.56, 0.86, { bevel: 0.06 }); c.color('#2f3e49').box(6.94, 1.78, 1.42, 0.5, { bevel: 0 }); c.color('#ffffff', 1);
  for (let i = 0; i <= 8; i++) for (const y of [-0.89, 0.89]) c.at(-3.4 + i * 0.85, y, 0, () => c.box(i % 3 === 1 ? 0.34 : 0.2, 0.1, 1.42, 0.5, { bevel: 0 })); c.box(7.0, 1.9, 1.9, 0.18, { bevel: 0.04 });
  c.color('#77736d').box(6.9, 1.7, 2.06, 0.26, { bevel: 0.12, r: 0.3 }); c.color('#5b5853'); for (const x of [-1.7, 1.7]) c.at(x, 0, 0, () => c.box(1.3, 0.7, 2.3, 0.14, { bevel: 0.04 }));
}, (c) => { c.color('#2b2a2d'); block(c, 0, 0, 0.12, 6.4, 1.4, 0.44); c.color('#ffffff', 1); block(c, 0, 0, 0.56, 7, 1.9, 0.86); c.color('#3d4a53'); block(c, 0, 0, 1.42, 6.9, 1.8, 0.5); c.color('#77736d'); block(c, 0, 0, 1.92, 6.9, 1.8, 0.36); });
// A streamlined trolley with its pole up.
thing('trolley', (c) => {
  c.color('#2b2a2d').box(4.8, 1.4, 0.12, 0.4, { bevel: 0.05 }); c.color('#ffffff', 1).box(5.6, 1.86, 0.4, 0.92, { bevel: 0.2, r: 0.5 }); c.color('#2f3e49').box(5.36, 1.76, 1.32, 0.56, { bevel: 0, r: 0.46 }); c.color('#f1e6cc');
  for (let i = 0; i <= 6; i++) for (const y of [-0.87, 0.87]) c.at(-2.1 + i * 0.7, y, 0, () => c.box(0.14, 0.1, 1.32, 0.56, { bevel: 0 })); c.box(5.5, 1.84, 1.86, 0.34, { bevel: 0.14, r: 0.5 });
  c.color('#3a3836').tube([[-0.6, 0, 2.2], [-2.7, 0, 3.3]], 0.045, 4); c.glow(true).color('#ffe2a6').at(2.76, 0, 0.72, () => c.ball(0.14, 0, 7, 5)); c.glow(false);
}, (c) => { c.color('#ffffff', 1); block(c, 0, 0, 0.3, 5.6, 1.86, 1.02); c.color('#3d4a53'); block(c, 0, 0, 1.32, 5.4, 1.78, 0.56); c.color('#f1e6cc'); block(c, 0, 0, 1.88, 5.5, 1.84, 0.32); });
// An electric streetcar, as the horsecar grown up: open platforms, clerestory. Manhattan's took their power from a slot between the rails, so no pole there.
const streetcar = (pole: boolean) => [(c: Clay) => {
  c.color('#3b322e').box(2.4, 1.3, 0.1, 0.46, { bevel: 0.05 }); c.color('#4a3b33').box(6.3, 1.4, 0.46, 0.14, { bevel: 0.03 });
  c.color('#ffffff', 1).box(4.5, 1.8, 0.58, 0.8, { bevel: 0.05, r: 0.1 }); c.color('#f3e6c8').box(4.54, 1.84, 0.98, 0.1, { bevel: 0, r: 0.1 }); c.color('#2f3e49').box(4.36, 1.66, 1.36, 0.66, { bevel: 0, r: 0.08 });
  c.color('#f3e6c8'); for (let i = 0; i <= 8; i++) for (const y of [-0.85, 0.85]) c.at(-2.16 + i * 0.54, y, 0, () => c.box(0.13, 0.1, 1.36, 0.68, { bevel: 0 })); c.box(4.5, 1.8, 2.0, 0.13, { bevel: 0.03, r: 0.1 });
  c.color('#8b7f72').box(6.4, 1.92, 2.12, 0.13, { bevel: 0.05, r: 0.5 }); c.color('#e9dcc0').box(4.8, 0.95, 2.24, 0.2, { bevel: 0 }); c.color('#8b7f72').box(5.0, 1.12, 2.42, 0.11, { bevel: 0.04 });
  for (const e of [-1, 1]) { c.color('#ffffff', 1).at(e * 3.06, 0, 0, () => c.box(0.1, 1.5, 0.52, 0.74, { bevel: 0.03 })); c.color('#6d5140'); for (const y of [-0.76, 0.76]) c.at(e * 3.0, y, 0.5, () => post(c, 0.05, 0, 1.64, 5)); }
  man(c, 2.66, 0, 0.6, '#2b3a52'); if (pole) c.color('#3a3836').tube([[-0.4, 0, 2.5], [-2.7, 0, 3.6]], 0.045, 4); c.glow(true).color('#ffe2a6').at(3.14, 0, 1.0, () => c.ball(0.13, 0, 7, 5)); c.glow(false);
}, (c: Clay) => { c.color('#ffffff', 1); block(c, 0, 0, 0.3, 6.1, 1.7, 1.06); c.color('#3d4a53'); block(c, 0, 0, 1.36, 4.4, 1.7, 0.72); c.color('#8b7f72'); block(c, 0, 0, 2.08, 6.4, 1.92, 0.18); block(c, 0, 0, 2.26, 5, 1.1, 0.24); }] as const;
thing('streetcar', ...streetcar(false)); thing('streetcar-pole', ...streetcar(true));
// A motor bus of the Fifth Avenue Coach Company: closed below, open on top, the stairs behind.
thing('motor-coach', (c) => {
  for (const x of [-1.35, 1.5]) for (const y of [-0.78, 0.78]) wheel(c, x, y, 0.42, '#b9a27a'); c.color('#4a3b33').box(4.6, 1.2, 0.46, 0.14, { bevel: 0.03 });
  c.color('#ffffff', 1).at(-0.35, 0, 0, () => c.box(3.1, 1.6, 0.6, 0.74, { bevel: 0.05, r: 0.1 })); c.color('#2f3e49').at(-0.35, 0, 0, () => c.box(2.96, 1.48, 1.32, 0.62, { bevel: 0 })); c.color('#f3e6c8'); for (let i = 0; i <= 5; i++) for (const y of [-0.75, 0.75]) c.at(-1.83 + i * 0.592, y, 0, () => c.box(0.13, 0.1, 1.32, 0.64, { bevel: 0 }));
  c.at(-0.2, 0, 0, () => c.box(3.6, 1.7, 1.92, 0.14, { bevel: 0.04 })); c.color('#ffffff', 1); for (const y of [-0.82, 0.82]) c.at(-0.2, y, 0, () => c.box(3.6, 0.07, 2.06, 0.42, { bevel: 0 })); for (const x of [-1.96, 1.56]) c.at(x, 0, 0, () => c.box(0.07, 1.66, 2.06, 0.42, { bevel: 0 }));
  c.color('#a9713f'); for (let i = 0; i < 4; i++) c.at(-1.4 + i * 0.8, 0, 0, () => c.box(0.34, 1.3, 2.06, 0.26, { bevel: 0.03 })); man(c, -0.35, 0.36, 2.12, '#6b3434', '#d8c08c'); man(c, 0.45, -0.35, 2.12, '#3f4a63', '#8a6a44');
  c.color('#ffffff', 1).at(1.98, 0, 0, () => c.box(0.95, 0.9, 0.6, 0.56, { bevel: 0.08 })); man(c, 1.42, 0.2, 1.0, '#4a4034'); c.color('#b98d45').at(2.48, 0, 0, () => c.box(0.08, 0.7, 0.62, 0.5, { bevel: 0.02 }));
  c.color('#4a3b33').tube([[-2.1, -0.5, 0.6], [-2.55, -0.1, 1.3], [-2.1, 0.5, 2.1]], 0.07, 4); c.glow(true).color('#ffe2a6'); for (const y of [-0.5, 0.5]) c.at(2.5, y, 0.8, () => c.ball(0.12, 0, 6, 4)); c.glow(false);
}, (c) => { farWheels(c, [-1.35, 1.5], 0.78, 0.44, '#7b6a50'); c.color('#ffffff', 1); block(c, -0.35, 0, 0.5, 3.1, 1.6, 0.82); block(c, 1.98, 0, 0.55, 0.95, 0.9, 0.6); c.color('#3d4a53'); block(c, -0.35, 0, 1.32, 3, 1.5, 0.62); c.color('#ffffff', 1); block(c, -0.2, 0, 1.94, 3.6, 1.7, 0.5); });
// An open motorcar of about 1910, its hood folded down behind.
thing('motorcar', (c) => {
  for (const x of [-0.95, 1.0]) for (const y of [-0.6, 0.6]) wheel(c, x, y, 0.4, '#c9ab74'); c.color('#33302f').box(2.7, 0.8, 0.44, 0.12, { bevel: 0.03 }); for (const s of [-1, 1]) { c.at(1.0, s * 0.62, 0, () => c.box(0.98, 0.3, 0.82, 0.08, { bevel: 0.03 })); c.at(-0.95, s * 0.62, 0, () => c.box(0.98, 0.3, 0.82, 0.08, { bevel: 0.03 })); c.at(0.02, s * 0.66, 0, () => c.box(1.1, 0.26, 0.44, 0.07, { bevel: 0.02 })); }
  c.color('#ffffff', 1).at(-0.6, 0, 0, () => c.box(1.75, 1.06, 0.56, 0.62, { bevel: 0.08, r: 0.12 })); c.at(0.94, 0, 0, () => c.box(0.92, 0.72, 0.56, 0.5, { bevel: 0.08 })); c.color('#b98d45').at(1.44, 0, 0, () => c.box(0.1, 0.7, 0.54, 0.56, { bevel: 0.03 }));
  c.color('#5b3b30'); for (const x of [-0.08, -0.95]) c.at(x, 0, 0, () => c.box(0.2, 0.96, 1.1, 0.3, { bevel: 0.06 })); c.color('#3a3236').at(-1.5, 0, 0, () => c.box(0.34, 1.12, 1.12, 0.26, { bevel: 0.1 }));
  man(c, 0.14, 0.24, 1.02, '#4a4034', '#8a6a44'); man(c, -0.72, -0.24, 1.02, '#6b3434', '#d8c08c'); c.color('#5a5350').tube([[0.62, 0.24, 1.0], [0.4, 0.24, 1.32]], 0.03, 4);
  c.glow(true).color('#ffe2a6'); for (const y of [-0.42, 0.42]) c.at(1.46, y, 1.0, () => c.ball(0.11, 0, 6, 4)); c.glow(false);
}, (c) => { farWheels(c, [-0.95, 1.0], 0.62, 0.42, '#5d5248'); c.color('#ffffff', 1); block(c, -0.6, 0, 0.44, 1.75, 1.06, 0.74); block(c, 0.96, 0, 0.44, 1.0, 0.74, 0.62); c.color('#3a3236'); block(c, -1.5, 0, 1.1, 0.34, 1.1, 0.28); c.color('#4a4034'); block(c, 0.14, 0.2, 1.1, 0.34, 0.36, 0.7); });
// A steam engine with its tender, and the coaches it pulls.
thing('steam-engine', (c) => {
  c.color('#2f2d30').box(5.0, 1.3, 0.62, 0.2, { bevel: 0.04 }); c.with(() => { c.at(0.9, 0, 1.42).rotY(90); post(c, 0.56, -1.5, 3.1, 12); }); c.color('#4a474a').with(() => { c.at(2.3, 0, 1.42).rotY(90); post(c, 0.6, 0, 0.3, 12); });
  c.color('#2f2d30').at(2.2, 0, 1.8, () => post(c, 0.17, 0, 0.85, 8, 0.24)); c.color('#b98d45').at(1.1, 0, 1.86, () => c.ball(0.26, 0.05, 8, 5)); c.at(0.3, 0, 1.86, () => c.ball(0.22, 0.04, 8, 5));
  c.color('#3d3a3c').at(-1.35, 0, 0, () => { c.box(1.3, 1.7, 0.8, 1.3, { bevel: 0.04 }); c.box(1.5, 1.86, 2.24, 0.14, { bevel: 0.05 }); }); c.color('#b9c3c4').at(-1.35, 0, 0, () => c.box(0.8, 1.74, 1.56, 0.46, { bevel: 0 }));
  c.color('#5a5350'); for (const s of [-1, 1]) { for (const x of [-0.9, 0.35]) c.at(x, s * 0.68, 0.55, () => c.with(() => { c.rotX(90); post(c, 0.55, -0.07, 0.14, 12); })); for (const x of [1.45, 2.05]) c.at(x, s * 0.62, 0.3, () => c.with(() => { c.rotX(90); post(c, 0.3, -0.06, 0.12, 9); })); }
  c.color('#a8462f').at(2.75, 0, 0, () => c.box(0.3, 1.3, 0.1, 0.5, { bevel: 0.03 })); c.glow(true).color('#ffdf9a').at(2.62, 0, 0, () => c.ball(0.14, 2.0, 7, 5)); c.glow(false);
  c.color('#3d3a3c').at(-3.45, 0, 0, () => { c.box(2.3, 1.6, 0.55, 1.05, { bevel: 0.05 }); c.color('#231f20').box(1.9, 1.2, 1.56, 0.2, { bevel: 0.08 }); c.color('#5a5350').box(1.9, 1.2, 0.1, 0.46, { bevel: 0.04 }); });
}, (c) => { c.color('#2f2d30'); block(c, 0.9, 0, 0.1, 3.6, 1.1, 1.85); block(c, 2.2, 0, 1.9, 0.4, 0.4, 0.8); c.color('#3d3a3c'); block(c, -1.35, 0, 0.3, 1.4, 1.8, 2.05); block(c, -3.45, 0, 0.2, 2.3, 1.6, 1.45); });
thing('coach', (c) => {
  for (const x of [-2.4, 2.4]) c.color('#3b322e').at(x, 0, 0, () => c.box(1.7, 1.3, 0.08, 0.5, { bevel: 0.06 })); c.color('#ffffff', 1).box(6.6, 1.86, 0.56, 0.8, { bevel: 0.05 }); c.color('#e9dcb0').box(6.4, 1.78, 1.36, 0.6, { bevel: 0 }); c.color('#ffffff', 1); for (let i = 0; i <= 11; i++) for (const y of [-0.87, 0.87]) c.at(-3.2 + i * 0.582, y, 0, () => c.box(0.2, 0.1, 1.36, 0.62, { bevel: 0 })); c.box(6.6, 1.86, 1.94, 0.14, { bevel: 0.03 });
  c.color('#6f6a66').box(7.0, 1.94, 2.06, 0.14, { bevel: 0.06, r: 0.3 }).box(6.2, 0.95, 2.18, 0.24, { bevel: 0.07 });
}, (c) => { c.color('#3b322e'); block(c, 0, 0, 0.1, 6.4, 1.3, 0.5); c.color('#ffffff', 1); block(c, 0, 0, 0.56, 6.6, 1.86, 0.8); c.color('#d9cda6'); block(c, 0, 0, 1.36, 6.4, 1.78, 0.62); c.color('#6f6a66'); block(c, 0, 0, 1.98, 7, 1.94, 0.3); });
