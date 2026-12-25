import sys, glob, os; sys.path[:0]=['/home/user/Esmaru-/tools/people','/home/user/Esmaru-/tools/leads']
from leadkit import *; import faces; from rend import *; from scipy.optimize import lsq_linear
b=Base(); K=.00445; REG=float(os.environ.get('REG','3.')); AGE=25; ETH=eval(os.environ.get('ETH',"{'caucasian':.94,'african':.06}"))
def base(): V=b.V.copy(); faces.macro(V,ETH,1.,AGE); return V
V0=base(); z=np.load('base0.npz'); T=z['T']
names=sorted({f.split('/shape/')[1][:-10] for f in glob.glob(faces.BASE+'shape/*/*.gz')}); names=[n for n in names if not n.startswith(('macro','neck','head/head-age','head/head-trans','head/head-angle'))]
names=sorted({n.replace('/l-','/*').replace('/r-','/*') for n in names}); DROP=('ears/','own/','head/head-inverted','head/head-diamond','eyes/*eye-push','cheek/*cheek-inner-incr','chin/chin-triangle','nose/nose-greek','nose/nose-compression','eyes/*eye-epi','eyes/*eye-bag','chin/chin-cleft','forehead/forehead-nubian','mouth/mouth-dimples','mouth/mouth-laugh','ears/*ear-flap','ears/*ear-wing')
names=[n for n in names if not n.startswith(DROP) and n not in('nose/nose-trans-in','nose/nose-trans-out','mouth/mouth-trans-in','mouth/mouth-trans-out')]
D=[]
for n in names: v=np.zeros_like(V0); faces.add(v,n,1.); D.append(v[:NBODY])
D=np.array(D); V0b=V0[:NBODY]
# ---- landmark targets. front: (vertex, dx or None, y or None, weight); image px
ala=np.where((V0b[:,1]>7.78)&(V0b[:,1]<7.95)&(V0b[:,2]>1.48)&(V0b[:,0]>.1)&(V0b[:,0]<.27))[0]; ALA=ala[np.argmax(V0b[ala,0]-.6*np.maximum(0,1.53-V0b[ala,2]))]; ALA=11673; e_=np.zeros_like(V0); faces.add(e_,'ears/*ear-trans-backward',1.); e_=e_[:NBODY]; er=np.where(np.linalg.norm(e_,axis=1)>.6*np.linalg.norm(e_,axis=1).max())[0]; er=er[V0b[er,0]>0]; er=er[(V0b[er,2]>.25)&(V0b[er,2]<.95)&(V0b[er,1]>7.74)&(V0b[er,1]<8.6)]; LOBE=er[np.argmin(V0b[er,1])]; TOPE=er[np.argmax(V0b[er,1])]; EAR=D[names.index('ears/*ear-trans-backward')].copy() if 0 else 0; print('lobe',LOBE,V0b[LOBE].round(2),TOPE,V0b[TOPE].round(2))
F=[(6850,37.5,295,2),(6805,107,286,2),(6785,None,273.6,2),(6784,None,273.6,2),(7748,None,281.,1),(7747,None,280.8,1),(7749,None,281.6,1),(11469,None,282.6,1),(7791,None,285.5,1),(6828,None,298,2),(6790,None,274.8,1),(6838,None,277.5,1),(6800,None,281.5,1),(6820,None,297,1),
 (6984,23.5,261,1.),(6953,None,249.5,1.),(6954,None,248,1.),(6982,None,247.5,1.),(6987,None,254.5,1.),(ALA,41,371,2.5),(7099,40.5,379,1.5),(7057,37,384,1.),(7055,29,385.5,1.5),(7053,34,352,1.),(11685,31.5,344,.8),(6973,26,325,.6),(294,None,362,1.5),(317,None,388,1.2),(7162,57.5,435,2.5),(7117,12.5,414,1.2),(362,None,417.5,2),(474,None,433.5,2),(492,None,457,2),(5171,None,531,2),
 (7481,117,475,1.4)]
