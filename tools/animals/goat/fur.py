"""The goat's paint: colour only, hair by hair, no shade (Jessie, 30 Dec 2026: "Add a lot of paint ... make sure that it looks like fur around the body and then around the face. That's where I want you to
give it detail ... not necessarily shading. The lighting in the game should do that. More like coloring").
Every hair takes its colour where it grows, so a marking frays out hair by hair as on the animal and never fades like a spray can. The markings are those of the Taburiente and Desertas goats (docs/animals/GOATS.md).
Two pictures, 2048 across, the same for all coats; the game mixes the colours:
  goat-paint.jpg   red: how much of the dark marking, green: how much pale hair, blue: this hair's own tone, between the coat's two hair colours
  goat-coat.jpg    red: how high the hair stands there, green: how rust-red, blue: bare skin"""
import numpy as np, numba as nb
from skeleton import *
from parts import EYE
_n=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=lambda x,w: np.exp(-(x/w)**2)
@nb.njit(fastmath=True)
def _h(x,y,z): n=(x*73856093)^(y*19349663)^(z*83492791);n=(n^(n>>13))*1274126177;return ((n^(n>>16))&0xffffff)/16777215.
@nb.njit(fastmath=True,parallel=True)
def noise(P,k,seed):
    o=np.empty(P.shape[0],np.float32)
    for i in nb.prange(P.shape[0]):
        x,y,z=P[i,0]*k+seed*7.31+90,P[i,1]*k+seed*3.17+90,P[i,2]*k+seed*5.93+90;a,b,c=int(np.floor(x)),int(np.floor(y)),int(np.floor(z));u,v,w=x-a,y-b,z-c;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);r=0.
        for p in range(2):
            for q in range(2):
                for s in range(2): r+=_h(a+p,b+q,c+s)*(u if p else 1-u)*(v if q else 1-v)*(w if s else 1-w)
        o[i]=r
    return o
