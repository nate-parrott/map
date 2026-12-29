import type { Camera } from '../engine/camera.ts';
import { clamp } from '../engine/math.ts';

/** px from the right edge, and px of drag there per zoom level */
const EDGE = 20, EDGE_ZOOM = 100;

/**
 * Direct-manipulation gestures. Everything is anchored: the ground point under a
 * finger or cursor stays under it. Two fingers pan, pinching zooms, dragging pans; a
 * notched mouse wheel zooms. Dragging up or down along the right edge zooms too, for a
 * thumb. The view keeps facing north unless `turning`. Taps are reported, never acted on here.
 */
export class Input {
  private pointers = new Map<number, { x: number; y: number }>();
  private grab: [number, number] | null = null;
  private targetZoom: number | null = null;
  private zoomAt = { x: 0, y: 0 };
  private vel = { x: 0, y: 0, z: 0 };
  private trail: { t: number; x: number; y: number }[] = [];
  private fling = false;
  private pinch: { dist: number; angle: number; zoom: number; bearing: number; rotating: boolean; m: [number, number] } | null = null;
  private orbit: { x: number; y: number; bearing: number; tilt: number } | null = null;
  private lastTap = { t: 0, x: 0, y: 0 };
  private tapZoom: { y: number; zoom: number; x0: number; y0: number; moved: boolean } | null = null;

  private pressed = { t: 0, x: 0, y: 0, moved: false, button: 0 };
  private flight: { x: number; y: number; z: number; x0: number; y0: number; z0: number; t: number; ms: number; arc?: (e: number) => [x: number, y: number, zoom: number]; b0?: number; tilt0?: number } | null = null;
  private gesture: { zoom: number; bearing: number; rotating: boolean } | null = null;
  /** Two fingers may twist the map, and a right-drag may orbit it. */
  turning = false;
  /** a drag that began on the right edge: where, and undecided until it has gone up or down rather than across */
  private edge: { y: number; zoom: number; zooming: boolean } | null = null;
  /** Is this on the stripe that shows the edge can be dragged? A thumb gets more room there. */
  strip: (x: number, y: number) => boolean = () => false;
  /** A finger is on the edge, with the zoom this far between the least (0) and the most (1); null once it has let go or turned to panning. */
  onEdge: (part: number | null) => void = () => {};
  onTap: (x: number, y: number) => void = () => {};
  onDoubleTap: () => void = () => {};
  /** a tour's flight comes in slowly while the place it goes to is still loading */
  patient = false; private pace = 1;
  /** a hand, or a key, is on the map */
  onTouch: (() => void) | null = null;
  /** asked before the left (-1) and right (1) arrows move the map */
  onArrow: ((way: number) => boolean) | null = null;
  onHover: (x: number, y: number, type: string) => void = () => {};

