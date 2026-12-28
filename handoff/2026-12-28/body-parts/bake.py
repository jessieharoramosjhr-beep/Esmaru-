"""bake.py <m|f> <state> <sculpt folder> <W> : the surface of Jessie's sculpt on the shared body: how far each of its points moves to lie on it, and the relief the net can't hold.
out: rel-<sex>-<state>.npz  move (nb,3 metres), slope (W,W,2: along the picture, up it), on (W,W)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/986414910618/scratchpad/st'); sys.path.insert(0,'/home/user/Esmaru-/tools/people'); sys.dont_write_bytecode=True
from reg import *; from coarse import *; import anatomy as AN, scipy.sparse as sp, trimesh
from scipy.sparse.linalg import splu
sex,st,fold,W=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); from waste import waste; THIN={'starved':1.}.get(st,0); unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-20)
D=load(Q,'raider' if sex=='m' else 'ralena-sister')[0]['dims']; z=np.load(fold+'/full-rest.npz'); k=D['mbS']; NB=one['nb']; H0=13471
game=lambda C:np.c_[-C[:,0]*k,(C[:,1]-D['mbF'])*k,-(C[:,2]-D['mbZ'])*k]
F_=blk('fix','u1').reshape(-1,32); UV=F_[H0:H0+NB,0:4].copy().view('<u2').astype(float)/65535; UV[:,1]=1-UV[:,1]; T=blk('idx','<u2').astype(int).reshape(-1,3); T=T[(T>=H0).all(1)&(T<H0+NB).all(1)]-H0; off=blk('off','<f4').reshape(-1,3)[:NB]
S_=game(z['P'].astype(float)); SF=z['F'][:,[0,2,1]] if 0 else z['F']; X=(BA@game(z['C'].astype(float)))[:NB]+0*off
X0=X.copy()
f,inv=AN.weld(X,3e-5); P=X[f]; t=inv[T]; tw=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
# the false dents: places where the coarse body's binding pulled single points in. Found by how sharply a point stands off its neighbours; filled from what lies round them, before anything is fitted
_W=sp.coo_matrix((np.ones(6*len(tw)),(tw[:,[0,1,2,1,2,0]].ravel(),tw[:,[1,2,0,0,1,2]].ravel())),shape=(len(P),)*2).tocsr(); _W.data[:]=1; _d=np.maximum(np.array(_W.sum(1)).ravel(),1)
for turn in range(3):
    N=AN.normals(P,tw); N*=np.sign((N*(P-P.mean(0))).sum()); sag=np.abs(((_W@P)/_d[:,None]-P)*N).sum(1); fn=np.cross(P[tw[:,1]]-P[tw[:,0]],P[tw[:,2]]-P[tw[:,0]]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-20; tilt=np.ones(len(P)); np.minimum.at(tilt,tw.ravel(),np.repeat(np.abs((fn[:,None]*N[tw]).sum(-1)).min(1),3)); trunk=(np.abs(P[:,0])<.17)&(P[:,1]>.98)&(P[:,1]<1.45)
    dent=trunk&((sag>.0045)|(tilt<.55)); dent=(_W@dent.astype(float)>0)&trunk; print('dents',turn,int(dent.sum()))
    if not dent.any(): break
    u=np.where(dent)[0]; L=sp.diags(_d)-_W; LL=(L@sp.diags(1/_d)@L).tocsr(); r=np.where(~dent)[0]; P=P.copy(); P[u]=splu(LL[u][:,u].tocsc()).solve(np.asarray(-(LL[u][:,r]@P[r])))
X=P[inv]; F0,I0=f,inv
if THIN:
    from overbone import drape,FIT;
    CH=lambda q:np.interp(q[:,1],[1.29,1.36,1.42,1.45,1.48,1.51,1.55],[0,.008,.021,.025,.017,.004,0])*(1-np.clip((np.abs(q[:,0])-.085)/.045,0,1))*np.clip((-.055-q[:,2])/.03,0,1); 
    from scipy.sparse.csgraph import connected_components as cc; low_=(S_[SF,1]<1.40).all(1); tl=SF[low_]; _,lb=cc(sp.coo_matrix((np.ones(3*len(tl)),(tl.ravel(),tl[:,[1,2,0]].ravel())),shape=(len(S_),)*2),directed=False); body_=lb[np.argmin(np.linalg.norm(S_-[0,1.2,-.06],axis=1)+9*(S_[:,1]>1.35))]; arm=(S_[:,1]<1.40)&(lb!=body_)&(np.abs(S_[:,0])>.10); print('arms',int(arm.sum()))
    ref=S_[~arm]; X=waste(X,ref,sex,THIN); S2=waste(S_,ref,sex,THIN); S2[arm]=S_[arm]; S_=S2
    nrm=AN.normals(S_,SF); nrm*=np.sign((nrm*(S_-S_.mean(0))).sum()); e_=np.concatenate([SF[:,[0,1]],SF[:,[1,2]],SF[:,[2,0]]]); W_=sp.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),shape=(len(S_),)*2).tocsr(); W_.data[:]=1; W_=sp.diags(1/np.maximum(np.asarray(W_.sum(1)).ravel(),1))@W_
    mv_,_B=drape(S_,SF,sex,arm,THIN); N0=S_; S_=mv_.arm(mv_(S_,nrm,arm,W=W_)); WD=mv_.w.copy()
    # what starving leaves of the breast: gland and slack skin on the ribs, small and low, a long flat slope above, a short round fold below, hollow over the breastbone
    def BR(q): r2=((np.abs(q[:,0])-.080-.10*np.clip(q[:,1]-1.40,0,.1))/.055)**2+np.where(q[:,1]<1.392,((q[:,1]-1.392)/.036)**2,((q[:,1]-1.392)/.092)**2); g=np.clip(1-r2,0,1); return .023*g**1.15*np.clip((-.03-q[:,2])/.03,0,1)
    if sex=='f': S_[:,2]+=(CH(S_)-BR(S_))*(~arm)*THIN      # the fat of the breasts goes with the rest, from the top first; the gland and its skin stay: smaller and lower, not gone (Jessie, 28 Dec: "smaller but not gone")
    for _ in range(40): WD=.4*WD+.6*(W_@WD)
    f0,i0=F0,I0; t0=i0[T]; t0=t0[(t0[:,0]!=t0[:,1])&(t0[:,1]!=t0[:,2])&(t0[:,0]!=t0[:,2])]; n0=AN.normals(X[f0],t0); n0*=np.sign((n0*(X[f0]-X[f0].mean(0))).sum()); X1=X[f0]; isarm=(np.abs(X1[:,0])>.13)&(X1[:,1]>FIT[sex]['arm'][1][1]-.02); KA=~arm|(S_[:,1]>FIT[sex]['arm'][1][1]-.03); kt=cKDTree(N0[KA]); dd_,jj_=kt.query(X1,k=24); ww_=np.exp(-(dd_/.007)**2)*(dd_<.02)*((nrm[KA][jj_]*n0[:,None]).sum(-1)>.2)+1e-12; far_=(dd_[:,0]>.012)|(ww_.sum(1)<1e-6); ww_/=ww_.sum(1,keepdims=True); D1=((S_-N0)[KA][jj_]*ww_[...,None]).sum(1); D1[far_]=0; WX=(WD[KA][jj_]*ww_).sum(1)*(~far_)
    A1=sp.coo_matrix((np.ones(6*len(t0)),(t0[:,[0,1,2,1,2,0]].ravel(),t0[:,[1,2,0,0,1,2]].ravel())),shape=(len(X1),)*2).tocsr(); A1.data[:]=1; A1=sp.diags(1/np.maximum(np.asarray(A1.sum(1)).ravel(),1))@A1
    hang=far_&(np.asarray(A1@(~far_).astype(float)).ravel()>.3)&(np.abs(X1[:,0])<.19)
    for _ in range(60): D1[hang]=(A1@D1)[hang]      # a point no part of the sculpt lay near goes with its neighbours, not left behind as a spike
    WX[hang]=np.maximum(WX[hang],(A1@WX)[hang]); print('left behind',int(hang.sum()))
    WG=np.clip((X1[:,1]-FIT[sex]['hy']-.03)/.03,0,1)*np.clip((FIT[sex]['hy']+.21-X1[:,1])/.03,0,1)*np.clip((np.abs(X1[:,0])-.06)/.03,0,1)
    for _ in range(10): D1=D1+(.4*(A1@D1-D1))*WX[:,None]*(1-.75*WG[:,None])
    X=(mv_.fall(X1+D1,WX) if True else X1+D1)[i0]; print('drawn over the bones: moved mm',np.percentile(np.linalg.norm(S_-N0,axis=1)*1e3,[50,90,99,100]).round(1))
    np.savez('over-'+sex+'-'+st+'.npz',P=S_.astype('f4'),F=SF,B=np.concatenate(list(_B.values())).astype('f4'))
f,inv=F0,I0; P=X[f]; t=inv[T]; good=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]); tw=t[good]
N=AN.normals(P,tw); c=P.mean(0); sg=np.sign((N*(P-c)).sum()); N*=sg; SN=AN.normals(S_,SF); SN*=np.sign((SN*(S_-S_.mean(0))).sum()); print('points',len(P),'sculpt',len(S_),'flip',sg)
lin=(z['flags']&1)>0; dl=cKDTree(S_[lin]).query(S_)[0]; lin0=lin.astype(float); lin=1-AN.S(.003,.017,dl); lin=lin*(1-np.clip(WD*1.15,0,1)) if THIN else lin; tree=cKDTree(S_)   # the sculpted linen and a finger's width round it: left as the body is
def on_sculpt(p,n,far=.03):
    """nearest place of the sculpt that looks the same way: a soft mean of the nearest few points, along the normal"""
    d,j=tree.query(p,k=24,distance_upper_bound=far); ok=np.isfinite(d); j=np.where(ok,j,0); q=S_[j]-p[:,None]; same=(SN[j]*n[:,None]).sum(-1); al=(q*n[:,None]).sum(-1); la=np.sqrt(np.maximum((q**2).sum(-1)-al**2,0)); w=np.exp(-(la/.0022)**2)*(same>.35)*ok*(1-.9*0*j); s=w.sum(1); return j,w,s,al
# 1. the points themselves: onto the sculpt, smoothly (the net's own spacing decides how fine)
j,w,s,al=on_sculpt(P,N); has=s>.05; d=np.where(has,(w*al).sum(1)/np.maximum(s,1e-9),0); ln=np.where(has,(w*lin[j]).sum(1)/np.maximum(s,1e-9),0)
edge=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1); print('gap to the sculpt mm',np.percentile(np.abs(d[has])*1e3,[50,90,99]).round(2),'found',has.mean().round(3))
G=(z['neck']-D['mbF'])*k; low=np.clip((G-.05-P[:,1])/.05,0,1); hold=has*(1-np.clip(ln,0,1))*low*((1-np.clip(WD[cKDTree(S_).query(P)[1]],0,1)) if THIN else 1); Kst,A=AN.stiff(P,tw); r=.004; A=np.maximum(A,1e-9); M=sp.diags(A*hold)+sp.diags(A*1e-3)+Kst*(r*r); dd=splu(M.tocsc()).solve(A*hold*np.clip(d,-.02,.02)); mv=N*dd[:,None]; P1=P+mv; N1=AN.normals(P1,tw)*sg; print('moved mm',np.percentile(np.abs(dd)*1e3,[50,90,99,100]).round(2))
# 2. what the net can't hold: how the sculpt leans against it, for every element of the picture
ids,ab=AN.raster(UV,T,W); m=ids>=0; i=ids[m]; w3=np.concatenate([ab[m],1-ab[m].sum(1,keepdims=True)],1); own=T[i]; pq=(P1[inv[own]]*w3[...,None]).sum(1); nq=unit((N1[inv[own]]*w3[...,None]).sum(1))
nd=np.zeros_like(nq); have=np.zeros(len(nq)); linq=np.zeros(len(nq)); lin1=np.zeros(len(nq))
for a in range(0,len(pq),60000):
    b=slice(a,a+60000); j,w,s,al=on_sculpt(pq[b],nq[b]); w=w*np.exp(-(np.abs(al-(np.where(s>.05,(w*al).sum(1)/np.maximum(s,1e-9),0))[:,None])/.004)**2); s=w.sum(1); v=(SN[j]*w[...,None]).sum(1); nd[b]=v; have[b]=s; linq[b]=(w*lin[j]).sum(1)/np.maximum(s,1e-9); lin1[b]=(w*lin0[j]).sum(1)/np.maximum(s,1e-9)
lm=np.zeros((W,W),'f4'); lm[m]=lin1; ok=have>.05; nd=np.where(ok[:,None],unit(nd),nq); wq=np.zeros(len(nq))
if THIN: jj=tree.query(pq,k=6)[1]; wq=np.clip(WD[jj].mean(1)*1.1,0,1); nb_=mv_.lean(pq); nd=unit(nd*(1-wq[:,None])+nb_*wq[:,None]); ok=ok|(wq>.5)
fade=ok*np.maximum(1-np.clip(linq,0,1),wq)*np.clip((G-.04-pq[:,1])/.05,0,1); nd=unit(nq+(nd-nq)*fade[:,None])
a,b,c=(UV[own[:,q]] for q in range(3)); e1,e2=P1[inv[own[:,1]]]-P1[inv[own[:,0]]],P1[inv[own[:,2]]]-P1[inv[own[:,0]]]; d1,d2=b-a,c-a; Ar=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; Ar=np.where(np.abs(Ar)<1e-14,1e-14,Ar); Tu,Tv=unit((e1*d2[:,1:]-e2*d1[:,1:])/Ar[:,None]),unit((e2*d1[:,:1]-e1*d2[:,:1])/Ar[:,None])
Mx=np.stack([Tu,Tv,-nd],2); bad=np.abs(np.linalg.det(Mx))<.05; Mx[bad]=np.eye(3); fl=np.linalg.solve(Mx,-nq[...,None])[:,:2,0]; fl[bad]=0; L_=np.hypot(*fl.T)[:,None]; fl=fl*np.where(L_>.34,(.34+.24*np.tanh((L_-.34)/.24))/np.maximum(L_,1e-6),1); out=np.zeros((W,W,2),'f4'); out[m]=fl   # no slope steeper than light can read
from scipy.ndimage import gaussian_filter as gf; q=gf(m.astype('f4'),.8); out=np.dstack([gf(out[...,c_]*m,.8)/np.maximum(q,1e-3)*m for c_ in (0,1)])
from scipy.ndimage import distance_transform_edt; dist,(rr,cc)=distance_transform_edt(~m,return_indices=True); g_=(~m)&(dist<6); out[g_]=out[rr[g_],cc[g_]]
import os
if sex=='f' and THIN and os.path.exists(f'rel-m-{st}.npz'):      # her ribs in front: the man's, on the same net (her sculpt has the breast there)
    mr=np.load(f'rel-m-{st}.npz')['slope'].astype('f4'); ms=np.zeros((W,W),'f4'); cl=lambda t:np.clip(t,0,1); ms[m]=.9*cl((pq[:,1]-1.26)/.05)*cl((1.535-pq[:,1])/.03)*cl((-.15-nq[:,2])/.3)*cl((.135-np.abs(pq[:,0]))/.02)*(1-.8*np.exp(-((np.abs(pq[:,0])-.082)/.050)**4-((pq[:,1]-1.395)/.050)**4)); ms=gf(ms,2.); out=out*(1-ms[...,None])+mr*ms[...,None]
print('leaning',np.percentile(np.hypot(*fl.T),[50,90,99]).round(3),'found',ok.mean().round(3)); np.savez_compressed(f'rel-{sex}-{st}.npz',move=(P1[inv]-X0).astype('f4'),slope=out.astype('f2'),on=m,linen=lm.astype('f2'),base=X0.astype('f4'))
from PIL import Image; Image.fromarray((np.clip(np.dstack([out*.5+.5,np.full((W,W),.5)]),0,1)*255).astype('u1')).save(f'rel-{sex}-{st}.png')
