// The page around the map: search, cards, sky controls, hover tips. Plain DOM.
import { type Camera, project } from '../engine/camera.ts';
import { type Mover, SI_CROSSING } from '../engine/life.ts';
import type { Renderer } from '../engine/renderer.ts';
import type { SceneNode } from '../engine/scene.ts';
import type { Reach } from '../engine/transit.ts';
import { CITIES, type City } from '../shared/cities.ts';
import { type Era, ERAS } from '../shared/eras.ts';
import { dated, nextRun } from '../shared/events.ts';
import type { HoodData, LabelData, Link, NodeData } from '../shared/format.ts';
import { metersPerWorld, TILE_PX, xToLon, yToLat } from '../shared/geo.ts';
import type { Input } from './input.ts';
import { routeFits, type Call, type FlightRoute, type LiveFeeds, type RouteEnd } from './live.ts';
import { type Hit, Search } from './search.ts';
import { tradeName } from '../shared/trades.ts';
import { drawnFront, SIGN_BACK } from '../shared/style.ts';
import { Sheet } from './sheet.ts';
import type { Skies, TimeMode, WeatherMode } from './sky.ts';

type Saved = { id: string; name: string; model?: string; x?: number; y?: number; extra?: Partial<NodeData> };
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const WORK_NAME: Record<string, string> = { art: 'Art', film: 'Film location', tv: 'TV location', photo: 'Famous photo', record: 'Music history', writing: 'Literary landmark' };

export class Ui {
  private sheet = new Sheet($('#sheet')); private box = $<HTMLInputElement>('#q'); private list = $('#results'); private tip = $('#tip');
  private selected: SceneNode | null = null;
  private station: number | null = null;
  private reach: Map<number, Reach> | null = null;
  private hovered: SceneNode | null = null;
  /** debug id of whatever is under the mouse */
  /** where the mouse is over the map */
  private mouse: [number, number] | null = null;
  private toasting = 0;
  private pending = 0;
  private search: Search;
  private hits: Hit[] = [];
  /** re-renders whatever on the open card changes with time */
  private ticking: (() => string) | null = null;
  private mpw: number;
  /** 1 while a station is in focus; main eases env.focus toward it */
  focus = 0;

