#!/bin/sh
# Builds the Chrome Web Store zips into dist/. Run from anywhere.
set -e
cd "$(dirname "$0")/.."
mkdir -p dist
for part in theme fx; do
  name=$([ "$part" = theme ] && echo blitz-by-bali-theme || echo blitz-by-bali-fx)
  version=$(python3 -c "import json;print(json.load(open('$part/manifest.json'))['version'])")
  out="dist/$name-$version.zip"
  rm -f "$out"
  (cd "$part" && zip -qrX "../$out" . -x '.*' '*.pak')
  echo "$out"
done
