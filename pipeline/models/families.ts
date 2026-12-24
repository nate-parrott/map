// Buildings of other sizes. One sculpt can be drawn out by a fifth or so before it shows: beyond that a garage gets
// one shop's awning, a tower a pyramid the size of a church. So the kinds whose real footprints vary most are built
// here for several sizes, out of parts that repeat instead of growing: bays, shopfronts, entrances, docks, courts.
// `sized` (prototypes.ts) picks the nearest for each building. Sizes are what the city's buildings cluster around.
import { archShape, Clay, ngon, rect, type V2, type V3 } from '../clay.ts';
import { ERA } from '../city.ts';
import { body, family, parapet, TINT, waterTower } from './prototypes.ts';

const CREAM = '#fff4df', STONE = '#e6d6b8', DARK = '#4a3f3c', LEAF = '#6fa257', PLANT = '#a5a9a8', FELT = '#a08d80';
const SHOPS = [['#c9443a', '#f2e6cf'], ['#2f7f6b', '#f3c25a'], ['#3a5f9a', '#f7efe0'], ['#e0913a', '#3f4a55'], ['#8a5078', '#f2e6cf']] as const;
const HARD = { bevel: 0 }, SOFT = { bevel: 0.1 };
const count = (len: number, per: number, least = 1) => Math.max(least, Math.round(len / per));
/** `n` places evenly along a front of `w`, each pinned to its share of the width. */
const along = (c: Clay, w: number, n: number, y: number, ay: number, az: number | 's' | 'f', fn: (i: number, x: number) => void) => {
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n - 0.5; c.anchor(f * 2, ay, az).at(w * f, y, 0, () => fn(i, w * f)); }
};
/** Upright strips between the bays of a front, and of the back and sides if asked for. */
const piers = (c: Clay, w: number, d: number, z0: number, h: number, per: number, o: { wide?: number; deep?: number; round?: boolean; ends?: boolean } = {}) => {
  if (Clay.quality < 1) per *= 2; // (from afar every other one does)
  const n = count(w, per, 1), a = o.wide ?? 0.7, b = o.deep ?? 0.5;
  for (const s of o.round ? [-1, 1] : [-1]) for (let i = o.ends ? 0 : 1; i < n + (o.ends ? 1 : 0); i++) { const f = i / n - 0.5; c.anchor(f * 2, s, 's').at(w * f - Math.sign(f) * (Math.abs(f) === 0.5 ? a / 2 - 0.12 : 0), (s * d) / 2, 0, () => c.box(a, b, z0, h, HARD)); }
  const m = count(d, per, 1);
  if (o.round) for (const s of [-1, 1]) for (let i = 1; i < m; i++) { const f = i / m - 0.5; c.anchor(s, f * 2, 's').at((s * w) / 2, d * f, 0, () => c.box(b, a, z0, h, HARD)); }
};
/** An oblong with courts cut into its front (or its back, or both): `e` grows it all round. */
const comb = (w: number, d: number, courts: number[], cw: number, cd: number, e = 0, side: 'front' | 'back' | 'both' = 'front'): V2[] => {
  const cut = (xs: number[]): V2[] => { const y0 = -d / 2 - e, p: V2[] = [[-w / 2 - e, y0]]; if (cd > 0) for (const x of xs) p.push([x - cw / 2 + e, y0], [x - cw / 2 + e, y0 + cd], [x + cw / 2 - e, y0 + cd], [x + cw / 2 - e, y0]); p.push([w / 2 + e, y0]); return p; };
  const turn = (p: V2[]) => p.map(([x, y]) => [-x, -y] as V2);
  return [...cut(side === 'back' ? [] : courts), ...turn(cut(side === 'front' ? [] : courts.map((x) => -x).reverse()))];
};
/** A body with courts let into front and back, as deep blocks need for light: an H for one court, more for more. */
const courted = (c: Clay, w: number, d: number, z: number, h: number, H: number, courts: number[], cw: number, cd: number, win: V2, green = true) => {
  c.anchor('f', 'f', 's').color(TINT, 1).prism(comb(w, d, courts, cw, cd, 0, 'both'), z, h - z, { bevel: 0.2, win });
  c.color(STONE, 0.45).anchor('f', 'f', h / H).prism(comb(w, d, courts, cw, cd, 0.35, 'both'), h - 1.45, 1.1, { bevel: 0.2 }); // (just under the top, so the roof keeps its colour)
  if (green) for (const x of courts) for (const s of [-1, 1]) c.color('#79a85c').anchor((x / w) * 2, s, 0).at(x, s * (d / 2 - cd / 2), 0, () => { c.box(cw - 0.8, cd - 1, 0, 0.35, HARD); c.color('#5f9a4e').at(cw * 0.2, 0, 0, () => c.blob(0, 0, 2.2, 1.9, { seed: 4 + s, seg: 6 })); });
};
/** A row of shops, each with its own sign and awning, over `len` metres around x. */
const shops = (c: Clay, w: number, d: number, len = w, x = 0, H = 2.9, first = 0) => {
  const n = count(len, 7), u = len / n;
  c.color(DARK).anchor(len === w ? 's' : 'f', -1, 0).at(x, -d / 2 - 0.05, 0, () => c.box(len + (len === w ? 0.1 : 0), 0.5, 0, H + 1.2, HARD));
  for (let i = 0; i < n; i++) {
    const at = x + len * ((i + 0.5) / n - 0.5), [awning, sign] = SHOPS[(i * 2 + first) % 5];
    c.anchor((at / w) * 2, -1, 0).at(at, -d / 2, 0, () => {
      c.glow(true).color('#ffe2a6').at(0, -0.34, 0, () => c.box(u - 1.3, 0.2, 0.6, H - 1.2, HARD)); c.glow(false);
      c.color(sign).at(0, -0.42, 0, () => c.box(u - 0.5, 0.4, H, 1.1, SOFT));
      if (Clay.quality === 1) c.color(DARK).at(u * 0.16, -0.42, 0, () => c.box(0.28, 0.12, 0.5, H - 1, HARD));
      if (i % 3 < 2) c.color(awning).at(0, -1.2, 0, () => { c.with(() => { c.at(0, 0, H - 0.35).rotX(22); c.box(u - 0.6, 2, 0, 0.35, SOFT); }); if (Clay.quality === 1) c.at(0, -0.92, 0, () => c.box(u - 0.6, 0.2, H - 1.2, 0.55, HARD)); });
    });
  }
};
const door = (c: Clay, w: number, h: number, color: string, z = 0) => c.color(color).slab(archShape(w, h, 5, z), 0.4, { bevel: 0.08 });
/** Way in: a lit opening under a canopy. */
const lobby = (c: Clay, w: number, canopy: string, out = 2.4) => {
  c.glow(true).color('#ffe2a6').at(0, -0.32, 0, () => c.box(w, 0.2, 0.2, 2.5, HARD)); c.glow(false);
  c.color(canopy).at(0, -out / 2, 0, () => c.box(w + 1.2, out, 2.9, 0.45, { bevel: 0.15 }));
};
/** Stair heads, tanks and plant about a big roof at height h. */
const roofscape = (c: Clay, w: number, d: number, h: number, o: { heads?: number; tank?: boolean; size?: number } = {}) => {
  const n = o.heads ?? Math.min(5, count(w * d, 520)), s = o.size ?? 3;
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n - 0.5, y = n === 1 ? 0.18 : i % 2 ? -0.12 : 0.24;
    c.color(i % 3 === 1 ? PLANT : FELT, 0.12).anchor(f * 1.7, y * 2, 1).at(w * f * 0.85, d * y, 0, () => c.box(i % 3 === 1 ? s * 1.5 : s, s, h - 0.1, i % 3 === 1 ? 1.5 : 2.3, { bevel: 0.2 }));
  }
  if (o.tank) { const f = n === 1 ? 0.24 : 0.5 / n; c.anchor(f * 2, -0.08, 1); waterTower(c, w * f, -d * 0.04, h, 0.95); }
};
const cap = (c: Clay, w: number, d: number, h: number, color = STONE, tint = 0.4, tall = 1.2) => c.color(color, tint).anchor('s', 's', 1).box(w + 0.7, d + 0.7, h - tall + 0.2, tall, { bevel: 0.25 });

