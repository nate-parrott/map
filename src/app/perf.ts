// The performance panel behind the zoom indicator: live numbers, and every quality knob.
// Choices are remembered in this browser.
import type { Quality } from '../engine/renderer.ts';

export type Settings = Quality & {
  /** device pixels per css pixel (0 = the screen's own, up to 3); lower it in motion when frames run long */
  resolution: number; auto: boolean;
  /** frames per second when nothing is being touched (0 = once a second) */
  idle: number;
};
type Frame = { t: number; gap: number; cpu: number; gpu: number | null; acting: boolean; text: () => string };
const KEY = 'clay-map-perf';
type Choice = { key: keyof Settings; label: string; options: [value: number | boolean, text: string][]; note?: string };
const onOff = (key: keyof Settings, label: string, note?: string): Choice => ({ key, label, options: [[true, 'On'], [false, 'Off']], note });
const GROUPS: [string, Choice[]][] = [
  ['Frame', [
    { key: 'resolution', label: 'Resolution', options: [[0, 'Screen'], [3, '3×'], [2, '2×'], [1.5, '1.5×'], [1.25, '1.25×'], [1, '1×'], [0.75, '0.75×']] },
    onOff('auto', 'Lower it in motion'),
    { key: 'idle', label: 'Idle frame rate', options: [[60, '60 fps'], [30, '30 fps'], [15, '15 fps'], [8, '8 fps'], [0, '1 fps']] },
    onOff('msaa', 'Smooth edges', 'reloads the page'),
  ]],
  ['Light', [
    { key: 'shadow', label: 'Shadow detail', options: [[4096, '4096'], [2048, '2048'], [1536, '1536'], [1024, '1024'], [512, '512'], [0, 'No shadows']] },
    { key: 'shadowSoft', label: 'Shadow softness', options: [[2, 'Soft'], [1, 'Fast']] },
    { key: 'shadeEvery', label: 'Idle shadows', options: [[1, 'Every frame'], [2, 'Every 2nd'], [4, 'Every 4th'], [15, 'Every 15th']] },
    onOff('occlusion', 'Contact shading'),
    onOff('grain', 'Clay texture'),
    onOff('mirror', 'Reflections on water'),
  ]],
  ['Objects', [
    { key: 'hold', label: 'Building and tree density', options: [[0, 'Full'], [0.25, 'A little less'], [0.5, 'Less'], [1, 'Sparse']] },
    { key: 'mesh', label: 'Model detail', options: [[4, 'Always fine'], [1.5, 'Finer'], [1, 'Normal'], [0.7, 'Coarser'], [0.1, 'Always coarse']] },
    onOff('detail', 'Roof and window detail'),
    onOff('trees', 'Trees and plants'),
    onOff('streets', 'Street names'),
  ]],
  ['Motion', [onOff('vehicles', 'Trains, buses, ferries'), onOff('wildlife', 'Sailboats, gulls, planes'), onOff('clouds', 'Clouds'), onOff('weather', 'Rain, snow and fog')]],
];

export class Perf {
  open = false;
  s: Settings;
  /** what was picked in the panel, now or on an earlier visit */
  private chosen: Partial<Settings> = {};
  private base: Settings;
  private presets: Record<string, Partial<Settings>>;
  private el = document.querySelector<HTMLElement>('#perf')!;
  private last = 0; private frames = 0; private cpu = 0; private active = 0; private slowest = 0;

