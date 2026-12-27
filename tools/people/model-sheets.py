"""Print the studio plates with ReportLab, Liberation fonts and Poppler.
Run python3 tools/people/model-sheets.py input-frames output-folder [Mateo|Lisuna|Esmaru].
The crop coordinates fit the December 27 captures. Check the framing after a new take.
"""
from reportlab.pdfgen import canvas
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.lib.colors import HexColor
from pathlib import Path
import sys,subprocess
src=Path(sys.argv[1])
out=Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
for n,f in [('Roman','Serif-Regular'),('Italic','Serif-Italic'),('Label','Sans-Bold'),('Text','Sans-Regular')]:
 pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/liberation/Liberation'+f+'.ttf'))
W,H=900,942
sand='#F4EADC'
gold='#E0B674'
muted='#BFAF9C'
def plate(c,who):
 def col(x):return HexColor(x)
 def rect(x,y,w,h,color):
  c.setFillColor(col(color));c.rect(x,H-y-h,w,h,fill=1,stroke=0)
 def rule(y):rect(34,y,832,.55,'#846A4B')
 def text(x,y,txt,sz=10,font='Label',color=muted,track=0,right=False):
  if right:x-=pdfmetrics.stringWidth(txt,font,sz)+track*(len(txt)-1)
  t=c.beginText(x,H-y);t.setFont(font,sz);t.setCharSpace(track);t.setFillColor(col(color));t.textOut(txt);c.drawText(t)
 def pic(key,x,y,w,h):
  c.drawImage(str(src/(who+'-'+key+'.png')),x,H-y-h,w,h,mask='auto')
 def detail(key,x,y,w,h,px,py,zoom):
  c.saveState();p=c.beginPath();p.rect(x,H-y-h,w,h);c.clipPath(p,stroke=0)
  d=w*zoom;pic(key,x+w*.5-d*px,y+h*.5-d*py,d,d);c.restoreState()
 mateo=who=='mateo'
 rect(0,0,W,H,'#1A1716')
 text(34,34,'ESMARU',13,'Label',gold,4.8)
 text(866,34,'CHARACTER STUDIES     /     '+('01' if mateo else '02'),10,'Label',gold,2,True)
 rule(48)
 text(32,102,'Mateo Arnal' if mateo else 'Lisuna',54,'Roman',sand)
 text(866,97,'Linen breeches' if mateo else 'Island dress',17,'Italic',sand,0,True)
 w=202;h=w*1700/770
 for i,(k,cap) in enumerate([('front','FRONT'),('profile','PROFILE'),('back','BACK'),('turn','THREE-QUARTER')]):
  x=34+i*210
  zoom,center=(1.195,.564) if mateo else (1.27,.566)
  c.saveState();path=c.beginPath();path.rect(x,H-123-h,w,h);c.clipPath(path,stroke=0)
  pic(k,x-(zoom-1)*w/2-(14 if mateo and k=="turn" else 0),123+h/2-center*h*zoom,w*zoom,h*zoom)
  c.restoreState()
  text(x,590,str(i+1).zfill(2),9,'Label',gold,1.2)
  text(x+25,590,cap,9,'Label',sand,1.5)
 rule(609)
 for i,k in enumerate(['face','side','angle']):detail(k,34+210*i,630,w,w,.5,.544,1.435)
 detail('face',664,630,w,64,.432 if mateo else .51,.535 if mateo else .466,2.3)
 detail('face',664,699,w,64,.42 if mateo else .5,.70 if mateo else .606,3.3)
 detail('detail',664,768,w,64,.5,.752 if mateo else .42,2.9)
 text(34,855,'PORTRAIT',9,'Label',sand,1.5)
 text(664,855,'DETAILS',9,'Label',sand,1.5)
 rule(880)
 text(34,913,'In-game model',15,'Italic',sand)
 text(866,913,'ESMARU     /     1.14.13',9,'Label',muted,1.7,True)
 c.showPage()
for name,people in [('Mateo',['mateo']),('Lisuna',['lisuna']),('Esmaru',['mateo','lisuna'])]:
 if len(sys.argv)>3 and name!=sys.argv[3]:continue
 path=out/(name+'-model-sheet'+('s' if name=='Esmaru' else ''))
 c=canvas.Canvas(str(path)+'.pdf',pagesize=(W,H),pageCompression=1)
 c.setAuthor('Esmaru');c.setTitle(name+' · Character studies')
 for who in people:plate(c,who)
 c.save()
 if len(people)==1:subprocess.run(['pdftoppm','-png','-singlefile','-r','216',str(path)+'.pdf',str(path)],check=True)
