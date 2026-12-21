// Everything tappable: what is showing, how big, and in what state.
import type { LabelData, MapManifest, NodeData, TileHeader } from '../shared/format.ts';
import type { Overrides } from '../shared/overrides.ts';
import { GROW_ZOOMS, landmarkUnit, pinUnit, POI_SCALE, pxPerMeter, venueUnit } from '../shared/style.ts';
import { settle } from './density.ts';

export class SceneNode {
  labels: LabelData[] = [];
  marked = false; selected = false; matched = false; hovered = false;
  /** eased 0..1 */
  show = 0; pop = 0; lift = 0;
  /** last drawn screen box, for picking */
  sx = 0; sy = 0; top = 0; half = 0; seen = false;
  /** dropped pins and search results that have no place on the map of their own */
  temporary = false;
  /** a small business that came with a tile and leaves with it */
  local = false;
  constructor(readonly data: NodeData) {}
}
const approach = (v: number, to: number, k: number) => { const n = v + (to - v) * k; return Math.abs(n - to) < 0.004 ? to : n; };

export class Scene {
  readonly nodes: SceneNode[];
  readonly byId = new Map<string, SceneNode>();
  readonly labels: LabelData[];
  /** non-null while search results are up: venues outside the set step aside */
  searching = false;
  /** the model of a dropped pin */
  readonly dropped: number;
  /** `rise`: things are out or not, and take a moment to get there; otherwise they grow with the zoom. `overrides`: births set by hand, and gaps filled (density.ts). */
  constructor(readonly manifest: MapManifest, private rise: boolean, overrides?: Overrides, mpw = 0) {
    // a garden is grounds, not a building: a pin on the grass, as the next bake also makes it
    for (const d of manifest.nodes) if (d.kind === 'venue' && d.venue === 'garden' && d.base !== undefined) Object.assign(d, { base: undefined, tint: undefined, scale: 1.1, height: manifest.models[d.model].height });
    if (overrides) settle(manifest.nodes, manifest.labels, overrides, mpw);
    this.dropped = this.modelIndex('pin-drop');
    this.nodes = manifest.nodes.map((n) => new SceneNode(n));
    for (const n of this.nodes) this.byId.set(n.data.id, n);
    this.labels = [];
    for (const l of manifest.labels) if (l.node !== undefined) this.nodes[l.node].labels.push(l); else this.labels.push(l);
  }
  modelIndex(name: string) { return this.manifest.models.findIndex((m) => m.name === name); }
  /** Adds something that is not baked: a dropped pin or a search hit. */
  add(id: string, name: string, model: string, x: number, y: number, extra: Partial<NodeData> = {}): SceneNode {
    const have = this.byId.get(id);
    if (have) return have;
    const m = this.modelIndex(model), mm = this.manifest.models[m];
    const n = new SceneNode({ id, kind: 'venue', name, model: m, x, y, rot: 0, birth: 99, rank: 2, height: mm.height, radius: mm.radius, scale: 1, unitMeters: 0, span: 0, ...extra });
    n.temporary = true;
    n.labels = [{ text: name, x, y, kind: model === 'pin-drop' ? 'pin' : 'venue', min: 0, max: 24, rank: 0 }];
    this.nodes.push(n);
    this.byId.set(id, n);
    return n;
  }
  private adopted = new Map<string, SceneNode[]>();
  /** Brings in the small businesses of the tiles on screen and lets go of the rest. */
  shops(tiles: { key: string; z: number; x: number; y: number; head?: TileHeader; outdoors?: boolean[] }[], zoom: number) {
    const want = new Set(zoom > 16.1 ? tiles.filter((t) => t.head?.pois.length).map((t) => t.key) : []);
    for (const [key, nodes] of this.adopted) if (!want.has(key)) {
      // anything marked or open stays, as if it had been searched for
      for (const n of nodes) { n.local = false; n.temporary = true; if (!this.forced(n)) this.remove(n); }
      this.adopted.delete(key);
    }
    for (const t of tiles) {
      if (!want.has(t.key) || this.adopted.has(t.key)) continue;
      const k = 1 / 2 ** t.z;
      this.adopted.set(t.key, t.head!.pois.map(([id, name, venue, x, y, rot, base, tint, birth, website, address], i) => {
        const c = parseInt(tint.slice(1), 16), b = this.manifest.bases[base];
        const n = this.add(id, name, `pin-${venue}`, (t.x + x) * k, (t.y + y) * k);
        n.temporary = false; n.local = true;
        Object.assign(n.data, { venue, x: (t.x + x) * k, y: (t.y + y) * k, rot, base, tint: [(c >> 16) & 255, (c >> 8) & 255, c & 255], birth, rank: 4, scale: POI_SCALE, height: b.top + 3.5, website, address });
        // in a park it is a stall or a kiosk: a pin on the grass, not a building
        if (t.outdoors?.[i]) Object.assign(n.data, { base: undefined, tint: undefined, scale: 0.9, height: this.manifest.models[n.data.model].height });
        n.labels = [{ text: name, x: n.data.x, y: n.data.y, kind: 'venue', min: birth + 0.35, max: 24, rank: 4 }];
        return n;
      }));
    }
  }
  remove(n: SceneNode) { const i = this.nodes.indexOf(n); if (i >= 0) this.nodes.splice(i, 1); this.byId.delete(n.data.id); }

