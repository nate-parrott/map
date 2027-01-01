// Venue search over the knowledge base, stations, neighbourhoods and every named OSM business.
import type { Events } from '../engine/events.ts';
import type { Scene, SceneNode } from '../engine/scene.ts';
import { dated } from '../shared/events.ts';
import type { Card, HoodData, PoiIndex, VenueKind } from '../shared/format.ts';
import type { TransitNet } from '../engine/transit.ts';
import { pinFor, tradeName } from '../shared/trades.ts';

export type Hit = { key: string; name: string; sub: string; x: number; y: number; score: number; node?: SceneNode; hood?: HoodData; /** the railway that isn't built yet */ planned?: true; poi?: { kind: string; detail: string; pin: VenueKind; website: string; address: string } };
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** What people type → how OSM and the knowledge base say it. */
const MEANS: Record<string, string[]> = {
  coffee: ['coffee', 'cafe'], cafe: ['cafe', 'coffee'], bookstore: ['books'], bookstores: ['books'], bookshop: ['books'], books: ['books'], drinks: ['bar', 'pub'], cocktails: ['bar', 'cocktail'], beer: ['beer', 'pub', 'brewery', 'biergarten'], breakfast: ['bagel', 'cafe', 'bakery', 'breakfast'], brunch: ['brunch', 'cafe'],
  tacos: ['taco', 'mexican'], taco: ['taco', 'mexican'], noodles: ['noodle', 'ramen', 'pho'], ramen: ['ramen'], sushi: ['sushi', 'japanese'], dumplings: ['dumpling', 'dim sum'], bbq: ['barbecue', 'bbq'], movies: ['cinema'], movie: ['cinema'], theater: ['theatre', 'theater'], theatre: ['theatre', 'theater'], art: ['gallery', 'arts centre', 'art', 'museum'], museums: ['museum'], groceries: ['supermarket', 'greengrocer', 'market', 'grocery'], grocery: ['supermarket', 'greengrocer', 'grocery'], music: ['music', 'jazz', 'concert'], icecream: ['ice cream'], bakeries: ['bakery'], bars: ['bar', 'pub'], restaurants: ['restaurant'], pharmacy: ['pharmacy'], hotels: ['hotel'], bagels: ['bagel'], burgers: ['burger'], parks: ['park'], gardens: ['garden'], galleries: ['gallery'], food: ['restaurant', 'fast food'],
  bodega: ['bodega', 'convenience'], bodegas: ['bodega', 'convenience'], slice: ['slice', 'pizza'], slices: ['slice', 'pizza'], donuts: ['donut'], boba: ['boba', 'bubble tea'], doctor: ['doctor', 'clinic'], doctors: ['doctor', 'clinic'], dentist: ['dentist'], vet: ['veterinary'], drugstore: ['pharmacy', 'chemist'], gas: ['gas', 'fuel'], mechanic: ['garage', 'car repair'], auto: ['garage', 'car repair', 'car parts'], tires: ['tyres', 'garage'],
  laundromat: ['laundry'], barber: ['barber'], haircut: ['barber', 'hairdresser'], nails: ['nails', 'beauty'], gym: ['gym', 'fitness'], liquor: ['alcohol', 'wine', 'liquor'], wine: ['wine', 'alcohol'], flowers: ['florist'], glasses: ['optician'], shoes: ['shoes'], clothes: ['clothes'], bank: ['bank'],
};
const pretty = (s: string) => { const t = s.replace(/_/g, ' ').replace(/;\s*/g, ', '); return t ? t[0].toUpperCase() + t.slice(1) : ''; };

