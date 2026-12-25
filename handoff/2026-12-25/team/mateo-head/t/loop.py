import numpy as np
z=np.load('base0.npz');V,Q=z['V'],z['Q']
from collections import defaultdict
nb=defaultdict(set);vq=defaultdict(list)
for i,q in enumerate(Q):
    for k in range(4): a,b=q[k],q[(k+1)%4]; nb[a].add(b);nb[b].add(a);vq[q[k]].append(i)
def walk(a,b,n=80):
    out=[a,b]
    for _ in range(n):
        p,c=out[-2],out[-1]; adj={v for i in vq[c] if p in Q[i] for v in Q[i]}; r=[v for v in nb[c] if v not in adj]
        if len(r)!=1 or len(nb[c])!=4: break
        out.append(r[0])
        if r[0]==a: break
    return out
for s in [(6784,6790),(6784,6785),(8009,6830),(6828,6831),(468,7224),(474,7229),(493,7429),(467,7223),(362,7118),(455,7214),(496,7245),(492,7241),(495,7244),(513,7260),(494,7243)]:
    if s[1] in nb[s[0]]:
        l=walk(*s); print(s,len(l),[(int(v),V[v,0].round(3),V[v,1].round(3),V[v,2].round(3)) for v in l][:34])
    else: print(s,'no edge',sorted(map(int,nb[s[0]])))
