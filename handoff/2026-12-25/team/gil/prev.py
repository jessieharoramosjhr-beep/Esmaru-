"""quick look at the shape without the game: prev.py <npz> <out.jpg> [head|body] [skin folder]"""
import sys; sys.path.insert(0,'/home/user/Esmaru-/tools/leads')
import numpy as np
from leadkit import raster
from PIL import Image
z=np.load(sys.argv[1],allow_pickle=True); P,N,I,nh,UV=z['P'].astype(float),z['N'].astype(float),z['I'],int(z['nh']),z['UV']; mode=sys.argv[3] if len(sys.argv)>3 else 'head'; f=sys.argv[4] if len(sys.argv)>4 else None
hd=mode=='head'; ims=[]; T=I
if hd: c=np.array([0,P[:nh,1].max()-.125,.0]); s=.155; W,H=520,640; yaws=(0,.35,.8,1.57,-1.57)
else: c=np.array([0,P[:,1].max()/2,0]); s=.47; W,H=420,820; yaws=(0,.8,1.57,3.14)
tex=None
if f: tex=[np.asarray(Image.open(f+'/skin.png').convert('RGB').resize((1024,1024)))/255.,np.asarray(Image.open(f+'/body.png').convert('RGB').resize((1024,1024)))/255.]
for yw in yaws:
    R=np.array([[np.cos(yw),0,-np.sin(yw)],[0,1,0],[np.sin(yw),0,np.cos(yw)]]); Q=(P-c)@R.T; M=N@R.T; h=s*H/W
    uv=np.stack([.5+Q[:,0]/(2*s),.5+Q[:,1]/(2*h)],1); Tz=Q[T][:,:,2].mean(1); n=np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]])[:,2]; k=np.where((n>0)&(np.abs(uv[T]-.5)<.6).all((1,2)))[0]; o=k[np.argsort(Tz[k])]
    v=np.concatenate([M,UV,(np.arange(len(P))>=nh)[:,None]*1.,z['ao'][:,None]],1); im,m=raster(uv,T[o],W,H,v); n=im[...,:3]/(np.linalg.norm(im[...,:3],axis=2,keepdims=True)+1e-9); L=np.array([-.45,.55,.7]);L/=np.linalg.norm(L); d=np.clip(n@L,0,1)*.85+.22*(.5+.5*n[...,1])+.10*np.clip(n@np.array([.9,.1,.2]),0,1)
    a=im[...,6]*.6+.4; col=np.full((H,W,3),(.78,.62,.5))
    if tex is not None:
        g=lambda t:t[np.clip(((1-im[...,4])*1024).astype(int),0,1023),np.clip((im[...,3]*1024).astype(int),0,1023)]; col=np.where(im[...,5:6]>.5,g(tex[1]),g(tex[0]))
    out=np.where(m[...,None],(col**2.2*(d*a)[...,None]*1.15).clip(0,1)**(1/2.2),.25); ims.append((out*255).astype('u1'))
Image.fromarray(np.concatenate(ims,1)).save(sys.argv[2],quality=92)
