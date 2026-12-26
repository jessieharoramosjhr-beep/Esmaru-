"""from the elastic body to his skin: carried along, the crumples of the coarse cubes taken out, the outline made one line, his own small forms put back"""
from look import *
TR=ME+'/truth/'
class Carry(Lattice):
    carry=Shoulder.carry
    def __init__(s): super().__init__(say=lambda *a:None); s._c=None
_n0=A.normals(Pr,tr)
def under(R):    # how far the arm is lifted, 0..1
    return S(.35,1.6,np.arccos(np.clip((R@np.array([0,-1.,0]))@[0,-1,0],-1,1)))
def fair(q,k,r=.017,detail=.7):
    """k: how much, point by point; bends are evened out over r, slopes at the edge kept"""
    r_=1e-4+r*k; s0=A.spread(Pr,tr,Pr,r_,twice=True); d0=((Pr-s0)*A.normals(s0,tr)).sum(1); s1=A.spread(Pr,tr,q,r_,twice=True); return s1+A.normals(s1,tr)*(d0*detail)[:,None]
def region():
    d=np.linalg.norm((Pr-[.172,1.385,-.045])*[1,.72,1],axis=1); f=np.linalg.norm((Pr-[.150,1.27,-.045])*[1,.6,1],axis=1); return np.maximum(S(.115,.060,d),.75*S(.085,.03,f))

#   the two ridges of the armpit, laid as muscles between the bones they really hold on to: (which bone, place at rest, half thickness)
BACK=[('chest',(.112,1.19,-.050),.012),('chest',(.116,1.235,-.062),.016),('blade',(.120,1.285,-.082),.021),('blade',(.150,1.330,-.066),.022),('hum',(.176,1.338,-.046),.019),('hum',(.182,1.310,-.040),.012)]
#   and the edge of it that makes the outline: from the flank over the tip of the blade into the back of the arm (teres major with the broad muscle folded round it)
EDGE=[('chest',(.106,1.175,-.050),.012),('chest',(.116,1.225,-.056),.018),('blade',(.124,1.282,-.088),.023),('blade',(.174,1.347,-.066),.029),('hum',(.204,1.375,-.046),.020),('hum',(.206,1.340,-.044),.010)]
FRONT=[('chest',(.095,1.295,.078),.012),('chest',(.128,1.322,.052),.015),('clav',(.150,1.345,.030),.015),('hum',(.186,1.340,-.012),.012),('hum',(.190,1.315,-.014),.010)]
#   the three heads of the deltoid: they stay on collar bone and blade and bunch short and thick while the arm goes up
#   each from where it springs to where it ends on the arm, by the shortest way over the ball and its cuff
DELT=[(('clav',(.128,1.438,-.004)),('hum',(.215,1.325,-.026))),(('blade',(.166,1.437,-.042)),('hum',(.222,1.320,-.045))),(('blade',(.138,1.424,-.080)),('hum',(.216,1.322,-.062)))]
TRAP=[('chest',(.036,1.500,-.030),.008),('chest',(.066,1.470,-.036),.014),('clav',(.108,1.444,-.040),.014),('clav',(.150,1.434,-.040),.005)]
def course(head,gd):
    I=(np.eye(3),np.zeros(3)); P=[]; g=G0 if gd is None else gd['G']
    for nm,c in head: R,t=I if gd is None else gd[nm]; P.append(R@np.array(c)+t)
    out=[P[0]]
    for k in (.25,.5,.75): m=P[0]*(1-k)+P[1]*k; v=m-g; l=np.linalg.norm(v); out.append(g+v/l*max(l,.0385))
    return np.array(out+[P[1]])
def tube(p,way,gd):
    """how deep under the skin of a muscle each place lies (above nothing: inside it), and which way is out"""
    if len(way)==2: pt=course(way,gd); L=lambda q:np.linalg.norm(np.diff(q,axis=0),axis=1).sum(); r=np.array([.005,.0140,.0165,.0140,.005])*np.clip(L(course(way,None))/L(pt),.8,1.9)**.6
    else:
        I=(np.eye(3),np.zeros(3)); pt=[]
        for nm,c,r in way: R,t=I if gd is None or nm=='chest' else gd[nm]; pt.append(R@np.array(c)+t)
        pt=np.array(pt); r=np.array([w[2] for w in way])
        if way is TRAP and gd is not None: L=lambda q:np.linalg.norm(np.diff(q,axis=0),axis=1).sum(); k=L(np.array([w[1] for w in way]))/L(pt); r=r*np.clip(k,1,1.6)+.009*np.clip((k-1)*3,0,1)*np.array([.2,1,1,0])
    u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pt,axis=0),axis=1))]; from scipy.interpolate import PchipInterpolator; uu=np.linspace(0,u[-1],60); c=PchipInterpolator(u,pt)(uu); rr=np.interp(uu,u,r)
    d=np.linalg.norm(p[:,None]-c[None],axis=2); dep=rr[None]+.004-d; j=dep.argmax(1); k=np.arange(len(p)); out=(p-c[j])/(d[k,j][:,None]+1e-9); end=np.minimum(uu[j],u[-1]-uu[j]); return dep[k,j]-S(.012,0,end)*.02,out
