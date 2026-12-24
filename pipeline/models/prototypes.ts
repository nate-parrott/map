// Representative pieces. Buildings are nine-slice: bodies stretch to each real
// footprint while cornices, stoops, spires and water towers keep their size.
import { archShape, Clay, ngon, rect, roundRect, type V3 } from '../clay.ts';
import { type Art, screen, ticker } from './screens.ts';

export type Proto = { name: string; clay: Clay; lo: Clay };
const protos: Proto[] = [];
/** A city's own version of something takes the shared one's place. */
const put = (p: Proto) => { const i = protos.findIndex((q) => q.name === p.name); if (i < 0) protos.push(p); else protos[i] = p; };
export function building(name: string, ref: V3, build: (c: Clay, w: number, d: number, h: number) => void) {
  const make = (q: number) => { Clay.quality = q; const c = new Clay(ref); build(c, ...ref); Clay.quality = 1; return c.settle().bakeAO(48, 9); };
  put({ name, clay: make(1), lo: make(0.5) });
}
export function prop(name: string, build: (c: Clay) => void, reach = 5) {
  const make = (q: number) => { Clay.quality = q; const c = new Clay(); build(c); Clay.quality = 1; return c.bakeAO(48, reach); };
  put({ name, clay: make(1), lo: make(0.5) });
}
/** What a kind of building is modelled as at other sizes; `rows`: storeys its parts hang at. */
type Size = { proto: string; ref: V3; rows?: number; /** first of the names that share these sizes */ clan: string };
const families = new Map<string, Size[]>();
/** More sizes of buildings that exist already. A sculpt returns its storeys, if parts hang at them. Several names may share
 *  theirs. `anew`: the first size takes the place of the model there was. */
export function family(of: string | string[], sizes: V3[], build: (c: Clay, w: number, d: number, h: number) => number | void, anew = false) {
  const names = [of].flat().filter((n) => protos.some((p) => p.name === n));
  if (!names.length) return;
  const make = (proto: string, ref: V3): Size => { let rows: number | void; building(proto, ref, (c, w, d, h) => { rows = build(c, w, d, h); }); return { proto, ref, rows: rows! ?? undefined, clan: names[0] }; };
  const own = sizes.slice(anew ? 1 : 0).map((ref) => make(`${names[0]}-${ref.join('x')}`, ref));
  for (const n of names) families.set(n, [anew ? make(n, sizes[0]) : { proto: n, ref: protos.find((p) => p.name === n)!.clay.size!, clan: names[0] }, ...own]);
}
/** The model of this kind that a building w × d × h has to be stretched least to wear, and its windows: of a size with
 *  the real ones however long the wall, unless a sculpt's parts hang at storeys of their own. */
export function sized(kind: string, w: number, d: number, h: number, known?: { rows?: number; cols?: number } | null) {
  let best: Size | undefined, least = Infinity;
  for (const s of families.get(kind) ?? []) { const off = strain(s, w, d, h); if (off < least) { least = off; best = s; } }
  const proto = best?.proto ?? kind, own = proto === kind ? known : null, glass = /^(glass|condo)Tower/.test(kind), pane = glass ? 3.4 : h > 30 ? 3.2 : 2.8, fit = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(x)));
  return { proto, rows: best?.rows ?? own?.rows ?? fit(h / (glass ? 4 : 3.7), 1, 90), cols: own?.cols ?? fit(w / pane, 2, 60), colsD: fit(d / Math.max(3, pane), 2, 60) };
}
export const familySizes = (kind: string) => families.get(kind);
const strain = (s: Size, w: number, d: number, h: number) => Math.abs(Math.log(w / s.ref[0])) + 0.55 * Math.abs(Math.log(d / s.ref[1])) + 0.7 * Math.abs(Math.log(h / s.ref[2]));
type Worn = { proto: number; w: number; d: number; h: number; rows: number };
let wardrobe: Map<number, { sizes: Size[]; at: number }> | undefined;
/** Every model in a square of a tile is a draw of its own. So buildings of one kind that stand together settle for as few
 *  sizes as they can without showing it: `ease` is how much further from its own size a building 25 m long may be modelled. */
export function share<T extends Worn>(all: T[], ease: number): T[] {
  if (!wardrobe) { wardrobe = new Map(); for (const [name, sizes] of families) sizes.forEach((s, at) => { const i = protoIndex[s.proto]; if (!wardrobe!.has(i) || s.proto === name) wardrobe!.set(i, { sizes, at }); }); }
  const kinds = new Map<string, T[]>(), out: T[] = [];
  for (const i of all) { const k = wardrobe.get(i.proto)?.sizes[0].clan; if (!k) out.push(i); else { const g = kinds.get(k); if (g) g.push(i); else kinds.set(k, [i]); } }
  for (const group of kinds.values()) {
    // (kinds that share their sizes are told apart by the model of their own, which none of the others may wear)
    // From some way off the likes of them, which differ by an awning, may.
    const { sizes } = wardrobe.get(group[0].proto)!, alike = ease > 0.95, own = new Map(group.map((i) => [i, alike ? sizes : wardrobe!.get(i.proto)!.sizes]));
    const may = group.map((i) => { const off = own.get(i)!.map((s) => strain(s, i.w, i.d, i.h)), most = Math.min(...off) + ease * Math.max(0.25, Math.min(1.6, 25 / Math.max(i.w, i.d, i.h / 2))); return off.map((o, k) => (o <= most ? o : Infinity)); });
    const left = new Set(group.keys());
    while (left.size) {
      let best = -1, score = 0;
      for (let k = 0; k < sizes.length; k++) {
        if (k === 0 && new Set([...left].map((g) => own.get(group[g]))).size > 1) continue;
        let n = 0; for (const g of left) if (may[g][k] < Infinity) n++;
        const v = n / (1 + (n * weight(sizes[k].proto)) / 2500);
        if (v > score) { score = v; best = k; }
      }
      if (best < 0) { for (const g of left) out.push(group[g]); break; }
      for (const g of [...left]) if (may[g][best] < Infinity) {
        left.delete(g);
        const i = group[g], s = own.get(i)![best], was = wardrobe.get(i.proto)!, before = was.sizes[was.at], proto = protoIndex[s.proto];
        out.push(proto === i.proto ? i : { ...i, proto, rows: s.rows ?? (before.rows ? Math.max(1, Math.round(i.h / 3.7)) : i.rows) });
      }
    }
  }
  return out;
}
const heft = new Map<string, number>(), weight = (name: string) => heft.get(name) ?? (heft.set(name, protos[protoIndex[name]].lo.pack().indices.length / 3), heft.get(name)!);
export const TINT = '#ffffff';
export const body = (c: Clay, w: number, d: number, h: number, bevel = 0.4, glass = false) => {
  c.color(TINT, 1).anchor('s', 's', 's');
  c.slice = true;
  c.box(w, d, 0, h, { bevel, glass });
  c.slice = false;
};
export const waterTower = (c: Clay, x: number, y: number, z: number, s = 1) => c.rigid(() => c.at(x, y, z, () => {
  c.scale(s);
  c.color('#6b4a38');
  if (Clay.quality < 1) c.cyl(0.9, 0, 1.6, { seg: 4, bevel: 0 });
  else for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) c.at(a, b, 0, () => c.cyl(0.16, 0, 1.6, { seg: 4, bevel: 0 }));
  c.color('#b07a4e').cyl(1.35, 1.4, 2.4, { seg: 14, bevel: 0.2 });
  c.color('#7a5540').cone(1.5, 3.7, 1.2, 14);
}));
export const parapet = (c: Clay, w: number, d: number, h: number, color: string, tint = 0.0, z = 1) => {
  // thin rim that reads as a flat roof with an edge
  c.anchor('s', 's', z).color(color, tint);
  const t = 0.55;
  c.at(0, -d / 2 + t / 2, 0, () => c.box(w + 0.3, t + 0.2, h - 0.3, 0.95, { bevel: 0.2 }));
  c.at(0, d / 2 - t / 2, 0, () => c.box(w + 0.3, t + 0.2, h - 0.3, 0.95, { bevel: 0.2 }));
  c.at(-w / 2 + t / 2, 0, 0, () => c.box(t + 0.2, d + 0.3, h - 0.3, 0.95, { bevel: 0.2 }));
  c.at(w / 2 - t / 2, 0, 0, () => c.box(t + 0.2, d + 0.3, h - 0.3, 0.95, { bevel: 0.2 }));
};

