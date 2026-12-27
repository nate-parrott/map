// A baked set the way the page reads it, so that little stands between a visitor and the first view: map.json split in first.json and rest.json,
// models.bin in models-lo.bin, models-late.bin and models-hi.bin (see src/shared/pack.ts). The two whole files stay, for the tools, the app and pages from before.
import { writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { gzipSync } from 'node:zlib';
import { settle } from '../../src/engine/density.ts';
import type { CityId } from '../../src/shared/cities.ts';
import type { MapManifest, Rest } from '../../src/shared/format.ts';
import { metersPerWorld } from '../../src/shared/geo.ts';
import { OVERRIDES } from '../../src/shared/overrides.ts';
import { apart, pack, split, unpack, WIDE } from '../../src/shared/pack.ts';

export const PACKED = ['first.json', 'rest.json', 'models-lo.bin', 'models-late.bin', 'models-hi.bin'];
/** The models of landmarks that show from closer in than WIDE only, with the gaps filled as the page does it. (Tiles have no landmarks in them.) */
function lateOnes(dir: string, map: MapManifest): Set<number> {
  const o = OVERRIDES[basename(dir).split('-')[0] as CityId], nodes = structuredClone(map.nodes), soon = new Set<number>();
  if (!o) return new Set();
  settle(nodes, [], o, metersPerWorld(map.center[1]));
  for (const n of nodes) if (n.kind !== 'landmark' || n.birth <= WIDE) soon.add(n.model);
  return new Set(nodes.map((n) => n.model).filter((m) => !soon.has(m)));
}
/** Writes them. Returns the sizes of the packs. */
export function writePacked(dir: string, map: MapManifest, bin: Uint8Array): { lo: number; late: number; hi: number } {
  const { lo, hi } = apart(map.models, map.vertexBytes, bin.slice().buffer), { now, late } = split(lo, lateOnes(dir, map)), all = { lo: now, late, hi }, size = { lo: 0, late: 0, hi: 0 };
  for (const k of ['lo', 'late', 'hi'] as const) {
    const raw = pack(all[k], map.version), back = unpack(raw.slice().buffer), zip = gzipSync(raw, { level: 9 });
    if (Buffer.compare(back.vertices, all[k].vertices) || Buffer.compare(new Uint8Array(back.indices.buffer), new Uint8Array(all[k].indices.buffer))) throw new Error(`${dir}: models-${k}.bin doesn't come out as it went in`);
    writeFileSync(`${dir}/models-${k}.bin`, zip); size[k] = zip.length;
  }
  const { cards, moorings, ...first } = map, rest: Rest = { cards, moorings };
  writeFileSync(`${dir}/first.json`, JSON.stringify(first)); writeFileSync(`${dir}/rest.json`, JSON.stringify(rest));
  return size;
}
