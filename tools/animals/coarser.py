"""The lighter bodies an animal is drawn with from further away (lists i1 and i2 in game/characters/animals/<name>.bin).

    python3 -B tools/animals/coarser.py deer goat bull rabbit horse        # rewrites the lists in place; SAY=1 only counts the faults
    python3 -B tools/animals/coarser.py /some/folder/out/deer              # or files that are not in the game yet

They point at the same points as the near body. The first way of making them (export.py until 30 Dec 2026) moved each corner to the nearest
point, whatever piece of the painted picture that point belonged to: a triangle that crossed from one piece to another was then filled with
everything that lies between the two on the picture, and pale streaks ran over back and flanks from seven metres on. Here an edge is only ever
shortened from one of its own ends to the other (Garland and Heckbert's measure of the harm, 1997), inside one piece, or along a seam with both
sides together. So no triangle ever leaves its piece. Ears, eyes and horns keep the lists they had.
"""
import sys,os,json,heapq,numpy as np
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game/characters/animals/')
def sections(J,B):
    ks=sorted(J['off'],key=lambda k:J['off'][k][0]);ends=[J['off'][k][0] for k in ks[1:]]+[len(B)];return {k:B[J['off'][k][0]:e] for k,e in zip(ks,ends)}
def groups(P): return np.unique(P,axis=0,return_inverse=True)[1].ravel()
def comps(n,F):
    p=list(range(n))
    def r(a):
        while p[a]!=a: p[a]=p[p[a]];a=p[a]
        return a
    for a,b,c in F.tolist():
        x=r(a);y=r(b);p[y]=x;p[r(c)]=x
    return np.array([r(i) for i in range(n)])
def faults(F0,F,uv,g):
    """triangles whose corners do not lie on one piece of the picture"""
    piece=comps(len(uv),F0);q=piece[F];return int(((q[:,0]!=q[:,1])|(q[:,0]!=q[:,2])).sum())
def simplify(P,W,F,g,goals,head):
    """P points in metres, W bone weights, F corner lists, g which points stand in one place, goals: how many triangles"""
    n=g.max()+1;X=np.zeros((n,3));X[g]=P;wt=np.zeros((n,W.shape[1]));wt[g]=W;imp=np.ones(n);imp[g]=head;F=[tuple(f) for f in F.tolist()];G=g.tolist();live=[True]*len(F);at=[set() for _ in range(n)]
    Q=np.zeros((n,4,4));A=np.zeros(n);rim={}
    for i,f in enumerate(F):
        a,b,c=(G[v] for v in f)
        if a==b or b==c or a==c: live[i]=False;continue
        m=np.cross(X[b]-X[a],X[c]-X[a]);l=np.linalg.norm(m)
        if l>0: m/=l
        p=np.r_[m,-m@X[a]];K=np.outer(p,p)*l*.5
        for v in (a,b,c): Q[v]+=K;A[v]+=l*.5;at[v].add(i)
        for u,v in ((a,b),(b,c),(c,a)): k=(min(u,v),max(u,v));rim[k]=rim.get(k,0)+1
    edge=set()
    for (u,v),k in rim.items():        # an open edge holds its line
        if k==1: edge.add(u);edge.add(v);d=X[v]-X[u];l=np.linalg.norm(d);d/=max(l,1e-9);M=(np.eye(3)-np.outer(d,d))*l*l*4;K=np.zeros((4,4));K[:3,:3]=M;K[:3,3]=K[3,:3]=-M@X[u];K[3,3]=X[u]@M@X[u];Q[u]+=K;Q[v]+=K
    nb=lambda a:{G[v] for i in at[a] for v in F[i]}-{a}
    def cost(a,b):
        h=np.r_[X[b],1.];d=wt[a]-wt[b];e=X[a]-X[b];return ((h@Q[a]@h)+A[a]*(d@d)*2e-5+A[a]*(e@e)*2e-3)*imp[a]
    def plan(a,b):
        """which point of b each point of a goes to, or None if the picture or the surface would tear"""
        to={};shared=0
        for i in at[a]:
            f=F[i];va=[v for v in f if G[v]==a][0];to.setdefault(va,None)
            for v in f:
                if G[v]==b:
                    shared+=1
                    if to[va] not in (None,v): return None
                    to[va]=v
        if None in to.values() or (a in edge and (b not in edge or shared!=1)): return None
        if len(nb(a)&nb(b))!=shared: return None
        for i in at[a]:
            f=[G[v] for v in F[i]]
            if b in f: continue
            p=[X[v] for v in f];o=np.cross(p[1]-p[0],p[2]-p[0]);p=[X[b] if v==a else X[v] for v in f];w=np.cross(p[1]-p[0],p[2]-p[0]);lo,lw=np.linalg.norm(o),np.linalg.norm(w)
            if lw<1e-9 or (o@w)<.35*lo*lw: return None
        return to
    H=[];st=[0]*n
    def push(a):
        for b in nb(a): heapq.heappush(H,(cost(a,b),a,b,st[a],st[b]))
    for a in range(n):
        if at[a]: push(a)
    left=sum(live);out=[]
    for goal in goals:
        while left>goal and H:
            c,a,b,sa,sb=heapq.heappop(H)
            if st[a]!=sa or st[b]!=sb or not at[a] or not at[b]: continue
            to=plan(a,b)
            if to is None: continue
            for i in list(at[a]):
                f=F[i]
                if any(G[v]==b for v in f):
                    live[i]=False;left-=1
                    for v in f: at[G[v]].discard(i)
                else: F[i]=tuple(to.get(v,v) for v in f);at[b].add(i)
            at[a]=set();Q[b]+=Q[a];A[b]+=A[a];st[a]+=1;st[b]+=1
            for u in nb(b): st[u]+=1
            push(b)
            for u in nb(b): push(u)
        out.append(np.array([f for f,l in zip(F,live) if l]))
    return out
