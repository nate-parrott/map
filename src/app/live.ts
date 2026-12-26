// Realtime feeds → plain data for the engine. Subway comes straight from the MTA (it allows
// cross-origin reads); buses, NYC Ferry and planes don't, so those go through relay/worker.ts.
import { PbfReader } from 'pbf';
import { flown, type Live, type Vehicle } from '../engine/life.ts';
import type { City } from '../shared/cities.ts';
import type { FerryTrips } from '../shared/format.ts';
import type { Trip, TripStop } from '../engine/transit.ts';
import { latToY, lonToX, metersPerWorld } from '../shared/geo.ts';

const SUBWAY = ['', '-ace', '-bdfm', '-g', '-jz', '-nqrw', '-l', '-si'].map((s) => `https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs${s}`);
type Fields = Record<number, (v: PbfReader, wire: number) => void>;
function read(p: PbfReader, end: number, f: Fields) {
  while (p.pos < end) { const tag = p.readVarint(), n = tag >> 3, wire = tag & 7, at = p.pos; f[n]?.(p, wire); if (p.pos === at) p.skip(tag); }
}
const sub = (p: PbfReader, f: Fields) => { const end = p.readVarint() + p.pos; read(p, end, f); };

/**
 * The feed forgets stops once they are passed; a trip keeps them, so it knows what it is coming from.
 * Passed is passed, whatever time was last predicted for them.
 */
function carry(t: Trip, old: Trip | undefined): Trip {
  const i = old ? old.stops.findIndex((s) => s.id === t.stops[0].id) : -1;
  if (i > 0) t.stops = [...old!.stops.slice(0, i).map((s) => (s.dep > t.seen ? { ...s, arr: Math.min(s.arr, t.seen), dep: t.seen } : s)), ...t.stops];
  return t;
}
const AIRLINES: Record<string, string> = { AAL: 'American', DAL: 'Delta', UAL: 'United', JBU: 'JetBlue', SWA: 'Southwest', ASA: 'Alaska', NKS: 'Spirit', FFT: 'Frontier', RPA: 'Republic', EDV: 'Endeavor', ENY: 'Envoy', JIA: 'PSA', GJS: 'GoJet', FDX: 'FedEx', UPS: 'UPS', BAW: 'British Airways', VIR: 'Virgin Atlantic', AFR: 'Air France', DLH: 'Lufthansa', KLM: 'KLM', EIN: 'Aer Lingus', IBE: 'Iberia', TAP: 'TAP', SWR: 'Swiss', ACA: 'Air Canada', UAE: 'Emirates', QTR: 'Qatar Airways', THY: 'Turkish', ELY: 'El Al', SIA: 'Singapore Airlines', JAL: 'Japan Airlines', ANA: 'ANA', KAL: 'Korean Air', AVA: 'Avianca', CMP: 'Copa', EJA: 'NetJets' };
type AdsbdbAirport = { iata_code?: string; icao_code?: string; municipality?: string; name?: string; latitude?: number; longitude?: number };
type AdsbdbRoute = { airline?: { name?: string } | null; origin?: AdsbdbAirport; destination?: AdsbdbAirport };
/** `place`: the town it serves; `code`: its IATA code, else ICAO */
export type RouteEnd = { place: string; code: string; lat: number; lon: number };
export type FlightRoute = { from: RouteEnd; to: RouteEnd; airline: string };
/** Where a plane is and how it flies. `climb`: feet gained since the report before, null if unknown */
export type Flying = { lat: number; lon: number; up: number; track: number; climb: number | null };

const R_KM = 6371, rad = (d: number) => (d * Math.PI) / 180;
const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
};
/** compass bearing from a to b, degrees */
const bearing = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat)), x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};
const turn = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
/**
 * Whether a looked-up route can be the one this plane is flying. The lookup gives the usual route
 * for a flight number, and flight numbers get reused, so it is shown only when the plane is where
 * that flight would be: near the line between the two airports, heading on toward the one it goes
 * to, not coming down at the one it left or climbing out of the one it is bound for, and not low
 * near some other airport.
 */
