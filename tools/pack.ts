// Writes first.json, rest.json, models-lo.bin, models-late.bin and models-hi.bin (see pipeline/models/packed.ts) from a baked set's map.json and models.bin:
//   npx tsx tools/pack.ts <folder with the set's map.json and models.bin>...
// The bake and tools/repack.ts do this themselves; this is for sets from before, San Francisco for one.
// --stale leaves alone the sets that have them all, made from the map.json that is there (.github/workflows/page.yml).
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { MapManifest } from '../src/shared/format.ts';
import { PACKED, writePacked } from '../pipeline/models/packed.ts';

const args = process.argv.slice(2), stale = args.includes('--stale'), dirs = args.filter((a) => a !== '--stale');
if (!dirs.length) throw new Error('no folder given');
for (const dir of dirs) {
  const map: MapManifest = JSON.parse(readFileSync(`${dir}/map.json`, 'utf8'));
  const there = PACKED.every((f) => existsSync(`${dir}/${f}`));
  if (stale && there && JSON.parse(readFileSync(`${dir}/first.json`, 'utf8')).version === map.version) { console.log(`${dir}: up to date`); continue; }
  const bytes = writePacked(dir, map, gunzipSync(readFileSync(`${dir}/models.bin`)));
  console.log(`${dir}: ${map.models.length} models, coarse ${(bytes.lo / 1e3).toFixed(0)} KB and ${(bytes.late / 1e3).toFixed(0)} KB for closer in, fine ${(bytes.hi / 1e3).toFixed(0)} KB`);
}
