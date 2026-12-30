"""Clay to game: python3 export.py [out folder] [--quick]. Writes horse.bin, horse.json, horse-paint.jpg and horse-coat.jpg (game/characters/animals). Needs numpy, scipy, numba, scikit-image, pillow, xatlas and bpy (pip).
One set of points and triangles serves the riding horse and the cob; only the places differ. How the bytes lie: README.md here. After the goat's export (tools/animals/goat)."""
import sys,os,json,time,numpy as np,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
import shape,clay,parts,tack,coat
from skeleton import *
from fur import paint
Q='--quick' in sys.argv;HERE=os.path.dirname(os.path.abspath(__file__));OUT=next((a for a in sys.argv[1:] if a[0]!='-'),None) or os.path.join(HERE,'../../../game/characters/animals');TMP=os.environ.get('HORSETMP','/tmp');T0=time.time();os.makedirs(OUT,exist_ok=True)
def say(*a): print(*a,round(time.time()-T0,1),flush=True)
norm=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
def decimate(v,t,goal,big=None):
    """fewer triangles. big: the same points with face and feet blown up, so that they keep more of them"""
    import bpy
    u=v if big is None else big
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    m=bpy.data.meshes.new('m');m.from_pydata(u.tolist(),[],t.tolist());o=bpy.data.objects.new('o',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    d=o.modifiers.new('d','DECIMATE');d.ratio=goal/len(t);e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();V=np.array([p.co[:] for p in e.vertices]);F=np.array([p.vertices[:] for p in e.loop_triangles])
    if big is not None: d,i=cKDTree(big).query(V,k=3);w=1/(d+1e-6);w/=w.sum(1,keepdims=True);V=(v[i]*w[:,:,None]).sum(1)
    return V,F
def swell(v,c,r0,r1,k):
    r=np.linalg.norm(v-c,axis=1);q=np.clip(1-(r-r0)/(r1-r0),0,1);q=(q*q*(3-2*q))[:,None];return (v-c)*q*k
MZ=head(.525,-.02,.03)
def blown(v):
    p=v+swell(v,head(.25,-.03),.24,.62,.75)
    p=p+swell(v,EYE,.030,.085,1.6)+swell(v,MZ,.065,.16,.55)
    for f in (.497,-.671): p=p+swell(v,np.array([.126,.05,f]),.085,.20,.40)
    p[v[:,0]<1e-7,0]=0.;return p
# ---------------------------------------------------------------- the right half, in three finenesses
f=os.path.join(TMP,'horse-half%s.npz'%('q' if Q else ''));src=max(os.path.getmtime(os.path.join(HERE,n)) for n in ('shape.py','skeleton.py','clay.py'));A=shape.body();coat._A[0]=A
if os.path.exists(f) and os.path.getmtime(f)>src: d=np.load(f);hv,ht,hn=d['v'],d['t'],d['n']
else: hv,ht,hn=shape.half(.9 if Q else 1.45);np.savez(f,v=hv,t=ht,n=hn)
say('half',len(hv),len(ht))
V,F=decimate(hv,ht,9000,blown(hv));V[V[:,0]<.0004,0]=0.;e_=np.sort(np.r_[F[:,:2],F[:,1:],F[:,[2,0]]],1);q_,c_=np.unique(e_,axis=0,return_counts=True);V[np.unique(q_[c_==1]),0]=0.      # the open edge lies in the middle, or a crack shows along the back
mid=V[:,0]==0;k,i=cKDTree(hv).query(V);Nn=hn[i].copy();Nn[mid,0]=0;Nn=norm(Nn);say('near',len(V),len(F))
# ---------------------------------------------------------------- which bone moves what: the nearest solid's bone, blended over a length that suits the place
nb_=len(BONES);LL,LN=A[1],A[2];R_=[r for r in A[0] if r[3]>0 and r[0]<3]
pr=np.array([[clay.prim(r,p[0],p[1],p[2]) for r in R_] for p in V]);tb=[];ti_=[];o=0
for n in LN: q=[clay.tube(LL[o:o+n],p[0],p[1],p[2]) for p in V];tb.append([a[0] for a in q]);ti_.append([a[1]/(n-1) for a in q]);o+=n
tb=np.array(tb).T;x,y,fz=V.T;pb=np.array([int(r[1]) for r in R_]);hard=pb[pr.argmin(1)];pd=pr.min(1);td=tb.min(1);ti=tb.argmin(1)
spine=np.select([fz<-.385,fz<-.140,fz<.160],[N['pelvis'],N['loin'],N['back']],N['chest']);ax=np.array([REST[N[n]] for n in ('chest','neck1','neck2','neck3','head')])
def along(p):      # how far up the neck
    b=np.zeros(len(p));best=np.full(len(p),9.)
    for j in range(4): a,c=ax[j],ax[j+1];u=c-a;t=np.clip(((p-a)@u)/(u@u),0,1);d=np.linalg.norm((p-(a+u*t[:,None]))*np.array([0,1,1]),axis=1);m=d<best-1e-9;best[m]=d[m];b[m]=j+t[m]
    return b
al=along(V);neck=np.select([al<1.,al<2.,al<3.,al<3.9],[N['chest'],N['neck1'],N['neck2'],N['neck3']],N['head'])
def leg(names,cuts): return np.select([y>c for c in cuts],[N[n+'R'] for n in names[:-1]],N[names[-1]+'R'])
fore=leg(('humerus','radius','cannon','pastern','hoof'),(.90,.462,.205,.088));hindl=np.where(y>.915+(fz+.39)*-.5,N['femurR'],leg(('tibia','metatarsus','hpastern','hhoof'),(.585,.205,.088)))
useT=td<pd+.004;hard=np.where(useT,np.select([ti==0,ti==1,ti==2,ti==3],[spine,fore,hindl,neck],N['head']),hard);low=y<.80;hard=np.where(low&(fz>.1)&(x>.05),fore,np.where(low&(fz<-.2)&(x>.05),hindl,hard));hard=np.where((hard==N['humerusR'])&(y>1.13),N['scapulaR'],hard)
s_=(V-HEAD_O)@HEAD_A;b_=(V-HEAD_O)@HEAD_B;isH=(s_>.02)&(y>1.25)&(fz>.90)&((b_>-.17)|(s_>.12));jawline=np.interp(s_,[.05,.16,.30,.44,.60],[-.150,-.125,-.095,-.056,-.0655]);hard=np.where(isH,np.where((b_<jawline)&(s_>.10),N['jaw'],N['head']),np.where((hard==N['jaw'])|(hard==N['lip']),neck,hard));hard=np.where(isH&(s_>.47)&(b_<jawline),N['lip'],np.where(isH&(s_>.45)&(b_>=jawline),N['nose'],hard))
E_=np.r_[F[:,:2],F[:,1:],F[:,[2,0]]]
def lap():
    I,J,W=[],[],[]
    for a,b,c in ((0,1,2),(1,2,0),(2,0,1)): u=V[F[:,a]]-V[F[:,c]];w=V[F[:,b]]-V[F[:,c]];ct=np.clip((u*w).sum(1)/(np.linalg.norm(np.cross(u,w),axis=1)+1e-9),.05,8)*.5;I+=[F[:,a],F[:,b]];J+=[F[:,b],F[:,a]];W+=[ct,ct]
    W=sp.csr_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J))),(len(V),)*2);ar=np.zeros(len(V));g=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)/6
    for i in range(3): np.add.at(ar,F[:,i],g)
    return sp.diags(np.asarray(W.sum(1)).ravel())-W,ar
