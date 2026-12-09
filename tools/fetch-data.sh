#!/bin/sh
# Baixa as bases do Natural Earth usadas por tools/gx.js, br.js e cn.js (só precisa para REGERAR os dados).
mkdir -p /tmp/ne2
B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
curl -fL -o /tmp/ne1.geojson $B/ne_10m_admin_1_states_provinces.geojson
curl -fL -o /tmp/ne2/ppf.geojson $B/ne_10m_populated_places.geojson
echo "ok: /tmp/ne1.geojson e /tmp/ne2/ppf.geojson"
