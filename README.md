# Clay Map

An illustrated, clay-style 3D map of New York and San Francisco, baked from OpenStreetMap and drawn by a small custom engine.
New York is at `/` and `/nyc`, San Francisco at `/sf`. San Francisco is left out of the city menu (`listed` in `src/shared/cities.ts`), so only its address opens it, and New York shows no menu.

    npm install
    npm run fetch    # OSM vector tiles (Protomaps, ~180 MB), borough outlines, MTA + NYC Ferry GTFS → data/
    npm run enrich   # optional: business websites and addresses (Overpass), preview pictures for links → data/
    npm run bake     # → public/tiles/nyc (all five boroughs to street level; 10–18 min, ~8 GB of memory)
    npm run dev      # / and /sf; tap the zoom level in the footer (or ?debug) for performance settings; D hides it

`fetch`, `enrich` and `bake` work on New York unless told otherwise: `npm run bake -- sf` (about a minute).
`npm run deploy` publishes both cities and every past year, so all of them need to be baked.

    npx tsx pipeline/era/fetch.ts   # old shorelines, streets and railways (OpenHistoricalMap) → data/nyc/historical.json
    npm run bake -- 1865            # one past year → public/tiles/nyc-1865 (1–3 min, under 4 GB; three at once is fine)
    npm run bake -- 1865 near hold 40.71,-74.00   # only that neighbourhood, into data/tiles.near-1865, to try something out
The site is at map.nateparrott.com (`public/CNAME`, and the link previews in `index.html`), each city at its `path` in
`src/shared/cities.ts` and a 404 anywhere else. Whatever changes the page publishes it by itself once it is on `main`
(`.github/workflows/page.yml`), with the tiles that are already up. Without tiles of your own, `npm run dev` shows the published ones.

Press K to copy the debug id of whatever is under the mouse (`bay@40.674786,-73.964745`, `station:…`, `train:…`).

`npm run shaders` recompiles WGSL → GLSL ES 3.00 + MSL. It needs [naga](https://github.com/gfx-rs/wgpu) (`brew install naga-cli`,
or a binary at `tools/bin/naga-cli/bin/naga`). Output in `src/shaders/generated` is kept, so other work doesn't need it.

What isn't in git (downloads, tiles), where it came from and how to make it again: [AGENT_README.md](AGENT_README.md).

## Layout

