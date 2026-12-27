// OSM kind + detail → which trade a business belongs to.
import type { VenueKind } from './format.ts';

const fold = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** shops and services that OSM names outright */
const KINDS: Partial<Record<VenueKind, string>> = {
  bodega: 'convenience', liquor: 'alcohol wine beverages', florist: 'florist garden_centre', icecream: 'ice_cream',
  clothes: 'clothes shoes boutique fashion_accessories second_hand charity bag tailor fabric leather bridal shoe_repair', jewelry: 'jewelry jewellery watches', optician: 'optician',
  hardware: 'hardware doityourself paint trade locksmith electrical plumber tool_hire tiles glaziery', phones: 'mobile_phone electronics computer electronics_repair telecommunication', bikes: 'bicycle e-bike',
  pets: 'pet veterinary pet_grooming animal_boarding', salon: 'hairdresser beauty nails cosmetics massage perfumery tanning hairdresser_supply beauty_supply wigs', gym: 'fitness_centre sports_centre dance', laundry: 'laundry dry_cleaning',
  bank: 'bank', hotel: 'hotel', pharmacy: 'pharmacy chemist medical_supply', doctor: 'doctors clinic hospital', dentist: 'dentist', garage: 'car_repair tyres car_parts motorcycle', gas: 'fuel', carwash: 'car_wash',
};
const KIND_OF = new Map(Object.entries(KINDS).flatMap(([trade, kinds]) => kinds.split(' ').map((k) => [k, trade as VenueKind] as const)));
/** what the words in a cuisine, or in any other kind, stand for */
const PIN_OF: [RegExp, VenueKind][] = [
  [/pizza/, 'pizza'], [/bubble tea/, 'boba'], [/donut/, 'donut'], [/coffee|cafe/, 'coffee'], [/bagel/, 'bagel'], [/bakery|pastry|dessert|confectionery|chocolate/, 'bakery'], [/ice cream|frozen yogurt|gelato/, 'icecream'],
  [/deli|sandwich/, 'deli'], [/mexican|taco|burrito|latin|tex mex/, 'taco'], [/ramen|noodle|pho|vietnamese|japanese|udon/, 'noodles'], [/dumpling|chinese|dim sum|korean/, 'dumpling'],
  [/burger|american/, 'burger'], [/seafood|fish|sushi|oyster/, 'seafood'], [/steak|barbecue|bbq|grill|kebab|chicken|turkish/, 'grill'], [/indian|thai|curry|pakistani|bangladeshi|caribbean|jamaican|ethiopian/, 'curry'],
  [/beer|brewery|pub|biergarten/, 'beer'], [/\bbar\b|nightclub|cocktail|distillery/, 'bar'], [/book|library/, 'books'], [/museum|attraction|aquarium|zoo/, 'museum'], [/gallery|arts centre|artwork|\bart\b/, 'gallery'],
  [/theatre|theater/, 'theater'], [/music|events venue|record/, 'music'], [/cinema/, 'cinema'], [/supermarket|greengrocer|market|butcher|cheese|grocery/, 'market'], [/garden|park|playground/, 'garden'], [/restaurant|fast food/, 'restaurant'],
];
const EATS = /restaurant|fast_food|cafe|bar|pub|food|bakery|deli|ice_cream/;
export function pinFor(kind: string, detail: string, name = ''): VenueKind {
  const known = KIND_OF.get(kind);
  if (known === 'salon' && /barber|\bcuts?\b|\bfades?\b/i.test(name)) return 'barber';
  if (known) return known;
  // a corner store that OSM has as a deli
  if (kind === 'deli' && /grocer|gourmet|market|mart\b|corner|convenience|\bfarm/i.test(name)) return 'bodega';
  const trade = (EATS.test(kind) ? PIN_OF.find(([re]) => detail && re.test(fold(detail)))?.[1] : undefined) ?? PIN_OF.find(([re]) => re.test(fold(kind)))?.[1] ?? 'shop';
  // by the slice over a counter, or a whole pie at a table
  return trade === 'pizza' && (kind === 'fast_food' || /\bslices?\b|99\s*(¢|c\b)|\$1/i.test(name)) ? 'slice' : trade;
}
/** What a card calls a trade, where its key wouldn't do. */
export const TRADE_NAME: Partial<Record<VenueKind, string>> = {
  art: 'Art', film: 'Film location', photo: 'Famous photo', record: 'Music history', writing: 'Literary landmark', lore: 'City lore', oddhouse: 'Odd house', memorial: 'Memorial', oldtree: 'Storied tree', grave: 'Famous grave', statue: 'Statue', whale: 'City lore',
  grill: 'Grill & barbecue', curry: 'Curry & spice', icecream: 'Ice cream', deli: 'Deli & sandwiches', taco: 'Tacos & Mexican', slice: 'Pizza by the slice', boba: 'Bubble tea', donut: 'Donuts', liquor: 'Wine & liquor',
  clothes: 'Clothing & shoes', optician: 'Eyeglasses', phones: 'Phones & electronics', bikes: 'Bike shop', pets: 'Pets & vets', salon: 'Hair & beauty', laundry: 'Laundry & dry cleaning', doctor: 'Doctor', garage: 'Auto repair', gas: 'Gas station', carwash: 'Car wash',
};
export const tradeName = (k: VenueKind) => TRADE_NAME[k] ?? k[0].toUpperCase() + k.slice(1);
