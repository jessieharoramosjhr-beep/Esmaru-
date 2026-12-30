"""Which way the hair lies, how long it is, and the loose hair: a thin scatter of short hairs for the outline, and the long hair (mane, forelock, tail, fetlocks, lashes) as locks that were let fall over the body once and then ride on its bones."""
import numpy as np, numba as nb
from skeleton import *
import clay
_n=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grp(W,*n): return sum(W[:,N[m]] for m in n)
def flow(V,Nn,W):
    """from the withers back and down, down the legs, down and back on the neck; on the face from a whorl between the eyes"""
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];z=np.zeros(len(V));s=(V-HEAD_O)@HEAD_A;b=(V-HEAD_O)@HEAD_B
    trunk=np.stack([z,-.12-.85*S(.06,.16,x)*S(1.42,1.15,y),-1+.55*S(-.45,-.70,f)],1);neck=np.tile(np.array([0,-.72,-.70]),(len(V),1));leg=np.tile(np.array([0,-1.,-.10]),(len(V),1));tail=np.tile(np.array([0,-.55,-1.]),(len(V),1))
    face=HEAD_A*np.where(s>.15,1,-1)[:,None]*np.clip(np.abs(s-.15)/.05,.15,1)[:,None]+np.stack([np.sign(V[:,0]+1e-9)*.9*np.exp(-((s-.15)/.06)**2),z,z],1)-HEAD_B*(.55*S(.02,.08,x)*S(.34,.26,s))[:,None]
    a=grp(W,'neck1','neck2','neck3')[:,None];l=grp(W,'humerusR','radiusR','cannonR','pasternR','hoofR','tibiaR','metatarsusR','hpasternR','hhoofR')[:,None]+.5*grp(W,'femurR','scapulaR')[:,None];h=grp(W,'head','jaw','lidR','nose','lip')[:,None];t=grp(W,'tail1','tail2')[:,None]
    d=_n(trunk*np.clip(1-a-l-h-t,0,1)+_n(neck)*a+leg*l+_n(face)*h+tail*t);d=d-Nn*(d*Nn).sum(1,keepdims=True);return _n(d)
def hairlen(V,W): s=(V-HEAD_O)@HEAD_A;h=grp(W,'head','jaw','nose','lip');L=.0105*(1-h)+h*(.0058+.004*S(.10,.0,s)-.002*S(.42,.5,s));L=L*(1-.35*S(.75,.5,V[:,1]));return np.where(V[:,1]<.082,0.,L)
SHORT=np.dtype([('p','<i2',3),('l','u1'),('b','u1'),('n','i1',3),('s','u1'),('d','i1',3),('k','u1'),('j','u1',4),('w','u1',4),('m','u1',4)])      # 28 bytes: root, length (1 = 0.25 mm), width (1 = 0.05 mm), out, chance, lie, stiffness, bones, three weights and how open, dark pale tone soot
def short(V,Nn,al,F,i4,w8,paint,scale,seed=3):
    r=np.random.default_rng(seed);m=al['m'];C=lambda k: k[F].mean(1);ok=(al['h'][F]>0).all(1)&(m[:,4][F].max(1)<.1)&(m[:,7][F].max(1)<.1)&(m[:,5][F].mean(1)<.5);T=F[ok];C=lambda k: k[T].mean(1);a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2;hd=C(grp(al['w'],'head','jaw','nose','lip'));L0=C(al['h']);out=[]
    for d,n,k in ((np.where(hd>.3,0,1.),9000,1.),(np.where(hd>.3,1.,0),3200,.95)):
        p=a*d;t=r.choice(len(T),n,p=p/p.sum());u,v=r.random(n),r.random(n);g=u+v>1;u[g],v[g]=1-u[g],1-v[g];B=np.stack([1-u-v,u,v],1);I=T[t];o=np.zeros(n,SHORT);mix=lambda A: (A[I]*B[:,:,None]).sum(1);nr=_n(mix(Nn));fl=_n(_n(mix(al['f']))+r.normal(0,.12,(n,3)))
        o['p']=np.round((mix(V)-nr*.0012)*scale);o['l']=np.clip(L0[t]*k*r.uniform(.75,1.3,n)*4000,2,255);o['b']=np.clip((.0040 if k==1 else .0028)*20000*r.uniform(.8,1.2,n),6,255);o['n']=np.round(nr*127);o['d']=np.round(fl*127);o['s']=r.integers(0,256,n);o['k']=int(.07*255);j=I[np.arange(n),B.argmax(1)];o['j']=i4[j];o['w']=w8[j]
        uv=mix(al['uv'])*paint.shape[0];pm=paint[np.clip(uv[:,1].astype(int),0,paint.shape[0]-1),np.clip(uv[:,0].astype(int),0,paint.shape[0]-1)].copy();o['m']=np.round(np.clip(pm,0,1)*255);o['w'][:,3]=np.round(np.clip(np.maximum(mix(m)[:,3],.35),0,1)*255);out.append(o)
    o=np.concatenate(out);return o[r.permutation(len(o))]
