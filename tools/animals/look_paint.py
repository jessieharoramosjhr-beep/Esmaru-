"""A look at the painted hide without the game: after export.py with GOATTMP=<folder>/<animal>, python3 -B tools/animals/look_paint.py <animal> <coat> out.jpg [kind 0-2] [size]; TMPA=<folder> with a slash at the end"""
import sys,os;R=os.path.dirname(os.path.abspath(__file__))+'/';W=sys.argv[1];sys.path[:0]=[R+W,R+'goat']
import numpy as np,numba as nb,fur;from PIL import Image
co,out=sys.argv[2],sys.argv[3];k=int(sys.argv[4]) if len(sys.argv)>4 else 0;S=int(sys.argv[5]) if len(sys.argv)>5 else 700
T=os.environ['TMPA']+W+'/';d=np.load(T+W+'-all.npz');p=np.load(T+W+'-paint.npz');I,H,K=p['I'],p['H'],p['K'];n=I.shape[0]
V,N,uv,F,m=d['p'][k],d['n'][k],d['uv'],d['i0'],d['m'];M0=np.zeros((n,n))
C=fur.colour(co,I,H,K,M0);Ho=fur.colour(co,I,H,K,M0+1);C=np.clip(C,0,1)**2.2;Ho=np.clip(Ho,0,1)**2.2
@nb.njit(fastmath=True)
def draw(P,T,N,U,E,C,Ho,H,L,E_,Z,I,S):
    for t in range(T.shape[0]):
        i,j,k=T[t];a,b,c=P[i],P[j],P[k];ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if ar==0: continue
        x0,x1=int(max(0,min(a[0],b[0],c[0]))),int(min(S-1,max(a[0],b[0],c[0])+1));y0,y1=int(max(0,min(a[1],b[1],c[1]))),int(min(S-1,max(a[1],b[1],c[1])+1))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                u=((b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x))/ar;v=((c[0]-x)*(a[1]-y)-(c[1]-y)*(a[0]-x))/ar;w=1-u-v
                if u<-1e-4 or v<-1e-4 or w<-1e-4: continue
                z=u*a[2]+v*b[2]+w*c[2]
                if z<=Z[y,x]: continue
                Z[y,x]=z;n=u*N[i]+v*N[j]+w*N[k];n/=np.sqrt((n*n).sum())+1e-9;q=u*U[i]+v*U[j]+w*U[k];e=u*E[i]+v*E[j]+w*E[k];s=C.shape[0];X=min(s-1,max(0,int(q[0]*s)));Y=min(s-1,max(0,int(q[1]*s)))
                g=max(0.,(n*L).sum());h=L+E_;h/=np.sqrt((h*h).sum());sp=max(0.,(n*h).sum())**14*.10
                for r in range(3):
                    c_=C[Y,X,r]*(1-e[4])+Ho[Y,X,r]*e[4]
                    if e[7]>.9: c_=.012;
                    I[y,x,r]=c_*(g*1.7+.55+.35*n[1])*(.35+.65*e[3])*(.75+.5*H[Y,X])+sp*(.5+H[Y,X])
VW=[(90,3,(0,.62,.10),1.45),(48,8,(0,.62,.14),1.35),(8,4,(0,.82,.5),.50),(35,2,(0,.82,.55),.42),(140,25,(0,.60,-.05),1.3),(90,0,(0,.82,.54),.40)]
if W=='goat': VW=[(90,3,(0,.42,.05),1.2),(48,8,(0,.44,.1),1.1),(8,4,(0,.75,.45),.5),(35,2,(0,.75,.45),.36),(140,30,(0,.45,0),1.1),(90,0,(0,.72,.5),.36)]
im=[]
for yaw,pit,cen,size in VW:
    a,b=np.radians(yaw),np.radians(pit);r=np.array([np.cos(a),0,-np.sin(a)]);fw=np.array([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)]);up=np.cross(fw,r);q=V-np.array(cen);kk=S/size;P=np.stack([S/2+(q@r)*kk,S/2-(q@up)*kk,q@fw],1);L=fw*.45+up*.75+r*.45;L/=np.linalg.norm(L)
    Z=np.full((S,S),-1e9);J=np.full((S,S,3),.22);draw(P.astype(float),F.astype(np.int64),N.astype(float),uv.astype(float),m.astype(float),C,Ho,H.astype(float),L,fw,Z,J,S);im.append((np.clip(J*2.0/(1+J),0,1)**(1/2.2)*255).astype(np.uint8))
o=Image.new('RGB',(S*3,S*2))
for i,a in enumerate(im): o.paste(Image.fromarray(a),(i%3*S,i//3*S))
o.save(out,quality=88)
