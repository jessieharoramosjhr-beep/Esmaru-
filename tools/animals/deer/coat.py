"""The deer's coat: which way the hair lies, how long it is, and the loose fur (as ../goat/coat.py): dense on the body, a stag's mane below the neck, the edges of the ears, the brush at the hock, the short tail."""
import os,importlib.util,numpy as np
from skeleton import *
import fur
_s=importlib.util.spec_from_file_location('goat_coat',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/coat.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,_n,grp,CARD=_g.S,_g._n,_g.grp,_g.CARD
def _head(V): return (V-HEAD_O)@HEAD_A/HS,(V-HEAD_O)@HEAD_B
def _groups(W): return np.clip(np.stack([grp(W,'head','jaw'),grp(W,'neck1','neck2','neck3'),grp(W,'humerusR','radiusR','cannonR','pasternR','hoofR'),grp(W,'tibiaR','metatarsusR','hpasternR','hhoofR'),grp(W,'tail','tailtip'),grp(W,'udder')],1),0,1)
def flow(V,Nn,W):
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];z=np.zeros(len(V));tl=lambda *v: np.tile(np.array(v,float),(len(V),1));s,b=_head(V)
    trunk=np.stack([z,-.10-.75*S(.04,.11,x),-1+z],1);rump=tl(0,-1.,-.35);k=(S(-.29,-.35,f))[:,None];trunk=trunk*(1-k)+rump*k;neck=tl(0,-.86,-.52);leg=tl(0,-1.,-.08);face=-HEAD_A+HEAD_B*.10+np.stack([.45*S(.0,.04,x),z,z],1)
    A=_groups(W);a,l,h,t=A[:,1:2],A[:,2:3]+A[:,3:4]+.6*grp(W,'femurR','scapulaR')[:,None],A[:,0:1],A[:,4:5]
    d=trunk*np.clip(1-a-l-h-t,0,1)+_n(neck)*a+leg*l+_n(face)*h+tl(0,-1.,-.25)*t;d=_n(d);d=d-Nn*(d*Nn).sum(1,keepdims=True);return _n(d)
def hairlen(V,W): Nn=np.zeros_like(V);Nn[:,1]=1.;return np.asarray(fur.zones(V,Nn,_groups(W))[5],float)
def masks(V,Nn,W,A):
    """stripe, band, pale, ao, horn, bare, face, eye (0 to 1)"""
    import shape
    D,L,T,R,K,ln=fur.zones(V,Nn,_groups(W));s,b=_head(V);hd=grp(W,'head','jaw');x=np.abs(V[:,0]);M=np.zeros((len(V),8));M[:,0]=L*(1-hd);M[:,1]=D;M[:,2]=L;ao=np.zeros(len(V))
    for d,w in ((.004,.25),(.010,.25),(.026,.25),(.055,.25)): ao+=w*np.clip(np.array([shape.field(*A,*p) for p in V+Nn*d])/d,0,1)
    M[:,3]=np.clip(ao*1.12,.12,1);M[:,4]=S(.0365,.0325,V[:,1]);M[:,5]=K;M[:,6]=hd*S(.0,.05,s);M[:,7]=.5*hd*S(.0040,.0028,np.abs(b-jawline(s)))*S(.150,.164,s)*S(.026,.019,x)*S(.75,.95,np.abs(Nn@HEAD_B));return M
