// What a street was called in a past year. The base map only knows today's names, so each street here gets the name it went
// by then, or (where nothing sure is known) no name at all: an unnamed street is right in every year, a wrong name is not.

/** west, south, east, north; or a ring of corners */
type Area = [number, number, number, number] | [number, number][];
export type Call = { name?: string; gone?: boolean };

const MANHATTAN: Area = [[-74.022, 40.698], [-74.003, 40.7015], [-73.973, 40.709], [-73.969, 40.729], [-73.962, 40.747], [-73.9425, 40.771], [-73.938, 40.780], [-73.928, 40.7935], [-73.932, 40.8075], [-73.9335, 40.835], [-73.921, 40.856], [-73.9095, 40.8725], [-73.914, 40.879], [-73.932, 40.880], [-73.955, 40.845], [-74.013, 40.757], [-74.022, 40.712]];
const QUEENS: Area = [[-73.9625, 40.7385], [-73.952, 40.753], [-73.943, 40.763], [-73.937, 40.772], [-73.936, 40.778], [-73.925, 40.786], [-73.90, 40.79], [-73.7, 40.80], [-73.7, 40.54], [-73.945, 40.565], [-73.86, 40.575], [-73.86, 40.645], [-73.868, 40.695], [-73.896, 40.683], [-73.905, 40.692], [-73.912, 40.700], [-73.921, 40.708], [-73.924, 40.713], [-73.923, 40.722], [-73.935, 40.729], [-73.945, 40.737]];
const BROOKLYN: Area = [-74.045, 40.565, -73.855, 40.7395], BRONX: Area = [-73.935, 40.795, -73.76, 40.92], STATEN: Area = [-74.27, 40.49, -74.05, 40.652], JERSEY: Area = [[-74.3, 40.655], [-74.045, 40.655], [-74.022, 40.70], [-74.0225, 40.755], [-73.99, 40.79], [-73.955, 40.85], [-73.90, 40.95], [-74.3, 40.95]];
const ASTORIA: Area = [-73.946, 40.752, -73.902, 40.792], HUNTERS_POINT: Area = [-73.963, 40.736, -73.9435, 40.7512], SUNNYSIDE: Area = [-73.937, 40.734, -73.918, 40.7525], LIC: Area = [-73.963, 40.736, -73.918, 40.792], WILLIAMSBURG: Area = [-73.972, 40.7085, -73.948, 40.7235];

