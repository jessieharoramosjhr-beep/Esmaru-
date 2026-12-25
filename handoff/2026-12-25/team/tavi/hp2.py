"""prev.py <out.jpg> [slug] [far] [512]: pictures of my hair without the game. views in V env: yaw,pxPerM,dx,dy;..."""
import sys, os, json, subprocess, numpy as np
from PIL import Image
S='/tmp/claude-0/s/205418869059/scratchpad/'; T=S+'team/tavi/'; out=sys.argv[1]; slug=sys.argv[2] if len(sys.argv)>2 else 'tavi'
W_=S+(f'team/{slug}/w' if slug in ('hesa','tavi') and os.path.exists(S+f'team/{slug}/w/{slug}/skin.png') and not os.environ.get('OFF') else 'work2'); SK=W_+f'/{slug}/skin.png'; z=np.load(W_+f'/{slug}.npz',allow_pickle=True); X,I,UV,N,nh,part=z['P'],z['I'],z['UV'],z['N'],int(z['nh']),z['part']; J=json.load(open(T+os.environ.get('P','p2')+f'/{slug}.json')); L=J['look']
m=np.load(T+os.environ.get('P','p2')+f'/{slug}-mesh.npz'); sh=np.load(T+os.environ.get('P','p2')+f'/{slug}-shade.npy'); shv=np.ones(len(X)); shv[:min(len(sh),len(X))]=sh[:len(X)]
hd=(I<nh).all(1); im=np.asarray(Image.open(SK).convert('RGB')).astype(float)/255; h,w=im.shape[:2];  col=im[((1-UV[:,1])*h).astype(int).clip(0,h-1),(UV[:,0]*w).astype(int).clip(0,w-1)]**2.2; col[nh:]=[.20,.085,.040]; col*=(.25+.75*shv)[:,None]
keep=(X[I][:,:,1]>z['skull'][1]-.30).all(1); st=I[keep]
def fine(X,N,UV,sh,T,n=2):
    """the face's own triangles cut small, so the picture of the skin shows"""
    for _ in range(n):
        E=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); U,inv=np.unique(E,axis=0,return_inverse=True); inv=inv.ravel(); k=len(T); m0=len(X); X,N,UV,sh=[np.concatenate([q,(q[U[:,0]]+q[U[:,1]])/2]) for q in (X,N,UV,sh)]; a,b,c=m0+inv[:k],m0+inv[k:2*k],m0+inv[2*k:]; T=np.concatenate([np.stack(q,1) for q in ((T[:,0],a,c),(a,T[:,1],b),(c,b,T[:,2]),(a,b,c))])
    return X,N,UV,sh,T
faceT=st[(st<nh).all(1)&(X[st][:,:,2].max(1)>z['skull'][2]-.02)]; rest=st[~((st<nh).all(1)&(X[st][:,:,2].max(1)>z['skull'][2]-.02))]; X2,N2,UV2,sh2,T2=fine(X,N,UV,shv,faceT,3)
bm=np.asarray(Image.open(SK.replace('skin.png','skin-n.png')).convert('RGB')).astype(float)/255
def samp(im,uv): h,w=im.shape[:2]; return im[((1-uv[:,1])*h).astype(int).clip(0,h-1),(uv[:,0]*w).astype(int).clip(0,w-1)]
c2=samp(im,UV2)**2.2*(.25+.75*sh2)[:,None]; tone=np.median(samp(im,UV[:nh])**2.2,0); base=np.array(eval(os.environ.get('BODY','None')) or [.105,.041,.018]); col[nh:]=base*(.25+.75*shv[nh:])[:,None]; c2[nh:len(X)]=col[nh:]
sk=[np.concatenate([X2,N2,c2],1)]; st=[rest,T2]; off=len(X2)
for e in z['eyes']:
    g=48; th,ph=np.meshgrid(np.linspace(0,np.pi*.75,g),np.linspace(0,2*np.pi,2*g)); d=np.stack([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)],-1).reshape(-1,3); a=th.ravel(); c=np.where(a[:,None]<.155,[.002,.002,.002],np.where(a[:,None]<.36,[.030,.014,.007],[.40,.34,.29])); c=c*np.clip(1.0-.75*np.clip(d[:,1:2]*3.2-.35,0,1),.2,1); i=np.arange(2*g-1)[:,None]*g+np.arange(g-1)[None]; i=i.ravel(); sk.append(np.concatenate([e[:3]+d*e[3]*.985,d,c],1)); st.append(np.concatenate([np.stack([i,i+g,i+1],1),np.stack([i+1,i+g,i+g+1],1)])+off); off+=len(d)
