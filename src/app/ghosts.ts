// Fetches what is gone, once somebody comes near enough to see it.
import { Ghosts, GHOSTS_FROM } from '../engine/ghosts.ts';
import type { Renderer } from '../engine/renderer.ts';
import { fetchGzip } from '../engine/tiles.ts';
import type { Device } from '../gfx/device.ts';
import type { GhostSet } from '../shared/format.ts';

export class Haunt {
  private set: Ghosts | null = null;
  private asked = false;
  constructor(private device: Device, private base: string, private then: () => void) {}
  /** Called every frame with the map of today. */
  look(r: Renderer, zoom: number) {
    if (this.set) { r.haunt(this.set); return; }
    if (zoom >= GHOSTS_FROM - 0.4) this.fetch();
  }
  /** Also for a search, which should find them from anywhere. */
  fetch() {
    if (this.asked) return;
    this.asked = true;
    void (async () => {
      const set: GhostSet = await (await fetch(`${this.base}.json`)).json();
      this.set = new Ghosts(this.device, set, await fetchGzip(`${this.base}.bin?v=${set.version}`));
      this.then();
    })().catch((e) => console.warn('no ghosts', e));
  }
}
