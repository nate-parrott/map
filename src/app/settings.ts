// The settings panel: how the map is held and seen, and how the lettering looks. Choices are remembered in this browser.
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import '@fontsource-variable/figtree';
import '@fontsource-variable/bricolage-grotesque';
import { setLettering } from './text.ts';

type Type = { face: string; /** percent */ size: number; /** added to every weight */ weight: number; /** hundredths of an em */ spacing: number; /** map labels: use the same face; size in percent */ onMap: boolean; mapSize: number };
const DEFAULTS: Type = { face: 'Quicksand', size: 100, weight: 0, spacing: 0, onMap: true, mapSize: 100 };
const FACES: Record<string, string> = {
  Quicksand: '"Quicksand Variable", ui-rounded, system-ui, sans-serif',
  Fredoka: '"Fredoka Variable", ui-rounded, system-ui, sans-serif',
  Nunito: '"Nunito Variable", ui-rounded, system-ui, sans-serif',
  Figtree: '"Figtree Variable", system-ui, sans-serif',
  Bricolage: '"Bricolage Grotesque Variable", system-ui, sans-serif',
  System: 'system-ui, sans-serif',
  Rounded: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
  Serif: 'ui-serif, "New York", Georgia, serif',
};
/** Quicksand is drawn thinner than the rest, so every weight asked for is this much more, on the page (style.css has the same in --dw) and on the map; and it ends at 700. */
const LIFT: Record<string, { page: number; map: number; most: number }> = { Quicksand: { page: 100, map: 180, most: 700 } };
/** `turning`: two fingers twist the map, a right-drag orbits it. `miniature`: close in, only the middle is in focus, as on a photo of a model. */
export type View = { /** the buildings nobody is in and that have no name */ buildings: boolean; turning: boolean; miniature: boolean; /** what is gone stands see-through on today's map */ ghosts: boolean };
const VIEW: View = { buildings: true, turning: false, miniature: true, ghosts: true };
/** Kept with the lettering. Before 2 the face was saved with anything one touched, chosen or not. */
const EDITION = 2;
const KEY = 'clay-map-type', VIEW_KEY = 'clay-map-view-2'; // (the first one kept the blur off for whoever had touched any switch)
type Slider = { key: 'size' | 'weight' | 'spacing' | 'mapSize'; label: string; min: number; max: number; step: number; show: (v: number) => string };
const signed = (v: number) => (v > 0 ? `+${v}` : String(v));
const UI_SLIDERS: Slider[] = [
  { key: 'size', label: 'Size', min: 80, max: 140, step: 5, show: (v) => `${v}%` },
  { key: 'weight', label: 'Weight', min: -200, max: 100, step: 20, show: signed },
  { key: 'spacing', label: 'Spacing', min: -4, max: 8, step: 1, show: signed },
];
const MAP_SLIDERS: Slider[] = [{ key: 'mapSize', label: 'Size', min: 70, max: 150, step: 5, show: (v) => `${v}%` }];

export class Settings {
  private t: Type = { ...DEFAULTS };
  readonly view: View = { ...VIEW };
  private el = document.querySelector<HTMLElement>('#settings')!;