K,area=lap();trunk=np.isin(hard,[N[n] for n in ('pelvis','loin','back','chest','belly','scapulaR','femurR','humerusR')])
ll=np.where(trunk,.075,np.where(np.isin(hard,[N['neck1'],N['neck2'],N['neck3']]),.070,np.where(y<.80,.018+.030*np.clip((y-.30)/.5,0,1),.050)));ll=np.where(isH,np.where((s_>.44)&(np.abs(b_-jawline)<.016),.0035,np.where((s_>.24)&(np.abs(b_-jawline)<.03),.014,.034)),ll);ll=np.where(y<.13,.010,ll)
M=sp.diags(area/ll**2);LU=splu((K+M).tocsc());used=np.unique(hard);W=np.zeros((len(V),nb_))
for b in used: W[:,b]=LU.solve(area/ll**2*(hard==b))
W=np.clip(W,0,None);W/=W.sum(1,keepdims=True)
# the upper lid turns about the long axis of the eye: all of its edge, less and less up to the fold
axE,fwE,upE=EYEF;e=V-EYE;u,v,w_=e@fwE,e@upE,e@axE;ed=np.linalg.norm(e,axis=1);an=np.arctan2(v,np.maximum(w_,1e-4));rim=.0142*1.12*np.maximum(0,1-np.abs(u/.0212)**1.75)**(1/1.75);k=(np.clip((v+.0008)/.002,0,1)*np.clip(1-(an-np.arctan2(rim,.0165))/.62,0,1)*(ed<.036)*(w_>0)*np.clip((.0245-np.abs(u))/.004,0,1));k=k*k*(3-2*k);k=k*np.clip((ed-EYER+.0010)/.0012,0,1)
W*=(1-k)[:,None];W[:,N['lidR']]+=k;say('weights',[BONES[b] for b in used],'lid',int((k>.5).sum()))
# ---------------------------------------------------------------- places for the cob: broader, lower, bigger bone
Hm=np.stack([HEAD_A,HEAD_B,np.array([1.,0,0])]);diag=lambda x,y,z: np.diag([x,y,z]);hd=lambda a,b,x: Hm.T@np.diag([a,b,x])@Hm
KS={'pelvis':diag(1.10,1.02,.98),'loin':diag(1.12,1.04,.96),'back':diag(1.12,1.06,.95),'chest':diag(1.10,1.06,.98),'neck1':diag(1.14,1.08,.96),'neck2':diag(1.18,1.06,.95),'neck3':diag(1.16,1.05,.95),'head':hd(.99,1.05,1.07),'jaw':hd(.99,1.05,1.07),'nose':hd(.99,1.05,1.08),'lip':hd(.99,1.05,1.08),'ear':hd(.92,.92,.95),'eartip':hd(.92,.92,.95),'lid':hd(.99,1.0,1.03),
 'scapula':diag(1.08,.97,1.),'humerus':diag(1.10,.92,1.02),'radius':diag(1.14,.90,1.12),'cannon':diag(1.22,.88,1.20),'pastern':diag(1.22,.94,1.12),'hoof':diag(1.17,1.02,1.12),'femur':diag(1.08,.95,1.02),'tibia':diag(1.12,.90,1.06),'metatarsus':diag(1.20,.88,1.18),'hpastern':diag(1.22,.94,1.12),'hhoof':diag(1.17,1.02,1.12),'belly':diag(1.12,1.06,.95)}
