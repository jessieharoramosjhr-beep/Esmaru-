"""The horse's bones at rest: the Castilian riding horse of the 1400s (docs/animals/HORSES.md), 1.47 m at the withers here; the game
scales it for each breed. Measured on photographs of real horses standing side on, joint angles after goniometer studies.
Every place is (x to its right side, y up, f forward), metres, hooves on y = 0. The game looks along -z: z = -f (export.py).
The order of the bones is the order in source/main/055zzzzzzzy-horse.js."""
import numpy as np

HEAD_O=np.array([0.,1.775,.955])                         # where the skull turns on the first neck bone
_a=np.array([0.,-.743,.669]);HEAD_A=_a/np.linalg.norm(_a)     # along the face, from the poll to the lips
HEAD_B=np.array([0.,HEAD_A[2],-HEAD_A[1]])               # out of the forehead
def head(s,b,x=0.): return HEAD_O+HEAD_A*s+HEAD_B*b+np.array([x,0,0])
EYE=head(.185,.004,.0840);EYER=.0225
def eyeframe(): u=lambda a: a/np.linalg.norm(a);ax=u(np.array([.90,.12,.42]));fw=HEAD_A*.829+HEAD_B*.559;fw=u(fw-ax*(fw@ax));up=np.cross(ax,fw);return ax,fw,(up if up[1]>0 else -up)      # out of the eye, toward its inner corner (34 degrees flatter than the face, from photographs), up
EYEF=eyeframe()

MID=[('pelvis',(0,1.300,-.480)),('loin',(0,1.300,-.280)),('back',(0,1.285,.000)),('chest',(0,1.230,.300)),
     ('neck1',(0,1.250,.500)),('neck2',(0,1.390,.670)),('neck3',(0,1.570,.815)),('head',tuple(HEAD_O)),('jaw',tuple(head(.090,-.050)))]
SIDE=[('ear',tuple(head(.012,.030,.046))),('eartip',tuple(head(-.060,.066,.060))),('lid',tuple(EYE)),
      ('scapula',(.075,1.350,.380)),('humerus',(.150,1.020,.620)),('radius',(.158,.880,.400)),('cannon',(.130,.455,.455)),('pastern',(.126,.205,.447)),('hoof',(.126,.085,.500)),
      ('femur',(.130,1.120,-.560)),('tibia',(.178,.910,-.390)),('metatarsus',(.130,.575,-.700)),('hpastern',(.126,.205,-.715)),('hhoof',(.126,.085,-.665))]
LAST=[('tail1',(0,1.335,-.735)),('tail2',(0,1.265,-.810)),('tail3',(0,1.110,-.840)),('tail4',(0,.930,-.850)),('tail5',(0,.740,-.850)),
      ('belly',(0,.900,-.060)),('nose',tuple(head(.500,-.010))),('lip',tuple(head(.500,-.080)))]
BONES=[n for n,_ in MID];REST=[p for _,p in MID]
for s,t in ((1,'R'),(-1,'L')):
    for n,p in SIDE: BONES.append(n+t);REST.append((p[0]*s,p[1],p[2]))
for n,p in LAST: BONES.append(n);REST.append(p)
REST=np.array(REST,float);N={n:i for i,n in enumerate(BONES)}
_par={'pelvis':-1,'loin':'pelvis','back':'loin','chest':'back','neck1':'chest','neck2':'neck1','neck3':'neck2','head':'neck3','jaw':'head',
      'ear':'head','eartip':'ear','lid':'head','scapula':'chest','humerus':'scapula','radius':'humerus','cannon':'radius','pastern':'cannon','hoof':'pastern',
      'femur':'pelvis','tibia':'femur','metatarsus':'tibia','hpastern':'metatarsus','hhoof':'hpastern','tail1':'pelvis','tail2':'tail1','tail3':'tail2','tail4':'tail3','tail5':'tail4','belly':'back','nose':'head','lip':'jaw'}
def _p(n):
    b=n[:-1] if n[-1] in 'RL' and n[:-1] in _par else n;q=_par[b]
    if q==-1: return -1
    return N[q+n[-1]] if q+n[-1] in N and b!=n else N[q]
PARENT=[_p(n) for n in BONES]
