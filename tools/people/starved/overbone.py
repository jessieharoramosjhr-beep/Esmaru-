"""skin over bone: what is left when fat and muscle have gone (Jessie, 28 Dec 2026: "you should be able to see the tailbone. You should be able to see everything. Like look at the human like skeleton ... go off of that").
The skeleton (OpenSim's Rajagopal 2016 model, CC BY 3.0, used to measure by; nothing of it goes into the game) is set into the body; the skin is drawn over it like a cloth: near every bone, hollow between them."""
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, gaussian_filter1d as g1, map_coordinates as mc
from lay import skel
from bones import vtp
S_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); H=.003; LO=np.array([-.285,.80,-.20]); N=(191,290,118)
#            hip joint's height, pelvis: scale across/up/deep, back of the sacrum (z), chest: scale across/deep, top of the shoulder blade (y)
FIT={'m':dict(hy=.992,p=(1.11,1.15,1.02),sac=.050,c=(1.10,.98),top=1.626,arm=((.203,1.588,.001),(.203,1.268,.008)),round=(.034,.029,.026,.0245,.025,.028,.032)),'f':dict(hy=1.040,p=(1.05,1.08,1.0),sac=.055,c=(1.0,.95),top=1.560,arm=((.180,1.522,.006),(.178,1.262,.026)),round=(.030,.025,.0215,.020,.0205,.023,.027))}
EGG={'m':((1.18,1.27,1.35,1.44,1.50,1.56),(.118,.134,.133,.124,.123,.16)),'f':((1.20,1.29,1.36,1.42,1.45,1.50),(.104,.119,.117,.109,.108,.15))}
def dense(P,t,h=.0012):
    a,b,c=P[t[:,0]],P[t[:,1]],P[t[:,2]]; n=np.maximum(1,(np.maximum(np.linalg.norm(b-a,axis=1),np.linalg.norm(c-a,axis=1))/h).astype(int)); out=[P]
    for m in np.unique(n):
        k=n==m; u,v=np.meshgrid(np.arange(m+1)/m,np.arange(m+1)/m); ok=u+v<=1+1e-9; u,v=u[ok][:,None,None],v[ok][:,None,None]; out.append((a[k]*(1-u-v)+b[k]*u+c[k]*v).reshape(-1,3))
    return np.concatenate(out)
def place(P,sex,say=print):
    """the bones where they lie in this body"""
    f=FIT[sex]; K=skel(); out={}
    for k,g in (('r_pelvis','pelvis_rv'),('l_pelvis','pelvis_lv'),('sacrum','sacrumv')): v,t=vtp(g+'.vtp'); K[k]=(np.c_[v[:,2],v[:,1]+.024,-v[:,0]-.022],t)      # finer ones, with the whole tailbone
    y0=f['hy']+.0785*f['p'][1]; pz=f['sac']-.161*f['p'][2]; put=lambda v:np.c_[v[:,0]*f['p'][0],y0+v[:,1]*f['p'][1],pz+v[:,2]*f['p'][2]]
    for k in ('r_pelvis','l_pelvis','sacrum','r_femur','l_femur'): v=dense(put(K[k][0]),K[k][1]); out[k]=v if 'femur' not in k else v[v[:,1]>f['hy']-.085]
    if sex=='f': womans(out,f)
    # the spine: its height from the sacrum to the neck; its curve follows the hollow of this back, the spines' tips just under the skin
    ys=np.arange(1.02,1.66,.004); mid=(np.abs(P[:,0])<.007)&(P[:,2]>-.02); skin=np.array([np.max(P[mid&(np.abs(P[:,1]-y)<.006),2],initial=-1) for y in ys]); ok=skin>-.5; skin=g1(np.interp(ys,ys[ok],skin[ok]),4)
    ly=.0665; s=(f['top']-(y0+ly*f['p'][1]))/(.499-ly); yy=lambda v:y0+ly*f['p'][1]+(v-ly)*s; sp=K['hat_spine'][0]; sy=yy(sp[:,1]); tip=np.array([np.max(sp[np.abs(sy-y)<.012,2],initial=-1) for y in ys]); ok=tip>-.5; tip=g1(np.interp(ys,ys[ok],tip[ok]),5); dz=lambda y,k:np.interp(y,ys,g1(skin-.0065-tip*k,6))
    for k,(cx,cz) in (('hat_spine',(1.,1.)),('hat_ribs_scap',f['c'])):
        v,t=K[k]; v=v[:,:]; w=np.c_[v[:,0]*cx,yy(v[:,1]),v[:,2]*cz]; w[:,2]+=dz(w[:,1],cz)-(.004 if 'ribs' in k else 0)
        if 'ribs' in k:      # as wide as this chest lets it be, height by height
                        hw=np.array([np.max(np.abs(P[(np.abs(P[:,1]-y)<.006)&(np.abs(P[:,0])<(.150 if sex=='m' else .135))&(np.abs(P[:,2])<.09),0]),initial=0) for y in ys]); bw=np.array([np.max(np.abs(w[np.abs(w[:,1]-y)<.010,0]),initial=0) for y in ys]); lim=np.where((bw>.05)&(hw>.05)&(ys<(1.555 if sex=='m' else 1.49)),np.minimum(1,np.minimum(hw-.005,np.interp(ys,*EGG[sex]))/np.maximum(bw,1e-3)),1); w[:,0]*=np.interp(w[:,1],ys,g1(lim,5))
        out[k]=dense(w,t)
    (ax,ay,az),(bx,by,bz)=f['arm']; v,t=K['humerus_rv']; a_,b_=v[:,1].max(),v[:,1].min(); u=(a_-v[:,1])/(a_-b_); w=np.c_[ax+(bx-ax)*u+(v[:,0]-.1655),ay+.022+(by-ay-.022)*u,az+(bz-az)*u+(v[:,2]-.090)]; w=dense(w,t); out['arms']=np.concatenate([w,w*[-1,1,1]])
    return out