def muscles(q,gd,k=1.):
    """the skin lies outside them; soft where they rise from it"""
    N=A.normals(q,tr); add=np.zeros(len(q))
    for way in (BACK,TRAP,*DELT): d1,o1=tube(q,way,gd); d0,_=tube(Pr,way,None); e=d1-np.maximum(d0,0); e=.5*(e+np.sqrt(e*e+.004**2))-.0006; add=np.maximum(add,np.clip(e,0,.028)*S(.05,.55,(N*o1).sum(1)))
    return add*k,N
def course6(way,gd):
    from scipy.interpolate import PchipInterpolator; I=(np.eye(3),np.zeros(3)); pt=[]
    for nm,c,r in way: R,t=I if gd is None or nm=='chest' else gd[nm]; pt.append(R@np.array(c)+t)
    pt=np.array(pt); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pt,axis=0),axis=1))]; uu=np.linspace(0,u[-1],50); return PchipInterpolator(u,pt)(uu),np.interp(uu,u,[w[2] for w in way])
def sail(q,gd,most=.034):
    """EDGE lies outside the skin at first: how far each place must go straight out to come through it"""
    c,r=course6(EDGE,gd); r=r+.004; sm=A.spread(Pr,tr,q,.014); N=A.normals(sm,tr); v=q[:,None]-c[None]; b=-(v*N[:,None]).sum(2); pp=np.maximum((v*v).sum(2)-b*b,0); t_=b+np.sqrt(np.maximum(r[None]**2-pp,0)); w=S(1.,.55,np.sqrt(pp)/r[None]); t_=np.where((b>-.7*r[None])&(b<.05),t_,0)*w; return np.clip(t_.max(1),0,most),N
def full(q,R,gd,ridge=1.):
    """what a lifted arm does on top: the deltoid bunches to a short thick cushion over the ball, fullest with the arm straight out to the side; the trapezius draws up the end of the collar bone and bunches between neck and shoulder, and the skin lies over the bone, not below it; and the corner where arm and shoulder meet is no sharp fold but a soft curve, for the deltoid fills it"""
    dn=R@np.array([0,-1.,0]); ang=np.arccos(np.clip(-dn[1],-1,1)); up=S(1.35,2.6,ang)*ridge; side=S(.5,1.45,ang)*S(.15,.8,dn[0]/(np.hypot(dn[0],dn[2])+1e-9))*ridge; G1,AC1=gd['G'],gd['AC']
    if max(up,side)<=0: return q
    at=lambda nm,c:gd[nm][0]@np.array(c)+gd[nm][1]; ways=[]
    if side>0:
        for way,m in ((DELT[1],1.),(DELT[0],.8),(DELT[2],.8)):
            c=course(way,gd); v=c-G1; c=G1+v+v/(np.linalg.norm(v,axis=1,keepdims=True)+1e-9)*(np.array([0,.7,1,.6,0])*FAT*side*m)[:,None]; ways.append((c,np.array([.006,.019,.022,.018,.006]),side))
    if up>0:
        q=apart(q,G1,up)
        # the whole corner is carried up with the end of the collar bone: one soft shift of the place, so nothing can fold over anything
        c=AC1+np.array([.006,.006,-.006]); d=np.array([.088,1.478,-.040]); q=q+np.array([0,1.,0])*(up*S(1.497,1.470,Pr[:,1])*(LIFT*np.exp(-(((q-c)/[.050,.045,.055])**2).sum(1)/2)+TRAPS*np.exp(-(((q-d)/[.030,.035,.035])**2).sum(1)/2)))[:,None]
        # below the shoulder the arm keeps its breadth from front to back: the muscles there are pulled, not gone
        ax=R@np.array([0,-1.,0]); f=R@np.array([0,0,1.]); o=at('hum',(.193,1.385,-.046)); h=(q-o)@ax; z=(q-o)@f; k=A.spread(Pr,tr,S(.35,.95,arm[reg]),.012)*S(-.035,.015,h)*S(.150,.060,h)*up; q=q+f*(z*BROAD*k)[:,None]
        c0=AC1+np.array([.010,.040,-.004])
        for i in range(int(os.environ.get('FILL','8'))):   # and the fold is filled from below: only outward
            w=S(.080,.020,np.linalg.norm((q-c0)*[1,1,.8],axis=1))*up; sm=A.spread(Pr,tr,q,1e-4+.024*w); N=A.normals(A.spread(Pr,tr,q,.012),tr); a=((sm-q)*N).sum(1); q=q+N*A.spread(Pr,tr,np.where(a>0,a*1.1,a*.3),.006)[:,None]
    if up>0: q=apart(q,G1,up,12)
    for i in range(6 if side>0 else 0):
        N=A.normals(A.spread(Pr,tr,q,.010),tr); add=np.zeros(len(q))
        for c,r,k in ways: add=np.maximum(add,out_of(q,N,c,r)*k)
        q=q+N*A.spread(Pr,tr,add,.010)[:,None]*.6; q=A.spread(Pr,tr,q,1e-4+.008*S(0,.006,add))
    return q