# ---------------------------------------------------------------- long hair
@nb.njit(fastmath=True,parallel=True)
def fall(R,LL,LN,LK,GG,GP,P0,D0,L,off,grav,n,wob,out):
    """each lock: from its root, along its first direction, then more and more straight down, and always off the skin"""
    e=.002
    for i in nb.prange(P0.shape[0]):
        p=P0[i].copy();d=D0[i].copy();st=L[i]/(n-1);out[i,0]=p
        for k in range(1,n):
            g=grav[i]*min(1.,.35+k*.22);wx,wz=np.sin(k*1.1+wob[i,0])*wob[i,2],np.sin(k*.9+wob[i,1])*wob[i,2];d[0]=d[0]*(1-g)+wx;d[1]=d[1]*(1-g)-g;d[2]=d[2]*(1-g)+wz;d/=np.sqrt((d*d).sum());q=p+d*st;o=off[i]*min(1.,k/2.)+.0015
            for t in range(6):
                s=clay.field(R,LL,LN,LK,GG,GP,q[0],q[1],q[2])
                if s>=o: break
                gx=clay.field(R,LL,LN,LK,GG,GP,q[0]+e,q[1],q[2])-clay.field(R,LL,LN,LK,GG,GP,q[0]-e,q[1],q[2]);gy=clay.field(R,LL,LN,LK,GG,GP,q[0],q[1]+e,q[2])-clay.field(R,LL,LN,LK,GG,GP,q[0],q[1]-e,q[2]);gz=clay.field(R,LL,LN,LK,GG,GP,q[0],q[1],q[2]+e)-clay.field(R,LL,LN,LK,GG,GP,q[0],q[1],q[2]-e);l=np.sqrt(gx*gx+gy*gy+gz*gz)+1e-9;h=o-s;q[0]+=gx/l*h;q[1]+=gy/l*h;q[2]+=gz/l*h
            d=q-p;l=np.sqrt((d*d).sum())+1e-9;d/=l;p=p+d*st if l>st*1.6 else q;out[i,k]=p
LONG=np.dtype([('p','<i2',3),('a','i1'),('e','u1'),('n','i1',3),('id','u1'),('d','i1',3),('x','u1'),('j','u1',4),('w','u1',4),('t','u1'),('o','u1'),('k','u1'),('b','u1'),('r','<i2',3),('g','<i2')])      # 36 bytes: middle line, side (-1 or 1), how far along, out, chance, lie, how freely it swings, bones, weights, tone, how open, kind (0 mane 1 forelock 2 tail 3 fetlock 4 lash), half width (1 = 0.2 mm), its root, how much it hangs by its own weight whichever way the neck is held (mane, forelock)
def _topline(A,fs):
    """the top of the neck at each f"""
    o=[]
    for f in fs:
        y=2.0
        while clay.field(*A,0.,y,f)>0 and y>1.0: y-=.004
        o.append(y)
    return np.array(o)
