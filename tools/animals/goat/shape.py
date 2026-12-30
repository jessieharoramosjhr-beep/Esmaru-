"""The goat's body as one closed skin: bones and muscles as soft solids that melt into each other, cut out with marching cubes.
Half of it is described (its right side, x > 0); the other half is the mirror image. shape() -> points, triangles, and how near each point lies to each bone's own solids."""
import numpy as np, numba as nb
from skeleton import N,REST,HEAD_O,HEAD_A,HEAD_B,head
import skeleton as SK

ROWS=[]          # kind, bone, k, sign, 16 numbers
def _n(b): return N[b] if b in N else N[b+'R']      # a limb's solids are its right side's
def _add(kind,bone,k,sign,*v): ROWS.append([kind,_n(bone),k,sign]+list(v)+[0.]*(16-len(v)))
def cone(bone,a,b,ra,rb,k=.02,sign=1): _add(0,bone,k,sign,*a,*b,ra,rb)
def ell(bone,c,r,pitch=0.,k=.02,sign=1,yaw=0.): _add(1,bone,k,sign,*c,*r,np.sin(pitch),np.cos(pitch),np.sin(yaw),np.cos(yaw))
LOFTS=[]         # bone list, k, array (points, 6): y, f, half width, up, down, pear (how much narrower the top is than the bottom)
def loft(bones,k,pts,pear=0.):
    """a tube along a line in the middle plane, its points joined by a smooth curve"""
    from scipy.interpolate import PchipInterpolator,CubicSpline
    q=np.array([list(p)+([pear] if len(p)==5 else []) for p in pts],float);s=np.r_[0,np.cumsum(np.hypot(np.diff(q[:,0]),np.diff(q[:,1])))]
    n=int(max(24,min(90,s[-1]/.008)));S=np.linspace(0,s[-1],n);o=np.empty((n,6));o[:,:2]=CubicSpline(s,q[:,:2])(S);o[:,2:]=PchipInterpolator(s,q[:,2:])(S);LOFTS.append(([N[b] for b in bones],k,o))
def hoof(bone,c,s,k=.002,g=1.): _add(2,bone,k,1,*c,s,g)
def P(n): return REST[N[n]]

