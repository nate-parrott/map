// npx tsx tools/check-events.ts: is content/nyc/events.json right with the calendar and the map? Days and hours that parse, weekdays that match their dates, a pin on dry
// land in the city, links, a pin of its own or its kind's. Says what is on in the weeks ahead. Land needs the boroughs' outlines (npm run fetch); without them only the box is checked.
import { existsSync, readFileSync } from 'node:fs';
import { DATA } from '../pipeline/city.ts';
import type { EventRow } from '../pipeline/extras.ts';
import { KINDS } from '../pipeline/models/events.ts';
import { EXTRAS } from '../pipeline/models/extra.ts';
import { balloonLines, nyDay, nyTime } from '../src/shared/events.ts';

const rows: EventRow[] = JSON.parse(readFileSync('content/nyc/events.json', 'utf8')), wrong: string[] = [], say = (e: { id: string }, what: string) => wrong.push(`${e.id}: ${what}`);
const file = `${DATA}/boroughs.geojson`, land: number[][][][] | null = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).features.flatMap((f: { geometry: { coordinates: number[][][][] } }) => f.geometry.coordinates) : null;
const inRing = (r: number[][], x: number, y: number) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };
const dry = (x: number, y: number) => !land || land.some((p) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y)));
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ids = new Set<string>();
for (const e of rows) {
  if (ids.has(e.id)) say(e, 'twice'); ids.add(e.id);
  if (!KINDS[e.kind]) say(e, `no such kind as ${e.kind}`);
  if (!EXTRAS.has(`event-${e.model ?? e.kind}`)) say(e, `no pin called ${e.model ?? e.kind}`);
  if (![1, 2, 3].includes(e.rank)) say(e, `rank ${e.rank}`);
  if (!(e.lead === undefined || (e.lead >= 1 && e.lead <= 10))) say(e, `lead ${e.lead}`);
  if (!e.links?.length || e.links.some((l) => !/^https:\/\//.test(l.url) || !l.title || !l.source)) say(e, 'a link is missing something');
  if (/—|–/.test(`${e.name}${e.short}${e.blurb}${e.when}${e.place}`)) say(e, 'a dash');
  if (!e.short) say(e, 'nothing to put on its balloon'); else if (balloonLines(e.short).some((l) => l.length > 14)) say(e, `too long for a balloon: ${e.short}`);
  if (e.name.length > 48) say(e, `a long name (${e.name.length})`);
  let last = -Infinity;
  const runs = (e.days ?? [[e.start, e.end]]).map(([a, b]) => [nyTime(a), nyTime(b)]);
  for (const [a, b] of runs) { if (Number.isNaN(a) || Number.isNaN(b)) say(e, 'not a time'); else if (b < a) say(e, 'ends before it starts'); else if (a < last) say(e, 'days out of order'); else if (e.days && b - a > 86400) say(e, 'a day that lasts days'); last = a; }
  if (e.days && (nyTime(e.start) !== runs[0][0] || nyTime(e.end) !== runs.at(-1)![1])) say(e, 'start and end are not those of its days');
  // "Thu Dec 31", "Thursday, January 7": the weekday has to be right. (A year is the nearest one to the event.)
  for (const m of `${e.when} ${e.blurb}`.matchAll(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)[a-z]*,? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d+)/g)) {
    const mo = MONTHS.indexOf(m[2]) + 1, from = +e.start.slice(0, 4), year = [from - 1, from, from + 1].reduce((p, y) => { const at = (q: number) => Math.abs(Date.UTC(q, mo - 1, +m[3]) / 1000 - nyTime(e.start)); return at(y) < at(p) ? y : p; }, from), day = DAYS[new Date(Date.UTC(year, mo - 1, +m[3])).getUTCDay()];
    if (day !== m[1]) say(e, `${m[0]} is a ${day}`);
  }
  if (e.lon < -74.26 || e.lon > -73.69 || e.lat < 40.49 || e.lat > 40.92) say(e, 'not in the city'); else if (!dry(e.lon, e.lat)) say(e, `in the water at ${e.lat}, ${e.lon}`);
}
for (const w of wrong) console.log(w);
const today = nyDay(Date.now() / 1000), weeks = Array.from({ length: 9 }, (_, w) => rows.filter((e) => (e.days ?? [[e.start, e.end]]).some(([a, b]) => nyDay(nyTime(a)) - today < w * 7 + 7 && nyDay(nyTime(b)) - today >= w * 7)).length);
console.log(`${rows.length} events, ${rows.filter((e) => e.model).length} with pins of their own; on in each of the next nine weeks: ${weeks.join(' ')}${land ? '' : ' (no outlines here: only the box was checked)'}`);
process.exit(wrong.length ? 1 : 0);
