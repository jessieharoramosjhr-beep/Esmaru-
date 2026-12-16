"""Fit the game's MakeHuman body (CC0, game/mh-data.js) to a supplied Meshy body, and bind the supplied skin to it.

Why: Jessie supplied two sculpted bodies (a woman and a man, T-pose, no rig, no UVs, a blank mannequin head). The game's
people are built on the MakeHuman body: its targets give every slider (fat, muscle, chest, hips, buttocks, ...), clothes are
lifted off it, the native face welds onto its neck, and the 56-bone rig takes its proportions. Rather than a second body
system, the MakeHuman body is fitted to the sculpt (a new target, `supplied/<key>`), and the sculpt's detailed skin is
wrapped onto the fitted surface. Everything that moves the MakeHuman surface then moves the sculpt with it.

Steps
 1. pose the base MakeHuman body into the sculpt's T-pose: arms rotated about a pivot solved so the rotation itself lifts the
    arm to the sculpt's arm height, then depth and reach matched;
 2. segment-aware non-rigid ICP (forward closest points plus a reverse pull, smoothed displacement), then a Laplacian
    least-squares fit (smooth displacement, every vertex pulled to its closest point on the sculpt);
 3. back to the game's rest pose (arms down) by inverting the blended bone transforms; where a raised arm changes the body
    (the shoulder blend band) and up the neck where the native head welds on, the displacement is filled harmonically;
    a first pass measures how far the sculpt sits behind the MakeHuman body and the fit is re-run with that offset;
 4. the target: per-vertex delta from the base body, and joint deltas through MHB.JN;
 5. the sculpted underwear (her band and briefs, his boxers) found from where the sculpt's creases gather, per sector
    around the body and around each thigh: these become undyed linen in the game (Lengberg Castle finds, docs/BODY-SHAPE.md);
 6. binding of each skin level of detail: closest fitted triangle, barycentric coordinates, offset in the local
    (normal, edge tangent, bitangent) frame, the two strongest of the 11 MakeHuman bones interpolated over the triangle.

Run (a Python 3.11 with bpy 4.4 for export_mesh.py; this one needs numpy<2, scipy, trimesh, rtree):
   python export_mesh.py -- source/characters/woman-base/woman-base.blend /tmp/w
   python fit_body.py --sex f --mesh /tmp/w --key woman1 --out game/characters/woman-base
   (same with --sex m, --key man1, game/characters/man-base for the man)
"""
import argparse,json,base64,os,sys,re
import numpy as np,trimesh,scipy.sparse as sp,scipy.sparse.linalg as sla
from scipy.spatial import cKDTree

ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
ap=argparse.ArgumentParser();ap.add_argument('--sex',required=True,choices=['f','m']);ap.add_argument('--mesh',required=True)
ap.add_argument('--key',required=True);ap.add_argument('--out',required=True);ap.add_argument('--qa',default=None)
ap.add_argument('--forearm',action='store_true',help='measure arm lift on the forearm only (heavy bodies: the flank reaches the upper-arm band)')
A=ap.parse_args()

# ---------------------------------------------------------------- the MakeHuman body, read straight from the game
src=open(os.path.join(ROOT,'game/mh-data.js'),encoding='utf8').read();k=src.index('const MHB=')+len('const MHB=')
MHB,_=json.JSONDecoder().raw_decode(src[k:])
b64=lambda s,dt:np.frombuffer(base64.b64decode(s),dtype=dt)
n=MHB['n'];pos=b64(MHB['pos'],'<f4').reshape(-1,3).astype(np.float64);idx=b64(MHB['idx'],'<u2').reshape(-1,3).astype(np.int64)
bone=b64(MHB['bone'],'u1').astype(int);bone2=b64(MHB['bone2'],'u1').astype(int);bw2=b64(MHB['bw2'],'u1')/255.
hv=b64(MHB['hv'],'<i2');gc=b64(MHB['gc'],'u1')
R0=MHB['ranges']['b0'];F=idx[R0[0]//3:(R0[0]+R0[1])//3]
def target(name):
  t=MHB['t'][name];i=b64(t[0],'<u2');o=b64(t[1],'<i2' if (t[3] if len(t)>3 else 8)==16 else 'i1').reshape(-1,3)
  d=np.zeros((n,3));d[i]=o*t[2];return d
def joints_def(P):
  return {k:(P[v['i']]*np.array(v['w'])[:,None]).sum(0)/sum(v['w'])+np.array(v['o']) for k,v in MHB['JN'].items()}
def joints(W):
  out={k:np.array(v,float) for k,v in MHB['J'].items()}
  for t,w in W.items():
    for kk,d in MHB['JT'].get(t,{}).items():out[kk]+=np.array(d)*w
  return out
def base_weights(sex):
  """what mhbWeights adds for an adult (age 25) of average heritage and middle sliders"""
  g='female' if sex=='f' else 'male';W={}
  for en in ['african','asian','caucasian']:W[f'macro/{en}-{g}-young']=1/3
  if sex=='f':
    W['breast/averagecup-maxfirmness']=.25
    for s in 'lr':W[f'armslegs/{s}-hand-scale-decr']=.175
  else:
    for s in 'lr':W[f'armslegs/{s}-hand-scale-incr']=.25
  return W
def shape(W):
  P=pos.copy()
  for kk,w in W.items():P+=target(kk)*w
  return P
def vnormals(P,F):
  N=np.zeros_like(P);a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];fn=np.cross(b-a,c-a)
  for j in range(3):np.add.at(N,F[:,j],fn)
  if (N*(P-P.mean(0))).sum()<0:N=-N
  return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
