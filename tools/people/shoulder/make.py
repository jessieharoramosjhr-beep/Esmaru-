"""truth -> joints and weights -> tables for the game; and how far his skin is from the truth, before and after, in mm"""
from fit import *; import json, pickle
F3=np.diag([-1.,1,-1]); K=int(os.environ.get('K','10')); SLOT=[[26,28,36,38,40,42,44,46,48,50][:K],[27,29,37,39,41,43,45,47,49,51][:K]]; SOFT=.30
WAY={t[0]:(t[2],t[3]) for t in __import__('truth').TREE}
def basis(Rg,at,soft=SOFT): tr_=np.einsum('ab,nab->n',Rg,at); return np.sqrt(np.maximum(3-tr_,0)+soft**2)
def table(at,D,ridge=1e-3):
    """D ways x joints x 12: what is wanted at each way; back joints x (1+ways) x 12: a constant and one number for each way"""
    n=len(at); H=np.stack([basis(a,at) for a in at]); M=np.block([[H-ridge*np.eye(n)*0+ridge*np.eye(n)*-1,np.ones((n,1))],[np.ones((1,n)),np.zeros((1,1))]]); Y=np.concatenate([D.reshape(n,-1),np.zeros((1,D.shape[1]*12))]); c=np.linalg.solve(M,Y); c=c.reshape(n+1,D.shape[1],12); return np.concatenate([c[-1:],c[:-1]]).transpose(1,0,2)
def clav(R):   # the rig's own collar bone, game axes, from the arm's turn (measured in bones.json)
    x=Ro.from_matrix(R).as_rotvec()[0]; x=x if x>-1.2 else x+2*np.pi; a=.132*max(x-.12,-.15); return Ro.from_rotvec([a,0,.29*a]).as_matrix()
def bones_at(R,t):
    """the game's 56 matrices with everything at rest but his left arm: R,t of the arm, tool axes"""
    B=np.zeros((56,4,4)); B[:]=np.eye(4); Og=O*G
    B[:26,3,:3]=Og[:26]; Rg=F3@R@F3; Rc=clav(Rg); B[16,:3,:3]=Rc.T
    for b in (3,4,18,19): B[b,:3,:3]=Rg.T; B[b,3,:3]=G*(R@O[b]+t)
    return B
def old_skin(R,t,W): 
    if W.shape[1]==26 or W.shape[1]==56: B=bones_at(R,t); p=Pr*G; o=np.zeros_like(p); W=W[:,:26]/W[:,:26].sum(1,keepdims=True); Og=O*G; return sum(W[:,b:b+1]*((p-Og[b])@B[b,:3,:3]+B[b,3,:3]) for b in range(26) if W[:,b].any())*G
    return helped(Pr,four(W),bones_at(R,t))
def helped(P,W,B):
    """the skin as it was before: his bones and the ten joints of anatomy.py (HELP), two of them at each shoulder"""
    p=P*G; Og=O*G; o=np.zeros_like(p)
    for b in range(26):
        k=W[:,b]>1e-5
        if k.any(): o[k]+=W[k,b:b+1]*((p[k]-Og[b])@B[b,:3,:3]+B[b,3,:3])
    for i,(a,b,f,c,u) in enumerate(A.helpers(O)):
        k=W[:,26+i]>1e-5; c=c*G; Ra,Rb=B[a,:3,:3],B[b,:3,:3]; q=Ro.from_matrix((Rb@np.linalg.inv(Ra)).T).as_rotvec(); th=np.linalg.norm(q); e=lambda x:(lambda s:s*s*(3-2*s))(np.clip((x-.5)/1.9,0,1))
        if k.any(): R_=(Ro.from_rotvec([0,0,-u[3]*e(abs(q[0]))])*Ro.from_rotvec(q*f)).as_matrix().T@Ra; o[k]+=W[k,26+i:27+i]*((p[k]-c)@R_+(1-f)*((c-Og[a])@Ra+B[a,3,:3])+f*((c-Og[b])@Rb+B[b,3,:3])+(np.array([-u[0],u[1],-u[2]])@Ra)*e(th))
    return o*G
