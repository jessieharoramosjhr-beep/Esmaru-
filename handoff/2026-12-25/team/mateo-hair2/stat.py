import numpy as np, sys
from PIL import Image
im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); W,H=620,820; p=im[:H,:W]; mx,mn=p.max(2),p.min(2); L=p.mean(2); yy,xx=np.mgrid[:H,:W]; m=((mx-mn)<.22*mx+6)&(L>95)&(yy<470); lit=m&(xx<W*.62)
q=p[lit]; o=np.argsort(q.mean(1)); print('lit median',np.median(q,0).round(),'top 1%',q[o[-len(o)//100:]].mean(0).round(),'low 5%',q[o[:len(o)//20]].mean(0).round(),'sd',q.mean(1).std().round(1))
