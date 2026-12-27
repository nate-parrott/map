// Lighter meshes for the passes that shade the map: what is left of the coarse ones without their many little faces.
import { MODEL_STRIDE } from '../shared/format.ts';
import type { Meshes } from '../shared/pack.ts';

export type Slim = { indexOffset: number; indexCount: number };
/** How much of a model's surface the faces kept have to make up. */
const ENOUGH = { above: 0.96, cast: 0.98 };
/** Half a plain building's front and depth, and its height, m: what faces are measured at. */
const SIZE = [5, 7, 18];

/**
 * Two more ranges of indices per coarse mesh, to go after its own; the vertices stay the same.
 * above: all that shows from straight overhead, for the contact shading. cast: for shadows from far off.
 */
export function slim({ vertices, indices: index, ranges }: Meshes): { above: Slim[]; cast: Slim[]; indices: Uint16Array } {
  const at = new Int8Array(vertices.buffer), detail = new Int16Array(vertices.buffer), above: Slim[] = [], cast: Slim[] = [], from = index.length;
  const most = ranges.reduce((m, r) => Math.max(m, r.indexCount), 0) / 3, tall = new Float64Array(most), area = new Float64Array(most), out = new Uint16Array(index.length * 2), q = new Float64Array(9);
  let n = 0;
  const keep = (faces: number[], size: Float64Array, first: number, share: number): Slim => {
    let left = 0;
    for (const f of faces) left += size[f];
    left *= share;
    const begin = n;
    faces.sort((a, b) => size[b] - size[a]);
    for (const f of faces) { if (left <= 0) break; left -= size[f]; const i = first + f * 3; out[n++] = index[i]; out[n++] = index[i + 1]; out[n++] = index[i + 2]; }
    return { indexOffset: from + begin, indexCount: n - begin };
  };
  for (const lo of ranges) {
    const up: number[] = [], all: number[] = [];
    for (let f = 0; f < lo.indexCount / 3; f++) {
      for (let c = 0; c < 3; c++) { const b = lo.vertexOffset + index[lo.indexOffset + f * 3 + c] * MODEL_STRIDE; for (let k = 0; k < 3; k++) q[c * 3 + k] = (at[b + k] / 127) * SIZE[k] + detail[b / 2 + 2 + k] / 256; }
      const ux = q[3] - q[0], uy = q[4] - q[1], uz = q[5] - q[2], vx = q[6] - q[0], vy = q[7] - q[1], vz = q[8] - q[2];
      const z = ux * vy - uy * vx, a = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, z);
      if (z > 1e-4) { up.push(f); tall[f] = z; }
      if (a > 1e-4) { all.push(f); area[f] = a; }
    }
    above.push(keep(up, tall, lo.indexOffset, ENOUGH.above)); cast.push(keep(all, area, lo.indexOffset, ENOUGH.cast));
  }
  return { above, cast, indices: out.slice(0, n) };
}
