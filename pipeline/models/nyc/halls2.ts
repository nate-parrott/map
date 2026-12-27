// More courts, borough halls and public buildings, a few to a borough.
import { type Clay, type V2 } from '../../clay.ts';
import { add, flag, ring, steps, tree } from '../landmark.ts';
import { arched, block, clock, COPPER, DARK, dormer, far, figure, fwd, merlons, PALE, posts, row, side, square, STONE, through } from './civicKit.ts';

const LIMESTONE = '#e6dbc3', GRANITE = '#cfc9bc', BRICK = '#b05a45', GOLD = '#edbd4a';
const lawn = (c: Clay, x: number, y: number, w: number, d: number) => c.color('#8dbd68').at(x, y, 0, () => c.box(w, d, 0, 0.05, { bevel: 0.01, seg: 1 }));
/** tall window strips between piers, on the wall you are on */
const strips = (c: Clay, n: number, w: number, z: number, h: number, sw: number) => { c.color(DARK); square(c, n, w, z, sw, h, 0.03); };

add({ id: 'criminal-courts', name: 'Manhattan Criminal Courts', lon: -74.00087, lat: 40.71595, rank: 4, due: 13, front: 299, scale: 0.85, unitMeters: 10 }, (c) => {
  // three towers shoulder to shoulder, under one ziggurat
  const S = LIMESTONE, T = '#f3ead6';
  c.color(GRANITE).box(9.7, 6.0, 0, 1.0, { bevel: 0.04, seg: 1, win: [0.5, 0.8] });
  c.color(S).box(9.5, 5.4, 0.95, 4.3, { bevel: 0.04, seg: 1 });
  for (const x of [-3.25, 0, 3.25]) c.at(x, 0, 0, () => {
    c.color(S).box(2.5, 5.9, 0.95, 5.0, { bevel: 0.05, seg: 1 });
    c.color(T).box(2.6, 6.0, 5.85, 0.16, { bevel: 0.04, seg: 1 });
    for (const s of [0, 180]) side(c, s, 2.95, () => strips(c, 5, 1.9, 1.3, 4.35, 0.2));
  });
  for (const s of [90, -90]) side(c, s, 4.75, () => strips(c, 8, 4.6, 1.3, 3.7, 0.26));
  for (const [w, d, z, h] of [[8.6, 4.8, 5.2, 1.5], [6.8, 4.0, 6.65, 0.8], [4.8, 3.2, 7.4, 0.8], [2.8, 2.3, 8.15, 0.8]] as const) {
    c.color(S).box(w, d, z, h, { bevel: 0.05, seg: 1, win: [0.45, 0.62] });
    c.color(T).box(w + 0.1, d + 0.1, z + h - 0.08, 0.12, { bevel: 0.03, seg: 1 });
  }
  // the two courts between the towers, each with its big granite column
  for (const x of [-1.62, 1.62]) c.at(x, -2.95, 0, () => {
    c.color(GRANITE).box(0.62, 0.5, 0, 1.9, { bevel: 0.03, seg: 1 });
    c.color(DARK).box(0.42, 0.56, 0, 1.5, { bevel: 0 });
  });
  c.color('#d6cebf'); steps(c, 3.9, -3.25, 3, 0.08, 0.18);
});

add({ id: 'bronx-courthouse', name: 'Bronx County Courthouse', lon: -73.92381, lat: 40.82627, rank: 3, front: 114, scale: 0.85, unitMeters: 9 }, (c) => {
  // four fronts, all alike, on a terrace over the Concourse
  const S = LIMESTONE, PINK = '#e7a79c';
  c.color(GRANITE).box(9.7, 9.0, 0, 0.5, { bevel: 0.05, seg: 1 });
  c.color(S).box(8.2, 7.6, 0.45, 4.6, { bevel: 0.04, seg: 1 });
  c.color(PALE).box(8.4, 7.8, 4.1, 0.5, { bevel: 0.04, seg: 1 }).box(8.4, 7.8, 4.98, 0.18, { bevel: 0.05, seg: 1 });
  c.color(S).box(6.4, 5.8, 5.1, 0.9, { bevel: 0.05, seg: 1, win: [0.5, 0.6] });
  c.color('#c9bda3').box(3.2, 2.8, 5.95, 0.4, { bevel: 0.04, seg: 1 });
  for (const d of [0, 90, 180, 270]) side(c, d, d % 180 ? 4.1 : 3.8, () => {
    strips(c, 9, 6.4, 0.95, 3.0, 0.38);
    for (const x of [-2.0, 2.0]) c.at(x, -0.62, 0.45, () => {
      c.color(PALE).box(0.9, 0.6, 0, 0.45, { bevel: 0.03, seg: 1 });
      c.color(PINK).at(0, 0.08, 0.42, () => c.box(0.6, 0.35, 0, 0.55, { bevel: 0.08, seg: 1 }));
      figure(c, -0.18, -0.05, 0.42, 1.0, PINK); figure(c, 0.2, -0.02, 0.42, 0.85, PINK);
    });
    c.color('#d9d1c1'); steps(c, 2.8, -0.85, 3, 0.16, 0.12);
  });
  flag(c, 0, 0, 6.3, 1.4);
});