def kmat(n): b=n[:-1] if n[:-1] in KS and n[-1] in 'RL' else n;return KS['pelvis'] if b.startswith('tail') else KS[b]
KM=[kmat(n) for n in BONES];KR=np.zeros_like(REST);order=[0]
while len(order)<nb_: order+=[i for i in range(nb_) if i not in order and PARENT[i] in order]
for i in order: p=PARENT[i];KR[i]=REST[i] if p<0 else KR[p]+KM[p]@(REST[i]-REST[p])
def cob(v,w): return sum(w[:,b:b+1]*(KR[b]+(v-REST[b])@KM[b].T) for b in range(nb_) if w[:,b].max()>0)
CV=cob(V,W);lo=CV[:,1].min();CV[:,1]-=lo;KR[:,1]-=lo;CV[mid,0]=0.;cobd=lambda v,w: cob(v,w)
CN=clay.normals(CV,F,mid);DN=clay.normals(V,F,mid);CN=norm(Nn+(CN-DN)*.9);CN[mid,0]=0;CN=norm(CN);say('cob stands',round(float(CV[(fz<.35)&(fz>.2),1].max()),3),'riding horse',round(float(V[(fz<.35)&(fz>.2),1].max()),3))
# ---------------------------------------------------------------- the coat map's plan: the right half spread out flat
import xatlas
def wide(v): return v+swell(v,head(.25,-.03),.26,.70,.95)+swell(v,EYE,.035,.10,.8)+swell(v,MZ,.07,.17,.3)      # the face gets more than twice the picture
at=xatlas.Atlas();wv=wide(V);at.add_mesh(wv.astype(np.float32),F.astype(np.uint32),clay.normals(wv,F,mid).astype(np.float32));co=xatlas.ChartOptions();co.max_cost=7.;co.normal_seam_weight=.2;co.max_iterations=3;po=xatlas.PackOptions();po.resolution=2048;po.padding=8;po.bruteForce=False;at.generate(co,po);vm,F2,uv=at[0]
PX=2048;FOOT=300;BOX={'hollow':(12,PX-FOOT+16,700,262),'back':(728,PX-FOOT+16,700,262)};k_=min(PX/at.width,(PX-FOOT)/at.height);uv=np.array(uv,float)*np.array([at.width,at.height])*k_/PX;inbox=lambda n,a,b: np.stack([(BOX[n][0]+3+a*(BOX[n][2]-6))/PX,(BOX[n][1]+3+b*(BOX[n][3]-6))/PX],1)
say('plan',at.chart_count,'pieces, filled',round(float(at.utilization),2),at.width,at.height,'scale',round(k_,2))
V,Nn,CV,CN,W,hard=(a[vm] for a in (V,Nn,CV,CN,W,hard));F=F2.astype(int);mid=V[:,0]==0
# ---------------------------------------------------------------- put together: skin, ears, eyes, both sides
def open_(V,Nn):
    ao=np.zeros(len(V))
    for d,w in ((.004,.2),(.012,.2),(.03,.2),(.08,.2),(.16,.2)): ao+=w*np.clip(clay.many(*A,V+Nn*d)/d,0,1)
    return np.clip(ao*1.10,.10,1)
