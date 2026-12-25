# a rough picture without a browser: skin and hair of one head.   soft.py <slug> <out.jpg> <yaw degrees ...>
import numpy as np, sys, json
from PIL import Image, ImageDraw
S='/tmp/claude-0/s/205418869059/scratchpad/'; s=sys.argv[1]; yaws=[float(a) for a in sys.argv[3:]]
p=np.load(S+f'work2/{s}.npz',allow_pickle=True); nh=int(p['nh']); skin=np.asarray(Image.open(S+f'work2/{s}/skin.png').convert('RGB')).astype('f4')/255; skin=skin**2.2; body=np.asarray(Image.open(S+f'work2/{s}/body.png').convert('RGB')).astype('f4')/255; body=body**2.2
z=np.load(S+f'hair/p2/{s}-mesh.npz'); J=json.load(open(S+f'hair/p2/{s}.json'))['look']; st=np.asarray(Image.open('/home/user/Esmaru-/game/characters/hair/strands.jpg').convert('RGB')).astype('f4')/255
F=np.array([-1,1,-1.]) if abs(z['P'][:,2].min())>abs(p['P'][p['P'][:,1]>1.5][:,2].min())+.02 else np.array([1,1,1.])
print('hair z',z['P'][z['P'][:,1]>1.5][:,2].min(),z['P'][z['P'][:,1]>1.5][:,2].max(),'skin z',p['P'][p['P'][:,1]>1.55][:,2].min(),p['P'][p['P'][:,1]>1.55][:,2].max())
flip=json.loads('[1,1,-1]') if np.sign(z['P'][z['P'][:,1]>1.5][:,2].max()-.10)!=1 else [1,1,1]
root,tip,white=[np.array(J.get(k,[.34,.33,.31])) for k in ('root','tip','white')]; grey=J.get('grey',0)
W=700;H=760; sc=2900.; cy=1.645
sm=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
outs=[]
for yw in yaws:
    y=np.radians(yw); R=np.array([[np.cos(y),0,-np.sin(y)],[0,1,0],[np.sin(y),0,np.cos(y)]]); Ld=np.array([.35,.55,.75]); Ld/=np.linalg.norm(Ld)
    im=np.full((H,W,3),.02,'f4'); Z=np.full((H,W),-9.,'f4')
    def draw(P,N,I,shade,test=None):
        Q=(P)@R.T; NN=N@R.T; X=W/2+Q[:,0]*sc; Y=H/2-(Q[:,1]-cy)*sc; D=Q[:,2]
        T=X[I]; U=Y[I]; ok=(T.max(1)>0)&(T.min(1)<W)&(U.max(1)>0)&(U.min(1)<H)&(D[I].max(1)>-.12)
        for t in np.where(ok)[0]:
            i=I[t]; x,yy=T[t],U[t]; a,b,c,d=int(max(x.min(),0)),int(min(x.max()+1,W-1)),int(max(yy.min(),0)),int(min(yy.max()+1,H-1))
            if b<a or d<c: continue
            dn=(x[1]-x[0])*(yy[2]-yy[0])-(x[2]-x[0])*(yy[1]-yy[0])
            if abs(dn)<1e-6: continue
            g,h=np.meshgrid(np.arange(a,b+1),np.arange(c,d+1)); u=((g-x[0])*(yy[2]-yy[0])-(x[2]-x[0])*(h-yy[0]))/dn; v=((x[1]-x[0])*(h-yy[0])-(g-x[0])*(yy[1]-yy[0]))/dn
            k=(u>=-1e-3)&(v>=-1e-3)&(u+v<=1.001); 
            if not k.any(): continue
            g,h,u,v=g[k],h[k],u[k],v[k]; w=np.stack([1-u-v,u,v],1); zz=w@D[i]; k=zz>Z[h,g]; g,h,w,zz=g[k],h[k],w[k],zz[k]
            if not len(g): continue
            col,al=shade(i,w,NN); k=al>.5; im[h[k],g[k]]=col[k]; Z[h[k],g[k]]=zz[k]
    P,N,I,UV,part=p['P'],p['N'],p['I'],p['UV'],p['part']; ao=p['ao']
    def sk(i,w,NN):
        tex=skin if i.max()<nh else body; k=tex.shape[0]; uv=w@UV[i]; c=tex[((1-uv[:,1])*k).astype(int).clip(0,k-1),(uv[:,0]*k).astype(int).clip(0,k-1)]; n=w@NN[i]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; l=np.clip(n@Ld*.8+.25,.05,2); return c*(l*(.4+.6*(w@ao[i])))[:,None]*1.3,np.ones(len(w))
    use=(P[I][:,:,1].max(1)>1.50); draw(P,N,I[use],sk)
    hp,hn,hi=z['P']*flip,z['N']*flip,z['I']; UV2,K,A,OC=z['UV'],z['K'],z['A'],z['OC']; wire=z['W']>0
    k=wire[hi].any(1)
    def hr(i,w,NN):
        uv=w@UV2[i]; t=st[(uv[:,1]*1023).astype(int).clip(0,1023),(uv[:,0]*1023).astype(int).clip(0,1023)]; a=w@A[i]; o=w@OC[i]; n=w@NN[i]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; n*=np.sign(n[:,2:3]+1e-9); l=np.clip(n@Ld*.7+.35,.05,2)
        if K[i[0]]!=0: c=np.tile([[.10,.07,.04]],(len(w),1))
        else: c=(root+(tip-root)*(sm(0,1,a)*.8+.2*t[:,1])[:,None]); g=sm(-.05,.05,min(grey,1.)-t[:,1]) if grey else np.zeros(len(w)); c=c*(1-g[:,None])+white*g[:,None]; c=c*(.35+.9*t[:,0:1])
        return c*(l*(.35+.65*sm(0,.75,o)))[:,None]*1.7,t[:,2] if K[i[0]]==0 else np.ones(len(w))
    draw(hp,hn,hi[~k],hr)
    # single hairs as lines
    Q=hp@R.T; X=W/2+Q[:,0]*sc; Y=H/2-(Q[:,1]-cy)*sc; e=hi[k]; big=Image.fromarray((np.clip(im,0,1)**(1/2.2)*255).astype('u1')); dr=ImageDraw.Draw(big,'RGBA'); cw=(np.clip((white if grey else tip)*1.1,0,1)**(1/2.2)*255).astype(int)
    for i in e[::2]:
        q=i[np.argsort(z['A'][i])]; a,b=q[0],q[-1]; xa,ya=int(X[a]),int(Y[a])
        if 0<=xa<W and 0<=ya<H and Q[a,2]>Z[ya,xa]-.002: dr.line([X[a],Y[a],X[b],Y[b]],fill=(*cw,150))
    outs.append(np.asarray(big))
Image.fromarray(np.concatenate(outs,1)).save(sys.argv[2],quality=92)
