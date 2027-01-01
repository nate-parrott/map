// Fetches what is gone, once somebody comes near enough to see it.
import { Ghosts, GHOSTS_FROM } from '../engine/ghosts.ts';
import type { Renderer } from '../engine/renderer.ts';
import { fetchGzip } from '../engine/tiles.ts';
import type { Device } from '../gfx/device.ts';
import { Ibx } from '../engine/ibx.ts';
import { metersPerWorld } from '../shared/geo.ts';
import type { GhostSet, Planned } from '../shared/format.ts';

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

/** Fetches the railway that isn't built yet. It shows from far out, so it comes as soon as the map is up. */
export class Plans {
  private set: Ibx | null = null;
  private asked = false;
  constructor(private device: Device, private url: string, private then: () => void) {}
  look(r: Renderer) {
    if (this.set) { r.plan(this.set); return; }
    if (this.asked || r.tiles.missing) return;
    this.asked = true;
    void fetch(this.url).then(async (a) => { if (!a.ok) throw new Error(`${a.status}`); const plan: Planned = await a.json(); this.set = new Ibx(this.device, plan, r.manifest.center, metersPerWorld(r.manifest.center[1])); this.then(); }).catch((e) => console.warn('no plans', e));
  }
}
