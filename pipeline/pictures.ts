// Pictures on cards that are too much to load (over 1 MB) or gone: content/pictures.json has a smaller copy for each, or '' for none.
import { readFileSync } from 'node:fs';
import type { MapManifest } from '../src/shared/format.ts';

const SWAP: Record<string, string> = JSON.parse(readFileSync('content/pictures.json', 'utf8'));
export const HEAVY = 1e6;

/** The picture to show in place of this one, if any. */
export const picture = (url: string) => SWAP[url] ?? url;

/** Swaps them on finished cards; how many links it changed. */
export function lighten(cards: MapManifest['cards']) {
  let n = 0;
  for (const c of Object.values(cards)) for (const l of c.links) if (l.image) { const to = picture(l.image); if (to !== l.image) { n++; if (to) l.image = to; else delete l.image; } }
  return n;
}
