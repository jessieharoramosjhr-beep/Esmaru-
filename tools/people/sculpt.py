"""The last hand on a face: the finished head is shaped where the base's own shapes are too coarse to say it. The opening of the eyes, the skin under them, and
the measures a face is judged by. Whoever needs it calls these from face() in their own file (cast/<name>.py); person.py runs it on the finished mesh.

Why: Jessie, 25 Dec 2026, of Mateo's first new face: "His face looks really bad, he's supposed to look handsome not deformed". It had been drawn on to marks one by
one: every mark lay within a millimetre or two and the skin between them was pulled into wedges and pouches. So now a face keeps the grown head it comes from, bends
only in wide, gentle curves, and every part is measured against real people (docs/research/CASTILIAN-FACES.md) with table() below.

All in metres on the finished mesh; the curves of the eyes in millimetres: out from the middle of the face, up from the middle of the eyeball."""
import numpy as np
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); g = lambda v, c, r: np.exp(-((v - c) / r) ** 2)


def rough_net(I,P):
    """each place on the skin once, and the mean of its neighbours"""
    from scipy.sparse import coo_matrix,diags
    _,one,inv=np.unique(np.round(P/2e-5).astype(int),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); m=len(one); T=inv[I]; e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); e=e[e[:,0]!=e[:,1]]; e=np.concatenate([e,e[:,::-1]]); A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)).tocsr(); A.data[:]=1; return one,inv,diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A


def paint_depth(X,T,W,H):
    """how near the skin lies at each point of a small picture (a plain depth buffer)"""
    Z=np.full((H,W),-9.); A,B,C=X[T[:,0]],X[T[:,1]],X[T[:,2]]; det=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0]); lo=np.floor(np.minimum(np.minimum(A,B),C)[:,:2]).astype(int); hi=np.ceil(np.maximum(np.maximum(A,B),C)[:,:2]).astype(int)
    for i in np.where(np.abs(det)>1e-9)[0]:
        x0,y0,x1,y1=max(lo[i,0],0),max(lo[i,1],0),min(hi[i,0],W-1),min(hi[i,1],H-1)
        if x1<x0 or y1<y0: continue
        a,b,c=A[i],B[i],C[i]; Xg,Yg=np.arange(x0,x1+1)[None],np.arange(y0,y1+1)[:,None]; w1=((Xg-a[0])*(c[1]-a[1])-(Yg-a[1])*(c[0]-a[0]))/det[i]; w2=((b[0]-a[0])*(Yg-a[1])-(b[1]-a[1])*(Xg-a[0]))/det[i]; w0=1-w1-w2; k=(w0>=-1e-6)&(w1>=-1e-6)&(w2>=-1e-6); z=w0*a[2]+w1*b[2]+w2*c[2]; q=Z[y0:y1+1,x0:x1+1]; q[k&(z>q)]=z[k&(z>q)] if (k&(z>q)).any() else q[k&(z>q)]
    return Z


def opening(P,I,e,sg,cols,s=9000.):
    """upper and lower edge of the ball that shows between the lids at each column (metres above its middle), seen from the front"""
    W,H=360,220; near=(np.abs(P[:,0]*sg-abs(e[0]))<.022)&(np.abs(P[:,1]-e[1])<.014); T=I[near[I].all(1)]; X=np.stack([(P[:,0]*sg-abs(e[0]))*s+W/2,H/2-(P[:,1]-e[1])*s,P[:,2]-e[2]],1); T=T if sg>0 else T[:,::-1]; Z=paint_depth(X,T,W,H); Yg,Xg=np.mgrid[0:H,0:W]; u,v=(Xg-W/2)/s,(H/2-Yg)/s; q=e[3]**2-u*u-v*v; vis=(q>0)&(np.sqrt(np.maximum(q,0))>Z)&(np.abs(v)<.0105); out=np.full((len(cols),2),np.nan)
    for i,c in enumerate(cols):
        j=int(round((c-abs(e[0]))*s+W/2)); f=np.flatnonzero(vis[:,j]) if 0<=j<W else []
        if len(f)>3: out[i]=v[f[0],j],v[f[-1],j]
    return out


