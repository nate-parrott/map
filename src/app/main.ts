import '@fontsource-variable/quicksand';
import './style.css';
import { Camera } from '../engine/camera.ts';
import { type Env, nightness } from '../engine/env.ts';
import { lerp, smoothstep } from '../engine/math.ts';
import { Passage } from '../engine/passage.ts';
import { FULL_QUALITY, Renderer } from '../engine/renderer.ts';
import { WebGL2Device } from '../gfx/webgl2.ts';
import { latToY, lonToX, xToLon, yToLat } from '../shared/geo.ts';
import { cityAt } from '../shared/cities.ts';
import { type Era, eraOf } from '../shared/eras.ts';
import type { TileSet } from '../engine/tiles.ts';
import type { MapManifest } from '../shared/format.ts';
import { WIDE } from '../shared/pack.ts';
import { get } from './early.ts';
import { Extra } from './extras.ts';
import { Haunt, Plans } from './ghosts.ts';
import { loadElevation } from './elevation.ts';
import { Input } from './input.ts';
import { Loading } from './loading.ts';
import { easier, graphics, sky as skyBefore, startOver } from './lost.ts';
import { Perf, Resolution } from './perf.ts';
import { LiveFeeds } from './live.ts';
import { Settings } from './settings.ts';
import { Skies, sunAltitude, type TimeMode, type WeatherMode } from './sky.ts';
import { configureText, rasterizeText } from './text.ts';
import { stripe } from './stripe.ts';
import type { Tours } from './tours.ts';
import { Ui } from './ui.ts';
import { Years } from './years.ts';