building('brownstone', [7, 12, 11], (c, w, d, h) => {
  // three storeys over a garden floor: a high stoop between its cheeks, a hooded door, a bracketed cornice
  const near = Clay.quality === 1, X = -w * 0.24, rise = 2.2;
  body(c, w, d, h, 0.2);
  c.color('#e9d5b4', 0.75).anchor('s', -1, 1).at(0, -d / 2, 0, () => { c.box(w + 0.35, 1.7, h - 0.75, 0.85, { bevel: 0.2 }); c.box(w + 0.05, 0.9, h - 1.5, 0.8, { bevel: 0 }); });
  if (near) { c.color('#d9c09a', 0.75).anchor('f', -1, 1); for (let i = 0; i < 4; i++) c.at(w * (i / 3 - 0.5) * 0.9, -d / 2 - 0.62, 0, () => c.box(0.34, 0.5, h - 1.6, 0.95, { bevel: 0 })); }
  c.color('#e6d3b8', 0.6).anchor('s', -1, 0).at(0, -d / 2, 0, () => { c.box(w + 0.02, 0.4, 0, 0.5, { bevel: 0 }); if (near) c.box(w + 0.02, 0.5, rise + 0.1, 0.3, { bevel: 0 }); });
  c.color('#d9c7a8', 0.8).anchor(-1, -1, 0).at(X, -d / 2, 0, () => {
    for (let i = 0; i < (near ? 4 : 2); i++) c.at(0, -0.6 - i * (near ? 0.65 : 1.2), 0, () => c.box(1.7, near ? 0.75 : 1.3, 0, rise * (1 - i / (near ? 4 : 2)), { bevel: 0 }));
    if (near) for (const s of [-1, 1]) c.at(s * 1, 0, 0, () => c.with(() => { c.rotZ(90); c.slab([[-0.2, 0], [-0.2, rise + 0.75], [-0.75, rise + 0.75], [-3, 0.95], [-3, 0]], 0.3, { bevel: 0 }); }));
  });
  c.color('#4b2f2a').anchor(-1, -1, 0).at(X, -d / 2 - 0.02, rise, () => c.slab(archShape(1.4, 2.6, 6), 0.5, { bevel: 0.06 }));
  if (near) c.color('#e6d3b8', 0.6).anchor(-1, -1, 0).at(X, -d / 2 - 0.2, 0, () => { for (const s of [-1, 1]) c.at(s * 0.92, 0, 0, () => c.box(0.34, 0.45, rise, 2.75, { bevel: 0 })); c.at(0, -0.15, 0, () => c.box(2.5, 0.85, rise + 2.75, 0.4, { bevel: 0.1 })); });
  c.color('#b9a58c', 0.3).anchor(1, 1, 1).at(w * 0.34, d * 0.36, 0, () => c.box(0.9, 1.8, h - 0.2, 1.9, { bevel: 0.15 }));
  c.color('#8d7a70').anchor(0, 0, 1).at(0.4, 0.5, 0, () => c.box(1.9, 2.3, h - 0.2, 1.5, { bevel: 0.2 }));
  if (near) { c.color('#3d3b40').anchor(1, -1, 0).at(w * 0.2, -d / 2 - 1.7, 0, () => { c.box(w * 0.5, 0.1, 0.85, 0.14, { bevel: 0 }); for (const x of [-1, 0, 1]) c.at(x * w * 0.23, 0, 0, () => c.box(0.12, 0.12, 0, 1, { bevel: 0 })); }); c.color('#6fa257').at(w * 0.24, -d / 2 - 0.9, 0, () => c.blob(0, 0, 0.5, 0.65, { seed: 3, seg: 6 })); }
});