// ------------------------------------------------------------- plain brick: walk-ups, stores, small offices
const block = (shop: boolean, first = 0) => (c: Clay, w: number, d: number, h: number) => {
  const n = count(h, 3.7), bays = count(w, 8.5), deep = d > 40;
  if (deep) {
    // too deep for daylight: wells through the middle, and a storey more at one end
    const wells = count(w, 34), a = w / wells * 0.42, b = d * 0.24, at = Array.from({ length: wells }, (_, i) => w * ((i + 0.5) / wells - 0.5));
    c.anchor('f', 'f', 's').color(TINT, 1).prism(rect(w, d), 0, h, { bevel: 0.2, win: [2.9, h / n], holes: at.map((x) => rect(a, b).map(([p, q]) => [p + x, q + d * 0.06] as V2)) });
    c.anchor('f', 'f', 0).color('#8a7a6c').at(0, d * 0.06, 0, () => c.box(w * 0.9, b + 1, 0, 0.3, HARD));
    c.anchor(-0.62, -0.5, 1).color(TINT, 0.94).at(-w * 0.31, -d * 0.25, 0, () => c.box(w * 0.3, d * 0.36, h - 0.1, 3.4, { bevel: 0.2, win: [2.8, 3.4] }));
  } else body(c, w, d, h, 0.2);
  if (bays > 1) { c.color(TINT, 0.93); piers(c, w, d, 0, h - 0.4, w / bays, { wide: 0.8 }); }
  c.color('#efe0c2', 0.5).anchor('s', -1, 1).at(0, -d / 2 + 0.1, 0, () => c.box(w + 0.4, 1.1, h - 0.75, 1, { bevel: 0.2 }));
  // the parapet steps up over some of the bays
  if (h < 13) along(c, w, bays, -d / 2 + 0.15, -1, 1, (i) => { if (bays === 1 || (i % 2 === 1) === bays < 5) c.color('#efe0c2', 0.55).box((w / bays) * 0.62, 0.8, h + 0.1, 0.9, { bevel: 0.15 }); });
  if (shop) shops(c, w, d, w, 0, 2.9, first);
  else {
    if (n > 1) c.color('#f0dfc2', 0.5).anchor('s', -1, 0).at(0, -d / 2, 0, () => c.box(w + 0.35, 0.7, 3.4, 0.45, SOFT));
    along(c, w, count(w, 17), -d / 2, -1, 0, (i) => { door(c, 1.9, 2.7, '#553a30'); c.color(SHOPS[i % 5][0]).at(0, -0.8, 0, () => c.box(3.2, 1.6, 2.9, 0.4, { bevel: 0.12 })); });
  }
  if (deep) { c.anchor(0.7, -0.6, 1); waterTower(c, w * 0.35, -d * 0.3, h, 1.1); for (const x of [0.1, 0.36]) c.color(PLANT).anchor(x * 2, 0.76, 1).at(w * x, d * 0.38, 0, () => c.box(4.4, 3, h - 0.1, 1.6, { bevel: 0.2 })); } else roofscape(c, w, d, h, { tank: h > 12 && w > 12 });
  return n;
};
family('lowrise', [[15, 28, 14], [32, 26, 9], [34, 26, 18], [22, 15, 8], [66, 46, 17]], block(false), true);
family(['shopBrick1', 'shopBrick2', 'shopBrick3'], [[28, 27, 8], [31, 25, 18], [13, 27, 9], [62, 34, 11]], block(true, 1));

const midrise = (kind: 'office' | 'shop') => (c: Clay, w: number, d: number, h: number) => {
  // eight or ten storeys over a tall ground floor; what stands on top comes in pieces about 25 m wide
  const n = count(h - 4, 3.6), H = h - 3.4, tops = count(w, 27);
  const m = d > 40 ? count(w, 45) : 0;
  if (m) courted(c, w, d, 4, H, h, Array.from({ length: m }, (_, i) => w * ((i + 0.5) / m - 0.5)), Math.min(12, w * 0.16), d * 0.27, [3, 3.6], false);
  else { body(c, w, d, H, 0.25); c.color(TINT, 0.94); piers(c, w, d, 0, H - 0.9, 7.5, { deep: 0.6, wide: 0.9, round: true }); cap(c, w, d, H, '#efe0c4', 0.6, 1.2); }
  if (m) { c.color(TINT, 0.96).anchor('s', 's', 0).box(w, d, 0, 4.5, HARD); along(c, w, m + 1, 0, 0, 1, (i) => c.color(TINT, 0.9).box(Math.min(20, w * 0.2), d * (i % 2 ? 0.3 : 0.4), H, i % 2 ? 3 : 4, { bevel: 0.25, win: [2.8, 3.3] })); }
  else along(c, w, tops, 0, 0, 1, (i) => { const u = w / tops; c.color(TINT, 0.9).box(Math.max(4, u - (i % 2 ? 9 : 5)), d * (i % 2 ? 0.5 : 0.68), H, i % 2 ? 3 : 4, { bevel: 0.25, win: [2.8, 3.3] }); });
  if (kind === 'shop') shops(c, w, d + 0.3, w, 0, 3.4, 2);
  else { c.color(STONE, 0.4).anchor('s', 's', 0).box(w + 0.9, d + 0.9, 0, 4.4, { bevel: 0.12, win: [3.1, 4.4] }); along(c, w, count(w, 40), -d / 2 - 0.45, -1, 0, () => lobby(c, 3.6, '#4d6f8a')); }
  c.anchor(tops % 2 && tops > 1 ? -1 / tops : 0, 0, 1); waterTower(c, tops % 2 && tops > 1 ? -w / tops / 2 : 0, 0, H + (tops > 1 ? 0 : 4), 1.1);
  return count(H, 3.6) + 0 * n;
};
family('midrise', [[18, 24, 25], [50, 29, 37], [86, 50, 32], [9, 26, 25], [31, 27, 26]], midrise('office'), true);
family(['shopMid1', 'shopMid2'], [[41, 32, 29], [9, 30, 23], [90, 54, 40]], midrise('shop'));

// ------------------------------------------------------------- apartment houses
const prewar = (shop: boolean) => (c: Clay, w: number, d: number, h: number) => {
  // a court for every 27 m of front, unless the plot is too shallow for one
  const n = count(h, 3.5), m = w < 24 || d < 14 ? 0 : count(w, 27), u = w / Math.max(1, m), cw = Math.min(9, u * 0.3), cd = d * 0.45, at = Array.from({ length: m }, (_, i) => w * ((i + 0.5) / m - 0.5));
  const plan = (e: number) => comb(w, d, at, cw, cd, e);
  c.color(TINT, 1).anchor('f', 'f', 's').prism(plan(0), 0, h, { bevel: 0.2, win: [2.9, h / n] });
  c.color(STONE, 0.45).anchor('f', 'f', 0).prism(plan(0.25), 0, 3.4, SOFT);
  c.color(STONE, 0.35).anchor('f', 'f', 1).prism(plan(0.5), h - 1.45, 1.2, { bevel: 0.25 });
  c.color(STONE, 0.35).anchor('f', 'f', (n - 1) / n).prism(plan(0.2), (h * (n - 1)) / n - 0.2, 0.4, HARD);
  const door = (x: number, y: number, ay: number) => c.anchor((x / w) * 2, ay, 0).at(x, y, 0, () => lobby(c, 2.2, '#3f7a66', 2));
  for (const x of at) {
    c.color('#79a85c').anchor('f', 'f', 0).at(x, -d / 2 + cd / 2, 0, () => { c.box(cw - 0.8, cd - 1, 0, 0.35, HARD); c.color('#dccaa8').box(2.4, cd - 0.3, 0, 0.5, HARD); });
    for (const s of [-1, 1]) c.color('#5f9a4e').anchor((x / w) * 2, ((-d / 2 + cd * 0.45) / d) * 2, 0).at(x + s * cw * 0.32, -d / 2 + cd * (0.45 + s * 0.12), 0, () => c.blob(0, 0, 2.3, 1.7, { seed: 3 + s, seg: 6 }));
    door(x, -d / 2 + cd, (-d / 2 + cd) / (d / 2));
  }
  if (!m) along(c, w, count(w, 30), -d / 2 - 0.2, -1, 0, () => lobby(c, 2.2, '#3f7a66', 2));
  if (shop) for (let i = 0; i <= m; i++) { const a = i ? at[i - 1] + cw / 2 : -w / 2, b = i < m ? at[i] - cw / 2 : w / 2; shops(c, w, d + 0.3, b - a - (m ? 0.6 : 0), (a + b) / 2, 2.7, i * 2 + 1); }
  for (let i = 0; i <= m; i++) { const x = m ? (i / m - 0.5) * (w - 7) : w * 0.2; c.color(FELT, 0.2).anchor((x / w) * 2, 0.35, 1).at(x, d * 0.175, 0, () => c.box(3.2, 3.2, h - 0.1, 2.2, { bevel: 0.2 })); }
  c.anchor(-0.55, 0.5, 1); waterTower(c, -w * 0.275, d * 0.25, h, 1.05);
  return n;
};
family('prewar', [[47, 24, 20], [27, 9, 18], [66, 28, 21], [24, 24, 20]], prewar(false));
family('prewarShop', [[44, 26, 22], [27, 9, 18], [26, 17, 19]], prewar(true));

