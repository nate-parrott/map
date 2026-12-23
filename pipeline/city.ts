// The city being baked, and what differs between them on the way: `npm run bake -- sf`, New York
// unless told otherwise. fetch, enrich and bake all take it.
import { latToY, lonToX } from '../src/shared/geo.ts';
import { CITIES, type CityId } from '../src/shared/cities.ts';
import { ERAS } from '../src/shared/eras.ts';

export const CITY = CITIES[process.argv.includes('sf') ? 'sf' : 'nyc'];
/** The year being baked, if it is not today: `npm run bake -- 1660`. New York only. */
export const ERA = CITY.id === 'nyc' ? ERAS.find((e) => process.argv.includes(e.id)) ?? null : null;
/** `npm run ghosts`: making the see-through models of what is gone, for today's map */
export const GHOSTS = process.argv.includes('ghosts');
/** hand-written content, and downloads that only this city has */
export const CONTENT = ERA ? `content/${CITY.id}/eras/${ERA.id}` : `content/${CITY.id}`, DATA = `data/${CITY.id}`;

type Bake = {
  /** the biggest labels, for the widest views */
  names: [text: string, lon: number, lat: number][];
  /** neighbourhoods OSM lists outside the city proper that get a label all the same */
  beyond?: { west: number; south: number; east: number; north: number };
  /** airports with detailed runways */
  airports: [code: string, lon: number, lat: number][];
  /** zoom from which places of rank 1, 2 and 3 may show */
  venues: [number, number, number]; stations: [number, number, number];
  /** stations in a cut or on the street: their own zoom, where they are too many for the above */
  cuts?: number;
  stationSize: { under: number; elevated: number; cut: number; ferry: number };
  /** how many buildings stand at which zoom (see placement.ts) */
  share: [zoom: number, share: number][];
  /** zoom from which smaller copies of big buildings fill gaps, and the zooms that get made-up ones beyond the detailed area */
  fill: number; standIns: [number, number];
  /** what an ordinary small house is: wooden ones with bays, in pastels */
  victorian: boolean;
};
const BAKE: Record<CityId, Bake> = {
  nyc: {
    names: [['Manhattan', -73.9712, 40.7831], ['Brooklyn', -73.9495, 40.6465], ['Queens', -73.8148, 40.7235], ['The Bronx', -73.8648, 40.8448], ['Staten Island', -74.1502, 40.5795]],
    beyond: { west: -74.085, south: 40.69, east: -74.01, north: 40.79 }, // the Hudson waterfront
    airports: [['JFK', -73.78, 40.64], ['LGA', -73.873, 40.777]],
    venues: [13.3, 14.3, 15.45], stations: [12.4, 13.1, 13.8],
    stationSize: { under: 1, elevated: 0.85, cut: 0.92, ferry: 0.92 },
    share: [[12.5, 0], [12.75, 0.003], [13.2, 0.004], [14, 0.011], [14.5, 0.025], [14.8, 0.045], [15.2, 0.14], [15.7, 0.5], [16, 0.6], [16.5, 0.8], [17, 1]],
    fill: 0, standIns: [13, 14], victorian: false,
  },
  sf: {
    names: [['San Francisco', -122.437, 37.765]],
    airports: [['SFO', -122.375, 37.62]],
    venues: [12.85, 13.55, 14.8], stations: [13, 13.6, 14.2], cuts: 15.2,
    stationSize: { under: 0.8, elevated: 0.85, cut: 0.68, ferry: 0.68 },
    share: [[12.75, 0], [13, 0.00032], [13.4, 0.0015], [14, 0.011], [14.5, 0.025], [14.8, 0.045], [15.2, 0.14], [15.7, 0.5], [16, 0.6], [16.5, 0.8], [17, 1]],
    fill: 13.75, standIns: [14, 14.5], victorian: true,
  },
};
const names: Record<string, Bake['names']> = {
  1609: [['Manahatta', -73.9712, 40.7831], ['Lenapehoking', -73.935, 40.665], ['Shatemuc', -74.012, 40.765]],
  1660: [['Manhattes', -73.9712, 40.7831], ['Lange Eylandt', -73.93, 40.66], ['Noort Rivier', -74.013, 40.765], ['Staaten Eylandt', -74.14, 40.59]],
  1776: [['Island of New York', -73.9712, 40.7831], ['King’s County', -73.95, 40.645], ['Queens County', -73.83, 40.72], ['Westchester', -73.87, 40.85], ['Richmond', -74.14, 40.59]],
  1865: [['New York', -73.9712, 40.7831], ['City of Brooklyn', -73.955, 40.665], ['Queens County', -73.83, 40.72], ['Westchester', -73.87, 40.85], ['Richmond', -74.14, 40.59]],
};
export const TUNE: Bake = ERA ? {
  ...BAKE.nyc, names: names[ERA.id] ?? BAKE.nyc.names, beyond: undefined, airports: ERA.year < 1940 ? [] : BAKE.nyc.airports,
  // countryside has no blocks to fill in
  ...(ERA.year < 1900 ? { standIns: [99, 99] as [number, number] } : {}),
} : BAKE[CITY.id];
/** A rectangle of lon/lat, in world units. */
export const worldBox = (b: { west: number; south: number; east: number; north: number }) => ({ x0: lonToX(b.west), x1: lonToX(b.east), y0: latToY(b.north), y1: latToY(b.south) });
