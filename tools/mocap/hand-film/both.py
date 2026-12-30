"""both readings of every picture, then the one line through them that moves least: python both.py PART OF -> part files;  python both.py join"""
import sys,numpy as np
ARG=sys.argv[1:]; sys.argv=[sys.argv[0],'x']
import fit
from scipy.spatial.transform import Rotation as Q
Z=np.load('fit.npz'); ph,kn=Z['ph'],Z['kn']; n=len(fit.FR)
fit.REST=np.r_[np.zeros(6),[0,-.1,.35,.25],[.18,.3,.18,.08],[.2,.35,.2,.02],[.22,.4,.2,-.04],[.25,.4,.2,-.12]]
PV=np.array([fit.rv(q[None,:3])[0][2,0] for q in Z['v']]); fit.ZW=np.where((PV>.1)|(fit.ED[:,0]<1),.05,.02); old=fit.res
def res(v,i,prev,wp,ph=None,kn=None):
    r=old(v,i,prev,wp,ph,kn); v=np.atleast_2d(v); a=v[:,6:]; return np.concatenate([r,(a[:,[4,8,12,16]]-.12)/.5,(a[:,[5,9,13,17]]-.2)/.8],1)
fit.res=res
# the forearm: the elbow stays about where it is, off the picture; found from the pictures where the hand lies flat in line with the arm
fl=[i for i in range(n) if Z['e'][i].mean()<14 and np.abs(Z['v'][i,[10,14,18,22]]).max()<.35]; ax=np.array([-fit.rv(Z['v'][i:i+1,:3])[0][:,1] for i in fl]); E=np.median(np.array([Z['v'][i,3:6]-.25*a for i,a in zip(fl,ax)]),0)
if ARG[0]=='0': print('flat pictures',len(fl),fl[::12],'elbow',np.round(E,3))
def arm(v):
    d=v[:,3:6]-E; return d/np.linalg.norm(d,axis=1,keepdims=True)
res1=res
def res(v,i,prev,wp,ph=None,kn=None):
    r=res1(v,i,prev,wp,ph,kn); v=np.atleast_2d(v); up=-fit.rv(v[:,:3])[:,:,1]; return np.concatenate([r,(up-arm(v))/(.22 if fit.ZW[i]>.03 else .6)],1)
fit.res=res
def flip(v):
    R=fit.rv(v[None,:3])[0]; M=np.diag([1,1,-1.]); A=M@R; u=A[:,1]; a=A[:,2]; x=np.cross(u,a); return np.r_[Q.from_matrix(np.column_stack([x,u,a])).as_rotvec(),v[3:]]
if ARG[0]!='join':
    k,m=int(ARG[0]),int(ARG[1]); lo,hi=k*n//m,(k+1)*n//m; out=[]
    for i in range(lo,hi):
        s=fit.start(i); v0=Z['v'][i]; st=[v0,flip(v0),s,flip(s)]
        for q in (1,3): st[q][[10,14,18,22]]=.1
        c=[]
        for q in st:
            q=q.copy(); q[2+3]=np.clip(q[5],.15,1.5); v,cost=fit.solve(i,q,None,None,16,ph,kn)
            if all(np.linalg.norm(Q.from_rotvec(v[:3]).inv()*Q.from_rotvec(w[:3]).as_matrix()[:,0]-[1,0,0])>.12 for w,_ in c if False) or True: c.append((v,cost))
        # the palm to the camera: a straight finger and a bent one can look the same. Begin from a flat hand and ask each finger by itself
        up=[q for q in st]; pv=fit.rv(v0[None,:3])[0][2,0]
        if fit.ED[i,0]<1 or pv>.1:
            best=[]
            for q in (flip(s),s,flip(v0)):
                q=q.copy(); q[10:26]=np.r_[[-.05,.12,.07,.15],[-.05,.12,.07,.02],[-.05,.12,.07,-.05],[-.02,.12,.07,-.15]]; q[5]=np.clip(q[5],.17,.4); best.append(fit.solve(i,q,None,None,16,ph,kn))
            v,cost=min(best,key=lambda b:b[1])
            for f in range(1,5):
                o=6+f*4
                for alt in ((1.0,.25,.15),(-.1,.1,.05),(.5,.9,.5)):
                    if abs(alt[0]-v[o])<.35: continue
                    q=v.copy(); q[o:o+3]=alt; w,k2=fit.solve(i,q,None,None,7,ph,kn)
                    if k2<cost-.3: v,cost=w,k2
            c.append((v,cost))
        else: c.append(c[0])
        out.append([np.r_[v,cost] for v,cost in c])
    np.save('part%d.npy'%k,np.array(out)); print(k,'done')
else:
    A=np.concatenate([np.load('part%d.npy'%k) for k in range(int(ARG[1]))]); V,C=A[...,:26],A[...,26]; m=V.shape[1]
    Rm=Q.from_rotvec(V[...,:3].reshape(-1,3)).as_matrix().reshape(n,m,3,3)
    def trans(i,a,b):
        d=np.arccos(np.clip((np.trace(Rm[i-1,a].T@Rm[i,b])-1)/2,-1,1)); return (d/.12)**2*.5+(((V[i,b,6:]-V[i-1,a,6:])/.22)**2).sum()*.25
    D=C[0].copy(); B=np.zeros((n,m),int)
    for i in range(1,n):
        T=np.array([[D[a]+min(trans(i,a,b),160) for a in range(m)] for b in range(m)]); B[i]=T.argmin(1); D=T.min(1)+C[i]
    path=[int(D.argmin())]; 
    for i in range(n-1,0,-1): path.append(int(B[i][path[-1]]))
    path=path[::-1]; v=np.array([V[i,path[i]] for i in range(n)])
    # twice more, each picture held between its neighbours
    for r in range(2):
        w=v.copy()
        for i in range(1,n-1):
            mid=v[i].copy(); mid[3:]=(v[i-1,3:]+v[i+1,3:])/2; mid[:3]=Q.from_rotvec(np.array([v[i-1,:3],v[i+1,:3]])).mean().as_rotvec(); q=Q.from_rotvec(v[i,:3]).as_rotvec()
            if np.linalg.norm(mid[:3]-q)>3: mid[:3]=q
            w[i],_=fit.solve(i,v[i],mid,fit.wp*.35,6,ph,kn)
        v=w
    O=fit.fk(v[:,6:],ph,kn); X=np.einsum('nij,nkj->nki',fit.rv(v[:,:3]),O)+v[:,None,3:6]; uv=X[...,:2]/X[...,2:]; e=np.linalg.norm(uv-fit.P2,axis=-1)*fit.foc
    print('off in the picture: median %.1f, 95%% %.1f'%(np.median(e),np.percentile(e,95)),'which start',np.bincount(path)); np.savez('fit2.npz',v=v,ph=ph,kn=kn,uv=uv*fit.foc+[fit.W/2,fit.H/2],e=e)
