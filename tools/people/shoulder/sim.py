"""the elastic body with its bones: Shoulder().hold(la, lz) gives where every point of the block goes"""
from lat import *
class Shoulder(Lattice):
    def __init__(s,vol=1.5,soft=.10,say=print,**k):
        super().__init__(say=say,**k); X=s.X; h=s.h; n=len(X); m=s.mid; t0=time.time()
        # what it is made of: flesh 1; the fat of the armpit and what lies between blade and ribs give way easily
        mu=np.ones(len(m)); ax=S(.118,.132,m[:,0])*S(.172,.160,m[:,0])*S(1.280,1.300,m[:,1])*S(1.385,1.365,m[:,1])*S(-.078,-.062,m[:,2])*S(.022,.006,m[:,2]); mu*=1-(1-soft)*ax
        dp,sd,ins=plate(m); under=(ins&(sd<-.002))*S(.045,.03,np.abs(sd)); mu*=1-.97*under; s.under=under; s.soft=ax; s.mu=mu
        lam=vol*mu; s.wr=np.ascontiguousarray(s.vol*mu); s.wv=np.ascontiguousarray(s.vol*lam); s.fib=np.zeros((len(m),4)); s.len=np.ones(len(m))
        s.fibres()
        # its bones hold it: weights on corners
        d,Nr=rib(X); s.K=np.zeros((n,4)); kk=8*h   # clav, blade, hum, rig (upper arm), then ribs below
        s.K[:,0]=kk*(way(X,CLAV)<.0065); pl=plate(X); s.K[:,1]=kk*np.maximum((pl[0]<.0055)&(np.abs(pl[1])<.0055),way(X,SPINE)<.0065); u=(E0-G0)/np.linalg.norm(E0-G0); a=(X-G0)@u; r=np.linalg.norm(X-G0-a[:,None]*u,axis=1); on=(s.tag==1)|(X[:,1]>1.29); s.K[:,2]=kk*(r<.010)*S(.030,.055,a)*on; low=(X[:,1]<1.193)&(X[:,0]>.145)&((s.tag==1)); s.K[:,3]=kk*low; s.K[low,2]=0; s.K[(s.tag==1)&(X[:,1]>1.30),:]*=1
        s.K[:,0][s.K[:,1]>0]=0
        trunk=~low&(s.tag==0); onrib=trunk&(d<.45*h)&(X[:,1]<1.47); s.rib=np.flatnonzero(onrib); s.kr=2*h
        hold=np.zeros(n); hold=np.maximum(hold,(X[:,1]<1.085)*trunk); hold=np.maximum(hold,(X[:,0]<.004)*trunk); hold=np.maximum(hold,(X[:,1]>1.485)&(X[:,0]<.10)); near=onrib&(((np.abs(X[:,0])<.030))|(X[:,1]<1.16)|(X[:,1]>1.445)); s.hold=kk*hold+1.0*h*near*(hold==0)+.05*h*onrib*(hold==0)*(~near)
        ball=np.linalg.norm(X-G0,axis=1); s.ball=np.flatnonzero((ball<.0245+.6*h)&(ball>.012)); s.kb=1.5*h
        diag=s.K.sum(1)+s.hold; diag[s.rib]+=s.kr; diag[s.ball]+=s.kb; diag+=1e-6*h
        s.diag=diag; s.rest(); say('ready',round(time.time()-t0,1),'s','fill',s.lu.nnz//10**6,'M; held by bones',(s.K>0).sum(0),'ribs',len(s.rib),'ball',len(s.ball)); s.x=X.copy(); s.Dm0=s.Dm.copy(); s.d0=np.minimum(rib(X[s.rib])[0],0); s.b0=np.minimum(np.linalg.norm(X[s.ball]-G0,axis=1),.0245)
        s.live=S(.150,.110,np.linalg.norm(m-[.170,1.40,-.03],axis=1))*S(1.255,1.285,m[:,1])
    def rest(s):
        n=len(s.X); h=s.h; diag=s.diag
        I,J,V=[],[],[]; Dm=s.Dm.reshape(-1,3,3); g=np.concatenate([-Dm.sum(1,keepdims=True),Dm],1); w=s.wr+s.wv; gf=np.einsum('eki,ei->ek',g,s.fib[:,:3])
        for i in range(4):
            for j in range(4): I.append(s.t[:,i]); J.append(s.t[:,j]); V.append(w*(g[:,i]*g[:,j]).sum(1)+s.fib[:,3]*gf[:,i]*gf[:,j])
        M=sp.coo_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(J))),(n,n)).tocsc()+sp.diags(diag).tocsc(); s.M=M; s.lu=splu(M,permc_spec='MMD_AT_PLUS_A',diag_pivot_thresh=0,options=dict(SymmetricMode=True))
    def fibres(s): pass
    def flow(s,x,much=.5):
        """flesh that is pushed together gives way: a muscle that shortens is not a spring, it stays short and grows thick. The rest shape of each little piece goes `much` of the way after its squeeze, its volume kept"""
        k=np.flatnonzero(s.live>.01); D=s.Dm.reshape(-1,3,3); t=s.t[k]; Ds=np.stack([x[t[:,i]]-x[t[:,0]] for i in (1,2,3)],2); F=Ds@D[k]; U,sg,V=np.linalg.svd(F); q=np.clip(sg,.35,1)**(much*s.live[k])[:,None]; q/=np.prod(q,1,keepdims=True)**(1/3); inv=np.einsum('eki,ek,ekj->eij',V,1/q,V); D=D.copy(); D[k]=D[k]@inv; s.Dm=np.ascontiguousarray(D.reshape(-1,9)); s.rest()
    def fresh(s):
        if s.Dm is not s.Dm0: s.Dm=s.Dm0.copy(); s.rest()
    def targets(s,gd,x):
        b=np.zeros(x.shape); X=s.X
        for k,nm in enumerate(('clav','blade','hum','rig')): A_,t=gd[nm]; b+=s.K[:,k:k+1]*(X@A_.T+t)
        b+=s.hold[:,None]*X; y=x[s.rib]; d,N=rib(y); b[s.rib]+=s.kr*(y-np.minimum(d-s.d0,0)[:,None]*N); y=x[s.ball]-gd['G']; l=np.linalg.norm(y,axis=1,keepdims=True)+1e-9; b[s.ball]+=s.kb*(gd['G']+y*np.maximum(1,s.b0[:,None]/l)); return b+1e-6*s.h*x
    def relax(s,gd,x,rounds,rho=0.):
        """rounds of asking every little piece and putting the answers together; rho: how far each round overshoots (Chebyshev)"""
        J=np.zeros(len(s.t)); p=x.copy(); om=1.
        for r in range(rounds):
            x=np.ascontiguousarray(x); b=np.zeros(x.shape); L_.step(np.ascontiguousarray(x),s.t,s.Dm,s.wr,s.wv,np.ascontiguousarray(s.fib),s.len,len(s.t),b,J.ctypes.data); q=s.lu.solve(b+s.targets(gd,x)); 
            if rho: om=1. if r<8 else (2/(2-rho**2) if r==8 else 4/(4-rho**2*om)); nx=om*(q-p)+p if r>=8 else q
            else: nx=q
            e=np.abs(nx-x).max(); p,x=x,nx
        s.J=J; return x,e
    def hold_at(s,la,lz,start=None,steps=None,rounds=14,last=120,rho=.97,say=print,flow=0.):
        """bring the arm there from `start` (la, lz, x) a little at a time"""
        t0=time.time(); a0=np.array(start[0] if start else (0.,0.)); x=(start[1] if start else s.X).copy(); a1=np.array([la,lz],float); k=steps or max(1,int(np.ceil(np.degrees(np.abs(a1-a0).max())/10)))
        for i in range(1,k+1): gd=girdle(rig(*(a0+(a1-a0)*i/k))); x,e=s.relax(gd,x,rounds); flow and s.flow(x,flow)
        x,e=s.relax(gd,x,last,rho); s.x=x; say('la %.2f lz %.2f'%(la,lz),k,'steps',round(time.time()-t0,1),'s; last move',round(e*1000,3),'mm; volume',np.percentile(s.J,[1,50,99]).round(2),'inside out',(s.J<0).sum()); return x
    def carry(s,x,P,arm_low=None):
        """places on or in his skin, taken along: by the cube they lie in. arm_low: which of them belong to the arm where it is parted from the trunk"""
        if getattr(s,'_c',None) is None or s._c[0] is not P:
            i=np.floor((P-s.lo)/s.h).astype(int); key=lambda c:c[:,0]*10**6+c[:,1]*10**3+c[:,2]; kc=key(s.c)*2+s.cellarm; o=np.argsort(kc); a=np.zeros(len(P),int) if arm_low is None else arm_low.astype(int); w=np.full(len(P),-1); 
            for t in (a,1-a): k=key(i)*2+t; j=np.searchsorted(kc[o],k).clip(0,len(o)-1); ok=(kc[o][j]==k)&(w<0); w[ok]=o[j[ok]]
            miss=w<0; w[miss]=cKDTree(s.C).query(P[miss])[1]; f_=(P-s.X[s.cells[w][:,0]])/s.h; B=np.stack([np.prod([f_[:,k] if b>>k&1 else 1-f_[:,k] for k in range(3)],0) for b in range(8)],1); s._c=(P,w,B); s.miss=miss.sum()
        _,w,B=s._c; return (x[s.cells[w]]*B[...,None]).sum(1)
