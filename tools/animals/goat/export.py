"""Clay to game: python3 export.py [out folder] [--quick]. Writes goat.bin, goat.json, goat-paint.jpg and goat-coat.jpg (game/characters/animals). ../bull/export.py makes the bull with the same lines.
One set of points and triangles serves doe, buck and kid; only the places differ. Bytes: see README.md here."""
import sys,os,json,time,numpy as np,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
import shape,parts
from skeleton import *
from coat import masks,flow,hairlen,cards
from fur import paint
Q='--quick' in sys.argv;OUT=next((a for a in sys.argv[1:] if a[0]!='-'),None) or os.path.join(os.path.dirname(__file__),'../../../game/characters/animals');TMP=os.environ.get('GOATTMP','/tmp');T0=time.time()
def say(*a): print(*a,round(time.time()-T0,1),flush=True)
def decimate(v,t,goal,big=None):
    """fewer triangles. big: the same points with face and feet blown up, so that they keep more of them"""
    import bpy
    u=v if big is None else big
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    m=bpy.data.meshes.new('m');m.from_pydata(u.tolist(),[],t.tolist());o=bpy.data.objects.new('o',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    d=o.modifiers.new('d','DECIMATE');d.ratio=goal/len(t);e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();V=np.array([p.co[:] for p in e.vertices]);F=np.array([p.vertices[:] for p in e.loop_triangles])
    if big is not None:
        d,i=cKDTree(big).query(V,k=3);w=1/(d+1e-6);w/=w.sum(1,keepdims=True);V=(v[i]*w[:,:,None]).sum(1)
    return V,F
LEGY=getattr(sys.modules['skeleton'],'LEGY',.36);NEARF=getattr(sys.modules['skeleton'],'NEARF',6000);FXS=FX if isinstance(FX,tuple) else (FX,FX)      # below this the bones of a leg give way over a short length; how many triangles half the near body has; how far apart the fore and the hind feet stand
SECOND=getattr(sys.modules['skeleton'],'SECOND',None);YOUNG=getattr(sys.modules['skeleton'],'YOUNG',None)      # the other bodies, bone by bone out of the first (the rabbit's, the wolf's)
def blown(v):
    p=v.copy();c=HEAD_O+HEAD_A*.10*HS/.93;r=np.linalg.norm(v-c,axis=1);k=np.clip(1-(r-.08*HS/.93)/.34,0,1);k=(k*k*(3-2*k))[:,None];p=p+(v-c)*k*1.0      # slowly enough that nothing folds over
    for f,x in zip(FEET,FXS): k=(np.clip((.13-v[:,1])/.07,0,1)*(np.abs(v[:,2]-f)<.09))[:,None];p=p+(v-np.array([x,.04,f]))*k*.45
    p[v[:,0]<1e-7,0]=0.;return p
# ---------------------------------------------------------------- the right half, in three finenesses
f=os.path.join(TMP,NAME+'-half%s.npz'%('q' if Q else ''));src=max(os.path.getmtime(os.path.join(os.path.dirname(os.path.abspath(shape.__file__)),n)) for n in ('shape.py',))
if os.path.exists(f) and os.path.getmtime(f)>src: d=np.load(f);hv,ht,hn=d['v'],d['t'],d['n']
else: hv,ht,hn=shape.cut(.0034 if Q else .0022,buck=BASE);np.savez(f,v=hv,t=ht,n=hn)
say('half',len(hv),len(ht))
V,F=decimate(hv,ht,NEARF,blown(hv));V[V[:,0]<.0004,0]=0.;e_=np.sort(np.r_[F[:,:2],F[:,1:],F[:,[2,0]]],1);q_,c_=np.unique(e_,axis=0,return_counts=True);V[np.unique(q_[c_==1]),0]=0.      # the open edge lies in the middle, or a crack shows along the back
A=shape.packed(BASE);mid=V[:,0]==0
k,i=cKDTree(hv).query(V);Nn=hn[i].copy();Nn[mid,0]=0;Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
say('near',len(V),len(F))
# ---------------------------------------------------------------- which bone moves what: the nearest solid's bone, blended over a length that suits the place
nb_=len(BONES);D=np.empty((len(V),0));LL=A[1];LN=A[2]
prim=np.array([[shape._prim(r,abs(p[0]),p[1],p[2]) if r[3]>0 else 9. for r in A[0]] for p in V]);tube=[];o=0
for n in LN: tube.append([shape._loft(LL[o:o+n],p[0],p[1],p[2])[0] for p in V]);o+=n
tube=np.array(tube).T;hard=A[0][prim.argmin(1),1].astype(int);pd=prim.min(1);td=tube.min(1);ti=tube.argmin(1);fz=V[:,2];hy=V[:,1]
spine=np.select([fz<REST[N['loin'],2],fz<REST[N['back'],2],fz<REST[N['chest'],2]],[N['pelvis'],N['loin'],N['back']],N['chest'])
ax=np.array([REST[N[n]] for n in ('chest','neck1','neck2','neck3','head')])
def along(p):      # how far up the neck
    b=np.zeros(len(p));best=np.full(len(p),9.)
    for j in range(4):
        a,c=ax[j],ax[j+1];u=c-a;t=np.clip(((p-a)@u)/(u@u),0,1);d=np.linalg.norm(p-(a+u*t[:,None])*np.array([0,1,1]),axis=1);m=d<best-1e-9;best[m]=d[m];b[m]=j+t[m]
    return b
al=along(V);neck=np.select([al<1.,al<2.,al<3.,al<3.999],[N['chest'],N['neck1'],N['neck2'],N['neck3']],N['head'])
useT=(td<pd+.004);tailb=np.where(hy>REST[N['tailtip'],1],N['tail'],N['tailtip']);hard=np.where(useT,np.select([ti==0,ti==1,ti==2],[spine,neck,np.full(len(V),N['head'])],tailb),hard)
s_=(V-HEAD_O)@HEAD_A/HS;b_=(V-HEAD_O)@HEAD_B;isH=(s_>.035)&(V[:,1]>FACE[0])&(fz>FACE[1])&(b_>-getattr(sys.modules['skeleton'],'FACEB',9.));jl=jawline(s_)
hard=np.where(isH,np.where(b_<jl,N['jaw'],N['head']),np.where(hard==N['jaw'],neck,hard))
E_=np.r_[F[:,:2],F[:,1:],F[:,[2,0]]];ln=np.linalg.norm(V[E_[:,0]]-V[E_[:,1]],axis=1)
def lap():
    K=sp.lil_matrix((len(V),)*2);I,J,W=[],[],[]
    for a,b,c in ((0,1,2),(1,2,0),(2,0,1)):
        u=V[F[:,a]]-V[F[:,c]];w=V[F[:,b]]-V[F[:,c]];ct=np.clip((u*w).sum(1)/(np.linalg.norm(np.cross(u,w),axis=1)+1e-9),.05,8)*.5;I+=[F[:,a],F[:,b]];J+=[F[:,b],F[:,a]];W+=[ct,ct]
    W=sp.csr_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J))),(len(V),)*2);ar=np.zeros(len(V));g=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)/6
    for i in range(3): np.add.at(ar,F[:,i],g)
    return sp.diags(np.asarray(W.sum(1)).ravel())-W,ar