def one(name):
    base=name if os.sep in name else ROOT+name;J=json.load(open(base+'.json'));B=open(base+'.bin','rb').read();S=sections(J,B);n=J['n'];kinds=[k for k in J['off'] if k in J['rest']]
    lst=lambda k: np.frombuffer(S[k],'<u2')[:J['off'][k][1]].reshape(-1,3).astype(int)
    dk=np.dtype([('p','<i2',4),('n','i1',4)]);pts=[np.frombuffer(S[k][:n*12],dk)['p'][:,:3].astype(int) for k in kinds];sh=np.frombuffer(S['shared'][:n*24],np.dtype([('uv','<u2',2),('f','i1',4),('j','u1',4),('w','u1',4),('m','u1',8)]))
    F0,F1,F2=lst('i0'),lst('i1'),lst('i2');g=groups(np.concatenate(pts,1));uv=sh['uv']/65535.
    body=comps(g.max()+1,g[F0]);body=body==np.bincount(body[g[F0[:,0]]]).argmax();isb=lambda F: body[g[F[:,0]]]
    print(name,'triangles',len(F0),len(F1),len(F2),'torn',faults(F0,F1,uv,g),faults(F0,F2,uv,g),'body',int(isb(F0).sum()),int(isb(F1).sum()),int(isb(F2).sum()),flush=True)
    if os.environ.get('SAY'): return
    W=np.zeros((n,len(J['bones'])));np.add.at(W,(np.arange(n)[:,None],sh['j']),sh['w']/255.);hd=[J['bones'].index(b) for b in ('head','jaw')]
    a,b=simplify(pts[0]*J['scale'],W,F0[isb(F0)],g,[int(isb(F1).sum()),int(isb(F2).sum())],1+3*W[:,hd].sum(1))
    N1,N2=np.r_[a,F1[~isb(F1)]],np.r_[b,F2[~isb(F2)]];print('  now',len(N1),len(N2),'torn',faults(F0,N1,uv,g),faults(F0,N2,uv,g),flush=True)
    for k,F in (('i1',N1),('i2',N2)): x=F.astype('<u2').tobytes();S[k]=x+b'\0'*(-len(x)%4);J['off'][k][1]=int(F.size)
    at=0
    for k in S: J['off'][k][0]=at;at+=len(S[k])
    J['v']=int(np.frombuffer(b''.join(S[k][:4096] for k in ('i1','i2')),'<u2').astype(np.int64).dot(np.arange(1,1+sum(len(S[k][:4096]) for k in ('i1','i2'))//2))%1000000)
    open(base+'.bin','wb').write(b''.join(S.values()));json.dump(J,open(base+'.json','w'),separators=(',',':'))
if __name__=='__main__':
    for n in sys.argv[1:]: one(n)