MASK=('spare','spare2','spare3','ao','horn','bare','face','eye')
def mk(n,**k): m=np.zeros((n,8));[m.__setitem__((slice(None),MASK.index(a)),b) for a,b in k.items()];return m
gW=lambda *n: sum(W[:,N[m]] for m in n);FL=coat.flow(V,Nn,W);HL=coat.hairlen(V,W);b_=(V-HEAD_O)@HEAD_B;s_=(V-HEAD_O)@HEAD_A
n0=head(.520,-.004,.040);inn=(np.linalg.norm(V-head(.512,-.006,.036),axis=1)<.034)*np.clip((.50-open_(V,Nn))/.2,0,1)          # inside the nostril: dark and wet
e=V-EYE;sock=(np.linalg.norm(e,axis=1)<EYER+.0008)*(e@axE>-.002)*.45
MK=mk(len(V),ao=open_(V,Nn),horn=np.clip((.0865-V[:,1])/.003,0,1)*(np.abs(V[:,2]-np.where(V[:,2]>0,.515,-.65))<.2),face=gW('head','jaw','nose','lip','lidR'),eye=np.maximum(inn*.5,sock))
from scipy.sparse import coo_matrix
_,at_=np.unique(np.round(V*2e5).astype(np.int64),axis=0,return_inverse=True);at_=at_.ravel();nw=at_.max()+1;Fw=at_[F];i_,j_=np.r_[Fw[:,0],Fw[:,1],Fw[:,2]],np.r_[Fw[:,1],Fw[:,2],Fw[:,0]]          # the points of the skin, not those of the plan: at a seam of the plan two of them are one
NB_=coo_matrix((np.ones(len(i_)*2),(np.r_[i_,j_],np.r_[j_,i_])),shape=(nw,nw)).tocsr();NB_.data[:]=1
dg=np.asarray(NB_.sum(1)).ravel()[:,None]+1e-9
def one_(a): b=np.zeros((nw,a.shape[1]));np.add.at(b,at_,a);return b/np.bincount(at_,minlength=nw)[:,None]
def even(d,n=60):          # for the light only: which way the hair lies changes little by little there, or the shine on it ends in a hard line where neck and shoulder meet
    k=.7*(1-.75*one_(np.clip(gW('head','jaw','nose','lip','lidR'),0,1)[:,None]));d=norm(one_(d));m=norm(one_(Nn))
    for _ in range(n): d=d+k*((NB_@d)/dg-d);d=norm(d-m*(d*m).sum(1,keepdims=True))
    return d[at_]
