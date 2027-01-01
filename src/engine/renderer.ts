import type { BlendMode, Buffer, Device, Pipeline, RenderPass, Texture, VertexLayout } from '../gfx/device.ts';
import { type Bygones, INSTANCE_STRIDE, type LabelData, MODEL_STRIDE, type MapManifest, type MeshRange, type NodeData, type Rest } from '../shared/format.ts';
import { metersPerWorld, xToLon, yToLat } from '../shared/geo.ts';
import { buildingSize, BUILDING_BASE, cutPx, drawnFront, effectiveMeters, FILLS, frontUnit, GROW_ZOOMS, hexToRgb, leafZoom, LINE_CLASSES, lineWidth, lotUnit, pxPerMeter, REAL, shiftAlong, SIDEWALK, SIGN_BACK, snug, stops, streetness, TRANSIT_FIRST_CLASS, TRANSIT_WIDTH } from '../shared/style.ts';
import type { City } from '../shared/cities.ts';
import { OVERRIDES } from '../shared/overrides.ts';
import { type Camera, project } from './camera.ts';
import { density, type Elevation, HEIGHT, originX, originY, WIDTH } from './elevation.ts';
import type { Era } from '../shared/eras.ts';
import { clearDay, type Env, grade, light as lightOf } from './env.ts';
import { LabelLayer, type Placed, type TextRasterizer } from './labels.ts';
import type { Ghosts } from './ghosts.ts';
import { type Ibx, IBX_LAYOUT } from './ibx.ts';
import { BALLOON_LAYOUT, Balloons, pose, STRING_LAYOUT } from './balloons.ts';
import { Cabin, CABIN_LAYOUT } from './cabin.ts';
import { CLOTH, CLOTH_AT, FLAG_LAYOUT, Flags, POLE } from './flags.ts';
import { Events } from './events.ts';
import type { Extras } from './extras.ts';
import { GIRTH, STRING, Room } from './room.ts';
import { Growth } from './growth.ts';
import { railUnit } from './bygone.ts';
import { type Guide, Trail } from './trail.ts';
import { tiny, vehicleUnit } from '../shared/style.ts';
import { Tracks } from './tracks.ts';
import { Life, type Put } from './life.ts';
import { present, up, type Wave } from './passage.ts';
import { Clearing } from './clearing.ts';
import { Scene, type SceneNode } from './scene.ts';
import { slim, type Slim } from './slim.ts';
import { apart, joined, type Meshes, unpack } from '../shared/pack.ts';
import { TransitNet } from './transit.ts';
import { clamp, lerp, mat4, type Mat4, mul, normalize, smoothstep, type Vec3 } from './math.ts';
import { fetchGzip, type Tile, TileSet, within } from './tiles.ts';

const OCCL_HEIGHT = 150;     // px of height the occlusion map can represent
const FILL_AT = 140, LINE_AT = FILL_AT + 256;
const HISTORY = FILL_AT + 32 * 4 * 4;
const RISE = HISTORY + 16;
const SINK = 340; // ms the everyday buildings take to go or to come back
const NIGHT = RISE + 4;
const WAVE = NIGHT + 24;
const FRAME_FLOATS = WAVE + 8;
const MAX_DYN = 6144;
const DRAW_STRIDE = 256;     // bytes; matches the strictest uniform alignment
const MAX_DRAWS = 384;
/** Miniature: the widest blur, in screen heights; how much of the way to the edge is sharp; pixels per css pixel of what is blurred. */
const BLUR = 0.0125, IN_FOCUS = 0.24, BLUR_DPR = 1.25;
/** and the zooms between which it comes in: further out one looks for the way, not at a model */
const BLUR_FROM = 16.4, BLUR_FULL = 17.6;
/** px from the top that the search bar and its buttons cover */
const SEARCH_BAR = 62;
/** zooms from which trains and stations say which routes they are */
const TRAIN_SIGNS = 14.6, STATION_ROUTES = 14;
/** Objects grow and shrink this much behind the zoom: time constant in ms, and zoom levels at most. */
const EASE = 150, EASE_MAX = 0.6;

const MODEL_LAYOUT: VertexLayout[] = [
  { stride: MODEL_STRIDE, step: 'vertex', attributes: [
    { location: 0, format: 'snorm8x4', offset: 0 }, { location: 1, format: 'sint16x4', offset: 4 }, { location: 2, format: 'snorm8x4', offset: 12 },
    { location: 3, format: 'unorm8x4', offset: 16 }, { location: 4, format: 'sint16x2', offset: 20 } ] },
  { stride: INSTANCE_STRIDE, step: 'instance', attributes: [
    { location: 5, format: 'float32x4', offset: 0 }, { location: 6, format: 'float32x4', offset: 16 }, { location: 7, format: 'unorm8x4', offset: 32 }, { location: 8, format: 'uint8x4', offset: 36 }, { location: 9, format: 'float32x2', offset: 40 } ] },
];
const FILL_LAYOUT: VertexLayout[] = [{ stride: 8, step: 'vertex', attributes: [{ location: 0, format: 'sint16x2', offset: 0 }, { location: 1, format: 'uint8x4', offset: 4 }] }];
const EDGE_LAYOUT: VertexLayout[] = [{ stride: 12, step: 'vertex', attributes: [{ location: 0, format: 'sint16x2', offset: 0 }, { location: 1, format: 'snorm8x4', offset: 4 }, { location: 2, format: 'uint8x4', offset: 8 }] }];
const LINE_LAYOUT: VertexLayout[] = [{ stride: 16, step: 'vertex', attributes: [{ location: 0, format: 'sint16x2', offset: 0 }, { location: 1, format: 'snorm8x4', offset: 4 }, { location: 2, format: 'uint8x4', offset: 8 }, { location: 3, format: 'uint16x2', offset: 12 }] }];
const ROUTE_LAYOUT: VertexLayout[] = [{ stride: 40, step: 'vertex', attributes: [{ location: 0, format: 'float32x2', offset: 0 }, { location: 1, format: 'float32x2', offset: 8 }, { location: 2, format: 'float32x2', offset: 16 }, { location: 3, format: 'float32x3', offset: 24 }, { location: 4, format: 'unorm8x4', offset: 36 }] }];
const BERTH_LAYOUT: VertexLayout[] = [{ stride: 28, step: 'vertex', attributes: [{ location: 0, format: 'float32x2', offset: 0 }, { location: 1, format: 'float32x2', offset: 8 }, { location: 2, format: 'float32x2', offset: 16 }, { location: 3, format: 'unorm8x4', offset: 24 }] }];
const LABEL_LAYOUT: VertexLayout[] = [{ stride: 16, step: 'vertex', attributes: [{ location: 0, format: 'float32x2', offset: 0 }, { location: 1, format: 'float32x2', offset: 8 }] }];

/** Everything that trades looks for speed. Safe to change between frames via `setQuality`. */
export type Quality = {
  /** smooth edges */
  msaa: boolean;
  /** shadow map size (0 = none), samples per pixel (1 few, 2 full), contact shading on/off */
  shadow: number; shadowSoft: 1 | 2; occlusion: boolean;
  /** a still view redraws its shade every nth frame */
  shadeEvery: number;
  /** holds objects back by this many zoom levels; mesh detail (1 = normal, higher = finer) */
  hold: number; mesh: number;
  /** roofs, windows and walls close up */
  detail: boolean;
  trees: boolean; grain: boolean; /** water shows what stands beside it */ mirror: boolean; weather: boolean; streets: boolean; vehicles: boolean; wildlife: boolean; clouds: boolean;
};
export const FULL_QUALITY: Quality = { msaa: true, shadow: 2048, shadowSoft: 2, occlusion: true, shadeEvery: 2, hold: 0, mesh: 1, detail: true, trees: true, grain: true, mirror: true, weather: true, streets: true, vehicles: true, wildlife: true, clouds: true };
const OCCL = 384;
/** how far the ground gives way to models in the depth test */
const UNDER = { constant: 8, slope: 4 };
/** While the map only slides, its shade and (with hills) its flat sheet are kept for this many frames and moved along. */
const KEEP_SHADE = 4, KEEP_SHEET = 2;
/** px the map may slide under either before it is redrawn anyway */
const SLACK = 24, SHEET_SLACK = 40;
/** Water: how far (px) from it something may stand and still be mirrored, and the mirror's pixels per css pixel at most. */
const MIRROR_REACH: [zoom: number, px: number][] = [[13, 80], [15, 190]], MIRROR_DPR = 1;
/** With hills: how much more than the screen the flat sheet covers (lifting moves the map mostly up and down), and the mesh's cells in px. */
const SHEET_W = 1.25, SHEET_H = 1.5, MESH = 5;
/** Where the camera was when something was drawn for later frames. */
type Stand = { x: number; y: number; ws: number };
type ModelBatch = { /** seen from a helicopter, what is small or far: neither in the water nor in the shade between houses */ minor: boolean; model: number; coarse: boolean; airborne: boolean; shadow: boolean; buffer: Buffer; offset: number; count: number; draw: number; /** near enough to water to show in it */ wet: boolean; /** every instance of the run is out: the next cell's run may join on */ full: boolean };
type Dyn = { /** 0..1: how far it has risen */ show?: number; /** px: how tall it is, if it is too big to come and go but by the ground */ tall?: number; model: number; airborne: boolean; x: number; y: number; rot: number; span: number; unit: number; lift: number; anim: number; tint: [number, number, number]; mark: number; front: number; shadow: boolean; stays?: boolean };
const WHITE: [number, number, number] = [1, 1, 1];
export const MARK_TINT: [number, number, number] = [1, 0.70, 0.16];

/** One set per device: every city and year on it is drawn the same way. */
const PIPES = new WeakMap<Device, Pipes>();
type Pipes = ReturnType<typeof makePipes>;
function pipesOf(device: Device) { let p = PIPES.get(device); if (!p) PIPES.set(device, (p = makePipes(device))); return p; }
function makePipes(device: Device) {
  const pipe = (label: string, shader: string, buffers: VertexLayout[], blend: BlendMode, depth: 'off' | 'test' | 'test-write', cull: 'none' | 'back' | 'front', depthBias?: { constant: number; slope: number }) => device.createPipeline({ label, shader, buffers, blend, depth, cull, depthBias });
  return {
    terrain: pipe('terrain', 'terrain', [{ stride: 8, step: 'vertex', attributes: [{ location: 0, format: 'float32x2', offset: 0 }] }], 'none', 'test-write', 'none'),
    // The flat map comes after the models, so what they hide is never shaded. Pushed back a little for the parts that reach below ground.
    fill: pipe('fill', 'fill', FILL_LAYOUT, 'none', 'test', 'none', UNDER),
    // over another year's
    fillOver: pipe('fill over', 'fill', FILL_LAYOUT, 'alpha', 'test', 'none', UNDER),
    edge: pipe('edge', 'edge', EDGE_LAYOUT, 'alpha', 'test', 'none', UNDER),
    line: pipe('line', 'line', LINE_LAYOUT, 'alpha', 'test', 'none', UNDER),
    ground: pipe('ground', 'ground', [], 'multiply', 'test', 'none', UNDER),
    model: pipe('model', 'model', MODEL_LAYOUT, 'none', 'test-write', 'back'),
    // only while something is coming up and see-through: opaque is much cheaper
    rising: pipe('rising', 'model', MODEL_LAYOUT, 'alpha', 'test-write', 'back'),
    plain: pipe('model plain', 'model_plain', MODEL_LAYOUT, 'none', 'test-write', 'back'),
    plainRising: pipe('rising plain', 'model_plain', MODEL_LAYOUT, 'alpha', 'test-write', 'back'),
    // what is gone: its depth first, so that only its outside shows
    ghostDepth: pipe('ghost depth', 'ghost', MODEL_LAYOUT, 'keep', 'test-write', 'back'),
    ghost: pipe('ghost', 'ghost', MODEL_LAYOUT, 'alpha', 'test', 'back'),
    // the far side of a slightly bigger one: a line around it
    ghostLine: pipe('ghost line', 'ghost', MODEL_LAYOUT, 'alpha', 'test-write', 'front'),
    // what isn't built yet: the light it throws, what is behind houses, its depth, its glass
    ibxLight: pipe('ibx light', 'ibx', IBX_LAYOUT, 'alpha', 'test', 'none'),
    ibxBehind: pipe('ibx behind', 'ibx', IBX_LAYOUT, 'alpha', 'off', 'none'),
    ibxDepth: pipe('ibx depth', 'ibx', IBX_LAYOUT, 'keep', 'test-write', 'none'),
    ibx: pipe('ibx', 'ibx', IBX_LAYOUT, 'alpha', 'test', 'none'),
    // (upside down, its faces wind the other way)
    mirror: pipe('mirror', 'model_mirror', MODEL_LAYOUT, 'none', 'test-write', 'front'),
    shadow: pipe('shadow', 'model_shadow', MODEL_LAYOUT, 'none', 'test-write', 'back', { constant: 3, slope: 2 }),
    occl: pipe('occlusion', 'model_occl', MODEL_LAYOUT, 'none', 'test-write', 'back'),
    blur: pipe('blur', 'blur', [], 'none', 'off', 'none'),
    route: pipe('route', 'route', ROUTE_LAYOUT, 'alpha', 'test', 'none', UNDER),
    bygone: pipe('bygone', 'bygone', ROUTE_LAYOUT, 'alpha', 'test', 'none', UNDER),
    trail: pipe('trail', 'trail', ROUTE_LAYOUT, 'alpha', 'test', 'none', UNDER),
    berth: pipe('berth', 'berth', BERTH_LAYOUT, 'alpha', 'test', 'none', UNDER),
    weather: pipe('weather', 'weather', [], 'alpha', 'off', 'none'),
    label: pipe('label', 'label', LABEL_LAYOUT, 'alpha', 'off', 'none'),
    // (over the city, so a building never hides them, and after the lens, so they stay sharp)
    string: pipe('balloon string', 'balloon_string', STRING_LAYOUT, 'alpha', 'off', 'none'),
    balloon: pipe('balloon', 'balloon', BALLOON_LAYOUT, 'alpha', 'off', 'back'),
    flag: pipe('flag', 'flag', FLAG_LAYOUT, 'alpha', 'off', 'back'),
    cabin: pipe('cabin', 'cabin', CABIN_LAYOUT, 'alpha', 'off', 'none'),
    lensIn: pipe('lens in', 'lens_in', [], 'none', 'off', 'none'),
    lensBlur: pipe('lens blur', 'lens_blur', [], 'none', 'off', 'none'),
    lensOut: pipe('lens out', 'lens_out', [], 'none', 'off', 'none'),
    lettering: pipe('lettering', 'label', LABEL_LAYOUT, 'alpha', 'test', 'none', UNDER),
  };
}