def rot(axis,ang):
  axis=np.array(axis,float);axis/=np.linalg.norm(axis);c,s=np.cos(ang),np.sin(ang);x,y,z=axis
  return np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]])
armw=lambda bs:np.isin(bone,bs)*(1-bw2)+np.isin(bone2,bs)*bw2
rows=[];cols=[]
for x,y,z in F:
  for u,w in [(x,y),(y,z),(z,x)]:rows+=[u,w];cols+=[w,u]
ADJ=sp.coo_matrix((np.ones(len(rows)),(rows,cols)),shape=(n,n)).tocsr();ADJ.data[:]=1
DEG=np.array(ADJ.sum(1)).ravel();LAP=(sp.eye(n)-sp.diags(1/DEG)@ADJ).tocsr();LtL=(LAP.T@LAP).tocsr()
LGRAPH=(sp.diags(DEG)-ADJ).tocsr()

W0=base_weights(A.sex);P0=shape(W0);J0d=joints_def(P0)
TOP=joints(W0)['head'][1]+1.515;FOOT=P0[:,1].min();HMH=TOP-FOOT

# ---------------------------------------------------------------- the sculpt, in MakeHuman units and axes
def load(name):
  d=np.load(os.path.join(A.mesh,name+'.npz'));V=d['V'];return np.c_[V[:,0],V[:,2],-V[:,1]],d['F'].astype(np.int64)
Mfull,Ffull=load('full');Mreg,Freg=load('reg')
y0=Mfull[:,1].min();Hm=Mfull[:,1].max()-y0;K=HMH/Hm
def tomh(M,zs):return np.c_[M[:,0]*K,(M[:,1]-y0)*K+FOOT,M[:,2]*K+zs]

