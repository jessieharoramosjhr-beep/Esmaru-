#!/bin/bash
S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/team/mateo-head/t; B=$S/bl/bin/python; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1
$B - <<'P'
import sys,numpy as np; sys.path.insert(0,'/home/user/Esmaru-/tools/people'); import mateo_body as m
z=dict(np.load('new2.npz',allow_pickle=True)); m.lids(z); np.savez_compressed('new2.npz',**z)
P
for a in "0:" "blink:blink=.5" "shut:blink=1"; do $B face.py new2.npz $S/work2/mateo/skin.png e-${a%%:*}.jpg ${a#*:} >/dev/null; done
$B -c "
from PIL import Image
o=Image.new('RGB',(2000,1560))
for i,n in enumerate(['e-0','e-blink','e-shut']): a=Image.open(n+'.jpg'); o.paste(a.crop((150,300,650,560)).resize((1000,520)),(0,520*i)); o.paste(a.crop((1030,300,1530,560)).resize((1000,520)),(1000,520*i))
o.save('../blinkcmp.jpg')"
