"""The black bull's bones at rest: a wild bull (docs/animals/BULLS.md), the same 43 bones in the same order as the goat's (../goat/skeleton.py), so the same tools and the same shader carry it.
It is built at two fifths of its size: .70 here is 1.75 m at the withers. The game makes it 2.5 times as large (SIZE).
Every place is (x to its right side, y up, f forward), hooves on y = 0."""
import numpy as np
NAME='bull';KIND=('bull','cow','calf');BASE=True
SIZE=2.5;HS=1.22                                                    # HS: how long the face is against the goat's plan of a face (s runs from the poll, 0, to the lips, .207)
FEET=(.202,-.296);FX=.067;FACE=(.50,.475);WITHERS=(.712,.690)
jawline=lambda s: -.0475-.040*np.clip((.150-s)/.10,0,1)-.004*np.clip((s-.19)/.03,0,1)
HEAD_O=np.array([0.,.728,.500])
_a=np.array([0.,-.74,.67]);HEAD_A=_a/np.linalg.norm(_a)            # along the face, from the poll to the lips
HEAD_B=np.array([0.,HEAD_A[2],-HEAD_A[1]])                         # out of the forehead
def head(s,b,x=0.): return HEAD_O+HEAD_A*s*HS+HEAD_B*b+np.array([x,0,0])
MID=[('pelvis',(0,.610,-.300)),('loin',(0,.632,-.155)),('back',(0,.622,.010)),('chest',(0,.565,.175)),
     ('neck1',(0,.575,.290)),('neck2',(0,.635,.368)),('neck3',(0,.688,.438)),('head',tuple(HEAD_O)),('jaw',tuple(head(.034,-.048)))]
SIDE=[('ear',tuple(head(.018,-.012,.060))),('eartip',tuple(head(.012,-.016,.122))),('lid',tuple(head(.068,.012,.0560))),
      ('scapula',(.046,.672,.215)),('humerus',(.090,.478,.310)),('radius',(.084,.392,.188)),('cannon',(.070,.208,.194)),('pastern',(.067,.088,.186)),('hoof',(.067,.040,.214)),
      ('femur',(.074,.556,-.302)),('tibia',(.102,.420,-.184)),('metatarsus',(.070,.250,-.334)),('hpastern',(.067,.088,-.312)),('hhoof',(.067,.040,-.284))]
LAST=[('tail',(0,.652,-.386)),('tailtip',(0,.452,-.424)),('belly',(0,.430,-.060)),('udder',(0,.436,-.225)),('horns',tuple(head(.004,.0))),('beard',(0,.520,.345))]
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