def fit(zs):
  Mr=tomh(Mreg,zs);meshy=trimesh.Trimesh(Mr,Freg,process=False);Mn=meshy.vertex_normals;Mfn=meshy.face_normals
  # 1. T-pose: lift and reach of each arm measured on the sculpt
  def bone_mats(lift):
    T=np.tile(np.eye(4),(11,1,1))
    for side,sg,bs,dy in [('L',1,(3,4),lift[0]),('R',-1,(5,6),lift[1])]:
      sh=J0d['sh'+side];v=J0d['wr'+side]-sh;v/=np.linalg.norm(v);tg=np.array([sg,0,0.])
      Rm=rot(np.cross(v,tg),np.arccos(np.clip(v@tg,-1,1)))
      c=np.linalg.lstsq(np.eye(3)-Rm,(np.eye(3)-Rm)@sh+np.array([0,dy,0]),rcond=None)[0];c[2]=sh[2]
      M4=np.eye(4);M4[:3,:3]=Rm;M4[:3,3]=c-Rm@c
      for b in bs:T[b]=M4
    return T
  def vmats(T):w=bw2[:,None,None];return (1-w)*T[bone]+w*T[bone2]
  app=lambda VM,P:np.einsum('nij,nj->ni',VM[:,:3,:3],P)+VM[:,:3,3]
  PT=app(vmats(bone_mats((0,0))),P0);lifts=[];pre=[];sh=abs(J0d['shL'][0])
  for sg,bs in [(1,(3,4)),(-1,(5,6))]:
    lo,hi=2.5,5.0
    if A.forearm:R=np.abs(Mr[:,0]).max();lo,hi=sh+.55*(R-sh),sh+.8*(R-sh)
    a=armw(bs);Ms=Mr[(Mr[:,0]*sg>lo)&(Mr[:,0]*sg<hi)];Xs=PT[(a>.9)&(PT[:,0]*sg>lo)&(PT[:,0]*sg<hi)]
    lifts.append(Ms[:,1].mean()-Xs[:,1].mean());dz=Ms[:,2].mean()-Xs[:,2].mean()
    sx=(np.abs(Mr[:,0]).max()-sh)/(np.abs(PT[a>.9][:,0]).max()-sh);pre.append((dz,sx))
  VM=vmats(bone_mats(lifts));PT=app(VM,P0)
  for sg,bs,(dz,sx) in zip((1,-1),((3,4),(5,6)),pre):
    a=armw(bs);PT[:,2]+=a*dz;PT[:,0]=np.where(a>0,PT[:,0]+a*((PT[:,0]-sg*sh)*(sx-1)),PT[:,0])
  print(' arm lift',np.round(lifts,3),'depth/reach',np.round(pre,3))
  lab=np.zeros(n,int);lab[np.isin(bone,[3,4])]=1;lab[np.isin(bone,[5,6])]=2;lab[np.isin(bone,[7,8])]=3;lab[np.isin(bone,[9,10])]=4
  lab[(gc==6)&(PT[:,0]>0)]=5;lab[(gc==6)&(PT[:,0]<0)]=6
  neck_cut=P0[hv>=0,1].min()  # the native head takes over at the shared neck ring
  keepM=Mr[:,1]<neck_cut;nbr=[ADJ.indices[ADJ.indptr[i]:ADJ.indptr[i+1]] for i in range(n)]
  def smooth(D,it,lam=.6):
    for _ in range(it):D=D*(1-lam)+lam*np.array([D[x].mean(0) for x in nbr])
    return D
  X=PT.copy()
  # 2a. non-rigid ICP
  for it in range(70):
    Xn=vnormals(X,F);dd,nn=cKDTree(X).query(Mr,k=6);ok=np.einsum('nkj,nj->nk',Xn[nn],Mn)>0.3
    mlab=lab[np.where(ok.any(1),nn[np.arange(len(nn)),ok.argmax(1)],nn[:,0])]
    fwd=np.zeros_like(X);fw=np.zeros(n)
    for L in range(7):
      mi=np.where(lab==L)[0];mj=np.where((mlab==L)&keepM)[0]
      if len(mj)<10:continue
      _,kk=cKDTree(Mr[mj]).query(X[mi]);j=mj[kk];good=(Mn[j]*Xn[mi]).sum(1)>0.4
      fwd[mi[good]]+=Mr[j[good]]-X[mi[good]];fw[mi[good]]+=1
      _,k2=cKDTree(X[mi]).query(Mr[mj]);tg=mi[k2];good=(Mn[mj]*Xn[tg]).sum(1)>0.3
      np.add.at(fwd,tg[good],Mr[mj[good]]-X[tg[good]]);np.add.at(fw,tg[good],1)
    D=np.where(fw[:,None]>0,fwd/np.maximum(fw,1)[:,None],0);D[X[:,1]>neck_cut]=0
    X+=smooth(D,int(max(2,60*(1-it/50)**2)))*(0.5 if it<60 else 0.8)
  # 2b. Laplacian least squares
  hand=gc==6
  for it,alpha in enumerate([40,20,10,6,4,3,2,2,1.5,1.5,1.2,1.2]):
    Xn=vnormals(X,F);cp,dist,tri=trimesh.proximity.closest_point(meshy,X)
    w=(((Mfn[tri]*Xn).sum(1)>0.5)&(X[:,1]<neck_cut)).astype(float);C=sp.diags(w);rhs=C@(cp-PT)
    solve=sla.factorized((alpha*LtL+C+sp.diags(np.full(n,1e-4))).tocsc());Dc=X-PT
    X=PT+np.stack([solve(rhs[:,j]+1e-4*Dc[:,j]) for j in range(3)],1)
  _,dd,_=trimesh.proximity.closest_point(meshy,X[(X[:,1]<neck_cut)&~hand])
  stats={'mean_mm':float(dd.mean()*1.6/HMH*1000),'p95_mm':float(np.percentile(dd,95)*1.6/HMH*1000)}
  print(' fit (mm at 1.6 m)',stats)
  # 3. back to rest; harmonic fill over the shoulder band and the neck
  Inv=np.linalg.inv(VM);Xr=np.einsum('nij,nj->ni',Inv[:,:3,:3],X)+Inv[:,:3,3];raw=Xr-P0
  a=np.maximum(armw([3,4]),armw([5,6]))
  dsh=np.minimum(np.linalg.norm(P0-J0d['shL'],axis=1),np.linalg.norm(P0-J0d['shR'],axis=1))
  U=((a>0.01)&(a<0.99))|(dsh<1.35)|(P0[:,1]>neck_cut-0.7);known0=hv>=0;U&=~known0
  val=raw.copy();val[known0]=0;ui=np.where(U)[0];ki=np.where(~U)[0]
  sol=sla.factorized(LGRAPH[ui][:,ui].tocsc());Luk=LGRAPH[ui][:,ki];delta=val.copy()
  for j in range(3):delta[ui,j]=sol(-Luk@val[ki,j])
  torso=(bone==1)&(P0[:,1]>3.5)&(P0[:,1]<4.8)
  return dict(X=X,PT=PT,VM=VM,delta=delta,raw=raw,dz=float(raw[torso,2].mean()),stats=stats,neck_cut=float(neck_cut),Mr=Mr,meshy=meshy)

