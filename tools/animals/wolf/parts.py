"""What is not skin on the wolf: ears and eyes (as ../goat/parts.py, whose tools it uses). No horns."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_parts',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/parts.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
_norm,_face=_g._norm,_g._face;horn=None
def ear(n=17,m=11):
    """an upright ear, broad at the root, rounded at the tip, open to the front and a little to the side; hollow and back are two skins, thick with fur"""
    O=EARO-EARD*.012;D=EARD;hol=_norm(np.array([.45,.0,.89]));hol=_norm(hol-D*(hol@D));sd=np.cross(D,hol);sd=sd if sd[0]>0 else -sd
    u=np.r_[np.linspace(0,.86,n-4),.915,.955,.985,1.];v=np.linspace(-1,1,m);w=np.interp(u,[0,.12,.30,.50,.70,.84,.93,.985,1],[.0350,.0370,.0360,.0320,.0255,.0185,.0118,.0054,.0008]);cup=np.interp(u,[0,.12,.35,.7,1],[1.10,.95,.75,.52,.30]);LN=EARL+.012;out=[]
    for k,th in ((0,.0018),(1,-.0018)):
        P=np.empty((n,m,3))
        for i in range(n):
            a=v*cup[i];R=w[i]/max(np.sin(min(cup[i],1.5)),.2);P[i]=O+D*(LN*u[i])+sd[None]*(R*np.sin(a)[:,None])+hol[None]*((R*(1-np.cos(a))-R*(1-np.cos(cup[i]))*.55-.003*np.sin(u[i]*3.1))[:,None])+hol*th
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
def teeth():
    """what a wolf shows when it threatens: incisors, the long canines, the cheek teeth, above and below; and the tongue. They stand in the flesh of the other jaw while the mouth is shut. (points, triangles, normals, uv 0 to 1, bone, what they are)"""
    from skeleton import jawline
    def one(s,x,L,r,d,back=0.):                                      # root on the gum, pointed; d: 1 up, -1 down
        b0=float(jawline(s))-d*.0035;c=[];R=[]
        for k,(l,w) in enumerate(((0,1.),(.38,.90),(.74,.55))): c.append(head(s-back*l*l/HS,b0+d*L*l,x));R.append(r*w)
        tip=head(s-back/HS,b0+d*L,x);m=6;V=[];U=[]
        for k,(p,q) in enumerate(zip(c,R)):
            for j in range(m): a=j/m*2*np.pi;V.append(p+HEAD_A*np.cos(a)*q*1.25+np.array([1.,0,0])*np.sin(a)*q*.85);U.append((k*.3,j/m))
        V.append(tip);U.append((.95,.5));t=[]
        for k in range(2):
            for j in range(m): e,f_,g,h=k*m+j,k*m+(j+1)%m,(k+1)*m+j,(k+1)*m+(j+1)%m;t+=[(e,f_,g),(f_,h,g)]
        for j in range(m): t.append((2*m+j,2*m+(j+1)%m,3*m))
        V=np.array(V);ax=np.array([p for p in c for _ in range(m)]+[tip-HEAD_B*d*.004]);n=_norm(V-ax);return V,_face(V,np.array(t),n),n,np.array(U)
    up=[(.1780,.0088,.0160,.0032,-1,.0030)]+[(.1965-.0012*i*i,.0022+.0040*i,.0058,.0019,-1,0) for i in range(3)]+[(.1650-.0135*i,.0100+.0024*i,[.0055,.0068,.0080,.0115,.0070][i],[.0028,.0034,.0040,.0052,.0044][i],-1,0) for i in range(5)]
    lo=[(.1860,.0074,.0140,.0030,1,.0026)]+[(.1935-.0010*i*i,.0018+.0034*i,.0050,.0017,1,0) for i in range(3)]+[(.1720-.0135*i,.0076+.0023*i,[.0050,.0060,.0070,.0080,.0098][i],[.0026,.0032,.0038,.0042,.0050][i],1,0) for i in range(5)];out=[]
    for L,bone in ((up,'head'),(lo,'jaw')):
        V=[];T=[];Nn=[];U=[];k=0
        for a in L: v,t,n,u=one(*a);V.append(v);T.append(t+k);Nn.append(n);U.append(u);k+=len(v)
        out.append((np.concatenate(V),np.concatenate(T),np.concatenate(Nn),np.concatenate(U),bone,'tooth'))
    ss=np.linspace(.085,.196,9);xs=np.array([0,.45,.85,1.]);w=np.interp(ss,[.085,.15,.185,.196],[.0170,.0135,.0110,.0035]);V=[];U=[]
    for i,s in enumerate(ss):
        for x in xs: V.append(head(s,float(jawline(s))-.0010+.0040*np.cos(x*1.4)-.0028*(x<.01)-.0030*(i==8),x*w[i]));U.append((.5,.5))
    V=np.array(V);t=[]
    for i in range(8):
        for j in range(3): a,b,c,d=i*4+j,i*4+j+1,(i+1)*4+j,(i+1)*4+j+1;t+=[(a,b,c),(b,d,c)]
    n=_norm(np.tile(HEAD_B,(len(V),1))+np.c_[V[:,0]*60,np.zeros((len(V),2))]);out.append((V,_face(V,np.array(t),n),n,np.array(U),'jaw','tongue'))
    # the roof of the mouth and its floor, from lip to lip
    ss=np.linspace(.088,.2035,11);w=np.interp(ss,[.088,.115,.150,.185,.198,.2035],[.0270,.0255,.0215,.0170,.0110,.0030]);xs=np.array([0,.4,.75,1.])
    for d,bone in ((1,'head'),(-1,'jaw')):
        V=np.array([head(s,float(jawline(s))+d*(.0012+.0085*(1-x*x)*min(1.,(.2045-s)/.02)),x*w[i]) for i,s in enumerate(ss) for x in xs]);t=[]
        for i in range(10):
            for j in range(3): a,b,c,e=i*4+j,i*4+j+1,(i+1)*4+j,(i+1)*4+j+1;t+=[(a,b,c),(b,e,c)]
        n=_norm(np.tile(-d*HEAD_B,(len(V),1))-np.c_[V[:,0]*25,np.zeros((len(V),2))]);out.append((V,_face(V,np.array(t),n),n,np.full((len(V),2),.5),bone,'tongue'))
    return out
