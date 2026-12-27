// Fetches the models that aren't baked, and what is on in town, once the first view is up (or sooner, for whoever asks).
import { Extras } from '../engine/extras.ts';
import type { Renderer } from '../engine/renderer.ts';
import { fetchGzip } from '../engine/tiles.ts';
import type { Device } from '../gfx/device.ts';
import { nyTime } from '../shared/events.ts';
import type { ExtraSet } from '../shared/format.ts';

export class Extra {
  private set: Extras | null = null;
  private asked: Promise<void> | null = null;
  private clock: () => number;
  /** `day`: 2027-02-07 or 2026-12-31T23:30, to see the map as of then */
  constructor(private device: Device, private url: string, day: string | null, private then: () => void) {
    const from = nyTime(day ?? ''), ahead = Number.isNaN(from) ? 0 : from - Date.now() / 1000;
    this.clock = () => Date.now() / 1000 + ahead;
  }
  /** Gives a map the models, if they are here; whatever year it is of. */
  lend(r: Renderer) { if (this.set) r.adopt(this.set, this.clock); }
  fetch() {
    return (this.asked ??= (async () => {
      const file = await fetchGzip(this.url), length = new DataView(file).getUint32(0, true), set: ExtraSet = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, length)));
      this.set = new Extras(this.device, set, file, Math.ceil((4 + length) / 4) * 4);
      this.then();
    })().catch((e) => { console.warn('nothing on', e); setTimeout(() => { this.asked = null; }, 30_000); }));
  }
}
