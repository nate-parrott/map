// Hand-sculpted landmarks. Roughly 10 units across; -y is the front.
import { archShape, Clay, ellipse, ngon, rect, type V2, type V3 } from '../clay.ts';
import { screen, ticker } from './screens.ts';

export type Landmark = {
  id: string; name: string; lon: number; lat: number;
  /** 1 = city icon … 4 = neighbourhood favourite */
  rank: 1 | 2 | 3 | 4;
  /**
   * Compass bearing the model's front (-y) looks along. Unless `snap` is false the baker
   * squares it up with the real building's walls, so this only has to pick the right side.
   */
  front: number; snap?: boolean;
  scale: number; unitMeters: number;
  /** GTFS stop this building is the station for: it replaces the generic station pin */
  station?: string;
  clay: Clay; lo: Clay;
  /** bridges: real length in metres, stretched along x */
  span?: { road: string; main: number; total: number; /** lon/lat ends when OSM has no named deck */ ends?: [V2, V2] };
  water?: boolean;
  /** stands right by (or under) another landmark, so from this zoom on the two may overlap */
  beside?: [id: string, from: number];
};
export const LANDMARKS: Landmark[] = [];

export const P = {
  limestone: '#eadcc0', sand: '#e2c79b', cream: '#f6ead2', brick: '#c0593f', brown: '#8d5b45', terracotta: '#d98a5f',
  slate: '#5c7a8c', teal: '#4aa39a', verdigris: '#7fbfa8', gold: '#f0bd4f', dark: '#3d3a40', steel: '#8fa3ad',
  glass: '#8cc4d6', red: '#d5473c', green: '#7fb356', white: '#fbf5e8', grey: '#b9b1a7', orange: '#ee8a3c', blue: '#3f78b5', pink: '#eaa08c',
};
export function add(l: Omit<Landmark, 'clay' | 'lo'>, build: (c: Clay) => void) {
  const make = (q: number) => { Clay.quality = q; const c = new Clay(); build(c); Clay.quality = 1; return c.bakeAO(q < 1 ? 16 : 56); };
  LANDMARKS.push({ ...l, clay: make(1), lo: make(0.5) });
}
export const ring = (n: number, r: number, f: (x: number, y: number, a: number) => void) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a); } };
export const columns = (c: Clay, n: number, w: number, y: number, z: number, h: number, r: number) => {
  for (let i = 0; i < n; i++) c.at(-w / 2 + (w * i) / (n - 1), y, z, () => { c.lathe([[r * 1.25, 0], [r * 1.25, r * 0.5], [r, r * 0.6], [r * 0.88, h - r * 0.7], [r * 1.25, h - r * 0.4], [r * 1.25, h]], 9); });
};
export const pediment = (c: Clay, w: number, y: number, z: number, h: number, d: number) => c.at(0, y, 0, () => c.slab([[-w / 2, z], [w / 2, z], [0, z + h]], d, { bevel: 0.1 }));
export const steps = (c: Clay, w: number, y: number, n: number, rise: number, run: number) => { for (let i = 0; i < n; i++) c.at(0, y - run * (n - i - 1), 0, () => c.box(w + (n - i) * 0.15, run * 1.6, 0, rise * (i + 1), { bevel: 0.06 })); };
export const tree = (c: Clay, x: number, y: number, s: number, z = 0) => c.at(x, y, z, () => { c.scale(s); c.color('#7a5138').cyl(0.22, 0, 0.9, { seg: 6, bevel: 0 }); c.color(P.green).blob(0, 0, 1.5, 0.95, { seed: x + y, seg: 8 }); });
export const flag = (c: Clay, x: number, y: number, z: number, h: number, col = P.red) => c.at(x, y, z, () => { c.color(P.white).cyl(0.06, 0, h, { seg: 5, bevel: 0 }); c.color(col).at(0.5, 0, h - 0.65, () => c.box(0.9, 0.1, 0, 0.55, { bevel: 0.04 })); });

