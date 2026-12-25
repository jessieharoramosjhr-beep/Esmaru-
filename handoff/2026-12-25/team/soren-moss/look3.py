"""quick look at a person with groom, no browser: python look2.py slug out.jpg yaws size span off [hairdir]"""
import sys, json, base64, os, numpy as np
sys.path.insert(0,'/home/user/Esmaru-/tools/hair')
from drape import *
from PIL import Image
S='/tmp/claude-0/s/205418869059/scratchpad/'
slug,out=sys.argv[1:3]; yaws=[tuple(float(w) for w in (v+':0').split(':')[:2]) for v in sys.argv[3].split(',')]; size=int(sys.argv[4]); span=float(sys.argv[5]); off=float(sys.argv[6]); hd=sys.argv[7] if len(sys.argv)>7 else S+'hair/p2/'
J=json.load(open(f'{S}people2/{slug}.json')); O=np.array([o[:3] for o in J['O']],float); v=np.frombuffer(base64.b64decode(J['v']),'<f4').reshape(-1,16).astype(float); F=np.array([-1.,1,-1])
b0,b2,w2,tag=np.floor(v[:,9]+.02).astype(int),np.round(v[:,10]).astype(int),v[:,11],np.round(v[:,12]).astype(int); mat=tag%32; sec=(w2>.5)&(b2!=b0)&(b2>=0)&(b2<len(O)); bone=np.where(sec,b2,b0).clip(0,len(O)-1)
P=(v[:,:3]+np.where(sec[:,None],v[:,13:16],0)+O[bone])*F; Nn=v[:,3:6]*F; C=v[:,6:9]
cl=np.isin(mat,[1,3,4,15]).reshape(-1,3).all(1); T=P.reshape(-1,3,3)[cl]; Cn=C.reshape(-1,3,3)[cl]; Nb=Nn.reshape(-1,3,3)[cl]
z=np.load(f'{S}work2/{slug}.npz',allow_pickle=True); X,I,UVs,N2,part,nh=z['P'],z['I'],z['UV'],z['N'],z['part'],int(z['nh']); c0=z['skull'][:3]+[0,off,0]; hair_only=os.environ.get('BALD')
r=np.random.default_rng(1)
def sample(A,B,D,attrs,n):
    area=np.linalg.norm(np.cross(B-A,D-A),axis=1); k=r.choice(len(A),n,p=area/area.sum()); u,w=r.random((2,n,1)); f=u+w>1; u,w=np.where(f,1-u,u),np.where(f,1-w,w); return A[k]*(1-u-w)+B[k]*u+D[k]*w,[a[k][:,0]*(1-u-w)+a[k][:,1]*u+a[k][:,2]*w for a in attrs],k
def pic(name,uv): t=np.asarray(Image.open(name).convert('RGB')).astype(float)/255; h,w=t.shape[:2]; return t[((1-uv[:,1])*h).astype(int).clip(0,h-1),(uv[:,0]*w).astype(int).clip(0,w-1)]
px=size/span; sets=[]
near=(np.abs(T-c0)<span*.8).all((1,2)); bp,(bc,bn),_=sample(T[near][:,0],T[near][:,1],T[near][:,2],[Cn[near],Nb[near]],int(1.2e6)); sets.append((bp,unit(bn),np.clip(bc,0,1)))
sh=np.load(hd+f'/{slug}-shade.npy') if os.path.exists(hd+f'/{slug}-shade.npy') and not hair_only else np.ones(nh); shv=np.ones(len(X)); shv[:nh]=sh[:nh]
for head,name,n in ((1,'skin',2.6e6),(0,'body',9e5)):
    k=((I<nh).all(1)==bool(head)); T2=I[k]; q=(np.abs(X[T2]-c0)<span*.8).all((1,2)); T2=T2[q]; p,(uv,nn,sv),_=sample(X[T2[:,0]],X[T2[:,1]],X[T2[:,2]],[UVs[T2],N2[T2],shv[T2][:,:,None]],int(n)); sets.append((p,unit(nn),pic(f'{S}work2/{slug}/{name}.png',uv)*(.35+.65*sv)))
eyes=z['eyes']
for e in eyes:
    d=unit(r.normal(size=(120000,3))); d=d[d[:,2]>.1]; rad=np.hypot(d[:,0],d[:,1])*e[3]; col=np.where((rad<.0021)[:,None],.02,np.where((rad<.0058)[:,None],[.30,.20,.11],[.78,.73,.69])); sets.append((e[:3]+d*e[3],d,col))
