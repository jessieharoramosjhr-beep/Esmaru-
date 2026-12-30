"""The goat's body as one closed skin: bones and muscles as soft solids that melt into each other, cut out with marching cubes.
Half of it is described (its right side, x > 0); the other half is the mirror image. shape() -> points, triangles, and how near each point lies to each bone's own solids."""
import numpy as np, numba as nb
from skeleton import N,REST,HEAD_O,HEAD_A,HEAD_B,head

ROWS=[]          # kind, bone, k, sign, 16 numbers
def _n(b): return N[b] if b in N else N[b+'R']      # a limb's solids are its right side's
def _add(kind,bone,k,sign,*v): ROWS.append([kind,_n(bone),k,sign]+list(v)+[0.]*(16-len(v)))
def cone(bone,a,b,ra,rb,k=.02,sign=1): _add(0,bone,k,sign,*a,*b,ra,rb)
def ell(bone,c,r,pitch=0.,k=.02,sign=1,yaw=0.): _add(1,bone,k,sign,*c,*r,np.sin(pitch),np.cos(pitch),np.sin(yaw),np.cos(yaw))
LOFTS=[]         # bone list, k, array (points, 7): y, f, half width, up, down, squareness, and the direction "up" follows from the line
def loft(bones,k,pts): LOFTS.append(([N[b] for b in bones],k,np.array(pts,float)))
def P(n): return REST[N[n]]

