import json,base64,numpy as np
from rend import *
S='/tmp/claude-0/s/205418869059/scratchpad/'
M=json.load(open('mhb.json')); b=lambda s,t:np.frombuffer(base64.b64decode(s),t)
pos=b(M['pos'],'<f4').reshape(-1,3).astype(float); idx=b(M['idx'],'<u2').astype(int); print(M['ranges'],M['foot'])
T={k:(b(v[0],'<u2').astype(int),b(v[1],'<i2' if v[3]==16 else 'i1').reshape(-1,3)*v[2]) for k,v in M['t'].items()}
t=np.load(S+'work2/template-bare.npz',allow_pickle=True); print({k:t[k].shape for k in t.files if hasattr(t[k],'shape')})
bW=t['bW']; print(np.round(bW.sum(0),0))
print({k:np.round(v,3).tolist() for k,v in M['J'].items()})
np.savez('mhb.npz',pos=pos,idx=idx)
def build(w):
    P=pos.copy();J={k:np.array(v,float) for k,v in M['J'].items()}
    for n,k in w.items():
        i,d=T[n];P[i]+=d*k
        for q,v in M['JT'].get(n,{}).items(): J[q]+=np.array(v)*k
    return P,J
r=M['ranges']['b0'];I=idx[r[0]:r[0]+r[1]].reshape(-1,3)
print(I.shape)
A={'macro/caucasian-male-young':.94,'macro/african-male-young':.06}
sets=[('avg',{**A}),('maxmus',{**A,'uni/male-young-maxmuscle-averageweight':1.}),('mus+minw',{**A,'uni/male-young-maxmuscle-averageweight':.6,'uni/male-young-averagemuscle-minweight':.6}),('+v+pec',{**A,'uni/male-young-maxmuscle-averageweight':.6,'uni/male-young-averagemuscle-minweight':.5,'torso/torso-vshape-incr':.5,'torso/torso-muscle-pectoral-incr':.7})]
ims=[]
for n,w in sets:
    P,J=build(w);P=P*.1;P[:,1]-=P[:,1].min();N=normals(P,I)
    if (N*(P-P.mean(0))).sum()<0:N=-N
    for y in (0,np.pi/2,np.pi):
        im,_=clay(P,I,N,y,np.array([0,.85,0]),470,330,860,dist=5);ImageDraw.Draw(im).text((8,8),n,fill=(255,255,255));ims.append(im)
sheet(ims,6).save('../bodies.jpg',quality=90)
