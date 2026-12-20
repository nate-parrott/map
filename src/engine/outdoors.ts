// Which small businesses stand out in a park: a food stall or a kiosk there is a pin on the grass, not a
// building (the bake gave every business the look of the buildings around it).
import { fillKind } from '../shared/style.ts';

const GREEN = new Set(['park', 'grass', 'wood', 'cemetery', 'pitch', 'sand', 'wetland'].map((k) => fillKind[k]));

/**
 * For each point (tile-local 0..1), whether the ground drawn there is a park or other green. Fills are
 * drawn in order, so the last triangle over a point is what shows. `fillV`: 8 bytes a vertex, x and y
 * as int16 in 8192ths of the tile, then the fill kind; `fillI`: uint32 triangles.
 */
export function outdoors(points: [number, number][], fillV: Uint8Array, fillI: Uint8Array, count: number): boolean[] {
  const v = new DataView(fillV.buffer, fillV.byteOffset, fillV.byteLength), idx = new Uint32Array(fillI.buffer.slice(fillI.byteOffset, fillI.byteOffset + count * 4));
  const X = (i: number) => v.getInt16(i * 8, true) / 8192, Y = (i: number) => v.getInt16(i * 8 + 2, true) / 8192, K = (i: number) => v.getUint8(i * 8 + 4);
  return points.map(([px, py]) => {
    let top = -1;
    for (let t = count - 3; t >= 0; t -= 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2];
      const ax = X(a), ay = Y(a), bx = X(b), by = Y(b), cx = X(c), cy = Y(c);
      if (px < Math.min(ax, bx, cx) || px > Math.max(ax, bx, cx) || py < Math.min(ay, by, cy) || py > Math.max(ay, by, cy)) continue;
      const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by), d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy), d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
      if ((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)) continue;
      top = K(a); break;
    }
    return GREEN.has(top);
  });
}