// ------------------------------------------------------------- Park Slope & around
add({ id: 'gap-arch', name: 'Soldiers’ & Sailors’ Arch', lon: -73.9699, lat: 40.67299, rank: 2, front: 172, snap: false, scale: 1.15, unitMeters: 2.6 }, (c) => {
  c.color('#d9cdb4').cyl(6.6, 0, 0.35, { bevel: 0.15, seg: 40 });
  c.color(P.limestone);
  const outer: V2[] = [[-4.3, 0.3], [4.3, 0.3], [4.3, 8.2], [-4.3, 8.2]];
  c.slab(outer, 3, { holes: [archShape(4.0, 6.1, 14, 0.31).map(([x, z]) => [x, z] as V2)], bevel: 0.16 });
  c.color(P.cream);
  c.at(0, 0, 0, () => c.box(9.2, 3.7, 7.1, 0.55, { bevel: 0.18 }));
  c.box(8.0, 3.2, 8.1, 1.2, { bevel: 0.2 }); c.box(8.7, 3.6, 9.2, 0.4, { bevel: 0.15 });
  for (const s of [-1, 1]) for (const y of [-1, 1]) c.at(s * 3.2, y * 1.6, 0, () => { c.box(1.7, 0.7, 0.3, 1.6, { bevel: 0.12 }); c.cyl(0.42, 1.9, 4.6, { seg: 10 }); });
  // bronze groups
  c.color('#6e8f78');
  for (const s of [-1, 1]) c.at(s * 3.1, -2.1, 1.9, () => { c.ball(0.6, 0.7, 10, 6); c.ball(0.42, 1.7, 8, 6); c.at(0.5, 0, 0, () => c.ball(0.45, 0.6, 8, 6)); });
  c.at(0, 0, 9.5, () => {
    for (const x of [-1.9, -0.65, 0.65, 1.9]) c.at(x, -0.75, 0, () => { c.ball(0.5, 0.75, 8, 6, 0.8); c.at(0, -0.55, 0, () => c.ball(0.33, 1.25, 8, 6, 1.2)); for (const l of [-0.2, 0.2]) c.at(l, -0.2, 0, () => c.cyl(0.11, 0, 0.6, { seg: 5, bevel: 0 })); });
    c.at(0, 0.6, 0, () => { c.box(1.6, 1.1, 0.2, 0.9, { bevel: 0.2 }); c.cone(0.5, 1.0, 1.9, 10, 0.4); c.ball(0.32, 3.1, 8, 6); for (const s of [-1, 1]) c.at(s * 0.55, 0.1, 2.1, () => c.slab([[0, 0], [s * 0.9, 0.7], [s * 0.7, 1.3], [0, 0.6]].map(([x, z]) => [x, z] as V2), 0.2, { bevel: 0.06 })); });
  });
});
add({ id: 'bk-library', name: 'Brooklyn Public Library', lon: -73.96815, lat: 40.67235, rank: 2, front: 303, snap: false, scale: 0.95, unitMeters: 7.5 }, (c) => {
  c.color(P.limestone);
  c.with(() => { c.rotZ(38); c.at(5.4, 0.6, 0, () => c.box(9, 5, 0, 3.6, { bevel: 0.2, win: [1.1, 1.6] })); });
  c.with(() => { c.rotZ(-38); c.at(-5.4, 0.6, 0, () => c.box(9, 5, 0, 3.6, { bevel: 0.2, win: [1.1, 1.6] })); });
  c.prism([[-4.2, -2], [-2.6, -3.1], [2.6, -3.1], [4.2, -2], [3, 3.5], [-3, 3.5]], 0, 5.0, { bevel: 0.22 });
  c.color('#4b3d33').at(0, -3.05, 0.4, () => c.slab(rect(3.2, 3.9).map(([x, z]) => [x, z + 1.95]), 0.35, { bevel: 0.06 }));
  c.color(P.gold); for (let i = -1; i <= 1; i++) c.at(i * 0.95, -3.25, 0.45, () => c.slab(rect(0.55, 3.5).map(([x, z]) => [x, z + 1.8]), 0.25, { bevel: 0.05 }));
  for (const s of [-1, 1]) c.at(s * 2.15, -3.2, 0, () => { c.color(P.cream).box(0.8, 0.7, 0, 5.4, { bevel: 0.15 }); c.color(P.gold).box(0.5, 0.2, 1.2, 3.2, { bevel: 0.05 }); });
  c.color('#dbcdb2'); steps(c, 5.5, -4.0, 3, 0.15, 0.5);
});
add({ id: 'bk-museum', name: 'Brooklyn Museum', lon: -73.96363, lat: 40.67121, rank: 2, front: 16, snap: false, scale: 1.05, unitMeters: 11 }, (c) => {
  c.color(P.limestone);
  c.box(13, 5.5, 0, 4.2, { bevel: 0.2, win: [1.2, 2] });
  for (const s of [-1, 1]) c.at(s * 5.6, -0.3, 0, () => c.box(2.6, 6.2, 0, 4.7, { bevel: 0.2, win: [1.2, 2] }));
  c.color(P.cream).box(13.4, 5.9, 3.7, 0.58, { bevel: 0.15 });
  c.at(0, -2.6, 0, () => { c.box(5.6, 1.8, 0, 1.2, { bevel: 0.12 }); columns(c, 6, 4.6, -0.5, 1.2, 3.1, 0.27); c.box(5.8, 1.9, 4.3, 0.6, { bevel: 0.12 }); pediment(c, 5.8, 0, 4.9, 1.5, 1.9); });
  c.color(P.limestone).box(6.2, 4.6, 4, 2, { bevel: 0.2 });
  c.color('#c9d9c6').cyl(2.4, 5.8, 0.7, { seg: 28 }).dome(2.3, 6.4, 1.6, 28, 6);
  // glass entry pavilion fans out in front
  c.color(P.glass).at(0, -3.2, 0, () => { c.prism(ngon(24, 3.1).filter(([, y]) => y < 0.01), 0, 0.8, { bevel: 0.1 }); c.prism(ngon(24, 2.2).filter(([, y]) => y < 0.01), 0.7, 0.6, { bevel: 0.1 }); });
});
add({ id: 'barclays', name: 'Barclays Center', lon: -73.97535, lat: 40.68265, rank: 2, front: 196, snap: false, scale: 1.0, unitMeters: 14 }, (c) => {
  const oval = (k: number, n = 44): V2[] => ngon(n, 1).map(([x, y]) => [x * 6.4 * k * (x < 0 ? 1.06 : 1), y * 4.9 * k]);
  c.color('#e6dccd').prism(oval(1.12), 0, 0.2, { bevel: 0.08 });
  c.color('#6f93a0').prism(oval(0.9), 0.1, 2.6, { bevel: 0.1, win: [0.8, 1.2], glass: true });
  // weathered-steel bands
  c.color('#8a4a30').prism(oval(1), 0.9, 0.85, { bevel: 0.35, taper: 1.03 });
  c.color('#9d5636').prism(oval(1.05), 2.1, 1.25, { bevel: 0.5, taper: 0.97 });
  c.color('#7a4029').prism(oval(0.92), 3.2, 0.8, { bevel: 0.35, taper: 0.95 });
  c.color('#7faa62').prism(oval(0.8), 3.9, 0.45, { bevel: 0.35 });
  // oculus canopy
  c.color('#9d5636').at(-6.4, -3.3, 2.1, () => { c.prism(ellipse(2.9, 2.1, 26), 0, 0.75, { bevel: 0.25, holes: [ellipse(1.6, 1.0, 20)] }); });
  c.color('#e9c9a0'); for (const [x, y] of [[-8.6, -3.7], [-6.2, -5.0]] as const) c.at(x, y, 0, () => c.cyl(0.22, 0, 2.2, { seg: 8 }));
});
add({ id: 'savings-bank', name: 'Williamsburgh Savings Bank', lon: -73.97765, lat: 40.68545, rank: 2, front: 171, scale: 1.05, unitMeters: 7.8 }, (c) => {
  c.color('#e6c896').box(6.4, 7.4, 0, 4.6, { bevel: 0.25, win: [1.3, 2.2] });
  c.color('#e9cfa2').box(5.0, 5.0, 4.4, 8.4, { bevel: 0.22, win: [0.85, 1.05] });
  c.box(4.2, 4.2, 12.6, 2.4, { bevel: 0.25, win: [0.85, 1.1] });
  c.color('#f0dab2').box(3.4, 3.4, 14.8, 2.1, { bevel: 0.25 });
  c.color(P.white); for (let i = 0; i < 4; i++) c.with(() => { c.rotZ(i * 90); c.at(0, -1.72, 15.8, () => { c.rotX(90); c.color('#b23b34').cyl(0.95, 0, 0.16, { seg: 22, bevel: 0.05 }); c.color(P.white).cyl(0.8, 0.05, 0.2, { seg: 22, bevel: 0.05 }); c.color(P.dark).at(0, 0.28, 0.22, () => c.box(0.1, 0.6, 0, 0.06, { bevel: 0.01 })); c.at(0.2, 0, 0.22, () => c.box(0.45, 0.1, 0, 0.06, { bevel: 0.01 })); }); });
  c.color('#e6c896').box(2.5, 2.5, 16.8, 0.9, { bevel: 0.2 });
  c.color(P.gold).cyl(1.15, 17.6, 0.7, { seg: 18 }).dome(1.12, 18.2, 1.4, 18, 6);
  c.cyl(0.14, 19.4, 1.4, { seg: 6, bevel: 0.05 });
});
add({ id: 'montauk', name: 'Montauk Club', lon: -73.97172, lat: 40.67483, rank: 4, front: 301, scale: 0.8, unitMeters: 3.2 }, (c) => {
  c.color('#b5684a').box(7.4, 5.6, 0, 6.4, { bevel: 0.2, win: [1.15, 1.6] });
  c.color('#dfa577').box(7.7, 5.9, 2.0, 0.35, { bevel: 0.12 }).box(7.8, 6.0, 4.9, 0.6, { bevel: 0.18 });
  c.color('#e0b48c').at(0, -2.85, 2.4, () => { for (let i = -2; i <= 2; i++) c.at(i * 1.05, 0, 0, () => c.slab(archShape(0.8, 1.9, 6), 0.35, { bevel: 0.08 })); });
  c.color('#8c4a36').hip(7.6, 5.8, 6.35, 1.9, 4);
  for (const x of [-2.9, 2.9]) c.at(x, 1.5, 0, () => c.color('#a75c42').box(0.8, 0.8, 6, 2.6, { bevel: 0.15 }));
  c.color('#c98a62'); steps(c, 2, -3.4, 3, 0.3, 0.4);
});
add({ id: 'old-stone-house', name: 'Old Stone House', lon: -73.9846, lat: 40.67301, rank: 3, front: 121, snap: false, scale: 0.85, unitMeters: 2.0 }, (c) => {
  c.color('#b9aa98').box(8, 5, 0, 3.6, { bevel: 0.15, win: [1.6, 2.4] });
  // fieldstones pressed in
  c.color('#cdbfae'); for (let i = 0; i < 26; i++) { const x = ((i * 0.618) % 1) * 7.4 - 3.7, z = ((i * 0.377) % 1) * 2.9 + 0.3; c.at(x, -2.5, z, () => c.ball(0.22 + (i % 3) * 0.06, 0, 6, 5, 0.7)); }
  c.color('#b5523f'); for (const s of [-1, 1]) c.with(() => { c.rotZ(90); c.slab([[0, 6.6], [s * 3.0, 3.35], [s * 3.0, 3.85], [0, 7.2]], 8.7, { bevel: 0.14 }); });
  c.color('#b9aa98').with(() => { c.rotZ(90); c.slab([[-2.5, 3.5], [2.5, 3.5], [0, 6.5]], 8, { bevel: 0.05 }); });
  c.color('#a3553f'); for (const x of [-3.6, 3.6]) c.at(x, 0, 0, () => c.box(0.9, 1.1, 5.6, 2.4, { bevel: 0.15 }));
  c.color('#3f6d5c').at(0, -2.55, 0, () => c.slab(archShape(1.3, 2.4, 6), 0.3, { bevel: 0.08 }));
  c.color('#f6ead2'); for (const x of [-2, 2]) c.at(x, -1.7, 4.6, () => { c.box(1.2, 1.4, 0, 1.0, { bevel: 0.1 }); });
});
add({ id: 'litchfield', name: 'Litchfield Villa', lon: -73.97377, lat: 40.66689, rank: 4, front: 302, scale: 0.8, unitMeters: 4 }, (c) => {
  c.color('#e8d2a8').box(6, 5, 0, 3.8, { bevel: 0.18, win: [1.2, 1.8] });
  c.at(3.6, 0.6, 0, () => c.cyl(1.5, 0, 6.2, { seg: 20, bevel: 0.25 })); c.at(-3.4, -0.6, 0, () => c.box(2.6, 2.6, 0, 4.4, { bevel: 0.15, win: [1, 1.6] }));
  c.color('#c9704f').hip(6.4, 5.4, 3.75, 1.4, 2); c.at(3.6, 0.6, 0, () => c.cone(1.8, 6.1, 1.6, 20)); c.at(-3.4, -0.6, 0, () => c.hip(3, 3, 4.35, 1.4));
  c.color(P.white).at(0.4, -2.9, 0, () => { columns(c, 5, 4.2, -0.3, 0, 2, 0.16); c.box(4.8, 1.4, 2, 0.35, { bevel: 0.1 }); });
});
add({ id: 'boathouse', name: 'Prospect Park Boathouse', lon: -73.96528, lat: 40.66082, rank: 3, front: 276, snap: false, scale: 0.85, unitMeters: 3.2 }, (c) => {
  c.color('#e6dcc6').box(11, 5.4, 0, 0.5, { bevel: 0.15 });
  c.color(P.white).box(8.6, 3.2, 0.4, 2.6, { bevel: 0.15 });
  c.color('#4f6a73'); for (let i = -3; i <= 3; i++) c.at(i * 1.15, -1.62, 0.5, () => c.slab(archShape(0.75, 2.0, 8), 0.25, { bevel: 0.05 }));
  c.color(P.white); for (let i = -4; i <= 4; i++) c.at(i * 1.15, -2.2, 0.5, () => c.cyl(0.17, 0, 2.5, { seg: 9 }));
  c.box(9.8, 4.9, 2.9, 0.45, { bevel: 0.15 });
  c.color(P.terracotta).hip(8.8, 4.2, 3.3, 1.2, 4.2);
  c.color(P.white).box(9.8, 0.2, 3.3, 0.5, { bevel: 0.05 });
});
add({ id: 'bandshell', name: 'Prospect Park Bandshell', lon: -73.97662, lat: 40.66338, rank: 4, front: 122, snap: false, scale: 0.75, unitMeters: 4 }, (c) => {
  c.color('#e8dcc6').cyl(5, 0, 0.35, { seg: 30 });
  c.color('#a9c2c8'); for (let k = 0; k < 3; k++) { const r = 3.9 - k * 0.75; c.at(0, -0.6 + k * 0.9, 0.3, () => c.slab([...ngon(40, r).filter(([, y]) => y >= -0.01)], 1.0, { holes: [ngon(40, r - 0.5).filter(([, y]) => y >= -0.01).map(([x, z]) => [x, z + 0.02] as V2)], bevel: 0.15 })); }
  c.color('#4a5a66').at(0, 2, 0.3, () => c.slab(ngon(40, 2.2).filter(([, y]) => y >= -0.01), 0.4, { bevel: 0.1 }));
  c.color('#caa06a').at(0, 0, 0.3, () => c.box(6, 3.4, 0, 0.5, { bevel: 0.12 }));
});
add({ id: 'zoo', name: 'Prospect Park Zoo', lon: -73.965, lat: 40.66563, rank: 4, front: 62, snap: false, scale: 0.75, unitMeters: 6 }, (c) => {
  c.color(P.brick); ring(6, 4, (x, y, a) => { if (Math.sin(a) < -0.9) return; c.at(x, y, 0, () => { c.rotZ((a * 180) / Math.PI + 90); c.box(3.6, 1.9, 0, 1.8, { bevel: 0.15, win: [0.9, 1.4] }); c.color('#7a8a86').hip(3.8, 2.1, 1.75, 0.9, 2); c.color(P.brick); }); });
  c.color('#56b8c8').cyl(2, 0, 0.18, { seg: 24 });
  c.color('#8fa0a8').blob(-0.2, 0.1, 0.55, 0.75, { lump: 0.05, squash: 0.6, seg: 12 }); c.blob(0.65, -0.1, 0.85, 0.35, { lump: 0.02 });
});
add({ id: 'picnic-house', name: 'Picnic House', lon: -73.97157, lat: 40.66556, rank: 4, front: 114, snap: false, scale: 0.6, unitMeters: 4 }, (c) => {
  c.color('#c98a62').box(8, 4, 0, 3, { bevel: 0.2 }); c.color('#4f6a73'); for (let i = -2; i <= 2; i++) c.at(i * 1.4, -2, 0.2, () => c.slab(archShape(0.9, 2.2, 8), 0.2, { bevel: 0.05 }));
  c.color('#7c8f88').hip(8.6, 4.6, 2.95, 1.5, 5);
});
add({ id: 'carousel', name: 'Carousel', lon: -73.96423, lat: 40.66374, rank: 4, front: 180, snap: false, scale: 0.7, unitMeters: 2 }, (c) => {
  c.color('#e9d8b8').cyl(4, 0, 0.5, { seg: 28 }); c.color(P.gold).cyl(0.8, 0.4, 3.6, { seg: 14 });
  ring(8, 2.9, (x, y, a) => c.at(x, y, 0.5, () => { c.rotZ((a * 180) / Math.PI); c.color(P.gold).cyl(0.08, 0, 2.9, { seg: 5, bevel: 0 }); c.color(['#f7efe0', P.brown, P.pink, '#7d8ea0'][Math.round(a * 4) % 4]).at(0, 0, 0.9, () => { c.blob(0, 0, 0.3, 0.42, { squash: 0.7, lump: 0.02, seg: 8 }); c.at(0, 0.45, 0, () => c.ball(0.22, 0.75, 7, 5, 1.4)); }); }));
  for (let i = 0; i < 12; i++) { c.color(i % 2 ? P.red : P.cream); const a = (i / 12) * 360; c.with(() => { c.rotZ(a); const t = Math.tan(Math.PI / 12); const A: V3 = [4.5, -4.5 * t, 3.2], B: V3 = [4.5, 4.5 * t, 3.2]; c.tube([A, [0.2, 0, 5.4]], 0.06, 4); c.prism([[0.05, 0], [4.5, -4.5 * t], [4.5, 4.5 * t]], 3.15, 0.5, { bevel: 0.1 }); void B; }); }
  c.color(P.red).cone(3.9, 3.6, 2.1, 24, 0.05); c.color(P.gold).ball(0.4, 5.9, 10, 6);
});
add({ id: 'greenwood', name: 'Green-Wood Cemetery', lon: -73.99463, lat: 40.65811, rank: 3, front: 350, snap: false, scale: 0.95, unitMeters: 3.0 }, (c) => {
  // Gothic Revival gate
  c.color('#a8674e');
  const gate = (x: number, w: number, h: number) => c.at(x, 0, 0, () => c.slab([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + w * 0.8], [-w / 2, h]], 1.6, { holes: [archShape(w * 0.56, h * 0.82, 10, 0.02)], bevel: 0.14 }));
  gate(-2.2, 2.9, 3.6); gate(2.2, 2.9, 3.6);
  c.box(1.7, 1.9, 0, 6.4, { bevel: 0.15 }); c.color('#8c5340').cone(1.05, 6.3, 4.6, 8, 0.04);
  for (const x of [-4.1, 4.1]) c.at(x, 0, 0, () => { c.color('#a8674e').box(1.2, 1.5, 0, 4.6, { bevel: 0.15 }); c.color('#8c5340').cone(0.85, 4.5, 3.2, 8, 0.04); });
  c.color('#c98e70'); for (const x of [-0.95, 0.95, -3.3, 3.3]) c.at(x, -0.5, 0, () => { c.cyl(0.22, 0, 5.2, { seg: 6 }); c.cone(0.3, 5.1, 1.4, 6); });
  for (const s of [-1, 1]) c.at(s * 7.2, 0.4, 0, () => { c.color('#b4745a').box(4, 2.6, 0, 2.2, { bevel: 0.15, win: [1.1, 1.6] }); c.color('#6a7d87').hip(4.4, 3, 2.15, 1.5, 2); });
});
add({ id: 'kings-theatre', name: 'Kings Theatre', lon: -73.95735, lat: 40.64604, rank: 4, front: 267, scale: 0.8, unitMeters: 6 }, (c) => {
  c.color('#e6cfa4').box(7, 8, 0, 4.6, { bevel: 0.25 }); c.slab([[-3.2, 4.4], [3.2, 4.4], [2.2, 5.6], [0, 6.2], [-2.2, 5.6]], 0.8, { bevel: 0.15 });
  c.color('#5d4a7a').at(0, -4.05, 0, () => c.slab(archShape(3.6, 4.1, 12, 1.2), 0.25, { bevel: 0.08 }));
  c.color(P.red).at(0, -4.7, 1.2, () => c.box(5, 1.5, 0, 0.8, { bevel: 0.2 })); c.color(P.gold).at(2.9, -4.6, 1.6, () => c.box(0.5, 1.1, 0, 4.6, { bevel: 0.2 }));
});
add({ id: 'bam', name: 'Brooklyn Academy of Music', lon: -73.97775, lat: 40.6865, rank: 3, front: 352, scale: 0.75, unitMeters: 7 }, (c) => {
  c.color('#e9cfa6').box(9, 6, 0, 4.4, { bevel: 0.2 }); c.color('#c96f50'); for (let i = -2; i <= 2; i++) c.at(i * 1.7, -3, 0.2, () => c.slab(archShape(1.15, 3.2, 8), 0.25, { bevel: 0.06 }));
  c.color('#f6e6c6').box(9.5, 6.5, 4.1, 0.6, { bevel: 0.2 }); c.box(7, 5, 4.6, 1, { bevel: 0.2 }); c.color('#8a9c98').hip(6.6, 4.6, 5.5, 1.2, 4);
});
add({ id: 'boro-hall', name: 'Borough Hall', lon: -73.99035, lat: 40.69275, rank: 3, front: 5, scale: 0.8, unitMeters: 5 }, (c) => {
  c.color(P.cream).box(6.4, 7, 0, 3.6, { bevel: 0.18, win: [1.1, 1.6] }); c.at(0, -3.9, 0, () => { c.box(6, 1.8, 0, 1, { bevel: 0.1 }); columns(c, 6, 5.2, -0.5, 1, 2.6, 0.25); c.box(6.2, 1.9, 3.6, 0.5, { bevel: 0.1 }); pediment(c, 6.2, 0, 4.1, 1.3, 1.9); });
  c.color('#e6dcc4'); steps(c, 5, -5.6, 4, 0.2, 0.4);
  c.color(P.cream).box(2.8, 2.8, 3.5, 1.6, { bevel: 0.15 }).cyl(1.15, 5, 2.4, { seg: 16 }); ring(8, 1.2, (x, y) => c.at(x, y, 5.1, () => c.cyl(0.14, 0, 2.2, { seg: 6, bevel: 0 })));
  c.color(P.verdigris).dome(1.3, 7.3, 1.6, 18, 6); c.color(P.gold).cyl(0.1, 8.8, 1.2, { seg: 5, bevel: 0 });
});
add({ id: 'bk-tower', name: 'Brooklyn Tower', lon: -73.98225, lat: 40.69055, rank: 2, front: 213, scale: 1.0, unitMeters: 12 }, (c) => {
  c.color('#e6dac2').box(4.4, 5.1, 0, 2.2, { bevel: 0.2 }).dome(1.6, 2.1, 0.9, 16, 5);
  c.color('#6b5648'); const tiers: [number, number, number][] = [[4.0, 0, 11], [3.4, 10.8, 5.2], [2.7, 15.8, 4.6], [1.9, 20.2, 4]];
  c.at(0, 0.6, 0, () => { for (const [r, z, h] of tiers) c.prism(ngon(6, r * 0.6, 0.5), z, h, { bevel: 0.15, win: [0.55, 0.9], glass: true }); c.color('#4b3b33'); ring(6, 2.2, (x, y) => c.at(x, y, 0, () => c.cyl(0.24, 0, 13.4, { seg: 6 }))); ring(6, 1.75, (x, y) => c.at(x, y, 10, () => c.cyl(0.2, 0, 9.2, { seg: 6 }))); });
});
add({ id: 'domino', name: 'Domino Refinery', lon: -73.9675, lat: 40.7143, rank: 3, front: 290, scale: 0.85, unitMeters: 7 }, (c) => {
  c.color('#a85a40').box(9, 5, 0, 5.8, { bevel: 0.15, win: [1.2, 1.5] }); c.at(-1, 0.4, 0, () => c.box(3.4, 3.6, 5.6, 2, { bevel: 0.15, win: [1.1, 1.4] }));
  c.color('#93c7d6').with(() => { c.at(1.4, 0, 0); c.slab(ngon(40, 2.4).filter(([, y]) => y >= -0.01).map(([x, z]) => [x * 1.2, z + 5.7] as V2), 4.2, { bevel: 0.15 }); });
  c.color('#a85a40').at(-3.4, 1.4, 0, () => c.cyl(0.85, 0, 11, { top: 0.7, seg: 14 })); c.color(P.gold).at(0.6, -2.55, 4.7, () => c.box(5, 0.2, 0, 0.8, { bevel: 0.05 }));
});
add({ id: 'smith9', name: 'Smith–9th Viaduct', lon: -73.99605, lat: 40.67395, rank: 4, front: 212, snap: false, scale: 0.75, unitMeters: 6, station: 'F22' }, (c) => {
  c.color('#c9c0b2'); for (let i = -2; i <= 2; i++) c.at(i * 2.6, 0, 0, () => { c.slab(rect(2.6, 4.6).map(([x, z]) => [x, z + 2.3]), 1.6, { holes: [archShape(1.9, 3.9, 10, 0.02)], bevel: 0.1 }); });
  c.box(13.4, 2.2, 4.5, 0.7, { bevel: 0.15 }); c.color('#7c8d8a').box(6, 2.4, 5.1, 1.2, { bevel: 0.2, win: [0.8, 1] });
  c.color('#e8463c'); c.at(0, 0, 0, () => c.box(6.4, 2.8, 6.25, 0.25, { bevel: 0.1 })); c.color('#b9c2c6'); for (let i = -2; i <= 2; i++) c.at(i * 1.6 - 2, -0.5, 5.2, () => c.box(1.4, 0.75, 0, 0.8, { bevel: 0.15 }));
});
add({ id: 'ikea', name: 'Red Hook Grain Terminal', lon: -74.00767, lat: 40.66931, rank: 4, front: 113, snap: false, scale: 0.8, unitMeters: 9 }, (c) => {
  c.color('#d9cdb9'); for (let i = 0; i < 7; i++) for (const y of [-0.75, 0.75]) c.at(-4.8 + i * 1.6, y, 0, () => c.cyl(0.86, 0, 4.2, { seg: 14 }));
  c.color('#c8baa5').box(11.4, 1.6, 4.1, 1.2, { bevel: 0.15, win: [0.9, 1] });
});
add({ id: 'bush-terminal', name: 'Industry City', lon: -74.0074, lat: 40.6566, rank: 3, front: 219, scale: 0.85, unitMeters: 14 }, (c) => {
  for (let i = -2; i <= 2; i++) c.at(0, i * 2.4, 0, () => { c.color(i % 2 ? '#e8d6b8' : '#d8b48a').box(9.6, 1.7, 0, 2.9, { bevel: 0.15, win: [0.8, 0.9] }); });
  c.color('#c9b79c').at(-4.4, 0, 0, () => c.box(1, 11, 0.8, 1, { bevel: 0.1 }));
});
add({ id: 'sunset-park', name: 'Sunset Park', lon: -74.00214, lat: 40.64692, rank: 4, front: 128, scale: 0.6, unitMeters: 8 }, (c) => {
  c.color('#e6d3b0').box(8, 3, 0, 2, { bevel: 0.2, win: [1, 1.4] }); c.color(P.brick).cyl(1.6, 0, 3, { seg: 20 }); c.color('#56b8c8').at(0, -3, 0, () => c.box(7, 2.4, 0, 0.25, { bevel: 0.1 }));
});