export class Search {
  private index: { hit: Hit; name: string; what: string; boost: number }[] = [];
  private gone: typeof this.index = []; private tours: typeof this.index = []; private plans: typeof this.index = [];
  private ready: Promise<void> | null = null;
  /** neighbourhood names, for saying which of several a result is */
  private areas: { name: string; x: number; y: number }[];
  constructor(private scene: Scene, private net: TransitNet, private cards: Record<string, Card>, private hoods: HoodData[], private mpw: number, private base: string, private version: number, private events: () => Events | null) {
    this.areas = [...hoods, ...scene.labels.filter((l) => l.kind === 'hood').map((l) => ({ name: l.text, x: l.x, y: l.y }))];
  }
  /** What is on: "events" lists all that is to come, the next first; a name or a kind finds one. */
  private on(q: string, words: string[]): Hit[] {
    const { events } = this;
    if (!events()) return [];
    const all = words.some((w) => /^(events?|happenings?|whats)$/.test(w)), rest = words.filter((w) => !/^(events?|happenings?|whats|on|this|week|weekend|today|tonight|now|nyc)$/.test(w));
    return events()!.coming().flatMap(({ n, e, run }, i) => {
      const name = ` ${fold(e.name)} `, more = ` ${fold(`${e.place} ${e.kind} ${e.when}`)} `, hits = rest.filter((w) => name.includes(` ${w}`)).length;
      if (!(all && !rest.length) && !(rest.length && rest.every((w) => name.includes(` ${w}`) || more.includes(` ${w}`)))) return [];
      // (in order of the day when asked for them all; else like any other place)
      return [{ key: e.id, name: e.name, sub: `${dated(run, events()!.now)} · ${e.place}`, x: n.home![0], y: n.home![1], score: all ? 100 - i : name.trim() === q ? 7 : 1.6 + hits, node: n }];
    });
  }
  load() {
    return (this.ready ??= (async () => {
      const poi: PoiIndex = await (await fetch(`${this.base}/pois.json?v=${this.version}`)).json();
      for (const n of this.scene.nodes) {
        const d = n.data, c = this.cards[d.id];
        if (n.temporary || n.local || d.kind === 'ghost' || d.kind === 'planned' || n.home) continue;
        const st = d.station === undefined ? null : this.net.stations[d.station], sub = d.kind === 'station' ? `${st!.kind === 'ferry' ? 'Ferry landing' : 'Station'} · ${st!.routes.map((r) => this.net.routes.get(r)?.name ?? r).join(' ')}` : d.kind === 'landmark' ? 'Landmark' : d.venue ? tradeName(d.venue) : '';
        this.index.push({ hit: { key: d.id, name: d.name, sub, x: d.x, y: d.y, score: 0, node: n }, name: fold(d.name), what: fold([d.venue ?? '', ...(c?.tags ?? []), c?.hood ?? '', d.kind === 'landmark' ? 'landmark' : ''].join(' ')), boost: d.kind === 'station' ? 0.6 : 1.3 });
      }
      for (const h of this.hoods) this.index.push({ hit: { key: `h-${h.name}`, name: h.name, sub: `${h.town ? 'Town' : 'Neighborhood'} · ${h.borough}`, x: h.x, y: h.y, score: 0, hood: h }, name: fold(h.name), what: '', boost: 1.6 });
      poi.items.forEach(([name, k, dt, x, y], i) => {
        const kind = poi.kinds[k], detail = poi.details[dt], pin = pinFor(kind, detail, name);
        this.index.push({ hit: { key: poi.ids[i], name, sub: detail ? pretty(detail) : pin === 'shop' || pin === 'garden' ? pretty(kind) : tradeName(pin), x, y, score: 0, poi: { kind, detail, pin, website: poi.sites[i] ?? '', address: poi.addresses[i] ?? '' } }, name: fold(name), what: fold(`${kind} ${detail} ${pin} ${tradeName(pin)}`), boost: 0 });
      });
    })());
  }
  /** `reach` = half-width of the current view in mercator units; nearer is better. */
  run(text: string, cx: number, cy: number, reach: number): Hit[] {
    const q = fold(text);
    if (q.length < 2) return [];
    // what is gone comes a little after the rest of the map, and can be switched off
    if (!this.gone.length) this.gone = this.scene.nodes.filter((n) => n.data.kind === 'ghost').map((n) => ({ hit: { key: n.data.id, name: n.data.name, sub: 'Gone', x: n.data.x, y: n.data.y, score: 0, node: n }, name: fold(n.data.name), what: '', boost: -0.5 }));
    // (a station of today's goes before a planned one of the same name)
    if (!this.plans.length) {
      const stops = this.scene.nodes.filter((n) => n.data.kind === 'planned');
      this.plans = stops.map((n) => ({ hit: { key: n.data.id, name: n.data.name, sub: 'Planned station · Light rail', x: n.data.x, y: n.data.y, score: 0, node: n }, name: fold(n.data.name), what: 'ibx interborough express', boost: -4 }));
      const mid = stops[stops.length >> 1]?.data;
      if (mid) this.plans.push({ hit: { key: 'ibx', name: 'Interborough Express', sub: 'Planned · Light rail · Brooklyn to Queens', x: mid.x, y: mid.y, score: 0, planned: true }, name: 'interborough express', what: 'ibx light rail', boost: 1.6 });
    }
    // tours come once the map is up
    if (!this.tours.length) this.tours = this.scene.nodes.filter((n) => n.tour).map((n) => ({ hit: { key: n.data.id, name: n.data.name, sub: n.tour!.sub, x: n.tour!.at?.[0] ?? n.data.x, y: n.tour!.at?.[1] ?? n.data.y, score: 0, node: n }, name: fold(n.data.name), what: fold(n.tour!.words), boost: 1.8 }));
    const words = q.split(' '), out: Hit[] = this.on(q, words);
    const sense = words.map((w) => MEANS[w] ?? MEANS[w.replace(/s$/, '')] ?? [w]);
    for (const e of this.scene.ghosts ? [...this.index, ...this.tours, ...this.gone, ...this.plans] : [...this.index, ...this.tours]) {
      let s = e.boost;
      const isA = sense.every((ms) => ms.some((m) => ` ${e.what} `.includes(` ${m}`)));
      // asked for a kind of place: a near one beats a far one that has the word in its name
      if (isA) s += 2.6;
      if (e.name === q) s += isA ? 3 : 6; else if (`${e.name} `.startsWith(`${q} `)) s += 3; else if (` ${e.name} `.includes(` ${q} `)) s += 2.2; else if (e.name.startsWith(q)) s += 1.4; else if (!isA) {
        let ok = true;
        for (let i = 0; i < words.length && ok; i++) {
          if (` ${e.name}`.includes(` ${words[i]}`)) s += 0.9; else if (sense[i].some((m) => ` ${e.what}`.includes(` ${m}`))) s += 1.1; else ok = false;
        }
        if (!ok) continue;
      }
      const d = Math.hypot(e.hit.x - cx, e.hit.y - cy) / reach;
      s -= Math.min(4, d * 0.9);
      out.push({ ...e.hit, score: s });
    }
    out.sort((a, b) => b.score - a.score);
    const top = out.slice(0, 48);
    for (const h of top) if (!h.hood && !h.planned && !h.node?.home) h.sub = [h.sub, h.node && this.cards[h.key]?.hood || this.area(h.x, h.y), h.poi?.address ?? this.cards[h.key]?.address?.split(',')[0]].filter(Boolean).join(' · ');
    // still the same? Say how far off each is
    const count = new Map<string, number>(), id = (h: Hit) => `${fold(h.name)}|${h.sub}`;
    for (const h of top) count.set(id(h), (count.get(id(h)) ?? 0) + 1);
    const twins = new Set(top.filter((h) => count.get(id(h))! > 1));
    for (const h of twins) h.sub += ` · ${((Math.hypot(h.x - cx, h.y - cy) * this.mpw) / 1609).toFixed(1)} mi away`;
    return top;
  }
  /** The neighbourhood a spot is in, as near as names on a map can tell. */
  private area(x: number, y: number) {
    let best = '', bd = 1e-4;
    for (const a of this.areas) { const d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = a.name; } }
    if (best) return best;
    bd = 4e-4;
    for (const l of this.scene.labels) if (l.kind === 'city') { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; best = l.text; } }
    return best;
  }
}
