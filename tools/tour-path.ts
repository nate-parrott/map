// Finds the way for a tour that can be walked, along streets and paths, through all of its stops: npx tsx tools/tour-path.ts ID…
// Writes it into content/nyc/tours.json with its length. Look at it on the map afterwards. Router: FOSSGIS's OSRM, on OpenStreetMap.
import { readFileSync, writeFileSync } from 'node:fs';
import { encodePath, type Tour } from '../src/shared/tours.ts';

const FILE = 'content/nyc/tours.json', tours: Tour[] = JSON.parse(readFileSync(FILE, 'utf8'));
for (const id of process.argv.slice(2)) {
  const t = tours.find((q) => q.id === id);
  if (!t) throw new Error(`no tour ${id}`);
  const at = t.stops.map((s) => `${s.at[1]},${s.at[0]}`).join(';');
  const got = await (await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${at}?overview=full&geometries=geojson`)).json(), [r] = got.routes;
  t.path = encodePath(r.geometry.coordinates.map(([lon, lat]: [number, number]) => [lat, lon]));
  t.metres = Math.round(r.distance);
  console.log(id, `${t.metres} m, ${(t.metres / 1609.344).toFixed(2)} miles; legs ${r.legs.map((l: { distance: number }) => Math.round(l.distance)).join(', ')}; stops off the way by ${got.waypoints.map((w: { distance: number }) => Math.round(w.distance)).join(', ')} m`);
}
writeFileSync(FILE, `${JSON.stringify(tours, null, 1)}\n`);
