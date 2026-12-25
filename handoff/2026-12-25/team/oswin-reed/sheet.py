import sys
from PIL import Image
S='/tmp/claude-0/s/205418869059/scratchpad/'; o,*n=sys.argv[1:]; I=[Image.open(S+'bench/%s.jpg'%k) for k in n]; w=max(i.width for i in I); I=[i.resize((1600,round(i.height*1600/i.width))) for i in I]; c=Image.new('RGB',(1600,sum(i.height for i in I))); y=0
for i in I: c.paste(i,(0,y)); y+=i.height
c.save(S+'team/oswin-reed/'+o+'.jpg',quality=92)
