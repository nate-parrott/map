#!/bin/sh
# Build and publish every city to GitHub Pages, served at https://map.nateparrott.com (public/CNAME, and og:url in index.html):
# each city at its `path` in src/shared/cities.ts, and a 404 (404.html) anywhere else.
# Tiles aren't in git, so this has to run on a machine that has baked them. gh-pages is replaced
# with a single commit each time: keeping history would add ~400 MB to the repo per bake.
set -e
cd "$(dirname "$0")/.."
for city in nyc sf; do
  test -f public/tiles/$city/map.json || { echo "no tiles for $city: run npm run bake -- $city first" >&2; exit 1; }
done
for year in 1609 1660 1776 1865 1911 1955; do # src/shared/eras.ts
  test -f public/tiles/nyc-$year/map.json || { echo "no tiles for $year: run npm run bake -- $year first" >&2; exit 1; }
done
remote=$(git remote get-url origin)
from=$(git rev-parse --short HEAD)
npx vite build
cd dist
find . -name .DS_Store -delete
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $from"
git -c http.postBuffer=524288000 push --force "$remote" gh-pages
rm -rf .git
