// Which landmarks stood in the year being baked. Today's map takes everything that has no entry in GONE.
import { ERA, GHOSTS } from '../city.ts';
/** today's models that also belong in earlier years: the year each was there from */
const SINCE: Record<string, number> = {
  'old-stone-house': 1699, 'conference-house': 1680, 'richmond-town': 1700, 'alice-austen': 1700, 'morris-jumel': 1765, 'queens-farm': 1772, 'navy-yard': 1801, battery: 1811, 'castle-williams': 1811, 'city-hall': 1812, 'poe-cottage': 1812,
  'sailors-snug': 1833, 'trinity-church': 1846, 'high-bridge': 1848, 'boro-hall': 1849, 'fire-watchtower': 1857, litchfield: 1857, 'cooper-union': 1859, 'fort-wadsworth': 1861, greenwood: 1863,
  belvedere: 1869, bethesda: 1873, 'jefferson-market': 1877, 'st-patricks': 1879, 'bk-bridge': 1883, domino: 1884, 'chelsea-hotel': 1884, dakota: 1884, liberty: 1886, 'carnegie-hall': 1891, montauk: 1891, 'gap-arch': 1892, 'washington-arch': 1892, ps1: 1892,
  columbia: 1897, 'grants-tomb': 1897, 'bk-museum': 1897, 'bronx-zoo': 1899, amnh: 1899, 'ellis-island': 1900, 'gould-library': 1901, met: 1902, nybg: 1902, flatiron: 1902, 'williamsburg-bridge': 1903, nyse: 1903, 'boathouse': 1907, 'plaza-hotel': 1907, 'hoboken-terminal': 1907, bam: 1908, 'manhattan-bridge': 1909, nypl: 1911, bbg: 1911,
  woolworth: 1913, 'grand-central': 1913, 'municipal-building': 1914, apollo: 1914, 'hell-gate': 1916, 'army-terminal': 1919, 'bush-terminal': 1905, 'wonder-wheel': 1920, stillwell: 1920, 'red-lighthouse': 1921, ikea: 1922, transfiguration: 1922, 'radiator-building': 1924, 'colgate-clock': 1924, cyclone: 1927, 'savings-bank': 1929, 'kings-theatre': 1929,
  chrysler: 1930, 'riverside-church': 1930, empire: 1931, gwb: 1931, 'floyd-bennett': 1931, 'radio-city': 1932, rock: 1933, smith9: 1933, zoo: 1935, 'sunset-park': 1936, 'orchard-beach': 1937, cloisters: 1938, moma: 1939, bandshell: 1939, parachute: 1939, 'airport-lga': 1939, 'bk-library': 1941, 'armstrong-house': 1943, 'airport-jfk': 1948, un: 1952, yankee: 1923, 'st-john': 1911,
};
/** models only the time machine has: from, and until */
export const GONE: Record<string, [number, number]> = {
  'halve-maen': [1609, 1610], nechtanc: [0, 1645], sapponckanican: [0, 1645], werpoes: [0, 1645], 'konaande-kongh': [0, 1645], shorakapok: [0, 1645], marechkawick: [0, 1645], keskachane: [0, 1645], 'collect-camp': [0, 1645], canarsie: [0, 1645], 'oyster-shore': [0, 1645],
  'fort-amsterdam': [1626, 1700], 'the-wall': [1653, 1699], 'stadt-huys': [1642, 1699], windmill: [1626, 1700], 'land-poort': [1653, 1699], 'white-hall': [1658, 1700], 'stuyvesant-farm': [1651, 1700], 'nieuw-haarlem': [1658, 1700], 'breuckelen-ferry': [1642, 1700], 'wyckoff-house': [1652, 1960], 'vlacke-bos': [1654, 1700], 'fluyt': [1640, 1680],
  'fort-george': [1700, 1790], 'st-pauls': [1766, 9999], 'old-trinity': [1698, 1777], 'old-city-hall': [1700, 1812], 'fraunces-tavern': [1719, 9999], 'kings-statue': [1770, 1777], 'kings-college': [1760, 1857], 'liberty-pole': [1766, 1777], 'fort-stirling': [1776, 1784], 'fort-washington': [1776, 1784], 'british-fleet': [1776, 1784], 'murray-hill': [1762, 1835], 'van-cortlandt': [1748, 9999], 'flushing-meeting': [1694, 9999], 'ferry-house': [1740, 1800],
  'castle-garden': [1855, 1890], 'barnum': [1841, 1866], 'stewart-store': [1846, 1980], 'grace-church': [1846, 9999], 'distributing-reservoir': [1842, 1900], 'central-park-works': [1858, 1868], 'plymouth-church': [1849, 9999], 'five-points': [1820, 1890], 'monitor-works': [1861, 1889], 'fulton-ferry': [1814, 1883], 'st-patricks-works': [1858, 1878], 'steamboat': [1850, 1900], 'tweed-works': [1861, 1880], 'draft-riots': [1863, 1866],
  'old-penn': [1910, 1963], singer: [1908, 1968], 'met-life-tower': [1909, 9999], 'garden-tower': [1890, 1925], 'times-tower': [1904, 1964], 'park-row': [1890, 1955], 'luna-park': [1903, 1944], dreamland: [1904, 1912], 'polo-grounds': [1891, 1964], 'asch-building': [1901, 9999], hippodrome: [1905, 1939], olympic: [1911, 1912], 'queensboro-bridge': [1909, 9999], 'lower-east-side': [1890, 1935], steeplechase: [1897, 1964], 'chelsea-piers': [1910, 1965],
  'ebbets-field': [1913, 1960], 'third-ave-el': [1945, 1956], 'old-garden': [1925, 1968], 'lever-house': [1952, 9999], 'old-met': [1883, 1967], 'united-states': [1952, 1969], 'radio-row': [1921, 1966], 'washington-market': [1884, 1962], 'levy-bakery': [1888, 1979], 'triborough': [1936, 9999], 'whitestone': [1939, 9999],
};
/** models for certain years only: many are places about which a first and a last year aren't known */
export const IN: Record<string, number[]> = {
  nipinichsen: [1609], snakapins: [1609], 'wickquasgeck-trail': [1609], colman: [1609], 'rechqua-akie': [1609], mespeatches: [1609], 'beaver-pond': [1609], 'wards-point': [1609], 'split-rock': [1609], minetta: [1609], 'hunter-island': [1609], 'little-neck': [1609], 'hell-gate-water': [1609],
  nayack: [1609, 1660],
  'flushing-remonstrance': [1660], 'company-slave-house': [1660], 'angola-farm': [1660], 'kip-house': [1660], 'brouwer-mill': [1660], 'staten-island-1660': [1660],
  'rose-and-crown': [1776], 'prison-ship': [1776], 'margaret-corbin': [1776], 'shearith-israel': [1776], 'livingston-sugar-house': [1776], 'harlem-heights-field': [1776], 'kings-bridge': [1776], 'hunts-point-burials': [1776], 'jamaica-stone-church': [1776], 'howards-tavern': [1776], 'battle-pass': [1776], 'gerritsen-mill': [1776], turtle: [1776], 'inwood-tulip': [1776],
  'bowne-house': [1776, 1865],
  'sandy-ground': [1865, 1911],
  'hart-island': [1865], 'smallpox-hospital': [1865], 'blackwells-asylum': [1865], 'union-grounds': [1865], 'calvary-cemetery': [1865], 'winter-garden-1850': [1865], 'ny-infirmary': [1865], 'bowery-theatre': [1865], 'fort-schuyler': [1865], fonthill: [1865], 'jones-wood': [1865], 'fulton-fish-market': [1865],
  'hilltop-park': [1911], 'sheepshead-bay-track': [1911], 'fort-george-park': [1911], 'north-beach': [1911], happyland: [1911], 'north-brother': [1911], 'barren-island': [1911], 'steinway-village': [1911], 'st-philips-harlem': [1911], 'webster-hall': [1911], 'hudson-terminal': [1911], 'city-hall-post-office': [1911], 'old-waldorf': [1911], vitagraph: [1911], 'chinese-theatre-doyers': [1911],
  'savoy-ballroom': [1955], 'hotel-theresa': [1955], abyssinian: [1955], 'la-marqueta': [1955], 'casa-amadeo': [1955], 'teatro-puerto-rico': [1955], 'stuyvesant-town': [1955], 'the-coops': [1955], 'sea-view-hospital': [1955], 'fresh-kills-landfill': [1955], 'rheingold-brewery': [1955], 'rockaways-playland': [1955], 'lewisohn-stadium': [1955], 'addisleigh-park': [1955], 'forest-hills-tennis': [1955], 'library-135th': [1955],
};
/** where or what it was then, if not what it is now */
const THEN: Record<string, { lon?: number; lat?: number; name?: string; rank?: 1 | 2 | 3 | 4; scale?: number }> = {
  yankee: { lon: -73.9283, lat: 40.8270 }, 'airport-jfk': { name: 'Idlewild Airport' }, 'wonder-wheel': { name: 'Wonder Wheel' }, 'boro-hall': { name: 'City Hall, Brooklyn' }, 'navy-yard': { rank: 3 },
  liberty: { name: 'Statue of Liberty' }, 'st-john': { name: 'St. John the Divine (unfinished)' }, 'army-terminal': { name: 'Brooklyn Army Base' }, ikea: { name: 'Red Hook Grain Terminal' }, ps1: { name: 'First Ward School' }, nyse: { name: 'New York Stock Exchange' }, 'bush-terminal': { name: 'Bush Terminal' },
};
/** the fort at the Battery was Castle Garden, then (1896-1941) the Aquarium */
const AQUARIUM = !!ERA && ERA.year >= 1896 && ERA.year < 1941;
export const stood = (id: string) => { if (id in IN) return GHOSTS || (!!ERA && IN[id].includes(ERA.year)); if (GHOSTS) return id in GONE || ['yankee', 'trylon', 'shea'].includes(id); if (id === 'battery' && ERA && ERA.year < 1896) return false; const g = GONE[id]; if (!ERA) return !g; const from = g ? g[0] : SINCE[id]; return from !== undefined && from <= ERA.year && ERA.year < (g ? g[1] : 9999); };
export const then = (id: string) => { const t = !ERA ? undefined : id === 'battery' && AQUARIUM ? { name: 'New York Aquarium' } : THEN[id]; return t && !(id === 'boro-hall' && ERA!.year > 1897) ? t : {}; };
