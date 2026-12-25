import numpy as np,sys
S='/tmp/claude-0/s/205418869059/scratchpad'
for w in sys.argv[1:]:
    z=np.load(f'{S}/work2/{w}.npz',allow_pickle=True); 
    P,I=z['P'],z['I'].reshape(-1,3); u,inv=np.unique(P.round(5),axis=0,return_inverse=True); inv=inv.ravel(); T=inv[I]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    n=np.cross(u[T[:,1]]-u[T[:,0]],u[T[:,2]]-u[T[:,0]]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    E={}
    for i,t in enumerate(T):
        for a,b in ((0,1),(1,2),(2,0)): E.setdefault(tuple(sorted((t[a],t[b]))),[]).append(i)
    r=[]
    for (a,b),f in E.items():
        if len(f)==2:
            c=n[f[0]]@n[f[1]]; m=(u[a]+u[b])/2
            if c<.93 and abs(m[0])<.1 and z["skull"][1]-.26<m[1]<z["skull"][1]-.10: r.append((round(float(c),2),*m.round(4)))
    print(w,z["skull"].round(3),z["seam"][:,1].mean(),len(r),sorted(r)[:16])
