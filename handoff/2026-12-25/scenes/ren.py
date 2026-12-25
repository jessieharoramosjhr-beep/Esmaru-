import sys,numpy as np
from PIL import Image
def ren(parts,eye,at,fov,W,H,ss=2):
    W*=ss;H*=ss;eye=np.array(eye,float);at=np.array(at,float);f=at-eye;f/=np.linalg.norm(f);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f);k=H/2/np.tan(np.radians(fov)/2)
    zb=np.full((H,W),1e9);im=np.zeros((H,W,3))+np.array([.45,.5,.56]);L=np.array([.5,.75,.42]);L/=np.linalg.norm(L)
    for name,off in parts:
        a=np.fromfile(name+'.bin',np.float32).reshape(-1,3,9).astype(float);P=a[:,:,:3]+np.array(off);N=a[:,:,3:6];N=N/np.linalg.norm(N,axis=2,keepdims=True);C=a[:,:,6:]
        q=P-eye;z=q@f;x=W/2+q@r/z*k;y=H/2-(q@u)/z*k;V=eye-P;s=np.sign((N*V).sum(2,keepdims=True));N=N*np.where(s==0,1,s)
        sh=C*(.32+.28*(N[:,:,1:2]*.5+.5)+.95*np.clip((N@L)[:,:,None],0,1))
        for t in range(len(P)):
            if z[t].min()<.05: continue
            x0,x1=int(max(0,x[t].min())),int(min(W-1,x[t].max()+1));y0,y1=int(max(0,y[t].min())),int(min(H-1,y[t].max()+1))
            if x0>=x1 or y0>=y1: continue
            X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(y[t,1]-y[t,2])*(x[t,0]-x[t,2])+(x[t,2]-x[t,1])*(y[t,0]-y[t,2])
            if abs(d)<1e-9: continue
            w0=((y[t,1]-y[t,2])*(X-x[t,2])+(x[t,2]-x[t,1])*(Y-y[t,2]))/d;w1=((y[t,2]-y[t,0])*(X-x[t,2])+(x[t,0]-x[t,2])*(Y-y[t,2]))/d;w2=1-w0-w1;m=(w0>=0)&(w1>=0)&(w2>=0)
            Z=w0*z[t,0]+w1*z[t,1]+w2*z[t,2];S=zb[y0:y1+1,x0:x1+1];m&=Z<S
            if not m.any(): continue
            S[m]=Z[m];im[y0:y1+1,x0:x1+1][m]=(w0[...,None]*sh[t,0]+w1[...,None]*sh[t,1]+w2[...,None]*sh[t,2])[m]
    return Image.fromarray((np.clip(im,0,1)**(1/2.2)*255).astype(np.uint8)).resize((W//ss,H//ss),Image.LANCZOS)
A=[('stoneRing16',(0,0,0)),('post16',(0,0,-1.5))]
o=Image.new('RGB',(1500,1000))
o.paste(ren(A,(3.6,2.2,3.6),(0,.4,0),46,750,500,1),(0,0));o.paste(ren(A,(0,1.6,2.0),(0,.4,-1.6),60,750,500,1),(750,0))
o.paste(ren([('post16',(0,0,0))],(1.0,.9,1.3),(0,.45,.15),50,375,500),(0,500));o.paste(ren([('stoneRing16',(0,0,0))],(1.5,1.2,3.8),(.8,.5,2.2),42,375,500,1),(375,500))
o.paste(ren([('bowl16',(0,0,0))],(.18,.26,.32),(0,.05,0),42,375,500),(750,500));o.paste(ren([('band16',(0,0,0))],(-.05,.16,-.34),(0,.05,0),34,375,500),(1125,500));o.save(sys.argv[1],quality=92)