add({ id: 'old-bronx-courthouse', name: 'Old Bronx Borough Courthouse', lon: -73.91007, lat: 40.82281, rank: 4, due: 13.6, front: 203, scale: 0.8, unitMeters: 6 }, (c) => {
  // Justice, still sitting over the door
  const S = '#cbc6ba', T = '#ded8ca', SEALED = '#a39f96';
  c.color('#b8b2a5').box(8.9, 5.2, 0, 1.3, { bevel: 0.05, seg: 1 });
  c.color(S).box(8.6, 4.9, 1.25, 2.9, { bevel: 0.04, seg: 1 });
  c.color(T).box(9.0, 5.3, 4.05, 0.32, { bevel: 0.08, seg: 1 }).box(8.95, 5.25, 1.22, 0.16, { bevel: 0.03, seg: 1 });
  c.color(S).box(8.4, 4.7, 4.3, 0.6, { bevel: 0.04, seg: 1 });
  c.color('#9aa39f').box(7.6, 3.9, 4.88, 0.12, { bevel: 0.02, seg: 1 });
  for (const [d, x, n, w, o] of [[0, -2.9, 2, 1.7, 2.45], [0, 2.9, 2, 1.7, 2.45], [180, 0, 5, 6.8, 2.45], [90, 0, 3, 3.2, 4.3], [-90, 0, 3, 3.2, 4.3]] as const) side(c, d, o, () => c.at(x, 0, 0, () => {
    c.color(T); arched(c, n, w, 1.5, 1.05, 2.2, 0.04);
    c.color(SEALED); arched(c, n, w, 1.55, 0.78, 2.0, 0.07);
    c.color(DARK); arched(c, n, w, 0.1, 0.62, 0.95, 0.2);
  }));
  side(c, 0, 2.45, () => {
    c.color(T).at(0, -0.3, 0, () => { c.box(3.0, 0.8, 0, 1.5, { bevel: 0.04, seg: 1 }); c.box(3.1, 0.9, 3.75, 0.4, { bevel: 0.05, seg: 1 }); });
    posts(c, 2, 2.4, -0.45, 1.5, 2.3, 0.2, 9);
    c.color('#7f7a70'); arched(c, 1, 0, 1.5, 1.5, 2.15, 0.12);
    c.color(DARK); arched(c, 1, 0, 0, 0.9, 1.15, 0.75);
    figure(c, 0, -0.45, 1.5, 1.7, '#fffaf0');
    c.color('#fffaf0').at(0, -0.45, 1.5, () => c.box(0.95, 0.45, 0, 0.42, { bevel: 0.06, seg: 1 }));
  });
  c.color('#d6cebf'); steps(c, 2.4, -3.2, 3, 0.1, 0.2);
});

add({ id: 'queens-boro-hall', name: 'Queens Borough Hall', lon: -73.8282, lat: 40.71392, rank: 4, due: 13.2, front: 208, snap: false, scale: 0.85, unitMeters: 18 }, (c) => {
  const S = PALE, w: V2 = [0.4, 0.34];
  c.color(S).box(9.7, 1.3, 0, 0.35, { bevel: 0.03, seg: 1 });
  c.color(BRICK).box(9.6, 1.2, 0.3, 1.05, { bevel: 0.03, seg: 1, win: w });
  c.color(S).box(9.75, 1.35, 1.3, 0.12, { bevel: 0.03, seg: 1 });
  for (const x of [-3.9, 3.9]) c.at(x, -0.1, 0, () => block(c, 1.7, 1.8, 0, 1.45, BRICK, S, w, 0.05));
  for (const x of [-1.9, 1.9]) c.at(x, 1.2, 0, () => block(c, 1.2, 1.6, 0, 1.2, BRICK, S, w, 0.05));
  c.at(0, -0.15, 0, () => {
    c.color(S).box(1.9, 1.6, 0, 1.75, { bevel: 0.04, seg: 1 });
    side(c, 0, 0.8, () => { strips(c, 5, 1.4, 0.45, 1.05, 0.16); c.color('#3f6b52'); square(c, 3, 0.8, 0, 0.2, 0.34, 0.06); });
    c.color('#d6cebf'); steps(c, 1.6, -0.85, 2, 0.05, 0.12);
  });
  flag(c, 0, 0, 1.75, 1.0);
  for (const x of [-2.6, 2.6]) lawn(c, x, -1.6, 3.4, 0.8);
  row(8, 7.4, (x) => tree(c, x, -1.6, 0.36));
});

