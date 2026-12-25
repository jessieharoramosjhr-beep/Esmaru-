from fit import *
ref=Image.open('../../mateo/ref/heads.png').convert('RGB'); s=3
def ov(V,yaw,box,x0,yoff,name):
    W,H=(box[2]-box[0])*s,(box[3]-box[1])*s; N=normals(V,T); P=V/K
    c=np.array([0,0,0.]); X=P@view(yaw).T; XY=np.stack([(X[:,0]+x0-box[0])*s,(-X[:,1]+yoff-box[1])*s,-X[:,2]],1)
    # eyeballs
    t,bc,zb=rast(T,XY,W,H);m=t>=0;im=np.full((H,W,3),.1);tt=T[t[m]];nn=(N[tt]*bc[m][...,None]).sum(1)@view(yaw).T;nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    l=np.array([-.4,.55,.75]);l/=np.linalg.norm(l);im[m]=np.array([.66,.52,.43])*(.22+.8*np.clip(nn@l,0,1))[:,None]
    o=Image.fromarray((im*255).clip(0,255).astype('u1')); r=ref.crop(box).resize((W,H),Image.LANCZOS)
    e=np.asarray(o.convert('L')).astype(float); from scipy import ndimage as nd
    ed=np.hypot(nd.sobel(nd.gaussian_filter(e,1.5),0),nd.sobel(nd.gaussian_filter(e,1.5),1))>60
    q=np.asarray(r).copy(); q[ed]=(60,255,120); return [r,o,Image.fromarray(q)]
if __name__=='__main__':
    z=np.load('fit.npz',allow_pickle=True); V=z['V']; off=z['off']
    a=ov(V,0,(110,60,430,560),285.5-3,off[0],'f'); g=ov(V,np.pi/2,(700,60,1070,560),off[2],off[1],'s')
    h=a[0].height; o=Image.new('RGB',(sum(i.width for i in a),2*h)); x=0
    for i in a: o.paste(i,(x,0)); x+=i.width
    x=0
    for i in g: o.paste(i.resize((960,int(960*i.height/i.width))),(x,h)); x+=960
    o=o.crop((0,0,2880,h+1300)); o.resize((o.width*2//3,o.height*2//3),Image.LANCZOS).save(sys.argv[1],quality=90)
