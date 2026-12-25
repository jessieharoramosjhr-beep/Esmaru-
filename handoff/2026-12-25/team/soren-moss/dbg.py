import sys; sys.path.insert(0,'/home/user/Esmaru-/tools/hair'); sys.path.insert(0,'/home/user/Esmaru-/tools/people')
import re, people as salon
from groom import *
S_='/tmp/claude-0/s/205418869059/scratchpad/'
src=open('/home/user/Esmaru-/tools/hair/styles/loose-long.py').read()
src=src.replace("    rank = np.random.default_rng(8)","    print('phi L',np.sort(phi[sg>0]).round(0).tolist()); print('phi R',np.sort(phi[sg<0]).round(0).tolist()); print('C',C.round(3),'K',round(K,3),'y0',round(y0,3),'sh',round(sh,3)); return\n    rank = np.random.default_rng(8)",1)
ns={}; exec(compile(src,'x','exec'),ns)
P,name,look,opt=salon.person(S_+'people2','soren-moss',S_+'work2',S_+'hair/p2'); ns['grow'](P,look,**opt)
