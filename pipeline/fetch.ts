// Downloads what bake.ts needs: OSM vector tiles (Protomaps daily build) and transit timetables.
// Protomaps keeps only recent builds: pass a newer date if this one has expired.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PMTiles } from 'pmtiles';
import { MAX_SOURCE_LEVEL, type TileId, tileKey } from '../src/shared/region.ts';
import { CITY } from './city.ts';
import { LOTS } from './stock.ts';
import { detailTiles, levelTiles, OUTLINE } from './coverage.ts';

const BUILD = process.argv.find((a) => /^\d{8}$/.test(a)) ?? '20261214';
const pm = new PMTiles(`https://build.protomaps.com/${BUILD}.pmtiles`);

if (OUTLINE && !existsSync(OUTLINE)) {
  const res = await fetch('https://data.cityofnewyork.us/resource/gthc-hcne.geojson');
  if (!res.ok) throw new Error(`boroughs: ${res.status}`);
  mkdirSync(dirname(OUTLINE), { recursive: true });
  writeFileSync(OUTLINE, await res.text());
  console.log('borough outlines downloaded');
}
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

async function feed(name: string, url: string, files: string[]) {
  const dir = `data/${name}`;
  if (files.every((f) => existsSync(`${dir}/${f}`))) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/feed.zip`, new Uint8Array(await res.arrayBuffer()));
  execFileSync('unzip', ['-oq', `${dir}/feed.zip`, ...files, '-d', dir]);
  console.log(`${name} downloaded`);
}
const GTFS = ['shapes.txt', 'trips.txt', 'stops.txt', 'stop_times.txt', 'routes.txt'];
if (CITY.id === 'sf') {
  await feed('muni', 'https://muni-gtfs.apps.sfmta.com/data/muni_gtfs-current.zip', GTFS);
  await feed('bart', 'https://www.bart.gov/dev/schedules/google_transit.zip', GTFS);
} else {
  await feed('gtfs', 'https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip', GTFS);
  await feed('ferry', 'https://nycferry.connexionz.net/rtt/public/utility/gtfs.aspx', GTFS);
  for (const k of ['b', 'm', 'q', 'bx', 'si', 'busco']) await feed(`bus-${k}`, `https://rrgtfsfeeds.s3.amazonaws.com/gtfs_${k}.zip`, ['stops.txt']);
  if (!existsSync('data/stations.csv')) {
    // station complexes and whether each is in a tunnel, a cut or up on a viaduct
    const res = await fetch('https://data.ny.gov/api/views/39hk-dx4f/rows.csv?accessType=DOWNLOAD');
    if (!res.ok) throw new Error(`stations: ${res.status}`);
    writeFileSync('data/stations.csv', await res.text());
    console.log('MTA station list downloaded');
  }
  if (!existsSync(LOTS)) {
    // every tax lot (PLUTO): what kind of building is on it, how old, how tall
    const fields = 'latitude,longitude,lotarea,bldgclass,yearbuilt,numfloors,unitsres,proxcode,starts_with(ownername,"NYC HOUSING AUTH") as nycha';
    const res = await fetch(`https://data.cityofnewyork.us/resource/64uk-42ks.csv?$limit=2000000&$order=bbl&$where=${encodeURIComponent('latitude is not null and yearbuilt is not null')}&$select=${encodeURIComponent(fields)}`);
    if (!res.ok) throw new Error(`lots: ${res.status}`);
    writeFileSync(LOTS, await res.text());
    console.log('tax lots downloaded');
  }
}
