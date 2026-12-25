import sys; from face import *
z,P,nm=load(sys.argv[1],{}); K=.000445; I=z['I']; nh=int(z['nh']); I=I[(I<nh).all(1)]; e=z['eyes'][np.argmax(z['eyes'][:,0])]; s=20000; W,H=900,500; cx,cy=.0312,1.6127; XY=np.stack([W/2+(P[:,0]-cx)*s,H/2-(P[:,1]-cy)*s,-P[:,2]],1); t,B,zb=rast(I,XY,W,H); Y,X=np.mgrid[0:H,0:W]; u,v=(X+.5-W/2)/s+cx-e[0],(H/2-Y-.5)/s+cy-e[1]; q=e[3]**2-u*u-v*v; zz=np.where(q>0,e[2]+np.sqrt(np.maximum(q,0)),-9); vis=(q>0)&(zz>np.where(t>=0,-zb,-9)); out=[]
for dx in range(36,116,6):
    c=int(W/2+(dx*K-cx)*s); 
    if 0<=c<W:
        r=np.flatnonzero(vis[:,c]); out.append((dx,)+((round(532.8-((H/2-r[0])/s+cy-1.5035)/K,1),round(532.8-((H/2-r[-1])/s+cy-1.5035)/K,1)) if len(r) else (None,None)))
print(out)
