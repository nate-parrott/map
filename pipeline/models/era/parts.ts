// Parts that several of the past's models share.
import { archShape, ngon, type Clay, type V2, type V3 } from '../../clay.ts';
import { P } from '../landmark.ts';

export const BARK = '#a98a5f', THATCH = '#c9a866', LOG = '#8a6242';
/** saplings bent into a dome and covered in bark */
export const wigwam = (c: Clay, x: number, y: number, s = 1) => c.at(x, y, 0, () => {
  c.scale(s); c.color(BARK).lathe([[1.25, 0], [1.24, 0.5], [1.05, 1.0], [0.62, 1.38], [0.2, 1.5]], 12);
  c.color('#8d6f49'); for (const z of [0.45, 0.95]) c.tube(ngon(14, z < 0.5 ? 1.27 : 1.1).map(([a, b]) => [a, b, z] as V3), 0.05, 4, true);
  c.color('#4a3527').at(0, -1.13, 0, () => c.slab(archShape(0.6, 0.85, 5), 0.2, { bevel: 0.04 })); c.color('#5d4833').cyl(0.2, 1.44, 0.1, { seg: 8, bevel: 0 });
});
export const longhouse = (c: Clay, x: number, y: number, len: number, turn = 0) => c.at(x, y, 0, () => c.with(() => {
  c.rotZ(turn); const arch: V2[] = [[-1.2, 0], [1.2, 0], [1.18, 0.75], [0.85, 1.4], [0.3, 1.72], [-0.3, 1.72], [-0.85, 1.4], [-1.18, 0.75]];
  c.color(BARK).with(() => { c.rotZ(90); c.slab(arch, len, { bevel: 0.12 }); });
  c.color('#8d6f49'); for (let i = 0; i <= 5; i++) { const u = -len / 2 + 0.25 + (i / 5) * (len - 0.5); c.tube([[u, -1.22, 0], [u, -1.2, 0.75], [u, -0.87, 1.42], [u, -0.3, 1.76], [u, 0.3, 1.76], [u, 0.87, 1.42], [u, 1.2, 0.75], [u, 1.22, 0]], 0.055, 4); }
  c.color('#4a3527').at(-len / 2, 0, 0, () => c.with(() => { c.rotZ(90); c.slab(archShape(0.8, 1.0, 5), 0.16, { bevel: 0.04 }); })); for (const u of [-len / 4, len / 5]) c.at(u, 0, 1.68, () => c.box(0.6, 0.4, 0, 0.14, { bevel: 0.03 }));
}));
export const fire = (c: Clay, x: number, y: number) => c.at(x, y, 0, () => { c.color('#8f8578'); for (const [a, b] of ngon(7, 0.42)) c.at(a, b, 0, () => c.ball(0.13, 0.06, 6, 4)); c.color(LOG).cyl(0.22, 0, 0.12, { seg: 6 }); c.color('#f08a3c').cone(0.2, 0.08, 0.55, 7); });
/** hills of maize, beans and squash */
export const patch = (c: Clay, x: number, y: number, nx: number, ny: number) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) c.at(x + i * 0.72, y + j * 0.72, 0, () => { c.color('#a98456').ball(0.24, 0, 7, 4, 0.45); c.color((i + j) % 3 ? '#7fa64a' : '#94b552').cone(0.13, 0.05, 0.72 + 0.12 * ((i * 7 + j * 3) % 3), 5); }); };
export const canoe = (c: Clay, x: number, y: number, turn: number, s = 1, z = 0) => c.at(x, y, z, () => c.with(() => { c.rotZ(turn); c.scale(s); c.color('#7d5a3b').prism([[-1.7, 0], [-1.0, -0.34], [1.0, -0.34], [1.7, 0], [1.0, 0.34], [-1.0, 0.34]], 0, 0.42, { bevel: 0.08, taper: 1.08 }); c.color('#573d28').prism([[-1.3, 0], [-0.8, -0.2], [0.8, -0.2], [1.3, 0], [0.8, 0.2], [-0.8, 0.2]], 0.4, 0.1, { bevel: 0 }); }));
export const meadow = (c: Clay, r = 5, col = '#b9c777') => c.color(col).prism(ngon(18, r).map(([x, y], i) => [x * (1 + 0.06 * Math.sin(i * 2.3)), y * (1 + 0.07 * Math.cos(i * 1.7))] as V2), 0, 0.16, { bevel: 0.08 });

