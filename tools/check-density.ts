// npx tsx tools/check-density.ts: hand-set zooms win, gaps fill, crowded places stay as baked.
import assert from 'node:assert/strict';
import { settle } from '../src/engine/density.ts';
import type { LabelData, NodeData } from '../src/shared/format.ts';
import { TILE_PX } from '../src/shared/geo.ts';

const px12 = 1 / (TILE_PX * 2 ** 12);
const node = (id: string, x: number, birth: number, extra: Partial<NodeData> = {}): NodeData => ({ id, kind: 'venue', name: id, model: 0, x: 0.3 + x * px12, y: 0.37, rot: 0, birth, rank: 1, height: 4, radius: 4, scale: 1, unitMeters: 0, span: 0, ...extra });
const fill = { zooms: [12], ahead: 2, room: 95 };

// a lone place comes early, a second one right next to it doesn't
let nodes = [node('a', 0, 11), node('far', 400, 13.5), node('near', 30, 13.5)];
let labels: LabelData[] = [{ text: 'far', x: 0, y: 0, kind: 'venue', min: 13.8, max: 24, rank: 1, node: 1 }];
assert.equal(settle(nodes, labels, { birth: {}, at: {}, hide: [], fill }, 3e7), 1);
assert.equal(nodes[1].birth, 12);
assert.equal(nodes[1].full, 13.5);
assert.equal(labels[0].min, 12.3);
assert.equal(nodes[2].birth, 13.5);

// too far off, and set by hand
nodes = [node('late', 400, 15), node('set', 800, 14), node('gone', 1200, 11)];
settle(nodes, [], { birth: { 'venue:set': 16 }, at: {}, hide: ['gone'], fill }, 3e7);
assert.equal(nodes[0].birth, 15);
assert.equal(nodes[1].birth, 16);
assert.equal(nodes[1].full, undefined);
assert.equal(nodes[2].birth, 99);

// nothing to fill: as baked
nodes = [node('b', 400, 13.5)];
assert.equal(settle(nodes, [], { birth: {}, at: {}, hide: [], fill: { ...fill, ahead: 0 } }, 3e7), 0);
console.log('density ok');
