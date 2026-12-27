// What is gone, see-through on today's map: its own meshes, fetched only once somebody is near enough to see them.
import type { Buffer, Device, RenderPass } from '../gfx/device.ts';
import { type Ghost, type GhostSet, INSTANCE_STRIDE, type LabelData, type NodeData } from '../shared/format.ts';
import { pxPerMeter } from '../shared/style.ts';
import { type Camera, project } from './camera.ts';
import { type Mat4, smoothstep } from './math.ts';
import { type Scene, SceneNode } from './scene.ts';

/** nothing is fetched or shown before this zoom; the great ones come first */
export const GHOSTS_FROM = 14.9;
const BIRTH = [0, 15, 15.3, 15.7, 16.1];
/** they come after every live name */
const NAME_RANK = 40;
/** m: from a station to what it was the stop for */
const BESIDE = 60;
/** px: the chalk line around them */
const LINE = 1.1;

export class Ghosts {
  readonly nodes: SceneNode[];
  private v: Buffer; private i: Buffer; private at: Buffer;
  private data: ArrayBuffer;
  private out: { model: number; coarse: boolean; slot: number }[] = [];
  /** draw constants, see ghost.wgsl */
  private draw = 0; private line = 0;

  constructor(private device: Device, private set: GhostSet, file: ArrayBuffer, from: number) {
    this.v = device.createBuffer('vertex', new Uint8Array(file, from, set.vertexBytes));
    this.i = device.createBuffer('index', new Uint16Array(file, from + set.vertexBytes));
    this.data = new ArrayBuffer(set.ghosts.length * INSTANCE_STRIDE);
    this.at = device.createBuffer('vertex', this.data.byteLength);
    this.nodes = set.ghosts.map((g) => {
      const m = set.models[g.model], birth = BIRTH[g.rank];
      const n = new SceneNode({ id: g.id, kind: 'ghost', name: g.name, model: g.model, x: g.x, y: g.y, rot: g.rot, birth, rank: g.rank, height: m.height, radius: m.radius, scale: g.scale, unitMeters: g.unitMeters, span: g.span });
      n.labels = [{ text: `${g.name}\n${g.years}`, x: g.x, y: g.y, kind: 'ghost', min: birth + 0.15, max: 24, rank: NAME_RANK + g.rank } satisfies LabelData];
      return n;
    });
  }
  of(id: string) { return this.set.ghosts.find((g) => g.id === id); }
  /** What stood on the ground of a live place, and (for a station, as long as its trains) what stood right beside it. */
  before(d: NodeData, mpw: number): { ghost: Ghost; beside: boolean }[] {
    const own = d.kind === 'landmark' && !d.span ? d.radius * d.unitMeters : 0;
    return this.nodes.flatMap(({ data: q }, i) => {
      const dx = (d.x - q.x) * mpw, dy = (d.y - q.y) * mpw, r = Math.max(12, q.radius * q.unitMeters), far = Math.hypot(dx, dy);
      // (a model's corners reach further than what stands on it)
      const on = q.span ? Math.abs(dx * Math.cos(q.rot) - dy * Math.sin(q.rot)) < q.span / 2 && Math.abs(dx * Math.sin(q.rot) + dy * Math.cos(q.rot)) < 15 : far < Math.max(r, own) * 0.85;
      return on || (d.kind === 'station' && !q.span && far < Math.max(r + BESIDE, r * 2.05)) ? [{ ghost: this.set.ghosts[i], beside: !on, far }] : [];
    }).sort((a, b) => a.far - b.far).slice(0, 2);
  }
  dispose() { for (const b of [this.v, this.i, this.at]) b.destroy(); }
  /** Finds what is on screen this frame. `there` 0..1: how much of them all there is; `cut`: px at which tall ones thin out. */
  collect(cam: Camera, vp: Mat4, scene: Scene, sized: number, mpw: number, there: number, cut: number, push: (v: number[]) => number) {
    const ppm = pxPerMeter(cam.zoom, mpw), dv = new DataView(this.data), W = cam.width, H = cam.height;
    let live: SceneNode[] | null = null;
    this.out.length = 0;
    for (const n of this.nodes) {
      const d = n.data;
      n.seen = false;
      if (cam.zoom < d.birth - 0.5 || there <= 0.01 || (!scene.ghosts && n.show <= 0.01)) continue;
      const unit = scene.unit(n, sized, mpw), [x, y] = cam.toWorld(d.x, d.y), reach = Math.max(d.span * ppm * 0.6, d.radius * unit) + d.height * unit + 60, land = cam.heightAt(x, y);
      if (cam.beyond(x, y, reach)) continue;
      const [sx, sy] = project(vp, x, y, land, W, H);
      if (sx < -reach || sy < -reach || sx > W + reach || sy > H + reach) continue;
      n.sx = sx; n.sy = sy; n.top = project(vp, x, y, land + d.height * unit, W, H)[1]; n.half = d.span ? Math.max(24, d.span * ppm * 0.22) : Math.max(10, Math.min(d.radius, 9) * unit * 0.7);
      // it makes way for a station or a place of note standing where it would (and doesn't dither about it)
      live ??= scene.nodes.filter((q) => q.seen && q.show > 0.5 && !q.local && (q.data.kind === 'station' || q.data.kind === 'venue' || q.data.kind === 'event' || q.data.kind === 'tour'));
      const slack = n.hidden ? 0 : 7, w = n.half * 0.85 - slack, up = n.top + slack, low = sy + n.half * 0.35 - slack;
      n.hidden = !d.span && live.some((q) => Math.abs(q.sx - sx) < w && (q.sy + q.top) / 2 > up && (q.sy + q.top) / 2 < low);
      if (n.show <= 0.01) continue;
      const slot = this.out.length, o = slot * INSTANCE_STRIDE, rise = smoothstep(0, 1, n.show);
      [x, -y, d.rot, -rise, d.span, 0, 0, unit].forEach((q, k) => dv.setFloat32(o + k * 4, q, true));
      dv.setUint8(o + 32, 255 * rise * there); dv.setUint8(o + 33, 0); dv.setUint8(o + 34, 0); dv.setUint8(o + 35, 255 * (1 - Math.min(1, n.pop)));
      dv.setUint8(o + 36, 1); dv.setUint8(o + 37, 1); dv.setUint8(o + 38, 1); dv.setUint8(o + 39, 0);
      dv.setFloat32(o + 40, 0, true); dv.setFloat32(o + 44, 0, true);
      n.seen = true;
      this.out.push({ model: d.model, coarse: unit < 1.4, slot });
    }
    if (!this.out.length) return;
    this.device.writeBuffer(this.at, 0, new Uint8Array(this.data, 0, this.out.length * INSTANCE_STRIDE));
    this.draw = push([0, 0, 1, 0, 1, ppm, 1, 1, 0, 0, cut, 0]);
    this.line = push([0, 0, 1, 0, 1, ppm, 1, 1, LINE, 0, cut, 0]);
  }
  get any() { return this.out.length > 0; }
  /** Draws them all, with whichever pipeline is set. */
  draws(p: RenderPass, line: boolean, bind: (p: RenderPass, draw: number) => void) {
    bind(p, line ? this.line : this.draw);
    p.setIndexBuffer(this.i, 'uint16');
    for (const q of this.out) {
      const m = this.set.models[q.model], r = q.coarse ? m.lo : m.hi;
      p.setVertexBuffer(0, this.v, r.vertexOffset);
      p.setVertexBuffer(1, this.at, q.slot * INSTANCE_STRIDE);
      p.drawIndexed(r.indexCount, r.indexOffset, 1);
    }
  }
}