def fbm(P,k,seed): return noise(P,k,seed)*.5+noise(P,k*2.1,seed+1)*.3+noise(P,k*4.3,seed+2)*.2
def seg(p,a,b): u=b-a;t=np.clip(((p-a)*u).sum(-1)/(u*u).sum(),0,1);return np.linalg.norm(p-a-u*t[...,None],axis=-1),t
def zones(P,Nn,A):
    """what grows where. P: places on the doe at rest (x to the side, y up, f forward), Nn: outward, A: how much head, neck, foreleg, hind leg, tail, udder, jaw. Gives dark, pale, black-tipped, rust, skin, length (m)"""
    x,y,f=np.abs(P[:,0]),P[:,1],P[:,2];hd,nk,lf,lh,tl,ud=A.T;ny,nf,nx=Nn[:,1],Nn[:,2],Nn[:,0];Q=np.stack([x,y,f],1);r1,r2,r3=fbm(Q,28,3)-.5,fbm(Q,75,9)-.5,noise(Q,260,5)-.5;rag=r1*.6+r2*.6+r3*.35
    body=np.clip(1-hd-tl,0,1);D=np.zeros(len(P));L=D.copy()
    # ---- the body
    back=S(.020,.006,x+rag*.016)*np.where(f<.26,S(.25,.6,ny),S(-.2,.2,ny))*(y>.55)*body;D=np.maximum(D,back)
    fc=.200+.115*(.60-y);w=.030+.034*S(.64,.42,y);sh=G(f-fc-rag*.075,w)*S(.30,.40,y);D=np.maximum(D,np.minimum(1,sh*1.12)*body*(1-nk*.7)*(.62+.30*S(.62,.48,y)))                    # from the withers down to the point of the shoulder
    chest=S(.35,.80,nf+rag*.5)*S(.22,.29,f)*S(.355,.40,y)*S(.62,.52,y)*(1-nk*.6);thr=S(.10,.60,(nf*.8-ny*.5)+rag*.6)*S(.060,.022,x+rag*.02)*nk;D=np.maximum(D,np.maximum(chest,thr*.95)*body)
    flank=G(y-(.442-.05*(f+.05))-rag*.030,.022)*S(.14,.08,f)*S(-.20,-.14,f)*S(.6,.2,np.abs(ny))*.50;D=np.maximum(D,flank*body)
    front=np.maximum(lf*S(-.05,.55,nf+rag*.7)*S(.40,.33,y),lh*S(.05,.70,nf+rag*.7)*S(.40,.34,y));low=S(.150,.095,y+rag*.05)*(lf+lh);D=np.maximum(D,np.clip(front*.92+low*.80,0,.95))
    D*=1-.85*(lf+lh)*G(y-.052,.011)                                            # a light ring over the hoof
    belly=S(-.25,-.75,ny+rag*.35)*S(.17,.12,f)*S(-.26,-.20,f)*(y<.48);inn=S(-.15,-.65,nx+rag*.4)*S(.47,.42,y)*S(.115,.15,y);arm=G(np.sqrt((y-.40)**2+(f-.13)**2),.030)*S(-.2,-.6,nx);but=G(x-.030-rag*.01,.026)*G(y-.545,.065)*S(-.34,-.37,f);hock=lh*G(y-.262,.025)*S(-.1,-.6,nf)*.6;knee=lf*S(-.2,-.7,nf)*S(.32,.28,y)*S(.12,.15,y)*.55
    L=np.clip(np.maximum.reduce([belly,inn*.9,arm*.8,but*.95,hock,knee,(lf+lh)*G(y-.052,.010)*.7])*(1-hd),0,1);D*=1-.8*L
    D=np.maximum(D,tl*S(-.55,.0,ny+rag*.4));L=np.maximum(L,tl*S(-.35,-.8,ny+rag*.4)*.9)
    streak=fbm(Q*np.array([1,1,.32]),42,21);T=body*(.20+.42*S(.42,.62,streak))*S(.38,.60,y)+nk*.18+.22*(lf+lh);T+=.25*body*S(.45,.95,ny)*S(.56,.62,y);T*=1-L
    R=.42+.50*(fbm(Q,11,31)-.5)+.30*G(y-.46,.06)*body*(f<.12)+.16*nk-.20*S(.55,.95,ny)*body+.12*(lf+lh)
    ln=(.013+.013*S(.10,.38,y))*(1-nk*.05);ln=np.where(tl>.4,.030,ln)
    K=ud*S(.445,.405,y)*.85+np.exp(-((x/.011)**2+((y-.603)/.028)**2))*S(-.375,-.385,f)
    K=np.maximum(K,lf*np.exp(-(((y-.222)/.0165)**2+((x-.066)/.0115)**2)**1.5)*S(.30,.65,nf))                                    # the patch it kneels on
    # ---- the face
    q=P.copy();q[:,0]=x;s=(q-HEAD_O)@HEAD_A/HS;b=(q-HEAD_O)@HEAD_B;nb_,ns=Nn@HEAD_B,Nn@HEAD_A;E=EYE;es=(E-HEAD_O)@HEAD_A/HS;eb=(E-HEAD_O)@HEAD_B
    d=np.sqrt(((s-es)*.93)**2+((b-eb)*1.25)**2+((x-E[0]-.008)*.55)**2);Df=np.zeros(len(P));Lf=Df.copy();rg=r2*.7+r3*.5;up=S(.05,.5,nb_)
    tuft=S(-.055,-.02,s)*S(.062,.040,s+rg*.030)*S(.014,.030,b+rg*.02);Df=np.maximum(Df,tuft*.95)
    bridge=S(.017-.004*S(.1,.16,s),.007,x+rg*.010)*up*S(.045,.065,s)*S(.176,.140,s+rg*.03);Df=np.maximum(Df,bridge*.72)                                    # down the middle of the nose
    xc=np.interp(s,[.020,.060,.100,.165],[.036,.032,.0275,.0215]);stripe=G(x-xc-rg*.004,.0066)*S(-.35,.15,nb_)*S(.030,.052,s)*S(.186,.160,s);Lf=np.maximum(Lf,stripe*.95)   # the two light stripes from the horns past the eyes to the mouth
    ring=G(d-.0215-rg*.004,.0062)*(.55+.45*S(-.01,.012,b-eb));Lf=np.maximum(Lf,ring)
    c0=HEAD_O+HEAD_A*.93*(es+.0135)+HEAD_B*(eb-.0045);c1=HEAD_O+HEAD_A*.93*(es+.047)+HEAD_B*(eb-.021);u=q-HEAD_O;ds,t=seg(np.stack([s*.93,b],1),np.array([(es+.0135)*.93,eb-.0045]),np.array([(es+.050)*.93,eb-.020]));tear=S(.0052+.0040*t,.0018,ds+rg*.003)*(np.abs(nx)>.2);Df=np.maximum(Df,tear*.90);Lf*=1-.9*tear   # from the inner corner of the eye
    cheek=G(s-.075,.035)*G(b+.012,.018)*S(.3,.7,np.abs(nx));Df=np.maximum(Df,cheek*.30)
    side=S(.020,.030,x)*G(s-.125,.030)*G(b+.004,.010);Df=np.maximum(Df,side*.40)
    muz=S(.146,.172,s+rg*.022);Lf=np.maximum(Lf,muz*(.60+.35*S(-.012,-.026,b)));under=S(-.034,-.046,b+rg*.01)*S(.03,.07,s);Lf=np.maximum(Lf,under*.70*S(.05,.12,s));Df*=1-.75*muz*S(.004,-.012,b)
    beard=S(-.040,-.052,b)*S(.105,.118,s)*S(.172,.160,s)*S(.016,.010,x);Df=np.maximum(Df,beard);Lf*=1-beard
    lash=S(.0165,.0145,d);fr=S(.1955,.2005,s);nx,nb=x-.0128,b+.0085;nu,nv=nx*.80+nb*.60,-nx*.60+nb*.80;nv=nv+42*nu*nu
    slit=np.sqrt((nu/.0066)**2+(nv/(.0021+.10*np.clip(nu+.004,0,.008)))**2);nose=fr*np.maximum(S(1.25,.75,np.sqrt((nu/.0098)**2+(nv/.0060)**2)+rg*.35),S(.0118,.0065,x+rg*.004)*S(-.0215,-.0165,b+rg*.003)*S(-.0010,-.0060,b+rg*.003)*.95);nose=np.maximum(nose,fr*S(.0042,.0022,x+rg*.0015)*S(-.012,-.016,b));lip=G(b+.0335,.0034)*S(.150,.166,s);phil=G(x,.0011)*S(.200,.205,s)*S(-.010,-.016,b)
    Kf=np.clip(np.maximum.reduce([lash,nose,lip,phil]),0,1);nos=fr*S(1.15,.80,slit);Df=np.maximum(Df*(1-nose),np.maximum(nos,phil)*1.);Df=np.maximum(Df,lash*.85)
    gs,gb=s/.0060,b/.0055+.5*np.floor(s/.0060);dot=G(np.hypot(gs-np.round(gs),gb-np.round(gb)),.10)*S(.150,.160,s)*S(.188,.183,s)*S(-.031,-.027,b)*S(.000,-.006,b);Df=np.maximum(Df,dot*.8)                                    # where the whiskers stand
    Tf=.30+.25*S(.05,-.02,s);Rf=.55+.7*(fbm(Q,30,41)-.5)+.25*G(s-.09,.05)*S(.2,.6,np.abs(nx))-.30*muz;lnf=.0050+.0050*S(.06,-.03,s)+.016*tuft
    z=lambda a,c: a*(1-hd)+c*hd
    return np.clip(z(D,Df),0,1),np.clip(z(L,Lf),0,1),np.clip(z(T,Tf*(1-Lf)),0,1),np.clip(z(R,Rf),0,1),np.clip(z(K,Kf),0,1),np.where(y<.0355,0,z(ln,lnf))
