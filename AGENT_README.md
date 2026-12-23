# What isn't in git, and how to make it again

For whoever (person or agent) picks this up from a fresh clone. `README.md` explains how the map works; this file covers
the downloads, generated files and hand-made material behind it: where each came from, what was done to it, and how to repeat it.
Written 2026-12-23.

## From a fresh clone

Used here: macOS 27, Node 22.14, 24 GB of memory. The full New York bake takes about 8 GB of it.

    npm ci
    npm run fetch                    # New York's sources → data/        (2 min, ~450 MB on disk)
    npx tsx pipeline/era/fetch.ts    # past shorelines and railways → data/nyc/historical.json
    npm run enrich                   # optional: shops, and pictures for links. Asks ~1,000s of sites, one request a second each
    npm run bake                     # → public/tiles/nyc                (10-18 min)
    for y in 1609 1660 1776 1865 1911 1955; do npm run bake -- $y; done     # → public/tiles/nyc-$y (1-3 min each)
    npm run fetch -- sf && npm run enrich -- sf && npm run bake -- sf       # → public/tiles/sf
    npm run dev

A download is skipped if its file is already there: delete the file to refresh it.

**If you only want the tiles as published**, skip all of that. They are on the `gh-pages` branch (about 900 MB):

    git clone --depth 1 -b gh-pages https://github.com/nate-parrott/map /tmp/map-site && cp -R /tmp/map-site/tiles public/

**You will not get the same bytes.** Every source below is live: it changes, and old versions disappear. Rebaking gives the same
map made from newer data. The published tiles are the only exact copy; the inputs behind them exist only on the machine that baked them.

Tried on 2026-12-23 in an empty clone: `fetch`, `era/fetch`, all of 1609 and 1955, and a `near` bake of today's New York. Tile counts matched
the table at the end. `enrich` and San Francisco were not run again.

## Downloads (`data/`)

