"""Fit the game's own hand (055v's joints and turning axes) to a filmed hand: python fit.py hand.json OUT.npz [step]
Each picture: where the hand is (turn 3, place 3) and 20 numbers in the rig's own measure: thumb [flex, out, knuckle, tip], fingers [knuckle, middle, end, spread], radians.
What is asked: the 21 points fall on the picture's, the depth agrees with the tracker's own guess (weakly), the end joint goes with the middle one (weakly), and nothing leaves what a hand can do. Bone lengths are those of the person filmed."""
import json,sys,numpy as np,time
SRC=sys.argv[1] if sys.argv[1].endswith('.json') else 'hand.json'; D=json.load(open(SRC)); FR=D['frames']; step=int(sys.argv[3]) if len(sys.argv)>3 and sys.argv[1].endswith('.json') else 1
W,H=1080.,1920.; foc=1480.
P2=np.array([[(q[0]*W-W/2)/foc,(q[1]*H-H/2)/foc] for f in FR for q in f['p']]).reshape(-1,21,2); W3=np.array([f['w'] for f in FR]); sd=1
# a point the tracker had to guess, at or past the picture's edge, counts for little
ED=np.array([[1. if .06<q[0]<.93 and .03<q[1]<.97 else .12 for q in f['p']] for f in FR]); ED[:,1]=np.minimum(ED[:,1],ED[:,0]); ED[:,2]=np.minimum(ED[:,2],np.maximum(ED[:,0],.5))
nz=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
PH=np.array([[.046,.032,.027],[.040,.025,.019],[.045,.029,.021],[.042,.027,.020],[.033,.020,.018]]); KN=np.array([[0,0,0],[0,-.086,-.0285],[0,-.090,-.0095],[0,-.084,.0095],[0,-.076,.027]]); TB=np.array([-sd*.006,-.020,-.021]); KN[0]=TB
td=nz(np.array([-sd*.34,-.80,-.50])); AF=nz(np.cross(td,nz(np.array([-sd*.5,-.4,1.])))); AA=nz(np.cross(td,np.array([-sd,0,0.])))
def rod(ax,a):  # a: (n,)
    x,y,z=ax; c,s=np.cos(a),np.sin(a); t=1-c; return np.stack([np.stack([t*x*x+c,t*x*y-s*z,t*x*z+s*y],-1),np.stack([t*x*y+s*z,t*y*y+c,t*y*z-s*x],-1),np.stack([t*x*z-s*y,t*y*z+s*x,t*z*z+c],-1)],-2)
def rv(r):
    a=np.linalg.norm(r,axis=-1); u=r/np.maximum(a,1e-9)[...,None]; x,y,z=u[...,0],u[...,1],u[...,2]; c,s=np.cos(a),np.sin(a); t=1-c
    return np.stack([np.stack([t*x*x+c,t*x*y-s*z,t*x*z+s*y],-1),np.stack([t*x*y+s*z,t*y*y+c,t*y*z-s*x],-1),np.stack([t*x*z-s*y,t*y*z+s*x,t*z*z+c],-1)],-2)
X_,Z_=np.array([1.,0,0]),np.array([0,0,1.])
def fk(a,ph=None,kn=None):  # a (n,20) -> (n,21,3)
    ph=PH if ph is None else ph; kn=KN if kn is None else kn; n=len(a); O=np.zeros((n,21,3))
    R=rod(AA,a[:,1])@rod(AF,a[:,0]); p=np.repeat(kn[0][None],n,0); O[:,1]=p
    for k in range(3):
        if k: R=R@rod(AF,a[:,k+1])
        p=p+(R@td)*ph[0,k]; O[:,2+k]=p
    dn=np.array([0,-1.,0])
    for f in range(1,5):
        o=f*4; b=a[:,o]; u=np.clip((b-.5)/.9,0,1); fan=a[:,o+3]*(1-u*u*(3-2*u)); R=rod(X_,fan)@rod(Z_,-sd*b); p=np.repeat(kn[f][None],n,0); O[:,1+f*4]=p
        for k in range(3):
            if k: R=R@rod(Z_,-sd*a[:,o+k])
            p=p+(R@dn)*ph[f,k]; O[:,2+f*4+k]=p
    return O
