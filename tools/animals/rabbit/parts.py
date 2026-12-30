"""What is not skin on the rabbit: ears and eyes (as ../goat/parts.py, whose tools it uses). No horns."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_parts',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/parts.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
_norm,_face=_g._norm,_g._face;horn=None
def ear(n=17,m=11):
    """an upright leaf 6.5 cm long, rolled to a tube at its root, open to the front and side, rounded at the tip; hollow and back are two skins"""
    O=EARO-EARD*.020;D=EARD;hol=_norm(np.array([.62,.06,.80]));hol=_norm(hol-D*(hol@D));sd=np.cross(D,hol);sd=sd if sd[0]>0 else -sd
    u=np.r_[np.linspace(0,.86,n-4),.915,.955,.985,1.];v=np.linspace(-1,1,m);w=np.interp(u,[0,.10,.25,.45,.65,.82,.93,.985,1],[.034,.040,.049,.0560,.0555,.0455,.0290,.0125,.0020]);cup=np.interp(u,[0,.12,.35,.7,1],[2.5,2.1,1.45,1.0,.6]);LN=EARL+.020;out=[]
    for k,th in ((0,.0022),(1,-.0022)):
        P=np.empty((n,m,3))
        for i in range(n):
            a=v*cup[i];R=w[i]/max(np.sin(min(cup[i],1.5)),.2)*(.62 if cup[i]>1.6 else 1.-.38*np.clip((cup[i]-1.2)/.4,0,1));P[i]=O+D*(LN*u[i])+sd[None]*(R*np.sin(a)[:,None])+hol[None]*((R*(1-np.cos(a))-.030*np.sin(u[i]*2.6)-R*.75)[:,None])+hol*th
        g=_norm(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)));s=1 if (g[n//2,m//2]@hol)>0 else -1;g=g*s*(1 if k==0 else -1);t=[]
        for i in range(n-1):
            for j in range(m-1): a,b,c,d=i*m+j,i*m+j+1,(i+1)*m+j,(i+1)*m+j+1;t+=[(a,b,c),(b,d,c)]
        V=P.reshape(-1,3);Nn=g.reshape(-1,3);out.append((V,_face(V,np.array(t),Nn),Nn,np.stack([np.repeat(u,m),np.tile(v*.5+.5,n)],1),k))
    return out
EYE=_g.EYE=head(.082,.0120,.0685);EYER=_g.EYER=.0205
eye=_g.eye
EARN=(17,11);EARHAIR=EARD