// ------------------------------------------------------------- Brooklyn shore
add({ id: 'wonder-wheel', name: 'Coney Island', lon: -73.97914, lat: 40.57404, rank: 1, front: 184, snap: false, scale: 1.4, unitMeters: 4.6 }, (c) => {
  c.color('#e6d2ab').box(7, 3, 0, 0.5, { bevel: 0.15 });
  const R = 5, Z = 6;
  c.color(P.white); for (const y of [-0.45, 0.45]) { c.tube(Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return [Math.cos(a) * R, y, Z + Math.sin(a) * R] as V3; }), 0.16, 6, true); c.tube(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [Math.cos(a) * R * 0.55, y, Z + Math.sin(a) * R * 0.55] as V3; }), 0.1, 5, true); }
  c.color('#7fb7d1'); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; for (const y of [-0.45, 0.45]) c.tube([[0, y, Z], [Math.cos(a) * R, y, Z + Math.sin(a) * R]], 0.08, 4); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26; c.color([P.red, P.gold, P.blue, P.teal][i % 4]).at(Math.cos(a) * R, 0, Z + Math.sin(a) * R - 0.5, () => c.ball(0.55, 0, 10, 6, 0.9)); }
  c.color(P.red).with(() => { c.at(0, 0, Z).rotX(90); c.cyl(0.7, -0.6, 1.2, { seg: 14 }); });
  c.color(P.teal); for (const s of [-1, 1]) for (const y of [-0.9, 0.9]) c.tube([[s * 3, y * 1.4, 0.3], [0, y * 0.8, Z]], 0.22, 7);
});
add({ id: 'cyclone', name: 'The Cyclone', lon: -73.9777, lat: 40.57457, rank: 3, front: 7, snap: false, scale: 0.9, unitMeters: 9 }, (c) => {
  const pts: V3[] = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * Math.PI * 2; pts.push([Math.cos(a) * 5.4 + Math.cos(a * 3) * 0.3, Math.sin(a) * 2.1, 0.7 + (1 - t * 0.55) * 1.5 * (1.15 + Math.cos(a * 4.0))]); }
  c.color(P.red).tube(pts, 0.2, 6); c.color(P.white); for (let i = 0; i < 90; i += 2) { const [x, y, z] = pts[i]; c.at(x, y, 0, () => c.cyl(0.09, 0, z, { seg: 5, bevel: 0 })); }
  c.color('#f6ead2').tube(pts.map(([x, y, z]) => [x * 0.97, y * 0.9, z - 0.35] as V3), 0.1, 5);
});
add({ id: 'parachute', name: 'Parachute Jump', lon: -73.9844, lat: 40.5731, rank: 3, front: 180, snap: false, scale: 0.9, unitMeters: 6.5 }, (c) => {
  c.color('#e6d2ab').cyl(2.4, 0, 0.4, { seg: 24 }); c.color(P.red); for (const [x, y] of [[-1, -0.6], [1, -0.6], [0, 1.1]] as const) c.tube([[x * 1.5, y * 1.5, 0], [x * 0.25, y * 0.25, 10.5]], 0.22, 6);
  for (let z = 1.5; z < 10; z += 1.5) { const k = 1.5 - (z / 10.5) * 1.25; c.tube([[-k, -0.6 * k, z], [k, -0.6 * k, z], [0, 1.1 * k, z]], 0.09, 5, true); }
  c.cyl(0.6, 10.2, 0.7, { seg: 12 }); ring(8, 2.4, (x, y) => c.tube([[0, 0, 10.7], [x, y, 11.1]], 0.1, 5)); c.color(P.gold).tube(ngon(24, 2.4).map(([x, y]) => [x, y, 11.1] as V3), 0.14, 6, true);
});