def lids(P,I,eyes,P0,eyes0,skin,UP,LO,rounds=7,say=False):
    """the skin round each eye moved until the opening has the drawn shape (UP and LO, its upper and lower edge); all of it keeps the distance to the ball it had"""
    cols=np.arange(20.25,max(46.6,UP[-1,0]+.2),.75)/1000; up,lo=np.interp(cols*1000,*UP.T)/1000,np.interp(cols*1000,*LO.T)/1000
    for e,e0 in zip(eyes,eyes0):
        sg=np.sign(e[0]); f=np.where(skin&(P0[:,0]*sg>0)&(np.linalg.norm((P0-e0[:3])*[1,1.2,1],axis=1)<.030)&(P0[:,2]>e0[2]-.002))[0]; l0=np.linalg.norm(P0[f]-e0[:3],axis=1)-e0[3]; w=1-S(.0010,.0036,l0)
        for it in range(rounds+1):
            v=P[f]-e[:3]; l=np.linalg.norm(v,axis=1); new=l+(e[3]+l0-l)*w; new=np.where(l0>.0008,np.maximum(new,e[3]+.0008),new); P[f]=e[:3]+v*(new/l)[:,None]; a=opening(P,I,e,sg,cols); ok=~np.isnan(a[:,0])
            if say and it in(0,rounds): print('eye',int(sg),'lids off by mm: upper %.2f lower %.2f'%(np.nanmean(np.abs(up-a[:,0]))*1000,np.nanmean(np.abs(lo-a[:,1]))*1000),'open from',cols[ok][0]*1000,'to',cols[ok][-1]*1000,'most',np.nanmax(a[:,0]-a[:,1])*1000)
            if it==rounds: break
            x,y=P[f,0]*sg,P[f,1]-e[1]; mid=np.interp(cols,cols[ok],a[ok].mean(1)); fa=np.ones(len(cols)); eu,el=np.interp(cols,cols[ok],(up-a[:,0])[ok])*fa,np.interp(cols,cols[ok],(lo-a[:,1])[ok])*fa; au,al=np.interp(cols,cols[ok],a[ok,0]),np.interp(cols,cols[ok],a[ok,1]); m=np.interp(x,cols,mid); side=S(-.0007,.0007,y-m); ends=S(.0165,.0215,x)*(1-S(.0475,.0530,x))
            P[f,1]+=.65*ends*(side*np.interp(x,cols,eu)*np.exp(-(np.maximum(y-np.interp(x,cols,au),0)/.0058)**2)+(1-side)*np.interp(x,cols,el)*np.exp(-(np.maximum(np.interp(x,cols,al)-y,0)/.0062)**2))


def under_eyes(P,I,eyes,skin,LO):
    """below the lower lid: the shared head has a pouch with a hard fold under it, as of a tired older man. It is filled evenly, from the edge of the lid out on to the cheek"""
    from scipy.interpolate import griddata
    one,inv,A=rough_net(I,P); Q=P[one].copy(); s1=skin[one]
    for e in eyes:
        q=np.sign(e[0]); u,v=(Q[:,0]*q-abs(e[0]))*1000,(Q[:,1]-e[1])*1000; lo=np.interp(u+abs(e[0])*1000,LO[:,0],LO[:,1]); out_=s1&(np.linalg.norm(Q-e[:3],axis=1)>e[3]+.0006)&(Q[:,2]>e[2]-.004)&(np.abs(u)<26)&(np.abs(v)<32)
        U=np.linspace(-22,22,45); Lo=np.interp(U+abs(e[0])*1000,LO[:,0],LO[:,1]); at=lambda V: griddata(np.c_[u,v][out_],Q[out_,2],np.c_[U,V],'linear'); z0,z1=at(Lo-1.3),at(np.full(45,-20.)); z0,z1=(np.convolve(np.pad(np.where(np.isnan(k),np.nanmean(k),k),2,'edge'),np.ones(5)/5,'valid') for k in (z0,z1)); t=np.clip((v-(lo-1.3))/(-20.-(lo-1.3)),0,1); want=np.interp(u,U,z0)*(1-t)+np.interp(u,U,z1)*t-.0009*np.sin(np.pi*t)**2
        w=out_*S(-1.1,-2.4,v-lo)*(1-S(-18.,-23.,v))*S(-15.,-10.,u)*(1-S(10.,17.,u)); Q[:,2]+=w*np.maximum(want-Q[:,2],0)
        w=out_*S(-1.6,-3.2,v-lo)*(1-S(-20.,-26.,v))*S(-15.,-10.,u)*(1-S(12.,19.,u))*.8
        for _ in range(14): Q[:,2]+=w*(A@Q[:,2]-Q[:,2])
    P[:]=np.where((np.abs(Q-P[one]).max(1)>1e-7)[inv][:,None],Q[inv],P)