def womans(out,f,say=print):
    """the hip bones of a woman, from the measured differences (docs/plans/BODY-TYPES.md): hip bone about .88-.92 as high, sacrum .93 as long and broader, arch under the pubis over 80 degrees, sit bones wider apart"""
    hy=f['hy']; L=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
    top=max(out[k][:,1].max() for k in ('r_pelvis','l_pelvis'))
    for k in ('r_pelvis','l_pelvis'):
        v=out[k].copy(); sg=np.sign(np.median(v[:,0])); x=v[:,0]*sg; y=v[:,1]; h=(y-hy)/(top-hy)
        x=x+.013*np.clip(h,0,1)**1.3*L(.05,.11,x)                       # the wings lean out
        dn=np.clip(hy-.012-y,0,None); x=x+dn*.36*(1-.35*L(.07,.12,x))      # the arch opens downwards
        v[:,1]=np.where(y>hy,hy+(y-hy)*.90,hy+(y-hy)*.93); v[:,0]=x*sg; out[k]=v
    v=out['sacrum'].copy(); t=v[:,1].max(); mz=np.array([v[:,2].max()]); v[:,0]*=1.10; v[:,1]=hy+(t-hy)*.90-(t-v[:,1])*.93
    line=v[:,1]; ys=np.linspace(line.min(),line.max(),24); bk=np.array([v[np.abs(line-q)<.006,2].max() if (np.abs(line-q)<.006).any() else np.nan for q in ys]); bk=np.interp(ys,ys[~np.isnan(bk)],bk[~np.isnan(bk)]); st=np.polyval(np.polyfit(ys,bk,1),ys); v[:,2]+=np.interp(line,ys,g1((st-bk)*.35,2)); v[:,2]+=mz[0]-v[:,2].max(); out['sacrum']=v
    for k in ('r_femur','l_femur'): v=out[k].copy(); v[:,0]+=.007*np.sign(np.median(v[:,0])); out[k]=v
def grid(Q,r=.0): 
    o=np.zeros(N,bool); i=np.round((Q-LO)/H).astype(int); ok=((i>=0)&(i<np.array(N))).all(1); i=i[ok]; o[i[:,0],i[:,1],i[:,2]]=True; return o
