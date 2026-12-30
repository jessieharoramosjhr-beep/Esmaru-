"""A look at the wolf in clay, before any paint: python3 -B tools/animals/wolf/look_clay.py out.jpg"""
import sys,time,os;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,H+'/../goat']
import numpy as np;t0=time.time()
import shape,parts,look
from skeleton import *
v,t,n=shape.cut(.0044);print(len(v),len(t),round(time.time()-t0,1))
V,T,Nn=shape.mirror(v,t,n);X=np.array([-1,1,1])
def add(p,c):
    global V,T,Nn,C
    k=len(V);V=np.r_[V,p[0],p[0]*X];T=np.r_[T,p[1]+k,p[1][:,::-1]+k+len(p[0])];Nn=np.r_[Nn,p[2],p[2]*X];C=np.r_[C,np.full((2*len(p[0]),3),c)]
C=np.full((len(V),3),.72)
for p in parts.ear(): add(p,.72)
add(parts.eye(),.10)
c=(0,.50,.08);h=(0,.76,.52)
look.look(V,T,Nn,C,[(90,3,c,1.25),(40,8,c,1.25),(0,3,c,1.10),(180,8,c,1.10),(135,25,c,1.25),(35,5,h,.52),(90,0,h,.42),(0,5,h,.42),(60,-10,(.1,.08,.05),.6)],sys.argv[1],S=560,cols=3);print(round(time.time()-t0,1))