add({ id: 'si-boro-hall', name: 'Staten Island Borough Hall', lon: -74.07603, lat: 40.64242, rank: 3, front: 61, scale: 0.85, unitMeters: 6.5 }, (c) => {
  // a French town hall with its clock turned to the ferry
  const T = PALE, R = '#5f6c78', low: V2 = [0.7, 0.8], high: V2 = [0.66, 0.95];
  c.color(STONE).box(9.0, 3.8, 0, 0.9, { bevel: 0.04, seg: 1, win: low });
  c.color(BRICK).box(8.8, 3.6, 0.85, 2.1, { bevel: 0.03, seg: 1, win: high });
  c.color(T).box(9.1, 3.9, 2.88, 0.24, { bevel: 0.05, seg: 1 });
  c.color(R).box(8.8, 3.5, 3.05, 1.35, { bevel: 0.05, taper: 0.84, seg: 1 });
  for (const x of [-3.5, 3.5]) c.at(x, -0.7, 0, () => {
    c.color(STONE).box(2.2, 3.9, 0, 0.92, { bevel: 0.04, seg: 1, win: low });
    c.color(BRICK).box(2.1, 3.8, 0.85, 2.1, { bevel: 0.03, seg: 1, win: high });
    c.color(T).box(2.35, 4.05, 2.88, 0.26, { bevel: 0.05, seg: 1 });
    c.color(R).box(2.1, 3.8, 3.07, 1.6, { bevel: 0.05, taper: 0.7, seg: 1 });
    side(c, 0, 1.9, () => { dormer(c, 0, 0.05, 3.1, 0.62, T, R); c.color(T); posts(c, 2, 1.6, -0.12, 0.9, 1.95, 0.12, 7); });
  });
  side(c, 0, 1.8, () => {
    c.color(T); posts(c, 6, 4.2, -0.2, 0.9, 1.9, 0.13, 7);
    for (const x of [-1.5, 0, 1.5]) dormer(c, x, 0.1, 3.1, 0.55, T, R);
    c.color(DARK); arched(c, 3, 1.7, 0, 0.5, 0.8, 0.14);
  });
  c.at(0, 1.2, 0, () => {
    c.color(BRICK).box(1.6, 1.6, 0, 6.4, { bevel: 0.03, seg: 1 });
    c.color(T); for (const z of [4.3, 6.3]) c.box(1.85, 1.85, z, 0.22, { bevel: 0.04, seg: 1 });
    for (const a of [-0.72, 0.72]) for (const b of [-0.72, 0.72]) c.at(a, b, 0, () => c.box(0.28, 0.28, 4.4, 2.0, { bevel: 0 }));
    for (const d of [0, 90, 180, 270]) side(c, d, 0.8, () => clock(c, 5.42, 0.52));
    c.color(T).box(1.2, 1.2, 6.5, 0.7, { bevel: 0.04, seg: 1 });
    c.color(R).box(1.3, 1.3, 7.15, 0.7, { bevel: 0.04, taper: 0.55, seg: 1 });
  });
  flag(c, 0, 1.2, 7.8, 1.3);
  c.color('#d6cebf'); steps(c, 3.0, -2.6, 4, 0.12, 0.22);
});

