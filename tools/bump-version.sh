#!/bin/sh
# Stamp a fresh ?v=<timestamp> on every CSS/JS link in index.html so browsers
# fetch the new files right away instead of reusing cached copies (GitHub Pages
# lets browsers cache them for 10 minutes).
# Run before committing a change to anything in assets/:   sh tools/bump-version.sh
set -e
cd "$(dirname "$0")/.."
v=$(date +%Y%m%d%H%M)
sed -E -i '' "s#(assets/(css|js)/[A-Za-z0-9_.-]+\.(css|js))(\?v=[0-9]+)?\"#\1?v=$v\"#g" index.html
echo "asset version -> $v"
grep -c "?v=$v" index.html | xargs echo "links updated:"
