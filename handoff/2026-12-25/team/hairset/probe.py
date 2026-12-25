import sys, numpy as np
sys.path.insert(0,'/home/user/Esmaru-/tools/hair')
from lisuna_styles import *
P=Lisuna(S_:='/tmp/claude-0/s/205418869059/scratchpad/work2/lisuna.npz','probe'); H=P.H
az=np.array([0,20,40,60,70,80,90,100,110,130,150,180])*DEG
for th in (50,70,80,84,90,96,100):
    d=direction(az,np.full(len(az),th*DEG)); p=H.on_scalp(d); q,n,h=H.lift(p,0.); print(th, (h*1000).round(1))
# where is the ear: skin points farther out than the bare skull
X=P.skull.reshape(-1,3); v=X-H.C; a,t=angles(v); out=np.linalg.norm(v,axis=1)-H.rad(unit(v)); k=out>.006; print('ear az',np.percentile(np.abs(a[k])/DEG,[1,25,50,75,99]).round(1),'th',np.percentile(t[k]/DEG,[1,25,50,75,99]).round(1))
k=(out>.006)&(np.abs(a)/DEG>60); print('top of the ear', (t[k]/DEG).min().round(1))
print('O', P.O[:7].round(3), 'o', P.o, 'C', P.C)
# back and chest surfaces by height
for y in np.arange(1.44,1.0,-.04):
    print(round(y,2), 'back z', [round(float(P.F.at(P.F.b, np.array([[x,y,0.]]))[0]),3) for x in (0,.03,.06)], 'front z', [round(float(P.F.at(P.F.f, np.array([[x,y,0.]]))[0]),3) for x in (-.12,-.09,-.08,-.06,.06,.08,.09,.12)])