add({ id: 'old-police-hq', name: 'Old Police Headquarters', lon: -73.9979, lat: 40.72015, rank: 3, front: 303, scale: 0.85, unitMeters: 11 }, (c) => {
  // a dome fit for a capital, on a sliver of a block
  const S = LIMESTONE, T = PALE, R = '#6b7a80';
  const plan = (k: number): V2[] => [[-4.7 - k, -1.1 - k], [4.7 + k, -1.1 - k], [4.7 + k, 1.6 + k], [-4.7 - k, 0.5 + k]];
  c.color(GRANITE).prism(plan(0.06), 0, 0.6, { bevel: 0.04, seg: 1, win: [0.6, 0.5] });
  c.color(S).prism(plan(0), 0.55, 1.55, { bevel: 0.03, seg: 1, win: [0.55, 0.6] });
  c.color(T).prism(plan(0.13), 2.05, 0.2, { bevel: 0.05, seg: 1 });
  c.color(R).prism(plan(-0.1), 2.2, 0.6, { bevel: 0.2, seg: 1 });
  side(c, 0, 1.0, () => { for (const x of [-2.8, -1.95, 1.95, 2.8]) dormer(c, x, 0.0, 2.2, 0.3, T, R); });
  for (const [x, y, r] of [[-4.0, -0.35, 0.78], [4.0, 0.2, 1.33]] as const) c.at(x * 1.012, y, 0, () => {
    c.color(S).box(1.5, r * 2, 0, 2.5, { bevel: 0.04, seg: 1 });
    c.color(T).box(1.65, r * 2 + 0.15, 2.4, 0.18, { bevel: 0.04, seg: 1 });
    c.color(R).dome(0.7, 2.55, 0.55, 12, 3);
    side(c, 0, r, () => { c.color(DARK); arched(c, 1, 0, 0.7, 0.7, 1.3); });
  });
  side(c, 0, 1.1, () => {
    c.color(S).at(0, -0.15, 0, () => c.box(2.6, 0.6, 0, 0.7, { bevel: 0.03, seg: 1 }));
    c.color(T); posts(c, 6, 2.2, -0.3, 0.7, 1.35, 0.1, 7);
    c.color(T).at(0, -0.15, 0, () => c.box(2.7, 0.7, 2.05, 0.22, { bevel: 0.03, seg: 1 }));
    fwd(c, [[-1.4, 2.25], [1.4, 2.25], [0, 2.9]], 0.2, 0.7);
    c.color(DARK); arched(c, 1, 0, 0, 0.5, 0.65, 0.5);
  });
  c.at(0, 0.1, 0, () => {
    c.color(S).box(2.0, 1.9, 2.0, 1.1, { bevel: 0.04, seg: 1 });
    c.color(T).box(2.15, 2.05, 3.0, 0.16, { bevel: 0.03, seg: 1 });
    c.color('#8f897c').cyl(0.7, 3.1, 0.95, { seg: 12, bevel: 0 });
    c.color(T); ring(far() ? 8 : 12, 0.82, (x, y) => c.at(x, y, 0, () => c.box(0.13, 0.13, 3.12, 0.9, { bevel: 0 })));
    c.color(T).cyl(0.98, 4.0, 0.16, { seg: 14, bevel: 0.03 });
    c.color(GOLD).dome(0.85, 4.12, 0.95, 14, 5);
    c.color(T).cyl(0.2, 5.0, 0.4, { seg: 8, bevel: 0 });
    c.color(GOLD).lathe([[0.28, 5.38], [0.1, 5.62], [0, 6.2]], 8);
  });
});

add({ id: 'bellevue', name: 'Old Bellevue Psychiatric Hospital', lon: -73.97473, lat: 40.7406, rank: 4, due: 13.4, front: 209, scale: 0.85, unitMeters: 12 }, (c) => {
  const T = LIMESTONE, ROOF = '#a5695a', w: V2 = [0.42, 0.34];
  for (const x of [-3.9, 3.9]) c.at(x, 0, 0, () => {
    c.color(GRANITE).box(2.5, 4.4, 0, 0.45, { bevel: 0.03, seg: 1 });
    block(c, 2.4, 4.3, 0.4, 2.0, BRICK, T, w, 0.08);
    c.color(ROOF).hip(2.4, 4.2, 2.55, 0.55, 1.0);
  });
  c.color(BRICK).box(5.6, 1.5, 0, 2.1, { bevel: 0.03, seg: 1, win: w });
  c.color(T).box(5.6, 1.62, 2.02, 0.16, { bevel: 0.03, seg: 1 });
  c.color(GRANITE).box(2.75, 3.25, 0, 0.45, { bevel: 0.03, seg: 1 });
  c.color(BRICK).box(2.6, 3.1, 0.4, 2.7, { bevel: 0.03, seg: 1, win: w });
  c.color(T).box(2.8, 3.3, 3.05, 0.2, { bevel: 0.05, seg: 1 });
  c.color(ROOF).hip(2.9, 3.4, 3.22, 0.7, 1.0);
  for (const s of [0, 180]) side(c, s, 1.55, () => {
    c.color(T); arched(c, 3, 1.7, 2.3, 0.5, 0.68, 0.04);
    c.color(DARK); arched(c, 3, 1.7, 2.33, 0.34, 0.55, 0.07);
    c.color(T); arched(c, 1, 0, 0, 0.8, 0.95, 0.09);
    c.color('#4a3b36'); arched(c, 1, 0, 0, 0.52, 0.75, 0.13);
  });
  for (const x of [-1.98, 1.98]) { lawn(c, x, -1.6, 1.1, 1.4); tree(c, x, -1.6, 0.5); }
});

