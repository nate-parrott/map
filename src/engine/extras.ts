// Models that aren't baked with the city: one small file with its own meshes, for whichever year's map wants them.
import type { Buffer, Device } from '../gfx/device.ts';
import type { ExtraSet } from '../shared/format.ts';
import { slim, type Slim } from './slim.ts';

export class Extras {
  readonly v: Buffer; readonly i: Buffer;
  /** lighter index ranges, as the renderer has for its own */
  readonly slim: { above: Slim[]; cast: Slim[] };
  constructor(device: Device, readonly set: ExtraSet, file: ArrayBuffer, from: number) {
    const mesh = file.slice(from), index = new Uint16Array(mesh, set.vertexBytes), light = slim(set, mesh, index.length), all = new Uint16Array(index.length + light.indices.length);
    all.set(index); all.set(light.indices, index.length);
    this.v = device.createBuffer('vertex', new Uint8Array(mesh, 0, set.vertexBytes));
    this.i = device.createBuffer('index', device.lead(all));
    this.slim = light;
  }
}