LO=np.r_[[-3.2]*3,[-9,-9,.1],[-.6,-.9,-.35,-.6],[-.62,-.10,-.22,-.45]*4]; HI=np.r_[[3.2]*3,[9,9,2.],[1.1,1.0,1.35,1.4],[1.62,1.92,1.35,.45]*4]
REST=np.r_[np.zeros(6),[0,-.1,.35,.25],[.25,.3,.18,.08],[.25,.35,.2,.02],[.3,.4,.2,-.04],[.3,.4,.2,-.12]]
def res(v,i,prev,wp,ph=None,kn=None):
    v=np.atleast_2d(v); O=fk(v[:,6:],ph,kn); R=rv(v[:,:3]); C=np.einsum('nij,nkj->nki',R,O)+v[:,None,3:6]; z=np.maximum(C[...,2],.05); e2=(C[...,:2]/z[...,None]-P2[i][None])*z.mean(1)[:,None,None]/.004
    w=W3[i]-W3[i].mean(0); c=C-C.mean(1,keepdims=True); e3=(c-w[None]*SC)/(ZW[i] if isinstance(ZW,np.ndarray) else ZW); e3[...,:2]*=.25
    a=v[:,6:]; e2=e2*ED[i][None,:,None]; e3=e3*ED[i][None,:,None]*(1 if ED[i,0]==1 else .3); q=[e2.reshape(len(v),-1),e3.reshape(len(v),-1)]
    q.append((a[:,[6,10,14,18]]-.62*np.maximum(a[:,[5,9,13,17]],0))/.35); q.append((a-REST[6:])/2.2); q.append((a[:,[7,11,15,19]]-REST[6:][[7,11,15,19]])/.45)
    if prev is not None: q.append((v-prev)/wp)
    return np.concatenate(q,1)
SC=1.0; ZW=.02
def solve(i,v,prev,wp,it=12,ph=None,kn=None):
    lam=1e-2; r=res(v,i,prev,wp,ph,kn)[0]; c=r@r
    for _ in range(it):
        h=1e-4; V=np.repeat(v[None],26,0)+np.eye(26)*h; J=((res(V,i,prev,wp,ph,kn)-r)/h).T; A=J.T@J; g=J.T@r; ok=False
        for _ in range(6):
            d=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-6),-g); n=np.clip(v+d,LO,HI); r2=res(n,i,prev,wp,ph,kn)[0]; c2=r2@r2
            if c2<c: ok=True; break
            lam*=6
        if not ok: break
        done=c-c2<1e-4*c; v,r,c=n,r2,c2; lam=max(lam/4,1e-6)
        if done: break
    return v,c
def start(i):
    w=W3[i]; O=fk(REST[None,6:])[0]; best=None; ix=[0,5,9,13,17,1]; A=O[ix]-O[ix].mean(0); B=w[ix]-w[ix].mean(0); U,s,Vt=np.linalg.svd(A.T@B); d=np.sign(np.linalg.det(Vt.T@U.T)); R=Vt.T@np.diag([1,1,d])@U.T
    from scipy.spatial.transform import Rotation as Q
    r=Q.from_matrix(R).as_rotvec(); px=P2[i]; size=np.linalg.norm(px[0]-px[9]); proj=np.linalg.norm((R@O[9])[:2]); z=np.clip(proj/max(size,1e-3),.2,1.2); t=np.r_[px[0]*z,z]; return np.r_[r,t,REST[6:]]
wp=np.r_[[.5]*3,[.05,.05,.08],[.5]*20]
if __name__=='__main__':
    t0=time.time(); from scipy.optimize import least_squares
    KEY=list(range(10,len(FR),23)); ph,kn=PH.copy(),KN.copy(); V={}
    for rnd in range(4):
        cost=0
        for i in KEY:
            c1=[solve(i,V.get(i,start(i)),None,None,30,ph,kn)]
            if rnd==0: c1.append(solve(i,np.r_[start(i)[:6],[.3,0,.6,.5],[1.2,1.3,.7,0]*4],None,None,30,ph,kn))
            v,c=min(c1,key=lambda q:q[1]); V[i]=v; cost+=c
        def lens(x):
            p=PH*np.exp(x[:15].reshape(5,3)); k=KN+x[15:30].reshape(5,3); return p,k
        def rl(x): p,k=lens(x); return np.concatenate([res(V[i],i,None,None,p,k)[0][:42] for i in KEY]+[x[:15]/.12*3,x[15:]/.006*3])
        x0=np.r_[np.log(ph/PH).ravel(),(kn-KN).ravel()]; s=least_squares(rl,x0,max_nfev=8); ph,kn=lens(s.x); print('round',rnd,'cost',round(cost/len(KEY),1),round(time.time()-t0,1),'s',flush=True)
    print('lengths mm',np.round(ph*1000,1).tolist()); print('against the game',np.round(ph/PH,2).tolist())
    out=[];cs=[];v=None
    for i in range(0,len(FR),step):
        c1=[solve(i,start(i) if v is None else v,v,wp,14,ph,kn)]
        if c1[0][1]>900 or v is None: c1+= [solve(i,start(i),None,None,30,ph,kn)]
        v,c=min(c1,key=lambda q:q[1]); out.append(v); cs.append(c)
    out=np.array(out); O=fk(out[:,6:],ph,kn); C=np.einsum('nij,nkj->nki',rv(out[:,:3]),O)+out[:,None,3:6]; uv=C[...,:2]/C[...,2:]; e=np.linalg.norm(uv-P2[::step],axis=-1)*foc
    print('off in the picture, pixels of 1920: median %.1f, 95%% %.1f'%(np.median(e),np.percentile(e,95)),'worst pictures',np.argsort(-e.mean(1))[:8]*step, round(time.time()-t0,1),'s'); np.savez(sys.argv[2],v=out,ph=ph,kn=kn,e=e,c=cs,uv=uv*foc+[W/2,H/2])