LIFT,TRAPS,BROAD=[float(os.environ.get(k,v)) for k,v in (('LIFT','.014'),('TRAPS','.008'),('BROAD','.38'))]
def close(q,G1):
    """places above the ball where skin faces skin less than a centimetre and a bit away, or is folded under itself"""
    from scipy.spatial import cKDTree; N=A.normals(q,tr); pr=cKDTree(q).query_pairs(.012,output_type='ndarray'); a,b=pr[:,0],pr[:,1]; k=((N[a]*N[b]).sum(1)<.1)&(np.linalg.norm(Pr[a]-Pr[b],axis=1)>.022); m=np.zeros(len(q)); m[pr[k].ravel()]=1; m[(N*A.normals(A.spread(Pr,tr,q,.016),tr)).sum(1)<.35]=1; m*=S(-.030,.004,q[:,1]-G1[1]); return m
def apart(q,G1,up,rounds=30):
    """above the ball the arm lies on the shoulder, and there the two skins ran into each other: wherever skin faces skin it is evened out until it lies open. Where evening out only draws more of it in (the arm held across the breast has a true fold there) it is left as it was"""
    best,least=q,None
    for i in range(rounds):
        m=close(q,G1); n=m.sum()
        if least is None or n<least: best,least=q,n
        if n<3 or n>1.25*least+20: break
        w=np.clip(A.spread(Pr,tr,m,.016)*2.5,0,1)*up; q=A.spread(Pr,tr,q,1e-4+.020*w)
    return best
def beyond(q4,q5,R):
    """the last step of the lift, 150 to 180 degrees: in the elastic body the arm was pressed into the shoulder there and pulled the skin of the armpit in after it. Each place goes on instead the way it went from 120 to 150"""
    from scipy.spatial import cKDTree; _,k=cKDTree(Pr).query(Pr,60); a=q4[k]; b=q5[k]; ca,cb=a.mean(1,keepdims=True),b.mean(1,keepdims=True); U,_,Vt=np.linalg.svd(np.einsum('nki,nkj->nij',b-cb,a-ca)); D=np.repeat(np.eye(3)[None],len(q4),0); D[:,2,2]=np.sign(np.linalg.det(U@Vt)); Rn=U@D@Vt
    q=np.einsum('nij,nj->ni',Rn,q5-ca[:,0])+cb[:,0]; far=(Pr@R.T+O3-R@O3); w=S(1.285,1.235,Pr[:,1])*(al|(arm[reg]>.9)); return A.spread(Pr,tr,q*(1-w[:,None])+far*w[:,None],1e-4+.008*region())
def out_of(q,N,pt,r,most=.034):
    """how far each place must go straight out to come through a muscle laid along pt"""
    from scipy.interpolate import PchipInterpolator; u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pt,axis=0),axis=1))]; uu=np.linspace(0,u[-1],50); c=PchipInterpolator(u,pt)(uu); r=np.interp(uu,u,r)+.004
    v=q[:,None]-c[None]; b=-(v*N[:,None]).sum(2); pp=np.maximum((v*v).sum(2)-b*b,0); t_=b+np.sqrt(np.maximum(r[None]**2-pp,0)); w=S(1.,.55,np.sqrt(pp)/r[None]); return np.clip((np.where((b>-.7*r[None])&(b<.05),t_,0)*w).max(1),0,most)
