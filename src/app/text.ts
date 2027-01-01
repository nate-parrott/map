import type { TextRasterizer, Theme } from '../engine/labels.ts';
import { FLAG_H, FLAG_W } from '../engine/flags.ts';
import { balloonLines, balloonSize } from '../shared/events.ts';
import type { LabelData, LabelKind, RouteData } from '../shared/format.ts';

type Ink = { color: string; halo: string };
type Style = { size: number; weight: number; day: Ink; night: Ink; haloWidth: number; upper?: boolean; spacing?: number };
const CREAM = 'rgba(255,248,232,.95)', DUSK = 'rgba(16,20,36,.9)';
const STYLES: Record<Exclude<LabelKind, 'sign' | 'bullets' | 'train' | 'event' | 'number' | 'here' | 'balloon' | 'flag'>, Style> = {
  hood: { size: 12.5, weight: 600, day: { color: '#7a4c38', halo: 'rgba(255,247,229,.92)' }, night: { color: '#dcbfa8', halo: DUSK }, haloWidth: 4, upper: true, spacing: 1.6 },
  street: { size: 13, weight: 600, day: { color: '#fbf7ee', halo: 'rgba(84,78,80,.5)' }, night: { color: '#d8d3cc', halo: 'rgba(20,20,28,.5)' }, haloWidth: 2.5 },
 // a past year's railways, along the line, and their stations
  track: { size: 13, weight: 600, day: { color: '#5a3f36', halo: 'rgba(255,248,232,.94)' }, night: { color: '#e4cdb8', halo: DUSK }, haloWidth: 4 },
  stop: { size: 11, weight: 600, day: { color: '#54433c', halo: 'rgba(255,250,238,.95)' }, night: { color: '#d9c8b8', halo: DUSK }, haloWidth: 3.5 },
  city: { size: 25, weight: 600, day: { color: '#5b3a2a', halo: CREAM }, night: { color: '#f4e3c4', halo: DUSK }, haloWidth: 5 },
  park: { size: 13, weight: 500, day: { color: '#2f6a35', halo: 'rgba(246,252,226,.92)' }, night: { color: '#a5d29a', halo: DUSK }, haloWidth: 4 },
  landmark: { size: 13.5, weight: 600, day: { color: '#8a2f26', halo: 'rgba(255,250,238,.97)' }, night: { color: '#ffc59a', halo: DUSK }, haloWidth: 4.5 },
  ghost: { size: 12, weight: 550, day: { color: '#46557a', halo: 'rgba(250,251,253,.97)' }, night: { color: '#b9c8e6', halo: DUSK }, haloWidth: 4 },
  planned: { size: 11.5, weight: 600, day: { color: '#8e1f35', halo: 'rgba(255,247,244,.96)' }, night: { color: '#ffa3aa', halo: DUSK }, haloWidth: 4 },
  venue: { size: 12, weight: 500, day: { color: '#4d3a52', halo: 'rgba(255,251,240,.96)' }, night: { color: '#e9d8f2', halo: DUSK }, haloWidth: 4 },
  tour: { size: 13, weight: 600, day: { color: '#1f6470', halo: 'rgba(250,253,248,.97)' }, night: { color: '#8fdce0', halo: DUSK }, haloWidth: 4.5 },
  pin: { size: 13.5, weight: 600, day: { color: '#b02a22', halo: 'rgba(255,251,240,.97)' }, night: { color: '#ff9c8c', halo: DUSK }, haloWidth: 4.5 },
};

let routes = new Map<string, RouteData>();
export function configureText(r: Map<string, RouteData>) { routes = r; }

