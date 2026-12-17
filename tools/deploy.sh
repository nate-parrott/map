#!/bin/sh
# Build and publish to GitHub Pages (https://nate-parrott.github.io/map/). Paths are relative, so it also
# works at the root of a custom domain: put the domain in public/CNAME once its DNS resolves.
# Tiles aren't in git, so this has to run on a machine that has baked them. gh-pages is replaced
# with a single commit each time: keeping history would add ~400 MB to the repo per bake.
set -e
cd "$(dirname "$0")/.."
test -f public/tiles/map.json || { echo 'no tiles: run npm run bake first' >&2; exit 1; }
remote=$(git remote get-url origin)
from=$(git rev-parse --short HEAD)
npx vite build --base=./
cd dist
find . -name .DS_Store -delete
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $from"
git -c http.postBuffer=524288000 push --force "$remote" gh-pages
rm -rf .git
