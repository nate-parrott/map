// Guided tours: a card on a pin, then a bar at the bottom that carries the map from stop to stop.
// This file, its styles and the words come once the map is up.
import './tours.css';
import flights from '../../content/nyc/flights.json';
import words from '../../content/nyc/tours.json';
import type { Camera } from '../engine/camera.ts';
import type { Renderer } from '../engine/renderer.ts';
import type { SceneNode } from '../engine/scene.ts';
import { clothLength, POLE } from '../engine/flags.ts';
import type { Guide } from '../engine/trail.ts';
import { type Era, eraOf } from '../shared/eras.ts';
import { latToY, lonToX } from '../shared/geo.ts';
import { decodePath, type Stop, type Tour } from '../shared/tours.ts';
import { Flight, type View } from './flight.ts';
import type { Years } from './years.ts';
import type { Input } from './input.ts';
import type { Skies, TimeMode, WeatherMode } from './sky.ts';
import type { Ui } from './ui.ts';

/** The page, as far as a tour has a hand in it. */
export type Stage = {
  readonly renderer: Renderer; cam: Camera; input: Input; ui: Ui; skies: Skies; calm: boolean; params: URLSearchParams;
  /** another year is being fetched, or taking over */
  readonly busy: boolean;
  travel(to: Era | null): void;
  /** fetches a year for a visit to a place in it, so that it's there when it's wanted; without one, lets go of the last */
  ahead(to?: Era | null, at?: { x: number; y: number; zoom: number } | View): void;
  /** asks for the tiles of another view of this map; how many are still to come */
  peek(at: { x: number; y: number; zoom: number } | View): number;
  dirty(): void;
  years: Years;
  address(): void;
};
type Before = { x: number; y: number; zoom: number; bearing: number; tilt: number; era: Era | null; time: TimeMode; weather: WeatherMode };

const FLIGHTS = flights as Tour[], TOURS = [...(words as Tour[]), ...FLIGHTS];
/** #rrggbb as the renderer has it */
const paint = (c = '#b96f59') => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2) as [number, number, number];
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** the zoom their flags are out from: once a neighborhood fills the screen, not over the whole city */
const OUT = 14;
/** px of a swipe on the bar that goes on to the next stop */
const SWIPE = 44;
/** ms at a stop of a flying tour before it goes on: some, and so much a letter */
const STAY = 3500, LETTER = 62;
/** ms at a stop before the next one's year is fetched */
const SETTLED = 700;

export class Tours {
  private el = document.createElement('section');
  /** the years on the dashboard, and what is written anew at each stop */
  private dial = document.createElement('div'); private words = document.createElement('div'); private keys = document.createElement('footer'); private compass = document.createElement('div');
  private guides = new Map<Tour, Guide>();
  private on: { tour: Tour; at: number; before: Before } | null = null;
  /** its card is open: the way is shown already */
  private offered: Tour | null = null;
  /** the year to be in once the flight is over */
  private due: { era: Era | null; asked: boolean } | null = null;
  private lit: SceneNode | null = null;
  private pinned: Renderer | null = null;
  private rested = 0;
  /** a view that the map is about to have: its tiles are asked for now */
  private soon: { x: number; y: number; zoom: number } | View | null = null;
  /** where the visitor may be after that */
  private later: ({ x: number; y: number; zoom: number } | View)[] = [];
  private flight: Flight;
  /** a flying tour: it goes on by itself; nothing moves, somebody has a hand on the map; ms at the stop so far */
  private auto = true; private held = false; private read = 0;
  /** how the compass is turned now, degrees */
  private points = 0;

