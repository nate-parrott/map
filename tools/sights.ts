// How much of each landmark can be seen past the buildings, from the tiles alone: it draws them itself, no browser.
//   npx tsx tools/sights.ts TILES [TILES2] [--ids st-patricks,moma] [--zooms 15.5,16,16.6] [--turns -30,0,30,60] [--tilt 20] [--who] [--json OUT]
// TILES: a folder with map.json in it. A figure is the share (%) of the landmark's own outline that shows with it in the middle of the
// screen, facing the way `turns` says (the default is north, the only way people see who haven't switched turning on). --tilt adds to the
// camera's own (a drag adds 20 at most). --who names what stands in the way.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Camera } from '../src/engine/camera.ts';
import { latToY, lonToX, metersPerWorld } from '../src/shared/geo.ts';
import { BUILDING_BASE, buildingSize, cutPx, landmarkUnit, snug } from '../src/shared/style.ts';
import { INSTANCE_STRIDE, MODEL_STRIDE, type MapManifest, type NodeData, type TileHeader } from '../src/shared/format.ts';

const args = process.argv.slice(2), opt = (k: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const flag = (k: string) => { const i = args.indexOf(`--${k}`); if (i >= 0) args.splice(i, 1); return i >= 0; };
const nums = (s: string) => s.split(',').map(Number);
const zooms = nums(opt('zooms') ?? '15.5,16,16.6'), turns = nums(opt('turns') ?? '-30,0,30,60'), tilt = +(opt('tilt') ?? 0), json = opt('json'), who = flag('who');
/** what people look for that is lower than what stands around it */
const LOW = 'st-patricks,moma,nypl,grand-central,radio-city,carnegie-hall,flatiron,trinity-church,city-hall,nyse,oculus,fulton-center,woolworth,municipal-building,rock,chrysler,empire,citigroup,un,times-sq,duffy-sq,nyt-building,radiator-building,plaza-hotel,tiffanys,msg,moynihan,lincoln-center,chelsea-hotel,whitney,jefferson-market,washington-arch,cooper-union,new-museum,guggenheim,met,dakota,amnh,st-john,riverside-church,bull,red-cube,boro-hall,barclays,bam,savings-bank';
const ids = (opt('ids') ?? LOW).split(',');

type Mesh = { p: Float32Array; o: Float32Array; idx: Uint16Array };
type Thing = { x: number; y: number; rot: number; birth: number; w: number; d: number; h: number; scale: number; seed: number; anim: number; model: number };
class City {
  map: MapManifest; private bin: Buffer; private tiles = new Map<string, Thing[]>(); private meshes = new Map<string, Mesh>(); mpw: number; private vbytes: number;
  constructor(private dir: string) {
    this.map = JSON.parse(readFileSync(`${dir}/map.json`, 'utf8')); this.bin = gunzipSync(readFileSync(`${dir}/models.bin`));
    this.mpw = metersPerWorld(this.map.center[1]); this.vbytes = this.map.vertexBytes;
  }
  mesh(model: number, fine: boolean): Mesh {
    const key = `${model}${fine}`, have = this.meshes.get(key); if (have) return have;
    const r = this.map.models[model][fine ? 'hi' : 'lo'], idx = new Uint16Array(r.indexCount);
    for (let i = 0; i < idx.length; i++) idx[i] = this.bin.readUInt16LE(this.vbytes + (r.indexOffset + i) * 2);
    const n = idx.reduce((a, b) => Math.max(a, b), 0) + 1, p = new Float32Array(n * 3), o = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { p[i * 3 + k] = this.bin.readInt8(r.vertexOffset + i * MODEL_STRIDE + k) / 127; o[i * 3 + k] = this.bin.readInt16LE(r.vertexOffset + i * MODEL_STRIDE + 4 + k * 2) / 256; }
    const m = { p, o, idx }; this.meshes.set(key, m); return m;
  }
  tile(key: string): Thing[] {
    const have = this.tiles.get(key); if (have) return have;
    const file = `${this.dir}/${key}.clay`, out: Thing[] = []; this.tiles.set(key, out);
    if (!existsSync(file)) return out;
    const b = gunzipSync(readFileSync(file)), n = b.readUInt32LE(8), head: TileHeader = JSON.parse(b.toString('utf8', 12, 12 + n)), at = 12 + n + head.sections.inst[0], [z, tx, ty] = key.split('/').map(Number), k = 2 ** z;
    for (const run of head.runs) for (let i = run.start; i < run.start + run.count; i++) {
      const f = (j: number) => b.readFloatLE(at + i * INSTANCE_STRIDE + j * 4);
      if (f(6) > 0) out.push({ x: (tx + f(0)) / k, y: (ty + f(1)) / k, rot: f(2), birth: f(3), w: f(4), d: f(5), h: f(6), scale: f(7), seed: b[at + i * INSTANCE_STRIDE + 39], anim: f(11), model: run.proto });
    }
    return out;
  }
  around(x: number, y: number, reach: number, zoom: number) {
    const z = Math.max(this.map.minLevel, Math.min(this.map.maxLevel, Math.floor(zoom))), n = 2 ** z, out: Thing[] = [];
    for (let j = Math.floor((y - reach) * n); j <= (y + reach) * n; j++) for (let i = Math.floor((x - reach) * n); i <= (x + reach) * n; i++) for (const t of this.tile(`${z}/${i}/${j}`)) if (t.birth <= zoom && Math.abs(t.x - x) < reach && Math.abs(t.y - y) < reach) out.push(t);
    return out;
  }
  towers(x: number, y: number) { // as Renderer.towers
    const t = this.map.tall, u = (x - t.x) / t.cell - 0.5, v = (y - t.y) / t.cell - 0.5, i = Math.floor(u), j = Math.floor(v), mix = (a: number, b: number, k: number) => a + (b - a) * k;
    const at = (a: number, b: number) => (a < 0 || b < 0 || a >= t.cols || b >= t.rows ? 0 : (t.digits.charCodeAt(b * t.cols + a) - 48) / 9);
    return mix(mix(at(i, j), at(i + 1, j), u - i), mix(at(i, j + 1), at(i + 1, j + 1), u - i), v - j);
  }
}
/** share of a landmark seen, and who hides the rest */
function seen(city: City, l: NodeData, zoom: number, turn: number, k = 1): { share: number; by: string[] } {
  const cam = new Camera(); Object.assign(cam, { x: l.x, y: l.y, zoom, bearing: turn, tilt, towers: (x: number, y: number) => city.towers(x, y) });
  const { right, up, back } = cam.basis(), ws = cam.worldSize, size = (n: NodeData) => landmarkUnit(zoom, n.unitMeters, n.scale, city.mpw) * (n.full === undefined || zoom >= n.full ? 1 : 0.66 + 0.34 * Math.max(0, (zoom - n.birth) / (n.full - n.birth)) ** 2);
  const u = size(l), half = Math.ceil(Math.hypot(l.radius * 1.5, l.height) * u * k) + 2, W = half * 2, own = new Float32Array(W * W).fill(-1e9), front = new Float32Array(W * W).fill(-1e9), whose = new Int32Array(W * W).fill(-1);
  const draw = (m: Mesh, dims: number[], detail: number, x: number, y: number, rot: number, cut: number, to: Float32Array, tag: number) => {
    const c = Math.cos(rot), s = Math.sin(rot), n = m.p.length / 3, sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), ox = (x - l.x) * ws, oy = -(y - l.y) * ws;
    for (let i = 0; i < n; i++) {
      const px = m.p[i * 3] * dims[0] + m.o[i * 3] * detail, py = m.p[i * 3 + 1] * dims[1] + m.o[i * 3 + 1] * detail + dims[1], z = Math.min(cut, m.p[i * 3 + 2] * dims[2] + m.o[i * 3 + 2] * detail);
      const wx = ox + px * c - py * s, wy = oy + px * s + py * c;
      sx[i] = half + (wx * right[0] + wy * right[1]) * k; sy[i] = half + (wx * up[0] + wy * up[1] + z * up[2]) * k; sz[i] = wx * back[0] + wy * back[1] + z * back[2];
    }
    for (let t = 0; t < m.idx.length; t += 3) {
      const [a, b, d] = [m.idx[t], m.idx[t + 1], m.idx[t + 2]], area = (sx[b] - sx[a]) * (sy[d] - sy[a]) - (sx[d] - sx[a]) * (sy[b] - sy[a]);
      if (area <= 1e-6) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(sx[a], sx[b], sx[d]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(sx[a], sx[b], sx[d]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(sy[a], sy[b], sy[d]) - 0.5)), y1 = Math.min(W - 1, Math.floor(Math.max(sy[a], sy[b], sy[d]) - 0.5));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const X = i + 0.5, Y = j + 0.5, e0 = (sx[d] - sx[b]) * (Y - sy[b]) - (X - sx[b]) * (sy[d] - sy[b]), e1 = (sx[a] - sx[d]) * (Y - sy[d]) - (X - sx[d]) * (sy[a] - sy[d]), e2 = area - e0 - e1;
        if (e0 < 0 || e1 < 0 || e2 < 0) continue;
        const z = (e0 * sz[a] + e1 * sz[b] + e2 * sz[d]) / area, q = j * W + i;
        if (z > to[q]) { to[q] = z; if (tag >= 0) whose[q] = tag; }
      }
    }
  };
  draw(city.mesh(l.model, true), [0, 0, 0], u, l.x, l.y, l.rot, 1e9, own, -1);
  const bs = buildingSize(zoom, city.mpw), cut = cutPx(zoom, city.mpw), things = city.around(l.x, l.y, (half / k + 420) / ws, zoom);
  things.forEach((t, i) => {
    const kind = Math.floor(t.anim), fit = kind === 5 || kind === 6 ? snug(t.anim - kind, zoom, kind === 6) : 1, eff = (d: number) => fit * BUILDING_BASE * (d / BUILDING_BASE) ** bs.pow * bs.unit;
    draw(city.mesh(t.model, false), [eff(t.w) / 2, eff(t.d) / 2, eff(t.h) * bs.heightBoost], bs.unit * t.scale, t.x, t.y, t.rot, cut ? cut * (0.82 + 0.36 * ((t.seed * 0.381966) % 1)) : 1e9, front, i);
  });
  let all = 0, shown = 0; const by = new Map<number, number>();
  for (let q = 0; q < own.length; q++) if (own[q] > -1e8) { all++; if (front[q] > own[q] + 0.5) by.set(whose[q], (by.get(whose[q]) ?? 0) + 1); else shown++; }
  return { share: shown / all, by: [...by].sort((a, b) => b[1] - a[1]).slice(0, 4).filter(([, n]) => n > all * 0.04).map(([i, n]) => { const t = things[i]; return `${Math.round((n / all) * 100)}% ${city.map.models[t.model].name} ${Math.round(t.w)}x${Math.round(t.d)}x${Math.round(t.h)} z${t.birth.toFixed(1)}${Math.floor(t.anim) >= 5 ? ` fit ${(t.anim % 1).toFixed(1)}` : ''} at ${Math.round((t.x - l.x) * city.mpw)},${Math.round((l.y - t.y) * city.mpw)}`; }) };
}
if (!args.length) { console.error(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 6).join('\n')); process.exit(2); }
const cities = args.map((d) => new City(d)), saved: Record<string, number[][][]> = {}, all = cities.map(() => zooms.map(() => [] as number[]));
console.log(`share seen (%), facing ${turns.join(', ')}; camera tilt +${tilt}\n${''.padEnd(20)}${zooms.map((z) => `z${z}`.padEnd(turns.length * 4 * cities.length + 3 * cities.length)).join('')}`);
for (const id of ids) {
  const rows = cities.map((c) => { const l = c.map.nodes.find((n) => n.id === id && n.kind === 'landmark'); if (!l) return null; return zooms.map((z) => turns.map((t) => (l.birth > z ? { share: NaN, by: [] } : seen(c, l, z, t)))); });
  if (rows.some((r) => !r)) { console.log(id.padEnd(20) + 'not here'); continue; }
  saved[id] = rows.map((r) => r!.map((z) => z.map((s) => Math.round(s.share * 100))));
  rows.forEach((r, c) => r!.forEach((z, i) => z.forEach((s) => all[c][i].push(s.share))));
  console.log(id.padEnd(20) + zooms.map((_, i) => rows.map((r) => r![i].map((s) => String(Math.round(s.share * 100)).padStart(4)).join('')).join('  >') + '  |').join(''));
  if (who) zooms.forEach((z, i) => turns.forEach((t, j) => { const s = rows.at(-1)![i][j]; if (s.share < 0.7) console.log(`      z${z} facing ${t}: ${s.by.join('; ')}`); }));
}
const mean = (a: number[]) => { const b = a.filter((v) => !Number.isNaN(v)); return b.reduce((x, y) => x + y, 0) / b.length; }, under = (a: number[]) => a.filter((v) => v < 0.5).length;
zooms.forEach((z, i) => console.log(`z${z}: ${cities.map((_, c) => `mean ${(mean(all[c][i]) * 100).toFixed(0)}%, ${under(all[c][i])} of ${all[c][i].length} views under half`).join('  >  ')}`));
if (json) writeFileSync(json, JSON.stringify({ zooms, turns, tilt, saved }));