add({ id: 'kings-county', name: 'Kings County Hospital', lon: -73.94453, lat: 40.65668, rank: 4, due: 13.2, front: 174, scale: 0.85, unitMeters: 14 }, (c) => {
  // brick wings stepping up to a tower with a pointed cap
  const B = '#b06a4c', T = LIMESTONE, w: V2 = [0.42, 0.33];
  for (const y of [-2.5, 2.5]) c.at(0, y, 0, () => {
    block(c, 4.6, 1.7, 0, 2.2, B, T, w, 0.06);
    for (const x of [-1.8, 1.8]) c.at(x, 0, 0, () => block(c, 1.0, 2.3, 0, 1.8, B, T, w, 0.05));
  });
  block(c, 1.9, 7.4, 0, 2.5, B, T, w, 0.06);
  c.color(B).box(2.6, 2.6, 0, 3.4, { bevel: 0.03, seg: 1, win: w });
  c.color(T).box(2.75, 2.75, 3.32, 0.18, { bevel: 0.04, seg: 1 });
  c.color(B).box(1.8, 1.8, 3.45, 0.7, { bevel: 0.03, seg: 1, win: [0.42, 0.5] });
  c.color(T).box(1.95, 1.95, 4.1, 0.16, { bevel: 0.03, seg: 1 });
  c.color(COPPER).with(() => { c.rotZ(45); c.lathe([[1.3, 4.24], [0.3, 5.1], [0, 5.5]], 4); });
  side(c, 0, 3.7, () => { c.color(T); arched(c, 1, 0, 0, 0.9, 0.95, 0.06); c.color(DARK); arched(c, 1, 0, 0, 0.6, 0.75, 0.1); });
  for (const [x, y] of [[-1.9, 0], [1.9, 0], [-2.0, -4.2], [2.0, -4.2]] as const) tree(c, x, y, 0.48);
});

add({ id: 'marine-hospital', name: 'Marine Hospital', lon: -74.07548, lat: 40.62279, rank: 4, due: 13.2, front: 68, scale: 0.85, unitMeters: 16 }, (c) => {
  // built like a Mayan pyramid: each floor a little narrower than the last
  const B = '#cda06e', T = '#e8d2a4', w: V2 = [0.42, 0.36];
  const heap = (x: number, y: number, ww: number, d: number, n: number, h: number, inset: number) => c.at(x, y, 0, () => {
    for (let i = 0; i < n; i++) {
      const k = i * inset;
      c.color(i % 2 ? '#c69763' : B).box(ww - k, d - k * 0.9, i * h, h + 0.04, { bevel: 0.03, seg: 1, win: w });
      c.color(i < n - 1 ? T : '#b3aa98').box(ww - k + 0.08, d - k * 0.9 + 0.08, (i + 1) * h - 0.05, 0.14, { bevel: 0.02, seg: 1 });
    }
  });
  heap(0, 0, 9.0, 1.7, 3, 0.45, 0.3);
  for (const x of [-3.0, 0, 3.0]) heap(x, 0, 1.5, x ? 6.6 : 5.6, 3, 0.45, 0.28);
  heap(0, 0, 3.0, 2.6, 6, 0.47, 0.36);
  c.color(T).box(0.8, 0.5, 2.85, 0.35, { bevel: 0.03, seg: 1 });
  side(c, 0, 2.8, () => {
    c.color(T); fwd(c, [[-0.5, 0], [0.5, 0], [0.34, 0.75], [0.16, 1.0], [-0.16, 1.0], [-0.34, 0.75]], 0.05, 0.12);
    c.color('#4a3b36'); fwd(c, [[-0.26, 0], [0.26, 0], [0.14, 0.65], [-0.14, 0.65]], 0.05, 0.18);
  });
  for (const x of [-1.5, 1.5]) lawn(c, x, -2.0, 1.2, 2.0);
  for (const [x, y] of [[-1.5, -2.4], [1.5, -2.0], [-1.5, 2.2], [1.5, 2.4], [-4.3, -2.2], [4.3, 2.0]] as const) tree(c, x, y, 0.5);
});

