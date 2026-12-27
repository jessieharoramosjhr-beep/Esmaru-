"""the shares of both shoulders, once the joints are found (make.py). Two things need it. His body is not the same on both sides, so with the shares of the left, asked in the mirror, his right stood a
little further off the truth (1.8 mm instead of 1.4) and less smooth: the truth is carried over (each place of the right, in the mirror, goes with the nearest of the left and its tilt), the joints stay the
left's in the mirror, as in the game, and the shares are found anew. And where the neck is joined to the head the skin has to hang on what the head hangs on, point for point, or a crack opens round it:
towards the join the movement of the shoulder dies away"""
import bpy, face, fit, make; from face import *
swap=np.arange(56)
LAM=1e-3; fit.EVEN=float(os.environ.get('EVEN','60')); fit.SLIP=float(os.environ.get('SLIP','.018'))      # smoother than while the joints are looked for: behind a shoulder lifted right up the skin lay over itself in a hard ledge, twice as long with 2e-4, 5 and .008
for a_,b_ in ((3,5),(4,6),(16,17),(18,20),(19,21),(7,9),(8,10),(22,24),(23,25),*((26+2*i,27+2*i) for i in range(15))): swap[a_],swap[b_]=b_,a_
rt=np.flatnonzero((Q[:,0]<.005)&(Q[:,1]>1.08)&(Q[:,1]<1.50)&~((armR>.5)&(Q[:,1]<1.185))); m=Q[rt]*[-1,1,1]; ixr=np.full(len(Q),-1); ixr[rt]=np.arange(len(rt)); trR=ixr[T]; trR=trR[(trR>=0).all(1)][:,::-1]
from scipy.spatial import cKDTree
_z=np.load(os.environ.get('SHOULDER_NPZ',ME+'/mateo.npz'),allow_pickle=True); ring_=cKDTree(_z['P'][:int(_z['nh'])]).query(Q)[0]<2e-5; above=cKDTree(Q[ring_|(Q[:,1]>=1.50)])
def neck(X): return S(.002,.040,above.query(X)[0])
class Side:
    """for the length of a with, the functions of the fit look at his right, in the mirror"""
    def __enter__(s):
        s.old=[(M_,k,getattr(M_,k)) for M_ in (fit,make,face) for k in ('Pr','tr','H0','M1','reg') if hasattr(M_,k)]
        for M_ in (fit,make,face): M_.Pr,M_.tr,M_.H0,M_.reg=m,trR,WH0[rt][:,swap[:WH0.shape[1]]] if WH0.shape[1]==56 else np.pad(WH0,((0,0),(0,56-WH0.shape[1])))[rt][:,swap][:,:WH0.shape[1]],rt
        fit.M1=face.M1=make.M1=fit.graph(); return s
    def __exit__(s,*a):
        for M_,k,v in s.old: setattr(M_,k,v)
def carried(d):
    """the truth, for his right"""
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    E=ring(); N0=A.normals(Pr,tr); F=tilt(d['V'],E,N0); al_=arm[reg]>.5; ta=al_[tr].sum(1)>=2; parts=[(t_,BVHTree.FromPolygons(Pr.tolist(),t_.tolist())) for t_ in (tr[~ta],tr[ta])]; whole=BVHTree.FromPolygons(Pr.tolist(),tr.tolist()); q=np.zeros((len(m),3),int); w=np.zeros((len(m),3)); far=np.zeros(len(m)); Nr=A.normals(m,trR)
    for i,p in enumerate(m):
        t_,h=(tr,whole.find_nearest(Vector(p))) if not (p[1]<1.32 and abs(p[0]-.155)<.03) else (lambda x:(x[0],x[1].find_nearest(Vector(p))))(parts[int(armR[rt[i]]>.5)])
        q[i]=t_[h[2]]; w[i]=np.linalg.lstsq(np.r_[Pr[q[i]].T,[[1,1,1]]],np.r_[np.array(h[0]),1],rcond=None)[0].clip(0,1); w[i]/=w[i].sum(); far[i]=h[3]
    mix=lambda a:np.einsum('ik,ik...->i...',w,a[q]); FR=np.einsum('ik,pikab->piab',w,F[:,q]); base=mix(Pr); V=np.stack([mix(v) for v in d['V']])+np.einsum('piab,ib->pia',FR,m-base); D=V-m; D=np.stack([A.spread(m,trR,x,.004) for x in D]); print('mirror: farthest %.1f mm'%(far.max()*1e3)); return m+D,mix(d['W'])
