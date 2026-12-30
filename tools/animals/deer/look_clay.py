"""A look at the deer in clay, before any paint: python3 -B tools/animals/deer/look_clay.py out.jpg [hind]"""
import sys,time,os;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,H+'/../goat']
import numpy as np;t0=time.time()
import shape,parts,look
from skeleton import *
hind='hind' in sys.argv
v,t,n=shape.cut(.0044,buck=not hind);print(len(v),len(t),round(time.time()-t0,1))
V,T,Nn=shape.mirror(v,t,n);X=np.array([-1,1,1])
def add(p,c):
    global V,T,Nn,C
    k=len(V);V=np.r_[V,p[0],p[0]*X];T=np.r_[T,p[1]+k,p[1][:,::-1]+k+len(p[0])];Nn=np.r_[Nn,p[2],p[2]*X];C=np.r_[C,np.full((2*len(p[0]),3),c)]
C=np.full((len(V),3),.72)
for p in parts.ear(): add(p,.72)
add(parts.eye(),.10)
if not hind: add(parts.horn('stag'),.60)
c=(0,.62,.10);h=(0,.90,.50)
look.look(V,T,Nn,C,[(90,3,c,1.45),(50,8,c,1.45),(0,3,c,1.40),(180,8,c,1.40),(135,25,c,1.45),(35,5,h,.80),(90,0,(0,.82,.52),.42),(0,5,(0,.80,.5),.42),(60,-10,(.1,.10,.05),.6)],sys.argv[1],S=560,cols=3);print(round(time.time()-t0,1))
