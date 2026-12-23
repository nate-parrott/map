// Fetches what is gone, once somebody comes near enough to see it.
import { Ghosts, GHOSTS_FROM } from '../engine/ghosts.ts';
import type { Renderer } from '../engine/renderer.ts';
import { fetchGzip } from '../engine/tiles.ts';
import type { Device } from '../gfx/device.ts';
import type { GhostSet } from '../shared/format.ts';

export class Haunt {
  private set: Ghosts | null = null;
  private asked: Promise<void> | null = null;
  constructor(private device: Device, private url: string, private then: () => void) {}
  /** Called every frame with the map of today. */
  look(r: Renderer, zoom: number) {
    if (this.set) { r.haunt(this.set); return; }
    if (zoom >= GHOSTS_FROM - 0.4) void this.fetch();
  }
  /** Also for a search, which should find them from anywhere. */
  fetch() {
    return (this.asked ??= (async () => {
      const file = await fetchGzip(this.url), length = new DataView(file).getUint32(0, true), set: GhostSet = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, length)));
      this.set = new Ghosts(this.device, set, file, Math.ceil((4 + length) / 4) * 4);
      this.then();
    })().catch((e) => console.warn('no ghosts', e)));
  }
}
