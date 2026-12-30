"""Soft solids that melt into each other, cut out with marching cubes: the tools shape.py works with (after the goat's, tools/animals/goat).
Half a body is described (its right side, x > 0). The net is finer where the face and the feet are."""
import numpy as np, numba as nb
ROWS=[];LOFTS=[]
def reset(): ROWS.clear();LOFTS.clear()
def add(kind,b,k,sign,*v): ROWS.append([kind,b,k,sign]+list(v)+[0.]*(16-len(v)))
def loft(bones,k,pts):
    """a tube along a line in the middle plane: y, f, half width, up, down, pear (how much narrower the top is than the bottom), how far to the side.
    Of a line that runs down a leg, up is the front and down the back"""
    from scipy.interpolate import PchipInterpolator,CubicSpline
    q=np.array([list(p)+[0.]*(7-len(p)) for p in pts],float);s=np.r_[0,np.cumsum(np.hypot(np.diff(q[:,0]),np.diff(q[:,1])))];n=int(max(24,min(110,s[-1]/.014)));S=np.linspace(0,s[-1],n);o=np.empty((n,7))
    o[:,:2]=CubicSpline(s,q[:,:2])(S);o[:,2:]=PchipInterpolator(s,q[:,2:])(S);LOFTS.append((bones,k,o))
def packed(): return np.array(ROWS,float),np.concatenate([l[2] for l in LOFTS]),np.array([len(l[2]) for l in LOFTS]),np.array([l[1] for l in LOFTS])
@nb.njit(fastmath=True)
def _smax(a,b,k):
    h=k-abs(a-b);m=a if a>b else b
    return m if h<=0 else m+h*h/(4*k)
@nb.njit(fastmath=True)
def _smin(a,b,k):
    h=k-abs(a-b);m=a if a<b else b
    return m if h<=0 else m-h*h/(4*k)
@nb.njit(fastmath=True)
def prim(r,x,y,f):
    if r[0]==2:      # a hoof: a wall that slopes like the pastern, round at the toe, open and lower at the heels. 4 x, 5 y, 6 f of the sole's middle, 7 slope, 8 size, 9 width
        px,py,pz=(x-r[4])/r[8],(y-r[5])/r[8],(f-r[6])/r[8];q0=py;py=min(py,.16);z=pz+py*r[7];w=(.0635-.16*py)*r[9];l=(.0700-.12*py) if z>0 else (.0640-.10*py)
        n=2.0 if z>0 else 2.5;q=(abs(px/w)**n+abs(z/l)**n)**(1./n);a=(q-1.)*min(w,l)*.80;top=(q0-.0600-.24*(z+.0))*.97
        return _smax(_smax(a,-q0,.004),top,.010)*r[8]
    if r[0]==0:
        ax,ay,az,bx,by,bz,ra,rb=r[4],r[5],r[6],r[7],r[8],r[9],r[10],r[11];ux,uy,uz=bx-ax,by-ay,bz-az;px,py,pz=x-ax,y-ay,f-az;l2=ux*ux+uy*uy+uz*uz
        t=(px*ux+py*uy+pz*uz)/l2;t=0. if t<0 else 1. if t>1 else t;dx,dy,dz=px-ux*t,py-uy*t,pz-uz*t;return np.sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*t)
    px,py,pz=x-r[4],y-r[5],f-r[6];s,c,sy,cy=r[10],r[11],r[12],r[13];q=pz*c-py*s;w=py*c+pz*s;px,q=px*cy-q*sy,q*cy+px*sy     # pitch: nose down is positive
    a,b,e=px/r[7],w/r[8],q/r[9];k0=np.sqrt(a*a+b*b+e*e);a/=r[7];b/=r[8];e/=r[9];k1=np.sqrt(a*a+b*b+e*e);return k0*(k0-1.)/k1 if k1>1e-9 else -min(r[7],r[8],r[9])