building('bay', [7.5, 13, 10.5], (c, w, d, h) => {
  // Park Slope's round-bayed limestone row
  const near = Clay.quality === 1, x0 = w * 0.16, y0 = -d / 2 + 0.95, X = -w * 0.3, rise = 1.7;
  body(c, w, d, h, 0.2);
  c.color(TINT, 0.95).anchor(0, -1, 's').at(x0, y0, 0, () => c.prism(ngon(8, 2.2, Math.PI / 8), 0, h + 0.2, { bevel: 0.2, win: [1.5, 3.2] }));
  // a belt round each floor, following the bay
  c.color('#ead9bd', 0.7); for (const i of near ? [1, 2] : []) { c.anchor(0, -1, i / 3).at(x0, y0, 0, () => c.prism(ngon(8, 2.36, Math.PI / 8), (h * i) / 3 - 0.35, 0.36, { bevel: 0 })); c.anchor('s', -1, i / 3).at(0, -d / 2, 0, () => c.box(w + 0.02, 0.3, (h * i) / 3 - 0.35, 0.36, { bevel: 0 })); }
  c.anchor('s', -1, 1).at(0, -d / 2, 0, () => c.box(w + 0.35, 1.2, h - 1.0, 1.15, { bevel: 0.25 })); c.anchor(0, -1, 1).at(x0, y0, 0, () => c.prism(ngon(8, 2.6, Math.PI / 8), h - 1, 1.15, { bevel: 0.25 }));
  c.color('#7d5a4e', 0.2).anchor(0, -1, 1).at(x0, y0, 0, () => c.cone(2.3, h + 0.1, 1.7, 10, 0.1));
  c.color('#d9c7a8', 0.85).anchor(-1, -1, 0).at(X, -d / 2, 0, () => {
    for (let i = 0; i < (near ? 3 : 2); i++) c.at(0, -0.6 - i * (near ? 0.7 : 1.1), 0, () => c.box(1.6, near ? 0.8 : 1.2, 0, rise * (1 - i / (near ? 3 : 2)), { bevel: 0 }));
    if (near) c.at(-0.9, 0, 0, () => c.with(() => { c.rotZ(90); c.slab([[-0.2, 0], [-0.2, rise + 0.7], [-0.75, rise + 0.7], [-2.5, 0.9], [-2.5, 0]], 0.3, { bevel: 0 }); }));
    if (near) { for (const s of [-1, 1]) c.at(s * 0.88, -0.1, 0, () => c.box(0.3, 0.6, rise, 2.7, { bevel: 0 })); c.at(0, -0.2, 0, () => c.box(2.3, 0.9, rise + 2.7, 0.4, { bevel: 0.1 })); }
  });
  c.color('#5b3a2f').anchor(-1, -1, 0).at(X, -d / 2 - 0.02, rise, () => c.slab(archShape(1.3, 2.6, 6), 0.5, { bevel: 0.06 }));
  c.color('#b9a58c', 0.3).anchor(-1, 1, 1).at(-w * 0.34, d * 0.36, 0, () => c.box(0.9, 1.7, h - 0.2, 1.8, { bevel: 0.15 }));
  c.color('#8d7a70').anchor(0, 0, 1).at(0.5, 0.8, 0, () => c.box(1.8, 2, h - 0.2, 1.4, { bevel: 0.2 }));
});

for (const [name, roof] of [['houseRed', '#c2543d'], ['houseBlue', '#5d7f96'], ['houseBrown', '#8c5f46']] as const)
  building(name, [8, 10, 9], (c, w, d, h) => {
    // the wooden house of the outer boroughs: gable to the street, a porch across the front, a dormer in the side
    const eave = 5.4, near = Clay.quality === 1, y = -d / 2, k = (h - eave) / (w / 2 + 0.7);
    c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, eave + 0.2, { bevel: 0 }); c.slice = false;
    c.color(TINT, 1).anchor('s', 's', 1).slab([[-w / 2, eave], [w / 2, eave], [0, h - 0.5]], d, { bevel: 0 });
    c.color(roof);
    for (const s of [1, -1]) c.slab([[0, h - 0.15], [s * (w / 2 + 0.7), eave - 0.5], [s * (w / 2 + 0.7), eave + 0.2], [0, h + 0.6]], d + 1, { bevel: 0.12 });
    c.color('#fff4df', 0.15);
    if (near) {
      // boards along the gable, and a window under its point
      for (const s of [1, -1]) c.anchor('s', -1, 1).at(0, y - 0.47, 0, () => c.slab([[0, h + 0.05], [s * (w / 2 + 0.7), eave - 0.42], [s * (w / 2 + 0.7), eave - 0.02], [0, h + 0.45]], 0.14, { bevel: 0 }));
      c.anchor(0, -1, 1).at(0, y - 0.03, 0, () => { c.box(1.7, 0.16, eave + 0.45, 1.5, { bevel: 0 }); c.color('#35505f').at(0, -0.06, 0, () => c.box(1.2, 0.16, eave + 0.65, 1.1, { bevel: 0 })); });
      c.anchor(1, 1, 1).at(w * 0.27, d * 0.1, 0, () => { const z = h - k * w * 0.27 - 0.9; c.color(TINT, 0.9).box(2.2, 1.9, z - 0.6, 1.9, { bevel: 0 }); c.color('#35505f').at(1.1, 0, 0, () => c.box(0.14, 1.1, z + 0.1, 0.95, { bevel: 0 })); c.color(roof).with(() => { c.rotZ(90); c.slab([[-1.25, z + 1.2], [1.25, z + 1.2], [0, z + 2.2]], 2.7, { bevel: 0.08 }); }); });
    }
    c.color('#9a5b48').anchor('f', 1, 1).at(-w * 0.2, d * 0.22, 0, () => c.box(1, 1, h - 2.4, 3.1, { bevel: 0.15 }));
    c.color('#fff4df', 0.2).anchor('s', -1, 0).at(0, y - 0.9, 0, () => { c.box(w - 0.4, 1.9, 0, 0.6, { bevel: 0 }); if (near) for (const f of [-0.5, -0.17, 0.17, 0.5]) c.at((w - 0.9) * f, -0.75, 0, () => c.box(0.26, 0.26, 0.6, 2.2, { bevel: 0 })); else c.at(0, -0.75, 0, () => c.box(w - 0.6, 0.16, 0.6, 0.8, { bevel: 0 })); });
    c.color(roof).anchor('s', -1, 0).at(0, y - 0.95, 0, () => c.with(() => { c.rotZ(90); c.slab([[-1.25, 2.7], [1, 2.7], [1, 3.6], [-1.25, 3]], w + 0.1, { bevel: 0.08 }); }));
    c.color('#6d3f31').anchor(0, -1, 0).at(-0.1, y, 0.6, () => c.slab(rect(1.3, 2.1).map(([x, z]) => [x, z + 1.05]), 0.3, { bevel: 0 }));
    c.color('#d9c7a8').at(-0.1, y - 2.15, 0, () => c.box(1.7, 0.7, 0, 0.35, { bevel: 0 }));
  });

