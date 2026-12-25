"""the face only, in seconds: face.py <out.jpg> : base head with FACE of cast/gil.py and its nose bend"""
import sys,importlib; sys.path[:0]=['/home/user/Esmaru-/tools/people','/home/user/Esmaru-/tools/leads']; sys.dont_write_bytecode=True
import numpy as np, faces
from leadkit import *
from PIL import Image
b=Base(); who=sys.argv[2] if len(sys.argv)>2 else 'gil'
V=faces.make(b,who); Q=b.quads('body')[0]; T=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]); top=V[np.unique(Q),1].max(); s=.24/2.7
P=V*s; P[:,1]-=(top-1.35)*s
sh=getattr(faces.CAST[who],'bend',None)
if sh: P=sh(P)
f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P)
for k in range(3): np.add.at(N,T[:,k],f)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
ims=[]; W,H=560,720; sc=.135
for yw in (0,.5,.9,1.57,-1.57):
    c,q=np.cos(yw),np.sin(yw); R=np.array([[c,0,-q],[0,1,0],[q,0,c]]); X=(P-[0,-.01,.02])@R.T; M=N@R.T; h=sc*H/W; uv=np.stack([.5+X[:,0]/(2*sc),.5+X[:,1]/(2*h)],1); n=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]])[:,2]; k=np.where((n>0)&(np.abs(uv[T]-.5)<.6).all((1,2)))[0]; o=k[np.argsort(X[T[k]][:,:,2].mean(1))]
    im,m=raster(uv,T[o],W,H,M); n=im/(np.linalg.norm(im,axis=2,keepdims=True)+1e-9); L=np.array([-.45,.55,.7]); L/=np.linalg.norm(L); d=np.clip(n@L,0,1)*.85+.2*(.5+.5*n[...,1])+.1*np.clip(n@np.array([.9,.1,.2]),0,1)
    out=np.where(m[...,None],(np.array([.72,.52,.40])**2.2*d[...,None]*1.25).clip(0,1)**(1/2.2),.25); ims.append((out*255).astype('u1'))
Image.fromarray(np.concatenate(ims,1)).save(sys.argv[1],quality=92)