  constructor(private city: City, tiles: string, private r: Renderer, private cam: Camera, private input: Input, private live: LiveFeeds, private skies: Skies, private dirty: () => void, private travel: (to: Era | null, open?: string) => void, private searching: () => Promise<void>) {
    this.mpw = metersPerWorld(r.manifest.center[1]);
    this.search = this.enter(r, tiles);
    input.onTap = (x, y) => this.tap(x, y);
    input.onDoubleTap = () => clearTimeout(this.pending);
    input.onHover = (x, y, type) => { if (type === 'mouse') this.hover(x, y); };
    $('#map').addEventListener('pointerleave', () => { this.tip.hidden = true; this.mouse = null; });
    this.box.onfocus = () => { void this.search.load().then(() => this.query()); void this.searching().then(() => { if (document.activeElement === this.box) this.query(); }); };
    this.box.oninput = () => this.query();
    this.box.onkeydown = (e) => { if (e.key === 'Enter' && this.hits[0]) { this.open(this.hits[0]); this.box.blur(); } if (e.key === 'Escape') this.clearSearch(); };
    $('#clear').onclick = () => this.clearSearch();
    this.list.onclick = (e) => { const li = (e.target as HTMLElement).closest<HTMLElement>('[data-i]'); if (li) { this.open(this.hits[+li.dataset.i!]); this.box.blur(); } };
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
      if (e.key === 'k' && !e.metaKey && !e.ctrlKey && !(e.target as HTMLElement).closest?.('input')) void this.copyId();
    });
    this.sheet.el.onclick = (e) => this.sheetClick(e);
    this.sheet.el.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) e.target.remove(); }, true);
    this.sheet.onDismiss = () => this.close();
    setInterval(() => this.tick(), 4000);
    this.skyPanel();
    this.cityPanel();
    this.yearPanel();
  }
  /** Puts the page to work on another map: the same city in another year. */
  enter(r: Renderer, tiles: string) {
    if (r !== this.r) { this.close(); this.hovered = null; this.mouse = null; this.hits = []; this.list.hidden = true; this.box.value = ''; }
    this.r = r;
    this.asked = '';
    const m = r.manifest;
    this.search = new Search(r.scene, r.net, m.cards, m.hoods, this.mpw, tiles, m.version, () => r.events);
    this.restoreMarks();
    // past years are always a clear day
    $('#skybtn').hidden = !!r.era;
    this.openPanel(null);
    this.year();
    return this.search;
  }

  // ------------------------------------------------------------------ picking
  private tap(x: number, y: number) {
    this.tip.hidden = true;
    clearTimeout(this.pending);
    this.openPanel(null);
    this.list.hidden = true;
    const label = this.r.pickLabel(x, y);
    if (label?.kind === 'number' || label?.kind === 'here') return this.onNumber(Number(label.text) - 1);
    const named = (label && label.kind !== 'hood' && label.kind !== 'park' && label.kind !== 'city' ? this.r.nodeOf(label) : null), ride = this.mover(x, y);
    // (a tiny balloon is as easy to hit as anything, but only where nothing else is)
    const under = this.r.scene.pick(x, y) ?? (label || ride ? null : this.r.scene.pick(x, y, 18));
    if (named) return this.select(named);
    // on a station, only a tap right on the train means the train
    if (ride && (!under || ride.d < 9)) return this.ride(ride.v, x, y);
    if (under) return this.select(under);
    const old = this.r.tracks, spot = this.cam.toMercator(x, y), track = !under && old ? (label?.kind === 'stop' ? { station: old.station(label), lines: old.lines(old.station(label)!) } : old.pick(spot[0], spot[1], 1 / this.cam.worldSize, this.cam.zoom)) : null;
    if (track) return this.showTrack(track.station?.name ?? null, track.lines);
    if (label?.kind === 'planned' || this.onPlan(x, y)) return this.showPlan();
    if (label?.kind === 'hood') { const h = this.r.manifest.hoods.find((q) => q.name === label.text); if (h) return this.showHood(h); return this.showArea(label); }
    if (label?.kind === 'park') return this.showArea(label);
    if (this.selected || this.sheet.open) { this.close(); return; }
    // wait out a possible double-tap zoom before dropping a pin
    const [mx, my] = this.cam.toMercator(x, y);
    this.pending = window.setTimeout(() => this.drop(mx, my), 280);
  }
  private hover(x: number, y: number) {
    this.mouse = [x, y];
    const n = this.r.scene.pick(x, y);
    if (n !== this.hovered) {
      if (this.hovered) this.hovered.hovered = false;
      this.hovered = n;
      if (n) n.hovered = true;
      this.dirty();
    }
    let html = '';
    const ride = n ? null : this.mover(x, y);
    const plan = !n && !ride && this.onPlan(x, y);
    $('#map').style.cursor = n || ride || plan ? 'pointer' : '';
    if (n && this.reach && n.data.station !== undefined && n.data.station !== this.station) html = `<b>${esc(n.data.name)}</b>${this.trip(this.reach.get(n.data.station))}`;
    else if (n) html = n.selected ? '' : `<b>${esc(n.data.name)}</b>`;
    else if (ride) {
      const c = ride.v.kind === 'train' ? this.trainCalls(ride.v.id) : null;
      html = c?.length ? `<b>${esc(ride.v.label)}</b><span>to ${esc(c[c.length - 1].name)}</span><span>${esc(c[0].name)} ${this.eta(c[0].t)}</span>` : `<b>${esc(ride.v.label)}</b>`;
    }
    else if (plan) html = `<b>${esc(this.r.ibx!.plan.name)}</b><span>Planned</span>`;
    this.tip.hidden = !html;
    if (html) { this.tip.innerHTML = html; const w = this.tip.offsetWidth; this.tip.style.transform = `translate(${Math.min(x + 14, innerWidth - w - 8)}px, ${Math.max(8, y - this.tip.offsetHeight - 12)}px)`; }
  }
  /** Debug id of whatever is under the mouse. */
  private idAt(x: number, y: number) {
    const n = this.r.scene.pick(x, y), ride = n ? null : this.mover(x, y)?.v;
    if (n) return `${n.data.kind}:${n.data.id}`;
    if (ride) return ride.id.startsWith(`${ride.kind}:`) ? ride.id : `${ride.kind}:${ride.id}`;
    const t = this.r.pickThing(this.cam, x, y);
    return t ? `${t.name}@${t.lat.toFixed(6)},${t.lon.toFixed(6)}` : '';
  }
  private async copyId() {
    const id = this.mouse && this.idAt(...this.mouse);
    if (id) this.toast(await navigator.clipboard.writeText(id).then(() => `Copied ${id}`, () => `Couldn’t copy ${id}`));
  }
  /** For those who hear the page rather than see it. */
  say(text: string) { $('#say').textContent = text; }
  toast(text: string, ms = 1800) {
    const el = $('#toast');
    el.hidden = true; void el.offsetWidth; // a second one arrives afresh
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this.toasting);
    this.toasting = window.setTimeout(() => { el.hidden = true; }, ms);
  }
  private mover(x: number, y: number): { v: Mover; d: number } | null {
    let best: { v: Mover; d: number } | null = null;
    for (const v of this.r.life.drawn) for (let i = 0; i < v.cars.length; i += 2) {
      const [sx, sy] = this.screen(v.cars[i], v.cars[i + 1], v.up), d = Math.max(0, Math.hypot(sx - x, sy - v.top * 0.35 - y) - v.reach * 0.5);
      if (d < 11 && (!best || d < best.d)) best = { v, d };
    }
    return best;
  }
  private screen(wx: number, wy: number, up = 0): [number, number] {
    const [x, y] = project(this.cam.viewProj(false), wx, wy, this.cam.heightAt(wx, wy) + up, this.cam.width, this.cam.height);
    return [x, y];
  }
  private trip(q: Reach | undefined) {
    if (!q) return '<span>No connection found</span>';
    const legs = q.legs.map((l) => this.bullet(l.route)).join('<i>›</i>');
    return `<span>about ${Math.max(1, Math.round(q.minutes))} min · ${q.stops} stop${q.stops === 1 ? '' : 's'} · ${q.transfers ? `${q.transfers} transfer${q.transfers > 1 ? 's' : ''}` : 'direct'}</span><span class="bullets">${legs}</span>`;
  }
  private bullet(id: string) {
    const r = this.r.net.routes.get(id);
    if (!r) return '';
    const n = parseInt(r.color.slice(1), 16), lum = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
    return `<em class="${r.mode}" style="background:${r.color};color:${lum > 178 ? '#26252c' : '#fff'}"><span>${esc(r.name)}</span></em>`;
  }

  // ---------------------------------------------------------------- selection
  private deselect() {
    if (this.selected) this.selected.selected = false;
    this.selected = null;
    this.r.life.selected = null;
    this.ticking = null;
    if (this.station !== null) { this.station = null; this.reach = null; this.r.focusStation(null); this.focus = 0; }
  }
  /** a tour was picked, by its pin, in the search, or on its card: from which stop, if it is to start */
  onTour: (id: string, stop?: number) => void = () => {};
  /** a stop's number was tapped (from 0) */
  onNumber: (n: number) => void = () => {};
  /** A card about something other than a place. `n`: its pin, if it has one. */
  card(kicker: string, title: string, body: string, n: SceneNode | null) {
    this.deselect();
    if (n) { this.selected = n; n.selected = true; }
    this.show(kicker, title, body, null, n?.seen ? [n.sx, (n.sy + n.top) / 2] : null);
    if (n) requestAnimationFrame(() => this.reveal(n.data.x, n.data.y));
    this.dirty();
  }
  close() { this.deselect(); this.sheet.hide(); this.tip.hidden = true; this.dirty(); }
  /** What the cards say has arrived: one that was opened before that, and had no story yet, gets it. */
  told() { const n = this.selected; if (n && this.untold === n && this.r.manifest.cards[n.data.id]) this.select(n); }
  private untold: SceneNode | null = null;
  select(n: SceneNode) {
    if (n.tour) return this.onTour(n.data.id.slice(5));
    const before = this.reach, from = this.station;
    this.deselect();
    this.selected = n;
    n.selected = true;
    const d = n.data, card = this.r.manifest.cards[d.id];
    let body = '', kicker = '';
    this.untold = card ? null : n;
    if (d.station !== undefined) {
      this.station = d.station;
      this.reach = this.r.net.reach(d.station);
      this.r.focusStation(d.station);
      this.focus = 1;
      const s = this.r.net.stations[d.station];
      kicker = this.city.stations[s.kind];
      const one = [...this.reach].filter(([, q]) => q.transfers === 0 && q.stops).length, half = [...this.reach].filter(([, q]) => q.minutes <= 30).length - 1;
      body += `<p class="bullets big">${s.routes.map((r) => this.bullet(r)).join('')}</p>${this.before(d)}`;
      if (before && from !== null && from !== d.station) { const q = before.get(d.station); body += `<p class="trip">From <b>${esc(this.r.net.stations[from].name)}</b> ${this.trip(q)}</p>`; }
      const at = d.station, bart = this.city.id === 'sf' ? s.routes.filter((r) => r.length > 2) : [];
      if (bart.length) body += `<p>BART ${esc(bart.join(', '))}</p>`;
      if (this.city.live) { this.ticking = () => this.arrivals(at); body += `<div class="live">${this.arrivals(at)}</div>`; }
      body += `<p class="note">${one} stations on a one-seat ride (bright lines), ${half} within 30 minutes. Fainter lines are one change away.${this.city.live ? '' : ' Times come from the timetable.'}<span class="hover"> Point at any stop for travel time.</span></p>`;
    } else if (d.kind === 'event') { const e = this.r.events!.of(d.id)!, run = nextRun(e.runs, this.r.events!.now); kicker = `Event · ${run ? dated(run, this.r.events!.now) : 'over'}`; body += `<p class="status"><b>${esc(e.when)}</b><br>${esc(e.place)}</p>`; }
    else if (d.kind === 'planned') { kicker = 'Planned station · Light rail'; body += this.plannedStop(d); }
    else if (d.kind === 'ghost') kicker = `Gone · ${this.r.gone(d.id)!.years}`;
    else if (card?.work) kicker = [card.hood, WORK_NAME[card.work.kind]].filter(Boolean).join(' · ');
    else kicker = d.kind === 'landmark' ? (card?.built ? `Landmark · ${card.built}` : 'Landmark') : d.id.startsWith('drop-') ? 'Dropped pin' : [card?.hood, d.venue ? tradeName(d.venue) : ''].filter(Boolean).join(' · ');
    if (card) {
      const w = card.work, still = w && card.links[0]?.image ? card.links[0] : null;
      if (still) body += `<a class="still" href="${esc(still.url)}" target="_blank" rel="noopener noreferrer"><img src="${esc(still.image!)}" alt="" referrerpolicy="no-referrer"><span>${esc(still.source)}</span></a>`;
      if (w) body += `<p class="work"><b>${esc(w.title)}</b> ${esc(w.by)}, ${esc(w.year)}</p>`;
      body += `<p>${esc(card.blurb)}</p>`;
      body += this.before(d);
      if (card.address) body += `<p class="note">${esc(card.address)}</p>`;
      const was = d.kind === 'ghost' ? this.r.gone(d.id)! : null, then = was && ERAS.find((e) => e.id === was.era);
      if (then) body += `<p class="away"><button class="then" data-year="${then.id}" data-open="${esc(was.as!)}">See it in ${then.year}</button></p>`;
      if (d.kind === 'event') body += this.placeLinks({ ...d, name: this.r.events!.of(d.id)!.place }, '', '');
      else if (!was) body += this.placeLinks(d, card.address ?? '', card.website ?? '');
      body += this.lodgers(d) + this.soon(d);
      if (card.links.length) body += `<ul class="links">${card.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${l.image && l !== still ? `<img src="${esc(l.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<b>${esc(l.title)}</b><span>${esc(l.source)}</span></a></li>`).join('')}</ul>`;
    } else if (d.station === undefined && d.kind !== 'planned') {
      body += this.before(d);
      if (d.id.startsWith('p-')) body += `${d.address ? `<p>${esc(d.address)}</p>` : ''}${this.placeLinks(d, d.address ?? '', d.website ?? '')}<p class="note">Listed in OpenStreetMap.</p>`;
      else body += this.placeLinks(d, '', '');
      body += this.lodgers(d) + this.around(d.x, d.y, d.id);
    }
    this.show(kicker, d.name, body, d.kind === 'ghost' || d.kind === 'planned' || n.home ? null : n, n.seen ? [n.sx, (n.sy + n.top) / 2] : null);
    requestAnimationFrame(() => this.reveal(d.x, d.y));
    this.dirty();
  }
  private onPlan(x: number, y: number) { return !!this.r.ibx?.hit(this.cam, this.cam.viewProj(false), x, y); }
  private sources(links: Link[]) { return `<ul class="links">${links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(l.title)}</b><span>${esc(l.source)}</span></a></li>`).join('')}</ul>`; }
  /** A station of the railway that isn't built yet. */
  private plannedStop(d: NodeData) {
    const { plan } = this.r.ibx!, s = this.r.ibx!.of(d.id)!, { stations, nodes } = { stations: this.r.net.stations, nodes: this.r.manifest.nodes };
    // what it says as "59 St (N, R), Bay Ridge Av (R)", each a way to that station
    const meets = [...(s.subway ?? '').matchAll(/([^()]+?) \(([^)]+)\)(?:, )?/g)].map(([, name, lines]) => {
      const routes = lines.split(', '), at = stations.filter((q) => routes.some((l) => q.routes.includes(l))).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
      return `<li${at ? ` data-node="${esc(nodes[at.node].id)}"` : ''}><b>${esc(name)}</b><span class="bullets">${routes.map((l) => this.bullet(l)).join('')}</span></li>`;
    });
    if (s.other) meets.push(`<li><b>${esc(s.other)}</b></li>`);
    return `<p>A stop on the <button class="link" data-plan>${esc(plan.name)}</button>, a light rail line the MTA plans between Brooklyn and Queens. The entrance would be ${esc(s.door)}.</p>${s.note ? `<p>${esc(s.note)}</p>` : ''}${meets.length ? `<h3>Close to</h3><ul class="near">${meets.join('')}</ul>` : ''}${this.sources(plan.links)}`;
  }
  /** The railway itself. */
  showPlan() {
    const { plan } = this.r.ibx!;
    this.card('Planned · Light rail', plan.name, `<p>${esc(plan.blurb)}</p><p class="note">${esc(plan.trains)}</p><h3>Stations</h3><ul class="near">${[...plan.stations].reverse().map((s) => `<li data-node="${esc(s.id)}"><b>${esc(s.name)}</b></li>`).join('')}</ul>${this.sources(plan.links)}`, null);
  }
  get showing() { return this.sheet.open; }
  /** Opens the card of a place by its id, if this map has it. */
  openId(id: string) { const n = this.r.scene.byId.get(id); if (n) this.select(n); }
  /** What stood there once: the way to a ghost that a place of today's is on top of. */
  private before(d: NodeData) {
    return this.r.before(d).map(({ ghost: g, beside }) => `<p class="before">${beside ? 'Stood beside it once' : 'Stood here before'}: <button class="link" data-node="${esc(g.id)}">${esc(g.name)}</button>, ${esc(g.years)}</p>`).join('');
  }
  /** What is on at a place, or right by it, in the next weeks. */
  private soon(d: NodeData) {
    const { events } = this.r;
    if (!events || d.kind === 'event') return '';
    const near = events.coming().filter(({ n }) => Math.hypot(n.home![0] - d.x, n.home![1] - d.y) * this.mpw < 130).slice(0, 4);
    return near.length ? `<h3>Coming up here</h3><ul class="near">${near.map(({ e, run }) => `<li data-node="${esc(e.id)}"><b>${esc(e.name)}</b><i>${esc(dated(run, events.now))}</i></li>`).join('')}</ul>` : '';
  }
  /** Who else is in the building. */
  private lodgers(d: NodeData) {
    const all = this.r.scene.occupants(d), row = ([id, name, kind]: (typeof all)[number]) => `<li data-node="${esc(id)}"><b>${esc(name)}</b><i>${esc(tradeName(kind))}</i></li>`, FEW = 8;
    if (!all.length) return '';
    return `<h3>${d.kind === 'landmark' ? 'Inside' : 'Also in this building'}</h3><ul class="near">${all.slice(0, FEW).map(row).join('')}</ul>${all.length > FEW ? `<details><summary>${all.length - FEW} more</summary><ul class="near">${all.slice(FEW).map(row).join('')}</ul></details>` : ''}`;
  }
  /** The place elsewhere: its own site, Google Maps, Apple Maps. */
  private placeLinks(d: NodeData, address: string, website: string) {
    const at = `${yToLat(d.y).toFixed(6)},${xToLon(d.x).toFixed(6)}`, dropped = d.id.startsWith('drop-');
    const hood = [...this.r.manifest.hoods].sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y))[0];
    const city = this.city.locality(hood?.borough ?? '', xToLon(d.x), yToLat(d.y)), full = address && !/,/.test(address) ? `${address}, ${city}` : address || city;
    const where = `${d.name}, ${full}`, google = dropped ? at : where, apple = dropped ? `ll=${at}&q=Dropped%20pin` : `q=${encodeURIComponent(d.name)}&sll=${at}${address ? `&address=${encodeURIComponent(full)}` : ''}`;
    let host = '';
    try { host = new URL(website).host.replace(/^www\./, ''); } catch { /* none */ }
    const link = (href: string, text: string) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
    if (this.r.era) return ''; // nobody can get directions to it
    return `<p class="away">${host ? link(website, host) : ''}${link(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(google)}`, 'Google Maps')}${link(`https://maps.apple.com/?${apple}`, 'Apple Maps')}</p>`;
  }
  /** Slides the map just enough that a selection isn't under the card or off screen. */
  private reveal(mx: number, my: number) {
    if (this.input.flying || !this.sheet.open) return;
    const [wx, wy] = this.cam.toWorld(mx, my), [x, y] = this.screen(wx, wy), s = this.sheet.box(), W = this.cam.width, H = this.cam.height;
    const covered = x > s.left - 40 && x < s.right + 40 && y > s.top - 40 && y < s.bottom + 40, off = x < 40 || x > W - 40 || y < 90 || y > H - 40;
    if (!covered && !off) return;
    this.go(mx, my, this.cam.zoom);
  }
  /** Flies to a place so it ends up in the middle of what isn't covered by search or the card. Open the card first. */
  private go(mx: number, my: number, zoom: number, n?: SceneNode) { this.input.flyTo(...this.aim(mx, my, zoom, n)); }
  /** Where the map has to be for a place to be in the middle of what is uncovered. */
  aim(mx: number, my: number, zoom: number, n?: SceneNode): [x: number, y: number, zoom: number] {
    const f = this.uncovered(), z = Math.max(this.cam.minZoom, Math.min(this.cam.maxZoom, zoom)), w = f.x1 - f.x0, h = f.y1 - f.y0;
    // the middle of the thing, not of the ground it stands on
    const host = n?.data.host, onto = n ? this.r.scene.hosted(n.data, z) : 0;
    if (n && (host || n.data.base !== undefined)) { const back = ((onto ? SIGN_BACK : 3.1) * this.r.scene.unit(n, z, this.mpw)) / (TILE_PX * 2 ** z); mx -= Math.sin(n.data.rot) * back; my -= Math.cos(n.data.rot) * back; }
    const rise = host && onto ? Math.min(h * 0.3, (drawnFront(host, z, this.mpw).roof + 3 * this.r.scene.unit(n!, z, this.mpw)) * Math.sin(this.cam.pitch)) : n && !n.data.span ? Math.min(h * 0.22, (n.data.height * this.r.scene.unit(n, z, this.mpw) * Math.sin(this.cam.pitch)) / 2) : 0;
    const [x, y] = this.cam.centerFor([mx, my], z, f.x0 + w / 2, f.y0 + h / 2 + rise);
    return [x, y, z];
  }
  /** The middle of what is uncovered. */
  middle(): [x: number, y: number] { const f = this.uncovered(); return [(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2]; }
  /** The largest part of the window the search box, results and card leave free. */
  private uncovered() {
    const W = this.cam.width, H = this.cam.height, blocks = (document.documentElement.hasAttribute('data-flying') ? [] : [$('#bar'), this.list]).filter((e) => !e.hidden).map((e) => { const q = e.getBoundingClientRect(); return { left: q.left, top: q.top, right: q.right, bottom: q.bottom }; });
    if (this.sheet.open) blocks.push(this.sheet.box());
    else { const t = $('#tour'); if (t && !t.hidden) blocks.push({ left: t.offsetLeft, top: t.offsetTop, right: t.offsetLeft + t.offsetWidth, bottom: t.offsetTop + t.offsetHeight }); }
    const xs = [0, W, ...blocks.flatMap((b) => [b.left, b.right])], ys = [0, H, ...blocks.flatMap((b) => [b.top, b.bottom])];
    let best = { x0: 0, y0: 0, x1: W, y1: H }, area = 0;
    for (const x0 of xs) for (const x1 of xs) for (const y0 of ys) for (const y1 of ys) {
      const a = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
      if (a > area && !blocks.some((b) => b.left < x1 && b.right > x0 && b.top < y1 && b.bottom > y0)) { area = a; best = { x0, y0, x1, y1 }; }
    }
    return best;
  }
  private arrivals(i: number) {
    const s = this.r.net.stations[i], now = this.live.data.now(), rows: { r: string; t: number; to: string }[] = [], mine = new Set(s.stops.flatMap((k) => [`${k}N`, `${k}S`]));
    for (const t of this.live.data.trips) for (const q of t.stops) if (mine.has(q.id) && q.arr > now - 20 && q.arr < now + 1800) { const end = t.stops[t.stops.length - 1].id.replace(/[NS]$/, ''), e = this.r.net.stationOf.get(end); rows.push({ r: t.route === 'FX' ? 'F' : t.route.replace('X', ''), t: (q.arr - now) / 60, to: e === undefined || e === i ? 'Last stop' : this.r.net.stations[e].name }); }
    rows.sort((a, b) => a.t - b.t);
    if (!rows.length) return '';
    return `<table>${rows.slice(0, 6).map((r) => `<tr><td>${this.bullet(r.r)}</td><td>${esc(r.to)}</td><td>${r.t < 0.7 ? 'now' : `${Math.round(r.t)} min`}</td></tr>`).join('')}</table>`;
  }
  /** Describes any spot from what the map already knows. */
  private around(x: number, y: number, self = '') {
    const M = this.mpw, dist = (n: { x: number; y: number }) => Math.hypot(n.x - x, n.y - y) * M;
    const hood = [...this.r.manifest.hoods].sort((a, b) => dist(a) - dist(b))[0], park = this.r.scene.labels.filter((l) => l.kind === 'park').sort((a, b) => dist(a) - dist(b))[0];
    const st = this.r.net.stations.map((s) => ({ s, d: dist(s) })).sort((a, b) => a.d - b.d).slice(0, 3).filter((q) => q.d < 1800);
    const near = this.r.scene.nodes.filter((n) => !n.temporary && !n.local && n.data.kind !== 'station' && n.data.kind !== 'ghost' && n.data.kind !== 'planned' && !n.home && n.data.id !== self).map((n) => ({ n, d: dist(n.data) })).sort((a, b) => a.d - b.d).slice(0, 5).filter((q) => q.d < 900);
    let h = '';
    if (hood && dist(hood) < 2500) h += `<p>In or near <button class="link" data-hood="${esc(hood.name)}">${esc(hood.name)}</button>${park && dist(park) < 300 ? `, by ${esc(park.text)}` : ''}.</p>`;
    if (st.length) h += `<ul class="near">${st.map((q) => `<li data-node="${this.r.manifest.nodes[q.s.node].id}"><b>${esc(q.s.name)}</b><span class="bullets">${q.s.routes.slice(0, 7).map((r) => this.bullet(r)).join('')}</span><i>${Math.max(1, Math.round(q.d / 80))} min walk</i></li>`).join('')}</ul>`;
    if (near.length) h += `<ul class="near">${near.map((q) => `<li data-node="${esc(q.n.data.id)}"><b>${esc(q.n.data.name)}</b><i>${Math.max(1, Math.round(q.d / 80))} min walk</i></li>`).join('')}</ul>`;
    return h || '<p class="note">Nothing notable nearby.</p>';
  }
  private drop(x: number, y: number) {
    const n = this.r.scene.add(`drop-${x.toFixed(8)}-${y.toFixed(8)}`, 'Dropped pin', 'pin-drop', x, y);
    this.select(n);
  }
  private showHood(h: HoodData) {
    this.deselect();
    const M = this.mpw, inside = this.r.scene.nodes.filter((n) => !n.temporary && !n.local && n.data.kind !== 'station' && n.data.kind !== 'ghost' && n.data.kind !== 'planned' && !n.home).map((n) => ({ n, d: Math.hypot(n.data.x - h.x, n.data.y - h.y) * M, named: this.r.manifest.cards[n.data.id]?.hood === h.name }))
      .filter((q) => q.named || q.d < 900).sort((a, b) => Number(b.named) - Number(a.named) || a.n.data.rank - b.n.data.rank || a.d - b.d).slice(0, 7);
    let body = `<p>${esc(h.blurb)}</p>`;
    for (const f of h.facts) body += `<p class="fact">${esc(f)}</p>`;
    if (inside.length) body += `<ul class="near">${inside.map((q) => `<li data-node="${esc(q.n.data.id)}"><b>${esc(q.n.data.name)}</b><i>${esc(q.n.data.kind === 'landmark' ? 'Landmark' : q.n.data.venue ? tradeName(q.n.data.venue) : '')}</i></li>`).join('')}</ul>`;
    if (h.links?.length) body += `<ul class="links">${h.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(l.title)}</b><span>${esc(l.source)}</span></a></li>`).join('')}</ul>`;
    this.show(`${h.town ? 'Town' : 'Neighborhood'} · ${h.borough}`, h.name, body, null, null);
    this.dirty();
  }
  /** A past year's railway, or a station on it. */
  private showTrack(station: string | null, lines: { name: string; kind: string; note: string }[]) {
    const year = this.r.era?.year ?? '', kind = { subway: 'Subway', el: 'Elevated railway', rail: 'Railroad', street: +year < 1900 ? 'Horsecar line' : +year < 1930 ? 'Streetcar line' : 'Trolley line', road: 'Road' }[lines[0].kind];
    this.deselect();
    this.show(station ? `Station · ${year}` : `${kind} · ${year}`, station ?? lines[0].name, lines.map((l) => `<p class="status">${station ? `<b>${esc(l.name)}</b><br>` : ''}${esc(l.note)}</p>`).join(''), null, null);
    this.dirty();
  }
  private showArea(l: LabelData) { this.deselect(); this.show(l.kind === 'park' ? 'Park' : 'Neighborhood', l.text, this.around(l.x, l.y), null, null); this.dirty(); }

  private show(kicker: string, title: string, body: string, n: SceneNode | null, from: [number, number] | null) {
    // the Mark switch scrolls with the rest, so a long card can push it out of the way
    this.sheet.show(`<div class="titles"><small>${esc(kicker)}</small><h2>${esc(title)}</h2></div><button class="x" aria-label="Close">×</button>`, `${n ? `<label class="mark"><input type="checkbox" ${n.marked ? 'checked' : ''}><span></span>Mark</label>` : ''}${body}`, from);
    const box = this.sheet.el.querySelector<HTMLInputElement>('.mark input');
    if (box && n) box.onchange = () => { n.marked = box.checked; this.saveMarks(); this.dirty(); };
  }
  private tick() {
    const el = this.sheet.el.querySelector('.live');
    if (!this.ticking || !el || !this.sheet.open || document.hidden) return;
    const html = this.ticking();
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  // ----------------------------------------------------------------- vehicles
  private eta(t: number) { const m = (t - this.live.data.now()) / 60; return m < 0.7 ? 'now' : `${Math.round(m)} min`; }
  private clock(t: number) { return new Date(t * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: this.city.timeZone }); }
  private stopName(id: string) { const s = this.r.net.stationAt(id); return s === undefined ? '' : this.r.net.stations[s].name; }
  private trainCalls(id: string): Call[] {
    const t = this.live.data.trips.find((q) => q.id === id), now = this.live.data.now();
    return t ? t.stops.filter((s) => Math.max(s.arr, s.dep) > now).map((s) => ({ name: this.stopName(s.id), t: Math.max(s.arr, 0), stop: s.id })).filter((c) => c.name) : [];
  }
  /** The stops still to come; stations can be opened. */
  private calls(list: Call[], route: string, max = 40) {
    return `<ol class="calls">${list.slice(0, max).map((c, i) => {
      const s = c.stop ? this.r.net.stationAt(c.stop) : undefined, st = s === undefined ? null : this.r.net.stations[s];
      const change = st ? st.routes.filter((r) => r !== route).slice(0, 6).map((r) => this.bullet(r)).join('') : '';
      return `<li${st ? ` data-node="${esc(this.r.manifest.nodes[st.node].id)}"` : ''}${i === 0 ? ' class="next"' : ''}><b>${esc(c.name)}</b><span class="bullets">${change}</span><i>${this.eta(c.t)}</i><time>${this.clock(c.t)}</time></li>`;
    }).join('')}</ol>${list.length > max ? `<p class="note">and ${list.length - max} more stops, ending at ${esc(list[list.length - 1].name)}</p>` : ''}`;
  }
  private ride(v: Mover, x: number, y: number) {
    this.deselect();
    this.r.life.selected = v.id;
    const color = this.r.net.routes.get(v.route)?.color ?? '#2464b0', open = (kicker: string, title: string, body: string) => this.show(kicker, title, `<div class="live" style="--route:${color}">${body}</div>`, null, [x, y]);
    const later = (load: () => Promise<string>) => {
      // the first answer may arrive after another card has been opened
      const run = () => load().then((html) => { if (this.r.life.selected === v.id) { last = html; this.tick(); } }).catch(() => { if (this.r.life.selected === v.id) { last = '<p class="note">Couldn’t reach the live feed just now.</p>'; this.tick(); } });
      let last = '<p class="note">Looking up its stops…</p>', at = performance.now();
      this.ticking = () => { if (performance.now() - at > 20000) { at = performance.now(); void run(); } return last; };
      void run();
      return last;
    };
    if (v.kind === 'bygone') open(`${this.r.era?.year ?? ''}`, v.label, `<p class="status">${esc(v.note ?? '')}</p>`);
    else if (v.kind === 'planned') {
      const { ibx } = this.r, { plan } = ibx!;
      this.ticking = () => {
        const t = ibx!.trip(v.id, Date.now() / 1000);
        if (!t) return '<p class="note">This train has finished its run.</p>';
        const s = plan.stations[t.next], min = Math.round(t.eta / 60);
        return `<p class="status">${t.stands ? 'At' : 'Next stop'} <b>${esc(s.name)}</b>${t.stands ? '' : min ? ` in ${min} min` : ' in less than a minute'}</p><p>A train of the <button class="link" data-plan>${esc(plan.name)}</button>, which isn’t built yet.</p><p class="note">${esc(plan.trains)}</p>`;
      };
      open('Planned · Light rail', v.label, this.ticking());
    } else if (v.kind === 'plane') {
      // where it flies from and to, once the lookup answers (the live feed doesn't say)
      // shown only while the plane is where that flight would be (see routeFits)
      let flight: FlightRoute | null = null;
      const call = this.live.planeInfo.get(v.id)?.call ?? '';
      void this.live.route(call).then((f) => { if (f && this.r.life.selected === v.id) { flight = f; this.tick(); } }).catch(() => {});
      this.ticking = () => {
        const p = this.live.data.vehicles.get(v.id), i = this.live.planeInfo.get(v.id);
        if (!p || !i) return '<p class="note">This plane has flown out of range.</p>';
        const end = (e: RouteEnd) => `<b>${esc(e.place)}</b>${e.code && e.code !== e.place ? ` (${esc(e.code)})` : ''}`;
        const route = flight && routeFits(flight, i.at) ? `<p class="status">From ${end(flight.from)} to ${end(flight.to)}</p>` : '';
        const way = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(i.track / 45) % 8];
        return `${route}<p class="status">${p.up ? `<b>${(Math.round(p.up / 100) * 100).toLocaleString('en-US')} ft</b> up, heading ${way} at ${Math.round(i.knots * 1.15078)} mph` : 'On the ground'}</p>${i.type ? `<p>${esc(i.type)}</p>` : ''}<p class="note">Live from <a href="https://www.adsb.lol" target="_blank" rel="noopener">adsb.lol</a>, <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>${route ? '. Route is the usual one for this flight number, from <a href="https://www.adsbdb.com" target="_blank" rel="noopener">adsbdb</a>' : ''}</p>`;
      };
      open('Plane', v.label, this.ticking());
    } else if (v.kind === 'train') {
      const head = this.trainCalls(v.id), r = this.r.net.routes.get(v.route), end = head[head.length - 1]?.name;
      this.ticking = () => {
        const c = this.trainCalls(v.id);
        if (!c.length) return '<p class="note">This train has finished its run.</p>';
        const t = this.live.data.trips.find((q) => q.id === v.id)!, now = this.live.data.now(), k = t.stops.findIndex((s) => Math.max(s.arr, s.dep) > now), here = k >= 0 && t.stops[k].arr <= now;
        return `<p class="bullets big">${this.bullet(v.route)}</p><p class="status">${here ? 'At' : 'Next'} <b>${esc(c[0].name)}</b>${here ? '' : `, ${this.eta(c[0].t) === 'now' ? 'arriving now' : `in ${this.eta(c[0].t)}`}`}</p>${this.calls(c, v.route)}`;
      };
      open('Subway train', `${r?.name ?? v.route} train${end ? ` to ${end}` : ''}`, this.ticking());
    } else if (v.id.startsWith('si:')) {
      const to = v.id.slice(3);
      this.ticking = () => {
        const now = this.live.data.now(), m = (now / 60) % 30, arrive = now + (SI_CROSSING - m) * 60, back = now + (30 - m) * 60, at = this.stopName(to), from = this.stopName(to === 'fStGeorge' ? 'fWhitehall' : 'fStGeorge');
        const list: Call[] = m < SI_CROSSING ? [{ name: at, t: arrive, stop: to }] : [];
        return `<p class="status">${m < SI_CROSSING ? `Crossing to <b>${esc(at)}</b>` : `Docked at <b>${esc(at)}</b>, leaving in ${this.eta(back)}`}</p>${this.calls([...list, { name: from, t: back + SI_CROSSING * 60, stop: to === 'fStGeorge' ? 'fWhitehall' : 'fStGeorge' }], v.route)}<p class="note">There is no live feed for this boat. Times assume a departure every half hour.</p>`;
      };
      open('Ferry', 'Staten Island Ferry', this.ticking());
    } else {
      const bus = v.kind === 'bus', car = this.live.data.vehicles.get(v.id), r = this.r.net.routes.get(v.route);
      const body = car ? later(async () => {
        const now = this.live.data.now();
        if (bus) {
          const c = (await this.live.busCalls(car)).filter((q) => q.t > now - 20);
          return c.length ? `<p class="status">Next <b>${esc(c[0].name)}</b></p>${this.calls(c, '', 14)}` : '<p class="note">No stops are predicted for this bus right now.</p>';
        }
        const { calls, scheduled } = await this.live.ferryCalls(car, (k) => this.stopName(k)), c = calls.filter((q) => q.t > now - 60 && q.name);
        if (c.length) return `<p class="status">Next <b>${esc(c[0].name)}</b></p>${this.calls(c, v.route)}${scheduled ? '<p class="note">Timetable times; live predictions aren’t available for this trip.</p>' : ''}`;
        const landings = this.r.net.stations.filter((s) => s.routes.includes(v.route));
        return landings.length ? `<p class="note">No stop times are published for this boat right now. Its route calls at:</p><ul class="near">${landings.map((s) => `<li data-node="${esc(this.r.manifest.nodes[s.node].id)}"><b>${esc(s.name)}</b></li>`).join('')}</ul>` : '<p class="note">This boat isn’t running a listed route right now.</p>';
      }) : '';
      open(bus ? 'Bus' : 'NYC Ferry', bus ? v.label : r?.name ?? v.label, body);
    }
    requestAnimationFrame(() => this.reveal(this.cam.x + v.x / this.cam.worldSize, this.cam.y - v.y / this.cam.worldSize));
    this.dirty();
  }
  private sheetClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    if (t.closest('.x')) return this.close();
    const then = t.closest<HTMLElement>('[data-year]');
    if (then) { this.close(); return this.travel(ERAS.find((q) => q.id === then.dataset.year) ?? null, then.dataset.open); } // (its card opens again there)
    const tour = t.closest<HTMLElement>('[data-tour]');
    if (tour) return this.onTour(tour.dataset.tour!, Number(tour.dataset.stop));
    if (t.closest('[data-plan]')) return this.showPlan();
    const hood = t.closest<HTMLElement>('[data-hood]');
    if (hood) { const h = this.r.manifest.hoods.find((q) => q.name === hood.dataset.hood); if (h) this.showHood(h); return; }
    const li = t.closest<HTMLElement>('[data-node]');
    if (li) { const id = li.dataset.node!, of = this.selected?.data, lodger = of && !this.r.scene.byId.has(id) ? this.r.scene.occupants(of).find((t) => t[0] === id) : undefined, n = lodger ? this.r.scene.occupant(lodger, of!) : this.r.scene.byId.get(id); if (n) { this.select(n); this.go(n.data.x, n.data.y, Math.max(this.cam.zoom, 15.6), n); } }
  }

  // -------------------------------------------------------------------- marks
  private get marks() { return `clay-map-marks${this.city.id === 'nyc' ? '' : `-${this.city.id}`}${this.r.era ? `-${this.r.era.id}` : ''}`; }
  private saveMarks() {
    const out: Saved[] = this.r.scene.nodes.filter((n) => n.marked).map((n) => (n.temporary || n.local ? { id: n.data.id, name: n.data.name, model: this.r.manifest.models[n.data.model].name, x: n.data.x, y: n.data.y, extra: { venue: n.data.venue, base: n.data.base, tint: n.data.tint, rot: n.data.rot, height: n.data.height, scale: n.data.scale, host: n.data.host, along: n.data.along, website: n.data.website, address: n.data.address } } : { id: n.data.id, name: n.data.name }));
    try { localStorage.setItem(this.marks, JSON.stringify(out)); } catch { /* private window: marks last for this visit */ }
  }
  private restoreMarks() {
    let saved: Saved[] = [];
    try { saved = JSON.parse(localStorage.getItem(this.marks) ?? '[]'); } catch { /* nothing saved */ }
    for (const s of saved) {
      const n = s.model && s.x !== undefined ? this.r.scene.add(s.id, s.name, s.model, s.x, s.y!, s.extra) : this.r.scene.byId.get(s.id);
      if (n) n.marked = true;
    }
  }

  // ------------------------------------------------------------------- search
  private query() {
    const q = this.box.value.trim();
    $('#clear').hidden = !q;
    for (const n of this.r.scene.nodes) n.matched = false;
    if (q.length < 2) { this.hits = []; this.list.hidden = true; this.r.scene.searching = false; this.dirty(); return; }
    this.hits = this.search.run(q, this.cam.x, this.cam.y, (Math.min(this.cam.width, this.cam.height) / this.cam.worldSize) * 0.7);
    for (const h of this.hits) if (!h.hood) this.nodeFor(h).matched = true;
    this.r.scene.searching = true;
    this.openPanel(null);
    this.list.hidden = false;
    this.list.innerHTML = this.hits.length ? this.hits.slice(0, 24).map((h, i) => `<li data-i="${i}"><b>${esc(h.name)}</b><i>${esc(h.sub)}</i></li>`).join('') : '<li class="none">No matches</li>';
    this.dirty();
  }
  private nodeFor(h: Hit): SceneNode {
    if (h.node) return h.node;
    const here = this.r.scene.byId.get(h.key); // already on the street
    if (here) return here;
    return this.r.scene.add(h.key, h.name, `pin-${h.poi!.pin}`, h.x, h.y, { venue: h.poi!.pin, website: h.poi!.website, address: h.poi!.address, scale: 0.85, ...this.localLook(h.x, h.y) });
  }
  /** Search hits are built like the nearest venue we know. */
  private localLook(x: number, y: number) {
    let best: SceneNode | null = null, bd = 1e9;
    for (const n of this.r.scene.nodes) if (!n.temporary && n.data.base !== undefined) { const d = Math.hypot(n.data.x - x, n.data.y - y); if (d < bd) { bd = d; best = n; } }
    return best ? { base: best.data.base, tint: best.data.tint, rot: best.data.rot, height: best.data.height } : {};
  }
  private open(h: Hit) {
    this.list.hidden = true; // back when the box is
    if (h.planned) { this.showPlan(); this.go(h.x, h.y, 11.6); return; }
    if (h.hood) { this.showHood(h.hood); this.go(h.x, h.y, 14.8); return; }
    const n = this.nodeFor(h);
    this.select(n);
    this.go(h.x, h.y, Math.max(this.cam.zoom, 15.8, n.data.kind === 'ghost' ? n.data.birth + 0.4 : 0), n);
  }
  private asked = '';
  /** The search box names the place in view: a neighbourhood up close, then its borough, then the city. Call once a frame. */
  invite() {
    const { x, y, zoom } = this.cam, key = `${x},${y},${zoom}`;
    if (key === this.asked) return;
    this.asked = key;
    const nearest = <T extends { x: number; y: number }>(all: T[], reach: number) => { let best: T | null = null, bd = reach / this.mpw; for (const q of all) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } } return best; };
    let place = '';
    if (zoom >= 13.8) place = nearest(this.r.scene.labels.filter((l) => l.kind === 'hood'), 1600)?.text ?? '';
    if (!place && zoom >= 12.2) place = (nearest(this.r.manifest.hoods, 6000)?.borough ?? '').replace(/^The /, 'the ');
    const text = place ? `Search ${place} and beyond…` : `Search ${this.city.name}…`;
    if (this.box.placeholder !== text) this.box.placeholder = text;
  }
  clearSearch() {
    this.box.value = '';
    this.box.blur();
    this.query();
  }

  // ---------------------------------------------------------------------- sky
  private painting: (() => void)[] = [];
  /** The time or the weather was set from elsewhere. */
  sky() { for (const paint of this.painting) paint(); this.dirty(); }
  private skyPanel() {
    const panel = $('#sky'), group = <T extends string>(name: string, opts: [T, string][], get: () => T, set: (v: T) => void) => {
      const div = document.createElement('div');
      div.className = 'seg';
      div.innerHTML = `<small>${name}</small><div>${opts.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>`;
      const paint = () => div.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === get())));
      this.painting.push(paint);
      div.onclick = (e) => { const b = (e.target as HTMLElement).closest('button'); if (b) { set(b.dataset.v as T); paint(); this.dirty(); } };
      paint();
      panel.append(div);
    };
    group<TimeMode>('Time', [['auto', 'Now'], ['day', 'Day'], ['golden', 'Golden'], ['night', 'Night']], () => this.skies.time, (v) => { this.skies.time = v; });
    group<WeatherMode>('Weather', [['auto', 'Live'], ['clear', 'Clear'], ['cloudy', 'Cloudy'], ['rain', 'Rain'], ['snow', 'Snow'], ['fog', 'Fog']], () => this.skies.weather, (v) => { this.skies.weather = v; });
    $('#skybtn').onclick = () => this.openPanel('sky');
    $('#setbtn').onclick = () => this.openPanel('settings');
  }
  // --------------------------------------------------------------------- city
  private cityPanel() {
    const button = $('#citybtn'), row = (c: City) => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#city-${c.id}"/></svg><b>${esc(c.name)}</b>`;
    // a city that isn't listed is left out of the menu, unless it is the one showing; with nowhere else to go there is no button
    const shown = Object.values(CITIES).filter((c) => c.listed || c === this.city);
    button.hidden = shown.length < 2;
    button.innerHTML = `${row(this.city)}<svg class="more" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>`;
    button.onclick = () => this.openPanel('cities');
    $('#cities').innerHTML = shown.map((c) => `<a href="${import.meta.env.BASE_URL}${c.path}"${c === this.city ? ' aria-current="page"' : ''}>${row(c)}</a>`).join('');
    $('#cities').onclick = (e) => { if ((e.target as HTMLElement).closest('[aria-current]')) { e.preventDefault(); this.openPanel(null); } };
    $('#credits').innerHTML = this.city.credits.map((c) => ` · ${typeof c === 'string' ? esc(c) : `<a href="${c[1]}">${esc(c[0])}</a>`}`).join('');
  }
  /** Opens one of the panels below the bar, or shuts it if it was open; null shuts them all. */
  /** The years on offer. Only New York has any. */
  private yearPanel() {
    $('#yearbtn').onclick = () => this.openPanel('years');
    $('#years').onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-era]'); if (!b) return; const to = ERAS.find((q) => q.id === b.dataset.era) ?? null; if (to === this.r.era) this.openPanel(null); this.travel(to); };
    const row = (e: Era | null) => `<button data-era="${e?.id ?? ''}"><b>${e?.year ?? 'Today'}</b><span><strong>${esc(e?.title ?? this.city.name)}</strong>${esc(e?.blurb ?? 'The city as it is now, with live trains and weather.')}</span></button>`;
    $('#years').innerHTML = [...ERAS, null].map(row).join('') + '<p>An experiment. Shores, streets and buildings of past years are partly guesswork.</p>';
  }
  /** How much of the year on its way is here, 0–1: for the bars and the ring in the style sheet. */
  way(part: number) { document.documentElement.style.setProperty('--way', part.toFixed(2)); return part; }
  /** `going`: the year on its way, while the map still shows another */
  year(going?: Era | null) {
    const at = this.r.era, button = $<HTMLButtonElement>('#yearbtn');
    button.hidden = this.city.id !== 'nyc';
    button.setAttribute('aria-busy', String(going !== undefined));
    const now = (going === undefined ? at : going)?.year ?? 'Today';
    button.title = going === undefined ? `Year: ${now}` : `Going to ${now}…`; button.setAttribute('aria-label', button.title);
    for (const b of $('#years').querySelectorAll<HTMLElement>('[data-era]')) {
      const is = (e: Era | null | undefined) => e !== undefined && b.dataset.era === (e?.id ?? '');
      b.toggleAttribute('aria-current', is(at)); if (is(at)) b.setAttribute('aria-current', 'true');
      b.setAttribute('aria-busy', String(is(going)));
    }
    if (going !== undefined) {
      $('#toast').hidden = true;
      this.say(`Loading ${going?.year ?? 'today’s city'}`);
      // on a phone the list would hide both the map and the counter that shows how it's going
      if (matchMedia('(max-width: 640px), (max-height: 500px)').matches && !$('#years').hidden) { this.openPanel(null); button.focus({ preventScroll: true }); }
    } else this.say('');
    $('#past').hidden = !at; $('#credits').hidden = $('#sources').hidden = !!at;
  }
  private openPanel(which: 'sky' | 'settings' | 'cities' | 'years' | null) {
    for (const [id, button] of [['sky', 'skybtn'], ['settings', 'setbtn'], ['cities', 'citybtn'], ['years', 'yearbtn']] as const) {
      const open = which === id && $(`#${id}`).hidden;
      $(`#${id}`).hidden = !open;
      $(`#${button}`).setAttribute('aria-expanded', String(open));
    }
    if (which) this.list.hidden = true;
  }
}
