"""The bull's coat: which way the hair lies, how long it is, and the loose fur (as ../goat/coat.py): short on the body, curls on the forehead, a low crest on the neck, the brush of the tail, hair in the ears."""
import os,importlib.util,numpy as np
from skeleton import *
import fur
_s=importlib.util.spec_from_file_location('goat_coat',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/coat.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,_n,grp,CARD=_g.S,_g._n,_g.grp,_g.CARD
def _head(V): return (V-HEAD_O)@HEAD_A/HS,(V-HEAD_O)@HEAD_B
def _groups(W): return np.clip(np.stack([grp(W,'head','jaw'),grp(W,'neck1','neck2','neck3'),grp(W,'humerusR','radiusR','cannonR','pasternR','hoofR'),grp(W,'tibiaR','metatarsusR','hpasternR','hhoofR'),grp(W,'tail','tailtip'),grp(W,'udder')],1),0,1)
def flow(V,Nn,W):
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];z=np.zeros(len(V));tl=lambda *v: np.tile(np.array(v,float),(len(V),1));s,b=_head(V)
    trunk=np.stack([z,-.08-.80*S(.04,.12,x),-1+z],1);neck=tl(0,-.62,-.78);leg=tl(0,-1.,-.08);face=-HEAD_A+HEAD_B*.10+np.stack([.45*S(.0,.04,x),z,z],1);r=np.stack([x,z,z],1)+HEAD_B*0
    whorl=HEAD_A*np.clip((s-.045)*-20,-1,1)[:,None]+np.stack([x*22,z,z],1);k=(S(.075,.045,s)*S(-.02,.0,b))[:,None];face=face*(1-k)+whorl*k                          # from a whorl between the eyes the hair runs up the brow and down the nose
    A=_groups(W);a,l,h,t=A[:,1:2],A[:,2:3]+A[:,3:4]+.6*grp(W,'femurR','scapulaR')[:,None],A[:,0:1],A[:,4:5]
    d=trunk*np.clip(1-a-l-h-t,0,1)+_n(neck)*a+leg*l+_n(face)*h+tl(0,-1.,0)*t;d=_n(d);d=d-Nn*(d*Nn).sum(1,keepdims=True);return _n(d)
def hairlen(V,W): Nn=np.zeros_like(V);Nn[:,1]=1.;return np.asarray(fur.zones(V,Nn,_groups(W))[5],float)
def masks(V,Nn,W,A):
    """stripe, band, pale, ao, horn, bare, face, eye (0 to 1)"""
    import shape
    D,L,T,R,K,ln=fur.zones(V,Nn,_groups(W));s,b=_head(V);hd=grp(W,'head','jaw');x=np.abs(V[:,0]);M=np.zeros((len(V),8));M[:,0]=L*(1-hd);M[:,1]=D;M[:,2]=L;ao=np.zeros(len(V))
    for d,w in ((.006,.25),(.015,.25),(.035,.25),(.07,.25)): ao+=w*np.clip(np.array([shape.field(*A,*p) for p in V+Nn*d])/d,0,1)
    M[:,3]=np.clip(ao*1.12,.12,1);M[:,4]=S(.0470,.0430,V[:,1]);M[:,5]=K;M[:,6]=hd*S(.0,.05,s);M[:,7]=.5*hd*S(.0052,.0036,np.abs(b-jawline(s)))*S(.152,.168,s)*S(.036,.026,x)*S(.75,.95,np.abs(Nn@HEAD_B));return M