add({ id: 'asser-levy-baths', name: 'Asser Levy Public Baths', lon: -73.97569, lat: 40.73614, rank: 4, due: 13.8, front: 299, scale: 0.8, unitMeters: 5.5 }, (c) => {
  // a Roman bath: one great arch for men, one for women
  const T = '#f0e4c8', IRON = '#4a3b36';
  c.color(T).box(8.8, 6.4, 0, 0.6, { bevel: 0.05, seg: 1 });
  c.color(BRICK).box(8.6, 6.2, 0.55, 2.4, { bevel: 0.04, seg: 1 });
  c.color(T).box(8.9, 6.5, 2.85, 0.26, { bevel: 0.06, seg: 1 });
  c.at(0, 0.5, 0, () => {
    c.color(BRICK).box(4.6, 4.8, 2.9, 0.6, { bevel: 0.03, seg: 1 });
    c.color(COPPER); through(c, [[-2.45, 3.45], [2.45, 3.45], [0, 4.5]], 2.5, -2.5);
    c.color('#d5e6e8'); through(c, [[-0.7, 4.24], [0.7, 4.24], [0, 4.68]], 1.9, -1.9);
  });
  side(c, 0, 3.1, () => {
    for (const x of [-2.7, 2.7]) c.at(x, 0, 0, () => {
      c.at(0, -0.12, 0, () => { c.color(BRICK).box(3.0, 0.4, 0, 3.4, { bevel: 0.03, seg: 1 }); c.color(T).box(3.2, 0.6, 3.3, 0.28, { bevel: 0.05, seg: 1 }); });
      c.at(0, -0.3, 0, () => {
        c.color(T); arched(c, 1, 0, 0.3, 2.0, 2.75, 0.06);
        c.color('#5f7f8c'); arched(c, 1, 0, 0.3, 1.6, 2.5, 0.1);
        c.color(T); posts(c, 2, 2.5, -0.15, 0.3, 2.95, 0.15, 8); square(c, 1, 0, 0, 0.85, 1.35, 0.16);
        c.color(IRON); square(c, 1, 0, 0, 0.55, 1.1, 0.2);
      });
    });
    c.color(T); arched(c, 1, 0, 0.3, 1.0, 1.9, 0.08);
    c.color('#8f9a93'); arched(c, 1, 0, 0.4, 0.7, 1.55, 0.12);
    c.at(0, -0.4, 0, () => { c.color(T).cyl(0.5, 0, 0.45, { seg: 10, bevel: 0.03 }); c.color('#7fc4dd').cyl(0.4, 0.4, 0.08, { seg: 10, bevel: 0 }); });
  });
  if (!far()) { c.color(T); for (const x of [-4.1, -1.3, 1.3, 4.1]) c.at(x, -3.2, 3.55, () => c.lathe([[0.12, 0], [0.24, 0.3], [0.1, 0.5], [0, 0.62]], 6)); }
  // the outdoor pool behind
  c.at(0, 4.4, 0, () => { c.color('#e8dcc2').box(7.0, 2.0, 0, 0.12, { bevel: 0.03, seg: 1 }); c.color('#5fc0dd').box(6.0, 1.3, 0.08, 0.08, { bevel: 0 }); });
});

