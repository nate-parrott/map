import type { Input } from './input.ts';

/** px a thumb may miss the stripe by: to its left, and past its ends */
const REACH = 22, PAST = 24;

/** On a touch screen, the groove down the right edge that shows a thumb can zoom there. It takes no touches: Input asks where it is. */
export function stripe(input: Input) {
  const el = document.querySelector<HTMLElement>('#stripe')!;
  if (!matchMedia('(pointer: coarse)').matches) return;
  el.hidden = false;
  input.strip = (x, y) => { const b = el.getBoundingClientRect(); return x > b.left - REACH && y > b.top - PAST && y < b.bottom + PAST; };
  input.onEdge = (part) => {
    el.toggleAttribute('data-held', part !== null);
    if (part !== null) el.style.setProperty('--at', part.toFixed(4));
  };
}
