import type { Buffer, Device } from '../gfx/device.ts';
import { INSTANCE_STRIDE, TILE_MAGIC, type MapManifest, type TileHeader } from '../shared/format.ts';
import { fillKind, lineClass } from '../shared/style.ts';
import type { Camera } from './camera.ts';
import type { Mat4 } from './math.ts';

export type TileRun = { proto: number; cell: number; offset: number; births: Float32Array };
export type Tile = {
  key: string; z: number; x: number; y: number;
  state: 'idle' | 'queued' | 'loading' | 'ready' | 'failed';
  children: Tile[]; parent: Tile | null;
  lastUsed: number; lastDrawn: number; priority: number;
  /** how much of it has arrived, 0–1 */
  got?: number;
  /** downloads of it that failed in a row */
  misses?: number;
  head?: TileHeader; runs?: TileRun[];
  fillV?: Buffer; fillI?: Buffer; edgeV?: Buffer; edgeI?: Buffer; lineV?: Buffer; lineI?: Buffer; inst?: Buffer;
  /** those of `inst` that have someone in them, see Clearing.kept */
  some?: Buffer;
  /** what `inst` holds, for pointing at things: 12 floats each, see bake.ts */
  things?: Float32Array;
  /** which of its cells × cells have water in them */
  wet?: Uint8Array;
};
/** A tile to draw, all of it or the square of it that stands in for a finer tile still on its way (`n` squares to a side, this one at `x`, `y`). */
export type Part = { t: Tile; n: number; x: number; y: number };
export const within = (p: Part, u: number, v: number) => u * p.n >= p.x && u * p.n < p.x + 1 && v * p.n >= p.y && v * p.n < p.y + 1;
const MAX_READY = 150, PARALLEL = 10;
/** A tile that didn't come (a tunnel, a flaky network) may be asked for again after 2 s, then 4 s, 8 s and at most this many ms. */
const RETRY_MAX = 15e3;
/** How far past the edge of the screen tiles are fetched (1 = not at all), and how many of those at a time. */
const AHEAD = 1.75, PARALLEL_AHEAD = 5, AHEAD_PRIORITY = 200;

/** The cells of a tile that a triangle of water touches. A tile with only a fountain or a pool in it has none. */
function wetCells(cells: number, buf: ArrayBuffer, vertices: number, indices: number, count: number): Uint8Array {
  const wet = new Uint8Array(cells * cells);
  if (!count) return wet.fill(1);
  const water = fillKind.water, p = new Int16Array(buf, vertices), kind = new Uint8Array(buf, vertices), idx = new Uint32Array(buf, indices, count), k = cells / 8192;
  let area = 0;
  for (let i = 0; i < count; i += 3) {
    if (kind[idx[i] * 8 + 4] !== water) continue;
    const x = [0, 1, 2].map((q) => p[idx[i + q] * 4] * k), y = [0, 1, 2].map((q) => p[idx[i + q] * 4 + 1] * k), clamp = (v: number) => Math.max(0, Math.min(cells - 1, Math.floor(v)));
    area += Math.abs((x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])) / 2;
    for (let cy = clamp(Math.min(...y)); cy <= clamp(Math.max(...y)); cy++) for (let cx = clamp(Math.min(...x)); cx <= clamp(Math.max(...x)); cx++) {
      if (wet[cy * cells + cx]) continue;
      // apart if some side of the triangle has the whole cell beyond it
      let apart = false;
      for (let q = 0; q < 3 && !apart; q++) {
        const a = q, b = (q + 1) % 3, c = (q + 2) % 3, nx = y[a] - y[b], ny = x[b] - x[a], s = Math.sign(nx * (x[c] - x[a]) + ny * (y[c] - y[a]));
        apart = [0, 1, 2, 3].every((m) => s * (nx * (cx + (m & 1) - x[a]) + ny * (cy + (m >> 1) - y[a])) <= 0);
      }
      if (!apart) wet[cy * cells + cx] = 1;
    }
  }
  return area < cells * cells * 0.004 ? wet.fill(0) : wet;
}

/** Leaves out the tile's own rails (six indices to a piece) wherever `covered` says another line is drawn over them. */
function uncover(t: Tile, buf: ArrayBuffer, vertices: number, indices: number, count: number, covered: (x: number, y: number) => boolean) {
  const p = new Int16Array(buf, vertices), cls = new Uint8Array(buf, vertices), idx = new Uint32Array(buf, indices, count), k = 1 / 2 ** t.z;
  const at = (a: number, b: number, f: number) => covered((t.x + (p[a * 8] + (p[b * 8] - p[a * 8]) * f) / 8192) * k, (t.y + (p[a * 8 + 1] + (p[b * 8 + 1] - p[a * 8 + 1]) * f) / 8192) * k);
  for (let i = 0; i < count; i += 6) {
    const a = idx[i], b = idx[i + 4];
    if (cls[a * 16 + 8] === lineClass.rail && at(a, b, 0) && at(a, b, 0.5) && at(a, b, 1)) idx.fill(a, i, i + 6);
  }
}

