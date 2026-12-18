// Passes the bus, ferry and plane feeds on to the map: they don't allow cross-origin reads, and planes take a key.
// Each answer is kept at the edge for a few seconds, so many visitors cost the sources one request.
const BUS = 'https://gtfsrt.prod.obanyc.com', FERRY = 'https://nycferry.connexionz.net/rtt/public/utility/gtfsrealtime.aspx';
/** everything flying within 22 nautical miles of the city */
const PLANES = 'https://api.adsb.lol/v2/point/40.72/-73.95/22';
/** requests a day adsb.lol allows us; seconds an answer is kept, at least and at most */
const A_DAY = 1000, FRESH = 30, STALE = 120;
const FEEDS: Record<string, { url: string; /** seconds */ keep: number }> = {
  '/bus': { url: `${BUS}/vehiclePositions`, keep: 20 },
  '/bus-trips': { url: `${BUS}/tripUpdates`, keep: 20 },
  '/ferry': { url: `${FERRY}/vehicleposition`, keep: 12 },
  '/ferry-trips': { url: `${FERRY}/tripupdate`, keep: 20 },
};
// the map itself, and dev servers on this machine or network
const OURS = /^(https:\/\/(map\.nateparrott\.com|nate-parrott\.github\.io)|http:\/\/(localhost|127\.0\.0\.1|10\.[\d.]+|192\.168\.[\d.]+|[\w-]+\.local):\d+)$/;

type Store = { storage: { get<T>(key: string): Promise<T | undefined>; put(key: string, v: unknown): Promise<void> } };
type Env = { SKY: { idFromName(name: string): unknown; get(id: unknown): { fetch(url: string): Promise<Response> } }; ADSBLOL_KEY: string };
type Plane = Record<string, unknown>;
/** The one place in the world that asks adsb.lol: edge caches are per data centre, the daily allowance isn't. */
export class Sky {
  private ac: Plane[] | null = null;
  /** ms: when the positions are from, and when to ask again */
  private at = 0; private next = 0;
  private asking: Promise<void> | null = null;
  constructor(private state: Store, private env: Env) {}
  async fetch(): Promise<Response> {
    if (Date.now() >= this.next) {
      const asked = (this.asking ??= this.ask().finally(() => { this.asking = null; }));
      // it can take ten seconds: rather the last answer than a long wait
      await (this.ac && Date.now() - this.at < STALE * 1000 ? Promise.race([asked, new Promise((f) => setTimeout(f, 2500))]) : asked);
    }
    const age = (Date.now() - this.at) / 1000;
    return this.ac && age < STALE * 1.5 ? Response.json({ age, ac: this.ac }) : new Response('no planes just now', { status: 503 });
  }
  private async ask() {
    const now = Date.now(), day = Math.floor(now / 864e5), was = await this.state.storage.get<{ day: number; used: number }>('spent'), used = was?.day === day ? was.used : 0, left = A_DAY - used - 1, over = (day + 1) * 864e5;
    if (left < 0) { this.next = over; return; }
    // on a busy day answers are kept longer the less there is left, so it never runs out
    this.next = now + 1000 * Math.min(STALE, Math.max(FRESH, (over - now) / 2000 / Math.max(1, left)));
    // some requests are never answered, and the next one is at once: ask again rather than wait
    for (let k = 1; k <= 3 && left - k >= -1; k++) try {
      await this.state.storage.put('spent', { day, used: used + k });
      const r = await fetch(PLANES, { headers: { 'x-api-key': this.env.ADSBLOL_KEY }, signal: AbortSignal.timeout(4000) });
      if (!r.ok) { this.next = now + 1000 * Math.max(60, Math.min(3600, Number(r.headers.get('Retry-After')) || 0)); console.warn('adsb.lol', r.status); return; }
      const got = await r.json() as { now?: number; ac?: Plane[] };
      this.at = Math.min(now, got.now || now);
      this.ac = (got.ac ?? []).filter((a) => a.lat !== undefined).map(({ hex, flight, r, t, desc, category, alt_baro, gs, track, true_heading, lat, lon, seen_pos }) => ({ hex, flight, r, t, desc, category, alt_baro, gs, track, true_heading, lat, lon, seen_pos }));
      return;
    } catch (e) { console.warn('adsb.lol', k, String(e)); }
    this.next = now + 60000;
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const path = new URL(req.url).pathname, planes = path === '/planes', feed = FEEDS[path], origin = req.headers.get('Origin') ?? '';
    if ((!feed && !planes) || req.method !== 'GET') return new Response('not found', { status: 404 });
    if (!OURS.test(origin)) return new Response('this relay only serves the map', { status: 403 });
    const headers = new Headers({ 'Access-Control-Allow-Origin': origin, Vary: 'Origin' });
    try {
      if (planes) {
        const r = await env.SKY.get(env.SKY.idFromName('nyc')).fetch('https://sky/');
        headers.set('Content-Type', r.ok ? 'application/json' : 'text/plain'); headers.set('Cache-Control', 'no-store');
        return new Response(r.body, { status: r.ok ? 200 : 502, headers });
      }
      const r = await fetch(feed.url, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': feed.keep, '300-599': 3 } }, signal: AbortSignal.timeout(15000) } as RequestInit);
      headers.set('Content-Type', r.headers.get('Content-Type') ?? 'application/x-protobuf');
      headers.set('Cache-Control', r.ok ? 'public, max-age=5' : 'no-store');
      headers.set('X-Edge-Cache', r.headers.get('CF-Cache-Status') ?? 'none');
      return new Response(r.body, { status: r.ok ? 200 : 502, headers });
    } catch { return new Response('the feed did not answer', { status: 502, headers }); }
  },
};
