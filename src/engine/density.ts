// Which zoom each place shows from, after the hand-set overrides and filling the gaps (shared/overrides.ts).
// The bake spaces places evenly, so where there are few (Williamsburg, most of Queens) the wide views
// are bare. Here a place may come early into a stretch where nothing else stands yet. Runs once, on load.
import type { LabelData, NodeData } from '../shared/format.ts';
import { latToY, lonToX, TILE_PX } from '../shared/geo.ts';
import type { Overrides } from '../shared/overrides.ts';
import { landmarkUnit, pinUnit, venueUnit } from '../shared/style.ts';

/** px from its middle that a place takes up at a zoom */
export function footprint(d: NodeData, zoom: number, mpw: number) {
  const unit = d.kind === 'landmark' ? landmarkUnit(zoom, d.unitMeters, d.scale, mpw) : (d.base === undefined ? pinUnit : venueUnit)(zoom) * d.scale;
  return Math.min(d.radius, 9) * unit;
}
const away = (d: NodeData, z: number) => !!d.away && z >= d.away[0] && z <= d.away[1];

/** Changes births (and the zooms their names show from) in place; returns how many places were moved. */
export function settle(nodes: NodeData[], labels: LabelData[], o: Overrides, mpw: number): number {
  const was = nodes.map((d) => d.birth), fixed = new Set<number>();
  const key = (d: NodeData) => [d.id, `${d.kind}:${d.id}`];
  const hide = new Set(o.hide);
  nodes.forEach((d, i) => {
    const at = key(d).map((k) => o.at[k]).find((v) => v);
    if (!at) return;
    d.x = lonToX(at[0]); d.y = latToY(at[1]); d.rot = at[2] ?? d.rot;
    for (const l of labels) if (l.node === i) { l.x = d.x; l.y = d.y; }
  });
  nodes.forEach((d, i) => {
    if (key(d).some((k) => hide.has(k))) { d.birth = 99; fixed.add(i); return; }
    const b = key(d).map((k) => o.birth[k]).find((v) => v !== undefined);
    if (b !== undefined) { d.birth = b; fixed.add(i); }
  });
  if (o.fill.ahead > 0) for (const z of o.fill.zooms) {
    const k = TILE_PX * 2 ** z, up = nodes.filter((d) => d.birth <= z && !away(d, z) && !d.span);
    const room = up.map((d) => footprint(d, z, mpw));
    const can = nodes.map((d, i) => i).filter((i) => {
      const d = nodes[i];
      return !fixed.has(i) && d.birth > z && d.birth <= z + o.fill.ahead && !d.span && !d.away;
    });
    // the more important first, then the soonest due
    can.sort((a, b) => nodes[a].rank - nodes[b].rank || nodes[a].birth - nodes[b].birth);
    for (const i of can) {
      const d = nodes[i], r = footprint(d, z, mpw);
      let clear = true;
      for (let j = 0; j < up.length && clear; j++) {
        const s = up[j], gap = Math.hypot(s.x - d.x, s.y - d.y) * k;
        if (gap < Math.max(o.fill.room, r + room[j] + 12)) clear = false;
      }
      if (!clear) continue;
      d.birth = z;
      up.push(d); room.push(r);
    }
  }
  let moved = 0;
  nodes.forEach((d, i) => {
    if (d.birth === was[i]) return;
    moved++;
    // early: small to begin with, full size by its own zoom
    if (d.birth < was[i]) d.full = Math.max(d.full ?? was[i], d.birth);
    else if (d.full !== undefined && d.full < d.birth) d.full = undefined;
  });
  // names come and go with their places
  for (const l of labels) if (l.node !== undefined) {
    const shift = nodes[l.node].birth - was[l.node];
    if (shift && l.min < 90) l.min = Math.min(90, Math.max(nodes[l.node].birth, l.min + shift));
  }
  return moved;
}