K,area=lap();trunk=np.isin(hard,[N[n] for n in ('pelvis','loin','back','chest','belly')])|np.isin(hard,[N['scapulaR'],N['femurR']])
ll=np.where(trunk,.040,np.where(np.isin(hard,[N['neck1'],N['neck2'],N['neck3']]),.030,np.where(hy<LEGY,.0085+.012*np.clip((hy-LEGY/3)/(LEGY*2/3),0,1),.022)));ll=np.where(isH,np.where((s_>.115)&(np.abs(b_-jl)<.030),.0045,.026),ll);ll=np.where((V[:,1]>FACE[0]+.02)&(fz>FACE[1]-.07)&~isH,.036,ll)
M=sp.diags(area/ll**2);LU=splu((K+M).tocsc());used=np.unique(hard);W=np.zeros((len(V),nb_))
for b in used: W[:,b]=LU.solve(area/ll**2*(hard==b))
W=np.clip(W,0,None);W/=W.sum(1,keepdims=True)
say('weights',[BONES[b] for b in used])
# ---------------------------------------------------------------- places for buck and kid
def reach(v,buck,turns=26):
    B=shape.packed(buck);n=np.empty_like(v);p=v.copy()
    for t in range(turns): shape.snap(*B,p,n,1);p[mid,0]=0.
    d=p-v;R=sp.csr_matrix((np.ones(2*len(E_)),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(len(v),)*2);R=sp.diags(1/np.asarray(R.sum(1)).ravel())@R
    for t in range(3): d=.5*d+.5*(R@d);d[mid,0]=0.
    p=v+d;shape.snap(*B,p,n,1);p[mid,0]=0.;n[mid,0]=0.;return p,n/np.linalg.norm(n,axis=1,keepdims=True)
BV,_=reach(V,not BASE) if SECOND is None else (V.copy(),0);BN=shape.normals(BV,F,mid);DN=Nn
chg=np.linalg.norm(BV-V,axis=1);BN=np.where(chg[:,None]>.0012,BN,Nn)
Hm=np.stack([HEAD_A,HEAD_B,np.array([1.,0,0])]);diag=lambda x,y,z: np.diag([x,y,z]);hd=lambda a,b,x: Hm.T@np.diag([a,b,x])@Hm
g=.58;KS={'pelvis':diag(.80,.78,.80),'loin':diag(.74,.76,.78),'back':diag(.72,.78,.78),'chest':diag(.78,.82,.84),'neck1':diag(.90,.88,.92),'neck2':diag(.94,.88,.94),'neck3':diag(1.02,.94,1.0),'head':hd(1.16,1.46,1.50),'jaw':hd(1.16,1.34,1.44),'ear':hd(1.32,1.32,1.32),'eartip':hd(1.32,1.32,1.32),'lid':hd(1.35,1.35,1.35),
 'scapula':diag(.84,.96,.90),'humerus':diag(.92,1.,.92),'radius':diag(1.12,1.24,1.12),'cannon':diag(1.22,1.26,1.20),'pastern':diag(1.20,1.12,1.16),'hoof':diag(1.16,1.05,1.12),'femur':diag(.86,1.,.86),'tibia':diag(1.,1.20,1.04),'metatarsus':diag(1.20,1.26,1.18),'hpastern':diag(1.20,1.12,1.16),'hhoof':diag(1.16,1.05,1.12),
 'tail':diag(1.05,1.05,1.05),'tailtip':diag(1.05,1.05,1.05),'belly':diag(.72,.74,.90),'udder':diag(.55,.55,.55),'horns':hd(1.3,1.35,1.45),'beard':hd(1.1,1.1,1.1)}
def grown(g,KS):
    M=[KS[n[:-1] if n[:-1] in KS and n[-1] in 'RL' else n]*g for n in BONES];M=[X@M_@X if n[-1]=='L' and n[:-1] in KS else M_ for n,M_ in zip(BONES,M)];r=np.zeros_like(REST);order=[0]
    while len(order)<nb_: order+=[i for i in range(nb_) if i not in order and PARENT[i] in order]
    for i in order: p=PARENT[i];r[i]=REST[i]*g if p<0 else r[p]+M[p]@(REST[i]-REST[p])
    return M,r
X=np.diag([-1,1,1.])
if YOUNG: g,KS=YOUNG
KM=[KS[n[:-1] if n[:-1] in KS and n[-1] in 'RL' else n]*g for n in BONES];KR=np.zeros_like(REST);order=[0]
while len(order)<nb_: order+=[i for i in range(nb_) if i not in order and PARENT[i] in order]
for i in order: p=PARENT[i];KR[i]=REST[i]*g if p<0 else KR[p]+KM[p]@(REST[i]-REST[p])
def kid(v,w): return sum(w[:,b:b+1]*(KR[b]+(v-REST[b])@KM[b].T) for b in range(nb_) if w[:,b].max()>0)
SR,second=REST,None
if SECOND:
    SM,SR=grown(*SECOND);second=lambda v,w: sum(w[:,b:b+1]*(SR[b]+(v-REST[b])@SM[b].T) for b in range(nb_) if w[:,b].max()>0);q_=second(V,W);l_=q_[:,1].min();SR[:,1]-=l_;BV=second(V,W);BV[mid,0]=0.;BN=shape.normals(BV,F,mid)
    KM,KR=grown(*YOUNG)
KV=kid(V,W);lo=KV[:,1].min();KV[:,1]-=lo;KR[:,1]-=lo;KV[mid,0]=0.;KN=shape.normals(KV,F,mid)
say(KIND[1],'moved at most',round(chg.max(),3),KIND[2],'stands',round(KV[(fz<.2)&(fz>.1),1].max(),3))
# ---------------------------------------------------------------- the coat map's plan: the right half spread out flat
import xatlas
def wide(v): p=blown(v);c=HEAD_O+HEAD_A*.10*HS/.93;r=np.linalg.norm(v-c,axis=1);k=np.clip(1-(r-.10*HS/.93)/.26,0,1);k=(k*k*(3-2*k))[:,None];return p+(p-c)*k*.35      # the face gets more than twice the picture
at=xatlas.Atlas();at.add_mesh(wide(V).astype(np.float32),F.astype(np.uint32),shape.normals(wide(V),F,mid).astype(np.float32));co=xatlas.ChartOptions();co.max_cost=7.;co.normal_seam_weight=.2;co.max_iterations=3;po=xatlas.PackOptions();po.resolution=2048;po.padding=8;po.bruteForce=False;at.generate(co,po);vm,F2,uv=at[0]
PX=2048;FOOT=300;BOX={'hollow':(12,PX-FOOT+16,560,262),'back':(588,PX-FOOT+16,560,262),'horn':(1164,PX-FOOT+16,872,262)};k_=min(PX/at.width,(PX-FOOT)/at.height);uv=np.array(uv,float)*np.array([at.width,at.height])*k_/PX;inbox=lambda n,a,b: np.stack([(BOX[n][0]+3+a*(BOX[n][2]-6))/PX,(BOX[n][1]+3+b*(BOX[n][3]-6))/PX],1)
say('plan',at.chart_count,'pieces, filled',round(float(at.utilization),2),at.width,at.height,'scale',round(k_,2))
V,Nn,BV,BN,KV,KN,W,hard=(a[vm] for a in (V,Nn,BV,BN,KV,KN,W,hard));F=F2.astype(int);mid=V[:,0]==0
if hasattr(sys.modules['skeleton'],'GAPE'):                          # a mouth that opens wide: from here forward every point goes with one jaw or the other, and the skin between the lips is cut
    _s=(V-HEAD_O)@HEAD_A/HS;_b=(V-HEAD_O)@HEAD_B;_g0=sys.modules['skeleton'].GAPE;_on=(V[:,1]>FACE[0])&(V[:,2]>FACE[1])&(np.abs(_b-jawline(_s))<.05);_k=np.clip((_s-_g0+.012)/.012,0,1)*_on;_lo=(_b<jawline(_s))*1.;_t=W[:,N['jaw']]+W[:,N['head']]
    W[:,N['jaw']]=W[:,N['jaw']]*(1-_k)+_t*_lo*_k;W[:,N['head']]=_t-W[:,N['jaw']];_m=_lo[F];_cut=(_m.max(1)>_m.min(1))&(_s[F].mean(1)>_g0)&_on[F].all(1);F=F[~_cut];say('mouth cut open, triangles',int(_cut.sum()))
# ---------------------------------------------------------------- put together: skin, ears, eyes, horns, both sides
FL=flow(V,Nn,W);MK=masks(V,Nn,W,A);HL=hairlen(V,W)
P={'p':[V,BV,KV],'n':[Nn,BN,KN],'f':FL,'uv':uv,'w':W,'m':MK,'h':HL};PART=[(P,[F])]
one=lambda b,n: np.eye(nb_)[np.full(n,N[b])]
def strip(r,c,a,b,V_,Nn_):      # a coarser list over the same points
    I=np.unique(np.r_[np.arange(0,r,a),r-1]);J=np.unique(np.r_[np.arange(0,c,b),c-1]);t=[]
    for x,y in zip(I[:-1],I[1:]):
        for q,w in zip(J[:-1],J[1:]): t+=[(x*c+q,x*c+w,y*c+q),(x*c+w,y*c+w,y*c+q)]
    return parts._face(V_,np.array(t),Nn_)
def add(kinds,uvw,w,m,h,fl,lists): PART.append(({'p':[k[0] for k in kinds],'n':[k[1] for k in kinds],'f':fl,'uv':uvw,'w':w,'m':m,'h':h},lists))
def mk(n,**k): m=np.zeros((n,8));[m.__setitem__((slice(None),j),v) for j,v in ((['stripe','band','pale','ao','horn','bare','face','eye'].index(a),b) for a,b in k.items())];return m
EN=getattr(parts,'EARN',(15,9))
for q in parts.ear(): v,t,n,u,back=q;we=np.zeros((len(v),nb_));a=np.clip((u[:,0]-.35)/.4,0,1);a=a*a*(3-2*a);h=np.clip(1-u[:,0]/.12,0,1)*.7;we[:,N['eartipR']]=a;we[:,N['earR']]=(1-a)*(1-h);we[:,N['head']]=(1-a)*h;kv=kid(v,we);d=parts._norm(np.tile(np.array(getattr(parts,'EARHAIR',[1.,.1,-.02])),(len(v),1)));add([(v,n),(second(v,we) if second else v,n),(kv,n)],inbox('back' if back else 'hollow',u[:,0],u[:,1]),we,mk(len(v),ao=.55+.45*np.clip(u[:,0]*2,0,1) if not back else .9,pale=.0 if back else .55,bare=.0 if back else .30+.35*(1-np.abs(u[:,1]*2-1))),np.full(len(v),.004),d,[t,strip(*EN,3,2,v,n),strip(*EN,7,4,v,n) if back else np.zeros((0,3),int)])
v,t,n,u=parts.eye();we=one('head',len(v)) if not SECOND else one('lidR',len(v));kv=kid(v,we);add([(v,n),(second(v,we) if second else v,n),(kv,n)],u*.4+.5,we,mk(len(v),ao=1.,eye=1.),np.zeros(len(v)),np.tile(HEAD_A,(len(v),1)),[t,strip(9,15,2,2,v,n),np.zeros((0,3),int)])
if parts.horn: hb,hd_,hk=parts.horn(KIND[1]),parts.horn(KIND[0]),parts.horn('bud');we=one('horns',len(hb[0]));kv=kid(hk[0],we)
if parts.horn: add([(hb[0]*0+hd_[0],hd_[2]),(hb[0],hb[2]),(kv,hk[2])],inbox('horn',hb[3][:,0]/hb[3][:,0].max(),hb[3][:,1]),we,mk(len(hb[0]),ao=np.clip(.45+hb[3][:,0]*14,0,1),horn=1.),np.zeros(len(hb[0])),np.tile(HEAD_B,(len(hb[0]),1)),[hd_[1],*(getattr(parts,'HORNLOD',None) or (strip(40,15,3,2,hd_[0],hd_[2]),strip(40,15,8,4,hd_[0],hd_[2])))])
if hasattr(parts,'teeth'):                                           # a hunter's teeth and tongue: near only
    for v,t,n,u,b,what in parts.teeth(): we=one(b,len(v));kv=kid(v,we);no=np.zeros((0,3),int);add([(v,n),(second(v,we) if second else v,n),(kv,n)],inbox('horn',u[:,0],u[:,1]),we,mk(len(v),ao=.55+.45*u[:,0],horn=1.) if what=='tooth' else mk(len(v),ao=.75,eye=.6),np.zeros(len(v)),np.tile(HEAD_A,(len(v),1)),[t,no,no])
# the body's coarser lists point at the same points as the near one
def coarse(goal):
    v,t=decimate(V0,F0,goal);k=cKDTree(V).query(v)[1];t=k[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])];g=np.cross(V[t[:,1]]-V[t[:,0]],V[t[:,2]]-V[t[:,0]]);b=(g*Nn[t].sum(1)).sum(1)<0;t[b]=t[b][:,::-1];return t
