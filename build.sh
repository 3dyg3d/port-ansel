#!/usr/bin/env bash
set -e
cd "$(dirname "$0")" && mkdir -p out && cp assets/* out/ && cat src/a_head.html src/b_core.js src/b1_warp.js src/b2_ultra.js src/c_city.js src/c3_shape.js src/c1_rooms.js src/c2_detail.js src/d0_cars.js src/d_actors.js src/d2_people.js src/d3_hair.js src/e_sim.js src/e2_phys.js src/g_play.js src/e3_sound.js src/h_look.js src/g2_street.js src/g3_tale.js src/g4_story.js src/f_game.js > out/index.html
sed -n '/<script type="module">/,/<\/script>/p' out/index.html | sed '1d;$d' > out/chk.mjs && node --check out/chk.mjs && wc -c out/index.html
python3 - <<'PY'
import base64
s=open('out/index.html').read();b=lambda f:base64.b64encode(open('out/'+f,'rb').read()).decode()
k='<script type="module">';assert s.count(k)==1
open('out/port-ansel.html','w').write(s.replace(k,'<script type="text/plain" id="pbin">'+b('people.bin')+'</script><script type="text/plain" id="pskin">data:image/png;base64,'+b('skin.png')+'</script>\n<script type="text/plain" id="psnd">'+b('sounds.bin')+'</script>\n'+k))
PY
ls -la out/port-ansel.html
cp out/port-ansel.html index.html
