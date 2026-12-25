#!/bin/bash
# build a checkout's sources into a playable folder: dev.sh <checkout> <folder>.  Everything except the script and index is linked to the main checkout's game folder.
set -e; S=/tmp/claude-0/s/205418869059/scratchpad; C=$1; G=$2
[ -d "$G" ] || cp -a $S/gM "$G"
python3 - "$C" "$G" <<'P'
import glob,sys
out=[]
for f in sorted(glob.glob(sys.argv[1]+'/source/main/*.js')):
    s=open(f,encoding='utf-8').read(); out.append(s if s.endswith('\n') else s+'\n')
open(sys.argv[2]+'/.joined.js','w',encoding='utf-8').write(''.join(out))
P
$S/esb/node_modules/.bin/esbuild "$G/.joined.js" --minify-whitespace --legal-comments=none --charset=utf8 --log-level=error --outfile="$G/.new.js" --allow-overwrite
node --check "$G/.new.js" && mv "$G/.new.js" "$G/hollow-hearth.js" && echo "built $G"
case "$2" in */gC1|*/gC2) echo "(lead: new words from Jessie about how clothes must touch the skin are in team/FIT.md, 23:33; they come first)";; esac
