import numpy as np, sys
m=np.load('sil.npy'); K=1.72/1177; z=np.load(sys.argv[1],allow_pickle=True); P,W,I=z['P'],z['W'],z['I']; arm=W[:,[3,4,5,6,18,19,20,21,*range(26,56)]].sum(1); k=arm<.30
T=I[k[I].all(1)]; E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])
def runs(r,o): d=np.diff(np.r_[0,r.astype(int),0]);return [(int(a)+o,int(b)+o) for a,b in zip(np.where(d==1)[0],np.where(d==-1)[0]) if b-a>12]
H=[1.46,1.44,1.42,1.40,1.38,1.36,1.34,1.32,1.30,1.28,1.26,1.24,1.22,1.20,1.17,1.14,1.11,1.08,1.05,1.02]
def zz(h,x0=9): a,b=P[E[:,0]],P[E[:,1]]; x=(a[:,1]>h)!=(b[:,1]>h); a,b=a[x],b[x]; r=a+(b-a)*((h-a[:,1])/(b[:,1]-a[:,1]))[:,None]; r=r[np.abs(r[:,0])<x0]; return r[:,2].min(),r[:,2].max()
M=np.array([zz(h) for h in H]); M0=np.array([zz(h,.012)[1] for h in H]); X=np.array([[runs(m[int(1205-h/K),545:745],545)[0][0],runs(m[int(1205-h/K),545:745],545)[0][1]] for h in H],float); q=H.index(1.20); o=X[q,1]*K-M[q,1]
for h,a,m0,b in zip(H,M,M0,X): print(h,'front model',round(a[1]*1000),'middle',round(m0*1000),'sheet',round((b[1]*K-o)*1000),'diff',round((a[1]-b[1]*K+o)*1000),'| back model',round(a[0]*1000),'sheet',round((b[0]*K-o)*1000))
