import sys
from PIL import Image,ImageDraw
# crop.py out w  name:x,y,w,h[:label] ...  (grid of 2)
out,W=sys.argv[1],int(sys.argv[2]);cols=int(sys.argv[3]);ims=[]
for a in sys.argv[4:]:
    n,b=a.split(':')[:2];im=Image.open('pic/'+n+'.png').convert('RGB');x,y,w,h=map(int,b.split(',')) if b else (0,0,im.width,im.height)
    c=im.crop((x,y,x+w,y+h));c=c.resize((W,round(h*W/w)),Image.LANCZOS);d=ImageDraw.Draw(c);d.rectangle((0,0,8+7*len(n+' '+b),14),fill=(0,0,0));d.text((3,1),n+' '+b,fill=(255,255,255));ims.append(c)
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)];H=sum(max(i.height for i in r) for r in rows);o=Image.new('RGB',(W*cols,H));y=0
for r in rows:
    for k,i in enumerate(r):o.paste(i,(k*W,y))
    y+=max(i.height for i in r)
o.save(out,quality=92);print(o.size)