print('pass 1');r=fit(0.0);zs=-r['dz'];print(' sculpt sits',round(zs,3),'units behind; refitting')
print('pass 2');r=fit(zs);print(' residual torso depth',round(r['dz'],4))
delta=r['delta'];X=r['X'];P1=P0+delta
JA=joints_def(P0);JB=joints_def(P1);JT={kk:[round(float(v),5) for v in JB[kk]-JA[kk]] for kk in JA}

# ---------------------------------------------------------------- 5. the sculpted underwear
Mf=Mfull;mf=trimesh.Trimesh(Mf,Ffull,process=False);adj=mf.face_adjacency;ang=np.degrees(mf.face_adjacency_angles)
crease=mf.triangles_center[adj[ang>12].ravel()]
def sectors(P,cx,cz,m=24):return ((np.arctan2(P[:,2]-cz,P[:,0]-cx)/(2*np.pi)+1)*m).astype(int)%m
def line(P,lo,hi,mode,cx=0.,cz=-.01,m=24):
  s=sectors(P,cx,cz,m);out=np.full(m,np.nan)
  for j in range(m):
    q=P[(s==j)&(P[:,1]>lo)&(P[:,1]<hi)]
    if len(q)<8:continue
    h,e=np.histogram(q[:,1],bins=np.arange(lo,hi+.005,.005));good=np.where(h>=max(4,h.max()*.35))[0]
    if len(good):out[j]=e[good.max() if mode=='top' else good.min()]+.0025
  ii=np.arange(m);ok=~np.isnan(out);out=np.interp(ii,ii[ok],out[ok],period=m)
  return np.array([np.median(np.take(out,range(j-2,j+3),mode='wrap')) for j in range(m)])
UND={'f':dict(band=((.39,.44),(.445,.565)),waist=(.05,.22),leg=(-.22,.2),back_cover=True),
     'm':dict(band=None,waist=(.10,.23),leg=(-.13,-.02),back_cover=False)}[A.sex]
ct=crease[np.abs(crease[:,0])<.24]
wst=line(ct,*UND['waist'],'top')
if UND['band']:bbot=line(ct,*UND['band'][0],'bot');btop=line(ct,*UND['band'][1],'top')
crotch=Mf[(np.abs(Mf[:,0])<.012)];crotch_y=np.sort(crotch[:,1])[np.argmax(np.diff(np.sort(crotch[:,1])))] if len(crotch) else 0
legs={}
for sg in (1,-1):
  ring=Mf[(np.abs(Mf[:,1]+.1)<.01)&(Mf[:,0]*sg>0.01)]
  cx=sg*np.median(np.abs(ring[:,0]));cz=ring[:,2].mean()
  q=crease[(crease[:,0]*sg>0.015)&(crease[:,0]*sg<.26)&(crease[:,1]<UND['leg'][1])&(crease[:,1]>UND['leg'][0])]
  L=line(q,*UND['leg'],'bot',cx=cx,cz=cz)
  if UND['back_cover']:  # braies cover the buttocks: a thong is not of the 1400s
    back=np.array([np.sin((j+.5)/24*2*np.pi)<-.2 for j in range(24)]);L[back]=np.minimum(L[back],-.06)
  legs[sg]=(cx,cz,L)
