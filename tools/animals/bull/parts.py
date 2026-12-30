"""What is not skin on the bull: horns, ears, eyes (as ../goat/parts.py, whose tools it uses)."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_parts',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/parts.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
_spline,_norm,_tube,_face=_g._spline,_g._norm,_g._tube,_g._face
def horn(kind,rings=40,sides=14):
    """The aurochs horn: out of the side of the poll, out and a little up, then forward and in, the tips in and up [S: BULLS.md 2]. bull: 75 cm along the curve, 12 cm through at the root; cow: thinner and shorter; bud: a calf's"""
    #      s along the face, b out of it, x out to the side, half depth, half width, turn
    if kind in('bull','buck'): K=[(-.014,-.006,.046,.0255,.0235,0),(-.022,.004,.080,.0240,.0225,0),(-.024,.032,.121,.0215,.0205,0),(-.014,.080,.149,.0185,.0178,0),(-.010,.132,.150,.0148,.0142,0),(-.022,.180,.127,.0098,.0095,0),(-.040,.208,.101,.0050,.0048,0),(-.048,.217,.090,.0012,.0012,0)]
    elif kind in('cow','doe'): K=[(-.014,-.004,.046,.0165,.0155,0),(-.024,.006,.074,.0152,.0145,0),(-.030,.030,.104,.0132,.0128,0),(-.026,.066,.122,.0110,.0106,0),(-.026,.102,.119,.0082,.0080,0),(-.040,.134,.098,.0050,.0048,0),(-.052,.150,.080,.0010,.0010,0)]
    else: K=[(-.012,.000,.046,.0120,.0115,0),(-.020,.004,.060,.0100,.0098,0),(-.025,.008,.071,.0062,.0060,0),(-.028,.010,.076,.0012,.0012,0)]
    q=np.array([[*head(s,b,x),d,w,a] for s,b,x,d,w,a in K]);C,u=_spline(q,rings);C[:,3:5]=np.maximum(C[:,3:5],.0008);T=_norm(np.gradient(C[:,:3],axis=0));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C[:,:3],axis=0),axis=1))]
    fore=np.tile(HEAD_B,(rings,1));fore=_norm(fore-T*(fore*T).sum(1,keepdims=True))
    for i in range(1,rings):      # the same side stays in front all along the curve
        f=fore[i-1]-T[i]*(fore[i-1]@T[i]);fore[i]=f/np.linalg.norm(f)
    s=np.cross(T,fore);th=np.linspace(0,2*np.pi,sides,endpoint=False);co,si=np.cos(th),np.sin(th)
    ring=1+.022*np.sin(L*2*np.pi/.014)*np.clip(1-u*3.2,0,1)*np.clip(u*16,0,1)+.05*np.exp(-((u-.035)/.03)**2) if kind!='bud' else np.ones(rings)      # a few rings and a swelling at the root, then smooth
    return _tube(C[:,None,:3]+(fore[:,None]*co[None,:,None])*(C[:,3]*ring)[:,None,None]+(s[:,None]*si[None,:,None])*(C[:,4]*ring)[:,None,None],L)
def ear(n=15,m=9):
    """a leaf 25 cm long under the horn, held out to the side and hanging a little, its hollow facing forward and down; back and hollow are two skins"""
    O=head(.022,-.014,.054);D=_norm(np.array([1.,-.14,-.10]));hol=_norm(np.array([.10,-.30,1.]));hol=_norm(hol-D*(hol@D));up=np.cross(D,hol);up=up if up[1]>0 else -up
    u=np.linspace(0,1,n);v=np.linspace(-1,1,m);w=np.interp(u,[0,.10,.28,.50,.72,.88,.96,1],[.0125,.0170,.0240,.0262,.0225,.0140,.0075,.0010]);cup=np.interp(u,[0,.15,.45,.8,1],[1.5,1.3,1.0,.7,.45]);LN=.100;out=[]
    for k,th in ((0,.0012),(1,-.0012)):
        P=np.empty((n,m,3))
        for i in range(n):
            a=v*cup[i];R=w[i]/max(np.sin(min(cup[i],1.5)),.2);P[i]=O+D*(LN*u[i])+up[None]*(R*np.sin(a)[:,None]-.006*u[i]**2)+hol[None]*((R*(1-np.cos(a))-.008*np.sin(u[i]*3.1)-.006*u[i]**2)[:,None])+hol*th
        g=_norm(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)));s=1 if (g[n//2,m//2]@hol)>0 else -1;g=g*s*(1 if k==0 else -1);t=[]
        for i in range(n-1):
            for j in range(m-1): a,b,c,d=i*m+j,i*m+j+1,(i+1)*m+j,(i+1)*m+j+1;t+=[(a,b,c),(b,d,c)]
        V=P.reshape(-1,3);Nn=g.reshape(-1,3);out.append((V,_face(V,np.array(t),Nn),Nn,np.stack([np.repeat(u,m),np.tile(v*.5+.5,n)],1),k))
    return out
EYE=_g.EYE=head(.068,.0120,.0545);EYER=_g.EYER=.0098
eye=_g.eye
