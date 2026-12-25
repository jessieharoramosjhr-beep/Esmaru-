import sys; sys.path.insert(0,'/home/user/Esmaru-/tools/hair'); sys.path.insert(0,'/home/user/Esmaru-/tools/people')
import people as salon, groom, collections
from groom import *
import strips
S_='/tmp/claude-0/s/205418869059/scratchpad/'; cnt=collections.Counter(); real=strips.Mesh.add
def add(s,P,*a,**k):
    f=sys._getframe(1); names=[]
    while f and len(names)<5: names.append(f.f_code.co_name); f=f.f_back
    cnt[(id(s),'/'.join(names[:4]))]+=int(np.prod(np.shape(P)[:2])); return real(s,P,*a,**k)
strips.Mesh.add=add
who=sys.argv[1]; P,name,look,opt=salon.person(S_+'people2',who,S_+'work2',S_+'team/aulinai/tmp'); 
try: salon.style(name)(P,look,**opt)
except AssertionError as e: print(e)
for (m,k),v in cnt.most_common(40): print('near' if m==id(P.M) else 'far ',v,k)