def long(A,Vb,Wb,scale,kind=0,seed=11):
    """kind 0: the riding horse, a mane to below the middle of the neck; 1: the cob, thick and shaggy, long hair at its fetlocks. Gives points, triangles (near, far)"""
    from scipy.spatial import cKDTree
    r=np.random.default_rng(seed+kind);tr=cKDTree(Vb);sets=[]
    def lay(P0,D0,L,off,g,n,wob,wd,kd,flex,bones=None): sets.append((P0,D0,L,off,g,n,wob,wd,kd,flex,bones))
    U=lambda n,a,b: r.uniform(a,b,n)
    # mane: from the withers to behind the ears, most of it on the right side
    n=700 if kind==0 else 760;t=(np.arange(n)+r.random(n))/n;f=.40+(.915-.40)*t;y=_topline(A,f);sd=np.where(r.random(n)<.86,1.,-1.);x=sd*np.abs(r.normal(0,.007,n))+.002*sd
    lm=np.interp(t,[0,.10,.35,.75,1],[.12,.24,.36,.36,.27])*(1. if kind==0 else 1.10)*U(n,.70,1.10);d=_n(np.stack([sd*U(n,.55,1.0),U(n,.10,.55),r.normal(-.12,.14,n)],1));lay(np.stack([x,y-.004,f],1),d,lm,.004+.016*r.random(n)**1.3,U(n,.34,.55),9,np.stack([U(n,0,6.28),U(n,0,6.28),U(n,.02,.09)],1),U(n,.0050,.0115)*(1. if kind==0 else 1.1),0,1.)
    # the shortest hairs at the roots of the mane: they rise a finger's breadth and lie over with the rest, so the crest is neither a bare line nor a brush
    n=240;f=U(n,.44,.93);y=_topline(A,f);sd=np.where(r.random(n)<.80,1.,-1.);lay(np.stack([sd*np.abs(r.normal(0,.006,n)),y-.003,f],1),_n(np.stack([sd*U(n,.35,1.1),U(n,.35,.8),r.normal(-.45,.25,n)],1)),U(n,.025,.070),np.full(n,.002),U(n,.25,.50),4,np.stack([U(n,0,6.28),U(n,0,6.28),U(n,.02,.08)],1),U(n,.003,.006),0,.35)
    # forelock: from between the ears down over the forehead
    n=96 if kind==0 else 130;s=U(n,-.030,.030);x=r.normal(0,.017,n);P=HEAD_O+HEAD_A*s[:,None]+HEAD_B*(.050+.004*r.random(n))[:,None]+np.stack([x,0*x,0*x],1);lay(P,_n(HEAD_A*.8+HEAD_B*.42+np.stack([x*9+r.normal(0,.12,n),0*x,0*x],1)),U(n,.13,.26)*(1. if kind==0 else 1.15),.003+.012*r.random(n),U(n,.20,.42),7,np.stack([U(n,0,6.28),U(n,0,6.28),U(n,.02,.07)],1),U(n,.0040,.0085),1,.8)
    # tail: off the whole dock, the undermost hair the longest
    n=430 if kind==0 else 460;q=r.random(n)**.8;a=U(n,-1.9,1.9);path=np.array([[1.292,-.716],[1.262,-.788],[1.19,-.812],[1.110,-.832]]);yy=np.interp(q*3,[0,1,2,3],path[:,0]);ff=np.interp(q*3,[0,1,2,3],path[:,1]);rd=np.interp(q,[0,.4,1],[.034,.028,.016]);P=np.stack([np.sin(a)*rd,yy+np.cos(a)*rd*.45,ff-np.cos(a)*rd*.55],1)
    lt=np.interp(q,[0,.5,1],[.62,.80,.82])*U(n,.62,1.08)*(1. if kind==0 else .92);lay(P,_n(np.stack([np.sin(a)*.42,np.full(n,.05)-.5*q,-.75-.2*np.cos(a)],1)),lt,.004+.020*r.random(n),U(n,.30,.42),12,np.stack([U(n,0,6.28),U(n,0,6.28),U(n,.015,.055)],1),U(n,.011,.020),2,1.)
    # fetlocks: a tuft behind each, a fringe over the hoof
    for hind in (0,1):
        for sg in (1,-1):
            n=(26 if kind==0 else 90);cx=.126*sg;fc=.450 if not hind else -.713;an=r.normal(np.pi,.75 if kind==0 else 1.5,n);yy=U(n,.150,.215) if kind==0 else U(n,.12,.30);rr=.045;P=np.stack([cx+np.sin(an)*rr*.75,yy,fc+np.cos(an)*rr],1);nn=np.empty_like(P);clay.snap(*A,P,nn,8);lay(P,_n(nn*.45+np.array([0,-1.,-.15])+r.normal(0,.10,(n,3))),U(n,.028,.055) if kind==0 else U(n,.06,.13),np.full(n,.002),U(n,.25,.5),5,np.stack([U(n,0,6.28),U(n,0,6.28),U(n,.01,.05)],1),U(n,.004,.0075),3,.25)
            n=54;an=U(n,0,6.28);fc=.507 if not hind else -.661;P=np.stack([cx+np.sin(an)*.050,np.full(n,.100),fc+np.cos(an)*.052],1);nn=np.empty_like(P);clay.snap(*A,P,nn,8);lay(P,_n(nn*.35+np.array([0,-1.,0])+r.normal(0,.10,(n,3))),U(n,.016,.028),np.full(n,.0015),U(n,.2,.4),3,np.stack([U(n,0,6.28),U(n,0,6.28),U(n,.01,.04)],1),U(n,.004,.0065),3,.05)
    V=[];T0=[];T1=[];o=0;cen=[]
    for P0,D0,L,off,g,n,wob,wd,kd,flex,_ in sets:
        m=len(P0);Q=np.empty((m,n,3));fall(*A,P0.astype(float),D0.astype(float),L.astype(float),off.astype(float),g.astype(float),n,wob.astype(float),Q);[Q.__setitem__((slice(None),slice(1,-1)),.25*Q[:,:-2]+.5*Q[:,1:-1]+.25*Q[:,2:]) for _ in range(3 if n>5 else 1)];d=_n(np.gradient(Q,axis=1));nn=np.empty((m*n,3));clay.snap(*A,Q.reshape(-1,3).copy(),nn,0);nn=nn.reshape(m,n,3)
        if kd==2: c=np.stack([np.zeros(m*n),Q[...,1].ravel(),np.full(m*n,-.80)],1).reshape(m,n,3);nn=_n((Q-c)*np.array([1,0,1])+1e-6)
        nn=_n(nn-d*(nn*d).sum(-1,keepdims=True));dd,i=tr.query(Q.reshape(-1,3),k=4,workers=4);w=1/(dd+.004);w/=w.sum(1,keepdims=True);WW=(Wb[i]*w[:,:,None]).sum(1)
        if kd==2:       # the tail hangs on its own bones, by height
            yb=np.array([REST[N['tail%d'%b],1] for b in (1,2,3,4,5)]);yv=Q[...,1].ravel();pos=np.interp(-yv,-yb,np.arange(5));WW=np.zeros_like(WW);lo=np.floor(pos).astype(int);hi=np.minimum(4,lo+1);fr=pos-lo;bx=np.array([N['tail%d'%b] for b in (1,2,3,4,5)]);WW[np.arange(len(yv)),bx[lo]]+=1-fr;WW[np.arange(len(yv)),bx[hi]]+=fr
        if kd==1: WW[:]=0;WW[:,N['head']]=1
        if kd in (0,3): WW=np.repeat(WW.reshape(m,n,-1)[:,:1],n,axis=1).reshape(m*n,-1)      # a lock rides on the bones at its root
        j4=np.argsort(-WW,1)[:,:4];w4=np.take_along_axis(WW,j4,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
        e=np.tile(np.linspace(0,1,n),m);idn=np.repeat(r.integers(0,256,m),n);tone=np.repeat(np.clip(r.normal(.5,.20,m),0,1),n);dep=np.repeat(off/(off.max()+1e-9),n)
        v=np.zeros((m*n,2),LONG);p3=Q.reshape(-1,3)
        for s in (0,1):
            v['p'][:,s]=np.round(p3*scale);v['a'][:,s]=127*(1 if s else -1);v['e'][:,s]=np.round(e*255);v['n'][:,s]=np.round(nn.reshape(-1,3)*127);v['id'][:,s]=idn;v['d'][:,s]=np.round(d.reshape(-1,3)*127);v['x'][:,s]=np.round(np.clip(flex*e**1.6,0,1)*255);v['j'][:,s]=j4;v['w'][:,s]=w8;v['t'][:,s]=np.round(tone*255);v['o'][:,s]=np.round((.45+.55*np.clip(dep+e*.4,0,1))*255);v['k'][:,s]=kd;v['b'][:,s]=np.clip(np.repeat(wd,n)*5000,2,255);v['r'][:,s]=np.round(np.repeat(Q[:,0],n,axis=0)*scale);v['g'][:,s]={0:30000,1:14000}.get(kd,0)
        V.append(v.ravel());b=o+np.arange(m)[:,None]*n*2+np.arange(n-1)[None]*2;t=np.stack([b,b+1,b+2,b+1,b+3,b+2],-1);T0+=[t[i].reshape(-1,3) for i in range(m)];o+=m*n*2
        c=np.arange(0,n,2) if n>4 else np.arange(n);c=np.unique(np.r_[c,n-1]);b=o-m*n*2+np.arange(m)[:,None]*n*2;q=np.stack([np.stack([b[:,0]+a*2,b[:,0]+a*2+1,b[:,0]+z*2,b[:,0]+a*2+1,b[:,0]+z*2+1,b[:,0]+z*2],-1) for a,z in zip(c[:-1],c[1:])],1)
        if kd!=3: T1+=[q[i].reshape(-1,3) for i in range(0,m,2 if kd!=2 else 2)]
    i=r.permutation(len(T0));T0=np.concatenate([T0[k] for k in i]);i=r.permutation(len(T1));T1=np.concatenate([T1[k] for k in i]);return np.concatenate(V),T0,T1
def lashes(Vb,Wb,scale,seed=21):
    """long lashes on the upper lid only [S: docs/animals/HORSES.md]; and a few feelers about lips and eyes"""
    r=np.random.default_rng(seed);ax,fw,up=EYEF;V=[];T=[];o=0;R=EYER+.0026
    def hair(P0,D0,L,wd,j,curl,kd=4):
        nonlocal o
        n=4;p=P0.copy();d=D0.copy();v=np.zeros((n,2),LONG)
        for k in range(n):
            for s in (0,1): v['p'][k,s]=np.round(p*scale);v['a'][k,s]=127*(1 if s else -1);v['e'][k,s]=round(k/(n-1)*255);v['n'][k,s]=np.round(_n(ax*np.array([np.sign(P0[0]),1,1]))*127);v['d'][k,s]=np.round(d*127);v['id'][k,s]=r.integers(0,256) if k==0 and s==0 else v['id'][0,0];v['x'][k,s]=0;v['j'][k,s]=[j,0,0,0];v['w'][k,s]=[255,0,0,0];v['t'][k,s]=60;v['o'][k,s]=255;v['k'][k,s]=kd;v['b'][k,s]=max(1,round(wd*5000));v['r'][k,s]=v['p'][0,0]
            d=_n(d+curl/(n-1));p=p+d*L/(n-1)
        V.append(v.ravel());T.append(np.array([[o+k*2,o+k*2+1,o+k*2+2] if q==0 else [o+k*2+1,o+k*2+3,o+k*2+2] for k in range(n-1) for q in (0,1)]));o+=n*2
    for sg in (1,-1):
        X=np.array([sg,1,1.]);lid=N['lidR' if sg>0 else 'lidL']
        for i in range(72):
            u=np.interp(i+r.random()*.8,[0,72],[-.0185,.0165]);v=.0142*1.12*max(0.,1-abs(u/.0212)**1.75)**(1/1.75)+r.normal(0,.0006);a=np.sqrt(max(0,R*R-u*u-v*v));P=EYE+ax*a+fw*u+up*v;D=_n(ax*1.0+up*(-.12+r.normal(0,.12))+fw*(u*16+r.normal(0,.10)));hair(P*X,D*X,r.uniform(.016,.029)*(1-.3*abs(u/.02)),.00042,lid,up*X*.42-np.array([0,.30,0]))
        for i in range(26):      # feelers
            if i<20: P=head(r.uniform(.50,.575),r.uniform(-.098,-.030),.030);j=N['lip'] if (P-HEAD_O)@HEAD_B<-.064 else N['nose']
            else: P=EYE+fw*r.uniform(-.01,.02)-up*.034;j=N['head']
            Q=P[None].copy();nn=np.empty_like(Q);clay.snap(*_A[0],Q,nn,14);D=_n(nn[0]+np.array([.1,-.35,.2])+r.normal(0,.15,3));hair(Q[0]*X,D*X,r.uniform(.03,.06),.0004,j,np.array([0,-.35,0]),5)
    return np.concatenate(V),np.concatenate(T)
_A=[None]
