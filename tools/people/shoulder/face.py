"""which way the skin faces. Four joints move a point; where their shares change quickly from one point to the next (the armpit, the rim of the breast) the skin between them tilts, and the turn of
the joints alone says nothing of it: with the arm up a quarter of the shoulder was lit from 20 degrees off and more, which looked like dirt and hard creases. So each point also keeps how its four
shares change along the skin (a small arrow for each joint). The game adds that to the turn and has the surface's own tilt, in every pose. The arrows are fitted to the truth, not to the mesh."""
from make import *
def ring():
    e=edges(tr); return np.r_[e,e[:,::-1]]
def tilt(V,E,N0):
    """for each point the map from the skin at rest to the skin as it stands, from the edges round it, evened out a little"""
    n=len(Pr); i,j=E.T; a=Pr[j]-Pr[i]; w=1/np.linalg.norm(a,axis=1); H=np.zeros((n,3,3)); np.add.at(H,i,w[:,None,None]*a[:,:,None]*a[:,None,:]); H+=N0[:,:,None]*N0[:,None,:]*np.trace(H,axis1=1,axis2=2)[:,None,None]; Hi=np.linalg.inv(H); out=[]
    for v in V:
        C=np.zeros((n,3,3)); np.add.at(C,i,w[:,None,None]*(v[j]-v[i])[:,:,None]*a[:,None,:]); nv=A.normals(v,tr); C+=nv[:,:,None]*N0[:,None,:]*np.trace(H,axis1=1,axis2=2)[:,None,None]/2; F=C@Hi; out.append(.4*F+.6*(M1@F.reshape(n,9)).reshape(n,3,3))
    return np.array(out)
def places(X,W,d):
    """where each joint would put each point, and the turn of the four together: poses x points x 56 x 3, poses x points x 3 x 3"""
    m,n=len(d['Rt']),len(X); P=np.repeat(X[None,:,None],56,2).repeat(m,0); T=np.zeros((m,56,3,4)); T[:,:,:3,:3]=np.eye(3)
    for p,(R,t) in enumerate(d['Rt']):
        for b in (3,4,18,30): T[p,b]=np.c_[R,t]
        c=clav(F3@R@F3); T[p,16]=np.c_[F3@c@F3,O[16]-F3@c@F3@O[16]]
        q=run_table(d['c'],d['f'],(R,t),d['at'])
        for j,s in enumerate(SLOT[0]): T[p,s]=q[j]
    P=np.einsum('pjab,ib->pija',T[...,:3],X)+T[:,None,:,:,3]; return P,np.einsum('ij,pjab->piab',W,T[...,:3])
def slopes(W,E,N0):
    """how the shares change along his own mesh, 1/m: points x 56 x 3"""
    n=len(Pr); i,j=E.T; a=Pr[j]-Pr[i]; w=1/np.linalg.norm(a,axis=1); H=np.zeros((n,3,3)); np.add.at(H,i,w[:,None,None]*a[:,:,None]*a[:,None,:]); H+=N0[:,:,None]*N0[:,None,:]*np.trace(H,axis1=1,axis2=2)[:,None,None]; C=np.zeros((n,56,3)); np.add.at(C,i,w[:,None,None]*(W[j]-W[i])[:,:,None]*a[:,None,:]); return C@np.linalg.inv(H)
