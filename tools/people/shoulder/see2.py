"""before | truth | after, clay"""
from make import *
d=pickle.load(open(ME+'/fit.pkl','rb')); ims=[]; W=int(sys.argv[3]) if len(sys.argv)>3 else 420; view=[(0,0),(180,0),(90,-20),(-45,0)]
for nm in sys.argv[1].split(','):
    p=d['names'].index(nm); R=d['Rt'][p]; a=old_skin(*R,WH0[reg]); c=skin(d['W'],run_table(d['c'],d['f'],R,d['at']),R)
    for v in view[:2]+view[2:]:
        for q in (a,d['V'][p],c): ims.append(pic(q,tr,az=v[0],el=v[1],at=(.13,1.42,0),wide=.5,W=W,H=W))
sheet(ims,cols=12,path=sys.argv[2])
