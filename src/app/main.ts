import '@fontsource-variable/fredoka';
import './style.css';
import { Camera } from '../engine/camera.ts';
import { nightness } from '../engine/env.ts';
import { FULL_QUALITY, Renderer } from '../engine/renderer.ts';
import { WebGL2Device } from '../gfx/webgl2.ts';
import { latToY, lonToX, xToLon, yToLat } from '../shared/geo.ts';
import { cityAt } from '../shared/cities.ts';
import { type Era, eraOf } from '../shared/eras.ts';
import { loadElevation } from './elevation.ts';
import { Input } from './input.ts';
import { Loading } from './loading.ts';
import { Perf, Resolution } from './perf.ts';
import { LiveFeeds } from './live.ts';
import { Settings } from './settings.ts';
import { Skies, sunAltitude, type TimeMode, type WeatherMode } from './sky.ts';
import { configureText, rasterizeText } from './text.ts';
import { Ui } from './ui.ts';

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
await document.fonts.load('600 16px "Fredoka Variable"');
const native = devicePixelRatio || 1;
const perf = new Perf({ ...FULL_QUALITY, shadow: mobile ? 1536 : 2048 }, native, () => apply());
let dpr = perf.ratio, resolution = new Resolution(dpr, perf.s.auto);
const device = new WebGL2Device(canvas, perf.s.msaa);
// The address holds the view, so starting over brings it back. Not twice in a row, in case that is what goes wrong.
device.onLost = () => {
  const again = () => { if (document.hidden || Date.now() - Number(sessionStorage.getItem('clay-map-lost') ?? 0) < 20000) return; sessionStorage.setItem('clay-map-lost', String(Date.now())); location.reload(); };
  document.addEventListener('visibilitychange', again); again();
};
const hills = city.hills && !params.has('flat') ? loadElevation().catch((e) => { console.warn('no terrain', e); return undefined; }) : undefined;
const build = (era: Era | null, progress: (part: number) => void) => Renderer.create(device, tilesOf(era), rasterizeText, Math.min(3, native), perf.s, city, progress, era);
let renderer = await build(start, (p) => loading.at(0.1 + 0.6 * p));

const cam = new Camera();
cam.elevation = await hills;
if (cam.elevation) renderer.setElevation(cam.elevation);
const roots = renderer.tiles.roots;
const n0 = 2 ** renderer.manifest.minLevel, inset = 1.7;
cam.bounds = {
  x0: (Math.min(...roots.map((t) => t.x)) + inset) / n0, x1: (Math.max(...roots.map((t) => t.x)) + 1 - inset) / n0,
  y0: (Math.min(...roots.map((t) => t.y)) + inset) / n0, y1: (Math.max(...roots.map((t) => t.y)) + 1 - inset) / n0,
};
function readHash() {
  const h = location.hash.slice(1).split('/').map(Number);
  if (h.length >= 3 && h.every(Number.isFinite)) { cam.zoom = h[0]; cam.y = latToY(h[1]); cam.x = lonToX(h[2]); cam.bearing = h[3] ?? 0; cam.tilt = h[4] ?? 0; }
  else { const o = renderer.era?.opens ?? { ...city.opens, zoom: city.opens.zoom[mobile ? 1 : 0] }; cam.x = lonToX(o.lon); cam.y = latToY(o.lat); cam.zoom = o.zoom; }
  cam.clampCenter();
}
readHash();

