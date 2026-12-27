// Something on in town: when it is, told in New York's time whatever the viewer's.
const ZONE = 'America/New_York';
const PARTS = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
/** The clock there, read as if it were UTC (s). */
const wall = (t: number) => { const p = Object.fromEntries(PARTS.formatToParts(new Date(t * 1000)).map((q) => [q.type, +q.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) / 1000; };
/** "2026-12-31T18:00" (or just the day: noon) there → seconds since 1970; NaN if it isn't one. */
export function nyTime(text: string): number {
  const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?$/.exec(text);
  if (!m) return NaN;
  const [y, mo, d, h, mi] = [+m[1], +m[2], +m[3], +(m[4] ?? 12), +(m[5] ?? 0)], want = Date.UTC(y, mo - 1, d, h, mi) / 1000;
  if (new Date(want * 1000).getUTCDate() !== d || h > 23 || mi > 59) return NaN;
  let t = want + 5 * 3600;
  for (let i = 0; i < 2; i++) t += want - wall(t);
  return t;
}
/** Days since 1970, by the calendar there. */
export const nyDay = (t: number) => Math.floor(wall(t) / 86400);
const say = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, ...o }); return (t: number) => f.format(new Date(t * 1000)); };
const weekday = say({ weekday: 'short' }), date = say({ month: 'short', day: 'numeric' }), full = say({ weekday: 'short', month: 'short', day: 'numeric' }), hour = say({ hour: 'numeric', minute: '2-digit' });
/** "6 pm", "11:30 am" */
export const clock = (t: number) => hour(t).replace(':00', '').replace(/\s/g, ' ').toLowerCase();
export type Run = [start: number, end: number];
/** The time it is on now, or next; undefined once it is over. */
export const nextRun = (runs: Run[], now: number) => runs.find(([, end]) => end > now);
/** Few words for a pin: "Now", "Today, 6 pm", "Tomorrow", "Thu", "Jan 7". */
export function soon([start]: Run, now: number): string {
  const d = nyDay(start) - nyDay(now);
  return now >= start ? 'Now' : d === 0 ? `Today, ${clock(start)}` : d === 1 ? 'Tomorrow' : d < 7 ? weekday(start) : date(start);
}
/** For a card or a list: "Now", "Today", "Thu, Dec 31". */
export const dated = ([start]: Run, now: number) => (now >= start ? 'Now' : nyDay(start) === nyDay(now) ? 'Today' : full(start));
