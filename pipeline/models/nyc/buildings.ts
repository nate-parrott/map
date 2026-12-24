// New York's ordinary buildings, by age and kind. `pipeline/stock.ts` decides which one stands where.
// Parts pinned with a number keep their size however tall or wide the real building is; storeys (fire
// escapes, balconies) hang at fractions of the height, and stock.ts gives those buildings as many rows of windows.
import { archShape, Clay, ngon, rect, type V2 } from '../../clay.ts';
import { body, building, parapet, storefront, TINT, waterTower } from '../prototypes.ts';

const CREAM = '#fff4df', IRON = '#3d3b40', STONE = '#e6d6b8', WOOD = '#6d3f31';
type Fraction = number | 's' | 'f';
const door = (c: Clay, x: number, y: number, z: number, w: number, h: number, color: string, arch = false) => c.color(color).at(x, y, z, () => c.slab(arch ? archShape(w, h, 6) : rect(w, h).map(([a, b]) => [a, b + h / 2] as V2), 0.4, { bevel: 0.08 }));
/** Steps down to the pavement from a door `rise` up, centred on x. */
const stoop = (c: Clay, x: number, y: number, w: number, rise: number, color = '#d9c7a8') => {
  const n = Math.max(1, Math.round(rise / 0.7));
  c.color(color, 0.3); for (let i = 0; i < n; i++) c.at(x, y - 0.5 - i * 0.7, 0, () => c.box(w, 0.8, 0, rise * (1 - i / n), { bevel: 0.1 }));
};
/** Ridge along the street (`side`) or running back from it, over walls that end at `eave`. */
const gable = (c: Clay, w: number, d: number, eave: number, top: number, roof: string, side: boolean, over = 0.6) => {
  const span = side ? d : w, len = side ? w : d;
  c.with(() => {
    if (side) c.rotZ(90);
    c.anchor('s', 's', 1).color(TINT, 1).slab([[-span / 2 + 0.02, eave - 0.1], [span / 2 - 0.02, eave - 0.1], [0, top - 0.45]], len - 0.06, { bevel: 0.05 });
    const k = (top - eave) / (span / 2 + over);
    c.color(roof); for (const s of [1, -1]) c.slab([[0, top - 0.7], [s * (span / 2 + over), eave - over * k * 0.5 - 0.55], [s * (span / 2 + over), eave - over * k * 0.5 + 0.15], [0, top]], len + over * 1.4, { bevel: 0.16 });
  });
};
const walls = (c: Clay, w: number, d: number, h: number) => { c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, h, { bevel: 0.1 }); c.slice = false; };
const chimney = (c: Clay, x: number, y: number, z: number, h: number, ax: Fraction = 1, ay: Fraction = 1) => c.color('#9a5b48').anchor(ax, ay, 1).at(x, y, 0, () => c.box(1.1, 1.1, z, h, { bevel: 0.18 }));
const dormer = (c: Clay, x: number, y: number, z: number, roof: string, w = 1.9) => c.at(x, y, z, () => {
  c.color(CREAM, 0.4).box(w, 2.6, 0, 1.4, { bevel: 0.08 }); c.color('#35505f').at(0, -1.3, 0.35, () => c.box(w * 0.5, 0.16, 0, 0.85, { bevel: 0.04 }));
  c.color(roof).slab([[-w / 2 - 0.34, 1.3], [w / 2 + 0.34, 1.3], [0, 2.55]], 3, { bevel: 0.1 });
});
/** Iron balconies and stairs zigzagging down the front, one per floor of `n`. */
const fireEscape = (c: Clay, x: number, d: number, h: number, n: number, ax: Fraction = 0, w = 2.7) => {
  c.color(IRON);
  for (let i = 1; i < n; i++) {
    c.anchor(ax, -1, i / n).at(x, -d / 2 - 0.6, 0, () => {
      const z = (i * h) / n;
      c.box(w, 1.1, z + 0.35, 0.2, { bevel: 0 }); c.at(0, -0.5, 0, () => c.box(w, 0.12, z + 1.25, 0.16, { bevel: 0 }));
      for (const e of [-1, 0, 1]) c.at((e * (w - 0.14)) / 2, -0.5, 0, () => c.box(0.12, 0.12, z + 0.5, 0.8, { bevel: 0 }));
      if (i < n - 1) c.at(0, -0.1, z + 0.5, () => { const s = i % 2 ? 1 : -1; c.slab([[-0.9 * s, 0], [-0.5 * s, 0], [1.0 * s, 2.9], [0.6 * s, 2.9]], 0.42, { bevel: 0 }); });
    });
  }
};
const cornice = (c: Clay, w: number, d: number, h: number, color: string, tint = 0, deep = 1.5, all = false) => {
  if (all) { c.color(color, tint).anchor('s', 's', 1).box(w + 0.9, d + 0.9, h - 1.2, 1.35, { bevel: 0.32 }); return; }
  c.color(color, tint).anchor('s', -1, 1).at(0, -d / 2, 0, () => { c.box(w + 0.35, deep, h - 0.55, 0.85, { bevel: 0.2 }); c.box(w + 0.05, deep * 0.62, h - 1.35, 0.85, { bevel: 0.1 }); });
  c.anchor('f', -1, 1); for (let i = 0; i < 4; i++) c.at(w * (-0.4 + i * 0.267), -d / 2 - deep * 0.36, 0, () => c.box(0.36, 0.5, h - 1.5, 1.0, { bevel: 0.06 }));
};
const bulkhead = (c: Clay, x: number, y: number, h: number, w = 2.6, color = '#a08d80') => c.color(color, 0.2).anchor('s', 's', 1).at(x, y, 0, () => c.box(w, w, h - 0.1, 2, { bevel: 0.25 }));
/** A flat roof of felt and gravel. */
const felt = (c: Clay, w: number, d: number, h: number) => c.color('#c9b9a4', 0.25).anchor('s', 's', 1).box(w - 1, d - 1, h - 0.2, 0.32, { bevel: 0.05 });
/** An apartment house around an entrance court: a U open to the street. Everything keeps its share of the plot. */
const court = (w: number, d: number, cw: number, cd: number): V2[] => [[-w / 2, -d / 2], [-cw / 2, -d / 2], [-cw / 2, -d / 2 + cd], [cw / 2, -d / 2 + cd], [cw / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];

// ------------------------------------------------------------- houses with a yard around them
for (const [name, roof] of [['cape', '#7d8790'], ['capeRed', '#a65a46']] as const) building(name, [10, 9, 7], (c, w, d, h) => {
  // one and a half storeys, dormers in the roof
  walls(c, w, d, 3.2); gable(c, w, d, 3.2, h, roof, true);
  c.anchor('f', -1, 1); for (const s of [-1, 1]) dormer(c, s * w * 0.24, -d / 2 + 2.3, 3.8, roof);
  chimney(c, w * 0.36, 0.8, 4.6, 3.4, 1, 0);
  c.anchor(0, -1, 0); stoop(c, 0, -d / 2, 2.2, 0.6); c.color(CREAM).at(0, -d / 2 - 0.5, 0, () => c.slab([[-1.4, 2.8], [1.4, 2.8], [0, 3.7]], 1.3, { bevel: 0.1 })); door(c, 0, -d / 2, 0.5, 1.3, 2.2, '#b5402f');
});
for (const [name, roof, front] of [['colonial', '#59656f', '#2f4a5f'], ['colonialGreen', '#6c7d68', '#9c3d30']] as const) building(name, [12, 9, 9.5], (c, w, d, h) => {
  walls(c, w, d, 6); gable(c, w, d, 6, h, roof, true, 0.5);
  chimney(c, w / 2 - 0.3, 0, 0.2, h + 0.9, 1, 0);
  // white corner boards and a porch on columns
  c.color(CREAM).anchor('s', -1, 's'); for (const s of [-1, 1]) c.at(s * (w / 2 - 0.2), -d / 2, 0, () => c.box(0.5, 0.3, 0, 5.7, { bevel: 0.06 }));
  c.anchor(0, -1, 0); stoop(c, 0, -d / 2 - 0.6, 3.2, 0.6);
  c.color(CREAM); for (const x of [-1.5, 1.5]) c.at(x, -d / 2 - 1.2, 0, () => c.cyl(0.2, 0.4, 2.7, { seg: 7, bevel: 0 })); c.at(0, -d / 2 - 0.7, 0, () => { c.box(3.9, 1.7, 3, 0.4, { bevel: 0.1 }); c.slab([[-2.1, 3.3], [2.1, 3.3], [0, 4.5]], 1.8, { bevel: 0.1 }); });
  door(c, 0, -d / 2, 0.5, 1.4, 2.3, front);
});
building('tudor', [11, 10, 10], (c, w, d, h) => {
  // Forest Hills and Jamaica Estates: brick below, timbered gable, a chimney by the door
  const roof = '#7a4a3c';
  walls(c, w, d, 5); gable(c, w, d, 5, h, roof, true, 0.4);
  c.anchor(-1, -1, 1).at(-w * 0.2, -d / 2 + 0.7, 0, () => {
    c.color(TINT, 1).box(4.8, 2.6, 0.1, 5, { bevel: 0.1 });
    c.color(CREAM).slab([[-2.4, 5], [2.4, 5], [0, h - 0.6]], 2.7, { bevel: 0.06 });
    c.color('#5a3a2c'); c.at(0, -1.4, 0, () => { c.box(4.7, 0.16, 5, 0.32, { bevel: 0 }); c.box(0.3, 0.16, 5, 3.4, { bevel: 0 }); c.box(2.9, 0.16, 6.7, 0.28, { bevel: 0 }); });
    c.color(roof); for (const s of [1, -1]) c.slab([[0, h - 0.8], [s * 3, 4.3], [s * 3, 5], [0, h]], 3.4, { bevel: 0.14 });
    c.color('#2f4655').at(0, -1.35, 1.4, () => c.box(2.6, 0.2, 0, 1.9, { bevel: 0.05 }));
  });
  c.color('#9a5b48').anchor(1, -1, 1).at(w * 0.16, -d / 2 - 0.17, 0, () => { c.box(1.7, 1.3, 0, 6, { bevel: 0.15 }); c.box(1.1, 1.1, 5.8, h - 5, { bevel: 0.15 }); });
  c.anchor(1, -1, 0); door(c, w * 0.34, -d / 2, 0, 1.6, 2.7, WOOD, true); stoop(c, w * 0.34, -d / 2, 2, 0.35);
});
for (const [name, roof] of [['victorian', '#66736b'], ['victorianRed', '#8f5b48'], ['victorianBlue', '#64788a']] as const) building(name, [12, 14, 12.5], (c, w, d, h) => {
  // Ditmas Park: a porch across the front, a turret on the corner
  const trim = CREAM;
  walls(c, w, d, 7.4); gable(c, w, d, 7.4, h, roof, false, 0.6);
  c.color(TINT, 0.9).anchor(1, -1, 's').at(w / 2 - 1.3, -d / 2 + 0.9, 0, () => c.prism(ngon(10, 2.2), 0, 9, { bevel: 0.12, win: [1.35, 3.1] }));
  c.color(trim).anchor(1, -1, 1).at(w / 2 - 1.3, -d / 2 + 0.9, 0, () => { c.cyl(2.45, 8.8, 0.45, { seg: 14, bevel: 0.12 }); c.color(roof).cone(2.6, 9.2, 4, 14); });
  c.color(trim).anchor('s', -1, 0).at(0, -d / 2 - 1.5, 0, () => { c.box(w + 0.8, 3, 0, 0.8, { bevel: 0.12 }); c.box(w + 1, 3.4, 3.6, 0.3, { bevel: 0.08 }); c.color(roof).box(w + 1.2, 3.6, 3.85, 0.4, { bevel: 0.18 }); });
  c.color(trim).anchor('f', -1, 0); for (const x of [-0.5, -0.24, 0.02, 0.27, 0.5]) c.at(w * x, -d / 2 - 2.8, 0, () => c.cyl(0.2, 0.7, 3, { seg: 6, bevel: 0 }));
  c.anchor('s', -1, 0).at(0, -d / 2 - 2.8, 0, () => c.box(w, 0.16, 1.5, 0.2, { bevel: 0 }));
  c.anchor(0, -1, 0); stoop(c, -w * 0.12, -d / 2 - 2.9, 2.2, 0.75, '#c9b79a'); door(c, -w * 0.12, -d / 2, 0.7, 1.6, 2.5, '#8d3b33'); chimney(c, -w * 0.25, d * 0.2, 9, 4.2);
});
building('bungalow', [8, 12, 5.6], (c, w, d, h) => {
  // the Rockaways and Broad Channel
  const roof = '#7f9094';
  walls(c, w, d, 3); gable(c, w, d, 3, h, roof, false, 0.6);
  c.color(CREAM).anchor('s', -1, 0).at(0, -d / 2 - 1, 0, () => { c.box(w, 2.1, 0, 0.55, { bevel: 0.1 }); c.box(w + 0.5, 2.4, 2.7, 0.35, { bevel: 0.12 }); });
  c.anchor('s', -1, 0); for (const s of [-1, 1]) c.at(s * (w / 2 - 0.4), -d / 2 - 1.8, 0, () => c.box(0.5, 0.5, 0.4, 2.4, { bevel: 0.06 }));
  c.anchor(0, -1, 0); door(c, -0.4, -d / 2, 0.5, 1.3, 2.1, '#2f8f94'); stoop(c, -0.4, -d / 2 - 2, 1.9, 0.5);
});

// ------------------------------------------------------------- attached houses
building('federal', [7, 11, 10.5], (c, w, d, h) => {
  // the Village before the brownstones: flat brick, white trim, a pitched roof with dormers
  walls(c, w, d, 7.4); gable(c, w, d, 7.4, h, '#5d6166', true, 0.1);
  c.color(CREAM).anchor('s', -1, 1).at(0, -d / 2, 0, () => c.box(w + 0.1, 0.9, 7.1, 0.6, { bevel: 0.15 }));
  c.anchor('f', -1, 1); for (const s of [-1, 1]) dormer(c, s * w * 0.23, -d / 2 + 2.2, 7.9, '#5d6166', 1.6);
  chimney(c, w / 2 - 0.8, 1.2, 8.4, 3.4, 1, 0);
  c.anchor(-1, -1, 0); stoop(c, -w * 0.24, -d / 2, 2, 1.2); c.color(CREAM).at(-w * 0.24, -d / 2 - 0.05, 1.1, () => c.box(2.2, 0.5, 0, 3.1, { bevel: 0.1 })); door(c, -w * 0.24, -d / 2 - 0.25, 1.2, 1.3, 2.3, '#22333d');
});
building('rowBrick', [6.5, 14, 8], (c, w, d, h) => {
  // Ridgewood and Bay Ridge: a bowed front in pale brick
  body(c, w, d, h, 0.2); parapet(c, w, d, h, '#efe0c2', 0.6);
  c.color(TINT, 0.95).anchor(0, -1, 's').at(w * 0.14, -d / 2 + 0.7, 0, () => c.prism(ngon(12, 2.1), 0, h + 0.2, { bevel: 0.2, win: [1.05, 3.3] }));
  if (Clay.quality === 1) { c.color(STONE, 0.5).anchor(0, -1, 0.5).at(w * 0.14, -d / 2 + 0.7, 0, () => c.prism(ngon(12, 2.2), h * 0.5 - 0.3, 0.32, { bevel: 0 })); c.anchor(-1, -1, 0).at(-w * 0.32, -d / 2 - 0.35, 0, () => c.box(1.9, 0.9, 3.7, 0.3, { bevel: 0 })); }
  c.color('#a4543d').anchor(0, -1, 1).at(w * 0.14, -d / 2 + 0.7, 0, () => c.cyl(2.35, h - 0.5, 1.1, { top: 2.1, seg: 16, bevel: 0.2 }));
  c.color(STONE, 0.4).anchor(0, -1, 0).at(w * 0.14, -d / 2 + 0.7, 0, () => c.cyl(2.25, 0, 1, { seg: 16, bevel: 0.12 }));
  c.anchor(-1, -1, 0); stoop(c, -w * 0.32, -d / 2, 1.7, 1.2); door(c, -w * 0.32, -d / 2, 1.2, 1.3, 2.3, WOOD);
  c.color('#a08d80').anchor(0, 1, 1).at(0, d * 0.2, 0, () => c.box(1.8, 1.8, h - 0.1, 1.3, { bevel: 0.2 }));
});
building('woodRow', [6.5, 13, 9.8], (c, w, d, h) => {
  // Greenpoint and Bushwick: painted boards under a bracketed cornice
  body(c, w, d, h, 0.12);
  c.color(TINT, 0.55).anchor('s', -1, 's'); for (const s of [-1, 1]) c.at(s * (w / 2 - 0.16), -d / 2 - 0.02, 0, () => c.box(0.42, 0.24, 0, h - 0.6, { bevel: 0.05 }));
  cornice(c, w, d, h, CREAM, 0.25, 1.3);
  c.anchor(-1, -1, 0); stoop(c, -w * 0.27, -d / 2, 1.8, 0.8); door(c, -w * 0.27, -d / 2, 0.8, 1.35, 2.4, '#7b3b30');
  c.color('#4f8a80').anchor(-1, -1, 0).at(-w * 0.27, -d / 2 - 0.7, 3.4, () => c.slab([[-1.2, 0], [1.2, 0], [0.95, 0.75], [-0.95, 0.75]], 1.4, { bevel: 0.12 }));
  c.color('#8d7a70').anchor(0, 0, 1).at(0.7, 0.8, 0, () => c.box(1.5, 1.8, h - 0.2, 1.2, { bevel: 0.2 }));
});
building('semi', [7.5, 15, 8.6], (c, w, d, h) => {
  // postwar two-family: garage below, stairs up the front, a skirt of shingles round the top
  body(c, w, d, h, 0.12); felt(c, w, d - 1, h); c.color('#a08d80').anchor(0, 1, 1).at(1, d * 0.22, 0, () => c.box(1.7, 1.7, h, 1.2, { bevel: 0.2 }));
  c.color('#7b5145').anchor('s', -1, 1).at(0, -d / 2 - 0.1, 0, () => c.with(() => { c.rotZ(90); c.slab([[-1.0, h - 1.9], [0.6, h - 1.9], [0.6, h + 0.35], [-0.1, h + 0.35]], w + 0.3, { bevel: 0.12 }); }));
  c.color(CREAM).anchor(1, -1, 0).at(w * 0.23, -d / 2 - 0.05, 0, () => c.box(2.9, 0.35, 0, 2.4, { bevel: 0.08 }));
  c.color('#cdbfa6'); for (const z of [0.75, 1.5]) c.at(w * 0.23, -d / 2 - 0.24, 0, () => c.box(2.6, 0.08, z, 0.1, { bevel: 0 }));
  c.anchor(-1, -1, 0); stoop(c, -w * 0.25, -d / 2 - 1.2, 1.8, 2.3, '#cbb9a0'); c.color('#cbb9a0').at(-w * 0.25, -d / 2 - 0.7, 0, () => c.box(2.6, 1.5, 0, 2.35, { bevel: 0.1 }));
  c.color('#fbf6ea').at(-w * 0.25, -d / 2 - 1.35, 0, () => c.box(2.6, 0.12, 3.1, 0.16, { bevel: 0 })); door(c, -w * 0.25, -d / 2, 2.3, 1.3, 2.2, '#5a3a30');
  c.color('#4d8a7d').at(-w * 0.25, -d / 2 - 0.8, 4.75, () => c.box(2.5, 1.6, 0, 0.25, { bevel: 0.08 }));
});

for (const [name, roof] of [['twin', '#6f5a53'], ['twinBlue', '#5f7180']] as const) building(name, [7, 11, 8.6], (c, w, d, h) => {
  // the thirties to the fifties, Queens and south Brooklyn: brick, a pitched roof, a peak over the front room
  walls(c, w, d, 5.6); gable(c, w, d, 5.6, h, roof, true, 0.25);
  c.anchor(1, -1, 1).at(w * 0.19, -d / 2 + 0.5, 0, () => {
    c.color(TINT, 1).box(3.4, 1.8, 0.1, 5.4, { bevel: 0.08 }).slab([[-1.7, 5.45], [1.7, 5.45], [0, 7.5]], 1.74, { bevel: 0.05 });
    c.color(roof); for (const s of [1, -1]) c.slab([[0, 7.2], [s * 2.05, 4.9], [s * 2.05, 5.5], [0, 7.9]], 2.4, { bevel: 0.12 });
    c.color(CREAM).at(0, -0.92, 1.2, () => c.box(2.5, 0.2, 0, 1.9, { bevel: 0.05 })); c.color('#35505f').at(0, -1.02, 1.4, () => c.box(2.1, 0.12, 0, 1.5, { bevel: 0.04 }));
  });
  c.anchor(-1, -1, 0); stoop(c, -w * 0.29, -d / 2, 1.8, 1); door(c, -w * 0.29, -d / 2, 1, 1.25, 2.2, '#8d3b33', true); c.color('#4d8a7d').at(-w * 0.29, -d / 2 - 0.7, 3.35, () => c.box(2.1, 1.4, 0, 0.25, { bevel: 0.08 }));
  chimney(c, -w / 2 + 0.9, 1, h - 2, 2.9, -1, 0);
});

// ------------------------------------------------------------- walk-ups
const AWNINGS = [['#c9443a', '#f2e6cf'], ['#2f7f6b', '#f3c25a'], ['#3a5f9a', '#f7efe0']] as const;
[null, ...AWNINGS.slice(0, 2)].forEach((shop, i) => building(shop ? `tenementShop${i}` : 'tenement', [8, 22, 18.5], (c, w, d, h) => {
  body(c, w, d, h, 0.2); cornice(c, w, d, h, i === 1 ? '#5f7f70' : i === 2 ? '#b8896a' : '#8c4a3a', 0, 1.7);
  fireEscape(c, 0.2, d, h, 6);
  if (shop) storefront(c, w, d, shop[0], shop[1], { h: 2.9 });
  else { c.color(STONE, 0.4).anchor('s', -1, 0).at(0, -d / 2, 0, () => c.box(w + 0.15, 0.4, 0, 2.8, { bevel: 0.1 })); c.anchor(-1, -1, 0); stoop(c, -w * 0.28, -d / 2 - 0.1, 1.9, 0.9); door(c, -w * 0.28, -d / 2 - 0.15, 0.9, 1.4, 2.1, '#4b2f2a', true); }
  bulkhead(c, w * 0.12, d * 0.16, h, 2.3); chimney(c, -w * 0.3, d * 0.3, h - 0.3, 1.9);
  if (Clay.quality === 1) {
    // a belt over the second and fifth floors, the cornice raised in the middle, washing on the roof
    c.color(STONE, 0.45); for (const i of [1, 4]) c.anchor('s', -1, i / 6).at(0, -d / 2, 0, () => c.box(w + 0.02, 0.36, (h * i) / 6 - 0.3, 0.34, { bevel: 0 }));
    c.color(i === 1 ? '#5f7f70' : i === 2 ? '#b8896a' : '#8c4a3a').anchor(0, -1, 1).at(0, -d / 2 - 0.2, 0, () => c.slab([[-1.9, h + 0.25], [1.9, h + 0.25], [1.5, h + 0.95], [0, h + 1.35], [-1.5, h + 0.95]], 0.8, { bevel: 0 }));
    if (i === 2) { c.color('#6b4a38').anchor(0, -0.4, 1); for (const s of [-1, 1]) c.at(s * 2.7, -d * 0.2, 0, () => c.box(0.16, 0.16, h - 0.1, 2.1, { bevel: 0 })); ['#f7f1e4', '#7fa3b8', '#d98a6a'].forEach((k, q) => c.color(k).at(-1.6 + q * 1.6, -d * 0.2, 0, () => c.box(1.2, 0.1, h + 0.75, 1.1, { bevel: 0 }))); }
  }
}));
[null, AWNINGS[2]].forEach((shop) => building(shop ? 'walkupShop' : 'walkup', [22, 24, 19], (c, w, d, h) => {
  // new-law: wide enough for a light court, two lines of fire escapes
  const cw = w * 0.2, cd = d * 0.24, plan = court(w, d, cw, cd);
  c.color(TINT, 1).anchor('f', 'f', 's').prism(plan, 0, h, { bevel: 0.25, win: [2.6, h / 6] });
  c.color('#d9c4a0', 0.4).anchor('f', 'f', 1).prism(court(w + 0.8, d + 0.4, cw - 0.8, cd), h - 1.5, 1.2, { bevel: 0.25 });
  for (const s of [-1, 1]) fireEscape(c, s * w * 0.3, d, h, 6, s * 0.6);
  if (shop) { c.color(shop[0]).anchor('f', -1, 0); for (const s of [-1, 1]) { c.color('#4a3f3c').at(s * w * 0.3, -d / 2 - 0.1, 0, () => c.box(w * 0.36, 0.5, 0, 4, { bevel: 0.08 })); c.glow(true).color('#ffe2a6').at(s * w * 0.3, -d / 2 - 0.38, 0, () => c.box(w * 0.32, 0.2, 0.6, 1.9, { bevel: 0.05 })); c.glow(false); c.color(s > 0 ? shop[0] : '#c9443a').at(s * w * 0.3, -d / 2 - 1.2, 0, () => c.with(() => { c.at(0, 0, 2.8).rotX(22); c.box(w * 0.36, 2, 0, 0.4, { bevel: 0.14 }); })); } }
  c.color(STONE).anchor(0, 'f', 0).at(0, -d / 2 + cd - 0.3, 0, () => c.box(3, 0.8, 0, 3.6, { bevel: 0.15 })); c.anchor(0, 'f', 0); door(c, 0, -d / 2 + cd - 0.75, 0, 1.6, 2.6, '#4b2f2a', true);
  bulkhead(c, -w * 0.26, d * 0.2, h, 3); c.anchor('s', 's', 1); waterTower(c, w * 0.24, d * 0.2, h, 0.85);
}));

// ------------------------------------------------------------- big apartment houses, before the war and after
[null, AWNINGS[1]].forEach((shop) => building(shop ? 'prewarShop' : 'prewar', [36, 32, 22], (c, w, d, h) => {
  // six storeys around a garden court
  const cw = w * 0.3, cd = d * 0.45, plan = court(w, d, cw, cd);
  c.color(TINT, 1).anchor('f', 'f', 's').prism(plan, 0, h, { bevel: 0.3, win: [2.9, h / 6] });
  c.color(STONE, 0.45).anchor('f', 'f', 0).prism(court(w + 0.5, d + 0.5, cw - 0.5, cd - 0.25), 0, 3.4, { bevel: 0.2 });
  c.color(STONE, 0.35).anchor('f', 'f', 1).prism(court(w + 1, d + 1, cw - 1, cd - 0.5), h - 1.5, 1.2, { bevel: 0.3 });
  c.color(STONE, 0.35).anchor('f', 'f', 5 / 6).prism(court(w + 0.4, d + 0.4, cw - 0.4, cd - 0.2), (h * 5) / 6 - 0.2, 0.4, { bevel: 0.1 });
  if (shop) for (const s of [-1, 1]) { c.anchor('f', -1, 0).at(s * w * 0.325, -d / 2 - 0.3, 0, () => { c.glow(true).color('#ffe2a6').box(w * 0.3, 0.3, 0.6, 1.9, { bevel: 0.05 }); c.glow(false); c.color(s > 0 ? '#2f7f6b' : '#c9443a').at(0, -0.7, 2.7, () => { c.rotX(22); c.box(w * 0.31, 2, 0, 0.4, { bevel: 0.14 }); }); }); }
  // the court: a gate, a path, two trees and a lit door
  c.color('#79a85c').anchor('f', 'f', 0).at(0, -d / 2 + cd / 2, 0, () => c.box(cw - 0.8, cd - 1, 0, 0.35, { bevel: 0.1 })); c.color('#dccaa8').at(0, -d / 2 + cd / 2, 0, () => c.box(2.4, cd, 0, 0.5, { bevel: 0.08 }));
  c.color('#5f9a4e').anchor(0, 'f', 0); for (const s of [-1, 1]) c.at(s * 3, -d / 2 + cd * 0.45, 0, () => c.blob(0, 0, 2.4, 1.9, { seed: 3 + s, seg: 7 }));
  c.glow(true).color('#ffdf9c').at(0, -d / 2 + cd - 0.2, 0, () => c.box(2, 0.4, 0.4, 2.6, { bevel: 0.05 })); c.glow(false); c.color('#3f7a66').at(0, -d / 2 + cd - 1.1, 0, () => c.box(3, 2, 3.2, 0.5, { bevel: 0.15 }));
  c.color(STONE).anchor('f', -1, 0); for (const s of [-1, 1]) c.at(s * cw * 0.46, -d / 2 + 0.3, 0, () => c.box(0.9, 0.9, 0, 3.4, { bevel: 0.12 }));
  bulkhead(c, w * 0.34, d * 0.2, h, 3.4); c.anchor('s', 's', 1); waterTower(c, -w * 0.3, d * 0.22, h, 1.05);
}));
building('deco', [30, 24, 21], (c, w, d, h) => {
  // the Grand Concourse: pale brick, dark stripes, wrapped corners and a stepped crown over the door
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, h, { bevel: 0.25, r: 2.4 }); c.slice = false;
  c.color('#a4553f').anchor('s', 's', 1).box(w + 0.35, d + 0.35, h - 1.3, 0.55, { bevel: 0.08, r: 2.5 });
  for (const i of [2, 4]) c.color('#c98a5e', 0.3).anchor('s', 's', i / 6).box(w + 0.25, d + 0.25, (h * i) / 6 - 0.18, 0.4, { bevel: 0.06, r: 2.5 });
  c.color('#f3e3c0', 0.35).anchor(0, -1, 's').at(0, -d / 2 - 0.05, 0, () => { c.box(6.4, 1, 0, h + 0.9, { bevel: 0.2 }); c.box(3.8, 1.5, 0, h + 2.4, { bevel: 0.2 }); });
  c.color('#2f6f78').at(0, -d / 2 - 0.85, 0, () => c.box(1.3, 0.2, 5, h - 5.6, { bevel: 0.05 }));
  c.anchor(0, -1, 0).glow(true).color('#ffd98c').at(0, -d / 2 - 0.85, 0, () => c.box(2.6, 0.2, 0.3, 2.8, { bevel: 0.05 })); c.glow(false); c.color('#2f6f78').at(0, -d / 2 - 1.8, 0, () => c.box(4.6, 2.2, 3.5, 0.5, { bevel: 0.2 }));
  bulkhead(c, -w * 0.25, d * 0.2, h, 3.2); c.anchor('s', 's', 1); waterTower(c, w * 0.26, d * 0.2, h, 1);
});
building('prewarTower', [24, 24, 48], (c, w, d, h) => {
  // West End and Park Avenue: stone base, brick shaft, terraces stepping back at the top
  body(c, w, d, h - 9, 0.25);
  c.color(STONE, 0.4).anchor('s', 's', 0).box(w + 0.6, d + 0.6, 0, 6.4, { bevel: 0.25 }); c.color('#54493f').anchor('s', -1, 0).at(0, -d / 2 - 0.36, 0, () => c.box(w - 5, 0.2, 0.6, 2.8, { bevel: 0.05 }));
  c.color('#3f6b53').anchor(0, -1, 0).at(0, -d / 2 - 1.9, 0, () => c.box(2.6, 3.6, 3, 0.55, { bevel: 0.25 }));
  c.color(STONE, 0.35).anchor('s', 's', 1).box(w + 0.9, d + 0.9, h - 9.9, 1.2, { bevel: 0.3 });
  c.color(TINT, 0.97).box(w - 4, d - 4, h - 9, 4.6, { bevel: 0.25, win: [2.6, 2.3] }).box(w - 9, d - 9, h - 4.6, 4.6, { bevel: 0.25, win: [2.6, 2.3] });
  c.color(STONE, 0.4).box(w - 3.4, d - 3.4, h - 4.7, 0.5, { bevel: 0.12 }).box(w - 8.4, d - 8.4, h - 0.2, 0.6, { bevel: 0.15 });
  c.color('#6fa257'); for (const [x, y] of [[-1, -1], [1, -1], [1, 1]]) c.at(x * (w / 2 - 1.2), y * (d / 2 - 1.2), h - 8.7, () => c.blob(0, 0, 0.7, 1.0, { seed: 5 + x, seg: 6 }));
  c.anchor(0, 0, 1); waterTower(c, 0, 0, h + 0.3, 1.1);
});
building('whiteBrick', [30, 18, 42], (c, w, d, h) => {
  // the sixties: pale glazed brick and a stack of balconies at each end
  body(c, w, d, h, 0.2); c.color(TINT, 0.92).anchor('s', 's', 1).box(w + 0.15, d + 0.15, h - 0.5, 1.1, { bevel: 0.15 });
  for (let i = 1; i < 12; i++) for (const s of [-1, 1]) c.anchor(s * 0.62, -1, i / 12).at(s * w * 0.31, -d / 2 - 0.8, (h * i) / 12, () => { c.color('#f4efe6').box(4.6, 1.7, 0.1, 0.3, { bevel: 0 }); c.color('#8fb3bd').at(0, -0.78, 0, () => c.box(4.6, 0.14, 0.4, 0.95, { bevel: 0 })); });
  c.color('#7f8b90').anchor('s', -1, 0).at(0, -d / 2 - 0.1, 0, () => c.box(w - 4, 0.5, 0, 3, { bevel: 0.08 })); c.glow(true).color('#ffe2a6').anchor(0, -1, 0).at(0, -d / 2 - 0.42, 0, () => c.box(5, 0.2, 0.3, 2.3, { bevel: 0.05 })); c.glow(false); c.color('#f4efe6').at(0, -d / 2 - 1.8, 0, () => c.box(7, 3.4, 3, 0.45, { bevel: 0.18 }));
  c.color(TINT, 0.85).anchor(0, 0, 1).box(9, 6, h, 4, { bevel: 0.25 }); c.color('#a5a9a8').at(8, 1, 0, () => c.box(3, 3, h + 0.2, 1.6, { bevel: 0.2 }));
});
building('projects', [34, 34, 42], (c, w, d, h) => {
  // public housing: a brick cross standing on a lawn
  const a = w * 0.17, b = w / 2, x: V2[] = [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]];
  void d; c.color(TINT, 1).anchor('f', 'f', 's').prism(x, 0, h, { bevel: 0.2, win: [2.9, h / 13] });
  c.color(STONE, 0.6).anchor('f', 'f', 1).prism(x.map(([p, q]) => [p * 1.015, q * 1.015] as V2), h - 1.25, 1, { bevel: 0.15 });
  c.color(TINT, 0.9).anchor(0, 0, 1).box(6.5, 6.5, h, 4.4, { bevel: 0.3 }); c.color('#8f8478').box(3, 3, h + 4.2, 1.6, { bevel: 0.2 });
  c.color('#4d6f8a').anchor(0, -1, 0).at(0, -b - 0.6, 0, () => c.box(4.6, 1.6, 2.7, 0.4, { bevel: 0.12 })); door(c, 0, -b, 0, 2.4, 2.6, '#3f4a55');
});
building('gardenApts', [32, 11, 9], (c, w, d, h) => {
  // Fresh Meadows and Bayside: two storeys, a long hipped roof, a white porch at every stair
  body(c, w, d, 6.6, 0.12); c.color('#7c6158').anchor('s', 's', 1).hip(w + 1, d + 1, 6.4, h - 6.2, w - 9);
  c.anchor('f', -1, 0); for (const x of [-0.33, 0, 0.33]) { const X = w * x, a: Fraction = x * 2; c.anchor(a, -1, 0).color(CREAM).at(X, -d / 2 - 0.6, 0, () => { c.box(2.6, 1.5, 2.8, 0.35, { bevel: 0.1 }); c.slab([[-1.5, 3.1], [1.5, 3.1], [0, 4.1]], 1.6, { bevel: 0.1 }); for (const s of [-1, 1]) c.at(s, -0.5, 0, () => c.cyl(0.16, 0, 2.8, { seg: 6, bevel: 0 })); }); door(c, X, -d / 2, 0, 1.3, 2.3, '#3d6a58'); c.color('#6fa257'); for (const s of [-1, 1]) c.at(X + s * 2.5, -d / 2 - 0.9, 0, () => c.blob(0, 0, 0.6, 0.85, { seed: 4 + s, seg: 6 })); }
  c.anchor('s', 0, 1); for (const s of [-1, 1]) chimney(c, s * w * 0.3, 0.6, h - 1.6, 2.4, s, 0);
});

