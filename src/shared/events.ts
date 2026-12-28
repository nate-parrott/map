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
/** `loose`: 1 if nobody has said when it ends (`end` is only when its pin goes, and isn't told), 2 if only its days are known, not its hours. */
export type Run = [start: number, end: number, loose?: 1 | 2];
/** The time it is on now, or next; undefined once it is over. */
export const nextRun = (runs: Run[], now: number) => runs.find(([, end]) => end > now);
/** It has begun. "Now" only if that is known: not for what runs for weeks and is shut at night, nor where the end would be a guess. */
const begun = ([start, end, loose]: Run) => (end - start > 86400 ? `Until ${date(end)}` : loose === 2 ? 'Today' : loose ? `From ${clock(start)}` : 'Now');
/** Few words for a pin: "Now", "Until Jan 3", "From 7 pm", "Today, 6 pm", "Tomorrow", "Thu", "Jan 7". */
export function soon(run: Run, now: number): string {
  const [start] = run, d = nyDay(start) - nyDay(now);
  return now >= start ? begun(run) : d === 0 ? `Today, ${clock(start)}` : d === 1 ? 'Tomorrow' : d < 7 ? weekday(start) : date(start);
}
/** For a card or a list: "Now", "Until Jan 3", "From 7 pm", "Today", "Thu, Dec 31". */
export const dated = (run: Run, now: number) => (now >= run[0] ? begun(run) : nyDay(run[0]) === nyDay(now) ? 'Today' : full(run[0]));
/** The most lines a balloon has room for, and how big its letters may get with one, two and three (parts of the room's height). */
export const BALLOON_LINES = [0.33, 0.39, 0.30];
/** How big the letters come out: part of the room's height. */
export const balloonSize = (lines: string[], wide = (line: string) => line.length * 0.54, room = 1.32) => Math.min(BALLOON_LINES[lines.length - 1], room / Math.max(...lines.map(wide)));
/** A balloon's title in up to three lines: whatever way has the biggest letters. `wide`: how wide a line is, in heights of a letter; `room`: what there is. */
export function balloonLines(text: string, wide = (line: string) => line.length * 0.54, room = 1.32): string[] {
  const words = text.split(' ');
  let best = [text], top = 0;
  const go = (from: number, lines: string[]) => {
    if (from === words.length) { const size = balloonSize(lines, wide, room) + (lines.length > 2 ? -0.01 : 0); if (size > top + 1e-3) { top = size; best = lines; } return; }
    if (lines.length < BALLOON_LINES.length) for (let to = words.length; to > from; to--) go(to, [...lines, words.slice(from, to).join(' ')]);
  };
  go(0, []);
  return best;
}