def under_mask(P):
  th=sectors(P,0,-.01);lin=np.zeros(len(P),bool)
  bri=(P[:,1]<wst[th])&(P[:,1]>-.3)&(np.abs(P[:,0])<.3)
  for sg,(cx,cz,L) in legs.items():
    s=sectors(P,cx,cz);bri&=~((P[:,0]*sg>0)&(P[:,1]<L[s]))
  lin|=bri
  if UND['band']:lin|=(np.abs(P[:,0])<.2)&(P[:,1]>bbot[th])&(P[:,1]<btop[th])
  return lin
print('underwear: waist line',wst.round(3).min(),'-',wst.round(3).max())

# ---------------------------------------------------------------- 6. binding
XN=vnormals(X,F);fitted=trimesh.Trimesh(X,F,process=False)
BW=np.zeros((n,11));np.add.at(BW,(np.arange(n),bone),1-bw2);np.add.at(BW,(np.arange(n),bone2),bw2)
NECK_REL=0.25
# the neck cut is decided at rest (arms down), on the neck column only: in the T-pose the trapezius rides up to the neck ring
P1N=vnormals(P1,F);ring=P1[hv>=0];hv_top=ring[:,1].min();RC=ring[:,[0,2]].mean(0);RH=(ring[:,[0,2]].max(0)-ring[:,[0,2]].min(0))/2
def frame(P,N,tri,u,v):
  a,b,c=F[tri,0],F[tri,1],F[tri,2];w=1-u-v
  S=P[a]*u[:,None]+P[b]*v[:,None]+P[c]*w[:,None];Nn=N[a]*u[:,None]+N[b]*v[:,None]+N[c]*w[:,None];Nn/=np.linalg.norm(Nn,axis=1)[:,None]
  e=P[b]-P[a];T1=e-(e*Nn).sum(1)[:,None]*Nn;T1/=np.linalg.norm(T1,axis=1)[:,None];T2=np.cross(Nn,T1);return S,Nn,T1,T2