family('deco', [[44, 23, 20], [63, 23, 21], [26, 23, 20]], (c, w, d, h) => {
  // stripes run the whole way round; a stepped crown over every door
  const n = count(h, 3.4), m = count(w, 28);
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, h, { bevel: 0.25, r: 2.4 }); c.slice = false;
  c.color('#a4553f').anchor('s', 's', 1).box(w + 0.35, d + 0.35, h - 1.3, 0.55, { bevel: 0, r: 2.5 });
  for (const i of [2, n - 2]) c.color('#c98a5e', 0.3).anchor('s', 's', i / n).box(w + 0.25, d + 0.25, (h * i) / n - 0.18, 0.4, { bevel: 0, r: 2.5 });
  along(c, w, m, -d / 2, -1, 's', () => { c.color('#f3e3c0', 0.35).box(6.4, 1.1, 0, h + 0.9, { bevel: 0.2 }); c.box(3.8, 1.6, 0, h + 2.4, { bevel: 0.2 }); c.color('#2f6f78').at(0, -0.85, 0, () => c.box(1.3, 0.2, 5, h - 5.6, HARD)); });
  along(c, w, m, -d / 2 - 0.55, -1, 0, () => lobby(c, 2.6, '#2f6f78'));
  roofscape(c, w, d, h, { heads: m + 1, tank: true });
  return n;
});
family(['tenementShop1', 'tenementShop2'], [], () => {}); // (alike but for their awnings: see `share`)
family('walkup', [[15, 22, 18], [21, 8, 16]], (c, w, d, h) => walkup(c, w, d, h, false));
family('walkupShop', [[14, 22, 19], [21, 8, 17]], (c, w, d, h) => walkup(c, w, d, h, true));
function walkup(c: Clay, w: number, d: number, h: number, shop: boolean) {
  const n = count(h, 3.2), m = count(w, 11);
  body(c, w, d, h, 0.2); c.color('#d9c4a0', 0.4).anchor('s', -1, 1).at(0, -d / 2 + 0.2, 0, () => c.box(w + 0.5, 1.5, h - 0.9, 1.2, { bevel: 0.22 }));
  // one line of fire escapes to a stair
  for (let k = 0; k < m; k++) for (let i = 1; i < n; i++) { const f = (k + 0.5) / m - 0.5; c.color('#3d3b40').anchor(f * 2, -1, i / n).at(w * f, -d / 2 - 0.6, (i * h) / n, () => { c.box(3, 1.1, 0.35, 0.2, HARD); c.at(0, -0.5, 0, () => c.box(3, 0.1, 0.8, 0.5, HARD)); if (i < n - 1) { const s = i % 2 ? 1 : -1; c.slab([[-0.9 * s, 0.5], [-0.5 * s, 0.5], [1 * s, 3.4], [0.6 * s, 3.4]], 0.42, HARD); } }); }
  if (shop) shops(c, w, d, w, 0, 2.8, 2); else { c.color(STONE, 0.4).anchor('s', -1, 0).at(0, -d / 2, 0, () => c.box(w + 0.15, 0.4, 0, 2.9, SOFT)); c.anchor(0.4, -1, 0).at(w * 0.2, -d / 2 - 0.2, 0, () => door(c, 1.6, 2.6, '#4b2f2a')); }
  roofscape(c, w, d, h, { heads: 1, tank: d > 14, size: 2.6 });
  return n;
}
const BALCONY = '#dfe7e6';
family('whiteBrick', [[21, 22, 20], [57, 26, 54], [44, 25, 20], [41, 31, 108], [25, 28, 62], [76, 28, 23], [50, 45, 90], [78, 47, 28]], (c, w, d, h) => {
  // the sixties: pale brick, a stack of balconies every fifteen metres or so and the front stepping out between them
  const n = count(h, 3.3), m = w < 24 ? 1 : count(w, 17, 2), u = w / m, step = Math.ceil(n / 17);
  const deep = d > 36, wings = deep ? count(w, 48) : 0, cuts = Array.from({ length: wings }, (_, i) => w * ((i + 0.5) / wings - 0.5)), cut = (x: number) => cuts.some((q) => Math.abs(q - x) < 9);
  if (deep) courted(c, w, d, 0, h, h, cuts, 11, d * 0.29, [2.9, h / n]); else body(c, w, d, h, 0.2);
  for (let k = 0; k < m; k++) if (!cut(w * ((k + 0.5) / m - 0.5))) for (let i = 1; i < n; i += step) { const f = (k + 0.5) / m - 0.5; c.color(BALCONY, 0.1).anchor(f * 2, -1, i / n).at(w * f, -d / 2 - 0.75, (h * i) / n, () => c.box(4.8, 1.6, 0, 1.25, HARD)); }
  if (m > 1) for (let k = 1; k < m; k++) if (!cut(w * (k / m - 0.5))) { const f = k / m - 0.5; c.color(TINT, 0.97).anchor(f * 2, -1, 's').at(w * f, -d / 2, 0, () => c.box(Math.min(8.4, u - 7), 1.8, 0, h - 0.6, { bevel: 0, win: [2.8, (h - 0.6) / n] })); }
  if (!deep) c.color('#7f8b90').anchor('s', -1, 0).at(0, -d / 2 - 0.1, 0, () => c.box(w - 3, 0.5, 0, 3, HARD));
  along(c, w, count(w, 48), -d / 2 + (deep ? d * 0.29 : 0) - (!deep && m > 1 && m % 2 === 0 ? 0.85 : 0.2), -1, 0, () => lobby(c, 5, '#f4efe6', 3.4));
  if (!deep && w > 38) c.anchor('s', 0.12, 1).color(TINT, 0.94).at(0, d * 0.06, 0, () => c.box(w - 9, d * 0.62, h - 0.1, 3.1, { bevel: 0.2, win: [2.8, 3] }));
  const lift = !deep && w > 38 ? 3 : 0;
  along(c, w, count(w, 34), d * 0.08, 0.16, 1, (i) => { c.at(0, 0, lift); c.color(TINT, 0.85).box(9, Math.min(8, d * 0.4), h - 0.1, 3.8, { bevel: 0.2, win: [2.8, 3.6] }); c.color(PLANT).at(i % 2 ? -7.6 : 7.6, 0.8, 0, () => c.box(3, 3, h - 0.1, 1.7, SOFT)); });
  return n;
}, true);
family('prewarTower', [[14, 26, 44], [48, 27, 58], [32, 23, 44], [50, 48, 70], [70, 30, 48]], (c, w, d, h) => {
  // terraces step back at the top; the widest end in two towers, as on Central Park West
  const up = Math.min(17, h * 0.26), top = h - up, one = up * 0.42, twin = w > 42, H = top + one;
  body(c, w, d, top, 0.2);
  c.color(STONE, 0.4).anchor('s', 's', 0).box(w + 0.6, d + 0.6, 0, 7, { bevel: 0.15, win: [3.2, 3.5] });
  c.color(STONE, 0.35).anchor('s', 's', 1).box(w + 0.9, d + 0.9, top - 0.9, 1.1, { bevel: 0.25 });
  if (h > 40) c.anchor('s', 's', 's').box(w + 0.4, d + 0.4, top - 7.6, 0.5, HARD);
  c.anchor('s', 's', 1).color(TINT, 0.97).box(w - 4, d - 4, top, one, { bevel: 0.2, win: [2.8, 3] }); c.color(STONE, 0.4).box(w - 3.5, d - 3.5, H - 0.35, 0.5, HARD);
  const tw = Math.min(twin ? 15 : 17, w * (twin ? 0.28 : 0.52)), td = Math.min(16, d * 0.55), rest = h - H;
  for (const f of twin ? [-0.28, 0.28] : [0]) c.anchor(f * 2, 0, 1).at(w * f, 0, 0, () => {
    c.color(TINT, 0.95).box(tw, td, H, rest, { bevel: 0.2, win: [2.6, 3] }); c.color(STONE, 0.4).box(tw + 0.7, td + 0.7, h - 0.4, 0.8, { bevel: 0.2 });
    if (twin) { c.color(STONE, 0.35).box(tw * 0.56, td * 0.56, h, 3, { bevel: 0.15 }); c.color('#6f9b86').hip(tw * 0.62, td * 0.62, h + 3, 3.4); } else waterTower(c, 0, 0, h + 0.3, 1.1);
  });
  if (w > 30) { c.anchor(0, 0.3, 1); waterTower(c, 0, d * 0.15, H, 1.1); }
  for (const s of [-1, 1]) c.color(LEAF).anchor(s, -1, 1).at(s * (w / 2 - 1.1), -d / 2 + 1.1, top + 0.3, () => c.blob(0, 0, 0.7, 1, { seed: 5 + s, seg: 6 }));
  along(c, w, count(w, 40), -d / 2 - 0.3, -1, 0, () => lobby(c, 2.6, '#3f6b53', 3.4));
  return count(top, 3.5);
}, true);
if (!ERA) {
  family('slabTower', [[54, 26, 31], [11, 23, 21], [83, 58, 39], [38, 23, 20]], (c, w, d, h) => {
    const n = count(h, 3.2), m = count(w, 20);
    const deep = d > 40; if (deep) courted(c, w, d, 0, h, h, [-w * 0.25, w * 0.25], w * 0.2, d * 0.3, [2.9, h / n]); else { body(c, w, d, h, 0.2); cap(c, w, d, h, '#e8d6b8', 0.6, 1); }
    // stairs and kitchens stand out from the slab
    along(c, w, m, -d / 2, -1, 's', (_, x) => { if (deep && Math.abs(Math.abs(x) - w * 0.25) < w * 0.14) return; c.color(TINT, 0.94).box(Math.min(6.4, w * 0.4), 2.6, 0, h - 0.4, { bevel: 0, win: [2.9, h / n] }); });
    along(c, w, m, -d / 2 - 1.2, -1, 0, (_, x) => { if (!deep || Math.abs(Math.abs(x) - w * 0.25) >= w * 0.14) lobby(c, 2.4, '#4d6f8a', 2); });
    along(c, w, m, 0, 0, 1, (i) => { c.color('#9a877a', 0.2).box(5.4, 4.8, h - 0.1, 3, { bevel: 0.25 }); if (i % 2 === 0) c.at(6, 1.5, 0, () => waterTower(c, 0, 0, h, 0.95)); });
    return n;
  });
  family('condo', [[24, 19, 21], [66, 29, 27], [49, 16, 21], [59, 43, 24]], (c, w, d, h) => {
    // each stretch of the front in another skin, and not all as tall
    const base = 3.6, m = count(w, 14), u = w / m, n = count(h - base, 3.3), skins: [string, number, boolean][] = [[TINT, 1, false], ['#d8d2c6', 0, true], ['#8a9095', 0.3, false], ['#e2ddd2', 0.2, false], ['#b5bfc4', 0, true]];
    c.color('#6b6560').anchor('s', 's', 0).box(w + 0.3, d + 0.3, 0, base, SOFT);
    for (let i = 0; i < m; i++) {
      const [color, tint, glass] = skins[(i * (m > 3 ? 1 : 1)) % 5], up = [0, 1.8, -1.6, 1, -0.6][i % 5], back = [0, 1.2, 0.3, 0.8, 1.5][i % 5], x = w * ((i + 0.5) / m - 0.5), top = h - 1.8 + up;
      c.color(color, tint).anchor('f', 'f', 's').at(x, back / 2, 0, () => c.box(u + 0.02 * (i % 3), d - back, base - 0.1, top - base, { bevel: 0.12, win: [glass ? 2.4 : 3, (top - base) / n], glass }));
      if (i % 2 === 0) for (let k = 1; k < n; k++) for (const s of w < 30 ? [0] : [-1, 1]) { const z = base + ((h - 2 - base) * k) / n, X = x + s * u * 0.24; c.color(BALCONY).anchor((X / w) * 2, -1, z / h).at(X, -d / 2 - 0.65, z, () => c.box(3.2, 1.4, 0, 1.1, HARD)); }
      c.anchor((x / w) * 2, 0, 1).at(x, 0, 0, () => { if (i % 2) c.color(PLANT).box(5, 4.4, top - 0.2, 2, { bevel: 0.15 }); else { c.color('#c59a68').at(0, d * 0.1, 0, () => c.box(u * 0.66, d * 0.4, top - 0.1, 0.22, HARD)); c.color('#7fae62').at(0, -d * 0.34, 0, () => c.box(u * 0.7, 1.1, top - 0.1, 0.8, { bevel: 0.2 })); } });
      c.glow(true).color('#ffe2a6').anchor((x / w) * 2, -1, 0).at(x, -d / 2 - 0.3, 0, () => c.box(u * 0.72, 0.25, 0.5, 2.2, HARD)); c.glow(false);
    }
    return n + 1;
  }, true);
  family('condoTower', [[37, 27, 160], [44, 34, 90], [58, 32, 52], [64, 46, 110]], (c, w, d, h) => {
    // a glass foot the size of the plot; the tower stands back on it. The widest carry two, one lower
    const foot = 9, two = w > 52, n = count(h, 3.4), step = Math.ceil(n / 18);
    c.color('#4b5560').anchor('s', 's', 0).box(w, d, 0, foot, { bevel: 0.2, win: [3.4, 4.5], glass: true }); c.color('#7fae62').anchor('s', 's', 0).box(w - 1.6, d - 1.6, foot - 0.1, 0.45, { bevel: 0.15 });
    const tower = (x: number, tw: number, k: number, i: number) => {
      const td = d - 6, H = h * k; c.color(TINT, i ? 0.85 : 1).anchor('f', 'f', 'f').at(x, 1, 0, () => {
        c.box(tw, td, foot, H - foot - 4, { bevel: 0.15, win: [3.2, (H - foot - 4) / count(H - foot - 4, 3.6)], glass: true });
        c.color('#ece8df', 0.15).at(tw * (i ? -0.18 : 0.2), -td / 2 - 0.1, 0, () => c.box(3.6, 0.9, foot, H - foot - 1.5, HARD)); c.at(0, td / 2 + 0.1, 0, () => c.box(5, 0.9, foot, H - foot - 1.5, HARD));
        c.color('#cfe0e2', 0.4).box(tw - 5, td - 5, H - 4.1, 4.2, { bevel: 0.25 });
      });
      const s = i ? 1 : -1, X = x + s * (tw / 2 - 2.2), Y = 1 - td / 2 + 2.2;
      for (let q = Math.ceil((foot / h) * n) + 1; q < n * k - 1; q += step) c.color('#f3f0e8').anchor((X / w) * 2, (Y / d) * 2, q / n).at(X, Y, (h * q) / n, () => c.box(6.2, 6.2, 0, 0.5, HARD));
    };
    if (two) { tower(-w * 0.23, w * 0.44, 1, 0); tower(w * 0.26, w * 0.38, 0.72, 1); } else tower(0, w - 8, 1, 0);
    c.anchor(0, -1, 0).at(0, -d / 2, 0, () => lobby(c, 5, '#f3f0e8', 3));
    return n;
  }, true);
  family('glassTower', [[20, 30, 80], [34, 28, 58], [55, 46, 128], [92, 57, 200], [62, 40, 82], [100, 58, 74], [38, 30, 32]], (c, w, d, h) => {
    // plant floors banded in metal, ribs up the glass; wide ones are two slabs slid past each other on a common foot
    const wide = w > 48 && h > 60, foot = wide ? 13 : 5.5, RIB = '#dfe6e6';
    const slab = (x: number, y: number, sw: number, sd: number, H: number, k: number) => {
      c.anchor('f', 'f', 'f').at(x, y, 0, () => {
        c.color(TINT, k ? 0.86 : 1).box(sw, sd, foot - 0.1, H - foot - 2.6, { bevel: 0.2, win: [3.1, 4], glass: true });
        c.color(RIB, 0.35).box(sw + 0.25, sd + 0.25, H - 3.2, 3.2, { bevel: 0.15 });
        if (H > 70) c.color('#8d9ba1', 0.35).box(sw + 0.3, sd + 0.3, H * 0.52, 3.4, HARD);
        c.anchor('f', 'f', 's').color(TINT, 0.85).box(sw - 1.8, sd - 1.8, H - 0.3, 0.45, HARD); c.anchor('f', 'f', 'f');
        c.color(PLANT, 0.1).at(k ? sw * 0.27 : 0, 0, 0, () => c.box(sw * (k ? 0.34 : 0.62), sd * 0.56, H - 0.1, 3.6, { bevel: 0.2 })); // (the lower one's stands clear of the taller)
        c.color(RIB, 0.3); const every = Clay.quality < 1 ? 18 : 9, m = count(sw, every), q = count(sd, every);
        for (const s of [-1, 1]) { for (let i = 0; i <= m; i++) c.at(sw * (i / m - 0.5), (s * sd) / 2, 0, () => c.box(0.5, 0.7, foot, H - foot - 2, HARD)); for (let i = 1; i < q; i++) c.at((s * sw) / 2, sd * (i / q - 0.5), 0, () => c.box(0.7, 0.5, foot, H - foot - 2, HARD)); }
      });
    };
    c.color('#d9d3c8', 0.2).anchor('s', 's', 0).box(w, d, 0, foot, { bevel: 0.2, win: [3.6, wide ? 4.4 : 5.5], glass: true });
    if (wide) { c.color('#cfc8ba', 0.15).anchor('s', 's', 0).box(w - 1, d - 1, foot - 0.2, 0.5, HARD); slab(-w * 0.13, d * 0.1, w * 0.68, d * 0.66, h - 3.5, 0); slab(w * 0.2, -d * 0.12, w * 0.52, d * 0.6, h * 0.7, 1); }
    else slab(0, 0, w - 1.6, d - 1.6, h - 3.5, 0);
    if (!wide) c.color('#e8e4dc').anchor('f', 'f', 1).at(w * 0.16, 0, 0, () => c.cyl(0.22, h - 0.2, 7, { seg: 5, bevel: 0 }));
    c.anchor(0, -1, 0).at(0, -d / 2, 0, () => lobby(c, 6, '#5d6b75', 3));
    return count(h, 4);
  }, true);
}
family('stoneTower', [[17, 28, 47], [36, 28, 62], [57, 43, 75], [28, 26, 40], [46, 28, 45], [104, 60, 44]], (c, w, d, h) => {
  // the setback law in stone: each stage stands in from the one below, and only slim ones go up to a point
  const near = Clay.quality === 1, blocky = w > 90, a = h * (blocky ? 0.7 : 0.6), b = h * 0.82, slim = Math.min(w, d) - 13 < 11 && w < 34, e = Math.min(4, Math.min(w, d) * 0.12), big = w > 50;
  if (big) { c.color(TINT, 0.98).anchor('s', 's', 0).box(w, d, 0, 9.5, { bevel: 0.2, win: [3.2, 4.6] }); courted(c, w, d, 9, a, h, blocky ? [0] : [-w * 0.33, w * 0.33], blocky ? w * 0.13 : 8, d * (blocky ? 0.36 : 0.3), [3, 3.7], false); }
  else { body(c, w, d, a, 0.2); c.color(TINT, 0.92); if (near) piers(c, w, d, 4.5, a - 5.4, 5.6, { round: true, deep: 0.6 }); }
  c.color(STONE, 0.45).anchor('s', 's', 0).box(w + 0.6, d + 0.6, 0, 5, { bevel: near ? 0.15 : 0, win: [4, 5] });
  const F: 'f' = 'f', band = (x: number, tw: number, td: number, z: number) => c.at(x, 0, 0, () => c.color(STONE, 0.5).box(tw + 0.7, td + 0.7, z - 0.8, 0.9, near ? { bevel: 0.2 } : HARD));
  c.anchor(F, F, F); if (!big) band(0, w, d, a);
  for (const x of blocky ? [-0.27, 0.27] : [0]) {
    const W = blocky ? w * 0.4 : big ? w * 0.62 : w, tw = W - e * 2, td = d - e * 2, uw = W - e * 4.6, ud = d - e * 4.6;
    c.at(w * x, 0, 0, () => c.color(TINT, 0.97).box(tw, td, a, b - a, { bevel: 0.2, win: [2.8, 3.5] })); band(w * x, tw, td, b);
    c.at(w * x, 0, 0, () => {
      c.color(TINT, 0.95).box(uw, ud, b, h - b, { bevel: 0.2, win: [2.8, 3.5] });
      if (slim) { c.color('#cf9f57', 0.1).hip(uw + 0.6, ud + 0.6, h - 0.1, Math.min(uw, ud) * 0.75, Math.max(0, uw - ud)); if (near) c.color('#f0c56a').cyl(0.26, h + Math.min(uw, ud) * 0.7, 3.4, { seg: 5, bevel: 0 }); }
      else { c.color(STONE, 0.5).box(uw + 0.7, ud + 0.7, h - 0.9, 1.1, { bevel: 0.25 }); c.color(TINT, 0.85).box(uw * 0.42, ud * 0.5, h, 4, { bevel: 0.2 }); c.color('#7f9b8c', 0.1).hip(uw * 0.46, ud * 0.56, h + 3.9, 2.4, Math.max(0, uw * 0.42 - ud * 0.5)); c.at(uw * 0.34, ud * 0.2, 0, () => waterTower(c, 0, 0, h, 1.15)); }
    });
  }
  along(c, w, count(w, 55), -d / 2 - 0.3, -1, 0, () => { c.color(STONE, 0.3).box(6.5, 1, 0, 6.6, near ? { bevel: 0.15 } : HARD); if (near) c.at(0, -0.4, 0, () => door(c, 3.2, 5, '#5b4636')); });
  return count(a, 3.8);
}, true);