def blink(z,UP,LO):
    """their own blink. The base's lids are made for a wider eye and shut past the corner: here the edge of the upper lid comes down on the edge of the lower one, the skin up
    to the fold unrolls after it, and everything rolls over the ball at the distance it has"""
    K=.000445; up,lo=(np.c_[q[:,0],-q[:,1]]/K/1000 for q in (UP,LO)); n=int(z['nh']); P=z['P'][:n]; F=z['F']; F[:,0]=0      # counted in picture elements of the first sheet it was made for (.445 mm), downward
    for (cx,cy,cz,r) in z['eyes']:
        d=P-[cx,cy,cz]; f=np.where((P[:,0]*cx>0)&(np.abs(d[:,0])<.024)&(np.abs(d[:,1])<.016)&(d[:,2]>-.003))[0]; d=d[f]; x=np.abs(P[f,0])/K; y=-d[:,1]/K; u,l=np.interp(x,*up.T),np.interp(x,*lo.T)
        side=1-S(-1.2,1.2,y-(u+.55*(l-u))); shut=l-.05*(l-u); fold=u-9-8*S(38,58,x)*(1-S(98,112,x)); fall=1-S(0,1,np.clip((u-y)/(u-fold),0,1)); low=1-S(0,14,y-l); ends=S(33,40,x)*(1-S(107,113,x))
        dy=(side*(shut-u)*fall+(1-side)*-.15*(l-u)*low)*ends*-K; R=np.linalg.norm(d,axis=1); q=R**2-d[:,0]**2-(d[:,1]+dy)**2; w=np.clip(np.abs(dy)/.0015,0,1)*(1-S(.010,.016,R-r)); zz=np.sqrt(np.maximum(q,1e-9))+.0005*side; dz=np.where(q>0,zz-d[:,2],0)*w*(d[:,2]>0); F[f,0,1]=dy; F[f,0,2]=dz.clip(-.006,.006)


def ease(P,I,w,rounds):
    """the skin drawn even where w says so (0 to 1)"""
    one,inv,A=rough_net(I,P); Q=P[one].copy(); w=w[one][:,None]
    for _ in range(rounds): Q+=w*(A@Q-Q)
    P[:]=np.where((np.abs(Q-P[one]).max(1)>1e-7)[inv][:,None],Q[inv],P)


def bones(P,I,eyes,part,lines,k=1.):
    """what lies under the skin made to show in it: each line runs over the face (out from the middle, height from the eyes, millimetres) and lifts the skin along it, or presses it in.
    lines: (points, how much, how wide, how far back it reaches). Both sides alike; the ends run out softly"""
    one,inv,A=rough_net(I,P); Q=P[one]; T=inv[I]; n=np.zeros_like(Q); c=np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]]); [np.add.at(n,T[:,j],c) for j in range(3)]
    for _ in range(4): n=n*.4+(A@n)*.6
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-15; u,v,z=np.abs(Q[:,0])*1000,(Q[:,1]-eyes[0,1])*1000,Q[:,2]*1000; d=np.zeros(len(Q))
    for pts,much,wide,back in lines:
        q=np.array(pts,float); q=q if len(q)>1 else np.r_[q,q+[[.01,0]]]; best=np.full(len(Q),1e9); t=np.zeros(len(Q)); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
        for a,b,l0,l1 in zip(q[:-1],q[1:],L[:-1],L[1:]): e=b-a; w=np.clip(((u-a[0])*e[0]+(v-a[1])*e[1])/(e@e),0,1); r=np.hypot(u-a[0]-w*e[0],v-a[1]-w*e[1]); m=r<best; best[m]=r[m]; t[m]=(l0+w*(l1-l0))[m]
        end=1. if L[-1]<1 else .45+.55*np.sin(np.pi*np.clip(t/L[-1],0,1)); d+=much*np.exp(-(best/wide)**2)*end*S(back-14,back,z)
    d*=k*(part[one]==0); D=d[:,None]
    for _ in range(3): D=D*.5+(A@D)*.5
    P+=((n*D)/1000)[inv]*(part==0)[:,None]


def seam(P,I,eyes,part,cols,s=12.):
    """where the lips meet, seen from the front: the deepest place in each column, millimetres from the eyes"""
    W,H=int(60*s),int(24*s); e=eyes[0,1]; X=np.stack([P[:,0]*1000*s+W/2,(-55-(P[:,1]-e)*1000)*s,P[:,2]*1000],1); k=(np.abs(P[:,0])<.03)&(X[:,1]>-20)&(X[:,1]<H+20)&(P[:,2]>.05)&(part==0); Z=paint_depth(X,I[k[I].all(1)],W,H); Z=np.where(Z<-5,99,Z)
    a,b=int(3*s),int(17*s); return np.array([-55-(np.argmin(Z[a:b,int(W/2+c*s)])+a)/s for c in cols])