_,inv=np.unique(vm,return_inverse=True);u_,first=np.unique(vm,return_index=True);V0=V[first];F0=inv[F]
PART[0][1].extend([coarse(1700),coarse(420)]);say('coarser',[len(x) for x in PART[0][1]])
LR=np.arange(nb_)
for i,n in enumerate(BONES):
    if n[-1] in 'RL' and n[:-1] in [s[0] for s in SIDE]: LR[i]=N[n[:-1]+('L' if n[-1]=='R' else 'R')]
al={k:[] for k in ('f','uv','w','m','h')};PP=[[],[],[]];NN=[[],[],[]];IX=[[],[],[]];o=0;X=np.array([-1,1,1.])
for p,ls in PART:
    n=len(p['h']);c=(p['p'][0][:,0]==0)&(p is P);m=np.where(~c)[0];w=np.arange(n);w[m]=n+np.arange(len(m))
    for i in range(3): PP[i]+=[p['p'][i],p['p'][i][m]*X];NN[i]+=[p['n'][i],p['n'][i][m]*X];IX[i]+=[ls[i]+o,w[ls[i]][:,::-1]+o]
    al['f']+=[p['f'],p['f'][m]*X];al['uv']+=[p['uv'],p['uv'][m]];al['w']+=[p['w'],p['w'][m][:,LR]];al['m']+=[p['m'],p['m'][m]];al['h']+=[p['h'],p['h'][m]];o+=n+len(m)