  /** `relabel`: the map's lettering has to be drawn again. */
  constructor(private relabel: () => void, private onView: (v: View) => void) {
    try {
      const view = JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}');
      for (const k of Object.keys(VIEW) as (keyof View)[]) if (typeof view[k] === 'boolean') this.view[k] = view[k];
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
      if (saved.face in FACES && (saved.v >= EDITION || saved.face !== 'Fredoka')) this.t.face = saved.face;
      if (typeof saved.onMap === 'boolean') this.t.onMap = saved.onMap;
      for (const s of [...UI_SLIDERS, ...MAP_SLIDERS]) if (saved[s.key] >= s.min && saved[s.key] <= s.max) this.t[s.key] = saved[s.key];
    } catch { /* private window or nothing saved */ }
    const slider = (s: Slider) => `<div class="row"><label for="ty-${s.key}">${s.label}</label><input type="range" id="ty-${s.key}" data-k="${s.key}" min="${s.min}" max="${s.max}" step="${s.step}"><output></output></div>`;
    const mark = (k: keyof View, label: string) => `<div class="row"><label for="vw-${k}">${label}</label><label class="mark"><input type="checkbox" id="vw-${k}" data-v="${k}"><span></span></label></div>`;
    this.el.innerHTML = `<div data-page="view"><h3>Settings<button class="reset">Reset</button></h3>${mark('buildings', 'Everyday buildings')}${mark('ghosts', 'Ghosts of what stood here')}${mark('turning', 'Turn and tilt the map')}
      <button class="more" data-to="look">Fonts and look<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5L8 6l-3.5 3.5"/></svg></button></div>
      <div data-page="look" hidden><h3><button class="back" data-to="view" aria-label="Back to settings"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5L4 6l3.5 3.5"/></svg></button>Fonts and look<button class="reset">Reset</button></h3>${mark('miniature', 'Miniature blur up close')}<h4>Font</h4><div class="faces">${Object.entries(FACES).map(([k, f]) => `<button data-face="${k}" style="font-family:${f.replace(/"/g, "'")}">${k}</button>`).join('')}</div>${UI_SLIDERS.map(slider).join('')}
      <h4>Map labels</h4><div class="row"><label for="ty-onMap">Same font as the rest</label><label class="mark"><input type="checkbox" id="ty-onMap"><span></span></label></div>${MAP_SLIDERS.map(slider).join('')}</div>`;
    this.el.oninput = (e) => { const i = e.target as HTMLInputElement, k = i.dataset.k as Slider['key'], v = i.dataset.v as keyof View; if (v) this.see({ [v]: i.checked }); else if (k) this.set({ [k]: +i.value }); else if (i.id === 'ty-onMap') this.set({ onMap: i.checked }); };
    this.el.onclick = (e) => { const t = e.target as HTMLElement, face = t.closest<HTMLElement>('[data-face]'); if (face) this.set({ face: face.dataset.face! }); const to = t.closest<HTMLElement>('[data-to]'); if (to) this.turn(to.dataset.to!, true); if (t.closest('.reset')) { this.set(DEFAULTS); this.see(VIEW); } };
    // (it always opens at its front page)
    document.querySelector('#setbtn')!.addEventListener('click', () => this.turn('view'));
    this.paint();
    onView(this.view);
  }
  /** Shows one of its two pages. `follow`: keyboard focus goes along. */
  private turn(page: string, follow = false) {
    for (const p of this.el.querySelectorAll<HTMLElement>('[data-page]')) p.hidden = p.dataset.page !== page;
    this.el.scrollTop = 0;
    if (follow) this.el.querySelector<HTMLElement>(page === 'look' ? '.back' : '.more')!.focus({ preventScroll: true });
  }
  private set(patch: Partial<Type>) {
    Object.assign(this.t, patch);
    try { localStorage.setItem(KEY, JSON.stringify({ ...this.t, v: EDITION })); } catch { /* lasts for this visit */ }
    this.paint();
    void this.apply();
  }
  private see(patch: Partial<View>) {
    Object.assign(this.view, patch);
    try { localStorage.setItem(VIEW_KEY, JSON.stringify(this.view)); } catch { /* lasts for this visit */ }
    this.paint();
    this.onView(this.view);
  }
  private paint() {
    const t = this.t;
    this.el.querySelectorAll<HTMLElement>('[data-face]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.face === t.face)));
    for (const s of [...UI_SLIDERS, ...MAP_SLIDERS]) { const i = this.el.querySelector<HTMLInputElement>(`#ty-${s.key}`)!; i.value = String(t[s.key]); i.nextElementSibling!.textContent = s.show(t[s.key]); }
    this.el.querySelectorAll<HTMLInputElement>('[data-v]').forEach((i) => { i.checked = this.view[i.dataset.v as keyof View]; });
    this.el.querySelector<HTMLInputElement>('#ty-onMap')!.checked = t.onMap;
  }
  async apply() {
    const t = this.t, css = document.documentElement.style;
    css.setProperty('--font', FACES[t.face]);
    css.setProperty('--fs', String(t.size / 100));
    css.setProperty('--dw', String(t.weight + (LIFT[t.face]?.page ?? 0)));
    css.setProperty('--track', `${t.spacing / 100}em`);
    const own = t.onMap ? t.face : DEFAULTS.face, face = FACES[own], heavier = (t.onMap ? t.weight : 0) + (LIFT[own]?.map ?? 0);
    // canvas lettering can't wait for a font the way the page does
    await Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 16px ${face}`))).catch(() => {});
    setLettering(face, t.mapSize / 100, heavier, LIFT[own]?.most);
    this.relabel();
  }
}