/** A square-rigged ship on its patch of water, bow along +x. */
export function ship(c: Clay, o: { hull: string; trim: string; flag: string; masts?: [number, number][]; len?: number; sail?: string; poop?: number; ports?: boolean; x?: number; y?: number; turn?: number; s?: number }) {
  c.at(o.x ?? 0, o.y ?? 0, 0, () => c.with(() => {
    c.rotZ(o.turn ?? 0); c.scale(o.s ?? 1);
    const L = (o.len ?? 8) / 2, W = L * 0.27, plan = (k: number, b = 1): V2[] => [[-L * k, -W * 0.62 * b], [-L * 0.55, -W * b], [L * 0.35, -W * b], [L * 0.8 * k, -W * 0.5 * b], [L * k, 0], [L * 0.8 * k, W * 0.5 * b], [L * 0.35, W * b], [-L * 0.55, W * b], [-L * k, W * 0.62 * b]];
    c.color(o.hull).prism(plan(0.9, 0.86), 0, 0.5, { bevel: 0.05 }); c.prism(plan(0.97), 0.45, 0.62, { bevel: 0.08 }); c.color(o.trim).prism(plan(1.0, 1.05), 0.98, 0.16, { bevel: 0.06 });
    c.color('#c79f68').prism(plan(0.93, 0.88), 1.12, 0.1, { bevel: 0 });
    c.color(o.hull).at(-L * 0.78, 0, 0, () => { c.box(L * 0.42, W * 1.5, 0.9, o.poop ?? 0.9, { bevel: 0.08 }); c.color(o.trim).box(L * 0.5, W * 1.62, 0.9 + (o.poop ?? 0.9), 0.12, { bevel: 0.04 }); });
    c.color(o.hull).at(L * 0.66, 0, 0, () => c.box(L * 0.26, W * 1.05, 0.95, 0.42, { bevel: 0.08 }));
    if (o.ports) { c.color('#3b2f2a'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) c.at(-L * 0.5 + i * L * 0.17, s * W * 0.99, 0.66, () => c.box(0.16, 0.1, 0, 0.16, { bevel: 0.02 })); }
    c.color('#8a6a48').tube([[L * 0.85, 0, 1.3], [L * 1.32, 0, 1.95]], 0.07, 5);
    for (const [u, h] of o.masts ?? [[0.42, 4.8], [-0.08, 5.6], [-0.6, 4.2]]) c.at(u * L, 0, 0, () => {
      c.color('#8a6a48').cyl(0.09, 1, h, { seg: 6, top: 0.05, bevel: 0 });
      c.color(o.sail ?? '#f3e8cf'); for (const [z, w, t] of [[1.75, 1.22, h * 0.36], [1.75 + h * 0.39, 0.92, h * 0.26]] as const) for (let k = 0; k < 3; k++) c.at(0.14 + 0.13 * Math.sin(((k + 0.5) / 3) * Math.PI), 0, z + (t * k) / 3, () => c.box(0.1, W * 2 * w * (1 - k * 0.05), 0, t / 3 + 0.02, { bevel: 0.03 }));
      c.color(o.flag).at(-0.26, 0, h + 0.82, () => c.box(0.55, 0.05, 0, 0.28, { bevel: 0.02 }));
    });
  }));
}
/** A gable that climbs in steps, facing the front. */
export const stepped = (c: Clay, w: number, z: number, h: number, n: number, d: number) => { for (let i = 0; i < n; i++) c.box(w * (1 - i / n), d, z + (h * i) / n - 0.02, h / n + 0.04, { bevel: 0.03 }); };
export const dutch = (c: Clay, x: number, y: number, w: number, d: number, h: number, wall: string, roof = '#b8503c', turn = 0) => c.at(x, y, 0, () => c.with(() => {
  c.rotZ(turn); c.color(wall).box(w, d, 0, h, { bevel: 0.05, win: [0.55, 0.7] }); c.color(roof).gable(w * 0.98, d * 0.96, h - 0.05, w * 0.62, 0.05);
  c.color(wall); for (const e of [-1, 1]) c.at(0, (e * d) / 2, 0, () => stepped(c, w * 1.02, h, w * 0.78, 4, 0.16)); c.color('#4d6b57').at(0, -d / 2 - 0.02, 0, () => c.slab(archShape(w * 0.24, h * 0.46, 4), 0.1, { bevel: 0.02 }));
}));
export function mill(c: Clay, x: number, y: number, s = 1) {
  c.at(x, y, 0, () => { c.scale(s); c.color('#b98a5c').cyl(1.35, 0, 3.4, { seg: 8, top: 0.92, bevel: 0.08 }); c.color('#8a5a3c').lathe([[1.12, 3.35], [1.05, 3.7], [0.6, 4.35], [0.05, 4.6]], 10); c.color('#d9c19a').cyl(1.75, 1.25, 0.14, { seg: 12 });
    c.color('#4e3b2e').at(0, -1.34, 0, () => c.slab(archShape(0.6, 1.0, 5), 0.12, { bevel: 0.03 }));
    c.at(0, -1.32, 3.7, () => { c.color('#6d4d35').ball(0.2, 0, 8, 6); for (let i = 0; i < 4; i++) c.with(() => { c.rotY(i * 90 + 28); c.color('#6d4d35').box(0.1, 0.09, 0, 2.9, { bevel: 0.01 }); c.color('#f0e4c8').at(0.3, 0, 0, () => c.box(0.5, 0.05, 0.6, 2.2, { bevel: 0.01 })); }); });
  });
}
/** posts driven in along a line, pointed at the top */
export const palisade = (c: Clay, pts: V2[], h = 1.1, gap = 0.27) => { c.color(LOG); for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap); for (let k = 0; k < n; k++) c.at(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, 0, () => { c.cyl(0.13, 0, h * (0.94 + 0.08 * ((k * 7) % 3)), { seg: 5, bevel: 0 }); c.cone(0.13, h * 0.95, 0.2, 5); }); } };
/** star-shaped earthwork with a point at each corner */
export function bastions(c: Clay, r: number, h: number, wall: string, top: string) {
  const star: V2[] = []; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, at = (rad: number, off: number): V2 => [Math.cos(a + off) * rad, Math.sin(a + off) * rad]; star.push(at(r * 0.92, -0.42), at(r * 1.0, -0.30), at(r * 1.42, 0), at(r * 1.0, 0.30), at(r * 0.92, 0.42)); }
  const inner = star.map(([x, y]) => [x * 0.8, y * 0.8] as V2);
  c.color(wall).prism(star, 0, h, { bevel: 0.14, taper: 0.95, holes: [ngon(4, r * 0.98, Math.PI / 4).map(([x, y]) => [x * 0.9, y * 0.9] as V2)] }); c.color(top).prism(inner.map(([x, y]) => [x * 1.13, y * 1.13] as V2), h - 0.05, 0.12, { bevel: 0.03, holes: [ngon(4, r * 0.98, Math.PI / 4).map(([x, y]) => [x * 0.93, y * 0.93] as V2)] });
  c.color('#cdb98e').box(r * 1.3, r * 1.3, 0, 0.12, { bevel: 0 });
  c.color('#3b3a3d'); for (let i = 0; i < 4; i++) for (const o of [-0.13, 0.13]) { const a = Math.PI / 4 + (i * Math.PI) / 2 + o; c.at(Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13, h + 0.12, () => c.with(() => { c.rotZ((a * 180) / Math.PI); c.rotY(90); c.cyl(0.1, -0.1, 0.62, { seg: 6, bevel: 0 }); })); }
}
export const steeple = (c: Clay, w: number, z: number, h: number, wall: string, roof: string) => { c.color(wall).box(w, w, 0, z, { bevel: 0.06 }).cyl(w * 0.4, z, h * 0.3, { seg: 8, bevel: 0.03 }); c.color(roof).cone(w * 0.44, z + h * 0.3, h * 0.7, 8); c.color(P.gold).ball(0.1, z + h * 1.02, 6, 5); };
