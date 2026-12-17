import { execFileSync } from 'node:child_process';
// Download SF vector tiles.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PMTiles } from 'pmtiles';
import { MAX_SOURCE_LEVEL, type TileId, tileKey } from '../src/shared/region.ts';
import { detailTiles, levelTiles } from './coverage.ts';

const BUILD = process.argv[2] ?? '20261214';
const pm = new PMTiles(`https://build.protomaps.com/${BUILD}.pmtiles`);

const want = new Map<string, TileId>();
for (const [z, tiles] of levelTiles()) if (z <= MAX_SOURCE_LEVEL) for (const t of tiles) want.set(tileKey(t), t);
for (const t of detailTiles()) want.set(tileKey(t), t);

const queue = [...want.values()].filter((t) => !existsSync(`data/osm/${tileKey(t)}.mvt`));
console.log(`${want.size} source tiles, ${queue.length} to download`);
let done = 0, bytes = 0;
await Promise.all(Array.from({ length: 20 }, async () => {
  for (let t = queue.pop(); t; t = queue.pop()) {
    const path = `data/osm/${tileKey(t)}.mvt`;
    let data: ArrayBuffer | undefined;
    for (let attempt = 0; ; attempt++) {
      try { data = (await pm.getZxy(t.z, t.x, t.y))?.data; break; }
      catch (e) { if (attempt > 4) throw e; await new Promise((r) => setTimeout(r, 500 * 2 ** attempt)); }
    }
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, new Uint8Array(data ?? new ArrayBuffer(0)));
    bytes += data?.byteLength ?? 0;
    if (++done % 100 === 0) console.log(`${done} tiles, ${(bytes / 1e6).toFixed(0)} MB`);
  }
}));
console.log(`done: ${done} tiles, ${(bytes / 1e6).toFixed(0)} MB`);


for (const [agency, url] of Object.entries({
  muni: 'https://muni-gtfs.apps.sfmta.com/data/muni_gtfs-current.zip',
  bart: 'https://www.bart.gov/dev/schedules/google_transit.zip',
})) {
  const dir = 'data/' + agency;
  mkdirSync(dir, { recursive: true });
  execFileSync('curl', ['-fsSL', '--retry', '2', url, '-o', dir + '/feed.zip']);
  execFileSync('unzip', ['-oq', dir + '/feed.zip', 'routes.txt', 'trips.txt', 'stop_times.txt', 'shapes.txt', 'stops.txt', '-d', dir]);
}