// ------------------------------------------------------------- working buildings
family('warehouse', [[28, 29, 6], [56, 36, 9], [104, 52, 9], [38, 31, 9]], (c, w, d, h) => {
  // a dock to every nine metres, brick piers between, and glazed lanterns along the roof
  const H = h - 1.6, m = count(w, 9), l = count(w, 19);
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, H, { bevel: 0.2 }); c.slice = false;
  c.color(TINT, 0.92); piers(c, w, d, 0, H + 0.3, w / m, { wide: 0.9, round: true, ends: true });
  c.color('#d9c8b4', 0.4).anchor('s', -1, 1).at(0, -d / 2 + 0.2, 0, () => c.box(w + 0.4, 1, H - 0.2, 0.8, SOFT));
  along(c, w, count(w, 40), -d / 2 + 0.2, -1, 1, () => c.color('#d9c8b4', 0.45).box((w / m) * 1.6, 1.06, H + 0.4, 1.2, { bevel: 0.15 }));
  along(c, w, m, -d / 2, -1, 0, (i) => { if (i % 4 === 3) { c.color('#8d5b48').box(1.6, 0.4, 0, 2.5, SOFT); return; } c.color(i % 3 ? '#4f5d66' : '#6f8790').box(4, 0.4, 0, 3.5, SOFT); if (Clay.quality === 1) c.color('#d9a441').at(0, -0.35, 0, () => c.box(4.4, 0.7, 0, 0.7, HARD)); c.color('#8a4c3c').at(0, -0.9, 0, () => c.box(4.8, 1.6, 3.8, 0.25, HARD)); });
  along(c, w, l, 0, 0, 1, () => { c.color('#c9d3d0').box(4.4, d - 9, H - 0.2, 1.3, { bevel: 0, win: [2, 1.3], glass: true }); c.color('#8fa6a8').slab([[-2.8, H + 1], [2.8, H + 1], [0, H + 2.2]], d - 8, SOFT); });
  for (let i = 0; i < l; i++) { const f = i / l - 0.5 + 0.5 / l + 0.36 / l; c.color('#c9b8a4').anchor(f * 2, i % 2 ? 0.5 : -0.4, 1).at(w * f, d * (i % 2 ? 0.25 : -0.2), 0, () => c.cyl(0.8, H - 0.2, 1.4, { seg: 8, bevel: 0.1 })); }
  return count(H, 4.2);
}, true);
family('factory', [[30, 29, 7.5], [54, 33, 9], [82, 54, 9]], (c, w, d, h) => {
  // saw teeth of north light, as many as the width takes
  const H = h - 2.2, m = count(w, 7.4), u = w / m;
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, H, { bevel: 0.2 }); c.slice = false;
  c.color(TINT, 0.92); piers(c, w, d, 0, H + 0.2, u, { wide: 0.8, round: true });
  for (let i = 0; i < m; i++) { const f = (i + 0.5) / m - 0.5; c.anchor(f * 2, 's', 1).at(w * f, 0, 0, () => { c.color('#a8b4b0').slab([[-u / 2 + 0.15, H - 0.1], [u / 2 - 0.25, H - 0.1], [u / 2 - 0.45, H + 3]], d - 0.8, SOFT); }); c.color('#5f8796').anchor(f * 2, 's', 1).at(w * f + u / 2 - 0.22, 0, 0, () => { c.rotY(-3.7); c.box(0.16, d - 3, H + 0.9, 1.7, HARD); }); }
  along(c, w, count(w, 20), -d / 2, -1, 0, () => { c.color('#4f5d66').box(4.2, 0.4, 0, 3.6, SOFT); c.color('#d8cbb4').box(5, 0.9, 3.6, 0.5, SOFT); });
  c.color('#b0533e').anchor(1, 1, 0).at(w / 2 - 3, d / 2 - 3, 0, () => { c.cyl(1.7, 0, 21, { top: 1.1, seg: 12, bevel: 0.2 }); c.color('#f3e6d0').cyl(1.36, 17, 2, { seg: 12, bevel: 0 }); });
  return count(H, 4);
}, true);
const loft = (shop: boolean) => (c: Clay, w: number, d: number, h: number) => {
  // a frame of concrete, bays filled with small panes
  const n = count(h, 4.4), m = count(w, 5.6), q = count(d, 6.2), at = (i: number, k: number) => i / k - 0.5;
  c.color('#a9c0c0').anchor('s', 's', 's').box(w - 0.7, d - 0.7, 0, h - 0.5, { bevel: 0, win: [1.9, (h - 0.5) / (n * 2)], glass: true });
  c.color(TINT, 1);
  for (const s of [-1, 1]) { for (let i = 0; i <= m; i++) { const f = at(i, m), x = w * f - Math.sign(f) * (i % m ? 0 : 0.5); c.anchor((x / w) * 2, s, 's').at(x, (s * d) / 2, 0, () => c.box(1, 0.9, 0, h - 0.4, HARD)); } for (let i = 1; i < q; i++) { const f = at(i, q); c.anchor(s, f * 2, 's').at((s * w) / 2, d * f, 0, () => c.box(0.9, 1, 0, h - 0.4, HARD)); } }
  for (let i = 1; i < n; i++) c.anchor('s', 's', i / n).box(w + 0.2, d + 0.2, (h * i) / n - 0.5, 1.1, HARD);
  c.anchor('s', 's', 1).box(w + 0.4, d + 0.4, h - 1.1, 1.6, { bevel: 0.2 });
  if (shop) shops(c, w, d + 0.9, w, 0, 3.4, 1);
  else { c.anchor('s', 's', 0).box(w + 0.3, d + 0.3, 0, 1, HARD); along(c, w, count(w, 13), -d / 2 - 0.3, -1, 0, (i) => { c.color(i % 2 ? '#5a6670' : '#7d4a3a').box(3.6, 0.4, 0, 3.4, SOFT); c.color('#8a4c3c').at(0, -1, 0, () => c.box(6.4, 2, 3.7, 0.3, SOFT)); }); }
  if (w > 48 && d > 25) c.anchor(-0.36, 0.1, 1).color(TINT, 0.95).at(-w * 0.18, d * 0.05, 0, () => { c.box(w * 0.46, d * 0.56, h + 0.4, 4.2, { bevel: 0.2, win: [2.8, 4.2] }); c.color(FELT, 0.2).box(4, 3.6, h + 4.5, 2.2, { bevel: 0.2 }); waterTower(c, w * 0.12, 0, h + 4.6, 1.1); });
  if (w > 48 && d > 25) along(c, w * 0.42, count(w, 40), d * 0.15, 0.3, 1, (i, x) => c.at(w * 0.26, 0, 0, () => c.color(i % 2 ? PLANT : FELT, 0.12).box(5, 3.4, h + 0.4, 2, { bevel: 0.2 })));
  else roofscape(c, w, d, h + 0.5, { tank: true, size: 3.8 });
  return n * 2;
};
family('loft', [[53, 33, 17], [34, 15, 23], [104, 45, 15]], loft(false));
family('loftShop', [[55, 14, 25], [13, 28, 25], [44, 27, 24]], loft(true));
family('castIron', [[27, 25, 25]], (c, w, d, h) => iron(c, w, d, h, false));
family('castIronShop', [[29, 17, 24]], (c, w, d, h) => iron(c, w, d, h, true));
function iron(c: Clay, w: number, d: number, h: number, shop: boolean) {
  const n = count(h, 4.5), m = count(w, 3.3), y = -d / 2 - 0.2;
  body(c, w, d, h, 0.15); c.color(CREAM, 0.75);
  for (let i = 0; i <= m; i++) { const f = (i / m - 0.5) * 0.975; c.anchor(f * 2, -1, 's').at(w * f, y, 0, () => c.box(0.55, 0.65, 0, h - 1, HARD)); }
  for (let i = 1; i < n; i++) c.anchor('s', -1, i / n).at(0, y, (h * i) / n, () => c.box(w + 0.15, 0.9, -0.2, 0.5, HARD));
  c.color(CREAM, 0.6).anchor('s', -1, 1).at(0, -d / 2, 0, () => { c.box(w + 0.35, 2, h - 0.55, 0.85, { bevel: 0.2 }); c.box(w + 0.05, 1.3, h - 1.35, 0.85, SOFT); });
  along(c, w, count(w, 13), -d / 2 + 0.3, -1, 1, () => c.color(CREAM, 0.6).slab([[-3, h + 0.2], [3, h + 0.2], [0, h + 1.7]], 1, SOFT));
  if (shop) shops(c, w, d + 0.6, w, 0, 3.4, 2); else along(c, w, count(w, 6.6), y - 0.1, -1, 0, (i) => { c.color('#54493f').box(5.2, 0.5, 0.3, 3.2, HARD); c.glow(true).color('#ffe2a6').at(0, -0.3, 0, () => c.box(i % 2 ? 1.6 : 4.4, 0.16, 0.6, 2.5, HARD)); c.glow(false); });
  roofscape(c, w, d, h, { heads: 2, tank: true });
  return n;
}
family('depot', [[84, 54, 10], [130, 62, 10]], (c, w, d, h) => {
  const m = count(w - 14, 7.6);
  c.color('#e9e4d8', 0.15).anchor('s', 's', 's').box(w, d, 0, h - 0.6, { bevel: 0.2 }); c.color('#4d7fa3', 0.35).anchor('s', 's', 1).box(w + 0.3, d + 0.3, h - 2.6, 1.2, HARD); c.color('#fbf7ec').box(w + 0.15, d + 0.15, h - 1, 0.9, SOFT);
  for (let i = 0; i < m; i++) { const x = -w / 2 + 3 + ((w - 14) * (i + 0.5)) / m; c.color('#58656e').anchor((x / w) * 2, -1, 0).at(x, -d / 2 - 0.05, 0, () => { c.box(4.4, 0.5, 0.8, 4, HARD); c.color('#e0a23f').at(0, -0.3, 0, () => c.box(5, 1, 0, 0.8, HARD)); }); }
  c.color('#6fa3b5').anchor(1, -1, 0).at(w / 2 - 6, -d / 2 - 0.4, 0, () => c.box(9, 1.6, 0, 6.4, { bevel: 0.12, win: [2.2, 3], glass: true }));
  for (const k of [-0.3, 0.05]) along(c, w, count(w, 26), d * k, k * 2, 1, (i) => { if (i % 2) c.color('#b9bcb8').box(4, 3, h - 0.7, 1.7, { bevel: 0.15 }); else c.color('#3f5f86').at(0, 0, h - 0.4, () => { c.rotX(12); c.box(14, 4, 0, 0.3, HARD); }); });
});
family(['workshop', 'workshopBlue'], [[25, 14, 6.5]], (c, w, d, h) => {
  const m = count(w, 8), H = h - 1; body(c, w, d, H, 0.12); c.color(TINT, 0.92).anchor('s', -1, 1).at(0, -d / 2 + 0.2, 0, () => c.box(w + 0.2, 0.7, H - 0.2, 0.9, SOFT));
  along(c, w, m, -d / 2, -1, 0, (i) => { c.color(['#6d8794', '#b5493c', '#3f8f96'][i % 3]).box(4.2, 0.36, 0, 3.4, HARD); c.color('#3f4a55').box(4.7, 0.9, 3.4, 0.6, SOFT); });
  c.color('#9fb9bd').anchor('f', 0, 1); for (let i = 0; i < m; i++) c.at(w * ((i + 0.5) / m - 0.5), 0.6, 0, () => c.box(4, 2.8, H - 0.1, 0.8, { bevel: 0.2 }));
  return 1;
});
family('stripmall', [[34, 20, 5.5], [15, 28, 6]], (c, w, d, h) => {
  const m = count(w, 7.5), u = w / m;
  c.color(TINT, 1).anchor('s', 's', 's').box(w, d, 0, h - 0.6, { bevel: 0.2 }); c.color(CREAM, 0.4).anchor('s', -1, 1).at(0, -d / 2 + 0.1, 0, () => c.box(w + 0.3, 1.2, h - 1.9, 1.9, { bevel: 0.2 }));
  along(c, w, m, -d / 2, -1, 0, () => { c.glow(true).color('#ffe2a6').at(0, -0.1, 0, () => c.box(u - 1.2, 0.3, 0.4, 2.4, HARD)); c.glow(false); c.color('#33505c').at(u * 0.2, -0.24, 0, () => c.box(0.25, 0.2, 0.3, 2.4, HARD)); });
  along(c, w, m, -d / 2 - 0.55, -1, 1, (i) => c.color(SHOPS[(i * 2) % 5][0]).box(u - 1.6, 0.4, h - 1.6, 1.1, SOFT));
  roofscape(c, w, d, h - 0.6, { size: 2.4, heads: m });
});