# side profile (x forward, y down)
SP=np.array([(992,180),(1002,200),(1010,220),(1017,240),(1019.5,252),(1016,266),(1008,288),(1012,300),(1025,320),(1038,339),(1046,347),(1053,360),(1050,370),(1040,379),(1022,385),(1024,400),(1031,412),(1028,424),(1019,431),(1025,443),(1021,456),(1009,464),(1008,470),(1013,495),(1011,506),(1000,520),(985,527)],float)
UNDER=[(5296,970,528.5),(732,960,529),(747,945,529),(780,928,529),(991,915,530),(787,902,535),(791,896,560)]
feat=[(5243,180),(251,196),(5192,208),(244,220),(3750,232),(237,250),(227,262),(220,272),(132,289),(131,312),(164,330),(201,340),(294,361),(302,370),(312,379),(317,384),(5072,398),(455,411.5),(466,417),(467,424),(494,437),(513,440),(495,446),(492,456),(491,466),(724,472),(733,496),(5211,508),(5171,524)]
A,B=[],[]; n=len(names); nx=n+4      # extra unknowns: front y offset, side y offset, side x offset, eye depth none
def row(v,ax,sgn,target,w,ex):          # w*( sgn*(V/K) + ex = target )
    r=np.zeros(nx); r[:n]=sgn*D[:,v,ax]/K; [r.__setitem__(n+i,c) for i,c in ex]; A.append(w*r); B.append(w*(target-sgn*V0b[v,ax]/K))
for v,dx,y,w in F:
    if dx is not None: row(v,0,1,dx,w,[])
    if y is not None: row(v,1,-1,y,w,[(0,1)])
for v,y in feat: row(v,1,-1,y,.5,[(1,1)]); row(v,2,1,np.interp(y,SP[:,1],SP[:,0]),1.3,[(2,1)])
row(6805,2,1,949,1.,[(2,1)]); row(6785,2,1,978,1.,[(2,1)]); row(7162,2,1,988,1.5,[(2,1)]); row(ALA,2,1,997,1.5,[(2,1)]); row(7481,2,1,865,.4,[(2,1)])
row(6850,1,-1,295,.5,[(1,1)])
for v,x_,y in UNDER: row(v,1,-1,y,.8,[(1,1)]); row(v,2,1,x_,.3,[(2,1)])
row(7053,2,1,1000,1.,[(2,1)])
A0,B0=np.array(A),np.array(B); mag=np.sqrt((D**2).sum((1,2)))/K/12; r=np.zeros((n,nx)); r[np.arange(n),np.arange(n)]=REG*(1.5+.12*mag)*2.2
C=np.concatenate([A0,r]); d=np.r_[B0,np.zeros(n)]; lo=np.r_[np.zeros(n),[-1e5]*4]; hi=np.r_[np.full(n,.85),[1e5]*4]
C=np.concatenate([C,[np.r_[np.zeros(n+3),1.]]]); d=np.r_[d,0]
# start from the macro head where offsets are solved
q=lsq_linear(C,d,(lo,hi)); w=q.x; res=(A0@w-B0); print('rms px before',np.sqrt(np.mean((A0[:,n:]@np.linalg.lstsq(A0[:,n:],B0,rcond=None)[0]-B0)**2)).round(2),'after',np.sqrt(np.mean(res**2)).round(2)); print('offsets',w[n:].round(1))
EAROWN={'ears/*ear-trans-backward':1.1,'ears/*ear-scale-decr':.12,'ears/*ear-wing-incr':.10,'ears/*ear-trans-down':.10}
own={k:round(float(v),2) for k,v in sorted(zip(names,w[:n]),key=lambda t:-t[1]) if v>.03}; print(len(own)); print(own)
own.update(EAROWN); V=V0.copy(); [faces.add(V,k,v) for k,v in own.items()]
bad=np.argsort(-np.abs(res))[:8]; print('worst',[(int(i),res[i].round(1)) for i in bad])
# ---- what the shapes cannot say: a soft pull of the whole head toward the marks (kept as marks and pulls)
off=w[n:]; fy,sy,sx=off[0],off[1],off[2]
CON=np.array([(141,150),(150,190),(156,240),(151,280),(150,310),(147,340),(141,380),(138,420),(134,450),(127,463),(117,475),(105,487),(93,497),(80,507),(67,515),(52,524),(37,530),(20,534),(0,535)],float); t=np.linspace(0,1,400); CC=np.stack([np.interp(t*(len(CON)-1),np.arange(len(CON)),CON[:,k]) for k in(0,1)],1)
S_=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); SPOT={}; Tf=T; rounds=int(os.environ.get('GP','5')); LOG=[]
def kern(A,B): d2=((A[:,None]-B[None])**2).sum(-1); return 1.*np.exp(-d2/(2*.50**2))+.45*np.exp(-d2/(2*.17**2))
JAW=[11781,11831,11899,7624,7463,7629,7694,7480,7481]
def outline(V):
    if not hasattr(outline,'side'):
        N=normals(V0,T); q=np.unique(T); q=q[(q<NBODY)]; q=q[(V0[q,0]>.3)&(V0[q,2]>.62)&(V0[q,2]<1.15)&(N[q,0]>.55)]; side=[]
        for y0 in np.arange(7.62,8.75,.10):
            c=q[np.abs(V0[q,1]-y0)<.055]
            if len(c): side.append(int(c[np.argmax(V0[c,0])]))
        outline.side=side
    return JAW,outline.side
