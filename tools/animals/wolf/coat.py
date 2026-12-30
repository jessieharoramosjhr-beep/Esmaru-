"""The wolf's coat: which way the hair lies, how long it is, and the loose fur (as ../goat/coat.py): a ruff on neck and shoulders, long hair along back and belly, short on face and legs, the brush of the tail, whiskers."""
import os,importlib.util,numpy as np
from skeleton import *
import fur
_s=importlib.util.spec_from_file_location('goat_coat',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/coat.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,_n,grp,CARD=_g.S,_g._n,_g.grp,_g.CARD
def _head(V): return (V-HEAD_O)@HEAD_A/HS,(V-HEAD_O)@HEAD_B
def _groups(W): return np.clip(np.stack([grp(W,'head','jaw'),grp(W,'neck1','neck2','neck3'),grp(W,'humerusR','radiusR','cannonR','pasternR','hoofR'),grp(W,'tibiaR','metatarsusR','hpasternR','hhoofR'),grp(W,'tail','tailtip'),grp(W,'udder')],1),0,1)
def flow(V,Nn,W):
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];z=np.zeros(len(V));tl=lambda *v: np.tile(np.array(v,float),(len(V),1));s,b=_head(V);A=_groups(W);a,h,t=A[:,1:2],A[:,0:1],A[:,4:5]
    trunk=np.stack([z,-.10-.75*S(.03,.10,x),-1+z],1);neck=np.stack([z,-.55-.35*S(.2,-.6,Nn[:,1]),-.75+z],1);back=S(.10,.02,s);face=-HEAD_A+HEAD_B*.10+np.stack([.55*S(.0,.05,x)*back+.12,-.45*back*S(.02,.05,x),z],1);lf=(A[:,2]*S(.42,.30,y))[:,None];lh=(A[:,3]*S(.40,.28,y))[:,None];foot=S(.070,.035,y)[:,None]
    leg=tl(0,-1.,-.12)*(1-foot)+tl(0,-.30,1.)*foot;hleg=tl(0,-1.,-.10)*(1-foot)+tl(0,-.30,1.)*foot;d=trunk*np.clip(1-a-h-t-lf-lh,0,1)+_n(neck)*a+_n(leg)*lf+_n(hleg)*lh+_n(face)*h+tl(0,-1.,-.25)*t;d=_n(d);d=d-Nn*(d*Nn).sum(1,keepdims=True);return _n(d)
def hairlen(V,W): Nn=np.zeros_like(V);Nn[:,1]=1.;return np.asarray(fur.zones(V,Nn,_groups(W))[5],float)
def masks(V,Nn,W,A):
    """stripe, band, pale, ao, horn, bare, face, eye (0 to 1)"""
    import shape
    D,L,T,R,K,ln=fur.zones(V,Nn,_groups(W));s,b=_head(V);hd=grp(W,'head','jaw');M=np.zeros((len(V),8));M[:,1]=D;M[:,2]=L;ao=np.zeros(len(V))
    for d,w in ((.006,.25),(.015,.25),(.045,.25),(.10,.25)): ao+=w*np.clip(np.array([shape.field(*A,*p) for p in V+Nn*d])/d,0,1)
    M[:,3]=np.clip(ao*1.12,.14,1);M[:,5]=K;M[:,6]=hd*S(.0,.05,s);return M