// ------------------------------------------------------------- Harbor & Manhattan
add({ id: 'liberty', name: 'Statue of Liberty', lon: -74.04451, lat: 40.68925, rank: 1, front: 148, snap: false, scale: 1.75, unitMeters: 7, water: true }, (c) => {
  c.color('#d8c7a6').prism(ngon(11, 5.2).map(([x, y], i) => (i % 2 ? [x * 0.78, y * 0.78] : [x, y])) as V2[], 0, 1.0, { bevel: 0.2 });
  c.color('#e6d6b4').box(3.6, 3.6, 0.9, 1.4, { bevel: 0.15 }).box(2.8, 2.8, 2.2, 2.6, { bevel: 0.15, taper: 0.82 }); c.box(2.7, 2.7, 4.7, 0.4, { bevel: 0.12 });
  c.color(P.verdigris);
  c.lathe([[1.05, 5.0], [1.12, 5.3], [0.98, 6.6], [0.8, 8.0], [0.72, 8.8], [0.62, 9.4], [0.28, 9.7], [0.24, 9.9]], 18);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; c.tube([[Math.cos(a) * 1.05, Math.sin(a) * 1.05, 5.1], [Math.cos(a) * 0.9, Math.sin(a) * 0.9, 6.9], [Math.cos(a + 0.3) * 0.68, Math.sin(a + 0.3) * 0.68, 8.9]], 0.17, 6); }
  c.ball(0.46, 10.25, 14, 9, 1.15);
  c.color('#8fcdb5').with(() => { c.at(0, 0, 10.5).rotX(-12); c.cyl(0.52, 0, 0.22, { seg: 16 }); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.02 + (i / 6) * 0.96); c.tube([[Math.cos(a) * 0.45, -0.05, Math.sin(a) * 0.2 + 0.1], [Math.cos(a) * 1.05, -0.1, 0.3 + Math.sin(a) * 0.75]], 0.07, 5); } });
  c.color(P.verdigris).tube([[-0.5, -0.1, 9.2], [-0.85, -0.2, 10.0], [-0.95, -0.25, 11.6]], 0.2, 7); c.color('#d8c27a').at(-0.95, -0.25, 11.5, () => c.cyl(0.3, 0, 0.3, { top: 0.36, seg: 10 }));
  c.color(P.gold).at(-0.95, -0.25, 11.8, () => c.cone(0.3, 0, 0.75, 10, 0.1));
  c.color(P.verdigris).tube([[0.55, -0.2, 9.1], [0.85, -0.55, 8.3], [0.5, -0.8, 8.2]], 0.2, 7); c.color('#8fcdb5').at(0.62, -0.95, 7.7, () => { c.rotZ(15); c.box(0.75, 0.2, 0, 1.15, { bevel: 0.06 }); });
});
add({ id: 'wtc', name: 'One World Trade', lon: -74.01315, lat: 40.71274, rank: 1, front: 207, scale: 1.4, unitMeters: 17 }, (c) => {
  c.color('#d5e2e4').box(4.2, 4.2, 0, 1.8, { bevel: 0.15 });
  // square base twisting to a rotated square top: 8 tapering triangles
  const n = 10; for (let k = 0; k < n; k++) { const f = (t: number) => { const a: V2[] = []; const s0 = 2.05 * (1 - t) + 0.0, s1 = 2.02 * t; for (let i = 0; i < 4; i++) { const g = (i * Math.PI) / 2 + Math.PI / 4; a.push([Math.cos(g) * (s0 + s1 * 0.5) * 1.38, Math.sin(g) * (s0 + s1 * 0.5) * 1.38]); const g2 = g + Math.PI / 4; a.push([Math.cos(g2) * (s0 + s1) * 1.0, Math.sin(g2) * (s0 + s1) * 1.0]); } return a; }; c.color(k % 2 ? '#9fd0de' : '#94c6d6').prism(f((k + 0.5) / n), 1.7 + k * 1.6, 1.62, { bevel: 0.02, win: [0.7, 0.8], glass: true }); }
  c.color('#dfe8e8').cyl(1.5, 17.6, 0.4, { seg: 24 }).cyl(0.3, 17.9, 1.2, { seg: 10 }); c.cone(0.22, 18.9, 4.6, 8, 0.15);
});
add({ id: 'woolworth', name: 'Woolworth Building', lon: -74.00814, lat: 40.71245, rank: 3, front: 122, scale: 0.8, unitMeters: 11 }, (c) => {
  c.color('#efe2c6').box(6, 5, 0, 8, { bevel: 0.15, win: [0.8, 0.95] }).box(3.4, 3.4, 7.8, 6, { bevel: 0.15, win: [0.75, 0.95] }); c.color(P.verdigris).box(3.0, 3.0, 13.7, 0.5, { bevel: 0.1 }).hip(2.9, 2.9, 14.1, 3.4); for (const x of [-1.5, 1.5]) for (const y of [-1.5, 1.5]) c.at(x, y, 13.4, () => c.cone(0.32, 0, 2, 8));
});
add({ id: 'nyse', name: 'Wall Street', lon: -74.01118, lat: 40.70707, rank: 3, front: 115, snap: false, scale: 0.75, unitMeters: 6 }, (c) => {
  c.color(P.cream).box(7.4, 6, 0, 5, { bevel: 0.15 }); c.at(0, -3.2, 0, () => { c.box(7, 1.6, 0, 1.4, { bevel: 0.1 }); columns(c, 6, 6, -0.4, 1.4, 3.6, 0.32); c.box(7.2, 1.7, 5, 0.5, { bevel: 0.1 }); pediment(c, 7.2, 0, 5.5, 1.6, 1.7); }); flag(c, 0, -2, 6.8, 2.6);
});
add({ id: 'battery', name: 'Castle Clinton', lon: -74.01656, lat: 40.70346, rank: 4, front: 62, snap: false, scale: 0.65, unitMeters: 6 }, (c) => {
  c.color('#b5755a').prism(ngon(32, 4.4), 0, 1.5, { bevel: 0.15, holes: [ngon(32, 3.4)] }); c.color('#8bb56b').cyl(3.45, 0, 0.1, { seg: 32, bevel: 0.02 });
});
add({ id: 'flatiron', name: 'Flatiron Building', lon: -73.98968, lat: 40.74106, rank: 2, front: 209, scale: 0.9, unitMeters: 6.5 }, (c) => {
  const tri = (k: number): V2[] => { const p: V2[] = [[-2.6 * k, -3.6 * k], [2.6 * k, -3.6 * k]]; for (let i = 0; i <= 6; i++) { const a = -0.2 + (i / 6) * (Math.PI + 0.4); p.push([Math.cos(a) * 0.62 * k, (5.2 + Math.sin(a) * 0.62) * k]); } return p; };
  c.color('#d9c19a').prism(tri(1.02), 0, 2.2, { bevel: 0.12, win: [0.9, 1.8] }); c.color('#e8d3ae').prism(tri(1), 2.1, 8.4, { bevel: 0.1, win: [0.8, 0.95] }); c.color('#f0dfbd').prism(tri(1.09), 10.3, 0.8, { bevel: 0.25 });
});
add({ id: 'empire', name: 'Empire State Building', lon: -73.98566, lat: 40.74844, rank: 1, front: 209, scale: 1.4, unitMeters: 12 }, (c) => {
  c.color('#e3d3b4').box(8.4, 4.8, 0, 2.2, { bevel: 0.15, win: [0.8, 1] }).box(6.8, 4.2, 2, 2.6, { bevel: 0.15, win: [0.8, 0.9] });
  c.color('#e8dabd').box(5.0, 3.6, 4.4, 11.2, { bevel: 0.15, win: [0.62, 0.85] }); c.box(3.0, 4.1, 4.4, 10.2, { bevel: 0.15, win: [0.62, 0.85] });
  c.box(3.9, 3.0, 15.4, 2.2, { bevel: 0.15, win: [0.62, 0.85] }).box(2.8, 2.4, 17.4, 1.4, { bevel: 0.2 });
  c.color('#c9d3d3').cyl(0.95, 18.6, 2.2, { seg: 16, top: 0.8 }); for (let i = 0; i < 4; i++) c.with(() => { c.rotZ(i * 90 + 45); c.at(0.95, 0, 18.6, () => c.box(0.5, 0.3, 0, 1.9, { bevel: 0.1, taper: 0.6 })); });
  c.color(P.gold).dome(0.75, 20.7, 0.7, 14, 5); c.color('#d7dedd').cone(0.26, 21.2, 4.2, 8, 0.15);
});
add({ id: 'chrysler', name: 'Chrysler Building', lon: -73.97534, lat: 40.75162, rank: 1, front: 299, scale: 1.2, unitMeters: 10.5 }, (c) => {
  c.color('#e6dccb').box(6.2, 5.6, 0, 4.2, { bevel: 0.15, win: [0.8, 0.95] }).box(4.6, 4.2, 4, 3, { bevel: 0.15, win: [0.75, 0.9] }).box(3.4, 3.4, 6.8, 8.2, { bevel: 0.12, win: [0.6, 0.85] });
  c.color('#5d5a5c'); for (const x of [-1.6, 1.6]) for (const y of [-1.6, 1.6]) c.at(x, y, 10, () => c.box(0.35, 0.35, 0, 4.6, { bevel: 0.05 }));
  c.color('#cfd8d8'); for (let k = 0; k < 5; k++) { const w = 3.1 - k * 0.5; for (let i = 0; i < 2; i++) c.with(() => { c.rotZ(i * 90); c.at(0, 0, 14.6 + k * 1.15, () => c.slab(archShape(w, 1.9 + k * 0.15, 10), w, { bevel: 0.14 })); }); }
  c.color('#59646b'); for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) c.with(() => { c.rotZ(i * 90); const w = 3.1 - k * 0.5; for (const s of [-0.28, 0, 0.28]) c.at(w * s, -w / 2, 15.2 + k * 1.15, () => c.slab([[-0.16, 0], [0.16, 0], [0, 0.5]], 0.14, { bevel: 0.03 })); });
  c.color('#dfe6e5').cone(0.42, 20.6, 5.6, 8, 0.05);
});
add({ id: 'grand-central', name: 'Grand Central', lon: -73.97723, lat: 40.75273, rank: 3, front: 209, scale: 0.8, unitMeters: 12, station: '631' }, (c) => {
  c.color('#e3d2ae').box(8, 5.4, 0, 3.8, { bevel: 0.18 }); c.color('#4d6473'); for (const x of [-2.4, 0, 2.4]) c.at(x, -2.72, 0.5, () => c.slab(archShape(1.5, 2.8, 8), 0.2, { bevel: 0.05 })); c.color('#e3d2ae'); for (const x of [-3.6, -1.2, 1.2, 3.6]) c.at(x, -2.85, 0.3, () => c.cyl(0.24, 0, 3.2, { seg: 9 })); c.color('#f0e2c4').box(8.5, 5.9, 3.7, 0.5, { bevel: 0.15 }); c.color(P.verdigris).hip(7.8, 5.2, 4.1, 1.2, 4); c.color('#f0e2c4').at(0, -2.4, 4.2, () => { c.ball(0.6, 0.9, 12, 8); c.at(-1, 0, 0, () => c.ball(0.45, 0.5, 8, 6)); c.at(1, 0, 0, () => c.ball(0.45, 0.5, 8, 6)); });
});
add({ id: 'rock', name: 'Rockefeller Center', lon: -73.97935, lat: 40.75895, rank: 2, front: 209, scale: 0.95, unitMeters: 12 }, (c) => {
  c.color('#dccbb0').box(7, 3.4, 0, 4, { bevel: 0.15, win: [0.7, 0.85] }).box(5.4, 2.6, 3.8, 5.2, { bevel: 0.15, win: [0.6, 0.85] }).box(4.2, 2.2, 8.8, 4.8, { bevel: 0.15, win: [0.6, 0.85] }).box(3, 1.8, 13.4, 1.6, { bevel: 0.15 });
  c.at(6.2, 0, 0, () => { c.rotZ(90); c.color('#dff1f5').box(3.4, 1.8, 0, 0.2, { bevel: 0.1 }); c.color('#4f8f52').at(0, 1.2, 0, () => c.cone(1.1, 0.2, 3.2, 12)); c.color(P.gold).at(0, 1.2, 3.3, () => c.ball(0.25, 0, 8, 6)); });
});
add({ id: 'un', name: 'United Nations', lon: -73.96797, lat: 40.74885, rank: 3, front: 299, scale: 0.8, unitMeters: 12 }, (c) => {
  c.color('#8ec2cf').box(6.4, 1.6, 0, 10.5, { bevel: 0.1, win: [0.6, 0.7], glass: true }); c.color(P.white); for (const x of [-3.25, 3.25]) c.at(x, 0, 0, () => c.box(0.3, 1.8, 0, 10.7, { bevel: 0.08 })); c.at(1, -3.4, 0, () => { c.box(8, 2.6, 0, 1.6, { bevel: 0.3, taper: 0.95 }); c.dome(0.9, 1.5, 0.6, 14, 4); });
});
add({ id: 'msg', name: 'Madison Square Garden', lon: -73.9934, lat: 40.7505, rank: 3, front: 119, scale: 0.75, unitMeters: 12 }, (c) => { c.color('#d8c3a3').cyl(4.6, 0, 3.2, { seg: 40, bevel: 0.3 }); c.color('#f0e2c4').cyl(4.75, 0.8, 0.4, { seg: 40 }).cyl(4.75, 2.2, 0.4, { seg: 40 }); c.color('#c9b294').cone(4.3, 3.1, 0.6, 40, 0.3); });
add({ id: 'guggenheim', name: 'Guggenheim', lon: -73.95895, lat: 40.78297, rank: 3, front: 299, scale: 0.75, unitMeters: 6 }, (c) => {
  c.color(P.white).box(8, 5, 0, 1.1, { bevel: 0.2 }); c.at(1.4, 0, 0, () => { for (let k = 0; k < 4; k++) c.cyl(2.1 + k * 0.25, 1.0 + k * 1.15, 0.95, { seg: 30, top: 2.25 + k * 0.25, bevel: 0.12 }); c.color('#c9d8da').dome(1.4, 5.3, 0.7, 20, 4); c.color('#8f8a84').cyl(2.0, 1, 4, { seg: 24 }); }); c.color(P.white).at(-2.6, 0.5, 0, () => { c.cyl(1.4, 1, 1.6, { seg: 20 }); c.at(0, 1.2, 0, () => c.box(3, 2, 1, 4.6, { bevel: 0.15 })); });
});
add({ id: 'met', name: 'The Met', lon: -73.96325, lat: 40.77944, rank: 3, front: 119, scale: 0.85, unitMeters: 17 }, (c) => {
  c.color('#eadab8').box(13, 4.4, 0, 2.8, { bevel: 0.15, win: [1.2, 1.8] }).box(5.4, 5.2, 0, 3.8, { bevel: 0.15 }); for (const x of [-1.9, -0.63, 0.63, 1.9]) c.at(x, -2.85, 0.4, () => c.cyl(0.26, 0, 3.2, { seg: 9 })); c.color('#4d5964'); for (const x of [-1.27, 0, 1.27]) c.at(x, -2.6, 0.4, () => c.slab(archShape(0.8, 2.7, 8), 0.2, { bevel: 0.05 })); c.color('#f2e6ca').box(5.8, 5.8, 3.6, 0.5, { bevel: 0.15 }); c.color('#e6dcc4'); steps(c, 6, -4.6, 5, 0.12, 0.35);
});
add({ id: 'bethesda', name: 'Bethesda Fountain', lon: -73.97083, lat: 40.77433, rank: 4, front: 209, snap: false, scale: 0.6, unitMeters: 4 }, (c) => { c.color('#e0cfae').cyl(4, 0, 0.5, { seg: 32 }); c.color('#6cc3d0').cyl(3.5, 0.4, 0.2, { seg: 32 }); c.color('#cdbb9a').cyl(0.6, 0.5, 1.4, { seg: 12 }).cyl(1.6, 1.7, 0.35, { seg: 20 }); c.color('#6e8f78').cone(0.45, 2, 1.5, 10, 0.4).ball(0.3, 3.7, 8, 6); for (const s of [-1, 1]) c.at(0, 0, 2.9, () => c.slab([[0, 0], [s * 1.1, 0.9], [s * 0.8, 0.1]], 0.2, { bevel: 0.05 })); });
add({ id: 'intrepid', name: 'Intrepid', lon: -74.0008, lat: 40.7645, rank: 3, front: 26, snap: false, scale: 0.8, unitMeters: 22, water: true }, (c) => { c.color('#8d9aa2').prism([[-5.6, -1], [4.6, -1.1], [6.2, 0], [4.6, 1.1], [-5.6, 1]], 0, 1.2, { taper: 1.08, bevel: 0.15 }); c.color('#6f7c84').prism([[-6, -1.5], [5, -1.4], [5.8, 1.1], [-6, 1.4]], 1.1, 0.3, { bevel: 0.08 }); c.color('#a3afb5').at(0.4, 0.9, 1.4, () => { c.box(2, 0.8, 0, 1.2, { bevel: 0.1 }).box(1, 0.6, 1.1, 0.8, { bevel: 0.1 }).cyl(0.08, 1.8, 1.4, { seg: 5, bevel: 0 }); }); c.color(P.white); for (const x of [-4, -2.8, 3]) c.at(x, -0.4, 1.4, () => { c.box(1, 0.2, 0, 0.2, { bevel: 0.05 }); c.box(0.22, 0.9, 0, 0.14, { bevel: 0.04 }); }); });
add({ id: 'little-island', name: 'Little Island', lon: -74.01061, lat: 40.742, rank: 4, front: 119, snap: false, scale: 0.65, unitMeters: 9, water: true }, (c) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const z = 1 + (((i * 7 + j * 13) % 5) + 5) % 5 * 0.25; c.at(i * 1.7, j * 1.7, 0, () => { c.color('#e3d8c4').cyl(0.28, 0, z, { top: 0.8, seg: 10, bevel: 0.02 }); c.color('#8fbd68').cyl(0.95, z - 0.1, 0.4, { seg: 10 }); if ((i + j) % 2 === 0) tree(c, 0, 0, 0.5, z + 0.2); }); } });
add({ id: 'columbia', name: 'Columbia University', lon: -73.96184, lat: 40.80823, rank: 4, front: 209, snap: false, scale: 0.7, unitMeters: 8 }, (c) => { c.color(P.cream).box(6.4, 6.4, 0, 2.6, { bevel: 0.2 }).cyl(2.7, 2.5, 1, { seg: 28 }).dome(2.6, 3.4, 1.5, 28, 6); c.at(0, -3.2, 0, () => { columns(c, 8, 5.6, -0.6, 0.4, 2, 0.22); c.box(6.4, 1.6, 2.4, 0.5, { bevel: 0.1 }); }); c.color('#e6dcc4'); steps(c, 6.5, -4.8, 4, 0.12, 0.4); });