building('lowrise', [14, 13, 14], (c, w, d, h) => {
  body(c, w, d, h);
  parapet(c, w, d, h, '#efe0c2', 0.5);
  c.color('#f0dfc2', 0.5).anchor('s', -1, 0).at(0, -d / 2, 0, () => c.box(w + 0.35, 0.8, 2.7, 0.6, { bevel: 0.15 }));
  c.color('#a08d80').anchor('s', 1, 1).at(-w * 0.25, d * 0.2, 0, () => c.box(3, 3, h - 0.1, 2, { bevel: 0.3 }));
  c.anchor('s', 0, 1); waterTower(c, w * 0.24, 0.5, h, 0.85);
  c.color('#c9493b').anchor(0, -1, 0).at(0, -d / 2 - 0.7, 0, () => c.slab([[-1.7, 2.2], [1.7, 2.2], [1.5, 3.1], [-1.5, 3.1]], 1.6, { bevel: 0.15 }));
  c.color('#553a30').anchor(0, -1, 0).at(0, -d / 2, 0, () => c.slab(archShape(1.8, 2.6, 6), 0.4, { bevel: 0.1 }));
});

building('shop', [9, 14, 11], (c, w, d, h) => {
  body(c, w, d, h);
  c.color('#e8d8ba', 0.5).anchor('s', -1, 1).at(0, -d / 2, 0, () => c.box(w + 0.6, 1.1, h - 1.0, 1.2, { bevel: 0.3 }));
  c.color('#fff7e6', 0.1).anchor('s', -1, 0).at(0, -d / 2 - 0.05, 0, () => c.box(w - 0.4, 0.6, 0, 3.1, { bevel: 0.1 }));
  c.color('#2f4a55').anchor('s', -1, 0).at(0, -d / 2 - 0.4, 0, () => c.box(w - 1.6, 0.2, 0.6, 1.9, { bevel: 0.05 }));
  c.color('#2f9c8f', 0).anchor('s', -1, 0).at(0, -d / 2 - 1.1, 0, () => c.with(() => { c.at(0, 0, 3.0).rotX(18); c.box(w + 0.1, 2.0, 0, 0.5, { bevel: 0.2 }); }));
  c.color('#a08d80').anchor(0, 1, 1).at(0, d * 0.2, 0, () => c.box(2.6, 2.6, h - 0.1, 1.5, { bevel: 0.3 }));
});

// ---- the same buildings on a shopping street: a lit shopfront, a sign and an awning at street level
export const storefront = (c: Clay, w: number, d: number, awning: string, sign: string, o: { h: number; tall?: boolean }) => {
  const h = o.h;
  c.color('#4a3f3c').anchor('s', -1, 0).at(0, -d / 2 - 0.05, 0, () => c.box(w + 0.1, 0.5, 0, h + 1.2, { bevel: 0.08 }));
  c.glow(true).color('#ffe2a6').anchor('s', -1, 0).at(0, -d / 2 - 0.32, 0, () => c.box(w - 1.3, 0.2, 0.6, h - 1.2, { bevel: 0.05 })); c.glow(false);
  c.color('#4a3f3c').anchor('f', -1, 0); for (const x of [-0.17, 0.17]) c.at(w * x, -d / 2 - 0.4, 0, () => c.box(0.28, 0.2, 0.5, h - 1.0, { bevel: 0.04 }));
  c.color(sign).anchor('s', -1, 0).at(0, -d / 2 - 0.35, 0, () => c.box(w - 0.3, 0.5, h, 1.15, { bevel: 0.12 }));
  c.glow(true).color('#fff6dc').anchor('f', -1, 0).at(0, -d / 2 - 0.62, 0, () => c.box(w * 0.5, 0.12, h + 0.38, 0.4, { bevel: 0.03 })); c.glow(false);
  c.color(awning).anchor('s', -1, 0).at(0, -d / 2 - 1.2, 0, () => { c.with(() => { c.at(0, 0, h - 0.35).rotX(22); c.box(w - 0.2, 2.0, 0, 0.4, { bevel: 0.14 }); }); c.at(0, -0.92, 0, () => c.box(w - 0.2, 0.22, h - 1.25, 0.6, { bevel: 0.07 })); });
};
const TRADES = [['#c9443a', '#f2e6cf'], ['#2f7f6b', '#f3c25a'], ['#3a5f9a', '#f7efe0'], ['#e0913a', '#3f4a55']] as const;
TRADES.slice(0, 3).forEach(([awning, sign], i) => {
  building(`shopRow${i + 1}`, [7, 12, 11], (c, w, d, h) => {
    body(c, w, d, h); storefront(c, w, d, awning, sign, { h: 2.9 });
    c.color('#e9d5b4', 0.75).anchor('s', -1, 1).at(0, -d / 2, 0, () => c.box(w + 0.6, 1.3, h - 1.2, 1.3, { bevel: 0.33 }));
    c.color('#8d7a70').anchor(0, 0, 1).at(0.4, 0.5, 0, () => c.box(2, 2.4, h - 0.2, 1.2, { bevel: 0.25 }));
  });
  const [awning2, sign2] = TRADES[(i + 1) % 4];
  building(`shopBrick${i + 1}`, [14, 13, 14], (c, w, d, h) => {
    body(c, w, d, h); parapet(c, w, d, h, '#efe0c2', 0.5); storefront(c, w, d, awning2, sign2, { h: 3.2 });
    c.color('#a08d80').anchor('s', 1, 1).at(-w * 0.25, d * 0.2, 0, () => c.box(3, 3, h - 0.1, 2, { bevel: 0.3 }));
    if (i === 1) { c.anchor('s', 0, 1); waterTower(c, w * 0.24, 0.5, h, 0.85); }
  });
});
TRADES.slice(2).forEach(([awning, sign], i) => building(`shopMid${i + 1}`, [17, 16, 24], (c, w, d, h) => {
  body(c, w, d, h, 0.45); storefront(c, w, d, awning, sign, { h: 3.6 });
  c.color('#efe0c4', 0.6).anchor('s', 's', 1).box(w + 0.6, d + 0.6, h - 1.1, 1.35, { bevel: 0.35 });
  c.color(TINT, 0.9).anchor('s', 's', 1).box(w - 4.5, d - 4.5, h - 0.2, 3.4, { bevel: 0.35 });
  c.anchor('s', 0, 1); waterTower(c, w * 0.2, 0, h + 3.1, 0.95);
}));

