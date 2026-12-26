// Lighter meshes for the passes that shade the map: what is left of the coarse ones without their many little faces.
import { MODEL_STRIDE, type MapManifest } from '../shared/format.ts';

export type Slim = { indexOffset: number; indexCount: number };
/** How much of a model's surface the faces kept have to make up. */
const ENOUGH = { above: 0.96, cast: 0.98 };
/** Half a plain building's front and depth, and its height, m: what faces are measured at. */
const SIZE = [5, 7, 18];

/**
 * Two more ranges of indices per model, to go after the first `from`; vertices as in the coarse mesh.
 * above: all that shows from straight overhead, for the contact shading. cast: for shadows from far off.
 */
export function slim(m: Pick<MapManifest, 'models' | 'vertexBytes'>, bin: ArrayBuffer, from: number): { above: Slim[]; cast: Slim[]; indices: Uint16Array } {
  const at = new Int8Array(bin), index = new Uint16Array(bin, m.vertexBytes), detail = new Int16Array(bin), out: number[] = [], above: Slim[] = [], cast: Slim[] = [];
  const keep = (faces: [area: number, i: number][], share: number): Slim => {
    let left = faces.reduce((sum, [a]) => sum + a, 0) * share;
    const first = out.length;
    for (const [area, i] of faces.sort((p, q) => q[0] - p[0])) { if (left <= 0) break; left -= area; out.push(index[i], index[i + 1], index[i + 2]); }
    return { indexOffset: from + first, indexCount: out.length - first };
  };
  for (const { lo } of m.models) {
    const p = (i: number, k: number) => { const b = lo.vertexOffset + index[i] * MODEL_STRIDE; return (at[b + k] / 127) * SIZE[k] + detail[b / 2 + 2 + k] / 256; };
    const up: [number, number][] = [], all: [number, number][] = [];
    for (let i = lo.indexOffset; i < lo.indexOffset + lo.indexCount; i += 3) {
      const [ux, uy, uz, vx, vy, vz] = [1, 2].flatMap((c) => [0, 1, 2].map((k) => p(i + c, k) - p(i, k)));
      const z = ux * vy - uy * vx, area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, z);
      if (z > 1e-4) up.push([z, i]);
      if (area > 1e-4) all.push([area, i]);
    }
    above.push(keep(up, ENOUGH.above)); cast.push(keep(all, ENOUGH.cast));
  }
  return { above, cast, indices: Uint16Array.from(out) };
}