sk=np.concatenate(sk).astype('f4'); st=np.concatenate(st).astype('i4')
hw=m['HW'] if 'HW' in m else np.zeros_like(m['P']); r=np.random.default_rng(9); num=r.random(m['L'].max()+2)[m['L']]
q=np.zeros(len(m['P']),dtype=[('p','f4',3),('t','f4',3),('n','f4',3),('h','f4',3),('u','f4'),('v','f4'),('oc','f4'),('al','f4'),('num','f4'),('w','f4'),('k','f4')]); q['p']=m['P'];q['t']=m['T'];q['n']=m['N'];q['h']=hw;q['u']=m['UV'][:,0];q['v']=np.where(m['UV'][:,1]>=1,m['UV'][:,1]-.0005,m['UV'][:,1]);q['oc']=m['OC'];q['al']=m['A'] if 'A' in m else .5;q['num']=num;q['w']=m['W'];q['k']=np.round(m['K']*85)*0
tex=np.asarray(Image.open(os.environ.get('TEX',T+'strands2.png')).convert('RGB')); ix=m['I'].astype('i4').ravel(); C=z['skull'][:3]; K=float(z['skull'][3])
hd=np.zeros(40,'f4'); hd[:6]=[len(q),len(ix),len(sk),st.size,tex.shape[1],tex.shape[0]]; hd[6:9]=L['root'];hd[9:12]=L['tip'];hd[12:15]=L.get('white',[.5,.5,.5]);hd[15]=L.get('grey',0);o=np.array(J['origin'])*[-1,1,-1];hd[16:19]=o+[0,.098,0];hd[19:22]=[0,.5,1]
bn=T+f's{os.getpid()}.bin'; f=open(bn,'wb'); [f.write(a.tobytes()) for a in (hd,q,ix,sk,st.ravel(),tex)]; f.close()
V=os.environ.get('V','0,2560,0,0;-0.7,2560,0,0;1.57,2400,0,0;3.0,2300,0,0.01'); W=int(os.environ.get('W',620)); H=int(os.environ.get('H',820)); D=os.environ.get('D','1.3'); ims=[]
ps=[]
for i,v in enumerate(V.split(';')):
    y,p,dx,dy,pit=([float(a) for a in v.split(',')]+[0])[:5]; c=C+np.array([np.cos(y),0,-np.sin(y)])*dx+[0,dy-.035,0]; ps.append(subprocess.Popen([T+'prev',bn,T+f'v{os.getpid()}_{i}.ppm',str(W),str(H),str(y),str(p),D,*map(str,c),os.environ.get('NIGHT','0'),str(pit)])); 
    if len(ps)%2==0: ps[-1].wait()
for p in ps: p.wait()
for i in range(len(ps)): n=T+f'v{os.getpid()}_{i}.ppm'; ims.append(np.asarray(Image.open(n)).copy()); os.remove(n)
os.remove(bn); k=int(os.environ.get('C',4)); rows=[np.concatenate(ims[a:a+k]+[np.zeros_like(ims[0])]*(k-len(ims[a:a+k])),1) for a in range(0,len(ims),k)]; Image.fromarray(np.concatenate(rows,0)).save(out,quality=93)
