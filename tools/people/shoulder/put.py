"""weights of both shoulders and the tables into mateo.npz: WH 56 wide, x_girdle"""
import bpy; from sides import *
d=pickle.load(open(ME+'/fit.pkl','rb')); W=d['W']; n=len(Q); K=len(d['f']); SL=np.array(SLOT_:=[[26,28,36,38,40,42,44,46,48,50][:K],[27,29,37,39,41,43,45,47,49,51][:K]])
new=np.zeros((n,56)); new[:,:36]=WH0; new[reg]=W
# each side has shares of its own (sides.py); the joints are the left's in the mirror
r_=np.load(ME+'/sides.npz'); WR,VR,W,VL=r_['WR'],r_['VR'].astype(float),r_['WL'],r_['VL'].astype(float); new[reg]=W; assert (r_['rt']==rt).all(); mid=np.abs(Q[rt,0])<.005; new[rt[~mid]]=WR[~mid][:,swap]
# which way the skin faces: an arrow for each of a point's joints (face.py)
z=dict(np.load(ME+'/mateo.npz',allow_pickle=True)); nh=int(z['nh']); first=np.zeros(n,int); first[inv[::-1]]=np.arange(len(inv))[::-1]; NQ=z['N'][nh:][first].astype(float); NQ/=np.linalg.norm(NQ,axis=1,keepdims=True); FJ=np.full((n,4),-1); FA=np.zeros((n,4,3))
def aim(V,W,N):
    E=ring(); N0=A.normals(face.Pr,face.tr); return arrows(face.Pr,N,W,tilt(V,E,N0),d,np.asarray(face.M1@W),slopes(W,E,N0))
FJ[reg],FA[reg]=aim(VL,W,NQ[reg])
with Side(): pick,g_=aim(VR,WR,NQ[rt]*[-1,1,1])
FJ[rt[~mid]]=swap[pick[~mid]]; FA[rt[~mid]]=(g_*[-1,1,1])[~mid]; print('joints a point',(new>1e-4).sum(1).max())
at_=np.r_[reg[ring_[reg]],rt[ring_[rt]]]; new[at_]=0; new[at_,:36]=WH0[at_]; FJ[at_]=-1; FA[at_]=0   # at the join the body keeps the very row the head has: rounded alike, no crack
V_=np.maximum(z['WH']-np.sort(z['WH'],1)[:,-5:-4],0)[:,:26]
# which limb a point is part of stays what it was before the shoulder had joints of its own: his old clothes are cut by it, and the arms before his own eyes
z['x_part']=np.where(V_.max(1)>1/510,V_.argmax(1),np.argmax(z['W'],1)).astype('i1'); WH=np.zeros((len(z['P']),56),'f4'); WH[:,:36]=z['WH'][:,:36]; WH[nh:]=new[inv]; z['x_part'][np.abs(WH[:,:36]-z['WH'][:,:36]).sum(1)<.004]=-1; z['WH']=WH   # (-1: nothing has changed there)
f=[round(float(v),3) for v in d['f']]; rr=lambda a,k:[round(float(v),k) for v in np.asarray(a).ravel()]
g=dict(soft=SOFT,f=f,slot=SL.tolist(),at=rr(d['at'],4),unit=1e-5,free=[int(round(float(v)*1e5)) for v in np.asarray(d['c']).ravel()],under=[int(round(float(v)*1e5)) for v in np.asarray(d['cu']).ravel()])
z['x_fade_j']=np.r_[np.full((nh,4),-1),FJ[inv]].astype('i1'); z['x_fade']=np.r_[np.zeros((nh,4,3)),rounded(FA[inv])].astype('f4'); print('arrows, 1/m: 99%% %.0f, longest %.0f'%(np.percentile(abs(FA[reg]),99),abs(FA).max())); g['fade']=127*UNIT
# where he stands with his arms lifted, level to the front and rather above level to the side: the light list for afar keeps the points that carry those shoulders too (pack.py, lighter)
def lifted(way):
    p=d['names'].index(way); R=d['Rt'][p]; T_=run_table(d['c'],d['f'],R,d['at']); own=z['W'][nh:][first].astype(float); X=Q.astype(float).copy(); a=own[:,[3,4,18,19,*range(26,41)]].sum(1)>.5; b=own[:,[5,6,20,21,*range(41,56)]].sum(1)>.5; m_=np.array([-1,1,1]); X[a]=Q[a]@R[0].T+R[1]; X[b]=((Q[b]*m_)@R[0].T+R[1])*m_; X[reg]=skin(W,T_,R)
    with Side(): r=skin(WR,T_,R)
    X[rt[~mid]]=(r*m_)[~mid]; return np.r_[z['P'][:nh],X[inv]]
# the shapes of his own that press the skin together over a lifted shoulder (shape.py): bytes, in the game's axes, and the amounts for every way of holding the arm
h_=np.load(ME+'/shape.npz'); SH=np.zeros((n,4,3),'i1'); SH[reg]=h_['BL']*np.array([-1,1,-1],'i1'); SH[rt[~mid]]=(h_['BR']*np.array([1,1,-1],'i1'))[~mid]; z['x_shape']=np.r_[np.zeros((nh,4,3),'i1'),SH[inv]]; g['shape']=dict(unit=1e-9,c=[int(round(float(v)*1e9)) for v in h_['tab'].ravel()]); print('points with shapes',int(SH.any((1,2)).sum()))
z['x_lift']=np.c_[lifted('f3'),lifted('s4')].astype('f4')
z['x_girdle']=np.array(json.dumps(g)); os.makedirs(ME+'/pk',exist_ok=True); np.savez(ME+'/pk/mateo.npz',**z); print('table',len(json.dumps(g))//1024,'KB','f',f)
np.save(ME+'/wh.npy',new)