building('midrise', [17, 16, 24], (c, w, d, h) => {
  body(c, w, d, h, 0.45);
  c.color('#efe0c4', 0.6).anchor('s', 's', 1).box(w + 0.6, d + 0.6, h - 1.1, 1.35, { bevel: 0.35 });
  c.color(TINT, 0.9).anchor('s', 's', 1).box(w - 4.5, d - 4.5, h - 0.2, 3.4, { bevel: 0.35 });
  c.color('#d8c3a3', 0.5).anchor('s', 's', 0).box(w + 0.6, d + 0.6, 0, 3.2, { bevel: 0.3 });
  c.anchor('s', 0, 1); waterTower(c, w * 0.2, 0, h + 3.1, 0.95);
  c.color('#8e7f76').anchor('s', 0, 1).at(-w * 0.2, 0, 0, () => c.box(3, 3, h + 3, 1.6, { bevel: 0.3 }));
});

building('stoneTower', [16, 16, 34], (c, w, d, h) => {
  body(c, w, d, h - 8, 0.4);
  c.color(TINT, 0.95).anchor('s', 's', 1);
  c.box(w - 3, d - 3, h - 9, 4.8, { bevel: 0.4, win: [2.0, 2.2] });
  c.box(w - 6, d - 6, h - 5, 4.2, { bevel: 0.4, win: [2.0, 2.2] });
  c.color('#cf9f57', 0.1).anchor('s', 's', 1).hip(w - 6.6, d - 6.6, h - 0.9, 4.2);
  c.color('#f0c56a').anchor(0, 0, 1).cyl(0.28, h + 2.6, 4, { seg: 6, bevel: 0.1 });
  c.color('#e2cfae', 0.5).anchor('s', 's', 1).box(w + 0.5, d + 0.5, h - 9, 0.9, { bevel: 0.3 });
});

building('glassTower', [16, 16, 36], (c, w, d, h) => {
  body(c, w, d, h, 0.8, true);
  c.color('#e6f1f0', 0.3).anchor('s', 's', 1).box(w - 4, d - 4, h - 0.2, 1.8, { bevel: 0.4 });
  c.color('#d9d3c8', 0.2).anchor('s', 's', 0).box(w + 0.8, d + 0.8, 0, 2.2, { bevel: 0.3 });
  c.color('#e8e4dc').anchor(0, 0, 1).at(w * 0.16, 0, 0, () => c.cyl(0.22, h + 1.2, 5, { seg: 6, bevel: 0.1 }));
});

building('slabTower', [22, 13, 28], (c, w, d, h) => {
  // NYCHA-ish / postwar slab
  body(c, w, d, h, 0.4);
  parapet(c, w, d, h, '#e8d6b8', 0.6);
  c.color('#9a877a').anchor(0, 0, 1).box(5, 4.5, h - 0.1, 2.6, { bevel: 0.35 });
  c.anchor('s', 0, 1); waterTower(c, -w * 0.28, 0, h, 0.9);
});

