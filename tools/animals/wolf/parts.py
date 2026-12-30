"""What is not skin on the wolf: ears and eyes (as ../goat/parts.py, whose tools it uses). No horns."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_parts',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/parts.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
_norm,_face=_g._norm,_g._face;horn=None
def ear(n=17,m=11):
    """an upright ear, broad at the root, rounded at the tip, open to the front and a little to the side; hollow and back are two skins, thick with fur"""
    O=EARO-EARD*.012;D=EARD;hol=_norm(np.array([.34,.0,.94]));hol=_norm(hol-D*(hol@D));sd=np.cross(D,hol);sd=sd if sd[0]>0 else -sd
    u=np.r_[np.linspace(0,.86,n-4),.915,.955,.985,1.];v=np.linspace(-1,1,m);w=np.interp(u,[0,.12,.30,.50,.70,.84,.93,.985,1],[.0350,.0370,.0360,.0320,.0255,.0185,.0118,.0054,.0008]);cup=np.interp(u,[0,.12,.35,.7,1],[1.75,1.55,1.20,.85,.5]);LN=EARL+.012;out=[]
    for k,th in ((0,.0018),(1,-.0018)):
        P=np.empty((n,m,3))
        for i in range(n):
            a=v*cup[i];R=w[i]/max(np.sin(min(cup[i],1.5)),.2);P[i]=O+D*(LN*u[i])+sd[None]*(R*np.sin(a)[:,None])+hol[None]*((R*(1-np.cos(a))-R*.62-.006*np.sin(u[i]*3.1))[:,None])+hol*th
        g=_norm(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)));s=1 if (g[n//2,m//2]@hol)>0 else -1;g=g*s*(1 if k==0 else -1);t=[]
        for i in range(n-1):
            for j in range(m-1): a,b,c,d=i*m+j,i*m+j+1,(i+1)*m+j,(i+1)*m+j+1;t+=[(a,b,c),(b,d,c)]
        V=P.reshape(-1,3);Nn=g.reshape(-1,3);out.append((V,_face(V,np.array(t),Nn),Nn,np.stack([np.repeat(u,m),np.tile(v*.5+.5,n)],1),k))
    return out
LOOK=_norm(np.array([.62,.16,.77]));EYER=.0118;EYE=head(*EYES)-LOOK*.0050
def eye(r=9,c=14):
    """the ball; uv = where on it, seen along its own axis: the shader draws the pupil there"""
    ax=LOOK;fw=_norm(np.cross(np.array([0,1.,0]),ax));fw=fw if fw[2]>0 else -fw;up=np.cross(ax,fw);up=up if up[1]>0 else -up;V=[];U=[]
    for i in range(r):
        a=i/(r-1)*1.75
        for j in range(c+1): b=j/c*2*np.pi;d=ax*np.cos(a)+(fw*np.cos(b)+up*np.sin(b))*np.sin(a);V.append(EYE+d*EYER);U.append((np.sin(a)*np.cos(b) if a<1.57 else 1.2*np.cos(b),np.sin(a)*np.sin(b) if a<1.57 else 1.2*np.sin(b)))
    V=np.array(V);n=_norm(V-EYE);t=[]
    for i in range(r-1):
        for j in range(c): a,b,d,e=i*(c+1)+j,i*(c+1)+j+1,(i+1)*(c+1)+j,(i+1)*(c+1)+j+1;t+=[(a,b,d),(b,e,d)]
    return V,_face(V,np.array(t),n),n,np.array(U)
EARN=(17,11);EARHAIR=EARD
