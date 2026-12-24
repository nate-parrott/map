// Where things were: drawn by hand from period maps' general outlines, lon/lat. Approximate, and only used for past years.
import type { Pt } from '../osm.ts';
type Patch = { kind: string; from: number; to: number; pts: Pt[]; /** lies on top of the water, too */ over?: true };

type Around = { west: number; south: number; east: number; north: number };
const MANHATTAN: Around = { west: -74.022, south: 40.699, east: -73.930, north: 40.815 }, TIP: Around = { west: -74.022, south: 40.698, east: -73.975, north: 40.722 };
/** Where the streets are baked close up (z15 on); elsewhere z14 has to do. */
export const CLOSE: Record<string, Around[]> = {
  1609: [TIP], 1660: [TIP], 1776: [{ ...TIP, south: 40.694, north: 40.735 }],
  1865: [{ west: -74.022, south: 40.680, east: -73.950, north: 40.772 }],
  1911: [MANHATTAN, { west: -74.005, south: 40.680, east: -73.950, north: 40.710 }, { west: -73.995, south: 40.572, east: -73.965, north: 40.580 }],
  1955: [MANHATTAN, { west: -74.005, south: 40.655, east: -73.945, north: 40.710 }, { west: -73.995, south: 40.572, east: -73.965, north: 40.580 }, { west: -73.945, south: 40.822, east: -73.915, north: 40.835 }],
};
/** What is baked at z13 and z14. */
export const WIDE: Around = { west: -74.085, south: 40.566, east: -73.875, north: 40.880 };
/** Built-up ground, by the first year it is this large. */
export const TOWNS: { from: number; pts: Pt[] }[] = [
  { from: 1640, pts: [[-74.0195, 40.6995], [-74.0078, 40.6995], [-74.0076, 40.7054], [-74.0121, 40.7080], [-74.0152, 40.7092]] }, // inside the wall
  { from: 1650, pts: [[-73.9955, 40.7038], [-73.9925, 40.7038], [-73.9900, 40.7000], [-73.9922, 40.6992]] }, // the Brooklyn ferry
  { from: 1760, pts: [[-74.0190, 40.6995], [-74.0060, 40.6995], [-73.9960, 40.7065], [-73.9880, 40.7098], [-73.9868, 40.7135], [-73.9925, 40.7178], [-73.9990, 40.7166], [-74.0045, 40.7146], [-74.0110, 40.7165], [-74.0150, 40.7150]] },
  { from: 1760, pts: [[-73.9975, 40.7045], [-73.9905, 40.7045], [-73.9885, 40.6985], [-73.9935, 40.6965]] },
  { from: 1850, pts: [[-74.0210, 40.6990], [-73.9900, 40.7050], [-73.9690, 40.7090], [-73.9680, 40.7290], [-73.9690, 40.7440], [-73.9660, 40.7545], [-73.9800, 40.7605], [-73.9985, 40.7680], [-74.0060, 40.7500], [-74.0130, 40.7400], [-74.0200, 40.7100]] },
  { from: 1850, pts: [[-74.0030, 40.7050], [-73.9840, 40.7060], [-73.9780, 40.6980], [-73.9600, 40.6985], [-73.9580, 40.6880], [-73.9740, 40.6840], [-73.9830, 40.6775], [-74.0030, 40.6800], [-74.0080, 40.6900]] },
  { from: 1850, pts: [[-73.9730, 40.7180], [-73.9640, 40.7245], [-73.9590, 40.7300], [-73.9520, 40.7300], [-73.9440, 40.7150], [-73.9440, 40.7020], [-73.9660, 40.7030]] },
  { from: 1850, pts: [[-74.0420, 40.7110], [-74.0290, 40.7110], [-74.0290, 40.7270], [-74.0440, 40.7270]] },
  { from: 1850, pts: [[-74.0400, 40.7350], [-74.0240, 40.7350], [-74.0220, 40.7510], [-74.0340, 40.7510]] },
  { from: 1850, pts: [[-73.9420, 40.7985], [-73.9330, 40.7985], [-73.9330, 40.8080], [-73.9430, 40.8080]] },
  { from: 1850, pts: [[-74.0790, 40.6360], [-74.0710, 40.6360], [-74.0720, 40.6460], [-74.0800, 40.6460]] },
];
/** Country roads, before there were streets. `to`: gone or built over by then. */
export const ROADS: { name: Record<number, string> | string; from: number; to: number; pts: Pt[] }[] = [
  { name: { 1609: 'Wickquasgeck Trail', 1660: 'Heere Wegh', 1700: 'Bowery Lane' }, from: 0, to: 1850, pts: [[-74.0122, 40.7080], [-74.0089, 40.7115], [-74.0050, 40.7128], [-73.9985, 40.7140], [-73.9927, 40.7235], [-73.9907, 40.7290], [-73.9895, 40.7360], [-73.9880, 40.7420]] },
  { name: { 1609: 'Wickquasgeck Trail', 1660: 'Road to Haarlem', 1700: 'Boston Post Road' }, from: 0, to: 1870, pts: [[-73.9880, 40.7420], [-73.9790, 40.7500], [-73.9705, 40.7600], [-73.9625, 40.7710], [-73.9560, 40.7820], [-73.9500, 40.7930], [-73.9478, 40.8030], [-73.9530, 40.8130], [-73.9455, 40.8270], [-73.9390, 40.8400], [-73.9335, 40.8520], [-73.9265, 40.8640], [-73.9120, 40.8750]] },
  { name: 'Bloomingdale Road', from: 1703, to: 1870, pts: [[-73.9880, 40.7420], [-73.9870, 40.7520], [-73.9840, 40.7620], [-73.9815, 40.7690], [-73.9790, 40.7790], [-73.9735, 40.7910], [-73.9690, 40.8010], [-73.9620, 40.8110], [-73.9535, 40.8200]] },
  { name: { 1660: 'Sapokanikan path', 1700: 'Greenwich Road' }, from: 0, to: 1800, pts: [[-74.0122, 40.7120], [-74.0100, 40.7200], [-74.0085, 40.7290], [-74.0060, 40.7360]] },
  { name: { 1609: 'Mechawanienk Trail', 1660: 'Ferry Road', 1700: 'Jamaica Road' }, from: 0, to: 1900, pts: [[-73.9945, 40.7030], [-73.9910, 40.6990], [-73.9895, 40.6925], [-73.9790, 40.6885], [-73.9700, 40.6835], [-73.9580, 40.6810], [-73.9500, 40.6800], [-73.9300, 40.6790], [-73.9050, 40.6765], [-73.8800, 40.6830], [-73.8400, 40.6960], [-73.8114, 40.7022], [-73.8069, 40.7018], [-73.8003, 40.7033], [-73.7931, 40.7062], [-73.7700, 40.7120], [-73.7300, 40.7250]] },
  { name: 'Flatbush Road', from: 1640, to: 1900, pts: [[-73.9790, 40.6885], [-73.9770, 40.6840], [-73.9690, 40.6720], [-73.9632, 40.6640], [-73.9608, 40.6610], [-73.9605, 40.6584], [-73.9601, 40.6565], [-73.9593, 40.6529], [-73.9586, 40.6498], [-73.9581, 40.6476], [-73.9579, 40.6442], [-73.9576, 40.6427], [-73.9536, 40.6384], [-73.9456, 40.6309], [-73.9383, 40.6240]] },
  { name: 'Gowanus Road', from: 1640, to: 1870, pts: [[-73.9790, 40.6860], [-73.9850, 40.6790], [-73.9900, 40.6690], [-73.9990, 40.6580], [-74.0130, 40.6430], [-74.0270, 40.6230]] },
  { name: 'King’s Highway', from: 1700, to: 1900, pts: [[-73.9050, 40.6765], [-73.9120, 40.6600], [-73.9270, 40.6420], [-73.9327, 40.6291], [-73.9326, 40.6264], [-73.9352, 40.6241], [-73.9375, 40.6222], [-73.9410, 40.6204], [-73.9600, 40.6080], [-73.9800, 40.6040], [-73.9992, 40.6071], [-74.0027, 40.6096], [-74.0060, 40.6113], [-74.0083, 40.6126], [-74.0270, 40.6230]] },
  { name: 'Bushwick Road', from: 1660, to: 1860, pts: [[-73.9640, 40.7120], [-73.9500, 40.7141], [-73.9422, 40.7147], [-73.9416, 40.7137], [-73.9400, 40.7112], [-73.9280, 40.7030], [-73.9130, 40.6930], [-73.9000, 40.6830], [-73.9050, 40.6765]] },
  { name: 'Newtown Road', from: 1660, to: 1900, pts: [[-73.9422, 40.7150], [-73.9364, 40.7167], [-73.9150, 40.7230], [-73.8835, 40.7339], [-73.8775, 40.7366], [-73.8779, 40.7394], [-73.8736, 40.7425], [-73.8550, 40.7500], [-73.8400, 40.7600], [-73.8344, 40.7627], [-73.8317, 40.7628]] },
  { name: 'Hell Gate Ferry Road', from: 1700, to: 1900, pts: [[-73.8787, 40.7401], [-73.9000, 40.7530], [-73.9220, 40.7700], [-73.9340, 40.7730]] },
  { name: 'Richmond Road', from: 1680, to: 1900, pts: [[-74.0730, 40.6270], [-74.0900, 40.6000], [-74.1200, 40.5830], [-74.1383, 40.5728], [-74.1457, 40.5719], [-74.1479, 40.5709], [-74.1550, 40.5650], [-74.2000, 40.5400], [-74.2450, 40.5100]] },
  { name: 'Boston Post Road', from: 1673, to: 1900, pts: [[-73.9080, 40.8770], [-73.8900, 40.8700], [-73.8650, 40.8750], [-73.8311, 40.8848], [-73.8280, 40.8868], [-73.8272, 40.8908], [-73.8262, 40.8925], [-73.8000, 40.9050]] },
  { name: 'Westchester Path', from: 0, to: 1900, pts: [[-73.9080, 40.8770], [-73.8900, 40.8600], [-73.8650, 40.8450], [-73.8488, 40.8430], [-73.8430, 40.8412]] },
  { name: 'Hackensack Road', from: 1700, to: 1900, pts: [[-74.0330, 40.7160], [-74.0600, 40.7320], [-74.0480, 40.7600], [-74.0250, 40.7850], [-73.9950, 40.8200]] },
];
/** Brooks as they ran before they were buried: middle line, and half their width in metres. */
export const BROOKS: { to: number; half: number; pts: Pt[] }[] = [
  { to: 1820, half: 7, pts: [[-73.9925, 40.7395], [-73.9965, 40.7335], [-74.0000, 40.7305], [-74.0045, 40.7275], [-74.0095, 40.7265], [-74.0120, 40.7268]] }, // Minetta Brook
  { to: 1860, half: 7, pts: [[-73.9770, 40.7790], [-73.9680, 40.7755], [-73.9600, 40.7720], [-73.9520, 40.7700], [-73.9480, 40.7690]] }, // Saw Kill
  { to: 1860, half: 11, pts: [[-73.9570, 40.7985], [-73.9500, 40.7975], [-73.9450, 40.7965], [-73.9390, 40.7935], [-73.9350, 40.7925]] }, // Harlem Creek
  { to: 1800, half: 9, pts: [[-74.0022, 40.7170], [-74.0045, 40.7200], [-74.0070, 40.7225], [-74.0110, 40.7255]] }, // out of the Collect to the Hudson
  { to: 1770, half: 6, pts: [[-74.0008, 40.7140], [-73.9990, 40.7118], [-73.9983, 40.7085]] }, // Old Wreck Brook
  { to: 1850, half: 7, pts: [[-73.9880, 40.7570], [-73.9930, 40.7590], [-73.9975, 40.7605], [-74.0025, 40.7625]] }, // the Great Kill
  { to: 1676, half: 8, pts: [[-74.0114, 40.7030], [-74.0117, 40.7043], [-74.0113, 40.7056]] }, // the canal up Broad Street
  { to: 1868, half: 16, pts: [[-73.9985, 40.6680], [-73.9955, 40.6720], [-73.9905, 40.6745], [-73.9880, 40.6790], [-73.9860, 40.6820]] }, // Gowanus Creek
  { to: 1914, half: 16, pts: [[-73.9088, 40.8748], [-73.9052, 40.8764], [-73.9048, 40.8782], [-73.9062, 40.8788], [-73.9092, 40.8794], [-73.9128, 40.8785], [-73.9165, 40.8762]] }, // Spuyten Duyvil Creek, the long way round Marble Hill
];
/** Ground that was something else. */
export const PATCHES: Patch[] = [
  { kind: 'grass', over: true, from: 0, to: 1895, pts: [[-73.9168, 40.8757], [-73.9160, 40.8738], [-73.9098, 40.8724], [-73.9090, 40.8740], [-73.9105, 40.8755]] }, // before the ship canal
  { kind: 'residential', from: 1850, to: 1925, pts: [[-73.9450, 40.8395], [-73.9400, 40.8375], [-73.9376, 40.8405], [-73.9430, 40.8432]] }, // before the medical center, Washington Heights
  // working waterfronts and streets where there are lawns now
  { kind: 'industrial', from: 1850, to: 1990, pts: [[-74.0170, 40.7050], [-74.0125, 40.7190], [-74.0095, 40.7290], [-74.0075, 40.7420], [-74.0060, 40.7490], [-73.9960, 40.7630], [-73.9915, 40.7715], [-73.9965, 40.7740], [-74.0150, 40.7550], [-74.0200, 40.7350], [-74.0220, 40.7050]] },
  { kind: 'railyard', from: 1850, to: 2005, pts: [[-74.0060, 40.7528], [-73.9995, 40.7520], [-73.9985, 40.7565], [-74.0030, 40.7590], [-74.0078, 40.7540]] },
  { kind: 'industrial', from: 1850, to: 1936, pts: [[-73.9790, 40.7100], [-73.9760, 40.7190], [-73.9745, 40.7285], [-73.9760, 40.7360], [-73.9715, 40.7440], [-73.9670, 40.7520], [-73.9590, 40.7590], [-73.9560, 40.7580], [-73.9680, 40.7420], [-73.9700, 40.7280], [-73.9700, 40.7190], [-73.9720, 40.7095]] },
  { kind: 'residential', from: 1850, to: 1945, pts: [[-73.9825, 40.7312], [-73.9740, 40.7276], [-73.9735, 40.7350], [-73.9777, 40.7373]] }, // Stuyvesant Town
  // the Jersey side before its slips, filled land and rail yards: open water, and salt marsh behind it
  { kind: 'water', from: 0, to: 1835, pts: [[-74.0195, 40.7660], [-74.0265, 40.7560], [-74.0280, 40.7500], [-74.0240, 40.7450], [-74.0245, 40.7400], [-74.0325, 40.7340], [-74.0385, 40.7280], [-74.0350, 40.7230], [-74.0355, 40.7145], [-74.0430, 40.7110], [-74.0600, 40.7060], [-74.0720, 40.6960], [-74.0790, 40.6840], [-74.0890, 40.6700], [-74.0830, 40.6520], [-74.0600, 40.6560], [-74.0300, 40.7000], [-74.0200, 40.7300], [-74.0120, 40.7600]] },
  // and Red Hook and Gowanus Bay
  { kind: 'water', from: 0, to: 1845, pts: [[-74.0230, 40.6880], [-74.0120, 40.6850], [-74.0070, 40.6815], [-74.0125, 40.6765], [-74.0090, 40.6715], [-74.0010, 40.6715], [-73.9985, 40.6660], [-74.0050, 40.6600], [-74.0150, 40.6525], [-74.0250, 40.6460], [-74.0330, 40.6520], [-74.0280, 40.6720]] },
  { kind: 'wetland', over: true, from: 0, to: 1835, pts: [[-74.0280, 40.7500], [-74.0245, 40.7400], [-74.0325, 40.7340], [-74.0385, 40.7280], [-74.0430, 40.7290], [-74.0410, 40.7400], [-74.0360, 40.7510]] },
  { kind: 'wetland', over: true, from: 0, to: 1835, pts: [[-74.0430, 40.7110], [-74.0600, 40.7060], [-74.0720, 40.6960], [-74.0790, 40.6840], [-74.0840, 40.6880], [-74.0760, 40.7020], [-74.0620, 40.7130], [-74.0460, 40.7170]] },
  { kind: 'wetland', from: 0, to: 1870, pts: [[-73.9480, 40.7900], [-73.9390, 40.7850], [-73.9330, 40.7930], [-73.9400, 40.8000], [-73.9520, 40.7990]] },
  { kind: 'wetland', from: 0, to: 1800, pts: [[-74.0030, 40.7175], [-74.0010, 40.7200], [-74.0060, 40.7255], [-74.0118, 40.7265], [-74.0112, 40.7215], [-74.0060, 40.7190]] },
  { kind: 'wetland', from: 0, to: 1840, pts: [[-73.9790, 40.7180], [-73.9730, 40.7200], [-73.9720, 40.7290], [-73.9770, 40.7300], [-73.9810, 40.7240]] },
  { kind: 'wetland', from: 0, to: 1870, pts: [[-74.0060, 40.6680], [-73.9970, 40.6660], [-73.9850, 40.6760], [-73.9850, 40.6830], [-73.9920, 40.6810], [-74.0000, 40.6760]] },
  { kind: 'wetland', from: 0, to: 1850, pts: [[-74.0180, 40.6790], [-74.0050, 40.6840], [-74.0020, 40.6770], [-74.0100, 40.6700], [-74.0190, 40.6740]] },
  { kind: 'wetland', from: 0, to: 1920, pts: [[-73.8560, 40.7620], [-73.8380, 40.7620], [-73.8330, 40.7440], [-73.8280, 40.7250], [-73.8420, 40.7230], [-73.8520, 40.7430]] },
  { kind: 'wetland', from: 0, to: 1947, pts: [[-73.8260, 40.6590], [-73.7880, 40.6650], [-73.7480, 40.6530], [-73.7480, 40.6330], [-73.7750, 40.6200], [-73.8240, 40.6420]] }, // before Idlewild
  { kind: 'wetland', from: 0, to: 1928, pts: [[-73.9080, 40.6060], [-73.8850, 40.6060], [-73.8780, 40.5880], [-73.8950, 40.5760], [-73.9120, 40.5840]] }, // Barren Island
  { kind: 'water', from: 0, to: 1937, pts: [[-73.8920, 40.7760], [-73.8860, 40.7690], [-73.8730, 40.7700], [-73.8580, 40.7650], [-73.8530, 40.7720], [-73.8600, 40.7850], [-73.8800, 40.7880]] }, // before LaGuardia
  { kind: 'wetland', from: 0, to: 1880, pts: [[-73.9560, 40.7380], [-73.9420, 40.7300], [-73.9250, 40.7220], [-73.9180, 40.7260], [-73.9330, 40.7400], [-73.9520, 40.7440]] },
  { kind: 'wetland', from: 0, to: 1950, pts: [[-74.2000, 40.5700], [-74.1760, 40.5500], [-74.1650, 40.5700], [-74.1800, 40.6050], [-74.1980, 40.6100]] },
  { kind: 'wetland', from: 0, to: 1925, pts: [[-74.2050, 40.7150], [-74.1500, 40.7150], [-74.1450, 40.6650], [-74.1900, 40.6600]] }, // Newark marshes
];
/** Lines a little inland that piers reach out from: which way (degrees from east, counter-clockwise), metres apart, how long. */
export const PIERS: { from: number; to: number; out: number; gap: number; long: [number, number]; pts: Pt[] }[] = [
  { from: 1750, to: 1850, out: -50, gap: 95, long: [35, 65], pts: [[-74.0125, 40.7035], [-74.0060, 40.7060], [-73.9985, 40.7095], [-73.9900, 40.7112]] },
  { from: 1850, to: 1965, out: 175, gap: 88, long: [150, 235], pts: [[-74.0135, 40.7070], [-74.0095, 40.7270], [-74.0060, 40.7420], [-74.0035, 40.7490], [-73.9925, 40.7690]] },
  { from: 1850, to: 1955, out: -55, gap: 84, long: [90, 150], pts: [[-74.0110, 40.7035], [-74.0045, 40.7065], [-73.9970, 40.7100], [-73.9860, 40.7112], [-73.9790, 40.7125]] },
  { from: 1850, to: 1970, out: 155, gap: 115, long: [120, 190], pts: [[-73.9990, 40.6880], [-73.9965, 40.6990]] },
  { from: 1895, to: 1970, out: 140, gap: 120, long: [240, 330], pts: [[-74.0060, 40.6610], [-74.0210, 40.6460]] },
  { from: 1860, to: 1970, out: 5, gap: 110, long: [180, 260], pts: [[-74.0300, 40.7370], [-74.0265, 40.7500]] },
];
/** Bridges over water by the year they opened; any other is left out. */
export const BRIDGES: [RegExp, number][] = [
  [/High Bridge/, 1848], [/Brooklyn Bridge/, 1883], [/Washington Bridge$/, 1888], [/Macombs/, 1895], [/Third Avenue|3rd Avenue/, 1898], [/University Heights/, 1908], [/Williamsburg Bridge/, 1903], [/Willis/, 1901],
  [/Broadway Bridge/, 1895], [/145th/, 1905], [/Madison Avenue/, 1910], [/Queensboro|Koch/, 1909], [/Manhattan Bridge/, 1909], [/Pulaski/, 1954], [/George Washington/, 1931], [/Triborough|Kennedy Bridge/, 1936], [/Henry Hudson/, 1936],
  [/Kosciuszko/, 1939], [/Whitestone/, 1939], [/Marine Parkway|Hodges/, 1937], [/Cross Bay/, 1939], [/Bayonne/, 1931], [/Goethals/, 1928], [/Outerbridge/, 1928], [/Roosevelt Island Bridge|36th Avenue/, 1955], [/Union Street|Carroll Street|3rd Street|9th Street/, 1889], [/Pelham|Shore Road/, 1908], [/Grand Street|Metropolitan/, 1903],
];
/** Highways that came later than 1955. */
export const LATER = /Staten Island Expressway|West Shore|Korean War|Luther King|Prospect Expressway|Nassau Expressway|Bruckner Expressway|Sheridan|Clearview|Throgs Neck|Verrazz|New Jersey Turnpike|Trans-Manhattan|Newark Bay/;
/** Avenues with a train overhead, and between which latitudes. */
export const ELS: { road: RegExp; from: number; to: number; south: number; north: number; west?: number; east?: number }[] = [
  { road: /^(3rd|Third) Avenue$/, from: 1878, to: 1956, south: 40.7290, north: 40.8060, west: -73.995 },
  { road: /^Bowery$/, from: 1878, to: 1956, south: 40.7135, north: 40.7295 },
  { road: /^(2nd|Second) Avenue$/, from: 1880, to: 1942, south: 40.7430, north: 40.8060, west: -73.99 },
  { road: /^Allen Street$|^(1st|First) Avenue$/, from: 1880, to: 1942, south: 40.7140, north: 40.7440, west: -73.996 },
  { road: /^(6th Avenue|Avenue of the Americas|West Broadway)$/, from: 1878, to: 1939, south: 40.7120, north: 40.7590, west: -74.015 },
  { road: /^(9th Avenue|Columbus Avenue)$/, from: 1870, to: 1940, south: 40.7400, north: 40.8010, west: -74.015, east: -73.955 },
  { road: /^Greenwich Street$/, from: 1868, to: 1940, south: 40.7040, north: 40.7410 },
  { road: /^(Frederick Douglass Boulevard|8th Avenue)$/, from: 1879, to: 1940, south: 40.8005, north: 40.8310, west: -73.96, east: -73.93 },
  { road: /^Myrtle Avenue$/, from: 1888, to: 1969, south: 40.68, north: 40.70, west: -73.99, east: -73.92 },
  { road: /^Fulton Street$/, from: 1888, to: 1940, south: 40.6740, north: 40.7000, west: -73.993, east: -73.90 },
];
/** What a street was called; the first year of it. */
export const NAMES: { from: number; to: number; of: Record<string, string> }[] = [
  { from: 1640, to: 1665, of: { Broadway: 'Heere Straet', 'Broad Street': 'Heere Gracht', 'Pearl Street': 'Perel Straet', 'Stone Street': 'Brouwer Straet', 'Wall Street': 'De Cingel', 'Beaver Street': 'Bever Gracht', 'Bridge Street': 'Brugh Straet', 'William Street': 'Smee Straet', 'Marketfield Street': 'Marckvelt', 'Whitehall Street': 'Marckvelt', 'South William Street': 'Slyck Steegh', 'New Street': 'Nieuw Straet' } },
  { from: 1700, to: 1783, of: { Broadway: 'Broad Way', 'Liberty Street': 'Crown Street', 'Pine Street': 'King Street', 'Cedar Street': 'Little Queen Street', 'Pearl Street': 'Queen Street', 'William Street': 'Smith Street', 'Hanover Street': 'Hanover Square', 'Centre Street': 'Magazine Street', 'Nassau Street': 'Nassau Street', 'Bowery': 'Bowery Lane', 'Duane Street': 'Barley Street', 'West Broadway': 'Chapel Street' } },
  { from: 1850, to: 1945, of: { 'Avenue of the Americas': '6th Avenue', 'Park Avenue': '4th Avenue', 'Columbus Avenue': '9th Avenue', 'Amsterdam Avenue': '10th Avenue', 'Lafayette Street': 'Lafayette Place', 'Park Avenue South': '4th Avenue', 'Adam Clayton Powell Jr. Boulevard': '7th Avenue', 'Malcolm X Boulevard': 'Lenox Avenue', 'Frederick Douglass Boulevard': '8th Avenue' } },
  { from: 1945, to: 1970, of: { 'Adam Clayton Powell Jr. Boulevard': '7th Avenue', 'Malcolm X Boulevard': 'Lenox Avenue', 'Frederick Douglass Boulevard': '8th Avenue', 'Park Avenue South': '4th Avenue' } },
];
/** Streets of today inside the old town that weren't there yet. */
export const NOT_YET: { to: number; road: RegExp }[] = [
  { to: 1700, road: /^(Exchange Place|Hanover|Mill Lane|Water|Front|South|State|Battery|Trinity|Rector|Morris|Greenwich|Washington|West|Coenties|Old Slip|Gouverneur|Moore|Broadway Alley|Cuyler)/ },
  { to: 1800, road: /^(West|Washington|South|Front|FDR|Worth|Centre|Park Row|Church|Trinity|Avenue of|6th|Canal|Baxter|Mott|Mulberry|Elizabeth|Lafayette|Columbus|Foley|Pike|Allen|Kenmare|Delancey|Broome|Battery Place)/ },
  { to: 1900, road: /^(Kenmare|Delancey Street South|Trinity Place|Battery Place|Holland|Lincoln|Lenox|Vesey Place|North End|South End|River Terrace|Liberty Place|Murray Hill|Sutton|Asser|Beekman Place|United Nations|Riverside|Joe DiMaggio)/ },
];
/** Lenape places: a clearing with planting fields around it. */
export const VILLAGES: Pt[] = [[-73.9790, 40.7125], [-74.0070, 40.7375], [-74.0000, 40.7178], [-73.9455, 40.7955], [-73.9245, 40.8690], [-73.9895, 40.6935], [-73.9040, 40.6370], [-73.9440, 40.6280], [-73.8480, 40.8110], [-73.8870, 40.6630],
  [-73.9185, 40.8815], [-74.0300, 40.6085], [-73.7600, 40.6030], [-73.9025, 40.7325], [-73.7531, 40.7650], [-74.2505, 40.4998]];