def at(V,p,o=1): return mc(V,((p-LO)/H).T,order=o,mode='nearest')
def drape(P,T,sex,ARM,k=1.,say=print):
    """P (dense) and any other points moved: returns a function of points"""
    f=FIT[sex]; B=place(P[~ARM],sex); pel=np.concatenate([B[q] for q in ('r_pelvis','l_pelvis','sacrum','r_femur','l_femur')]); back=np.concatenate([B['hat_spine'],B['hat_ribs_scap'],B['arms']]); bones=grid(np.concatenate([pel,back])); d=edt(~bones)*H
    # tight skin: the bones and what lies deep inside, closed as a ball of radius R would roll over them
    body=~grid(P); from scipy.ndimage import label,binary_closing; sh=edt(body)*H>.0035; lab,_=label(sh); ins=(lab!=lab[0,0,0])&sh; deep=edt(ins)*H      # how far inside the skin
    Y=(LO[1]+np.arange(N[1])*H)[None,:,None]; X=(LO[0]+np.arange(N[0])*H)[:,None,None]; Z=(LO[2]+np.arange(N[2])*H)[None,None,:]
    keep=np.where(Y<f['hy']+.10,.058,.036)-.008*S_(.02,-.04,Z); rim=(Y>f['hy']+.02)&(Y<f['hy']+.25)&(np.abs(X)>.055); solid=(d<np.where(rim,.0088,.0035))|(deep>keep)
    a=edt(~solid)*H; hyy=f['hy']; hi=S_(hyy+.20,hyy+.34,Y)
    fr=S_(-.01,.03,Z)*(1-S_(hyy+.09,hyy+.15,Y))*(1-S_(.09,.13,np.abs(X))); share={.022:hi,.034:(1-hi)*fr,.050:(1-hi)*(1-fr)}; out=np.zeros(N,'f4')      # the radii pass into each other, never a step
    for rr in (.050,.034,.022):
        hull=edt(a<rr)*H; c=np.where(hull>=rr,-(hull-rr),np.where(a<rr,rr-hull,a)); out+=(share[rr]*np.clip(c,-.06,.06)).astype('f4')
    arm_=S_(.150,.180,np.abs(X))*S_(1.30,1.36,Y); off=.0052+.0046*arm_*(1-S_(1.52,1.60,Y)); phi=gf(out-off,1.9)
    gx=[gf(np.gradient(phi,H,axis=i),.6) for i in range(3)]; say('bones',len(pel),len(back),'solid',round(float(solid.mean()),3))
    fine=gf(out-off,1.4); fg=[np.gradient(fine,H,axis=i) for i in range(3)]
    def lean(q):
        for _ in range(3): g=np.stack([at(c,q) for c in fg],1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; q=q-g*np.clip(at(fine,q),-.004,.004)[:,None]
        g=np.stack([at(c,q) for c in fg],1); return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
    move_lean=lean; hy=f['hy']
    def move(p,nm,arm,W=None):
        q=p.copy(); y=p[:,1]; x=np.abs(p[:,0])
        low=S_(hy-.085,hy-.02,y)*(1-S_(hy+.17,hy+.24,y)); rear=S_(-.35,.25,nm[:,2]); w=low*np.maximum(rear,S_(.075,.11,x)*S_(hy-.09,hy-.03,y))                       # the pelvis: behind and at the sides
        frontlow=S_(hy+.02,hy+.05,y)*(1-S_(hy+.16,hy+.22,y))*S_(.06,.085,x)*(1-rear); front=S_(hy-.055,hy-.015,y)*(1-S_(hy+.15,hy+.25,y))*(1-S_(-.55,-.05,nm[:,2])); w=np.maximum(np.maximum(w,.85*frontlow),front)                                                       # the hip bones' rim in front
        up=S_(hy+.15,hy+.24,y)*(1-S_(1.575,1.625,y))*S_(-.05,.45,nm[:,2])*(1-S_(.150,.180,x)); w=np.minimum(1,w*(1-front)+.95*up+front*w); nx=np.abs(nm[:,0]); flank=S_(hy+.17,hy+.27,y)*(1-S_(f['arm'][0][1]-.09,f['arm'][0][1]-.03,y))*S_(.50,.85,nx)*(1-S_(.150,.180,x)); w=np.maximum(w,.95*flank); waist=S_(hy+.13,hy+.18,y)*(1-S_(hy+.25,hy+.33,y))*S_(.15,.45,nx)*S_(.055,.08,x)*(1-S_(.150,.170,x)); w=np.maximum(w,.95*waist); chest=0.*S_(hy+.19,hy+.27,y)*(1-S_(f['arm'][0][1]-.02,f['arm'][0][1]+.03,y))*S_(.25,.6,-nm[:,2]); w=np.maximum(w,chest); lo_=f['arm'][1][1]; sh_=S_(lo_+.05,lo_+.12,y)*S_(.135,.160,x)*(1-S_(f['arm'][0][1]+.07,f['arm'][0][1]+.09,y)); w=np.maximum(w*(~arm),sh_)*k      # the back; the shoulder and the upper arm
        side=S_(hy-.05,hy,y)*(1-S_(hy+.20,hy+.26,y))*S_(.05,.075,x)*(~arm)      # a rim of bone may lift the skin in front as well
        wing=S_(hy+.015,hy+.05,y)*(1-S_(hy+.175,hy+.215,y))*S_(.060,.080,x)*(~arm)
        if W is not None:
            for _ in range(30): w=.4*w+.6*(W@w)
            w=np.maximum(w*(~arm),sh_*k*.999)
        be=S_(hy-.015,hy+.07,y)*(1-S_(hy+.17,hy+.31,y))*np.exp(-(x/.078)**4)*S_(.1,-.5,nm[:,2]) if False else S_(hy-.015,hy+.07,y)*(1-S_(hy+.17,hy+.31,y))*np.exp(-(x/.078)**4)*(1-S_(-.6,-.1,nm[:,2])); q[:,2]+=.020*k*be*(1-front)
        # where the hip bone stands out beyond the old skin, the skin starts outside of it and shrinks onto it (else it settles on the bone's inner side)
        yb=np.arange(hy+.0,hy+.24,.005); hb=np.concatenate([B['r_pelvis'],B['l_pelvis']]); half=lambda Q,m:g1(np.array([np.max(np.abs(Q[np.abs(Q[:,1]-t)<m,0]),initial=.0) for t in yb]),1.5); sk=p[~arm]; ba,sa_=half(hb,.004)+.012,half(sk[np.abs(sk[:,0])<.155],.005); gr=np.interp(y,yb,np.clip(ba/np.maximum(sa_,.05),1,1.5)); ws=S_(hy+.03,hy+.07,y)*(1-S_(hy+.18,hy+.225,y))*S_(.045,.085,x)*(~arm)*k
        q[:,0]*=1+(gr-1)*ws; bf=g1(np.array([np.min(hb[np.abs(hb[:,1]-t)<.004,2],initial=.0) for t in yb]),1.5)-.012; sf=g1(np.array([np.min(sk[(np.abs(sk[:,1]-t)<.005)&(np.abs(sk[:,0])>.06)&(np.abs(sk[:,0])<.155),2],initial=.0) for t in yb]),1.5); q[:,2]-=np.interp(y,yb,np.clip(sf-bf,0,.05))*ws*S_(.0,-.03,p[:,2]); p=q.copy()
        for it in range(30):
            v=at(phi,q); g=np.stack([at(c,q) for c in gx],1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; b_=at(d,q); s=np.where(v>0,np.minimum(v,.006)*w,np.maximum(v,-.004)*np.maximum(w,.9*k*side)*np.maximum(b_<.0085,wing))*.45; q-=g*s[:,None]
            if W is not None and it%3==2 and it<25: D=q-p; D=.35*D+.65*(W@D); q=p+D
        move.w=np.maximum(w,.9*side*S_(.0005,.003,np.linalg.norm(q-p,axis=1))); return q
    def fall(q,w):
        q=q.copy()
        for it in range(16): g=np.stack([at(c,q) for c in gx],1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; q-=g*(np.clip(at(phi,q),-.004,.003)*.5*np.minimum(1,w*1.25))[:,None]
        return q
    def arm_(q,w=None):
        q=q.copy(); (ax,ay,az),(bx,by,bz)=f['arm']; y=q[:,1]; u=np.clip((ay-y)/(ay-by),-.3,1.2); cx,cz=ax+(bx-ax)*u,az+(bz-az)*u; sg=np.sign(q[:,0]); dx,dz=np.abs(q[:,0])-cx,q[:,2]-cz; rad=np.hypot(dx,dz)
        want=np.interp(u,[0,.15,.3,.5,.7,.85,1.],f['round']); on=S_(-.10,.12,u)*(1-S_(.80,1.0,u))*(np.abs(q[:,0])>.13)*(rad<.085)*k; soft=np.minimum(rad,want+.10*np.maximum(rad-want,0)); m=(on>0)&(rad>1e-4); g=np.ones(len(q)); g[m]=1+(soft[m]/rad[m]-1)*on[m]; q[:,0]=sg*(cx+dx*g); q[:,2]=cz+dz*g; return q
    move.phi=phi; move.d=d; move.arm=arm_; move.fall=fall; move.lean=lean; return move,B
