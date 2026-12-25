import sys,numpy as np; sys.path.insert(0,'/home/user/Esmaru-/tools/hair')
import lisuna_styles as ls
from groom import *
name=sys.argv[1]; P=ls.Lisuna('/tmp/claude-0/s/205418869059/scratchpad/work2/lisuna.npz',name)
z=np.load(f'{sys.argv[2]}/lisuna-{name}-mesh.npz'); 
M=z['P'];L=z['L'];print({k:z[k].shape for k in z.files}); 
u,f=np.unique(L,return_index=True)
v=M-P.C; r=np.linalg.norm(v,axis=1); az,th=angles(v); lift=r-P.H.rad(v/r[:,None])
az=np.abs(az)/DEG; th=th/DEG
low=(az>125)&(th>124)&(th<160)&(lift<.03)
import collections
c=collections.Counter(L[low]); rows=[]
for l,n in c.most_common(4000):
    q=L==l; w=z['W'][q].max(); 
    if w>0: continue
    m=q&low; i=np.where(q)[0]; rows.append((l,q.sum(),n,round(th[q].max(),1),round(lift[m].max()*1000,1), round(np.linalg.norm(M[i[0]]-M[i[min(3,len(i)-1)]])*1000,1), z['UV'][i[0]].round(2).tolist()))
print(len(rows)); 
for x in sorted(rows,key=lambda x:-x[2])[:25]: print(x)
