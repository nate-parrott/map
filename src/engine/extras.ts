// Models that aren't baked with the city: one small file with its own meshes, for whichever year's map wants them.
import type { Buffer, Device } from '../gfx/device.ts';
import type { ExtraSet } from '../shared/format.ts';
import { slim, type Slim } from './slim.ts';

export class Extras {
  readonly v: Buffer; readonly i: Buffer;
  /** lighter index ranges, as the renderer has for its own */
  readonly slim: { above: Slim[]; cast: Slim[] };
  constructor(device: Device, readonly set: ExtraSet, file: ArrayBuffer, from: number) {
    const mesh = file.slice(from), vertices = new Uint8Array(mesh, 0, set.vertexBytes), indices = new Uint16Array(mesh, set.vertexBytes), light = slim({ vertices, indices, ranges: set.models.map((m) => m.lo) }), all = new Uint16Array(indices.length + light.indices.length);
    all.set(indices); all.set(light.indices, indices.length);
    this.v = device.createBuffer('vertex', vertices);
    this.i = device.createBuffer('index', device.lead(all));
    this.slim = light;
  }
}
