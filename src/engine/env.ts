// Time of day and weather → light. Pure data in, pure data out.
import { hexToRgb } from '../shared/style.ts';

export type Env = {
  time: number;
  /** -1 deep night … 0 horizon … 1 midday */
  sun: number;
  cloud: number; rain: number; snow: number; ground: number; fog: number; wet: number; wind: number;
  /** 1 while a station is selected: the rest of the map steps back */
  focus: number;
};
export const clearDay = (): Env => ({ time: 0, sun: 0.8, cloud: 0, rain: 0, snow: 0, ground: 0, fog: 0, wet: 0, wind: 0.4, focus: 0 });

type C3 = [number, number, number];
const mix = (a: C3, b: C3, t: number): C3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const step = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const lum = (c: C3) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;

type Look = { key: C3; sky: C3; bounce: C3 };
const DAY: Look = { key: [1.38, 1.20, 0.98], sky: [0.58, 0.64, 0.76], bounce: [0.56, 0.47, 0.40] };
const GOLD: Look = { key: [1.42, 0.92, 0.52], sky: [0.50, 0.48, 0.62], bounce: [0.52, 0.38, 0.34] };
const NIGHT: Look = { key: [0.24, 0.29, 0.46], sky: [0.17, 0.22, 0.38], bounce: [0.22, 0.17, 0.18] };
const DULL: Look = { key: [0.56, 0.57, 0.60], sky: [0.66, 0.70, 0.77], bounce: [0.42, 0.40, 0.40] };

export function nightness(e: Env) { return 1 - step(-0.14, 0.06, e.sun); }
export function light(e: Env) {
  const night = nightness(e), gold = step(0.42, 0.08, e.sun) * (1 - night), dull = Math.min(1, e.cloud * 0.75 + e.fog * 0.6) * (1 - night);
  const pick = (k: keyof Look) => mix(mix(mix(DAY[k], GOLD[k], gold), DULL[k], dull), NIGHT[k], night);
  return { key: pick('key'), sky: pick('sky'), bounce: pick('bounce'), night, gold };
}
/** Ground colours shift with the light too: moonlit blue, golden hour, snow cover. */
export function grade(hex: string, e: Env, kind: 'water' | 'land' | 'road' | 'casing' | 'transit' | 'paving'): C3 {
  let c = hexToRgb(hex) as C3;
  const { night, gold } = light(e);
  if (kind === 'transit') return mix(c, [c[0] * 0.95, c[1] * 0.95, c[2] * 1.02], night);
  if (kind !== 'water' && e.ground > 0) c = mix(c, kind === 'road' || kind === 'paving' ? [0.82, 0.83, 0.86] : kind === 'casing' ? [0.62, 0.62, 0.66] : [0.93, 0.95, 0.98], e.ground * (kind === 'paving' ? 0.42 : kind === 'road' ? 0.55 : 0.86));
  if (kind === 'water' && e.ground > 0) c = mix(c, [0.45, 0.62, 0.72], e.ground * 0.5);
  if (gold > 0) c = mix(c, [c[0] * 1.03, c[1] * 0.93, c[2] * 0.82], gold * 0.8);
  const dull = Math.min(1, e.cloud * 0.5 + e.fog * 0.5);
  if (dull > 0) { const g = lum(c); c = mix(c, [g * 0.93, g * 0.95, g * 0.98], dull * 0.32); }
  if (night > 0) {
    const g = lum(c);
    const n: C3 = kind === 'water' ? [0.06, 0.135, 0.235] : kind === 'road' ? [c[0] * 0.47, c[1] * 0.385, c[2] * 0.33] : kind === 'paving' ? [c[0] * 0.33, c[1] * 0.33, c[2] * 0.40] : kind === 'casing' ? [0.15, 0.14, 0.19] : [(c[0] * 0.8 + g * 0.2) * 0.285, (c[1] * 0.8 + g * 0.2) * 0.30, (c[2] * 0.6 + g * 0.4) * 0.45];
    if (kind === 'paving' && c[0] > c[2] * 1.14) { n[0] *= 1.22; n[1] *= 1.08; n[2] *= 0.9; } // shop windows spill onto the pavement
    if (kind === 'land' && c[1] > c[0] * 1.06) { n[1] *= 1.32; n[2] *= 0.8; } // parks stay green in the dark
    c = mix(c, n, night);
  }
  return c;
}