// ------------------------------------------------------------- since the nineties
[null, ['#3f4a55', '#f7efe0']].forEach((shop) => building(shop ? 'infillShop' : 'infill', [8, 18, 19], (c, w, d, h) => {
  // a narrow new one between old neighbours: tall panes in a frame, balconies, a top floor set back
  const H = h - 3.2;
  body(c, w, d, H, 0.12);
  c.color(TINT, 0.95).anchor('s', 's', 1).box(w - 0.6, d - 5, H - 0.1, 3.3, { bevel: 0.12, win: [2.4, 3.2], glass: true });
  // the glass front
  c.color('#a9c6cd').anchor('s', -1, 's').at(w * 0.06, -d / 2 - 0.08, 0, () => c.box(w - 2.6, 0.5, 3.3, H - 3.9, { bevel: 0.04, win: [1.9, H / 5], glass: true }));
  c.color('#39424b').anchor('f', -1, 's').at(w * 0.06, -d / 2 - 0.27, 0, () => c.box(0.22, 0.3, 3.3, H - 3.8, { bevel: 0 }));
  for (let i = shop ? 2 : 1; i < 5; i++) c.anchor(0, -1, i / 5).at(w * 0.18, -d / 2 - 0.9, (H * i) / 5, () => { c.color('#e9e6df').box(3, 1.5, 0.05, 0.28, { bevel: 0 }); c.color('#8fb3bd').at(0, -0.7, 0, () => c.box(3, 0.1, 0.3, 0.9, { bevel: 0 })); });
  if (shop) storefront(c, w, d, shop[0], shop[1], { h: 2.7 });
  else { c.color('#39424b').anchor('s', -1, 0).at(0, -d / 2 - 0.05, 0, () => c.box(w - 0.4, 0.45, 0, 3, { bevel: 0.08 })); c.glow(true).color('#ffe2a6').anchor(-1, -1, 0).at(-w * 0.2, -d / 2 - 0.34, 0, () => c.box(1.8, 0.2, 0.2, 2.3, { bevel: 0.04 })); c.glow(false); }
  c.color('#7fae62').anchor('s', -1, 1).at(0, -d / 2 + 1, H + 0.1, () => c.box(w - 1.4, 0.8, 0, 0.7, { bevel: 0.2 }));
}));
building('condo', [44, 24, 27], (c, w, d, h) => {
  // block-filling new apartments: three slabs in different skins over shops, a roof terrace
  const base = 3.6, skins: [string, number, boolean][] = [[TINT, 1, false], ['#d8d2c6', 0, true], ['#8a9095', 0.3, false]];
  skins.forEach(([color, tint, glass], i) => { const cw = w / 3, up = [0, 1.8, -1.6][i], back = [0, 1.2, 0.3][i];
    c.color(color, tint).anchor('f', 'f', 's').at((i - 1) * cw, back / 2, 0, () => c.box(cw + 0.02 * i, d - back, base - 0.1, h - 1.8 - base + up, { bevel: 0.15, win: [glass ? 2.4 : 3.2, (h - 1.8 - base) / 7], glass }));
  });
  c.color('#6b6560').anchor('f', 'f', 0).box(w + 0.3, d + 0.3, 0, base, { bevel: 0.12 });
  c.glow(true).color('#ffe2a6').anchor('f', -1, 0); for (const x of [-0.36, -0.12, 0.12, 0.36]) c.at(w * x, -d / 2 - 0.3, 0, () => c.box(w * 0.2, 0.25, 0.5, 2.2, { bevel: 0.04 })); c.glow(false);
  for (let i = 1; i < 6; i++) for (const x of [-0.26, -0.4]) c.anchor(x * 2, -1, 0.17 + i * 0.125).at(w * x, -d / 2 - 0.65, h * (0.17 + i * 0.125), () => { c.color('#f4efe6').box(3.4, 1.5, 0, 0.26, { bevel: 0 }); c.color('#8fb3bd').at(0, -0.68, 0, () => c.box(3.4, 0.12, 0.26, 0.85, { bevel: 0 })); });
  // roof: planters, deck, plant room
  c.anchor('f', 'f', 1).color('#c59a68').at(-w / 3, 0, 0, () => c.box(w * 0.24, d * 0.6, h - 1.95, 0.25, { bevel: 0.05 })); c.color('#7fae62').at(-w / 3, -d * 0.36, 0, () => c.box(w * 0.26, 1.2, h - 1.95, 0.9, { bevel: 0.25 })); c.color('#6fa257').at(-w * 0.42, d * 0.2, h - 0.8, () => c.blob(0, 0, 0.4, 1.3, { seed: 6, seg: 7 }));
  c.color('#a5a9a8').anchor('f', 'f', 1).at(w * 0.02, d * 0.14, 0, () => c.box(6, 5, h - 0.2, 2.2, { bevel: 0.2 })); c.at(w / 3, d * 0.1, 0, () => c.box(5, 5, h - 3.6, 2.2, { bevel: 0.2 }));
});
building('condoTower', [24, 24, 80], (c, w, d, h) => {
  // Long Island City and Downtown Brooklyn: glass with a solid spine and balconies up the corners
  body(c, w, d, h - 4, 0.3, true);
  c.color('#ece8df', 0.15).anchor('f', -1, 's').at(w * 0.2, -d / 2 - 0.1, 0, () => c.box(w * 0.17, 0.9, 0, h - 1.5, { bevel: 0.12 })); c.anchor('f', 1, 's').at(-w * 0.2, d / 2 + 0.1, 0, () => c.box(w * 0.17, 0.9, 0, h - 1.5, { bevel: 0.12 }));
  for (let i = 2; i < 16; i++) c.anchor(-1, -1, i / 16).at(-w / 2 + 2.2, -d / 2 + 2.2, (h * i) / 16, () => c.color('#f3f0e8').box(6.4, 6.4, 0, 0.5, { bevel: 0 }));
  c.color('#4b5560').anchor('s', 's', 0).box(w + 3, d + 3, 0, 7, { bevel: 0.25, win: [3.6, 6.4], glass: true }); c.color('#7fae62').box(w + 2, d + 2, 6.9, 0.5, { bevel: 0.2 });
  c.color('#cfe0e2', 0.4).anchor('s', 's', 1).box(w - 5, d - 5, h - 4.1, 4.4, { bevel: 0.3 });
});

