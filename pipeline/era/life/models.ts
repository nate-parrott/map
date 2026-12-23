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