FAT=float(os.environ.get('FAT','.010'))
ROUND=int(os.environ.get('ROUND','6'))
def pose_skin(s,x,at,r=.030,plain=False,ridge=1.):
    q=ridges(s,x,at,r,plain,ridge); R=rig(*at)
    if plain: return q
    if at[0]>2.9 and at[1]>-.3: q=beyond(*[ridges(s,d['x'].astype(float),d['at'],r,plain,ridge) for d in (np.load(TR+n+'.npz') for n in ('f4','f5'))],R)
    gd=girdle(R); q=full(q,R,gd,ridge); u=S(1.35,2.6,np.arccos(np.clip((R@np.array([0,-1.,0]))@[0,-1,0],-1,1))); return A.spread(Pr,tr,q,1e-4+.007*region()*max(u,under(R)*.5))
def ridges(s,x,at,r=.030,plain=False,ridge=1.):
    q=onskin(s,x)
    if plain: return q
    R=rig(*at); gd=girdle(R); u=under(R); G1=gd['G']; out=gd['blade'][0]@np.array([.75,-.65,-.1]); 
    # under the raised ball there is no deltoid any more, it has gone up with the arm: the corner there is drawn in, the hollow below it filled, down to the ball and its cuff
    low=G1+np.array([.020,-.047,-.004])
    for i in range(7):
        d=np.linalg.norm((q-low)*[1,.85,.8],axis=1); k=S(.085,.030,d)*S(.3,1.,u)*(i<4); q=A.spread(Pr,tr,q,1e-4+.022*k) if i<4 else q; y=q-G1; l=np.linalg.norm(y,axis=1,keepdims=True); m=.0385; q=np.where((l<m)&(d[:,None]<.09),G1+y/(l+1e-9)*(l+(m-l)*.7*S(.3,1.,u)),q)
        a,N=muscles(q,gd,ridge*u*.8); a=A.spread(Pr,tr,a,.012 if i<4 else .008); q=q+N*a[:,None]
    k=ridge*S(1.0,2.1,np.arccos(np.clip((R@np.array([0,-1.,0]))@[0,-1,0],-1,1)))*(1-.6*S(.05,.45,-(R@np.array([0,-1.,0]))[0]))
    if k>0:
        out=S(-.005,.030,(q-G1)@np.array([.80,-.35,-.48])+.035)
        # and the corner where the ball ends and that ridge begins, drawn into one line
        low=G1+np.array([.032,-.040,-.012])
        for i in range(18):
            a,N=sail(q,gd); a=A.spread(Pr,tr,a*out,.012 if i<12 else .008); q=q+N*(a*k*.7)[:,None]; q=A.spread(Pr,tr,q,1e-4+(.014 if i<12 else .008)*S(0,.008,a))
            if i in (5,8,11,13): d=np.linalg.norm((q-low)*[1,.8,.8],axis=1); q=A.spread(Pr,tr,q,1e-4+.022*S(.085,.035,d)*k); y=q-G1; l=np.linalg.norm(y,axis=1,keepdims=True); m=.036; q=np.where((l<m)&(d[:,None]<.09),G1+y/(l+1e-9)*(l+(m-l)*.7*k),q)
        # the corner that is left where the underside of the arm meets the ridge: evened out over three centimetres, from outside only: the hollow of the armpit in front of it stays open
        mid=.5*(gd['blade'][0]@np.array([.174,1.347,-.066])+gd['blade'][1]+gd['hum'][0]@np.array([.204,1.375,-.046])+gd['hum'][1]); w=S(.075,.025,np.linalg.norm(q-mid,axis=1))*S(-.030,.005,(q-mid)@np.array([.80,-.35,-.48]))*k
        q=fair(q,region()*u,r)
        for i in range(ROUND):   # straight out or in only: the points keep their distances, so the joints can follow them; and only what faces outward: the sides of the arm keep their breadth
            sm=A.spread(Pr,tr,q,1e-4+.024*w); N=A.normals(A.spread(Pr,tr,q,.014),tr); a=((sm-q)*N).sum(1)*S(.25,.75,N@np.array([.84,-.36,-.40])); a=A.spread(Pr,tr,a,.008); q=q+N*(np.where(a>0,a*1.5,a))[:,None]
        tip=gd['blade'][0]@np.array([.174,1.347,-.066])+gd['blade'][1]
        for i in range(3): w=S(.060,.018,np.linalg.norm(q-tip,axis=1))*k; sm=A.spread(Pr,tr,q,1e-4+.020*w); N=A.normals(A.spread(Pr,tr,q,.012),tr); q=q+N*((sm-q)*N).sum(1)[:,None]   # no point where the edge of the blade lies under the skin
        w2=S(.095,.045,np.linalg.norm(q-mid,axis=1))*S(-.045,-.010,(q-mid)@np.array([.80,-.35,-.48]))*k; return A.spread(Pr,tr,q,1e-4+.009*w2)
    return fair(q,region()*u,r)
