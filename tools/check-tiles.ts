// npx tsx tools/check-tiles.ts: zooming into a place whose finer tiles are still on their way keeps the
// finest tiles that are ready on screen, never a coarser one above them.
import assert from 'node:assert/strict';
import { Camera } from '../src/engine/camera.ts';
import { TileSet } from '../src/engine/tiles.ts';
import type { MapManifest } from '../src/shared/format.ts';
import { latToY, lonToX } from '../src/shared/geo.ts';

(globalThis as { fetch: unknown }).fetch = () => new Promise(() => {}); // nothing ever arrives
const lon = -73.957, lat = 40.714, keys: string[] = [];
// three by three z10 tiles around the place, down to z15
const x10 = Math.floor(lonToX(lon) * 1024), y10 = Math.floor(latToY(lat) * 1024);
for (let z = 10; z <= 15; z++) {
  const k = 2 ** (z - 10);
  for (let x = (x10 - 1) * k; x < (x10 + 2) * k; x++) for (let y = (y10 - 1) * k; y < (y10 + 2) * k; y++) keys.push(`${z}/${x}/${y}`);
}
const device = { createBuffer: () => ({ destroy() {} }), clipZ: 'zero-to-one' } as never;
const tiles = new TileSet(device, '/tiles', { tiles: keys, version: 1 } as unknown as MapManifest);
const cam = new Camera();
cam.width = 400; cam.height = 870; cam.x = lonToX(lon); cam.y = latToY(lat);
const levels = () => [...new Set(tiles.parts.map((p) => p.t.z))].sort();

for (const t of tiles.all.values()) if (t.z <= 12) t.state = 'ready';
cam.zoom = 12.5; tiles.update(cam, cam.viewProj(true), cam.zoom);
assert.deepEqual(levels(), [12]);
// in to z15, where nothing finer than z12 has come yet: z12 stays
cam.zoom = 15.2; tiles.update(cam, cam.viewProj(true), cam.zoom);
assert.deepEqual(levels(), [12]);
// one z14 tile arrives: it shows, and z12 fills the rest
const one = tiles.all.get(`14/${Math.floor(cam.x * 2 ** 14)}/${Math.floor(cam.y * 2 ** 14)}`)!; // the one in the middle
one.state = 'ready';
tiles.update(cam, cam.viewProj(true), cam.zoom);
assert.deepEqual(levels(), [12, 14]);
assert.ok(tiles.parts.every((p) => p.t.z === 14 || p.t.z === 12));
console.log('tiles ok');
