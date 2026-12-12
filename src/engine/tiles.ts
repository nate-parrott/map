import type { Buffer, Device } from '../gfx/device.ts';
import { INSTANCE_STRIDE, TILE_MAGIC, type MapManifest, type TileHeader } from '../shared/format.ts';
import type { Camera } from './camera.ts';
import type { Mat4 } from './math.ts';

export type TileRun = { proto: number; cell: number; offset: number; births: Float32Array };
export type Tile = {
  key: string; z: number; x: number; y: number;
  state: 'idle' | 'queued' | 'loading' | 'ready' | 'failed';
  children: Tile[]; parent: Tile | null;
  lastUsed: number; priority: number;
  head?: TileHeader; runs?: TileRun[];
  fillV?: Buffer; fillI?: Buffer; edgeV?: Buffer; edgeI?: Buffer; lineV?: Buffer; lineI?: Buffer; inst?: Buffer;
  /** what `inst` holds, for pointing at things: 12 floats each, see bake.ts */
  things?: Float32Array;
};
const MAX_READY = 150, PARALLEL = 10;

export async function fetchGzip(url: string): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`${url}: ${r.status}`);
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export class TileSet {
  readonly all = new Map<string, Tile>();
  readonly roots: Tile[] = [];
  visible: Tile[] = [];
  private frame = 0;
  private loading = 0;
  /** every loaded tile, so eviction never walks the whole city */
  private ready = new Set<Tile>();
  private wanted: Tile[] = [];
  /** Is this part of a tile (fractions of its side) in or near view this frame? */
  inView: (t: Tile, fx: number, fy: number, f: number) => boolean = () => true;
  onLoad: () => void = () => {};

  constructor(private device: Device, private base: string, private manifest: MapManifest) {
    for (const key of manifest.tiles) {
      const [z, x, y] = key.split('/').map(Number);
      this.all.set(key, { key, z, x, y, state: 'idle', children: [], parent: null, lastUsed: 0, priority: 0 });
    }
    for (const t of this.all.values()) {
      const p = this.all.get(`${t.z - 1}/${t.x >> 1}/${t.y >> 1}`);
      if (p) { t.parent = p; p.children.push(t); } else this.roots.push(t);
    }
  }

  /** `linger`: zoom the objects are still drawn for. While that is closer in than the camera, finer tiles already loaded stay. */
  update(cam: Camera, vp: Mat4, linger: number) {
    this.frame++;
    this.visible = [];
    this.wanted = [];
    const s = cam.worldSize;
    const dist0 = cam.distance, eye = cam.eye();
    const inView = (t: Tile, fx = 0, fy = 0, f = 1) => {
      const k = 1 / 2 ** t.z;
      const [x0, y0] = cam.toWorld((t.x + fx) * k, (t.y + fy) * k), w = k * s * f;
      let l = true, r = true, b = true, tp = true;
      for (let i = 0; i < 8; i++) {
        const x = x0 + (i & 1 ? w : 0), y = y0 - (i & 2 ? w : 0), z = i & 4 ? 130 : 0;
        const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12], cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13], cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
        // slack so shadows and oversized buildings from neighbours still appear
        const e = Math.abs(cw) * 1.12;
        if (cx > -e) l = false; if (cx < e) r = false; if (cy > -e) b = false; if (cy < e) tp = false;
      }
      return !(l || r || b || tp);
    };
    this.inView = inView;
    /** 2: needs its children. 1: would do by itself, but they are still shown until sizes catch up with a zoom out. */
    const wantsChildren = (t: Tile) => {
      if (t.children.length < 4) return 0;
      const k = 1 / 2 ** t.z;
      const [cx, cy] = cam.toWorld((t.x + 0.5) * k, (t.y + 0.5) * k), half = (k * s) / 2;
      // nearest point of the tile decides its level
      const dx = Math.max(Math.abs(eye[0] - cx) - half, 0), dy = Math.max(Math.abs(eye[1] - cy) - half, 0);
      const far = Math.max(0, Math.log2(Math.hypot(dx, dy, eye[2]) / dist0) - 0.12);
      if (t.z < Math.floor(cam.zoom - far + 1e-6)) return 2;
      return t.z < Math.floor(linger - far + 1e-6) && t.children.every((c) => c.state === 'ready' || !inView(c)) ? 1 : 0;
    };
    const covers = (t: Tile): boolean => {
      if (!inView(t)) return true;
      if (t.state === 'ready') return true;
      return wantsChildren(t) > 0 && t.children.every(covers);
    };
    const want = (t: Tile, priority: number) => { t.lastUsed = this.frame; if (t.state === 'idle') { t.priority = priority; this.wanted.push(t); } };
    const draw = (t: Tile) => { t.lastUsed = this.frame; this.visible.push(t); };
    const drawLoaded = (t: Tile, depth: number) => { if (!inView(t)) return; if (t.state === 'ready') draw(t); else if (depth > 0) for (const c of t.children) drawLoaded(c, depth - 1); };
    const visit = (t: Tile) => {
      if (!inView(t)) return;
      const finer = wantsChildren(t);
      if (finer) {
        if (finer === 1) want(t, 0); // about to take over
        // stand-in ancestor two levels up keeps fast zoom-outs and pans covered
        if (t.z % 2 === 1) want(t, 100 - t.z);
        if (t.state !== 'ready' || t.children.every(covers)) t.children.forEach(visit);
        else { draw(t); t.children.forEach(request); }
        return;
      }
      want(t, 0);
      if (t.state === 'ready') draw(t);
      else t.children.forEach((c) => drawLoaded(c, 2));
    };
    const request = (t: Tile) => { if (!inView(t)) return; if (wantsChildren(t)) t.children.forEach(request); else want(t, 0); };
    this.roots.forEach(visit);
    this.pump();
    this.evict();
  }

  private pump() {
    this.wanted.sort((a, b) => a.priority - b.priority);
    while (this.loading < PARALLEL && this.wanted.length) {
      const t = this.wanted.shift()!;
      if (t.state !== 'idle') continue;
      t.state = 'loading';
      this.loading++;
      fetchGzip(`${this.base}/${t.key}.clay?v=${this.manifest.version}`).then((buf) => this.upload(t, buf)).catch((e) => { console.warn(e); t.state = 'failed'; }).finally(() => { this.loading--; this.onLoad(); });
    }
  }
  private upload(t: Tile, buf: ArrayBuffer) {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== TILE_MAGIC) throw new Error(`${t.key}: not a clay tile`);
    const n = dv.getUint32(8, true), base = 12 + n;
    const head: TileHeader = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, n)));
    const sec = (k: keyof TileHeader['sections']) => new Uint8Array(buf, base + head.sections[k][0], head.sections[k][1]);
    const d = this.device;
    t.head = head;
    if (head.fillCount) { t.fillV = d.createBuffer('vertex', sec('fillV')); t.fillI = d.createBuffer('index', sec('fillI')); }
    if (head.edgeCount) { t.edgeV = d.createBuffer('vertex', sec('edgeV')); t.edgeI = d.createBuffer('index', sec('edgeI')); }
    if (head.sections.lineI[1]) { t.lineV = d.createBuffer('vertex', sec('lineV')); t.lineI = d.createBuffer('index', sec('lineI')); }
    const inst = sec('inst');
    if (inst.byteLength) {
      t.inst = d.createBuffer('vertex', inst);
      const f = (t.things = new Float32Array(inst.slice().buffer));
      t.runs = head.runs.map((r) => ({ proto: r.proto, cell: r.cell, offset: r.start * INSTANCE_STRIDE, births: Float32Array.from({ length: r.count }, (_, i) => f[((r.start + i) * INSTANCE_STRIDE) / 4 + 3]) }));
    } else t.runs = [];
    t.state = 'ready';
    this.ready.add(t);
  }
  private evict() {
    if (this.ready.size <= MAX_READY) return;
    const ready = [...this.ready];
    ready.sort((a, b) => a.lastUsed - b.lastUsed);
    for (const t of ready.slice(0, ready.length - MAX_READY)) {
      if (t.lastUsed >= this.frame - 1) break;
      for (const k of ['fillV', 'fillI', 'edgeV', 'edgeI', 'lineV', 'lineI', 'inst'] as const) { t[k]?.destroy(); t[k] = undefined; }
      t.things = undefined;
      t.state = 'idle';
      this.ready.delete(t);
    }
  }
}