def lips(P,I,eyes,part,LINE,rounds=3,say=False):
    """both lips and what lies round them moved up or down together until they meet in the drawn line (LINE: out from the middle, height from the eyes)"""
    cols=np.arange(0,24.1,.75); want=np.interp(cols,*np.array(LINE,float).T)
    for it in range(rounds+1):
        have=seam(P,I,eyes,part,cols); off=want-have
        if say and it in (0,rounds): print('lips meet off the drawn line by at most %.1f mm'%np.abs(off).max())
        if it==rounds: break
        off=np.convolve(np.pad(off,2,'edge'),[.1,.2,.4,.2,.1],'valid'); u,v=np.abs(P[:,0])*1000,(P[:,1]-eyes[0,1])*1000; d=np.maximum(np.abs(v-np.interp(u,cols,have))-3,0); P[:,1]+=np.interp(u,cols,off)*np.exp(-(d/6.5)**2)*S(38,24,u)*S(20,45,P[:,2]*1000)/1000*.9


def profile(p,vv,u0=2e-4):
    """how far forward the skin lies on the middle line at each height"""
    T=p.P[p.I[p.part[p.I[:,0]]==0]]; T=T[(T[:,:,0].min(1)<u0)&(T[:,:,0].max(1)>u0)]; seg=[]
    for t in T:
        c=[t[a]+(t[b]-t[a])*((u0-t[a,0])/(t[b,0]-t[a,0])) for a,b in((0,1),(1,2),(2,0)) if (t[a,0]-u0)*(t[b,0]-u0)<0]
        if len(c)==2: seg.append(c)
    seg=np.array(seg); y=(seg[:,:,1]-p.eyes[0,1])*1000; z=seg[:,:,2]*1000; r=np.full(len(vv),np.nan)
    for i,q in enumerate(vv):
        k=(y[:,0]-q)*(y[:,1]-q)<=0; k&=np.abs(y[:,0]-y[:,1])>1e-9
        if k.any(): t=(q-y[k,0])/(y[k,1]-y[k,0]); r[i]=(z[k,0]+(z[k,1]-z[k,0])*t).max()
    return r


def table(p,show=True):
    """the measures of a face, millimetres and degrees, to be read beside docs/research/CASTILIAN-FACES.md. p: P, I, eyes and part of the finished head"""
    e=p.eyes[0]; vv=np.arange(40,-125,-.5); pr=profile(p,vv); g_=lambda a,b:(vv<a)&(vv>b)
    j=lambda k,f:np.where(k)[0][f(pr[k])]; na=j(g_(14,-14),np.nanargmin); tip=j(g_(-20,-50),np.nanargmax); sn=j(g_(vv[tip]-6,vv[tip]-24),np.nanargmin); ul=j(g_(vv[sn]-4,vv[sn]-20),np.nanargmax); st=j(g_(vv[ul]-2,vv[ul]-12),np.nanargmin); ll=j(g_(vv[st]-2,vv[st]-14),np.nanargmax); ml=j(g_(vv[ll]-4,vv[ll]-18),np.nanargmin); pg=j(g_(vv[ml]-5,vv[ml]-28),np.nanargmax); me=vv[np.where(pr>pr[pg]-16)[0][-1]]; gl=j(g_(34,8),np.nanargmax)
    P=p.P; w=lambda y0,zmin,zmax=9: 2000*np.abs(P[(np.abs(P[:,1]-e[1]-y0/1000)<.0015)&(P[:,2]>zmin)&(P[:,2]<zmax)&(p.part==0),0]).max() if ((np.abs(P[:,1]-e[1]-y0/1000)<.0015)&(P[:,2]>zmin)).any() else 0
    ang=lambda a,b,c:np.degrees(np.arccos(np.clip(np.dot(a-b,c-b)/np.linalg.norm(a-b)/np.linalg.norm(c-b),-1,1))); pt=lambda i:np.array([pr[i],vv[i]]); al=(np.abs(P[:,1]-e[1]-vv[sn]/1000-.004)<.006)&(P[:,2]>pr[sn]/1000-.012)&(np.abs(P[:,0])<.026)&(P[:,2]>pr[sn]/1000-.008); col=np.where(vv<=vv[tip]-6)[0][0]
    out=dict(glabella=pt(gl),nasion=pt(na),tip=pt(tip),subnasale=pt(sn),upperlip=pt(ul),stomion=pt(st),lowerlip=pt(ll),fold=pt(ml),chin=pt(pg),menton=me,noseLength=vv[na]-vv[sn],tipOut=pr[tip]-pr[sn],lowerThird=vv[sn]-me,nasofrontal=ang(pt(gl),pt(na),pt(tip)),tipang=ang(pt(na),pt(tip),pt(sn)),nasolabial=ang(np.array([pr[tip]-3,vv[tip]-6.]) ,pt(sn),pt(ul)),width={y:round(w(y,.022),1) for y in(-10,-20,-30,-40,-50,-60,-65,-70,-80,-90,-95,-100)},jawBack={y:round(w(y,.0),1) for y in(-40,-50,-60,-70,-80,-90)})
    if show: [print(k,np.round(q,1) if not isinstance(q,dict) else q) for k,q in out.items()]
    return out,vv,pr
