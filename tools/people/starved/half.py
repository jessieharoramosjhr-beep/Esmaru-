"""the half-starved body: half way between its own sculpt (bake.py <sex> mid) and the finished starved one, shape and relief alike, as the creator mixes them"""
import numpy as np,sys
for s in sys.argv[1:]:
    a,b=np.load(f'rel-{s}-mid.npz'),np.load(f'rel-{s}-starved.npz'); k=.5; X=a['base']+a['move']; Y=b['base']+b['move']
    np.savez_compressed(f'rel-{s}-half.npz',move=((X*(1-k)+Y*k)-a['base']).astype('f4'),slope=(a['slope'].astype('f4')*(1-k)+b['slope'].astype('f4')*k).astype('f2'),on=a['on'],linen=a['linen']*0,base=a['base'])