def cards(kind,V,Nn,al,F,i4,w8,paint,seed=3):
    """kind: 0 the bull, 1 the cow, 2 the calf. First the short fur, then the long: both, and how many are short"""
    from scipy.ndimage import uniform_filter
    r=np.random.default_rng(seed+kind);W=al['w'];m=al['m'];ok=(al['h']>0)[F].all(1)&(m[:,4][F].max(1)<.1)&(m[:,7][F].max(1)<.1)&(m[:,5][F].mean(1)<.5);T=F[ok];a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2
    C=lambda k: (k[T].mean(1));bull,calf=kind==0,kind==2;g=.62 if calf else 1.;R0=al['rest'];x,y,f=np.abs(C(R0[:,0])),C(R0[:,1]),C(R0[:,2]);nn=_n(Nn[T].mean(1));s,b=_head(R0[T].mean(1));hd=C(grp(W,'head','jaw'));nk=C(grp(W,'neck1','neck2','neck3'));tl=C(grp(W,'tail','tailtip'));L0=C(al['h'])
    raw=paint;soft=np.stack([uniform_filter(paint[...,c],15) for c in range(paint.shape[2])],2);n0=paint.shape[0];ear=C(grp(W,'earR','eartipR','earL','eartipL'));brush=(tl>.5)*(y<.375);out=[];short=[]
    REG=[('coat',np.where((hd>.3)|(ear>.05)|(brush>0),0,1.)*np.where(y<.32,.8,1.),8000 if calf else 11500,.95*L0+.0008,.0030,.09),('face',(hd>.3)*(ear<.05)*(L0>.001)*(s<.186)*1.,2600 if calf else 4200,.95*L0+.0004,.0019,.10),
     ('curl',(hd>.4)*(s>-.05)*(s<.052)*(b>-.006)*(x<.058),500 if calf else 1500 if bull else 800,.0130 if bull else .0095,.0024,.55),
     ('crest',(x<.016)*(nn[:,1]>.1)*(hd<.5)*(nk>.3),200 if calf else 1000,.0100 if bull else .008,.0022,.16),
     ('fringe',(nn[:,1]<-.4)*(y<.46)*(y>.31)*(f>-.22)*(f<.36),220 if calf else 700,.0125,.0026,.18),
     ('brush',brush*1.,500 if calf else 1500,.070,.0026,.10),('heel',(y>.055)*(y<.100)*(nn[:,2]<-.25),160 if calf else 420,.0135,.0024,.25)]
    for nm,d,n,L,wd,st in REG:
        p=a*d;n=int(n)
        if n==0 or p.sum()<=0: continue
        t=r.choice(len(T),n,p=p/p.sum());u,v=r.random(n),r.random(n);k=u+v>1;u[k],v[k]=1-u[k],1-v[k];B=np.stack([1-u-v,u,v],1);I=T[t];o=np.zeros(n,CARD);mix=lambda A: (A[I]*B[:,:,None]).sum(1);nr=_n(mix(Nn));fl=_n(_n(mix(al['f']))+r.normal(0,.16,(n,3)))
        if nm=='brush': fl=_n(np.array([0,-1.,0])+nr*.20+r.normal(0,.09,(n,3)))
        if nm=='curl': fl=_n(fl+r.normal(0,.55,(n,3))+nr*.35)
        if nm=='crest': fl=_n(np.array([0,.02,-1.])+nr*.10+r.normal(0,.12,(n,3)))
        if nm in('fringe','heel'): fl=_n(fl*.6+np.array([0,-.8,0])+r.normal(0,.12,(n,3)))
        l=(L[t] if np.ndim(L) else L)*r.uniform(.65,1.15,n)*(g if nm!='coat' else .8 if calf else 1.)
        if nm=='brush': l*=np.clip(.55+.45*(mix(R0)[:,1]-.305)/.05,.5,1.05)
        o['p']=np.round((mix(V)-nr*.0010)*20000);o['l']=np.clip(l*1000,2,255);o['b']=np.clip(wd*(g if calf else 1)*10000*r.uniform(.8,1.2,n),6,255);o['n']=np.round(nr*127);o['d']=np.round(fl*127);o['s']=r.integers(0,256,n);o['k']=int(st*255);j=I[np.arange(n),B.argmax(1)];o['j']=i4[j];o['w']=w8[j]
        uv=mix(al['uv'])*n0;X,Y=np.clip(uv[:,0].astype(int),0,n0-1),np.clip(uv[:,1].astype(int),0,n0-1);pm=soft[Y,X].copy();ao=np.maximum(mix(m)[:,3],.35);pm[:,2]=np.clip(.5+(.55*pm[:,2]+.45*raw[Y,X][:,2]-.5)*.8+r.normal(0,.10 if nm in('coat','face') else .20,n),0,1)
        if nm in('brush','crest'): pm[:,0]=np.maximum(pm[:,0],r.uniform(.55,.95,n));pm[:,1]*=.2
        if nm=='curl': pm[:,3]=np.maximum(pm[:,3],r.uniform(.5,.95,n));pm[:,1]*=.3
        if nm not in('coat','face'): ao=np.maximum(ao,.72)
        o['m']=np.round(np.clip(pm,0,1)*255);o['w'][:,3]=np.round(np.clip(ao,0,1)*255);(short if nm in('coat','face') else out).append(o)
    a,b=np.concatenate(short),np.concatenate(out);return np.concatenate([a[r.permutation(len(a))],b[r.permutation(len(b))]]),len(a)