const city = cityAt(location.pathname), tilesOf = (era: Era | null) => `${import.meta.env.BASE_URL}tiles/${city.id}${era ? `-${era.id}` : ''}`;
const named = (era: Era | null) => { document.title = `${city.name}${era ? ` in ${era.year}` : ''} · Clay Map`; };
const canvas = document.querySelector<HTMLCanvasElement>('#map')!;
const compass = document.querySelector<HTMLButtonElement>('#compass')!;
const pill = document.querySelector<HTMLButtonElement>('#debug')!;
const params = new URLSearchParams(location.search);
const start = city.id === 'nyc' ? eraOf(params.get('year')) : null;
named(start);
const loading = new Loading();
const mobile = matchMedia('(pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('still');

// a guess at the light the first frame will have, for the page around the map
document.documentElement.dataset.theme = !start && (params.has('time') ? params.get('time') === 'night' : sunAltitude(city.center) < -0.04) ? 'night' : 'day';
void document.fonts.load('600 16px "Quicksand Variable"'); // (settings.apply waits for it)
const native = devicePixelRatio || 1;
const perf = new Perf({ ...FULL_QUALITY, shadow: mobile ? 1536 : 2048 }, native, () => apply(), easier);
let dpr = perf.ratio, resolution = new Resolution(dpr, perf.s.auto);
await graphics();
const device = new WebGL2Device(canvas, perf.s.msaa);
device.onLost = () => startOver(() => { address(); return { time: skies.time, weather: skies.weather }; });
const hills = city.hills && !params.has('flat') ? loadElevation().catch((e) => { console.warn('no terrain', e); return undefined; }) : undefined;
const build = (era: Era | null, progress: (part: number) => void, signal?: AbortSignal, first?: (tiles: TileSet, m: MapManifest) => void | Promise<boolean>) => Renderer.create(device, tilesOf(era), rasterizeText, Math.min(3, native), perf.s, city, progress, era, signal, first, get);
const cam = new Camera();
cam.width = innerWidth; cam.height = innerHeight;
/** Where the map opens. Known from the list of tiles, so the view's own are on their way before the rest of the map is there. */
async function look(tiles: TileSet, m: MapManifest) {
  if (hills) cam.elevation = await hills;
  const n0 = 2 ** m.minLevel, inset = 1.7, xs = tiles.roots.map((t) => t.x), ys = tiles.roots.map((t) => t.y);
  cam.bounds = { x0: (Math.min(...xs) + inset) / n0, x1: (Math.max(...xs) + 1 - inset) / n0, y0: (Math.min(...ys) + inset) / n0, y1: (Math.max(...ys) + 1 - inset) / n0 };
  readHash(start);
  tiles.ask(cam);
}
let looking: Promise<void> | undefined;
let renderer = await build(start, (p) => loading.at(0.1 + 0.6 * p), undefined, (tiles, m) => (looking = look(tiles, m)).then(() => cam.zoom > WIDE));
await looking;
if (cam.elevation) renderer.setElevation(cam.elevation);
function readHash(era = renderer.era) {
  const h = location.hash.slice(1).split('/').map(Number);
  if (h.length >= 3 && h.every(Number.isFinite)) { cam.zoom = h[0]; cam.y = latToY(h[1]); cam.x = lonToX(h[2]); cam.bearing = h[3] ?? 0; cam.tilt = h[4] ?? 0; }
  else { const o = era?.opens ?? { ...city.opens, zoom: city.opens.zoom[mobile ? 1 : 0] }; cam.x = lonToX(o.lon); cam.y = latToY(o.lat); cam.zoom = o.zoom; }
  cam.clampCenter();
}

let scheduled = false, last = 0, hashTimer = 0, urgent = true, ambient = 0;
/** Draw as soon as possible; used for anything the viewer is doing. */
function invalidate() { urgent = true; schedule(); }
function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(frame); } }
const honing = new WeakMap<Renderer, Promise<void>>();
/** Fetches the fine models of a year. Without them it keeps the coarse ones, so a failure can wait. */
function sharpen(r: Renderer, tries = 4): Promise<void> {
  const go = r.finer;
  r.finer = null;
  if (go) honing.set(r, go().then(() => { if (r === renderer) ui.told(); invalidate(); }, (e) => { if (r === early?.r) { r.finer = go; return; } if (r !== renderer && r !== coming) return; console.warn(e); if (tries > 1) setTimeout(() => { r.finer = go; void sharpen(r, tries - 1); }, 8000); }));
  return honing.get(r) ?? Promise.resolve();
}
const input = new Input(canvas, cam, invalidate);
stripe(input);
const live = new LiveFeeds(city, tilesOf(null), invalidate);
const skies = new Skies(city.center, invalidate);
if (params.has('time') || skyBefore.time) skies.time = skyBefore.time ?? params.get('time') as TimeMode;
if (params.has('weather') || skyBefore.weather) skies.weather = skyBefore.weather ?? params.get('weather') as WeatherMode;
/** what is gone, on today's map */
const plans = city.id === 'nyc' ? new Plans(device, `${import.meta.env.BASE_URL}ghosts/ibx.json`, invalidate) : null;
const haunt = city.id === 'nyc' ? new Haunt(device, `${import.meta.env.BASE_URL}ghosts/${city.id}.bin`, invalidate) : null;
/** what is on in town, and models that aren't baked */
const extra = city.id === 'nyc' ? new Extra(device, `${import.meta.env.BASE_URL}extras/${city.id}.bin`, params.get('date'), invalidate) : null;
const settings = new Settings(() => { renderer.relabel(); invalidate(); }, (v) => {
  if (input.turning && !v.turning) { cam.bearing = 0; cam.tilt = 0; }
  input.turning = v.turning; renderer.miniature = params.has('miniature') ? 'always' : v.miniature;
  renderer.scene.ghosts = v.ghosts; renderer.everyday = v.buildings; renderer.calm = calm;
  invalidate();
});
await settings.apply();
const ui = new Ui(city, tilesOf(start), renderer, cam, input, live, skies, invalidate, (to, open) => void travel(to, open), async () => {
  if (renderer.era) return;
  await Promise.all([extra?.fetch(), settings.view.ghosts && haunt?.fetch()]);
  extra?.lend(renderer);
  if (haunt && settings.view.ghosts && !renderer.era) haunt.look(renderer, cam.zoom);
});
enter();
/** What the renderer and the rest of the page need of each other, whichever year is showing. */
function enter(before?: Env) {
  const { era } = renderer;
  cam.towers = renderer.towers;
  renderer.tiles.onLoad = invalidate;
  configureText(renderer.net.routes);
  skies.still = !!era;
  if (before) { const { look, ...sky } = before; Object.assign(renderer.env, sky); } // the light goes on from there
  else Object.assign(renderer.env, skies.target());
  live.stop();
  if (era) renderer.life.show.cars = era.year > 1920;
  else { renderer.life.live = live.data; if (city.live && !params.has('nolive')) live.start(loading.gone); }
}
let trip = 0, fetching: AbortController | null = null;
/** the year being fetched; the one giving way to another, and how; where to after that */
let coming: Renderer | null = null, passing: { was: Renderer; passage: Passage } | null = null, onward: Era | null | undefined, opening: string | undefined, cold = true;
const years = new Years(calm);
/** a year fetched before it is asked for: with the one on screen, that makes two at most */
type Early = { era: Era | null; stop: AbortController; making: Promise<Renderer>; at: (part: number) => void; r?: Renderer };
let early: Early | null = null;
function forget() { const e = early; early = null; e?.stop.abort(); e?.r?.dispose(); }
/** The camera, if it were at another place. */
const elsewhere = (view?: { x: number; y: number; zoom: number }) => Object.assign(new Camera(), { bounds: cam.bounds, elevation: cam.elevation, width: cam.width, height: cam.height }, view);
/** Has a year ready for a visit to x, y; without one, lets go of the last. */
function ahead(to?: Era | null, view?: { x: number; y: number; zoom: number }) {
  if (early && early.era === to) return;
  forget();
  if (to === undefined || to === renderer.era || passing || fetching) return;
  const stop = new AbortController(), there = elsewhere(view);
  const it: Early = { era: to, stop, at: () => {}, making: build(to, (p) => it.at(p), stop.signal, (tiles) => tiles.ask(there)) };
  early = it;
  it.making.then(async (r) => {
    if (stop.signal.aborted) return r.dispose();
    r.setQuality(perf.s); it.r = r;
    if (there.zoom > NEAR) void sharpen(r);
    while (early === it && r.prepare(there) && !r.tiles.lost) await new Promise((go) => setTimeout(go, 50));
    if (early === it && r.tiles.lost) forget();
  }).catch(() => { if (early === it) early = null; });
}
/** seconds without a byte after which a year is given up on */
const PATIENCE = 20;
/** closer in than this a year is not shown before its fine models are there */
const NEAR = 14.3;
/** To another year, or back to today: the map on screen stays until the other can take its place. */
async function travel(to: Era | null, open?: string) {
  if (passing) { onward = to; passing.passage.hurry(); ui.way(0); ui.year(to); return; }
  const mine = ++trip, going = fetching;
  coming?.dispose(); coming = fetching = null;
  going?.abort();
  const held = early?.era === to ? early : null;
  if (held) early = null; else forget();
  if (to === renderer.era) { ui.year(); years.stay(); if (going) ui.say(`Staying in ${to?.year ?? 'today’s city'}`); return; }
  ui.year(to);
  const forward = (to?.year ?? Infinity) > (renderer.era?.year ?? Infinity);
  years.set(renderer.era, to);
  const stop = (fetching = held?.stop ?? new AbortController()), { signal } = stop;
  let next: Renderer, way = 0, heard = 0, quiet = 0;
  // (panning meanwhile asks for more, but the bar doesn't go back)
  const at = (part: number) => { if (part !== heard) quiet = 0; heard = part; if (part > way && mine === trip) way = ui.way(part); };
  ui.way(0);
  // (counted, not timed: a phone in a pocket is no slow connection)
  const watch = window.setInterval(() => { if (++quiet > PATIENCE) stop.abort(new Error('nothing more arrives')); }, 1000);
  try {
    const come = (p: number) => at(p <= 0.35 ? p * 0.15 : 0.05 + (p - 0.35));
    if (held) held.at = come;
    const making = held?.making ?? build(to, come, signal, (tiles) => tiles.ask(cam));
    making.then((r) => { if (signal.aborted) r.dispose(); }, () => {});
    next = await Promise.race([making, new Promise<never>((_, no) => signal.addEventListener('abort', () => no(signal.reason)))]);
    next.setQuality(perf.s);
    coming = next; cold = true;
    if (cam.zoom > NEAR) await Promise.race([sharpen(next), new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason)))]);
    invalidate();
    for (let i = 0, warming = 0; mine === trip && (next.prepare(cam) || !i || (cold && warming++ < 60 && !calm && !document.hidden)); i++) {
      if (next.tiles.lost) throw new Error(`${next.tiles.lost} tiles didn’t come`);
      at(0.7 + 0.3 * next.tiles.part);
      await new Promise((r) => setTimeout(r, 50));
      signal.throwIfAborted();
    }
    if (next.tiles.lost && mine === trip) throw new Error(`${next.tiles.lost} tiles didn’t come`);
  } catch (e) {
    if (mine !== trip) return;
    console.warn(e);
    coming?.dispose(); coming = fetching = null;
    ui.year(); years.stay();
    ui.toast(navigator.onLine ? `${to?.year ?? 'Today'} didn’t load. Try again in a moment.` : `You’re offline. ${to?.year ?? 'Today'} has to be downloaded first.`, 4000);
    return;
  } finally { clearInterval(watch); }
  if (mine !== trip) return;
  coming = fetching = null;
  const was = renderer;
  void sharpen(next);
  next.miniature = was.miniature; next.scene.ghosts = settings.view.ghosts; next.everyday = settings.view.buildings; next.calm = calm;
  if (calm) dissolve();
  renderer = next;
  enter(calm ? undefined : was.env);
  renderer.env.time = was.env.time;
  ui.enter(renderer, tilesOf(to));
  opening = open;
  named(to); ui.say(document.title.split(' · ')[0]);
  if (to) params.set('year', to.id); else params.delete('year');
  history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
  if (calm) { was.dispose(); land(open); }
  else {
    passing = { was, passage: new Passage(was, renderer, cam.x, cam.y, forward) };
    skies.race(renderer.env, 2300, forward ? 1 : -1);
  }
  invalidate();
}
/** Arrived, with the card of `open`. On a phone that would lie under the counter, so it waits its turn. */
function land(open?: string) {
  const here = renderer, card = () => { if (open && renderer === here && !fetching && !ui.showing) ui.openId(open); };
  if (open && matchMedia('(max-width: 640px)').matches) years.land(renderer.era, city.name, card);
  else { years.land(renderer.era, city.name); card(); }
}
/** The next frame of a year giving way to another; false when the old one is gone. */
function pass(dt: number) {
  const { was, passage } = passing!, { env } = renderer, { look, focus } = was.env;
  Object.assign(was.env, env, { look, focus: focus * 0.9 });
  years.at(passage.part);
  const more = passage.step(cam, dt), k = smoothstep(0, 1, passage.part);
  cam.towers = (x, y) => lerp(was.towers(x, y), renderer.towers(x, y), k);
  if (more) return true;
  cam.towers = renderer.towers;
  was.dispose();
  passing = null;
  land(onward === undefined ? opening : undefined);
  opening = undefined;
  if (onward !== undefined) { const to = onward; onward = undefined; void travel(to); }
  return false;
}
/** For those who would rather not see things move: the old picture fades off the new one. */
function dissolve() {
  renderer.render(cam, dpr, 0);
  const old = document.createElement('canvas');
  old.width = canvas.width; old.height = canvas.height; old.className = 'was';
  old.getContext('2d')!.drawImage(canvas, 0, 0);
  canvas.after(old);
  old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 60, fill: 'both' }).onfinish = () => old.remove();
}