  constructor(private s: Stage) {
    this.flight = new Flight(s.cam, s.calm);
    this.el.id = 'tour'; this.el.hidden = true; this.el.setAttribute('aria-label', 'Tour');
    this.dial.className = 'dial'; this.compass.className = 'compass'; this.compass.setAttribute('aria-hidden', 'true'); this.compass.innerHTML = '<svg viewBox="-24 -24 48 48"><path class="ticks" d="' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const x = Math.sin(a * Math.PI / 180), y = Math.cos(a * Math.PI / 180), r = a % 90 ? 18.5 : 17; return `M${(x * r).toFixed(1)} ${(y * r).toFixed(1)}L${(x * 21).toFixed(1)} ${(y * 21).toFixed(1)}`; }).join('') + '"/><path class="north" d="M-4 0L0 -15L4 0Z"/><path class="south" d="M-4 0L0 15L4 0Z"/><circle r="2.2"/></svg>'; this.dial.append(this.compass); this.words.className = 'words'; this.el.append(this.dial, this.words, this.keys);
    document.querySelector('#sheet')!.after(this.el);
    new ResizeObserver(() => this.measure()).observe(this.el); addEventListener('resize', () => this.measure());
    this.el.addEventListener('click', this.click);
    this.swipes();
    s.ui.onTour = (id, stop) => { const t = TOURS.find((q) => q.id === id); if (!t) return; if (stop === undefined) this.offer(t); else this.start(t, stop); };
    s.ui.onNumber = (n) => { if (this.on) this.go(n); else if (this.offered) this.start(this.offered, n); };
    // (before the page's own listener, which closes a card)
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.on && !s.ui.showing) this.end(false); }, { capture: true });
  }
  /** The tour in the address, if there is one. */
  open(id: string, stop: string | null) {
    const t = TOURS.find((q) => q.id === id), n = Number(stop);
    if (!t) return;
    if (stop && n >= 1 && n <= t.stops.length) this.start(t, n - 1, true); else { this.pins(); this.offer(t, true); }
  }

  // --------------------------------------------------------------------- pins
  private pins() {
    const r = this.s.renderer;
    this.flight.lend(r, () => FLIGHTS.filter((t) => t !== this.on?.tour), () => this.s.renderer);
    if (this.pinned === r || r.era || !r.adopted) return;
    this.pinned = r;
    for (const t of FLIGHTS) this.flight.park(r, t, `Flying tour · ${t.stops.length} stops`);
    for (const t of TOURS) {
      if (t.fly) continue;
      const at = t.pin ?? t.stops[0].at, x = lonToX(at[1]), y = latToY(at[0]);
      const n = r.scene.add(`tour-${t.id}`, t.title, 'tour-map', x, y, { kind: 'tour', birth: OUT, rank: 1, scale: 1, height: POLE, radius: 3 });
      n.temporary = false; n.home = [x, y];
      n.tour = { sub: `Tour · ${t.stops.length} stops`, words: `tour walk ${t.line} ${t.words ?? ''}` };
      // (its name is on the cloth)
      n.labels = []; n.flag = clothLength(t.title);
    }
  }
  private offer(t: Tour, cut = false) {
    const { ui, renderer } = this.s, n = renderer.scene.byId.get(`tour-${t.id}`) ?? null;
    if (this.on) this.end(false);
    this.offered = t;
    this.guide(t).at = -1;
    ui.card(`${t.fly ? 'Flying tour' : 'Tour'} · ${t.stops.length} stops · ${t.length}`, t.title,
      `<p>${esc(t.line)}</p><p><button class="go" data-tour="${t.id}" data-stop="0">Start</button></p><ol class="stops">${t.stops.map((q, i) => `<li><button data-tour="${t.id}" data-stop="${i}"><b>${esc(q.name)}</b>${q.year ? `<i>${eraOf(q.year)!.year}</i>` : ''}</button></li>`).join('')}</ol>`, n);
    if (cut) { const [lat, lon] = t.fly ?? t.pin ?? t.stops[0].at; this.move(lonToX(lon), latToY(lat), t.fly ? 13 : 14.6, true); }
    this.s.dirty();
  }
  /** Its way and numbers, for the map to draw. */
  private guide(t: Tour): Guide {
    let g = this.guides.get(t);
    if (!g) {
      const label = (i: number, kind: 'number' | 'here') => ({ text: `${i + 1}`, x: 0, y: 0, kind, min: 0, max: 24, rank: 0 });
      g = { path: t.path ? decodePath(t.path).flatMap(([lat, lon]) => [lonToX(lon), latToY(lat)]) : [], at: -1, walked: 0, lone: t.stops.some((q) => q.year),
        stops: t.stops.map((q, i) => ({ x: lonToX(q.at[1]), y: latToY(q.at[0]), place: q.place, label: label(i, 'number'), here: label(i, 'here') })) };
      this.guides.set(t, g);
    }
    return g;
  }
  /** How far down its way each stop is. The way passes them in order, and may cross itself. */
  private milestones = new Map<Guide, number[]>();
  private along(g: Guide, i: number) {
    let all = this.milestones.get(g);
    if (!all) {
      const p = g.path, n = p.length / 2, len = [0];
      for (let k = 1; k < n; k++) len.push(len[k - 1] + Math.hypot(p[k * 2] - p[k * 2 - 2], p[k * 2 + 1] - p[k * 2 - 1]));
      let from = 0;
      all = g.stops.map((s, k) => {
        if (k === g.stops.length - 1) return len[n - 1] ?? 0;
        // (the first time it comes close, not the closest of all)
        let best = from, bd = Infinity;
        for (let q = from; q < n; q++) { const d = Math.hypot(p[q * 2] - s.x, p[q * 2 + 1] - s.y); if (d < bd * 0.8) { bd = d; best = q; } else if (bd < 6e-7 && d > bd * 4) break; }
        from = best;
        return len[best] ?? 0;
      });
      this.milestones.set(g, all);
    }
    return all[i];
  }

  // -------------------------------------------------------------------- on it
  private start(t: Tour, at: number, cut = false) {
    const { cam, skies, renderer, input } = this.s;
    if (this.on && this.on.tour !== t) this.end(false);
    this.offered = null;
    this.on ??= { tour: t, at, before: { x: cam.x, y: cam.y, zoom: cam.zoom, bearing: cam.bearing, tilt: cam.tilt, era: renderer.era, time: skies.time, weather: skies.weather } };
    this.guide(t).walked = 0;
    document.documentElement.toggleAttribute('data-touring', true);
    this.el.hidden = false;
    input.onArrow = (way) => { this.turn(way); return true; };
    document.documentElement.toggleAttribute('data-flying', !!t.fly);
    if (t.fly) { this.s.years.dock(this.dial, renderer.era); this.flight.trim = paint(t.tint); this.auto = !this.s.calm; input.onTouch = () => this.hold(true); }
    this.go(at, cut);
  }
  /** One stop on (1) or back (-1). */
  private turn(way: number) {
    if (!this.on) return;
    const to = this.on.at + way;
    if (to >= this.on.tour.stops.length) this.end(true); else if (to >= 0) this.go(to);
  }
  private go(i: number, cut = false) {
    const { ui, skies, params, renderer } = this.s, on = this.on!, stop = on.tour.stops[i], way = Math.sign(i - on.at);
    on.at = i;
    this.guide(on.tour).at = i;
    ui.close();
    this.write(way);
    skies.time = stop.time ?? on.before.time; skies.weather = stop.weather ?? on.before.weather; ui.sky();
    params.set('tour', on.tour.id); params.set('stop', `${i + 1}`);
    const era = eraOf(stop.year), node = stop.place && era === renderer.era ? renderer.scene.byId.get(stop.place) : undefined;
    const { x, y, zoom } = this.spot(on.tour, stop);
    if (on.tour.fly) this.fly(cut); else this.move(x, y, zoom, cut, node && !on.tour.view && Math.hypot(node.data.x - x, node.data.y - y) < 3e-6 ? node : undefined);
    this.due = era !== renderer.era || this.s.busy ? { era, asked: false } : null;
    this.rested = 0; this.later = [];
    this.s.address();
  }
  /** Off to the stop of a flying tour. */
  private fly(cut = false) {
    const { tour, at } = this.on!, [lat, lon] = tour.fly!, waits = this.s.renderer.scene.byId.get(`tour-${tour.id}`)?.data;
    this.held = false; this.read = 0; this.soon = null;
    this.measure(); this.flight.tour = tour;
    const r = this.s.renderer, n = r.scene.byId.get(`tour-${tour.id}`), reach = n && n.show > 0.3 && !r.era ? r.scene.unit(n, this.s.cam.zoom, 1) * n.show : 0;
    this.flight.to(tour.stops[at], tour.stops[at + 1], this.s.ui.middle(), waits ? [waits.x, waits.y] : [lonToX(lon), latToY(lat)], reach, cut);
    this.playing(); this.s.dirty();
  }
  /** Tells the cabin how big its dashboard is: what is written on it has to fit. */
  private measure() {
    if (!this.on?.tour.fly) return;
    const { offsetWidth: w, offsetHeight: h } = this.el, small = innerWidth <= 640, up = innerHeight - this.el.offsetTop;
    if (h) { this.flight.dash = small ? [innerWidth, up + 12, 20] : [w / 2 + 22, up + 22, 34]; document.documentElement.style.setProperty('--dash', `${up + 22}px`); }
    this.s.dirty();
  }
  /** Stops a flying tour where it is, or lets it go on. */
  private hold(on: boolean) {
    if (!this.on?.tour.fly || (on && !this.auto && (this.held || this.s.calm))) return;
    this.auto = !on; this.held = on && !this.s.calm;
    if (!on) { if (this.flight.strayed) { const { read } = this; this.fly(); this.read = read; } }
    this.playing(); this.s.dirty();
  }
  /** Shows whether it goes on by itself. */
  private playing() {
    const b = this.el.querySelector<HTMLButtonElement>('[data-do="hold"]');
    if (!b) return;
    b.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${this.auto ? 'M4 2.6v6.8M8 2.6v6.8' : 'M4 2.4l5.2 3.6L4 9.6z'}"/></svg>`;
    b.setAttribute('aria-label', this.auto ? 'Pause' : 'Go on by itself');
  }
  /** Where to look from: the stop itself, or the one spot the whole tour is seen from. */
  private spot(t: Tour, s: Stop) { const [lat, lon, zoom] = t.view ?? [...s.at, s.zoom]; return { x: lonToX(lon), y: latToY(lat), zoom }; }
  private move(x: number, y: number, zoom: number, cut: boolean, n?: SceneNode) {
    const { ui, input, cam, calm, dirty } = this.s, at = ui.aim(x, y, zoom, n);
    this.soon = { x: at[0], y: at[1], zoom: at[2] };
    // (the bar is a line taller at some stops: no reason to stir)
    if (this.on?.tour.view && Math.hypot(at[0] - cam.x, at[1] - cam.y) * cam.worldSize < 60 && Math.abs(at[2] - cam.zoom) < 0.01 && !input.flying) return dirty();
    if (!cut && !calm) return input.glide(...at);
    [cam.x, cam.y, cam.zoom] = at; cam.bearing = cam.tilt = 0; cam.clampCenter();
    dirty();
  }
  /** Over: back to where the visitor was (`home`), or staying here. Either way with the time, weather and year of before. */
  private end(home: boolean) {
    const { ui, skies, params, input, cam, calm, renderer, dirty } = this.s, { before, tour } = this.on!;
    this.on = null;
    this.el.hidden = true;
    document.documentElement.toggleAttribute('data-touring', false);
    input.onArrow = input.onTouch = null;
    if (tour.fly) { this.flight.stop(); document.documentElement.toggleAttribute('data-flying', false); this.s.years.dock(null); }
    skies.time = before.time; skies.weather = before.weather; ui.sky();
    params.delete('tour'); params.delete('stop');
    if (home) { ui.close(); if (calm) Object.assign(cam, { x: before.x, y: before.y, zoom: before.zoom, bearing: before.bearing, tilt: before.tilt }); else input.glide(before.x, before.y, before.zoom); }
    // (from a flight one comes down facing north)
    else if (tour.fly) { if (calm) cam.bearing = cam.tilt = 0; else input.glide(cam.x, cam.y, cam.zoom); }
    this.due = before.era !== renderer.era || this.s.busy ? { era: before.era, asked: false } : null;
    if (!this.due) this.s.ahead();
    this.s.address();
    dirty();
  }

  /** Once a frame, before it is drawn. True while something is still moving. */
  step(dt: number): boolean {
    const { renderer: r, input, ui, busy, calm } = this.s;
    this.pins();
    if (this.offered && !ui.showing) this.offered = null;
    const tour = this.on?.tour ?? this.offered, g = tour ? this.guide(tour) : null;
    r.follow(tour?.fly ? null : g); r.scene.touring = !!this.on; r.scene.flying = !!this.on?.tour.fly;
    // lit up like a search result, whatever else happens to it
    const stop = this.on && this.on.tour.stops[this.on.at], n = stop?.place ? r.scene.byId.get(stop.place) ?? null : null;
    if (this.lit && this.lit !== n) this.lit.matched = false;
    if (n) n.matched = true;
    this.lit = n;
    let more = false;
    if (g && this.on && g.path.length) {
      const to = this.along(g, this.on.at), d = to - g.walked;
      if (Math.abs(d) < 1e-9 || calm) g.walked = to; else { g.walked += d * (1 - Math.exp(-dt / 420)); more = true; }
    }
    if (!busy) { this.soon ??= this.later.shift() ?? null; if (this.soon && !this.s.peek(this.soon)) this.soon = null; }
    input.patient = !!this.soon;
    const { flight } = this; r.scene.hush = flight.passing;
    if (this.on?.tour.fly) {
      const b = Math.round(-this.s.cam.bearing * 2) / 2; if (b !== this.points) { this.points = b; this.compass.style.rotate = `${b}deg`; }
      more = this.aloft(dt) || more; this.el.toggleAttribute('data-boarding', !flight.seated); r.cabin.view = flight.cabin(r); return more || !flight.seated; }
    if (flight.after(dt)) more = true;
    r.cabin.view = flight.cabin(r);
    if (input.flying) return true;
    if (this.due) {
      if (!this.due.asked) { this.due.asked = true; this.s.travel(this.due.era); }
      else if (!busy) this.due = null;
      return true;
    }
    const next = this.on?.tour.stops[this.on.at + 1];
    if (next && !busy && this.rested <= SETTLED) {
      this.rested += dt;
      if (this.rested > SETTLED) {
          // (on foot, the one after that as well)
        const { tour: t, at } = this.on!, view = (s: Stop) => { const p = this.spot(t, s), [x, y, zoom] = ui.aim(p.x, p.y, p.zoom); return { x, y, zoom }; }, era = eraOf(next.year);
        if (era === r.era) this.later = t.stops.slice(at + 1, at + (t.path ? 3 : 2)).map(view); else this.s.ahead(era, view(next));
      }
      more = true;
    }
    return more;
  }

  /** A frame of a flying tour. The year changes on the way. */
  private aloft(dt: number): boolean {
    const { renderer: r, busy } = this.s, { flight } = this, { tour, at } = this.on!, stop = tour.stops[at], era = eraOf(stop.year);
    let pace = 1;
    if (this.due) {
      if (!this.due.asked) { if (!this.held && (flight.part > 0.2 || !flight.flying)) { this.due.asked = true; this.s.travel(era); } }
      else if (!busy) this.due = null;
      // (it goes slower and slower until the other year is there)
      if (r.era !== era && this.due) pace = Math.max(0.03, Math.min(1, (0.52 - flight.part) / 0.22));
    }
    if (flight.flying && r.era === era) {
      // what it is going to see, as soon as there is something to ask for it; it doesn't get there before that
      if (this.s.peek(flight.ahead(stop)[1]) && flight.part > 0.5) pace = Math.max(0.12, Math.min(1, (0.85 - flight.part) / 0.3));
    }
    flight.step(dt, this.held, pace, r);
    if (this.held) return this.s.calm ? false : this.due !== null;
    if (flight.flying || this.due) return true;
    const next = tour.stops[at + 1];
    this.rested += dt;
    if (next && !busy && this.rested > SETTLED && this.rested - dt <= SETTLED) {
      const views = flight.ahead(next), to = eraOf(next.year);
      if (to === r.era) this.later = views; else this.s.ahead(to, views[0]);
    }
    if (this.auto && !this.s.ui.showing) {
      this.read += dt;
      const stay = STAY + stop.text.length * LETTER;
      const part = Math.min(1, this.read / stay).toFixed(3), dot = this.el.querySelector<HTMLElement>('.here');
      if (dot) (dot.firstElementChild as HTMLElement).style.scale = `${part} 1`;
      // (at the last one it stays: the visitor says when it's over)
      if (this.read > stay && next) this.go(at + 1);
    }
    return !this.s.calm;
  }

  // ------------------------------------------------------------------ the bar
  private write(way: number) {
    const { tour, at } = this.on!, stop = tour.stops[at], last = at === tour.stops.length - 1, year = tour.stops.some((q) => q.year) ? `<em>${eraOf(stop.year)?.year ?? 'Today'} · </em>` : '';
    // (whoever is at one of its buttons by keyboard stays there)
    const held = this.el.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.do : undefined;
    const x = '<button class="x" data-do="end" aria-label="End the tour">×</button>';
    this.words.innerHTML = `<header><b>${at + 1}</b><div><small>${year}${esc(tour.title)}</small><h2>${stop.place ? `<button data-do="place">${esc(stop.name)}</button>` : esc(stop.name)}</h2></div>${x}</header>
<p aria-live="polite">${esc(stop.text)}</p>`;
    this.keys.innerHTML = `<button data-do="back" aria-label="Back"${at ? '' : ' disabled'}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5L4 6l3.5 3.5"/></svg></button><i role="img" aria-label="Stop ${at + 1} of ${tour.stops.length}">${tour.stops.map((_, i) => `<u${i < at ? ' class="been"' : i === at ? ' class="here"' : ''}>${tour.fly && i === at ? '<s></s>' : ''}</u>`).join('')}</i>${tour.fly ? '<button data-do="hold"></button>' : ''}<button class="go" data-do="next">${last ? 'Finish' : 'Next'}</button>`;
    this.el.toggleAttribute('data-fly', !!tour.fly);
    if (held) (this.el.querySelector<HTMLElement>(`[data-do="${held}"]:not([disabled])`) ?? this.el.querySelector<HTMLElement>('.go'))!.focus({ preventScroll: true });
    if (way && !this.s.calm) for (const q of this.el.querySelectorAll('header div, p')) q.animate([{ opacity: 0, translate: `${way * 22}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
  /** when the last swipe ended: the click that comes with it means nothing */
  private swiped = -1e9;
  private click = (e: MouseEvent) => {
    if (e.timeStamp - this.swiped < 60) return;
    const { ui } = this.s, what = (e.target as HTMLElement).closest<HTMLElement>('[data-do]')?.dataset.do;
    if (what === 'next') this.turn(1); else if (what === 'back') this.turn(-1); else if (what === 'end') this.end(false); else if (what === 'hold') this.hold(this.auto); else if (what === 'place') ui.openId(this.on!.tour.stops[this.on!.at].place!);
  };
  private swipes() {
    let from: { id: number; x: number; y: number; t: number; going: boolean } | null = null;
    const body = () => this.el.querySelectorAll<HTMLElement>('header div, p');
    this.el.addEventListener('pointerdown', (e) => { if (e.button === 0) from = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, going: false }; });
    this.el.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.x;
      if (!from.going) { if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - from.y) * 1.3) return; from.going = true; this.el.setPointerCapture(e.pointerId); }
      for (const q of body()) q.style.translate = `${dx * 0.55}px 0`;
    });
    const up = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      const { going, x, t } = from, dx = e.clientX - x, quick = Math.abs(dx) / Math.max(1, e.timeStamp - t) > 0.45;
      from = null;
      if (!going) return;
      for (const q of body()) q.style.translate = '';
      this.swiped = e.timeStamp;
      if (e.type === 'pointerup' && (Math.abs(dx) > SWIPE || (quick && Math.abs(dx) > 18))) this.turn(dx < 0 ? 1 : -1);
    };
    this.el.addEventListener('pointerup', up); this.el.addEventListener('pointercancel', up);
  }
}
