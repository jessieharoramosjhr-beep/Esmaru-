S=/tmp/claude-0/s/205418869059/scratchpad; cd $S/world; export NODE_PATH=$(npm root -g); R=$S/gP4
$S/team/slot.sh browser node oswin.cjs $R treeline os7 & $S/team/slot.sh browser node aulinai.cjs $R reveal os7au & wait
$S/team/oswin-reed/snap.sh o7 face body
$S/bl/bin/python - <<'P'
from PIL import Image
W='/tmp/claude-0/s/205418869059/scratchpad/'; n=Image.new('RGB',(1600,1300)); o=lambda f:Image.open(W+f).convert('RGB')
n.paste(o('world/os7-tree-3.png').crop((380,60,780,560)).resize((560,700)),(0,0)); n.paste(o('world/os7au-reveal-2.png').crop((450,180,690,480)).resize((560,700)),(560,0)); n.paste(o('world/au5-reveal-2.png').crop((450,180,690,480)).resize((480,600)),(1120,0))
n.paste(o('bench/o7-face.jpg').resize((900,298)),(0,700)); n.paste(o('bench/o7-body.jpg').resize((900,397)),(0,998)); n.paste(o('world/os7-tree-3.png').resize((700,400)),(900,700)); n.save(W+'team/oswin-reed/os7.jpg',quality=92)
P