add({ id: 'stone-ave-library', name: 'Stone Avenue Library', lon: -73.90519, lat: 40.66447, rank: 4, due: 13.8, front: 259, scale: 0.75, unitMeters: 3.5 }, (c) => {
  // a castle for children, with a book left open on its roof
  const B = '#96493a', T = '#ead9b8';
  c.color(T).box(8.4, 7.3, 0, 0.5, { bevel: 0.04, seg: 1 });
  c.color(B).box(8.2, 7.1, 0.45, 3.0, { bevel: 0.04, seg: 1 });
  c.color(T).box(8.4, 7.3, 3.35, 0.25, { bevel: 0.05, seg: 1 }).box(8.3, 7.2, 2.0, 0.14, { bevel: 0.02, seg: 1 });
  c.color(B); merlons(c, 8.3, 7.2, 3.58, 0.42, 2.0);
  for (const [d, x, n, w, o] of [[0, 1.3, 4, 4.6, 3.55], [180, 0, 5, 6.2, 3.55], [90, 0, 4, 5.0, 4.1], [-90, 0.4, 3, 3.6, 4.1]] as const) side(c, d, o, () => c.at(x, 0, 0, () => {
    c.color(T); square(c, n, w, 0.55, 1.05, 1.4, 0.04); square(c, n, w, 2.2, 1.05, 1.05, 0.04);
    c.color(DARK); square(c, n, w, 0.63, 0.8, 1.2, 0.08); square(c, n, w, 2.28, 0.8, 0.88, 0.08);
  }));
  c.at(-3.1, -2.7, 0, () => {
    c.color(B).box(2.5, 2.4, 0, 4.7, { bevel: 0.04, seg: 1 });
    c.color(T).box(2.7, 2.6, 4.6, 0.25, { bevel: 0.05, seg: 1 });
    c.color(B); merlons(c, 2.6, 2.5, 4.82, 0.46, 1.9);
    side(c, 0, 1.2, () => {
      c.color(T); arched(c, 1, 0, 0, 1.4, 1.75, 0.08);
      c.color('#3f6b52'); arched(c, 1, 0, 0, 0.95, 1.45, 0.14);
      c.color(T).at(0, -0.15, 2.3, () => c.box(1.3, 0.5, 0, 1.6, { bevel: 0.05, seg: 1 }));
      c.at(0, -0.4, 0, () => { c.color(DARK); square(c, 2, 0.55, 2.5, 0.42, 1.2); });
    });
  });
  // the book is ours, not the library's
  c.at(1.2, 0.4, 3.65, () => {
    for (const s of [-1, 1]) c.with(() => {
      c.rotY(s * -14);
      c.at(s * 0.95, 0, 0.32, () => {
        c.color('#d5473c').box(2.0, 2.5, 0, 0.12, { bevel: 0.03, seg: 1 });
        c.color('#fffaf0').box(1.8, 2.3, 0.1, 0.22, { bevel: 0.06, seg: 1 });
        c.color('#7fa3c4'); for (const y of [-0.6, 0, 0.6]) c.at(0, y, 0, () => c.box(1.2, 0.14, 0.3, 0.05, { bevel: 0 }));
      });
    });
  });
  tree(c, 3.4, -4.2, 0.75); tree(c, 1.0, -4.2, 0.65);
});

add({ id: 'bronx-post-office', name: 'Bronx General Post Office', lon: -73.92656, lat: 40.81892, rank: 4, due: 13.4, front: 290, scale: 0.8, unitMeters: 9 }, (c) => {
  const G = '#a9a79f', T = '#fffaf0';
  c.color(GRANITE).box(9.9, 7.2, 0, 0.35, { bevel: 0.04, seg: 1 });
  c.color(G).box(9.2, 6.2, 0.3, 2.3, { bevel: 0.04, seg: 1 });
  c.color(T).box(9.35, 6.35, 2.5, 0.2, { bevel: 0.04, seg: 1 });
  c.color(G).box(7.6, 4.6, 2.65, 0.6, { bevel: 0.04, seg: 1, win: [0.5, 0.5] });
  for (const [d, n, w, o] of [[0, 11, 7.6, 3.1], [180, 11, 7.6, 3.1], [90, 6, 4.6, 4.6], [-90, 6, 4.6, 4.6]] as const) side(c, d, o, () => {
    c.color(T); arched(c, n, w, 0.5, 0.6, 1.8, 0.05);
    c.color(DARK); arched(c, n, w, 0.56, 0.42, 1.62, 0.08);
  });
  for (const x of [-1.15, 1.15]) c.at(x, -3.3, 0.3, () => { c.color(T).box(0.46, 0.35, 0, 1.6, { bevel: 0.05, seg: 1 }); figure(c, 0, -0.15, 0.25, 1.2, '#fff6e2'); });
  for (const x of [-3.0, 3.0]) flag(c, x, -3.45, 0.3, 2.9);
  c.color('#d6cebf'); steps(c, 1.8, -3.6, 3, 0.1, 0.18);
});
