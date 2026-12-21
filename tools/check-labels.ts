// Labels fade in and out rather than popping: `npx tsx tools/check-labels.ts`
import type { Device } from '../src/gfx/device.ts';
import { LabelLayer, type Placed } from '../src/engine/labels.ts';
import type { LabelData } from '../src/shared/format.ts';

let verts = new Float32Array(0);
const device = { createTexture: () => ({}), createBuffer: () => ({}), writeTexture: () => {}, writeBuffer: (_b: unknown, _o: number, d: Float32Array) => { verts = d.slice(); } } as unknown as Device;
const layer = new LabelLayer(device, () => ({ width: 80, height: 20, data: new Uint8ClampedArray(80 * 20 * 4) }), 1);
const hood = (text: string, x: number): LabelData => ({ text, x, y: 0, kind: 'hood', min: 11, max: 14, rank: 0 });
const a = hood('WILLIAMSBURG', 0), b = hood('GREENPOINT', 0);
let bad = 0;
const expect = (what: string, ok: boolean) => { if (!ok) { bad++; console.error(`FAIL ${what}`); } };
// what label.wgsl draws: opacity from u's whole steps of 2, and u back in 0..1
const drawn = () => { const out: { a: number; u: number; x: number }[] = []; for (let i = 0; i < verts.length; i += 16) { const k = Math.floor(verts[i + 2] * 0.5); out.push({ a: 1 - k / 255, u: verts[i + 2] - k * 2, x: verts[i] }); } return out; };
const at = (l: LabelData, x: number): Placed => ({ label: l, x, y: 100, rank: 0 });

layer.layout([at(a, 200)], 800, 600, [], false, 16);
expect('a new name starts nearly see-through', drawn().length === 1 && drawn()[0].a < 0.2);
expect('u stays inside the atlas', drawn().every((q) => q.u >= 0 && q.u <= 1));
for (let t = 0; t < 10; t++) layer.layout([at(a, 200)], 800, 600, [], false, 16);
expect('and is solid within a fifth of a second', drawn()[0].a === 1 && !layer.fading);
// zoomed out of its range: it goes on being drawn, moving with the map, then goes
layer.layout([], 800, 600, [], false, 16, [at(a, 240)]);
expect('a name leaving its zoom range fades where the map puts it', drawn().length === 1 && drawn()[0].a < 1 && drawn()[0].a > 0.5 && Math.abs(drawn()[0].x - 200) < 1 && layer.fading);
expect('and takes no taps', layer.pick(240, 100) === null);
for (let t = 0; t < 10; t++) layer.layout([], 800, 600, [], false, 16, layer.has(a) ? [at(a, 240)] : []);
expect('and is gone within a fifth of a second', drawn().length === 0 || verts.length === 0 || !layer.has(a));
expect('nothing is left fading', !layer.fading);
// crowded out by a stronger name: one fades out underneath as the other fades in
for (let t = 0; t < 12; t++) layer.layout([at(b, 300)], 800, 600, [], false, 16);
layer.layout([{ ...at(a, 300), rank: -5 }, at(b, 300)], 800, 600, [], false, 16);
expect('the newcomer that wins its place fades in on top of the one it pushed out', layer.has(b) && layer.has(a) && drawn().length === 2);
if (bad) process.exit(1);
console.log('labels ok');
