"""skin and hair together without the game: view.py <out.jpg> [yaw,...] [span m] [dy] [px]   (points thrown on every triangle, a depth buffer, simple light)"""
import sys,json,numpy as np
from PIL import Image
S='/tmp/claude-0/s/205418869059/scratchpad/'; slug='gil'; out=sys.argv[1]; yaws=[float(v) for v in (sys.argv[2] if len(sys.argv)>2 else '0,45,90,180').split(',')]; span=float(sys.argv[3]) if len(sys.argv)>3 else .30; dy=float(sys.argv[4]) if len(sys.argv)>4 else 0.; px=int(sys.argv[5]) if len(sys.argv)>5 else 620
r=np.random.default_rng(1); un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
z=np.load(S+f'work2/{slug}.npz',allow_pickle=True); P,N,I,nh,UV,ao=z['P'].astype(float),z['N'].astype(float),z['I'],int(z['nh']),z['UV'],z['ao']
top=P[:nh,1].max(); c0=np.array([0,top-.115+dy,.02]); sk=[np.asarray(Image.open(S+f'work2/{slug}/{n}.png').convert('RGB')).astype(np.float32)/255 for n in ('skin','body')]
near=(np.abs(P[I][:,:,1]-c0[1])<span*.8).all(1)&(np.abs(P[I][:,:,0])<.25).all(1); T=I[near]
def throw(A,n,w=None):
    ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1); ar=ar if w is None else ar*w; k=r.choice(len(A),n,p=ar/ar.sum()); u,v=r.random((2,n,1)); f=u+v>1; u,v=np.where(f,1-u,u),np.where(f,1-v,v); return k,lambda a:a[k][:,0]*(1-u-v)+a[k][:,1]*u+a[k][:,2]*v
k,g=throw(P[T],int(3.0e6*(px/620)**2)); bp,bn,uv,ba=g(P[T]),un(g(N[T])),g(UV[T]),g(ao[T][:,:,None])[:,0]; hd=T[k][:,0]<nh; bc=np.zeros((len(k),3),np.float32)
for s,m in ((0,hd),(1,~hd)): t=sk[s]; h=t.shape[0]; bc[m]=t[((1-uv[m,1])*h).astype(int).clip(0,h-1),(uv[m,0]*h).astype(int).clip(0,h-1)]**2.2
h=np.load(S+f'hair/p2/{slug}-mesh.npz'); HP,HI,HN,HT,HUV,W,Kd,OC,A_=(h[q] for q in ('P','I','N','T','UV','W','K','OC','A')); look=json.load(open(S+f'hair/p2/{slug}.json'))['look']; tex=np.asarray(Image.open('/home/user/Esmaru-/game/characters/hair/strands.jpg').convert('RGB')).astype(np.float32)/255
sol=W[HI].max(1)==0; J=HI[sol]; k,g=throw(HP[J],int(2.4e6*(px/620)**2)); hp,hn,ht,hu,ho,ha=g(HP[J]),un(g(HN[J])),un(g(HT[J])),g(HUV[J]),g(OC[J][:,:,None])[:,0],g(A_[J][:,:,None])[:,0]; tx=tex[(hu[:,1]*1024).astype(int)%1024,(hu[:,0]*1024).astype(int).clip(0,1023)]; ok=tx[:,2]>.45
root,tip,cord=(np.array(look[q]) for q in ('root','tip','cord')); hc=(root+(tip-root)*(.8*ha+.2*tx[:,1])[:,None])*(.45+.75*tx[:,0])[:,None]; hp,hn,ht,ho,hc=(a[ok] for a in (hp,hn,ht,ho,hc))
# single hairs: rows of two points at one place
wj=HI[~sol]; e=np.unique(np.sort(np.concatenate([wj[:,[0,1]],wj[:,[1,2]],wj[:,[0,2]]]),1),axis=0); e=e[np.linalg.norm(HP[e[:,0]]-HP[e[:,1]],axis=1)>1e-6]; e=e[::2]; n=14; t=np.linspace(0,1,n,endpoint=False)[None,:,None]; L=lambda a:(a[e[:,0]][:,None]*(1-t)+a[e[:,1]][:,None]*t).reshape(-1,a.shape[1]); wp,wn,wt,wa,wo=L(HP),un(L(HN)),un(L(HT)),L(A_[:,None])[:,0],L(OC[:,None])[:,0]; wc=np.where(np.repeat(Kd[e[:,0]]>1.5,n)[:,None],cord,(root+(tip-root)*wa[:,None])*1.15)
X=np.concatenate([bp,hp,wp]); Nn=np.concatenate([bn,hn,wn]); Tt=np.concatenate([bn*0,ht,wt]); C=np.concatenate([bc,hc,wc]); Oa=np.concatenate([ba*.6+.4,.25+.75*ho,.35+.65*wo]); H=np.r_[np.zeros(len(bp),bool),np.ones(len(hp)+len(wp),bool)]; ims=[]
for yw in yaws:
    a=np.radians(yw); R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]); Q=(X-c0)@R.T; M=Nn@R.T; Td=Tt@R.T; w,hh=px,int(px*1.3); u=(Q[:,0]/span+.5)*w; v=(.5-Q[:,1]/(span*1.3))*hh; ok=(u>=0)&(u<w)&(v>=0)&(v<hh)&(H|(M[:,2]>-.05)); i=np.where(ok)[0]; o=i[np.argsort(Q[i,2])]; L=un(np.array([-.45,.55,.72])); d=np.clip(M@L,0,1); sl=np.sqrt(np.clip(1-(Td@L)**2,0,1)); s=np.where(H,(.55*sl*np.clip(M@L*.7+.3,0,1)+.28)*1.5,d*.95+.24*(.55+.45*M[:,1])); hv=un(L+[0,0,1]); sp=np.where(H,np.sqrt(np.clip(1-(Td@hv)**2,0,1))**40*.030*np.clip(M@L+.2,0,1),np.clip(M@hv,0,1)**22*.045); col=(C*s[:,None]+sp[:,None])*Oa[:,None]*1.25; im=np.full((hh,w,3),.075); im[v[o].astype(int),u[o].astype(int)]=col[o]; ims.append(im)
Image.fromarray((np.clip(np.concatenate(ims,1),0,1)**(1/2.2)*255).astype('u1')).save(out,quality=93)