let scheduled = false, last = 0, hashTimer = 0, urgent = true, ambient = 0;
/** Draw as soon as possible; used for anything the viewer is doing. */
function invalidate() { urgent = true; schedule(); }
function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(frame); } }
const input = new Input(canvas, cam, invalidate);
const live = new LiveFeeds(city, tilesOf(null), invalidate);
const skies = new Skies(city.center, invalidate);
if (params.has('time')) skies.time = params.get('time') as TimeMode;
if (params.has('weather')) skies.weather = params.get('weather') as WeatherMode;
const settings = new Settings(() => { renderer.relabel(); invalidate(); }, (v) => {
  if (input.turning && !v.turning) { cam.bearing = 0; cam.tilt = 0; }
  input.turning = v.turning; renderer.miniature = params.has('miniature') ? 'always' : v.miniature;
  invalidate();
});
await settings.apply();
const ui = new Ui(city, tilesOf(start), renderer, cam, input, live, skies, invalidate, (to) => void travel(to));
enter();
/** What the renderer and the rest of the page need of each other, whichever year is showing. */
function enter() {
  const { era } = renderer;
  cam.towers = renderer.towers;
  renderer.tiles.onLoad = invalidate;
  configureText(renderer.net.routes);
  skies.still = !!era;
  Object.assign(renderer.env, skies.target());
  live.stop();
  if (era) renderer.life.show.cars = era.year > 1920;
  else { renderer.life.live = live.data; if (city.live && !params.has('nolive')) live.start(); }
}
let trip = 0;
/** To another year, or back to today: the map on screen stays until the other can take its place. */
async function travel(to: Era | null) {
  const mine = ++trip;
  if (to === renderer.era) { ui.year(); return; }
  ui.year(to);
  let next: Renderer | null = null;
  try {
    next = await build(to, () => {});
    for (let i = 0; i < 160 && mine === trip && (next.prepare(cam) || !i); i++) await new Promise((r) => setTimeout(r, 50));
  } catch (e) {
    console.warn(e);
    if (mine === trip) { ui.year(); ui.toast(`${to?.year ?? 'Today'} didn’t load. Try again in a moment.`); }
    return;
  }
  if (mine !== trip) { next.dispose(); return; }
  const before = renderer;
  next.miniature = before.miniature;
  next.env.time = before.env.time;
  renderer = next;
  renderer.setQuality(perf.s);
  enter();
  ui.enter(renderer, tilesOf(to));
  before.dispose();
  named(to);
  if (to) params.set('year', to.id); else params.delete('year');
  history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
  invalidate();
}

function apply() {
  renderer.setQuality(perf.s);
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
  busy = skies.step(env, dt) || busy;
  const df = ui.focus - env.focus;
  if (Math.abs(df) > 0.004) { env.focus += df * (1 - Math.exp(-dt / 90)); busy = true; } else env.focus = ui.focus;
  const stands = `${cam.x},${cam.y},${cam.zoom},${cam.bearing},${cam.tilt}`, moves = stands !== stood;
  stood = stands;
  if (moves) movedAt = t;
  const ratio = resolution.next(gap, moves && moved, t - movedAt);
  moved = moves;
  if (ratio !== dpr) { dpr = ratio; resize(); }
  const t0 = performance.now();
  busy = renderer.render(cam, dpr, dt) || busy;
  const cpu = performance.now() - t0;
  loading.tiles(renderer.tiles.missing);
  show('theme', nightness(env) > 0.5 ? 'night' : 'day', (v) => { document.documentElement.dataset.theme = v; });
  show('compass', Math.abs(cam.bearing) > 0.5 || Math.abs(cam.tilt) > 0.5 ? 'grid' : 'none', (v) => { compass.style.display = v; });
  show('bearing', `${-cam.bearing}deg`, (v) => compass.style.setProperty('--b', v));
  show('zoom', `z ${cam.zoom.toFixed(2)}`, (v) => { pill.textContent = v; });
  ui.invite();
  device.timing = perf.open;
  perf.frame({ t, gap, cpu, gpu: device.gpuMs, acting, text: () => `${device.stats.draws} draws · ${(device.stats.triangles / 1e3).toFixed(0)}k triangles · ${canvas.width}×${canvas.height} (${dpr}×)\n${renderer.tiles.visible.length} tiles at level ${[...new Set(renderer.tiles.visible.map((v) => v.z))].sort().join(', ')} · ${live.data.trips.length} trains · ${live.data.vehicles.size} buses and boats · ${skies.realName.toLowerCase()}` });
  clearTimeout(hashTimer);
  hashTimer = window.setTimeout(() => history.replaceState(null, '', `${location.search}#${cam.zoom.toFixed(2)}/${yToLat(cam.y).toFixed(5)}/${xToLon(cam.x).toFixed(5)}/${cam.bearing.toFixed(0)}/${cam.tilt.toFixed(0)}`), 250);
  if (busy) invalidate();
  else if (!document.hidden) {
    clearTimeout(ambient);
    if (calm || !perf.s.idle) ambient = window.setTimeout(invalidate, 1000); // vehicles still keep up, once a second
    else schedule();
  }
}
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
apply();
if (params.has('debug')) perf.toggle(true);
Object.assign(window, { map: { get renderer() { return renderer; }, travel: (id: string) => travel(eraOf(id)), cam, invalidate, ui, live, skies, input, perf } });
