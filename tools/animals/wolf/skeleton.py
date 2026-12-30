"""The ash wolf's bones at rest (docs/animals/WOLVES.md): the same 43 bones in the same order as the goat's (../goat/skeleton.py), so the same tools and the same shader carry it.
.70 here is 66 cm at the dog wolf's withers, fur and all: the game makes it .94 times as large (SIZE).
It stands on its toes: 'cannon' is the forefoot from the wrist to the toes, 'pastern' the ball of the paw, 'hoof' the toes. Every place is (x to its right side, y up, f forward), paws on y = 0.
KIND: the dog wolf, the she-wolf (drawn out of him bone by bone: SECOND), the cub."""
import numpy as np
NAME='wolf';KIND=('dog','she','cub');BASE=False
SIZE=.94;HS=1.20
FEET=(.206,-.300);FX=.055;FACE=(.62,.420);FACEB=.095;WITHERS=(.70,.672);LEGY=.30;GAPE=.112;NEARF=6200
BOXC=((0.,-.008,-.560),(.190,.990,.760))                            # where the body is cut out
jawline=lambda s: -.0375-.0135*np.clip((.160-s)/.075,0,1)-.004*np.clip((s-.19)/.02,0,1)
HEAD_O=np.array([0.,.808,.428])
_a=np.array([0.,-.36,.933]);HEAD_A=_a/np.linalg.norm(_a)           # along the face, from the poll to the lips
HEAD_B=np.array([0.,HEAD_A[2],-HEAD_A[1]])                         # out of the forehead
def head(s,b,x=0.): return HEAD_O+HEAD_A*s*HS+HEAD_B*b+np.array([x,0,0])
EARO=head(.006,.030,.043);_e=np.array([.36,.92,.06]);EARD=_e/np.linalg.norm(_e);EARL=.092        # where the ear stands, which way, how long (9 cm)
EYES=(.1000,.0175,.0350)                                            # the eye: along the face, out of it, to the side
MID=[('pelvis',(0,.620,-.290)),('loin',(0,.640,-.155)),('back',(0,.628,.005)),('chest',(0,.585,.165)),
     ('neck1',(0,.595,.262)),('neck2',(0,.668,.325)),('neck3',(0,.738,.380)),('head',tuple(HEAD_O)),('jaw',tuple(head(.050,-.036)))]
SIDE=[('ear',tuple(EARO)),('eartip',tuple(EARO+EARD*EARL*.42)),('lid',tuple(head(*EYES))),
      ('scapula',(.034,.655,.196)),('humerus',(.066,.488,.290)),('radius',(.062,.398,.182)),('cannon',(.054,.152,.198)),('pastern',(.055,.050,.206)),('hoof',(.055,.026,.238)),
      ('femur',(.056,.582,-.290)),('tibia',(.076,.425,-.168)),('metatarsus',(.056,.208,-.372)),('hpastern',(.054,.050,-.322)),('hhoof',(.054,.026,-.290))]
LAST=[('tail',(0,.632,-.384)),('tailtip',(0,.470,-.452)),('belly',(0,.480,-.060)),('udder',(0,.480,-.240)),('horns',tuple(head(.020,.020))),('beard',(0,.520,.320))]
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
# ---- the other two bodies: every bone's piece made longer or thinner about its own joint, and the whole made larger or smaller
_d=lambda x,y,z: np.diag([x,y,z]);_H=np.stack([HEAD_A,HEAD_B,np.array([1.,0,0])]);_h=lambda a,b,x: _H.T@np.diag([a,b,x])@_H
def _along(p,q,k,w):                                                 # k times as long from joint p to joint q, w times as thick
    u=REST[N[q]]-REST[N[p]];u=u*np.array([0,1,1]);u/=np.linalg.norm(u);return w*np.eye(3)+(k-w)*np.outer(u,u)
def _legs(k,w): return {'humerus':_along('humerusR','radiusR',k,w),'radius':_along('radiusR','cannonR',k,w),'cannon':_along('cannonR','pasternR',k,w),'femur':_along('femurR','tibiaR',k,w*1.02),'tibia':_along('tibiaR','metatarsusR',k,w),'metatarsus':_along('metatarsusR','hpasternR',k,w)}
_ear=lambda k,w: w*np.eye(3)+(k-w)*np.outer(EARD,EARD)
# the she-wolf: a little smaller, finer in head and neck
SECOND=(.94,{**_legs(1.01,.94),'pelvis':_d(.96,.98,1.),'loin':_d(.95,.97,1.),'back':_d(.94,.97,1.),'chest':_d(.92,.97,.99),'neck1':_d(.88,.95,.96),'neck2':_d(.88,.96,.95),'neck3':_d(.90,.97,.96),'head':_h(.99,.95,.92),'jaw':_h(.99,.95,.92),'ear':_ear(1.03,1.),'eartip':_ear(1.03,1.),'lid':_h(1.,1.,.94),
 'scapula':_d(.93,1.,.97),'pastern':_d(.94,.96,.95),'hoof':_d(.94,.96,.95),'hpastern':_d(.94,.96,.95),'hhoof':_d(.94,.96,.95),'tail':_d(.95,1.,.95),'tailtip':_d(.95,1.,.95),'belly':_d(.94,.97,1.),'udder':_d(1.,1.,1.),'horns':_h(.99,.95,.92),'beard':np.eye(3)})
# the cub out of the den, eight weeks: short in leg and nose, big in paw and head, the ears not yet full grown
YOUNG=(.48,{**_legs(.86,1.18),'pelvis':_d(1.02,.98,.86),'loin':_d(1.02,.98,.82),'back':_d(1.02,.98,.82),'chest':_d(1.02,.98,.88),'neck1':_d(1.06,.96,.90),'neck2':_d(1.10,.96,.88),'neck3':_d(1.18,1.0,.92),'head':_h(1.12,1.42,1.46),'jaw':_h(1.10,1.32,1.42),'ear':_ear(1.10,1.30),'eartip':_ear(1.05,1.25),'lid':_h(1.24,1.24,1.44),
 'scapula':_d(1.02,.98,.95),'pastern':_d(1.30,1.20,1.18),'hoof':_d(1.30,1.20,1.18),'hpastern':_d(1.28,1.18,1.15),'hhoof':_d(1.28,1.18,1.15),'tail':_d(1.,.80,1.),'tailtip':_d(1.,.80,1.),'belly':_d(1.02,1.,.88),'udder':_d(.8,.8,.8),'horns':_h(1.12,1.42,1.46),'beard':np.eye(3)})
def soft(v):                                                         # how far the rings a bent tube leaves are ironed out: not round the eye, on the lips and on the toes, where every edge is meant
    s=(v-HEAD_O)@HEAD_A/HS;b=(v-HEAD_O)@HEAD_B;x=np.abs(v[:,0]);e=1.35*np.linalg.norm(np.stack([(s-EYES[0])*HS,b-EYES[1],(x-EYES[2])*.6],1),axis=1);st=lambda a,c,q: np.clip((q-a)/(c-a),0,1)
    k=st(.022,.045,e);k=np.minimum(k,np.where(s>.10,st(.006,.016,np.abs(b-jawline(s)+.001)),1.));k=np.where((s>.02)&(v[:,2]>FACE[1])&(v[:,1]>FACE[0]),k*.7,1.);k=np.where(s>.185,k*.3,k);return k*st(.060,.100,v[:,1])