if not hair_only:
    h=np.load(f'{hd}/{slug}-mesh.npz'); HP,HI,HN,HT,UV,W,Kd,OC=(h[k] for k in ('P','I','N','T','UV','W','K','OC')); solid=W[HI[:,0]]==0; Ih=HI[solid]; A=HP[Ih]
    hp,(hn,ht,huv,hoc),k=sample(A[:,0],A[:,1],A[:,2],[HN[Ih],HT[Ih],UV[Ih],OC[Ih][:,:,None]],int(4.5e6)); hk=Kd[Ih[:,0]][k]
    tex=np.asarray(Image.open('/home/user/Esmaru-/game/characters/hair/strands.jpg').convert('RGB')).astype(float)/255; tx=tex[(huv[:,1]*1024).astype(int)%1024,(huv[:,0]*1024).astype(int).clip(0,1023)]; ok=tx[:,2]>.5; hp,hn,ht,hk,tx,hoc=(a[ok] for a in (hp,hn,ht,hk,tx,hoc)); hn,ht=unit(hn),unit(ht); look=json.load(open(f'{hd}/{slug}.json'))['look']
    wv=HI[~solid]; e=np.unique(np.sort(np.concatenate([wv[:,[0,1]],wv[:,[1,2]],wv[:,[2,0]]]),1),axis=0); L=np.linalg.norm(HP[e[:,0]]-HP[e[:,1]],axis=1); e=e[L>1e-5]; t=np.linspace(0,1,14)[:,None,None]; wp=(HP[e[:,0]]*(1-t)+HP[e[:,1]]*t).reshape(-1,3); wt=np.broadcast_to(HT[e[:,0]],(14,)+HT[e[:,0]].shape).reshape(-1,3)
rows=[]
for yaw in yaws:
    a=yaw[0]*np.pi/180; pp=yaw[1]*np.pi/180; right=np.array([np.cos(a),0,-np.sin(a)]); fwd=np.array([np.sin(a)*np.cos(pp),np.sin(pp),np.cos(a)*np.cos(pp)]); upv=np.cross(fwd,right); img=np.full((size,size,3),.20); zb=np.full(size*size,-9.); L=unit(right*-.55+UP*.65+fwd*.6); H2=unit(L+fwd)
    def put(p,col,alpha=1.):
        q=p-c0; x=((q@right)*px+size/2).astype(int); y=(size/2-(q@upv)*px).astype(int); d=q@fwd; m=(x>=0)&(x<size)&(y>=0)&(y<size); x,y,d,col=x[m],y[m],d[m],col[m]; i=y*size+x; o=np.argsort(d); i,d,col=i[o],d[o],col[o]; best=np.full(size*size,-1); best[i]=np.arange(len(i)); g=np.flatnonzero(best>=0); b=best[g]; w=d[b]>zb[g]; g,b=g[w],b[w]; zb[g]=d[b]; f=img.reshape(-1,3); f[g]=f[g]*(1-alpha)+col[b]*alpha
    for p,n,c in sets: lam=np.clip(n@L,0,1)*.72+.22+.10*np.clip(n@right,0,1); put(p,np.clip(c*lam[:,None]*1.12,0,1))
    if not hair_only:
        n=np.where((hn@fwd)[:,None]<0,-hn,hn); tl=ht@L; tv=ht@fwd; sp=np.clip(np.sqrt(np.clip(1-tl**2,0,1))*np.sqrt(np.clip(1-tv**2,0,1))-tl*tv,0,1)**26; dif=np.clip(n@L*.6+.4,0,1); root,tip=np.array(look['root'])**.4545,np.array(look['tip'])**.4545; c=root*.4+tip*.6; g=np.clip((look['grey']-tx[:,1])/.10+.5,0,1)[:,None]*(look['grey']>0); c=c*(1-g)+np.array(look['white'])**.4545*g; c=np.where((hk==1)[:,None],np.where((tx[:,1]>.6)[:,None],np.array(look['b'])**.4545,np.array(look['a'])**.4545),c); c=np.where((hk==2)[:,None],np.array(look['cord'])**.4545,c)
        ao=np.clip(hoc[:,0]/.6,0,1)**.5; put(hp,np.clip(c*(.35+.75*dif[:,None])*(.35+.65*ao[:,None])*(.5+.6*tx[:,:1])+(sp*ao*.22)[:,None]*(hk==0)[:,None],0,1)); s=np.clip(1-(wt@L)**2,0,1)**8; put(wp,np.clip(tip*.8+(s*.25)[:,None],0,1),.45)
    rows.append(img)
Image.fromarray((np.concatenate(rows,1)*255).astype('u1')).save(out,quality=92)
