# which locks end square at the side of the face and behind the ear
import numpy as np, sys
S='/tmp/claude-0/s/205418869059/scratchpad/'
s=sys.argv[1]; z=np.load(S+f'hair/p2/{s}-mesh.npz'); P=z['P']; L=z['L']; A=z['A'] if 'A' in z.files else None; UV=z['UV']; K=z['K']; W=z['W']
import json; J=json.load(open(S+f'hair/p2/{s}.json')); o=np.array(J['origin']); FL=np.array([1,1,-1])
C=o+[0,.06,0]
out=[]
for l in np.unique(L[:]):
    i=np.where((L==l))[0]
    if K[i[0]]!=0 or W[i].max()>0: continue
    v=UV[i,1]; r=i[np.abs(v-v.min())<1e-5]
    w=np.linalg.norm(P[r].max(0)-P[r].min(0))*1000; m=P[r].mean(0)
    # widest in the first third
    out.append((l,len(r),len(i)//max(len(r),1),w,*m))
O=np.array(out); 
sel=O[(np.abs(O[:,4])>.055)&(O[:,3]>4.5)]
print(s,len(O),'locks;',len(sel),'wide-rooted at the sides')
q=sel[np.argsort(-sel[:,3])]
for r in q[:40]: print('lock %d across %d rows %d root %.1f mm at x %.3f y %.3f z %.3f'%tuple(r))