| | |
|---|---|
| `src/shared` | Sizing curves, colours, formats, and `cities` (what the page needs to know about each city). Used by baker *and* engine, so they can't disagree. |
| `pipeline/city` | What the baker needs to know about each city: folders, outlying areas, airports, how many buildings |
| `pipeline/osm, geometry, transit` (`-nyc`, `-sf`) | Vector tiles / GTFS → fills, bevel strips, ribbons, bundled subway lines |
| `pipeline/coverage` | Which tiles: a rectangle of overview levels, street levels along the borough outlines |
| `pipeline/drives` | Stretches of named street (one-way aware) that cars are drawn along close in |
| `pipeline/commerce`, `enrich` | Shopping streets, small businesses, websites, link pictures |
| `pipeline/placement` | Works chunk by chunk. Picks representative buildings, trees and boats; collision-free at exaggerated size at every zoom |
| `pipeline/clay`, `pipeline/models` | Modelling kit (soft bevels, ray-traced AO), nine-slice buildings, venue pins (`pins`, and `trades` for the everyday ones: bodega, doctor, gas station…), stations, vehicles; landmarks and local building types in `models/nyc` and `models/sf` |
| `pipeline/content`, `content/{nyc,sf}` | Neighbourhoods, landmark cards and venues (edit the JSON, re-bake); search index |
| `pipeline/era`, `models/era`, `content/nyc/eras` | The past years, below |
| `src/gfx` | GPU abstraction + WebGL2 backend |
| `src/engine` | Camera, tiles, renderer, labels; `scene` (tappable things), `transit` (routing, train positions), `trains` (smooth pacing between feed updates, trains passing each other), `life` (vehicles, boats, birds, planes, clouds), `env` (light and weather). No DOM and no WebGL. |
| `src/app` | Browser shell: input, lettering, live feeds, sky, settings (what's on the map; lettering and blur behind "Fonts and look"), search, cards |

## How it zooms

Every object carries a continuous `birth` zoom, and each tile holds a superset of its parent's objects. Size on screen is a
function of zoom that is heavily exaggerated far out and converges on true scale by z18, so objects grow in as you zoom and
tile-level swaps don't pop. Buildings hang off the middle of their street front, so that point never moves.
On screen, sizes follow the zoom with a short lag (`EASE` in `renderer.ts`), which fades out as buildings reach true scale.

How many buildings show is a share that rises with zoom (`share` in `pipeline/city.ts`), raised where a neighbourhood has few,
large buildings so Midtown doesn't look emptier than Bed-Stuy (`weight` in `placement`). From z15.25 a building that would leave too little of a landmark
to be seen from the south stands lower (`pipeline/sights.ts`), which stops showing by z17, where all buildings end at a cut anyway. Those of 200 m and more keep
their height. `npx tsx tools/sights.ts TILES` lists how much of each shows. Landmarks, venues and stations can be moved
without a bake: `src/shared/overrides.ts` sets a place's zoom by its id (press K over it to copy the id), hides it, and fills the gaps:
where nothing stands within `room` px, a place may come up to `ahead` zoom levels early, small at first (`engine/density.ts`).
`npx tsx tools/check-density.ts` tests it. Nothing stands before z12.5: the widest views belong to the landmarks. From there to z14 the gaps are filled
with small cover: ordinary buildings at about half size, which reach full size by z15.6. Streets only the next level has fade in
before the swap. While finer tiles are on their way, the finest ones already loaded stand in for them, square by square
(`fill` in `engine/tiles.ts`; `npx tsx tools/check-tiles.ts` tests it).

Two switches in `src/shared/cities.ts` set how a city behaves. `rise` (both cities): buildings come up out of the ground and fade in over
a moment instead of growing with the zoom (`growth.ts`). `hills` (San Francisco): the ground has height, read from the terrain tiles in `public/terrain` by the
camera and the vertex shaders alike (`elevation.ts`, `elevation.wgsl`), and exaggerated further out. `?flat` turns the hills off.
`npx tsx tools/check-growth.ts` and `tools/check-terrain.ts` test them.

## Which building stands where

In New York each building is matched to its tax lot in the city's records (PLUTO, `data/nyc/lots.csv`, from `npm run fetch`): what it is, when it was
built, whether it touches its neighbours. `survey` in `pipeline/stock.ts` does the matching, `dress` picks a model and its colours: capes, colonials,
Tudors and porch-front Victorians; federal, brownstone, bow-front and wooden rows; tenements and court walk-ups; prewar and Art Deco apartment houses;
white-brick slabs and public housing; new infill, condos and towers; cast iron, lofts, workshops, depots (`models/nyc/buildings.ts`). Which ones stand
first in the wide views is dealt out kind by kind, so every area shows its true mix. San Francisco, New Jersey and lots without a record go by size
(`makeBuilding`).

## Businesses and their buildings

Wider out a business stands on a little building of its own. By z17.4 (`REAL` in `shared/style.ts`) real buildings stand at true size, and each
business moves into the one it is in, its *host*: a sign at the roof edge and an awning on the street front (`hostsOf` in `bake.ts`, `drawnFront` in
`style.ts`). Signs on one wall keep `poiGap` apart. A business that finds no room gets no sign and is listed under "Also in this building" on its
neighbours' cards; the most prominent sign says how many (`Joe's +2`). Landmarks list who is inside. Gas stations and car washes have ground of
their own (`lot-gas`, `lot-wash`). `shared/trades.ts` decides from the OSM tags, and sometimes the name, which trade a business is.

## Handling and miniature blur

- The view stays facing north. Twisting with two fingers and orbiting with a right-drag work only once "Turn and tilt the map" is on in Settings.
- Dragging up or down from within 20 px of the right edge zooms in or out around the middle of the screen (`edge` in `app/input.ts`).
- "Everyday buildings" in Settings (on unless switched off) leaves only landmarks and the buildings that have a place in them (`names`, `house` and `kept` in `engine/clearing.ts`). A tile's kept buildings go into a small buffer of their own (`some`), so the rest cost nothing while they're off.
- "Miniature blur up close", under "Fonts and look" in Settings (on unless switched off) draws the map as a photo of a model from about z17 in (`BLUR_FROM` in `renderer.ts`); `?miniature` does so at every zoom. The main pass goes to textures, then `lens_in` shrinks it, `lens_blur` spreads each point to a disc and `lens_out` puts the sharp strip back. Blur goes by the ground something stands on, worked out from depth, so a tower is as sharp at its top as at its foot. Labels are drawn afterwards.

## Keeping it quick

- The page draws at the screen's own resolution (up to 3×). If moving the map runs below 50 fps it tries 2×, then 1.5×, while moving only, and goes back if that didn't help (`Resolution` in `app/perf.ts`).
- While the map only slides, the shadow and contact maps are kept for up to 4 frames and moved along, and the flat sheet under the hills for 2 (`slid` in `renderer.ts`).
- Models are drawn before the flat map, so what they hide is never shaded. Lettering on the ground carries the ground's depth for this.
- Buffers rewritten each frame don't get a vertex array per offset (`bindVao` in `webgl2.ts`): those piled up while panning.

The bake writes to `data/tiles.next` and swaps it into `public/tiles/{city}` when it has finished.

## Past years

The clock button swaps New York for 1609, 1660, 1776, 1865, 1911 or 1955 (`?year=1865` opens one). `src/shared/eras.ts` lists them
with their colours and light. They are always a clear day: no weather, night, live feeds, transit or businesses.

Each year is its own set of tiles, today's map repainted before it is baked:

- `era/index.ts` (`historic`) puts back the old shore, marshes, woods, fields and streets, tile by tile. `dated.ts` picks what
  OpenHistoricalMap has for that year, and `places.ts` holds what was drawn by hand where it has nothing: towns, country roads,
  brooks, piers, elevated railways, and the years bridges opened.
- Before 1900 no building of today is used: rows, farms and sheds are laid out along the streets that existed. In 1911 and 1955
  today's buildings stay if they are old enough, and period houses fill the gaps.
- `era/standing.ts` says which landmarks stood when, and under which name. `models/era` has those that are gone.
- Shores, streets and ordinary buildings are partly guesswork, and the menu says so.

`travel` in `src/app/main.ts` keeps the old map up until the new one can be drawn, then swaps them.

## Live data

New York only; San Francisco's travel times come from the Muni and BART timetables.

Subway trips come straight from the MTA and are placed along the baked line geometry from their arrival times. Buses and
NYC Ferry report positions, but their feeds lack CORS headers, so the page reads them through `relay/`, a
Cloudflare Worker at map-feeds.nateparrott.com (`npm run deploy:relay`). The Staten Island Ferry has no feed and runs on a
half-hourly timetable. Weather is Open-Meteo. Planes come from [adsb.lol](https://www.adsb.lol) (ODbL) through the
same relay, for New York only: one Durable Object asks at most every 30 s and stays within the key's 1,000 requests a day
(`wrangler secret put ADSBLOL_KEY -c relay/wrangler.jsonc`). Without an answer, and in San Francisco, planes are made up,
as sailboats and birds always are. A tapped plane's card asks [adsbdb](https://www.adsbdb.com) (free, no key, open to any
page) where its flight number usually flies from and to (`route` in `src/app/live.ts`). Flight numbers get reused, so the route
shows only while the plane is where that flight would be (`routeFits`; `npx tsx tools/check-routes.ts` tests it). Useful URL params:
`time=day|golden|night`, `weather=clear|cloudy|rain|snow|fog`, `nolive`, `still`.

Labels never pop: one that wins its place fades in, and one that loses it (crowded out, or out of its zoom range) fades out
where the map puts it (`LabelLayer.layout`; `npx tsx tools/check-labels.ts` tests it). How far a label is from opaque rides on
its u coordinate in whole steps of 2, which `label.wgsl` takes off again, so the vertex layout and the iOS app are unchanged.
A route's letter is centred in its disc by the glyphs' measured ink, leaning a little towards their balance point (`inkCentre`
in `src/app/text.ts`); in the side panel, CSS `text-box` trims each letter to its capitals.

Zoomed out, trains are drawn far larger than life. Where they would run into each other only one shows; the others leave a
dark slot on their line (`Crowd` in `src/engine/trains.ts`, `berth.wgsl`), which can be tapped like the train. Wider out
than z12 only two trains show, out where no place is drawn near them (`pickFew` in `src/engine/life.ts`).

`npx tsx tools/coplanar.ts` finds z-fighting in the models.

## Adding a Metal backend

Implement `Device` (`src/gfx/device.ts`). Shaders already exist as `generated/*.metal` (compiled by Apple's `metal` on each
`npm run shaders`): vertex buffers at 0–1, uniforms at 8 + slot, textures/samplers at their slot. Tile and model files are
GPU-ready and used as-is. The camera and light matrices read `device.clipZ`. Text goes through the `TextRasterizer` hook.

Data © OpenStreetMap contributors (ODbL), Protomaps, MTA, SFMTA, BART. Past years: OpenHistoricalMap (CC0) and our own sketches. Terrain: AWS Terrain Tiles.

## iOS app

`ios/` is a native SwiftUI + Metal app (iOS 26+) drawing the same New York tiles with the same shaders (WGSL → MSL).

- `npm run ios` copies shaders, style tables and tiles into the app and regenerates the Xcode project (needs `xcodegen`). Run it after every bake: tiles and style table must come from the same run. `npx tsx tools/ios.ts --near` bundles only the wide views and the centre; the rest streams from `TileServer` (`ios/project.yml`).
- Put `DEVELOPMENT_TEAM = …` in `ios/Local.xcconfig` (not checked in).
- `Engine/Motion.swift`, `Engine/MapEngine.swift` and `Views/MapTouches.swift` hold the touch physics. Debug builds replay multi-finger scripts (`-motion lift -motionlog YES`); `ios/motion-check.py` reads the log.

`tools/reel` films the map frame by frame: `node phone.mjs`, then `SIZE=720x720 node film.mjs film` for the reel (`music.py` makes its
marimba track), `SIZE=1200x630 node film.mjs stills nyc,sf`
for the pictures links show (`public/og-*.jpg`). Run it in that folder with the dev server up.
