// The years going by while one map gives way to another: four wheels of digits, as on an old counter.
import type { Era } from '../shared/eras.ts';

const now = new Date().getFullYear(), ease = (t: number) => t * t * (3 - 2 * t);
export class Years {
  private el = document.createElement('div');
  private wheels: HTMLElement[];
  private title = document.createElement('p'); private bar = document.createElement('u');
  private from = now; private to = now; private year = now;
  /** ms: when waiting began (0: not waiting) */
  private since = 0; private timer = 0;
  /** `still`: the wheels don't turn, they only say where one is going */
  constructor(private still: boolean) {
    this.el.id = 'when'; this.el.hidden = true; this.el.setAttribute('aria-hidden', 'true');
    // (a 0 again after the 9, to roll on to)
    this.el.innerHTML = `<div>${`<span><i>${[...'01234567890'].map((d) => `<b>${d}</b>`).join('')}</i></span>`.repeat(4)}</div>`;
    this.el.append(this.title, this.bar);
    this.wheels = [...this.el.querySelectorAll('i')];
    document.body.append(this.el);
  }
  /** Puts the wheels on a flying tour's dashboard, where they always show the year one is in; null: back over the map. */
  dock(slot: HTMLElement | null, era: Era | null = null) {
    if (this.docked === !!slot) return;
    this.docked = !!slot;
    clearTimeout(this.timer);
    this.el.classList.toggle('docked', this.docked); this.el.classList.remove('there', 'gone', 'wait');
    (slot ?? document.body).append(this.el);
    if (slot && !this.since) { this.year = this.to = era?.year ?? now; this.write(); }
    this.el.hidden = !slot;
  }
  private docked = false;
  /** The year being fetched: the wheels start to turn, slower and slower the longer it takes. */
  set(from: Era | null, to: Era | null) {
    clearTimeout(this.timer);
    if (this.docked ? false : this.el.hidden || !this.since) this.year = from?.year ?? now;
    this.from = this.year; this.to = to?.year ?? now;
    this.title.textContent = `Loading ${to?.year ?? 'today'}…`; this.el.classList.remove('there', 'gone'); this.el.classList.add('wait');
    if (this.still) this.year = this.to;
    this.write(); this.el.hidden = false;
    this.since = performance.now();
    if (!this.still) this.wait();
  }
  private wait = () => {
    if (!this.since) return;
    const s = (performance.now() - this.since) / 1000;
    this.year = this.from + (this.to - this.from) * 0.22 * (1 - 1 / (1 + s * s * 0.25));
    this.write();
    requestAnimationFrame(this.wait);
  };
  /** `part`: how far along the change is, 0..1 */
  at(part: number) {
    if (this.since) { this.since = 0; this.from = this.year; this.el.classList.remove('wait'); }
    this.year = this.from + (this.to - this.from) * ease(Math.min(1, part / 0.86));
    this.write();
  }
  /** There; `then` once the wheels are out of the way. */
  land(era: Era | null, city: string, then?: () => void) {
    this.since = 0;
    this.title.textContent = era?.title ?? `${city} today`;
    this.el.classList.remove('wait'); this.el.classList.add('there');
    this.leave(then ? 1100 : 1500, then);
  }
  /** No change after all. */
  stay() { if (this.since) { this.since = 0; this.leave(0); } }
  private leave(after: number, then?: () => void) {
    clearTimeout(this.timer);
    if (this.docked) { this.el.classList.remove('there', 'wait'); if (then) this.timer = window.setTimeout(then, after); return; }
    this.timer = window.setTimeout(() => { this.el.classList.add('gone'); then?.(); this.timer = window.setTimeout(() => { this.el.hidden = true; }, 350); }, after);
  }
  /** Each wheel moves on as the one after it goes from 9 to 0; the last runs with the years. */
  private write() {
    let turn = this.year;
    for (let i = 3; i >= 0; i--) {
      const d = ((turn % 10) + 10) % 10;
      this.wheels[i].style.translate = `0 ${(-d / 11) * 100}%`;
      turn = Math.floor(turn / 10) + Math.max(0, d - 9);
    }
  }
}