function apply() {
  for (const r of [renderer, passing?.was, coming, early?.r]) r?.setQuality(perf.s);
  dpr = perf.ratio; resolution = new Resolution(dpr, perf.s.auto);
  resize();
}
/** where the map was in the last frame, whether it had moved then, and when it last did */
let stood = '', moved = false, movedAt = 0;
/** Writes to the page only what has changed: it would be laid out again. */
const shown = new Map<string, string>();
const show = (key: string, value: string, write: (v: string) => void) => { if (shown.get(key) !== value) { shown.set(key, value); write(value); } };
function frame(t: number) {
  scheduled = false;
  const gap = last ? t - last : 16;
  // the idle city runs at the chosen rate; gestures run at full rate
  if (!urgent && gap < 1000 / (perf.s.idle || 1) - 4) { schedule(); return; }
  const dt = Math.min(gap, 50);
  last = t;
  const acting = urgent;
  urgent = false;
  const env = renderer.env;
  if (!calm) env.time += dt / 1000;
  let busy = input.step(dt);
  busy = tours?.step(dt) || busy;
  busy = skies.step(env, dt, calm) || busy;
  const df = ui.focus - env.focus;
  if (Math.abs(df) > 0.004) { env.focus += df * (1 - Math.exp(-dt / 90)); busy = true; } else env.focus = ui.focus;
  const stands = `${cam.x},${cam.y},${cam.zoom},${cam.bearing},${cam.tilt}`, moves = stands !== stood;
  stood = stands;
  if (moves) movedAt = t;
  const ratio = resolution.next(gap, moves && moved, t - movedAt);
  moved = moves;
  if (ratio !== dpr) { dpr = ratio; resize(); }
  if (haunt && settings.view.ghosts && !renderer.era) haunt.look(renderer, cam.zoom);
  if (plans && !renderer.era) plans.look(renderer);
  extra?.lend(renderer);
  if (coming) extra?.lend(coming);
  const t0 = performance.now(), was = passing && pass(dt) ? passing!.was : null;
  if (coming && !calm) {
    // under the frame that is about to be drawn, in the same light
    const { look, ...sky } = env;
    Object.assign(coming.env, sky); coming.miniature = renderer.miniature; coming.everyday = renderer.everyday;
    configureText(coming.net.routes);
    cold = coming.warm(cam, dpr);
    configureText(renderer.net.routes);
    busy = true;
  }
  busy = renderer.render(cam, dpr, dt, was) || busy;
  const cpu = performance.now() - t0;
  loading.tiles(renderer.tiles.missing);
  if (renderer.finer && !renderer.tiles.missing) void sharpen(renderer); // (what is seen first goes first)
  if (!renderer.tiles.missing) { void extra?.fetch(); void guide(); }
  show('theme', nightness(env) > 0.5 ? 'night' : 'day', (v) => { document.documentElement.dataset.theme = v; });
  show('compass', Math.abs(cam.bearing) > 0.5 || Math.abs(cam.tilt) > 0.5 ? 'grid' : 'none', (v) => { compass.style.display = v; });
  show('bearing', `${-cam.bearing}deg`, (v) => compass.style.setProperty('--b', v));
  show('zoom', `z ${cam.zoom.toFixed(2)}`, (v) => { pill.textContent = v; });
  ui.invite();
  device.timing = perf.open;
  perf.frame({ t, gap, cpu, gpu: device.gpuMs, acting, text: () => `${device.stats.draws} draws · ${(device.stats.triangles / 1e3).toFixed(0)}k triangles · ${canvas.width}×${canvas.height} (${dpr}×)\n${renderer.tiles.visible.length} tiles at level ${[...new Set(renderer.tiles.visible.map((v) => v.z))].sort().join(', ')} · ${live.data.trips.length} trains · ${live.data.vehicles.size} buses and boats · ${skies.realName.toLowerCase()}` });
  clearTimeout(hashTimer);
  hashTimer = window.setTimeout(address, 250);
  if (busy) invalidate();
  else if (!document.hidden) {
    clearTimeout(ambient);
    if (calm || !perf.s.idle) ambient = window.setTimeout(invalidate, 1000); // vehicles still keep up, once a second
    else schedule();
  }
}
let tours: Tours | null = null, guiding: Promise<void> | null = null;
/** The tours come once the first view is up, or at once for a link to one. */
function guide() {
  if (city.id !== 'nyc') return;
  return (guiding ??= import('./tours.ts').then((m) => {
    void extra?.fetch();
    tours = new m.Tours({
      years,
      get renderer() { return renderer; }, get busy() { return !!(fetching || passing); }, cam, input, ui, skies, calm, params, ahead, peek: (at) => renderer.prepare(elsewhere(at)), dirty: invalidate, travel: (to) => void travel(to),
      address() { history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`); address(); },
    });
    const id = params.get('tour');
    if (id) tours.open(id, params.get('stop'));
    invalidate();
  }).catch((e) => { console.warn('no tours', e); setTimeout(() => { guiding = null; }, 30_000); }));
}
/** Puts the view into the address. */
function address() { history.replaceState(null, '', `${location.search}#${cam.zoom.toFixed(2)}/${yToLat(cam.y).toFixed(5)}/${xToLon(cam.x).toFixed(5)}/${cam.bearing.toFixed(0)}/${cam.tilt.toFixed(0)}`); }
function resize() {
  cam.width = innerWidth; cam.height = innerHeight;
  device.resize(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
  invalidate();
}
compass.onclick = () => { cam.bearing = 0; cam.tilt = 0; invalidate(); };
pill.onclick = () => { perf.toggle(); invalidate(); };
addEventListener('keydown', (e) => { if (e.key === 'd' && !(e.target as HTMLElement).closest?.('input')) { pill.hidden = !pill.hidden; perf.toggle(false); } });
addEventListener('resize', resize);
addEventListener('hashchange', () => { readHash(); invalidate(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = 0; invalidate(); } });
if (params.has('tour')) await guide();
apply();
if (params.has('debug')) perf.toggle(true);
Object.assign(window, { map: { get renderer() { return renderer; }, get passing() { return !!passing; }, travel: (id: string) => travel(eraOf(id)), cam, invalidate, ui, live, skies, input, perf } });
