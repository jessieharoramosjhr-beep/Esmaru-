#!/bin/bash
# the creator's makers: each has a folder of their own, all share one checkout ($S/wK).
#   ck.sh new <A..G|P|Q>              make my folder: ck/<me>/src (my copies of source/main files I work on) and ck/<me>/game (playable)
#   ck.sh build <me>                  everything in wK/source/main, with my src/*.js in place of (or beside) it, into ck/<me>/game. Prints the first error.
#   ck.sh publish <me> <file.js>...   builds first; only if that is whole, my files go to wK/source/main, where everybody's next build picks them up
set -e; S=/tmp/claude-0/s/205418869059/scratchpad; K=$S/ck; W=$S/wK; M=/home/user/Esmaru-/game; me=$2
case "$1" in
new) mkdir -p $K/$me/src $K/$me/game/characters $W/game/characters/parts; for f in $M/*; do b=$(basename $f); case $b in characters|hollow-hearth.js) ;; *) ln -sfn $f $K/$me/game/$b;; esac; done; for f in $M/characters/*; do b=$(basename $f); [ $b = parts ] || ln -sfn $f $K/$me/game/characters/$b; done; ln -sfn $W/game/characters/parts $K/$me/game/characters/parts; $0 build $me;;
build) python3 - $W $K/$me <<'P'
import glob,os,sys
w,k=sys.argv[1:]; f={os.path.basename(p):p for p in glob.glob(w+'/source/main/*.js')}; f.update({os.path.basename(p):p for p in glob.glob(k+'/src/*.js')})
open(k+'/joined.js','w',encoding='utf-8').write(''.join((lambda s: s if s.endswith('\n') else s+'\n')(open(f[n],encoding='utf-8').read()) for n in sorted(f)))
P
 $S/esb/node_modules/.bin/esbuild $K/$me/joined.js --minify-whitespace --legal-comments=none --charset=utf8 --log-level=error --outfile=$K/$me/new.js --allow-overwrite; node --check $K/$me/new.js; mv $K/$me/new.js $K/$me/game/hollow-hearth.js; echo "built ck/$me/game";;
publish) shift 2; for f in "$@"; do [ -f $K/$me/src/$f ] || { echo "no $K/$me/src/$f"; exit 1; }; done; $0 build $me; for f in "$@"; do cp $K/$me/src/$f $W/source/main/$f; echo "$(date -u +%H:%M) $me published $f" >> $S/team/creator/state/published.txt; done; tail -n $# $S/team/creator/state/published.txt;;
esac
