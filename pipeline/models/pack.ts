// Every model of the set being baked, as one file and the list that finds each in it. The renderer and tiles know models by their place in the list.
import type { MapManifest, MeshRange } from '../../src/shared/format.ts';
import type { Clay } from '../clay.ts';
import { LANDMARKS, PROTOS } from './index.ts';

export function packModels() {
  const vb: Uint8Array[] = [], ibs: Uint16Array[] = [], models: MapManifest['models'] = [];
  let vOff = 0, iOff = 0;
  const addMesh = (name: string, clay: Clay): MeshRange => {
    const k = clay.pack();
    if (k.vertexCount > 65535) throw new Error(`${name} too big`);
    const r = { vertexOffset: vOff, indexOffset: iOff, indexCount: k.indices.length };
    vb.push(k.vertices); ibs.push(k.indices);
    vOff += k.vertices.byteLength; iOff += k.indices.length;
    return r;
  };
  for (const m of [...PROTOS, ...LANDMARKS.map((l) => ({ name: l.id, clay: l.clay, lo: l.lo }))]) {
    const b = m.clay.bounds();
    models.push({ name: m.name, hi: addMesh(m.name, m.clay), lo: addMesh(m.name, m.lo), height: b.hi[2], radius: Math.max(-b.lo[0], b.hi[0], -b.lo[1], b.hi[1]) });
  }
  const bin = new Uint8Array(vOff + iOff * 2);
  let o = 0;
  for (const v of vb) { bin.set(v, o); o += v.byteLength; }
  for (const i of ibs) { bin.set(new Uint8Array(i.buffer, i.byteOffset, i.byteLength), o); o += i.byteLength; }
  return { models, vertexBytes: vOff, bin };
}
