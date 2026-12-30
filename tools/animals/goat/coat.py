"""The coat: which way the hair lies, how long it is, where the markings are (the Taburiente and Desertas goats, docs/animals/GOATS.md), and the loose fur. The paint: fur.py."""
import numpy as np, numba as nb
from skeleton import *
_n=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grp(W,*n): return sum(W[:,N[m]] for m in n)
def _head(V): return (V-HEAD_O)@HEAD_A/.93,(V-HEAD_O)@HEAD_B
def flow(V,Nn,W):
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];z=np.zeros(len(V));trunk=np.stack([z,-.10-.95*S(.05,.12,x)*1.-.0*y,-1+z],1)
    neck=np.tile(np.array([0,-.80,-.62]),(len(V),1));leg=np.tile(np.array([0,-1.,-.10]),(len(V),1));face=-HEAD_A+HEAD_B*.12+np.stack([.45*S(.0,.03,x),z,z],1);tail=np.tile(np.array([0,.05,-1.]),(len(V),1))
    a=grp(W,'neck1','neck2','neck3')[:,None];b=grp(W,'humerusR','radiusR','cannonR','pasternR','hoofR','tibiaR','metatarsusR','hpasternR','hhoofR')[:,None]+.6*grp(W,'femurR','scapulaR')[:,None];h=grp(W,'head','jaw')[:,None];t=grp(W,'tail','tailtip')[:,None]
    d=trunk*np.clip(1-a-b-h-t,0,1)+_n(neck)*a+leg*b+_n(face)*h+tail*t;d=_n(d);d=d-Nn*(d*Nn).sum(1,keepdims=True);return _n(d)
def hairlen(V,W):
    s,b=_head(V);h=grp(W,'head','jaw');low=np.clip((V[:,1]-.08)/.25,0,1);L=.010+.014*low;L=L*(1-h)+h*(.0045+.006*S(.10,.0,s));return np.where(V[:,1]<.036,0.,L)
def masks(V,Nn,W,A):
    """stripe, band, pale, ao, horn, bare, face, eye (0 to 1)"""
    import shape
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];s,b=_head(V);hd=grp(W,'head','jaw');nk=grp(W,'neck1','neck2','neck3');M=np.zeros((len(V),8));top=S(.55,.90,Nn[:,1])
    back=np.where(f<.24,S(.024,.010,x)*(y>.56),S(.020,.008,x)*(Nn[:,1]>-.1))*(1-hd);tail=grp(W,'tail','tailtip');M[:,0]=np.clip(back+tail*S(-.3,.4,Nn[:,1]),0,1)
    sh=np.exp(-((f-(.205+.10*(.60-y)))/.036)**2)*S(.36,.46,y)*S(.010,.03,x);thr=S(.0,-.6,(Nn[:,2]*-1.))*nk*S(.055,.02,x);chest=S(.5,.9,Nn[:,2])*S(.24,.30,f)*(y<.60)*(y>.36)*(1-nk)
    legf=grp(W,'radiusR','cannonR','pasternR')*S(-.1,.6,Nn[:,2])*.9+grp(W,'tibiaR','metatarsusR','hpasternR')*S(-.0,.7,Nn[:,2])*.9;low=S(.13,.08,y)*(y<.2)
    fl=np.exp(-((y-(.445-.05*(f+.05)))/.020)**2)*(f<.10)*(f>-.17)*(1-top)*.75      # the dark line where flank meets belly
    M[:,1]=np.clip(sh*(1-nk*.5)+thr+chest*.9+legf+low*.7+fl,0,1)
    bel=S(-.35,-.8,Nn[:,1])*(f<.16)*(f>-.24)*(y<.47)*(1-hd);inn=S(-.25,-.7,Nn[:,0])*(y<.46)*(y>.13);rump=np.exp(-(((x-.03)/.04)**2+((y-.55)/.07)**2))*(f<-.36);M[:,2]=np.clip(bel+inn*.8+rump*.7+hd*(np.exp(-((s-.186)/.020)**2)*.55+np.exp(-(((s-.080)/.026)**2+((b-.013)/.020)**2+((x-.045)/.02)**2))*.75+S(-.045,-.062,b)*.6),0,1)
    ao=np.zeros(len(V))
    for d,w in ((.006,.25),(.015,.25),(.035,.25),(.07,.25)): ao+=w*np.clip(np.array([shape.field(*A,*p) for p in V+Nn*d])/d,0,1)
    M[:,3]=np.clip(ao*1.12,.12,1);M[:,4]=S(.0365,.0335,y)
    nos=hd*S(.192,.200,s)*S(-.030,-.022,b);lip=hd*np.exp(-((b+.0335)/.0042)**2)*S(.150,.165,s);cal=grp(W,'cannonR','radiusR')*np.exp(-(((y-.222)/.017)**2+((x-.066)/.011)**2))*S(.35,.7,Nn[:,2]);ud=W[:,N['udder']]*S(.45,.41,y)*.8;lid=hd*np.exp(-(((s-.080)/.0165)**2+((b-.013)/.0095)**2)**2)*S(.036,.041,x);an=np.exp(-((x/.012)**2+((y-.60)/.03)**2))*(f<-.38)
    M[:,5]=np.clip(nos+lip+cal+ud+lid+an,0,1);M[:,6]=hd*S(.0,.05,s);M[:,7]=.5*hd*S(.0042,.0030,np.abs(b+.0335))*S(.155,.170,s)*S(.030,.022,x)*S(.75,.95,np.abs(Nn@HEAD_B));return M
