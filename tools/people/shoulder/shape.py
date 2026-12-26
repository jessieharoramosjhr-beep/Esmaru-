"""what four joints a point cannot do. With the arm right up the skin on the shoulder is pressed together and folds; hung on joints alone it stood up to two centimetres beside the truth there, in hard ledges
that made the shoulder look like a doll's. So his skin also has four shapes of its own (a small move for each point, before the joints take it along), and a table that says how much of each there is for
any way of holding the arm. Found by turns: the shapes for the best amounts, the amounts for the best shapes, counting most what is seen (how high the skin stands) and the arms held high.
With the arms hanging there is none of them. The amounts are the same for both sides, the shapes are not: his body is not. After sides.py, before put.py"""
import bpy; from sides import *
NS=int(os.environ.get('NS','4')); MU,EVENS,FIRM=float(os.environ.get('MU','.6')),float(os.environ.get('EVENS','1')),float(os.environ.get('FIRM','.002')); TOP=127
def blends(d,W):
    """the four joints of each point, blended, in every pose: poses x points x 3 x 3, and where they bring it"""
    X=make.Pr; A_=[]; Y=[]
    for R in d['Rt']:
        T_=run_table(d['c'],d['f'],R,d['at']); w=W[:,[3,4,18,30]].sum(1)[:,None,None]; M=W[:,TRUNK].sum(1)[:,None,None]*np.eye(3)+w*R[0]
        for j,s_ in enumerate(SLOT[0]): M=M+W[:,s_][:,None,None]*T_[j][:,:3]
        A_.append(M); Y.append(skin(W,T_,R))
    return np.array(A_),np.array(Y)
def room(side):
    """where shapes may be: not at the join of the neck, not at the edge of what was worked out, not in the middle of him"""
    X=make.Pr; e=np.sort(np.r_[make.tr[:,:2],make.tr[:,1:],make.tr[:,[2,0]]],1); u,c=np.unique(e,axis=0,return_counts=True); rim=cKDTree(X[np.unique(u[c==1])]).query(X)[0]; k=S(.0,.018,rim)*neck(X*([-1,1,1] if side else 1))*S(.006,.03,X[:,0]); k[ring_[make.reg]]=0; return k
def parts(d,V,W,side):
    M,Y=blends(d,W); N=np.stack([A.normals(v,make.tr) for v in V]); D=V-Y; Nl=np.einsum('piab,pia->pib',M,N); G_=np.einsum('pia,pib->piab',Nl,Nl)+MU*np.einsum('pica,picb->piab',M,M); h=Nl*(N*D).sum(2)[...,None]+MU*np.einsum('pica,pic->pia',M,D); return dict(M=M,Y=Y,V=V,N=N,G=G_,h=h,k=room(side),L=fit.M1)
def shapes(s,c,pw):
    P,n=s['h'].shape[:2]; K=c.shape[1]; H=np.einsum('p,pk,pl,piab->ikalb',pw,c,c,s['G'],optimize=True).reshape(n,3*K,3*K)/P; r=np.einsum('p,pk,pia->ika',pw,c,s['h'],optimize=True).reshape(n,3*K)/P; B=s.get('B',np.zeros((n,K,3)))
    for _ in range(6): B=np.linalg.solve(H+np.eye(3*K)*(EVENS+FIRM),(r+EVENS*(s['L']@B.reshape(n,-1)))[...,None])[...,0].reshape(n,K,3)*s['k'][:,None,None]
    s['B']=B; return B
def amounts(s,B): GB=np.einsum('piab,ikb->pika',s['G'],B,optimize=True); return np.einsum('pika,ila->pkl',GB,B,optimize=True),np.einsum('pia,ika->pk',s['h'],B)
def off(s,B,c):
    q=s['Y']+np.einsum('piab,pib->pia',s['M'],np.einsum('pk,ika->pia',c,B)); k=np.linalg.norm(s['V']-make.Pr,axis=2).max(0)>.004; f=lambda q:(lambda e:'rms %.2f, 95%% %.2f, worst %.1f'%(np.sqrt((e**2).mean()),np.percentile(e,95),e.max()))(abs(((q-s['V'])*s['N']).sum(2))[:,k]*1e3); return q,f(s['Y'])+' -> '+f(q)
if __name__=='__main__':
    d=pickle.load(open(ME+'/fit.pkl','rb')); r=np.load(ME+'/sides.npz'); still=[p for p,(R,t) in enumerate(d['Rt']) if np.trace(R)>2.9999]; assert still; hi=np.array([S(1.5,2.4,np.arccos(np.clip(R[1,1],-1,1))) for R,_ in d['Rt']]); pw=1+3*hi; pw/=pw.mean(); P=len(pw)
    a=parts(d,r['VL'].astype(float),r['WL'],0)
    with Side(): b=parts(d,r['VR'].astype(float),r['WR'],1)
    X=np.concatenate([(np.linalg.solve(np.einsum('pica,picb->piab',s['M'],s['M'])+1e-3*np.eye(3),np.einsum('pica,pic->pia',s['M'],s['V']-s['Y'])[...,None])[...,0]*s['k'][:,None]).reshape(P,-1) for s in (a,b)],1)*np.sqrt(pw)[:,None]; U,_,_=np.linalg.svd(X,full_matrices=False); c=U[:,:NS]/np.sqrt(pw)[:,None]*np.sqrt(P); c-=c[still].mean(0)
    for it in range(16):
        Bs=[shapes(s,c,pw) for s in (a,b)]; m=[amounts(s,B) for s,B in zip((a,b),Bs)]; c=np.linalg.solve(m[0][0]+m[1][0]+np.eye(NS)*1e-7,(m[0][1]+m[1][1])[...,None])[...,0]; c[still]=0; Q_,R_=np.linalg.qr(c); c=Q_*np.sqrt(P)
        for s in (a,b): s['B']=np.einsum('kl,ila->ika',R_/np.sqrt(P),s['B'])
    BL,BR=[shapes(s,c,pw) for s in (a,b)]; top=np.maximum(abs(BL).max((0,2)),abs(BR).max((0,2))); BL,BR=[np.round(B/top[None,:,None]*TOP).astype('i1') for B in (BL,BR)]; c=c*top/TOP
    # the amounts for any turn of the arm: a constant and one number for each way of holding it, as for the joints
    at=np.stack([F3@R@F3 for R,_ in d['Rt']]); D=np.zeros((P,NS,12)); D[:,:,0]=c; tab=table(at,D,1e-3)[:,:,0].T; run=lambda R:tab[0]+basis(F3@R@F3,at)@tab[1:]; tab[0]-=run(np.eye(3)); cc=np.array([run(R) for R,_ in d['Rt']])
    print('his left: ',off(a,BL,cc)[1])
    with Side(): print('his right:',off(b,BR,cc)[1])
    print('shapes reach, mm',(top*1e3).round(1),'times at most',(abs(cc).max(0)*TOP/top).round(1),'on',int(abs(BL).any((1,2)).sum()),'+',int(abs(BR).any((1,2)).sum()),'points')
    from scipy.spatial.transform import Rotation as Ro
    for nm,ax in (('front',[-1,0,0]),('side',[0,0,1])): print(nm,'every 15 degrees',[(run(Ro.from_rotvec(np.array(ax)*np.radians(g)).as_matrix())*TOP/top).round(1).tolist() for g in range(0,181,15)])
    np.savez(ME+'/shape.npz',BL=BL,BR=BR,tab=tab,c=cc)
