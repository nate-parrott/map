// The models on their way to the page, in three files: models-lo.bin, the coarse meshes, which are all a view from afar needs and stand in close by until
// models-hi.bin is there, and models-late.bin, the coarse meshes of the landmarks that only show closer in than WIDE, which has empty ones for all the others
// (and models-lo.bin has empty ones for these). Sorted by byte of the vertex rather than by vertex, and each as the difference from the one before: a third of the size zipped.
// Nothing is rounded: what comes out is what was in models.bin, which older pages still read.
import { MODEL_STRIDE, type MapManifest, type MeshRange } from './format.ts';

/** One mesh per model, with where each is. */
export type Meshes = { vertices: Uint8Array; indices: Uint16Array; ranges: MeshRange[] };
/** Up to this zoom, where the map opens, models-lo.bin is enough. */
export const WIDE = 13;
const MAGIC = 0x594c4331, HEAD = 40;
/** Bytes of a vertex that follow on from the one before: position, anchor and the like. The rest vary too much for that. */
const NEXT = (k: number) => k < 12 || k === 20;

/** Layout: magic, how many, version (f64), which bytes follow on (u8 × 24), then vertices and indices per model (u32 each), the vertices byte by byte, and the indices, low bytes first. */
export function pack({ vertices, indices, ranges }: Meshes, version: number): Uint8Array {
  const n = ranges.length, verts = vertices.length / MODEL_STRIDE, first = HEAD + n * 8, out = new Uint8Array(first + vertices.length + indices.length * 2), dv = new DataView(out.buffer);
  dv.setUint32(0, MAGIC, true); dv.setUint32(4, n, true); dv.setFloat64(8, version, true);
  for (let k = 0; k < MODEL_STRIDE; k++) out[16 + k] = Number(NEXT(k));
  const from = ranges.map((r) => r.vertexOffset / MODEL_STRIDE);
  ranges.forEach((r, i) => { dv.setUint32(HEAD + i * 8, (from[i + 1] ?? verts) - from[i], true); dv.setUint32(HEAD + i * 8 + 4, r.indexCount, true); });
  let o = first, before = 0;
  for (let k = 0; k < MODEL_STRIDE; k++) { before = 0; for (let v = k; v < vertices.length; v += MODEL_STRIDE) { out[o++] = NEXT(k) ? vertices[v] - before : vertices[v]; before = vertices[v]; } }
  before = 0;
  for (let i = 0; i < indices.length; i++) { const d = (indices[i] - before) & 0xffff; before = indices[i]; out[o + i] = d; out[o + indices.length + i] = d >> 8; }
  return out;
}
export function unpack(buf: ArrayBuffer): Meshes & { version: number } {
  const a = new Uint8Array(buf), dv = new DataView(buf), n = dv.getUint32(4, true);
  if (dv.getUint32(0, true) !== MAGIC) throw new Error('not a pack of models');
  const ranges: MeshRange[] = [];
  let bytes = 0, count = 0;
  for (let i = 0; i < n; i++) { const c = dv.getUint32(HEAD + i * 8 + 4, true); ranges.push({ vertexOffset: bytes, indexOffset: count, indexCount: c }); bytes += dv.getUint32(HEAD + i * 8, true) * MODEL_STRIDE; count += c; }
  const vertices = new Uint8Array(bytes), indices = new Uint16Array(count);
  let o = HEAD + n * 8;
  if (o + bytes + count * 2 !== a.length) throw new Error('a pack of models with something missing');
  for (let k = 0; k < MODEL_STRIDE; k++) {
    if (a[16 + k]) { let v = 0; for (let q = k; q < bytes; q += MODEL_STRIDE) { v = (v + a[o++]) & 255; vertices[q] = v; } }
    else for (let q = k; q < bytes; q += MODEL_STRIDE) vertices[q] = a[o++];
  }
  for (let i = 0, v = 0; i < count; i++) { v = (v + a[o + i] + (a[o + count + i] << 8)) & 0xffff; indices[i] = v; }
  return { vertices, indices, ranges, version: dv.getFloat64(8, true) };
}
/** The same two out of a file that has them mixed, each model's fine mesh and then its coarse one: models.bin, and what goes with a past year. */
export function apart(models: MapManifest['models'], vertexBytes: number, bin: ArrayBuffer): { hi: Meshes; lo: Meshes } {
  const all = models.flatMap((m) => [m.hi, m.lo]), v = new Uint8Array(bin, 0, vertexBytes), index = new Uint16Array(bin, vertexBytes);
  const pick = (which: number): Meshes => {
    const mine = all.flatMap((r, i) => (i % 2 === which ? [{ r, end: all[i + 1]?.vertexOffset ?? vertexBytes }] : []));
    const vertices = new Uint8Array(mine.reduce((s, { r, end }) => s + end - r.vertexOffset, 0)), indices = new Uint16Array(mine.reduce((s, { r }) => s + r.indexCount, 0));
    let a = 0, b = 0;
    const ranges = mine.map(({ r, end }) => {
      const at = { vertexOffset: a, indexOffset: b, indexCount: r.indexCount };
      vertices.set(v.subarray(r.vertexOffset, end), a); indices.set(index.subarray(r.indexOffset, r.indexOffset + r.indexCount), b);
      a += end - r.vertexOffset; b += r.indexCount;
      return at;
    });
    return { vertices, indices, ranges };
  };
  return { hi: pick(0), lo: pick(1) };
}
/** The meshes of the models in `late`, and those of the others; both have all the models, the ones that aren't theirs empty. */
export function split(m: Meshes, late: Set<number>): { now: Meshes; late: Meshes } {
  const end = (i: number) => m.ranges[i + 1]?.vertexOffset ?? m.vertices.length;
  const pick = (mine: (i: number) => boolean): Meshes => {
    const size = m.ranges.reduce((s, r, i) => (mine(i) ? { v: s.v + end(i) - r.vertexOffset, i: s.i + r.indexCount } : s), { v: 0, i: 0 });
    const vertices = new Uint8Array(size.v), indices = new Uint16Array(size.i);
    let v = 0, n = 0;
    const ranges = m.ranges.map((r, i) => {
      if (!mine(i)) return { vertexOffset: v, indexOffset: n, indexCount: 0 };
      const at = { vertexOffset: v, indexOffset: n, indexCount: r.indexCount };
      vertices.set(m.vertices.subarray(r.vertexOffset, end(i)), v); indices.set(m.indices.subarray(r.indexOffset, r.indexOffset + r.indexCount), n);
      v += end(i) - r.vertexOffset; n += r.indexCount;
      return at;
    });
    return { vertices, indices, ranges };
  };
  return { now: pick((i) => !late.has(i)), late: pick((i) => late.has(i)) };
}
/** `b` behind `a`, whose models keep their numbers. */
export function joined(a: Meshes, b: Meshes): Meshes {
  const vertices = new Uint8Array(a.vertices.length + b.vertices.length), indices = new Uint16Array(a.indices.length + b.indices.length);
  vertices.set(a.vertices); vertices.set(b.vertices, a.vertices.length); indices.set(a.indices); indices.set(b.indices, a.indices.length);
  return { vertices, indices, ranges: [...a.ranges, ...b.ranges.map((r) => ({ ...r, vertexOffset: r.vertexOffset + a.vertices.length, indexOffset: r.indexOffset + a.indices.length }))] };
}
