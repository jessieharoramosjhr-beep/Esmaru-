from pick import *
def zoomv(yaw,c,s,W,H,name,sel,pitch=0):
    R=view(yaw,pitch);X=(V-np.array(c))@R.T;XY=np.stack([W/2+X[:,0]*s,H/2-X[:,1]*s,-X[:,2]],1)
    t,B,zb=rast(T,XY,W,H);m=t>=0;tt=T[t[m]];nn=(N[tt]*B[m][...,None]).sum(1)@R.T;nn/=np.linalg.norm(nn,axis=1,keepdims=True);l=np.array([-.4,.55,.75]);l/=np.linalg.norm(l)
    im=np.full((H,W,3),.1);im[m]=np.array([.66,.52,.43])*(.3+.7*np.clip(nn@l,0,1))[:,None];im=Image.fromarray((im*255).astype('u1'));d=ImageDraw.Draw(im);vis=np.unique(tt)
    for a in Q:
        if np.isin(a,vis).any(): d.polygon([tuple(XY[i,:2]) for i in a],outline=(60,45,40))
    Nv=N@R.T
    for i in vis:
        x,y=XY[i,:2]
        if 0<x<W and 0<y<H and Nv[i,2]>.1 and sel(V[i]): d.text((x+1,y-5),str(i),fill=(255,255,120))
    im.save(name,quality=92)
if __name__=='__main__':
    zoomv(.75,(.1,7.9,1.55),2100,1000,1000,'../pn.jpg',lambda p:p[0]>-.03)
    zoomv(np.pi/2*-1,(0,7.2,1.1),1300,1100,900,'../pc.jpg',lambda p:p[0]<.12 and p[0]>-.01)