export function routeFits(r: FlightRoute, p: Flying): boolean {
  const { from, to } = r, L = km(from, to), dFrom = km(from, p), dTo = km(to, p);
  if (!L || !Number.isFinite(L)) return false;
  // off the line between them: how far, and how far along it (an end stands in past the ends)
  const d13 = dFrom / R_KM, t13 = rad(bearing(from, p)), t12 = rad(bearing(from, to));
  const off = Math.abs(Math.asin(Math.max(-1, Math.min(1, Math.sin(d13) * Math.sin(t13 - t12))))) * R_KM;
  const along = Math.acos(Math.max(-1, Math.min(1, Math.cos(d13) / Math.cos(off / R_KM)))) * R_KM * Math.sign(Math.cos(t13 - t12));
  const wide = along < 0 ? dFrom : along > L ? dTo : off;
  if (wide > Math.max(120, L * 0.15)) return false;
  const low = p.up < 12000, near = 80;
  // low down, it must be by one of its own airports
  if (low && dFrom > near && dTo > near) return false;
  if (p.up > 0 && p.climb !== null) {
    if (low && dFrom < near && dTo > near && p.climb < -300) return false;   // landing where it took off
    if (low && dTo < near && dFrom > near && p.climb > 300) return false;    // leaving where it should land
  }
  // in the air and well away from both ends, it heads on toward where it is going
  if (p.up > 0 && dFrom > 60 && dTo > 60 && turn(p.track, bearing(p, to)) > 100) return false;
  return true;
}