def describe(buck=False):
    ROWS.clear();LOFTS.clear();B=1. if buck else 0.
    # ---- trunk: y, f, half width, up, down (croup to breastbone)
    loft(['pelvis','loin','back','chest'],.030,[
        (.582,-.372,.058,.060,.074),(.598,-.320,.084,.084,.112),(.602,-.260,.096,.088,.138),(.596,-.190,.105,.090,.160),(.584,-.115,.115,.096,.186+.006*B),
        (.570,-.035,.121,.104,.202+.008*B),(.562,.045,.117,.112,.200+.012*B),(.557,.115,.106,.124,.190+.014*B),(.556,.175,.094+.004*B,.136,.182+.014*B),(.546,.225,.083+.007*B,.138,.166+.012*B),(.530,.272,.070+.012*B,.124,.134+.010*B),(.512,.314,.050+.012*B,.088,.088+.008*B),(.500,.344,.020+.010*B,.036,.036)],.16)
    if not buck: ell('belly',(.042,.432,-.060),(.074,.074,.165),.05,.05)            # the gut hangs low and a little to the sides
    ell('chest',(.000,.402-.010*B,.215),(.050+.01*B,.044,.110),-.10,.055)           # breastbone
    cone('chest',(.009,.662,.262),(.009,.686,.170),.012,.014,.040);cone('chest',(.009,.686,.170),(.008,.669,.060),.014,.011,.022);cone('back',(.007,.670,.060),(.007,.670,-.110),.0095,.0095,.018);cone('loin',(.007,.670,-.110),(.009,.680,-.230),.010,.012,.018)
    ell('pelvis',(.066,.660,-.218),(.022,.014,.034),.25,.034)                       # hip bone
    ell('pelvis',(.040,.598,-.392),(.018,.018,.018),0,.028)                         # pin bone
    ell('loin',(.154,.590,-.185),(.060,.060,.050),.35,.050,-1)                      # the hollow of the flank
    # ---- shoulder and foreleg
    cone('scapula',(.034,.634,.185),(.066,.496,.268),.024,.032+.004*B,.044)
    cone('scapula',(.052,.596,.165),(.084,.500,.225),.024,.038,.040)
    ell('humerus',(.086,.456,.205),(.031,.064,.052),.55,.036)                       # triceps
    cone('humerus',(.066,.494,.268),(.074,.392,.190),.032+.003*B,.030,.050)
    ell('chest',(.034,.470,.298),(.040+.006*B,.064,.036),.1,.050)                   # breast muscle
    cone('radius',(.075,.388,.176),(.072,.325,.187),.0330,.0285,.022);cone('radius',(.072,.325,.187),(.067,.232,.188),.0272,.0172,.018)
    ell('radius',(.074,.402,.150),(.012,.020,.012),0,.016)                          # point of the elbow
    cone('radius',(.071,.345,.170),(.066,.235,.173),.0125,.0072,.012)
    ell('cannon',(.066,.214,.190),(.0190,.0255,.0190),0,.012);ell('cannon',(.066,.210,.171),(.0095,.0130,.0072),0,.009)
    cone('cannon',(.0655,.200,.189),(.064,.100,.183),.0144,.0140,.009);cone('cannon',(.0655,.196,.177),(.064,.100,.169),.0066,.0076,.008)
    leg('',.064,.180,.204)
    # ---- haunch and hind leg
    ell('femur',(.064,.548,-.268),(.050,.092,.094),-.25,.045)
    cone('femur',(.072,.560,-.290),(.092,.420,-.190),.053,.044,.040)
    cone('femur',(.058,.570,-.350),(.074,.435,-.280),.041,.036,.040)                # behind the thigh
    ell('femur',(.046,.480,-.245),(.036,.075,.066),-.3,.040)
    ell('tibia',(.092,.420,-.168),(.020,.026,.016),0,.022)                          # kneecap
    cone('tibia',(.089,.415,-.190),(.078,.335,-.254),.040,.0300,.026);cone('tibia',(.078,.335,-.254),(.067,.258,-.312),.0280,.0170,.018)
    cone('tibia',(.077,.372,-.272),(.067,.290,-.342),.0180,.0078,.022)              # the cord above the hock
    cone('tibia',(.074,.350,-.268),(.067,.276,-.328),.0100,.0070,.018)              # and the skin between cord and bone
    ell('metatarsus',(.066,.250,-.322),(.0170,.0265,.0205),.3,.012);cone('metatarsus',(.066,.252,-.336),(.066,.285,-.350),.0100,.0092,.012)
    cone('metatarsus',(.0655,.236,-.320),(.064,.100,-.303),.0148,.0140,.009);cone('metatarsus',(.0655,.246,-.341),(.064,.100,-.316),.0070,.0078,.009)
    leg('h',.064,-.302,-.277)
    # ---- neck
    loft(['chest','neck1','neck2','neck3','head'],.042,[(.552,.195,.050,.086,.100),(.572,.240,.060+.010*B,.094+.008*B,.112+.012*B),(.610,.288,.054+.014*B,.076+.014*B,.090+.018*B),(.665,.330,.046+.014*B,.060+.016*B,.068+.018*B),(.722,.366,.041+.013*B,.051+.014*B,.057+.015*B),(.780,.398,.039+.010*B,.047+.009*B,.052+.011*B),(.816,.416,.035+.005*B,.034,.046+.006*B)],.10)
    cone('neck1',(.018,.480,.318),(.014,.660,.376),.022,.014,.030);cone('neck3',(.014,.660,.376),(.010,.768,.440),.014,.013,.024)   # the windpipe
    # ---- head: s along the face, b out of the forehead, half width, up, down; wider above than below
    H=[(-.022,-.008,.016,.016,.022),(-.010,-.004,.030,.027,.038),(.010,.000,.0395,.0350,.050),(.034,.003,.0455,.0385,.060),(.058,.004,.0485,.0380,.065),(.080,.003,.0475,.0350,.063),(.102,.001,.0415,.0312,.0565),(.126,-.002,.0355,.0282,.0500),(.150,-.004,.0315,.0258,.0445),(.172,-.006,.0298,.0236,.0395),(.192,-.008,.0285,.0212,.0335),(.207,-.0095,.0235,.0168,.0250)]
    loft(['head'],.010,[(*(head(s,b)[1:]),w,u,d) for s,b,w,u,d in H],-.16)
    h=lambda s,b,x=0.: tuple(head(s,b,x));pit=np.arcsin(-HEAD_A[1])
    ell('head',h(.066,.0255,.0365),(.0120,.0065,.0210),pit,.012)                   # the ridge over the eye
    ell('head',h(.108,-.0100,.0350),(.0060,.0065,.0290),pit,.014)                  # cheekbone, running forward
    ell('head',h(.034,.0290,.014+.006*B),(.0190+.004*B,.0120,.0220+.004*B),pit,.022)             # where the horns sit, and the domed brow
    ell('jaw',h(.052,-.0340,.0300),(.0120,.0260,.0280),pit,.018)                   # chewing muscle
    cone('jaw',h(.060,-.0580,.0170),h(.160,-.0440,.0110),.0095,.0085,.018)         # the branch of the lower jaw
    ell('jaw',h(.186,-.0385,.0050),(.0160,.0085,.0200),pit,.010)                   # lower lip and chin
    ell('head',h(.196,-.0060,.0145),(.0120,.0125,.0160),pit,.010)                  # wing of the nose
    ell('head',h(.198,-.0225,.0095),(.0150,.0105,.0160),pit,.016)                  # upper lip
    E=head(.080,.0130,.0445)                                                        # the eye, 25 mm across
    ell('head',tuple(E+np.array([-.0035,0,0])),(.0150,.0150,.0180),pit,.007)
    ell('head',tuple(E+np.array([.0105,0,0])),(.0130,.0084,.0140),pit-.16,.0024,-1)   # the opening between the lids
    #  (the nostril itself is painted: carved this small it folded when the mesh was thinned)
    # ell('head',h(.2095,-.0030,.0155),(.0060,.0026,.0075),pit+.85,.0024,-1,.55)     # nostril
    ell('jaw',h(.206,-.0335,.000),(.0360,.0030,.0520),pit-.035,.0022,-1)   # the line of the mouth
    # cone('head',h(.2215,-.012,0),h(.2185,-.0290,0),.0012,.0014,.0022,-1)            # the split in the upper lip
    # ---- tail, udder or purse
    cone('tail',(0,.642,-.372),(0,.655,-.425),.020,.013,.024);cone('tailtip',(0,.655,-.425),(0,.665,-.478),.012,.007,.012)
    if buck: ell('udder',(.016,.432,-.262),(.026,.056,.034),.08,.014);ell('udder',(.013,.470,-.255),(.022,.040,.030),0,.024)
    else: ell('udder',(.026,.432,-.236),(.034,.040,.044),.1,.024);cone('udder',(.032,.408,-.228),(.036,.380,-.220),.0125,.0065,.014)

