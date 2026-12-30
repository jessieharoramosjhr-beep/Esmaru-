"""Hair painted one by one onto a flat plan of the hide: the tools fur.py works with (the goat's, tools/animals/goat/fur.py, unchanged)."""
import numpy as np, numba as nb
_n=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=lambda x,w: np.exp(-(x/w)**2)
@nb.njit(fastmath=True)
def _h(x,y,z): n=(x*73856093)^(y*19349663)^(z*83492791);n=(n^(n>>13))*1274126177;return ((n^(n>>16))&0xffffff)/16777215.
@nb.njit(fastmath=True,parallel=True)
def noise(P,k,seed):
    o=np.empty(P.shape[0],np.float32)
    for i in nb.prange(P.shape[0]):
        x,y,z=P[i,0]*k+seed*7.31+90,P[i,1]*k+seed*3.17+90,P[i,2]*k+seed*5.93+90;a,b,c=int(np.floor(x)),int(np.floor(y)),int(np.floor(z));u,v,w=x-a,y-b,z-c;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);r=0.
        for p in range(2):
            for q in range(2):
                for s in range(2): r+=_h(a+p,b+q,c+s)*(u if p else 1-u)*(v if q else 1-v)*(w if s else 1-w)
        o[i]=r
    return o
def fbm(P,k,seed): return noise(P,k,seed)*.5+noise(P,k*2.1,seed+1)*.3+noise(P,k*4.3,seed+2)*.2
def seg(p,a,b): u=b-a;t=np.clip(((p-a)*u).sum(-1)/(u*u).sum(),0,1);return np.linalg.norm(p-a-u*t[...,None],axis=-1),t
@nb.njit(fastmath=True)
def _raster(UV,T,A,n):
    M=np.full((n,n),-1,np.int32);O=np.zeros((n,n,A.shape[1]),np.float32)
    for t in range(T.shape[0]):
        i,j,k=T[t];a,b,c=UV[i]*n,UV[j]*n,UV[k]*n;ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(ar)<1e-9: continue
        for y in range(max(0,int(min(a[1],b[1],c[1])-1)),min(n,int(max(a[1],b[1],c[1])+2))):
            for x in range(max(0,int(min(a[0],b[0],c[0])-1)),min(n,int(max(a[0],b[0],c[0])+2))):
                px,py=x+.5,y+.5;u=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar;v=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar;w=1-u-v
                if u<-.02 or v<-.02 or w<-.02: continue
                M[y,x]=t
                for q in range(A.shape[1]): O[y,x,q]=u*A[i,q]+v*A[j,q]+w*A[k,q]
    return M,O
@nb.njit(fastmath=True)
def _hairs(M,DU,root,col,L,W,ang,rnd,I,H,A0):
    """col: dark, pale, tone, rust, black tip. I: dark, pale, tone, rust. A hair lies over those that grow behind it, so the list comes from the back forward"""
    n,m_=M.shape[0],M.shape[1];E=np.zeros((root.shape[0],3))      # E: how much of it was drawn when the piece ended, and where
    for i in range(root.shape[0]):
        x,y=root[i,0],root[i,1];xi,yi=int(x),int(y);d0,d1=DU[yi,xi,0],DU[yi,xi,1];px=np.sqrt(d0*d0+d1*d1)
        if px<=0 or L[i]<=0: continue
        steps=int(L[i]*px)+2;c,s=np.cos(ang[i]),np.sin(ang[i]);bend=(rnd[i,0]-.5)*1.3/steps;w0=W[i]*px*.5;w0=max(w0,.55)
        lx,ly=x,y
        for j in range(int(A0[i]*steps),steps):
            a=j/steps;xi,yi=int(x),int(y)
            if xi<1 or yi<1 or xi>=m_-1 or yi>=n-1 or M[yi,xi]<0:
                E[i,0]=a;E[i,1]=lx;E[i,2]=ly;break
            lx,ly=x,y
            dx,dy=DU[yi,xi,0]*c-DU[yi,xi,1]*s,DU[yi,xi,0]*s+DU[yi,xi,1]*c;l=np.sqrt(dx*dx+dy*dy)+1e-9;dx/=l;dy/=l
            w=w0*(1-a*a*.85);h=.18+.82*np.sin(min(1.,a*1.25)*1.5708);tip=col[i,4]*max(0.,min(1.,(a-.55)*5.));dk=max(col[i,0],tip);pl=col[i,1]*(1-tip);tn=min(1.,max(0.,col[i,2]+(a-.4)*.22));r=int(w+1.5)
            for oy in range(-r,r+1):
                for ox in range(-r,r+1):
                    X,Y=xi+ox,yi+oy
                    if X<0 or Y<0 or X>=m_ or Y>=n or M[Y,X]<0: continue
                    e=abs((X+.5-x)*dy-(Y+.5-y)*dx);al=min(1.,w+.5-e)
                    if al<=0: continue
                    al*=.92*min(1.,.35+a*4.)*(1-.55*max(0.,a-.75)*4)
                    I[Y,X,0]+=(dk-I[Y,X,0])*al;I[Y,X,1]+=(pl-I[Y,X,1])*al;I[Y,X,2]+=(tn-I[Y,X,2])*al;I[Y,X,3]+=(col[i,3]-I[Y,X,3])*al;H[Y,X]+=(h-H[Y,X])*al
            x+=dx;y+=dy;c,s=c-s*bend,s+c*bend
    return E
@nb.njit
def _locks(q):
    o=np.empty((q.shape[0],3))
    for i in range(q.shape[0]):
        for k in range(3): o[i,k]=_h(q[i,0]+k*977,q[i,1]+k*331,q[i,2])
    return o
