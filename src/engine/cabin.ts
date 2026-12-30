// The inside of the helicopter of a flying tour: the windshield's frame and the dashboard, drawn last, over everything. (src/app/flight.ts says how it stands.)
import type { Buffer, Device, RenderPass, VertexLayout } from '../gfx/device.ts';

/** All in css px. `x`, `y`: its middle. `size`: 1 when one sits in it, less on the way. `shut`: how dark the glass is, and how much of the body is in the tour's color: 1 from outside, 0 from the seat.
 *  `tint`: of the trim and struts, `clay`: of the rest. `dash`: half the dashboard's width, its height, and the sill's beside it. `wide`: a wide window, with room for struts. */
export type CabinView = { x: number; y: number; w: number; h: number; size: number; turn: number; alpha: number; shut: number; tint: [number, number, number]; clay: [number, number, number]; rotor: number; dash: [number, number, number]; wide: boolean };
const FLOATS = 20;
export const CABIN_LAYOUT: VertexLayout[] = [
  { stride: 8, step: 'vertex', attributes: [{ location: 0, format: 'float32x2', offset: 0 }] },
  { stride: FLOATS * 4, step: 'instance', attributes: [1, 2, 3, 4, 5].map((location, k) => ({ location, format: 'float32x4', offset: k * 16 })) },
];
export class Cabin {
  /** how it looks in this frame; null: one is outside */
  view: CabinView | null = null;
  private made: { v: Buffer; i: Buffer; inst: Buffer } | null = null;
  constructor(private device: Device) {}
  dispose() { for (const b of Object.values(this.made ?? {})) b.destroy(); this.made = null; }
  upload() {
    const { view: q, device: d } = this;
    if (!q) return;
    this.made ??= { v: d.createBuffer('vertex', new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), i: d.createBuffer('index', new Uint16Array([0, 1, 2, 2, 1, 3])), inst: d.createBuffer('vertex', FLOATS * 4) };
    d.writeBuffer(this.made.inst, 0, new Float32Array([q.x, q.y, q.w, q.h, q.size, q.turn, q.alpha, q.shut, ...q.tint, q.rotor, ...q.dash, q.wide ? 1 : 0, ...q.clay, 0]));
  }
  draw(p: RenderPass) { const m = this.made!; p.setVertexBuffer(0, m.v); p.setVertexBuffer(1, m.inst); p.setIndexBuffer(m.i, 'uint16'); p.drawIndexed(6, 0, 1); }
}
