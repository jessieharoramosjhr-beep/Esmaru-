"""his left shoulder as a block of small tetrahedra with bones in it: made once, asked for any way of holding the arm"""
from body import *; from girdle import *; import ctypes, scipy.sparse as sp, time
from scipy.sparse.linalg import splu
L_=lib('el'); D8=pd('f8',flags='C'); I4=pd('i4',flags='C')
L_.step.argtypes=[D8,I4,D8,D8,D8,D8,D8,ctypes.c_int,D8,ctypes.c_void_p]; L_.lines.argtypes=[D8,I4,ctypes.c_int,ctypes.c_int,ctypes.c_int,ctypes.c_double,ctypes.c_double,ctypes.c_double,ctypes.c_int,I4,D8]
S=A.S
RIB=np.array([(1.06,.112,.080,-.055),(1.10,.110,.082,-.058),(1.16,.113,.084,-.068),(1.20,.119,.085,-.074),(1.25,.124,.083,-.080),(1.30,.121,.076,-.083),(1.35,.109,.062,-.082),(1.40,.083,.040,-.078),(1.43,.058,.022,-.072),(1.46,.042,.014,-.060),(1.53,.040,.012,-.050)])
def rib(p):
    """how far outside the ribs a place is (metres, roughly), and which way out"""
    w,f,b=(np.interp(p[:,1],RIB[:,0],RIB[:,k]) for k in (1,2,3)); c,h=(f+b)/2,(f-b)/2; u=np.stack([p[:,0]/w,(p[:,2]-c)/h],1); n=2.3; r=((np.abs(u)**n).sum(1)+1e-12)**(1/n); gx=np.sign(u[:,0])*np.abs(u[:,0])**(n-1)/w; gz=np.sign(u[:,1])*np.abs(u[:,1])**(n-1)/h; l=np.hypot(gx,gz)*r**(1-n)+1e-9; d=(r-1)/l; N=np.stack([gx,0*gx,gz],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12; return d,N
def seg(p,a,b): a,b=np.array(a),np.array(b); t=np.clip((p-a)@(b-a)/((b-a)@(b-a)),0,1); return np.linalg.norm(p-a-t[:,None]*(b-a),axis=1),t
def way(p,pts): return np.min([seg(p,a,b)[0] for a,b in zip(pts[:-1],pts[1:])],0)
CLAV=[(.020,1.418,.026),(.060,1.427,.016),(.110,1.439,-.010),(.158,1.434,-.034)]; SPINE=[(.070,1.390,-.104),(.120,1.408,-.098),(.158,1.425,-.075),(.178,1.430,-.045)]; CORNERS=np.array([(.070,1.412,-.086),(.100,1.268,-.098),(.160,1.385,-.066)])
def plate(p):
    """distance from the blade's flat bone, and on which side (below nothing: towards the ribs)"""
    a,b,c=CORNERS; n=np.cross(b-a,c-a); n/=np.linalg.norm(n); n*=np.sign(-n[2]); s=(p-a)@n; q=p-s[:,None]*n; M=np.stack([b-a,c-a],1); uv=np.linalg.lstsq(M,(q-a).T,rcond=None)[0].T; ins=(uv>=0).all(1)&(uv.sum(1)<=1); e=np.min([seg(p,CORNERS[i],CORNERS[(i+1)%3])[0] for i in range(3)],0); return np.where(ins,np.abs(s),e),s,ins
class Lattice:
    def __init__(s,h=.006,x0=-.012,y0=1.07,y1=1.515,ymid=1.17,say=print):
        t0=time.time(); lo=np.array([x0,y0,-.150]); hi=np.array([.262,y1,.125]); n=np.ceil((hi-lo)/h).astype(int); s.h,s.lo,s.n=h,lo,n; nx,ny,nz=n
        # inside or not, at 2x2x2 places a cell
        g=h/2; mx,my,mz=n*2; cnt=np.zeros(mx*my,'i4'); K=16; zz=np.full(mx*my*K,1e9); PP=np.ascontiguousarray(Q+1e-7*np.array([1.3,.7,0])); L_.lines(PP,np.ascontiguousarray(T,'i4'),len(T),mx,my,lo[0]+g/2,lo[1]+g/2,g,K,cnt,zz); zz=np.sort(zz.reshape(my,mx,K),2); Z=lo[2]+g/2+g*np.arange(mz); ins=(zz[...,None]<Z).sum(2)%2==1   # y x z
        s.odd=(cnt%2).sum(); f=ins.reshape(ny,2,nx,2,nz,2).mean((1,3,5)); c=np.stack(np.meshgrid(np.arange(nx),np.arange(ny),np.arange(nz),indexing='ij'),-1).reshape(-1,3); fill=f[c[:,1],c[:,0],c[:,2]]; C=lo+(c+.5)*h
        # which skin is nearest: arm or trunk (only asked under the pit of the arm)
        arm_=arm>.5; near=cKDTree(Q).query(C)[1]; isarm=arm_[near]; low=C[:,1]<1.300+.35*np.clip(C[:,2]*-1-.06,0,.05)
        d,_=rib(C); keep=(fill>0)&(d>-.4*h)&~((np.linalg.norm(C-G0,axis=1)<.021)); keep&=~(isarm&(C[:,1]<ymid)); c,C,fill,isarm,low,d=[v[keep] for v in (c,C,fill,isarm,low,d)]
        # corners; under the pit the arm's and the trunk's are two, though they lie in one place
        off=np.array([[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]]); v=(c[:,None]+off); idy=v[...,0]*10**6+v[...,1]*10**3+v[...,2]; splitting=(low&isarm)[:,None]&np.ones(8,bool); shared=np.unique(idy[~low]); tag=np.where(splitting&~np.isin(idy,shared),1,0); key=idy*2+tag; u,inv8=np.unique(key.ravel(),return_inverse=True); inv8=inv8.reshape(-1,8); s.X=lo+h*np.stack([u//2//10**6,u//2//1000%1000,u//2%1000],1).astype(float); s.tag=u%2; s.cells=inv8; s.c=c; s.C=C; s.fill=fill; s.cellarm=isarm&low
        # five or six tetrahedra a cube: six, all round one long diagonal, turned from cell to cell so that no direction is stiffer
        kuhn=np.array([[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]]); flip=(c%2); te=[]; 
        for a in range(2):
            for b in range(2):
                for e in range(2):
                    m=(flip==[a,b,e]).all(1); p=np.array([i^(a|b<<1|e<<2) for i in range(8)]); q=p[kuhn]; te.append((np.flatnonzero(m),inv8[m][:,q]))
        cid=np.concatenate([np.repeat(i,6) for i,_ in te]); t=np.concatenate([q.reshape(-1,4) for _,q in te]); D=np.stack([s.X[t[:,k]]-s.X[t[:,0]] for k in (1,2,3)],2); neg=np.linalg.det(D)<0; t[neg]=t[neg][:,[0,2,1,3]]; D=np.stack([s.X[t[:,k]]-s.X[t[:,0]] for k in (1,2,3)],2); s.t=np.ascontiguousarray(t,'i4'); s.Dm=np.ascontiguousarray(np.linalg.inv(D).reshape(-1,9)); s.vol=np.linalg.det(D)/6*np.maximum(fill[cid],.25); s.cid=cid; s.mid=s.X[t].mean(1); say('cells',len(c),'corners',len(s.X),'tetrahedra',len(t),'odd lines',s.odd,round(time.time()-t0,1),'s')