// ------------------------------------------------------------- Outer boroughs
add({ id: 'yankee', name: 'Yankee Stadium', lon: -73.9264, lat: 40.8296, rank: 1, front: 75, snap: false, scale: 0.95, unitMeters: 18 }, (c) => stadium(c, '#e9dcc4', '#2f4d7d'));
add({ id: 'citi', name: 'Citi Field', lon: -73.84464, lat: 40.75701, rank: 2, front: 22, snap: false, scale: 0.9, unitMeters: 18 }, (c) => stadium(c, '#b8634a', '#ee7a30'));
function stadium(c: Clay, wall: string, seats: string) {
  const arc = (r: number, a0 = -60, a1 = 240): V2[] => Array.from({ length: 41 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 40) * Math.PI) / 180; return [Math.cos(a) * r * 1.02, Math.sin(a) * r * 0.95]; });
  const band = (r0: number, r1: number): V2[] => [...arc(r1), ...arc(r0).reverse()];
  c.color('#86c46c').prism(ngon(40, 4), 0, 0.15, { bevel: 0.02 }); c.color('#d9a56c').with(() => { c.at(0, 1, 0).rotZ(45); c.box(2.4, 2.4, 0.1, 0.12, { bevel: 0.03 }); c.color('#8fd076').box(1.6, 1.6, 0.16, 0.12, { bevel: 0.03 }); });
  c.color(seats).prism(band(3.3, 4.2), 0, 0.9, { bevel: 0.1 }).prism(band(4.1, 4.9), 0, 1.8, { bevel: 0.1 }); c.color(wall).prism(band(4.8, 5.6), 0, 3.1, { bevel: 0.15, win: [1.1, 2.4] }); c.color(P.white).prism(band(4.4, 5.7), 3.0, 0.35, { bevel: 0.12 });
  c.color('#4d6673').at(0, -5, 0, () => c.box(3.4, 0.5, 0, 2.4, { bevel: 0.12 })); for (const a of [20, 90, 160]) { const r = (a * Math.PI) / 180; c.at(Math.cos(r) * 5.4, Math.sin(r) * 5.1, 3, () => { c.color(P.grey).cyl(0.12, 0, 2, { seg: 5, bevel: 0 }); c.color(P.white).box(1.2, 0.3, 1.8, 0.7, { bevel: 0.08 }); }); }
}
add({ id: 'unisphere', name: 'Unisphere', lon: -73.84507, lat: 40.74638, rank: 2, front: 180, snap: false, scale: 0.85, unitMeters: 5 }, (c) => {
  c.color('#e0cfae').cyl(5, 0, 0.35, { seg: 36 }); c.color('#6cc3d0').cyl(4.5, 0.3, 0.15, { seg: 36 }); c.color(P.steel).cone(1.4, 0.3, 2, 10, 0.4);
  const Z = 6, R = 3.7; c.color('#b7c6cc'); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; c.tube(Array.from({ length: 30 }, (_, k) => { const t = (k / 30) * Math.PI * 2; return [Math.cos(t) * Math.cos(a) * R, Math.cos(t) * Math.sin(a) * R, Z + Math.sin(t) * R] as V3; }), 0.1, 5, true); }
  for (const b of [-0.9, -0.45, 0, 0.45, 0.9]) c.tube(Array.from({ length: 30 }, (_, k) => { const t = (k / 30) * Math.PI * 2; return [Math.cos(t) * Math.cos(b) * R, Math.sin(t) * Math.cos(b) * R, Z + Math.sin(b) * R] as V3; }), 0.1, 5, true);
  c.color('#8fa3ad'); for (const [a, b, s] of [[0.3, 0.6, 1.2], [1.2, -0.2, 1.0], [2.5, 0.4, 1.3], [3.8, 0.5, 1.4], [4.6, -0.5, 1.0], [5.6, 0.1, 0.9]] as const) c.at(Math.cos(a) * Math.cos(b) * R * 0.96, Math.sin(a) * Math.cos(b) * R * 0.96, Z + Math.sin(b) * R * 0.96, () => c.ball(s * 0.8, 0, 9, 6));
});
add({ id: 'snug', name: 'Staten Island Ferry', lon: -74.0726, lat: 40.6437, rank: 3, front: 45, snap: false, scale: 0.8, unitMeters: 14, station: 'fStGeorge' }, (c) => { c.color('#e6d3b0').box(8, 4.4, 0, 2.2, { bevel: 0.25, win: [1.1, 1.6] }); c.color(P.orange).box(8.4, 4.8, 2.1, 0.4, { bevel: 0.15 }); c.color(P.white).box(2, 2, 2.4, 3, { bevel: 0.2 }); c.color(P.teal).hip(2.4, 2.4, 5.4, 1.2); });
add({ id: 'jfk', name: 'TWA Flight Center', lon: -73.7775, lat: 40.6455, rank: 3, front: 282, snap: false, scale: 0.9, unitMeters: 12 }, (c) => { c.color(P.white); for (const s of [-1, 1]) c.with(() => { c.at(s * 2.2, 0.4, 1.2); c.rotY(s * 12); c.blob(0, 0, 0, 2.6, { squash: 0.4, lump: 0.02, seg: 16 }); }); c.blob(0, -1.4, 1.1, 1.7, { squash: 0.5, lump: 0.02, seg: 14 }); c.blob(0, 1.8, 1.1, 1.9, { squash: 0.5, lump: 0.02, seg: 14 }); c.color('#9b3f38').cyl(3.2, 0, 1.0, { seg: 28 }); c.at(6, 3, 0.8, () => { c.color(P.white).with(() => { c.rotY(90); c.cyl(0.55, -3, 6, { seg: 12, bevel: 0.5 }); }); c.box(1.2, 6, -0.2, 0.2, { bevel: 0.06, taper: 0.9 }); c.color(P.red).at(-2.5, 0, 0.2, () => c.box(0.8, 0.2, 0, 1.4, { bevel: 0.08, taper: 0.6 })); }); });

