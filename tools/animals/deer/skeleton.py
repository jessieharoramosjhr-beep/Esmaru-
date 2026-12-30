"""The deer's bones at rest: a small red deer of the Barbary kind (docs/animals/DEER.md), the same 43 bones in the same order as the goat's (../goat/skeleton.py), so the same tools and the same shader carry it.
.70 here is 1.10 m at the stag's withers: the game makes it 1.57 times as large (SIZE).
Every place is (x to its right side, y up, f forward), hooves on y = 0."""
import numpy as np
NAME='deer';KIND=('stag','hind','calf');BASE=True
SIZE=1.57;HS=1.10                                                   # HS: how long the face is against the goat's plan of a face (s runs from the poll, 0, to the lips, .207)
FEET=(.206,-.297);FX=.058;FACE=(.655,.425);WITHERS=(.700,.672)
jawline=lambda s: -.0322-.022*np.clip((.150-s)/.09,0,1)-.004*np.clip((s-.19)/.03,0,1)
HEAD_O=np.array([0.,.882,.440])
_a=np.array([0.,-.52,.854]);HEAD_A=_a/np.linalg.norm(_a)           # along the face, from the poll to the lips
HEAD_B=np.array([0.,HEAD_A[2],-HEAD_A[1]])                         # out of the forehead
def head(s,b,x=0.): return HEAD_O+HEAD_A*s*HS+HEAD_B*b+np.array([x,0,0])
MID=[('pelvis',(0,.622,-.298)),('loin',(0,.640,-.155)),('back',(0,.626,.008)),('chest',(0,.585,.172)),
     ('neck1',(0,.590,.276)),('neck2',(0,.694,.340)),('neck3',(0,.796,.394)),('head',tuple(HEAD_O)),('jaw',tuple(head(.030,-.036)))]
SIDE=[('ear',tuple(head(.014,.006,.044))),('eartip',tuple(head(-.026,.040,.112))),('lid',tuple(head(.080,.0130,.0490))),
      ('scapula',(.040,.660,.206)),('humerus',(.076,.505,.300)),('radius',(.070,.410,.190)),('cannon',(.061,.242,.198)),('pastern',(.058,.092,.190)),('hoof',(.058,.038,.213)),
      ('femur',(.064,.566,-.300)),('tibia',(.086,.440,-.180)),('metatarsus',(.061,.284,-.342)),('hpastern',(.058,.092,-.314)),('hhoof',(.058,.038,-.288))]
LAST=[('tail',(0,.664,-.372)),('tailtip',(0,.628,-.404)),('belly',(0,.470,-.060)),('udder',(0,.470,-.240)),('horns',tuple(head(.024,.030))),('beard',(0,.520,.335))]
BONES=[n for n,_ in MID];REST=[p for _,p in MID]
for s,t in ((1,'R'),(-1,'L')):
    for n,p in SIDE: BONES.append(n+t);REST.append((p[0]*s,p[1],p[2]))
for n,p in LAST: BONES.append(n);REST.append(p)
REST=np.array(REST,float);N={n:i for i,n in enumerate(BONES)}
_par={'pelvis':-1,'loin':'pelvis','back':'loin','chest':'back','neck1':'chest','neck2':'neck1','neck3':'neck2','head':'neck3','jaw':'head',
      'ear':'head','eartip':'ear','lid':'head','scapula':'chest','humerus':'scapula','radius':'humerus','cannon':'radius','pastern':'cannon','hoof':'pastern',
      'femur':'pelvis','tibia':'femur','metatarsus':'tibia','hpastern':'metatarsus','hhoof':'hpastern','tail':'pelvis','tailtip':'tail','belly':'back','udder':'pelvis','horns':'head','beard':'neck1'}
def _p(n):
    b=n[:-1] if n[-1] in 'RL' and n[:-1] in _par else n;q=_par[b]
    if q==-1: return -1
    return N[q+n[-1]] if q+n[-1] in N and b!=n else N[q]
PARENT=[_p(n) for n in BONES]
