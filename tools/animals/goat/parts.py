"""What is not skin: horns, ears, eyes. Each returns points, triangles, normals, uv (along, round) for the right side; export.py mirrors them."""
import numpy as np
from skeleton import head,HEAD_A,HEAD_B,REST,N
def _spline(P,n):
    from scipy.interpolate import CubicSpline
    P=np.array(P,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1))];S=np.linspace(0,s[-1],n);return CubicSpline(s,P)(S),S/s[-1]
def _norm(a): return a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
def _sheetnormals(P):
    du=np.gradient(P,axis=0);dv=(np.roll(P,-1,1)-np.roll(P,1,1));return _norm(np.cross(dv,du))
def horn(kind,rings=40,sides=14):
    """buck: flat and broad, the roots nearly touching, up and back, then a half turn out to pointed tips. doe: thin, a hand long, up and back. bud: a kid's."""
    #      s along the face, b out of it, x out to the side, half depth (fore and aft), half width, turn of the flat side
    if kind=='buck': K=[(.044,.022,.021,.0270,.0165,.10),(.036,.066,.026,.0262,.0155,.25),(.010,.128,.046,.0235,.0135,.55),(-.030,.176,.092,.0200,.0115,.95),(-.064,.206,.152,.0160,.0092,1.35),(-.078,.236,.214,.0110,.0066,1.60),(-.074,.268,.268,.0052,.0036,1.70),(-.068,.284,.290,.0012,.0010,1.72)]
    elif kind=='doe': K=[(.042,.020,.022,.0150,.0105,.0),(.034,.050,.026,.0140,.0098,.05),(.014,.088,.033,.0120,.0084,.12),(-.018,.120,.042,.0094,.0068,.20),(-.056,.140,.052,.0062,.0048,.25),(-.090,.150,.060,.0014,.0012,.25)]
    else: K=[(.042,.020,.021,.0085,.0075,0),(.038,.034,.022,.0075,.0066,0),(.033,.044,.0225,.0050,.0044,0),(.031,.048,.023,.0010,.0010,0)]
    q=np.array([[*head(s,b,x),d,w,a] for s,b,x,d,w,a in K]);C,u=_spline(q,rings);T=_norm(np.gradient(C[:,:3],axis=0));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C[:,:3],axis=0),axis=1))]
    fore=np.tile(HEAD_A,(rings,1));fore=_norm(fore-T*(fore*T).sum(1,keepdims=True));side=np.cross(T,fore);a=C[:,5:6];f=fore*np.cos(a)+side*np.sin(a);s=np.cross(T,f)
    if (s[0]@np.array([1,0,0]))<0: s=-s
    th=np.linspace(0,2*np.pi,sides,endpoint=False);co,si=np.cos(th),np.sin(th);keel=1+.16*np.clip(co,0,1)**3;flat=np.where(co>0,1-.10*co,1.)   # an almond with the edge in front
    ring=1+(.045 if kind=='buck' else .035)*np.sin(L*2*np.pi/(.0125 if kind=='buck' else .008))*np.clip(1-u*1.15,0,1)*np.clip(u*14,0,1) if kind!='bud' else np.ones(rings)
    Pp=C[:,None,:3]+(f[:,None]*(co*keel)[None,:,None])*(np.abs(C[:,3])*ring)[:,None,None]+(s[:,None]*(si*flat)[None,:,None])*(np.abs(C[:,4])*ring)[:,None,None]
    return _tube(Pp,L)
def _tube(P,L):
    r,c=P.shape[:2];n=_sheetnormals(P);mid=P.mean(1,keepdims=True)
    if ((P-mid)*n)[1].sum()<0: n=-n
    P2=np.concatenate([P,P[:,:1]],1);n2=np.concatenate([n,n[:,:1]],1);c+=1;t=[]
    for i in range(r-1):
        for j in range(c-1): a,b,d,e=i*c+j,i*c+j+1,(i+1)*c+j,(i+1)*c+j+1;t+=[(a,b,d),(b,e,d)]
    V=P2.reshape(-1,3);T=np.array(t);Nn=n2.reshape(-1,3);T=_face(V,T,Nn);return V,T,Nn,np.stack([np.repeat(L,c),np.tile(np.linspace(0,1,c),r)],1)
def _face(V,T,Nn):
    g=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);b=(g*Nn[T].sum(1)).sum(1)<0;T=T.copy();T[b]=T[b][:,::-1];return T
def ear(n=15,m=9):
    """a leaf 12 cm long, held out to the side and a little forward, its hollow facing forward; back and hollow are two skins"""
    O=head(.016,.004,.036);D=_norm(np.array([1.,.18,-.04]));hol=_norm(np.array([.10,-.20,1.]));hol=_norm(hol-D*(hol@D));up=np.cross(D,hol);up=up if up[1]>0 else -up
    u=np.linspace(0,1,n);v=np.linspace(-1,1,m);w=np.interp(u,[0,.10,.28,.50,.72,.88,.96,1],[.0125,.0165,.0230,.0240,.0185,.0105,.0052,.0008]);cup=np.interp(u,[0,.15,.45,.8,1],[1.5,1.25,.85,.55,.35])
    out=[]
    for k,th in ((0,.0010),(1,-.0010)):
        P=np.empty((n,m,3))
        for i in range(n):
            a=v*cup[i]*1.0;R=w[i]/max(np.sin(min(cup[i],1.5)),.2);P[i]=O+D*(.120*u[i])+up[None]*(R*np.sin(a)[:,None]+.004*np.sin(u[i]*2.6))+hol[None]*((R*(1-np.cos(a))-.010*np.sin(u[i]*3.1)-.008*u[i]**2)[:,None])+hol*th
        g=_norm(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)));s=1 if (g[n//2,m//2]@hol)>0 else -1;g=g*s*(1 if k==0 else -1)
        t=[]
        for i in range(n-1):
            for j in range(m-1): a,b,c,d=i*m+j,i*m+j+1,(i+1)*m+j,(i+1)*m+j+1;t+=[(a,b,c),(b,d,c)]
        V=P.reshape(-1,3);Nn=g.reshape(-1,3);out.append((V,_face(V,np.array(t),Nn),Nn,np.stack([np.repeat(u,m),np.tile(v*.5+.5,n)],1),k))
    return out          # first the hollow, then the back
EYE=head(.080,.0130,.0400);EYER=.0133
def eye(r=9,c=14):
    """the ball; uv = where on it, seen along its own axis (x forward along the face, y up): the shader draws the slit there"""
    ax=_norm(np.array([.94,.10,.33]));fw=_norm(HEAD_A-ax*(HEAD_A@ax));up=np.cross(ax,fw);up=up if up[1]>0 else -up;V=[];U=[]
    for i in range(r):
        a=i/(r-1)*1.75
        for j in range(c+1): b=j/c*2*np.pi;d=ax*np.cos(a)+(fw*np.cos(b)+up*np.sin(b))*np.sin(a);V.append(EYE+d*EYER);U.append((np.sin(a)*np.cos(b) if a<1.57 else 1.2*np.cos(b),np.sin(a)*np.sin(b) if a<1.57 else 1.2*np.sin(b)))
    V=np.array(V);n=_norm(V-EYE);t=[]
    for i in range(r-1):
        for j in range(c): a,b,d,e=i*(c+1)+j,i*(c+1)+j+1,(i+1)*(c+1)+j,(i+1)*(c+1)+j+1;t+=[(a,b,d),(b,e,d)]
    return V,_face(V,np.array(t),n),n,np.array(U)