| File | From | What happens to it | Ours dates from |
|---|---|---|---|
| `data/osm/{z}/{x}/{y}.mvt` | OpenStreetMap, as [Protomaps](https://docs.protomaps.com/basemaps/downloads) daily builds: `https://build.protomaps.com/{YYYYMMDD}.pmtiles`. ODbL | `fetch.ts` reads single tiles (z11-15, those `coverage.ts` lists) out of the remote file. `osm.ts` parses them. Shared by both cities | Nov 28-29 (New York, 3,677 tiles; default build then 20261127), Dec 16 (560 more; probably 20261214) |
| `data/nyc/boroughs.geojson` | NYC Open Data `gthc-hcne` | Which tiles get street level | Nov 29 |
| `data/nyc/lots.csv` | PLUTO tax lots, NYC Open Data `64uk-42ks`, nine columns | `stock.ts` matches each building to its lot: type, year, floors. The past years 1911 and 1955 depend on its `yearbuilt` | Dec 21, 856,818 lots |
| `data/stations.csv` | MTA Subway Stations, data.ny.gov `39hk-dx4f` | Station complexes, daytime routes, tunnel or viaduct (`transit-nyc.ts`) | Nov 29 |
| `data/gtfs/` | MTA subway timetable, `rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip` | Line shapes, stops, travel times | Nov 28 |
| `data/ferry/` | NYC Ferry timetable, `nycferry.connexionz.net/rtt/public/utility/gtfs.aspx` | Routes and landings | Nov 29 |
| `data/bus-{b,m,q,bx,si,busco}/` | MTA bus timetables, same bucket, `gtfs_{name}.zip` | `stops.txt` only, for stop names | Nov 29 |
| `data/muni/`, `data/bart/` | SFMTA `muni_gtfs-current.zip`, BART `google_transit.zip` (addresses in `fetch.ts`) | San Francisco's lines and timetables | Dec 17 |
| `data/nyc/historical.json` | [OpenHistoricalMap](https://www.openhistoricalmap.org) through its Overpass server. CC0 | See Past years | Dec 22: 69 waters, 7 islands or lands, 2,522 railway pieces |
| `data/{nyc,sf}/business.json` | OpenStreetMap through `overpass-api.de` (`enrich.ts`). ODbL | Names, kinds, websites and addresses of shops | Nov 29 (New York) |
| `data/og.json` | The pages that `content/**/*.json` links to | Only the *address* of each page's preview picture is kept | Dec 17 |
| `data/geocode.json` | NYC Planning's GeoSearch, `geosearch.planninglabs.nyc` | Made by the bake: venue addresses → positions, cached | grows by itself |

Two sources had gone when this was written, and `fetch.ts` was changed for it: Protomaps keeps only about a week of builds, so it
now takes the newest (`npm run fetch -- 20261221` picks one), and data.ny.gov retired the old CSV download, so the station list
comes from its `resource` address, with the column names put back to what the code expects.

## Generated

| Path | Made by |
|---|---|
| `public/tiles/{nyc,sf,nyc-YEAR}` | `npm run bake`: `*.clay` tiles, `models.bin`, `map.json`, `pois.json`, stops and ferries. Written to `data/tiles.next…` first, then swapped in |
| `data/tiles.near…`, `data/tiles.old` | Quick local bakes (`near hold lat,lon`) and leftovers. Safe to delete |
| `dist/` | `vite build`. `npm run deploy` builds it and replaces the `gh-pages` branch |
| `ios/Resources`, `ios/ClayMap.xcodeproj`, `ios/build` | `npm run ios`. The app is on hold and can't read the current tiles |
| `ios/Local.xcconfig` | Signing settings of whoever builds the app: write your own |
| `tools/bin/naga-cli` | [naga](https://github.com/gfx-rs/wgpu) 30.0.2, only for `npm run shaders`: `brew install naga-cli`, or `cargo install naga-cli --root tools/bin/naga-cli`. The compiled shaders are in git |
| `data/reel/` | Films made with `tools/reel`; not used by the site |
| `data/culture-research.json` | Working notes for some New York places, Dec 17. No code reads it |

In git although it was downloaded: `public/terrain/*.png`, San Francisco's heights, unchanged zoom 12 tiles from AWS Terrain Tiles
(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png`).

Not in the repository at all: the `ADSBLOL_KEY` secret for `relay/`, which passes on live buses, ferries and planes. Get a key from
adsb.lol and set it with `wrangler secret put ADSBLOL_KEY -c relay/wrangler.jsonc`. Without your own relay the page uses the public one.

## Past years

Everything needed is in git except `lots.csv`, `historical.json` and the OSM tiles above. Of what the years show:

**Taken from data**
- *Shores, ponds, islands and railways*: `pipeline/era/fetch.ts` asks OpenHistoricalMap for `natural=water|coastline` and
  `place=island` that have an `end_date`, and for railways not in tunnels, inside 40.49,-74.27 to 40.93,-73.68. Ways are joined
  into rings, inner rings dropped, and each piece keeps its first and last year. `dated(year)` picks what existed.
- *Left out on purpose*: anything whose tags mention Welikia or non-commercial use. OpenHistoricalMap's 1609 shore comes from the
  [Welikia Project](https://welikia.org), which allows only non-commercial use. 1609 therefore uses the shores of 1660.
- *Streets*: today's, from OSM, less those outside the towns of the time, highways and bridges not yet open, and later streets downtown.
- *Buildings in 1911 and 1955*: today's, where PLUTO's year is early enough. Later ones are swapped for the kind that stood there or removed.

**Drawn or written by an AI (Claude), not surveyed or traced**
- `pipeline/era/places.ts`: town outlines, country roads, brooks, marshes, pier lines, elevated railways, Lenape villages, old street
  names, and the years bridges opened. Coordinates were placed from general knowledge of period maps and adjusted by
  looking at screenshots. No map was georeferenced. Expect errors of a block or more.
- `pipeline/era/standing.ts` (when landmarks stood) and `pipeline/models/era` (their shapes and positions): same.
- `content/nyc/eras/**/*.json`: cards for landmarks, venues and neighbourhoods, from general knowledge. The Wikipedia links were
  tested to open; the texts were not checked line by line against them. These files are the originals now: edit them directly.
- Fields, woods, farmhouses and rows of houses are made up by rule in `pipeline/era/index.ts`, the same way every time.

To correct a place, edit those files, then try it without a full bake:

    npm run bake -- 1865 near hold 40.71,-74.00
    ln -s ../../data/tiles.near-1865 public/tiles/nyc-1865     # move the real folder away first; remove the link before a full bake

To add a year: an entry in `src/shared/eras.ts`, its boxes in `CLOSE` (`places.ts`), `content/nyc/eras/{id}/`, and the list in `tools/deploy.sh`.

## Checking the result

    npx tsc --noEmit
    for c in density growth labels routes terrain tiles; do npx tsx tools/check-$c.ts; done
    npx tsx tools/coplanar.ts 1865     # faces that would flicker; it lists some known, harmless ones

What the published bake came to, to compare with:

| | tiles | size |
|---|---|---|
| nyc | 7,212 | 409 MB |
| sf | 1,716 | 75 MB |
| 1609 / 1660 / 1776 | 528 / 528 / 612 | 53 / 51 / 42 MB |
| 1865 / 1911 / 1955 | 892 / 1,288 / 1,456 | 50 / 88 / 103 MB |

GitHub Pages allows a site about 1 GB; this one is at about 880 MB.
