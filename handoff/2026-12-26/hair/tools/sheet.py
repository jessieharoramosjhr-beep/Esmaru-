import sys
from PIL import Image,ImageDraw
# sheet.py out w cols name...
out,W,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);ims=[]
for n in sys.argv[4:]:
    im=Image.open('pic/'+n+'.png').convert('RGB');c=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS);d=ImageDraw.Draw(c);d.rectangle((0,0,8+7*len(n),14),fill=(0,0,0));d.text((3,1),n,fill=(255,255,255));ims.append(c)
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)];H=sum(max(i.height for i in r) for r in rows);o=Image.new('RGB',(W*cols,H));y=0
for r in rows:
    for k,i in enumerate(r):o.paste(i,(k*W,y))
    y+=max(i.height for i in r)
o.save(out,quality=92);print(o.size)