/** Years with something in public/life. */
const BYGONE_YEARS = new Set(['1660', '1776', '1865', '1911', '1955']);
async function bygones(at: string, get: (url: string) => Promise<Response>): Promise<{ data: Bygones; bin: ArrayBuffer } | null> {
  try {
    const a = await get(`${at}.json`);
    if (!a.ok) throw new Error(`${a.status}`);
    // one is no good without the other it was made with
    const data: Bygones = await a.json(), b = await fetch(`${at}.bin?v=${data.version}`), bin = await b.arrayBuffer();
    if (!b.ok || bin.byteLength !== data.bytes) throw new Error(`${b.status}, ${bin.byteLength} bytes`);
    return { data, bin };
  } catch (e) { console.warn('no traffic', e); return null; }
}

export class Renderer {
  private labels: LabelLayer;
  private pipes: Pipes;
  // Hills: the flat map is drawn into `surface` first, which then covers a grid bent to the terrain.
  private elevationTex: Texture;
  private hills: { v?: Buffer; i?: Buffer; count: number; frame: Buffer; size: string } | null = null;
  private surface?: Texture;
  private painting = false;
  private frameBuf: Buffer;
  private drawBuf: Buffer;
  private frame = new Float32Array(FRAME_FLOATS);
  private draws = new Float32Array((MAX_DRAWS * DRAW_STRIDE) / 4);
  private drawCount = 0;
  private shadowTex: Texture;
  private occlTex: Texture; private occlTmp: Texture; private occlDepth: Texture;
  private grainTex: Texture;
  private mirror: { color: Texture; depth: Texture } | null = null; private mirrorKey = ''; private mirrorAge = 0;
  /** the coarse meshes, and the fine ones once they are there */ private lo: MeshRange[]; private loV: Buffer; private loI: Buffer; private hi: MeshRange[] | null = null; private hiV?: Buffer; private hiI?: Buffer; /** lighter index ranges for the shading passes */ private slim: { above: Slim[]; cast: Slim[] };
  private dynBuf: Buffer;
  private dynData = new ArrayBuffer(MAX_DYN * INSTANCE_STRIDE);
  private dyn: Dyn[] = [];
  private berthV: Buffer | null = null; private berthI: Buffer | null = null; private berthRoom = 0; private berthCount = 0;
  /** a past year's railways */
  readonly tracks: Tracks | null = null;
  private trackV: Buffer | null = null; private trackI: Buffer | null = null; private trackCount = 0;
  private routeV: Buffer | null = null; private routeI: Buffer | null = null; private routeCount = 0;
  readonly scene: Scene;
  readonly net: TransitNet;
  readonly life: Life;
  /** what is gone, see-through; shared by every map of today, so not this one's to free */
  private ghosts: Ghosts | null = null;
  /** the railway that isn't built yet */
  ibx: Ibx | null = null;
  /** models that aren't the city's own (see `adopt`), from this one on; shared as well */
  private extras: Extras | null = null; private extraFrom = Infinity;
  /** what is on in town, on today's map */
  events: Events | null = null; private balloons: Balloons; private flags: Flags;
  /** the helicopter one sits in, on a flying tour */
  readonly cabin: Cabin;
  /** a balloon is on its way: draw on, but nothing on the ground has changed */
  private adrift = false;
  private room: Room;
  /** Whoever else puts things on the map each frame: x, y are world px (see Camera.toWorld), `near` says whether they would show. */
  readonly guests: ((cam: Camera, put: Put, near: (x: number, y: number, r: number) => boolean) => void)[] = [];
  env: Env = clearDay();
  /** while this year is giving way to another, or the other way round */
  wave: Wave | null = null;
  /** Blurred but for a strip across the middle, as on a photo of a model: close in, or at every zoom. */
  miniature: boolean | 'always' = false;
  /** Do the buildings stand that nobody is in and that have no name? `plain`: how far down they are, 0..1 (-1: nothing has been drawn yet). */
  everyday = true;
  private plain = -1;
  /** No movement for its own sake. */
  calm = false;
  private photo: { sharp: Texture; depth: Texture; small: Texture; blurred: Texture } | null = null;
  private clearing: Clearing;
  private halo: number; private entrance: number;
  private mpw: number;
  private batches: ModelBatch[] = [];
  /** soft shapes that can stay on the coarse mesh longer */
  private foliage = new Set<number>();
  /** everything in tiles that is not a building */
  private props = new Set<number>();
  private trains = new Set<number>();
  /** a past year's traffic is every model from this one on */
  private bygone: number;
  /** what the shadow and occlusion maps were last drawn for, from where, and how far they reach past the screen */
  private shadeKey = ''; private shadeAge = 0; private shadeReach = 0; private owes: '' | 'shadow' | 'occlusion' = '';
  private shade: Stand & { light: Mat4 } = { x: 0, y: 0, ws: 1, light: mat4() }; private cover: Stand & { occl: Mat4 } = { x: 0, y: 0, ws: 1, occl: mat4() };
  private sheetKey = ''; private sheetAge = 0;
  private sheet: Stand & { vp: Mat4 } = { x: 0, y: 0, ws: 1, vp: mat4() };
  private last: Stand = { x: 0, y: 0, ws: 1 };
  private words = new Map<string, LabelData>();
  private signs = new Map<string, LabelData>();
  private tints = new Map<string, [number, number, number]>();
  /** zoom objects are grown to, and the one they are sized for; both ease after the camera's */
  private growth = new Growth();
  private grown = NaN; private sized = 0;
  /** camera of the last frame */
  private stood = '';

  /**
   * `first`: hears of the tiles as soon as there is a list of them, to ask for those of the first view while the models are still coming.
   * If it says `false`, that view is no closer in than WIDE, and what only shows closer in can come after it.
   * `get`: how to ask for the small files at the start.
   */
  static async create(device: Device, base: string, raster: TextRasterizer, scale: number, q: Quality, city: City, progress: (part: number) => void, era: Era | null = null, signal?: AbortSignal, first?: (tiles: TileSet, manifest: MapManifest) => void | boolean | Promise<boolean>, get: (url: string, signal?: AbortSignal) => Promise<Response> = (url, signal) => fetch(url, { signal })) {
    pipesOf(device); // (compiled while the rest is on its way)
    // a past year's traffic goes out with the page, not the tiles; a year without any is drawn without
    const going = era && BYGONE_YEARS.has(era.id) ? bygones(base.replace(/tiles\/([^/]+)$/, 'life/$1'), get) : null;
    const small = await get(`${base}/first.json`, signal), packed = small.ok && /json/.test(small.headers.get('content-type') ?? ''); // (a set from before has only map.json and models.bin)
    const manifest: MapManifest = packed ? { cards: {}, moorings: [], ...await small.json() } : await (await get(`${base}/map.json`, signal)).json();
    progress(0.35);
    const tiles = new TileSet(device, base, manifest);
    const near = first?.(tiles, manifest);
    try {
      const at = (p: number) => progress(0.35 + 0.65 * p), v = `?v=${manifest.version}`;
      let lo: Meshes, hi: Meshes | null = null;
      const closer = async (signal?: AbortSignal) => unpack(await fetchGzip(`${base}/models-late.bin${v}`, undefined, signal));
      const early = packed ? Promise.resolve(near).then((is) => (is === false ? null : closer(signal))).catch(() => null) : null; // (if it fails, it is asked for again later, if there is one at all)
      if (packed) lo = unpack(await fetchGzip(`${base}/models-lo.bin${v}`, at, signal));
      else ({ lo, hi } = apart(manifest.models, manifest.vertexBytes, await fetchGzip(`${base}/models.bin${v}`, at, signal)));
      if (lo.ranges.length !== manifest.models.length) throw new Error('these models go with another map');
      const lacks = lo.ranges.some((m, i) => !m.indexCount && manifest.models[i].lo.indexCount); // (a set from before has them all)
      const past = await going, more = past && apart(past.data.models, past.data.vertexBytes, past.bin), own = manifest.models.length;
      if (past) manifest.models.push(...past.data.models);
      const r = new Renderer(device, tiles, manifest, more ? joined(lo, more.lo) : lo, raster, scale, q, city, era, past?.data);
      const fine = (m: Meshes) => { if (m.ranges.length !== own) throw new Error('these models go with another map'); r.refine(more ? joined(m, more.hi) : m); };
      let late = lacks ? await early : null;
      if (late) r.fill(late);
      if (hi) fine(hi);
      else r.finer = async () => {
        if (lacks && !late) r.fill(late = await closer(r.stop.signal));
        const stop = r.stop.signal, rest = async () => {
          const q = await fetch(`${base}/rest.json${v}`, { signal: stop }), { cards, moorings, entrances }: Rest = q.ok ? await q.json() : Promise.reject(new Error(`rest.json: ${q.status}`));
          Object.assign(manifest.cards, cards); manifest.moorings = moorings; if (entrances) manifest.entrances = entrances; // (search holds on to the cards there are)
        };
        fine(unpack((await Promise.all([fetchGzip(`${base}/models-hi.bin${v}`, undefined, stop), rest()]))[0]));
      };
      return r;
    } catch (e) { tiles.dispose(); throw e; }
  }
  /** Fetches the fine meshes and what the cards say, if that is still to be done. Until they are there the coarse ones stand in. */
  finer: (() => Promise<void>) | null = null; private stop = new AbortController();
  /** where in the coarse buffers there is room for those that come late: bytes, indices */
  private spare = [0, 0];
  /** Puts the coarse meshes that come late behind the others. */
  private fill(m: Meshes) {
    if (this.stop.signal.aborted) return;
    this.clearing.learn(m);
    const light = slim(m), [v, i] = this.spare, own = m.indices.length, all = new Uint16Array(own + light.indices.length), on = (s: Slim) => ({ ...s, indexOffset: s.indexOffset + i });
    all.set(m.indices); all.set(light.indices, own);
    this.device.writeBuffer(this.loV, v, m.vertices); this.device.writeBuffer(this.loI, i * 2, this.device.lead(all));
    m.ranges.forEach((r, k) => { if (r.indexCount) { this.lo[k] = { ...on(r), vertexOffset: r.vertexOffset + v } as MeshRange; this.slim.above[k] = on(light.above[k]); this.slim.cast[k] = on(light.cast[k]); } });
  }
  private refine(m: Meshes) {
    if (this.stop.signal.aborted) return;
    this.hiV = this.device.createBuffer('vertex', m.vertices); this.hiI = this.device.createBuffer('index', this.device.lead(m.indices)); this.hi = m.ranges;
  }