// ---- Times Square: ordinary towers and theatres that wear lit signs on every side.
// Signs take their share of a wall, so they grow with it.
type Sign = [x: number, z: number, w: number, h: number, art: Art];
const signs = (c: Clay, w: number, d: number, h: number, front: Sign[], side: Sign[], band = 0) => {
  const wall = (len: number, list: Sign[]) => {
    for (const [x, z, sw, sh, art] of list) c.at(len * x, 0, 0, () => screen(c, len * sw, h * z, h * sh, art, 0.3));
    if (band) ticker(c, len * 1.01, h * band, h * 0.045, 0.3);
  };
  c.anchor('f', -1, 'f').at(0, -d / 2, 0, () => wall(w, front));
  c.anchor('f', 1, 'f').at(0, d / 2, 0, () => { c.rotZ(180); wall(w, front); });
  for (const s of [-1, 1]) c.anchor(s, 'f', 'f').at((s * w) / 2, 0, 0, () => { c.rotZ(90 * s); wall(d, s > 0 ? side : side.map(([x, z, sw, sh, art]) => [-x, z, sw, sh, art] as Sign)); });
};
const TOWER_SIGNS: [Sign[], Sign[]][] = [
  [[[-0.02, 0.13, 0.86, 0.2, 'sun'], [-0.2, 0.38, 0.46, 0.3, 'shades'], [0.27, 0.38, 0.34, 0.2, 'headline']], [[0.02, 0.13, 0.84, 0.22, 'wave'], [-0.22, 0.4, 0.42, 0.26, 'bottle'], [0.26, 0.4, 0.4, 0.17, 'star']]],
  [[[0.2, 0.13, 0.5, 0.34, 'heart'], [-0.27, 0.13, 0.34, 0.5, 'bottle'], [0.2, 0.52, 0.48, 0.15, 'headline']], [[0, 0.13, 0.88, 0.19, 'tiles'], [0.18, 0.37, 0.5, 0.28, 'sun'], [-0.28, 0.37, 0.32, 0.18, 'slice']]],
  [[[0, 0.13, 0.88, 0.24, 'wave'], [0.23, 0.41, 0.4, 0.22, 'slice'], [-0.22, 0.41, 0.4, 0.3, 'star']], [[-0.22, 0.13, 0.42, 0.36, 'shades'], [0.25, 0.13, 0.42, 0.2, 'heart'], [0.25, 0.37, 0.42, 0.22, 'headline']]],
];
TOWER_SIGNS.forEach(([front, side], i) => building(`signTower${i + 1}`, [20, 20, 36], (c, w, d, h) => {
  body(c, w, d, h, 0.6, i !== 1);
  c.color('#e9ddc8', 0.4).anchor('s', 's', 1).box(w - 4, d - 4, h - 0.2, 2.4, { bevel: 0.4 });
  c.color('#3a3d4b').anchor('s', 's', 0).box(w + 0.7, d + 0.7, 0, 3.0, { bevel: 0.2 });
  c.glow(true).color('#ffe2a6').anchor('s', -1, 0).at(0, -d / 2 - 0.45, 0, () => c.box(w - 2, 0.25, 0.6, 1.7, { bevel: 0 })); c.glow(false);
  signs(c, w, d, h, front, side, 0.068);
}));
/** A billboard on legs up on the roof, lit on both faces. */
const roofSign = (c: Clay, h: number, w: number, tall: number, a: Art, b: Art) => {
  c.color('#4a4d5c'); for (const x of [-0.38, 0, 0.38]) c.at(w * x, 0, 0, () => c.box(0.45, 0.45, h - 0.2, tall * 0.5 + 1.6, { bevel: 0 }));
  for (const side of [0, 180]) c.with(() => { c.rotZ(side); c.at(0, -0.3, 0, () => screen(c, w, h + 1.5, tall, side ? b : a, 0.25)); });
};
// whole-block buildings: rows of signs rather than one stretched thin
const BLOCK_SIGNS: [Sign[], Sign[], [Art, Art, Art, Art]][] = [
  [[[-0.3, 0.14, 0.32, 0.3, 'sun'], [0.03, 0.14, 0.28, 0.5, 'bottle'], [0.33, 0.14, 0.28, 0.3, 'tiles'], [-0.3, 0.5, 0.32, 0.22, 'headline'], [0.33, 0.5, 0.28, 0.3, 'star']],
    [[-0.38, 0.14, 0.2, 0.4, 'heart'], [-0.13, 0.14, 0.26, 0.27, 'wave'], [0.15, 0.14, 0.24, 0.42, 'shades'], [0.39, 0.14, 0.18, 0.3, 'slice'], [-0.13, 0.47, 0.26, 0.2, 'star']], ['wave', 'sun', 'slice', 'heart']],
  [[[-0.28, 0.14, 0.38, 0.42, 'wave'], [0.07, 0.14, 0.26, 0.27, 'shades'], [0.35, 0.14, 0.24, 0.48, 'heart'], [0.07, 0.47, 0.26, 0.22, 'headline']],
    [[-0.36, 0.14, 0.24, 0.3, 'tiles'], [-0.09, 0.14, 0.24, 0.46, 'star'], [0.17, 0.14, 0.22, 0.28, 'curtain'], [0.39, 0.14, 0.18, 0.44, 'bottle'], [-0.36, 0.5, 0.24, 0.2, 'sun']], ['shades', 'headline', 'tiles', 'wave']],
];
BLOCK_SIGNS.forEach(([front, side, [p, q, r, u]], i) => building(`signBlock${i + 1}`, [48, 60, 42], (c, w, d, h) => {
  body(c, w, d, h, 0.6, i === 1); parapet(c, w, d, h, '#e9ddc8', 0.5);
  c.color('#a08d80').anchor('s', 's', 1).at(0, d * 0.12, 0, () => c.box(w - 22, d - 34, h - 0.2, 4, { bevel: 0.5 }));
  c.color('#3a3d4b').anchor('s', 's', 0).box(w + 0.7, d + 0.7, 0, 3.6, { bevel: 0.2 });
  c.glow(true).color('#ffe2a6').anchor('s', -1, 0).at(0, -d / 2 - 0.45, 0, () => c.box(w - 2, 0.25, 0.6, 2.1, { bevel: 0 })); c.glow(false);
  signs(c, w, d, h, front, side, 0.07);
  for (const s of [-1, 1]) c.anchor(s, -1, 1).at(s * (w / 2 - 10), -d / 2 + 2.5, 0, () => roofSign(c, h, 15, 8, s > 0 ? p : q, r));
  for (const s of [-1, 1]) c.anchor(s, 0, 1).at(s * (w / 2 - 2.5), 6, 0, () => { c.rotZ(90 * s); roofSign(c, h, 17, 9, s > 0 ? u : r, p); });
}));
const LOW_SIGNS: [Sign[], Sign[]][] = [
  [[[-0.2, 0.36, 0.5, 0.52, 'curtain'], [0.28, 0.36, 0.34, 0.72, 'star']], [[0, 0.36, 0.8, 0.5, 'headline']]],
  [[[0, 0.34, 0.9, 0.66, 'tiles']], [[-0.2, 0.36, 0.44, 0.5, 'slice'], [0.26, 0.36, 0.38, 0.5, 'heart']]],
];
LOW_SIGNS.forEach(([front, side], i) => building(`signLow${i + 1}`, [18, 18, 16], (c, w, d, h) => {
  body(c, w, d, h, 0.4); parapet(c, w, d, h, '#efe0c2', 0.5);
  c.color('#a08d80').anchor('s', 1, 1).at(-w * 0.2, d * 0.2, 0, () => c.box(3, 3, h - 0.1, 2, { bevel: 0.3 }));
  c.color('#3a3d4b').anchor('s', -1, 0).at(0, -d / 2 - 0.1, 0, () => c.box(w + 0.1, 0.6, 0, 3.6, { bevel: 0.08 }));
  c.glow(true).color('#ffe2a6').at(0, -d / 2 - 0.5, 0, () => c.box(w - 2, 0.25, 0.6, 2.2, { bevel: 0 })); c.glow(false);
  c.anchor(0, -1, 1).at(0, -d / 2 + 2, 0, () => roofSign(c, h, 12, 6.5, i ? 'shades' : 'wave', i ? 'star' : 'tiles')); c.anchor('s', -1, 0);
  // marquee
  c.color('#c9342e').at(0, -d / 2 - 1.4, 0, () => c.box(w * 0.6, 2.6, 3.3, 1.3, { bevel: 0.1 })); c.glow(true).color('#fff3d6').at(0, -d / 2 - 2.8, 0, () => c.box(w * 0.54, 0.2, 3.6, 0.7, { bevel: 0 })); c.glow(false);
  signs(c, w, d, h, front, side);
}));

building('warehouse', [22, 17, 9], (c, w, d, h) => {
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, h - 1.6, { bevel: 0.35 }); c.slice = false;
  parapet(c, w, d, h - 1.6, '#d9c8b4', 0.4);
  c.color('#8fa6a8').anchor('s', 's', 1).with(() => { c.at(0, 0, 0).rotZ(90); c.slab([[-2.4, h - 1.8], [2.4, h - 1.8], [0, h + 0.6]], 13, { bevel: 0.2 }); });
  c.color('#4f5d66').anchor('s', -1, 0);
  for (const x of [-0.28, 0.28]) c.at(w * x, -d / 2, 0, () => c.box(3.6, 0.4, 0, 3.2, { bevel: 0.1 }));
  c.color('#c9b8a4').anchor('s', 's', 1);
  for (const [x, y] of [[-0.36, 0.32], [0.36, -0.32]]) c.at(w * x, d * y, 0, () => c.cyl(0.8, h - 1.8, 1.4, { seg: 10 }));
});

