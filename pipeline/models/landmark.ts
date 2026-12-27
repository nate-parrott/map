// What landmark models are made with: shared colours and parts, suspension bridges, jets.
// The landmarks themselves are in nyc/ and sf/. Roughly 10 units across; -y is the front.
import { archShape, Clay, type V2, type V3 } from '../clay.ts';
import { stood, then } from '../era/standing.ts';

export type Landmark = {
  id: string; name: string; lon: number; lat: number;
  /** 1 = city icon … 4 = neighbourhood favourite */
  rank: 1 | 2 | 3 | 4;
  /** not before this zoom, whatever its rank and however empty the map around it: a school matters most to its own streets */
  due?: number;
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
  if (!stood(l.id)) return;
  const make = (q: number) => { Clay.quality = q; const c = new Clay(); build(c); Clay.quality = 1; return c.bakeAO(q < 1 ? 16 : 56); };
  LANDMARKS.push({ ...l, ...then(l.id), clay: make(1), lo: make(0.5) });
}
export const ring = (n: number, r: number, f: (x: number, y: number, a: number) => void) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a); } };
export const columns = (c: Clay, n: number, w: number, y: number, z: number, h: number, r: number) => {
  for (let i = 0; i < n; i++) c.at(-w / 2 + (w * i) / (n - 1), y, z, () => { c.lathe([[r * 1.25, 0], [r * 1.25, r * 0.5], [r, r * 0.6], [r * 0.88, h - r * 0.7], [r * 1.25, h - r * 0.4], [r * 1.25, h]], 9); });
};
export const pediment = (c: Clay, w: number, y: number, z: number, h: number, d: number) => c.at(0, y, 0, () => c.slab([[-w / 2, z], [w / 2, z], [0, z + h]], d, { bevel: 0.1 }));
export const steps = (c: Clay, w: number, y: number, n: number, rise: number, run: number) => { for (let i = 0; i < n; i++) c.at(0, y - run * (n - i - 1), 0, () => c.box(w + (n - i) * 0.15, run * 1.6, 0, rise * (i + 1), { bevel: 0.06 })); };
export const tree = (c: Clay, x: number, y: number, s: number, z = 0) => c.at(x, y, z, () => { c.scale(s); c.color('#7a5138').cyl(0.22, 0, 0.9, { seg: 6, bevel: 0 }); c.color(P.green).blob(0, 0, 1.5, 0.95, { seed: x + y, seg: 8 }); });
export const flag = (c: Clay, x: number, y: number, z: number, h: number, col = P.red) => c.at(x, y, z, () => { c.color(P.white).cyl(0.06, 0, h, { seg: 5, bevel: 0 }); c.color(col).at(0.5, 0, h - 0.65, () => c.box(0.9, 0.1, 0, 0.55, { bevel: 0.04 })); });

export function jet(c: Clay, tail: string) {
  c.color('#fbf7ee').with(() => { c.at(0, 0, 1.3).rotY(90); c.lathe([[0, -5.2], [0.55, -4.9], [0.9, -3.8], [1.0, -2], [1.0, 2.6], [0.7, 4.2], [0.22, 5.6], [0, 5.7]], 14); });
  c.color('#e8e6df').prism([[0.9, 0], [-1.1, 0], [-2.6, 5.6], [-1.7, 5.6]], 0.95, 0.3, { bevel: 0.1 }).prism([[0.9, 0], [-1.7, -5.6], [-2.6, -5.6], [-1.1, 0]], 0.95, 0.3, { bevel: 0.1 });
  c.prism([[-4.2, 0], [-5.1, 0], [-5.6, 1.9], [-5.0, 1.9]], 1.4, 0.2, { bevel: 0.07 }).prism([[-4.2, 0], [-5.0, -1.9], [-5.6, -1.9], [-5.1, 0]], 1.4, 0.2, { bevel: 0.07 });
  c.color(tail).slab([[-5.4, 1.9], [-3.7, 1.9], [-5.1, 4.0], [-5.8, 4.0]], 0.3, { bevel: 0.1 });
  c.color('#9aa4ab'); for (const s of [-1, 1]) c.at(0.1, s * 2.3, 0.55, () => c.with(() => { c.rotY(90); c.cyl(0.42, -0.6, 1.3, { seg: 10 }); }));
}

// ------------------------------------------------------------- Bridges (stretched along x to their true length)
type BridgeStyle = { tower: string; deck: string; cable: string; gothic?: boolean; towerH: number; width: number; /** something else altogether on x ∈ [-half, half] */ build?: (c: Clay, half: number) => void };
export function bridge(l: Omit<Landmark, 'clay' | 'lo' | 'front' | 'scale' | 'unitMeters' | 'lon' | 'lat'> & { span: NonNullable<Landmark['span']> }, s: BridgeStyle) {
  if (!stood(l.id)) return;
  const make = (q: number) => { Clay.quality = q; const c = sculpt(); Clay.quality = 1; return c.bakeAO(24, 2); };
  const sculpt = () => {
  const H = 30; // authored on x ∈ [-H, H], stretched proportionally to the real length
  const c = new Clay([H * 2, 1, 1]);
  if (s.build) { c.anchor('f', 0, 0); s.build(c, H); return c; }
  const t = s.towerH, f = l.span.main / l.span.total;
  const deckZ = t * 0.36;
  const deckAt = (x: number) => deckZ * Math.min(1, (1 - Math.abs(x)) / Math.max(0.06, (1 - f) * 0.7));
  const n = 40;
  c.anchor('f', 0, 0);
  const ribbon = (lo: number, hi: number, w: number) => {
    // piece by piece, so that it can bend where its ends climb a hill
    const at = (i: number) => -1 + (2 * i) / n;
    for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; c.slab([[a * H, deckAt(a) + lo], [b * H, deckAt(b) + lo], [b * H, deckAt(b) + hi], [a * H, deckAt(a) + hi]], w, { bevel: 0 }); }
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