const flightName = (c: string) => { const m = /^([A-Z]{3})(\d.*)$/.exec(c); return m && AIRLINES[m[1]] ? `${AIRLINES[m[1]]} ${m[2]}` : c; };
/** what the commonest type codes stand for */
const PLANE_TYPES: Record<string, string> = { B737: 'Boeing 737-700', B738: 'Boeing 737-800', B739: 'Boeing 737-900', B38M: 'Boeing 737 MAX 8', B39M: 'Boeing 737 MAX 9', B752: 'Boeing 757-200', B753: 'Boeing 757-300', B763: 'Boeing 767-300', B764: 'Boeing 767-400', B772: 'Boeing 777-200', B77W: 'Boeing 777-300ER', B77L: 'Boeing 777-200LR', B788: 'Boeing 787-8', B789: 'Boeing 787-9', B78X: 'Boeing 787-10', B748: 'Boeing 747-8', B744: 'Boeing 747-400', A319: 'Airbus A319', A320: 'Airbus A320', A321: 'Airbus A321', A20N: 'Airbus A320neo', A21N: 'Airbus A321neo', A332: 'Airbus A330-200', A333: 'Airbus A330-300', A339: 'Airbus A330-900', A343: 'Airbus A340-300', A346: 'Airbus A340-600', A359: 'Airbus A350-900', A35K: 'Airbus A350-1000', A388: 'Airbus A380', BCS1: 'Airbus A220-100', BCS3: 'Airbus A220-300', E170: 'Embraer 170', E75L: 'Embraer 175', E75S: 'Embraer 175', E190: 'Embraer 190', CRJ2: 'CRJ200', CRJ7: 'CRJ700', CRJ9: 'CRJ900', C172: 'Cessna 172', PC12: 'Pilatus PC-12' };
/** relay/worker.ts: these feeds don't allow cross-origin reads */
const RELAY = 'https://map-feeds.nateparrott.com';
/** One call a vehicle still has to make. */
export type Call = { name: string; /** unix seconds */ t: number; stop?: string };
export class LiveFeeds {
  readonly data: Live = { trips: [], vehicles: new Map(), planes: 0, now: () => Date.now() / 1000 };
  /** newest successful update per feed, for the status line */
  updated: Record<'subway' | 'bus' | 'ferry', number> = { subway: 0, bus: 0, ferry: 0 };
  private perFeed = new Map<string, Map<string, Trip>>();
  private timers: number[] = [];
  constructor(private city: City, private tiles: string, private onUpdate: () => void) {}
  stop() { for (const t of this.timers) clearInterval(t); this.timers = []; }
  /** `after`: what the feeds wait for, so that they don't share the line with the map itself. */
  start(after: Promise<void>) {
    const every = (ms: number, fn: () => Promise<void>) => { const go = () => { if (!document.hidden) fn().then(this.onUpdate).catch((e) => console.info('feed', e.message)); }; void after.then(go); this.timers.push(window.setInterval(go, ms)); };
    every(20000, async () => { await Promise.allSettled(SUBWAY.map((u) => this.subway(u))); this.data.trips = [...this.perFeed.values()].flatMap((m) => [...m.values()]); });
    every(30000, () => this.vehicles('bus', `${RELAY}/bus`));
    every(15000, () => this.vehicles('ferry', `${RELAY}/ferry`));
    this.data.planes = this.data.now(); // no made up ones while the real ones are on their way
    every(30000, () => this.planes());
  }
  private async get(url: string) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return new PbfReader(new Uint8Array(await r.arrayBuffer()));
  }
  private async subway(url: string) {
    const p = await this.get(url), trips: Trip[] = [], now = this.data.now();
    read(p, p.length, { 2: (q) => sub(q, { 3: (u) => {
      let id = '', route = '', assigned = false;
      const stops: TripStop[] = [];
      sub(u, {
        1: (t) => sub(t, { 1: (x) => { id = x.readString(); }, 5: (x) => { route = x.readString(); }, 1001: (x) => sub(x, { 2: (y) => { assigned = !!y.readVarint(); } }) }),
        2: (t) => {
          const s: TripStop = { id: '', arr: 0, dep: 0 };
          sub(t, { 2: (x) => sub(x, { 2: (y) => { s.arr = y.readVarint(true); } }), 3: (x) => sub(x, { 2: (y) => { s.dep = y.readVarint(true); } }), 4: (x) => { s.id = x.readString(); } });
          s.arr ||= s.dep; s.dep ||= s.arr;
          if (s.id) stops.push(s);
        },
      });
      // trips a dispatcher has not assigned a train to yet are only predictions
      if (assigned && stops.length && stops[0].arr < now + 600) trips.push(carry({ id, route: route === 'SS' ? 'SI' : route, stops, seen: now }, this.perFeed.get(url)?.get(id)));
    } }) });
    // a train that drops out of one update is usually back in the next
    const listed = new Map(trips.map((t) => [t.id, t]));
    for (const [id, t] of this.perFeed.get(url) ?? []) if (!listed.has(id) && now - t.seen < 75 && t.stops[t.stops.length - 1].arr > now) listed.set(id, t);
    this.perFeed.set(url, listed);
    this.updated.subway = now;
  }
  private async vehicles(kind: 'bus' | 'ferry', url: string) {
    const p = await this.get(url), now = this.data.now(), seen = new Set<string>(), span = kind === 'bus' ? 34 : 18;
    read(p, p.length, { 2: (q) => {
      let id = '', route = '', trip = '', stop = '', lat = 0, lon = 0, bearing = -1, label = '';
      sub(q, { 1: (x) => { id = x.readString(); }, 4: (v) => sub(v, {
        1: (t) => sub(t, { 1: (x) => { trip = x.readString(); }, 5: (x) => { route = x.readString(); } }),
        7: (x) => { stop = x.readString(); },
        2: (t) => sub(t, { 1: (x) => { lat = x.readFloat(); }, 2: (x) => { lon = x.readFloat(); }, 3: (x) => { bearing = x.readFloat(); } }),
        8: (t) => sub(t, { 2: (x) => { label = x.readString(); } }),
      }) });
      if (!lat || !lon) return;
      const key = `${kind}:${id}`, x = lonToX(lon), y = latToY(lat), o = this.data.vehicles.get(key);
      seen.add(key);
      const name = kind === 'bus' ? `${route} bus` : `NYC Ferry ${label}`.trim();
      if (!o) { const a = ((bearing < 0 ? 90 : bearing) * Math.PI) / 180; this.data.vehicles.set(key, { id: key, kind, label: name, route: kind === 'ferry' ? `ferry-${route}` : route, trip, stop, x, y, fx: x, fy: y, t0: now - 1, t1: now, hx: Math.sin(a), hy: -Math.cos(a) }); return; }
      const f = Math.max(0, Math.min(1.15, (now - o.t0) / (o.t1 - o.t0)));
      o.fx += (o.x - o.fx) * f; o.fy += (o.y - o.fy) * f;
      const dx = x - o.fx, dy = y - o.fy, d = Math.hypot(dx, dy);
      if (d > 3e-7) { o.hx = dx / d; o.hy = dy / d; }
      if (d > 4e-5) { o.fx = x; o.fy = y; }
      o.x = x; o.y = y; o.t0 = now; o.t1 = now + span; o.label = name; o.trip = trip; o.stop = stop; o.route = kind === 'ferry' ? `ferry-${route}` : route;
    } });
    for (const [k, v] of this.data.vehicles) if (v.kind === kind && !seen.has(k)) this.data.vehicles.delete(k);
    this.updated[kind] = now;
  }

  /** What each plane is, as far as it says. */
  /** `call`: the callsign it broadcasts, like DAL1234 */
  readonly planeInfo = new Map<string, { type: string; knots: number; track: number; call: string; at: Flying }>();
  private async planes() {
    const r = await fetch(`${RELAY}/planes`);
    if (!r.ok) throw new Error(`planes: ${r.status}`);
    /** `age`: seconds since these were the positions */
    const { ac, age } = await r.json() as { age: number; ac: { hex: string; flight?: string; r?: string; t?: string; desc?: string | null; category?: string; alt_baro?: number | 'ground'; gs?: number; track?: number; true_heading?: number; lat?: number; lon?: number; seen_pos?: number }[] }, now = this.data.now(), seen = new Set<string>(), span = 32;
    for (const a of ac) {
      // helicopters have no model yet; C is trucks on the airfield
      if (a.lat === undefined || a.lon === undefined || (a.seen_pos ?? 0) > 40 || a.category === 'A7' || a.category?.startsWith('C')) continue;
      const id = `plane:${a.hex}`, up = typeof a.alt_baro === 'number' ? Math.max(1, a.alt_baro) : 0, track = a.track ?? a.true_heading ?? 45, rad = (track * Math.PI) / 180, hx = Math.sin(rad), hy = -Math.cos(rad);
      // aim for where it will be at the next report, so it is drawn about where it really is
      // (not on a taxiway: it would cut the corners)
      const ahead = up || (a.gs ?? 0) > 45 ? ((a.gs ?? 0) * 0.5144) / metersPerWorld(latToY(a.lat)) : 0, late = ahead * ((a.seen_pos ?? 0) + age), x0 = lonToX(a.lon) + hx * late, y0 = latToY(a.lat) + hy * late, x = x0 + hx * ahead * span, y = y0 + hy * ahead * span;
      const label = flightName(a.flight?.trim() || a.r || a.hex), o = this.data.vehicles.get(id), vx1 = hx * ahead, vy1 = hy * ahead, there = o && flown(o, now), was = there && Math.hypot(there.x - x0, there.y - y0) < 1.5e-4 ? there : { x: x0, y: y0, vx: vx1, vy: vy1, up };
      this.data.vehicles.set(id, { id, kind: 'plane', label, route: '', trip: '', stop: '', up, x, y, fx: was.x, fy: was.y, t0: now, t1: now + span, hx, hy, course: { vx0: was.vx, vy0: was.vy, vx1, vy1, up0: was.up } });
      const before = this.planeInfo.get(id);
      this.planeInfo.set(id, { type: (a.desc ?? PLANE_TYPES[a.t ?? ''] ?? a.t ?? '').replace(/[A-Z]{4,}/g, (w) => w[0] + w.slice(1).toLowerCase()), knots: a.gs ?? 0, track, call: a.flight?.trim().toUpperCase() ?? '', at: { lat: a.lat, lon: a.lon, up, track, climb: before && before.at.up > 0 && up > 0 ? up - before.at.up : null } });
      seen.add(id);
    }
    for (const [k, v] of this.data.vehicles) if (v.kind === 'plane' && !seen.has(k)) { this.data.vehicles.delete(k); this.planeInfo.delete(k); }
    this.data.planes = now;
  }

  /**
   * Where a flight is scheduled to fly from and to, looked up by its callsign at adsbdb.com (free,
   * no key, open to any site). The feed itself doesn't say, and the answer is the usual route for
   * that flight number, not today's plan. Only airline callsigns (three letters, then a number)
   * are looked up; an unknown one is remembered as unknown, a failed lookup is tried again later.
   */
  private routes = new Map<string, Promise<FlightRoute | null>>();
  route(call: string): Promise<FlightRoute | null> {
    if (!/^[A-Z]{3}\d[A-Z0-9]{0,4}$/.test(call)) return Promise.resolve(null);
    let p = this.routes.get(call);
    if (!p) {
      p = fetch(`https://api.adsbdb.com/v0/callsign/${call}`).then(async (r) => {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error(`route: ${r.status}`);
        const f = ((await r.json()) as { response?: { flightroute?: AdsbdbRoute } }).response?.flightroute;
        if (!f?.origin || !f.destination) return null;
        const end = (a: AdsbdbAirport) => ({ place: a.municipality || a.name || a.iata_code || a.icao_code || '', code: a.iata_code || a.icao_code || '', lat: Number(a.latitude), lon: Number(a.longitude) });
        const from = end(f.origin), to = end(f.destination);
        // without the airports' places the route can't be checked against the plane, so it isn't shown
        if (![from.lat, from.lon, to.lat, to.lon].every(Number.isFinite)) return null;
        return { from, to, airline: f.airline?.name ?? '' };
      });
      p.catch(() => this.routes.delete(call));
      this.routes.set(call, p);
    }
    return p;
  }

  // ------------------------------------------------------------ upcoming stops, on demand
  private once = new Map<string, Promise<unknown>>();
  private json<T>(path: string): Promise<T> {
    let p = this.once.get(path);
    if (!p) { p = fetch(path).then((r) => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); }); p.catch(() => this.once.delete(path)); this.once.set(path, p); }
    return p as Promise<T>;
  }
  private predictions = new Map<string, { at: number; trips: Promise<Map<string, TripStop[]>> }>();
  /** Every trip in a GTFS-realtime feed, kept for 25 s. */
  private tripFeed(url: string) {
    const have = this.predictions.get(url);
    if (have && this.data.now() - have.at < 25) return have.trips;
    const trips = this.get(url).then((p) => {
      const out = new Map<string, TripStop[]>();
      read(p, p.length, { 2: (q) => sub(q, { 3: (u) => {
        let id = '';
        const stops: TripStop[] = [];
        sub(u, { 1: (t) => sub(t, { 1: (x) => { id = x.readString(); } }), 2: (t) => {
          const s: TripStop = { id: '', arr: 0, dep: 0 };
          sub(t, { 2: (x) => sub(x, { 2: (y) => { s.arr = y.readVarint(true); } }), 3: (x) => sub(x, { 2: (y) => { s.dep = y.readVarint(true); } }), 4: (x) => { s.id = x.readString(); } });
          s.arr ||= s.dep;
          if (s.id && s.arr) stops.push(s);
        } });
        if (id) out.set(id, stops);
      } }) });
      return out;
    });
    trips.catch(() => this.predictions.delete(url));
    this.predictions.set(url, { at: this.data.now(), trips });
    return trips;
  }
  async busCalls(v: Vehicle): Promise<Call[]> {
    const [trips, names] = await Promise.all([this.tripFeed(`${RELAY}/bus-trips`), this.json<Record<string, string>>(`${this.tiles}/busstops.json`)]);
    return (trips.get(v.trip) ?? []).map((s) => ({ name: names[s.id] ?? `Stop ${s.id}`, t: s.arr }));
  }
  /** Predictions when NYC Ferry publishes them, otherwise the trip's timetable. */
  async ferryCalls(v: Vehicle, nameOf: (stop: string) => string): Promise<{ calls: Call[]; scheduled: boolean }> {
    const live = await this.tripFeed(`${RELAY}/ferry-trips`).then((m) => m.get(v.trip)).catch(() => undefined);
    if (live?.length) return { scheduled: false, calls: live.map((s) => ({ name: nameOf(`f${s.id}`), t: s.arr, stop: `f${s.id}` })) };
    const plan = (await this.json<FerryTrips>(`${this.tiles}/ferry.json`))[v.trip] ?? [], now = new Date(this.data.now() * 1000);
    const [h, m, sec] = new Intl.DateTimeFormat('en-US', { timeZone: this.city.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(now).split(':').map(Number);
    const midnight = this.data.now() - (h * 3600 + m * 60 + sec);
    return { scheduled: true, calls: plan.map(([stop, t]) => ({ name: nameOf(stop), t: midnight + t, stop })) };
  }
}
