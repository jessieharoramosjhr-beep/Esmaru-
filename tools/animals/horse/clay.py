"""Soft solids that melt into each other, cut out with marching cubes: the tools shape.py works with (after the goat's, tools/animals/goat).
Half a body is described (its right side, x > 0). The net is finer where the face and the feet are."""
import numpy as np, numba as nb
ROWS=[];LOFTS=[]
def reset(): ROWS.clear();LOFTS.clear();LINES.clear()
def add(kind,b,k,sign,*v): ROWS.append([kind,b,k,sign]+list(v)+[0.]*(16-len(v)))
def loft(bones,k,pts):
    """a tube along a line in the middle plane: y, f, half width, up, down, pear (how much narrower the top is than the bottom), how far to the side.
    Of a line that runs down a leg, up is the front and down the back"""
    from scipy.interpolate import PchipInterpolator,CubicSpline
    q=np.array([list(p)+[0.]*(7-len(p)) for p in pts],float);s=np.r_[0,np.cumsum(np.hypot(np.diff(q[:,0]),np.diff(q[:,1])))];n=int(max(24,min(230,s[-1]/.0065)));S=np.linspace(0,s[-1],n);o=np.empty((n,7))
    o[:,:2]=CubicSpline(s,q[:,:2])(S);o[:,2:]=PchipInterpolator(s,q[:,2:])(S);LOFTS.append((bones,k,o))
def line(bone,pts,w,h,flat=0):
    """a vein (h > 0) or a crease (h < 0) along points, w wide; it lies on the skin and thins out at both ends. flat: x does not count, so it runs right round the middle and only its start thins out"""
    LINES.append((bone,np.array([(p[0],p[1],p[2]) for p in pts],float),w,h,flat))
LINES=[]
def packed():
    from scipy.interpolate import CubicSpline
    B=(np.array(ROWS,float),np.concatenate([l[2] for l in LOFTS]),np.array([len(l[2]) for l in LOFTS]),np.array([l[1] for l in LOFTS]));none=(np.zeros((0,8)),np.zeros((0,4)));G=[];P=[];o=0
    for bone,p,w,h,flat in LINES:
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=max(5,int(s[-1]/max(.006,w*1.2))+2);u=np.linspace(0,s[-1],n);q=CubicSpline(s,p)(u) if len(p)>2 else np.stack([np.interp(u,s,p[:,i]) for i in range(3)],1)
        if not flat: side(*B,*none,q)
        a=u/s[-1];k=np.minimum(1,a/.3) if flat else np.minimum(1,np.minimum(a,1-a)/.28);k=k*k*(3-2*k);c=q.mean(0);G.append([*c,np.linalg.norm(q-c,axis=1).max()+3.4*w,o,n,w,flat]);P.append(np.c_[q,h*k]);o+=n
    return (*B,np.array(G,float),np.concatenate(P)) if G else (*B,*none)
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
    if r[0]==5:      # the opening between the lids, down to just under the ball. 4 middle of the eye, 7 out of it, 10 toward the nose, 13 half length, 14 half height, 15 ball
        px,py,pz=x-r[4],y-r[5],f-r[6];a=px*r[7]+py*r[8]+pz*r[9];u=(px*r[10]+py*r[11]+pz*r[12])/r[13];v=(px*(r[8]*r[12]-r[9]*r[11])+py*(r[9]*r[10]-r[7]*r[12])+pz*(r[7]*r[11]-r[8]*r[10]))/r[14]
        v=v/(1.12+.16*u) if v>0 else v/(.88-.10*u);q=(abs(u)**1.75+abs(v)**1.75)**(1./1.75);d=np.sqrt(px*px+py*py+pz*pz);return max((q-1.)*r[14] if a>0 else .05,r[15]-d)
    if r[0]==0:
        ux,uy,uz=r[7]-r[4],r[8]-r[5],r[9]-r[6];px,py,pz=x-r[4],y-r[5],f-r[6];l2=ux*ux+uy*uy+uz*uz;rr=r[10]-r[11];a2=l2-rr*rr;q=px*ux+py*uy+pz*uz;z=q-l2      # two balls and the skin stretched over them, without an edge
        x2=(px*l2-ux*q)**2+(py*l2-uy*q)**2+(pz*l2-uz*q)**2;y2=q*q*l2;z2=z*z*l2;k=np.sign(rr)*rr*rr*x2
        if np.sign(z)*a2*z2>k: return np.sqrt(x2+z2)/l2-r[11]
        if np.sign(q)*a2*y2<k: return np.sqrt(x2+y2)/l2-r[10]
        return (np.sqrt(x2*a2/l2)+q*rr)/l2-r[10]
    px,py,pz=x-r[4],y-r[5],f-r[6];s,c,sy,cy=r[10],r[11],r[12],r[13];q=pz*c-py*s;w=py*c+pz*s;px,q=px*cy-q*sy,q*cy+px*sy     # pitch: nose down is positive
    a,b,e=px/r[7],w/r[8],q/r[9];k0=np.sqrt(a*a+b*b+e*e);a/=r[7];b/=r[8];e/=r[9];k1=np.sqrt(a*a+b*b+e*e);return k0*(k0-1.)/k1 if k1>1e-9 else -min(r[7],r[8],r[9])
