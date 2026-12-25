import sys, time
Z='/tmp/claude-0/s/205418869059/scratchpad/'; sys.path[:0]=['/home/user/Esmaru-/tools/hair','/home/user/Esmaru-/tools/people']; sys.argv=[sys.argv[0]]+sys.argv[1:]
from people import *
s=sys.argv[1]; t=time.time(); P=Person(Z+'people2',s,LINE_M,Z+'work2'); P.out=Z+'team/mateo-hair2/p2'; os.makedirs(P.out,exist_ok=True); o=eval(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2] else {}; style('full-curls')(P,**o); print(round(time.time()-t,1),'s')
