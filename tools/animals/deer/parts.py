"""What is not skin on the deer: antlers, ears, eyes (as ../goat/parts.py, whose tools it uses)."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_parts',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/parts.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
_spline,_norm,_tube,_face=_g._spline,_g._norm,_g._tube,_g._face
ROOT=head(.024,.040,.0285)
# places from the top of the stalk: up, forward, out (.10 is 16 cm); half thickness. The kind of North Africa has no second tine over the brow tine [S: DEER.md 2]
BEAM=[(-.006,.001,0,.0150),(.006,0,.002,.0172),(.018,-.004,.006,.0128),(.060,-.022,.030,.0112),(.125,-.056,.076,.0104),(.195,-.080,.122,.0098),(.262,-.082,.152,.0088),(.320,-.064,.164,.0076),(.366,-.036,.160,.0052),(.392,-.012,.150,.0012)]
TINES=[[(.014,.000,.006,.0100),(.034,.026,.014,.0082),(.056,.068,.024,.0070),(.090,.104,.030,.0048),(.122,.118,.030,.0010)],        # brow
       [(.168,-.072,.105,.0088),(.186,-.044,.118,.0070),(.214,-.010,.128,.0050),(.244,.010,.130,.0010)],                              # the middle one
       [(.286,-.078,.158,.0074),(.318,-.096,.174,.0060),(.350,-.106,.186,.0042),(.378,-.106,.192,.0010)]]                             # the fork at the top
SIZES=((40,12),(16,9),(14,8),(13,8));HORNLOD=[]
def _antler(P,rings,sides,u0,knob):
    q=np.array([[*(ROOT+np.array([o,u,f])),r,r*.92] for u,f,o,r in P]);C,u=_spline(q,rings);C[:,3:5]=np.maximum(C[:,3:5],.0008);T=_norm(np.gradient(C[:,:3],axis=0));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C[:,:3],axis=0),axis=1))]
    fore=np.tile(np.array([0,0.,1.]),(rings,1));fore=_norm(fore-T*(fore*T).sum(1,keepdims=True))
    for i in range(1,rings): f=fore[i-1]-T[i]*(fore[i-1]@T[i]);fore[i]=f/np.linalg.norm(f)
    s=np.cross(T,fore);th=np.linspace(0,2*np.pi,sides,endpoint=False);r_=np.random.default_rng(9);b=1+knob*(r_.random((rings,sides))-.5)*np.clip(1-u*1.6,0,1)[:,None]
    V,t,n,U=_tube(C[:,None,:3]+(fore[:,None]*np.cos(th)[None,:,None])*(C[:,3:4]*b)[:,:,None]+(s[:,None]*np.sin(th)[None,:,None])*(C[:,4:5]*b)[:,:,None],L);U=U.copy();U[:,0]=u0+(1-u0)*np.repeat(u,sides+1);return V,t,n,U
def horn(kind):
    """the stag's pair, 65 cm along the beam, five points to a side. Hind and calf have none: the same points, all in one place inside the skull"""
    VV,TT,NN,UU=[],[],[],[];o=0;near=[];far=[]
    for k,(P,(r,c)) in enumerate(zip([BEAM]+TINES,SIZES)):
        V,t,n,U=_antler(P,r,c,0. if k==0 else .50,.30 if k==0 else .12);VV.append(V);TT.append(t+o);NN.append(n);UU.append(U)
        def strip(a,b):
            I=np.unique(np.r_[np.arange(0,r,a),r-1]);J=np.unique(np.r_[np.arange(0,c+1,b),c]);q=[]
            for x,y in zip(I[:-1],I[1:]):
                for g,w in zip(J[:-1],J[1:]): q+=[(x*(c+1)+g,x*(c+1)+w,y*(c+1)+g),(x*(c+1)+w,y*(c+1)+w,y*(c+1)+g)]
            return _face(V,np.array(q),n)+o
        near.append(strip(3 if k==0 else 3,3 if k==0 else 3));far.append(strip(7,4));o+=len(V)
    HORNLOD[:]=[np.concatenate(near),np.concatenate(far)]
    V,T,Nn,U=(np.concatenate(x) for x in (VV,TT,NN,UU))
    if kind!='stag': V=np.tile(head(.030,-.004,.004),(len(V),1))
    return V,T,Nn,U
def ear(n=17,m=9):
    """a pointed leaf 20 cm long, held up and out, its hollow facing out and forward; back and hollow are two skins"""
    O=head(.012,-.004,.032);D=_norm(np.array([1.,.52,-.14]));hol=_norm(np.array([.24,-.30,1.]));hol=_norm(hol-D*(hol@D));up=np.cross(D,hol);up=up if up[1]>0 else -up
    u=np.linspace(0,1,n);v=np.linspace(-1,1,m);w=np.interp(u,[0,.10,.25,.45,.66,.84,.95,1],[.0125,.0170,.0245,.0285,.0245,.0140,.0056,.0008]);cup=np.interp(u,[0,.15,.45,.8,1],[1.55,1.4,1.0,.62,.40]);LN=.136;out=[]
    for k,th in ((0,.0010),(1,-.0010)):
        P=np.empty((n,m,3))
        for i in range(n):
            a=v*cup[i];R=w[i]/max(np.sin(min(cup[i],1.5)),.2);P[i]=O+D*(LN*u[i])+up[None]*(R*np.sin(a)[:,None]+.005*np.sin(u[i]*2.6))+hol[None]*((R*(1-np.cos(a))-.011*np.sin(u[i]*3.1)-.004*u[i]**2)[:,None])+hol*th
        g=_norm(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)));s=1 if (g[n//2,m//2]@hol)>0 else -1;g=g*s*(1 if k==0 else -1);t=[]
        for i in range(n-1):
            for j in range(m-1): a,b,c,d=i*m+j,i*m+j+1,(i+1)*m+j,(i+1)*m+j+1;t+=[(a,b,c),(b,d,c)]
        V=P.reshape(-1,3);Nn=g.reshape(-1,3);out.append((V,_face(V,np.array(t),Nn),Nn,np.stack([np.repeat(u,m),np.tile(v*.5+.5,n)],1),k))
    return out
EARN=(17,9);EARHAIR=[1.,.5,-.1]
EYE=_g.EYE=head(.080,.0130,.0455);EYER=_g.EYER=.0112
eye=_g.eye
