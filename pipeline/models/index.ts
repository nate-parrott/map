// Every model the city being baked needs: the shared ones, then its own, which may replace shared ones by name.
import { CITY, ERA } from '../city.ts';
import './pins.ts';
import './trades.ts';
import { indexProtos } from './prototypes.ts';
await import(`./${CITY.id}/index.ts`);
if (ERA) await import('./era/index.ts');
await import('./families.ts'); // last, so that everything before keeps its number
indexProtos();
export { LANDMARKS } from './landmark.ts';
export { PROTOS, protoIndex } from './prototypes.ts';
export { BASES, VENUE_STYLE } from './pins.ts';
