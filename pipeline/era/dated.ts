import { existsSync, readFileSync } from 'node:fs';
export const OHM = 'data/nyc/historical.json';
/** Something that was there from one year until another; lon, lat. */
export type Dated = { kind: 'water' | 'land' | 'rail'; name: string; from: number; to: number; pts: [number, number][]; bridge?: boolean };
export function dated(year: number): Dated[] {
  if (!existsSync(OHM)) throw new Error(`${OHM} is missing: run npx tsx pipeline/era/fetch.ts`);
  return (JSON.parse(readFileSync(OHM, 'utf8')) as Dated[]).filter((d) => d.from <= year && d.to > year);
}