// ------------------------------------------------------------- schools, churches, temples
family('school', [[37, 23, 22], [55, 43, 20], [88, 49, 16], [60, 46, 11]], (c, w, d, h) => {
  // wings round a yard at the back, end pavilions, a raised middle with the way in
  const n = count(h, 4), m = w > 70 ? 2 : 1, cw = m > 1 ? w * 0.27 : w * 0.46, cd = d * 0.52, at = m > 1 ? [-w * 0.23, w * 0.23] : [0], yard = d > 30;
  const plan = (e: number) => comb(w, d, at, cw, yard ? cd : 0, e, 'back');
  c.color(TINT, 1).anchor('f', 'f', 's').prism(plan(0), 0, h, { bevel: 0.2, win: [3.4, h / n] });
  c.color('#f0e2c4', 0.4).anchor('f', 'f', 1).prism(plan(0.35), h - 1.35, 1.1, { bevel: 0.2 }); c.color('#f0e2c4', 0.45).anchor('f', 'f', 1 / n).prism(plan(0.2), h / n - 0.3, 0.45, HARD);
  for (const s of [-1, 1]) c.color(TINT, 0.95).anchor(s, -1, 's').at(s * (w / 2 - 5), -d / 2, 0, () => c.box(9, 2.4, 0, h + 0.8, { bevel: 0.15, win: [3, (h + 0.8) / n] }));
  c.color(TINT, 0.97).anchor(0, -1, 's').at(0, -d / 2 + 0.6, 0, () => { c.box(13, 5, 0, h + 1.6, { bevel: 0.15, win: [3.2, (h + 1.6) / n] }); c.color('#f0e2c4', 0.4).box(13.6, 5.6, h + 1, 0.9, { bevel: 0.2 }); });
  c.anchor(0, -1, 0).at(0, -d / 2 - 2.1, 0, () => { c.color('#f0e2c4', 0.4).box(6.4, 1.2, 0, 4.8, { bevel: 0.2 }); c.at(0, -0.6, 0, () => door(c, 2.6, 3.6, '#5e3a2e')); c.color('#d9c7a8').at(0, -1.4, 0, () => c.box(7.4, 1.8, 0, 0.5, SOFT)); });
  c.color('#f7ecd6').anchor(0, -1, 1).at(0, -d / 2 + 0.8, 0, () => { c.box(2.8, 2.8, h + 1.8, 2.8, { bevel: 0.15 }); c.color('#3f8f87').dome(1.7, h + 4.5, 2, 10, 4); });
  // the yard, painted for ball games
  if (yard) for (const x of at) c.anchor((x / w) * 2, 1, 0).at(-x, d / 2 - cd / 2, 0, () => { c.color('#6f9a7e').box(cw - 1, cd - 0.6, 0, 0.25, HARD); c.color('#c9694f').box(Math.min(cw - 5, 13), Math.min(cd - 5, 9), 0, 0.42, HARD); c.color('#f6ead2').box(0.3, Math.min(cd - 5, 9) - 0.3, 0, 0.55, HARD); });
  c.color('#fdf7ec').anchor(0.35, -1, 0).at(w * 0.175, -d / 2 - 1.8, 0, () => { c.cyl(0.14, 0, 9, { seg: 5, bevel: 0 }); c.color('#d8423c').at(1.1, 0, 7.9, () => c.box(2, 0.22, -0.65, 1.3, HARD)); });
  for (const s of [-1, 1]) c.color(FELT, 0.2).anchor(s * 0.8, 0, 1).at(s * w * 0.4, 0, 0, () => c.box(3.4, 3, h - 0.1, 2, { bevel: 0.2 }));
  return n;
}, true);
family('church', [[26, 15, 13], [34, 30, 18], [22, 34, 19], [56, 30, 23]], (c, w, d, h) => {
  // a nave between lower aisles, or lying along the street where the plot is wide; towers in keeping with the size
  const across = w > d * 1.3, nw = across ? d * 0.82 : w * 0.54, len = across ? w : d, eave = h * 0.56, low = eave * 0.62, SLATE = '#59748a', win = Math.max(2.8, h * 0.22);
  const roof = (sw: number, l: number, z: number, top: number) => { c.color(TINT, 1).slab([[-sw / 2, z - 0.1], [sw / 2, z - 0.1], [0, top - 0.5]], l, { bevel: 0.05 }); const k = (top - z) / (sw / 2 + 0.6); c.color(SLATE); for (const s of [1, -1]) c.slab([[0, top - 0.7], [s * (sw / 2 + 0.6), z - 0.75], [s * (sw / 2 + 0.6), z - 0.05], [0, top + 0.1 + k * 0]], l + 0.8, { bevel: 0.12 }); };
  c.anchor('f', 'f', 'f');
  c.with(() => { if (across) c.at(0, d * 0.05).rotZ(90); c.color(TINT, 1).box(nw, len, 0, eave, { bevel: 0, win: [win, eave] }); roof(nw, len, eave, h); });
  if (!across) { c.color(TINT, 0.97).box(w, d - 5, 0, low, { bevel: 0, win: [win, low] }); for (const s of [-1, 1]) c.color(SLATE).slab([[s * (w / 2 + 0.4), low - 0.2], [s * nw * 0.5, eave - 0.6], [s * nw * 0.5, low - 0.2]], d - 4.4, SOFT); }
  else c.with(() => { c.at(w * 0.12, 0); c.color(TINT, 1).box(nw * 0.7, d, 0, eave * 0.98, { bevel: 0 }); roof(nw * 0.7, d, eave * 0.98, h * 0.94); });
  const t = Math.max(4.6, Math.min(7.6, Math.min(w, d) * 0.2)), tall = h * 1.25, pair = !across && w > 30;
  for (const f of across ? [-0.36] : pair ? [-0.36, 0.36] : [0]) c.color(TINT, 0.92).anchor(f * 2, -1, 0).at(w * f, -d / 2 + t / 2 - 0.6, 0, () => c.rigid(() => {
    c.box(t, t, 0, tall, { bevel: 0.2 }); c.color('#f5ead3', 0.4).box(t + 0.6, t + 0.6, tall - 0.8, 0.9, { bevel: 0.2 }); c.color('#4e6f86').hip(t + 0.2, t + 0.2, tall, t * 1.9);
    c.color('#f2c65a').cyl(0.17, tall + t * 1.8, 2, { seg: 5, bevel: 0 }).box(1.2, 0.25, tall + t * 1.8 + 0.9, 0.3, HARD);
    c.color('#3b4a5a').at(0, -t / 2, tall - 5.4, () => c.slab(archShape(t * 0.3, 3.6, 5), 0.4, SOFT)); if (!pair && !across) c.at(0, -t / 2, 0, () => door(c, t * 0.44, t * 0.8, '#5e3a2e'));
  }));
  if (pair || across) { const x = across ? w * 0.12 : 0; c.anchor((x / w) * 2, -1, 0).at(x, -d / 2 - 0.05, 0, () => { door(c, 3.4, 5, '#5e3a2e'); c.color('#3f6f8c').at(0, 0, eave * 0.62 + 1.4, () => c.slab(ngon(12, 1.9), 0.5, SOFT)); }); }
  c.color('#d9c7a8').anchor(across ? 0.24 : 0, -1, 0).at(across ? w * 0.12 : 0, -d / 2 - 1.2, 0, () => c.box(pair ? 9 : 5, 2, 0, 0.6, SOFT));
});
family('temple', [[30, 25, 17], [15, 27, 18]], (c, w, d, h) => {
  const r = Math.min(w, d) * 0.25, H = h - 1;
  c.color(TINT, 1).anchor('s', 's', 's').box(w, d, 0, H, { bevel: 0.2, win: [3, H / 2] }); c.color('#f4e6c8', 0.4).anchor('s', 's', 1).box(w + 0.5, d + 0.5, H - 0.8, 1.1, { bevel: 0.2 });
  c.anchor(0, 0, 1).rigid(() => { c.color('#e9dcc2', 0.6).cyl(r + 0.3, H, 2, { seg: 20 }); c.color('#3f9d95').dome(r, H + 1.8, r, 20, 6); c.color('#f2c65a').ball(0.6, H + 2.2 + r, 8, 5); });
  for (const s of [-1, 1]) { c.color(TINT, 0.95).anchor(s, -1, 's').at(s * (w / 2 - 1.85), -d / 2 + 1.6, 0, () => c.box(4, 4, 0, h + 1.4, { bevel: 0.15 })); c.color('#3f9d95').anchor(s, -1, 1).at(s * (w / 2 - 1.85), -d / 2 + 1.6, 0, () => c.dome(1.8, h + 1.3, 1.8, 10, 4)); }
  along(c, w, w > 22 ? 3 : 1, -d / 2, -1, 0, () => door(c, 2.6, 4.6, '#7a4c3c'));
  return 1;
});