def soft(M,n=26):       # the ridge of the shoulder blade under muscle and skin: no edge there, only a turn of the light
    k=one_((.7*S_(.90,1.02,V[:,1])*S_(1.50,1.42,V[:,1])*S_(.10,.24,V[:,2])*S_(.72,.60,V[:,2])*S_(.05,.10,np.abs(V[:,0])))[:,None]);M0=M;M=norm(one_(M))
    for _ in range(n): M=norm(M+k*((NB_@M)/dg-M))
    return np.where(k[at_]>.01,M[at_],M0)
S_=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
P={'p':[V,CV],'n':[soft(Nn),soft(CN)],'f':even(FL),'uv':uv,'w':W,'m':MK,'h':HL};PART=[(P,[F])];one=lambda b,n: np.eye(nb_)[np.full(n,N[b])]
def strip(r,c,a,b,V_,Nn_):      # a coarser list over the same points
    I=np.unique(np.r_[np.arange(0,r,a),r-1]);J=np.unique(np.r_[np.arange(0,c,b),c-1]);t=[]
    for x,y in zip(I[:-1],I[1:]):
        for q,w in zip(J[:-1],J[1:]): t+=[(x*c+q,x*c+w,y*c+q),(x*c+w,y*c+w,y*c+q)]
    return parts.face(V_,np.array(t),Nn_)
def add(v,n,uvw,w,m,h,fl,lists): PART.append(({'p':[v,cobd(v,w)],'n':[n,n],'f':fl,'uv':uvw,'w':w,'m':m,'h':h},lists))
for q in parts.ear():
    v,t,n,u,back=q;a=np.clip((u[:,0]-.35)/.4,0,1);a=a*a*(3-2*a);h=np.clip(1-u[:,0]/.14,0,1)*.7;we=np.zeros((len(v),nb_));we[:,N['eartipR']]=a;we[:,N['earR']]=(1-a)*(1-h);we[:,N['head']]=(1-a)*h;d=norm(np.tile(np.array([.20,.97,.14]),(len(v),1)))
    add(v,n,inbox('back' if back else 'hollow',u[:,0],u[:,1]),we,mk(len(v),ao=.50+.50*np.clip(u[:,0]*1.6,0,1) if not back else .92,bare=.0 if back else .25+.35*(1-np.abs(u[:,1]*2-1))),np.full(len(v),.005),d,[t,strip(17,13,4,3,v,n),strip(17,13,8,4,v,n) if back else np.zeros((0,3),int)])
v,t,n,u=parts.eye();we=one('head',len(v));add(v,n,u*.4+.5,we,mk(len(v),ao=1.,eye=1.),np.zeros(len(v)),np.tile(HEAD_A,(len(v),1)),[t,strip(18,33,3,3,v,n),np.zeros((0,3),int)])
_,inv=np.unique(vm,return_inverse=True);u_,first=np.unique(vm,return_index=True);V0=V[first];F0=inv[F]
def coarse(goal):          # the coarser lists point at the same points as the near one
    v,t=decimate(V0,F0,goal);k=cKDTree(V).query(v)[1];t=k[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])];g=np.cross(V[t[:,1]]-V[t[:,0]],V[t[:,2]]-V[t[:,0]]);b=(g*Nn[t].sum(1)).sum(1)<0;t[b]=t[b][:,::-1];return t
PART[0][1].extend([coarse(2300),coarse(560)]);say('coarser',[len(x) for x in PART[0][1]])
LR=np.arange(nb_)
for i,n in enumerate(BONES):
    if n[-1] in 'RL' and n[:-1] in [s[0] for s in SIDE]: LR[i]=N[n[:-1]+('L' if n[-1]=='R' else 'R')]
