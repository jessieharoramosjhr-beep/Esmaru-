"""The rabbit's coat: which way the hair lies, how long it is, and the loose fur (as ../goat/coat.py): dense and soft all over, longest on breast, belly and rump, the brush of the scut, whiskers."""
import os,importlib.util,numpy as np
from skeleton import *
import fur
_s=importlib.util.spec_from_file_location('goat_coat',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/coat.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,_n,grp,CARD=_g.S,_g._n,_g.grp,_g.CARD
def _head(V): return (V-HEAD_O)@HEAD_A/HS,(V-HEAD_O)@HEAD_B
def _groups(W): return np.clip(np.stack([grp(W,'head','jaw'),grp(W,'neck1','neck2','neck3'),grp(W,'humerusR','radiusR','cannonR','pasternR','hoofR'),grp(W,'tibiaR','metatarsusR','hpasternR','hhoofR'),grp(W,'tail','tailtip'),grp(W,'udder')],1),0,1)
def flow(V,Nn,W):
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];z=np.zeros(len(V));tl=lambda *v: np.tile(np.array(v,float),(len(V),1));s,b=_head(V);A=_groups(W);a,h,t=A[:,1:2],A[:,0:1],A[:,4:5]
    trunk=np.stack([z,-.05-.55*S(.05,.17,x),-1+z],1);neck=tl(0,-.45,-.9);face=-HEAD_A+HEAD_B*.08+np.stack([.40*S(.0,.05,x),z,z],1);lf=(A[:,2]*S(.30,.20,y))[:,None];lh=(A[:,3]*S(.26,.16,y))[:,None];foot=S(.10,.05,y)[:,None]
    leg=tl(0,-1.,.05)*(1-foot)+tl(0,-.25,1.)*foot;hleg=tl(0,-.75,.65)*(1-foot)+tl(0,-.2,1.)*foot;d=trunk*np.clip(1-a-h-t-lf-lh,0,1)+_n(neck)*a+_n(leg)*lf+_n(hleg)*lh+_n(face)*h+tl(0,1.,-.15)*t;d=_n(d);d=d-Nn*(d*Nn).sum(1,keepdims=True);return _n(d)
def hairlen(V,W): Nn=np.zeros_like(V);Nn[:,1]=1.;return np.asarray(fur.zones(V,Nn,_groups(W))[5],float)
def masks(V,Nn,W,A):
    """stripe, band, pale, ao, horn, bare, face, eye (0 to 1)"""
    import shape
    D,L,T,R,K,ln=fur.zones(V,Nn,_groups(W));s,b=_head(V);hd=grp(W,'head','jaw');x=np.abs(V[:,0]);M=np.zeros((len(V),8));M[:,1]=D;M[:,2]=L;ao=np.zeros(len(V))
    for d,w in ((.010,.25),(.025,.25),(.06,.25),(.12,.25)): ao+=w*np.clip(np.array([shape.field(*A,*p) for p in V+Nn*d])/d,0,1)
    M[:,3]=np.clip(ao*1.12,.14,1);M[:,5]=K;M[:,6]=hd*S(.0,.05,s);return M
