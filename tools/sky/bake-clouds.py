"""Trade-wind clouds, baked once: a real 3D cloud (bubbles on bubbles, a flat foot), light let in along six sides, seen from the side.
   Out: one picture without alpha, 3 columns of 8 clouds would waste space, so 4 x 2 clouds twice: left half R right G left B top, right half R front G back B how solid."""
import numpy as np, sys, time
from PIL import Image
W,H,D=512,256,200          # voxels: across, up, deep
OUT=(512,256)
def noise(shape,cells,rng):
    """smooth value noise, cells = how many lumps along the first (longest) side"""
    out=None
    n=[max(2,int(round(s*cells/shape[0]))+2) for s in shape]; g=rng.random(n,dtype=np.float32)
    def ax(s,m): 
        t=np.linspace(0,m-1.001,s,dtype=np.float32); i=t.astype(int); f=t-i; return i,f*f*(3-2*f)
    a=g
    for k,s in enumerate(shape):
        i,f=ax(s,a.shape[k]); sh=[1]*3; sh[k]=-1; f=f.reshape(sh)
        a=np.take(a,i,axis=k)*(1-f)+np.take(a,i+1,axis=k)*f
    return a
def fbm(shape,c0,rng,oct=4,g=.5):
    s=np.zeros(shape,np.float32); a=1; t=0
    for o in range(oct): s+=a*(noise(shape,c0*2**o,rng)-.5); t+=a; a*=g
    return s/t*2
def cloud(seed,wide,high,n0,rag):
    rng=np.random.default_rng(seed); sd=np.full((W,H,D),9.,np.float32)
    B=[]   # x,y,z,r in units of the width (W voxels = 1)
    for i in range(n0):
        u=(i+.5)/n0*2-1; r=(.085+.05*rng.random())*(1-.45*u*u)*high; B.append((.5+u*wide*.40+(rng.random()-.5)*.05,.085+r*.55,.21+(rng.random()-.5)*.10,r,0))
    tall=rng.integers(1,3)
    for k in range(tall):
        x=.5+(rng.random()-.5)*wide*.45; y=.12
        for j in range(3 if high>1 else 1):
            r=(.095-.017*j)*high*(.85+.3*rng.random()); B.append((x,y+r*.4,.21+(rng.random()-.5)*.05,r,0)); y+=r*.95; x+=.018+.012*rng.random()
    P=list(B)
    for lev,(n,k) in enumerate([(13,.46),(10,.44),(6,.45)]):
        Q=[]
        for (x,y,z,r,l) in P:
            for i in range(n):
                v=rng.normal(size=3); v/=np.linalg.norm(v)+1e-6
                if v[1]<-.15: v[1]=-v[1]
                q=r*k*(.6+.8*rng.random()); 
                if q*W<2: continue
                Q.append((x+v[0]*r*.93,y+v[1]*r*.93,z+v[2]*r*.93,q,lev+1))
        B+=Q; P=Q
    WARP=np.stack([fbm((W,H,D),13,rng,3,.6)*1.9 for _ in range(3)])
    for (x,y,z,r,l) in B:
        X,Y,Z,R=x*W,y*W,z*W+D/2-.21*W,r*W; m=R*1.5+9
        a0,a1=int(max(0,X-m)),int(min(W,X+m+1)); b0,b1=int(max(0,Y-m)),int(min(H,Y+m+1)); c0,c1=int(max(0,Z-m)),int(min(D,Z+m+1))
        if a0>=a1 or b0>=b1 or c0>=c1: continue
        w=WARP[:,a0:a1,b0:b1,c0:c1]*(R*.62 if R>12 else R*.45)   # no bubble is round: its skin is pushed about by the air
        g=np.sqrt((np.arange(a0,a1,dtype=np.float32)[:,None,None]-X+w[0])**2+(np.arange(b0,b1,dtype=np.float32)[None,:,None]-Y+w[1])**2+(np.arange(c0,c1,dtype=np.float32)[None,None,:]-Z+w[2])**2)-R
        s=sd[a0:a1,b0:b1,c0:c1]; np.minimum(s,g,out=s)
    n1=fbm((W,H,D),16,rng,5,.68); n2=fbm((W,H,D),5,rng,3)
    yy=np.arange(H,dtype=np.float32)[None,:,None]
    base=.075*W+7*n2+6*n1
    d=np.clip((-sd+ (12+13*rag)*n1 - 3 - 12*rag)/ (6.5+6*rag),0,1)*np.clip((yy-base)/(13+12*rag),0,1)
    d*=.65+.5*np.clip(yy/(.3*W),0,1)+.35*n1
    return np.clip(d,0,1.4)