al={k:[] for k in ('f','uv','w','m','h')};PP=[[],[]];NN=[[],[]];IX=[[],[],[]];o=0;X=np.array([-1,1,1.])
for p,ls in PART:
    n=len(p['h']);c=(p['p'][0][:,0]==0)&(p is P);m=np.where(~c)[0];w=np.arange(n);w[m]=n+np.arange(len(m))
    for i in range(2): PP[i]+=[p['p'][i],p['p'][i][m]*X];NN[i]+=[p['n'][i],p['n'][i][m]*X]
    for i in range(3): IX[i]+=[ls[i]+o,w[ls[i]][:,::-1]+o]
    al['f']+=[p['f'],p['f'][m]*X];al['uv']+=[p['uv'],p['uv'][m]];al['w']+=[p['w'],p['w'][m][:,LR]];al['m']+=[p['m'],p['m'][m]];al['h']+=[p['h'],p['h'][m]];o+=n+len(m)
al={k:np.concatenate(v) for k,v in al.items()};PP=[np.concatenate(x) for x in PP];NN=[np.concatenate(x) for x in NN];IX=[np.concatenate(x).astype(int) for x in IX]
def four(w): i4=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,i4,1);w4[w4<.012]=0;w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1);return i4,w8
i4,w8=four(al['w']);say('points',o,'triangles',[len(x) for x in IX]);assert o<65536
g_=lambda *n: sum(W[:,N[m]] for m in n);AT=np.clip(np.stack([g_('head','jaw','nose','lip','lidR'),g_('neck1','neck2','neck3'),g_('humerusR','radiusR','cannonR','pasternR','hoofR'),g_('tibiaR','metatarsusR','hpasternR','hhoofR'),g_('tail1','tail2')],1),0,1)
I_,H_,SK_=paint(V,Nn,F,uv,FL,AT,MK[:,4],BOX,PX,OUT,Q);say('painted')
SC=14000.          # whole numbers of 1/14 mm: they reach to 2.3 m
SHORT=coat.short(PP[0],NN[0],al,IX[0],i4,w8,I_,SC);bW=al['w'][:2*len(V)];LONG=[]
sk=slice(0,len(V)+int((~mid).sum()));Vb,Wb=PP[0][sk],al['w'][sk]
def tocob(p,j,w):      # hair and tack go with the bones as the skin does
    q=np.zeros_like(p);w=w/w.sum(1,keepdims=True)
    for k in range(4): b=j[:,k];q+=w[:,k:k+1]*(KR[b]+np.einsum('nij,nj->ni',np.array(KM)[b],p-REST[b]))
    return q
la=coat.lashes(Vb,Wb,SC)
for k in (0,1):
    v,t0,t1=coat.long(A,Vb,Wb,SC,k);n=len(v);v=np.concatenate([v,la[0]]);t0=np.concatenate([la[1]+n,t0])
    if k:
        for q in ('p','r'): v[q]=np.round(tocob(v[q]/SC,v['j'].astype(int),v['w'].astype(float))*SC)
    LONG.append((v,t0,t1,len(la[1])));say('long hair',len(v),'triangles',len(t0),len(t1));assert len(v)<65536
