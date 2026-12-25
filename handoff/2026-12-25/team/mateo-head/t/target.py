# the soft pull of the fit as a target file like the base's own: cast/mateo-face.npz (i, d in 1e-4 units) -> tools/leads/base/shape/own/mateo.target.gz
import numpy as np, gzip, sys
z=np.load(sys.argv[1]); d=z['d']/1e4; k=np.abs(d).max(1)>=.0005; R='/home/user/Esmaru-/tools/leads/base/shape/own/mateo.target.gz'
g=lambda v: ('%.4f'%v).rstrip('0').rstrip('.').replace('0.','.',1) if abs(v)>=5e-5 else '0'
t='# Mateo: what the base\'s own shapes cannot say of his face, pulled softly toward marks read off his character sheet (tools/people/cast/mateo.py)\n'+''.join(f"{i} {g(a[0])} {g(a[1])} {g(a[2])}\n" for i,a in zip(z['i'][k],d[k]))
with open(R,'wb') as f:
    with gzip.GzipFile(fileobj=f,mode='wb',mtime=0,filename='') as h: h.write(t.encode())
print(k.sum(),'points')
