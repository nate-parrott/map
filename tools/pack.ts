// Writes first.json, rest.json, models-lo.bin and models-hi.bin (see pipeline/models/packed.ts) from a baked set's map.json and models.bin:
//   npx tsx tools/pack.ts <folder with the set's map.json and models.bin>...
// The bake and tools/repack.ts do this themselves; this is for sets from before, San Francisco for one.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { MapManifest } from '../src/shared/format.ts';
import { writePacked } from '../pipeline/models/packed.ts';

for (const dir of process.argv.slice(2)) {
  const map: MapManifest = JSON.parse(readFileSync(`${dir}/map.json`, 'utf8')), bytes = writePacked(dir, map, gunzipSync(readFileSync(`${dir}/models.bin`)));
  console.log(`${dir}: ${map.models.length} models, coarse ${(bytes.lo / 1e3).toFixed(0)} KB, fine ${(bytes.hi / 1e3).toFixed(0)} KB`);
}
