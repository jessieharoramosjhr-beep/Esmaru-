#!/bin/bash
# expressions without the game: expr.sh <npz> <skin.png> <out.jpg>
S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/team/mateo-head/t; B=$S/bl/bin/python; $B face.py $1 $2 e-0.jpg; for e in "smile=1" "browUp=1" "browIn=1" "blink=.6"; do $B face.py $1 $2 e-${e%%=*}.jpg $e >/dev/null; done
$B -c "
from PIL import Image; import sys
o=Image.new('RGB',(2500,1340))
for i,n in enumerate(['e-0.jpg','e-smile.jpg','e-browUp.jpg','e-browIn.jpg','e-blink.jpg']):
    a=Image.open(n); o.paste(a.crop((100,50,700,850)).resize((500,666)),(i*500,0)); o.paste(a.crop((880,50,1480,850)).resize((500,666)),(i*500,670))
o.save(sys.argv[1],quality=90)" $3
