"""What is not skin: ears, eyes, lashes. Each returns points, triangles, normals, uv for the right side; export.py mirrors them."""
import numpy as np
from skeleton import *
_n=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
def face(V,T,Nn):
    g=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);b=(g*Nn[T].sum(1)).sum(1)<0;T=T.copy();T[b]=T[b][:,::-1];return T
def net(n,m): return np.array([t for i in range(n-1) for j in range(m-1) for t in ((i*m+j,i*m+j+1,(i+1)*m+j),(i*m+j+1,(i+1)*m+j+1,(i+1)*m+j))])
def ear(n=17,m=13):
    """16 cm, rolled to a tube at the root, open like a leaf above, the tip turned in: first the hollow, then the back"""
    O=head(.006,.008,.048);D=_n(np.array([.20,.97,.14]));hol=np.array([.52,-.10,.85]);hol=_n(hol-D*(hol@D));sd=np.cross(D,hol)
    u=np.linspace(0,1,n);v=np.linspace(-1,1,m);ip=lambda a,b: np.interp(u,a,b);r=ip([0,.12,.30,.48,.66,.82,.93,1],[.0225,.0225,.0262,.0285,.0245,.0160,.0078,.0010]);cup=ip([0,.12,.28,.50,.75,1],[2.75,2.60,2.05,1.62,1.30,.90]);out=[]
    for k,th in ((0,.0016),(1,-.0016)):
        P=np.empty((n,m,3))
        for i in range(n):
            a=v*cup[i];w=r[i]/max(np.sin(min(cup[i],1.5708)),.4);P[i]=O+D*(.178*u[i]-.014)+sd*(w*np.sin(a)*(1-.10*u[i]))[:,None]+hol*((w*(1-np.cos(a))-.026+.016*np.sin(u[i]*2.4)-.004*u[i]**3)[:,None])-sd*(.014*u[i]**2*1.0)
            P[i]+=(_n(hol*np.cos(a)[:,None]-sd*np.sin(a)[:,None]))*th*(1-.6*u[i])
        g=_n(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)));s=1 if (g[n//2,m//2]@hol)>0 else -1;g=g*s*(1 if k==0 else -1);V=P.reshape(-1,3);N_=g.reshape(-1,3);out.append((V,face(V,net(n,m),N_),N_,np.stack([np.repeat(u,m),np.tile(v*.5+.5,n)],1),k))
    return out
def eyeframe(): ax=_n(np.array([.90,.12,.42]));fw=_n(HEAD_A-ax*(HEAD_A@ax));up=np.cross(ax,fw);return ax,fw,(up if up[1]>0 else -up)      # out of the eye, toward the nose, up
def eye(r=12,c=22):
    """the ball, flattened behind, with the bulge of the cornea; uv = where on it seen along its own axis: the shader paints iris and pupil there"""
    ax,fw,up=eyeframe();V=[];U=[]
    for i in range(r):
        a=(i/(r-1))**1.15*1.9;R=EYER*(1+.050*np.exp(-(a/.62)**4))
        for j in range(c+1): b=j/c*2*np.pi;d=ax*np.cos(a)+(fw*np.cos(b)+up*np.sin(b))*np.sin(a);V.append(EYE+d*R);U.append((np.cos(b)*min(a,1.57)/1.57,np.sin(b)*min(a,1.57)/1.57))
    V=np.array(V);n=_n(V-EYE);return V,face(V,net(r,c+1),n),n,np.array(U)
def dressed(V,F,M):
    vs,ts,ns=[V],[F],[M];o=len(V)
    for q in [e[:3] for e in ear()]+[eye()[:3]]:
        for s in (1,-1): vs.append(q[0]*np.array([s,1,1]));ts.append((q[1] if s>0 else q[1][:,::-1])+o);ns.append(q[2]*np.array([s,1,1]));o+=len(q[0])
    return np.concatenate(vs),np.concatenate(ts),np.concatenate(ns)
