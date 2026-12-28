// A baked set the way the page reads it, so that little stands between a visitor and the first view: map.json split in first.json and rest.json,
// models.bin in models-lo.bin, models-late.bin and models-hi.bin (see src/shared/pack.ts). The two whole files stay, for the tools, the app and pages from before.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { settle } from '../../src/engine/density.ts';
import { CITIES, type CityId } from '../../src/shared/cities.ts';
import type { MapManifest, Rest } from '../../src/shared/format.ts';
import { lonToX, metersPerWorld } from '../../src/shared/geo.ts';
import { OVERRIDES } from '../../src/shared/overrides.ts';
import { apart, pack, split, unpack, WIDE } from '../../src/shared/pack.ts';

export const PACKED = ['first.json', 'rest.json', 'models-lo.bin', 'models-late.bin', 'models-hi.bin'];
/** What the page draws by name, from closer in than WIDE only: see life.ts (cars; from 13.4 trains aren't `train-far`) and drawModels in renderer.ts (entrances). */
const CLOSER = ['car', 'train-cab', 'train-car', 'entrance'];
/**
 * The models that show from closer in than WIDE only: landmarks, with the gaps filled as the page does it, what tiles have only there, street fronts of venues,
 * and pins that no place on the map has, for shops at street zoom and what a search finds.
 */
function lateOnes(map: MapManifest): Set<number> {
  // (which city: by where it is, as a set being baked is in a folder of another name)
  const off = (c: CityId) => Math.abs(lonToX(CITIES[c].center.lon) - map.center[0]), id = (Object.keys(CITIES) as CityId[]).reduce((a, b) => (off(b) < off(a) ? b : a)), nodes = structuredClone(map.nodes), soon = new Set<number>();
  settle(nodes, [], OVERRIDES[id], metersPerWorld(map.center[1]));
  for (const n of nodes) if (n.kind !== 'landmark' || n.birth <= WIDE) soon.add(n.model);
  for (const b of map.bases) soon.add(b.model);
  const named = map.models.flatMap((m, i) => (CLOSER.includes(m.name) || (m.name.startsWith('pin-') && m.name !== 'pin-drop') ? [i] : []));
  return new Set([...nodes.map((n) => n.model), ...(map.closer ?? []), ...Object.values(map.trades).map((t) => t.front), ...named].filter((m) => !soon.has(m)));
}
/** Writes them. Returns the sizes of the packs. */
export function writePacked(dir: string, map: MapManifest, bin: Uint8Array): { lo: number; late: number; hi: number } {
  const { lo, hi } = apart(map.models, map.vertexBytes, bin.slice().buffer), { now, late } = split(lo, lateOnes(map)), all = { lo: now, late, hi }, size = { lo: 0, late: 0, hi: 0 };
  for (const k of ['lo', 'late', 'hi'] as const) {
    const raw = pack(all[k], map.version), back = unpack(raw.slice().buffer), zip = gzipSync(raw, { level: 9 });
    if (Buffer.compare(back.vertices, all[k].vertices) || Buffer.compare(new Uint8Array(back.indices.buffer), new Uint8Array(all[k].indices.buffer))) throw new Error(`${dir}: models-${k}.bin doesn't come out as it went in`);
    writeFileSync(`${dir}/models-${k}.bin`, zip); size[k] = zip.length;
  }
  // (`closer` is for this file only; a page from before counts on a list of entrances)
  const { cards, moorings, entrances, closer: _, ...some } = map, first = { ...some, entrances: [] }, rest: Rest = { cards, moorings, entrances };
  writeFileSync(`${dir}/first.json`, JSON.stringify(first)); writeFileSync(`${dir}/rest.json`, JSON.stringify(rest));
  return size;
}
