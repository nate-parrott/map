// Models that aren't baked with the city: one small file with its own meshes, for whichever year's map wants them.
import type { Buffer, Device } from '../gfx/device.ts';
import type { ExtraSet } from '../shared/format.ts';
import { unpack } from '../shared/pack.ts';
import { type Cover, cover } from './clearing.ts';
import { slim, type Slim } from './slim.ts';

export class Extras {
  readonly v: Buffer; readonly i: Buffer;
  /** lighter index ranges, as the renderer has for its own */
  readonly slim: { above: Slim[]; cast: Slim[] };
  /** landmarks with a model for close in: which, and what it covers */
  readonly close: { id: string; model: number; plan: Cover }[];
  constructor(device: Device, readonly set: ExtraSet, file: ArrayBuffer, from: number) {
    const { vertices, indices } = unpack(file.slice(from)), light = slim({ vertices, indices, ranges: set.models.map((m) => m.lo) }), all = new Uint16Array(indices.length + light.indices.length);
    this.close = set.models.flatMap((m, model) => { const plan = m.name.startsWith('close-') ? cover(vertices, indices, m.lo) : null; return plan ? [{ id: m.name.slice(6), model, plan }] : []; });
    all.set(indices); all.set(light.indices, indices.length);
    this.v = device.createBuffer('vertex', vertices);
    this.i = device.createBuffer('index', device.lead(all));
    this.slim = light;
  }
}
