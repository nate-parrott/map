// Whether a looked-up flight route is shown for a plane: `npx tsx tools/check-routes.ts`
import { routeFits, type FlightRoute, type RouteEnd } from '../src/app/live.ts';

const at = (code: string, lat: number, lon: number): RouteEnd => ({ place: code, code, lat, lon });
const CLT = at('CLT', 35.214, -80.943), JAX = at('JAX', 30.494, -81.688), JFK = at('JFK', 40.640, -73.779), LAX = at('LAX', 33.942, -118.408), LGA = at('LGA', 40.777, -73.874), BOS = at('BOS', 42.366, -71.010);
const route = (from: RouteEnd, to: RouteEnd): FlightRoute => ({ from, to, airline: '' });
let bad = 0;
const expect = (what: string, got: boolean, want: boolean) => { if (got !== want) { bad++; console.error(`FAIL ${what}: got ${got}`); } };

expect('Charlotte to Jacksonville, but coming down into LaGuardia', routeFits(route(CLT, JAX), { lat: 40.84, lon: -73.80, up: 3000, track: 220, climb: -600 }), false);
expect('Charlotte to Jacksonville, halfway and heading south', routeFits(route(CLT, JAX), { lat: 32.9, lon: -81.3, up: 30000, track: 188, climb: 0 }), true);
expect('Charlotte to Jacksonville, halfway but heading north', routeFits(route(CLT, JAX), { lat: 32.9, lon: -81.3, up: 30000, track: 10, climb: 0 }), false);
expect('JFK to LAX, climbing out of JFK', routeFits(route(JFK, LAX), { lat: 40.60, lon: -74.1, up: 6000, track: 250, climb: 900 }), true);
expect('JFK to LAX, coming down into JFK', routeFits(route(JFK, LAX), { lat: 40.60, lon: -73.5, up: 4000, track: 250, climb: -700 }), false);
expect('JFK to LAX, on the ground at JFK', routeFits(route(JFK, LAX), { lat: 40.641, lon: -73.78, up: 0, track: 90, climb: null }), true);
expect('JFK to LAX, coming down into LAX', routeFits(route(JFK, LAX), { lat: 34.0, lon: -117.9, up: 7000, track: 250, climb: -500 }), true);
expect('JFK to LAX, over Ohio heading west', routeFits(route(JFK, LAX), { lat: 40.3, lon: -83.0, up: 36000, track: 268, climb: 0 }), true);
expect('JFK to LAX, low over Ohio', routeFits(route(JFK, LAX), { lat: 40.3, lon: -83.0, up: 5000, track: 268, climb: null }), false);
expect('LaGuardia to Boston, just off the runway', routeFits(route(LGA, BOS), { lat: 40.80, lon: -73.80, up: 2500, track: 60, climb: 1200 }), true);
expect('LaGuardia to Boston, but over Philadelphia', routeFits(route(LGA, BOS), { lat: 39.95, lon: -75.2, up: 20000, track: 60, climb: 0 }), false);
if (bad) process.exit(1);
console.log('routes ok');
