import sys; sys.path.insert(0,'.')
from givers import *
import pickle
who,sex=sys.argv[1].split(':'); r=coarse_of(who,sex); r.pop('X'); pickle.dump(r,open(f'giv-{who}.pkl','wb')); F=r['D']-r['U']; print(who.ljust(18),sex,'H',r['H'],'off mm',r['off'],'held',r['held'].round(2),'flesh',np.percentile(np.linalg.norm(F[live],axis=1),[50,90,100]).round(2),'sh',r['d']['shL'][0].round(2),'hp',r['d']['hpL'][0].round(2),flush=True)