def cards(kind,V,Nn,al,F,i4,w8,paint,seed=3):
    """kind: 0 the rabbit, 1 the hare, 2 the kitten. First the short fur, then the long: both, and how many are short"""
    from scipy.ndimage import uniform_filter
    r=np.random.default_rng(seed+kind);W=al['w'];m=al['m'];ok=(al['h']>0)[F].all(1)&(m[:,4][F].max(1)<.1)&(m[:,7][F].max(1)<.1)&(m[:,5][F].mean(1)<.5);T=F[ok];a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2
    C=lambda k: (k[T].mean(1));kit=kind==2;g=.62 if kit else 1.;R0=al['rest'];x,y,f=np.abs(C(R0[:,0])),C(R0[:,1]),C(R0[:,2]);nn=_n(Nn[T].mean(1));s,b=_head(R0[T].mean(1));hd=C(grp(W,'head','jaw'));nk=C(grp(W,'neck1','neck2','neck3'));tl=C(grp(W,'tail','tailtip'));L0=C(al['h'])
    raw=paint;soft=np.stack([uniform_filter(paint[...,c],15) for c in range(paint.shape[2])],2);n0=paint.shape[0];ear=C(grp(W,'earR','eartipR','earL','eartipL'));body=(hd<.3)*(ear<.05)*(tl<.4);out=[];short=[]
    REG=[('coat',body*np.where(y<.10,1.3,1.),7000 if kit else 9500,1.10*L0+.002,.0034,.15),('face',(hd>.3)*(ear<.05)*(L0>.001)*(s<.196)*1.,2600 if kit else 3800,1.05*L0+.0010,.0022,.14),
     ('fluff',body*(y>.20)*np.maximum.reduce([S(.0,-.6,nn[:,1])*S(.44,.34,y),S(-.30,-.40,f)*.9,S(.22,.30,f)*S(.54,.44,y),.16+0*y]),1200 if kit else 2600,.034,.0034,.26),
     ('scut',(tl>=.4)*1.,260 if kit else 620,.040,.0044,.55),('root',(hd>.5)*(ear<.05)*(s>-.03)*(s<.032)*(b>.030)*(x>.012),70 if kit else 240,.030,.0036,.45),
     ('sole',(y<.075)*(np.abs(nn[:,1])<.8)*(nn[:,2]>-.2),120 if kit else 380,.013,.0032,.20),
     ('whisk',(hd>.5)*(s>.160)*(s<.190)*(b>-.062)*(b<-.022)*(x>.034),26,.200,.0008,.498),('lash',(hd>.5)*(s>.050)*(s<.062)*(b>.045)*(x>.05),3,.110,.0008,.498)]
    for nm,d,n,L,wd,st in REG:
        p=a*d;n=int(n)
        if n==0 or p.sum()<=0: continue
        t=r.choice(len(T),n,p=p/p.sum());u,v=r.random(n),r.random(n);k=u+v>1;u[k],v[k]=1-u[k],1-v[k];B=np.stack([1-u-v,u,v],1);I=T[t];o=np.zeros(n,CARD);mix=lambda A: (A[I]*B[:,:,None]).sum(1);nr=_n(mix(Nn));fl=_n(_n(mix(al['f']))+r.normal(0,.18,(n,3)));lon=nm in('whisk','lash')
        if nm=='scut': fl=_n(np.array([0,.75,-.25])+nr*.7+r.normal(0,.16,(n,3)))
        if nm=='root': fl=_n(np.array([0,.8,-.5])+nr*.4+r.normal(0,.15,(n,3)))
        if nm=='whisk': fl=_n(np.stack([np.sign(mix(R0)[:,0])*r.uniform(.8,1.1,n),r.uniform(-.55,.15,n),r.uniform(-.75,-.05,n)],1))
        if nm=='lash': fl=_n(np.stack([np.sign(mix(R0)[:,0])*r.uniform(.6,.9,n),r.uniform(.4,.8,n),r.uniform(-.2,.2,n)],1))
        l=(L[t] if np.ndim(L) else L)*r.uniform(.65,1.15,n)*(g if nm!='coat' else .8 if kit else 1.)
        o['p']=np.round((mix(V)-nr*.0020)*20000);o['l']=np.clip(l*1000,2,255);o['b']=np.clip(wd*(g if kit and not lon else 1)*10000*r.uniform(.8,1.2,n),4 if lon else 6,255);o['n']=np.round(nr*127);o['d']=np.round(fl*127);o['s']=r.integers(0,256,n);o['k']=int(st*255);j=I[np.arange(n),B.argmax(1)];o['j']=i4[j];o['w']=w8[j]
        uv=mix(al['uv'])*n0;X,Y=np.clip(uv[:,0].astype(int),0,n0-1),np.clip(uv[:,1].astype(int),0,n0-1);pm=soft[Y,X].copy();ao=np.maximum(mix(m)[:,3],.35);pm[:,2]=np.clip(.5+(.62*pm[:,2]+.38*raw[Y,X][:,2]-.5)*.85+r.normal(0,.10,n),0,1)
        if nm in('coat','face','fluff'): tk=r.random(n)<pm[:,0]*.55;pm[:,0]=np.where(tk,r.uniform(.6,.95,n),pm[:,0]*.35)*(1-pm[:,1]*.8)      # some hairs show their black tip, the others their buff band
        if lon: q=r.random(n)<.6;pm[:,0]=np.where(q,.9,0);pm[:,1]=np.where(q,0,1.);ao[:]=1
        if nm not in('coat','face'): ao=np.maximum(ao,.72)
        o['m']=np.round(np.clip(pm,0,1)*255);o['w'][:,3]=np.round(np.clip(ao,0,1)*255);(short if nm in('coat','face') else out).append(o)
    a,b=np.concatenate(short),np.concatenate(out);return np.concatenate([a[r.permutation(len(a))],b[r.permutation(len(b))]]),len(a)