building('factory', [22, 17, 9], (c, w, d, h) => {
  c.color(TINT, 1).anchor('s', 's', 's'); c.slice = true; c.box(w, d, 0, h - 2, { bevel: 0.3 }); c.slice = false;
  c.color('#a8b4b0').anchor('s', 's', 1);
  for (const x of [-7.2, 0, 7.2]) c.at(x, 0, 0, () => c.slab([[-3.5, h - 2.1], [3.5, h - 2.1], [3.1, h + 1.6]], d - 0.8, { bevel: 0.15 }));
  c.color('#b0533e').anchor(1, 1, 0).at(w / 2 - 2.2, d / 2 - 2.2, 0, () => { c.cyl(1.5, 0, 18, { top: 1.0, seg: 14, bevel: 0.25 }); });
  c.color('#f3e6d0').anchor(1, 1, 0).at(w / 2 - 2.2, d / 2 - 2.2, 0, () => c.cyl(1.2, 14.6, 1.8, { seg: 14, bevel: 0.1 }));
});

building('church', [10, 18, 12], (c, w, d, h) => {
  const eave = 6.8;
  c.color(TINT, 1).anchor('s', 's', 0).box(w, d, 0, eave + 0.1, { bevel: 0.1, win: [2.6, 5.5] });
  c.color(TINT, 1).anchor('s', 's', 0).slab([[-w / 2, eave], [w / 2, eave], [0, h - 0.4]], d, { bevel: 0.05 });
  c.color('#59748a');
  for (const s of [1, -1]) c.slab([[0, h - 0.2], [s * (w / 2 + 0.6), eave - 0.4], [s * (w / 2 + 0.6), eave + 0.3], [0, h + 0.6]], d + 0.8, { bevel: 0.15 });
  c.color(TINT, 0.92).anchor(0, -1, 0).at(0, -d / 2 + 0.6, 0, () => {
    c.box(4.6, 4.6, 0, 14, { bevel: 0.25 });
    c.color('#f5ead3', 0.4).box(5.2, 5.2, 13.2, 0.9, { bevel: 0.25 });
    c.color('#4e6f86').hip(5.0, 5.0, 14, 9.5);
    c.color('#f2c65a').cyl(0.16, 23.2, 1.9, { seg: 5, bevel: 0 }).box(1.1, 0.25, 24.0, 0.28, { bevel: 0.05 });
    c.color('#3b4a5a').at(0, -2.3, 8.4, () => c.slab(archShape(1.5, 3.2, 6), 0.4, { bevel: 0.08 }));
    c.color('#5e3a2e').at(0, -2.3, 0, () => c.slab(archShape(2.0, 3.6, 8), 0.5, { bevel: 0.1 }));
  });
});

building('temple', [13, 13, 9], (c, w, d, h) => {
  c.color(TINT, 1).anchor('s', 's', 0).box(w, d, 0, h - 1, { bevel: 0.35, win: [2.8, 6] });
  parapet(c, w, d, h - 1, '#f4e6c8', 0.4, 0);
  c.color('#e9dcc2', 0.6).anchor(0, 0, 0).cyl(4.4, h - 1.2, 1.8, { seg: 24 });
  c.color('#3f9d95').dome(4.1, h + 0.4, 4.0, 24, 7);
  c.color('#f2c65a').ball(0.55, h + 4.8, 10, 6);
  c.color('#7a4c3c').anchor(0, -1, 0).at(0, -d / 2, 0, () => c.slab(archShape(2.6, 4.6, 8), 0.5, { bevel: 0.1 }));
});

building('school', [24, 15, 11], (c, w, d, h) => {
  body(c, w, d, h);
  c.color('#f0e2c4', 0.4).anchor('s', 's', 1).box(w + 0.6, d + 0.6, h - 0.9, 1.15, { bevel: 0.3 });
  c.color('#a2543f').anchor('s', 's', 1).hip(w - 0.4, d - 0.4, h - 0.05, 3.2, w - 8);
  c.color('#f7ecd6').anchor(0, 0, 1).box(2.6, 2.6, h + 1.8, 2.6, { bevel: 0.2 });
  c.color('#3f8f87').anchor(0, 0, 1).dome(1.5, h + 4.3, 1.8, 12, 5);
  c.color('#f0e2c4', 0.4).anchor(0, -1, 0).at(0, -d / 2 - 0.2, 0, () => c.box(5.5, 1.2, 0, 4.4, { bevel: 0.25 }));
  c.color('#5e3a2e').anchor(0, -1, 0).at(0, -d / 2 - 0.8, 0, () => c.slab(archShape(2.2, 3.2, 8), 0.4, { bevel: 0.1 }));
  c.color('#fdf7ec').anchor(1, -1, 0).at(w / 2 - 2, -d / 2 - 1.6, 0, () => { c.cyl(0.14, 0, 9, { seg: 5, bevel: 0 }); c.color('#d8423c').at(1.1, 0, 7.9, () => c.box(2.0, 0.22, -0.65, 1.3, { bevel: 0.08 })); });
});

building('stripmall', [20, 13, 6], (c, w, d, h) => {
  c.color(TINT, 1).anchor('s', 's', 's').box(w, d, 0, h, { bevel: 0.35 });
  c.color('#e05f4a').anchor('s', -1, 1).at(0, -d / 2 - 0.2, 0, () => c.box(w - 1, 1.2, h - 1.7, 1.1, { bevel: 0.25 }));
  c.color('#33505c').anchor('s', -1, 0).at(0, -d / 2, 0, () => c.box(w - 2.4, 0.3, 0.3, 2.6, { bevel: 0.08 }));
  c.color('#b4a79b').anchor('s', 0, 1).at(w * 0.25, 1, 0, () => c.box(2.6, 2.2, h - 0.1, 1.2, { bevel: 0.25 }));
});

