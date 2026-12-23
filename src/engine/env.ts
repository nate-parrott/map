// Time of day and weather → light. Pure data in, pure data out.
import type { EraLook } from '../shared/eras.ts';
import { hexToRgb } from '../shared/style.ts';

export type Env = {
  time: number;
  /** -1 deep night … 0 horizon … 1 midday */
  sun: number;
  cloud: number; rain: number; snow: number; ground: number; fog: number; wet: number; wind: number;
  /** while time runs: how far round (radians, clockwise from above) the sun is from where it always stands, and how much of its shade is gone, 0..1 */
  turn: number; dim: number;
  /** 1 while a station is selected: the rest of the map steps back */
  focus: number;
  /** the colours of a past year, when that is what is showing */
  look?: EraLook;
};
export const clearDay = (): Env => ({ time: 0, sun: 0.8, cloud: 0, rain: 0, snow: 0, ground: 0, fog: 0, wet: 0, wind: 0.4, focus: 0, turn: 0, dim: 0 });

type C3 = [number, number, number];
const mix = (a: C3, b: C3, t: number): C3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const step = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const lum = (c: C3) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;

type Look = { key: C3; sky: C3; bounce: C3 };
// late afternoon all day; `land` tints the bare ground, `vivid` is how saturated everything is
const DAY: Look & { land: C3; vivid: number } = { key: [1.62, 1.22, 0.78], sky: [0.47, 0.50, 0.68], bounce: [0.58, 0.42, 0.32], land: [1.02, 0.985, 0.90], vivid: 1.10 };
const GOLD: Look = { key: [1.42, 0.92, 0.52], sky: [0.50, 0.48, 0.62], bounce: [0.52, 0.38, 0.34] };
type Night = Look & {
  /** ground paint: times the day's colour, bar the water and the kerbs */
  water: C3; land: C3; park: C3; road: C3; paving: C3; casing: C3;
  /** the two colours of window light, how many are on and how bright */
  lamps: [C3, C3]; lit: number; glow: number;
  /** what the street throws up the walls, and how much it pools under the lamps */
  street: C3; pools: number;
  /** ground beside buildings and out in the open */
  near: C3; far: C3; edges: number; vivid: number;
  /** signs and transit lines lit from inside, and how dark a shadow on the ground is */
  signs: number; lines: number; shadow: number;
};
// streets as rivers of lamplight, blocks sunk in deep blue
const NIGHT: Night = {
  key: [0.10, 0.14, 0.30], sky: [0.055, 0.080, 0.19], bounce: [0.16, 0.08, 0.05],
  water: [0.020, 0.055, 0.125], land: [0.135, 0.150, 0.29], park: [0.10, 0.21, 0.20], road: [0.98, 0.66, 0.33], paving: [0.62, 0.46, 0.36], casing: [0.30, 0.17, 0.13],
  lamps: [[1, 0.36, 0.06], [1, 0.54, 0.17]], lit: 0.50, glow: 1.5, street: [1.5, 0.72, 0.24], pools: 0.34, near: [1, 0.92, 0.80], far: [0.66, 0.72, 0.92], edges: 0.5, vivid: 1.12, signs: 0.55, lines: 0.30, shadow: 0.2,
};
const DULL: Look = { key: [0.56, 0.57, 0.60], sky: [0.66, 0.70, 0.77], bounce: [0.42, 0.40, 0.40] };

export function nightness(e: Env) { return 1 - step(-0.14, 0.06, e.sun); }
/** while the sun goes down or comes up in a hurry, the minutes in between turn rose instead of grey */
const rose = (e: Env, night: number) => e.dim * Math.min(1, night * (1 - night) * 5);
export function light(e: Env) {
  const night = nightness(e), gold = step(0.42, 0.08, e.sun) * (1 - night), dull = Math.min(1, e.cloud * 0.75 + e.fog * 0.6) * (1 - night);
  const pick = (k: keyof Look) => mix(mix(mix(DAY[k], GOLD[k], gold), DULL[k], dull), NIGHT[k], night);
  const N = NIGHT, r = rose(e, night), by = (c: C3, k?: C3): C3 => (k ? [c[0] * k[0], c[1] * k[1], c[2] * k[2]] : c), vivid = e.look?.vivid ?? DAY.vivid, lamps = [...N.lamps[0], N.lit, ...N.lamps[1], N.glow, ...N.street, N.pools, ...N.near, vivid + (N.vivid - vivid) * night, ...N.far, N.edges, N.signs, N.lines, N.shadow, e.dim];
  return { key: by(pick('key'), e.look?.key), sky: by(by(pick('sky'), e.look?.sky), [1 + 0.3 * r, 1 - 0.04 * r, 1 + 0.28 * r]), bounce: by(pick('bounce'), e.look?.bounce), night, gold, lamps };
}
/** Ground colours shift with the light too: moonlit blue, golden hour, snow cover. */
export function grade(hex: string, e: Env, kind: 'water' | 'land' | 'road' | 'casing' | 'transit' | 'paving'): C3 {
  let c = hexToRgb(hex) as C3;
  const { night, gold } = light(e);
  if (kind === 'transit') return mix(c, [c[0] * 0.95, c[1] * 0.95, c[2] * 1.02], night);
  if (kind === 'land' && c[1] <= c[0] * 1.06) c = [c[0] * DAY.land[0], c[1] * DAY.land[1], c[2] * DAY.land[2]].map((v) => Math.min(1, v)) as C3;
  if (kind !== 'water' && e.ground > 0) c = mix(c, kind === 'road' || kind === 'paving' ? [0.82, 0.83, 0.86] : kind === 'casing' ? [0.62, 0.62, 0.66] : [0.93, 0.95, 0.98], e.ground * (kind === 'paving' ? 0.42 : kind === 'road' ? 0.55 : 0.86));
  if (kind === 'water' && e.ground > 0) c = mix(c, [0.45, 0.62, 0.72], e.ground * 0.5);
  if (gold > 0) c = mix(c, [c[0] * 1.03, c[1] * 0.93, c[2] * 0.82], gold * 0.8);
  const dull = Math.min(1, e.cloud * 0.5 + e.fog * 0.5);
  if (dull > 0) { const g = lum(c); c = mix(c, [g * 0.93, g * 0.95, g * 0.98], dull * 0.32); }
  if (night > 0) {
    const g = lum(c);
    const { land, park, road, paving } = NIGHT, by = (k: C3): C3 => [c[0] * k[0], c[1] * k[1], c[2] * k[2]];
    const soft: C3 = [c[0] * 0.8 + g * 0.2, c[1] * 0.8 + g * 0.2, c[2] * 0.6 + g * 0.4], under = c[1] > c[0] * 1.06 ? park : land;
    const n: C3 = kind === 'water' ? NIGHT.water : kind === 'casing' ? NIGHT.casing : kind === 'road' ? by(road) : kind === 'paving' ? by(paving) : [soft[0] * under[0], soft[1] * under[1], soft[2] * under[2]];
    if (kind === 'paving' && c[0] > c[2] * 1.14) { n[0] *= 1.22; n[1] *= 1.08; n[2] *= 0.9; } // shop windows spill onto the pavement
    c = mix(c, n, night);
    const r = rose(e, night);
    c = mix(c, [c[0] * 1.12, c[1] * 0.87, c[2] * 1.1], r);
  }
  return c;
}
