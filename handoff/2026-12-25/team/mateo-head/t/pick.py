import sys; sys.path[:0]=['/home/user/Esmaru-/tools/people','/home/user/Esmaru-/tools/leads']
from leadkit import *; import faces; from rend import *
b=Base(); f=dict(faces.FACES['mateo']); V=b.V.copy(); faces.macro(V,f['eth'],1.,25)
Q=b.quads('body')[0]; T=tri(Q); k=b.V[T].mean(1)[:,1]>6.; T=T[k]; N=normals(V,T)
mid=np.where((np.abs(b.V[:,0])<1e-4)&(np.arange(len(b.V))<NBODY)&(b.V[:,1]>6.2))[0]; o=mid[np.argsort(V[mid,1])]; print([(int(i),V[i,1].round(2),V[i,2].round(2)) for i in o if V[i,2]>.6])
np.savez('base0.npz',V=V,T=T,Q=Q[ (b.V[Q].mean(1)[:,1]>6.)])
def zoom(cx,cy,s,W,H,name,zmin):
    im,X=clay(V,T,N,0,np.array([cx,cy,0]),s,W,H,dist=0); d=ImageDraw.Draw(im); q=Q[(b.V[Q].mean(1)[:,1]>6.)]
    X_,B,z=rast(T,X,W,H)
    vis=np.unique(T[X_[X_>=0]])
    for a in q:
        if np.isin(a,vis).all(): d.polygon([tuple(X[i,:2]) for i in a],outline=(40,30,30))
    for i in vis:
        x,y=X[i,:2]
        if 0<x<W and 0<y<H and N[i,2]>.05: d.text((x+1,y-5),str(i),fill=(255,255,120))
    im.save(name,quality=92)
V1=V; e=np.unique(b.quads('helper-l-eye')[0]); c=V[e].mean(0); print('eye',c, 'head top',V[:NBODY][:,1].max())
zoom(c[0]+.0,c[1]+.05,1650,1500,1100,'../pe.jpg',0); 
zoom(.30,c[1]-1.02,1500,1200,1300,'../pm.jpg',0)
