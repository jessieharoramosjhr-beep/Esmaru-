import os; WORK=os.environ['ESMARU_WORK']      # the working folder outside the repository
import json,numpy as np,sys
from scipy.spatial import cKDTree
S=WORK; R='/home/user/Esmaru-/game/characters/people/'; Q=S+'/merge/game/characters/people/'
def load(root,w):
    J=json.load(open(root+w+'.json')); raw=open(root+w+'.bin','rb').read(); b=J['blocks']; V=np.frombuffer(raw,'u1',b['skin'][1],b['skin'][0]).reshape(-1,48); I=np.frombuffer(raw,'<u4' if J.get('wide') or len(V)>65535 else '<u2',b['skinI'][1]//(4 if len(V)>65535 else 2),b['skinI'][0]).astype(int).reshape(-1,3); return J,raw,V,I
pos=lambda V:V[:,:12].copy().view('<f4').astype(float); uv=lambda V:V[:,16:20].copy().view('<u2').astype(float)/65535
if __name__=='__main__':
    Jm,rm,Vm,Im=load(R,'mateo'); Jr,rr,Vr,Ir=load(Q,'raider'); print(len(Vm),len(Im),len(Vr),len(Ir)); print({k:v for k,v in Jm.items() if k in('layers','joint','head','nh')}, list(Jm.keys()))
    nh=Jm['layers']['from']; pm,pr=pos(Vm),pos(Vr); um,ur=uv(Vm),uv(Vr); print('from',nh,Jm['layers']['n']); print('parts m',np.unique(Vm[:,43],return_counts=True),'r',np.unique(Vr[:,43],return_counts=True))
    B=np.arange(13471,len(Vr)-1765); t=cKDTree(um[nh:nh+Jm['layers']['n']]); d,j=t.query(ur[B]); print('uv gap',np.percentile(d,[50,90,99,100])); a=pr[B]/Jr['dims']['H']; b=pm[nh+j]/Jm['dims']['H']; e=np.linalg.norm(a-b,axis=1); print('place gap (share of height)',np.percentile(e,[50,90,99,100]).round(4))
