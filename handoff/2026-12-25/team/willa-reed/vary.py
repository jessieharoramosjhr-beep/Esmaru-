import sys,numpy as np,copy,time
sys.path[:0]=['/home/user/Esmaru-/tools/people','/home/user/Esmaru-/tools/leads']
S='/tmp/claude-0/s/205418869059/scratchpad'
sys.path.insert(0,S+'/team/willa-reed'); import faces, person, person_unfold
F0=copy.deepcopy(faces.FACES['willa-reed'])
V={'as is':{},'nodouble':{'neck/neck-double-incr':0},'double.15':{'neck/neck-double-incr':.15},'jaw.3':{'chin/chin-jaw-drop-incr':.30},'both':{'neck/neck-double-incr':.12,'chin/chin-jaw-drop-incr':.30},'hdec':{'neck/neck-double-incr':.28,'chin/chin-height-decr':.0},'more':{'neck/neck-double-incr':.40}}
for n,v in list(V.items())[:1]:
    f=copy.deepcopy(F0); f['own'].update(v); f['own']={k:w for k,w in f['own'].items() if w}; faces.FACES['willa-reed']=f; t0=time.time()
    b=person.Body(f'{S}/work2/template.npz',f'{S}/people2/willa-reed.json','willa-reed'); P,I=b.P,b.I
    k=[13209,13214,13215,13217,13216,1013]; c=P[k].mean(0); u,inv=np.unique(P.round(5),axis=0,return_inverse=True); T=inv.ravel()[I.reshape(-1,3)]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    m=u[T].mean(1); g=np.linalg.norm(m-c,axis=1); g=np.minimum(g,np.linalg.norm(m-c*[-1,1,1],axis=1)); T=T[g<.03]
    nn=np.cross(u[T[:,1]]-u[T[:,0]],u[T[:,2]]-u[T[:,0]]); nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-15; E={}
    for i,t in enumerate(T):
        for a,e in ((0,1),(1,2),(2,0)): E.setdefault(tuple(sorted((t[a],t[e]))),[]).append(i)
    r=sorted(((round(float(nn[q[0]]@nn[q[1]]),2),*[round(float(x),3) for x in (u[a]+u[e])/2]) for (a,e),q in E.items() if len(q)==2))
    print(n,round(time.time()-t0,1),'sharp',sum(x[0]<.75 for x in r),r[:4],flush=True)
