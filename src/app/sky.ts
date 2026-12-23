// What the sky is doing: the city's real sun and weather, or whatever you picked.
import type { Env } from '../engine/env.ts';
import { clamp, smoothstep } from '../engine/math.ts';

export type TimeMode = 'auto' | 'day' | 'golden' | 'night';
export type WeatherMode = 'auto' | 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog';
type Sky = Pick<Env, 'sun' | 'cloud' | 'rain' | 'snow' | 'ground' | 'fog' | 'wet' | 'wind'>;
const PRESET: Record<Exclude<WeatherMode, 'auto'>, Omit<Sky, 'sun'>> = {
  clear: { cloud: 0.08, rain: 0, snow: 0, ground: 0, fog: 0, wet: 0, wind: 0.4 },
  cloudy: { cloud: 0.9, rain: 0, snow: 0, ground: 0, fog: 0.04, wet: 0, wind: 0.7 },
  rain: { cloud: 1, rain: 0.9, snow: 0, ground: 0, fog: 0.16, wet: 1, wind: 1 },
  snow: { cloud: 0.85, rain: 0, snow: 0.9, ground: 0.9, fog: 0.1, wet: 0.1, wind: 0.6 },
  fog: { cloud: 0.6, rain: 0, snow: 0, ground: 0, fog: 0.9, wet: 0.3, wind: 0.2 },
};
type Place = { lon: number; lat: number };
/** Sine of the sun's altitude. */
export function sunAltitude(at: Place, d = new Date()) {
  const rad = Math.PI / 180, days = d.getTime() / 86400000 + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * days) * rad, L = (280.459 + 0.98564736 * days + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = 23.439 * rad;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const sidereal = (280.46062 + 360.98564737 * days + at.lon) * rad, ha = sidereal - ra, lat = at.lat * rad;
  return Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha);
}
/** The hours between noon (0) and midnight (1), and how high the sun stands: dusk gets the most time, as there is the most to see. */
const HOURS = [[0, 0.8], [0.12, 0.42], [0.3, 0.11], [0.37, 0.06], [0.93, -0.14], [1, -0.5]];
const along = (v: number, a: 0 | 1) => {
  const b = 1 - a, n = HOURS.findIndex((h) => (a ? v >= h[a] : v <= h[a])), i = n < 0 ? HOURS.length - 1 : Math.max(1, n), [p, q] = [HOURS[i - 1], HOURS[i]];
  return p[b] + (q[b] - p[b]) * clamp((v - p[a]) / (q[a] - p[a]), 0, 1);
};
const TURN = Math.PI * 2;
/** The sun on its way from one hour to another, there by the time `t` is `lasts` (ms). */
type Run = { t: number; lasts: number; from: number; turn: number; to: number; dim: number; dusk: boolean };
export class Skies {
  /** a clear day, whatever the time and weather: how past years are shown */
  still = false;
  time: TimeMode = 'auto';
  weather: WeatherMode = 'auto';
  private real: Omit<Sky, 'sun'> = PRESET.clear;
  realName = 'Clear';
  private run: Run | null = null;
  private last = '';
  constructor(private at: Place, private onChange: () => void) {
    const go = () => { if (!document.hidden) this.fetch().catch((e) => console.info('weather', e.message)); };
    go();
    setInterval(go, 600000);
  }
  private async fetch() {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${this.at.lat.toFixed(2)}&longitude=${this.at.lon.toFixed(2)}&current=weather_code,cloud_cover,wind_speed_10m,snow_depth`);
    const c = (await r.json()).current, code: number = c.weather_code, wind = Math.min(1, c.wind_speed_10m / 35);
    const is = (...k: number[]) => k.includes(code);
    const base: Exclude<WeatherMode, 'auto'> = is(45, 48) ? 'fog' : is(71, 73, 75, 77, 85, 86) ? 'snow' : code >= 51 ? 'rain' : c.cloud_cover > 60 ? 'cloudy' : 'clear';
    const light = is(51, 53, 56, 61, 66, 71, 80, 85);
    const p = PRESET[base];
    this.real = { ...p, wind: Math.max(0.15, wind), cloud: base === 'clear' || base === 'cloudy' ? c.cloud_cover / 100 : p.cloud, rain: p.rain * (light ? 0.5 : 1), snow: p.snow * (light ? 0.55 : 1), ground: Math.max(p.ground, Math.min(1, (c.snow_depth ?? 0) * 12)) };
    this.realName = { clear: 'Clear', cloudy: 'Cloudy', rain: 'Rain', snow: 'Snow', fog: 'Fog' }[base];
    this.onChange();
  }
  target(): Sky {
    if (this.still) return { sun: 0.8, ...PRESET.clear };
    const sun = { auto: sunAltitude(this.at), day: 0.8, golden: 0.11, night: -0.5 }[this.time];
    return { sun, ...(this.weather === 'auto' ? this.real : PRESET[this.weather]) };
  }
  /** Lets the hours run to the one that is wanted now, once round by way of the shadows if `round` (1: with the clock, -1: against it). */
  race(env: Env, lasts: number, round = 0) {
    const from = along(env.sun, 1), to = along(this.target().sun, 1), dusk = Math.max(from, to) > 0.6 && Math.abs(from - to) > 0.2, dir = round || (dusk ? 1 : 0);
    // the shadows end where they always lie; from halfway round it is not worth another turn
    const whole = dir ? dir * Math.ceil((dir * env.turn) / TURN + 0.4) : Math.round(env.turn / TURN);
    this.run = { t: 0, lasts, from, turn: env.turn, to: whole * TURN, dim: env.dim, dusk };
  }
  /** Eases the engine's env toward the target; true while still changing. `calm`: without the sun racing round. */
  step(env: Env, dt: number, calm = false): boolean {
    const t = this.target(), k = 1 - Math.exp(-dt / 420), now = `${this.time}`;
    if (this.last && now !== this.last && !this.still && !calm) this.race(env, Math.abs(along(env.sun, 1) - along(t.sun, 1)) > 0.5 ? 2600 : 1500);
    this.last = now;
    let busy = false;
    const { run } = this;
    if (run) {
      run.t += dt;
      const p = Math.min(1, run.t / run.lasts), e = 0.4 * p + 0.6 * p * p * (3 - 2 * p), to = along(t.sun, 1), hour = run.from + (to - run.from) * e;
      env.sun = p < 1 ? along(hour, 0) : t.sun;
      // the sun hurries while nobody sees it: below the horizon
      const w = !run.dusk ? e : to > run.from ? e ** 1.8 : 1 - (1 - e) ** 1.8;
      env.turn = p < 1 ? run.turn + (run.to - run.turn) * w : 0;
      env.dim = run.dim * (1 - e) + (run.dusk ? smoothstep(0.3, 0.56, hour) * (1 - smoothstep(0.68, 0.97, hour)) : 0);
      if (p >= 1) { this.run = null; env.dim = 0; }
      busy = true;
    }
    for (const key of ['sun', 'cloud', 'rain', 'snow', 'ground', 'fog', 'wet', 'wind'] as const) {
      if (key === 'sun' && run) continue;
      const d = t[key] - env[key];
      if (Math.abs(d) < 0.002) env[key] = t[key]; else { env[key] += d * k; busy = true; }
    }
    return busy;
  }
}
