"""Saddle, bridle and harness of the 1400s, made to measure on the horse's own body: every piece is laid on the skin by looking for it from outside (docs/animals/HORSES.md, tack).
The saddle is the Castilian light horseman's (a la jineta): high bows before and behind, a broad plate of a stirrup hung short [S: the Met]. What no source shows is marked [G] there.
Each piece: points, triangles, what it is made of (0 leather, 1 cloth, 2 iron, 3 wood, 4 rope), place on it (u along, v across, 0 to 1)."""
import numpy as np, numba as nb
import clay
from skeleton import *
_n=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=lambda x,w: np.exp(-(x/w)**2)
@nb.njit(fastmath=True)
def reach(R,LL,LN,LK,GG,GP,O,D,off,far,o):
    """from outside (far along D from O) inward until the skin is off away: how far that is from O"""
    for i in range(O.shape[0]):
        t=far[i]
        for k in range(200):
            d=clay.field(R,LL,LN,LK,GG,GP,O[i,0]+D[i,0]*t,O[i,1]+D[i,1]*t,O[i,2]+D[i,2]*t)-off[i]
            if d<.0004: break
            t-=d*.7
            if t<0: t=0.;break
        o[i]=t
def onskin(A,O,D,off,far=.6): O=np.asarray(O,float);D=np.asarray(D,float);n=len(O);o=np.empty(n);reach(*A,O,D,np.broadcast_to(np.asarray(off,float),(n,)).copy(),np.full(n,far),o);return O+D*o[:,None]
def net(n,m,ring=False): i=np.arange(n-1)[:,None]*m+np.arange(m-1)[None];i=i.ravel();return np.r_[np.stack([i,i+1,i+m],1),np.stack([i+1,i+m+1,i+m],1)]
def grid(P,mat,rnd=None):
    n,m=P.shape[:2];u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,m),indexing='ij');return P.reshape(-1,3),net(n,m),mat,np.stack([u.ravel(),v.ravel()],1)
def over(A,f0,f1,a0,a1,n,m,off,cy=1.10,shape=None):
    """a sheet over the back: f along, a the angle from straight up. off(u,v,a): how high above the skin"""
    f=np.linspace(f0,f1,n);a=np.linspace(a0,a1,m);F,AA=np.meshgrid(f,a,indexing='ij');U,V=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,m),indexing='ij')
    if shape is not None: F,AA=shape(F,AA,U,V)
    O=np.stack([0*F,np.full_like(F,cy),F],-1).reshape(-1,3);D=np.stack([np.sin(AA),np.cos(AA),0*F],-1).reshape(-1,3);return onskin(A,O,D,np.maximum(off(U,V,AA,F),.003).ravel()).reshape(n,m,3)
def strap(A,O,D,W,wide,off,mat,rows=3,far=.6,thick=.0035):
    """a strap along rays from O toward D, wide across W; a little rounded, with an edge that goes down to the skin"""
    n=len(O);v=np.linspace(-1,1,rows+2);P=np.empty((n,rows+2,3))
    for j,q in enumerate(v): e=abs(q)>.99;P[:,j]=onskin(A,O+W*(wide*.5*min(max(q,-1),1)),D,off+(0 if e else thick),far)
    return grid(P,mat)
