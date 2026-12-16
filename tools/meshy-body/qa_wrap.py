"""QA for fit_body.py: rebuild the wrapped skin offline exactly as the game does (rest pose, after targets) for a set of
   slider extremes, and write one npz per variation for rendering (tools/meshy-body/render_npz.py)."""
import sys,os,json,base64,numpy as np
sys.argv+=[] 
qa,out=sys.argv[1],sys.argv[2];sex=sys.argv[3]
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
src=open(os.path.join(ROOT,'game/mh-data.js'),encoding='utf8').read();k=src.index('const MHB=')+len('const MHB=')
MHB,_=json.JSONDecoder().raw_decode(src[k:]);b64=lambda s,dt:np.frombuffer(base64.b64decode(s),dtype=dt);n=MHB['n']
def target(name):
  t=MHB['t'][name];i=b64(t[0],'<u2');o=b64(t[1],'<i2' if (t[3] if len(t)>3 else 8)==16 else 'i1').reshape(-1,3);d=np.zeros((n,3));d[i]=o*t[2];return d
Q=np.load(qa);P0,delta,F=Q['P0'],Q['delta'],Q['F']
def vn(P):
  N=np.zeros_like(P);a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];fn=np.cross(b-a,c-a)
  for j in range(3):np.add.at(N,F[:,j],fn)
  if (N*(P-P.mean(0))).sum()<0:N=-N
  return N/np.linalg.norm(N,axis=1)[:,None]
def wrap(P,L='L0'):
  tri,u,v,off,Fl=Q[L+'_tri'],Q[L+'_u'],Q[L+'_v'],Q[L+'_off'],Q[L+'_F'];N=vn(P);a,b,c=F[tri,0],F[tri,1],F[tri,2];w=1-u-v
  S=P[a]*u[:,None]+P[b]*v[:,None]+P[c]*w[:,None];Nn=N[a]*u[:,None]+N[b]*v[:,None]+N[c]*w[:,None];Nn/=np.linalg.norm(Nn,axis=1)[:,None]
  e=P[b]-P[a];T1=e-(e*Nn).sum(1)[:,None]*Nn;T1/=np.linalg.norm(T1,axis=1)[:,None];T2=np.cross(Nn,T1)
  return S+off[:,:1]*Nn+off[:,1:2]*T1+off[:,2:3]*T2,Fl,Q[L+'_flags']
g='female' if sex=='f' else 'male'
V={'base':{},'fat+':{f'uni/{g}-young-averagemuscle-maxweight':1},'thin':{f'uni/{g}-young-averagemuscle-minweight':1},
   'muscle+':{f'uni/{g}-young-maxmuscle-averageweight':1},'bust/chest+':{'breast/maxcup-averagefirmness':1.0} if sex=='f' else {'torso/torso-muscle-pectoral-incr':1},
   'hips+butt+':{'hip/hip-scale-horiz-incr':1,'buttocks/buttocks-volume-incr':1},'belly+':{'stomach/stomach-pregnant-incr':1}}
arrs={};x=0
for i,(name,W) in enumerate(V.items()):
  P=P0+delta
  for t,w in W.items():P=P+target(t)*w
  M,Fl,fl=wrap(P);lin=fl&1;M=M.copy();M[:,0]+=x;x+=6
  skinF=Fl[~(lin[Fl].sum(1)>=2)];linF=Fl[lin[Fl].sum(1)>=2]
  arrs[f'S{i}_V']=M;arrs[f'S{i}_F']=skinF;arrs[f'C{i}_V']=M;arrs[f'C{i}_F']=linF
np.savez(out,**arrs);print('names',list(V))
