// What stands in what close in: every landmark and shop against the buildings around it, and against each other. No browser.
//   npx tsx tools/clearing.ts TILES [--zooms 17.5,18,18.7] [--off] [--list 40]
// TILES: a folder with map.json, models.bin and the z16 tiles. --off: as if nothing made way.
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { overlap, Clearing, type Plan } from '../src/engine/clearing.ts';
import { Scene, type SceneNode } from '../src/engine/scene.ts';
import type { Tile } from '../src/engine/tiles.ts';
import { INSTANCE_STRIDE, type MapManifest } from '../src/shared/format.ts';
import { apart } from '../src/shared/pack.ts';
import { metersPerWorld } from '../src/shared/geo.ts';
import { OVERRIDES } from '../src/shared/overrides.ts';
import { drawnFront, pinUnit } from '../src/shared/style.ts';

const args = process.argv.slice(2), opt = (k: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const zooms = (opt('zooms') ?? '17.5,18,18.7').split(',').map(Number), list = +(opt('list') ?? 25), off = args.includes('--off'), dir = args[0], CUT = 0.1, TILT = 0.8, UP = 0.58;
const map: MapManifest = JSON.parse(readFileSync(`${dir}/map.json`, 'utf8')), raw = gunzipSync(readFileSync(`${dir}/models.bin`)), mpw = metersPerWorld(map.center[1]);
const scene = new Scene(map, true, off ? undefined : OVERRIDES.nyc, mpw), clearing = new Clearing(map, apart(map.models, map.vertexBytes, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) as ArrayBuffer).lo, mpw), tiles: Tile[] = [], L = map.maxLevel;
for (const key of map.tiles) {
  if (!key.startsWith(`${L}/`) || !existsSync(`${dir}/${key}.clay`)) continue;
  const b = gunzipSync(readFileSync(`${dir}/${key}.clay`)), n = b.readUInt32LE(8), head = JSON.parse(b.toString('utf8', 12, 12 + n)), [z, x, y] = key.split('/').map(Number), at = b.byteOffset + 12 + n + head.sections.inst[0], f = new Float32Array(b.buffer.slice(at, at + head.sections.inst[1]));
  tiles.push({ key, z, x, y, head, things: f, runs: head.runs.map((r: { proto: number; cell: number; start: number; count: number }) => ({ proto: r.proto, cell: r.cell, offset: r.start * INSTANCE_STRIDE, births: Float32Array.from({ length: r.count }, (_, i) => f[((r.start + i) * INSTANCE_STRIDE) / 4 + 3]) })) } as unknown as Tile);
}
console.log(`${tiles.length} tiles, ${tiles.reduce((n, t) => n + clearing.names(t).size, 0)} buildings with a name of ${tiles.reduce((n, t) => n + t.runs!.reduce((m, r) => m + (t.things![r.offset / 4 + 4] > 0 ? r.births.length : 0), 0), 0)}`);
const near = (x: number, y: number) => tiles.filter((t) => Math.abs(x * 2 ** L - t.x - 0.5) < 0.8 && Math.abs(y * 2 ** L - t.y - 0.5) < 0.8);
for (const z of zooms) {
  scene.shops(tiles, z);
  if (!off) { const had = scene.nodes.filter((n) => n.data.host).length; clearing.moveIn(tiles, scene.nodes, scene); console.log(`moved in: ${scene.nodes.filter((n) => n.data.host).length - had}`); }
  const ws = 512 * 2 ** z, up = scene.nodes.filter((n) => n.data.birth <= z && !(n.data.away && z >= n.data.away[0] && z <= n.data.away[1])), stand = up.filter((n) => clearing.stands(n, scene, z));
  const t0 = performance.now(), { size, gone } = off ? { size: new Map<SceneNode, number>(), gone: new Map<Tile, Set<number>>() } : clearing.settle(tiles, stand, scene, z), took = performance.now() - t0;
  let left = 0; for (const a of gone.values()) left += a.size;
  const rows: { id: string; worst: number; bad: string[] }[] = []; let nameless = 0, named = 0;
  for (const n of stand) {
    const p = clearing.plan(n, scene, z, size.get(n) ?? 1); if (!p) continue;
    const row = { id: n.data.name, worst: 0, bad: [] as string[] };
    for (const t of near(n.data.x, n.data.y)) { const f = t.things!, names = clearing.names(t); for (const r of t.runs!) for (let i = 0, o = r.offset / 4; i < r.births.length && r.births[i] <= z; i++, o += 12) {
      if (f[o + 4] <= 0 || gone.get(t)?.has(o)) continue;
      const v = overlap(clearing.building(t, o, z), p); if (v <= CUT) continue;
      if (names.has(o)) named++; else nameless++;
      row.worst = Math.max(row.worst, v); row.bad.push(`${names.has(o) ? 'named' : 'plain'} ${Math.round(f[o + 4])}x${Math.round(f[o + 5])}x${Math.round(f[o + 6])} ${Math.round(v * 100)}%`);
    } }
    if (row.bad.length) rows.push(row);
  }
  // signs and models against each other, on screen, looking north
  type Box = { n: SceneNode; x0: number; x1: number; y0: number; y1: number };
  const boxes: Box[] = up.filter((n) => !n.data.span).map((n) => {
    const d = n.data, x = d.x * ws, y = d.y * ws * TILT;
    if (d.kind === 'venue') {
      const u = pinUnit(z) * d.scale, on = d.host && scene.hosted(d, z) > 0, foot = y - (on ? drawnFront(d.host!, z, mpw).roof : d.base === undefined ? 0 : map.bases[d.base].top * scene.size(d, z, mpw)) * UP;
      return { n, x0: x - 3.1 * u, x1: x + 3.1 * u, y0: foot - 6.4 * u * UP * 1.1, y1: foot };
    }
    const p = clearing.plan(n, scene, z, size.get(n) ?? 1), u = scene.size(d, z, mpw) * (size.get(n) ?? 1), hw = p ? Math.abs(p.c) * p.hw + Math.abs(p.s) * p.hd : 3 * u, hd = p ? Math.abs(p.s) * p.hw + Math.abs(p.c) * p.hd : 1.5 * u;
    return { n, x0: x - hw, x1: x + hw, y0: y - hd * TILT - d.height * u * UP, y1: y + hd * TILT };
  });
  boxes.sort((a, b) => a.x0 - b.x0);
  const kinds = new Map<string, number>(), worst: [number, string][] = [], kind = (n: SceneNode) => (n.data.kind === 'venue' ? (n.local ? 'shop' : 'venue') : n.data.kind);
  boxes.forEach((a, i) => { for (let j = i + 1; j < boxes.length && boxes[j].x0 < a.x1; j++) { const b = boxes[j], w = Math.min(a.x1, b.x1) - b.x0, h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (h <= 0) continue; const v = (w * h) / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)); if (v < 0.25) continue; const k = [kind(a.n), kind(b.n)].sort().join('+'); kinds.set(k, (kinds.get(k) ?? 0) + 1); worst.push([v, `${k} ${a.n.data.name} / ${b.n.data.name} ${Math.round(v * 100)}%`]); } });
  const plans = stand.map((n) => ({ n, p: clearing.plan(n, scene, z, size.get(n) ?? 1)! })).filter((q) => q.p); let clash = 0; const pairs: string[] = [];
  plans.forEach((a, i) => { for (const b of plans.slice(i + 1)) { const v = overlap(a.p, b.p as Plan); if (v > CUT) { clash++; pairs.push(`${a.n.data.name} / ${b.n.data.name} ${Math.round(v * 100)}%`); } } });
  console.log(`\nz${z}: ${stand.length} stand on their own ground. In a building: ${rows.length} (${nameless} nameless buildings, ${named} named). In each other: ${clash}. Made way: ${left} things; drawn smaller: ${size.size}. ${took.toFixed(1)} ms for all\n  on screen, a quarter or more covered: ${[...kinds].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`).join(', ')}`);
  rows.sort((a, b) => b.bad.length * b.worst - a.bad.length * a.worst).slice(0, list).forEach((r) => console.log(`  ${r.id}: ${r.bad.slice(0, 6).join(', ')}`));
  if (pairs.length) console.log('  plans: ' + pairs.slice(0, list).join('; ')); 
  console.log('  screen: ' + worst.filter(([, s]) => s.includes('landmark')).sort((a, b) => b[0] - a[0]).slice(0, list).map((w) => w[1]).join('; '));
}
