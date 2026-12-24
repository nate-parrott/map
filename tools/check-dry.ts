// npx tsx tools/check-dry.ts 1660: which of a past year's landmarks stand in water? Boats and what is marked `water` may; piers count as water here.
import { ERA } from '../pipeline/city.ts';
import { wetAt } from '../pipeline/era/index.ts';
import { LANDMARKS } from '../pipeline/models/index.ts';
import { landmarkUnit } from '../src/shared/style.ts';
import { latToY, lonToX } from '../src/shared/geo.ts';

if (!ERA) throw new Error('which year?');
const Z = 17, N = 11, PX = 512 * 2 ** Z;
for (const l of LANDMARKS) {
  if (l.span) continue;
  const x = lonToX(l.lon), y = latToY(l.lat), rot = ((180 - l.front) * Math.PI) / 180, b = l.clay.bounds(), M = Math.cos((l.lat * Math.PI) / 180) * 40075016.7;
  const u = landmarkUnit(Z, l.unitMeters, l.scale, M) / PX, at = (a: number, c: number): [number, number] => [x + (a * Math.cos(rot) - c * Math.sin(rot)) * u, y - (a * Math.sin(rot) + c * Math.cos(rot)) * u];
  const wet: string[] = []; let n = 0;
  for (let j = N - 1; j >= 0; j--) { let row = ''; for (let i = 0; i < N; i++) { const w = wetAt(at(b.lo[0] + ((b.hi[0] - b.lo[0]) * i) / (N - 1), b.lo[1] + ((b.hi[1] - b.lo[1]) * j) / (N - 1))); if (w) n++; row += w ? '~' : '#'; } wet.push(row); }
  const part = n / N / N, mid = wetAt([x, y]);
  if (process.argv.includes(l.id)) console.log(wet.join('\n'));
  if (l.water ? part < 0.98 : mid || part > 0.12) console.log(`${ERA.year}  ${mid ? 'MIDDLE ' : ''}${Math.round(part * 100)}% wet  ${l.id} "${l.name}" ${((b.hi[0] - b.lo[0]) * u * M).toFixed(0)}x${((b.hi[1] - b.lo[1]) * u * M).toFixed(0)} m${l.water ? '  (marked water)' : ''}`);
}
