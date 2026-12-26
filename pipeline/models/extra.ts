// Models that travel in public/extras instead of the bake: `extra(name, build)`, about 7 units across, -y towards the viewer.
import { Clay } from '../clay.ts';

export const EXTRAS = new Map<string, { clay: Clay; lo: Clay }>();
export function extra(name: string, build: (c: Clay) => void, reach = 5) {
  if (EXTRAS.has(name)) throw new Error(`two models called ${name}`);
  const make = (q: number) => { Clay.quality = q; const c = new Clay(); build(c); Clay.quality = 1; return c.bakeAO(q < 1 ? 16 : 48, reach); };
  EXTRAS.set(name, { clay: make(1), lo: make(0.5) });
}