/** Streets known by another name from one year until another, today's name first. */
export const RENAMED: { from: number; to: number; in?: Area; of: Record<string, string> }[] = [
  { from: 1640, to: 1665, in: MANHATTAN, of: { Broadway: 'Heere Straet', 'Broad Street': 'Heere Gracht', 'Pearl Street': 'Perel Straet', 'Stone Street': 'Brouwer Straet', 'Wall Street': 'De Cingel', 'Beaver Street': 'Bever Gracht', 'Bridge Street': 'Brugh Straet', 'William Street': 'Smee Straet', 'Marketfield Street': 'Marckvelt', 'Whitehall Street': 'Marckvelt', 'South William Street': 'Slyck Steegh', 'New Street': 'Nieuw Straet' } },
  { from: 1700, to: 1783, in: MANHATTAN, of: { Broadway: 'Broad Way', 'Liberty Street': 'Crown Street', 'Pine Street': 'King Street', 'Cedar Street': 'Little Queen Street', 'Pearl Street': 'Queen Street', 'William Street': 'Smith Street', 'Hanover Street': 'Hanover Square', 'Centre Street': 'Magazine Street', Bowery: 'Bowery Lane', 'Duane Street': 'Barley Street', 'West Broadway': 'Chapel Street' } },
  // Manhattan
  { from: 1703, to: 1868, in: [-73.995, 40.768, -73.955, 40.818], of: { Broadway: 'Bloomingdale Road' } },
  { from: 1703, to: 1890, in: [-73.96, 40.836, -73.90, 40.89], of: { Broadway: 'Kingsbridge Road' } },
  { from: 1811, to: 1890, in: MANHATTAN, of: { 'Columbus Avenue': '9th Avenue', 'Amsterdam Avenue': '10th Avenue', 'West End Avenue': '11th Avenue', 'East End Avenue': 'Avenue B' } },
  { from: 1811, to: 1888, in: MANHATTAN, of: { 'Park Avenue': '4th Avenue', 'Pleasant Avenue': 'Avenue A' } },
  { from: 1811, to: 1959, in: MANHATTAN, of: { 'Park Avenue South': '4th Avenue' } },
  { from: 1811, to: 1887, in: [-73.956, 40.797, -73.93, 40.83], of: { 'Malcolm X Boulevard': '6th Avenue', 'Lenox Avenue': '6th Avenue' } },
  { from: 1887, to: 1987, in: MANHATTAN, of: { 'Malcolm X Boulevard': 'Lenox Avenue' } },
  { from: 1811, to: 1945, in: MANHATTAN, of: { 'Avenue of the Americas': '6th Avenue' } },
  { from: 1811, to: 1974, in: MANHATTAN, of: { 'Adam Clayton Powell Jr. Boulevard': '7th Avenue', 'Adam Clayton Powell Jr Boulevard': '7th Avenue', 'Frederick Douglass Boulevard': '8th Avenue' } },
  { from: 1826, to: 1900, in: MANHATTAN, of: { 'Lafayette Street': 'Lafayette Place' } },
  { from: 1811, to: 1928, in: MANHATTAN, of: { 'York Avenue': 'Avenue A' } },
  { from: 1811, to: 1896, in: MANHATTAN, of: { 'Central Park South': 'West 59th Street' } },
  { from: 1840, to: 1947, in: MANHATTAN, of: { 'Saint James Place': 'New Bowery' } }, // opened 1856
  { from: 1870, to: 1967, in: MANHATTAN, of: { 'LaGuardia Place': 'West Broadway' } },
  { from: 1840, to: 1870, in: MANHATTAN, of: { 'LaGuardia Place': 'Laurens Street' } },
  { from: 1890, to: 1938, in: MANHATTAN, of: { 'Cabrini Boulevard': 'Northern Avenue' } },
  { from: 1800, to: 1941, in: MANHATTAN, of: { 'Cardinal Hayes Place': 'City Hall Place' } },
  { from: 1800, to: 1921, in: MANHATTAN, of: { 'Ericsson Place': 'Beach Street' } },
  { from: 1806, to: 1939, in: MANHATTAN, of: { 'Elk Street': 'Elm Street' } },
  { from: 1854, to: 1970, in: MANHATTAN, of: { 'Mosco Street': 'Park Street' } },
  { from: 1811, to: 1987, in: MANHATTAN, of: { 'Luis Munoz Marin Boulevard': 'East 116th Street', 'Luis Muñoz Marín Boulevard': 'East 116th Street' } },
  // Brooklyn
  { from: 1840, to: 1886, in: WILLIAMSBURG, of: { 'Kent Avenue': '1st Street', 'Wythe Avenue': '2nd Street', 'Berry Street': '3rd Street', 'Bedford Avenue': '4th Street', 'Roebling Street': '6th Street', 'Havemeyer Street': '7th Street' } },
  { from: 1840, to: 1886, in: [-73.972, 40.7085, -73.9525, 40.7235], of: { 'Driggs Avenue': '5th Street' } }, // (east of there it was another street)
  { from: 1840, to: 1897, in: [-73.955, 40.698, -73.935, 40.7185], of: { 'Manhattan Avenue': 'Ewen Street' } },
  { from: 1800, to: 1928, in: BROOKLYN, of: { 'Kane Street': 'Harrison Street' } },
  { from: 1810, to: 1970, in: [-73.996, 40.685, -73.975, 40.704], of: { 'Old Fulton Street': 'Fulton Street', 'Fulton Mall': 'Fulton Street' } },
  { from: 1810, to: 1939, in: BROOKLYN, of: { 'Cadman Plaza West': 'Fulton Street', 'Cadman Plaza East': 'Washington Street' } },
  { from: 1870, to: 1980, in: BROOKLYN, of: { 'Thomas S. Boyland Street': 'Hopkinson Avenue', 'Thomas S Boyland Street': 'Hopkinson Avenue', 'Mother Gaston Boulevard': 'Stone Avenue', 'Marcus Garvey Boulevard': 'Sumner Avenue', 'Malcolm X Boulevard': 'Reid Avenue' } },
  { from: 1870, to: 1933, in: BROOKLYN, of: { 'McDonald Avenue': 'Gravesend Avenue' } },
  { from: 1870, to: 1918, in: BROOKLYN, of: { 'Empire Boulevard': 'Malbone Street', 'Quentin Road': 'Avenue Q', 'Wilson Avenue': 'Hamburg Avenue', 'Legion Street': 'Barrett Street', 'Herzl Street': 'Ames Street', 'Strauss Street': 'Douglass Street', 'Bay Parkway': '22nd Avenue', 'Ridge Boulevard': '2nd Avenue', 'Colonial Road': '1st Avenue', 'Bay Ridge Parkway': '75th Street', 'New Lots Avenue': 'New Lots Road' } },
  { from: 1870, to: 1918, in: [-73.965, 40.645, -73.925, 40.66], of: { 'Linden Boulevard': 'Linden Avenue' } },
  { from: 1840, to: 1964, in: BROOKLYN, of: { 'McGuinness Boulevard': 'Oakland Street' } },
  { from: 1903, to: 1970, in: BROOKLYN, of: { 'Borinquen Place': 'Grand Street Extension' } },
  // Queens: Long Island City numbered its streets anew from 1915 on
  { from: 1870, to: 1920, in: ASTORIA, of: {
    '30th Street': '1st Avenue', '31st Street': '2nd Avenue', '32nd Street': '3rd Avenue', '33rd Street': '4th Avenue', '34th Street': '5th Avenue', '35th Street': '6th Avenue', '36th Street': '7th Avenue', '37th Street': '8th Avenue', '38th Street': '9th Avenue', '41st Street': '11th Avenue', '42nd Street': '12th Avenue', '43rd Street': '13th Avenue', '44th Street': '14th Avenue', '45th Street': '15th Avenue', '46th Street': '16th Avenue', '47th Street': '17th Avenue', '48th Street': '18th Avenue', '49th Street': '19th Avenue', '50th Street': '20th Avenue',
    '19th Avenue': 'Riker Avenue', '20th Avenue': 'Winthrop Avenue', '21st Avenue': 'Wolcott Avenue', '23rd Avenue': 'Potter Avenue', '24th Avenue': 'Woolsey Avenue', '28th Avenue': 'Van Deventer Avenue', '30th Avenue': 'Grand Avenue', '30th Drive': 'Elm Street', '31st Avenue': 'Jamaica Avenue', '34th Avenue': 'Graham Avenue', '35th Avenue': 'Pierce Avenue', '36th Avenue': 'Washington Avenue', '37th Avenue': 'Webster Avenue', '38th Avenue': 'Freeman Avenue', '39th Avenue': 'Beebe Avenue', '40th Avenue': 'Payntar Avenue', 'Ditmars Boulevard': 'Ditmars Avenue' } },
  { from: 1870, to: 1920, in: LIC, of: { '21st Street': 'Van Alst Avenue', '23rd Street': 'Ely Avenue', '28th Street': 'Radde Street', '29th Street': 'Academy Street', 'Vernon Boulevard': 'Vernon Avenue' } },
  { from: 1870, to: 1920, in: HUNTERS_POINT, of: { '44th Avenue': '14th Street', '44th Road': '13th Street', '45th Avenue': '12th Street', '45th Road': '11th Street', '46th Avenue': '10th Street', '46th Road': '9th Street', '47th Avenue': '8th Street', '47th Road': '7th Street', '48th Avenue': '6th Street', '49th Avenue': '5th Street', '50th Avenue': '4th Street', '51st Avenue': '3rd Street', '53rd Avenue': '1st Street', '5th Street': 'West Avenue', '9th Street': 'Hamilton Street', '10th Street': 'Hancock Street' } },
  { from: 1870, to: 1920, in: [-73.963, 40.736, -73.94, 40.7475], of: { '11th Street': 'East Avenue' } },
  { from: 1870, to: 1920, in: SUNNYSIDE, of: { '33rd Street': 'Rawson Street', '34th Street': 'Moore Street', '35th Street': 'Honeywell Street', '36th Street': 'Buckley Street', '37th Street': 'Hulst Street', '38th Street': 'Van Pelt Street', '39th Place': 'Bragaw Street', '40th Street': 'Lowery Street' } },
  { from: 1860, to: 1920, in: QUEENS, of: { 'Northern Boulevard': 'Jackson Avenue' } },
  { from: 1880, to: 1914, in: [-73.9335, 40.735, -73.878, 40.747], of: { 'Queens Boulevard': 'Thomson Avenue' } },
  { from: 1880, to: 1914, in: [-73.878, 40.70, -73.82, 40.74], of: { 'Queens Boulevard': 'Hoffman Boulevard' } },
  { from: 1840, to: 1922, in: [-73.925, 40.755, -73.84, 40.775], of: { 'Astoria Boulevard': 'Flushing Avenue' } },
  // the Bronx
  { from: 1880, to: 1945, in: BRONX, of: { 'Edward L. Grant Highway': 'Boscobel Avenue', 'Edward L Grant Highway': 'Boscobel Avenue' } },
  { from: 1880, to: 1913, in: BRONX, of: { 'Claremont Parkway': 'Wendover Avenue', 'University Avenue': 'Aqueduct Avenue' } },
  { from: 1880, to: 1927, in: [-73.935, 40.81, -73.915, 40.8268], of: { 'Grand Concourse': 'Mott Avenue' } },
  { from: 1880, to: 1980, in: BRONX, of: { 'Reverend James A. Polite Avenue': 'Stebbins Avenue', 'Reverend James A Polite Avenue': 'Stebbins Avenue', 'Rev. James A. Polite Avenue': 'Stebbins Avenue', 'Louis Niñé Boulevard': 'Wilkins Avenue', 'Louis Nine Boulevard': 'Wilkins Avenue' } },
  // Staten Island
  { from: 1816, to: 1918, in: STATEN, of: { 'Victory Boulevard': 'Richmond Turnpike' } },
  { from: 1905, to: 1923, in: STATEN, of: { 'Hylan Boulevard': 'Southfield Boulevard' } },
  { from: 1950, to: 1976, in: STATEN, of: { 'Father Capodanno Boulevard': 'Seaside Boulevard' } },
  // New Jersey
  { from: 1895, to: 1964, in: JERSEY, of: { 'John F. Kennedy Boulevard': 'Hudson Boulevard', 'John F Kennedy Boulevard': 'Hudson Boulevard', 'Kennedy Boulevard': 'Hudson Boulevard', 'Boulevard East': 'Hudson Boulevard East', 'John F. Kennedy Boulevard East': 'Hudson Boulevard East', 'John F Kennedy Boulevard East': 'Hudson Boulevard East' } },
  { from: 1860, to: 1976, in: JERSEY, of: { 'Martin Luther King Drive': 'Jackson Avenue', 'Martin Luther King Jr. Drive': 'Jackson Avenue', 'Martin Luther King Jr Drive': 'Jackson Avenue' } },
  { from: 1838, to: 1979, in: JERSEY, of: { 'Christopher Columbus Drive': 'Railroad Avenue' } },
  { from: 1804, to: 1980, in: JERSEY, of: { 'Luis Munoz Marin Boulevard': 'Henderson Street', 'Luis Muñoz Marín Boulevard': 'Henderson Street', 'Marin Boulevard': 'Henderson Street' } },
];

