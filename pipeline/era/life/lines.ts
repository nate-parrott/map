// What ran where, year by year. Streets, ferries and hours from the sources named; the ways themselves are traced along the
// streets on the map (OpenStreetMap, ODbL) or taken from OpenHistoricalMap (CC0).
import type { Bygones } from '../../../src/shared/format.ts';
import type { Pt } from '../../osm.ts';
export type Line = Partial<Pick<Bygones['lines'][number], 'on' | 'unit' | 'from' | 'dock' | 'behind'>> & {
  /** what a tap says, and a sentence under it */ label: string; note: string; model: string; /** its colour */ tint?: string;
  /** ends, and any corners it needs help with */ via: Pt[]; by?: /** the streets it kept to; without, it goes straight from one to the next */ RegExp;
  /** metres between cars, close in; metres a second; metres between stops, and seconds at each */ gap: number; speed: number; stop: number; wait: number;
  source: string;
};
/** Miller's Strangers' Guide, pp. 106-108: the city's horsecar lines street by street. Published 1867; public domain. https://archive.org/details/millersnewyorkas00durs */
const MILLER = "Miller's New York As It Is, 1867 (public domain)", NYT = 'Our City Railroads, New York Times, 26 Dec 1865 (public domain)';
const car = { model: 'horsecar', note: 'Two horses pulled it along rails in the street.', gap: 240, speed: 3.4, stop: 260, wait: 5 };
/** Second/2nd: the map has today's names */
const on = (...n: string[]) => new RegExp(`^(${n.join('|')})$`);
const ParkRow: Pt = [-74.0067, 40.7117], ChathamSq: Pt = [-73.9975, 40.7139], Barclay: Pt = [-74.0101, 40.7130];
const stage = { model: 'omnibus', note: 'A horse-drawn bus. Stages like this ran up and down Broadway all day.', gap: 210, speed: 3.1, stop: 330, wait: 4 };
export const LINES: Record<number, Line[]> = {
  1865: [
    { ...car, label: 'Third Avenue horsecar', tint: '#c9503c', via: [ParkRow, [-74.0025, 40.7125], [-73.9958, 40.7168], [-73.9908, 40.7285], [-73.9345, 40.8045]], by: on('Park Row', 'Chatham Square', 'Bowery', 'Cooper Square', '3rd Avenue'), source: MILLER },
    { ...car, label: 'Second Avenue horsecar', tint: '#d9a13b', via: [[-74.0010, 40.7084], ChathamSq, [-73.9940, 40.7184], [-73.9905, 40.7180], [-73.9817, 40.7372], [-73.9830, 40.7378], [-73.9345, 40.8010]], by: on('Peck Slip', 'Pearl Street', 'Park Row', 'Chatham Square', 'Bowery', 'Grand Street', 'Allen Street', '1st Avenue', 'East 23rd Street', '2nd Avenue'), source: MILLER },
    { ...car, label: 'Fourth Avenue horsecar', tint: '#d2705a', via: [ParkRow, [-74.0003, 40.7170], [-73.9947, 40.7187], [-73.9905, 40.7295], [-73.9819, 40.7455], [-73.9779, 40.7519]], by: on('Park Row', 'Centre Street', 'Grand Street', 'Bowery', 'Cooper Square', '4th Avenue', 'Union Square East', 'Park Avenue South', 'Park Avenue'), source: NYT },
    { ...car, label: 'Sixth Avenue horsecar', tint: '#4f7f8f', via: [[-74.0100, 40.7117], [-74.0090, 40.7155], [-74.0052, 40.7213], [-74.0020, 40.7303], [-73.9765, 40.7652]], by: on('Vesey Street', 'Church Street', 'Chambers Street', 'West Broadway', 'Canal Street', 'Varick Street', 'Carmine Street', '6th Avenue'), source: MILLER },
    // in two, for want of Broadway between 17th and 23rd Streets on this map
    { ...car, label: 'Broadway and Seventh Avenue horsecar', tint: '#7f9a55', via: [Barclay, [-74.0036, 40.7203], [-73.9990, 40.7255], [-73.9945, 40.7320], [-73.9921, 40.7345]], by: on('Barclay Street', 'Church Street', 'Canal Street', 'Greene Street', 'West Houston Street', 'East 8th Street', 'West 8th Street', 'University Place'), source: MILLER },
    { ...car, label: 'Broadway and Seventh Avenue horsecar', tint: '#7f9a55', via: [[-73.9892, 40.7420], [-73.9874, 40.7497], [-73.9857, 40.7578], [-73.9801, 40.7657]], by: on('Bloomingdale Road', '7th Avenue'), source: MILLER },
    { ...car, label: 'Eighth Avenue horsecar', tint: '#5b6f9e', via: [[-74.0100, 40.7117], [-74.0090, 40.7155], [-74.0077, 40.7235], [-74.0052, 40.7388], [-73.9819, 40.7680], [-73.9822, 40.7678]], by: on('Vesey Street', 'Church Street', 'Chambers Street', 'West Broadway', 'Canal Street', 'Hudson Street', '8th Avenue', 'Central Park West', 'Frederick Douglass Boulevard'), source: MILLER },
    { ...car, label: 'Ninth Avenue horsecar', tint: '#a2557c', via: [Barclay, [-74.0090, 40.7155], [-74.0097, 40.7245], [-74.0066, 40.7395], [-73.9874, 40.7690]], by: on('Barclay Street', 'Church Street', 'Chambers Street', 'West Broadway', 'Canal Street', 'Greenwich Street', '9th Avenue'), source: MILLER },
    // from the Battery, but this map has no West Street of the time below Laight Street
    { ...car, label: 'Belt Line horsecar, west side', tint: '#e2c08a', via: [[-74.0115, 40.7220], [-74.0100, 40.7300], [-73.9890, 40.7712]], by: on('West Street', '10th Avenue'), source: MILLER },
    { ...car, label: 'Belt Line horsecar, east side', tint: '#e2c08a', via: [[-74.0120, 40.7015], [-74.0000, 40.7075], [-73.9840, 40.7103], [-73.9810, 40.7141], [-73.9795, 40.7170], [-73.9765, 40.7195], [-73.9740, 40.7270], [-73.9815, 40.7312], [-73.9600, 40.7612]], by: on('South Street', 'Montgomery Street', 'Madison Street', 'Jackson Street', 'Grand Street', 'Columbia Street', 'East Houston Street', 'Avenue D', 'East 14th Street', '1st Avenue'), source: MILLER },
    { ...car, label: '42nd Street and Grand Street Ferry horsecar', tint: '#8fae7a', via: [[-74.0000, 40.7600], [-73.9955, 40.7585], [-73.9975, 40.7552], [-73.9880, 40.7499], [-73.9895, 40.7412], [-73.9873, 40.7400], [-73.9895, 40.7345], [-73.9830, 40.7318], [-73.9850, 40.7225], [-73.9800, 40.7160]], by: on('West 42nd Street', '10th Avenue', 'West 34th Street', 'Broadway', 'Bloomingdale Road', 'East 23rd Street', '4th Avenue', 'Park Avenue South', 'Union Square East', 'East 14th Street', 'Avenue A', 'East Houston Street', 'Grand Street', 'Columbia Street'), source: NYT },
    { ...stage, label: 'Broadway stage', tint: '#5f8f7c', via: [[-74.0136, 40.7046], [-74.0087, 40.7113], [-74.0010, 40.7205], [-73.9910, 40.7345]], by: on('Broadway'), source: MILLER },
  ],
};
/** What went about with no line to keep to: how many ways, in which box, and what is met on them, by share. Where each goes is made up; that they were there is not. */
export type Strays = { box: { west: number; south: number; east: number; north: number }; ways: number; long: number; of: (Pick<Line, 'label' | 'note' | 'model' | 'tint' | 'gap' | 'speed'> & { share: number })[]; source: string };
const cart = { model: 'wagon', label: 'Horse and wagon', note: 'Nearly everything the city ate, burned or built with came through the streets like this.', gap: 420, speed: 1.9 }, carriage = { model: 'carriage', label: 'Horse and carriage', note: 'Private carriages were for those who could keep a horse in town.', gap: 480, speed: 3 };
export const STRAYS: Record<number, Strays[]> = {
  1865: [{ box: { west: -74.018, south: 40.690, east: -73.965, north: 40.758 }, ways: 300, long: 800, of: [{ ...cart, tint: '#8a6a4a', share: 3 }, { ...cart, tint: '#6d7f5a', share: 2 }, { ...cart, tint: '#7d8791', share: 2 }, { ...carriage, tint: '#3f4a63', share: 1.5 }, { ...carriage, tint: '#6b3434', share: 1 }], source: MILLER }],
};
