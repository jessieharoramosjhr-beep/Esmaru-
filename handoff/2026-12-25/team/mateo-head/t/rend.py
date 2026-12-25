import ctypes, numpy as np, os, sys
from PIL import Image, ImageDraw
HERE='/tmp/claude-0/s/205418869059/scratchpad/team/mateo-head/t/'
L=ctypes.CDLL(HERE+'r.so')
def rast(T,X,W,H):
    T=np.ascontiguousarray(T,'i4');X=np.ascontiguousarray(X,'f8');i=np.zeros((H,W),'i4');b=np.zeros((H,W,3),'f4');z=np.zeros((H,W),'f4')
    L.rast(len(T),T.ctypes.data_as(ctypes.c_void_p),X.ctypes.data_as(ctypes.c_void_p),W,H,i.ctypes.data_as(ctypes.c_void_p),b.ctypes.data_as(ctypes.c_void_p),z.ctypes.data_as(ctypes.c_void_p));return i-1,b,z
def view(yaw,pitch=0):
    """yaw as the lab's: 0 front; positive turns the head so that its right side (-x, image left) shows"""
    c,s=np.cos(yaw),np.sin(yaw);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);cp,sp=np.cos(pitch),np.sin(pitch);return np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@R
def project(P,yaw,c,ppm,W,H,dist=2.2,pitch=0):
    Q=(P-c)@view(yaw,pitch).T;k=dist/(dist-Q[:,2]) if dist else np.ones(len(Q));return np.stack([W/2+Q[:,0]*k*ppm,H/2-Q[:,1]*k*ppm,-Q[:,2]],1)
def normals(P,I):
    n=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros_like(P);[np.add.at(N,I[:,k],n) for k in range(3)];return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def clay(P,I,N,yaw,c,ppm,W,H,col=None,dist=2.2,pitch=0,lights=(((-.45,.55,.75),1.),((.7,.1,.5),.25)),amb=.22,uv=None,tex=None):
    X=project(P,yaw,c,ppm,W,H,dist,pitch);t,b,z=rast(I,X,W,H);m=t>=0;tt=I[t[m]];bb=b[m][...,None];n=(N[tt]*bb).sum(1)@view(yaw,pitch).T;n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    s=amb*(.6+.4*n[:,1])
    for d,w in lights: d=np.array(d,float);d/=np.linalg.norm(d);s=s+w*np.clip((n@d+.15)/1.15,0,1)
    base=np.array([.62,.50,.42]) if col is None else (col[tt]*bb).sum(1) if col.ndim==2 else col
    if tex is not None: q=(uv[tt]*bb).sum(1);h,w_=tex.shape[:2];base=tex[np.clip(((1-q[:,1])*h).astype(int),0,h-1),np.clip((q[:,0]*w_).astype(int),0,w_-1)]
    im=np.full((H,W,3),.10);im[m]=base*s[:,None];return Image.fromarray((np.clip(im,0,1)**(1/1.0 if tex is None else 1/2.2)*255).astype('u1')),X
def sheet(ims,cols): w,h=ims[0].size;o=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)));[o.paste(m,((i%cols)*w,(i//cols)*h)) for i,m in enumerate(ims)];return o