al={k:np.concatenate(v) for k,v in al.items()};PP=[np.concatenate(x) for x in PP];NN=[np.concatenate(x) for x in NN];IX=[np.concatenate(x).astype(int) for x in IX]
if hasattr(sys.modules['skeleton'],'NOSE'): _k=sys.modules['skeleton'].NOSE(PP[0]);al['w'][:,N['horns']]+=al['w'][:,N['head']]*_k;al['w'][:,N['head']]*=1-_k   # an animal without horns moves the tip of its nose with that bone
i4=np.argsort(-al['w'],1)[:,:4];w4=np.take_along_axis(al['w'],i4,1);w4[w4<.012]=0;w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
say('points',o,'triangles',[len(x) for x in IX])
np.savez(os.path.join(TMP,NAME+'-all.npz'),p=PP,n=NN,w=al['w'],m=al['m'],f=al['f'],h=al['h'],uv=al['uv'],i0=IX[0],i1=IX[1],i2=IX[2],kr=KR)
os.makedirs(OUT,exist_ok=True)
g_=lambda *n: sum(W[:,N[m]] for m in n);AT=np.clip(np.stack([g_('head','jaw'),g_('neck1','neck2','neck3'),g_('humerusR','radiusR','cannonR','pasternR','hoofR'),g_('tibiaR','metatarsusR','hpasternR','hhoofR'),g_('tail','tailtip'),g_('udder')],1),0,1)
PI=paint(V,Nn,F,uv,flow(V,Nn,W),AT,MK[:,4],BOX,PX,OUT,Q);np.savez(os.path.join(TMP,NAME+'-paint.npz'),I=PI[0],H=PI[1],K=PI[2])
al['rest']=PP[0];CD=[cards(k,PP[k],NN[k],al,IX[0],i4,w8,PI[0]) for k in range(3)];SHORT=[c[1] for c in CD];CD=[c[0] for c in CD];say('loose hairs',[len(c) for c in CD],'short',SHORT)
# ---------------------------------------------------------------- write
os.makedirs(OUT,exist_ok=True);SC=20000.
z=lambda a: a*np.array([1,1,-1.])                 # the game looks along -z
s8=lambda a,w=None: np.c_[np.round(np.clip(a,-1,1)*127),np.zeros(len(a)) if w is None else w].astype(np.int8)
blob=[];off={}
def put(k,a):
    b=a.tobytes();b+=b'\0'*(-len(b)%4);off[k]=[sum(len(x) for x in blob),a.size];blob.append(b)
