"""The goat's bones at rest: the islanders' own goat (the Caldera de Taburiente and Desertas goats, docs/animals/GOATS.md),
69 cm at the withers here; the game scales the doe to 64 and the buck to 72.
Every place is (x to its right side, y up, f forward), metres, hooves on y = 0. The game looks along -z: z = -f (export.py).
The numbers of the bones are the numbers in source/main/055zzzzzzzx-goat.js (BONES there is this list)."""
import numpy as np

NAME='goat';KIND=('doe','buck','kid');BASE=False        # the files' name; the three bodies: the first is modelled (buck=BASE), the second drawn out of it, the third grown down from it
SIZE=1.;HS=.93                                            # how much larger the game makes it; how long the face is along s
FEET=(.195,-.287);FX=.064;FACE=(.58,.40);WITHERS=(.69,.70)   # where the feet stand (forward; to the side), the face lies over and before this, how high the shoulder of the first two is
jawline=lambda s: -.0325-.02*np.clip((.150-s)/.09,0,1)-.004*np.clip((s-.19)/.03,0,1)      # between upper and lower jaw, out of the face

HEAD_O=np.array([0.,.822,.418])                    # where the skull turns on the first neck bone
_a=np.array([0.,-.60,.80]);HEAD_A=_a/np.linalg.norm(_a)   # along the face, from the poll to the lips
HEAD_B=np.array([0.,HEAD_A[2],-HEAD_A[1]])         # out of the forehead
def head(s,b,x=0.): return HEAD_O+HEAD_A*s*HS+HEAD_B*b+np.array([x,0,0])

MID=[('pelvis',(0,.600,-.290)),('loin',(0,.625,-.150)),('back',(0,.610,.010)),('chest',(0,.560,.170)),
     ('neck1',(0,.555,.265)),('neck2',(0,.655,.325)),('neck3',(0,.745,.378)),('head',tuple(HEAD_O)),('jaw',tuple(head(.030,-.030)))]
SIDE=[('ear',tuple(head(.020,.010,.042))),('eartip',tuple(head(.004,.022,.108))),('lid',tuple(head(.080,.013,.0445))),
      ('scapula',(.040,.650,.200)),('humerus',(.078,.487,.292)),('radius',(.074,.388,.180)),('cannon',(.066,.212,.188)),('pastern',(.064,.086,.180)),('hoof',(.064,.036,.204)),
      ('femur',(.068,.548,-.292)),('tibia',(.092,.416,-.176)),('metatarsus',(.066,.246,-.322)),('hpastern',(.064,.086,-.302)),('hhoof',(.064,.036,-.277))]
LAST=[('tail',(0,.650,-.375)),('tailtip',(0,.655,-.430)),('belly',(0,.440,-.060)),('udder',(0,.440,-.235)),('horns',tuple(head(.030,.045))),('beard',tuple(head(.135,-.040)))]
BONES=[n for n,_ in MID];REST=[p for _,p in MID]
for s,t in ((1,'R'),(-1,'L')):
    for n,p in SIDE: BONES.append(n+t);REST.append((p[0]*s,p[1],p[2]))
for n,p in LAST: BONES.append(n);REST.append(p)
REST=np.array(REST,float);N={n:i for i,n in enumerate(BONES)}
_par={'pelvis':-1,'loin':'pelvis','back':'loin','chest':'back','neck1':'chest','neck2':'neck1','neck3':'neck2','head':'neck3','jaw':'head',
      'ear':'head','eartip':'ear','lid':'head','scapula':'chest','humerus':'scapula','radius':'humerus','cannon':'radius','pastern':'cannon','hoof':'pastern',
      'femur':'pelvis','tibia':'femur','metatarsus':'tibia','hpastern':'metatarsus','hhoof':'hpastern','tail':'pelvis','tailtip':'tail','belly':'back','udder':'pelvis','horns':'head','beard':'jaw'}
def _p(n):
    b=n[:-1] if n[-1] in 'RL' and n[:-1] in _par else n;q=_par[b]
    if q==-1: return -1
    return N[q+n[-1]] if q+n[-1] in N and b!=n else N[q]
PARENT=[_p(n) for n in BONES]
if __name__=='__main__':
    for i,(n,p) in enumerate(zip(BONES,REST)): print(i,n,PARENT[i],np.round(p,3))