@nb.njit(fastmath=True)
def _tan(L,i,n):
    a,b=max(0,i-1),min(n-1,i+1);y,z=L[b,0]-L[a,0],L[b,1]-L[a,1];l=np.sqrt(y*y+z*z);return y/l,z/l
@nb.njit(fastmath=True)
def tube(L,x0,y,f):
    """distance to a tube, and where along its line (0 to number of points - 1). Between two points of the line a place belongs to the plane that turns from the one's to the other's: so nothing steps"""
    n=L.shape[0];best=1e9;i=0
    for q in range(n-1):
        uy,uz=(L[q+1,0]+L[q,0])*.5,(L[q+1,1]+L[q,1])*.5;d=(y-uy)**2+(f-uz)**2
        if d<best: best=d;i=q
    c=0.;t=0.
    for turn in range(8):
        ay,az=_tan(L,i,n);by,bz=_tan(L,i+1,n);d0=(y-L[i,0])*ay+(f-L[i,1])*az;d1=(L[i+1,0]-y)*by+(L[i+1,1]-f)*bz
        if d0<0 and d1>=0:
            if i==0: t=0.;c=d0;break
            i-=1
        elif d1<0 and d0>=0:
            if i==n-2: t=1.;c=-d1;break
            i+=1
        else:
            t=d0/(d0+d1) if abs(d0+d1)>1e-9 else .5;t=0. if t<0 else 1. if t>1 else t;break
    ay,az=_tan(L,i,n);by,bz=_tan(L,i+1,n);uy,uz=ay+(by-ay)*t,az+(bz-az)*t;l=np.sqrt(uy*uy+uz*uz);uy/=l;uz/=l;py,pz=y-(L[i,0]+(L[i+1,0]-L[i,0])*t),f-(L[i,1]+(L[i+1,1]-L[i,1])*t);h=py*uz-pz*uy
    w=L[i,2]+(L[i+1,2]-L[i,2])*t;q=h/.012;q=0. if q<-1 else 1. if q>1 else .5+q*(.75-.25*q*q);vu=L[i,3]+(L[i+1,3]-L[i,3])*t;vd=L[i,4]+(L[i+1,4]-L[i,4])*t;v=vd+(vu-vd)*q;p=L[i,5]+(L[i+1,5]-L[i,5])*t
    q=h/v;q=-1.2 if q<-1.2 else 1.2 if q>1.2 else q;w=w*(1.-p*q);c/=min(w,v)
    x=x0-(L[i,6]+(L[i+1,6]-L[i,6])*t);a,b=x/w,h/v;k0=np.sqrt(a*a+b*b+c*c);a/=w;b/=v;c/=min(w,v);k1=np.sqrt(a*a+b*b+c*c);d=k0*(k0-1.)/k1 if k1>1e-6 else -min(w,v)
    return d,i+t
@nb.njit(fastmath=True)
def field(R,LL,LN,LK,GG,GP,x,y,f):
    x=abs(x);d=1e9;o=0
    for l in range(LN.shape[0]): q,_=tube(LL[o:o+LN[l]],x,y,f);o+=LN[l];d=_smin(d,q,LK[l])
    for i in range(R.shape[0]):
        if R[i,3]>0: d=_smin(d,prim(R[i],x,y,f),R[i,2])
    for i in range(R.shape[0]):
        if R[i,3]<0: d=-_smin(-d,prim(R[i],x,y,f),R[i,2])
    for g in range(GG.shape[0]):
        G=GG[g];flat=G[7]>0
        if not flat and (x-G[0])**2+(y-G[1])**2+(f-G[2])**2>G[3]*G[3]: continue
        m=0.;w2=G[6]*G[6]
        for i in range(int(G[4]),int(G[4]+G[5])-1):
            ux=0. if flat else GP[i+1,0]-GP[i,0];uy,uz=GP[i+1,1]-GP[i,1],GP[i+1,2]-GP[i,2];px=0. if flat else x-GP[i,0];py,pz=y-GP[i,1],f-GP[i,2]
            t=(px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz);t=0. if t<0 else 1. if t>1 else t;q=((px-ux*t)**2+(py-uy*t)**2+(pz-uz*t)**2)/w2
            if q<12.:
                q=np.exp(-q)*(GP[i,3]+(GP[i+1,3]-GP[i,3])*t)
                if abs(q)>abs(m): m=q
        d-=m
    return d
