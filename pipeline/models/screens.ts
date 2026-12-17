// The lit signs of Times Square: invented adverts, each one flat shape a child could cut from clay.
import { type Clay, ngon, type V2 } from '../clay.ts';

const C = { red: '#e6362f', pink: '#f2558f', orange: '#ff8a2b', yellow: '#ffc93a', cream: '#fff3d6', mint: '#58cfa4', cyan: '#37b6e6', blue: '#2f55c8', violet: '#7a4fc4', navy: '#1f2547' };
export type Art = 'sun' | 'wave' | 'heart' | 'shades' | 'bottle' | 'headline' | 'star' | 'tiles' | 'slice' | 'curtain';

/**
 * A framed screen on a wall that faces -y: `w` wide, from z0 up `h`, centred on x. `t` is how far
 * each layer stands off the one behind, enough for the depth buffer to keep them apart.
 */
export function screen(c: Clay, w: number, z0: number, h: number, art: Art, t = 0.16) {
  const s = Math.min(w, h), flat = { bevel: 0 };
  const layer = (k: number, fn: () => void) => c.at(0, -t * (1.4 + k), 0, fn);
  const bar = (k: number, color: string, x0: number, x1: number, a: number, b: number) => layer(k, () => c.color(color).at(w * (x0 + x1) / 2, 0, 0, () => c.box(w * (x1 - x0), t, z0 + h * a, h * (b - a), flat)));
  const shape = (k: number, color: string, x: number, z: number, size: number, pts: V2[]) => layer(k, () => c.color(color).slab(pts.map(([a, b]) => [w * x + a * s * size, z0 + h * z + b * s * size] as V2), t, flat));
  const disc = (k: number, color: string, x: number, z: number, r: number) => shape(k, color, x, z, r, ngon(18, 1));
  c.color('#2a2c38').at(0, -t * 0.5, 0, () => c.box(w + s * 0.1, t * 2, z0 - s * 0.05, h + s * 0.1, flat));
  c.glow(true);
  const back = (color: string) => bar(0, color, -0.5, 0.5, 0, 1);
  if (art === 'sun') { back(C.pink); bar(1, C.orange, -0.5, 0.5, 0, 0.5); disc(2, C.yellow, 0, 0.46, 0.3); bar(3, C.violet, -0.5, 0.5, 0, 0.26); }
  if (art === 'wave') {
    back(C.red);
    const up: V2[] = [], down: V2[] = [];
    for (let i = 0; i <= 12; i++) { const x = -0.5 + i / 12, z = 0.5 + Math.sin(x * 6.3) * 0.17; up.push([w * x, z0 + h * (z + 0.07)]); down.unshift([w * x, z0 + h * (z - 0.07)]); }
    layer(1, () => c.color(C.cream).slab([...up, ...down], t, flat));
  }
  if (art === 'heart') { back(C.cream); const p: V2[] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; p.push([Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); } shape(1, C.red, 0, 0.52, 0.36, p); }
  if (art === 'shades') { back(C.yellow); disc(1, C.orange, 0, 0.42, 0.4); for (const x of [-1, 1]) layer(2, () => c.color(C.navy).slab(ngon(14, s * 0.16).map(([a, b]) => [a + x * s * 0.18, z0 + h * 0.5 + b] as V2), t, flat)); shape(3, C.navy, 0, 0.5, 1, [[-0.36, 0.05], [0.36, 0.05], [0.36, 0.11], [-0.36, 0.11]]); }
  if (art === 'bottle') { back(C.mint); shape(1, C.navy, 0, 0.12, 0.8, [[-0.17, 0], [0.17, 0], [0.17, 0.5], [0.07, 0.68], [0.07, 0.94], [-0.07, 0.94], [-0.07, 0.68], [-0.17, 0.5]]); shape(2, C.yellow, 0, 0.12, 0.8, [[-0.17, 0.14], [0.17, 0.14], [0.17, 0.4], [-0.17, 0.4]]); }
  if (art === 'headline') { back(C.blue); bar(1, C.cream, -0.4, 0.4, 0.62, 0.84); bar(1, C.cream, -0.4, 0.16, 0.36, 0.52); bar(1, C.yellow, -0.4, -0.02, 0.14, 0.26); }
  if (art === 'star') { back(C.violet); shape(1, C.yellow, 0, 0.5, 0.4, Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 0.45 : 1; return [Math.cos(a) * r, Math.sin(a) * r] as V2; })); }
  if (art === 'tiles') { back(C.cyan); bar(1, C.cream, 0, 0.5, 0.5, 1); bar(1, C.pink, -0.5, 0, 0, 0.5); disc(2, C.red, 0.25, 0.75, 0.15); disc(2, C.yellow, -0.25, 0.25, 0.15); }
  if (art === 'slice') { back(C.cyan); shape(1, C.yellow, 0, 0.5, 0.4, [[-0.8, 0.6], [0, -0.95], [0.8, 0.6]]); shape(2, C.orange, 0, 0.5, 0.4, [[-0.95, 0.5], [0.95, 0.5], [0.9, 0.85], [-0.9, 0.85]]); for (const [x, z] of [[-0.3, 0.2], [0.3, 0.15], [0, -0.35]]) shape(2, C.red, 0, 0.5, 0.4, ngon(10, 0.17).map(([a, b]) => [a + x, b + z] as V2)); }
  if (art === 'curtain') { back(C.red); for (const x of [-0.36, -0.12, 0.12, 0.36]) bar(1, '#b3202a', x - 0.05, x + 0.05, 0, 1); bar(2, C.yellow, -0.5, 0.5, 0.82, 0.94); }
  c.glow(false);
}
/** A news ticker: a dark band of small lit words. */
export function ticker(c: Clay, w: number, z0: number, h: number, t = 0.16) {
  c.color('#20212b').at(0, -t * 0.5, 0, () => c.box(w, t * 2, z0, h, { bevel: 0 }));
  c.glow(true).color('#ffb53d');
  const n = Math.max(3, Math.round(w / (h * 1.7)));
  for (let i = 0; i < n; i++) { const l = [0.82, 0.5, 0.7, 0.6][i % 4] / n; c.at(w * (-0.48 + (i + 0.5) * (0.96 / n)), -t * 1.4, 0, () => c.box(w * l, t, z0 + h * 0.28, h * 0.44, { bevel: 0 })); }
  c.glow(false);
}
