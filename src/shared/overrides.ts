// Hand-set zooms for places, applied when the page loads: no bake needed. Press K on the map to copy
// what is under the mouse (`station:…`, a landmark's or venue's id) and put it here. A change to this file
// on main publishes the page by itself (.github/workflows/page.yml), with the tiles that are already up.
import type { CityId } from './cities.ts';

export type Overrides = {
  /** id → the zoom it shows from. Earlier than baked, it starts small and reaches full size at its baked zoom. */
  birth: Record<string, number>;
  /** id → where it stands instead, and which way it is turned (radians, counterclockwise). */
  at: Record<string, [lon: number, lat: number, rot?: number]>;
  /** ids that never show */
  hide: string[];
  /**
   * Filling the gaps: where nothing stands within `room` px of a place at a zoom, it may show from that zoom,
   * up to `ahead` zoom levels before its baked one. `zooms` are the zooms looked at, widest first.
   * Set `ahead` to 0 to keep the baked zooms.
   */
  fill: { zooms: number[]; ahead: number; room: number };
};

export const OVERRIDES: Record<CityId, Overrides> = {
  nyc: {
    birth: {},
    // she faces the Stock Exchange from Broad Street; the photo is taken down the middle of Washington Street
    at: { 'fearless-girl': [-74.0107995, 40.7068167], 'dumbo-view': [-73.98958, 40.7032, 0.05] },
    hide: [],
    fill: { zooms: [11.5, 12, 12.5, 13, 13.5], ahead: 2, room: 95 },
  },
  sf: {
    birth: {},
    at: {},
    hide: [],
    // as baked
    fill: { zooms: [], ahead: 0, room: 95 },
  },
};