@nb.njit(fastmath=True)
def _raster(UV,T,A,n):
    M=np.full((n,n),-1,np.int32);O=np.zeros((n,n,A.shape[1]),np.float32)
    for t in range(T.shape[0]):
        i,j,k=T[t];a,b,c=UV[i]*n,UV[j]*n,UV[k]*n;ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(ar)<1e-9: continue
        for y in range(max(0,int(min(a[1],b[1],c[1])-1)),min(n,int(max(a[1],b[1],c[1])+2))):
            for x in range(max(0,int(min(a[0],b[0],c[0])-1)),min(n,int(max(a[0],b[0],c[0])+2))):
                px,py=x+.5,y+.5;u=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar;v=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar;w=1-u-v
                if u<-.02 or v<-.02 or w<-.02: continue
                M[y,x]=t
                for q in range(A.shape[1]): O[y,x,q]=u*A[i,q]+v*A[j,q]+w*A[k,q]
    return M,O
@nb.njit(fastmath=True)
def _hairs(M,DU,root,col,L,W,ang,rnd,I,H,A0):
    """col: dark, pale, tone, rust, black tip. I: dark, pale, tone, rust. A hair lies over those that grow behind it, so the list comes from the back forward"""
    n,m_=M.shape[0],M.shape[1];E=np.zeros((root.shape[0],3))      # E: how much of it was drawn when the piece ended, and where
    for i in range(root.shape[0]):
        x,y=root[i,0],root[i,1];xi,yi=int(x),int(y);d0,d1=DU[yi,xi,0],DU[yi,xi,1];px=np.sqrt(d0*d0+d1*d1)
        if px<=0 or L[i]<=0: continue
        steps=int(L[i]*px)+2;c,s=np.cos(ang[i]),np.sin(ang[i]);bend=(rnd[i,0]-.5)*1.3/steps;w0=W[i]*px*.5;w0=max(w0,.55)
        lx,ly=x,y
        for j in range(int(A0[i]*steps),steps):
            a=j/steps;xi,yi=int(x),int(y)
            if xi<1 or yi<1 or xi>=m_-1 or yi>=n-1 or M[yi,xi]<0:
                E[i,0]=a;E[i,1]=lx;E[i,2]=ly;break
            lx,ly=x,y
            dx,dy=DU[yi,xi,0]*c-DU[yi,xi,1]*s,DU[yi,xi,0]*s+DU[yi,xi,1]*c;l=np.sqrt(dx*dx+dy*dy)+1e-9;dx/=l;dy/=l
            w=w0*(1-a*a*.85);h=.18+.82*np.sin(min(1.,a*1.25)*1.5708);tip=col[i,4]*max(0.,min(1.,(a-.55)*5.));dk=max(col[i,0],tip);pl=col[i,1]*(1-tip);tn=min(1.,max(0.,col[i,2]+(a-.4)*.22));r=int(w+1.5)
            for oy in range(-r,r+1):
                for ox in range(-r,r+1):
                    X,Y=xi+ox,yi+oy
                    if X<0 or Y<0 or X>=m_ or Y>=n or M[Y,X]<0: continue
                    e=abs((X+.5-x)*dy-(Y+.5-y)*dx);al=min(1.,w+.5-e)
                    if al<=0: continue
                    al*=.92*min(1.,.35+a*4.)*(1-.55*max(0.,a-.75)*4)
                    I[Y,X,0]+=(dk-I[Y,X,0])*al;I[Y,X,1]+=(pl-I[Y,X,1])*al;I[Y,X,2]+=(tn-I[Y,X,2])*al;I[Y,X,3]+=(col[i,3]-I[Y,X,3])*al;H[Y,X]+=(h-H[Y,X])*al
            x+=dx;y+=dy;c,s=c-s*bend,s+c*bend
    return E
