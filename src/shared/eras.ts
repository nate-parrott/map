// The time machine's stops. Each has its own tiles in /tiles/nyc-{id}, baked by `npm run bake -- {id}`
// from the same streets, models and rules as today's (see pipeline/era), and its own colours.
type C3 = [number, number, number];
export type EraLook = {
  /** times the daylight's: sun, sky, light off the ground */
  key: C3; sky: C3; bounce: C3;
  /** how strong all colours are (today 1.1) */
  vivid: number;
  /** ground colours that differ from today's, by fill kind */
  fills: Partial<Record<string, string>>;
  /** streets: far out, their edge, close up, and the pavements */
  road: string; casing: string; paved: string; pavement: string;
};
export type Era = {
  id: string; year: number;
  /** two or three words for the menu, and a line on what one sees */
  title: string; blurb: string;
  opens: { lon: number; lat: number; zoom: number };
  look: EraLook;
};
const DIRT = { road: '#e3c391', casing: '#a67d4b', paved: '#c29b69', pavement: '#d3b27f' };
export const ERAS: Era[] = [
  {
    id: '1609', year: 1609, title: 'Lenapehoking', blurb: 'Forest, salt marsh and Lenape villages, in the September Henry Hudson sailed in.',
    opens: { lon: -73.9985, lat: 40.7185, zoom: 13.6 },
    look: { key: [1, 1.02, 1.0], sky: [0.96, 1.04, 1.02], bounce: [0.86, 1.05, 0.8], vivid: 1.12, ...DIRT, road: '#d9bd8c', casing: '#8f7a4c',
      fills: { water: '#4aa7ad', land: '#c9cf8a', grass: '#c3cf7c', wood: '#6f9e52', wetland: '#a9b873', park: '#93b862', sand: '#f0dca2', farm: '#c9b765', crop: '#b7bd62', residential: '#cfc58a' } },
  },
  {
    id: '1660', year: 1660, title: 'New Amsterdam', blurb: 'A Dutch trading town of some 1,500 people behind a wooden wall.',
    opens: { lon: -74.0118, lat: 40.7052, zoom: 15.7 },
    look: { key: [1.02, 0.99, 0.9], sky: [0.98, 1.0, 0.98], bounce: [1.05, 0.98, 0.85], vivid: 1.02, ...DIRT,
      fills: { water: '#4f9fa3', land: '#d3ca8e', grass: '#c2c97a', wood: '#7a9f55', wetland: '#aab475', park: '#9cb765', farm: '#d3b660', crop: '#b9bb64', residential: '#dcc796', pier: '#b98f5c' } },
  },
  {
    id: '1776', year: 1776, title: 'Revolution', blurb: 'July 1776: a British colonial port in open revolt, with a war fleet in the harbor.',
    opens: { lon: -74.0070, lat: 40.7090, zoom: 14.7 },
    look: { key: [1.03, 1.0, 0.93], sky: [1.0, 1.0, 0.98], bounce: [1.05, 0.98, 0.88], vivid: 1.0, ...DIRT, road: '#eed5a8', casing: '#ab8555',
      fills: { water: '#5aa3ad', land: '#dcd39b', grass: '#c9cf87', wood: '#86a562', wetland: '#afb880', park: '#a4bc70', farm: '#dcbd6b', crop: '#bfc270', residential: '#e6d2a6', pier: '#bd9766' } },
  },
  {
    id: '1865', year: 1865, title: 'Civil War city', blurb: 'Brownstone rows push north past 42nd Street; beyond them, farms and a half-planted Central Park.',
    opens: { lon: -73.9925, lat: 40.7160, zoom: 13.5 },
    look: { key: [1.04, 0.98, 0.88], sky: [1.02, 0.98, 0.92], bounce: [1.05, 0.96, 0.86], vivid: 0.86, road: '#f3e3c4', casing: '#b39068', paved: '#a08d78', pavement: '#cdb898',
      fills: { water: '#6a9fa3', land: '#ddd1a4', grass: '#c6c78c', wood: '#8ca068', wetland: '#afb189', park: '#a5b878', farm: '#d7bd7c', crop: '#bfbd7d', residential: '#e8d6b2', cemetery: '#a9b98a', pier: '#b89a72' } },
  },
  {
    id: '1911', year: 1911, title: 'Age of iron', blurb: 'Elevated trains, ocean liners, a new Penn Station, and Coney Island lit by a million bulbs.',
    opens: { lon: -73.9890, lat: 40.7420, zoom: 13.9 },
    look: { key: [1.04, 0.97, 0.86], sky: [1.02, 0.97, 0.9], bounce: [1.06, 0.95, 0.84], vivid: 0.78, road: '#f1e2c8', casing: '#ab8a68', paved: '#968a7e', pavement: '#cbbba3',
      fills: { water: '#7199a0', land: '#e6d5b4', residential: '#e7d3af', industrial: '#d5c1ae', commercial: '#e8cba6', park: '#a5b57b', grass: '#bcc58d', wood: '#8a9f6b', cemetery: '#a8b48c', wetland: '#a6b392', pier: '#b99f7c' } },
  },
  {
    id: '1955', year: 1955, title: 'Subway Series', blurb: 'The Dodgers finally win, the Third Avenue El stops running, and the first Penn Station still stands.',
    opens: { lon: -73.9780, lat: 40.7480, zoom: 13.6 },
    look: { key: [1.06, 0.99, 0.9], sky: [0.94, 1.02, 1.08], bounce: [1.08, 0.94, 0.86], vivid: 1.2, road: '#fff3dc', casing: '#c39a74', paved: '#8b8785', pavement: '#dcd0bd',
      fills: { water: '#3fa9b5', land: '#f0dcbc', residential: '#f1d8b4', industrial: '#dcc4b4', commercial: '#f5cba6', park: '#97c574', grass: '#b2d183', wood: '#7bad63', pier: '#c9a57a' } },
  },
];
export const eraOf = (id: string | null | undefined) => ERAS.find((e) => e.id === id) ?? null;
