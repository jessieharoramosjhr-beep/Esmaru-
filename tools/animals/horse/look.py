"""A quick look at a mesh from any side, grey clay or painted: look(points, triangles, colours or None, [(yaw, pitch, centre, metres across)], file)"""
import numpy as np, numba as nb
from PIL import Image
@nb.njit(fastmath=True)
def _draw(P,T,C,Z,I,S):
    for t in range(T.shape[0]):
        a,b,c=P[T[t,0]],P[T[t,1]],P[T[t,2]];ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(ar)<1e-9: continue
        x0,x1=int(max(0,np.floor(min(a[0],b[0],c[0])))),int(min(S-1,np.ceil(max(a[0],b[0],c[0]))));y0,y1=int(max(0,np.floor(min(a[1],b[1],c[1])))),int(min(S-1,np.ceil(max(a[1],b[1],c[1]))))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                u=((b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x))/ar;v=((c[0]-x)*(a[1]-y)-(c[1]-y)*(a[0]-x))/ar;w=1-u-v
                if u<-1e-4 or v<-1e-4 or w<-1e-4: continue
                z=u*a[2]+v*b[2]+w*c[2]
                if z>Z[y,x]: 
                    Z[y,x]=z
                    for k in range(3): I[y,x,k]=u*C[T[t,0],k]+v*C[T[t,1],k]+w*C[T[t,2],k]
def one(V,T,N,C,yaw,pitch,cen,size,S=640):
    a,b=np.radians(yaw),np.radians(pitch);r=np.array([np.cos(a),0,-np.sin(a)]);fw=np.array([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)]);up=np.cross(fw,r)   # fw: from the goat to the eye, in x, y, f
    q=V-np.array(cen);k=S/size;P=np.stack([S/2-(q@r)*k*-1,S/2-(q@up)*k,(q@fw)],1)
    L=fw*.55+up*.65+r*.45;L/=np.linalg.norm(L);s=np.clip(N@L,0,1)*.75+.16+.10*np.clip(N@up,0,1);c=(np.full((len(V),3),.72) if C is None else C)*s[:,None]
    Z=np.full((S,S),-1e9);I=np.full((S,S,3),.17);_draw(P,T.astype(np.int64),c,Z,I,S);return (np.clip(I,0,1)**(1/1.6)*255).astype(np.uint8)
def look(V,T,N,C,views,out,S=640,cols=3):
    im=[one(V,T,N,C,*v,S=S) for v in views];rows=(len(im)+cols-1)//cols;o=Image.new('RGB',(S*cols,S*rows))
    for i,m in enumerate(im): o.paste(Image.fromarray(m),(i%cols*S,i//cols*S))
    o.save(out,quality=90)
ALL=[(90,4,(0,.45,.05),1.12),(55,8,(0,.45,.08),1.10),(0,3,(0,.45,.1),1.0),(180,5,(0,.45,-.1),1.0),(130,25,(0,.45,0),1.12),(20,-4,(0,.75,.45),.36)]