def cards(kind,V,Nn,al,F,i4,w8,paint,seed=3):
    """kind: 0 the stag, 1 the hind, 2 the calf. First the short fur, then the long: both, and how many are short"""
    from scipy.ndimage import uniform_filter
    r=np.random.default_rng(seed+kind);W=al['w'];m=al['m'];ok=(al['h']>0)[F].all(1)&(m[:,4][F].max(1)<.1)&(m[:,7][F].max(1)<.1)&(m[:,5][F].mean(1)<.5);T=F[ok];a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2
    C=lambda k: (k[T].mean(1));stag,calf=kind==0,kind==2;g=.62 if calf else 1.;R0=al['rest'];x,y,f=np.abs(C(R0[:,0])),C(R0[:,1]),C(R0[:,2]);nn=_n(Nn[T].mean(1));s,b=_head(R0[T].mean(1));hd=C(grp(W,'head','jaw'));nk=C(grp(W,'neck1','neck2','neck3'));tl=C(grp(W,'tail','tailtip'));L0=C(al['h'])
    raw=paint;soft=np.stack([uniform_filter(paint[...,c],11) for c in range(paint.shape[2])],2);n0=paint.shape[0];ear=C(grp(W,'earR','eartipR','earL','eartipL'));out=[];short=[]
    REG=[('coat',np.where((hd>.3)|(ear>.05)|(tl>.5),0,1.)*np.where(y<.34,.75,1.),7500 if calf else 12500,.95*L0+.0006,.0025,.10),('face',(hd>.3)*(ear<.05)*(L0>.001)*(s<.186)*1.,2400 if calf else 3900,.95*L0+.0003,.0015,.10),
     ('mane',(nk>.3)*(hd<.4)*(nn[:,1]<.35)*(nn[:,2]>-.45)*(.35+.65*S(.45,-.35,nn[:,1])),300 if calf else 4200 if stag else 1100,(.030 if stag else .015)*(.55+.45*S(.84,.66,y)),.0027,.16),
     ('crest',(x<.018)*(nn[:,1]>.0)*(hd<.5)*(nk>.3),200 if calf else 900,.0125,.0022,.16),
     ('fringe',(nn[:,1]<-.45)*(y<.52)*(y>.36)*(f>-.24)*(f<.30),220 if calf else 700,.0150,.0024,.18),
     ('tail',(tl>.45)*1.,240 if calf else 700,.0200,.0024,.14),
     ('brush',(y>.205)*(y<.262)*(x>.060)*(f<-.30)*(nn[:,0]>-.2)*(nn[:,2]<.35),120 if calf else 420,.0135,.0020,.22),('heel',(y>.055)*(y<.104)*(nn[:,2]<-.25),120 if calf else 320,.0110,.0020,.25)]
    for nm,d,n,L,wd,st in REG:
        p=a*d;n=int(n)
        if n==0 or p.sum()<=0: continue
        t=r.choice(len(T),n,p=p/p.sum());u,v=r.random(n),r.random(n);k=u+v>1;u[k],v[k]=1-u[k],1-v[k];B=np.stack([1-u-v,u,v],1);I=T[t];o=np.zeros(n,CARD);mix=lambda A: (A[I]*B[:,:,None]).sum(1);nr=_n(mix(Nn));fl=_n(_n(mix(al['f']))+r.normal(0,.15,(n,3)))
        if nm=='mane': fl=_n(fl*.45+np.array([0,-.95,-.12])+nr*.10+r.normal(0,.10,(n,3)))
        if nm=='crest': fl=_n(np.array([0,-.35,-.80])+nr*.14+r.normal(0,.12,(n,3)))
        if nm in('fringe','heel','brush'): fl=_n(fl*.6+np.array([0,-.8,0])+r.normal(0,.12,(n,3)))
        if nm=='tail': fl=_n(np.array([0,-1.,-.10])+nr*.22+r.normal(0,.10,(n,3)))
        l=(L[t] if np.ndim(L) else L)*r.uniform(.65,1.15,n)*(g if nm!='coat' else .85 if calf else 1.)
        o['p']=np.round((mix(V)-nr*.0008)*20000);o['l']=np.clip(l*1000,2,255);o['b']=np.clip(wd*(g if calf else 1)*10000*r.uniform(.8,1.2,n),6,255);o['n']=np.round(nr*127);o['d']=np.round(fl*127);o['s']=r.integers(0,256,n);o['k']=int(st*255);j=I[np.arange(n),B.argmax(1)];o['j']=i4[j];o['w']=w8[j]
        uv=mix(al['uv'])*n0;X,Y=np.clip(uv[:,0].astype(int),0,n0-1),np.clip(uv[:,1].astype(int),0,n0-1);pm=soft[Y,X].copy();ao=np.maximum(mix(m)[:,3],.35);pm[:,2]=np.clip(.5+(.55*pm[:,2]+.45*raw[Y,X][:,2]-.5)*.85+r.normal(0,.10 if nm in('coat','face') else .18,n),0,1)
        if nm in('mane','crest'): pm[:,0]=np.clip(pm[:,0]*.7+r.uniform(.0,.55,n)*(1. if stag else .5),0,1);pm[:,1]*=.3
        if nm=='brush': pm[:,1]=np.maximum(pm[:,1],r.uniform(.2,.75,n));pm[:,0]*=.3
        if nm not in('coat','face'): ao=np.maximum(ao,.66)
        o['m']=np.round(np.clip(pm,0,1)*255);o['w'][:,3]=np.round(np.clip(ao,0,1)*255);(short if nm in('coat','face') else out).append(o)
    a,b=np.concatenate(short),np.concatenate(out);return np.concatenate([a[r.permutation(len(a))],b[r.permutation(len(b))]]),len(a)