  constructor(readonly device: Device, readonly tiles: TileSet, readonly manifest: MapManifest, lo: Meshes, raster: TextRasterizer, scale: number, private q: Quality, private city: City, readonly era: Era | null = null, past: Bygones | null = null) {
    this.env.look = era?.look;
    this.mpw = metersPerWorld(manifest.center[1]);
    manifest.models.forEach((m, i) => { if (/^(tree|conifer|bush|graves|umbrella|headstone|obelisk)/.test(m.name)) this.foliage.add(i); if (this.foliage.has(i) || /^(mausoleum|sailboat)$/.test(m.name)) this.props.add(i); if (m.name.startsWith('train')) this.trains.add(i); });
    this.scene = new Scene(manifest, city.rise, OVERRIDES[city.id], this.mpw);
    this.room = new Room(this.scene, this.mpw);
    this.clearing = new Clearing(manifest, lo, this.mpw);
    this.net = new TransitNet(manifest);
    this.life = new Life(manifest, this.net, this.mpw, era && era.year < 1945 ? null : city.runway, past);
    this.bygone = manifest.models.length - (past?.models.length ?? 0);
    this.halo = this.scene.modelIndex('halo'); this.entrance = this.scene.modelIndex('entrance');
    this.labels = new LabelLayer(device, raster, scale); this.balloons = new Balloons(device, raster); this.flags = new Flags(device, raster); this.cabin = new Cabin(device);
    if (past?.tracks) {
      this.tracks = new Tracks(past.tracks, past.stations ?? []);
      this.tiles.covered = this.tracks.near(26 / this.mpw);
      const q = this.tracks.mesh(manifest.center);
      this.trackV = device.createBuffer('vertex', q.vertices); this.trackI = device.createBuffer('index', q.indices); this.trackCount = q.indices.length;
      this.scene.labels.push(...this.tracks.labels);
    }
    this.pipes = pipesOf(device);
    this.elevationTex = device.createTexture(1, 1, 'rgba8', 'linear-clamp');
    this.frameBuf = device.createBuffer('uniform', FRAME_FLOATS * 4);
    this.drawBuf = device.createBuffer('uniform', MAX_DRAWS * DRAW_STRIDE);
    this.shadowTex = this.makeShadow();
    this.occlTex = device.createTexture(OCCL, OCCL, 'rgba8', 'linear-clamp');
    this.occlTmp = device.createTexture(OCCL, OCCL, 'rgba8', 'linear-clamp');
    this.occlDepth = device.createTexture(OCCL, OCCL, 'depth24', 'linear-clamp');
    this.grainTex = device.createTexture(256, 256, 'rgba8', 'linear-repeat', { mipmaps: true });
    device.writeTexture(this.grainTex, 0, 0, 256, 256, makeGrain(256));
    device.generateMipmaps(this.grainTex);
    const light = slim(lo), own = lo.indices.length + light.indices.length, all = new Uint16Array(own), more = [0, 0];
    all.set(lo.indices); all.set(light.indices, lo.indices.length);
    manifest.models.forEach(({ lo: { vertexOffset: at, indexCount: n } }, i, m) => { if (n && !lo.ranges[i].indexCount) { more[0] += (m[i + 1]?.hi.vertexOffset || manifest.vertexBytes) - at; more[1] += n * 3; } });
    this.loV = device.createBuffer('vertex', lo.vertices.length + more[0]); this.loI = device.createBuffer('index', (own + more[1]) * 2); this.lo = lo.ranges; this.slim = light; this.spare = [lo.vertices.length, own];
    device.writeBuffer(this.loV, 0, lo.vertices); device.writeBuffer(this.loI, 0, device.lead(all));
    this.dynBuf = device.createBuffer('vertex', this.dynData.byteLength);
    FILLS.forEach((f, i) => { this.frame.set([f.pattern, 0, 0, 0], FILL_AT + i * 4 + 128); });
    tiles.open();
  }
  /** Frees everything this map holds on the GPU, bar what all maps share. */
  dispose() {
    this.stop.abort(); this.tiles.dispose(); this.labels.dispose(); this.balloons.dispose(); this.flags.dispose(); this.cabin.dispose(); this.develop();
    for (const t of [this.elevationTex, this.shadowTex, this.occlTex, this.occlTmp, this.occlDepth, this.grainTex, this.mirror?.color, this.mirror?.depth, this.surface]) t?.destroy();
    this.trail?.dispose();
    for (const b of [this.frameBuf, this.drawBuf, this.loV, this.loI, this.hiV, this.hiI, this.dynBuf, this.berthV, this.berthI, this.routeV, this.routeI, this.trackV, this.trackI, this.hills?.v, this.hills?.i, this.hills?.frame]) b?.destroy();
  }
  private whirl = -1;
  /** Makes the extra models this map's as well: `scene.modelIndex` finds them by name. `clock`: seconds since 1970. */
  adopt(x: Extras, clock: () => number) {
    if (this.extras) return;
    this.extras = x; this.extraFrom = this.manifest.models.length;
    this.manifest.models.push(...x.set.models); this.whirl = this.scene.modelIndex('helicopter-whirl');
    this.slim.above.push(...x.slim.above); this.slim.cast.push(...x.slim.cast);
    for (const c of x.close) { const n = this.scene.byId.get(c.id); if (n) this.clearing.know(n, this.extraFrom + c.model, c.plan); }
    if (!this.era) this.events = new Events(this.scene, x, this.extraFrom, clock, this.balloons);
  }
  get adopted() { return !!this.extras; }
  /** Puts what is gone among what is there. */
  haunt(g: Ghosts) {
    this.ghosts = g;
    for (const n of g.nodes) if (!this.scene.byId.has(n.data.id)) { this.scene.nodes.push(n); this.scene.byId.set(n.data.id, n); this.manifest.cards[n.data.id] = g.of(n.data.id)!.card; }
  }
  /** Puts the railway that isn't built yet on the map. */
  plan(x: Ibx) {
    if (this.ibx === x) return;
    this.ibx = x;
    for (const n of x.nodes) { this.scene.nodes.push(n); this.scene.byId.set(n.data.id, n); }
    this.scene.labels.push(...x.names);
  }
  /** What is known of something that is gone. */
  gone(id: string) { return this.ghosts?.of(id); }
  /** What is gone from where a place of today's stands, if ghosts are shown. */
  before(d: NodeData) { return !this.scene.ghosts || d.kind === 'ghost' ? [] : this.ghosts?.before(d, this.mpw) ?? []; }
  /** Fetches what a view needs without drawing it. */
  prepare(cam: Camera) { this.tiles.ask(cam); return this.tiles.missing; }
  setElevation(field: Elevation) {
    this.elevationTex.destroy();
    this.elevationTex = this.device.createTexture(WIDTH, HEIGHT, 'rgba8', 'linear-clamp');
    this.device.writeTexture(this.elevationTex, 0, 0, WIDTH, HEIGHT, field.pixels);
    this.hills = { count: 0, frame: this.device.createBuffer('uniform', FRAME_FLOATS * 4), size: '' };
  }
  /** The mesh that is bent to the terrain: a grid on the screen, not on the ground, so its triangles stay small at every zoom. */
  private mesh(cam: Camera) {
    const h = this.hills!, size = `${cam.width}x${cam.height}`, dev = this.device;
    if (h.size === size) return h;
    // cells of MESH px, as many as 16-bit indices allow
    const w = cam.width * SHEET_W, t = cam.height * SHEET_H, cell = Math.max(MESH, Math.sqrt((w * t) / 60000)), cols = Math.ceil(w / cell), rows = Math.ceil(t / cell), grid: number[] = [], indices: number[] = [];
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
      grid.push((x * 2 / cols - 1) * SHEET_W / SHEET_H, y * 2 / rows - 1);
      const i = y * (cols + 1) + x;
      if (x && y) indices.push(i - cols - 2, i - cols - 1, i - 1, i - 1, i - cols - 1, i);
    }
    h.v?.destroy(); h.i?.destroy();
    h.v = dev.createBuffer('vertex', new Float32Array(grid)); h.i = dev.createBuffer('index', new Uint16Array(indices));
    h.count = indices.length; h.size = size;
    return h;
  }
  /** What the map is drawn into to be blurred, and the smaller copies that are. */
  private film(cam: Camera, dpr: number) {
    const w = Math.round(cam.width * dpr), h = Math.round(cam.height * dpr), p = this.photo;
    if (p && p.sharp.width === w && p.sharp.height === h) return p;
    this.develop();
    const k = Math.min(1, BLUR_DPR / dpr), make = (k: number, format: 'rgba8' | 'depth24') => this.device.createTexture(Math.round(w * k), Math.round(h * k), format, 'linear-clamp');
    return (this.photo = { sharp: make(1, 'rgba8'), depth: make(1, 'depth24'), small: make(k, 'rgba8'), blurred: make(k, 'rgba8') });
  }
  /** 0..1: how much of the miniature blur there is at a zoom. */
  private blurred(zoom: number) { return this.miniature === 'always' ? 1 : this.miniature ? smoothstep(BLUR_FROM, BLUR_FULL, zoom) : 0; }
  private develop() { if (this.photo) for (const t of Object.values(this.photo)) t.destroy(); this.photo = null; }
  /** 0..1: how much of the city around a place is towers. */
  towers = (x: number, y: number) => {
    const t = this.manifest.tall, u = (x - t.x) / t.cell - 0.5, v = (y - t.y) / t.cell - 0.5, i = Math.floor(u), j = Math.floor(v);
    const at = (a: number, b: number) => (a < 0 || b < 0 || a >= t.cols || b >= t.rows ? 0 : (t.digits.charCodeAt(b * t.cols + a) - 48) / 9);
    return lerp(lerp(at(i, j), at(i + 1, j), u - i), lerp(at(i, j + 1), at(i + 1, j + 1), u - i), v - j);
  };
  private makeShadow() { const n = this.q.shadow || 64; return this.device.createTexture(n, n, 'depth24', 'compare'); }
  setQuality(q: Quality) {
    const resize = (q.shadow || 64) !== this.shadowTex.width;
    this.q = { ...q };
    Object.assign(this.life.show, { vehicles: q.vehicles, wildlife: q.wildlife, clouds: q.clouds });
    if (resize) { this.shadowTex.destroy(); this.shadowTex = this.makeShadow(); }
    this.shadeKey = this.sheetKey = this.mirrorKey = '';
  }
  /** Lights up everything reachable from a station (null clears). */
  focusStation(index: number | null) {
    this.routeV?.destroy(); this.routeI?.destroy();
    this.routeV = this.routeI = null; this.routeCount = 0;
    if (index === null) return null;
    const h = this.net.highlight(index, this.manifest.center);
    if (h.indices.length) { this.routeV = this.device.createBuffer('vertex', h.vertices); this.routeI = this.device.createBuffer('index', h.indices); this.routeCount = h.indices.length; }
    return h;
  }
  private trail: Trail | null = null;
  /** Lays a tour's way on the ground and numbers its stops (null: takes it up again). */
  follow(g: Guide | null) {
    if (this.trail?.guide === (g ?? undefined)) return;
    this.trail?.dispose();
    this.trail = g && new Trail(this.device, g, this.manifest.center);
  }
  /** The lettering changed (font, size): draw every label again. */
  relabel() { this.labels.clear(); this.balloons.relabel(); this.flags.relabel(); }
  pickLabel(x: number, y: number) { return this.labels.pick(x, y); }
  nodeOf(label: LabelData): SceneNode | null { return this.scene.nodes.find((n) => n.labels.includes(label)) ?? null; }

  private pushDraw(v: number[]): number {
    if (this.drawCount >= MAX_DRAWS) return MAX_DRAWS - 1;
    this.draws.set(v, (this.drawCount * DRAW_STRIDE) / 4);
    return this.drawCount++;
  }

  /** Moves `grown` and `sized` toward the camera's zoom. */
  private ease(zoom: number, dt: number) {
    const d = zoom - this.grown;
    // a jump to somewhere else is not a zoom
    if (!(Math.abs(d) < 2)) this.grown = zoom;
    else { const left = clamp(d * Math.exp(-dt / EASE), -EASE_MAX, EASE_MAX); this.grown = Math.abs(left) < 0.002 ? zoom : zoom - left; }
    // at true scale buildings have to fit the streets they stand on, so there size follows the map
    this.sized = zoom - (zoom - this.grown) * (1 - smoothstep(16.2, 17.4, zoom));
  }
  /** Objects due up to this zoom are drawn. */
  private get held() { return this.city.rise ? this.growth.high : this.grown - this.q.hold; }
  /** How big the objects of a tile are drawn. */
  private scaleOf(t: Tile) {
    // Past the deepest baked level, let objects scale with the map instead of shrinking apart.
    const zoom = t.children.length || t.z >= this.manifest.maxLevel ? this.sized : Math.min(this.sized, leafZoom(t.z));
    const bs = buildingSize(zoom, this.mpw), over = 2 ** (this.sized - zoom);
    return { unit: bs.unit * over, prop: bs.prop * over, pow: bs.pow, heightBoost: bs.heightBoost };
  }
  /** The baked building, tree or other object under a screen point: what it is and where it stands. */
  pickThing(cam: Camera, sx: number, sy: number): { name: string; lat: number; lon: number } | null {
    const { from, dir } = cam.ray(sx, sy), ws = cam.worldSize, cut = this.cut(cam.zoom) || Infinity, held = this.held;
    // the stretch of the ray that is near enough to the ground to hit something, seen from above
    const at = (z: number) => (z - from[2]) / Math.min(dir[2], -0.05), k0 = at(700 + cam.relief), gx = from[0] + dir[0] * k0, gy = from[1] + dir[1] * k0, lx = dir[0] * (at(-cam.relief) - k0), ly = dir[1] * (at(-cam.relief) - k0), l2 = lx * lx + ly * ly || 1;
    let best: { name: string; lat: number; lon: number } | null = null, nearest = Infinity;
    for (const part of this.tiles.parts) {
      const { t } = part;
      if (!t.things) continue;
      const f = t.things, k = 1 / 2 ** t.z, [ox, oy] = cam.toWorld(t.x * k, t.y * k), s = this.scaleOf(t);
      for (const r of t.runs!) {
        if (!this.q.trees && this.foliage.has(r.proto)) continue;
        const m = this.manifest.models[r.proto], n = upperBound(r.births, held);
        for (let i = 0; i < n; i++) {
          const o = (r.offset + i * INSTANCE_STRIDE) / 4, x = ox + f[o] * k * ws, y = oy - f[o + 1] * k * ws, w = f[o + 4], d = f[o + 5], box = w > 0;
          const u = clamp(((x - gx) * lx + (y - gy) * ly) / l2, 0, 1), reach = box ? Math.max(BUILDING_BASE, w, d) * s.unit * 1.5 : m.radius * f[o + 7] * s.prop * 1.5;
          if (Math.hypot(x - gx - lx * u, y - gy - ly * u) > reach || !within(part, f[o], f[o + 1])) continue;
          if (box && !this.everyday && !(this.clearing.names(t).get(o)! <= held)) continue;
          const kind = Math.floor(f[o + 11]), fit = kind === 5 || kind === 6 ? snug(f[o + 11] - kind, cam.zoom, kind === 6) : 1;
          const grow = this.city.rise ? this.growth.factor(f[o + 3]) * this.clearing.left(t, o) : Math.min(1, (held - f[o + 3]) / GROW_ZOOMS), foot = this.city.rise ? 0.76 + 0.24 * grow : grow;
          if (grow < 0.1) continue;
          const side = (v: number) => effectiveMeters(v, s.pow) * s.unit * fit * foot, half = box ? side(w) / 2 : m.radius * f[o + 7] * s.prop * foot;
          // (buildings stand behind their front, the rest around their middle)
          const lo = [-half, box ? 0 : -half, 0], hi = [half, box ? side(d) : half, box ? Math.min(cut, side(f[o + 6]) * s.heightBoost * grow / foot) : m.height * f[o + 7] * s.prop * grow];
          const c = Math.cos(f[o + 2]), sn = Math.sin(f[o + 2]), px = from[0] - x, py = from[1] - y;
          const p = [px * c + py * sn, -px * sn + py * c, from[2]-cam.heightAt(x, y)], v = [dir[0] * c + dir[1] * sn, -dir[0] * sn + dir[1] * c, dir[2]];
          let a = 0, b = nearest;
          for (let q = 0; q < 3; q++) { const inv = 1 / (v[q] || 1e-9), e = (lo[q] - p[q]) * inv, g = (hi[q] - p[q]) * inv; a = Math.max(a, Math.min(e, g)); b = Math.min(b, Math.max(e, g)); }
          if (a < b) { nearest = a; best = { name: m.name, lat: yToLat((t.y + f[o + 1]) * k), lon: xToLon((t.x + f[o]) * k) }; }
        }
      }
    }
    return best;
  }
  /** Height in px that buildings end at, 0 = they don't. */
  private cut(zoom: number) { return cutPx(zoom, this.mpw, this.sized); }

  /** tiles whose buffers have been drawn from once; how many more may be this frame, while warming up */
  private met = new WeakSet<Tile>(); private fresh = Infinity;
  /**
   * A tile's first drawing takes long, and so does a word's. This gets a few of them out of the way, by drawing a frame in
   * which nothing has arrived yet (another has to go over it). Returns true while there are more.
   */
  warm(cam: Camera, dpr: number): boolean {
    this.wave = { leaving: false, x: 0, y: 0, r: -1e6, k: 1e-3, hush: 1, part: 0, turn: true, ahead: 0 };
    this.fresh = 1; this.labels.thrifty = true;
    this.scene.step(1000, cam.zoom);
    const map = this.stage(cam, dpr, 16, false);
    this.device.pass({ label: 'warm', clearDepth: true }, (p) => { map.land(p); map.solid(p); map.flat(p); map.names(p); });
    this.device.endFrame();
    const more = this.fresh < 0 || this.labels.starved || this.tiles.missing > 0;
    this.wave = null; this.fresh = Infinity; this.labels.thrifty = false;
    return more;
  }
  /**
   * Draws the map, and what is left of the year before it (`old`) in the same picture, so that each hides what is behind it.
   * Returns true while an eased state change still needs frames.
   */
  render(cam: Camera, dpr: number, dt: number, old: Renderer | null = null): boolean {
    const dev = this.device;
    dev.beginFrame();
    // the film stays in the camera: it is big, and new film is slow
    if (old?.photo) { this.develop(); this.photo = old.photo; old.photo = null; }
    const maps = [...(old ? [old.stage(cam, dpr, dt, false)] : []), this.stage(cam, dpr, dt, true)], top = maps[maps.length - 1], { film, lens, sea } = top;
    // (at 3 pixels to a point edges need less smoothing, and a phone has less room)
    dev.pass({ label: 'main', target: film ? { color: film.sharp, depth: film.depth, samples: this.q.msaa ? (dpr > 2 ? 2 : 4) : 1 } : undefined, clearColor: [...sea, 1], clearDepth: true }, (p) => {
      // What fades in is see-through, so lay the land's colours down first: otherwise it would fade in
      // over the water colour the frame was cleared to. The flat map is drawn again over it after the
      // models, as always, and that covers what reaches below ground.
      if (maps.some((m) => m.fading)) for (const m of maps) m.land(p);
      for (const m of maps) m.solid(p);
      for (const m of maps) m.flat(p);
      for (const m of maps) m.gone(p);
      top.sky(p);
      if (!film) { for (const m of maps) m.names(p); top.inside(p); }
    });
    if (film) {
      const full = (p: RenderPass, pipe: Pipeline, ...from: Texture[]) => { p.setPipeline(pipe); this.bind(p, lens); from.forEach((t, i) => p.setTexture(i, t)); p.draw(3); };
      dev.pass({ label: 'lens in', target: { color: film.small } }, (p) => full(p, this.pipes.lensIn, film.sharp, film.depth));
      dev.pass({ label: 'lens blur', target: { color: film.blurred } }, (p) => full(p, this.pipes.lensBlur, film.small));
      dev.pass({ label: 'lens out' }, (p) => { full(p, this.pipes.lensOut, film.sharp, film.depth, film.blurred); for (const m of maps) m.names(p); top.inside(p); });
    }
    dev.endFrame();
    return !!old || top.busy;
  }
  /** Moves this map on by a frame and draws all it needs beforehand (shade, mirror); returns how to draw the map itself. `top`: the picture is this one's to finish. */
  private stage(cam: Camera, dpr: number, dt: number, top: boolean) {
    const env = this.env, lit = lightOf(env);
    const dev = this.device, zo = dev.clipZ === 'zero-to-one';
    const vp = cam.viewProj(zo), ws = cam.worldSize;
    this.ease(cam.zoom, dt);
    // Extra map around the viewport supplies pixels revealed by lifting or lowering a hill.
    const hills = cam.elevation && this.hills ? this.mesh(cam) : null, marginX = hills ? SHEET_W : 1, margin = hills ? SHEET_H : 1;
    const flatVP = vp.slice();
    for (let i=0; i<16; i+=4) { flatVP[i] /= marginX; flatVP[i+1] /= margin; }
    this.tiles.update(cam, flatVP, this.grown);
    this.scene.shops(this.tiles.visible, cam.zoom);
    const reached = this.grown - this.q.hold, rising = this.city.rise && this.growth.advance(reached, dt);
    this.events?.look();
    const to = this.everyday ? 0 : 1, sinks = this.plain !== to; this.clearing.everyday = this.everyday;
    if (sinks) this.plain = this.plain < 0 || this.calm ? to : this.plain + Math.sign(to - this.plain) * Math.min(Math.abs(to - this.plain), dt / SINK);
    const stirs = this.scene.step(dt, this.grown), aside = this.room.step(cam, this.sized, dt), clears = this.clearing.update(this.tiles.visible, this.scene, this.sized, dt, dev), busy = stirs || sinks || aside || clears || this.grown !== cam.zoom || rising;
    this.frame.set(this.growth.samples, HISTORY); this.frame[RISE] = this.city.rise ? 1 : 0;

    // ---- per-draw constants
    this.drawCount = 0;
    this.batches = [];
    const held = this.held, due = this.city.rise ? [this.growth.low, held] : [held, GROW_ZOOMS], meshy = 1 / this.q.mesh;
    // squares of water on screen, world px: x, y of the north-west corner, side
    const water: number[] = [];
    if (this.q.mirror && !hills) for (const t of this.tiles.visible) {
      const cells = t.head!.cells, k = 1 / 2 ** t.z, side = (k / cells) * ws;
      t.wet!.forEach((w, i) => { const cx = i % cells, cy = Math.floor(i / cells); if (w && this.tiles.inView(t, cx / cells, cy / cells, 1 / cells)) water.push(...cam.toWorld((t.x + cx / cells) * k, (t.y + cy / cells) * k), side); });
    }
    const bank = stops(MIRROR_REACH, cam.zoom), byWater = (x: number, y: number, side: number) => { for (let i = 0; i < water.length; i += 3) if (water[i] < x + side + bank && water[i] + water[i + 2] > x - bank && water[i + 1] > y - side - bank && water[i + 1] - water[i + 2] < y + bank) return true; return false; };
    const tileDraws: { t: Tile; d: number; casing: number; props: number }[] = [], { wave } = this, warming = this.fresh < Infinity;
    // (far above the ground in a helicopter, a tree's shadow is about a pixel)
    const { flying } = this.scene, aloft = flying && cam.zoom < 14.5;
    for (const { t, n, x: px, y: py } of this.tiles.parts) {
      const k = 1 / 2 ** t.z, [ox, oy] = cam.toWorld(t.x * k, t.y * k);
      if (warming) { if (this.met.has(t) || --this.fresh < 0) continue; this.met.add(t); }
      else if (wave && !present(wave, ox + (px / n) * k * ws, oy - (py / n) * k * ws, (k * ws) / n)) continue;
      // which square of the tile to draw (see in_part in common.wgsl)
      const part = n > 1 ? n + 128 * (px + 128 * py) : 0;
      const { unit, prop, pow, heightBoost } = this.scaleOf(t), far = t.z < Math.floor(cam.zoom);
      const row = (mode: number, u = unit) => [ox, oy, k * ws, 0, u, u, pow, heightBoost, ...due, mode, part];
      const d = this.pushDraw(row(0)), casing = this.pushDraw(row(1)), props = prop === unit ? d : this.pushDraw(row(0, prop));
      // (on their way they go down into the ground, drawing in a little as they do)
      const { plain } = this, up = 1 - plain * plain * (3 - 2 * plain), foot = 0.5 + 0.5 * up, houses = plain > 0 && plain < 1 ? this.pushDraw([ox, oy, k * ws, 0, unit * up, unit * foot, pow, (heightBoost * up) / foot, ...due, 0, part]) : d;
      tileDraws.push({ t, d, casing, props });
      const cells = t.head!.cells, seen = Array.from({ length: cells * cells }, (_, i) => {
        const cx = i % cells, cy = Math.floor(i / cells);
        return cx * n < (px + 1) * cells && (cx + 1) * n > px * cells && cy * n < (py + 1) * cells && (cy + 1) * n > py * cells && (!wave || warming || present(wave, ox + (cx / cells) * k * ws, oy - (cy / cells) * k * ws, (k * ws) / cells)) && this.tiles.inView(t, cx / cells, cy / cells, 1 / cells);
      });
      const wet = seen.map((s, i) => s && water.length > 0 && byWater(ox + ((i % cells) / cells) * k * ws, oy - (Math.floor(i / cells) / cells) * k * ws, (k * ws) / cells));
      const some = t.inst && plain > 0 ? this.clearing.kept(t, dev) : null;
      if (t.inst) for (const [r, buffer] of [...t.runs!.map((r) => [r, t.inst!] as const), ...(some?.runs.map((r) => [r, some.buffer] as const) ?? [])]) {
        const house = buffer === t.inst && plain > 0 && t.things![r.offset / 4 + 4] > 0;
        if (house && plain === 1) continue;
        if (!seen[r.cell] || (!this.q.trees && this.foliage.has(r.proto))) continue;
        const isProp = this.props.has(r.proto), at = isProp ? props : house ? houses : d;
        const count = upperBound(r.births, held);
        if (!count) continue;
        const last = this.batches[this.batches.length - 1], full = count === r.births.length;
        if (last && last.full && last.buffer === buffer && last.draw === at && last.wet === wet[r.cell] && last.model === r.proto && last.offset + last.count * INSTANCE_STRIDE === r.offset) { last.count += count; last.full = full; continue; }
        this.batches.push({ model: r.proto, airborne: false, shadow: !(aloft && isProp), coarse: (isProp ? prop : unit) < (isProp ? 3.0 : 2.85) * meshy, buffer, offset: r.offset, count, draw: at, wet: wet[r.cell], full, minor: flying && (isProp || far) });
      }
    }
    const ppm = pxPerMeter(cam.zoom, this.mpw);
    this.collect(cam, vp, ppm, env, dt);
    this.batches.sort((a, b) => a.model - b.model);
    this.ghosts?.collect(cam, vp, this.scene, this.sized, this.mpw, wave ? (wave.leaving ? 1 - smoothstep(0, 0.2, wave.part) : smoothstep(0.8, 1, wave.part)) : 1, this.cut(cam.zoom) || 1e6, (v) => this.pushDraw(v));

    this.ibx?.collect(cam, vp, Date.now() / 1000, !this.scene.ghosts ? 0 : wave ? (wave.leaving ? 1 - smoothstep(0, 0.2, wave.part) : smoothstep(0.8, 1, wave.part)) : 1, this.life.drawn, this.life.selected, this.q.vehicles && this.life.show.vehicles, (v) => this.pushDraw(v));

    // ---- frame constants
    const { right, fwd2 } = cam.basis();
    // (it stands to the left, a little towards the viewer; low and further round only while time runs, see Skies)
    const ct = Math.cos(env.turn), st = Math.sin(env.turn), sr = -0.60 * ct - 0.16 * st, sf = -0.16 * ct + 0.60 * st;
    const sun = normalize([sr * right[0] + sf * fwd2[0], sr * right[1] + sf * fwd2[1], lerp(0.86, 0.46, lit.gold) - 0.09 * (1 - ct)]);
    const dx = cam.width*(marginX-1)/2, dy = cam.height*(margin-1)/2;
    const c = [cam.plane(-dx,-dy), cam.plane(cam.width+dx,-dy), cam.plane(-dx,cam.height+dy), cam.plane(cam.width+dx,cam.height+dy)];
    const x0 = Math.min(...c.map((p) => p[0])), x1 = Math.max(...c.map((p) => p[0])), y0 = Math.min(...c.map((p) => p[1])), y1 = Math.max(...c.map((p) => p[1]));
    // Shade is redrawn whenever the view changes, except that a sliding map takes it along for a few frames.
    // What moves of its own (swaying trees, passing vehicles) has a shadow that lags as much.
    const view = `${cam.zoom},${cam.bearing},${cam.tilt},${cam.width},${cam.height},${this.tiles.parts.map((p) => `${p.t.key}/${p.n}`)}`, shadeKey = `${view},${sun}`, from = (a: Stand) => Math.hypot(cam.x - a.x, cam.y - a.y) * ws;
    const step = this.last.ws === ws ? from(this.last) : 0, slide = [(cam.x - this.last.x) * ws, -(cam.y - this.last.y) * ws];
    const stale = wave ? wave.turn || !this.shadeKey : busy || this.owes !== '' || shadeKey !== this.shadeKey || ++this.shadeAge >= (step ? KEEP_SHADE : this.q.shadeEvery) || from(this.shade) > this.shadeReach;
    this.last = { x: cam.x, y: cam.y, ws };
    const bias = new Float32Array([0.5, 0, 0, 0, 0, zo ? -0.5 : 0.5, 0, 0, 0, 0, zo ? 1 : 0.5, 0, 0.5, 0.5, zo ? 0 : 0.5, 1]);
    let casts = false, covers = false;
    if (stale) {
      // From a helicopter so much is in view that the two kinds of shade take turns.
      const turns = flying && this.shadeKey !== '' && Math.max(from(this.shade), from(this.cover)) < 120, now = !turns ? '' : this.owes || 'shadow';
      casts = now !== 'occlusion'; covers = now !== 'shadow';
      // (once nothing moves any more, each has had its turn)
      this.owes = !turns ? '' : now === 'shadow' ? 'occlusion' : shadeKey === this.shadeKey ? '' : 'shadow';
      this.shadeKey = shadeKey; this.shadeAge = 0; this.shadeReach = SLACK;
      // a quick slide would outrun the slack: reach ahead, to where the map is going
      let reach = c, [ox0, ox1, oy0, oy1] = [x0, x1, y0, y1];
      if (step * (KEEP_SHADE - 1) > SLACK && step < 200) {
        const [ax, ay] = slide.map((v) => v * (KEEP_SHADE - 1));
        reach = [...c, ...c.map(([x, y]): [number, number] => [x + ax, y + ay])];
        ox0 += Math.min(0, ax); ox1 += Math.max(0, ax); oy0 += Math.min(0, ay); oy1 += Math.max(0, ay);
        this.shadeReach += step * (KEEP_SHADE - 1);
      }
      const pad = 70, ow = ox1 - ox0 + pad * 2, oh = oy1 - oy0 + pad * 2, occl = mat4();
      occl[0] = 2 / ow; occl[5] = 2 / oh; occl[10] = zo ? -1 / 400 : -2 / 400; occl[12] = -(ox0 + ox1) / 2 * occl[0]; occl[13] = -(oy0 + oy1) / 2 * occl[5]; occl[14] = 1; occl[15] = 1;
      if (casts) this.shade = { ...this.last, light: this.lightMatrix(sun, reach, cam) };
      if (covers) this.cover = { ...this.last, occl };
    }
    const { light } = this.shade, { occl } = this.cover, since = slid(this.shade, cam);
    const f = this.frame;
    f.set(vp, 0); f.set(light, 16); f.set(mul(bias, mul(light, since)), 32); f.set(occl, 48); f.set(mul(bias, mul(occl, slid(this.cover, cam))), 64);
    f.set([...cam.eye(), (cam.x-originX)*density/WIDTH], 80);
    f.set([...sun, 1 / this.shadowTex.width], 84);
    f.set([...lit.key, (cam.y-originY)*density/HEIGHT], 88);
    f.set([...lit.sky, density/WIDTH/ws], 92);
    f.set([...lit.bounce, cam.elevation?.at(cam.x,cam.y) ?? 0], 96);
    const street = streetness(cam.zoom);
    f.set([cam.zoom, OCCL_HEIGHT, dpr, street], 100);
    const fz = Math.floor(cam.zoom), fr = cam.zoom - fz;
    const grain = (z: number): [number, number, number] => { const k = (512 * 2 ** z) / 256; return [frac(cam.x * k), frac(-cam.y * k), 2 ** (z - cam.zoom) / 256]; };
    const ga = grain(fz), gb = grain(fz + 1);
    f.set([...ga, fr], 104); f.set([...gb, cam.gain], 108);
    f.set([x0 - 4, y0 - 4, x1 + 4, y1 + 4], 112);
    f.set([cam.width, cam.height, this.cut(cam.zoom), margin], 116);
    const T = env.time % 4000;
    f.set([T, lit.night, env.wet, env.ground], 120);
    f.set([env.cloud, env.fog, env.wind, env.focus], 124);
    f.set([env.rain, env.snow, this.q.shadow ? this.q.shadowSoft : 0, this.q.grain ? 1 : 0], 128);
    const drift = env.time * 0.0035 * (0.4 + env.wind), cloud = (z: number): [number, number, number] => { const k = (512 * 2 ** z) / 1500; return [frac(cam.x * k - drift), frac(-cam.y * k + drift * 0.4), 2 ** (z - cam.zoom) / 1500]; };
    f.set([...cloud(fz), fr], 132); f.set([...cloud(fz + 1), water.length ? 1 : 0], 136);
    f.set(lit.lamps, NIGHT);
    f.set(wave ? [wave.x, wave.y, wave.r, wave.k, wave.leaving ? 1 : 2, wave.hush, 0, 0] : [0, 0, 0, 0, 0, 0, 0, 0], WAVE);
    FILLS.forEach((k, i) => f.set([...grade(env.look?.fills[k.name] ?? k.color, env, k.name === 'water' ? 'water' : 'land'), k.bevel], FILL_AT + i * 4));
    LINE_CLASSES.forEach((l, i) => {
      const tr = i >= TRANSIT_FIRST_CLASS, o = LINE_AT + i * 4;
      // a past year's streets are all one colour, and before cars nobody painted lines on them
      const old = tr || l.name === 'rail' || l.profile === 7 ? undefined : env.look, profile = this.era && this.era.year < 1920 && l.profile > 4 && l.profile < 7 ? 4 : l.profile, kerb = old?.pavement ?? (l.profile === 6 ? l.casing : l.pavement ?? SIDEWALK);
      let c = grade(old?.road ?? l.color, env, tr ? 'transit' : l.profile === 7 ? 'paving' : 'road'), e = grade(old?.casing ?? l.casing, env, 'casing');
      if (l.paved && street > 0) { c = mix3(c, grade(old?.paved ?? l.paved, env, 'paving'), street); e = mix3(e, grade(kerb, env, 'paving'), street); }
      f.set([...c, lineWidth(i, cam.zoom)], o);
      f.set([...e, profile], o + 128);
    });

    const texel = 1 / OCCL, flip = zo ? 1 : 0;
    const blurH = this.pushDraw([0, 0, 0, 0, 0, 0, 0, 0, texel, 0, 0, flip]), blurV = this.pushDraw([0, 0, 0, 0, 0, 0, 0, 0, 0, texel, 0, flip]);
    const [ox, oy] = cam.toWorld(this.manifest.center[0], this.manifest.center[1]), tw = stops(TRANSIT_WIDTH, cam.zoom) * 1.15;
    const routeGlow = this.pushDraw([ox, oy, ws, 0, tw, 0, 0, 0, 0, 0, 1, 0]), routeCore = this.pushDraw([ox, oy, ws, 0, tw, 0, 0, 0, 0, 0, 0, 0]);
    const trackDraw = this.trackV ? this.pushDraw([ox, oy, ws, 0, tw, railUnit(pxPerMeter(cam.zoom, this.mpw), vehicleUnit(cam.zoom, 0, this.mpw)), 0, 0, 0, 0, 0, 0]) : 0;

    const trailDraw = this.trail?.any ? this.pushDraw(this.trail.uniforms(ox, oy, ws, cam.zoom)) : 0;

    const blurred = this.blurred(cam.zoom), film = top && blurred > 0 ? this.film(cam, dpr) : null;
    if (!film) this.develop();
    const reach = (sy: number) => { const [x, y] = cam.plane(cam.width / 2, sy); return Math.abs(x * fwd2[0] + y * fwd2[1]); };
    const lens = film ? this.pushDraw([1 / film.small.width, 1 / film.small.height, BLUR * film.small.height, blurred, ...cam.depths, fwd2[0], fwd2[1], 1 / reach(cam.height), 1 / reach(0), IN_FOCUS, flip]) : 0;

    // The flat sheet under the hills likewise; its turn comes on frames that don't draw shade.
    let paintSheet = false, sheetDraw = 0;
    if (hills) {
      const key = `${view},${dpr},${this.routeCount}`;
      const must = busy || key !== this.sheetKey || from(this.sheet) > SHEET_SLACK || !this.surface;
      paintSheet = must || (++this.sheetAge >= KEEP_SHEET && (!stale || this.sheetAge > KEEP_SHEET));
      if (paintSheet) { this.sheetKey = key; this.sheetAge = 0; this.sheet = { ...this.last, vp: flatVP }; }
      // ground → sheet: see terrain.wgsl
      const m = mul(this.sheet.vp, slid(this.sheet, cam));
      sheetDraw = this.pushDraw([m[0], m[4], m[12], 0, m[1], m[5], m[13], 0, m[3], m[7], m[15], 0]);
    }

    this.layoutLabels(cam, vp, lit.night > 0.5 ? 'night' : 'day', dt);
    // how deep the ground lies at the bottom and top of the screen, for the lettering on it
    const deep = (sy: number) => { const [x, y] = cam.plane(0, sy); return (vp[2] * x + vp[6] * y + vp[14]) / (vp[3] * x + vp[7] * y + vp[15]); }, low = deep(cam.height), high = deep(0);
    f[RISE + 2] = hills ? 0 : (low + high) / 2; f[RISE + 3] = hills ? 0 : (high - low) / 2;
    dev.writeBuffer(this.frameBuf, 0, f);
    if (hills) {
      f.set(flatVP,0);
      f[139] = 0; f[119] = 1/margin; f[RISE+1] = margin/marginX - 1;
      dev.writeBuffer(hills.frame,0,f);
      f[RISE+1] = 0;
      const scale = Math.min(dpr, 4096/Math.max(marginX*cam.width,margin*cam.height));
      const w = Math.ceil(cam.width*scale*marginX), h = Math.ceil(cam.height*scale*margin);
      if (!this.surface || this.surface.width!==w || this.surface.height!==h) {
        this.surface?.destroy();
        this.surface = dev.createTexture(w,h,'rgba8','linear-clamp');
      }
    }
    dev.writeBuffer(this.drawBuf, 0, this.draws.subarray(0, (this.drawCount * DRAW_STRIDE) / 4));

    if (stale) {
    // What is going down is lower by the next frame, and under the shade of its own roof if that were cast from where the roof is now: it would flicker.
    const front = (r: number) => dev.writeBuffer(this.frameBuf, (WAVE + 2) * 4, new Float32Array([r])), sinks = wave?.leaving && wave.ahead;
    // (taking turns, it is four frames until the next)
    if (sinks) front(wave.r + wave.ahead * (casts && covers ? 1 : 3));
    if (casts && this.q.shadow) dev.pass({ label: 'shadow', target: { depth: this.shadowTex }, clearDepth: true }, (p) => { p.setPipeline(this.pipes.shadow); this.drawModels(p, true, true, true, false, cam.zoom < 17 ? this.slim.cast : null); });
    if (covers) {
    dev.pass({ label: 'occlusion', target: { color: this.occlTex, depth: this.occlDepth }, clearColor: [0, 0, 0, 0], clearDepth: true }, (p) => { if (this.q.occlusion) { p.setPipeline(this.pipes.occl); this.drawModels(p, true, false, false, false, this.slim.above); } });
    for (const [src, dst, d] of [[this.occlTex, this.occlTmp, blurH], [this.occlTmp, this.occlTex, blurV]] as const)
      dev.pass({ label: 'blur', target: { color: dst } }, (p) => { p.setPipeline(this.pipes.blur); this.bind(p, d); p.setTexture(0, src); p.draw(3); });
    }
    if (sinks) front(wave.r);
    }

    // The mirror under the water. A still view redraws it as often as its shade.
    if (water.length) {
      const k = Math.min(1, MIRROR_DPR / dpr), w = Math.round(cam.width * dpr * k), h = Math.round(cam.height * dpr * k), key = `${view},${cam.x},${cam.y},${w}`;
      if (this.mirror?.color.width !== w || this.mirror.color.height !== h) { this.mirror?.color.destroy(); this.mirror?.depth.destroy(); this.mirror = { color: dev.createTexture(w, h, 'rgba8', 'linear-clamp'), depth: dev.createTexture(w, h, 'depth24', 'linear-clamp') }; this.mirrorKey = ''; }
      if (wave ? !wave.turn || !this.mirrorKey : busy || key !== this.mirrorKey || ++this.mirrorAge >= this.q.shadeEvery) {
        this.mirrorKey = key; this.mirrorAge = 0;
        dev.pass({ label: 'mirror', target: this.mirror, clearColor: [0, 0, 0, 0], clearDepth: true }, (p) => { p.setPipeline(this.pipes.mirror); this.drawModels(p, true, false, false, true); });
      }
    } else if (this.mirror) { this.mirror.color.destroy(); this.mirror.depth.destroy(); this.mirror = null; }

    const sea = grade(env.look?.fills.water ?? FILLS[0].color, env, 'water');
    const names = (p: RenderPass) => {
      if (this.flags.any) { p.setPipeline(this.pipes.flag); this.bind(p, 0); this.flags.draw(p); }
      if (this.balloons.any) { p.setPipeline(this.pipes.string); this.bind(p, 0); this.balloons.drawStrings(p); p.setPipeline(this.pipes.balloon); this.bind(p, 0); this.balloons.draw(p); }
      p.setPipeline(this.pipes.label); this.bind(p, 0); this.labels.draw(p);
    };
    const land = (p: RenderPass) => {
      p.setPipeline(wave && !wave.leaving ? this.pipes.fillOver : this.pipes.fill);
      for (const { t, d } of tileDraws) if (t.fillV) { this.bind(p, d); p.setVertexBuffer(0, t.fillV); p.setIndexBuffer(t.fillI!, 'uint32'); p.drawIndexed(t.head!.fillCount); }
    };
    const paint = (p: RenderPass) => {
      p.setTexture(2, this.grainTex);
      p.setTexture(4, this.mirror?.color ?? this.grainTex);
      land(p);
      p.setPipeline(this.pipes.edge);
      for (const { t, d } of tileDraws) if (t.edgeV) { this.bind(p, d); p.setVertexBuffer(0, t.edgeV); p.setIndexBuffer(t.edgeI!, 'uint32'); p.drawIndexed(t.head!.edgeCount); }
      p.setPipeline(this.pipes.line);
      for (const group of ['low', 'high', 'transit'] as const) for (const casing of [true, false]) for (const td of tileDraws) {
        const r = td.t.head!.lines[group];
        if (!td.t.lineV || !r[1]) continue;
        this.bind(p, casing ? td.casing : td.d);
        p.setVertexBuffer(0, td.t.lineV); p.setIndexBuffer(td.t.lineI!, 'uint32'); p.drawIndexed(r[1], r[0]);
      }
      if (this.trackV) { p.setPipeline(this.pipes.bygone); this.bind(p, trackDraw); p.setVertexBuffer(0, this.trackV); p.setIndexBuffer(this.trackI!, 'uint32'); p.drawIndexed(this.trackCount); }
      p.setTexture(0, this.shadowTex); p.setTexture(1, this.occlTex);
      p.setPipeline(this.pipes.ground); this.bind(p, 0); p.draw(6);
      p.setPipeline(this.pipes.lettering); this.bind(p, 0); this.labels.drawGround(p);
      if (this.routeV) {
        p.setPipeline(this.pipes.route); p.setVertexBuffer(0, this.routeV); p.setIndexBuffer(this.routeI!, 'uint32');
        for (const d of [routeGlow, routeCore]) { this.bind(p, d); p.drawIndexed(this.routeCount); }
      }
      if (this.trail?.any) { p.setPipeline(this.pipes.trail); this.bind(p, trailDraw); this.trail.draw(p); }
      if (this.berthCount) { p.setPipeline(this.pipes.berth); this.bind(p, 0); p.setVertexBuffer(0, this.berthV!); p.setIndexBuffer(this.berthI!, 'uint32'); p.drawIndexed(this.berthCount); }
    };
    if (paintSheet) {
      this.painting = true;
      dev.pass({label:'surface', target:{color:this.surface!}, clearColor:[...sea,1]}, paint);
      this.painting = false;
    }
    const fading = rising || this.dyn.some((q) => (q.show ?? 1) < 1);
    const lights = (p: RenderPass) => { p.setTexture(0, this.shadowTex); p.setTexture(1, this.occlTex); p.setTexture(2, this.grainTex); p.setTexture(3, this.elevationTex); p.setTexture(4, this.mirror?.color ?? this.grainTex); };
    return {
      film, lens, sea, fading: fading && !hills,
      // (what was moved along is drawn once more where the map comes to rest)
      busy: busy || this.adrift || this.labels.starved || this.labels.fading || this.owes !== '' || from(this.shade) > 0 || from(this.cover) > 0 || (!!hills && from(this.sheet) > 0),
      land: (p: RenderPass) => { lights(p); land(p); },
      solid: (p: RenderPass) => {
        p.setTexture(3, this.elevationTex);
        if (hills) {
          p.setPipeline(this.pipes.terrain);
          this.bind(p, sheetDraw);
          p.setTexture(0,this.surface!);
          p.setVertexBuffer(0,hills.v!);
          p.setIndexBuffer(hills.i!,'uint16');
          p.drawIndexed(hills.count);
        }
        lights(p);
        p.setPipeline(this.q.detail ? (fading ? this.pipes.rising : this.pipes.model) : fading ? this.pipes.plainRising : this.pipes.plain); this.drawModels(p, false);
      },
      flat: (p: RenderPass) => { if (!hills) paint(p); },
      gone: (p: RenderPass) => {
        if (this.batches.some((b) => b.model === this.whirl)) { lights(p); p.setPipeline(this.q.detail ? this.pipes.rising : this.pipes.plainRising); this.drawModels(p, false, true, false, false, null, true); }
        if (this.ghosts?.any) for (const [pipe, line] of [[this.pipes.ghostDepth, false], [this.pipes.ghost, false], [this.pipes.ghostLine, true]] as const) { p.setTexture(3, this.elevationTex); p.setPipeline(pipe); this.ghosts.draws(p, line, (q, d) => this.bind(q, d)); }
        if (this.ibx?.any) for (const [pipe, what] of [[this.pipes.ibxLight, 'light'], [this.pipes.ibxBehind, 'behind'], [this.pipes.ibxDepth, 'glass'], [this.pipes.ibx, 'glass']] as const) { p.setTexture(3, this.elevationTex); p.setPipeline(pipe); this.ibx.draws(p, what, (q, d) => this.bind(q, d)); } },
      sky: (p: RenderPass) => { if (this.q.weather && env.rain + env.snow + env.fog > 0.02) { p.setTexture(2, this.grainTex); p.setPipeline(this.pipes.weather); this.bind(p, 0); p.draw(3); } },
      names,
      inside: (p: RenderPass) => { if (this.cabin.view) { p.setPipeline(this.pipes.cabin); this.bind(p, 0); this.cabin.draw(p); } },
    };
  }

  private bind(p: RenderPass, draw: number) {
    p.setUniforms(0, this.painting ? this.hills!.frame : this.frameBuf, 0, FRAME_FLOATS * 4);
    p.setUniforms(1, this.drawBuf, draw * DRAW_STRIDE, 48);
  }
  private drawModels(p: RenderPass, coarse = true, airborne = true, casting = false, mirrored = false, light: Slim[] | null = null, whirl = false) {
    for (const b of this.batches) {
      // (what blades leave in the air is see-through, so it comes last)
      if ((b.model === this.whirl) !== whirl) continue;
      if ((b.airborne && !airborne) || (casting && !b.shadow) || (mirrored && !b.wet) || (b.minor && (mirrored || (coarse && !casting)))) continue;
      const near = !coarse && !b.coarse, x = b.model >= this.extraFrom ? this.extras : null, fine = near && this.hi, m = x ? x.set.models[b.model - this.extraFrom][near ? 'hi' : 'lo'] : (fine || this.lo)[b.model], { indexCount, indexOffset } = light?.[b.model] ?? m;
      if (!indexCount) continue;
      this.bind(p, b.draw);
      p.setIndexBuffer(x ? x.i : fine ? this.hiI! : this.loI, 'uint16'); p.setVertexBuffer(0, x ? x.v : fine ? this.hiV! : this.loV, m.vertexOffset);
      p.setVertexBuffer(1, b.buffer, b.offset);
      p.drawIndexed(indexCount, indexOffset, b.count);
    }
  }
  private near(vp: Mat4, cam: Camera, x: number, y: number, r: number) {
    if (cam.beyond(x, y, r)) return false;
    const [sx, sy] = project(vp, x, y, cam.heightAt(x, y), cam.width, cam.height), m = r + 60;
    return sx > -m && sx < cam.width + m && sy > -m && sy < cam.height + m;
  }
  /** Orthographic sun fitted to the visible ground, snapped to texels so shadows don't crawl. */
  private lightMatrix(sun: Vec3, corners: [number, number][], cam: Camera): Mat4 {
    const up: Vec3 = [0, 1, 0];
    const lx = normalize([up[1] * sun[2] - up[2] * sun[1], up[2] * sun[0] - up[0] * sun[2], up[0] * sun[1] - up[1] * sun[0]]);
    const ly: Vec3 = [sun[1] * lx[2] - sun[2] * lx[1], sun[2] * lx[0] - sun[0] * lx[2], sun[0] * lx[1] - sun[1] * lx[0]];
    const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const H = 260;
    let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9, az = 1e9, bz = -1e9;
    for (const [x, y] of corners) for (const z of [0, H]) {
      const p: Vec3 = [x, y, z], u = dot(p, lx), v = dot(p, ly), w = dot(p, sun);
      if (z === 0) { ax = Math.min(ax, u); bx = Math.max(bx, u); ay = Math.min(ay, v); by = Math.max(by, v); }
      az = Math.min(az, w); bz = Math.max(bz, w);
    }
    ax -= 30; bx += 60; ay -= 60; by += 60;
    const tx = (bx - ax) / this.shadowTex.width, ty = (by - ay) / this.shadowTex.width, s = cam.worldSize;
    const mx = cam.x * s, my = -cam.y * s;
    const snap = (v: number, o: number, t: number) => Math.floor((v + o) / t) * t - o;
    const w = bx - ax, h = by - ay;
    ax = snap(ax, (mx * lx[0] + my * lx[1]) % (tx * 65536), tx); ay = snap(ay, (mx * ly[0] + my * ly[1]) % (ty * 65536), ty);
    const zo = this.device.clipZ === 'zero-to-one', dz = bz - az + 80;
    const o = mat4(), sx = 2 / w, sy = 2 / h, sz = (zo ? -1 : -2) / dz;
    for (let k = 0; k < 3; k++) { o[k * 4] = lx[k] * sx; o[k * 4 + 1] = ly[k] * sy; o[k * 4 + 2] = sun[k] * sz; }
    o[12] = -(ax + w / 2) * sx; o[13] = -(ay + h / 2) * sy; o[14] = zo ? (bz + 40) / dz : ((bz + 40) / dz) * 2 - 1; o[15] = 1;
    return o;
  }
  /** Landmarks, pins, vehicles, wildlife: gathered fresh each frame into one instance buffer. */
  private collect(cam: Camera, vp: Mat4, ppm: number, env: Env, dt: number) {
    const dyn = this.dyn, z = cam.zoom, face = (-cam.bearing * Math.PI) / 180;
    dyn.length = 0; this.balloons.list.length = this.flags.list.length = 0;
    const near = (x: number, y: number, r: number) => this.near(vp, cam, x, y, r);
    // (right after a publish a browser may still have an older extras pack, without the newest models: model -1)
    const put: Put = (model, x, y, rot, unit, o = {}) => { if (dyn.length < MAX_DYN && unit > 0 && model >= 0) dyn.push({ model, x, y, rot, unit, span: 0, lift: o.lift ?? 0, anim: o.anim ?? 0, tint: o.tint ?? WHITE, mark: o.mark ?? 0, airborne: !!o.airborne, front: o.front ?? 1, shadow: o.shadow ?? true, stays: o.stays }); };
    // where places stand this frame, world px, so the few trains shown wide out keep clear of them
    const busy: number[] = [], on = (q: Vec3): [number, number] => { const [u, v] = project(vp, q[0], q[1], q[2], cam.width, cam.height); return [u, v]; };
    this.adrift = !!this.events?.sway(cam, env.time, dt, env.wind, (n) => this.scene.unit(n, this.sized, this.mpw), on);
    for (const n of this.scene.nodes) {
      const d = n.data;
      if (d.kind === 'ghost' || d.kind === 'planned') continue;
      n.seen = false;
      if (n.show <= 0.01) continue;
      let [x, y] = cam.toWorld(d.x, d.y);
      const start = dyn.length;
      // it rises to its full size out of the ground, or grows into it
      const rise = this.city.rise ? smoothstep(0, 1, n.show) : 1, grow = this.city.rise ? 1 : n.show;
      const unit = this.scene.unit(n, this.sized, this.mpw) * grow;
      const reach = Math.max(d.span * ppm * 0.6, d.radius * unit, (n.flag ?? 0) * unit) + d.height * unit + (n.float ? Math.hypot(...n.float) + (STRING + 2.6 * GIRTH) * unit : 0);
      if (!near(x, y, reach)) continue;
      // a dropped pin is its own marker: no glow, no ring
      const plain = d.model === this.scene.dropped, mark = plain ? 0 : n.marked ? 0.42 : n.selected ? 0.22 : n.matched ? 0.14 : n.hovered ? 0.1 : 0, forced = this.scene.forced(n);
      const onto = this.scene.hosted(d, this.sized);
      let raised = 0, tallness = d.height, aloft: Vec3 | null = null;
      if (d.venue && d.host && onto > 0) {
        // on the front of the real building it is in, with its sign at the edge of the roof; a venue gets there from its own little building
        const trade = this.manifest.trades[d.venue], c = Math.cos(d.rot), s = Math.sin(d.rot), wall = drawnFront(d.host, z, this.mpw, this.sized), front = frontUnit(this.sized, d.scale, wall.wide, this.mpw), u = (shiftAlong(d.along!, d.host.w, wall.wide, front) - d.along! * ppm) * onto, bias = forced ? 255 : 254;
        x += c * u; y += s * u;
        if (onto < 1) put(this.manifest.bases[d.base!].model, x, y, d.rot, unit * (1 - onto), { tint: d.tint ? [d.tint[0] / 255, d.tint[1] / 255, d.tint[2] / 255] : WHITE, front: bias });
        put(trade.front, x, y, d.rot, front * grow, { tint: this.tint(trade.color), front: bias, mark });
        const top = d.base === undefined ? 0 : this.manifest.bases[d.base].top * unit, back = (3.1 + (SIGN_BACK - 3.1) * onto) * unit;
        x -= s * back; y += c * back;
        raised = top + (wall.roof - top) * onto; tallness = 6.2;
        put(d.model, x, y, face, unit, { lift: n.lift + raised * rise, front: 255, mark, tint: MARK_TINT });
      } else if (d.venue && d.base !== undefined && this.manifest.bases[d.base].lot) {
        // a filling station: its forecourt, and a sign over the canopy
        const base = this.manifest.bases[d.base], lot = lotUnit(this.sized, this.mpw) * grow;
        put(base.model, x, y, d.rot, lot, { front: forced ? 255 : 254, mark });
        x -= Math.sin(d.rot) * 1.2 * lot; y += Math.cos(d.rot) * 1.2 * lot;
        raised = base.top * lot; tallness = 6.2;
        put(d.model, x, y, face, unit, { lift: n.lift + raised * rise, front: 255, mark: mark * 0.5, tint: MARK_TINT });
      } else if (d.venue && d.base !== undefined) {
        // its own little building, street front, and a roof sign that turns to the viewer
        const base = this.manifest.bases[d.base], trade = this.manifest.trades[d.venue], wall: [number, number, number] = n.marked ? MARK_TINT : d.tint ? [d.tint[0] / 255, d.tint[1] / 255, d.tint[2] / 255] : WHITE, bias = forced ? 255 : 254;
        put(base.model, x, y, d.rot, unit, { tint: wall, mark, lift: n.lift, front: bias });
        put(trade.front, x, y, d.rot, unit, { tint: this.tint(trade.color), lift: n.lift, front: bias });
        x -= Math.sin(d.rot) * 3.1 * unit; y += Math.cos(d.rot) * 3.1 * unit;
        put(d.model, x, y, face, unit, { lift: n.lift + base.top * unit * rise, front: 255, mark: mark * 0.5, tint: MARK_TINT });
      } else if (n.float) aloft = this.events!.fly(n, x, y, this.scene.unit(n, this.sized, this.mpw), cam.heightAt(x, y), cam, env.time, n.marked ? 1 : mark, on);
      else if (n.flag) this.plant(n, x, y, cam, on, n.marked ? 1 : mark);
      else if (n.drawn) dyn.push({ model: d.model, airborne: false, x, y, rot: n.temporary ? face : d.rot, span: d.span * grow, unit, lift: n.lift, anim: 0, tint: MARK_TINT, mark, shadow: true, front: d.kind !== 'landmark' || (!d.span && forced) ? 255 : 1, tall: d.kind === 'landmark' && !(!d.span && forced) ? d.height * unit : undefined });
      if ((n.selected || n.marked) && n.drawn && !d.span && !plain) put(this.halo, x, y, 0, (Math.max(3.4, Math.min(d.radius, 7)) * unit) / 4.4, { anim: n.selected ? 4 : 0, tint: n.marked ? MARK_TINT : [1, 0.95, 0.8], lift: 0.5 + raised, airborne: !!n.home, front: n.home ? 252 : raised ? 254 : 1 });
      for (let i = start; i < dyn.length; i++) dyn[i].show = rise;
      if (n.close !== undefined && n.closer > 0) {
        // (the one goes into the ground as the other comes out of it. airborne: models of the extras stay out of the ground shading and
        // the water's mirror, where they lose the page in Safari)
        const far = dyn[start], t = smoothstep(0, 1, n.closer);
        dyn.push({ ...far, model: n.close, airborne: true, show: rise * t });
        if (t < 1) far.show = rise * (1 - t); else dyn.splice(start, 1);
      }
      const land = cam.heightAt(x, y) + raised * rise, [sx, sy] = project(vp, x, y, land, cam.width, cam.height), [, top] = project(vp, x, y, land + tallness * unit * rise + n.lift, cam.width, cam.height);
      n.seen = true; n.sx = sx; n.sy = sy; n.top = top; n.half = d.span ? Math.max(24, d.span * ppm * 0.22) : Math.max(10, Math.min(d.radius, 9) * unit * 0.85);
      if (n.flag) { n.top = n.cloth[1] - 0.8 * unit; n.half = 1.5 * unit; }
      if (aloft) { const [u, v] = project(vp, aloft[0], aloft[1], aloft[2], cam.width, cam.height); n.mid = [u, v, GIRTH * unit]; n.top = v - GIRTH * unit; }
      if (!d.span && n.show > 0.5) busy.push(x, y);
    }
    if (z > 16.2) for (const [mx, my, rot] of this.manifest.entrances) {
      const [x, y] = cam.toWorld(mx, my);
      if (near(x, y, 30)) put(this.entrance, x, y, rot, Math.max(2.6, ppm * 1.4) * Math.min(1, (z - 16.2) / 0.4));
    }
    const clear = (x: number, y: number, r: number) => { for (let i = 0; i < busy.length; i += 2) if (Math.abs(busy[i] - x) < r && Math.abs(busy[i + 1] - y) < r && Math.hypot(busy[i] - x, busy[i + 1] - y) < r) return false; return true; };
    for (const guest of this.guests) guest(cam, put, near);
    this.life.step(cam, env, dt, put, near, this.tiles.visible, clear);

    this.layBerths();
    if (this.wave) this.tide(this.wave);
    this.balloons.upload(); this.flags.upload(); this.cabin.upload();
    dyn.sort((a, b) => Number(a.airborne) - Number(b.airborne) || a.model - b.model || Number(a.shadow) - Number(b.shadow));
    const draw = this.pushDraw([0, 0, 1, 0, 1, ppm, 1, 1, z, z, 0, 0]), dv = new DataView(this.dynData);
    for (let i = 0; i < dyn.length; i++) {
      const q = dyn[i], o = i * INSTANCE_STRIDE;
      dv.setFloat32(o, q.x, true); dv.setFloat32(o + 4, -q.y, true); dv.setFloat32(o + 8, q.rot, true); dv.setFloat32(o + 12, -(q.show ?? 1), true);
      dv.setFloat32(o + 16, q.span, true); dv.setFloat32(o + 20, 0, true); dv.setFloat32(o + 24, 0, true); dv.setFloat32(o + 28, q.unit, true);
      for (let k = 0; k < 3; k++) dv.setUint8(o + 32 + k, q.tint[k] * 255);
      dv.setUint8(o + 35, 255 * (1 - q.mark));
      dv.setUint8(o + 36, q.front); dv.setUint8(o + 37, 1); dv.setUint8(o + 38, 1); dv.setUint8(o + 39, (q.model * 37) & 255);
      dv.setFloat32(o + 40, q.lift, true); dv.setFloat32(o + 44, q.anim, true);
      const last = this.batches[this.batches.length - 1];
      if (last && last.buffer === this.dynBuf && last.model === q.model && last.airborne === q.airborne) last.count++;
      else this.batches.push({ model: q.model, coarse: q.unit < (q.model >= this.bygone && q.model < this.extraFrom ? 5 : this.trains.has(q.model) ? 3.3 : 1.4), airborne: q.airborne, shadow: q.shadow, buffer: this.dynBuf, offset: o, count: 1, draw, wet: true, full: false, minor: false });
    }
    if (dyn.length) this.device.writeBuffer(this.dynBuf, 0, new Uint8Array(this.dynData, 0, dyn.length * INSTANCE_STRIDE));
  }
  /** A tour's flag: upright on the screen but tipped a little toward the viewer, so it isn't foreshortened from above. */
  private plant(n: SceneNode, x: number, y: number, cam: Camera, on: (q: Vec3) => [number, number], mark: number) {
    const grown = smoothstep(0, 1, Math.min(1, n.show * 1.5)), unit = this.scene.unit(n, this.sized, this.mpw) * (0.4 + 0.6 * grown), land = cam.heightAt(x, y) + n.lift * 0.3, { right, up, back, fwd2 } = cam.basis();
    // it unrolls once the pole stands
    const out = 0.15 + 0.85 * smoothstep(0.35, 1, n.show), { up: axis, front } = pose(right, up, back, 0, 0.10, 0.30);
    this.flags.list.push({ text: n.data.name, foot: [x, y, land], unit, up: axis, front, alpha: grown, mark, out, phase: frac(n.data.x * 9973) * 6.283, far: x * fwd2[0] + y * fwd2[1] - (this.scene.forced(n) ? 1e6 : 0), told: (long) => { n.flag = long; } });
    const at = (h: number) => on([0, 1, 2].map((k) => [x, y, land][k] + axis[k] * h * unit) as Vec3), a = at(CLOTH_AT + CLOTH), b = at(CLOTH_AT - CLOTH);
    n.cloth = [a[0] - 0.3 * unit, a[1], a[0] + n.flag! * unit * out, b[1] + 0.4 * unit];
  }
  /** What the passing of a year does to things placed afresh: landmarks go down and come up, small ones pop. (The rest see to it themselves, see model_vertex.wgsl.) */
  private tide(w: Wave) {
    let n = 0;
    const aloft = w.leaving ? 1 - smoothstep(0.1, 0.5, w.part) : smoothstep(0.5, 0.9, w.part);
    for (const b of [...this.balloons.list, ...this.flags.list]) b.alpha *= aloft;
    for (const q of this.dyn) {
      const h = q.stays ? 1 : q.airborne ? aloft : up(w, q.x, q.y, q.tall ? 0.2 : frac(q.x * 0.013 + q.y * 0.017));
      if (h <= 0.01) continue;
      if (q.tall) q.lift -= (1 - Math.min(1, h)) * (q.tall + 4); else { q.unit *= h; q.span *= h; q.lift *= h; }
      this.dyn[n++] = q;
    }
    this.dyn.length = n;
  }
  /** Ribbons for the stretches of line that trains are on. */
  private layBerths() {
    const list = this.life.berths, points = list.reduce((n, b) => n + b.x.length + 2, 0);
    this.berthCount = 0;
    if (!points) return;
    if (points > this.berthRoom) {
      this.berthV?.destroy(); this.berthI?.destroy();
      this.berthRoom = points * 2;
      this.berthV = this.device.createBuffer('vertex', this.berthRoom * 56); this.berthI = this.device.createBuffer('index', this.berthRoom * 24);
    }
    const buf = new ArrayBuffer(points * 56), f = new Float32Array(buf), u = new Uint8Array(buf), index = new Uint32Array(points * 6);
    let v = 0;
    for (const { x, y, width, tint, hidden } of list) {
      const n = x.length, half = width / 2, first = Math.hypot(x[0] - x[1], y[0] - y[1]) / 2;
      let along = 0;
      // each end reaches half a step past the last point
      for (let i = -1; i <= n; i++) {
        const k = Math.max(0, Math.min(n - 1, i)), a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), tx = x[b] - x[a], ty = y[b] - y[a], l = Math.hypot(tx, ty) || 1, out = i < 0 ? -first / l : i === n ? first / l : 0;
        if (i >= 0) along += i === 0 || i === n ? first : Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
        for (const side of [-1, 1]) {
          const o = v * 7;
          f[o] = x[k] + tx * out - (ty / l) * half * side; f[o + 1] = y[k] + ty * out + (tx / l) * half * side; f[o + 2] = half * side; f[o + 3] = along; f[o + 5] = half;
          for (let c = 0; c < 3; c++) u[o * 4 + 24 + c] = tint[c] * 255;
          u[o * 4 + 27] = hidden * 255;
          v++;
        }
        if (i >= 0) { index.set([v - 4, v - 3, v - 2, v - 3, v - 1, v - 2], this.berthCount); this.berthCount += 6; }
      }
      for (let k = v - (n + 2) * 2; k < v; k++) f[k * 7 + 4] = along;
    }
    this.device.writeBuffer(this.berthV!, 0, u); this.device.writeBuffer(this.berthI!, 0, index);
  }
  private tint(h: string) { let c = this.tints.get(h); if (!c) this.tints.set(h, (c = hexToRgb(h))); return c; }
  /** Street names, painted along the carriageway. */
  private layoutStreets(cam: Camera, vp: Mat4) {
    const words: Parameters<LabelLayer['layoutGround']>[0] = [], z = cam.zoom, ppm = pxPerMeter(z, this.mpw), W = cam.width, H = cam.height, { right, fwd2 } = cam.basis();
    // blurred lettering is only scribble
    const [lo, hi] = [H, 0].map((sy) => { const [x, y] = cam.plane(W / 2, sy); return x * fwd2[0] + y * fwd2[1]; }), legible = (x: number, y: number) => { const a = x * fwd2[0] + y * fwd2[1]; return a > lo * 0.42 && a < hi * 0.42; };
    if (z > 16 && this.q.streets) for (const t of this.tiles.visible) {
      const k = 1 / 2 ** t.z;
      for (const [name, tx, ty, angle, len, cls] of t.head!.streets) {
        const w = lineWidth(cls, z);
        if (w < 12.5) continue;
        const [x, y] = cam.toWorld((t.x + tx) * k, (t.y + ty) * k);
        if (!this.near(vp, cam, x, y, 40) || (this.blurred(z) > 0.5 && !legible(x, y))) continue;
        let label = this.words.get(name);
        if (!label) this.words.set(name, (label = { text: name, x: 0, y: 0, kind: 'street', min: 16, max: 24, rank: 9 }));
        let c = Math.cos(angle), s = Math.sin(angle);
        if (c * right[0] + s * right[1] < 0) { c = -c; s = -s; }
        words.push({ label, place: (lw, lh) => {
          const size = Math.max(0.72, Math.min(1.5, (w * 0.62) / lh)), hw = (lw * size) / 2, hh = (lh * size) / 2;
          if (hw * 2 > len * ppm * 0.96) return null;
          const at = (a: number, b: number) => project(vp, x + c * a - s * b, y + s * a + c * b, 0, W, H);
          const q = [at(-hw, hh), at(hw, hh), at(-hw, -hh), at(hw, -hh)];
          return q.flatMap((p) => [p[0], p[1]]);
        } });
      }
    }
    this.labels.layoutGround(words);
  }
  /** A past year's railways are named beside the line. */
  private layoutTracks(cam: Camera, vp: Mat4) {
    if (!this.tracks) return;
    const words: Parameters<LabelLayer['layoutGround']>[0] = [], z = cam.zoom, ppm = pxPerMeter(z, this.mpw), W = cam.width, H = cam.height, { right } = cam.basis();
    if (z > 11.3) this.tracks.named(z, (label, mx, my, angle, metres) => {
      const [x, y] = cam.toWorld(mx, my);
      if (!this.near(vp, cam, x, y, 40) ) return;
      // (angles are on the map, whose y runs down)
      let c = Math.cos(angle), s = -Math.sin(angle);
      if (c * right[0] + s * right[1] < 0) { c = -c; s = -s; }
      words.push({ label, place: (lw, lh) => {
        const hw = lw / 2, hh = lh / 2, up = hh + stops(TRANSIT_WIDTH, z) * 0.6 + 1;
        if (lw > metres * ppm * 1.05) return null;
        const at = (a: number, b: number) => project(vp, x + c * a - s * b, y + s * a + c * b, 0, W, H);
        return [at(-hw, up + hh), at(hw, up + hh), at(-hw, up - hh), at(hw, up - hh)].flatMap((p) => [p[0], p[1]]);
      } });
    });
    this.labels.layoutAbove(words);
  }
  /** Where the lower edge of a place's model is on screen: its name goes under it. */
  private footY(n: SceneNode, unit: number, cam: Camera) {
    const d = n.data;
    if (d.kind === 'planned') return n.sy + 1 + Math.min(6, 4 * cam.zoom / 16);
    if (n.float) return n.sy + 1;
    if (d.flies) return n.sy + (3.1 * Math.cos(cam.pitch) - d.flies * Math.sin(cam.pitch)) * unit; // (right under it, not down where its shadow is)
    return n.sy + (d.span ? 3 * unit : d.host || n.home || (d.base !== undefined && this.manifest.bases[d.base].lot) ? 3.3 * unit : Math.min(d.radius, 7) * 0.72 * unit) * Math.cos(cam.pitch);
  }
  /**
   * A park's name sits at its middle, and so does whatever stands there: the name moves down, under that
   * place's own name. It slides as the two come together, so nothing jumps while zooming.
   */
  private clearOfPins(l: LabelData, x: number, y: number, cam: Camera, stands: SceneNode[]): number | null {
    const wide = l.text.length * 3.2, ramp = (v: number) => Math.max(0, Math.min(1, v));
    let down = 0;
    for (const n of stands) {
      const side = ramp((n.half * 0.7 + wide - Math.abs(n.sx - x)) / 14);
      if (!side || y < n.top - 8) continue;
      const name = n.labels.find((q) => q.kind !== 'bullets');
      const under = this.footY(n, this.scene.unit(n, this.sized, this.mpw), cam) + 16 + (name ? this.labels.tall(name) / 2 : 0) + this.labels.tall(l) / 2;
      if (side === 1 && name && cam.zoom >= name.min && cam.zoom <= name.max && name.text.replaceAll('\n', ' ') === l.text) return null; // the park's own pin says it
      if (y < under) down = Math.max(down, (under - y) * side * ramp((y - n.top + 8) / 14) * ramp(n.show));
    }
    return y + down * ramp((cam.zoom - 14.8) / 0.4);
  }
  private layoutLabels(cam: Camera, vp: Mat4, theme: 'day' | 'night', dt: number) {
    const z = cam.zoom, W = cam.width, H = cam.height, out: Placed[] = [];
    this.labels.setTheme(theme);
    this.layoutStreets(cam, vp);
    if (z > TRAIN_SIGNS && !this.scene.flying) for (const v of this.life.drawn) if (v.kind === 'train' && !v.sunk && this.net.routes.has(v.route)) {
      let l = this.signs.get(v.route);
      if (!l) this.signs.set(v.route, (l = { text: v.route, x: 0, y: 0, kind: 'train', min: 0, max: 24, rank: 0, routes: [v.route] }));
      const [x, y] = project(vp, v.x, v.y, cam.heightAt(v.x, v.y) + v.top, W, H);
      if (x > -20 && y > -20 && x < W + 20 && y < H + 20) out.push({ label: l, x, y: y - 4, rank: 0 });
    }
    // names that just left their zoom range still say where they are while they fade
    const leaving: Placed[] = [], { hush } = this.scene, quiet = (l: LabelData) => hush || (l.kind === 'planned' && !this.scene.ghosts) || (this.scene.flying && HUSHED.has(l.kind)), gone = (l: LabelData) => (z < l.min || z > l.max || quiet(l)) && this.labels.has(l);
    const stands = z > 14.8 ? this.scene.nodes.filter((n) => n.seen && n.show > 0 && !n.data.span) : [];
    for (const l of this.scene.labels) {
      const away = gone(l);
      if (!away && (z < l.min || z > l.max || quiet(l))) continue;
      const [wx, wy] = cam.toWorld(l.x, l.y);
      if (Math.abs(wx) > W * 1.6 || Math.abs(wy) > H * 2.2) continue;
      const [sx, sy] = project(vp, wx, wy, cam.heightAt(wx, wy), W, H);
      if (sx < -120 || sy < -30 || sx > W + 120 || sy > H + 30) continue;
      const ly = l.kind === 'park' && z > 14.8 ? this.clearOfPins(l, sx, sy, cam, stands) : sy;
      if (ly !== null) (away ? leaving : out).push({ label: l, x: sx, y: ly, rank: l.rank });
    }
    const focus = this.env.focus > 0.5;
    for (const n of this.scene.nodes) {
      if (!n.seen || n.show < 0.5) continue;
      const strong = this.scene.forced(n), d = n.data, unit = this.scene.unit(n, this.sized, this.mpw);
      // a forced node always names itself: prefer its sign / name over bullets
      const pick = strong ? n.labels.find((l) => l.kind !== 'bullets') : undefined;
      for (const l of pick ? [pick] : n.labels) {
        // (nor when a balloon is on while the balloon itself is up behind the search bar: it would seem to be the next one's)
        const away = hush || !pick && (quiet(l) || z < l.min || z > l.max || (l.kind === 'bullets' && z < STATION_ROUTES) || (!!n.float && n.mid[1] < SEARCH_BAR));
        if (away && !this.labels.has(l)) continue;
        (away ? leaving : out).push({ label: l, x: n.sx, y: this.footY(n, unit, cam) + (l.kind === 'sign' || l.kind === 'bullets' ? 10 : 11), rank: strong ? -2 : focus && d.station === undefined ? 9 : l.rank });
      }
    }
    // a tour's numbers stand over their places (on a bridge, not up where its towers end), or on the ground where nothing shows
    const told: [number, number][] = [], g = this.trail?.guide;
    // (the one we are at and the next come first; the others keep clear of them)
    if (g) for (const i of [...g.stops.keys()].sort((a, b) => (a === g.at ? -2 : a === g.at + 1 ? -1 : a) - (b === g.at ? -2 : b === g.at + 1 ? -1 : b))) {
      if (g.lone && i !== g.at) continue;
      const s = g.stops[i];
      const n = s.place ? this.scene.byId.get(s.place) : undefined, over = n?.seen && n.show > 0.5 && Math.hypot(n.data.x - s.x, n.data.y - s.y) * this.mpw < 90, here = i === g.at;
      const [wx, wy] = cam.toWorld(s.x, s.y), [x, y] = over ? [n!.sx, Math.max(n!.data.span ? n!.sy + (n!.top - n!.sy) * 0.45 : n!.top - 12, 20)] : project(vp, wx, wy, cam.heightAt(wx, wy), W, H);
      if (x < -20 || y < -20 || x > W + 20 || y > H + 20 || (told.length > 1 && told.some(([a, b]) => Math.hypot(a - x, b - y) < 46))) continue;
      told.push([x, y]);
      out.push({ label: here ? s.here : s.label, x, y, rank: here ? -9 : -8 + i / g.stops.length });
    }
    const clear = z < 13.5 ? this.scene.nodes.filter((n) => n.seen && (n.data.kind === 'landmark' || n.data.kind === 'tour') && !n.data.span && n.show > 0.5).map((n) => [n.sx - n.half * 0.7, n.top, n.sx + n.half * 0.7, n.sy] as [number, number, number, number]) : [];
    const stood = `${cam.x},${cam.y},${cam.zoom},${cam.bearing},${cam.tilt}`;
    // close in, a name doesn't cover somebody else's sign
    const signs = z > REAL ? this.scene.nodes.filter((n) => n.seen && n.show > 0.5 && n.data.venue).map((n) => [n.sx - n.half * 0.55, n.top + (n.sy - n.top) * 0.3, n.sx + n.half * 0.55, n.sy] as [number, number, number, number]) : [];
    // no name is written over what's on (tiny, far out, it is that which gives way)
    const pins = this.scene.nodes.filter((n) => n.home && n.seen && n.show > 0.5 && !tiny(n.data, z)).map((n) => n.flag ? n.cloth : n.float ? [n.mid[0] - n.mid[2] * 0.85, n.mid[1] - n.mid[2] * 0.85, n.mid[0] + n.mid[2] * 0.85, n.mid[1] + n.mid[2] * 0.85] as [number, number, number, number] : [n.sx - n.half * 0.7, n.top + (n.sy - n.top) * 0.15, n.sx + n.half * 0.7, n.sy + n.half * 0.3] as [number, number, number, number]);
    this.labels.layout(out, W, H, clear, stood !== this.stood, dt, leaving, signs, pins);
    this.layoutTracks(cam, vp);
    this.stood = stood;
  }
}