  unit(n: SceneNode, zoom: number, mpw: number) {
    const d = n.data;
    return this.ease(d, zoom) * (d.kind === 'landmark' ? landmarkUnit(zoom, d.unitMeters, d.scale, mpw) : Math.max((d.base === undefined ? pinUnit : venueUnit)(zoom) * d.scale, d.base === undefined ? 0 : pxPerMeter(zoom, mpw) * (d.scale < 1 ? 1.1 : 1.45))) * (1 + n.pop * 0.42);
  }
  /** Things that came early are small until their own zoom. */
  private ease(d: NodeData, zoom: number) { return d.full === undefined || zoom >= d.full ? 1 : 0.66 + 0.34 * Math.max(0, (zoom - d.birth) / (d.full - d.birth)) ** 2; }
  /** 0..1: how far grown in at this zoom. */
  private due(d: NodeData, zoom: number) {
    if (this.rise) return zoom > d.birth && (!d.away || zoom < d.away[0] || zoom > d.away[1]) ? 1 : 0;
    const grown = (from: number) => Math.max(0, Math.min(1, (zoom - from) / GROW_ZOOMS));
    return d.away ? Math.max(grown(d.birth) * (1 - grown(d.away[0] - GROW_ZOOMS)), grown(d.away[1])) : grown(d.birth);
  }
  forced(n: SceneNode) { return n.marked || n.selected || n.matched; }
  /** Eases states; returns true while anything is still moving. */
  step(dt: number, zoom: number): boolean {
    let busy = false;
    const k = 1 - Math.exp(-dt / 70);
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i], d = n.data;
      let show = this.forced(n) ? 1 : this.due(d, zoom);
      if (this.searching && d.kind === 'venue' && !this.forced(n)) show = 0;
      // a dropped pin is already a marker, so it just stands there
      const plain = d.model === this.dropped, pop = plain ? 0 : n.selected ? 1 : n.matched ? 0.5 : n.hovered ? 0.35 : 0, lift = plain ? 0 : (n.selected ? 10 : 0) + (n.marked ? 11 : 0) + (n.matched ? 4 : 0);
      // growth that only follows the zoom tracks it exactly; state changes ease
      if (this.rise) { n.show += Math.sign(show - n.show) * Math.min(Math.abs(show - n.show), dt / 280); busy ||= n.show !== show; }
      else if (Math.abs(show - n.show) > 0.02 && n.show !== show) { n.show = approach(n.show, show, k); busy ||= n.show !== show; } else n.show = show;
      n.pop = approach(n.pop, pop, k); n.lift = approach(n.lift, lift, k);
      if (n.pop !== pop || n.lift !== lift) busy = true;
      if (n.temporary && show === 0 && n.show === 0) this.remove(n);
    }
    return busy;
  }
  pick(x: number, y: number): SceneNode | null {
    let best: SceneNode | null = null, bd = 1e9;
    for (const n of this.nodes) {
      if (!n.seen || n.show < 0.3) continue;
      const pad = 5;
      if (x < n.sx - n.half - pad || x > n.sx + n.half + pad || y < n.top - pad || y > n.sy + n.half * 0.6 + pad) continue;
      const d = Math.hypot(x - n.sx, y - (n.sy + n.top) / 2) / (n.half + 10) + (n.data.span ? 1.5 : 0);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
}
