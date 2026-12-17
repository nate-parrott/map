// Passes the bus and ferry feeds on to the map: they don't allow cross-origin reads.
// Each answer is kept at the edge for a few seconds, so many visitors cost the sources one request.
const BUS = 'https://gtfsrt.prod.obanyc.com', FERRY = 'https://nycferry.connexionz.net/rtt/public/utility/gtfsrealtime.aspx';
const FEEDS: Record<string, { url: string; /** seconds */ keep: number }> = {
  '/bus': { url: `${BUS}/vehiclePositions`, keep: 20 },
  '/bus-trips': { url: `${BUS}/tripUpdates`, keep: 20 },
  '/ferry': { url: `${FERRY}/vehicleposition`, keep: 12 },
  '/ferry-trips': { url: `${FERRY}/tripupdate`, keep: 20 },
};
// the map itself, and dev servers on this machine or network
const OURS = /^(https:\/\/(map\.nateparrott\.com|nate-parrott\.github\.io)|http:\/\/(localhost|127\.0\.0\.1|10\.[\d.]+|192\.168\.[\d.]+|[\w-]+\.local):\d+)$/;

export default {
  async fetch(req: Request): Promise<Response> {
    const feed = FEEDS[new URL(req.url).pathname], origin = req.headers.get('Origin') ?? '';
    if (!feed || req.method !== 'GET') return new Response('not found', { status: 404 });
    if (!OURS.test(origin)) return new Response('this relay only serves the map', { status: 403 });
    const headers = new Headers({ 'Access-Control-Allow-Origin': origin, Vary: 'Origin' });
    try {
      const r = await fetch(feed.url, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': feed.keep, '300-599': 3 } }, signal: AbortSignal.timeout(15000) } as RequestInit);
      headers.set('Content-Type', r.headers.get('Content-Type') ?? 'application/x-protobuf');
      headers.set('Cache-Control', r.ok ? 'public, max-age=5' : 'no-store');
      headers.set('X-Edge-Cache', r.headers.get('CF-Cache-Status') ?? 'none');
      return new Response(r.body, { status: r.ok ? 200 : 502, headers });
    } catch { return new Response('the feed did not answer', { status: 502, headers }); }
  },
};