def share(w):
    """four a point, on his bones and the new joints: w = [trunk, arm, joints]. The trunk's part goes to the bones of it that had it"""
    n=len(w); out=np.zeros((n,56)); old=H0.copy(); free=1-old[:,[4,18,30]].sum(1); tr_=np.zeros((n,56)); tr_[:,TRUNK]=old[:,TRUNK]; tr_[:,1]+=old[:,16]+1e-6; tr_/=tr_.sum(1,keepdims=True); tr_=(tr_+1e-9)**(1+6*(1-w[:,:1])); tr_/=tr_.sum(1,keepdims=True); out+=tr_*(w[:,:1]*free[:,None]); out[:,3]+=w[:,1]*free; 
    for j,s_ in enumerate(SLOT[0]): out[:,s_]+=w[:,2+j]*free
    out[:,[4,18,30]]+=old[:,[4,18,30]]; return out
def four(W):
    W=(W-np.sort(W,1)[:,-5:-4]).clip(0); return W/W.sum(1,keepdims=True)
def skin(W,T,Rt):
    """his skin with 56 columns: trunk still, elbow straight"""
    R,t=Rt; X=np.einsum('jab,ib->jia',T[...,:3],Pr)+T[...,3][:,None]; a=Pr@R.T+t; q=W[:,[0,1,2,11,12,13,14,17]].sum(1,keepdims=True)*Pr+W[:,[3,4,18,30]].sum(1,keepdims=True)*a
    for j,s_ in enumerate(SLOT[0]): q=q+W[:,s_:s_+1]*X[j]
    return q
# the arm turned about its own bone in some of these ways (hands bound behind, washing, a weapon): the skin of the arm goes along, less and less towards the shoulder. Not from the soft body: from how far each place goes with the arm
TURNS=[('r',1.7),('r',-1.2),('f1',1.2),('f3',1.1),('f3',-1.1),('f5',1.1),('f5',-1.1),('s2',1.1),('s2',-1.1),('m4',1.1),('m4',-1.1)]
def turned(v,Rt_,dl):
    R,_=Rt_; k=(H0[:,[3,4,18,30]].sum(1)+.58*H0[:,28]+.24*H0[:,26]).clip(0,1); s=A.spread(Pr,tr,k,.012); s=np.where(k>.999,1,s*S(-.02,.06,O3[1]-Pr[:,1])); s=np.maximum(s,(k>.999)*1.); ax=R@np.array([0,1.,0]); return O3+Ro.from_rotvec(ax[None]*(dl*s)[:,None]).apply(v-O3)
