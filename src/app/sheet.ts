// The floating card. Its header stays put and is the handle: with a mouse it carries the card
// around the window; on a phone it pulls the card taller, shorter or away.
const phone = () => innerWidth <= 640;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export class Sheet {
  onDismiss: () => void = () => {};
  /** where it was dragged to (desktop); null = home corner */
  private at: { x: number; y: number } | null = null;
  /** height of the scrolling part on a phone, px */
  private room: number | null = null;
  private drag: { id: number; px: number; py: number; x: number; y: number; room: number; natural: number; lastY: number; lastT: number; v: number } | null = null;

  constructor(readonly el: HTMLElement) {
    el.addEventListener('pointerdown', this.down);
    el.addEventListener('pointermove', this.move);
    el.addEventListener('pointerup', this.up);
    el.addEventListener('pointercancel', this.up);
    addEventListener('resize', () => this.place());
  }
  get open() { return !this.el.hidden; }
  hide() { this.el.hidden = true; }
  /** Layout box, ignoring any animation in flight. */
  box() { const e = this.el; return { left: e.offsetLeft, top: e.offsetTop, right: e.offsetLeft + e.offsetWidth, bottom: e.offsetTop + e.offsetHeight, width: e.offsetWidth }; }

  show(header: string, body: string, from: [number, number] | null) {
    const fresh = !this.open;
    this.el.innerHTML = `<header>${header}</header><div class="body">${body}</div>`;
    this.el.hidden = false;
    this.place();
    this.pop(fresh, from);
  }
  /** Springs out of whatever was tapped; a card that is already open only gives a nod. */
  private pop(fresh: boolean, from: [number, number] | null) {
    if (calm.matches) return;
    const b = this.box(), ox = from ? clamp(from[0] - b.left, -60, b.width + 60) : b.width / 2, oy = from ? clamp(from[1] - b.top, -60, b.bottom - b.top + 60) : b.bottom - b.top;
    this.el.style.transformOrigin = `${ox}px ${oy}px`;
    this.el.getAnimations().forEach((a) => a.cancel());
    if (!fresh) { this.el.animate([{ transform: 'scale(.975)' }, { transform: 'scale(1.006)', offset: 0.55 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); return; }
    this.el.animate([
      { transform: 'scale(.62)', opacity: 0 },
      { opacity: 1, offset: 0.3 },
      { transform: 'scale(1.035)', offset: 0.55 },
      { transform: 'scale(.992)', offset: 0.78 },
      { transform: 'none', opacity: 1 },
    ], { duration: 420, easing: 'cubic-bezier(.25,.8,.4,1)' });
  }
  private place() {
    const s = this.el.style;
    if (phone() || !this.at) {
      s.left = s.top = s.bottom = s.right = s.maxHeight = '';
      const max = innerHeight * 0.78;
      this.el.classList.toggle('shut', phone() && this.room === 0);
      s.setProperty('--room', this.room === null ? '' : `${clamp(this.room, 0, max)}px`);
      return;
    }
    s.right = 'auto';
    const w = this.el.offsetWidth;
    this.at.x = clamp(this.at.x, 8 - w * 0.5, innerWidth - w * 0.5);
    this.at.y = clamp(this.at.y, 8, Math.max(8, innerHeight - 70));
    s.left = `${this.at.x}px`; s.top = `${this.at.y}px`; s.bottom = 'auto';
    s.maxHeight = `${Math.min(560, Math.max(180, innerHeight - this.at.y - 12))}px`;
  }
  private down = (e: PointerEvent) => {
    const t = e.target as HTMLElement;
    if (e.button !== 0 || !t.closest('header') || t.closest('button, label, a')) return;
    e.preventDefault();
    this.el.setPointerCapture(e.pointerId);
    const b = this.box(), body = this.el.querySelector<HTMLElement>('.body')!;
    this.drag = { id: e.pointerId, px: e.clientX, py: e.clientY, x: b.left, y: b.top, room: body.offsetHeight, natural: body.scrollHeight, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
    this.el.getAnimations().forEach((a) => a.finish());
    this.el.classList.add('dragging');
  };
  private move = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    if (phone()) {
      const want = d.room - (e.clientY - d.py), dt = Math.max(1, e.timeStamp - d.lastT);
      d.v = d.v * 0.6 + ((e.clientY - d.lastY) / dt) * 0.4; d.lastY = e.clientY; d.lastT = e.timeStamp;
      const body = this.el.querySelector<HTMLElement>('.body')!;
      body.style.height = `${clamp(want, 0, Math.min(d.natural, innerHeight * 0.78))}px`;
      body.style.maxHeight = 'none';
      body.style.padding = '2px 18px 0';
      // past the bottom the whole card follows the finger
      this.el.style.transform = want < 0 ? `translateY(${-want}px)` : '';
    } else {
      this.at = { x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py };
      this.place();
    }
  };
  private up = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    this.el.classList.remove('dragging');
    if (!phone() || (Math.abs(e.clientY - d.py) < 4 && Math.abs(d.v) < 0.05)) return;
    const body = this.el.querySelector<HTMLElement>('.body')!, want = d.room - (e.clientY - d.py), from = body.offsetHeight, H = innerHeight;
    const aim = want - d.v * 160; // where the flick is heading
    body.style.height = body.style.maxHeight = body.style.padding = ''; this.el.style.transform = '';
    if (aim < -70 || (want < 40 && d.v > 0.5)) { this.onDismiss(); return; }
    const stops = [0, Math.min(d.natural, H * 0.34), Math.min(d.natural, H * 0.78)];
    this.room = stops.reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a));
    this.place();
    const to = body.offsetHeight;
    if (!calm.matches && from !== to) body.animate([{ height: `${from}px`, maxHeight: 'none' }, { height: `${to}px`, maxHeight: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.9,.3,1)' });
  };
}