@nb.njit(fastmath=True)
def tube(L,x0,y,f):
    """distance to a tube, and where along its line (0 to number of points - 1)"""
    n=L.shape[0];best=1e9;bi=0;bt=0.
    for i in range(n-1):
        uy,uz=L[i+1,0]-L[i,0],L[i+1,1]-L[i,1];py,pz=y-L[i,0],f-L[i,1];t=(py*uy+pz*uz)/(uy*uy+uz*uz);t=0. if t<0 else 1. if t>1 else t;d=(py-uy*t)**2+(pz-uz*t)**2
        if d<best: best=d;bi=i;bt=t
    i=bi;t=bt;uy,uz=L[i+1,0]-L[i,0],L[i+1,1]-L[i,1]
    if i>0 and t<.5: q=.5-t;uy+=(L[i,0]-L[i-1,0]-uy)*q;uz+=(L[i,1]-L[i-1,1]-uz)*q
    if i<n-2 and t>.5: q=t-.5;uy+=(L[i+2,0]-L[i+1,0]-uy)*q;uz+=(L[i+2,1]-L[i+1,1]-uz)*q
    l=np.sqrt(uy*uy+uz*uz);uy/=l;uz/=l;py,pz=y-(L[i,0]+(L[i+1,0]-L[i,0])*t),f-(L[i,1]+(L[i+1,1]-L[i,1])*t);al=py*uy+pz*uz;h=py*uz-pz*uy
    w=L[i,2]+(L[i+1,2]-L[i,2])*t;v=(L[i,3]+(L[i+1,3]-L[i,3])*t) if h>0 else (L[i,4]+(L[i+1,4]-L[i,4])*t);p=L[i,5]+(L[i+1,5]-L[i,5])*t
    q=h/v;q=-1.2 if q<-1.2 else 1.2 if q>1.2 else q;w=w*(1.-p*q);c=al/min(w,v) if (al>0 and i==n-2 and t>=1. or al<0 and i==0 and t<=0.) else 0.
    x=x0-(L[i,6]+(L[i+1,6]-L[i,6])*t);a,b=x/w,h/v;k0=np.sqrt(a*a+b*b+c*c);a/=w;b/=v;c/=min(w,v);k1=np.sqrt(a*a+b*b+c*c);d=k0*(k0-1.)/k1 if k1>1e-6 else -min(w,v)
    return d,i+t
@nb.njit(fastmath=True)
def field(R,LL,LN,LK,x,y,f):
    x=abs(x);d=1e9;o=0
    for l in range(LN.shape[0]): q,_=tube(LL[o:o+LN[l]],x,y,f);o+=LN[l];d=_smin(d,q,LK[l])
    for i in range(R.shape[0]):
        if R[i,3]>0: d=_smin(d,prim(R[i],x,y,f),R[i,2])
    for i in range(R.shape[0]):
        if R[i,3]<0: d=-_smin(-d,prim(R[i],x,y,f),R[i,2])
    return d
@nb.njit(parallel=True,fastmath=True)
def grid(R,LL,LN,LK,xs,ys,fs):
    """only the cells near the skin are worked out; the rest is filled from a coarse look"""
    st=6;nx,ny,nf=xs.size,ys.size,fs.size;G=np.empty((nx,ny,nf),np.float32);bx,by,bf=(nx+st-1)//st,(ny+st-1)//st,(nf+st-1)//st
    for i in nb.prange(bx*by):
        a,b=i//by,i%by;x0,x1=a*st,min(nx,a*st+st);y0,y1=b*st,min(ny,b*st+st);cx,cy=(xs[x0]+xs[x1-1])/2,(ys[y0]+ys[y1-1])/2;hx,hy=(xs[x1-1]-xs[x0])/2,(ys[y1-1]-ys[y0])/2
        for c in range(bf):
            z0,z1=c*st,min(nf,c*st+st);cz=(fs[z0]+fs[z1-1])/2;hz=(fs[z1-1]-fs[z0])/2;d=field(R,LL,LN,LK,cx,cy,cz)
            if abs(d)>1.9*np.sqrt(hx*hx+hy*hy+hz*hz)+.012: G[x0:x1,y0:y1,z0:z1]=d;continue
            for p in range(x0,x1):
                for q in range(y0,y1):
                    for r in range(z0,z1): G[p,q,r]=field(R,LL,LN,LK,xs[p],ys[q],fs[r])
    return G
