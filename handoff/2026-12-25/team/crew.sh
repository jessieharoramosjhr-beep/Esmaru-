#!/bin/bash
# like creator/ck.sh, for the crew's makers: the main checkout's sources, plus what was published (crew/shared), plus my own src
set -e; S=/tmp/claude-0/s/205418869059/scratchpad; K=$S/crew; M=/home/user/Esmaru-; me=$2; mkdir -p $K/shared
case "$1" in
new) mkdir -p $K/$me/src $K/$me/game; for f in $M/game/*; do b=$(basename $f); [ $b = hollow-hearth.js ] || ln -sfn $f $K/$me/game/$b; done; $0 build $me;;
build) python3 - $M $K $me <<'P'
import glob,os,sys
m,k,me=sys.argv[1:]; f={}
for d in (m+'/source/main',k+'/shared',k+'/'+me+'/src'): f.update({os.path.basename(p):p for p in glob.glob(d+'/*.js')})
open(k+'/'+me+'/joined.js','w',encoding='utf-8').write(''.join((lambda s: s if s.endswith('\n') else s+'\n')(open(f[n],encoding='utf-8').read()) for n in sorted(f)))
P
 $S/esb/node_modules/.bin/esbuild $K/$me/joined.js --minify-whitespace --legal-comments=none --charset=utf8 --log-level=error --outfile=$K/$me/new.js --allow-overwrite; node --check $K/$me/new.js; mv $K/$me/new.js $K/$me/game/hollow-hearth.js; echo "built $K/$me/game";;
publish) shift 2; $0 build $me; for f in "$@"; do cp $K/$me/src/$f $K/shared/$f; echo "$(date -u +%H:%M) $me published $f" | tee -a $S/team/castilian/published.txt; done;;
esac
