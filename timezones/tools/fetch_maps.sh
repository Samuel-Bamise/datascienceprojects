#!/bin/sh
# Natural Earth vector data (public domain), from the project's GitHub mirror.
set -e
D=$(cd "$(dirname "$0")/.." && pwd)/vendor/raw; mkdir -p "$D"
for f in ne_10m_admin_0_countries_chn ne_50m_admin_1_states_provinces; do
  [ -s "$D/$f.geojson" ] || curl -fsSL -o "$D/$f.geojson" "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/$f.geojson"
done
