# The Interborough Express (IBX)

What the map says about a railway that isn't built yet, and where each part comes from. Read on December 31, 2026. Look again when the MTA publishes its final environmental impact statement (due later in 2027).

| What | From |
| --- | --- |
| The 18 stations and their names, light rail, 32 minutes end to end, 17 subway lines | https://ibx.mta.info/ |
| Draft environmental impact statement, published December 30, 2026 | https://ibx.mta.info/deis/ |
| A train every 5, 10 and 15 minutes; 14 miles; the tunnel of about 520 feet at Metropolitan Avenue | its chapter 2, https://www.mta.info/document/229706 |
| Which subway stations each is close to, and where its entrance would be ("subject to change") | https://ibx.mta.info/map/ |
| Atlantic Av inside the East New York Tunnel; the tunnel under Metropolitan Avenue and All Faiths Cemetery in place of running in the street | https://ibx.mta.info/news/ |
| Where the line runs: `rails.json` | OpenStreetMap, ODbL |

**The line.** Every point of `rails.json` is a point of a track in OpenStreetMap, with the id of its way: the Bay Ridge Branch and the Fremont Secondary, which the IBX would share. Only the first 8 points, from the Brooklyn Army Terminal to the branch, have no track to follow. They are OSM's own "proposed" light rail (way 1500048595), which says of itself that it is approximate.

**The stations** sit on that line at the cross streets the MTA's station pages name, so each is right to about a block.

**Left out, because it isn't settled:** an optional station at Queens Boulevard, the opening year, the cost, what the cars look like.

**Made up, and the cards say so:** the timetable. Trains leave either end as often as the MTA plans, and take 32 minutes with 25 seconds at each stop.

To change something: edit `content/nyc/ibx.json` or `rails.json`, run `npx tsx pipeline/ibx/index.ts`, and commit `public/ghosts/ibx.json` with it.
