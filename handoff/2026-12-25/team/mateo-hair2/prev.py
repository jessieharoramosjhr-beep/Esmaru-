"""prev.py <out.jpg> [slug] [far] [512]: pictures of my hair without the game. views in V env: yaw,pxPerM,dx,dy;..."""
import sys, os, json, subprocess, numpy as np
from PIL import Image
S='/tmp/claude-0/s/205418869059/scratchpad/'; T=S+'team/mateo-hair2/'; out=sys.argv[1]; slug=sys.argv[2] if len(sys.argv)>2 else 'mateo'
z=np.load(S+f'work2/{slug[:-4] if slug.endswith('-cap') else slug}.npz',allow_pickle=True); X,I,UV,N,nh,part=z['P'],z['I'],z['UV'],z['N'],int(z['nh']),z['part']; J=json.load(open(T+os.environ.get('P','p2')+f'/{slug}.json')); L=J['look']
m=np.load(T+os.environ.get('P','p2')+f'/{slug}-mesh.npz'); sh=np.load(T+os.environ.get('P','p2')+f'/{slug}-shade.npy'); shv=np.ones(len(X)); shv[:min(len(sh),len(X))]=sh[:len(X)]
hd=(I<nh).all(1); im=np.asarray(Image.open(S+f'work2/{slug[:-4] if slug.endswith('-cap') else slug}/skin.png').convert('RGB')).astype(float)/255; h,w=im.shape[:2]; col=im[((1-UV[:,1])*h).astype(int).clip(0,h-1),(UV[:,0]*w).astype(int).clip(0,w-1)]**2.2; col[nh:]=[.23,.10,.05]; col*=(.25+.75*shv)[:,None]
sk=np.concatenate([X,N,col],1).astype('f4'); keep=(X[I][:,:,1]>z['skull'][1]-.30).all(1); st=I[keep].astype('i4')
hw=m['HW'] if 'HW' in m else np.zeros_like(m['P']); r=np.random.default_rng(9); num=r.random(m['L'].max()+2)[m['L']]
q=np.zeros(len(m['P']),dtype=[('p','f4',3),('t','f4',3),('n','f4',3),('h','f4',3),('u','f4'),('v','f4'),('oc','f4'),('al','f4'),('num','f4'),('w','f4'),('k','f4')]); q['p']=m['P'];q['t']=m['T'];q['n']=m['N'];q['h']=hw;q['u']=m['UV'][:,0];q['v']=m['UV'][:,1];q['oc']=m['OC'];q['al']=m['A'] if 'A' in m else .5;q['num']=num;q['w']=m['W'];q['k']=np.round(m['K']*85)
tex=np.asarray(Image.open(os.environ.get('TEX',T+'waves.jpg')).convert('RGB')); ix=m['I'].astype('i4').ravel(); C=z['skull'][:3]; K=float(z['skull'][3])
hd=np.zeros(40,'f4'); hd[:6]=[len(q),len(ix),len(sk),st.size,tex.shape[1],tex.shape[0]]; hd[6:9]=L['root'];hd[9:12]=L['tip'];hd[12:15]=L['white'];hd[15]=L['grey'];o=np.array(J['origin'])*[-1,1,-1];hd[16:19]=o+[0,.098,0];hd[19:22]=[J['pic']['turn'],J['pic']['half'],J['pic']['dense']]
bn=T+f's{os.getpid()}.bin'; f=open(bn,'wb'); [f.write(a.tobytes()) for a in (hd,q,ix,sk,st.ravel(),tex)]; f.close()
V=os.environ.get('V','0,2560,0,0;-0.7,2560,0,0;1.57,2400,0,0;3.0,2300,0,0.01'); W=int(os.environ.get('W',620)); H=int(os.environ.get('H',820)); D=os.environ.get('D','1.3'); ims=[]
ps=[]
for i,v in enumerate(V.split(';')):
    y,p,dx,dy,pit=([float(a) for a in v.split(',')]+[0])[:5]; c=C+np.array([np.cos(y),0,-np.sin(y)])*dx+[0,dy-.035,0]; ps.append(subprocess.Popen([T+'prev',bn,T+f'v{os.getpid()}_{i}.ppm',str(W),str(H),str(y),str(p),D,*map(str,c),os.environ.get('NIGHT','0'),str(pit)])); 
    if len(ps)%2==0: ps[-1].wait()
for p in ps: p.wait()
for i in range(len(ps)): n=T+f'v{os.getpid()}_{i}.ppm'; ims.append(np.asarray(Image.open(n)).copy()); os.remove(n)
os.remove(bn); k=int(os.environ.get('C',4)); rows=[np.concatenate(ims[a:a+k]+[np.zeros_like(ims[0])]*(k-len(ims[a:a+k])),1) for a in range(0,len(ims),k)]; Image.fromarray(np.concatenate(rows,0)).save(out,quality=93)
