from rend import *
S='/tmp/claude-0/s/205418869059/scratchpad/'; z=np.load(S+'work2/mateo.npz',allow_pickle=True);P,I,N,UV,nh=z['P'],z['I'],z['N'],z['UV'],int(z['nh']); tex=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)/255; tex=np.where(tex.sum(2,keepdims=True)<.02,.6,tex)
from scipy.ndimage import map_coordinates as mc
def shot(yaw,c,s,W,H):
    R=view(yaw);X=(P-np.array(c))@R.T;XY=np.stack([W/2+X[:,0]*s,H/2-X[:,1]*s,-X[:,2]],1); J=I[(I>=nh).all(1)]; t,B,zb=rast(J,XY,W,H);m=t>=0;tt=J[t[m]];uv=(UV[tt]*B[m][...,None]).sum(1);n=(N[tt]*B[m][...,None]).sum(1)@R.T;n/=np.linalg.norm(n,axis=1,keepdims=True); h=tex.shape[0]; c_=np.stack([mc(tex[...,k],[(1-uv[:,1])*h-.5,uv[:,0]*h-.5],order=1,mode='nearest') for k in range(3)],1); l=np.array([-.4,.5,.77]); im=np.full((H,W,3),.1); im[m]=c_*(.45+.65*np.clip(n@l,0,1))[:,None]; return Image.fromarray((im.clip(0,1)*255).astype('u1'))
if __name__=='__main__': sheet([shot(0,(0,1.22,0),1500,760,800),shot(np.pi,(0,1.22,0),1500,760,800)],2).save(sys.argv[2],quality=92)