def pipe(P,r,mat,c=6,closed=False):
    P=np.asarray(P,float);t=_n(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else _n(np.gradient(P,axis=0));a=np.array([.3,.9,.2]);u=_n(np.cross(t,a));w=np.cross(t,u);b=np.linspace(0,2*np.pi,c+1);r=np.broadcast_to(r,(len(P),));q=P[:,None]+(u[:,None]*np.cos(b)[None,:,None]+w[:,None]*np.sin(b)[None,:,None])*r[:,None,None]
    if closed: q=np.r_[q,q[:1]]
    return grid(q,mat)
def ring(c,u,w,R,r,mat,n=14,c_=5): a=np.arange(n)/n*2*np.pi;return pipe(np.asarray(c)+np.asarray(u)*np.cos(a)[:,None]*R+np.asarray(w)*np.sin(a)[:,None]*R,r,mat,c_,True)
def flip(p): return p[0]*np.array([-1,1,1]),p[1][:,::-1],p[2],p[3]
def both(l): return [p for q in l for p in (q,flip(q))]
X=lambda v: np.array(v,float)
def make(A):
    """name: list of pieces. Those that hang from their own bone say so (stirrups)"""
    o={};pi=np.pi
    # ---- cloth under the saddle: wool, folded, hanging to the middle of the ribs
    o['blanket']=[grid(over(A,.335,-.235,-1.36,1.36,20,35,lambda u,v,a,f: .0075+.0035*np.sin(a*9+f*14)*S(.5,1.2,np.abs(a))-.0065*np.maximum(S(.045,.0,np.minimum(u,1-u)),S(.03,.0,np.minimum(v,1-v))),shape=lambda F,a,U,V: (F+.018*np.sin(a*2.2)*U-.02*np.abs(a)**2*(U-.5),a*(1+.05*np.sin(U*5)))),1)]
    # ---- saddle: tree and seat under leather, the two high bows, flaps with round corners
    arch=lambda t,w: np.clip(np.cos(np.clip(t/w,0,1)*np.pi/2),0,1)**.62;bow=lambda f,c,w: S(w,w*.45,np.abs(f-c))
    def off(u,v,a,f):
        t=np.abs(a);seat=.030+.020*S(.55,.15,t)+.018*S(.06,-.02,np.abs(f-.06)-.10);front=.150*bow(f,.222,.034)*arch(t,.66);back=.132*bow(f,-.128,.032)*arch(t,.80);pad=np.maximum(np.maximum(front,back),0)
        fl=.017+.010*S(1.2,.8,t);h=np.where(t<.80,seat*S(.95,.62,t)+fl*S(.62,.95,t),fl)+pad;edge=np.minimum(np.minimum(u,1-u)/.03,np.minimum(v,1-v)/.02);return h*S(0,1,np.clip(edge,0,1))+.009
    def cutf(F,a,U,V): t=np.abs(a);k=S(.80,1.20,t);c=.055;return c+(F-c)*(1-.22*k),a*(1.-.13*(np.abs(U-.5)*2)**4*S(.7,1.2,t))
    o['saddle']=[grid(over(A,.272,-.178,-1.24,1.24,46,45,off,shape=cutf),0)]
    for f0,h,w in ((.222,.150,.66),(-.128,.132,.80)):            # a rolled rim along the top of each bow
        a=np.linspace(-w*.97,w*.97,25);O=np.stack([0*a,0*a+1.10,0*a+f0],1);D=np.stack([np.sin(a),np.cos(a),0*a],1);P=onskin(A,O,D,off(np.full(25,.5),np.full(25,.5),a,np.full(25,f0))-.002);o['saddle'].append(pipe(P,.0085,0,6))
    # ---- girth, breast strap, crupper, stirrup leathers
    a=np.linspace(1.15,2*pi-1.15,40);O=np.stack([0*a,0*a+1.10,0*a+.150+.10*S(1.2,2.6,np.minimum(a,2*pi-a))],1);D=np.stack([np.sin(a),np.cos(a),0*a],1);G_=[strap(A,O,D,X([[0,0,1.]]),.075,.005,1)]
    p=np.linspace(-1.62,1.62,41);y=1.215-.150*np.cos(p*.93)**1.4;O=np.stack([0*p,y,0*p+.30],1);D=np.stack([np.sin(p),0*p,np.cos(p)],1);G_.append(strap(A,O,D,X([[0,1.,0]]),.036,.010,0,far=.62))
    f=np.linspace(-.165,-.715,26);O=np.stack([0*f,0*f+1.10,f],1);D=np.tile(X([[0,1.,0]]),(26,1));G_.append(strap(A,O,D,X([[1.,0,0]]),.026,.006,0,far=.5));a=np.linspace(-2.35,2.35,15);G_.append(pipe(np.stack([np.sin(a)*.043,1.285-np.cos(a)*-.0+.026*np.cos(a)-.012*np.abs(a),-.735-.010*np.cos(a)-.018*np.abs(a)],1),.0075,0,6))
    o['girth']=G_
    st=[]        # the stirrup hangs from the flap: leather, then a broad iron to put the whole foot on
    y=np.linspace(1.16,.905,10);O=np.stack([0*y,y,0*y+.075],1);D=np.tile(X([[1.,0,0]]),(10,1));P=onskin(A,O,D,.030);P[:,0]=np.maximum(P[:,0],P[0,0]+.004);P=np.stack([P+X([0,0,q])*.013 for q in (-1,1)],1);st.append(grid(P,0));xs=P[-1,0,0];cy=.905
    lx,lz=.058,.085;b=np.linspace(-1,1,9);arch=np.stack([xs+.004+lx*np.sin(b*pi/2),cy-.095+.095*np.cos(b*pi/2)**.8,0*b+.075],1);side=[];
    for sg in (1,-1):         # side plates
        q=np.linspace(0,1,6);w=np.linspace(-1,1,7);side.append(grid(np.stack([np.stack([np.full(7,xs+.004+sg*lx*(.55+.45*k**.5)),np.full(7,cy-.005-.105*k),.075+w*lz*(.12+.88*k**1.2)],1) for k in q]),2))
    fl=np.stack([np.stack([np.full(7,xs+.004+lx*k),np.full(7,cy-.110),.075+np.linspace(-1,1,7)*lz],1) for k in np.linspace(-1,1,4)]);st+=[pipe(arch,.0065,2,5),grid(fl,2),*side];st=[(p[0]+X([.020*0,0,0]),*p[1:]) for p in st];o['stirrup']=both(st)
    # ---- bags behind the saddle, flap over, tied
    def bag(u,v,a,f): q=1-np.abs(u*2-1)**5;w=1-np.abs(v*2-1)**6;return .012+.095*(np.clip(q*w,0,1)**.45)*(.75+.35*v)+.006*S(.40,.36,v)*S(.02,.1,v)
    B=over(A,-.205,-.455,.52,1.42,13,17,bag,shape=lambda F,a,U,V: (F+.012*np.sin(V*3.1)*(U-.5)*-1,a));b=[grid(B,0)];a=np.linspace(-.62,.62,13)
    for f0 in (-.275,-.385): O=np.stack([0*a,0*a+1.10,0*a+f0],1);D=np.stack([np.sin(a),np.cos(a),0*a],1);b.append(strap(A,O,D,X([[0,0,1.]]),.030,.010,0))
    o['bags']=[b[0],flip(b[0]),*b[1:]]
    # ---- bridle
    hp=lambda s,b_,x: np.stack([np.broadcast_to(x,np.shape(s)).astype(float)]*1+[HEAD_O[1]+HEAD_A[1]*s+HEAD_B[1]*b_,HEAD_O[2]+HEAD_A[2]*s+HEAD_B[2]*b_],-1);ha=lambda a: np.stack([np.sin(a),HEAD_B[1]*np.cos(a),HEAD_B[2]*np.cos(a)],-1)
    br=[];A1=HEAD_A[None];off=.0022
    a=np.linspace(0,2*pi,33);br.append(strap(A,hp(0*a+.372,0*a-.030,0.),ha(a),A1,.020,off,0,far=.25,thick=.003))                                         # noseband
    a=np.linspace(-1.55,1.55,23);s=.074-.030*np.abs(a)/1.55;br.append(strap(A,hp(s,0*a-.020,0.),ha(a),A1,.019,off,0,far=.25,thick=.003))                  # browband
    a=np.linspace(-2.35,2.35,31);s=-.018+.060*S(.6,1.6,np.abs(a));br.append(strap(A,hp(s,0*a-.035,0.),ha(a),A1,.021,off+.001,0,far=.30,thick=.003))                 # behind the ears
    a=np.linspace(1.5,2*pi-1.5,29);t=np.minimum(a,2*pi-a);s=.048+.075*S(1.5,3.0,t);br.append(strap(A,hp(s,0*a-.050,0.),ha(a),A1,.015,off+.004*S(1.8,2.6,t),0,far=.34,thick=.003))   # throat
    path=X([[.046,-.030],[.12,-.052],[.21,-.066],[.30,-.066],[.372,-.056],[.430,-.056],[.468,-.060]]);q=np.linspace(0,1,26);cs=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];cs/=cs[-1]
    s_,b_=np.interp(q,cs,path[:,0]),np.interp(q,cs,path[:,1]);O=hp(s_,b_,0.);tw=_n(np.gradient(O,axis=0));w=np.stack([0*q,-tw[:,2],tw[:,1]],1);c=onskin(A,O,np.tile(X([[1.,0,0]]),(26,1)),off,.2)
    v=np.linspace(-1,1,5);P=np.empty((26,5,3))
    for j,k in enumerate(v): P[:,j]=onskin(A,O+w*(.0085*k),np.tile(X([[1.,0,0]]),(26,1)),off+(.003 if abs(k)<.9 else 0),.2)
    ch=grid(P,0);bit=c[-1]+X([.006,0,0]);e=HEAD_A;up=HEAD_B;sh=np.array([bit+up*.022,bit+up*.004,bit-up*.020+e*.004,bit-up*.050+e*.016,bit-up*.078+e*.022])
    side=[ch,ring(bit,e,up,.0205,.0030,2),pipe(sh,[.0035,.0045,.0040,.0034,.0045],2,5)];br+=both(side);m=np.linspace(-1,1,9);br.append(pipe(np.stack([m*bit[0],bit[1]+0*m,bit[2]+0*m],1)-e*.004,.0050,2,5))
    a=np.linspace(-1.35,1.35,15);br.append(pipe(hp(0*a+.462,-.070-.062*np.cos(a),bit[0]*np.sin(a)/np.sin(1.35)),.0026,2,4))                                                                     # the ring under the chin
    o['bridle']=br;rein=bit-up*.076+e*.022+X([.004,0,0])
    # ---- cart harness: a stuffed collar round the base of the neck, wooden hames on it, a pad and girth, traces back
    c0,c1=X([0,1.455,.395]),X([0,1.020,.735]);ax=(c0+c1)/2;d=_n(c0-c1);nn=X([0,-d[2],d[1]]);nn=nn*np.sign(nn[2]);a=np.linspace(0,2*pi,41)[:-1];O=np.tile(ax,(40,1));D=np.stack([np.sin(a),d[1]*np.cos(a),d[2]*np.cos(a)],1);C=onskin(A,O,D,.030,.55);col=pipe(C-nn*.014,.036+.010*np.cos(a)*-1,0,9,True)
    ham=[pipe((C+nn*.018+D*.018)[2:17],np.interp(np.arange(15),[0,2,12,14],[.006,.011,.011,.007]),3,6)];rope=[]
    tr=X([[.262,1.115,.500],[.300,1.105,.330],[.330,1.085,.10],[.345,1.05,-.16],[.335,1.00,-.44],[.330,.96,-.80],[.330,.93,-1.12]]);t=np.linspace(0,1,26);cu=np.linspace(0,1,7);tr=np.stack([np.interp(t,cu,tr[:,i]) for i in range(3)],1);y=tr.copy();y[:,0]=0;q=onskin(A,y,np.tile(X([[1.,0,0]]),(26,1)),.012,.5);tr[:,0]=np.maximum(tr[:,0],q[:,0]);tr[:,0]=np.convolve(np.pad(tr[:,0],2,'edge'),np.ones(5)/5,'valid');rope.append(pipe(tr,.0085,4,6))
    a=np.linspace(0,2*pi,49);O=np.stack([0*a,0*a+1.10,0*a+.12+.10*S(1.6,3.0,np.minimum(a,2*pi-a))],1);D=np.stack([np.sin(a),np.cos(a),0*a],1);o['harness']=[col,*both(ham),*both(rope),strap(A,O,D,X([[0,0,1.]]),.085,.008,0,thick=.010)]
    # ---- a trestle for the saddle when it is off the horse: a rounded rail on four legs [G]
    b=[pipe(np.array([[0,1.372,z] for z in np.linspace(-.34,.40,9)]),.055,3,9)]
    for z,k in ((-.26,-1),(.32,1)):
        for sg in (1,-1): b.append(pipe(np.array([[sg*(.02+.30*t),1.36-.86*t,z+k*.07*t] for t in np.linspace(0,1,6)]),.026,3,7))
        b.append(pipe(np.array([[x,.86,z+k*.04] for x in np.linspace(-.20,.20,5)]),.018,3,6))
    o['stand']=b
    # ---- the bare tree (fuste) the saddle is built on: two bars along the back, one each side of the spine, and the two bows that hold them apart [S: HORSES.md, making a saddle; the shapes G]
    bar=lambda u,v,a,f: .008+.016*S(0,.16,np.minimum(u,1-u))**.5*S(0,.22,np.minimum(v,1-v))**.5;bars=over(A,.268,-.172,.30,.80,18,9,bar,shape=lambda F,a,U,V: (F,a+.05*(U-.5)**2*4*np.sign(a)));o['bars']=both([grid(bars,3)])
    for nm,f0,h,w,g in (('bow1',.222,.140,.66,.055),('bow2',-.128,.122,.80,.050)):      # each its own list, one behind the other: the maker sees them come one by one
        a=np.linspace(-.86,.86,37);t=np.abs(a);D=np.stack([np.sin(a),np.cos(a),0*a],1);lo=.010+g*S(.42,.10,t);hi=np.maximum(lo+.004,.024+h*np.clip(np.cos(np.clip(t/w,0,1)*pi/2),0,1)**.62*S(.90,.70,t));q=[]
        for e,k in ((-.013,1),(.013,1)):
            O=np.stack([0*a,0*a+1.10,0*a+f0+e],1);q.append((onskin(A,O,D,lo),onskin(A,O,D,hi)))
        (a0,b0),(a1,b1)=q;m0,m1=(a0+b0)/2,(a1+b1)/2
        o[nm]=[grid(np.stack([a0,m0,b0],1),3),grid(np.stack([b0,(b0+b1)/2+D*.003,b1],1),3),grid(np.stack([b1,m1,a1],1),3),grid(np.stack([a1,a0],1),3)]
    # ---- what the maker holds. Built round their own middle: x to the right, y away from the work, f away from the maker [G: a shave with two handles and a needle are the same tools everywhere; no picture of an island one]
    sk=lambda *q: np.array(q,float)
    x=np.linspace(-.135,.135,13);e=.0035*(1-(x/.135)**2);bl=np.stack([np.stack([x,0*x+.004,0*x-.018-e],1),np.stack([x,0*x+.0035,0*x+.010],1),np.stack([x,0*x-.0035,0*x+.010],1),np.stack([x,0*x+.001,0*x-.019-e],1)],1);K_=[grid(np.concatenate([bl,bl[:,:1]],1),2)]      # the edge faces the maker: it is drawn
    for g_ in (1,-1): K_+=[pipe(sk((g_*.130,0,.006),(g_*.150,0,.004),(g_*.158,.002,-.014),(g_*.160,.004,-.040)),[.0055,.0050,.0045,.0040],2,6),pipe(sk((g_*.160,.004,-.034),(g_*.160,.005,-.060),(g_*.161,.006,-.095),(g_*.161,.007,-.125),(g_*.161,.007,-.134)),[.0110,.0145,.0155,.0135,.0040],3,8)]
    o['knife']=K_
    o['needle']=[pipe(sk((0,0,-.036),(0,0,-.030),(0,0,0),(0,0,.030),(0,0,.040)),[.0014,.0020,.0018,.0012,.0002],2,6)]
    o['thread']=[pipe(sk((0,0,0),(0,.33,0),(0,.66,0),(0,1.,0)),.0011,4,4)]
    rg=np.random.default_rng(7);o['straw']=[pipe(np.stack([rg.normal(0,.016)+np.linspace(-1,1,6)*rg.uniform(.05,.085)+rg.normal(0,.004,6),np.abs(rg.normal(0,.013))+.010*np.sin(np.linspace(0,3,6)+rg.uniform(0,6)),np.cumsum(rg.normal(0,.006,6))+rg.normal(0,.018)],1),.0016,4,4) for _ in range(38)]
    # a green stick bent over the back where the saddle's front bow will stand: her shape, to take to the wood
    a=np.linspace(-1.18,1.18,31);o['gauge']=[pipe(onskin(A,np.stack([0*a,0*a+1.10,0*a+.19],1),np.stack([np.sin(a),np.cos(a),0*a],1),.012),.0085*(1-.35*np.linspace(0,1,31)),3,7)]
    # ---- a halter of soft rope: round the nose, up both cheeks, behind the ears; nothing under the throat (on a bent neck it ran into the skin); the rope to lead by is tied under the chin [S: Rufus, HORSES.md 6]
    a=np.linspace(0,2*pi,41)[:-1];nose=onskin(A,hp(0*a+.335,0*a-.030,0.),ha(a),.0062,.25);H_=[pipe(nose,.0068,4,6,True)]
    a=np.linspace(-1.58,1.58,29);s=-.018+.064*S(.6,1.58,np.abs(a));H_.append(pipe(onskin(A,hp(s,0*a-.035,0.),ha(a),.0062,.30),.0068,4,6))
    q=np.linspace(0,1,24);s_=.046+q*(.335-.046);b_=np.interp(q,[0,.3,.65,1],[-.030,-.058,-.070,-.062]);side=onskin(A,hp(s_,b_,0.),np.tile(X([[1.,0,0]]),(24,1)),.0062,.2);H_+=both([pipe(side,.0068,4,6)])
    chin=nose[20];dn=-HEAD_B;H_+=[ring(chin+dn*.010,HEAD_A,X([1.,0,0]),.012,.0085,4),pipe(np.stack([chin+dn*k for k in (.004,.014,.024,.036)]),[.010,.0135,.0125,.008],4,7)]
    o['halter']=H_;o['_knot']=chin+dn*.036
    return o,rein