// ------------------------------------------------------------- rows of houses drawn as one footprint
type Row = 'brownstone' | 'bay' | 'rowBrick' | 'woodRow' | 'shop';
const row = (kind: Row) => (c: Clay, w: number, d: number, h: number) => {
  const m = count(w, 6.4, 2), u = w / m, n = count(h, 3.3), shade = [TINT, '#f1e6da', '#e6d3c6'];
  for (let i = 0; i < m; i++) {
    const f = (i + 0.5) / m - 0.5, x = w * f, H = h - (i % 2 ? 0.45 : 0), A = f * 2;
    c.color(shade[i % 3], 1).anchor('f', 's', 's').at(x, 0, 0, () => c.box(u, d, 0, H, { bevel: 0.12, win: [2.4, H / n] }));
    c.anchor(A, -1, 1).at(x, -d / 2, 0, () => c.color(kind === 'rowBrick' ? '#efe0c2' : '#e9d5b4', kind === 'rowBrick' ? 0.6 : 0.6).box(u - 0.1, kind === 'woodRow' ? 1.1 : 1.3, H - 1, 1.15, { bevel: 0.25 }));
    if (kind === 'bay' || kind === 'rowBrick') c.color(shade[i % 3], 0.95).anchor(A, -1, 's').at(x + u * 0.16, -d / 2 + 0.7, 0, () => c.prism(ngon(8, 1.95, Math.PI / 8), 0, H + 0.2, { bevel: 0.15, win: [1.4, 3.2] }));
    if (kind === 'shop') continue;
    const rise = kind === 'brownstone' ? 2 : 1.1, X = x - u * 0.27;
    c.anchor((X / w) * 2, -1, 0).at(X, -d / 2, 0, () => { c.color('#d9c7a8', 0.7); const k = Math.round(rise / 0.6); for (let q = 0; q < k; q++) c.at(0, -0.5 - q * 0.7, 0, () => c.box(1.8, 0.8, 0, rise * (1 - q / k), HARD)); c.at(0, -0.02, 0, () => door(c, 1.4, 2.5, ['#4b2f2a', '#2f4a45', '#7b3b30'][i % 3], rise)); });
  }
  if (kind === 'shop') shops(c, w, d, w, 0, 2.9, 0);
  for (let i = 0; i < m; i += 1) { const f = (i + 0.5) / m - 0.5; c.color('#8d7a70').anchor(f * 2, 0.2, 1).at(w * f, d * 0.1, 0, () => c.box(1.8, 1.9, h - 0.6, 1.4, SOFT)); }
  return n;
};
family('brownstone', [[18, 9, 10]], row('brownstone'));
family('bay', [[20, 9, 10.5]], row('bay'));
family('rowBrick', [[18, 8, 9.5]], row('rowBrick'));
family('woodRow', [[19, 9, 10.5]], row('woodRow'));
family(['shopRow1', 'shopRow2', 'shopRow3'], [[22, 9, 10.5]], row('shop'));
family('semi', [[14, 9, 8.8]], (c, w, d, h) => {
  // both halves of a pair, garages side by side
  body(c, w, d, h, 0.12); c.color('#7b5145').anchor('s', -1, 1).at(0, -d / 2 - 0.1, 0, () => c.with(() => { c.rotZ(90); c.slab([[-1, h - 1.9], [0.6, h - 1.9], [0.6, h + 0.35], [-0.1, h + 0.35]], w + 0.3, SOFT); }));
  for (const s of [-1, 1]) {
    c.color(CREAM).anchor(s * 0.24, -1, 0).at(s * w * 0.12, -d / 2 - 0.05, 0, () => { c.box(2.8, 0.35, 0, 2.4, SOFT); c.color('#cdbfa6'); for (const z of [0.75, 1.5]) c.at(0, -0.2, 0, () => c.box(2.5, 0.08, z, 0.1, HARD)); });
    c.color('#cbb9a0', 0.3).anchor(s, -1, 0).at(s * (w / 2 - 1.9), -d / 2 - 0.7, 0, () => { c.box(2.6, 1.5, 0, 2.35, SOFT); for (let i = 0; i < 3; i++) c.at(0, -1.2 - i * 0.7, 0, () => c.box(1.8, 0.8, 0, 2.3 * (1 - (i + 1) / 4), HARD)); c.at(0, 0.7, 0, () => door(c, 1.3, 2.2, '#5a3a30', 2.3)); c.color('#4d8a7d').box(2.5, 1.7, 4.75, 0.25, SOFT); });
  }
  c.color(PLANT).anchor(0, 0, 1).at(0, d * 0.1, 0, () => c.box(1.7, 1.7, h - 0.1, 1.2, SOFT));
});
family('gardenApts', [[52, 14, 9], [17, 8, 9]], (c, w, d, h) => {
  const m = count(w, 10.5), eave = 6.6;
  body(c, w, d, eave, 0.12); c.color('#7c6158').anchor('s', 's', 1).hip(w + 1, d + 1, eave - 0.2, h - eave + 0.4, w - Math.min(9, d));
  along(c, w, m, -d / 2 - 0.6, -1, 0, (i) => { c.color(CREAM).box(2.6, 1.5, 2.8, 0.35, SOFT); c.slab([[-1.5, 3.1], [1.5, 3.1], [0, 4.1]], 1.6, SOFT); for (const s of [-1, 1]) c.at(s, -0.5, 0, () => c.box(0.3, 0.3, 0, 2.8, HARD)); c.at(0, 0.5, 0, () => door(c, 1.3, 2.3, '#3d6a58')); c.color(LEAF).at(i % 2 ? 2.6 : -2.6, -0.3, 0, () => c.blob(0, 0, 0.6, 0.9, { seed: 4 + i, seg: 6 })); });
  along(c, w, count(w, 20), 0.6, 0, 1, () => c.color('#9a5b48').box(1.1, 1.1, h - 1.6, 2.4, SOFT));
  return 2;
});
family('infill', [[16, 18, 18]], (c, w, d, h) => infill(c, w, d, h, false));
family('infillShop', [[16, 18, 18]], (c, w, d, h) => infill(c, w, d, h, true));
function infill(c: Clay, w: number, d: number, h: number, shop: boolean) {
  const n = count(h, 3.4), H = h - 3.2, m = count(w, 8), u = w / m;
  body(c, w, d, H, 0.12); c.color(TINT, 0.95).anchor('s', 's', 1).box(w - 1.6, d - 5, H - 0.1, 3.3, { bevel: 0.12, win: [2.4, 3.2], glass: true });
  for (let i = 0; i < m; i++) { const f = (i + 0.5) / m - 0.5; c.color('#a9c6cd').anchor(f * 2, -1, 's').at(w * f, -d / 2 - 0.08, 0, () => c.box(u - 2.4, 0.5, 3.3, H - 3.9, { bevel: 0, win: [1.9, H / (n - 1)], glass: true })); for (let k = 1; k < n - 1; k++) if ((k + i) % 2) c.color(BALCONY).anchor(f * 2, -1, (k / (n - 1)) * (H / h)).at(w * f, -d / 2 - 0.9, (H * k) / (n - 1), () => c.box(3.2, 1.5, 0.05, 1.1, HARD)); }
  if (shop) shops(c, w, d, w, 0, 2.7, 3); else { c.color('#39424b').anchor('s', -1, 0).at(0, -d / 2 - 0.05, 0, () => c.box(w - 0.4, 0.45, 0, 3, HARD)); c.anchor(0, -1, 0).at(0, -d / 2 - 0.1, 0, () => lobby(c, 2.4, '#39424b', 1.8)); }
  c.color('#7fae62').anchor('s', -1, 1).at(0, -d / 2 + 1, H + 0.1, () => c.box(w - 1.4, 0.8, 0, 0.7, { bevel: 0.2 }));
  return n;
}
void rect; void parapet; export type { V3 };
