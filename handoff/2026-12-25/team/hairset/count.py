import sys; sys.path.insert(0,'/home/user/Esmaru-/tools/hair')
import lisuna_styles as ls, groom, collections, numpy as np
c=collections.Counter()
def w(o,m=None):
    pass
def fake(P,*a,**k):
    M=P.M; L=np.concatenate([np.atleast_1d(x) for x in M.L]) if isinstance(M.L,list) else M.L
    W=np.concatenate(M.W) if isinstance(M.W,list) else M.W
    print(len(L))
g=ls.style(sys.argv[1]); G=g.__globals__
for n in ('stray','edge_hairs','soft_line','scalp','fall','braid','wire','strip','hairs','wisps','tube','plait','curls','fill','pin','shell','cover'):
    for D in (G,groom.__dict__):
        f=D.get(n)
        if callable(f) and not getattr(f,'_w',0):
            def mk(f,n):
                def z(*a,**k):
                    P=next((q for q in a if hasattr(q,'M')),None); M=P.M if P else a[0]; b=M.np if hasattr(M,'np') else sum(len(x) for x in M.P)
                    r=f(*a,**k); c[n]+=(M.np if hasattr(M,'np') else sum(len(x) for x in M.P))-b; return r
                z._w=1; return z
            D[n]=mk(f,n)
for n in ('edge_hairs','soft_line','fall','sideburns'):
    pass
try: ls.grow('/tmp/claude-0/s/205418869059/scratchpad/work2/lisuna.npz','/tmp/claude-0/s/205418869059/scratchpad/team/hairset/x',sys.argv[1])
except AssertionError as e: print(e)
print(c.most_common())
