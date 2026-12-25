"""try several faces for one person without the long pipeline: tryfaces.py <slug> <out.jpg> <variants.py> [yaws] [px]
variants.py defines V = {name: FACE dict}. Uses the skin and hair already made for that person."""
import sys, os, json, numpy as np, io, contextlib
sys.path.insert(0,'/home/user/Esmaru-/tools/people'); sys.path.insert(0,'/home/user/Esmaru-/tools/hair')
from person import *
from PIL import Image, ImageDraw
import runpy
S_='/tmp/claude-0/s/205418869059/scratchpad/'
slug,out,var=sys.argv[1:4]; yaws=[float(v) for v in (sys.argv[4] if len(sys.argv)>4 else '0,35,90').split(',')]; px=int(sys.argv[5]) if len(sys.argv)>5 else 560
V=runpy.run_path(var)['V']; tpl=os.environ.get('TPL',S_+'work2/template.npz'); NOHAIR=os.environ.get('BALD')
def unit(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
r=np.random.default_rng(1)
def sample(X,T,n,attrs):
    A,B,D=X[T[:,0]],X[T[:,1]],X[T[:,2]]; a=np.linalg.norm(np.cross(B-A,D-A),axis=1); k=r.choice(len(T),n,p=a/a.sum()); u,w=r.random((2,n,1)); f=u+w>1; u,w=np.where(f,1-u,u),np.where(f,1-w,w); q=lambda Y:Y[T[k,0]]*(1-u-w)+Y[T[k,1]]*u+Y[T[k,2]]*w; return q(X),[q(y) for y in attrs]
def pic(name,uv): t=np.asarray(Image.open(name).convert('RGB')).astype(float)/255; h,w=t.shape[:2]; return t[((1-uv[:,1])*h).astype(int).clip(0,h-1),(uv[:,0]*w).astype(int).clip(0,w-1)]
old=np.load(f'{S_}work2/{slug}.npz',allow_pickle=True); rows=[]
if not NOHAIR and os.path.exists(f'{S_}hair/p2/{slug}-mesh.npz'):
    h=np.load(f'{S_}hair/p2/{slug}-mesh.npz'); solid=h['W'][h['I'][:,0]]==0; hp,(hn,ht,huv,hoc)=sample(h['P'],h['I'][solid],2200000,[h['N'],h['T'],h['UV'],h['OC'][:,None]]); tex=np.asarray(Image.open('/home/user/Esmaru-/game/characters/hair/strands.jpg').convert('RGB')).astype(float)/255; tx=tex[(huv[:,1]*1024).astype(int)%1024,(huv[:,0]*1024).astype(int).clip(0,1023)]; ok=tx[:,2]>.5; hp,hn,ht,tx,hoc=(a[ok] for a in (hp,hn,ht,tx,hoc)); hn,ht=unit(hn),unit(ht)
else: hp=None
for name,F in V.items():
    faces.FACES[slug]=F
    with contextlib.redirect_stdout(io.StringIO()): b=Body(tpl,f'{S_}people2/{slug}.json',slug)
    P,N,I,UV,part,nh=b.P,b.N,b.I,b.UV,b.part,b.nh; ao=old['ao'] if len(old['ao'])==len(P) else np.ones(len(P)); C=b.skull()[:3]; h0=old['skull'][:3]; row=[]
    c0=C+[0,-.035,.02]
    hd=(I<nh).all(1); T1=I[hd]; T2=I[~hd]; T2=T2[(np.abs(P[T2]-c0)<.32).all((1,2))]
    p1,(uv1,n1,a1)=sample(P,T1,1500000,[UV,N,ao[:,None]]); c1=pic(f'{S_}work2/{slug}/skin.png',uv1)*(.30+.70*np.clip(a1*1.15,0,1)); p2,(uv2,n2,a2)=sample(P,T2,500000,[UV,N,ao[:,None]]); c2=pic(f'{S_}work2/{slug}/body.png',uv2)*(.30+.70*np.clip(a2*1.15,0,1)); sets=[(p1,unit(n1),c1,0),(p2,unit(n2),c2,0)]
    for e in b.eyes: d=unit(r.normal(size=(160000,3))); d=d[d[:,2]>.1]; rad=np.hypot(d[:,0],d[:,1])*e[3]; sets.append((e[:3]+d*e[3],d,np.where((rad<.0021)[:,None],.02,np.where((rad<.0058)[:,None],[.30,.19,.10],[.72,.66,.60])),1))
    for yaw in yaws:
        a=yaw*np.pi/180; right=np.array([np.cos(a),0,-np.sin(a)]); fwd=np.array([np.sin(a),0,np.cos(a)]); cam=c0+fwd*1.25; fo=px*1.25/.36; img=np.full((px*5//4*px,3),.17); zb=np.full(px*5//4*px,-9.); Hh=px*5//4; L=unit(right*-.50+np.array([0,1.,0])*.55+fwd*.75); L2=unit(right*.9+fwd*.1+np.array([0,.3,0]))
        def put(p,col):
            q=p-cam; d=q@fwd; x=((q@right)/-d*fo+px/2).astype(int); y=(Hh/2-q[:,1]/-d*fo).astype(int); m=(x>=0)&(x<px)&(y>=0)&(y<Hh); x,y,d,col=x[m],y[m],d[m],col[m]; i=y*px+x; o=np.argsort(d); i,d,col=i[o],d[o],col[o]; best=np.full(px*Hh,-1); best[i]=np.arange(len(i)); g=np.flatnonzero(best>=0); k=best[g]; w=d[k]>zb[g]; g,k=g[w],k[w]; zb[g]=d[k]; img[g]=col[k]
        for p,n,c,ey in sets: lam=np.clip(n@L*.85+.15,0,1)**1.1*.95+.16+.16*np.clip(n@L2,0,1); hv=unit(L+fwd); sp=np.clip(n@hv,0,1)**(18 if not ey else 90)*(.05 if not ey else .5); put(p,np.clip(c*lam[:,None]*1.25+sp[:,None],0,1))
        if hp is not None: n=np.where((hn@fwd)[:,None]<0,-hn,hn); tl=ht@L; tv=ht@fwd; sp=np.clip(np.sqrt(np.clip(1-tl**2,0,1))*np.sqrt(np.clip(1-tv**2,0,1))-tl*tv,0,1)**26; dif=np.clip(n@L*.6+.4,0,1); aoh=np.clip(hoc[:,0]/.6,0,1)**.5; put(hp+(C-h0),np.clip(np.array([.155,.118,.094])*(.35+.9*dif[:,None])*(.35+.65*aoh[:,None])*(.5+.6*tx[:,:1])+(sp*aoh*.16)[:,None],0,1))
        row.append(img.reshape(Hh,px,3))
    row=np.concatenate(row,1); im=Image.fromarray((row*255).astype('u1')); ImageDraw.Draw(im).text((8,8),name,fill=(255,255,255)); rows.append(np.asarray(im))
Image.fromarray(np.concatenate(rows,0)).save(out,quality=92); print(out,len(V))
