#!/usr/bin/env bash
# Menggabungkan app.html + Leaflet menjadi satu file index.html yang bisa dibuka offline.
set -euo pipefail
cd "$(dirname "$0")"
LF="${LEAFLET_DIR:-vendor/leaflet}"
python3 - "$LF" <<'PY'
import sys
lf=sys.argv[1]
src=open('src/app.html',encoding='utf-8').read()
css=open(f'{lf}/leaflet.css',encoding='utf-8').read()
js=open(f'{lf}/leaflet.js',encoding='utf-8').read()
out=src.replace('/*LEAFLET_CSS*/',css,1).replace('/*LEAFLET_JS*/',js.replace('</script','<\\/script'),1)
open('index.html','w',encoding='utf-8').write(out)
print('index.html', len(out))
PY
