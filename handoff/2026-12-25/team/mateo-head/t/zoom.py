# zoom.py <npz> <skin> <out> x y z scale w=..  : close look, front and three quarter
from face import *
z0=sys.argv[1]; tex=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)/255; c=tuple(float(v) for v in sys.argv[4:7]); s=float(sys.argv[7]); ims=[]
for a in sys.argv[8:]:
    w={} if a=='0' else {q.split('=')[0]:float(q.split('=')[1]) for q in a.split(',')}; z,P,nm=load(z0,w)
    ims+=[shot(z,P,tex,y,c,s,620,480) for y in (0,.7)]
o=sheet(ims,2); o.save(sys.argv[3],quality=92)