dt=np.dtype([('uv','<u2',2),('f','i1',4),('j','u1',4),('w','u1',4),('m','u1',8)]);S_=np.zeros(o,dt);S_['uv']=np.round(np.clip(al['uv'],0,1)*65535);S_['f']=s8(z(al['f']));S_['j']=i4;S_['w']=w8;S_['m']=np.round(np.clip(al['m'],0,1)*255);put('shared',S_)
dk=np.dtype([('p','<i2',4),('n','i1',4)])
for k,nm in enumerate(KIND): a=np.zeros(o,dk);a['p'][:,:3]=np.round(z(PP[k])*SC);a['p'][:,3]=np.round(al['h']*SC);a['n']=s8(z(NN[k]));put(nm,a)
for i in range(3): put('i%d'%i,IX[i][:,::-1].astype('<u2'))     # mirrored in z, so the winding turns
for k,nm in enumerate(KIND): c=CD[k];c['p'][:,2]*=-1;c['n'][:,2]*=-1;c['d'][:,2]*=-1;put('c'+nm,c)
open(os.path.join(OUT,NAME+'.bin'),'wb').write(b''.join(blob))
rz=lambda r: np.round(z(r),4).tolist();v_=int(os.path.getmtime(os.path.join(OUT,NAME+'.bin')))%1000000
json.dump({'v':v_,'n':o,'scale':1/SC,'bones':BONES,'parent':PARENT,'rest':dict(zip(KIND,(rz(REST),rz(SR),rz(KR)))),'off':off,'short':dict(zip(KIND,SHORT)),'withers':dict(zip(KIND,(*WITHERS,round(float(KR[N['scapulaR'],1]+.03),3))))},open(os.path.join(OUT,NAME+'.json'),'w'),separators=(',',':'))
say('written',os.path.getsize(os.path.join(OUT,NAME+'.bin')),os.path.getsize(os.path.join(OUT,NAME+'-coat.jpg')))
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));import coarser;coarser.one(os.path.join(OUT,NAME))      # the lighter bodies again, so that no triangle leaves its piece of the picture (see there)
