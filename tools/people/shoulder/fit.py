"""a handful of joints and at most four weights a point that bring his skin where the truth has it"""
from fair import *
TRUNK=[0,1,2,11,12,13,14,17]; OLD=[1,3,16,26,28]
def graph():
    e=edges(tr); n=len(Pr); M=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); return sp.diags(1/np.asarray(M.sum(1)).ravel())@M
M1=graph(); EVEN=float(os.environ.get('EVEN','5')); SLIP=float(os.environ.get('SLIP','.008'))
def simplex(v):
    """rows of v brought to the nearest that are not below nought and add to one"""
    u=-np.sort(-v,1); c=np.cumsum(u,1)-1; k=np.arange(1,v.shape[1]+1); r=(u-c/k>0).sum(1)-1; th=c[np.arange(len(v)),r]/(r+1); return np.maximum(v-th[:,None],0)
class Fit:
    def __init__(s,V,Rarm,K=8,area=None):
        """V: poses x points x 3 (chest at rest), Rarm: (R,t) of the rig's arm in each"""
        s.V=V; s.K=K; s.n=len(Pr); s.m=len(V); s.R=Rarm; L=A.stiff(Pr,tr)[1]; s.ar=L/L.mean(); s.fix=H0[:,4]+H0[:,30]
        # places to begin with: points that move alike
        D=(V-Pr[None]).transpose(1,0,2).reshape(s.n,-1); mv=np.linalg.norm(D,axis=1); rng=np.random.default_rng(3); F=np.c_[D/np.sqrt(s.m),Pr*.5]; c=[int(np.argmax(mv))]
        for _ in range(K-1): d=np.min([((F-F[j])**2).sum(1) for j in c],0)*s.ar; c.append(int(np.argmax(d)))
        C=F[c]
        for _ in range(30): l=((F[:,None]-C[None])**2).sum(2).argmin(1); C=np.array([np.average(F[l==j],axis=0,weights=s.ar[l==j]) if (l==j).any() else C[j] for j in range(K)])
        s.W=np.zeros((s.n,K+2)); s.W[np.arange(s.n),2+l]=1; still=mv/np.sqrt(s.m)<.0015; s.W[still]=0; s.W[still,0]=1; low=(arm[reg]>.5)&(Pr[:,1]<1.24); s.W[low]=0; s.W[low,1]=1
        for _ in range(6): s.W=.5*s.W+.5*(M1@s.W)
        s.pin=s.fix>.6; s.fr=1-s.fix; s.T=np.zeros((s.m,K+2,3,4)); s.T[:,0,:3,:3]=np.eye(3)
        for p,(R,t) in enumerate(Rarm): s.T[p,1,:,:3]=R; s.T[p,1,:,3]=t
        s.c=np.array([np.average(Pr,axis=0,weights=s.W[:,2+j]*s.ar+1e-9) for j in range(K)])
    def joints(s,al=.02,it=4,tie=0.):
        K=s.K; W=s.W; w=s.ar[:,None]; Wf=W*s.fr[:,None]; Ph=np.concatenate([(Pr[:,None,:]-s.c[None])*Wf[:,2:,None],Wf[:,2:,None]],2).reshape(s.n,-1); H=Ph.T@(w*Ph); mass=(W[:,2:]*w).sum(0); reg_=np.zeros(4*K)
        for j in range(K): reg_[4*j:4*j+3]=al*mass[j]*.05**2; reg_[4*j+3]=1e-5*mass[j]+1e-6
        Hi=np.linalg.inv(H+np.diag(reg_)); 
        for p in range(s.m):
            Y=s.V[p]-(Wf[:,:1]*Pr+(Wf[:,1:2]+s.fix[:,None])*(Pr@s.T[p,1,:,:3].T+s.T[p,1,:,3])); b=Ph.T@(w*Y); g=np.zeros((4*K,3)); 
            for j in range(K): g[4*j:4*j+3]=np.eye(3); g[4*j+3]=s.c[j]
            x=np.linalg.solve(H+np.diag(reg_*20),b+(reg_*20)[:,None]*g)
            for _ in range(it):
                for j in range(K): U,sg,Vt=np.linalg.svd(x[4*j:4*j+3]); g[4*j:4*j+3]=U@np.diag([1,1,np.sign(np.linalg.det(U@Vt))])@Vt; g[4*j+3]=x[4*j+3]
                x=Hi@(b+reg_[:,None]*g)
            for j in range(K): R=x[4*j:4*j+3].T; s.T[p,2+j,:,:3]=R; s.T[p,2+j,:,3]=x[4*j+3]-R@s.c[j]
    def places(s): X=np.einsum('pjab,ib->pjia',s.T[...,:3],Pr)+s.T[...,3][:,:,None]; return X*s.fr[:,None]+X[:,1:2]*s.fix[:,None]
    def weights(s,lam=2e-5,rounds=25,sparse=0.,most=None):
        X=s.places(); J=s.K+2; Y=X-s.V[:,None]; G_=np.einsum('pjia,pkia->ijk',Y,Y)/s.m; W=s.W.copy(); ok=np.ones_like(W,bool)
        if most: o=np.argsort(-W,1)[:,:most]; ok[:]=False; np.put_along_axis(ok,o,True,1)
        L=np.trace(G_,axis1=1,axis2=2)*(1+EVEN)+lam; tk=1.; Z=W.copy()   # EVEN: what is still missed must be missed alike by neighbours: a skin a hair too low is not seen, a nick is
        for r in range(rounds*8):
            if r%8==0: Wn=M1@W; miss=np.einsum('ij,pjia->ipa',W,Y); miss=(M1@(M1@miss.reshape(s.n,-1))).reshape(miss.shape); b_=np.einsum('pjia,ipa->ij',Y,miss)/s.m
            g_=(1+EVEN)*np.einsum('ijk,ik->ij',G_,Z)-EVEN*b_+lam*(Z-Wn)-sparse*Z; Q_=Z-g_/L[:,None]; Q_[~ok]=-9; new=simplex(Q_); t2=(1+np.sqrt(1+4*tk*tk))/2; Z=new+(tk-1)/t2*(new-W); W=new; tk=t2
            if r%40==39: tk=1.; Z=W.copy()
        W[s.pin]=0; W[s.pin,1]=1; s.W=W
    def err(s,W=None): q=np.einsum('ij,pjia->pia',s.W if W is None else W,s.places()); return np.linalg.norm(q-s.V,axis=2),q
    def run(s,n=14,lam=2e-5,sparse=2e-6,al=.02,say=print):
        V0=s.V; N0=np.stack([A.normals(A.spread(Pr,tr,v,.006),tr) for v in V0]); K0=M1@M1
        for i in range(n):
            if i>=n//3 and SLIP>0:   # along the surface a point may lie up to SLIP beside its place: nobody sees that. How high the skin stands is what is seen
                _,q=s.err(); d=V0-q; d-=N0*(d*N0).sum(2,keepdims=True); l=np.linalg.norm(d,axis=2,keepdims=True); d*=.85*np.minimum(1,SLIP/(l+1e-9)); s.V=V0-np.stack([K0@x for x in d])
            s.joints(al); s.weights(lam,12,sparse if i>n//3 else 0,4 if i>n*2//3 else None); 
            if i%4==3 or i==n-1: _,q=s.err(); e=abs(((q-V0)*N0).sum(2)); k=s.live(); say(i,'rms %.2f p95 %.2f max %.1f mm'%(np.sqrt((e[:,k]**2).mean())*1e3,np.percentile(e[:,k],95)*1e3,e[:,k].max()*1e3),'share a joint',(s.W*s.ar[:,None]).sum(0).round())
        return s
    def live(s): return np.linalg.norm(s.V-Pr[None],axis=2).max(0)>.004
H0=WH0[reg]
def truths(names,s=None,**k):
    s=s or Carry(); V=[]; R=[]
    for nm in names: d=np.load(TR+nm+'.npz'); r=rig(*d['at']); V.append(pose_skin(s,d['x'].astype(float),d['at'],**k)); R.append((r,O3-r@O3))
    return np.array(V),R
if __name__=='__main__':
    nm=sys.argv[1].split(','); V,R=truths(nm); np.savez(ME+'/V.npz',V=V,names=nm)
    for K in map(int,sys.argv[2].split(',')): print('joints',K); Fit(V,R,K).run()