def bind(name):
  Ml,Fl=load(name);Ml=tomh(Ml,zs)
  cp,dist,tri=trimesh.proximity.closest_point(fitted,Ml)
  bc=trimesh.triangles.points_to_barycentric(fitted.triangles[tri],cp);bc=np.clip(bc,0,1);bc/=bc.sum(1)[:,None]
  u,v=bc[:,0],bc[:,1];S,Nn,T1,T2=frame(X,XN,tri,u,v);d=Ml-S
  off=np.c_[(d*Nn).sum(1),(d*T1).sum(1),(d*T2).sum(1)]
  wts=BW[F[tri,0]]*u[:,None]+BW[F[tri,1]]*v[:,None]+BW[F[tri,2]]*(1-u-v)[:,None]
  o=np.argsort(-wts,1);b1=o[:,0];b2=o[:,1];w1=wts[np.arange(len(wts)),b1];w2=wts[np.arange(len(wts)),b2]
  ww=w2/np.maximum(w1+w2,1e-9);b2=np.where(ww<.004,b1,b2)
  # linen: nearest full-resolution vertex in the sculpt's own axes
  _,nf=cKDTree(Mf).query(np.c_[Ml[:,0]/K,(Ml[:,1]-FOOT)/K+y0,(Ml[:,2]-zs)/K]);lin=under_mask(Mf)[nf]
  Sr,Nr,T1r,T2r=frame(P1,P1N,tri,u,v)
  # where the arm coming down folds the skin (armpit, trapezius), relax the rest-pose result and store it back as offsets
  Mr_=Sr+off[:,:1]*Nr+off[:,1:2]*T1r+off[:,2:3]*T2r
  def fnorm(P):fn=np.cross(P[Fl[:,1]]-P[Fl[:,0]],P[Fl[:,2]]-P[Fl[:,0]]);return fn/np.maximum(np.linalg.norm(fn,axis=1),1e-12)[:,None]
  dT=(fnorm(Ml)*Nn[Fl].mean(1)).sum(1);dR=(fnorm(Mr_)*Nr[Fl].mean(1)).sum(1);bad=np.abs(dR-dT)>0.25
  nv=len(Ml);A_=sp.coo_matrix((np.ones(6*len(Fl)),(np.r_[Fl[:,0],Fl[:,1],Fl[:,2],Fl[:,1],Fl[:,2],Fl[:,0]],np.r_[Fl[:,1],Fl[:,2],Fl[:,0],Fl[:,0],Fl[:,1],Fl[:,2]])),shape=(nv,nv)).tocsr();A_.data[:]=1
  sel=np.zeros(nv,bool);sel[Fl[bad].ravel()]=True
  for _ in range(2):sel|=(A_@sel.astype(float))>0
  Dg=np.maximum(np.array(A_.sum(1)).ravel(),1)[:,None]
  for it in range(12):  # Taubin smoothing on the selected vertices only (no shrinking)
    for lam in (.5,-.53):Mr_[sel]+=lam*((A_@Mr_)/Dg-Mr_)[sel]
  d2=Mr_-Sr;off=np.where(sel[:,None],np.c_[(d2*Nr).sum(1),(d2*T1r).sum(1),(d2*T2r).sum(1)],off)
  print(f'  folds relaxed: {bad.sum()} faces, {sel.sum()} vertices')
  high=(Sr[:,1]>hv_top-NECK_REL+0.08)&((((Sr[:,[0,2]]-RC)/RH)**2).sum(1)<1.25**2)
  flags=lin.astype(np.uint8)|(high.astype(np.uint8)<<1)
  keepF=~np.all(high[Fl],1);Fl=Fl[keepF]
  print(f' {name}: {len(Ml)} vertices, {len(Fl)} triangles kept, offset |n| mean {np.abs(off[:,0]).mean():.4f} max {np.abs(off).max():.3f}, linen {lin.mean():.3f}')
  return dict(tri=tri,u=u,v=v,off=off,b1=b1,b2=b2,w=ww,flags=flags,F=Fl,M=Ml)
B0=bind('lod0');B1=bind('lod1')

# ---------------------------------------------------------------- export
os.makedirs(A.out,exist_ok=True);OQ=20000.0
def pack(B):
  nv=len(B['tri']);parts=[B['tri'].astype('<u2'),np.round(np.c_[B['u'],B['v']]*65535).astype('<u2').ravel(),
    np.clip(np.round(B['off']*OQ),-32767,32767).astype('<i2').ravel(),np.c_[B['b1'],B['b2']].astype('u1').ravel(),
    np.round(B['w']*255).astype('u1'),B['flags'].astype('u1')]
  if nv%2:parts.append(np.zeros(1,'u1'))
  parts.append(B['F'].astype('<u2').ravel());return b''.join(p.tobytes() for p in parts),nv,len(B['F'])
blob=b'';lods=[]
for B in (B0,B1):
  bb,nv,nt=pack(B);lods.append({'offset':len(blob),'nv':nv,'nt':nt});blob+=bb
nz=np.where(np.abs(delta).max(1)>1e-6)[0];sc=np.abs(delta).max()/32000
meta={'version':1,'key':A.key,'sex':A.sex,'source':os.path.basename(os.path.normpath(A.mesh)),
  'target':{'i':base64.b64encode(nz.astype('<u2').tobytes()).decode(),'o':base64.b64encode(np.round(delta[nz]/sc).astype('<i2').tobytes()).decode(),'s':sc},
  'JT':JT,'neckRel':NECK_REL,'offQ':OQ,'lods':lods,'fit':r['stats'],'zShift':round(zs,4),'scale':K}
open(os.path.join(A.out,'model.json'),'w').write(json.dumps(meta,separators=(',',':')))
open(os.path.join(A.out,'skin.bin'),'wb').write(blob)
print('wrote',A.out,'model.json',len(json.dumps(meta))//1024,'KB, skin.bin',len(blob)//1024,'KB')
if A.qa:
  np.savez(A.qa,P0=P0,delta=delta,F=F,X=X,XN=XN,hv=hv,**{f'L{i}_{k}':v for i,B in enumerate((B0,B1)) for k,v in B.items()})
