// Everything tappable: what is showing, how big, and in what state.
import { type Host, type LabelData, type MapManifest, NEVER, type NodeData, type Tenant, type TileHeader } from '../shared/format.ts';
import type { Overrides } from '../shared/overrides.ts';
import { eventUnit, heliUnit, GROW_ZOOMS, landmarkUnit, pinUnit, POI_SCALE, pxPerMeter, REAL, venueUnit } from '../shared/style.ts';
import { settle } from './density.ts';

export class SceneNode {
  labels: LabelData[] = [];
  marked = false; selected = false; matched = false; hovered = false;
  /** eased 0..1 */
  show = 0; pop = 0; lift = 0;
  /** how much of its size it has room for (see Clearing), and is drawn at */
  room = 1; fits = 1;
  /** its model for close in, if it has one, and how far that has taken over */
  close: number | undefined; closer = 0;
  /** last drawn screen box, for picking */
  sx = 0; sy = 0; top = 0; half = 0; seen = false;
  /** something that is gone, and a live place is where it would be drawn; or something that is on, and there is no room for it */
  hidden = false;
  /** a place that stands where something that is on needs the room */
  aside = false;
  /** something that is on, or a tour: where it belongs. It is drawn beside that where a landmark is in the way (see room.ts). */
  home: [x: number, y: number] | null = null;
  /** something that's on: a balloon on a string over its spot. px right and down on the screen that it floats clear of what is in its way (see room.ts). */
  float: [u: number, v: number] | null = null;
  /** a tour: a flag planted at its start; how long its cloth is, in units. It stays where it is, and others make room. */
  flag: number | null = null;
  /** its middle and half height on the screen, as last drawn */
  mid: [x: number, y: number, half: number] = [0, 0, 0];
  /** a flag's cloth on the screen, as last drawn */
  cloth: [x0: number, y0: number, x1: number, y1: number] = [0, 0, 0, 0];
  /** dropped pins and search results that have no place on the map of their own */
  temporary = false;
  /** a small business that came with a tile and leaves with it */
  local = false;
  /** false: the page draws it (a helicopter). It has its place, label and size here all the same. */
  drawn = true;
  /** a tour that starts here: what its search result says, and what else finds it */
  tour?: { sub: string; words: string; /** where it is close up, if it moves */ at?: [x: number, y: number] };
  constructor(readonly data: NodeData) {}
}
const approach = (v: number, to: number, k: number) => { const n = v + (to - v) * k; return Math.abs(n - to) < 0.004 ? to : n; };