def leg(h,x,ff,fc):
    """From the fetlock down: two toes with a hoof each, the pair of small claws behind."""
    pa,ho=h+'pastern',h+'hoof'
    ell(pa,(x,.088,ff-.001),(.0178,.0195,.0180),0,.010);ell(pa,(x,.084,ff-.016),(.0115,.0120,.0080),0,.008)
    for s in (-1,1):
        cone(pa,(x+s*.0055,.086,ff+.002),(x+s*.0095,.040,fc-.006),.0122,.0112,.007)
        cone(pa,(x+s*.0100,.076,ff-.018),(x+s*.0115,.065,ff-.022),.0052,.0032,.004)     # dewclaw
        hoof(ho,(x+s*.0118,0.,fc-.004),s)
        cone(ho,(x+s*.0112,.0340,fc-.016),(x+s*.0112,.0345,fc+.002),.0112,.0106,.005)    # the band where hair ends and horn begins

@nb.njit(fastmath=True)
def _smax(a,b,k):
    h=k-abs(a-b);m=a if a>b else b
    return m if h<=0 else m+h*h/(4*k)
@nb.njit(fastmath=True)
def _prim(r,x,y,f):
    if r[0]==2:      # one claw: flat sole, sloping front wall, narrowing to the toe
        g=r[8] if r[8]>0 else 1.;px,py,pz=(x-r[4])/g,(y-r[5])/g,(f-r[6])/g;q=max(0.,pz)/.030;hw=(.0112-.0045*q*q)*(1.-.10*py/.03)     # r[8]: a bigger claw (the bull's)
        a=(pz-.0300+py*.72)*.81;b=-.0215-pz;c=abs(px+r[7]*.0012*q)-hw;e=(py-.0315-.10*pz)*.98
        return g*_smax(_smax(_smax(a,b,.007),_smax(c,-py,.0022),.005),e,.004)
    if r[0]==0:
        ax,ay,az,bx,by,bz,ra,rb=r[4],r[5],r[6],r[7],r[8],r[9],r[10],r[11]
        ux,uy,uz=bx-ax,by-ay,bz-az;px,py,pz=x-ax,y-ay,f-az;l2=ux*ux+uy*uy+uz*uz
        t=(px*ux+py*uy+pz*uz)/l2;t=0. if t<0 else 1. if t>1 else t
        dx,dy,dz=px-ux*t,py-uy*t,pz-uz*t;return np.sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*t)
    px,py,pz=x-r[4],y-r[5],f-r[6];s,c,sy,cy=r[10],r[11],r[12],r[13]
    q=pz*c-py*s;w=py*c+pz*s;px,q=px*cy-q*sy,q*cy+px*sy          # pitch: nose down is positive
    a,b,e=px/r[7],w/r[8],q/r[9];k0=np.sqrt(a*a+b*b+e*e);a/=r[7];b/=r[8];e/=r[9];k1=np.sqrt(a*a+b*b+e*e)
    return k0*(k0-1.)/k1 if k1>1e-9 else -min(r[7],r[8],r[9])