# ---------------------------------------------------------------- tack: weights from the skin under it, stirrups from their own two bones after the body's
TK,rein=tack.make(A);knot=TK.pop('_knot');tr=cKDTree(Vb);tv=[];ti={};o2=0;TD=np.dtype([('p','<i2',3),('m','u1'),('o','u1'),('n','i1',3),('q','i1'),('j','u1',4),('w','u1',4),('u','u1',2),('s','<u2')])      # 24 bytes: place, made of, how open, out, -, bones, weights, place on the piece, its length (mm)
for nm,ps in TK.items():
    li=[]
    for v,t,mat,u in ps:
        v=np.asarray(v,float);d,i=tr.query(v,k=6);w=1/(d+.01);w/=w.sum(1,keepdims=True);WW=(Wb[i]*w[:,:,None]).sum(1)
        if nm in ('saddle','stirrup','bars','bow1','bow2','gauge'): WW[:]=0;WW[:,N['back']]=.80;WW[:,N['chest']]=.20                          # the tree is stiff
        elif nm in ('bags','blanket'): rs=[N[n] for n in ('pelvis','loin','back','chest')];q=np.zeros_like(WW);q[:,rs]=WW[:,rs]+1e-3;WW=q/q.sum(1,keepdims=True)
        elif nm in ('stand','knife','needle','thread','straw'): WW[:]=0;WW[:,N['back']]=1
        elif nm in ('bridle','halter'): q=np.zeros_like(WW);jw=WW[:,N['jaw']]*(((v-HEAD_O)@HEAD_B)<-.10);q[:,N['head']]=1-jw;q[:,N['jaw']]=jw;WW=q
        g=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);n=np.zeros_like(v);[np.add.at(n,t[:,c],g) for c in range(3)];n=norm(n);out=np.array([(clay.field(*A,*(p+q*.004))-clay.field(*A,*(p-q*.004))) for p,q in zip(v[::7],n[::7])]).mean()
        if nm in ('knife','needle','thread','straw'): out=np.einsum('ij,ij->i',v[t[:,0]],np.cross(v[t[:,1]],v[t[:,2]])).sum()      # held things: which way is out is asked of themselves
        if out<0: n=-n;t=t[:,::-1]
        j,w=four(WW);a=np.zeros(len(v),TD);a['p']=np.round(v*SC);a['m']=mat;a['n']=np.round(n*127);a['j']=j;a['w']=w;a['u']=np.round(u*255);r=int(round(u[:,0].max()*0+1));L_=np.linalg.norm(np.diff(v.reshape(-1,3)[:: max(1,int((u[:,0]==0).sum()))],axis=0),axis=1).sum();a['s']=min(65535,round(L_*1000));a['o']=np.round(np.clip(.35+.65*clay.many(*A,v+n*.02)/.02,.2,1)*255)
        tv.append(a);li.append(t+o2);o2+=len(v)
    ti[nm]=np.concatenate(li)
tv=np.concatenate(tv);tc=tv.copy();tc['p']=np.round(tocob(tv['p']/SC,tv['j'].astype(int),tv['w'].astype(float))*SC);say('tack',len(tv),{k:len(v) for k,v in ti.items()});assert len(tv)<65536
rc,kc=(tocob(q[None],np.array([[N['head']]*4]),np.array([[1.,0,0,0]]))[0] for q in (rein,knot))
# places a hand goes to, on the left skin (the other side is the same with x turned): how high, how far forward, on which bone
HAND={}
for nm,y,z_,b in (('crest',1.62,.72,'neck3'),('neck',1.46,.66,'neck2'),('shoulder',1.22,.42,'chest'),('withers',1.40,.26,'chest'),('girth',.80,.24,'chest'),('flank',1.18,-.10,'back'),('cheek',*(HEAD_O+HEAD_A*.20+HEAD_B*-.09)[1:],'head'),('nose',*(HEAD_O+HEAD_A*.335+HEAD_B*-.01)[1:],'head')):
    d=np.hypot(Vb[:,1]-y,Vb[:,2]-z_);near=np.where((d<max(.03,np.sort(d)[12]))&(Vb[:,0]>=0))[0];q=Vb[near[np.argmax(Vb[near,0])]];HAND[nm]=(b,q,tocob(q[None],np.array([[N[b]]*4]),np.array([[1.,0,0,0]]))[0])
np.savez(os.path.join(TMP,'horse-all.npz'),p=PP,n=NN,i0=IX[0],i1=IX[1],i2=IX[2],uv=al['uv'],m=al['m'],I=I_,H=H_,K=SK_,tp=tv['p']/SC,tn=tv['n']/127.,**{'t_'+k:v for k,v in ti.items()},hp=LONG[0][0]['p']/SC,ha=LONG[0][0]['a'],hb=LONG[0][0]['b'],hd=LONG[0][0]['d']/127.,hn=LONG[0][0]['n']/127.,ht=LONG[0][1],hc=LONG[1][0]['p']/SC,hct=LONG[1][1],hcb=LONG[1][0]['b'],hca=LONG[1][0]['a'],hcd=LONG[1][0]['d']/127.,hcn=LONG[1][0]['n']/127.)
# ---------------------------------------------------------------- write
z=lambda a: a*np.array([1,1,-1.]);s8=lambda a,w=None: np.c_[np.round(np.clip(a,-1,1)*127),np.zeros(len(a)) if w is None else w].astype(np.int8);blob=[];off={}      # the game looks along -z
def put(k,a):
    b=a.tobytes();b+=b'\0'*(-len(b)%4);off[k]=[sum(len(x) for x in blob),a.size];blob.append(b)