/** Streets that plainly weren't there before a year: highways and tunnels and what leads to them, estates, streets on newer fill. */
export const GONE: { to: number; in?: Area; road: RegExp }[] = [
  { to: 2100, in: MANHATTAN, road: /^River Terrace$/ },
  { to: 1980, in: JERSEY, road: /^(Park Lane (North|South)|Shore Lane)$/ },
  { to: 2100, road: /^(Kalief Browder Way|Waterside Plaza|Riverside Boulevard|Freedom Place.*|North End Avenue|South End Avenue|Hudson Boulevard (East|West)|Gateway Drive|Harborside Place|Newport Parkway|Mall Drive (East|West)|Metro Plaza Drive|Town Square Place|Avenue at Port Imperial|Port Imperial Boulevard|Sinatra Drive( North)?|Frank Sinatra Drive|River Drive( South)?|Theodore Conrad Drive|Audrey Zapp Drive|Freedom Way|Morris Pesin Drive|Twin Pines Drive.*|(Ardsley|Bethel|Croton|Delmar|Elmira|Freeport|Geneva|Hornell|Alan|Burgundy|Courtney|Margo|Mosel) Loop|Concourse Village (East|West)|Food Center Drive|Bridge Park Drive|Bay Street Landing|Center Boulevard|(North|South|East|West) Loop Road|Baruch (Drive|Place)|Lenox Terrace Place)$/ },
  { to: 1950, road: /^((14th|20th) Street Loop|First Avenue Loop|Avenue C Loop|1st Avenue Tunnel|Peter Cooper Road|Harlem River Drive|West 27th Drive|Major Deegan Expressway|Cross Bronx Expressway.*|(North|South) Marginal Highway|Pulaski Bridge|Roberto Clemente.*|Roosevelt Island Bridge|LaGuardia Road|Terminal B .*|Port (Jersey|Terminal) Boulevard|Thomas McGovern Drive|Central Terminal Drive)$/ },
  { to: 1940, road: /Expressway|^(Tunnel (Exit|Approach|Entrance) Street|Dyer Avenue|Galvin Avenue|FDR Drive|Franklin D. Roosevelt.*|Henry Hudson (Parkway|Drive).*|Grand Central Parkway.*|Jackie Robinson Parkway|Shore Parkway.*|Belt Parkway.*|Marine Parkway.*|Margaret Corbin Drive|(Wards|Sunken) Meadow Loop|Sunken Garden Loop|Hell Gate Circle|(North|South) Conduit.*|Narrows Road (North|South)|Marine Terminal Road|(Floyd Bennett|Aviation|Ranger|Runway).*|Father Capodanno Boulevard|Ferry Terminal Drive)$/ },
  { to: 1950, road: /^(Red Cross Place|Bridge Plaza Court|Tech Place|Metrotech Center|MetroTech Center|Samuel Dickstein Plaza)$/ },
  { to: 1945, in: [-73.9815, 40.6934, -73.9785, 40.6957], road: /^(Navy Street|Ashland Place)$/ }, // its bend through the Ingersoll Houses
  { to: 1883, road: /^Brooklyn Bridge Boulevard$/ }, // the bridge's own approach
  { to: 1914, road: /^(7th Avenue South|Seventh Avenue South)$/ },
  { to: 1900, road: /^(Borinquen Place|Flatbush Avenue Extension|Riverside Drive|Navy Yard Drive|Tudor City Place|Park Avenue Tunnel)$/ },
];

