import sys, time
Z='/tmp/claude-0/s/205418869059/scratchpad/'; sys.path[:0]=['/home/user/Esmaru-/tools/hair','/home/user/Esmaru-/tools/people']
from people import *
s=sys.argv[1]; st=sys.argv[2]; t=time.time(); P,name,look,o=person(Z+'people2',s,Z+'work2',Z+'team/tavi/p2'); os.makedirs(P.out,exist_ok=True); o=dict(o) if name==st else {}
if len(sys.argv)>3 and sys.argv[3]: o.update(eval(sys.argv[3]))
import strips
def rep():
    pass
if os.environ.get('CNT'):
    import groom; w0=groom.write
    def cw(P,*a,**k):
        l=np.array([m.max() if len(m) else 0 for m in P.M.layer]) if isinstance(P.M.layer,list) else P.M.layer; n=np.array([len(x) for x in P.M.wid]); 
        for a_,b_ in ((-1,.5),(.5,5),(5,8.5),(8.5,9.5),(9.5,12.2),(12.2,12.8),(12.8,13.5),(13.5,14.5),(14.5,15.5),(15.5,17.5),(17.5,30)): q=(l>a_)&(l<=b_); print(a_,b_,'locks',q.sum(),'points',n[q].sum())
        w0(P,*a,**k)
    M_=style(st).__globals__
S_=style(st)
if os.environ.get('CNT'): S_.__globals__['write']=cw
S_(P,look,**o); print(s,st,round(time.time()-t,1),'s',len(P.M.done().P) if hasattr(P,'M') else '')
