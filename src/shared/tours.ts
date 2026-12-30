// A guided tour: a handful of places, and what is said at each. The words are in content/nyc/tours.json, those of the flying ones in flights.json.
export type Stop = {
  name: string;
  /** the place on the map it is about: lights up, and opens from the stop's name */
  place?: string;
  at: [lat: number, lon: number];
  zoom: number;
  text: string;
  /** an era's id; today if left out */
  year?: string;
  time?: 'day' | 'golden' | 'night';
  weather?: 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog';
  /** on a flying tour: which way to look as it gets there, where something would be in front of it otherwise (0 is north, 90 east) */
  face?: number;
};
export type Tour = {
  id: string; title: string;
  /** what it is, in a sentence */
  line: string;
  /** how far or how long, in a few words */
  length: string;
  /** other things people may type to find it */
  words?: string;
  /** a walk along real streets: the way, as an encoded polyline (tools/tour-path.ts), and how long it is */
  path?: string; metres?: number;
  /** seen from one spot all the way, whatever its stops are about: what changes is the year */
  view?: [lat: number, lon: number, zoom: number];
  /** flown in a little helicopter, which waits here, over the water. It goes on by itself, and `zoom` is how close it comes to each place. */
  fly?: [lat: number, lon: number];
  /** the color of its helicopter, inside and out: #rrggbb */
  tint?: string;
  /** where it waits when the whole city is in view, if that is somewhere roomier */
  wide?: [lat: number, lon: number];
  /** farther out than this zoom the water it waits over is too narrow for it */
  from?: number;
  /** where it is advertised, if not at its first stop */
  pin?: [lat: number, lon: number];
  stops: Stop[];
};
/** Google's polyline encoding, to 1e-5 of a degree. */
export function decodePath(s: string): [lat: number, lon: number][] {
  const out: [number, number][] = [];
  let i = 0, a = 0, b = 0;
  const next = () => { let v = 0, shift = 0, c: number; do { c = s.charCodeAt(i++) - 63; v |= (c & 31) << shift; shift += 5; } while (c >= 32); return v & 1 ? ~(v >> 1) : v >> 1; };
  while (i < s.length) { a += next(); b += next(); out.push([a / 1e5, b / 1e5]); }
  return out;
}
export function encodePath(p: [lat: number, lon: number][]): string {
  let a = 0, b = 0, s = '';
  const put = (d: number) => { let v = d < 0 ? ~(d << 1) : d << 1; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } s += String.fromCharCode(v + 63); };
  for (const [x, y] of p) { const m = Math.round(x * 1e5), n = Math.round(y * 1e5); put(m - a); put(n - b); a = m; b = n; }
  return s;
}