def cards(kind,V,Nn,al,F,i4,w8,paint,seed=3):
    """kind: 0 the dog wolf, 1 the she-wolf, 2 the cub. First the short fur, then the long: both, and how many are short"""
    from scipy.ndimage import uniform_filter
    r=np.random.default_rng(seed+kind);W=al['w'];m=al['m'];ok=(al['h']>0)[F].all(1)&(m[:,4][F].max(1)<.1)&(m[:,7][F].max(1)<.1)&(m[:,5][F].mean(1)<.4);T=F[ok];a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2
    C=lambda k: (k[T].mean(1));cub=kind==2;g=.56 if cub else .92 if kind==1 else 1.;R0=al['rest'];x,y,f=np.abs(C(R0[:,0])),C(R0[:,1]),C(R0[:,2]);nn=_n(Nn[T].mean(1));s,b=_head(R0[T].mean(1));hd=C(grp(W,'head','jaw'));nk=C(grp(W,'neck1','neck2','neck3'));tl=C(grp(W,'tail','tailtip'));L0=C(al['h'])
    raw=paint;soft=np.stack([uniform_filter(paint[...,c],15) for c in range(paint.shape[2])],2);n0=paint.shape[0];ear=C(grp(W,'earR','eartipR','earL','eartipL'));body=(hd<.3)*(ear<.05)*(tl<.4);out=[];short=[]
    REG=[('coat',body*np.where(y<.34,.8,1.),7000 if cub else 11500,.80*L0+.001,.0031,.14),('face',(hd>.3)*(ear<.05)*(L0>.001)*(s<.186)*1.,2400 if cub else 3900,.95*L0+.0004,.0017,.12),
     ('ruff',body*(f>.10)*(y>.46)*np.maximum(nk,S(.10,.20,f)*S(.50,.58,y)),700 if cub else 3000,.0420,.0036,.22),('back',body*(nn[:,1]>.35)*(y>.60)*(f<.16),260 if cub else 1000,.0300,.0032,.20),
     ('cheek',(hd>.3)*(ear<.05)*(s<.055)*(s>-.03)*(x>.045)*(b<.012),160 if cub else 620,.0270,.0028,.22),('belly',body*(nn[:,1]<-.35)*(y<.54)*(y>.34)*(f>-.26)*(f<.33),240 if cub else 900,.0260,.0030,.22),
     ('tail',(tl>=.4)*1.,420 if cub else 1700,.0420,.0036,.24),('butt',body*(f<-.31)*(y>.40)*(y<.60)*(nn[:,2]<-.2),120 if cub else 520,.0270,.0030,.22),
     ('root',(hd>.5)*(ear<.05)*(s>-.012)*(s<.030)*(b>.020)*(x>.018),70 if cub else 260,.0200,.0024,.40),
     ('whisk',(hd>.5)*(s>.145)*(s<.180)*(b>-.036)*(b<-.018)*(x>.012),26,.085,.0006,.498),('lash',(hd>.5)*(s>.078)*(s<.092)*(b>.026)*(x>.018)*(x<.040),4,.040,.0006,.498)]
    for nm,d,n,L,wd,st in REG:
        p=a*d;n=int(n)
        if n==0 or p.sum()<=0: continue
        t=r.choice(len(T),n,p=p/p.sum());u,v=r.random(n),r.random(n);k=u+v>1;u[k],v[k]=1-u[k],1-v[k];B=np.stack([1-u-v,u,v],1);I=T[t];o=np.zeros(n,CARD);mix=lambda A: (A[I]*B[:,:,None]).sum(1);nr=_n(mix(Nn));fl=_n(_n(mix(al['f']))+r.normal(0,.15,(n,3)));lon=nm in('whisk','lash')
        if nm=='root': fl=_n(np.array([0,.9,.1])+nr*.5+r.normal(0,.15,(n,3)))
        if nm=='whisk': fl=_n(np.stack([np.sign(mix(R0)[:,0])*r.uniform(.7,1.1,n),r.uniform(-.55,.10,n),r.uniform(-.85,-.15,n)],1))
        if nm=='lash': fl=_n(np.stack([np.sign(mix(R0)[:,0])*r.uniform(.4,.8,n),r.uniform(.4,.8,n),r.uniform(-.1,.4,n)],1))
        l=(L[t] if np.ndim(L) else L)*r.uniform(.65,1.15,n)*(g if nm!='coat' else .85 if cub else 1.)
        o['p']=np.round((mix(V)-nr*.0014)*20000);o['l']=np.clip(l*1000,2,255);o['b']=np.clip(wd*(g if cub and not lon else 1)*10000*r.uniform(.8,1.2,n),4 if lon else 6,255);o['n']=np.round(nr*127);o['d']=np.round(fl*127);o['s']=r.integers(0,256,n);o['k']=int(st*255);j=I[np.arange(n),B.argmax(1)];o['j']=i4[j];o['w']=w8[j]
        uv=mix(al['uv'])*n0;X,Y=np.clip(uv[:,0].astype(int),0,n0-1),np.clip(uv[:,1].astype(int),0,n0-1);pm=soft[Y,X].copy();ao=np.maximum(mix(m)[:,3],.35);pm[:,2]=np.clip(.5+(.62*pm[:,2]+.38*raw[Y,X][:,2]-.5)*.85+r.normal(0,.12,n),0,1)
        if nm in('coat','ruff','back','tail'): tk=r.random(n)<.12+pm[:,0]*.85;pm[:,0]=np.where(tk,r.uniform(.55,.95,n),pm[:,0]*.45)*(1-pm[:,1]*.85)      # some hairs show their black tip, the others their pale band
        if lon: pm[:,0]=.95;pm[:,1]=0;ao[:]=1
        if nm not in('coat','face'): ao=np.maximum(ao,.72)
        o['m']=np.round(np.clip(pm,0,1)*255);o['w'][:,3]=np.round(np.clip(ao,0,1)*255);(short if nm in('coat','face') else out).append(o)
    a,b=np.concatenate(short),np.concatenate(out);return np.concatenate([a[r.permutation(len(a))],b[r.permutation(len(b))]]),len(a)
