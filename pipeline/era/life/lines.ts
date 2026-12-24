// What ran where, year by year. Streets, ferries and hours from the sources named; the ways themselves are traced along the
// streets on the map (OpenStreetMap, ODbL) or taken from OpenHistoricalMap (CC0).
import type { Bygones } from '../../../src/shared/format.ts';
import type { Pt } from '../../osm.ts';
export type Line = Partial<Pick<Bygones['lines'][number], 'on' | 'unit' | 'from' | 'dock' | 'behind'>> & {
  /** what a tap says, and a sentence under it */ label: string; note: string; model: string; /** its colour */ tint?: string;
  /** ends, and any corners it needs help with */ via: Pt[]; /** for boats: how far off the shore to keep, in metres */ room?: number; road?: /** or the country roads it kept to, by the names of the year */ string[]; by?: /** the streets it kept to; without, it goes straight from one to the next */ RegExp;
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
const wheeler = { model: 'paddle-ferry', on: 'water' as const, dock: true, unit: 2.6, from: 12.2, speed: 4.6, stop: 1e5, wait: 45, note: 'A steam ferry with a wheel on each side. It ran back and forth without turning round.', source: MILLER };
/** how many metres of line to a boat: two out on each crossing */
const crossing = (label: string, a: Pt, b: Pt, tint = '#b9563f') => ({ ...wheeler, label, tint, via: [a, b], gap: 1e5 });
const EAST: Pt[] = [[-74.0400, 40.6500], [-74.0165, 40.6960], [-73.9735, 40.7090], [-73.9680, 40.7400], [-73.9385, 40.7780], [-73.9120, 40.7920]];
const HUDSON: Pt[] = [[-74.0480, 40.6500], [-74.0220, 40.7120], [-74.0080, 40.7640], [-73.9620, 40.8300], [-73.9270, 40.8900]];
const WIKI = 'Wikipedia: Coney Island Avenue Line, McDonald Avenue Line, Church Avenue Line, Queensboro Bridge, Staten Island Ferry; List of streetcar lines in Brooklyn', trolley = { model: 'trolley', note: 'One of the last trolleys in the city.', gap: 700, speed: 6, stop: 420, wait: 7 };
/** 1911. Lines under an el are left out: there is no room for both. Dates: Wikipedia's lists of streetcar lines in Manhattan and Brooklyn, of ferries across the East River and the Hudson, and the lines' own articles. */
const LISTS = 'Wikipedia: List of streetcar lines in Manhattan, in Brooklyn; List of ferries across the East River, across the Hudson River', electric = { model: 'streetcar', note: 'An electric streetcar. In Manhattan the current came from a slot between the rails, since wires overhead were banned.', gap: 420, speed: 5, stop: 330, wait: 6, source: LISTS };
const wired = { ...electric, model: 'streetcar-pole', note: 'An electric trolley, with a pole up to its wire.', gap: 560 };
const boat = (label: string, years: string, a: Pt, b: Pt, tint = '#b9563f') => ({ ...crossing(label, a, b, tint), note: `A steam ferry, the same at both ends, so it never had to turn round. ${years}`, source: LISTS });
/** 1660 and 1776. Roads: ROADS in ../places.ts. Wikipedia: Fulton Ferry, Communipaw Ferry, Jersey City (Paulus Hook), Boston Post Road, Broadway, Jamaica Avenue, Lenape. */
const EARLY = 'Wikipedia: Fulton Ferry, Brooklyn; Ferries across the Hudson; Boston Post Road; Broadway (Manhattan); Lenape; Peach War; coaches of 1770: coachbuilt.com; Paulus Hook: Eaton, Jersey City and its Historic Sites';
const rider = { model: 'rider', on: 'kerb' as const, unit: 2.4, label: 'Rider', note: 'On horseback, the quickest way to get anywhere by land.', gap: 760, speed: 3.6, stop: 1e4, wait: 4, via: [], source: EARLY };
const farmer = { model: 'wagon', label: 'Farm wagon', note: 'Farms up the island and on Long Island fed the town.', gap: 560, speed: 1.9, stop: 1e4, wait: 5, via: [], source: EARLY };
const coach = { model: 'carriage', label: 'Private coach', note: 'In 1770 the whole city had 26 coaches.', gap: 4200, speed: 2.8, stop: 1e4, wait: 8, tint: '#3f4a63', via: [], source: EARLY };
const pulling = { on: 'water' as const, unit: 2.4, from: 12.6, stop: 1e5, wait: 40, gap: 1e5, source: EARLY };
const COATS = ['#46526b', '#7c3f35', '#6d7f5a', '#7a5a3c', '#8a6a4a'];
const country = (roads: string[][], coached: string[][]) => [...roads.flatMap((road, i) => [{ ...farmer, road, tint: COATS[(i + 3) % 5] }, { ...rider, road, tint: COATS[i % 5] }]), ...coached.map((road) => ({ ...coach, road }))];
export const LINES: Record<number, Line[]> = {
  1660: [
    ...country([['Heere Wegh', 'Road to Haarlem'], ['Ferry Road'], ['Flatbush Road'], ['Gowanus Road']], []),
    { ...pulling, model: 'rowboat', unit: 3.2, dock: true, speed: 1.9, label: 'Ferry to Breuckelen', note: 'A regular rowed ferry has crossed here since 1642.', via: [[-74.0010, 40.7075], [-73.9937, 40.7029]] },
    { ...pulling, model: 'canoe', unit: 3.4, wait: 1, speed: 1.7, gap: 3500, label: 'Dugout canoe', note: 'The Lenape, whose land this was, travelled and traded along these shores by canoe.', room: 160, via: HUDSON },
    { ...pulling, model: 'canoe', unit: 3.4, wait: 1, speed: 1.7, gap: 3500, label: 'Dugout canoe', note: 'The Lenape, whose land this was, travelled and traded along these shores by canoe.', room: 120, via: EAST },
    { ...pulling, model: 'rowboat', unit: 3.2, wait: 1, speed: 1.9, gap: 9000, label: 'Small boat', note: 'The town made full use of the rivers around it.', room: 90, via: EAST },
    { ...pulling, model: 'sloop', wait: 1, speed: 2.4, gap: 9000, label: 'Small sailing boat', note: 'The town made full use of the rivers around it.', tint: '#ffffff', room: 300, via: HUDSON },
  ],
  1776: [
    ...country([['Bowery Lane', 'Boston Post Road'], ['Bloomingdale Road'], ['Jamaica Road'], ['Flatbush Road'], ['Gowanus Road'], ['King’s Highway'], ['Bushwick Road', 'Newtown Road'], ['Richmond Road'], ['Greenwich Road']], [['Bowery Lane', 'Boston Post Road'], ['Bloomingdale Road'], ['Jamaica Road']]),
    { ...pulling, model: 'sail-ferry', dock: true, speed: 2.2, label: 'Brooklyn Ferry', note: 'Boats had crossed here since 1642. Washington’s army got away across this stretch of river on the night of August 29, 1776.', via: [[-74.0025, 40.7065], [-73.9937, 40.7029]] },
    { ...pulling, model: 'sail-ferry', dock: true, speed: 2.4, label: 'Paulus Hook Ferry', note: 'To what is now Jersey City. It started in 1764.', via: [[-74.0125, 40.7110], [-74.0345, 40.7145]] },
    { ...pulling, model: 'sloop', wait: 1, speed: 2.6, from: 12.2, gap: 4200, label: 'Hudson River sloop', note: 'Sloops carried people and goods up and down the river.', tint: '#ffffff', room: 330, via: HUDSON },
    { ...pulling, model: 'rowboat', unit: 3.2, wait: 1, speed: 1.9, gap: 6000, label: 'Small boat', note: 'There was no bridge to Long Island. Everything crossed by boat.', room: 90, via: EAST },
  ],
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
    crossing('Fulton Ferry', [-74.0022, 40.7063], [-73.9935, 40.7040]),
    crossing('Catherine Ferry', [-73.9960, 40.7087], [-73.9905, 40.7038], '#4d7a8c'),
    crossing('Wall Street Ferry', [-74.0058, 40.7046], [-73.9985, 40.6965], '#5f8a5a'),
    crossing('South Ferry', [-74.0123, 40.7012], [-74.0020, 40.6925], '#c99a3f'),
    crossing('Hamilton Avenue Ferry', [-74.01305, 40.7008], [-74.0085, 40.6840], '#7c5f8f'),
    crossing('Roosevelt Street Ferry', [-73.9995, 40.7074], [-73.9692, 40.7098], '#4d7a8c'),
    crossing('Grand Street Ferry', [-73.9775, 40.7113], [-73.9660, 40.7158]),
    crossing('Houston Street Ferry', [-73.9735, 40.7178], [-73.9655, 40.7163], '#5f8a5a'),
    crossing('Tenth Street Ferry', [-73.9720, 40.7262], [-73.9620, 40.7300], '#c99a3f'),
    crossing('Twenty-third Street Ferry', [-73.9735, 40.7362], [-73.9620, 40.7302]),
    crossing('Hunters Point Ferry', [-73.9705, 40.7435], [-73.9610, 40.7425], '#4d7a8c'),
    crossing('Hoboken Ferry, Barclay Street', [-74.0125, 40.7145], [-74.0290, 40.7355], '#5f8a5a'),
    crossing('Hoboken Ferry, Canal Street', [-74.0100, 40.7259], [-74.0290, 40.7355], '#c99a3f'),
    crossing('Jersey City Ferry, Cortlandt Street', [-74.0135, 40.7110], [-74.0345, 40.7160]),
    crossing('Jersey City Ferry, Desbrosses Street', [-74.0105, 40.7235], [-74.0345, 40.7165], '#7c5f8f'),
    crossing('Pavonia Ferry', [-74.0125, 40.7165], [-74.0330, 40.7270], '#4d7a8c'),
    crossing('Weehawken Ferry', [-74.0035, 40.7620], [-74.0190, 40.7660]),
    { model: 'sidewheeler', on: 'water', unit: 2.6, from: 11.6, speed: 6.5, stop: 1e5, wait: 1, gap: 5200, label: 'Hudson River steamboat', note: 'Sidewheelers carried passengers up the river to Albany and the towns between.', tint: '#ffffff', room: 600, via: HUDSON, source: MILLER },
    { model: 'schooner', on: 'water', unit: 2.4, from: 12, speed: 3, stop: 1e5, wait: 1, gap: 2400, label: 'Schooner', note: 'Schooners worked along the coast with coal, brick, lumber and oysters.', tint: '#ffffff', via: EAST, source: 'National Park Service, Maritime Heritage theme study: large vessels (npgallery.nps.gov)' },
    { model: 'sloop', on: 'water', unit: 2.4, from: 12.4, speed: 2.6, stop: 1e5, wait: 1, gap: 3600, label: 'Hudson River sloop', note: 'Sloops brought brick, lumber and hay down the river to the city.', tint: '#ffffff', room: 330, via: HUDSON, source: 'Hudson River Maritime Museum (hrmm.org), Scenic Hudson' },
  ],
  1911: [
    // in two, for want of an unbroken Broadway between 17th and 45th Streets on this map
    { ...electric, label: 'Broadway streetcar', tint: '#c9a24f', via: [[-74.0129, 40.7056], [-74.0087, 40.7113], [-74.0010, 40.7205], [-73.9910, 40.7345]], by: on('Broadway') },
    { ...electric, label: 'Broadway streetcar', tint: '#c9a24f', via: [[-73.9843, 40.7610], [-73.9799, 40.7659]], by: on('Broadway') },
    { ...electric, label: 'Lexington Avenue streetcar', tint: '#7a8f5a', via: [[-73.9895, 40.7412], [-73.9838, 40.7397], [-73.9414, 40.7985], [-73.9497, 40.8020], [-73.9363, 40.8206]], by: on('East 23rd Street', 'Lexington Avenue', 'East 116th Street', 'West 116th Street', 'Lenox Avenue', 'Malcolm X Boulevard') },
    { ...electric, label: 'Fourth and Madison Avenues streetcar', tint: '#b5614a', via: [ParkRow, [-74.0003, 40.7170], [-73.9947, 40.7187], [-73.9905, 40.7295], [-73.9819, 40.7455], [-73.9779, 40.7519]], by: on('Park Row', 'Centre Street', 'Grand Street', 'Bowery', 'Cooper Square', '4th Avenue', 'Union Square East', 'Park Avenue South', 'Park Avenue') },
    { ...electric, label: 'Fourth and Madison Avenues streetcar', tint: '#b5614a', via: [[-73.9790, 40.7532], [-73.9347, 40.8133]], by: on('Madison Avenue') },
    { ...electric, label: 'Seventh Avenue streetcar', tint: '#5f8f7c', via: [[-73.9990, 40.7345], [-74.0009, 40.7363], [-73.9870, 40.7562]], by: on('Greenwich Avenue', '7th Avenue') },
    { ...electric, label: 'Eighth Avenue streetcar', tint: '#5b6f9e', via: [[-74.0077, 40.7235], [-74.0052, 40.7388], [-73.9819, 40.7680], [-73.9585, 40.8003]], by: on('Hudson Street', '8th Avenue', 'Central Park West', 'Frederick Douglass Boulevard') },
    { ...electric, label: 'Eighth Street streetcar', tint: '#a2557c', via: [[-74.0095, 40.7326], [-74.0003, 40.7338], [-73.9975, 40.7325], [-73.9910, 40.7300]], by: on('Christopher Street', 'Greenwich Avenue', 'West 8th Street', 'East 8th Street') },
    { ...electric, label: '14th Street streetcar', tint: '#c98a4a', via: [[-74.0060, 40.7407], [-73.9822, 40.7308]], by: on('West 14th Street', 'East 14th Street') },
    { ...electric, label: '23rd Street streetcar', tint: '#8c6f9e', via: [[-74.0068, 40.7487], [-73.9783, 40.7367]], by: on('West 23rd Street', 'East 23rd Street') },
    { ...electric, label: '34th Street streetcar', tint: '#6f8f6a', via: [[-73.9990, 40.7552], [-73.9738, 40.7443]], by: on('West 34th Street', 'East 34th Street') },
    { ...electric, label: '42nd Street streetcar', tint: '#b5614a', via: [[-74.0000, 40.7604], [-73.9697, 40.7488]], by: on('West 42nd Street', 'East 42nd Street') },
    { ...electric, label: '59th Street streetcar', tint: '#c9a24f', via: [[-73.9815, 40.7677], [-73.9617, 40.7592]], by: on('West 59th Street', 'Central Park South', 'East 59th Street', 'Columbus Circle') },
    { ...electric, label: '86th Street streetcar', tint: '#5b6f9e', via: [[-73.9690, 40.7856], [-73.9590, 40.7812], [-73.9515, 40.7781]], by: on('West 86th Street', 'East 86th Street', '86th Street Transverse', '86th Street Transverse Road') },
    { ...electric, label: '125th Street streetcar', tint: '#a2557c', via: [[-73.9581, 40.8158], [-73.9500, 40.8107], [-73.9335, 40.8037]], by: on('West 125th Street', 'East 125th Street', 'Dr. Martin Luther King Jr. Boulevard') },
    { ...car, label: 'Bleecker Street horsecar', note: 'Two horses pulled it. Most of the city had gone electric, but horses worked this line until July 1917.', tint: '#d9a13b', via: [[-74.0043, 40.7372], [-73.9950, 40.7258]], by: on('Bleecker Street'), source: LISTS },
    { ...electric, model: 'motor-coach', label: 'Fifth Avenue bus', note: 'A motor bus with an open top. They had taken over from horse-drawn stages by 1907, and there were never streetcars on the avenue.', tint: '#5f7a58', gap: 380, via: [[-73.9965, 40.7317], [-73.9581, 40.7850]], by: on('5th Avenue'), source: 'Wikipedia: Fifth Avenue Coach Company, Fourth and Madison Avenues Line' },
    { ...wired, label: 'Flatbush Avenue trolley', tint: '#c98a4a', via: [[-73.9825, 40.6905], [-73.9695, 40.6745], [-73.9632, 40.6620], [-73.9475, 40.6320], [-73.9300, 40.6165]], by: on('Flatbush Avenue', 'Grand Army Plaza', 'Plaza Street West', 'Plaza Street East') },
    { ...wired, label: 'DeKalb Avenue trolley', tint: '#5b6f9e', via: [[-73.9815, 40.6900], [-73.9180, 40.7035]], by: on('DeKalb Avenue') },
    { ...wired, label: 'Bergen Street trolley', tint: '#7a8f5a', via: [[-73.9930, 40.6872], [-73.9225, 40.6750]], by: on('Bergen Street') },
    { ...wired, label: 'Church Avenue trolley', tint: '#b5614a', via: [[-73.9797, 40.6440], [-73.9305, 40.6520], [-73.9130, 40.6560]], by: on('Church Avenue') },
    { ...wired, label: 'Coney Island Avenue trolley', tint: '#6f8f6a', via: [[-73.9715, 40.6500], [-73.9610, 40.5785]], by: on('Coney Island Avenue') },
    { model: 'island-ferry', on: 'water', dock: true, unit: 2.6, from: 11.6, speed: 6, stop: 1e5, wait: 45, gap: 3500, label: 'Staten Island Ferry', note: 'Boats from South Ferry to St. George. The city had run them itself since October 1905.', tint: '#d9a13b', via: [[-74.0125, 40.7000], [-74.0720, 40.6440]], source: 'Wikipedia: Staten Island Ferry' },
    boat('39th Street Ferry', 'This one ran from South Ferry until 1938.', [-74.0110, 40.6995], [-74.0170, 40.6595], '#c99a3f'),
    boat('Fulton Ferry', 'This one stopped in 1924.', [-74.0022, 40.7063], [-73.9935, 40.7040]),
    boat('Wall Street Ferry', 'This one ran from 1853 to 1912.', [-74.0058, 40.7046], [-73.9985, 40.6965], '#5f8a5a'),
    boat('34th Street Ferry', 'This one ran from 1859 to 1925, for Long Island trains.', [-73.9705, 40.7435], [-73.9610, 40.7425], '#4d7a8c'),
    boat('Astoria Ferry', 'This one ran until January 1919.', [-73.9410, 40.7795], [-73.9365, 40.7725], '#c99a3f'),
    boat('Liberty Street Ferry', 'This one met the trains of the Central Railroad of New Jersey, and ran until 1967.', [-74.0168, 40.7100], [-74.0345, 40.7075], '#5f8a5a'),
    boat('Jersey City Ferry, Cortlandt Street', 'This one met the trains of the Pennsylvania Railroad, and ran until 1949.', [-74.0135, 40.7110], [-74.0325, 40.7160]),
    boat('Desbrosses Street Ferry', 'This one ran from 1862 to 1930, for the Pennsylvania Railroad.', [-74.0105, 40.7235], [-74.0325, 40.7165], '#7c5f8f'),
    boat('Hoboken Ferry, Barclay Street', 'This one ran until 1967, for the Lackawanna Railroad.', [-74.0125, 40.7145], [-74.0275, 40.7350], '#5f8a5a'),
    boat('Christopher Street Ferry', 'This one ran to Hoboken from 1838 to 1955.', [-74.0112, 40.7330], [-74.0275, 40.7355], '#c99a3f'),
    boat('Pavonia Ferry', 'This one ran until 1958, for the Erie Railroad.', [-74.0140, 40.7168], [-74.0325, 40.7270], '#4d7a8c'),
    boat('Weehawken Ferry', 'This one ran from 42nd Street until 1959, for the West Shore Railroad.', [-74.0035, 40.7615], [-74.0180, 40.7660]),
    boat('125th Street Ferry', 'This one ran to Edgewater from 1903 to 1941.', [-73.9620, 40.8185], [-73.9745, 40.8220], '#5f8a5a'),
  ],
  1955: [
    { ...trolley, label: 'Church Avenue trolley', tint: '#6f8f6a', via: [[-74.0105, 40.6560], [-73.9895, 40.6447], [-73.9797, 40.6440], [-73.9305, 40.6520], [-73.9130, 40.6560]], by: on('39th Street', '14th Avenue', '15th Avenue', '16th Avenue', '37th Street', '36th Street', 'Church Avenue'), source: WIKI },
    { ...trolley, label: 'McDonald Avenue trolley', tint: '#6f8f6a', via: [[-73.9797, 40.6440], [-73.9740, 40.5905]], by: on('McDonald Avenue'), source: WIKI },
    { ...trolley, label: 'Coney Island Avenue trolley', tint: '#6f8f6a', via: [[-73.9715, 40.6500], [-73.9610, 40.5785]], by: on('Coney Island Avenue'), source: WIKI },
    { ...trolley, label: 'Queensboro Bridge trolley', tint: '#b5614a', via: [[-73.9640, 40.7600], [-73.9395, 40.7506]], source: WIKI },
    { model: 'island-ferry', on: 'water', dock: true, unit: 2.6, from: 11.6, speed: 6, stop: 1e5, wait: 45, gap: 3500, label: 'Staten Island Ferry', note: 'City boats from South Ferry to St. George. The ride cost a nickel.', tint: '#d9a13b', via: [[-74.0125, 40.7000], [-74.0720, 40.6440]], source: WIKI },
  ],
};
/** What went about with no line to keep to: how many ways, in which box, and what is met on them, by share. Where each goes is made up; that they were there is not. */
export type Strays = { box: { west: number; south: number; east: number; north: number }; ways: number; long: number; of: (Pick<Line, 'label' | 'note' | 'model' | 'tint' | 'gap' | 'speed'> & { share: number })[]; source: string };
const cart = { model: 'wagon', label: 'Horse and wagon', note: 'Nearly everything the city ate, burned or built with came through the streets like this.', gap: 420, speed: 1.9 }, carriage = { model: 'carriage', label: 'Horse and carriage', note: 'Private carriages were for those who could keep a horse in town.', gap: 480, speed: 3 };
const hauling = { ...cart, note: 'Wagons like this still brought the city its coal, ice and milk.', gap: 240 }, motorcar = { ...carriage, model: 'motorcar', label: 'Motorcar', note: 'Ford’s Model T had been on sale since 1908.', speed: 5.5, gap: 300 };
const OF1911: Strays['of'] = [
  { ...hauling, tint: '#8a6a4a', share: 3 }, { ...hauling, tint: '#6d7f5a', share: 2 }, { ...hauling, tint: '#7a4438', share: 2 },
  { ...carriage, label: 'Horse cab', note: 'For hire by the trip. Its rivals, the first gasoline taxis, came to New York in 1907.', gap: 300, tint: '#33363f', share: 1.6 },
  { ...motorcar, tint: '#31486b', share: 0.7 }, { ...motorcar, tint: '#7a2f2c', share: 0.6 }];
export const STRAYS: Record<number, Strays[]> = {
  1865: [{ box: { west: -74.018, south: 40.690, east: -73.965, north: 40.758 }, ways: 300, long: 800, of: [{ ...cart, tint: '#8a6a4a', share: 3 }, { ...cart, tint: '#6d7f5a', share: 2 }, { ...cart, tint: '#7d8791', share: 2 }, { ...carriage, tint: '#3f4a63', share: 1.5 }, { ...carriage, tint: '#6b3434', share: 1 }], source: MILLER }],
  // for every seven wagons, about two cabs and one car; thickest below 59th Street
  1911: [[{ west: -74.018, south: 40.700, east: -73.970, north: 40.766 }, 480], [{ west: -73.985, south: 40.766, east: -73.930, north: 40.812 }, 120], [{ west: -74.002, south: 40.676, east: -73.950, north: 40.702 }, 120]].map(([box, ways]) => ({ box, ways, long: 800, of: OF1911, source: 'Wikipedia: Taxi (New York, 1907); Ford Model T' }) as Strays),
};
