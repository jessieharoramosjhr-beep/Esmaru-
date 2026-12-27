from fair import *
s=Carry(); ims=[]; V=((0,0),(-40,0),(90,0),(90,-35),(180,0),(140,0)); W=int(sys.argv[4]) if len(sys.argv)>4 else 430
for nm in sys.argv[1].split(','):
    d=np.load(TR+nm+'.npz')
    for pl in ((1,0) if len(sys.argv)<4 else (0,)): ims+=shots(pose_skin(s,d['x'].astype(float),d['at'],plain=pl),V,W=W)
sheet(ims,cols=6,path=sys.argv[2])