CARD=np.dtype([('p','<i2',3),('l','u1'),('b','u1'),('n','i1',3),('s','u1'),('d','i1',3),('k','u1'),('j','u1',4),('w','u1',4),('m','u1',4)])     # 28 bytes: root, length (1 = 1 mm), width (1 = 0.1 mm), out, chance, lie, stiffness, bones, three weights and how open, dark pale tone rust
def cards(kind,V,Nn,al,F,i4,w8,paint,seed=3):
    """locks of hair standing off the coat: a thin scatter over the body for its outline, and the crest, beard, mane, fringe, tail and breeches where the hair is long. First the short fur, then the long: returns both and how many are short. Each has the colour painted under its root"""
    r=np.random.default_rng(seed+kind);W=al['w'];m=al['m'];ok=(al['h']>0)[F].all(1)&(m[:,4][F].max(1)<.1)&(m[:,7][F].max(1)<.1)&(m[:,5][F].mean(1)<.5);T=F[ok];a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2
    C=lambda k: (k[T].mean(1));buck,kid=kind==1,kind==2;g=.58 if kid else 1.
    R0=al['rest'];x,y,f=np.abs(C(R0[:,0])),C(R0[:,1]),C(R0[:,2]);nn=_n(Nn[T].mean(1));s=(R0[T].mean(1)-HEAD_O)@HEAD_A/.93;b=(R0[T].mean(1)-HEAD_O)@HEAD_B
    hd=C(grp(W,'head','jaw'));nk=C(grp(W,'neck1','neck2','neck3'));tl=C(grp(W,'tail','tailtip'));L0=C(al['h']);out=[];short=[];from scipy.ndimage import uniform_filter;raw=paint;paint=np.stack([uniform_filter(paint[...,c],15) for c in range(paint.shape[2])],2)
    ear=C(grp(W,'earR','eartipR','earL','eartipL'));REG=[('coat',np.where((hd>.3)|(ear>.05),0,1.)*np.where(y<.30,.9,1.),7200 if kid else 10500,.92*L0+.001,.0044,.10),('face',(hd>.3)*(ear<.05)*(L0>.001)*1.,2600 if kid else 3600,1.05*L0+.0006,.0026,.12),
     ('crest',(x<.010)*(nn[:,1]>-.2)*(hd<.5)*((f<.30)*(f>-.30)*(y>.60)+(nk>.35)*(nn[:,2]<.2)),0 if kid else 1100,.040 if not buck else .050,.0030,.62),
     ('beard',(hd>.5)*(s>.105)*(s<.168)*(b<-.045)*(x<.014),0 if kid else (760 if buck else 200),.165 if buck else .075,.0030,.30),
     ('mane',np.maximum(S(.45,1.,nk)*S(.0,.35,nn[:,2])*S(.058,.020,x)*S(.86,.70,y),(f>.24)*S(.38,.42,y)*S(.60,.54,y)*S(.25,.5,nn[:,2])*(hd<.3)),2100 if buck else 160,(.022+.060*S(.80,.58,y)) if buck else .030,.0032,.16),
     ('fringe',(nn[:,1]<-.35)*(f>-.18)*(f<.20)*(y<.45)*(y>.36),380 if kid else 820,.026,.0034,.22),
     ('breech',(f<-.30)*(y>.40)*(y<.60)*(nn[:,2]<-.35),140 if kid else (820 if buck else 560),.038 if buck else .028,.0034,.20),
     ('tail',tl>.6,240 if kid else 480,.046,.0032,.40),('brow',(hd>.5)*(s>-.01)*(s<.052)*(b>.028)*(x<.030),60 if kid else (380 if buck else 240),.028 if buck else .020,.0030,.35)]
    for nm,d,n,L,wd,st in REG:
        p=a*d;n=int(n)
        if n==0 or p.sum()<=0: continue
        t=r.choice(len(T),n,p=p/p.sum());u,v=r.random(n),r.random(n);k=u+v>1;u[k],v[k]=1-u[k],1-v[k];B=np.stack([1-u-v,u,v],1);I=T[t];o=np.zeros(n,CARD);mix=lambda A: (A[I]*B[:,:,None]).sum(1);nr=_n(mix(Nn));fl=_n(mix(al['f']))
        fl=_n(fl+r.normal(0,.16,(n,3)))
        if nm=='beard': fl=_n(np.array([0,-1.,-.12])+r.normal(0,.10,(n,3)))
        if nm=='crest': fl=_n(np.array([0,.35,-1.])+nr*.5+r.normal(0,.14,(n,3)))
        if nm in('mane','fringe','breech'): fl=_n(fl*.5+np.array([0,-.9,0])+r.normal(0,.10,(n,3)))
        l=(L[t] if np.ndim(L) else L)*r.uniform(.65,1.15,n)*(g if nm!='coat' else .75 if kid else 1.)
        if nm=='beard': l*=np.clip(1-np.abs(s[t]-.135)/.045,.45,1)
        o['p']=np.round((mix(V)-nr*.0015)*20000);o['l']=np.clip(l*1000,2,255);o['b']=np.clip(wd*(g if kid else 1)*10000*r.uniform(.8,1.2,n),6,255);o['n']=np.round(nr*127);o['d']=np.round(fl*127);o['s']=r.integers(0,256,n);o['k']=int(st*255);j=I[np.arange(n),B.argmax(1)];o['j']=i4[j];o['w']=w8[j];mm=mix(m)[:,:4]
        if nm in('crest',): mm[:,0]=1
        if nm=='beard': mm[:,1]=1.
        if nm=='mane': mm[:,1]=np.maximum(mm[:,1],.85)
        if nm=='brow': mm[:,1]=np.maximum(mm[:,1],.6)
        uv=mix(al['uv'])*paint.shape[0];pm=paint[np.clip(uv[:,1].astype(int),0,paint.shape[0]-1),np.clip(uv[:,0].astype(int),0,paint.shape[0]-1)].copy();ao=np.maximum(mm[:,3],.35);pm[:,2]=.55*pm[:,2]+.45*raw[np.clip(uv[:,1].astype(int),0,paint.shape[0]-1),np.clip(uv[:,0].astype(int),0,paint.shape[0]-1)][:,2];pm[:,2]=np.clip(.5+(pm[:,2]-.5)*.8+r.normal(0,.10 if nm in('coat','face') else .20,n),0,1)
        if nm in('crest','beard','mane','brow'): pm[:,0]=np.maximum(pm[:,0],mm[:,0] if nm=='crest' else mm[:,1])*r.uniform(.55,.95,n);pm[:,1]*=.25
        if nm=='mane': pm[:,0]=np.maximum(paint[np.clip(uv[:,1].astype(int),0,paint.shape[0]-1),np.clip(uv[:,0].astype(int),0,paint.shape[0]-1)][:,0],pm[:,0]*np.clip((.80-mix(V)[:,1])/.22,0,1))
        if nm not in('coat','face'): ao=np.maximum(ao,.72)
        o['m']=np.round(np.clip(pm,0,1)*255);o['w'][:,3]=np.round(np.clip(ao,0,1)*255);(short if nm in('coat','face') else out).append(o)
    a,b=np.concatenate(short),np.concatenate(out);return np.concatenate([a[r.permutation(len(a))],b[r.permutation(len(b))]]),len(a)           # in no order, so that a shorter list thins the hair evenly
