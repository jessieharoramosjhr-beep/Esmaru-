import sys
from PIL import Image
W='/tmp/claude-0/s/205418869059/scratchpad/world/'; n=sys.argv[1]
c=Image.new('RGB',(1600,1160))
o=lambda f:Image.open(W+f).convert('RGB')
c.paste(o(n+'-fold-hands.png').crop((560,130,860,440)).resize((580,600),Image.LANCZOS),(0,0)); c.paste(o(n+'-fold-oren.png').crop((680,290,930,508)).resize((640,558),Image.LANCZOS),(580,0))
c.paste(o(n+'-fold-after.png').resize((380,217)),(1220,0)); c.paste(o(n+'-fold-hands.png').resize((800,457)),(0,600)); c.paste(o(n+'au-reveal-2.png').resize((400,229)),(800,600)); c.paste(o('au5-reveal-2.png').resize((400,229)),(1200,600)); c.paste(o(n+'au-reveal-3.png').resize((400,229)),(800,830)); c.paste(o('au5-reveal-3.png').resize((400,229)),(1200,830))
c.save('/tmp/claude-0/s/205418869059/scratchpad/team/oswin-reed/'+n+'.jpg',quality=92)