@nb.njit(fastmath=True)
def _loft(L,x,y,f):
    """distance to a tube along a line in the middle plane, and where along the line (0 to number of points - 1)"""
    n=L.shape[0];best=1e9;bi=0;bt=0.
    for i in range(n-1):
        uy,uz=L[i+1,0]-L[i,0],L[i+1,1]-L[i,1];py,pz=y-L[i,0],f-L[i,1];t=(py*uy+pz*uz)/(uy*uy+uz*uz);t=0. if t<0 else 1. if t>1 else t
        d=(py-uy*t)**2+(pz-uz*t)**2
        if d<best: best=d;bi=i;bt=t
    i=bi;t=bt;uy,uz=L[i+1,0]-L[i,0],L[i+1,1]-L[i,1]
    if i>0 and t<.5: q=.5-t;uy+=(L[i,0]-L[i-1,0]-uy)*q;uz+=(L[i,1]-L[i-1,1]-uz)*q
    if i<n-2 and t>.5: q=t-.5;uy+=(L[i+2,0]-L[i+1,0]-uy)*q;uz+=(L[i+2,1]-L[i+1,1]-uz)*q
    l=np.sqrt(uy*uy+uz*uz);uy/=l;uz/=l;py,pz=y-(L[i,0]+(L[i+1,0]-L[i,0])*t),f-(L[i,1]+(L[i+1,1]-L[i,1])*t)
    al=py*uy+pz*uz;h=py*uz-pz*uy
    w=L[i,2]+(L[i+1,2]-L[i,2])*t;v=(L[i,3]+(L[i+1,3]-L[i,3])*t) if h>0 else (L[i,4]+(L[i+1,4]-L[i,4])*t)
    q=h/v;q=-1.2 if q<-1.2 else 1.2 if q>1.2 else q;w=w*(1.-L[i,5]*q)
    c=al/min(w,v) if (al>0 and i==n-2 and t>=1. or al<0 and i==0 and t<=0.) else 0.
    a,b=x/w,h/v;k0=np.sqrt(a*a+b*b+c*c);a/=w;b/=v;c/=min(w,v);k1=np.sqrt(a*a+b*b+c*c);d=k0*(k0-1.)/k1 if k1>1e-6 else -min(w,v)
    return d,i+t
@nb.njit(fastmath=True)
def _smin(a,b,k):
    h=k-abs(a-b)
    if h<=0: return a if a<b else b
    return (a if a<b else b)-h*h/(4*k)
@nb.njit(fastmath=True)
def field(R,LL,LN,LK,x,y,f):
    x=abs(x);d=1e9;o=0
    for l in range(LN.shape[0]):
        q,_=_loft(LL[o:o+LN[l]],x,y,f);o+=LN[l];d=_smin(d,q,LK[l])
    for i in range(R.shape[0]):
        if R[i,3]>0: d=_smin(d,_prim(R[i],x,y,f),R[i,2])
    for i in range(R.shape[0]):
        if R[i,3]<0: d=-_smin(-d,_prim(R[i],x,y,f),R[i,2])
    return d
@nb.njit(parallel=True,fastmath=True)
def grid(R,LL,LN,LK,xs,ys,fs):
    G=np.empty((xs.size,ys.size,fs.size),np.float32)
    for i in nb.prange(xs.size*ys.size):
        a,b=i//ys.size,i%ys.size
        for c in range(fs.size): G[a,b,c]=field(R,LL,LN,LK,xs[a],ys[b],fs[c])
    return G
