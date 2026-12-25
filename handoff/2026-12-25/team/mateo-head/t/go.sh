#!/bin/bash
# fit -> target -> cast -> shape -> pictures
S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/team/mateo-head/t; B=$S/bl/bin/python; export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1
$B show.py ../fit10.jpg | grep -A2 "lids off" | cut -c1-600; $B target.py mateo-face.npz; python3 own2cast.py
(cd /home/user/Esmaru-; nice -n 5 $B tools/people/mateo_body.py make $S/work2/template-bare.npz $S/people2/mateo.json $S/team/mateo-head/t/new2.npz 2>&1 | tail -1)

exit 0
from PIL import Image
o=Image.new('RGB',(1000,1560))
for i,n in enumerate(['e-0','e-blink','e-shut']): o.paste(Image.open(n+'.jpg').crop((150,300,650,560)).resize((1000,520)),(0,520*i))
o.save('../blinkcmp.jpg')"