def describe():
    ROWS.clear();LOFTS.clear()
    # ---- trunk: y, f, half width, up, down (croup to breastbone)
    loft(['pelvis','loin','back','chest'],.030,[
        (.585,-.392,.030,.040,.050),(.590,-.360,.062,.072,.085),(.600,-.310,.086,.086,.120),(.600,-.250,.096,.089,.150),(.592,-.190,.104,.092,.178),(.580,-.120,.116,.099,.208),
        (.568,-.040,.122,.106,.216),(.560,.040,.116,.114,.206),(.556,.110,.103,.126,.192),(.556,.170,.090,.138,.182),(.548,.220,.080,.143,.166),(.532,.270,.070,.130,.134),(.515,.315,.050,.092,.085),(.505,.342,.026,.050,.045)])
    ell('belly',(.045,.430,-.055),(.075,.082,.170),.05,.05)                    # the gut hangs low and a little to the sides
    ell('chest',(.000,.402,.215),(.045,.040,.105),-.10,.035)                   # breastbone
    cone('chest',(.012,.690,.205),(.010,.664,.060),.016,.012,.018);cone('back',(.008,.666,.060),(.008,.668,-.110),.011,.011,.016);cone('loin',(.008,.668,-.110),(.010,.678,-.230),.012,.014,.016)
    ell('pelvis',(.070,.656,-.212),(.020,.017,.030),.2,.022)                    # hip bone
    ell('pelvis',(.044,.592,-.382),(.017,.019,.020),0,.020)                     # pin bone
    ell('loin',(.116,.560,-.205),(.032,.060,.040),.35,.035,-1)                  # the hollow of the flank
    # ---- shoulder and foreleg
    cone('scapula',(.044,.655,.185),(.074,.492,.285),.026,.034,.030)
    cone('scapula',(.060,.610,.165),(.086,.500,.225),.024,.036,.030)
    ell('humerus',(.088,.452,.205),(.030,.062,.048),.55,.030)                   # triceps
    cone('humerus',(.080,.487,.288),(.076,.392,.190),.036,.029,.026)
    ell('chest',(.034,.470,.300),(.036,.058,.034),.1,.030)                      # breast muscle
    cone('radius',(.075,.388,.176),(.072,.330,.186),.030,.0255,.018);cone('radius',(.072,.330,.186),(.067,.232,.188),.0245,.0150,.014)
    ell('radius',(.074,.402,.150),(.012,.020,.012),0,.012)                      # point of the elbow
    cone('radius',(.071,.345,.170),(.066,.235,.172),.013,.0075,.010)
    ell('cannon',(.066,.214,.189),(.0185,.024,.0190),0,.010);ell('cannon',(.066,.212,.170),(.010,.014,.008),0,.008)
    cone('cannon',(.0655,.200,.189),(.064,.100,.183),.0128,.0125,.008);cone('cannon',(.0655,.196,.176),(.064,.100,.168),.0062,.0072,.006)
    leg('',.064,.180,.204,.0)
    # ---- haunch and hind leg
    ell('femur',(.066,.545,-.268),(.050,.092,.092),-.25,.035)
    cone('femur',(.074,.560,-.290),(.094,.420,-.190),.052,.043,.030)
    cone('femur',(.062,.565,-.345),(.076,.440,-.275),.040,.034,.030)            # behind the thigh
    ell('femur',(.050,.480,-.235),(.036,.070,.060),-.3,.030)
    ell('tibia',(.094,.418,-.166),(.022,.026,.018),0,.016)                      # kneecap
    cone('tibia',(.090,.415,-.188),(.078,.335,-.252),.037,.0265,.020);cone('tibia',(.078,.335,-.252),(.067,.258,-.312),.0245,.0150,.014)
    cone('tibia',(.077,.375,-.268),(.067,.284,-.349),.016,.0066,.012)           # the cord above the hock
    ell('metatarsus',(.066,.250,-.322),(.0165,.026,.0200),.3,.010);cone('metatarsus',(.066,.252,-.336),(.066,.283,-.352),.0098,.0090,.008)
    cone('metatarsus',(.0655,.236,-.320),(.064,.100,-.303),.0132,.0125,.008);cone('metatarsus',(.0655,.246,-.342),(.064,.100,-.317),.0066,.0074,.006)
    leg('h',.064,-.302,-.277,.0)
    # ---- neck
    loft(['chest','neck1','neck2','neck3','head'],.030,[(.560,.215,.066,.100,.120),(.592,.275,.055,.076,.090),(.655,.325,.044,.058,.064),(.720,.366,.038,.050,.053),(.780,.400,.037,.048,.049),(.826,.424,.036,.043,.044)])
    cone('neck1',(.022,.470,.318),(.016,.660,.372),.022,.014,.020);cone('neck3',(.016,.660,.372),(.010,.770,.440),.014,.013,.016)   # the windpipe and the long muscle beside it
    # ---- head: s along the face, b out of the forehead, half width, up, down
    H=[(-.012,-.004,.024,.022,.030),(.010,.000,.035,.034,.044),(.036,.004,.0405,.037,.052),(.062,.004,.0425,.036,.053),(.088,.002,.0375,.031,.046),(.115,-.001,.0300,.0265,.0375),(.145,-.004,.0245,.0225,.0300),(.172,-.0065,.0222,.0200,.0250),(.196,-.009,.0212,.0175,.0220),(.211,-.011,.0165,.0130,.0170),(.219,-.0125,.0080,.0065,.0090)]
    loft(['head'],.010,[(*(head(s,b)[1:]),w,u,d) for s,b,w,u,d in H])
    h=lambda s,b,x=0.: tuple(head(s,b,x));pit=-np.arcsin(HEAD_A[1])*-1
    ell('head',h(.066,.0235,.0345),(.0105,.0070,.0200),pit,.008)               # the ridge over the eye
    ell('head',h(.104,-.006,.0310),(.0060,.0070,.0230),pit,.010)               # cheekbone, running forward
    ell('head',h(.034,.030,.013),(.0160,.0150,.0190),pit,.012)                 # where the horns sit
    ell('jaw',h(.050,-.036,.0290),(.0120,.0250,.0260),pit,.014)                # chewing muscle
    cone('jaw',h(.066,-.050,.018),h(.150,-.0345,.0085),.0095,.0075,.010)       # the branch of the lower jaw
    ell('jaw',h(.188,-.0265,.0060),(.0120,.0068,.0180),pit,.007)               # lower lip and chin
    ell('head',h(.200,-.0100,.0125),(.0088,.0092,.0140),pit,.007)              # wing of the nose
    ell('head',h(.202,-.0195,.0100),(.0090,.0060,.0130),pit,.005)              # upper lip
    E=head(.078,.0120,.0395)                                                    # the eye, 25 mm across
    ell('head',tuple(E+HEAD_A*0+np.array([-.0012,0,0])),(.0165,.0150,.0172),pit,.005)
    ell('head',tuple(E+np.array([.0128,0,0])),(.0128,.0082,.0132),pit-.18,.0022,-1)   # the opening between the lids
    ell('head',h(.2105,-.0065,.0120),(.0042,.0026,.0066),pit+.75,.0025,-1,.45)       # nostril
    cone('jaw',h(.150,-.0232,.0260),h(.224,-.0218,.0000),.0011,.0012,.0016,-1);cone('jaw',h(.206,-.0222,.0170),h(.226,-.0218,.000),.0011,.0012,.0016,-1)   # the line of the mouth
    cone('head',h(.2235,-.004,0),h(.2205,-.0200,0),.0010,.0010,.0018,-1)        # the split in the upper lip
    # ---- tail and udder
    cone('tail',(0,.648,-.372),(0,.652,-.425),.019,.013,.018);cone('tailtip',(0,.652,-.425),(0,.640,-.480),.012,.007,.012)
    ell('udder',(.030,.420,-.232),(.036,.052,.050),.1,.022);cone('udder',(.036,.392,-.224),(.043,.350,-.214),.0165,.0085,.016)

