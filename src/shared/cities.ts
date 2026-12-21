// The cities on the map. Everything the page, the engine and the baker need to know about a city
// is here; what only the baker needs is in pipeline/city.ts. Each has its tiles in /tiles/{id}.
import type { StationKind } from './format.ts';

export type CityId = 'nyc' | 'sf';
export type City = {
  id: CityId; name: string;
  /** Its address, from the top of the site; '' is the front page. Without a city there, the front page is a 404. */
  path: string;
  /** offered in the city menu; one that isn't still opens at its address */
  listed: boolean;
  /** its middle: distances are measured there, and the baker works outward from it */
  center: { lon: number; lat: number };
  /** where the map opens, and at what zoom on a computer and on a phone */
  opens: { lon: number; lat: number; zoom: [desk: number, phone: number] };
  /** z15 tiles in here feed individual buildings and trees */
  detail: { west: number; south: number; east: number; north: number };
  timeZone: string;
  /** what a link to it says; its picture is public/og-{id}.jpg */
  blurb: string;
  stations: Record<StationKind, string>;
  /** whose data it is, besides OpenStreetMap, Protomaps and Open-Meteo */
  credits: (string | [name: string, url: string])[];
  /** live arrivals, buses and boats; without them stations show timetable travel times */
  live: boolean;
  /** real terrain, exaggerated (see engine/elevation.ts) */
  hills: boolean;
  /** Buildings rise out of the ground and fade in over a moment once they are due. Otherwise their size just follows the zoom. */
  rise: boolean;
  /** runway of an airport beyond the streets we bake, for planes to use: [lon, lat] of its ends */
  runway: [[number, number], [number, number]];
  /** what follows a street address near a place; `borough` is the closest neighbourhood's */
  locality(borough: string, lon: number, lat: number): string;
};
export const CITIES: Record<CityId, City> = {
  nyc: {
    id: 'nyc', name: 'New York', path: '', listed: true,
    center: { lon: -73.9795, lat: 40.6695 }, opens: { lon: -73.9905, lat: 40.7071, zoom: [13, 13] }, // the Manhattan Bridge
    detail: { west: -74.265, south: 40.49, east: -73.69, north: 40.925 },
    blurb: 'New York as a little clay model, with its real trains, buses, ferries, planes and weather.',
    timeZone: 'America/New_York', credits: ['MTA', 'NYC Ferry', ['adsb.lol', 'https://www.adsb.lol']],
    stations: { under: 'Subway station', elevated: 'Elevated station', cut: 'Open-cut station', ferry: 'Ferry landing' },
    live: true, hills: false, rise: true,
    runway: [[-74.18, 40.6777], [-74.1665, 40.705]],
    locality: (borough, lon, lat) => /jersey/i.test(borough) || (lon < -74.03 && lat > 40.66) ? 'NJ' : `${/manhattan/i.test(borough) ? 'New York' : borough}, NY`,
  },
  sf: {
    id: 'sf', name: 'San Francisco', path: 'sf', listed: false,
    center: { lon: -122.422, lat: 37.776 }, opens: { lon: -122.422, lat: 37.776, zoom: [12.7, 13] },
    detail: { west: -122.525, south: 37.702, east: -122.35, north: 37.838 },
    blurb: 'San Francisco as a little clay model, with its real hills, Muni and BART lines, and weather.',
    timeZone: 'America/Los_Angeles', credits: ['SFMTA', 'BART', 'AWS Terrain Tiles'],
    stations: { under: 'Underground station', elevated: 'Elevated station', cut: 'Street stop', ferry: 'Ferry landing' },
    live: false, hills: true, rise: true,
    runway: [[-122.39, 37.613], [-122.355, 37.628]],
    locality: () => 'San Francisco, CA',
  },
};
/** Which city an address shows: /sf is San Francisco, anything else (/, /nyc) New York. */
export const cityAt = (path: string) => CITIES[/\/sf(\/|$)/.test(path) ? 'sf' : 'nyc'];
