import os; WORK=os.environ['ESMARU_WORK']      # the working folder outside the repository
# the game's coarse body, lean, heaviest and starved (Jessie's sculpts of 15 and 16 Dec), carried onto a person's fine skin. Same sums as 011 mhbShape + 055zzh
import json,base64,numpy as np,scipy.sparse as sp
S=WORK; G='/home/user/Esmaru-/game/characters/'
M=json.load(open(S+'/lw/mhb.json')); u=lambda s,t:np.frombuffer(base64.b64decode(s),t); n=M['n']; P0=u(M['pos'],'<f4').reshape(-1,3).astype(float); IDX=u(M['idx'],'<u2').astype(int)
def tgt(t): return u(t[0],'<u2').astype(int),u(t[1],'<i2' if t[3]==16 else 'i1').reshape(-1,3)*t[2]
def add(P,name,w):
    if name in M['t'] and abs(w)>1e-3: i,o=tgt(M['t'][name]); P[i]+=o*w
def macro(sex,fat=.35,fit=.4,eth=(.3,0,.7)):
    P=P0.copy(); g='male' if sex=='m' else 'female'
    for e,w in zip(('african','asian','caucasian'),eth): add(P,f'macro/{e}-{g}-young',w)
    if fit>=.4: add(P,f'uni/{g}-young-maxmuscle-averageweight',(fit-.4)/.6)
    else: add(P,f'uni/{g}-young-minmuscle-averageweight',(.4-fit)/.4)
    if sex=='f': add(P,'breast/averagecup-maxfirmness',.25)
    return P
def sup(sex,f):
    J=json.load(open(G+('woman-base/' if sex=='f' else 'man-base/')+f+'.json')); t=J['target']; D=np.zeros((n,3)); i=u(t['i'],'<u2').astype(int); D[i]=u(t['o'],'<i2').reshape(-1,3)*t['s']; return D,J
r0,rn=M['ranges']['b0']; T=IDX[r0:r0+rn].reshape(-1,3); E=np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]; A=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); deg=np.asarray(A.sum(1)).ravel(); A=sp.diags(1/np.maximum(deg,1))@A
def state(sex,f):
    B,_=sup(sex,'model'); 
    if f=='model': return B
    D=sup(sex,f)[0]-B; k=deg>0
    for _ in range(8): D[k]=(D*.5+(A@D)*.5)[k]
    return B+D
one=json.load(open(S+'/cre/game/characters/parts/one.json')); raw=open(S+'/cre/game/characters/parts/one.bin','rb').read(); blk=lambda k,t:np.frombuffer(raw,t,one['blocks'][k][1],one['blocks'][k][0]); BA=sp.csr_matrix((blk('ba_w','<f4'),blk('ba_ind','<u2'),blk('ba_ptr','<u4')),shape=(one['nb'],n))
if __name__=='__main__':
    for sex in 'fm':
        for f in ('model','fat','starved-mid','starved'):
            C=macro(sex)+state(sex,f); print(sex,f,'height',np.ptp(C[deg>0][:,1]).round(2),'widest',np.ptp(C[deg>0][:,0]).round(2),'largest change from lean',np.abs(state(sex,f)-state(sex,'model')).max().round(3))
    print('BA',BA.shape,np.asarray(BA.sum(1)).ravel().min(),np.asarray(BA.sum(1)).ravel().max())
