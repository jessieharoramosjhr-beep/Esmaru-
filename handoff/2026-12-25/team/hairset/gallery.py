from PIL import Image, ImageDraw, ImageFont
import glob,re
S='/tmp/claude-0/s/205418869059/scratchpad/'
src=open('/home/user/Esmaru-/source/main/055zzz7e-hair-set.js').read(); names=['Her own hair (she wears this)']+re.findall(r"^    '[a-z-]+': \{ name: '([^']+)'",src,re.M)
order=['slick-braid','two-braids','pinned-braid','wound-knot','temple-plaits','tied-back','loose-long','close-curls','short-curls','cropped']
lab=dict(zip(order,names[1:])); cells=[names[0]]+[lab[k] for k in ['slick-braid','two-braids','pinned-braid','wound-knot','tied-back','temple-plaits','loose-long','close-curls','short-curls','cropped']]
a=Image.open(S+'bench/hs-gal.jpg').convert('RGB'); W,H=600,640; o=Image.new('RGB',(2400,3*(H+44)),(24,21,19)); d=ImageDraw.Draw(o); f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/*Sans*.ttf',recursive=True)[0],24)
print(f.getname())
for i,n in enumerate(cells):
    x,y=(i%4)*W+(300 if i>=8 else 0),i//4*(H+44); o.paste(a.crop(((i%4)*W,i//4*H,(i%4)*W+W,i//4*H+H)),(x,y)); d.text((x+W/2,y+H+22),n,font=f,fill=(239,230,216),anchor='mm')
o.save('/home/user/Esmaru-/qa/people-look/lisuna-hairstyles.jpg',quality=90); print(o.size)
