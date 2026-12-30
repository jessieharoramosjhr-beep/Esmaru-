"""The rabbit's bones at rest (docs/animals/RABBITS.md): the same 43 bones in the same order as the goat's (../goat/skeleton.py), so the same tools and the same shader carry it.
It is built at four times its size: .60 here is 15 cm. The game makes it a quarter as large (SIZE).
It stands here as in the middle of a hop, half way between sitting (all joints folded, the long hind foot flat) and the stretched leap, so that no joint has to bend far either way.
Every place is (x to its right side, y up, f forward), feet on y = 0. KIND: the wild rabbit, the lean dune hare (drawn out of the rabbit bone by bone: SECOND), the kitten."""
import numpy as np
NAME='rabbit';KIND=('rabbit','hare','kit');BASE=False
SIZE=.25;HS=1.27
FEET=(.232,-.135);FX=(.072,.115);FACE=(.40,.455);FACEB=.150;WITHERS=(.62,.70);LEGY=.24;NEARF=6000
BOXC=((0.,-.006,-.560),(.260,.900,.760))                            # where the body is cut out
jawline=lambda s: -.0700-.020*np.clip((.165-s)/.08,0,1)
HEAD_O=np.array([0.,.655,.425])
_a=np.array([0.,-.52,.85]);HEAD_A=_a/np.linalg.norm(_a)            # along the face, from the poll to the lips
HEAD_B=np.array([0.,HEAD_A[2],-HEAD_A[1]])                         # out of the forehead
def head(s,b,x=0.): return HEAD_O+HEAD_A*s*HS+HEAD_B*b+np.array([x,0,0])
EARO=head(.004,.052,.034);_e=np.array([.20,.90,-.36]);EARD=_e/np.linalg.norm(_e);EARL=.262      # where the ear stands, which way, how long (6.5 cm)
MID=[('pelvis',(0,.585,-.300)),('loin',(0,.615,-.170)),('back',(0,.590,-.010)),('chest',(0,.530,.150)),
     ('neck1',(0,.520,.265)),('neck2',(0,.572,.320)),('neck3',(0,.617,.372)),('head',tuple(HEAD_O)),('jaw',tuple(head(.050,-.060)))]
SIDE=[('ear',tuple(EARO)),('eartip',tuple(EARO+EARD*EARL*.42)),('lid',tuple(head(.082,.012,.0770))),
      ('scapula',(.040,.580,.200)),('humerus',(.076,.420,.312)),('radius',(.086,.262,.150)),('cannon',(.074,.088,.196)),('pastern',(.072,.038,.212)),('hoof',(.072,.020,.240)),
      ('femur',(.085,.560,-.300)),('tibia',(.150,.385,-.080)),('metatarsus',(.125,.170,-.338)),('hpastern',(.115,.040,-.185)),('hhoof',(.115,.022,-.130))]
LAST=[('tail',(0,.545,-.430)),('tailtip',(0,.575,-.475)),('belly',(0,.400,-.060)),('udder',(0,.380,-.260)),('horns',tuple(head(.004,.0))),('beard',(0,.470,.340))]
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
def _legs(k,w): return {'humerus':_along('humerusR','radiusR',k,w),'radius':_along('radiusR','cannonR',k*1.05,w),'cannon':_along('cannonR','pasternR',k,w),'femur':_along('femurR','tibiaR',k,w*1.02),'tibia':_along('tibiaR','metatarsusR',k*1.03,w),'metatarsus':_along('metatarsusR','hpasternR',k*1.02,w)}
_ear=lambda k,w: w*np.eye(3)+(k-w)*np.outer(EARD,EARD)
# the hare: a tenth larger, lean, long in leg and ear [S: Lepus against Oryctolagus, RABBITS.md 2]
SECOND=(1.06,{**_legs(1.17,.93),'pelvis':_d(.86,.95,1.02),'loin':_d(.84,.93,1.06),'back':_d(.84,.93,1.06),'chest':_d(.88,.95,1.03),'neck1':_d(.88,1.02,1.04),'neck2':_d(.88,1.04,1.02),'neck3':_d(.92,1.02,1.),'head':_h(1.05,.97,.93),'jaw':_h(1.05,.97,.93),'ear':_ear(1.42,1.04),'eartip':_ear(1.42,1.04),'lid':_h(1.04,1.04,1.),
 'scapula':_d(.88,1.05,.95),'pastern':_d(.95,1.,1.05),'hoof':_d(.95,1.,1.05),'hpastern':_d(.95,1.,1.05),'hhoof':_d(.95,1.,1.05),'tail':_d(1.,1.15,1.),'tailtip':_d(1.,1.2,1.),'belly':_d(.84,.90,1.05),'udder':_d(.9,.9,.9),'horns':_h(1.05,.97,.93),'beard':np.eye(3)})
# the kitten out of the burrow: about half as long, big head and eyes, short ears, short nose
YOUNG=(.56,{**_legs(.96,1.10),'pelvis':_d(.92,.92,.82),'loin':_d(.90,.90,.80),'back':_d(.90,.90,.80),'chest':_d(.94,.92,.88),'neck1':_d(1.05,.95,.92),'neck2':_d(1.10,.95,.92),'neck3':_d(1.16,1.0,.98),'head':_h(1.06,1.34,1.38),'jaw':_h(1.03,1.26,1.36),'ear':_ear(.90,1.16),'eartip':_ear(.90,1.16),'lid':_h(1.16,1.16,1.36),
 'scapula':_d(.94,.98,.92),'pastern':_d(1.15,1.1,1.05),'hoof':_d(1.15,1.1,1.05),'hpastern':_d(1.15,1.1,1.02),'hhoof':_d(1.15,1.1,1.02),'tail':_d(1.1,1.1,1.1),'tailtip':_d(1.1,1.1,1.1),'belly':_d(.90,.90,.86),'udder':_d(.8,.8,.8),'horns':_h(1.06,1.34,1.38),'beard':np.eye(3)})
def soft(v):                                                         # how far the rings a bent tube leaves are ironed out: not round the eye, on the lips and on the toes, where every edge is meant
    s=(v-HEAD_O)@HEAD_A/HS;b=(v-HEAD_O)@HEAD_B;x=np.abs(v[:,0]);e=1.35*np.linalg.norm(np.stack([(s-.082)*HS,b-.012,(x-.077)*.6],1),axis=1);st=lambda a,c,q: np.clip((q-a)/(c-a),0,1)
    k=st(.040,.075,e);k=np.minimum(k,np.where(s>.13,st(.010,.026,np.abs(b-jawline(s)+.002)),1.));k=np.where((s>.02)&(v[:,2]>FACE[1])&(v[:,1]>FACE[0]),k*.8,1.);return k*st(.050,.090,v[:,1])
def NOSE(v):                                                         # how much a point belongs to the tip of the nose, which twitches (the bone other animals carry their horns on)
    s=(v-HEAD_O)@HEAD_A/HS;b=(v-HEAD_O)@HEAD_B;st=lambda a,c,q: np.clip((q-a)/(c-a),0,1);k=st(.132,.172,s)*st(-.066,-.040,b)*(np.abs(v[:,0])<.06);return k*k*(3-2*k)