def arrows(X,N,W,F,d,near,slope,ridge=2e-6):
    """X places, N the way they face, W 56 shares, F the tilt wanted (poses x points x 3 x 3). Back: four joints a point and an arrow (1/m) for each"""
    P,R=places(X,W,d); pick=np.argsort(-(W+(W>1e-4)*9+near*.1),1)[:,:4]; q=np.einsum('ij,pija->pia',W,P); m=len(P); there=np.take_along_axis(np.maximum(W,near),pick,1)>2e-3; g0=np.take_along_axis(slope,pick[...,None],1)*there[...,None]
    a=np.where(abs(N[:,1:2])<.7,np.c_[N[:,2],0*N[:,0],-N[:,0]],np.c_[0*N[:,0],-N[:,2],N[:,1]]); a/=np.linalg.norm(a,axis=1,keepdims=True); b=np.cross(N,a); G_=np.zeros((len(X),4,3)); Q4=np.stack([np.take_along_axis(P,pick[None,:,k,None,None],2)[:,:,0] for k in range(4)],3)-q[...,None]; Q4*=there[None,:,None,:]
    for t in (a,b):
        want=np.einsum('piab,ib->pia',F-R,t); l=np.linalg.norm(np.einsum('piab,ib->pia',F,t),axis=2); up=np.cross(np.einsum('piab,ib->pia',F,a),np.einsum('piab,ib->pia',F,b)); up/=np.linalg.norm(up,axis=2,keepdims=True)+1e-9
        w=1/np.maximum(l,.35)**2; K_=.12*np.eye(3)+up[...,:,None]*up[...,None,:]   # out of the skin counts most: that is what tilts it
        H=np.einsum('pi,piak,piab,pibl->ikl',w,Q4,K_,Q4)/m; r=np.einsum('pi,piak,piab,pib->ik',w,Q4,K_,want)/m; x0=np.einsum('ika,ia->ik',g0,t); x=x0+np.linalg.solve(H+ridge*np.eye(4),(r-np.einsum('ikl,il->ik',H,x0))[...,None])[...,0]*there; G_+=x[...,None]*t[:,None]
    return pick,G_
def facing(X,N,W,pick,G_,d,poses=None):
    """as the game will reckon it"""
    P,R=places(X,W,d); q=np.einsum('ij,pija->pia',W,P); Q4=np.stack([np.take_along_axis(P,pick[None,:,k,None,None],2)[:,:,0] for k in range(4)],2)-q[:,:,None]; J_=R+np.einsum('pika,ikb->piab',Q4,G_)
    a=np.where(abs(N[:,1:2])<.7,np.c_[N[:,2],0*N[:,0],-N[:,0]],np.c_[0*N[:,0],-N[:,2],N[:,1]]); a/=np.linalg.norm(a,axis=1,keepdims=True); b=np.cross(N,a); c=np.cross(np.einsum('piab,ib->pia',J_,a),np.einsum('piab,ib->pia',J_,b)); u=np.einsum('piab,ib->pia',R,N); n_=lambda v:v/(np.linalg.norm(v,axis=2,keepdims=True)+1e-9); return n_(c),n_(u),q
UNIT=.5   # 1/m: one step of a byte
def rounded(g): return np.clip(np.round(g/UNIT),-127,127)*UNIT
if __name__=='__main__':
    d=pickle.load(open(ME+'/fit.pkl','rb')); N0=A.normals(Pr,tr); E=ring(); W=d['W']; F=tilt(d['V'],E,N0); near=np.asarray(M1@W); pick,g=arrows(Pr,N0,W,F,d,near,slopes(W,E,N0)); print('arrows, 1/m: 50,90,99,100%',np.percentile(abs(g),[50,90,99,100]).round(1)); g=rounded(g)
    n1,n0,q=facing(Pr,N0,W,pick,g,d); live=d['live']; deg=lambda a,b:np.degrees(np.arccos((a*b).sum(-1).clip(-1,1)))
    c_=np.unique(np.sort(np.r_[tr[:,:2],tr[:,1:],tr[:,[2,0]]],1),axis=0,return_counts=True); ed=np.zeros(len(Pr),bool); ed[c_[0][c_[1]==1].ravel()]=1; k=live&~ed; r=lambda e:'%4.0f %4.0f %4.0f  %3.0f%%'%(np.median(e),np.percentile(e,90),np.percentile(e,99),100*(e>20).mean())
    print('off the truth\'s own facing, degrees: half, 90%, 99%, share over 20 | turn alone | with arrows | (his own surface, as it stands)'); t=[]
    for p,nm in enumerate(d['names']): v=A.normals(d['V'][p],tr); s=A.normals(q[p],tr); e=[deg(x,v)[k] for x in (n0[p],n1[p],s)]; t.append(e); print('%-4s'%nm,*('| '+r(x) for x in e))
    print('all ',*('| '+r(np.concatenate([x[i] for x in t])) for i in range(3)))
