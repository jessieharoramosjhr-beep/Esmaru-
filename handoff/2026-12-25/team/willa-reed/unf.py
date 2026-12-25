# what lies at the fold: ids and neighbours
import numpy as np
S='/tmp/claude-0/s/205418869059/scratchpad'
for w in ('willa-reed','toma-fen'):
    z=np.load(f'{S}/work2/{w}.npz',allow_pickle=True); t=np.load(f'{S}/work2/template.npz',allow_pickle=True)
    P=z['P']; nh=int(z['nh']); c=dict([('willa-reed',(-.0306,1.4536,.0542)),('toma-fen',(-.0377,1.548,.0647))])[w]
    d=np.linalg.norm(P-c,axis=1); i=np.argsort(d)[:14]; print(w,nh,[(int(k),round(float(d[k])*1000,1),P[k].round(4).tolist(), t['hP'][k].round(4).tolist() if k<nh else 'neck') for k in i])