@nb.njit(parallel=True,fastmath=True)
def snap(R,LL,LN,LK,V,Nn,turns):
    """points onto the skin, and the skin's direction there"""
    e=.0006
    for i in nb.prange(V.shape[0]):
        for t in range(turns+1):
            x,y,f=V[i,0],V[i,1],V[i,2];d=field(R,LL,LN,LK,x,y,f)
            gx=field(R,LL,LN,LK,x+e,y,f)-field(R,LL,LN,LK,x-e,y,f);gy=field(R,LL,LN,LK,x,y+e,f)-field(R,LL,LN,LK,x,y-e,f);gz=field(R,LL,LN,LK,x,y,f+e)-field(R,LL,LN,LK,x,y,f-e)
            l=np.sqrt(gx*gx+gy*gy+gz*gz)+1e-12;gx/=l;gy/=l;gz/=l
            if t<turns:
                d=max(-.003,min(.003,d));V[i,0]-=gx*d;V[i,1]-=gy*d;V[i,2]-=gz*d
            else: Nn[i,0]=gx;Nn[i,1]=gy;Nn[i,2]=gz
@nb.njit(parallel=True,fastmath=True)
def near(R,LL,LN,LB,LS,V,nb_):
    """how far each point is from the solids of each bone; a tube shares its points among its bones by where along it they lie"""
    D=np.full((V.shape[0],nb_),9.,np.float32)
    for i in nb.prange(V.shape[0]):
        x,y,f=abs(V[i,0]),V[i,1],V[i,2];o=0;s=0
        for l in range(LN.shape[0]):
            q,t=_loft(LL[o:o+LN[l]],x,y,f);m=LS[l];o+=LN[l]
            for b in range(m):
                c=LB[s+b];D[i,int(c)]=min(D[i,int(c)],q)
            s+=m
        for j in range(R.shape[0]):
            if R[j,3]>0:
                b=int(R[j,1]);D[i,b]=min(D[i,b],_prim(R[j],x,y,f))
    return D
def packed(buck=False):
    describe(buck);R=np.array(ROWS,float);LL=np.concatenate([l[2] for l in LOFTS]);LN=np.array([len(l[2]) for l in LOFTS]);LK=np.array([l[1] for l in LOFTS]);return R,LL,LN,LK
def cut(step,box=None,buck=False,smooth=10):
    """the right half of the body, open along the middle plane x = 0"""
    from skimage.measure import marching_cubes
    import scipy.sparse as sp
    A=packed(buck);lo,hi=box or ((0.,-.006,-.520),(.170,.900,.640));xs,ys,fs=(np.arange(l,h+step,step) for l,h in zip(lo,hi))
    G=grid(*A,xs,ys,fs);v,t,_,_=marching_cubes(G,0.,spacing=(step,)*3);v=v+np.array(lo);t=t.copy();mid=v[:,0]<1e-7
    n=np.empty_like(v);snap(*A,v,n,2);v[mid,0]=0.
    # the rings a bent tube leaves are ironed out, but not on the face and the feet, where every edge is meant
    E=np.r_[t[:,:2],t[:,1:],t[:,[2,0]]];E=np.r_[E,E[:,::-1]];W=sp.csr_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(v),)*2);W.data[:]=1.;W=sp.diags(1/np.asarray(W.sum(1)).ravel())@W
    s=(v-HEAD_O)@HEAD_A;k=np.clip((v[:,1]-.10)/.05,0,1)*np.where((s>.03)&(v[:,1]>.6),0.,1.);k=k if not hasattr(SK,'soft') else SK.soft(v);k=k[:,None]      # soft: another animal says itself where nothing may be ironed
    for i in range(smooth):
        for m in (.55,-.57): v=v+(W@v-v)*m*k;v[mid,0]=0.
    n=normals(v,t,mid);return v,t,n
def normals(v,t,mid=None):
    c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);n=np.zeros_like(v)
    for i in range(3): np.add.at(n,t[:,i],c)
    if mid is not None: n[mid,0]=0.
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def mirror(v,t,n):
    """the other half, sharing the points on the middle plane"""
    m=np.where(v[:,0]>0)[0];w=np.arange(len(v));w[m]=len(v)+np.arange(len(m));f=np.array([-1,1,1]);return np.r_[v,v[m]*f],np.r_[t,w[t][:,::-1]],np.r_[n,n[m]*f]
