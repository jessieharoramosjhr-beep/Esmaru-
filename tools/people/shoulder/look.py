"""clay pictures of the truth on his skin"""
from sim import *
reg=np.flatnonzero((Q[:,0]>-.005)&(Q[:,1]>1.08)&(Q[:,1]<1.50)&~((arm>.5)&(Q[:,1]<1.185))); ix=np.full(len(Q),-1); ix[reg]=np.arange(len(reg)); tr=ix[T]; tr=tr[(tr>=0).all(1)]; Pr=Q[reg]; al=(arm[reg]>.5)&(Pr[:,1]<1.31)
def onskin(s,x,r=.006,r2=.012):
    q=s.carry(x,Pr,al); D=q-Pr; w=S(1.085,1.11,Pr[:,1])*S(1.19,1.215,Pr[:,1]+10*(arm[reg]<.5)); D=A.spread(Pr,tr,D,1e-4+r*w)
    for _ in range(2):      # where it is still crumpled, smoother
        N=A.normals(Pr+D,tr); N0=A.normals(Pr,tr); rough=np.linalg.norm(N-unit(A.spread(Pr,tr,N,.010)),axis=1); k=A.spread(Pr,tr,S(.10,.35,rough),.012)*w; D=A.spread(Pr,tr,D,1e-4+r2*np.clip(k*1.5,0,1))
    return Pr+D
unit=lambda v:v/(np.linalg.norm(v,axis=1,keepdims=True)+1e-12)
VIEWS=((0,0),(-40,0),(90,0),(180,0),(140,0))
def shots(q,views=VIEWS,at=(.13,1.42,0),wide=.5,W=520): return [pic(q,tr,az=a,el=e,at=at,wide=wide,W=W,H=W) for a,e in views]