// ------------------------------------------------------------- working buildings, and what became of them
[null, ['#3a5f9a', '#f2e6cf']].forEach((shop) => building(shop ? 'castIronShop' : 'castIron', [13, 26, 23], (c, w, d, h) => {
  // SoHo and Tribeca: a front of columns, one order to a floor
  body(c, w, d, h, 0.15); const y = -d / 2 - 0.2;
  c.color(CREAM, 0.75).anchor('f', -1, 's'); for (const x of [-0.485, -0.25, 0, 0.25, 0.485]) c.at(w * x, y, 0, () => c.box(0.55, 0.65, 0, h - 1, { bevel: 0.08 }));
  for (let i = 1; i < 5; i++) c.anchor('s', -1, i / 5).at(0, y, (h * i) / 5, () => c.box(w + 0.15, 0.9, -0.2, 0.5, { bevel: 0.1 }));
  cornice(c, w, d, h, CREAM, 0.6, 2); if (!shop) fireEscape(c, w * 0.12, d + 0.8, h, 5, 0.24, 3);
  if (shop) storefront(c, w, d + 0.6, shop[0], shop[1], { h: 3.4 });
  else { c.color('#54493f').anchor('s', -1, 0).at(0, y - 0.1, 0, () => c.box(w - 0.8, 0.5, 0.3, 3.2, { bevel: 0.08 })); c.glow(true).color('#ffe2a6').anchor('f', -1, 0); for (const x of [-0.36, -0.12, 0.12, 0.36]) c.at(w * x, y - 0.4, 0, () => c.box(w * 0.18, 0.16, 0.8, 2.3, { bevel: 0.03 })); c.glow(false); }
  bulkhead(c, -w * 0.2, d * 0.25, h, 3); c.anchor('s', 's', 1); waterTower(c, w * 0.2, d * 0.1, h, 0.95);
}));
[null, ['#c9443a', '#3f4a55']].forEach((shop) => building(shop ? 'loftShop' : 'loft', [28, 30, 23], (c, w, d, h) => {
  // a daylight factory: concrete frame, walls of small panes; now studios
  c.color('#a9c0c0').anchor('f', 'f', 's').box(w - 0.7, d - 0.7, 0, h - 0.5, { bevel: 0.1, win: [2.1, (h - 0.5) / 10], glass: true });
  c.color(TINT, 1).anchor('f', -1, 's');
  for (const face of [-1, 1]) { c.anchor('f', face, 's'); for (let i = 0; i <= 5; i++) c.at(w * (-0.485 + i * 0.194), (face * d) / 2, 0, () => c.box(0.95, 0.9, 0, h - 0.4, { bevel: 0.08 })); }
  for (const face of [-1, 1]) { c.anchor(face, 'f', 's'); for (let i = 1; i < 5; i++) c.at((face * w) / 2, d * (-0.485 + i * 0.194), 0, () => c.box(0.9, 0.95, 0, h - 0.4, { bevel: 0.08 })); }
  for (let i = 1; i < 5; i++) c.anchor('s', 's', i / 5).box(w + 0.2, d + 0.2, (h * i) / 5 - 0.5, 1.1, { bevel: 0.08 });
  c.anchor('s', 's', 1).box(w + 0.4, d + 0.4, h - 1.1, 1.7, { bevel: 0.2 }); felt(c, w - 0.6, d - 0.6, h + 0.6); c.color(TINT, 1);
  if (shop) storefront(c, w, d + 0.9, shop[0], shop[1], { h: 3.6 });
  else { c.anchor('s', 's', 0).box(w + 0.3, d + 0.3, 0, 1, { bevel: 0.1 }); c.color('#5a6670').anchor('f', -1, 0); for (const x of [-0.29, 0.1]) c.at(w * x, -d / 2 - 0.35, 0, () => c.box(3.6, 0.3, 0, 3.4, { bevel: 0.06 })); c.color('#8a4c3c').anchor('s', -1, 0).at(0, -d / 2 - 1.2, 0, () => c.box(w * 0.8, 2.2, 3.7, 0.3, { bevel: 0.1 })); }
  bulkhead(c, -w * 0.28, d * 0.2, h + 0.6, 4, '#b98b70'); c.anchor('s', 's', 1); waterTower(c, w * 0.26, d * 0.22, h + 0.5, 1.25);
}));
for (const [name, gate, mural] of [['workshop', '#6d8794', '#e0a23f'], ['workshopBlue', '#b5493c', '#3f8f96']] as const) building(name, [10, 24, 6], (c, w, d, h) => {
  // one storey, a roll-up gate, a painted wall
  c.color(TINT, 1).anchor('s', 's', 's').box(w, d, 0, h - 1, { bevel: 0.12 });
  c.color(TINT, 0.92).anchor('s', -1, 1).at(0, -d / 2 + 0.2, 0, () => c.box(w + 0.2, 0.7, h - 1.2, 1, { bevel: 0.1 })); c.anchor(0, -1, 1).at(0, -d / 2 + 0.2, 0, () => c.box(w * 0.45, 0.72, h - 0.4, 1, { bevel: 0.12 }));
  c.color(gate).anchor(1, -1, 0).at(w * 0.18, -d / 2 - 0.02, 0, () => { c.box(4.2, 0.36, 0, 3.5, { bevel: 0.05 }); c.color('#3f4a55').box(4.7, 0.9, 3.4, 0.6, { bevel: 0.12 }); });
  c.color('#4c5a63'); for (const z of [0.9, 1.8, 2.7]) c.at(w * 0.18, -d / 2 - 0.22, 0, () => c.box(4, 0.06, z, 0.1, { bevel: 0 }));
  c.color(mural).anchor(-1, -1, 0).at(-w * 0.31, -d / 2, 0, () => c.box(2.6, 0.24, 0.1, 3, { bevel: 0.05 }));
  c.color('#9fb9bd').anchor('s', 0, 1); for (const y of [-4.5, 3.5]) c.at(0, y, 0, () => c.box(w * 0.42, 3, h - 1.1, 0.8, { bevel: 0.25 })); c.color('#a5a9a8').at(w * 0.3, 8, 0, () => c.box(1.8, 1.8, h - 1.1, 1.1, { bevel: 0.15 }));
});
building('depot', [50, 42, 11], (c, w, d, h) => {
  // where the parcels come from: a pale box, a stripe, a row of docks
  c.color('#e9e4d8', 0.15).anchor('s', 's', 's').box(w, d, 0, h - 0.6, { bevel: 0.2 }); c.color('#4d7fa3', 0.35).anchor('s', 's', 1).box(w + 0.3, d + 0.3, h - 2.6, 1.2, { bevel: 0.08 });
  c.color('#fbf7ec').box(w + 0.15, d + 0.15, h - 1, 0.9, { bevel: 0.15 });
  for (const x of [-0.36, -0.2, -0.04, 0.12]) c.color('#58656e').anchor(x * 2, -1, 0).at(w * x, -d / 2 - 0.05, 0, () => { c.box(4.4, 0.5, 0.8, 4, { bevel: 0.06 }); c.color('#e0a23f').at(0, -0.3, 0, () => c.box(5, 1, 0, 0.8, { bevel: 0.1 })); });
  c.color('#6fa3b5').anchor(1, -1, 0).at(w / 2 - 6, -d / 2 - 0.4, 0, () => c.box(9, 1.6, 0, 6.4, { bevel: 0.12, win: [2.2, 3], glass: true }));
  c.anchor('f', 'f', 1); for (const [x, y] of [[-0.3, -0.2], [-0.3, 0.25], [0.02, 0.02], [0.3, 0.28]]) c.color('#b9bcb8').at(w * x, d * y, 0, () => c.box(4, 3, h - 0.7, 1.7, { bevel: 0.2 }));
  c.color('#3f5f86'); for (const y of [-0.28, -0.14]) c.at(w * 0.24, d * y, h - 0.5, () => { c.rotX(12); c.box(w * 0.3, 4, 0, 0.3, { bevel: 0 }); });
});
