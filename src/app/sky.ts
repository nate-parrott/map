// What the sky is doing: the city's real sun and weather, or whatever you picked.
import type { Env } from '../engine/env.ts';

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
export class Skies {
  /** a clear day, whatever the time and weather: how past years are shown */
  still = false;
  time: TimeMode = 'auto';
  weather: WeatherMode = 'auto';
  private real: Omit<Sky, 'sun'> = PRESET.clear;
  realName = 'Clear';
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
  /** Eases the engine's env toward the target; true while still changing. */
  step(env: Env, dt: number): boolean {
    const t = this.target(), k = 1 - Math.exp(-dt / 420);
    let busy = false;
    for (const key of ['sun', 'cloud', 'rain', 'snow', 'ground', 'fog', 'wet', 'wind'] as const) {
      const d = t[key] - env[key];
      if (Math.abs(d) < 0.002) env[key] = t[key]; else { env[key] += d * k; busy = true; }
    }
    return busy;
  }
}