@nb.njit(parallel=True,fastmath=True)
def grid(R,LL,LN,LK,GG,GP,xs,ys,fs):
    """only the cells near the skin are worked out; the rest is filled from a coarse look"""
    st=6;nx,ny,nf=xs.size,ys.size,fs.size;G=np.empty((nx,ny,nf),np.float32);bx,by,bf=(nx+st-1)//st,(ny+st-1)//st,(nf+st-1)//st
    for i in nb.prange(bx*by):
        a,b=i//by,i%by;x0,x1=a*st,min(nx,a*st+st);y0,y1=b*st,min(ny,b*st+st);cx,cy=(xs[x0]+xs[x1-1])/2,(ys[y0]+ys[y1-1])/2;hx,hy=(xs[x1-1]-xs[x0])/2,(ys[y1-1]-ys[y0])/2
        for c in range(bf):
            z0,z1=c*st,min(nf,c*st+st);cz=(fs[z0]+fs[z1-1])/2;hz=(fs[z1-1]-fs[z0])/2;d=field(R,LL,LN,LK,GG,GP,cx,cy,cz)
            if abs(d)>1.9*np.sqrt(hx*hx+hy*hy+hz*hz)+.012: G[x0:x1,y0:y1,z0:z1]=d;continue
            for p in range(x0,x1):
                for q in range(y0,y1):
                    for r in range(z0,z1): G[p,q,r]=field(R,LL,LN,LK,GG,GP,xs[p],ys[q],fs[r])
    return G
@nb.njit(parallel=True,fastmath=True)
def snap(R,LL,LN,LK,GG,GP,V,Nn,turns):
    """points onto the skin, and the skin's direction there"""
    e=.0015
    for i in nb.prange(V.shape[0]):
        for t in range(turns+1):
            x,y,f=V[i,0],V[i,1],V[i,2];d=field(R,LL,LN,LK,GG,GP,x,y,f);gx=field(R,LL,LN,LK,GG,GP,x+e,y,f)-field(R,LL,LN,LK,GG,GP,x-e,y,f);gy=field(R,LL,LN,LK,GG,GP,x,y+e,f)-field(R,LL,LN,LK,GG,GP,x,y-e,f);gz=field(R,LL,LN,LK,GG,GP,x,y,f+e)-field(R,LL,LN,LK,GG,GP,x,y,f-e)
            l=np.sqrt(gx*gx+gy*gy+gz*gz)+1e-12;gx/=l;gy/=l;gz/=l
            if t<turns: d=max(-.005,min(.005,d));V[i,0]-=gx*d;V[i,1]-=gy*d;V[i,2]-=gz*d
            else: Nn[i,0]=gx;Nn[i,1]=gy;Nn[i,2]=gz
@nb.njit(parallel=True,fastmath=True)
def many(R,LL,LN,LK,GG,GP,P):
    o=np.empty(P.shape[0])
    for i in nb.prange(P.shape[0]): o[i]=field(R,LL,LN,LK,GG,GP,P[i,0],P[i,1],P[i,2])
    return o
@nb.njit(fastmath=True)
def side(R,LL,LN,LK,GG,GP,P):
    """onto the skin, straight from the side: from outside, or from the middle for a line on the inside of a leg (x below 0 says so)"""
    for i in range(P.shape[0]):
        inn=P[i,0]<0;y,f=P[i,1],P[i,2];a=0. if inn else .42;st=.0015 if inn else -.0015
        if inn and field(R,LL,LN,LK,GG,GP,0.,y,f)<0: P[i,0]=-P[i,0];continue
        for n in range(290):
            if field(R,LL,LN,LK,GG,GP,a,y,f)<0: break
            a+=st
        else: P[i,0]=abs(P[i,0]);continue
        b=a-st
        for n in range(12):
            m=(a+b)*.5
            if field(R,LL,LN,LK,GG,GP,m,y,f)<0: a=m
            else: b=m
        P[i,0]=a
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
def cut(A,xs,ys,fs,keep=None,smooth=4):
    """the right half of the body, open along the middle plane x = 0. keep(v): 0 where every edge is meant, 1 where the net is evened out"""
    from skimage.measure import marching_cubes
    import scipy.sparse as sp
    G=grid(*A,xs,ys,fs);v,t,_,_=marching_cubes(G,0.);v=np.stack([np.interp(v[:,i],np.arange(len(a)),a) for i,a in enumerate((xs,ys,fs))],1);t=t.copy();mid=v[:,0]<1e-7;n=np.empty_like(v);snap(*A,v,n,2);v[mid,0]=0.
    E=np.r_[t[:,:2],t[:,1:],t[:,[2,0]]];E=np.r_[E,E[:,::-1]];W=sp.csr_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(v),)*2);W.data[:]=1.;W=sp.diags(1/np.asarray(W.sum(1)).ravel())@W;k=(np.ones(len(v)) if keep is None else keep(v))[:,None]
    for i in range(smooth):
        for m in (.55,-.57): v=v+(W@v-v)*m*k;v[mid,0]=0.
    snap(*A,v,n,1);v[mid,0]=0.;n[mid,0]=0.;return v,t,n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def mirror(v,t,n):
    m=np.where(v[:,0]>0)[0];w=np.arange(len(v));w[m]=len(v)+np.arange(len(m));f=np.array([-1,1,1]);return np.r_[v,v[m]*f],np.r_[t,w[t][:,::-1]],np.r_[n,n[m]*f]
