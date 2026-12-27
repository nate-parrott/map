// A baked set the way the page reads it, so that little stands between a visitor and the first view: map.json split in first.json and rest.json,
// models.bin in models-lo.bin and models-hi.bin (see src/shared/pack.ts). The two whole files stay, for the tools, the app and pages from before.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import type { MapManifest, Rest } from '../../src/shared/format.ts';
import { apart, pack, unpack } from '../../src/shared/pack.ts';

export const PACKED = ['first.json', 'rest.json', 'models-lo.bin', 'models-hi.bin'];
/** Writes them. Returns the sizes of the two packs. */
export function writePacked(dir: string, map: MapManifest, bin: Uint8Array): { lo: number; hi: number } {
  const both = apart(map.models, map.vertexBytes, bin.slice().buffer), size = { lo: 0, hi: 0 };
  for (const k of ['lo', 'hi'] as const) {
    const raw = pack(both[k], map.version), back = unpack(raw.slice().buffer), zip = gzipSync(raw, { level: 9 });
    if (Buffer.compare(back.vertices, both[k].vertices) || Buffer.compare(new Uint8Array(back.indices.buffer), new Uint8Array(both[k].indices.buffer))) throw new Error(`${dir}: models-${k}.bin doesn't come out as it went in`);
    writeFileSync(`${dir}/models-${k}.bin`, zip); size[k] = zip.length;
  }
  const { cards, moorings, ...first } = map, rest: Rest = { cards, moorings };
  writeFileSync(`${dir}/first.json`, JSON.stringify(first)); writeFileSync(`${dir}/rest.json`, JSON.stringify(rest));
  return size;
}
