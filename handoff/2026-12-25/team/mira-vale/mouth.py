import numpy as np, sys
from PIL import Image
S='/tmp/claude-0/s/205418869059/scratchpad/'; s=sys.argv[1]; p=np.load(S+f'work2/{s}.npz',allow_pickle=True); P,N,I,part,nh,UV=p['P'],p['N'],p['I'],p['part'],int(p['nh']),p['UV']
G='/home/user/Esmaru-/game/characters/people/'
head=np.asarray(Image.open(S+f'work2/{s}/skin-n.png').convert('RGB')).astype(float); body=np.asarray(Image.open(S+f'work2/{s}/body.png').convert('RGB')).astype(float); print(head.shape,body.shape,'uv head',UV[:nh].min(0),UV[:nh].max(0),'body',UV[nh:].min(0),UV[nh:].max(0))
yaw=np.radians(-20.); R=np.array([[np.cos(yaw),0,-np.sin(yaw)],[0,1,0],[np.sin(yaw),0,np.cos(yaw)]]); c0=np.array([0,0,.03]); Q=(P-c0)@R.T; NN=N@R.T
W=800; x0,x1,y0,y1=-.045,.045,1.565,1.625; H=int(W*(y1-y0)/(x1-x0)); outs=[]
for flip in (0,1):
    im=np.zeros((H,W,3)); Z=np.full((H,W),-9.); id_=np.full((H,W),-1)
    for ti,t in enumerate(I):
        q=Q[t]
        if q[:,2].max()<0 or q[:,1].max()<y0 or q[:,1].min()>y1 or np.abs(q[:,0]).min()>.065: continue
        X=(q[:,0]-x0)/(x1-x0)*W; Y=(y1-q[:,1])/(y1-y0)*H; a,b,c,d=int(max(X.min(),0)),int(min(X.max()+1,W-1)),int(max(Y.min(),0)),int(min(Y.max()+1,H-1))
        if b<=a or d<=c: continue
        g,h=np.meshgrid(np.arange(a,b+1),np.arange(c,d+1)); D=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0])
        if abs(D)<1e-9: continue
        u=((g-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(h-Y[0]))/D; v=((X[1]-X[0])*(h-Y[0])-(g-X[0])*(Y[1]-Y[0]))/D; ok=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6); z=q[0,2]+u*(q[1,2]-q[0,2])+v*(q[2,2]-q[0,2]); ok&=z>Z[h,g]
        uv=UV[t[0]]+u[...,None]*(UV[t[1]]-UV[t[0]])+v[...,None]*(UV[t[2]]-UV[t[0]]); T=head if t.max()<nh else body; k=T.shape[0]; vv=1-uv[...,1] if flip else uv[...,1]; col=T[(vv*k).astype(int).clip(0,k-1),(uv[...,0]*k).astype(int).clip(0,k-1)]
        im[h[ok],g[ok]]=col[ok]; Z[h[ok],g[ok]]=z[ok]; id_[h[ok],g[ok]]=ti
    outs.append(im)
Image.fromarray(np.concatenate(outs,1).astype('u1')).save(S+'team/mira-vale/m-n3.png')