def solve(d,V,W0_,side,rounds=10,say=print):
    """V: the truth, W0_: shares to begin from"""
    from contextlib import nullcontext
    with (Side() if side else nullcontext()):
        m,trR=make.Pr,make.tr; V=m+(V-m)*neck(m*([-1,1,1] if side else 1))[None,:,None]
        K=len(d['f']); s=fit.Fit.__new__(fit.Fit); s.V=V; s.K=K; s.n=len(m); s.m=len(V); s.R=d['Rt']; L=A.stiff(m,trR)[1]; s.ar=L/L.mean(); H=make.H0; s.fix=H[:,4]+H[:,30]; s.pin=s.fix>.6; seam=ring_[make.reg]; s.fr=1-s.fix; s.T=np.zeros((s.m,K+2,3,4)); s.T[:,0,:3,:3]=np.eye(3)
        for p,(R,t) in enumerate(d['Rt']): s.T[p,1]=np.c_[R,t]; s.T[p,2:]=run_table(d['c'],d['f'],(R,t),d['at'])
        W=np.zeros((s.n,K+2)); W[:,0]=W0_[:,TRUNK].sum(1)+W0_[:,16]; W[:,1]=(W0_[:,[3,4,18,30]].sum(1)-s.fix).clip(0)
        for j,s_ in enumerate(SLOT[0]): W[:,2+j]=W0_[:,s_]
        W/=W.sum(1,keepdims=True)+1e-9; s.W=W; N0=np.stack([A.normals(v,trR) for v in V]); K0=fit.M1@fit.M1
        for i in range(rounds):
            _,q=s.err(); d_=V-q; d_-=N0*(d_*N0).sum(2,keepdims=True); l=np.linalg.norm(d_,axis=2,keepdims=True); d_*=.85*np.minimum(1,fit.SLIP/(l+1e-9)); s.V=V-np.stack([K0@x for x in d_]); s.weights(LAM,12,2e-6 if i<rounds-3 else 0,4 if i>2 else None); s.W[seam]=0; s.W[seam,0]=1
            if i%3==0 or i==rounds-1: _,q=s.err(); e=abs(((q-V)*N0).sum(2)); k=s.live(); say(i,'rms %.2f p95 %.2f max %.1f mm'%(np.sqrt((e[:,k]**2).mean())*1e3,np.percentile(e[:,k],95)*1e3,e[:,k].max()*1e3))
        WR=four(make.share(s.W)); return V,WR
if __name__=='__main__':
    d=pickle.load(open(ME+'/fit.pkl','rb')); VR0,W0_=carried(d); VL,WL=solve(d,d['V'],d['W'],0); VR,WR=solve(d,VR0,W0_,1); d['W']=WL; np.savez(ME+'/sides.npz',VL=VL.astype('f4'),WL=WL,VR=VR.astype('f4'),WR=WR,VR0=VR0.astype('f4'),rt=rt); pickle.dump(d,open(ME+'/fit.pkl','wb')); k=d['live']; e=[]
    for p in range(len(d['names'])): R=d['Rt'][p]; f_=lambda q,v:np.sqrt((np.linalg.norm(q-v,axis=1)[k]**2).mean())*1e3; q=skin(WL,run_table(d['c'],d['f'],R,d['at']),R); e.append((f_(old_skin(*R,WH0[reg]),d['V'][p]),f_(q,d['V'][p]),f_(q,d['V'][p]),0))
    print('all, rms mm: before %.1f, after %.1f, with the tables %.1f, under clothes %.1f'%tuple(np.sqrt((np.array(e)**2).mean(0))))
    print('at the join of the neck',int(ring_[reg].sum()),'+',int(ring_[rt].sum()),'points')