def main():
    names=[f[0] for f in __import__('truth').TREE if os.path.exists(TR+f[0]+'.npz')]; fn=ME+'/V.npz'
    V,Rt=truths(names); np.savez(fn,V=V,names=names); V=list(V); base=list(names)
    for b,dl in TURNS:
        if b not in base: continue
        i=base.index(b); R=Rt[i][0]@Ro.from_euler('y',dl).as_matrix(); V.append(turned(V[i],Rt[i],dl)); Rt.append((R,O3-R@O3)); names.append(b+('+' if dl>0 else '-'))
    V=np.array(V)
    ft=Fit(V,Rt,K).run(int(os.environ.get('N','16')),lam=float(os.environ.get('LAM','2e-4')),al=float(os.environ.get('AL','.02')))
    W=four(share(ft.W)); w=np.zeros((len(Pr),K+2)); w[:,0]=W[:,TRUNK].sum(1); w[:,1]=W[:,[3,4,18,30]].sum(1)
    for j,s_ in enumerate(SLOT[0]): w[:,2+j]=W[:,s_]
    w[:,1]=(w[:,1]-ft.fix).clip(0); w=w/ft.fr[:,None]; ft.W=w; ft.joints(ft_al:=float(os.environ.get('AL','.02')),6)
    # the joint's own share of the arm's turn: the constant blend nearest to what it does
    I=np.c_[np.eye(3),np.zeros(3)]; f_=[]; Dg=[]; at=np.stack([F3@R@F3 for R,_ in Rt])
    def lay(T):
        f=[]; D=np.zeros((len(Rt),K,12))
        for j in range(K):
            a=np.stack([np.c_[R,t]-I for R,t in Rt]); y=T[:,2+j]-I; s=np.array([1,1,1,.1]); fj=float(np.clip((a*y/s**2).sum()/(a*a/s**2).sum(),0,1)); f.append(round(fj,3))
            for p,(R,t) in enumerate(Rt): d=T[p,2+j]-((1-f[-1])*I+f[-1]*np.c_[R,t]); D[p,j]=np.c_[F3@d[:,:3]@F3,F3@d[:,3]].reshape(-1)
        return f,D
    f,D=lay(ft.T); c=table(at,D)
    # under clothes: as his 26 bones carry the cloth
    Wo=W0[reg][:,:26]; V26=np.stack([old_skin(R,t,Wo) for R,t in Rt]); T1=ft.T.copy(); V1=ft.V; ft.V=V26; ft.joints(ft_al,6); Tu=ft.T.copy(); ft.V=V1; ft.T=T1
    Du=np.zeros_like(D)
    for j in range(K):
        for p,(R,t) in enumerate(Rt): d=Tu[p,2+j]-((1-f[j])*I+f[j]*np.c_[R,t]); Du[p,j]=np.c_[F3@d[:,:3]@F3,F3@d[:,3]].reshape(-1)
    cu=table(at,Du)
    # numbers
    live=ft.live(); r=lambda e:'%5.1f %5.1f %5.1f'%(np.sqrt((e[live]**2).mean())*1e3,np.percentile(e[live],95)*1e3,e[live].max()*1e3); print('points that move at all:',live.sum()); print('way    la    lz    lift |  before: rms, 95%%, worst |  after |  with the tables | under clothes, from the cloth\'s own way'.replace('%%','%'))
    tot=[]
    for p,nm in enumerate(names):
        q0=old_skin(*Rt[p],WH0[reg]); e0=np.linalg.norm(q0-V[p],axis=1); q1=skin(W,ft.T[p,2:],Rt[p]); e1=np.linalg.norm(q1-V[p],axis=1); T2=run_table(c,f,Rt[p],at); q2=skin(W,T2,Rt[p]); e2=np.linalg.norm(q2-V[p],axis=1); T3=run_table(cu,f,Rt[p],at); e3=np.linalg.norm(skin(W,T3,Rt[p])-V26[p],axis=1); d=WAY[nm[:2] if nm[0]!='r' else 'r']; up=np.degrees(np.arccos(np.clip(-(Rt[p][0]@[0,-1.,0])[1]*-1*-1,-1,1))); tot.append([np.sqrt((e[live]**2).mean())*1e3 for e in (e0,e1,e2,e3)]); print('%-4s %5.2f %5.2f %4.0f | %s | %s | %s | %s'%(nm,d[0],d[1],up,r(e0),r(e1),r(e2),r(e3)))
    print('all, rms mm: before %.1f, after %.1f, with the tables %.1f, under clothes %.1f'%tuple(np.sqrt((np.array(tot)**2).mean(0))))
    pickle.dump(dict(W=W,f=f,c=c,cu=cu,at=at,names=names,Rt=Rt,V=V,T=ft.T,live=live),open(ME+os.environ.get('FIT','/fit.pkl'),'wb'))
def run_table(c,f,Rt,at):
    R,t=Rt; Rg=F3@R@F3; ph=np.r_[1,basis(Rg,at)]; o=np.einsum('n,jnk->jk',ph,c).reshape(-1,3,4); I=np.c_[np.eye(3),np.zeros(3)]; out=[]
    for j in range(len(f)): d=o[j]; out.append(np.c_[F3@d[:,:3]@F3,F3@d[:,3]]+(1-f[j])*I+f[j]*np.c_[R,t])
    return np.array(out)
if __name__=='__main__': main()
