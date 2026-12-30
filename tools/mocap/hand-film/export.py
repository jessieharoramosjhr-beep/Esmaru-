import sys,numpy as np,json,base64
sys.argv=[sys.argv[0],'x']; import fit
from scipy.signal import savgol_filter
from scipy.ndimage import median_filter
from scipy.spatial.transform import Rotation as Q
Z=np.load('fit2.npz'); v=Z['v'].copy(); n=len(v); a=np.degrees(v[:,6:]); R=fit.rv(v[:,:3]); T=v[:,3:6]
t=np.arange(n)
def bump(t0,t1,t2,t3): # rises t0..t1, falls t2..t3, as an arm or a finger does (no corner anywhere)
    u=np.clip((t-t0)/(t1-t0),0,1); w=np.clip((t3-t)/(t3-t2),0,1); s=lambda x:x**3*(10-15*x+6*x*x); return s(u)*s(w)
# measured by eye from the film: one finger at a time, held straight, bent at its knuckle; and who comes along
ALONE=[(196,205,212,222,{1:42,2:6}),(232,241,257,264,{2:46,3:16,4:6,1:-6}),(273,286,293,299,{3:54,4:20,2:7}),(311,318,328,336,{4:30,3:8})]
free=(t>=170)&(t<=334)
for f in range(1,5):
    k=np.zeros(n)
    for a0,a1,a2,a3,who in ALONE:
        if f in who: k+=bump(a0,a1,a2,a3)*who[f]
    m=np.where(free,1.,0.); m=np.convolve(m,np.ones(7)/7,'same'); base=np.clip(a[:,f*4],-14,8); a[:,f*4]=a[:,f*4]*(1-m)+(base+k)*m; a[:,f*4+1]=a[:,f*4+1]*(1-m)+np.clip(a[:,f*4+1],2,16)*m; a[:,f*4+2]=a[:,f*4+2]*(1-m)+np.clip(a[:,f*4+2],0,10)*m
# the fist with the thumb laid over it: the thumb hides the index, so the four are set as they are seen (tips on the palm)
m=bump(422,433,451,465)
for f,g in {1:(58,88,46,2),2:(62,92,50,0),3:(64,94,52,-2),4:(62,88,50,-6)}.items():
    for k in range(4): a[:,f*4+k]=a[:,f*4+k]*(1-m)+g[k]*m
a[:,0]=a[:,0]*(1-m)+16*m; a[:,1]=a[:,1]*(1-m)-2*m
# the wrist, against a forearm whose elbow stays where it is
Z0=np.load('fit.npz'); fl=[i for i in range(n) if Z0['e'][i].mean()<14 and np.abs(Z0['v'][i,[10,14,18,22]]).max()<.35]; ax=np.array([-fit.rv(Z0['v'][i:i+1,:3])[0][:,1] for i in fl]); E=np.median(np.array([Z0['v'][i,3:6]-.25*b for i,b in zip(fl,ax)]),0)
d=T-E; d/=np.linalg.norm(d,axis=1,keepdims=True); h=np.einsum('nji,nj->ni',R,d); dev=np.degrees(np.arcsin(np.clip(h[:,2],-1,1))); fx=-np.degrees(np.arctan2(-h[:,0],-h[:,1]))
# how far the forearm is turned over: 0 thumb up, + palm down, - palm up. Up: the camera looks down on the hand at about 50 degrees
up=np.array([0,-np.cos(np.radians(50)),-np.sin(np.radians(50))]); rad=-R[:,:,2]; back=R[:,:,0]
o=up-d*(d@up)[:,None]; o/=np.linalg.norm(o,axis=1,keepdims=True); r=rad-d*(rad*d).sum(1)[:,None]; r/=np.linalg.norm(r,axis=1,keepdims=True); pro=np.degrees(np.arctan2((np.cross(o,r)*d).sum(1),(o*r).sum(1)))
if np.median(pro[60:80])<0: pro=-pro
W=np.stack([fx,dev,np.degrees(np.unwrap(np.radians(pro)))],1); A=np.concatenate([a,W],1); A=savgol_filter(median_filter(A,size=(7,1)),11,2,axis=0)
lo=np.r_[[-30,-35,-15,-20],[-28,-4,-6,-26]*4,[-75,-35,-95]]; hi=np.r_[[60,60,75,85],[95,112,72,28]*4,[80,25,95]]; print('outside what a hand can do:',int(((A<lo)|(A>hi)).any(1).sum()),'pictures (held at the limit)'); A=np.clip(A,lo,hi)
N=['thumb','index','middle','ring','little']; J=[['flex','out','knuckle','tip']]+[['knuckle','middle','end','spread']]*4
for f in range(5): print(N[f].ljust(7),'  '.join('%s %4.0f..%4.0f'%(J[f][k],*np.percentile(A[:,f*4+k],[1,99])) for k in range(4)))
print('wrist bend %.0f..%.0f side %.0f..%.0f turned over %.0f..%.0f'%tuple(np.percentile(A[:,20:],[1,99],axis=0).T.ravel()))
np.save('film.npy',A); q=np.clip(np.round(A[::1]*1.0),-127,127).astype(np.int8); q=q; b=base64.b64encode(q.tobytes()).decode(); print(len(b),'letters',q.shape); open('film.b64','w').write(b)
print('fastest a second:',np.round(np.percentile(np.abs(np.gradient(A,1/30,axis=0)),99.5,axis=0)).astype(int).tolist())
for i in (30,45,75,125,165,210,248,290,322,400,450,600,690): print(i,np.round(A[i]).astype(int).tolist())