const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
function finish(w: number, h: number) {
  const d = ctx.getImageData(0, 0, w, h).data;
  for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; d[i] *= a; d[i + 1] *= a; d[i + 2] *= a; }
  return { width: w, height: h, data: d };
}
const wrap = (text: string, max: number) => {
  const words = text.split(' ');
  let lines = [text];
  if (text.length > max && words.length > 1) {
    let best = 1e9;
    for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; lines = [a, b]; } }
  }
  return lines;
};
const prep = (font: string, spacing: number) => { ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`; };
let face = '"Quicksand Variable", ui-rounded, system-ui, sans-serif', size = 1, heavier = 180, heaviest = 700;
/** What the map is lettered in: font family, size multiplier, added weight, the heaviest its file goes. */
export function setLettering(f: string, s: number, w: number, most = 900) { face = f; size = s; heavier = w; heaviest = most; centres.clear(); }
/** Fills some text. Where the face ends short of the weight asked for, a thin line round the letters makes up for it. */
function write(text: string, x: number, y: number) {
  const [, w, px] = /^(\d+) ([\d.]+)px/.exec(ctx.font) ?? [], over = Math.min(140, +(w ?? 0) - heaviest);
  if (over > 0) { ctx.strokeStyle = ctx.fillStyle; ctx.lineJoin = 'round'; ctx.lineWidth = +px * over * 0.0004; ctx.strokeText(text, x, y); }
  ctx.fillText(text, x, y);
}
const weight = (w: number) => Math.max(200, Math.min(900, w + heavier));

export const rasterizeText: TextRasterizer = (label, density, theme) => {
  const scale = density * size;
  if (label.kind === 'sign' || label.kind === 'bullets') return station(label, scale, theme);
  if (label.kind === 'train') return trainSign(label, scale);
  if (label.kind === 'number' || label.kind === 'here') return stopNumber(label, scale);
  if (label.kind === 'balloon') return balloon(label.text);
  if (label.kind === 'flag') return flag(label.text);
  if (label.kind === 'event') return happening(label, scale, theme);
  const s = STYLES[label.kind], ink = s[theme];
  const lines = label.kind === 'ghost' ? label.text.split('\n') : label.kind === 'street' || label.kind === 'track' ? [label.text] : wrap(s.upper ? label.text.toUpperCase() : label.text, 16);
  return plain(lines, `${weight(s.weight)} ${s.size * scale}px ${face}`, s.size * scale, (s.spacing ?? 0) * scale, ink, s.haloWidth * scale);
};
function plain(lines: string[], font: string, size: number, spacing: number, ink: Ink, halo: number) {
  prep(font, spacing);
  const pad = Math.ceil(halo), lh = size * 1.12;
  const w = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + pad * 2, h = Math.ceil(lh * lines.length) + pad * 2;
  canvas.width = w; canvas.height = h;
  prep(font, spacing);
  lines.forEach((l, i) => { ctx.strokeStyle = ink.halo; ctx.lineWidth = halo; ctx.strokeText(l, w / 2, pad + lh * (i + 0.52)); });
  lines.forEach((l, i) => { ctx.fillStyle = ink.color; write(l, w / 2, pad + lh * (i + 0.52)); });
  return finish(w, h);
}

/** What is printed on a balloon: as big as its cell has room for, whatever the screen. */
function balloon(text: string) {
  const w = 512, h = 256, font = (px: number) => `${weight(620)} ${px}px ${face}`;
  prep(font(100), 0);
  const wide = (l: string) => ctx.measureText(l).width / 100, lines = balloonLines(text, wide), size = balloonSize(lines, wide) * h, lh = size * 0.98;
  canvas.width = w; canvas.height = h;
  prep(font(size), 0);
  ctx.fillStyle = '#fff';
  lines.forEach((l, i) => write(l, w / 2, h / 2 + lh * (i - (lines.length - 1) / 2) + size * 0.04));
  return finish(w, h);
}

/** What is on a tour's flag, in up to two lines: as tall as the cloth, and as wide as it comes out. */
function flag(text: string) {
  const font = (px: number) => `${weight(680)} ${px}px ${face}`, wide = (l: string) => ctx.measureText(l).width, words = text.split(' ');
  prep(font(100), 0);
  let lines = [text];
  for (let i = 1; i < words.length; i++) { const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')]; if (Math.max(...two.map(wide)) < Math.max(...lines.map(wide))) lines = two; }
  const widest = Math.max(...lines.map(wide)) / 100, size = Math.min(FLAG_H * (lines.length > 1 ? 0.37 : 0.44), (FLAG_W - 4) / widest), lh = size * 1.02;
  canvas.width = Math.ceil(widest * size) + 4; canvas.height = FLAG_H;
  prep(font(size), 0);
  ctx.fillStyle = '#fff';
  lines.forEach((l, i) => ctx.fillText(l, canvas.width / 2, FLAG_H / 2 + lh * (i - (lines.length - 1) / 2) + size * 0.04));
  return finish(canvas.width, FLAG_H);
}

/** What is on: its name, and under it the day on a little tab. (A tour has no tab.) */
function happening(label: LabelData, scale: number, theme: Theme) {
  const [name, day] = label.text.split('\n'), lines = name ? wrap(name, 17) : [], night = theme === 'night', now = /^(Now|Today)/.test(day ?? '');
  const font = `${weight(650)} ${13 * scale}px ${face}`, small = `${weight(650)} ${10.5 * scale}px ${face}`, halo = 4.5 * scale, pad = Math.ceil(halo), lh = 14.4 * scale, tab = day ? 15 * scale : 0, side = 6.5 * scale;
  prep(small, 0);
  const dw = day ? ctx.measureText(day).width + side * 2 : 0;
  prep(font, 0);
  const w = Math.ceil(Math.max(dw, ...lines.map((l) => ctx.measureText(l).width))) + pad * 2, h = Math.ceil(lh * lines.length + (tab ? tab + 1.5 * scale : 0)) + pad * 2;
  canvas.width = w; canvas.height = h;
  prep(font, 0);
  ctx.strokeStyle = night ? DUSK : 'rgba(255,250,238,.97)'; ctx.lineWidth = halo;
  lines.forEach((l, i) => ctx.strokeText(l, w / 2, pad + lh * (i + 0.52)));
  ctx.fillStyle = night ? '#ffb3cb' : '#a3224f';
  lines.forEach((l, i) => write(l, w / 2, pad + lh * (i + 0.52)));
  if (day) {
    const top = pad + lh * lines.length + 1.5 * scale, x = (w - dw) / 2, edge = 1.4 * scale;
    ctx.fillStyle = night ? 'rgba(16,20,36,.9)' : 'rgba(255,250,238,.97)'; ctx.beginPath(); ctx.roundRect(x - edge, top - edge, dw + edge * 2, tab + edge * 2, tab / 2 + edge); ctx.fill();
    ctx.fillStyle = now ? '#f2b632' : '#c22f63'; ctx.beginPath(); ctx.roundRect(x, top, dw, tab, tab / 2); ctx.fill();
    prep(small, 0);
    ctx.fillStyle = now ? '#3a2410' : '#fff'; write(day, w / 2, top + tab * 0.54);
  }
  return finish(w, h);
}

/** Route bullet: coloured disc (subway) or pill (ferry). Returns its width. */
function bullet(id: string, x: number, y: number, r: number, draw: boolean) {
  const route = routes.get(id), ferry = route?.mode === 'ferry', name = ferry ? ({ 'si-ferry': 'SI' }[id] ?? id.replace('ferry-', '')) : route?.name ?? id;
  const w = ferry || name.length > 1 ? r * (name.length > 2 ? 2.9 : 2.5) : r * 2;
  if (draw) {
    ctx.fillStyle = route?.color ?? '#888';
    ctx.beginPath(); ctx.roundRect(x, y - r, w, r * 2, ferry ? r * 0.6 : r); ctx.fill();
    const n = parseInt((route?.color ?? '#888888').slice(1), 16), lum = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
    ctx.fillStyle = lum > 178 ? '#26252c' : '#fff';
    ctx.font = `${weight(700)} ${r * (name.length > 1 ? 1.05 : 1.42)}px ${face}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    const c = inkCentre(name);
    write(name, x + w / 2 - c.x, y - c.y);
  }
  return w;
}
/**
 * Where a word's ink sits, from the pen position (left end of the baseline): its height is
 * centred on the drawn glyphs, not the font's em box, and its width leans a little towards
 * where the ink actually is, so an L or a J doesn't look pushed to one side of its disc.
 */
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
const centres = new Map<string, { x: number; y: number }>();
function inkCentre(text: string) {
  const key = `${ctx.font}|${text}`;
  let c = centres.get(key);
  if (c) return c;
  const m = ctx.measureText(text), left = -m.actualBoundingBoxLeft, right = m.actualBoundingBoxRight, top = -m.actualBoundingBoxAscent, bottom = m.actualBoundingBoxDescent;
  c = { x: (left + right) / 2, y: (top + bottom) / 2 };
  // the ink's own balance point, found by drawing the word once
  const pad = 2, w = Math.ceil(right - left) + pad * 2, h = Math.ceil(bottom - top) + pad * 2;
  if (w > pad * 2 && h > pad * 2 && w < 400 && h < 400) {
    probe.canvas.width = w; probe.canvas.height = h;
    probe.font = ctx.font; probe.textAlign = 'left'; probe.textBaseline = 'alphabetic'; probe.fillStyle = '#000';
    if ('letterSpacing' in probe) probe.letterSpacing = '0px';
    probe.fillText(text, pad - left, pad - top);
    const d = probe.getImageData(0, 0, w, h).data;
    let sum = 0, sx = 0;
    for (let i = 3, k = 0; i < d.length; i += 4, k++) { sum += d[i]; sx += d[i] * (k % w); }
    if (sum > 0) c.x += (sx / sum + 0.5 - pad + left - c.x) * OPTICAL;
  }
  centres.set(key, c);
  return c;
}
/** How far the ink's balance point pulls a letter off its box's centre (0: box centre, 1: balance point). */
const OPTICAL = 0.3;
/** The disc a train carries on its roof. */
function trainSign(label: LabelData, scale: number) {
  const r = 7.2 * scale, m = 2.5 * scale, w = bullet(label.routes![0], 0, 0, r, false);
  canvas.width = Math.ceil(w + m * 2); canvas.height = Math.ceil(r * 2 + m * 2);
  ctx.shadowColor = 'rgba(20,14,10,.5)'; ctx.shadowBlur = 2 * scale; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.roundRect(m - 1.3 * scale, m - 1.3 * scale, w + 2.6 * scale, r * 2 + 2.6 * scale, r + 1.3 * scale); ctx.fill();
  ctx.shadowBlur = 0;
  bullet(label.routes![0], m, m + r, r, true);
  return finish(canvas.width, canvas.height);
}
/** A tour's stop: its number on a clay button, bigger and red where one is. */
function stopNumber(label: LabelData, scale: number) {
  const here = label.kind === 'here', r = (here ? 13 : 9.5) * scale, m = 3.5 * scale, c = r + m;
  canvas.width = canvas.height = Math.ceil(c * 2);
  ctx.shadowColor = 'rgba(40,20,10,.5)'; ctx.shadowBlur = 3 * scale; ctx.shadowOffsetY = scale;
  ctx.fillStyle = here ? '#fff6e2' : '#6b4636'; ctx.beginPath(); ctx.arc(c, c, r, 0, 7); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = here ? '#d04a36' : '#fff6e2'; ctx.beginPath(); ctx.arc(c, c, r - (here ? 2.2 : 1.4) * scale, 0, 7); ctx.fill();
  ctx.fillStyle = here ? '#fff' : '#5b3a2a'; ctx.font = `${weight(700)} ${r * 1.25}px ${face}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  const ink = inkCentre(label.text);
  write(label.text, c - ink.x, c - ink.y);
  return finish(canvas.width, canvas.height);
}
function station(label: LabelData, scale: number, theme: Theme) {
  const ids = label.routes ?? [], sign = label.kind === 'sign', r = (sign ? 8.2 : 7.4) * scale, gap = 2.2 * scale, perRow = sign ? (ids.length > 7 ? Math.ceil(ids.length / 2) : 7) : ids.length > 6 ? Math.ceil(ids.length / 2) : 6;
  const rows: string[][] = [];
  for (let i = 0; i < ids.length; i += perRow) rows.push(ids.slice(i, i + perRow));
  const rowW = (row: string[]) => row.reduce((s, id) => s + bullet(id, 0, 0, r, false) + gap, -gap);
  const font = `${weight(600)} ${12 * scale}px ${face}`, lines = sign ? wrap(label.text, 20) : [];
  prep(font, 0);
  const tw = lines.length ? Math.max(...lines.map((l) => ctx.measureText(l).width)) : 0, pad = (sign ? 8 : 3.5) * scale, lh = 14 * scale;
  const inner = Math.max(tw, ...rows.map(rowW)), m = 3 * scale;
  const w = Math.ceil(inner + pad * 2 + m * 2), textH = lines.length * lh + (sign ? 5 * scale : 0);
  const h = Math.ceil(m * 2 + (sign ? 5 * scale : pad) + textH + rows.length * (r * 2 + gap) - gap + (sign ? 7 * scale : pad));
  canvas.width = w; canvas.height = h;
  prep(font, 0);
  ctx.shadowColor = 'rgba(20,14,10,.45)'; ctx.shadowBlur = 3 * scale; ctx.shadowOffsetY = scale;
  ctx.fillStyle = sign ? '#222128' : theme === 'night' ? 'rgba(24,26,40,.92)' : 'rgba(255,251,240,.95)';
  ctx.beginPath(); ctx.roundRect(m, m, w - m * 2, h - m * 2, (sign ? 4 : 10) * scale); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  let y = m + (sign ? 5 * scale : pad);
  if (sign) {
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect(m + 4 * scale, m + 3 * scale, w - m * 2 - 8 * scale, 1.1 * scale);
    ctx.fillStyle = '#fff'; y += 2 * scale;
    for (const l of lines) { write(l, w / 2, y + lh * 0.52); y += lh; }
    y += 3 * scale;
  }
  for (const row of rows) { let x = (w - rowW(row)) / 2; for (const id of row) x += bullet(id, x, y + r, r, true) + gap; y += r * 2 + gap; }
  return finish(w, h);
}
