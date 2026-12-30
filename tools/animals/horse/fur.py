"""The horse's paint: colour only, hair by hair, no shade (the light in the game does that). Two pictures, the same for every coat; the game mixes the colours, the socks and the marks on the face:
  horse-paint.jpg   red: the dark points (legs from the knee down, rims of the ears, muzzle), green: the mealy pale places, blue: this hair's own tone, between the coat's two hair colours
  horse-coat.jpg    red: how high the hair stands, green: soot (the darker hair along the topline), blue: bare skin
What grows where: docs/animals/HORSES.md and photographs of real horses."""
import os,numpy as np
from paintlib import *
from paintlib import _n,_raster,_hairs,_locks
from skeleton import *
def zones(P,Nn,A):
    """P: places at rest (x to the side, y up, f forward), Nn: outward, A: how much head, neck, foreleg, hind leg, tail. Gives dark, pale, soot, skin, length (m)"""
    x,y,f=np.abs(P[:,0]),P[:,1],P[:,2];hd,nk,lf,lh,tl=A.T;ny,nf,nx=Nn[:,1],Nn[:,2],Nn[:,0]*np.sign(P[:,0]+1e-9);Q=np.stack([x,y,f],1);rag=(fbm(Q,14,3)-.5)*.7+(fbm(Q,42,9)-.5)*.5+(noise(Q,170,5)-.5)*.3
    body=np.clip(1-hd-tl,0,1)
    # the points: dark from knee and hock down, running up the front of the leg
    knee=.60+.10*S(-.2,.8,nf);hock=.66+.10*S(-.2,.8,nf);D=np.maximum(lf*S(knee+.05,knee-.10,y+rag*.17),lh*S(hock+.05,hock-.11,y+rag*.17));D*=1-.35*(lf+lh)*S(.12,.07,y+rag*.02)
    crest=S(.078,.040,x+rag*.020)*S(-.25,.20,ny)*S(.33,.42,f+rag*.03)*S(1.15,1.25,y);D=np.maximum(D,crest)      # under the mane the hide has the mane's own colour, so its parting never shows as a bright line
    L=body*np.maximum(S(-.35,-.85,ny+rag*.3)*S(.45,.30,f)*(y>.80)*.9,S(-.20,-.70,nx+rag*.3)*S(1.0,.90,y)*S(.62,.74,y)*.8);L=np.maximum(L,body*np.exp(-(((y-.98)/.09)**2+((f+.27)/.10)**2))*S(-.1,-.7,ny)*.8)      # belly, inside of the legs, flank
    R=.30+.42*S(.10,.75,ny)*S(1.05,1.30,y)+.18*nk*S(1.25,1.55,y)+.55*(fbm(Q,7,31)-.5)+.30*(fbm(Q,19,37)-.5)+.12*(lf+lh)
    K=np.exp(-((x/.024)**2+((y-1.14)/.085)**2)**2)*S(-.66,-.72,f)*S(-.1,-.5,nf)
    q=np.stack([x,y,f],1);chest=lf*np.exp(-(((y-.655)/.024)**2+((f-.452)/.0105)**2)**1.5)*S(-.35,-.75,nx);K=np.maximum(K,chest);ch2=lh*np.exp(-(((y-.535)/.017)**2+((f+.690)/.008)**2)**1.5)*S(-.35,-.75,nx);K=np.maximum(K,ch2);D=np.maximum(D,np.maximum(chest,ch2)*.35)     # the horny chestnuts inside the legs
    ln=(.011+.003*S(1.0,1.3,y))*(1-.45*(lf+lh)*S(.75,.5,y));ln=np.where(tl>.4,.016,ln)
    # ---- the face
    s=(q-HEAD_O)@HEAD_A;b=(q-HEAD_O)@HEAD_B;e=q-EYE;ax,fw,up=EYEF;u,v,o=e@fw,e@up,e@ax;d=np.sqrt((u/.0212)**2+(v/np.where(v>0,.0160,.0125))**2);ed=np.linalg.norm(e,axis=1)
    muz=S(.415,.515,s+rag*.05);lips=S(.035,.012,np.abs(b+.063))*S(.45,.50,s)
    Df=np.maximum(muz*.80,.42*S(.058,.030,ed+rag*.02));Df=np.maximum(Df,.30*S(.24,.30,s)*S(.44,.36,s)*S(.02,.05,b)*S(.03,.0,x))
    Df=np.maximum(Df,crest*S(.110,.070,s+rag*.03))      # and so it goes on over the poll, to the roots of the forelock
    Lf=np.exp(-((s-.465-rag*.03)/.045)**2)*.85*S(-.12,-.02,b+.05);Lf=np.maximum(Lf,np.exp(-((ed-.040-rag*.012)/.013)**2)*.40);Lf=np.maximum(Lf,S(-.075,-.11,b)*S(.10,.2,s)*.45);Df=Df*(1-.55*Lf)
    lid=S(1.75,1.10,d)*S(-.004,.004,o)*S(.045,.032,ed);n0=head(.520,.004,.0600);nd=np.linalg.norm(q-n0,axis=1);nose=S(.040,.020,nd+rag*.012);lp=np.maximum(np.exp(-((b+.0640)/.0100)**2)*S(.445,.475,s),S(.555,.585,s+rag*.02)*.8);Kf=np.clip(np.maximum.reduce([lid,nose,lp]),0,1);Df=np.maximum(Df,np.maximum(lid*.75,np.maximum(nose,lp)*.70))
    Rf=.35+.5*(fbm(Q,16,41)-.5)+.25*S(.25,.05,s)+.15*muz;lnf=.0058+.004*S(.10,.0,s)-.0025*muz;z=lambda a,c: a*(1-hd)+c*hd
    return np.clip(z(D,Df),0,1),np.clip(z(L,Lf),0,1),np.clip(z(R,Rf),0,1),np.clip(z(K,Kf),0,1),np.where(y<.082,0,z(ln,lnf))