def leg(h,x,ff,fc,_):
    """From the fetlock down: two toes with a hoof each, the pair of small claws behind."""
    pa,ho=h+'pastern',h+'hoof';d=1.
    ell(pa,(x,.088,ff-.001),(.0170,.0190,.0180),0,.009);ell(pa,(x,.084,ff-.016),(.0110,.0120,.0080),0,.007)
    for s in (-1,1):
        cone(pa,(x+s*.0055,.086,ff+.002),(x+s*.0088,.042,fc-.004),.0118,.0105,.006)
        cone(pa,(x+s*.0100,.076,ff-.019),(x+s*.0118,.064,ff-.023),.0050,.0030,.003)     # dewclaw
        c=x+s*.0108
        cone(ho,(c,.0290,fc-.008),(c+s*.0003,.0105,fc+.026),.0112,.0068,.005);cone(ho,(c,.0240,fc-.020),(c,.0092,fc-.013),.0098,.0088,.006);cone(ho,(c,.0092,fc-.013),(c+s*.0006,.0080,fc+.022),.0092,.0080,.005)
        cone(ho,(c,.0360,fc-.012),(c,.0330,fc+.004),.0116,.0112,.004)                    # the band where hair ends and horn begins

@nb.njit(fastmath=True)
def _prim(r,x,y,f):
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
    al=py*uy+pz*uz;h=py*uz-pz*uy;s=t*t*(3-2*t)*.5+t*.5
    w=L[i,2]+(L[i+1,2]-L[i,2])*s;v=(L[i,3]+(L[i+1,3]-L[i,3])*s) if h>0 else (L[i,4]+(L[i+1,4]-L[i,4])*s)
    a,b=x/w,h/v;k0=np.sqrt(a*a+b*b);a/=w;b/=v;k1=np.sqrt(a*a+b*b);d=k0*(k0-1.)/k1 if k1>1e-6 else -min(w,v)
    if al>0 and i==n-2 and t>=1. or al<0 and i==0 and t<=0.: d=np.sqrt(max(d,0.)**2+al*al) if d>0 else max(d,abs(al))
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
def packed():
    describe();R=np.array(ROWS,float);LL=np.concatenate([l[2] for l in LOFTS]);LN=np.array([len(l[2]) for l in LOFTS]);LK=np.array([l[1] for l in LOFTS]);return R,LL,LN,LK
def cut(step,box=None):
    from skimage.measure import marching_cubes
    A=packed();lo,hi=box or ((-.170,-.004,-.500),(.170,.900,.620));xs,ys,fs=(np.arange(l,h+step,step) for l,h in zip(lo,hi))
    G=grid(*A,xs,ys,fs);v,t,_,_=marching_cubes(G,0.,spacing=(step,)*3);v=v+np.array(lo);n=np.empty_like(v);snap(*A,v,n,2);return v,t[:,::-1].copy(),n
