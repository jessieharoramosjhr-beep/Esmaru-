#!/bin/bash
# one.sh <out>: the six views, each a program of its own so they share the cores
cd /tmp/claude-0/s/205418869059/scratchpad/foldprev; node dump.cjs $(dirname $PWD)/wP || exit 1
for i in 0 1 2 3 4 5; do $(dirname $PWD)/bl/bin/python -W ignore ren1.py $i v$i.png & done; wait
$(dirname $PWD)/bl/bin/python -c "
from PIL import Image
o=Image.new('RGB',(1500,1000))
for i,(x,y) in enumerate([(0,0),(750,0),(0,500),(375,500),(750,500),(1125,500)]): o.paste(Image.open('v%d.png'%i),(x,y))
o.save('$1',quality=92)"