@nb.njit(parallel=True,fastmath=True)
def snap(R,LL,LN,LK,V,Nn,turns):
    """points onto the skin, and the skin's direction there"""
    e=.0009
    for i in nb.prange(V.shape[0]):
        for t in range(turns+1):
            x,y,f=V[i,0],V[i,1],V[i,2];d=field(R,LL,LN,LK,x,y,f);gx=field(R,LL,LN,LK,x+e,y,f)-field(R,LL,LN,LK,x-e,y,f);gy=field(R,LL,LN,LK,x,y+e,f)-field(R,LL,LN,LK,x,y-e,f);gz=field(R,LL,LN,LK,x,y,f+e)-field(R,LL,LN,LK,x,y,f-e)
            l=np.sqrt(gx*gx+gy*gy+gz*gz)+1e-12;gx/=l;gy/=l;gz/=l
            if t<turns: d=max(-.005,min(.005,d));V[i,0]-=gx*d;V[i,1]-=gy*d;V[i,2]-=gz*d
            else: Nn[i,0]=gx;Nn[i,1]=gy;Nn[i,2]=gz
@nb.njit(parallel=True,fastmath=True)
def many(R,LL,LN,LK,P):
    o=np.empty(P.shape[0])
    for i in nb.prange(P.shape[0]): o[i]=field(R,LL,LN,LK,P[i,0],P[i,1],P[i,2])
    return o
def axis(parts):
    """a line of the net: (from, to, step), ..."""
    o=[]
    for a,b,s in parts: o.append(np.linspace(a,b,max(2,int(round((b-a)/s))+1))[:-1])
    return np.r_[np.concatenate(o),parts[-1][1]]
def normals(v,t,mid=None):
    c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);n=np.zeros_like(v)
    for i in range(3): np.add.at(n,t[:,i],c)
    if mid is not None: n[mid,0]=0.
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def cut(A,xs,ys,fs,keep=None,smooth=8,melt=None,times=0):
    """the right half of the body, open along the middle plane x = 0. keep(v): 0 where every edge is meant, 1 where rings are ironed out"""
    from skimage.measure import marching_cubes
    import scipy.sparse as sp
    G=grid(*A,xs,ys,fs);v,t,_,_=marching_cubes(G,0.);v=np.stack([np.interp(v[:,i],np.arange(len(a)),a) for i,a in enumerate((xs,ys,fs))],1);t=t.copy();mid=v[:,0]<1e-7;n=np.empty_like(v);snap(*A,v,n,2);v[mid,0]=0.
    E=np.r_[t[:,:2],t[:,1:],t[:,[2,0]]];E=np.r_[E,E[:,::-1]];W=sp.csr_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(v),)*2);W.data[:]=1.;W=sp.diags(1/np.asarray(W.sum(1)).ravel())@W;k=(np.ones(len(v)) if keep is None else keep(v))[:,None]
    for i in range(smooth):
        for m in (.55,-.57): v=v+(W@v-v)*m*k;v[mid,0]=0.
    if melt is not None:         # skin over muscle: small dents close
        k=melt(v)[:,None]
        for i in range(times): v=v+(W@v-v)*k*.5;v[mid,0]=0.
    return v,t,normals(v,t,mid)
def mirror(v,t,n):
    m=np.where(v[:,0]>0)[0];w=np.arange(len(v));w[m]=len(v)+np.arange(len(m));f=np.array([-1,1,1]);return np.r_[v,v[m]*f],np.r_[t,w[t][:,::-1]],np.r_[n,n[m]*f]
