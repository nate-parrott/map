// The country roads of an early year, as pipeline/era lays them on the map.
import { lineClass } from '../../../src/shared/style.ts';
import type { Pt } from '../../osm.ts';
import { ERA } from '../../city.ts';
import { curve } from '../../transit.ts';
import { ROADS } from '../places.ts';
import { dry, world } from './trace.ts';

const Y = ERA?.year ?? 9999;
/** what they are drawn as */
export const roadClass = Y < 1650 ? lineClass.minor : lineClass.tertiary;
const called = (n: (typeof ROADS)[number]['name']) => typeof n === 'string' ? n : Object.entries(n).filter(([y]) => +y <= Y).pop()?.[1] ?? '';
/** One road after another, by the names they had that year, each from where the last left off, and no further than the shore. */
export function along(names: string[]): Pt[] {
  const out: Pt[] = [];
  for (const n of names) {
    const end = out.at(-1), all = ROADS.filter((r) => r.from <= Y && Y < r.to && called(r.name) === n).map((r) => curve(r.pts.map(world))); if (!all.length) throw new Error(`no ${n} in ${Y}`);
    const gap = (p: Pt[]) => (end ? Math.hypot(p[0][0] - end[0], p[0][1] - end[1]) : 0); out.push(...all.sort((a, b) => gap(a) - gap(b))[0].slice(end ? 1 : 0));
  }
  return dry(out);
}