for it in range(rounds):
    pts,ax,tg,sig=[],[],[],[]
    def pull(v,a,d,s): pts.append(V[v]);ax.append(a);tg.append(d);sig.append(s);
    for v,dx,y,wt in F:
        if v==7481: continue
        if dx is not None: pull(v,0,dx*K-V[v,0],.02)
        if y is not None: pull(v,1,(fy-y)*K-V[v,1],.02)
    for v,y in feat: pull(v,1,(sy-y)*K-V[v,1],.06); pull(v,2,(np.interp(sy-V[v,1]/K,SP[:,1],SP[:,0])-sx)*K-V[v,2],.02)
    for v_,y_,x_ in ((6877,270.5,986),(6874,266,978),(6873,265.2,966.5),(6875,267,955),(6876,271,946),(6933,266,992),(6930,261.5,984.5),(6929,260.5,973),(6931,262.5,961),(6949,265.5,948.5)): pull(v_,1,(fy-y_)*K-V[v_,1],.02); pull(v_,2,(x_-sx)*K-V[v_,2],.03)      # the fold of the upper lid, and the skin that hangs over it
    pull(6805,2,(949-sx)*K-V[6805,2],.03); pull(6785,2,(978-sx)*K-V[6785,2],.03); pull(7162,2,(988-sx)*K-V[7162,2],.03); pull(ALA,2,(998-sx)*K-V[ALA,2],.03)
    for v,x_,y in UNDER: pull(v,1,(sy-y)*K-V[v,1],.03); pull(v,2,(x_-sx)*K-V[v,2],.08)
    fv=np.unique(T); fv=fv[(fv<NBODY)]; fv=fv[(V[fv,0]>.02)&(V[fv,2]>.62)]; Nn=normals(V,T)
    for dx,y,x_ in ((134.5,427,876),(116.5,406,914),(97,240,959),(130,250,923),(55,250,998)):       # the beauty marks and the brow, seen from the front and from the side
        d2=(V[fv,0]-dx*K)**2+(V[fv,1]-(fy-y)*K)**2+(Nn[fv,2]<.05)*9; v=fv[np.argmin(d2)]; slope=-Nn[v,0]/max(Nn[v,2],.3)*(dx*K-V[v,0])-Nn[v,1]/max(Nn[v,2],.3)*((fy-y)*K-V[v,1]); pull(v,2,(x_-sx)*K-V[v,2]-slope,.05); SPOT[(dx,y)]=(int(v),round(((x_-sx)*K-V[v,2]-slope)/K,1))
    jaw,side=outline(V); 
    for v in jaw+side:
        p=np.array([V[v,0]/K,fy-V[v,1]/K]); c=CC[np.argmin(((CC-p)**2).sum(1))]; pull(v,0,(c[0]-p[0])*K,.03); pull(v,1,-(c[1]-p[1])*K,.05)
    pts,ax,tg,sig=map(np.array,(pts,ax,tg,sig)); 
    if it==0: print('jaw',jaw,'side',side)
    dV=np.zeros_like(V)
    for a in range(3):
        k=ax==a; C_=pts[k]; M=C_*[-1,1,1]; KK=kern(C_,C_)+(kern(C_,M)*(-1 if a==0 else 1)); al=np.linalg.solve(KK+np.diag((sig[k]/.12)**2*1.0+1e-4),tg[k]); LOG.append((a,C_,al)); g=lambda P:(kern(P,C_)+(-1 if a==0 else 1)*kern(P,M))@al; dV[:,a]=g(V)
        if a==0: print('round',it,'pull rms px',[(np.sqrt(np.mean(tg[ax==q]**2))/K).round(2) for q in range(3)])
    if it in(0,rounds-1): print(SPOT)
    # eyeballs go as one piece
    for gr in ('helper-l-eye','helper-r-eye'): q=np.unique(b.quads(gr)[0]); dV[q]=dV[q].mean(0)
    V=V+dV