  constructor(private el: HTMLElement, private cam: Camera, private dirty: () => void) {
    el.addEventListener('pointerdown', this.down);
    el.addEventListener('pointermove', this.move);
    el.addEventListener('pointerup', this.up);
    el.addEventListener('pointercancel', this.up);
    el.addEventListener('wheel', this.wheel, { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('dblclick', (e) => { this.onDoubleTap(); if ((e as PointerEvent).pointerType !== 'touch') this.zoomTo(this.cam.zoom + (e.shiftKey ? -1 : 1), e.clientX, e.clientY); });
    // WebKit reports trackpad pinches as gesture events (on touch screens, pointers already cover it)
    el.addEventListener('gesturestart', (e) => { e.preventDefault(); if (!this.pointers.size) { this.stop(); this.onTouch?.(); this.gesture = { zoom: this.cam.zoom, bearing: this.cam.bearing, rotating: false }; } });
    el.addEventListener('gesturechange', (e) => {
      e.preventDefault();
      const g = this.gesture, ev = e as Event & { scale: number; rotation: number; clientX: number; clientY: number };
      if (!g) return;
      const m = this.cam.toMercator(ev.clientX, ev.clientY);
      this.cam.zoom = clamp(g.zoom + Math.log2(ev.scale), this.cam.minZoom, this.cam.maxZoom);
      if (this.turning && Math.abs(ev.rotation) > 10) g.rotating = true;
      if (g.rotating) this.cam.bearing = g.bearing - ev.rotation;
      this.cam.anchor(m, ev.clientX, ev.clientY);
      this.dirty();
    });
    el.addEventListener('gestureend', (e) => { e.preventDefault(); this.gesture = null; });
    addEventListener('keydown', this.key);
  }
  zoomTo(z: number, x: number, y: number) {
    this.targetZoom = clamp(z, this.cam.minZoom, this.cam.maxZoom);
    this.zoomAt = { x, y };
    this.dirty();
  }
  /** Glides to a place (card links, search results). */
  flyTo(x: number, y: number, z: number) {
    this.stop();
    const c = this.cam, far = Math.hypot(x - c.x, y - c.y) * c.worldSize;
    this.flight = { x, y, z: clamp(z, c.minZoom, c.maxZoom), x0: c.x, y0: c.y, z0: c.zoom, t: 0, ms: 380 + Math.min(700, far * 0.35 + Math.abs(z - c.zoom) * 110) };
    this.dirty();
  }
  /** The long way to a place, for a tour: up and back, so far that the ground passes at an even pace (van Wijk and Nuij, 2003). */
  glide(x: number, y: number, z: number) {
    this.stop();
    const c = this.cam, size = Math.hypot(c.width, c.height) / Math.SQRT2 / (c.worldSize / 2 ** c.zoom), RHO = 1.3, r2 = RHO * RHO;
    z = clamp(z, c.minZoom, c.maxZoom);
    const x0 = c.x, y0 = c.y, w0 = size / 2 ** c.zoom, w1 = size / 2 ** z, far = Math.hypot(x - x0, y - y0);
    let S: number, at: (s: number) => [gone: number, w: number];
    if (far < w0 * 0.01) { S = Math.abs(Math.log(w1 / w0)) / RHO; at = (s) => [S ? s / S : 1, w0 * Math.exp(Math.sign(w1 - w0) * RHO * s)]; }
    else {
      const b = (w: number, sign: number) => (w1 * w1 - w0 * w0 + sign * r2 * r2 * far * far) / (2 * w * r2 * far), r = (v: number) => Math.log(-v + Math.sqrt(v * v + 1)), a0 = r(b(w0, 1)), a1 = r(b(w1, -1));
      S = (a1 - a0) / RHO;
      at = (s) => [(w0 * (Math.cosh(a0) * Math.tanh(RHO * s + a0) - Math.sinh(a0))) / r2 / far, (w0 * Math.cosh(a0)) / Math.cosh(RHO * s + a0)];
    }
    this.flight = { x, y, z, x0, y0, z0: c.zoom, t: 0, ms: clamp(700 + S * 430, 900, 4800), b0: c.bearing, tilt0: c.tilt, arc: (e) => { const [k, w] = at(e * S); return [x0 + (x - x0) * k, y0 + (y - y0) * k, Math.max(c.minZoom, Math.log2(size / w))]; } };
    this.dirty();
  }
  get flying() { return this.flight !== null; }
  private stop() { this.fling = false; this.targetZoom = null; this.flight = null; }

  private down = (e: PointerEvent) => {
    this.el.setPointerCapture(e.pointerId);
    this.stop(); this.onTouch?.();
    this.pressed = { t: performance.now(), x: e.clientX, y: e.clientY, moved: this.pointers.size > 0, button: e.button };
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) {
      if (this.turning && (e.button === 2 || e.ctrlKey || (e.button === 0 && e.altKey))) { this.orbit = { x: e.clientX, y: e.clientY, bearing: this.cam.bearing, tilt: this.cam.tilt }; return; }
      const now = performance.now();
      this.edge = e.button === 0 && (e.clientX >= this.cam.width - EDGE || (e.pointerType === 'touch' && this.strip(e.clientX, e.clientY))) ? { y: e.clientY, zoom: this.cam.zoom, zooming: false } : null;
      if (this.edge) this.onEdge(this.zoomed);
      if (e.pointerType === 'touch' && now - this.lastTap.t < 300 && Math.hypot(e.clientX - this.lastTap.x, e.clientY - this.lastTap.y) < 40)
        this.tapZoom = { y: e.clientY, zoom: this.cam.zoom, x0: e.clientX, y0: e.clientY, moved: false };
      this.grab = this.cam.toMercator(e.clientX, e.clientY);
      this.trail = [{ t: now, x: e.clientX, y: e.clientY }];
    } else if (this.pointers.size === 2) { this.tapZoom = null; this.leaveEdge(); this.startPinch(); }
  };
  private get zoomed() { return (this.cam.zoom - this.cam.minZoom) / (this.cam.maxZoom - this.cam.minZoom); }
  private leaveEdge() { if (this.edge) { this.edge = null; this.onEdge(null); } }
  private two() { const [a, b] = [...this.pointers.values()]; return { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, dist: Math.hypot(a.x - b.x, a.y - b.y), angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI }; }
  private startPinch() {
    const t = this.two();
    this.pinch = { dist: t.dist, angle: t.angle, zoom: this.cam.zoom, bearing: this.cam.bearing, rotating: false, m: this.cam.toMercator(t.cx, t.cy) };
    this.trail = [];
  }
  private move = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId);
    if (!p) { this.onHover(e.clientX, e.clientY, e.pointerType); return; }
    if (Math.hypot(e.clientX - this.pressed.x, e.clientY - this.pressed.y) > (e.pointerType === 'touch' ? 9 : 4)) this.pressed.moved = true;
    p.x = e.clientX; p.y = e.clientY;
    const cam = this.cam;
    if (this.orbit) {
      cam.bearing = this.orbit.bearing + (e.clientX - this.orbit.x) * 0.35;
      cam.tilt = clamp(this.orbit.tilt + (this.orbit.y - e.clientY) * 0.2, -40, 20);
    } else if (this.pinch && this.pointers.size >= 2) {
      const t = this.two(), g = this.pinch;
      let da = ((t.angle - g.angle + 540) % 360) - 180;
      if (this.turning && !g.rotating && Math.abs(da) > 12) { g.rotating = true; g.angle += Math.sign(da) * 12; da -= Math.sign(da) * 12; }
      cam.zoom = clamp(g.zoom + Math.log2(t.dist / g.dist), cam.minZoom, cam.maxZoom);
      if (g.rotating) cam.bearing = g.bearing - da;
      cam.anchor(g.m, t.cx, t.cy);
    } else if (this.edge?.zooming || (this.edge && this.pressed.moved && Math.abs(e.clientY - this.edge.y) > Math.abs(e.clientX - this.pressed.x))) {
      const z = this.edge;
      // (from where it got going, so nothing jumps)
      if (!z.zooming) { z.zooming = true; z.y = e.clientY; this.tapZoom = null; }
      cam.zoom = clamp(z.zoom + (z.y - e.clientY) / EDGE_ZOOM, cam.minZoom, cam.maxZoom);
      this.onEdge(this.zoomed);
    } else if (this.tapZoom) {
      const z = this.tapZoom;
      if (Math.abs(e.clientY - z.y) > 6) z.moved = true;
      if (z.moved) cam.zoomAt(z.zoom + (e.clientY - z.y) / 110, z.x0, z.y0);
    } else if (this.grab && this.pressed.moved) {
      this.leaveEdge();
      cam.anchor(this.grab, e.clientX, e.clientY);
      const now = performance.now();
      this.trail.push({ t: now, x: e.clientX, y: e.clientY });
      while (this.trail.length > 2 && now - this.trail[0].t > 90) this.trail.shift();
    }
    this.dirty();
  };
  private up = (e: PointerEvent) => {
    if (!this.pointers.delete(e.pointerId)) return;
    this.orbit = null;
    const tap = e.type === 'pointerup' && !this.pressed.moved && !this.pointers.size && this.pressed.button === 0 && performance.now() - this.pressed.t < 450;
    if (this.pinch) {
      this.pinch = null;
      if (this.pointers.size === 1) { const [p] = [...this.pointers.values()]; this.grab = this.cam.toMercator(p.x, p.y); this.trail = []; }
      else this.grab = null;
      return;
    }
    if (this.tapZoom) {
      this.leaveEdge();
      this.onDoubleTap();
      if (!this.tapZoom.moved) this.zoomTo(this.cam.zoom + 1, e.clientX, e.clientY);
      this.tapZoom = null; this.grab = null; this.lastTap.t = 0;
      return;
    }
    if (this.edge?.zooming) { this.leaveEdge(); this.grab = null; this.lastTap.t = 0; return; }
    this.leaveEdge();
    const now = performance.now(), a = this.trail[0], b = this.trail[this.trail.length - 1];
    if (this.grab && a && b && now - b.t < 50 && b.t - a.t > 12) {
      this.vel.x = (b.x - a.x) / (b.t - a.t); this.vel.y = (b.y - a.y) / (b.t - a.t);
      this.fling = Math.hypot(this.vel.x, this.vel.y) > 0.12;
      if (this.fling) this.dirty();
    }
    if (a && b && Math.hypot(b.x - a.x, b.y - a.y) < 8) this.lastTap = { t: now, x: e.clientX, y: e.clientY };
    this.grab = null;
    if (tap) this.onTap(e.clientX, e.clientY);
  };
  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    this.fling = false;
    this.flight = null; this.onTouch?.();
    const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1;
    if (e.ctrlKey) {
      // trackpad pinch: direct, no easing
      this.targetZoom = null;
      this.cam.zoomAt(this.cam.zoom - clamp(e.deltaY * unit, -60, 60) * 0.0125, e.clientX, e.clientY);
      this.dirty();
    } else if (notched(e)) {
      this.zoomTo((this.targetZoom ?? this.cam.zoom) - clamp(e.deltaY * unit, -240, 240) * 0.0032, e.clientX, e.clientY);
    } else {
      this.targetZoom = null;
      const m = this.cam.toMercator(e.clientX, e.clientY);
      this.cam.anchor(m, e.clientX - e.deltaX * unit, e.clientY - e.deltaY * unit);
      this.dirty();
    }
  };
  private key = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest?.('input, textarea')) return;
    const { cam } = this, cx = cam.width / 2, cy = cam.height / 2, pan = (x: number, y: number) => { this.onTouch?.(); cam.anchor(cam.toMercator(cx, cy), cx - x, cy - y); this.dirty(); };
    if ('+=-'.includes(e.key)) this.onTouch?.();
    if (e.key === '+' || e.key === '=') this.zoomTo((this.targetZoom ?? cam.zoom) + 0.5, cx, cy);
    else if (e.key === '-') this.zoomTo((this.targetZoom ?? cam.zoom) - 0.5, cx, cy);
    else if ((e.key === 'ArrowLeft' && this.onArrow?.(-1)) || (e.key === 'ArrowRight' && this.onArrow?.(1))) return;
    else if (e.key === 'ArrowLeft') pan(-90, 0); else if (e.key === 'ArrowRight') pan(90, 0);
    else if (e.key === 'ArrowUp') pan(0, -90); else if (e.key === 'ArrowDown') pan(0, 90);
    else if (e.key === 'n') { cam.bearing = 0; cam.tilt = 0; this.dirty(); }
  };
  /** Advances easing; returns true while more frames are needed. */
  step(dt: number): boolean {
    const cam = this.cam;
    let busy = false;
    if (this.flight) {
      const f = this.flight;
      this.pace += ((f.arc && this.patient && f.t > 0.4 ? 0.3 : 1) - this.pace) * Math.min(1, dt / 180);
      f.t = Math.min(1, f.t + (dt / f.ms) * this.pace);
      if (f.arc && f.t < 1) {
        const e = f.t * f.t * (3 - 2 * f.t);
        [cam.x, cam.y, cam.zoom] = f.arc(e);
        cam.bearing = f.b0! * (1 - e); cam.tilt = f.tilt0! * (1 - e);
      } else {
        const e = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2;
        cam.zoom = f.z0 + (f.z - f.z0) * e; cam.x = f.x0 + (f.x - f.x0) * e; cam.y = f.y0 + (f.y - f.y0) * e;
        if (f.arc) cam.bearing = cam.tilt = 0;
      }
      cam.clampCenter();
      if (f.t >= 1) this.flight = null; else busy = true;
    }
    if (this.targetZoom !== null) {
      const d = this.targetZoom - cam.zoom, k = 1 - Math.exp(-dt / 55);
      if (Math.abs(d) < 0.0015) { cam.zoomAt(this.targetZoom, this.zoomAt.x, this.zoomAt.y); this.targetZoom = null; }
      else { cam.zoomAt(cam.zoom + d * k, this.zoomAt.x, this.zoomAt.y); busy = true; }
    }
    if (this.fling) {
      const cx = cam.width / 2, cy = cam.height / 2;
      cam.anchor(cam.toMercator(cx, cy), cx + this.vel.x * dt, cy + this.vel.y * dt);
      const decay = Math.exp(-dt / 280);
      this.vel.x *= decay; this.vel.y *= decay;
      this.fling = Math.hypot(this.vel.x, this.vel.y) > 0.02;
      busy ||= this.fling;
    }
    return busy;
  }
}

/** Mouse wheels move in notches; trackpads stream fine-grained deltas. */
function notched(e: WheelEvent) {
  if (e.deltaMode !== 0) return true;
  const w = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
  if (e.deltaX !== 0 || w === undefined || w === 0) return false;
  return Math.abs(w) % 120 === 0 && Math.abs(w + e.deltaY * 3) > 1;
}
