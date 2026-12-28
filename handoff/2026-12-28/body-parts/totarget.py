"""the new starved bodies as shape targets for the body that is live in the game (055zzh): the coarse body's points are found that carry the drawn skin, and written as starved.json / starved-mid.json"""
import sys; sys.path.insert(0,'.'); sys.dont_write_bytecode=True
import numpy as np,json,base64,scipy.sparse as sp
from scipy.sparse.linalg import splu
from reg import *; from coarse import *
from scipy.spatial import cKDTree
OUT=sys.argv[1]; NB=one['nb']; f64=lambda s,t:np.frombuffer(base64.b64decode(s),t)
def new(sex,st,X1):
    who={'m':'man','f':'woman'}[sex]; z=np.load(f'x/{who}-{st}/full-rest.npz'); D=load(Q,'raider' if sex=='m' else 'ralena-sister')[0]['dims']; k=D['mbS']
    C=z['C'].astype(float); g=np.c_[-C[:,0]*k,(C[:,1]-D['mbF'])*k,-(C[:,2]-D['mbZ'])*k]; B=sp.csr_matrix(BA)[:NB]; F=z['CF']; n=len(C); want=X1-B@g
    A=sp.coo_matrix((np.ones(6*len(F)),(F[:,[0,1,2,1,2,0]].ravel(),F[:,[1,2,0,0,1,2]].ravel())),shape=(n,n)).tocsr(); A.data[:]=1; d=np.maximum(np.asarray(A.sum(1)).ravel(),1); L=sp.eye(n)-sp.diags(1/d)@A
    M=(B.T@B+.03*(L.T@L)+1e-5*sp.eye(n)).tocsc(); s=splu(M); Dg=np.stack([s.solve(B.T@want[:,i]) for i in range(3)],1); e=np.linalg.norm(B@Dg-want,axis=1)*1000; print(who,st,'off the drawn skin, mm: half',e.mean().round(2),'nine in ten',np.percentile(e,90).round(2),'most',e.max().round(1),'| moved most',(np.linalg.norm(Dg,axis=1).max()*1000).round(0))
    return np.c_[-Dg[:,0]/k,Dg[:,1]/k,-Dg[:,2]/k],C
def skin(sex,C1):
    """how far each point of the detailed skin stands off the coarse body once starved (along the body's own lean), one list per level of detail: ribs, spine, hip rims"""
    who={'m':'man','f':'woman'}[sex]; g=f'{OUT}/game/characters/{who}-base/'; J=json.load(open(g+'model.json')); raw=open(g+'skin.bin','rb').read(); z=np.load(f'x/{who}-starved/full-rest.npz'); F=z['CF']; Dm=load(Q,'raider' if sex=='m' else 'ralena-sister')[0]['dims']; k=Dm['mbS']
    P=np.load(f'over-{sex}-starved.npz')['P'].astype(float); P=np.c_[-P[:,0]/k,P[:,1]/k+Dm['mbF'],-P[:,2]/k+Dm['mbZ']]; N=np.zeros_like(C1); fn=np.cross(C1[F[:,1]]-C1[F[:,0]],C1[F[:,2]]-C1[F[:,0]]); [np.add.at(N,F[:,i],fn) for i in range(3)]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-20; N*=np.sign((N*(C1-C1.mean(0))).sum()); t=cKDTree(P); out=[]
    for L in J['lods']:
        nv=L['nv']; o=L['offset']; tri=np.frombuffer(raw,'<u2',nv,o).astype(int); uv=np.frombuffer(raw,'<u2',2*nv,o+2*nv).reshape(-1,2)/65535; of=np.frombuffer(raw,'<i2',3*nv,o+6*nv).reshape(-1,3)/J['offQ']; w=np.c_[uv,1-uv.sum(1)]; T=F[tri]; S0=(C1[T]*w[...,None]).sum(1); Nn=(N[T]*w[...,None]).sum(1); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
        d,q=t.query(S0,k=8); h=np.exp(-(d/(.004/k))**2)+1e-9; h/=h.sum(1,keepdims=True); on=(((P[q]-S0[:,None])*Nn[:,None]).sum(-1)*h).sum(1); far=d[:,0]*k>.010; on[far]=of[far,0]; print('  skin',nv,'stands off, mm (half, nine in ten, most):',(np.percentile(np.abs(on),[50,90,100])*k*1000).round(1),'kept as it was',int(far.sum())); out.append(base64.b64encode(np.clip(np.round(on*J['offQ']),-32767,32767).astype('<i2').tobytes()).decode())
    return out
for sex in 'mf':
    who={'m':'man','f':'woman'}[sex]
    for st,rel in (('starved','starved'),('starved-mid','half')):
        r=np.load(f'rel-{sex}-{rel}.npz'); X1=(r['base']+r['move']).astype(float); D,C=new(sex,st,X1); p=f'{OUT}/game/characters/{who}-base/{st}.json'; j=json.load(open(p)); t=j['target']; i=f64(t['i'],'<u2').astype(int); o=f64(t['o'],'<i2').reshape(-1,3).astype(float)*t['s']
        T=np.zeros((max(i.max()+1,len(D)),3)); T[i]=o; T[:len(D)]+=D; nz=np.where(np.abs(T).max(1)>1e-6)[0]; sc=np.abs(T).max()/32000; j['target']={'i':base64.b64encode(nz.astype('<u2').tobytes()).decode(),'o':base64.b64encode(np.round(T[nz]/sc).astype('<i2').tobytes()).decode(),'s':sc}; j['sm']=0
        if st=='starved': j['off']=skin(sex,C+D)
        j['note']=("Jessie's starved "+who+", drawn over a real skeleton (28 Dec 2026)" if st=='starved' else "half way between Jessie's half-starved "+who+" and the starved one of 28 Dec 2026")+": target only. tools/people/starved, docs/plans/BODY-TYPES.md"; json.dump(j,open(p,'w'),separators=(',',':'))