# the opening of the eye, read off the sheet every few picture elements (the mean of both eyes), and no skin of the lids inside the ball
UP=np.array([(37,294.5),(44,291),(50,286.5),(54,283.5),(60,281),(66,280),(74,279.5),(80,279.5),(86,280),(94,282),(100,284.3),(107,287.5)]); LO=np.array([(37,295.5),(44,296),(50,296.5),(56,297.2),(64,298.2),(72,298.7),(80,298.5),(88,297),(96,294),(102,291),(107,288.5)])
def balls(V):
    for gr in ('helper-l-eye','helper-r-eye'):
        q=np.unique(b.quads(gr)[0]); c_=V[q].mean(0); r_=.155; V[q]=(V[q]-c_)*r_/np.linalg.norm(V[q]-c_,axis=1).mean()+np.array([np.sign(c_[0])*73*K,(fy-286.8)*K,(975-sx)*K-r_]); c0,c1=V0[q].mean(0),V[q].mean(0); r0,r1=np.linalg.norm(V0[q]-c0,axis=1).mean(),r_; f_=np.arange(NBODY); f_=f_[(np.abs(V[f_]-c1)<[.27,.22,.30]).all(1)&(V[f_,2]>c1[2]+.02)]
        l0=np.linalg.norm(V0[f_]-c0,axis=1)-r0; u=V[f_]-c1; l1=np.linalg.norm(u,axis=1); q_=np.clip((l0-.012)/.018,0,1); w_=(1-q_*q_*(3-2*q_))*(l0>-.06); new=l1+(r1+l0-l1)*w_; new=np.where(l0>.012,np.maximum(new,r1+.011),new); V[f_]=c1+u*(new/l1)[:,None]
    return V
def opening(V):
    """top and bottom of the ball that shows between the lids, for each picture element across (his left eye)"""
    q=np.unique(b.quads('helper-l-eye')[0]); c=V[q].mean(0); r=np.linalg.norm(V[q]-c,axis=1).mean(); s=8/K; W,H=720,400; o=np.array([72*K,(fy-288)*K]); XY=np.stack([W/2+(V[:,0]-o[0])*s,H/2-(V[:,1]-o[1])*s,-V[:,2]],1); Tb=T[(T<NBODY).all(1)]; t,B,zb=rast(Tb,XY,W,H); Y,X=np.mgrid[0:H,0:W]; u,v=(X+.5-W/2)/s+o[0]-c[0],(H/2-Y-.5)/s+o[1]-c[1]; k=r*r-u*u-v*v; zz=np.where(k>0,c[2]+np.sqrt(np.maximum(k,0)),-9); vis=(k>0)&(zz>np.where(t>=0,-zb,-9)); D=np.arange(38,109,2.); a=np.full((len(D),2),np.nan)
    for i_,dx in enumerate(D):
        f_=np.flatnonzero(vis[:,int(W/2+(dx-72)*8)])
        if len(f_)>3: a[i_]=288+(f_[0]-H/2)/8,288+(f_[-1]-H/2)/8
    return D,a