export class Scene {
  readonly nodes: SceneNode[];
  readonly byId = new Map<string, SceneNode>();
  readonly labels: LabelData[];
  /** non-null while search results are up: venues outside the set step aside */
  searching = false;
  /** on a tour: the pins of the others are out of the way */
  touring = false;
  /** seen from a helicopter: only landmarks, streets and neighborhoods are named, and nothing that is on floats over them */
  flying = false;
  /** a helicopter fills the view, as one climbs in or out: no names over it */
  hush = false;
  /** the model of a dropped pin */
  readonly dropped: number;
  /** what is gone is shown too */
  ghosts = true;
  /** `rise`: things are out or not, and take a moment to get there; otherwise they grow with the zoom. `overrides`: births set by hand, and gaps filled (density.ts). */
  constructor(readonly manifest: MapManifest, private rise: boolean, overrides?: Overrides, mpw = 0) {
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
  /** businesses without a sign of their own, by the building they are in; and which tile said so */
  private listed = new Map<string, Tenant[]>(); private toldBy = new Map<string, string[]>();
  /** Brings in the small businesses of the tiles on screen and lets go of the rest. */
  shops(tiles: { key: string; z: number; x: number; y: number; head?: TileHeader }[], zoom: number) {
    const want = new Set(zoom > 16.1 ? tiles.filter((t) => t.head?.pois.length).map((t) => t.key) : []);
    for (const [key, nodes] of this.adopted) if (!want.has(key)) {
      // anything marked or open stays, as if it had been searched for
      for (const n of nodes) { n.local = false; n.temporary = true; if (!this.forced(n)) this.remove(n); }
      for (const id of this.toldBy.get(key) ?? []) this.listed.delete(id);
      this.adopted.delete(key); this.toldBy.delete(key);
    }
    for (const t of tiles) {
      if (!want.has(t.key) || this.adopted.has(t.key)) continue;
      const k = 1 / 2 ** t.z, nodes: SceneNode[] = [], hosts = t.head!.hosts.map(([id, w, h, seed, fit, early, born]): Host => ({ id, w, h, seed, fit, early: !!early, born })), told: string[] = [];
      for (const [id, name, venue, tx, ty, rot, birth, website, address, host, along, base, more] of t.head!.pois) {
        const x = (t.x + tx) * k, y = (t.y + ty) * k, h = hosts[host];
        if (h) { const own: Tenant = [id, name, venue, x, y, rot, website, address, along], a = this.listed.get(h.id); if (a) a.push(own); else { this.listed.set(h.id, [own]); told.push(h.id); } }
        if (birth >= NEVER) continue;
        const n = this.add(id, name, `pin-${venue}`, x, y), at = { x, y, kind: 'venue' as const, max: 24, rank: 4 };
        n.temporary = false; n.local = true;
        Object.assign(n.data, { venue, x, y, rot, birth, rank: 4, scale: h || base >= 0 ? POI_SCALE : 0.9, host: h, along, base: base < 0 ? undefined : base, website, address });
        n.labels = [{ ...at, text: name, min: birth + 0.35, max: more ? REAL : 24 }];
        if (more) n.labels.push({ ...at, text: `${name} +${more}`, min: Math.max(birth + 0.35, REAL + 0.001) });
        nodes.push(n);
      }
      this.adopted.set(t.key, nodes); this.toldBy.set(t.key, told);
    }
  }
  /** Everyone else in a place's building, or inside a landmark. */
  occupants(d: NodeData): Tenant[] {
    const id = d.host?.id ?? d.id, all = new Map<string, Tenant>();
    for (const t of [...(this.listed.get(id) ?? []), ...(this.manifest.tenants[id] ?? [])]) all.set(t[0], t);
    if (d.host) for (const { data: q } of this.nodes) if (q.host?.id === id && q.venue) all.set(q.id, [q.id, q.name, q.venue, q.x, q.y, q.rot, q.website ?? '', q.address ?? '', q.along ?? 0]);
    all.delete(d.id);
    return [...all.values()].sort((a, b) => a[1].localeCompare(b[1]));
  }
  /** The node of someone in the building of `of`, made if it has no sign. */
  occupant(t: Tenant, of: NodeData): SceneNode {
    const [id, name, venue, x, y, rot, website, address, along] = t;
    return this.add(id, name, `pin-${venue}`, x, y, { venue, rot, website, address, ...(of.host ? { scale: POI_SCALE, host: of.host, along } : { scale: 0.9 }) });
  }
  remove(n: SceneNode) { const i = this.nodes.indexOf(n); if (i >= 0) this.nodes.splice(i, 1); this.byId.delete(n.data.id); }

  /** px per model unit of what stands there: a landmark, or a place's sign and own little building */
  unit(n: SceneNode, zoom: number, mpw: number) { return this.size(n.data, zoom, mpw) * n.fits * (1 + n.pop * (n.home ? 0.3 : 0.42)); }
  size(d: NodeData, zoom: number, mpw: number) {
    if (d.flies) return heliUnit(zoom);
    if (d.kind === 'event' || d.kind === 'tour') return eventUnit(zoom, d.full) * d.scale;
    const lot = d.base !== undefined && this.manifest.bases[d.base].lot;
    // a sign on a real building keeps its size on screen; a little building is never smaller than life
    const own = d.kind === 'landmark' || d.kind === 'ghost' ? landmarkUnit(zoom, d.unitMeters, d.scale, mpw) : d.base === undefined || lot || this.hosted(d, zoom) ? pinUnit(zoom) * d.scale : Math.max(venueUnit(zoom) * d.scale, pxPerMeter(zoom, mpw) * 1.45);
    return this.ease(d, zoom) * own;
  }
  /** 0..1: how far a place has moved from its own little building onto the real one it is in. */
  hosted(d: NodeData, zoom: number) { return !d.host ? 0 : d.base === undefined ? 1 : Math.max(0, Math.min(1, (zoom - d.host.born) / 0.15)); }
  /** Things that came early are small until their own zoom. */
  private ease(d: NodeData, zoom: number) { return d.full === undefined || zoom >= d.full ? 1 : 0.66 + 0.34 * Math.max(0, (zoom - d.birth) / (d.full - d.birth)) ** 2; }
  /** 0..1: how far grown in at this zoom. */
  due(d: NodeData, zoom: number) {
    if (this.rise) return zoom > d.birth && (!d.away || zoom < d.away[0] || zoom > d.away[1]) ? 1 : 0;
    const grown = (from: number) => Math.max(0, Math.min(1, (zoom - from) / GROW_ZOOMS));
    return d.away ? Math.max(grown(d.birth) * (1 - grown(d.away[0] - GROW_ZOOMS)), grown(d.away[1])) : grown(d.birth);
  }
  forced(n: SceneNode) { return n.marked || n.selected || n.matched; }
  /** Eases states; returns true while anything is still moving. */
  step(dt: number, zoom: number): boolean {
    let busy = false;
    const k = 1 - Math.exp(-dt / 70), front = this.nodes.filter((n) => n.data.host && this.forced(n)).map((n) => n.data);
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i], d = n.data;
      let show = this.forced(n) ? 1 : this.due(d, zoom);
      // whoever is open or marked gets the wall to themselves
      if (show && d.host && !this.forced(n) && front.some((f) => f.host!.id === d.host!.id && Math.abs(f.along! - d.along!) < 8)) show = 0;
      if ((n.aside || (this.searching && (d.kind === 'venue' || d.kind === 'event' || d.kind === 'tour'))) && !this.forced(n)) show = 0;
      if ((d.kind === 'ghost' || d.kind === 'planned') && (!this.ghosts || ((this.searching || n.hidden) && !this.forced(n)))) show = 0;
      if (((n.home && n.hidden) || (this.touring && d.kind === 'tour') || (this.flying && d.kind === 'event')) && !this.forced(n)) show = 0;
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
  /** What is at x, y. `pad`: px round a balloon that count as the balloon. */
  pick(x: number, y: number, pad = 5): SceneNode | null {
    let best: SceneNode | null = null, bd = 1e9;
    for (const n of this.nodes) {
      if (!n.seen || n.show < 0.3) continue;
      if (n.float) { const d = Math.min(Math.hypot(x - n.mid[0], (y - n.mid[1]) * 0.94), Math.hypot(x - n.sx, y - n.sy) + n.mid[2] * 0.6); if (d < n.mid[2] + pad && d / (n.mid[2] + 10) < bd) { bd = d / (n.mid[2] + 10); best = n; } continue; }
      if (n.flag) { const [x0, y0, x1, y1] = n.cloth, d = Math.min(Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)), Math.hypot(x - n.sx, Math.max(n.top - y, 0, y - n.sy))) / 10; if (d < 0.7 && d < bd) { bd = d; best = n; } continue; }
      if (n.data.flies) { // small, but as easy to hit as anything
        const my = n.top + (n.sy - n.top) * 0.35, d = Math.max(Math.abs(x - n.sx) / Math.max(24, n.half + pad), Math.abs(y - my) / Math.max(24, (n.sy - n.top) * 0.6));
        if (d < 1 && d < bd) { bd = d; best = n; }
        continue;
      }
      if (x < n.sx - n.half - pad || x > n.sx + n.half + pad || y < n.top - pad || y > n.sy + n.half * 0.6 + pad) continue;
      const d = Math.hypot(x - n.sx, y - (n.sy + n.top) / 2) / (n.half + 10) + (n.data.span ? 1.5 : 0) + (n.data.kind === 'ghost' ? 2 : n.data.kind === 'planned' ? 1 : 0); // (what is there goes before what was)
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
}