// ------------------------------------------------------------- Great stations
add({ id: 'oculus', name: 'Oculus', lon: -74.0115, lat: 40.7114, rank: 2, front: 218, scale: 0.7, unitMeters: 7, station: '138' }, (c) => {
  c.color('#e9e6df').prism(ellipse(7.4, 2.6, 36), 0, 0.5, { bevel: 0.15 }).prism(ellipse(6.2, 1.6, 36), 0.4, 2.2, { bevel: 0.5, taper: 0.8 });
  c.color('#8fb9c9').prism(ellipse(5.2, 0.5, 30), 2.4, 1.5, { bevel: 0.2 });
  c.color(P.white);
  for (let i = -9; i <= 9; i++) { const x = i * 0.66, k = Math.sqrt(Math.max(0.05, 1 - (x / 6.9) ** 2)); for (const s of [-1, 1]) c.tube([[x * 0.98, s * 1.75 * k, 0.4], [x, s * 1.35 * k, 2.4], [x * 1.04, s * 0.75, 3.9], [x * 1.12, s * (1.6 + 1.6 * k), 5.0 + 1.0 * k], [x * 1.18, s * (2.2 + 3.0 * k), 5.7 + 1.5 * k]], 0.13, 5); }
  for (const s of [-1, 1]) c.tube(Array.from({ length: 21 }, (_, i) => [(-1 + i / 10) * 6.1, s * 0.72, 3.9] as V3), 0.2, 6);
});
add({ id: 'fulton-center', name: 'Fulton Center', lon: -74.0090, lat: 40.7102, rank: 4, front: 306, scale: 0.62, unitMeters: 6, station: '418' }, (c) => {
  c.color('#a9c6d0').box(8, 7, 0, 4.2, { bevel: 0.2, win: [0.8, 1.2], glass: true }); c.color('#dfe6e6').box(8.4, 7.4, 3.9, 0.5, { bevel: 0.2 });
  c.color('#cfd8da').cyl(2.8, 4.2, 2.4, { top: 2.2, seg: 26, bevel: 0.2 }); c.color('#8ec2cf').dome(2.0, 6.5, 1.0, 22, 5);
});
add({ id: 'atlantic-terminal', name: 'Atlantic Terminal', lon: -73.9771, lat: 40.6843, rank: 3, front: 242, scale: 0.7, unitMeters: 9, station: 'D24' }, (c) => {
  c.color('#e7dcc8').box(9, 6.5, 0, 3.4, { bevel: 0.2, win: [1.1, 1.5] }); c.color('#b9674b').box(5.2, 6.8, 0, 4.4, { bevel: 0.2, win: [1.0, 1.4] });
  c.color('#f2ead9').at(0, -3.5, 0, () => c.slab(archShape(3.6, 3.8, 14, 0.03), 0.7, { bevel: 0.12 })); c.color('#5f8797').at(0, -3.9, 0, () => c.slab(archShape(2.8, 3.2, 14, 0.03), 0.2, { bevel: 0.05 }));
  c.color('#2f6fd0').at(0, -3.95, 4.0, () => c.box(4.4, 0.4, 0, 0.8, { bevel: 0.1 })); c.color(P.white).at(0, -3.4, 4.6, () => { c.with(() => { c.rotX(90); c.cyl(0.7, 0, 0.2, { seg: 18, bevel: 0.05 }); }); c.color(P.dark).at(0, -0.22, 0, () => c.box(0.08, 0.06, 0, 0.45, { bevel: 0.01 })); });
});
add({ id: 'stillwell', name: 'Coney Island Terminal', lon: -73.9812, lat: 40.5776, rank: 4, front: 262, scale: 0.75, unitMeters: 10, station: 'D43' }, (c) => {
  c.color('#d9c9b0').box(12, 6, 0, 1.6, { bevel: 0.15, win: [1.0, 1.2] });
  c.with(() => { c.rotZ(90); for (let i = -1; i <= 1; i++) c.at(i * 2, 0, 0, () => { c.color(i ? '#8fb6c4' : '#a9cbd6').slab([...ngon(30, 1.02).filter(([, y]) => y > -0.01)].map(([x, z]) => [x, z * 1.4 + 1.5] as V2), 11.4, { bevel: 0.1 }); c.color('#f4f0e6'); for (let k = -4; k <= 4; k++) c.at(0, k * 1.28, 0, () => c.tube(Array.from({ length: 9 }, (_, q) => [Math.cos((q / 8) * Math.PI) * 1.06, 0, 1.52 + Math.sin((q / 8) * Math.PI) * 1.46] as V3), 0.09, 5)); }); });
  c.color('#e6ddc8').at(0, -3.1, 0, () => c.box(12.4, 0.6, 0, 2.6, { bevel: 0.15 })); c.color(P.teal).at(0, -3.45, 1.5, () => c.box(8, 0.2, 0, 0.8, { bevel: 0.05 }));
});
add({ id: 'moynihan', name: 'Moynihan Train Hall', lon: -73.9953, lat: 40.7513, rank: 3, front: 119, scale: 0.8, unitMeters: 12, station: 'A28' }, (c) => {
  c.color('#e6d9bd').box(13, 7, 0, 3.4, { bevel: 0.18 }); columns(c, 12, 11.6, -3.7, 0.5, 2.7, 0.24); c.box(13.2, 1.8, 3.1, 0.6, { bevel: 0.12 }); c.color('#d9cbb0'); steps(c, 12, -4.6, 3, 0.16, 0.4);
  for (const x of [-5.9, 5.9]) c.color('#efe3ca').at(x, -2.8, 0, () => c.box(1.8, 2.6, 0, 4.1, { bevel: 0.15 }));
  for (const x of [-3, -1, 1, 3]) c.at(x, 0.6, 3.3, () => { c.color('#8fc1d0').slab(ngon(24, 0.95).filter(([, y]) => y > -0.01).map(([a, z]) => [a, z * 0.9 + 0.02] as V2), 4.4, { bevel: 0.1 }); });
});
// One Times Square: a wedge of a tower, all signs, with the New Year's Eve ball on top.
add({ id: 'times-sq', name: 'Times Square', lon: -73.98652, lat: 40.75635, rank: 2, front: 209, scale: 0.95, unitMeters: 8, station: '127' }, (c) => {
  const wedge = (k: number): V2[] => [[-2.3 * k, -2.5 * k], [2.3 * k, -2.5 * k], [1.35 * k, 2.6 * k], [-1.35 * k, 2.6 * k]];
  c.color('#4b4f63').prism(wedge(1.12), 0, 1.3, { bevel: 0.12 }).prism(wedge(1), 1.1, 11.4, { bevel: 0.15, win: [0.7, 0.8], glass: true });
  c.glow(true).color('#ffe2a6').at(0, -2.84, 0, () => c.box(3.9, 0.12, 0.3, 0.6, { bevel: 0 })); c.glow(false);
  c.at(0, -2.5, 0, () => { ticker(c, 4.7, 1.75, 0.6, 0.1); screen(c, 3.9, 2.75, 2.3, 'wave', 0.1); screen(c, 3.9, 5.45, 2.0, 'sun', 0.1); screen(c, 3.9, 7.85, 2.0, 'headline', 0.1); screen(c, 3.9, 10.2, 1.7, 'star', 0.1); });
  // the long sides splay back
  for (const s of [-1, 1]) c.at(s * 1.825, 0.05, 0, () => { c.rotZ(s * (90 + (Math.atan2(0.95, 5.1) * 180) / Math.PI)); ticker(c, 5.0, 1.75, 0.6, 0.1); screen(c, 4.2, 2.75, 3.4, s > 0 ? 'shades' : 'heart', 0.1); screen(c, 4.2, 6.6, 2.2, s > 0 ? 'tiles' : 'slice', 0.1); screen(c, 4.2, 9.3, 2.5, s > 0 ? 'bottle' : 'sun', 0.1); });
  c.at(0, 2.6, 0, () => { c.rotZ(180); screen(c, 2.1, 2.6, 4.2, 'bottle', 0.1); screen(c, 2.1, 7.3, 4.2, 'shades', 0.1); });
  c.color('#e9ddc8').prism(wedge(0.8), 12.4, 0.9, { bevel: 0.15 }); c.color(P.white).cyl(0.13, 13.2, 3.7, { seg: 8, bevel: 0 });
  c.glow(true).color('#fff0b0').at(0, 0, 0, () => { c.ball(0.95, 15.6, 16, 10); }); c.glow(false); c.color('#e0a83c').cyl(1.02, 15.5, 0.2, { seg: 20, bevel: 0.03 });
});
// The north end: Father Duffy, the red steps over the ticket booth, and across 47th Street the sign tower.
add({ id: 'duffy-sq', name: 'Duffy Square', lon: -73.98497, lat: 40.75921, rank: 3, front: 209, snap: false, scale: 0.85, unitMeters: 5.5, beside: ['times-sq', 14.2] }, (c) => {
  c.color('#d9cdbb').prism([[-4.4, -7.2], [4.4, -7.2], [4.8, 2.9], [-4.8, 2.9]], 0, 0.2, { bevel: 0.06 });
  // steps
  const N = 9, run = 0.5, rise = 0.27;
  for (let k = 0; k < N; k++) { c.glow(true).color(k % 2 ? '#e0322c' : '#ee4438').at(0, -1.9 + k * run, 0, () => c.box(5.6, run + 0.02, 0.15, 0.25 + (k + 1) * rise, { bevel: 0.03 })); } c.glow(false);
  for (const s of [-1, 1]) c.color('#cfe6ea').at(s * 2.95, 0, 0, () => c.with(() => { c.rotZ(90); c.slab([[-2.2, 0.15], [2.4, 0.15], [2.4, 3.5], [1.9, 3.5], [-2.2, 1.1]], 0.16, { bevel: 0.04 }); }));
  c.color('#f7f1e4').at(0, 2.45, 0, () => c.box(5.8, 0.5, 0.15, 2.9, { bevel: 0.08 }));
  // people sitting on them
  const coats = ['#f3c25a', '#3f78b5', '#fbf5e8', '#4aa39a', '#f09a6a', '#3d3a40', '#9ac1d6'];
  [[-2.1, 1], [-1.2, 1], [0.7, 2], [1.9, 2], [-0.4, 4], [2.2, 5], [-1.8, 5], [-1.1, 5], [1.1, 6], [0.1, 7], [-2.2, 7], [1.9, 8]].forEach(([x, k], i) => c.at(x, -1.95 + k * run, 0.4 + (k + 1) * rise, () => { c.color(coats[i % 7]).cyl(0.17, -0.05, 0.42, { top: 0.12, seg: 8, bevel: 0.05 }); c.color(['#8a5a3f', '#e8b894', '#c68a62'][i % 3]).ball(0.13, 0.48, 8, 6); }));
  // Father Duffy before his cross
  c.at(0, -4.3, 0.15, () => { c.color('#b9aea0').box(1.7, 1.5, 0, 0.5, { bevel: 0.08 }).box(1.15, 1.0, 0.45, 0.75, { bevel: 0.08 }); c.color('#8f9a92').at(0, 0.28, 1.1, () => { c.box(0.34, 0.28, 0, 2.7, { bevel: 0.06 }).box(1.2, 0.26, 1.65, 0.34, { bevel: 0.06 }); }); c.color('#55695c').at(0, -0.18, 1.15, () => c.cyl(0.3, 0, 1.15, { top: 0.2, seg: 10, bevel: 0.06 }).ball(0.2, 1.3, 10, 7)); });
  // café tables
  for (const [x, y, t] of [[-3.1, -3.2, '#e6362f'], [3.2, -3.6, '#e6362f'], [-2.9, -5.9, '#ffc93a'], [3.0, -6.1, '#ffc93a']] as const) c.at(x, y, 0.2, () => { c.color('#f7efe0').cyl(0.05, 0, 1.25, { seg: 5, bevel: 0 }).cyl(0.4, 0.4, 0.08, { seg: 12, bevel: 0.02 }); c.color(t).cone(0.85, 1.1, 0.45, 12); for (const s of [-1, 1]) c.color('#c9342e').at(s * 0.68, 0, 0, () => c.box(0.28, 0.28, 0, 0.32, { bevel: 0.04 })); });
  // across the street
  c.at(0, 8.3, 0, () => {
    c.color('#3f4356').box(5.4, 4.6, 0, 1.5, { bevel: 0.12 }); c.color('#6b7088').box(5.0, 4.3, 1.3, 12.4, { bevel: 0.15, win: [0.7, 0.85], glass: true }); c.color('#e9ddc8').box(3.6, 3, 13.5, 0.9, { bevel: 0.15 });
    c.at(0, -2.15, 0, () => { ticker(c, 5.1, 1.75, 0.6, 0.11); screen(c, 4.4, 2.8, 2.3, 'headline', 0.11); screen(c, 4.4, 5.5, 3.0, 'wave', 0.11); screen(c, 4.4, 8.9, 2.0, 'slice', 0.11); screen(c, 4.4, 11.25, 2.0, 'sun', 0.11); });
    for (const s of [-1, 1]) c.at(s * 2.5, 0, 0, () => { c.rotZ(90 * s); screen(c, 3.5, 2.8, 4.4, s > 0 ? 'star' : 'bottle', 0.11); screen(c, 3.5, 7.7, 3.2, s > 0 ? 'heart' : 'tiles', 0.11); });
  });
});

