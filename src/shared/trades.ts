// OSM kind + detail → which trade a business belongs to.
import type { VenueKind } from './format.ts';

const fold = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const PIN_OF: [RegExp, VenueKind][] = [
  [/pizza/, 'pizza'], [/coffee|cafe/, 'coffee'], [/bagel/, 'bagel'], [/bakery|pastry|donut|dessert|confectionery|chocolate/, 'bakery'], [/ice cream|frozen yogurt|gelato/, 'icecream'],
  [/deli|sandwich/, 'deli'], [/mexican|taco|burrito|latin|tex mex/, 'taco'], [/ramen|noodle|pho|vietnamese|japanese|udon/, 'noodles'], [/dumpling|chinese|dim sum|korean/, 'dumpling'],
  [/burger|american/, 'burger'], [/seafood|fish|sushi|oyster/, 'seafood'], [/steak|barbecue|bbq|grill|kebab|chicken|turkish/, 'grill'], [/indian|thai|curry|pakistani|bangladeshi|caribbean|jamaican|ethiopian/, 'curry'],
  [/beer|brewery|pub|biergarten/, 'beer'], [/\bbar\b|wine|nightclub|cocktail|distillery|alcohol/, 'bar'], [/book|library/, 'books'], [/museum|attraction|aquarium|zoo/, 'museum'], [/gallery|arts centre|artwork|\bart\b/, 'gallery'],
  [/theatre|theater/, 'theater'], [/music|events venue|record/, 'music'], [/cinema/, 'cinema'], [/supermarket|greengrocer|market|butcher|cheese|convenience/, 'market'], [/garden|park|playground|florist/, 'garden'], [/restaurant|fast food/, 'restaurant'],
];
const EATS = /restaurant|fast_food|cafe|bar|pub|food|bakery|deli|ice_cream/;
export const pinFor = (kind: string, detail: string): VenueKind => (EATS.test(kind) ? PIN_OF.find(([re]) => detail && re.test(fold(detail)))?.[1] : undefined) ?? PIN_OF.find(([re]) => re.test(fold(kind)))?.[1] ?? 'shop';