def paint(V,Nn,F,uv,fl,A,horn,boxes,n,out,quick=False,seed=5):
    """V, Nn, F, uv: the right half and its plan; fl: how the hair lies; A: head, neck, foreleg, hind leg, tail at each point; horn: hooves; boxes: where the ears stand on the plan"""
    from PIL import Image
    from scipy import ndimage as nd
    from scipy.spatial import cKDTree
    r=np.random.default_rng(seed);a,b,c=(V[F[:,i]] for i in range(3));e1,e2=b-a,c-a;u1,u2=uv[F[:,1]]-uv[F[:,0]],uv[F[:,2]]-uv[F[:,0]];d=_n(fl[F].sum(1))
    g11,g12,g22=(e1*e1).sum(1),(e1*e2).sum(1),(e2*e2).sum(1);p1,p2=(d*e1).sum(1),(d*e2).sum(1);det=g11*g22-g12*g12+1e-18;s,t=(p1*g22-p2*g12)/det,(p2*g11-p1*g12)/det;DU=u1*s[:,None]+u2*t[:,None]
    ar=np.linalg.norm(np.cross(e1,e2),axis=1)/2;DV=np.zeros((len(V),2));[np.add.at(DV,F[:,i],DU*ar[:,None]) for i in range(3)];w=np.zeros(len(V));[np.add.at(w,F[:,i],ar) for i in range(3)];DV/=w[:,None]+1e-18
    M,O=_raster(uv,F,np.c_[V,Nn,DV*n,A,horn,fl].astype(np.float64),n);na=A.shape[1];ok=M>=0;ys,xs=np.nonzero(ok);X=O[ys,xs].astype(np.float64);X[:,3:6]=_n(X[:,3:6]);HN=8+na
    D,L,R,K,ln=np.stack(zones(X[:,:3],X[:,3:6],X[:,8:HN]),1).astype(np.float32).T;hf=np.clip(X[:,HN],0,1);DUi=O[...,6:8].astype(np.float64);P=X[:,:3]
    # under the hair: skin. Hoof: rings of growth, fine lines running down, a paler worn rim
    I=np.zeros((n,n,4),np.float32);H=np.zeros((n,n),np.float32);tn=.38+.5*(noise(P,700,2)-.5)+.5*(fbm(P,120,4)-.5);ring=.5+.5*np.sin(P[:,1]*2*np.pi/.0095+fbm(P,40,8)*6);hoof=.42+.12*ring+.26*(noise(P*np.array([1,.06,1]),420,6)-.5)+.4*(fbm(P,50,7)-.5);tn=tn*(1-hf)+hoof*hf;hd=X[:,8]
    sk=np.clip(K,0,1);tn=np.where(sk>.3,.45+.5*(fbm(P,240,14)-.5)+.35*(noise(P,1100,12)-.5),tn);dk=D*(1-hf)+hf*(.35+.5*(fbm(P,30,16)-.5)+.4*S(.06,.085,P[:,1]));pl=L*(1-hf)+hf*.5*S(.018,.003,P[:,1]);I[ys,xs]=np.stack([dk,pl,tn,R],1);H[ys,xs]=.20*(1-hf)+hf*(.4+.22*ring)
    pxm=np.linalg.norm(DUi[ys,xs],axis=1);grow=(ln>.001)*(1-.92*S(.35,.75,K))*(hf<.4);wd=np.where(hd>.5,.00062,.00105);cov=(1/(np.maximum(ln,.003)*wd*.62))/(pxm**2+1e-9)*grow*(1.6 if quick else 3.6);cnt=r.poisson(np.minimum(cov,3));root=np.repeat(np.arange(len(ys)),cnt)
    k=len(root);jx=r.random((k,2));rt=np.stack([xs[root]+jx[:,0],ys[root]+jx[:,1]],1).astype(np.float64);p=P[root];hh=hd[root]>.5;lock=np.floor(p/np.where(hh,.0050,.0100)[:,None]+noise(p,45,18)[:,None]*1.6).astype(np.int64);lr=_locks(lock+1000)
    base=noise(p,12,22);tone=np.clip(.50+r.normal(0,.15,k)+(lr[:,0]-.5)*.22+(base-.5)*.42,0,1);dark=(r.random(k)<D[root]**1.15)*r.uniform(.80,1,k);pale=(r.random(k)<L[root])*r.uniform(.72,1,k)*(dark==0);soot=np.clip(R[root]+r.normal(0,.10,k)+(lr[:,1]-.5)*.20,0,1)
    ang=(noise(p,9,26)-.5)*.50+(lr[:,2]-.5)*.26+r.normal(0,.09,k);Lh=ln[root]*r.uniform(.6,1.15,k);wh=wd[root]*r.uniform(.6,1.4,k);key=(p*X[root,HN+1:HN+4]).sum(1)+r.normal(0,.0020,k);o=np.argsort(-key)
    CO=np.stack([dark,pale,tone,soot,np.zeros(k)],1)[o].astype(np.float64);Lh,wh,ag=Lh[o].astype(np.float64),wh[o].astype(np.float64),ang[o];rn=r.random((k,1));E=_hairs(M,DUi,rt[o],CO,Lh,wh,ag,rn,I,H,np.zeros(k))
    lab,_=nd.label(ok);rim=ok&~nd.binary_erosion(ok,iterations=3);ry,rx=np.nonzero(rim);tr=cKDTree(O[ry,rx,:3])
    for go in range(2):          # a hair that runs over the edge of its piece goes on in the next
        g=np.nonzero((E[:,0]>0)&(E[:,0]<.93))[0];ex,ey=E[g,1].astype(int),E[g,2].astype(int);dd,ii=tr.query(O[ey,ex,:3],k=24,distance_upper_bound=.006,workers=4);i2=np.minimum(ii,len(ry)-1);other=(lab[ry[i2],rx[i2]]!=lab[ey,ex][:,None])&(ii<len(ry));has=other.any(1);j=other.argmax(1);g=g[has];q=i2[np.nonzero(has)[0],j[has]];E2=_hairs(M,DUi,np.stack([rx[q]+.5,ry[q]+.5],1).astype(np.float64),CO[g],Lh[g],wh[g],ag[g],rn[g],I,H,E[g,0]);CO,Lh,wh,ag,rn,E=CO[g],Lh[g],wh[g],ag[g],rn[g],E2
    print('hairs painted',k,'pixels to a mm',np.round(np.percentile(pxm/1000,[5,50,95]),2))
    SK=np.zeros((n,n),np.float32);SK[ys,xs]=np.clip(K,0,1)*(1-hf)
    for nm,(x0,y0,w,h) in boxes.items():
        u,v=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);p=np.stack([u.ravel()*.17,v.ravel()*.09,np.full(w*h,.3 if nm=='back' else .7)],1);inn=nm=='hollow';ed=np.abs(v*2-1);rg=noise(p,200,54).reshape(h,w)-.5
        d_=S(.76,.97,ed+.4*rg)*.9*S(.15,.5,u)+S(.74,.97,u+.2*rg);l_=(.75*S(.75,.35,ed)*S(.98,.5,u)+.1) if inn else np.zeros_like(u);k_=(.6*S(.70,.2,ed)*S(.80,.15,u)) if inn else np.zeros_like(u);d_=np.maximum(d_,.35*k_)
        m=np.zeros((h,w),np.int32);dU=np.zeros((h,w,2));dU[...,0]=w/.17;dU[...,1]=(v-.5)*(1.2 if inn else .4)*h/.09;i=np.stack([d_,l_,.42+.5*(noise(p,600,55).reshape(h,w)-.5),np.full((h,w),.4)],2).astype(np.float32);hh=np.full((h,w),.2,np.float32)
        kk=int(w*h/(7 if inn else 3.2));rx,ry=r.random(kk),r.random(kk);ix,iy=(rx*w).astype(int),(ry*h).astype(int);dkh=(r.random(kk)<d_[iy,ix])*r.uniform(.7,1,kk);plh=(r.random(kk)<l_[iy,ix])*r.uniform(.7,1,kk)*(dkh==0);o=np.argsort(-rx+r.normal(0,.01,kk))
        _hairs(m,dU,np.stack([rx*w,ry*h],1)[o],np.stack([dkh,plh,np.clip(r.normal(.5,.2,kk),0,1),np.clip(r.normal(.4,.15,kk),0,1),np.zeros(kk)],1)[o],r.uniform(.7,1.2,kk)*(.022 if inn else .008),np.full(kk,.0007),r.normal(0,.20,kk),r.random((kk,1)),i,hh,np.zeros(kk));I[y0:y0+h,x0:x0+w]=i;H[y0:y0+h,x0:x0+w]=hh;SK[y0:y0+h,x0:x0+w]=k_*(hh<.45);ok[y0:y0+h,x0:x0+w]=True
    ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);sv=lambda a,f,q: Image.fromarray((np.clip(a[ix[0],ix[1]],0,1)*255+.5).astype(np.uint8)).save(os.path.join(out,f),quality=q,subsampling=0)
    sv(I[...,:3],'horse-paint.jpg',88);sv(np.stack([H,I[...,3],SK],2),'horse-coat.jpg',86);return I,H,SK
# ---------------------------------------------------------------- to look at it without the game: a bay, a chestnut, a grey. The game's own list of coats: source/main/055zzzzzzzy-horse.js
LOOKS={'bay':((.20,.085,.035),(.42,.205,.095),(.035,.026,.024),(.58,.40,.24),1.,.45),'chestnut':((.26,.115,.050),(.50,.255,.120),(.24,.115,.060),(.62,.42,.26),.4,.3),'grey':((.36,.36,.37),(.80,.79,.77),(.22,.22,.23),(.86,.85,.83),.6,.3)}
def colour(co,I,SK,horn):
    lo,hi,dk,pl,kd,kp=LOOKS[co];D,L,T,R=(I[...,i:i+1] for i in range(4));c=np.array(lo)+(np.array(hi)-np.array(lo))*T;c=c*(1.12-.45*R);c=c+(np.array(pl)*(.76+.42*T)-c)*L*kp;c=c+(np.array(dk)*(.55+T)-c)*D*kd;c=c+(np.array([.13,.105,.10])*(.55+.9*T)-c)*SK[...,None];h=np.array([.19,.155,.125])*(.45+1.1*T);return c+(h-c)*horn[...,None]
