#!/bin/sh
# Publish only /sf/ on Pages. A racing publish will reject the fast-forward.
set -eu
cd "$(dirname "$0")/.."
test -f public/tiles/map.json
npm run build
git fetch origin refs/heads/gh-pages
parent=$(git rev-parse FETCH_HEAD)
tmp=$(mktemp -d)
export GIT_INDEX_FILE="$tmp/index"
git --work-tree="$PWD/dist" read-tree --empty
git --work-tree="$PWD/dist" add -f -- assets index.html terrain tiles
site=$(git write-tree)
git read-tree "$parent"
git ls-files -z -- sf/ | git update-index --force-remove -z --stdin
git read-tree --prefix=sf/ "$site"
tree=$(git write-tree)
git diff --quiet "$parent" "$tree" -- . ':(exclude)sf/**'
test "$(git rev-parse "$tree:sf")" = "$site"
commit=$(git commit-tree "$tree" -p "$parent" -m "Publish San Francisco $(git rev-parse --short HEAD) at /sf/")
git -c http.postBuffer=157286400 push origin "$commit:refs/heads/gh-pages"