/** Streets that were there, or may have been, under a name that isn't known for sure: they go without. */
export const UNNAMED: { to: number; in?: Area; road: RegExp }[] = [
  { to: 1920, in: QUEENS, road: /^(East |West )?\d+\w* (Street|Avenue|Road|Drive|Place|Lane|Court|Terrace|Crescent)|^Beach \d/ },
  { to: 1920, in: QUEENS, road: /^(Astoria Boulevard.*|Junction Boulevard|Laurel Hill Boulevard|Roosevelt Avenue|Juniper (Boulevard|Valley).*|Queens Plaza.*|Queensboro Plaza|Queens Boulevard|Northern Boulevard|Court Square.*|Woodhaven Boulevard|Cross Bay Boulevard|Beach Channel Drive|Rockaway Point Boulevard|Ditmars Boulevard|Vernon Boulevard|Hazen Street)$/ },
  { to: 2100, road: /^(Avenue of the Finest|General Douglas MacArthur Plaza|Hogan Place|Mount Carmel Place|Nathan D\.? Perlman Place|Peter Minuit Plaza|Pete Pascal Place|Robert F\.? Wagner Sr\.? Place|Szold Place|Taras Shevchenko Place|Wanamaker Place|Little 6th Avenue|Chisum Place|Albee Square.*|Academy Park Place|Brooklyn Bridge Boulevard|Do The Right Thing Way|Hattie Jones Place|Jewell McKoy Lane|John Berry Boulevard|Williamsburg Street (East|West)|McGuinness Boulevard South|Izzy Lane|Father Zeiser Place|Anthony J\.? Griffin Place|Wounded Warrior Way|Bulova Avenue|Isa Boletini Way|Dennis Torricelli.*|Babbio Drive|.*Bernard McFeeley.*|Ship Ways Avenue|D[rR]\.? George East Cannon.*|Flip Wilson Court|Louis De ?Pascale.*|Walter Barry.*|Tom Hunter Road|Thomas Gangemi Drive|Kennedy Drive|McWilliams Place|Maxwell (Place|Lane)|Long Slip|Accomando Place|Marcus Road|Manila Avenue|Observer Highway|State Route 5|Lincoln Harbor Road|Police Officer.*|Hunts Point Co-Op Market|(Bell|Blue) Slip|(Bergen|Castle|Hudson|Mariners) Cove|Grand Cove Way|Oxford Landing|Portside Drive|Palisadium Drive|Riverbend Drive|River Mews Lane|Shelterview Drive|Liberty View Drive|Independence Way|.*(Martin )?Luther King.*|Rev(erend|\.).*)$/ },
  { to: 1945, road: /^(Bruckner Boulevard|Colonel Robert Magaw Place|Edward M\.? Morgan Place|Paladino Avenue|Mitchell Place|Sutton (Place South|Square)|Marconi Place|McKeever Place|Hillel Place|Campus Road|Warsoff Place|Goulden Avenue|Kings College Place|Bronx River Parkway.*|Linden Boulevard|Grand Army Plaza|Cadman Plaza.*|Tiemann Place|Murray Hulbert Avenue|Foch Avenue|Pershing (Street|Road)|Argonne Street|Mont Sec Avenue|USS.*|DEA Court|Graham Boulevard|Lamport Boulevard|Slater Boulevard|Olympia Boulevard|Hylan Boulevard|Lindberg Avenue|Jersey City Boulevard|Father Capodanno Boulevard|Washington Boulevard|Tudor City Place|Asser Levy Place|Lafayette Plaza)$/ },
  { to: 1900, road: /^(Cleveland Place|Trimble Place|Saint Lukes Place|Ashland Place|Rockwell Place|Taaffe Place|Hudson Boulevard.*|Saint Nicholas .*|Stanley Drive|Saddlewood Court|Wharf Drive|Clifton Place|Aitken Place|Montague Terrace|Slosson Terrace|New Montrose Avenue|Laurel Court|Willow Court (North|South)|Regent Street|Dulancey Court|Tompkins Circle|\d+\w+ Row|K Avenue|Georgeson Road|East Way|Atlantic Commons)$/ },
  { to: 1886, in: BROOKLYN, road: /^(Driggs Avenue|Manhattan Avenue|Humboldt Street|Engert Avenue|Sterling Place|Garfield Place|Saint Marks Avenue)$/ },
  { to: 1800, in: MANHATTAN, road: /^East 1\d\d\w+ Street$|^3rd Avenue$|^(Fulton Street|East Broadway|Madison Street|Monroe Street|Jefferson Street|Adams Street|Chrystie Street|Eldridge Street|Forsyth Street|Ludlow Street|Orchard Street|Cardinal Hayes Place|Elk Street|Mosco Street|Saint James Place|Trimble Place|Platt Street|Morris Street|Park Place|Market Street|Spruce Street|Leonard Street|Hudson Street|Clinton Street)$/ },
  { to: 1800, in: BROOKLYN, road: /^(Clark|Cranberry|Pineapple|Hicks|Middagh|Poplar|Willow|Henry|Orange|Prospect|York|Doughty|Vine|Adams|Fulton|Water|Front|Old Fulton|Pearl|Sands|Tillary|Jay) Street$|^(Monroe|College) Place$|^Columbia Heights$|Cadman/ },
];

const inside = (a: Area | undefined, [x, y]: [number, number]) => {
  if (!a) return true;
  if (typeof a[0] === 'number') { const b = a as [number, number, number, number]; return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; }
  const r = a as [number, number][]; let odd = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd;
  return odd;
};

/** What the street now called `today` at this longitude and latitude was called in a year, or that it wasn't there. */
export const called = (year: number) => {
  const renamed = RENAMED.filter((r) => r.from <= year && year < r.to), gone = GONE.filter((g) => year < g.to), unnamed = UNNAMED.filter((u) => year < u.to);
  return (today: string, at: [number, number]): Call => {
    const old = renamed.find((r) => Object.hasOwn(r.of, today) && inside(r.in, at));
    if (old) return { name: old.of[today] };
    if (gone.some((g) => g.road.test(today) && inside(g.in, at))) return { gone: true };
    return unnamed.some((u) => u.road.test(today) && inside(u.in, at)) ? {} : { name: today };
  };
};