SIG=.12
def light(d,axis,rev):
    q=np.flip(d,axis) if rev else d; t=(np.cumsum(q,axis,dtype=np.float32)-q*.5)*SIG; t=np.flip(t,axis) if rev else t
    # light that has bounced about inside: the same way in, with less and less lost
    return .44*np.exp(-t)+.30*np.exp(-t*.36)+.18*np.exp(-t*.12)+.08*np.exp(-t*.035)
def shoot(d):
    """seen along +z (z=0 is nearest)"""
    a=1-np.exp(-d*SIG*1.25); tv=np.exp(-(np.cumsum(d,2,dtype=np.float32)-d)*SIG*1.25); w=a*tv; A=w.sum(2)
    f=lambda L:(L*w).sum(2)/np.maximum(A,1e-4)
    R=f(light(d,0,True)); Lf=f(light(d,0,False)); T=f(light(d,1,True)); Bt=f(light(d,1,False)); F=f(light(d,2,False)); Bk=f(light(d,2,True))
    return [x.T[::-1] for x in (R,Lf,T,F,Bk,Bt,A)]
KIND=[(11,.95,1.00,6,.15),(12,.80,1.16,5,.05),(13,1.05,.72,7,.35),(14,.70,1.10,4,.12),(15,.92,1.14,6,.10),(16,.85,.60,6,.75),(17,.60,.85,4,.45),(18,1.0,.95,7,.08)]
def main(out):
    maps=[]
    for k in KIND:
        t=time.time(); d=cloud(*k); m=shoot(d); maps.append(m); print(k,'%.1f s'%(time.time()-t),'solid %.2f'%m[6].max(),flush=True)
    def small(a): return np.asarray(Image.fromarray(a.astype(np.float32)).resize(OUT,Image.LANCZOS))
    big=np.zeros((OUT[1]*4,OUT[0]*4,3),np.float32)
    for i,m in enumerate(maps):
        c,r=i%2,i//2; m=[np.clip(small(x),0,1) for x in m]
        # colours under nothing: carry the edge's light outward so that no dark rim shows when it is made smaller
        for off,tri in ((0,(m[0],m[1],m[2])),(2,(m[3],m[4],m[6]))):
            for ch,x in enumerate(tri):
                if x is not m[6]:
                    w=np.clip(m[6]*3,0,1); y=x*w; 
                    for s in (3,9,27):
                        from PIL import ImageFilter
                        bl=lambda q:np.asarray(Image.fromarray(q.astype(np.float32)).resize((OUT[0]//s,OUT[1]//s),Image.BOX).resize(OUT,Image.BILINEAR))
                        yb,wb=bl(y),bl(w); fill=yb/np.maximum(wb,1e-3); u=np.clip(w,0,1); ok=(wb>.02); y=np.where(ok,y+(1-u)*fill,y); w=np.where(ok,1,w); 
                    x=y/np.maximum(w,1e-3)
                big[r*OUT[1]:(r+1)*OUT[1],(c+off)*OUT[0]:(c+off+1)*OUT[0],ch]=np.clip(x,0,1)
    Image.fromarray((big**(1/1.6)*255+.5).astype(np.uint8)).save(out)
    np.save(out+'.npy',big)
    # how it looks by day, sun from the right and high, and against the sun
    def comp(sun,sky,f):
        R,Lf,T,F,Bk,A=big[:,:OUT[0]*2,0],big[:,:OUT[0]*2,1],big[:,:OUT[0]*2,2],big[:,OUT[0]*2:,0],big[:,OUT[0]*2:,1],big[:,OUT[0]*2:,2]
        sx,sy,sz=np.array(sun)/np.linalg.norm(sun); q=(np.maximum(sx,0)**2*R+np.maximum(-sx,0)**2*Lf+max(sy,0)**2*T+max(sz,0)**2*F+max(-sz,0)**2*Bk)
        c=q[...,None]*np.array([1.05,1.0,.93])*1.12+(.30+.34*T[...,None])*np.array([.55,.68,.85])*.62
        bg=np.array(sky); im=c*A[...,None]+bg*(1-A[...,None]); Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).save(f)
    comp((.7,.6,.4),(.36,.58,.82),out+'.day.png'); comp((-.3,.25,-.9),(.62,.70,.78),out+'.back.png')
main(sys.argv[1])
