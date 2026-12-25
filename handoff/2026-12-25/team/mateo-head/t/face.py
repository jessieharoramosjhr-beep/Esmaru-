# the painted head without the game: face.py <npz> <skin.png> <out.jpg> [weights as name=value ...]. Front, three quarter, side, the sheet's front beside; soft light from above left
from rend import *
from scipy.ndimage import map_coordinates as mc, gaussian_filter as GF
S='/tmp/claude-0/s/205418869059/scratchpad/'
def load(npz,w):
    z=np.load(npz,allow_pickle=True); P=z['P'].copy(); nh=int(z['nh']); F=z['F'].reshape(len(P),6,3); nm=[str(q) for q in z['names']]
    for k,v in w.items(): P=P+F[:,nm.index(k)]*v
    return z,P,nm
def normals_(P,I): 
    n=np.zeros_like(P); f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); [np.add.at(n,I[:,k],f) for k in range(3)]; q=np.round(P/2e-5).astype(np.int64); _,inv=np.unique(q,axis=0,return_inverse=True); inv=inv.ravel(); m=np.zeros((inv.max()+1,3)); np.add.at(m,inv,n); n=m[inv]; return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def shot(z,P,tex,yaw,c,s,W,H,eyes=True,iris=((.020,.060,.120),(.085,.200,.330))):
    I=z['I']; UV=z['UV']; nh=int(z['nh']); N=normals_(P,I); ao=z['ao']; I=I[(I<nh).all(1)]; R=view(yaw); X=(P-np.array(c))@R.T; XY=np.stack([W/2+X[:,0]*s,H/2-X[:,1]*s,-X[:,2]],1); t,B,zb=rast(I,XY,W,H); m=t>=0; tt=I[t[m]]; b=B[m][...,None]; uv=(UV[tt]*b).sum(1); n=(N[tt]*b).sum(1)@R.T; n/=np.linalg.norm(n,axis=1,keepdims=True); a=(ao[tt]*b[...,0]).sum(1); h=tex.shape[0]
    col=np.stack([mc(tex[...,k],[(1-uv[:,1])*h-.5,uv[:,0]*h-.5],order=1,mode='nearest') for k in range(3)],1); im=np.full((H,W,3),.012); L=lambda l:np.array(l)/np.linalg.norm(l); key,fill=L([-.45,.55,.72]),L([.7,.1,.6]); lin=np.where(col<=.04045,col/12.92,((col+.055)/1.055)**2.4)
    d=np.clip((n@key+.12)/1.12,0,1)*.95+.18*np.clip(n@fill,0,1)+(.20+.14*n[:,1])*np.clip(a,0,1); hv=L([key[0],key[1],key[2]+1]); sp=.10*np.clip(n@hv,0,1)**22; im[m]=lin*d[:,None]*1.05+sp[:,None]*np.clip(a,0,1)[:,None]*.5
    if eyes:   # the balls: white, iris, pupil, the lid's shadow
        for e in z['eyes']:
            ec=(e[:3]-np.array(c))@R.T; r=e[3]; cx,cy=W/2+ec[0]*s,H/2-ec[1]*s; Y,X_=np.mgrid[0:H,0:W]; u,v=(X_+.5-cx)/s,(cy-Y-.5)/s; q=r*r-u*u-v*v; k=q>0; zz=np.where(k,ec[2]+np.sqrt(np.maximum(q,0)),-9); zb2=np.where(m,-0,-9.); vis=k&(~m|(zz>zbuf_front(XY,zb,m)))
            nn=np.stack([u,v,np.sqrt(np.maximum(q,0))],-1)/r; loc=nn@R; ang=np.degrees(np.arccos(np.clip(loc[...,2],-1,1))); w=np.tile(np.array([.55,.50,.46]),(H,W,1)); ir=(ang<28); t_=np.clip((ang-9)/19,0,1)[...,None]; ic=np.array(iris[1])*(1-t_)+np.array(iris[0])*t_; w=np.where(ir[...,None],ic,w); w=np.where((ang<9.5)[...,None],.004,w); w=np.where((np.abs(ang-28)<1.6)[...,None],w*.4,w); sh=np.clip((nn@key+.2)/1.2,0,1)*.9+.2; lid=np.clip(1-np.maximum(loc[...,1]*r-.0025,0)/.0035,.35,1); w=w*(sh*lid)[...,None]; gl=np.clip(nn@hv,0,1)**700; w+=gl[...,None]*.9; im[vis]=w[vis]
    im=np.where(im<=.0031308,im*12.92,1.055*np.clip(im,1e-6,None)**(1/2.4)-.055); return Image.fromarray((im.clip(0,1)*255).astype('u1'))
def zbuf_front(XY,zb,m): return np.where(m,-zb,-9.)
if __name__=='__main__':
    w={a.split('=')[0]:float(a.split('=')[1]) for a in sys.argv[4:]}; z,P,nm=load(sys.argv[1],w); print(nm); tex=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)/255; e=z['eyes'][:,:3].mean(0); c=(0,e[1]-.018,.03); s=3600; W,H=800,1000
    ims=[shot(z,P,tex,y,c,s,W,H) for y in (0,.7,np.pi/2)]; o=sheet(ims,3); o.save(sys.argv[3],quality=92)