MM=(np.interp(np.arange(38,109,2.),*UP.T)+np.interp(np.arange(38,109,2.),*LO.T))/2
for it in range(9):
    V=balls(V); D_,a=opening(V); ok=~np.isnan(a[:,0]); eu,el=np.interp(D_,*UP.T)-a[:,0],np.interp(D_,*LO.T)-a[:,1]; mid=np.interp(D_,D_[ok],(a[ok,0]+a[ok,1])/2); print('lids off by px',np.round([np.nanmean(np.abs(eu)),np.nanmean(np.abs(el))],2),'open from',D_[ok][0],'to',D_[ok][-1]) if it in(0,4,8) else 0
    if it==8: print(np.c_[D_,a,np.interp(D_,*UP.T),np.interp(D_,*LO.T)][::4].round(1).tolist()); break
    fa=np.where(D_<D_[ok][0],np.clip((D_-34)/(D_[ok][0]-34),0,1)**1.3,np.where(D_>D_[ok][-1],np.clip((116-D_)/(116-D_[ok][-1]),0,1),1)); eu,el=np.interp(D_,D_[ok],eu[ok])*fa,np.interp(D_,D_[ok],el[ok])*fa; ch=[(V[v,0]/K,fy-V[v,1]/K) for v in (6848,11486,11490,6886,6844,6841,6838)]; ch=np.array([ch[0],(np.array(ch[1])+ch[2])/2]+ch[3:]); cy_=np.interp(D_,*ch.T); h_=1-S_(56,62,D_); eu=eu*(1-h_)+(np.interp(D_,*UP.T)-cy_)*h_*S_(31,37,D_); a[:,0]=np.where(h_>.5,cy_,a[:,0]); print('inner edge',np.round(ch[:,1]-np.interp(ch[:,0],*UP.T),1).tolist()) if it in (0,7) else 0; from scipy.ndimage import gaussian_filter1d as g1; eu,el=g1(eu.clip(-6,6),1.2),g1(el.clip(-6,6),1.2); au=np.where(np.isnan(a[:,0]),mid,a[:,0]); al=np.where(ok,a[:,1],mid)
    for sg in (1,-1):
        f_=np.arange(NBODY); cz=(975-sx)*K-.155; f_=f_[(V[f_,0]*sg/K>30)&(V[f_,0]*sg/K<120)&(np.abs(fy-V[f_,1]/K-288)<45)&(V[f_,2]>cz-.02)]; x_,y_=V[f_,0]*sg/K,fy-V[f_,1]/K; m_=np.interp(x_,D_,mid); ed=np.interp(x_,D_,au); ew=np.interp(x_,D_,al); side=S_(m_-1.5,m_+1.5,y_); sh=(1-side)*np.interp(x_,D_,eu)*np.exp(-(np.maximum(ed-y_,0)/13)**2)+side*np.interp(x_,D_,el)*np.exp(-(np.maximum(y_-ew,0)/11)**2); sh*=S_(33,40,x_)*(1-S_(108,119,x_)); V[f_,1]-=.6*sh*K
np.savez('fit.npz',V=V,off=w[n:]); Vt=V0.copy(); [faces.add(Vt,k,v) for k,v in own.items()]; dd=V-Vt; f_=np.arange(NBODY); f_=f_[V[f_,1]>7.05]; mid_=f_[np.abs(V[f_,0])<.12]; chin_=V[mid_[(V[mid_,2]>V[f_,2].max()-.55)&(V[mid_,1]<V[f_,1].max()-1.6)],1].min(); print('chin to crown',V[f_,1].max()-chin_); ii=np.where(b.V[:,1]>5.6)[0]; np.savez_compressed('/tmp/claude-0/s/205418869059/scratchpad/team/mateo-head/t/mateo-face.npz',i=ii.astype('u2'),d=np.round(dd[ii]*1e4).astype('i2')); json.dump(own,open('own.json','w')); np.save('gp.npy',np.array(LOG,object),allow_pickle=True)
