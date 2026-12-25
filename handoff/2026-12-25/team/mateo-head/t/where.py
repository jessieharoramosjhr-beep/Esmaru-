# a place on the sheet's front view (dx from the middle of the face, y; picture elements) -> the place on the head everyone is painted on (hP)
import numpy as np, sys
S='/tmp/claude-0/s/205418869059/scratchpad/'; K=.00445
z=np.load(sys.argv[1] if len(sys.argv)>1 else S+'work2/mateo.npz',allow_pickle=True); t=np.load(S+'work2/template-bare.npz',allow_pickle=True); nh=int(z['nh']); P=z['P'][:nh]; hP=t['hP']; I=z['I']; I=I[(I<nh).all(1)]; part=np.round(t['hpart']); I=I[(part[I]==0).all(1)]
f=np.load('fit.npz'); V=f['V']; off=f['off']; n=13380; hd=np.where(V[:n,1]>7.0)[0]; hd=hd[np.abs(V[hd,0])<.12]; H=V[hd]; ch=H[(H[:,2]>H[:,2].max()-.55)&(H[:,1]<H[:,1].max()-1.6),1].min(); chin=1.5035
def at(dx,y):
    X=np.array([dx*K/10, chin+((off[0]-y)*K-ch)/10]); a,b_,c=P[I[:,0]],P[I[:,1]],P[I[:,2]]
    d=(b_[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b_[:,1]-a[:,1]); d=np.where(np.abs(d)<1e-12,1e-12,d); u=((X[0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(X[1]-a[:,1]))/d; v=((b_[:,0]-a[:,0])*(X[1]-a[:,1])-(X[0]-a[:,0])*(b_[:,1]-a[:,1]))/d
    k=np.where((u>=0)&(v>=0)&(u+v<=1)&(d>1e-12))[0]
    if not len(k): return None
    zz=a[k,2]+u[k]*(b_[k,2]-a[k,2])+v[k]*(c[k,2]-a[k,2]); k=k[np.argmax(zz)]; w=np.array([1-u[k]-v[k],u[k],v[k]]); return (w@P[I[k]]).round(4),(w@hP[I[k]]).round(4)
if __name__=='__main__':
  print('chin px',off[0]-ch/K,'tall',P[:,1].max(),'lowest front',P[(np.abs(P[:,0])<.012)&(P[:,2]>.06),1].min())
  for n,dx,y in (('main',-134.5,427),('two',-116.5,406),('three',-62.5,353.5),('left cheek',61.5,345),('throat',41.5,665),('brow in lo',22,262),('brow in up',22,247),('brow mid lo',60,252),('brow mid up',60,233),('brow peak up',95,226),('brow peak lo',95,243),('tail',130,250),('eye out',107,285),('eye in',37.5,295),('mouth corner',57.5,437),('lip low',0.,458),('peak',12,416)): print(n,at(dx,y))