/** what isn't named from a helicopter */
const HUSHED = new Set<LabelData['kind']>(['sign', 'bullets', 'train', 'venue', 'pin', 'event', 'stop']);
const mix3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const frac = (v: number) => v - Math.floor(v);
/** World px as seen from the camera now → as seen from where it stood. */
function slid(then: Stand, cam: Camera): Mat4 {
  const m = mat4(), k = then.ws / cam.worldSize;
  m[0] = m[5] = m[10] = k; m[12] = (cam.x - then.x) * then.ws; m[13] = -(cam.y - then.y) * then.ws; m[15] = 1;
  return m;
}
function upperBound(a: Float32Array, v: number) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } return lo; }

/** Tileable clay surface: r = broad mottling, g = fine speckle, ba = normal of thumb-dented height. */
function makeGrain(n: number): Uint8Array {
  const hash = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x: number, y: number, cells: number, s: number) => {
    const u = (x / n) * cells, v = (y / n) * cells, i = Math.floor(u), j = Math.floor(v), q = (t: number) => t * t * t * (t * (t * 6 - 15) + 10), a = q(u - i), b = q(v - j);
    const g = (p: number, r: number) => hash(((p % cells) + cells) % cells, ((r % cells) + cells) % cells, s);
    return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b;
  };
  const fbm = (x: number, y: number, c: number, o: number, s: number) => { let v = 0, w = 0.5, t = 0; for (let k = 0; k < o; k++) { v += noise(x, y, c << k, s + k) * w; t += w; w *= 0.5; } return v / t; };
  const h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = fbm(x, y, 8, 3, 11) * 0.75 + noise(x, y, 40, 71) * 0.25;
  const out = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const at = (i: number, j: number) => h[((j + n) % n) * n + ((i + n) % n)], k = (y * n + x) * 4;
    out[k] = fbm(x, y, 4, 4, 3) * 255;
    out[k + 1] = (noise(x, y, 64, 31) * 0.55 + noise(x, y, 24, 47) * 0.45) * 255;
    out[k + 2] = 127.5 + Math.max(-1, Math.min(1, (at(x - 1, y) - at(x + 1, y)) * 7)) * 127;
    out[k + 3] = 127.5 + Math.max(-1, Math.min(1, (at(x, y - 1) - at(x, y + 1)) * 7)) * 127;
  }
  return out;
}