def hornpaint(u,v,w,h):
    """the horn's own picture: u from the root to the tip, v round it"""
    q=np.stack([u.ravel()*.5,v.ravel()*.09,np.zeros(w*h)],1);n1=fbm(q*np.array([.25,1,1]),160,51).reshape(h,w);n2=fbm(q,60,52).reshape(h,w);g=u*.5+.006*n2;ri=np.sin((g+.016*n2)*2*np.pi/.0125)*S(1.,.55,u)*(.55+.7*n2);fine=np.sin(g*2*np.pi/.0031+n2*14)*S(1,.3,u)*(n2-.2);ck=S(.70,.76,noise(q*np.array([.12,1,1]),420,53).reshape(h,w))
    i=np.stack([np.clip(.24+.22*(.5-ri*.5)*S(.02,.10,u)-.24*S(.45,1.,u)+.45*(n2-.5)+ck*.35,0,1),np.clip(.25*S(.35,.95,u)+.35*(n2-.45)*S(.1,.4,u)+.18*ri,0,1),np.clip(.56+.75*(n1-.5)+.45*(n2-.5)+.07*fine,0,1),np.clip(.4+n2*.3,0,1)],2);return i,.45+.22*ri+.10*fine-.25*ck+.25*(n1-.5)
HOOFD,HOOFK=.50,0.;SKIN=((.265,.190,.170),(.50,.37,.32))      # how far the dark takes horn and hoof down, how much darker the hooves are than that; dark and light skin
EARP=None          # another animal's own ears: f(how far from root to tip, how near the rim, the hollow?, noise) -> dark, pale, bare
EARK=9            # one hair to so many dots in the hollow of the ear
EARS=(.80,0.)      # how much pale hair stands in the hollow of the ear, how dark its back is besides
def paint(V,Nn,F,uv,fl,A,horn,boxes,n,out,quick=False,seed=5):
    """V, Nn, F, uv: the right half and its plan; fl: how the hair lies; A: head, neck, foreleg, hind leg, tail, udder at each point; horn: hooves; boxes: where ears and horn stand on the plan"""
    from PIL import Image
    from scipy import ndimage as nd
    from scipy.spatial import cKDTree
    import os
    r=np.random.default_rng(seed);a,b,c=(V[F[:,i]] for i in range(3));e1,e2=b-a,c-a;u1,u2=uv[F[:,1]]-uv[F[:,0]],uv[F[:,2]]-uv[F[:,0]];d=_n(fl[F].sum(1))
    g11,g12,g22=(e1*e1).sum(1),(e1*e2).sum(1),(e2*e2).sum(1);p1,p2=(d*e1).sum(1),(d*e2).sum(1);det=g11*g22-g12*g12+1e-18;s,t=(p1*g22-p2*g12)/det,(p2*g11-p1*g12)/det;DU=u1*s[:,None]+u2*t[:,None]
    ar=np.linalg.norm(np.cross(e1,e2),axis=1)/2;DV=np.zeros((len(V),2));[np.add.at(DV,F[:,i],DU*ar[:,None]) for i in range(3)];w=np.zeros(len(V));[np.add.at(w,F[:,i],ar) for i in range(3)];DV/=w[:,None]+1e-18
    M,O=_raster(uv,F,np.c_[V,Nn,DV*n,A,horn,fl].astype(np.float64),n);ok=M>=0;ys,xs=np.nonzero(ok);X=O[ys,xs].astype(np.float64);X[:,3:6]=_n(X[:,3:6])
    Z=np.stack(zones(X[:,:3],X[:,3:6],X[:,8:14]),1).astype(np.float32);D,L,T,R,K,ln=Z.T;hf=np.clip(X[:,14],0,1);DUi=O[...,6:8].astype(np.float64);P=X[:,:3];Q=np.abs(P)*np.array([1,1,1])
    # under the hair: skin, and wool that is a little greyer. Hoof: rings of growth, scratches, the worn rim
    I=np.zeros((n,n,4),np.float32);H=np.zeros((n,n),np.float32);tn=.35+.5*(noise(P,900,2)-.5)+.5*(fbm(P,160,4)-.5);ring=.5+.5*np.sin(P[:,1]*2*np.pi/.0055+fbm(P,60,8)*7);hoof=.42+.14*ring+.18*(noise(P*np.array([1,.10,1]),260,6)-.5)+.5*(fbm(P,70,7)-.5);tn=tn*(1-hf)+hoof*hf
    sk=np.clip(K,0,1);poor=noise(P,1500,12);tn=np.where(sk>.3,.45+.6*(fbm(P,330,14)-.5)+.35*(poor-.5),tn);dk=D*(1-hf)+hf*(HOOFK+.35+.5*(fbm(P,45,16)-.5)+.45*S(.026,.036,P[:,1]));pl=L*(1-hf)+hf*.55*S(.010,.002,P[:,1]);I[ys,xs]=np.stack([dk,pl,tn,R],1);H[ys,xs]=.20*(1-hf)+hf*(.4+.25*ring)
    # hairs: as many as cover the hide about three times over
    pxm=np.linalg.norm(DUi[ys,xs],axis=1);grow=(ln>.001)*(1-S(.35,.75,K))*(hf<.4);wd=np.where(X[:,8]>.5,.00050,.00082);cov=(1/(np.maximum(ln,.003)*wd*.62))/(pxm**2+1e-9)*grow*(1.5 if quick else 4.2);cnt=r.poisson(np.minimum(cov,3));root=np.repeat(np.arange(len(ys)),cnt)
    k=len(root);jx=r.random((k,2));rt=np.stack([xs[root]+jx[:,0],ys[root]+jx[:,1]],1).astype(np.float64);p=P[root];lock=np.floor(p/np.where(X[root,8]>.5,.0038,.0075)[:,None]+noise(p,55,18)[:,None]*1.6).astype(np.int64);lr=np.array([_h(*q) for q in (lock+1000)]) if False else _locks(lock+1000)
    base=noise(p,18,22);tone=np.clip(.50+r.normal(0,.17,k)+(lr[:,0]-.5)*.34+(base-.5)*.55,0,1);dark=(r.random(k)<D[root]**1.15)*r.uniform(.78,1,k);pale=(r.random(k)<L[root])*r.uniform(.72,1,k)*(dark==0);tip=(r.random(k)<T[root])*r.uniform(.45,.95,k);rust=np.clip(R[root]+r.normal(0,.12,k)+(lr[:,1]-.5)*.28,0,1)
    ang=(noise(p,16,26)-.5)*.75+(lr[:,2]-.5)*.55+r.normal(0,.10,k);Lh=ln[root]*r.uniform(.6,1.15,k);wh=wd[root]*r.uniform(.6,1.4,k);key=(p*X[root,15:18]).sum(1)+r.normal(0,.0022,k);o=np.argsort(-key)
    CO=np.stack([dark,pale,tone,rust,tip],1)[o].astype(np.float64);Lh,wh,ag=Lh[o].astype(np.float64),wh[o].astype(np.float64),ang[o];rn=r.random((k,1));E=_hairs(M,DUi,rt[o],CO,Lh,wh,ag,rn,I,H,np.zeros(k))
    lab,_=nd.label(ok);rim=ok&~nd.binary_erosion(ok,iterations=3);ry,rx=np.nonzero(rim);RP=O[ry,rx,:3];tr=cKDTree(RP)
    for go in range(2):
        g=np.nonzero((E[:,0]>0)&(E[:,0]<.93))[0];ex,ey=E[g,1].astype(int),E[g,2].astype(int);dd,ii=tr.query(O[ey,ex,:3],k=24,distance_upper_bound=.004);ii2=np.minimum(ii,len(ry)-1);other=(lab[ry[ii2],rx[ii2]]!=lab[ey,ex][:,None])&(ii<len(ry));has=other.any(1);j=other.argmax(1);g=g[has];q=ii2[np.nonzero(has)[0],j[has]];E2=_hairs(M,DUi,np.stack([rx[q]+.5,ry[q]+.5],1).astype(np.float64),CO[g],Lh[g],wh[g],ag[g],rn[g],I,H,E[g,0]);CO,Lh,wh,ag,rn,E=CO[g],Lh[g],wh[g],ag[g],rn[g],E2;print('over the edge',len(g))
    print('hairs painted',k,'pixels to a mm',np.round(np.percentile(pxm/1000,[5,50,95]),2))
    SK=np.zeros((n,n),np.float32);SK[ys,xs]=np.clip(K,0,1)*(1-hf)
    # ears and horn
    for nm,(x0,y0,w,h) in boxes.items():
        u,v=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);p=np.stack([u.ravel()*.12,v.ravel()*.05,np.full(w*h,.3 if nm=='back' else .7)],1)
        if nm=='horn':
            i,hh=hornpaint(u,v,w,h);I[y0:y0+h,x0:x0+w]=i;H[y0:y0+h,x0:x0+w]=hh;continue
        inn=nm=='hollow';ed=np.abs(v*2-1);d_=S(.80,.97,ed+.4*(noise(p,300,54).reshape(h,w)-.5))*.85+S(.86,1.,u)*.6;d_=np.maximum(d_,(0 if inn else .22+.35*S(.4,.0,u)));d_=np.maximum(d_,EARS[1]);l_=(EARS[0]*S(.62,.30,ed)*S(.95,.5,u)+.15*EARS[0]/.8) if inn else .15*S(.5,.9,ed);k_=(.55*S(.75,.25,ed)*S(.75,.15,u)) if inn else np.zeros_like(u)
        if EARP: d_,l_,k_=EARP(u,ed,inn,noise(p,300,54).reshape(h,w)-.5)
        m=np.zeros((h,w),np.int32);dU=np.zeros((h,w,2));dU[...,0]=w/.12*1.;dU[...,1]=(v-.5)*(1.4 if inn else .5)*h/.05;i=np.stack([d_,l_,.42+.5*(noise(p,800,55).reshape(h,w)-.5),np.full((h,w),.55)],2).astype(np.float32);hh=np.full((h,w),.2,np.float32)
        kk=int(w*h/(EARK if inn else 3.2));rx,ry=r.random(kk),r.random(kk);ix,iy=(rx*w).astype(int),(ry*h).astype(int);dkh=(r.random(kk)<d_[iy,ix])*r.uniform(.7,1,kk);plh=(r.random(kk)<l_[iy,ix])*r.uniform(.7,1,kk)*(dkh==0);o=np.argsort(-rx+r.normal(0,.01,kk))
        _hairs(m,dU,np.stack([rx*w,ry*h],1)[o],np.stack([dkh,plh,np.clip(r.normal(.5,.2,kk),0,1),np.clip(r.normal(.55,.15,kk),0,1),(r.random(kk)<.2)*.6],1)[o],(r.uniform(.7,1.2,kk)*(.014 if inn else .007)),np.full(kk,.0006),r.normal(0,.22,kk),r.random((kk,1)),i,hh,np.zeros(kk));I[y0:y0+h,x0:x0+w]=i;H[y0:y0+h,x0:x0+w]=hh;SK[y0:y0+h,x0:x0+w]=k_*(hh<.45);ok[y0:y0+h,x0:x0+w]=True
        ok[y0:y0+h,x0:x0+w]=True
    if 'horn' in boxes: x0,y0,w,h=boxes['horn'];ok[y0:y0+h,x0:x0+w]=True
    ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);sv=lambda a,f,q: Image.fromarray((np.clip(a[ix[0],ix[1]],0,1)*255+.5).astype(np.uint8)).save(os.path.join(out,f),quality=q,subsampling=0)
    sv(I[...,:3],NAME+'-paint.jpg',90);sv(np.stack([H,I[...,3],SK],2),NAME+'-coat.jpg',88);return I,H,SK
