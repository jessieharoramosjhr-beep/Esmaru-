"""quick look at faces from faces.py without the build: fp.py out.jpg name[:file.py] ...   (a file with FACE; default the cast's own)"""
import sys, importlib.util; sys.path.insert(0,'/home/user/Esmaru-/tools/people'); sys.path.insert(0,'/home/user/Esmaru-/tools/leads')
import numpy as np, faces
from leadkit import *
from PIL import Image
b=Base(); R=[]
def mod(f): sp=importlib.util.spec_from_file_location('x',f); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
for a in sys.argv[2:]:
    n,_,f=a.partition(':')
    if f: m=mod(f); F=getattr(m,'FACES',{}).get(n) or m.FACE; faces.FACES['_']=F; V=faces.make(b,'_')
    else: V=faces.make(b,n)
    V=np.array(V,float); Q=tri(b.quads('body')[0]); Q=Q[V[Q][:,:,1].min(1)>5.6]; N=smooth_normals(V,Q)
    E=[]
    for g in ('helper-l-eye','helper-r-eye'): q=np.unique(b.quads(g)[0]); q=q[~np.isnan(V[q,0])]; c=V[q].mean(0); E.append((c,np.linalg.norm(V[q]-c,axis=1).mean()))
    f=np.unique(Q); mid=f[np.abs(V[f,0])<.12]; chin=V[mid[(V[mid,2]>V[f,2].max()-.55)&(V[mid,1]<V[f,1].max()-1.6)],1].min(); top=V[f,1].max(); s=1/(top-chin); row=[]
    # eyes as balls
    u,v=np.meshgrid(np.linspace(0,2*np.pi,49),np.linspace(0,np.pi,33)); sp=np.stack([np.sin(v)*np.cos(u),np.sin(v)*np.sin(u),np.cos(v)],-1).reshape(-1,3); g=np.arange(33*49).reshape(33,49); T=np.concatenate([np.stack([g[:-1,:-1],g[1:,:-1],g[1:,1:]],-1).reshape(-1,3),np.stack([g[:-1,:-1],g[1:,1:],g[:-1,1:]],-1).reshape(-1,3)])
    P=[V]; NN=[N]; C=[np.zeros((len(V),1))]; I=[Q]; nn=len(V)
    for c,r in E: P.append(c+sp*r*.985); NN.append(sp); C.append((2+sp[:,2:3])); I.append(T+nn); nn+=len(sp)
    P=np.concatenate(P); NN=np.concatenate(NN); C=np.concatenate(C); I=np.concatenate(I); ctr=np.array([0,chin+.44/s,(V[f[V[f,1]>chin],2].max()+V[f[V[f,1]>chin],2].min())/2]); H,W=560,480; h=.62/s; w=h*W/H
    for yw in (0,.65,1.571):
        Rm=np.array([[np.cos(yw),0,-np.sin(yw)],[0,1,0],[np.sin(yw),0,np.cos(yw)]]); q=(P-ctr)@Rm.T; q=q+[np.sin(yw)*-.0/s,0,0]; M=NN@Rm.T; uv=np.stack([.5+q[:,0]/(2*w),.5+q[:,1]/(2*h)],1); ok=~np.isnan(uv[I]).any((1,2)); J=I[ok]; n=np.cross(q[J[:,1]]-q[J[:,0]],q[J[:,2]]-q[J[:,0]])[:,2]; J=J[(n>0)&(np.abs(uv[J]-.5)<.6).all((1,2))]; J=J[np.argsort(q[J][:,:,2].mean(1))]
        im,m=raster(uv,J,W,H,np.nan_to_num(np.concatenate([M,C],1))); nr=im[...,:3]/(np.linalg.norm(im[...,:3],axis=2,keepdims=True)+1e-9); L=np.array([-.55,.6,.62]);L/=np.linalg.norm(L); d=np.clip(nr@L,0,1)*.80+.26*(.5+.5*nr[...,1])+.14*np.clip(nr@np.array([.9,.1,.3]),0,1); c=im[...,3]; eye=c>.5; z=c-2
        col=np.where(eye[...,None],np.where((z>.86)[...,None],np.where((z>.978)[...,None],.01,(.10,.045,.025)),(.72,.66,.60)),(.42,.25,.16)); out=np.where(m[...,None],(col*d[...,None]*1.6).clip(0,1)**(1/2.2),.27); row.append((out*255).astype('u1'))
    R.append(np.concatenate(row,1))
Image.fromarray(np.concatenate(R,0)).save(sys.argv[1],quality=91)
