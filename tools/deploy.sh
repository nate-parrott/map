#!/bin/sh
# Build and publish every city to GitHub Pages, served at https://map.nateparrott.com (public/CNAME, and og:url in index.html):
# New York at / and /nyc, San Francisco at /sf.
# Tiles aren't in git, so this has to run on a machine that has baked them. gh-pages is replaced
# with a single commit each time: keeping history would add ~400 MB to the repo per bake.
set -e
cd "$(dirname "$0")/.."
for city in nyc sf; do
  test -f public/tiles/$city/map.json || { echo "no tiles for $city: run npm run bake -- $city first" >&2; exit 1; }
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