// ------------------------------------------------------------- Airports
const airport = (c: Clay, tower: string, roof: string, jets: [number, number, number, string][]) => {
  c.color('#d6cbbb').box(17, 9, 0, 0.3, { bevel: 0.12, r: 2 });
  c.color('#efe6d5').box(12, 2.6, 0.2, 1.7, { bevel: 0.25, win: [0.9, 1.1] }); c.color(roof).slab([[-6.3, 1.8], [6.3, 1.8], [6.0, 2.3], [2, 2.75], [-2, 2.75], [-6.0, 2.3]], 3.1, { bevel: 0.15 });
  c.at(4.6, 2.9, 0, () => { c.color('#efe6d5').cyl(0.6, 0.2, 6, { top: 0.45, seg: 12 }); c.color(tower).cyl(0.9, 6, 0.5, { top: 1.25, seg: 14, bevel: 0.1 }); c.color('#6fa7bd').cyl(1.25, 6.4, 0.9, { top: 1.4, seg: 14, bevel: 0.1 }); c.color('#f6efe2').cyl(1.5, 7.2, 0.35, { seg: 14 }); c.color(P.red).cyl(0.08, 7.5, 1.4, { seg: 5, bevel: 0 }); });
  for (const [x, y, a, tail] of jets) c.at(x, y, 0.3, () => { c.rotZ(a).scale(0.42); jet(c, tail); });
};
export function jet(c: Clay, tail: string) {
  c.color('#fbf7ee').with(() => { c.at(0, 0, 1.3).rotY(90); c.lathe([[0, -5.2], [0.55, -4.9], [0.9, -3.8], [1.0, -2], [1.0, 2.6], [0.7, 4.2], [0.22, 5.6], [0, 5.7]], 14); });
  c.color('#e8e6df').prism([[0.9, 0], [-1.1, 0], [-2.6, 5.6], [-1.7, 5.6]], 0.95, 0.3, { bevel: 0.1 }).prism([[0.9, 0], [-1.7, -5.6], [-2.6, -5.6], [-1.1, 0]], 0.95, 0.3, { bevel: 0.1 });
  c.prism([[-4.2, 0], [-5.1, 0], [-5.6, 1.9], [-5.0, 1.9]], 1.4, 0.2, { bevel: 0.07 }).prism([[-4.2, 0], [-5.0, -1.9], [-5.6, -1.9], [-5.1, 0]], 1.4, 0.2, { bevel: 0.07 });
  c.color(tail).slab([[-5.4, 1.9], [-3.7, 1.9], [-5.1, 4.0], [-5.8, 4.0]], 0.3, { bevel: 0.1 });
  c.color('#9aa4ab'); for (const s of [-1, 1]) c.at(0.1, s * 2.3, 0.55, () => c.with(() => { c.rotY(90); c.cyl(0.42, -0.6, 1.3, { seg: 10 }); }));
}
add({ id: 'airport-jfk', name: 'JFK Airport', lon: -73.7822, lat: 40.6437, rank: 2, front: 160, snap: false, scale: 0.9, unitMeters: 40 }, (c) => airport(c, '#3f78b5', '#8fb6c4', [[-5.4, -3, 70, P.red], [-1.4, -3.1, 95, P.blue], [2.8, -3, 110, P.gold]]));
add({ id: 'airport-lga', name: 'LaGuardia Airport', lon: -73.8726, lat: 40.7731, rank: 2, front: 20, snap: false, scale: 0.8, unitMeters: 32 }, (c) => airport(c, '#4aa39a', '#c9a27a', [[-4.6, -3, 80, P.teal], [0.4, -3.1, 100, P.orange]]));
add({ id: 'airport-ewr', name: 'Newark Airport', lon: -74.1771, lat: 40.6905, rank: 2, front: 110, snap: false, scale: 0.85, unitMeters: 38 }, (c) => airport(c, '#8a6fb5', '#a9c6a0', [[-5, -3, 75, P.blue], [-0.6, -3.1, 95, P.red], [3.4, -3, 105, P.green]]));

