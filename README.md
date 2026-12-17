# Clay Map · San Francisco

Run `npm ci`, `npm run fetch`, `npm run bake`, then `npm run dev`.
If the pinned Protomaps build expires, pass a recent date as `npm run fetch -- YYYYMMDD`.
The bake generates public/tiles locally. Use `npm run typecheck` and `npm run build` to verify.

Tap a station to explore scheduled riding times and transfers. The network combines
[BART](https://www.bart.gov/dev/schedules) within SF with [Muni](https://www.sfmta.com/reports/gtfs-transit-data)
Metro, F streetcars and cable cars. Times are estimates derived from GTFS, without live arrivals,
service calendars, buses or ferries. Weather uses Open-Meteo. Search uses OpenStreetMap places.

`npm run shaders` recompiles WGSL → GLSL ES 3.00 + MSL. It needs [naga](https://github.com/gfx-rs/wgpu) (`brew install naga-cli`,
or a binary at `tools/bin/naga-cli/bin/naga`). Output in `src/shaders/generated` is kept, so other work doesn't need it.

## San Francisco details

Edit featured places in `content/venues-sf.json`, landmark cards in `content/landmarks.json`
and models in `pipeline/models`. Re-bake after changing placement or content.

## 3D terrain

The browser draws the ground layers into a texture and projects it onto a depth-tested
mesh. Buildings, labels, picking and zoom anchors use the same elevation grid. Use
`?flat` for comparison. Height exaggeration falls from 2.65× to 1.12× as you zoom in.
The renderer compresses large elevation differences relative to the camera focus to
keep the terrain within the view. Shadows use the local flat reference plane.

The 12 Terrarium PNGs in public/terrain come from [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/),
at `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png`
for x 653–656, y 1582–1584. Run `node --import tsx tools/check-terrain.ts` to
check the camera on a synthetic hillside.

The camera eases toward overhead between z14 and z17.35 according to the baked
tower-density field. The renderer tracks 288 ms of zoom history for ground-up
growth and fading. Run `node --import tsx tools/check-growth.ts` to check both.

Publish the web build with `tools/deploy-sf.sh`. It updates only the `sf/` subtree on GitHub Pages. A full replacement of the Pages branch by the NYC publisher requires republishing SF.