dt=np.dtype([('uv','<u2',2),('f','i1',4),('j','u1',4),('w','u1',4),('m','u1',8)]);S_=np.zeros(o,dt);S_['uv']=np.round(np.clip(al['uv'],0,1)*65535);S_['f']=s8(z(al['f']));S_['j']=i4;S_['w']=w8;S_['m']=np.round(np.clip(al['m'],0,1)*255);put('shared',S_)
dk=np.dtype([('p','<i2',4),('n','i1',4)]);KIND=('riding','cob')
def back(a,*names):
    a=a.copy()
    for n in names: a[n][:,2]*=-1
    return a
for k,nm in enumerate(KIND): a=np.zeros(o,dk);a['p'][:,:3]=np.round(z(PP[k])*SC);a['p'][:,3]=np.round(al['h']*SC);a['n']=s8(z(NN[k]));put(nm,a)
for i in range(3): put('i%d'%i,IX[i][:,::-1].astype('<u2'))     # mirrored in z, so the winding turns
put('short',back(SHORT,'p','n','d'));sc_=SHORT.copy();sc_['p']=np.round(tocob(SHORT['p']/SC,SHORT['j'].astype(int),np.c_[SHORT['w'][:,:3],np.zeros(len(SHORT))].astype(float)+1e-9)*SC);put('shortcob',back(sc_,'p','n','d'))
for k,nm in enumerate(KIND): v,t0,t1,nl=LONG[k];put('l'+nm,back(v,'p','n','d','r'));put('l0'+nm,t0[:,::-1].astype('<u2'));put('l1'+nm,t1[:,::-1].astype('<u2'))
put('t'+KIND[0],back(tv,'p','n'));put('t'+KIND[1],back(tc,'p','n'))
for k,v in ti.items(): put('t_'+k,v[:,::-1].astype('<u2'))
open(os.path.join(OUT,'horse.bin'),'wb').write(b''.join(blob));import zlib
rz=lambda r: np.round(z(np.atleast_2d(r)),4).tolist();v_=zlib.crc32(b''.join(blob)+open(os.path.join(OUT,'horse-paint.jpg'),'rb').read())%1000000
seat=[float(p['p'][:,1][(np.abs(p['p'][:,0])<400)&(np.abs(p['p'][:,2]/SC-.05)<.03)&(p['m']==0)].max()/SC) for p in (tv,tc)]
json.dump({'v':v_,'n':o,'scale':1/SC,'bones':BONES,'parent':PARENT,'rest':{'riding':rz(REST),'cob':rz(KR)},'off':off,'lash':LONG[0][3],'eyeat':rz(EYE)[0],'head':[rz(HEAD_O)[0],rz(HEAD_A)[0],rz(HEAD_B)[0]],'tacklow':round(float(tv['p'][np.unique(ti['saddle'])][:,1].min()/SC),4),'rein':{'riding':rz(rein)[0],'cob':rz(rc)[0]},'knot':{'riding':rz(knot)[0],'cob':rz(kc)[0]},'hand':{k:[N[b],*rz(q)[0],*rz(c)[0]] for k,(b,q,c) in HAND.items()},'seat':dict(zip(KIND,np.round(seat,3).tolist())),'eye':{'ax':rz(axE)[0],'fw':rz(fwE)[0],'up':rz(upE)[0]}},open(os.path.join(OUT,'horse.json'),'w'),separators=(',',':'))
say('written',os.path.getsize(os.path.join(OUT,'horse.bin')),'seat',seat)
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));import coarser;coarser.one(os.path.join(OUT,'horse'))      # the lighter bodies again, so that no triangle leaves its piece of the picture (see there)