// ------------------------------------------------------------- Bridges (stretched along x to their true length)
type BridgeStyle = { tower: string; deck: string; cable: string; gothic?: boolean; towerH: number; width: number };
function bridge(l: Omit<Landmark, 'clay' | 'lo' | 'front' | 'scale' | 'unitMeters' | 'lon' | 'lat'> & { span: NonNullable<Landmark['span']> }, s: BridgeStyle) {
  const make = (q: number) => { Clay.quality = q; const c = sculpt(); Clay.quality = 1; return c.bakeAO(24, 2); };
  const sculpt = () => {
  const H = 30; // authored on x ∈ [-H, H], stretched proportionally to the real length
  const c = new Clay([H * 2, 1, 1]);
  const t = s.towerH, f = l.span.main / l.span.total;
  const deckZ = t * 0.36;
  const deckAt = (x: number) => deckZ * Math.min(1, (1 - Math.abs(x)) / Math.max(0.06, (1 - f) * 0.7));
  const n = 40;
  c.anchor('f', 0, 0);
  const ribbon = (lo: number, hi: number, w: number) => {
    const up: V2[] = [], down: V2[] = [];
    for (let i = 0; i <= n; i++) { const x = -1 + (2 * i) / n; down.push([x * H, deckAt(x) + lo]); up.unshift([x * H, deckAt(x) + hi]); }
    c.slab([...down, ...up], w, { bevel: 0 });
  };
  c.color(s.deck); ribbon(-0.3, 0.22, s.width);
  c.color('#e0bf8a'); ribbon(0.15, 0.3, s.width * 0.7);
  c.color(s.cable);
  const cableAt = (x: number) => { const a = Math.abs(x); return a <= f ? deckZ + 0.6 + (t - deckZ - 0.6) * (x / f) ** 2 : 0.5 + (t - 0.5) * Math.max(0, (1 - a) / (1 - f)) ** 1.15; };
  for (const y of [-s.width * 0.5, s.width * 0.5]) {
    c.tube(Array.from({ length: 61 }, (_, i) => { const x = -1 + i / 30; return [x * H, y, cableAt(x)] as V3; }), 0.2, 6);
    for (let i = 2; i < 59; i += 2) { const x = -1 + i / 30; if (cableAt(x) - deckAt(x) > 0.4) c.tube([[x * H, y, deckAt(x)], [x * H, y, cableAt(x)]], 0.08, 4); }
  }
  for (const side of [-1, 1]) {
    c.anchor(side * f, 0, 0).color(s.tower).at(side * f * H, 0, 0, () => {
      if (s.gothic) c.with(() => {
        c.rotZ(90);
        c.slab([[-2.1, 0], [2.1, 0], [2.0, t], [-2.0, t]], 1.5, { bevel: 0.15, holes: [-0.85, 0.85].map((o) => archShape(0.95, t * 0.42, 8, t * 0.44).map(([x, z]) => [x + o, z] as V2)) });
        c.color('#cdb08c').at(0, 0, t - 0.1, () => c.box(4.5, 1.9, 0, 0.6, { bevel: 0.15 }));
        c.box(4.8, 2.1, 0, 0.8, { bevel: 0.15 });
      }); else {
        for (const y of [-1, 1]) c.at(0, y * s.width * 0.5, 0, () => c.box(0.8, 0.7, 0, t, { bevel: 0.15, taper: 0.85 }));
        for (const z of [0.55, 0.78, 0.97]) c.box(0.6, s.width + 0.4, t * z - 0.3, 0.55, { bevel: 0.1 });
        c.color('#dfe6e2'); for (const y of [-1, 1]) c.at(0, y * s.width * 0.5, t - 0.05, () => c.ball(0.42, 0.15, 10, 6));
      }
    });
  }
  return c;
  };
  LANDMARKS.push({ ...l, front: 180, scale: 1, unitMeters: 3.2, lon: 0, lat: 0, clay: make(1), lo: make(0.5) });
}
bridge({ id: 'bk-bridge', name: 'Brooklyn Bridge', rank: 1, span: { road: 'Brooklyn Bridge', main: 486, total: 1080 } }, { tower: '#c39a74', deck: '#a9775a', cable: '#e6dcc8', gothic: true, towerH: 9, width: 3.0 });
bridge({ id: 'manhattan-bridge', name: 'Manhattan Bridge', rank: 2, span: { road: 'Manhattan Bridge', main: 448, total: 1000 } }, { tower: '#5d83a8', deck: '#4f7191', cable: '#7fa3c4', towerH: 9, width: 3.2 });
bridge({ id: 'williamsburg-bridge', name: 'Williamsburg Bridge', rank: 2, span: { road: 'Williamsburg Bridge', main: 488, total: 1200 } }, { tower: '#b86f72', deck: '#8f7f88', cable: '#d7a9a4', towerH: 9, width: 3.2 });
bridge({ id: 'verrazzano', name: 'Verrazzano-Narrows Bridge', rank: 1, span: { road: 'Verrazzano-Narrows Bridge', main: 1298, total: 2040, ends: [[-74.0568, 40.6018], [-74.0330, 40.6112]] } }, { tower: '#8fa9b0', deck: '#7d959d', cable: '#b9cdd0', towerH: 11, width: 3.2 });
bridge({ id: 'gwb', name: 'George Washington Bridge', rank: 1, span: { road: 'George Washington Bridge', main: 1067, total: 1450, ends: [[-73.9640, 40.8545], [-73.9415, 40.8489]] } }, { tower: '#9fb0b8', deck: '#8595a0', cable: '#c5d2d6', towerH: 11, width: 3.4 });
