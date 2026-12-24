// The browser can take the graphics chip away from a page: short of memory, or long in the background. Nothing on the page draws again
// after that, so it starts over, and this is what it takes along. Kept for the tab only.
import type { TimeMode, WeatherMode } from './sky.ts';

type Kept = { /** how often while someone was looking, each within MEMORY of the last */ times: number; at: number; /** already used by the page that came after */ used?: true; /** taken before the map had been up for long */ soon?: boolean; time?: TimeMode; weather?: WeatherMode };
const KEY = 'clay-map-lost', MEMORY = 5 * 60e3, MOST = 3;
const read = (): Kept | null => { try { const k = JSON.parse(sessionStorage.getItem(KEY) ?? ''); return Date.now() - k.at < MEMORY ? k : null; } catch { return null; } };
const write = (k: Kept) => { try { sessionStorage.setItem(KEY, JSON.stringify(k)); return true; } catch { return false; } };

/** What the page before this one left, if it lost its graphics. */
const kept = read();
if (kept) write({ ...kept, used: true });
/** The sky as it was, on the page straight after. */
export const sky: Pick<Kept, 'time' | 'weather'> = kept && !kept.used ? { time: kept.time, weather: kept.weather } : {};
/** Once can be bad luck. From the second time on the map asks for less: 1, then 2. */
export const easier = Math.min(2, Math.max(0, (kept?.times ?? 0) - 1));

/** Resolves when there are graphics to be had. After a loss that can take a moment, and too many in a row are the end of it: then the card with the button shows. */
export async function graphics() {
  if (!kept) return;
  if (kept.times > MOST) { write({ ...kept, times: MOST, used: undefined }); /* the button brings the same sky back */ throw new Error('lost the graphics again and again'); }
  // (the chip may need a while to get over it: no use being back at once, again and again)
  for (const wait of [kept.soon ? 2000 : 0, 500, 1000, 2000, 4000]) {
    await new Promise((r) => setTimeout(r, wait));
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl || gl.isContextLost()) continue;
    gl.clear(gl.COLOR_BUFFER_BIT);
    const ok = gl.getError() === 0;
    gl.getExtension('WEBGL_lose_context')?.loseContext(); // (or it is kept until the page is cleaned up)
    if (ok) return;
  }
}

let away = document.hidden ? Infinity : -Infinity;
document.addEventListener('visibilitychange', () => { away = document.hidden ? Infinity : performance.now(); });
/** Starts over. `keep` puts the view into the address and says what the sky was. */
export function startOver(keep: () => Pick<Kept, 'time' | 'weather'>) {
  let now: ReturnType<typeof keep> = sky;
  try { now = keep(); } catch { /* lost before there was a view */ }
  // taken away behind the viewer's back it was no fault of the map's
  const behind = performance.now() - away < 3000, before = read();
  if (!write({ times: (before?.times ?? 0) + (behind ? 0 : 1), at: Date.now(), soon: performance.now() < 5000, ...now })) return;
  const go = () => { if (!document.hidden) location.reload(); };
  document.addEventListener('visibilitychange', go); go();
}
