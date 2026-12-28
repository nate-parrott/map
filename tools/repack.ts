// Puts the models (and the lighter pictures of content/pictures.json) as they are now into a set that is already baked, for when only their looks have changed:
//   npx tsx tools/repack.ts <folder with the set's map.json and models.bin> [sf | 1609 | 1660 …]
// Sizes, sights and gaps in the tiles stay as baked, so a model that got bigger, moved, or is new or gone needs a real bake.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { packModels } from '../pipeline/models/pack.ts';
import { writePacked } from '../pipeline/models/packed.ts';
import { lighten } from '../pipeline/pictures.ts';
import type { MapManifest } from '../src/shared/format.ts';

const dir = process.argv[2], map: MapManifest = JSON.parse(readFileSync(`${dir}/map.json`, 'utf8')), { models, vertexBytes, bin } = packModels();
const was = map.models.map((m) => m.name), now = models.map((m) => m.name), odd = now.length !== was.length || now.some((n, i) => n !== was[i]);
if (odd) throw new Error(`other models than it was baked with: ${was.length} then, ${now.length} now; gone ${was.filter((n) => !now.includes(n)).join(', ') || 'none'}; new ${now.filter((n) => !was.includes(n)).join(', ') || 'none'}`);
for (const [i, m] of models.entries()) for (const k of ['height', 'radius'] as const) if (Math.abs(m[k] - map.models[i][k]) > 0.01) console.log(`${m.name}: ${k} ${map.models[i][k].toFixed(2)} → ${m[k].toFixed(2)}`);
const lighter = lighten(map.cards), same = gunzipSync(readFileSync(`${dir}/models.bin`)).equals(bin);
if (lighter) console.log(`${dir}: ${lighter} pictures on cards swapped or dropped`);
if (same && !lighter) {
  const was = existsSync(`${dir}/first.json`) && JSON.parse(readFileSync(`${dir}/first.json`, 'utf8')).version === map.version;
  if (!was) writePacked(dir, map, bin);
  console.log(`${dir}: the same models${was ? '' : ', now packed too'}`);
}
else {
  writeFileSync(`${dir}/models.bin`, gzipSync(bin, { level: 9 }));
  const next = { ...map, version: Date.now(), models, vertexBytes };
  writeFileSync(`${dir}/map.json`, JSON.stringify(next));
  writePacked(dir, next, bin);
  console.log(`${dir}: ${models.length} models, ${(bin.byteLength / 1e6).toFixed(2)} MB`);
}
