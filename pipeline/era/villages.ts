// The towns that stood where the boroughs are now, each on its own few streets. What is known of each is its road, its
// church and roughly how many houses it had; the houses themselves are made up, one to a lot, with its strip of land behind.
import { ERA } from '../city.ts';
import type { Pt } from '../osm.ts';

type Around = { west: number; south: number; east: number; north: number };
type Street = {
  pts: Pt[]; name?: string; from?: number; to?: number;
  /** already drawn, as one of the country roads */
  road?: true;
  /** metres from one house to the next along each side; none without it */
  every?: number;
  /** only houses on this side: 1 is the right hand going along */
  only?: 1 | -1;
};
type Raised = { what: 'dutchChurch' | 'church' | 'meeting' | 'hall' | 'mill' | 'house'; at: Pt; /** which way its door looks, degrees from north */ front: number; from?: number; to?: number };
type Ground = { kind: 'cemetery' | 'park' | 'grass' | 'crop' | 'farm' | 'water' | 'wetland' | 'land'; pts: Pt[]; from?: number; to?: number };
export type Village = {
  id: string; from: number; to: number; streets: Street[]; raised?: Raised[]; ground?: Ground[];
  /** how deep the lots go, metres */
  deep?: number;
  /** years it is baked close up */
  close?: number[];
};
const here = (d: { from?: number; to?: number }) => (d.from ?? 0) <= (ERA?.year ?? 9999) && (ERA?.year ?? 9999) < (d.to ?? 9999);

const ALL: Village[] = [
  { // One long street through the woods' edge: Steenraap at its north end, the Dorp by the church, Rustenburgh to the south
    id: 'flatbush', from: 1652, to: 1894, deep: 120, close: [1660, 1776, 1865],
    streets: [
      { road: true, every: 58, pts: [[-73.9608, 40.6610], [-73.9605, 40.6584], [-73.9601, 40.6565], [-73.9596, 40.6544], [-73.9593, 40.6529], [-73.9586, 40.6498], [-73.9581, 40.6476], [-73.9581, 40.6460], [-73.9579, 40.6442], [-73.9576, 40.6427], [-73.9560, 40.6410]] },
      { name: 'Church Lane', every: 90, pts: [[-73.9587, 40.6503], [-73.9603, 40.6502], [-73.9621, 40.6498], [-73.9635, 40.6493]] },
      { name: 'Road to New Lots', every: 95, from: 1670, pts: [[-73.9587, 40.6503], [-73.9550, 40.6505], [-73.9514, 40.6507]] },
    ],
    raised: [{ what: 'dutchChurch', at: [-73.9592, 40.65005], front: 80, from: 1698, to: 1793 }, { what: 'church', at: [-73.9592, 40.65005], front: 80, from: 1796 }, { what: 'hall', at: [-73.9576, 40.6490], front: 260, from: 1758, to: 1792 }],
    ground: [{ kind: 'cemetery', from: 1654, pts: [[-73.95895, 40.6502], [-73.9603, 40.65005], [-73.9601, 40.6494], [-73.9588, 40.64955]] }],
  },
];
export const VILLAGE = ERA && ERA.year < 1900 ? ALL.filter(here).map((v) => ({ ...v, streets: v.streets.filter(here), raised: (v.raised ?? []).filter(here), ground: (v.ground ?? []).filter(here) })) : [];

const around = (v: Village, m: number): Around => { const p = v.streets.flatMap((s) => s.pts), lon = p.map((q) => q[0]), lat = p.map((q) => q[1]), k = m / 111000; return { west: Math.min(...lon) - k / 0.76, south: Math.min(...lat) - k, east: Math.max(...lon) + k / 0.76, north: Math.max(...lat) + k }; };
/** Around each: what is baked at z13 and z14, and at z15 and on. */
export const villageWide = VILLAGE.map((v) => around(v, 500)), villageClose = VILLAGE.filter((v) => v.close?.includes(ERA!.year)).map((v) => around(v, 130));