@nb.njit
def _locks(q):
    o=np.empty((q.shape[0],3))
    for i in range(q.shape[0]):
        for k in range(3): o[i,k]=_h(q[i,0]+k*977,q[i,1]+k*331,q[i,2])
    return o
# ---------------------------------------------------------------- the coats: the same numbers as in source/main/055zzzzzzzx-goat.js (COATS). Two hair colours, dark, pale, how strong dark, pale and rust stand, then patches: colour, share, size
COATS={'dun':((.36,.27,.185),(.66,.535,.385),(.085,.062,.050),(.80,.725,.60),.96,.85,1.,None),'brown':((.20,.125,.080),(.43,.285,.18),(.055,.040,.036),(.60,.47,.34),.9,.55,.8,None),
 'baya':((.46,.275,.15),(.74,.50,.30),(.075,.05,.042),(.86,.72,.53),.95,.6,.45,None),'puipana':((.66,.615,.535),(.89,.86,.79),(.33,.19,.11),(.92,.90,.84),.30,.5,.22,((.52,.32,.185),.42,7.)),
 'firanca':((.175,.170,.170),(.42,.41,.40),(.060,.056,.056),(.66,.64,.60),.85,.75,.30,None),'ambracasaca':((.26,.165,.105),(.50,.345,.22),(.075,.05,.042),(.86,.81,.72),.85,.5,.6,((.83,.79,.71),.38,5.5)),
 'jorana':((.055,.044,.040),(.165,.130,.112),(.035,.028,.027),(.52,.30,.17),.9,.95,.7,None),'omana':((.60,.545,.455),(.86,.815,.72),(.30,.22,.16),(.90,.87,.80),.30,.6,.25,None)}
def colour(co,I,H,SK,horn,eye=None,patch=None):
    lo,hi,dk,pl,kd,kp,kr,pt=[np.array(c) if isinstance(c,tuple) and i<4 else c for i,c in enumerate(COATS[co])];D,L,T,R=(I[...,i:i+1] for i in range(4));c=lo+(hi-lo)*T;c=c*(1+(R-.5)*kr*np.array([.34,-.02,-.36]))
    if pt is not None and patch is not None: p=S(pt[1]+.10,pt[1]+.05,1-patch-(T[...,0]-.5)*.20)[...,None];c=c+(np.array(pt[0])*(.72+.55*T)-c)*p
    c=c+(dk*(.55+1.*T)-c)*D*kd;c=c+(pl*(.76+.42*T)-c)*L*kp;sk=np.array(SKIN[0] if co not in('puipana','omana','ambracasaca') else SKIN[1]);c=c+(sk*(.55+.9*T)*(1-.72*D)-c)*SK[...,None];h=np.array([.40,.335,.265]);hc=h*(.45+1.1*T)*(1-HOOFD*D)+np.array([.62,.55,.43])*L*.45;return c+(hc-c)*horn[...,None]