// ---- nature & whimsy. Instance scale applies to the whole piece.
prop('treeRound', (c) => {
  c.color('#7a5138').cyl(0.7, 0, 3.6, { top: 0.5, seg: 6, bevel: 0.05 });
  c.color('#ffffff', 1).blob(0, 0, 6.2, 3.5, { seed: 1.3, lump: 0.11, seg: 9 });
  c.blob(1.7, -0.9, 4.9, 2.1, { seed: 4, seg: 7 }); c.blob(-1.7, 0.6, 5.0, 2.2, { seed: 7, seg: 7 });
});
prop('treeBig', (c) => {
  c.color('#7a5138').cyl(0.9, 0, 3.6, { top: 0.6, seg: 6, bevel: 0.05 });
  c.color('#ffffff', 1).blob(0.2, 0.2, 7.0, 3.7, { seed: 2.2, seg: 9 });
  c.blob(2.4, -0.4, 5.2, 2.6, { seed: 5.1, seg: 8 }); c.blob(-2.2, -0.9, 5.0, 2.7, { seed: 8.2, seg: 8 }); c.blob(0.1, 2.0, 5.2, 2.5, { seed: 3.3, seg: 7 });
});
prop('treeOval', (c) => {
  c.color('#7a5138').cyl(0.55, 0, 2.6, { top: 0.45, seg: 6, bevel: 0.05 });
  c.color('#ffffff', 1).blob(0, 0, 6.4, 2.5, { seed: 6, squash: 1.75, lump: 0.08, seg: 9 });
});
prop('conifer', (c) => {
  c.color('#6d4732').cyl(0.5, 0, 1.6, { seg: 6, bevel: 0.05 });
  c.color('#ffffff', 1);
  c.lathe([[2.4, 1.2], [2.75, 1.4], [2.6, 1.8], [1.5, 4.3]], 10); c.lathe([[1.9, 3.8], [2.2, 4.0], [2.05, 4.4], [1.1, 6.6]], 10); c.lathe([[1.4, 6.1], [1.6, 6.3], [1.45, 6.7], [0.25, 9.4], [0, 9.6]], 10);
});
prop('bush', (c) => { c.color('#ffffff', 1).blob(0, 0, 1.0, 1.6, { seed: 2, seg: 8, squash: 0.85 }); c.blob(1.2, 0.4, 0.8, 1.1, { seed: 4, seg: 7 }); });
const STONE = '#e9e3d6';
prop('graves', (c) => {
  c.color(STONE);
  for (const [x, y, w, h] of [[-2.2, -1, 1.4, 2.0], [0.2, -1.2, 1.2, 1.6], [2.3, -0.9, 1.5, 2.3], [-1.2, 1.6, 1.3, 1.8], [1.4, 1.5, 1.4, 2.1]]) c.at(x, y, 0, () => c.slab(archShape(w, h, 6), 0.6, { bevel: 0.14 }));
});
// larger than life: what a cemetery looks like from a few streets up
prop('headstone', (c) => {
  c.color('#cfc7b8').box(5.4, 2.4, 0, 0.7, { bevel: 0.25 });
  c.color(STONE).at(0, 0, 0.5, () => c.slab(archShape(4.2, 6.0, 12), 1.3, { bevel: 0.32 }));
  c.color('#a79f92').at(0, -0.62, 0.5, () => { c.box(0.5, 0.2, 2.2, 2.3, { bevel: 0.06 }); c.box(1.7, 0.2, 3.4, 0.5, { bevel: 0.06 }); });
  c.color('#f2799a').blob(-1.5, -1.2, 0.8, 0.55, { seed: 3 }).color('#f2c65a').blob(-0.6, -1.4, 0.75, 0.45, { seed: 5 }).color('#6fae4e').blob(1.5, -1.2, 0.8, 0.6, { seed: 7 });
});
prop('obelisk', (c) => {
  c.color('#cfc7b8').box(4.4, 4.4, 0, 0.8, { bevel: 0.25 }).color(STONE).box(3.2, 3.2, 0.7, 2.0, { bevel: 0.25 });
  c.prism(rect(2.2, 2.2), 2.5, 6.2, { taper: 0.62, bevel: 0.1 }).hip(1.4, 1.4, 8.6, 1.3);
});
prop('mausoleum', (c) => {
  c.color('#cfc7b8').box(7.2, 6.2, 0, 0.6, { bevel: 0.2 }); c.color(STONE).box(6, 5, 0.5, 3.8, { bevel: 0.2 });
  c.color('#f4efe4'); for (const x of [-2.4, -0.9, 0.9, 2.4]) c.at(x, -2.75, 0.5, () => c.cyl(0.36, 0, 3.5, { seg: 10, bevel: 0.08 }));
  c.slab([[-3.5, 4.2], [3.5, 4.2], [3.5, 4.6], [0, 6.3], [-3.5, 4.6]], 6.2, { bevel: 0.15 }); c.color('#4f5a52').at(0, -2.5, 0.5, () => c.slab(archShape(1.5, 2.8, 8), 0.4, { bevel: 0.08 }));
});
prop('umbrella', (c) => {
  c.color('#f7efe0').cyl(0.14, 0, 3.2, { seg: 5, bevel: 0 });
  c.color('#ffffff', 1).lathe([[2.5, 2.5], [2.6, 2.65], [1.7, 3.3], [0.6, 3.75], [0, 3.85]], 12);
  c.color('#fff1d8').at(2.2, -1.4, 0, () => c.box(1.1, 2.2, 0, 0.25, { bevel: 0.1 }));
});
const hull = (L: number, B: number) => Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); return [x * L * 0.5 * (x > 0 ? 1 : 0.86), y * B * 0.5 * (x > 0 ? 1 - 0.35 * x * x : 1)] as [number, number]; });
prop('sailboat', (c) => {
  c.color('#ffffff', 1).prism(hull(9, 3.2).map(([x, y]) => [x * 0.86, y * 0.8]), 0, 1.3, { taper: 1.16, bevel: 0.2 });
  c.color('#c99a62').prism(hull(7, 2.2), 1.25, 0.3, { bevel: 0.1 });
  c.color('#7a5138').cyl(0.16, 1, 9.6, { seg: 6, bevel: 0 });
  c.color('#fffaf0').slab([[-0.3, 2.2], [-3.6, 2.4], [-0.3, 9.8]], 0.4, { bevel: 0.12 });
  c.color('#f2a03d').slab([[0.35, 2.2], [3.6, 2.3], [0.35, 8.6]], 0.35, { bevel: 0.12 });
});
void roundRect;
export const PROTOS = protos;
export const protoIndex: Record<string, number> = {};
export const indexProtos = () => protos.forEach((p, i) => { protoIndex[p.name] = i; });