  /** `easier`: 1 or 2 to ask less of the graphics chip than was chosen, for this visit only. */
  constructor(q: Quality, private native: number, private changed: () => void, easier = 0) {
    this.base = { ...q, resolution: 0, auto: true, idle: 30 };
    this.presets = {
      Fast: { ...this.base, resolution: 1, shadow: 1024, shadowSoft: 1, shadeEvery: 4, hold: 0.5, mesh: 0.7, detail: false, grain: false, mirror: false, idle: 15 },
      Balanced: { ...this.base, resolution: 1.5, shadow: Math.min(1536, q.shadow), shadowSoft: 1, shadeEvery: 4, mesh: 0.7 },
      Full: { ...this.base },
    };
    this.s = { ...this.base };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
      // only values the panel could have set
      for (const [, cs] of GROUPS) for (const c of cs) if (c.options.some(([v]) => v === saved[c.key])) (this.chosen[c.key] as unknown) = saved[c.key];
    } catch { /* private window or nothing saved */ }
    Object.assign(this.s, this.chosen);
    if (easier) {
      const less = this.presets[easier > 1 ? 'Fast' : 'Balanced'] as Settings, { s } = this;
      for (const k of ['shadow', 'mesh', 'idle'] as const) s[k] = Math.min(s[k], less[k]);
      for (const k of ['shadeEvery', 'hold'] as const) s[k] = Math.max(s[k], less[k]);
      for (const k of ['detail', 'grain', 'mirror'] as const) s[k] &&= less[k];
      s.shadowSoft = less.shadowSoft; s.resolution = Math.min(this.ratio, less.resolution);
    }
    this.build();
  }
  get ratio() { return this.s.resolution || Math.min(this.native, 3); }
  toggle(on = !this.open) {
    this.open = on;
    this.el.hidden = !on;
    document.querySelector('#debug')!.setAttribute('aria-expanded', String(on));
    this.last = this.frames = this.cpu = this.active = this.slowest = 0;
    if (on) this.paint();
  }
  private set(patch: Partial<Settings>) {
    const msaa = this.s.msaa;
    Object.assign(this.s, patch); Object.assign(this.chosen, patch);
    try { localStorage.setItem(KEY, JSON.stringify(this.chosen)); } catch { /* lasts for this visit */ }
    this.paint();
    if (this.s.msaa !== msaa) { location.reload(); return; }
    this.changed();
  }
  private build() {
    this.el.innerHTML = `<h3>Performance<button class="reset">Reset</button></h3>
      <div class="nums"><div><b data-n="fps">–</b><span data-n="what">fps</span></div><div><b data-n="cpu">–</b><span>CPU ms</span></div><div><b data-n="gpu">–</b><span>GPU ms</span></div></div><pre></pre>
      <div class="seg"><div>${Object.keys(this.presets).map((k) => `<button data-p="${k}">${k}</button>`).join('')}</div></div>`
      + GROUPS.map(([name, cs]) => `<h4>${name}</h4>${cs.map((c) => `<div class="row"><label for="pf-${c.key}">${c.label}${c.note ? ` <small>${c.note}</small>` : ''}</label>${
        typeof c.options[0][0] === 'boolean' ? `<label class="mark"><input type="checkbox" id="pf-${c.key}" data-k="${c.key}"><span></span></label>` : `<select id="pf-${c.key}" data-k="${c.key}">${c.options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`
      }</div>`).join('')}`).join('');
    this.el.onchange = (e) => { const t = e.target as HTMLInputElement | HTMLSelectElement, k = t.dataset.k as keyof Settings; if (k) this.set({ [k]: t instanceof HTMLInputElement ? t.checked : +t.value }); };
    this.el.onclick = (e) => { const t = e.target as HTMLElement; if (t.closest('.reset')) this.set(this.base); const p = t.closest<HTMLElement>('[data-p]'); if (p) this.set(this.presets[p.dataset.p!]); };
  }
  private paint() {
    this.el.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-k]').forEach((i) => { const v = this.s[i.dataset.k as keyof Settings]; if (i instanceof HTMLInputElement) i.checked = !!v; else i.value = String(v); });
    this.el.querySelectorAll<HTMLElement>('[data-p]').forEach((b) => { const p = this.presets[b.dataset.p!]; b.setAttribute('aria-pressed', String(Object.entries(p).every(([k, v]) => this.s[k as keyof Settings] === v))); });
  }
  /** Called once per drawn frame; refreshes the numbers twice a second. */
  frame(f: Frame) {
    if (!this.open) return;
    this.frames++; this.cpu += f.cpu; this.active += f.acting ? 1 : 0; this.slowest = Math.max(this.slowest, f.gap);
    if (!this.last) { this.last = f.t; this.frames = 0; this.cpu = 0; return; }
    const span = f.t - this.last;
    if (span < 500 || !this.frames) return;
    const n = (k: string, v: string) => { this.el.querySelector(`[data-n="${k}"]`)!.textContent = v; };
    n('fps', (this.frames * 1000 / span).toFixed(0));
    n('what', `fps, ${this.active > this.frames / 2 ? 'moving' : 'idle'}`);
    n('cpu', (this.cpu / this.frames).toFixed(1));
    n('gpu', f.gpu === null ? 'n/a' : f.gpu.toFixed(1));
    this.el.querySelector('pre')!.textContent = `${f.text()}\nslowest frame ${this.slowest.toFixed(0)} ms`;
    this.last = f.t; this.frames = this.cpu = this.active = this.slowest = 0;
  }
}

/** Pixels per css pixel: the full number at rest; in motion `brisk`, or fewer still, but only if that is what makes it smoother. */
export class Resolution {
  private moving: number;
  private gaps: number[] = [];
  /** how it ran before any pixels were given up */
  private before = 0;
  private settled = false;
  constructor(private full: number, private auto: boolean, private brisk = full) { this.moving = brisk; }
  /** Call for every frame; `gap`: ms since the one before, `moved`: the map did, in both. */
  next(gap: number, moved: boolean, still: number): number {
    if (moved && gap < 100) this.gaps.push(gap);
    if (this.auto && !this.settled && this.gaps.length >= 24) {
      const gap = this.gaps.sort((a, b) => a - b)[this.gaps.length >> 1];
      this.gaps = [];
      if (gap > 20) {
        this.before ||= gap;
        // (a screen shows whole refreshes, so a small step may not show: go all the way before judging)
        if (this.moving > 2) this.moving = 2;
        else if (this.moving > 1.5) this.moving = 1.5;
        else {
          this.settled = true;
          // No smoother with fewer pixels, so they aren't what is slow (Low Power Mode holds pages to 30 fps, for one).
          if (gap > this.before * 0.85) this.moving = this.brisk;
        }
      }
    }
    return still > 180 ? this.full : this.moving;
  }
}