/** `progress` hears how much of it has arrived, 0–1 */
export async function fetchGzip(url: string, progress?: (part: number) => void, signal?: AbortSignal): Promise<ArrayBuffer> {
  const r = await fetch(url, { signal });
  if (!r.ok || !r.body) throw new Error(`${url}: ${r.status}`);
  const size = Number(r.headers.get('Content-Length'));
  let got = 0, body = r.body;
  if (progress && size) body = body.pipeThrough(new TransformStream({ transform(chunk, out) { got += chunk.byteLength; progress(Math.min(1, got / size)); out.enqueue(chunk); } }));
  return new Response(body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export class TileSet {
  readonly all = new Map<string, Tile>();
  readonly roots: Tile[] = [];
  /** every tile on screen, and which parts of each to draw: together they cover every place once */
  visible: Tile[] = [];
  parts: Part[] = [];
  /** how many tiles this view is still waiting for */
  missing = 0;
  /** how much of what it needs has arrived, 0–1; how many of those tiles never will */
  part = 0; lost = 0;
  private frame = 0;
  private loading = 0;
  /** every loaded tile, so eviction never walks the whole city */
  private ready = new Set<Tile>();
  private wanted: Tile[] = [];
  /** Is this part of a tile (fractions of its side) in or near view this frame? */
  inView: (t: Tile, fx: number, fy: number, f: number) => boolean = () => true;
  onLoad: () => void = () => {};
  /** Does a line of another layer run here (world units)? The tile's own rails give way to it. */
  covered: ((x: number, y: number) => boolean) | null = null;
  /** Tiles asked for ahead of the rest of the map are unpacked once this is called. */
  open!: () => void; private opened = new Promise<void>((f) => { this.open = () => { this.isOpen = true; f(); }; }); private isOpen = false;

  constructor(private device: Device, private base: string, private manifest: MapManifest) {
    for (const key of manifest.tiles) {
      const [z, x, y] = key.split('/').map(Number);
      this.all.set(key, { key, z, x, y, state: 'idle', children: [], parent: null, lastUsed: 0, lastDrawn: 0, priority: 0 });
    }
    for (const t of this.all.values()) {
      const p = this.all.get(`${t.z - 1}/${t.x >> 1}/${t.y >> 1}`);
      if (p) { t.parent = p; p.children.push(t); } else this.roots.push(t);
    }
  }

  /** Fetches what a view needs, without a picture of it. */
  ask(cam: Camera) { this.update(cam, cam.viewProj(this.device.clipZ === 'zero-to-one'), cam.zoom); }
  /** `linger`: zoom the objects are still drawn for. While that is closer in than the camera, finer tiles already loaded stay. */
  update(cam: Camera, vp: Mat4, linger: number) {
    this.frame++;
    this.visible = [];
    this.parts = [];
    this.wanted = [];
    this.missing = this.lost = 0;
    let needed = 0, got = 0;
    const s = cam.worldSize;
    const dist0 = cam.distance, eye = cam.eye();
    const inView = (t: Tile, fx = 0, fy = 0, f = 1, slack = 1.12) => {
      const k = 1 / 2 ** t.z;
      const [x0, y0] = cam.toWorld((t.x + fx) * k, (t.y + fy) * k), w = k * s * f;
      let l = true, r = true, b = true, tp = true;
      for (let i = 0; i < 8; i++) {
        const x = x0 + (i & 1 ? w : 0), y = y0 - (i & 2 ? w : 0), z = i & 4 ? 130 : 0;
        const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12], cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13], cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
        // slack so shadows and oversized buildings from neighbours still appear
        const e = Math.abs(cw) * slack;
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
    const want = (t: Tile, priority: number) => { if (t.state === 'idle' && t.lastUsed !== this.frame) { t.priority = priority; this.wanted.push(t); } t.lastUsed = this.frame; };
    const draw = (t: Tile, n = 1, x = 0, y = 0) => { if (t.lastDrawn !== this.frame) this.visible.push(t); t.lastUsed = t.lastDrawn = this.frame; this.parts.push({ t, n, x, y }); };
    /**
     * Anything loaded that belongs on screen here, this tile included? Looks `depth` levels past the tiles that are wanted.
     * (A tile that is ready counts even when finer ones are wanted: zooming in, it stands in for them rather than its own parent.)
     */
    const some = (t: Tile, depth: number): boolean => inView(t) && (t.state === 'ready' || (wantsChildren(t) ? t.children.some((c) => some(c, depth)) : depth > 0 && t.children.some((c) => some(c, depth - 1))));
    // What is on screen stays: a tile still loading leaves only its own square to the nearest coarser tile `under` it that is ready.
    const fill = (t: Tile, under: Tile | null, depth: number) => {
      if (!inView(t)) return;
      const finer = wantsChildren(t), next = finer ? depth : depth - 1;
      if (!finer && t.state === 'ready') draw(t);
      else if ((finer || depth > 0) && t.children.some((c) => some(c, next))) { const u = t.state === 'ready' ? t : under; for (const c of t.children) fill(c, u, next); }
      else if (t.state === 'ready') draw(t);
      else if (under) { const n = 2 ** (t.z - under.z); draw(under, n, t.x - under.x * n, t.y - under.y * n); }
    };
    const fetch = (t: Tile, slack: number, priority: number) => {
      if (!inView(t, 0, 0, 1, slack)) return;
      const finer = wantsChildren(t);
      // the coarser tiles above stand in during fast pans and zoom-outs; one about to take over is needed now
      want(t, finer === 2 ? priority + 100 - t.z : priority);
      if (finer !== 2 && !priority) {
        needed++; got += t.state === 'ready' ? 1 : t.got ?? 0;
        if (t.state === 'failed') this.lost++; else if (t.state !== 'ready') this.missing++;
      }
      if (finer) for (const c of t.children) fetch(c, slack, priority);
    };
    for (const t of this.roots) { fill(t, null, 2); fetch(t, 1.12, 0); }
    this.part = needed ? got / needed : 1;
    for (const t of this.roots) fetch(t, AHEAD, AHEAD_PRIORITY);
    this.pump();
    this.evict();
  }

  private pump() {
    this.wanted.sort((a, b) => a.priority - b.priority);
    while (this.loading < PARALLEL && this.wanted.length) {
      const t = this.wanted.shift()!;
      if (t.state !== 'idle') continue;
      if (t.priority && (!this.isOpen || (t.priority >= AHEAD_PRIORITY && this.loading >= PARALLEL_AHEAD))) break; // (nothing extra before the first view is there)
      t.state = 'loading'; t.got = 0;
      this.loading++;
      fetchGzip(`${this.base}/${t.key}.clay?v=${this.manifest.version}`, (p) => { t.got = p; }, this.stop.signal).then(async (buf) => { await this.opened; if (!this.gone) this.upload(t, buf); }).catch((e) => { t.state = 'failed'; if (!this.gone) { console.warn(e); this.later(t); } }).finally(() => { this.loading--; this.onLoad(); });
    }
  }
  /** Until then it counts as lost, which is what stops a trip to another year. */
  private later(t: Tile) {
    t.misses = (t.misses ?? 0) + 1;
    setTimeout(() => { if (!this.gone && t.state === 'failed') { t.state = 'idle'; this.onLoad(); } }, Math.min(RETRY_MAX, 1000 * 2 ** t.misses));
  }
  private upload(t: Tile, buf: ArrayBuffer) {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== TILE_MAGIC) throw new Error(`${t.key}: not a clay tile`);
    const n = dv.getUint32(8, true), base = 12 + n;
    const head: TileHeader = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, n)));
    const sec = (k: keyof TileHeader['sections']) => new Uint8Array(buf, base + head.sections[k][0], head.sections[k][1]);
    const d = this.device;
    t.head = head;
    t.wet = wetCells(head.cells, buf, base + head.sections.fillV[0], base + head.sections.fillI[0], head.fillCount);
    if (head.fillCount) { t.fillV = d.createBuffer('vertex', sec('fillV')); t.fillI = d.createBuffer('index', sec('fillI')); }
    if (head.edgeCount) { t.edgeV = d.createBuffer('vertex', sec('edgeV')); t.edgeI = d.createBuffer('index', sec('edgeI')); }
    if (this.covered && head.sections.lineI[1]) uncover(t, buf, base + head.sections.lineV[0], base + head.sections.lineI[0], head.sections.lineI[1] / 4, this.covered);
    if (head.sections.lineI[1]) { t.lineV = d.createBuffer('vertex', sec('lineV')); t.lineI = d.createBuffer('index', d.lead(new Uint32Array(buf, base + head.sections.lineI[0], head.sections.lineI[1] / 4))); }
    const inst = sec('inst');
    if (inst.byteLength) {
      t.inst = d.createBuffer('vertex', inst);
      const f = (t.things = new Float32Array(inst.slice().buffer));
      t.runs = head.runs.map((r) => ({ proto: r.proto, cell: r.cell, offset: r.start * INSTANCE_STRIDE, births: Float32Array.from({ length: r.count }, (_, i) => f[((r.start + i) * INSTANCE_STRIDE) / 4 + 3]) }));
    } else t.runs = [];
    t.state = 'ready'; t.misses = 0;
    this.ready.add(t);
  }
  private free(t: Tile) {
    for (const k of ['fillV', 'fillI', 'edgeV', 'edgeI', 'lineV', 'lineI', 'inst', 'some'] as const) { t[k]?.destroy(); t[k] = undefined; }
    t.things = undefined;
    t.state = 'idle';
    this.ready.delete(t);
  }
  private gone = false; private stop = new AbortController();
  dispose() { this.gone = true; this.stop.abort(); this.wanted = []; this.onLoad = () => {}; for (const t of [...this.ready]) this.free(t); }
  private evict() {
    if (this.ready.size <= MAX_READY) return;
    const ready = [...this.ready];
    ready.sort((a, b) => a.lastUsed - b.lastUsed);
    for (const t of ready.slice(0, ready.length - MAX_READY)) {
      if (t.lastUsed >= this.frame - 1) break;
      this.free(t);
    }
  }
}
