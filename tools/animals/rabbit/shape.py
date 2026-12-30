"""The rabbit's body as one closed skin, with the goat's tools (../goat/shape.py): only what it is made of is written here. The skin is the face of the fur, two centimetres outside the animal itself."""
import os,importlib.util
_d=os.path.dirname(os.path.abspath(__file__));_s=importlib.util.spec_from_file_location('goat_shape',os.path.join(_d,'../goat/shape.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
from skeleton import *
cone,ell,loft=_g.cone,_g.ell,_g.loft
def tube(T,c=.52): return [(b+(t-b)*c,f,w,(t-b)*(1-c),(t-b)*c) for f,t,b,w in T]      # from how high it goes, how low, and how wide it is
def describe(buck=False):
    _g.ROWS.clear();_g.LOFTS.clear()
    # ---- trunk: f, top, bottom, half width, from the root of the tail to the breast. An egg, thick end behind
    loft(['pelvis','loin','back','chest'],.045,tube([(-.440,.585,.455,.050),(-.410,.625,.400,.092),(-.350,.668,.352,.132),(-.270,.697,.316,.160),(-.170,.707,.288,.176),(-.070,.698,.266,.180),
        (.030,.677,.252,.172),(.120,.652,.246,.156),(.200,.630,.246,.138),(.270,.606,.262,.116),(.325,.570,.300,.086),(.362,.520,.350,.046)]),.12)
    ell('chest',(0,.300,.255),(.066,.066,.110),-.15,.060)                             # the breast
    # ---- shoulder and foreleg: only the forearm and the paw show below the fur
    cone('scapula',(.050,.555,.190),(.082,.440,.290),.046,.056,.060)
    ell('humerus',(.094,.365,.210),(.046,.085,.075),.5,.055)
    cone('humerus',(.080,.415,.290),(.086,.285,.170),.058,.046,.055)
    cone('radius',(.086,.268,.158),(.080,.180,.176),.0460,.0350,.050);cone('radius',(.080,.180,.176),(.074,.092,.196),.0350,.0265,.034)
    cone('cannon',(.074,.090,.196),(.072,.042,.212),.0262,.0262,.026)
    paw('',.072,.216,.272,.0255,.0125,.022)
    # ---- haunch: a great round thigh, the shank under it, the long foot
    ell('femur',(.112,.460,-.205),(.086,.158,.160),.35,.070)
    cone('femur',(.088,.555,-.292),(.136,.405,-.115),.090,.086,.070)
    ell('tibia',(.142,.390,-.092),(.044,.056,.050),0,.050)                           # knee
    cone('tibia',(.142,.372,-.118),(.134,.262,-.232),.078,.0540,.060);cone('tibia',(.134,.262,-.232),(.125,.182,-.326),.0540,.0330,.036)
    cone('tibia',(.134,.285,-.262),(.126,.205,-.362),.0260,.0160,.030)               # the cord to the heel
    ell('metatarsus',(.125,.186,-.352),(.0280,.0330,.0300),.7,.022)                   # heel
    cone('metatarsus',(.125,.170,-.336),(.119,.092,-.246),.0345,.0320,.030);cone('metatarsus',(.119,.092,-.246),(.115,.042,-.186),.0320,.0320,.028)
    paw('h',.115,-.180,-.072,.0330,.0140,.028)
    # ---- neck: short, lost in the fur between shoulder and head
    loft(['chest','neck1','neck2','neck3','head'],.070,[(.480,.185,.108,.124,.155),(.500,.240,.110,.122,.158),(.540,.290,.102,.110,.144),(.585,.335,.092,.094,.122),(.622,.375,.083,.078,.102),(.650,.410,.075,.062,.084),(.664,.436,.056,.044,.062)],.06)
    # ---- head: s along the face, b out of the forehead, half width, up, down. High in the skull, the line of the nose rounded, blunt in front
    H=[(-.036,-.026,.030,.028,.044),(-.020,-.014,.062,.052,.084),(.002,-.004,.0780,.0640,.110),(.026,.003,.0850,.0680,.124),(.050,.006,.0870,.0680,.129),(.074,.006,.0850,.0655,.127),(.098,.003,.0800,.0625,.120),(.122,-.002,.0725,.0590,.111),(.146,-.007,.0645,.0550,.101),(.166,-.012,.0580,.0505,.090),(.184,-.017,.0510,.0440,.080),(.198,-.023,.0410,.0350,.064),(.2085,-.031,.0260,.0220,.038)]
    loft(['head'],.014,[(*(head(s,b)[1:]),w,u,d) for s,b,w,u,d in H],-.06)
    h=lambda s,b,x=0.: tuple(head(s,b,x));pit=np.arcsin(-HEAD_A[1])
    ell('head',h(.052,.0480,.0500),(.0240,.0150,.0420),pit,.028)                     # brow over the eye
    ell('jaw',h(.070,-.0600,.0460),(.0380,.0600,.0660),pit,.040)                     # the full cheek
    ell('head',h(.116,-.0160,.0560),(.0180,.0300,.0480),pit,.030)                    # under the eye
    ell('head',h(.176,-.0440,.0270),(.0290,.0290,.0360),pit,.024)                    # the pad the whiskers stand in
    ell('head',h(.198,-.0210,.0140),(.0145,.0140,.0140),pit,.012)                    # wing of the nose
    ell('jaw',h(.176,-.0860,.0080),(.0320,.0190,.0420),pit,.030)                     # chin
    E=head(.082,.0120,.0770)                                                         # the eye, 10 mm across between the lids, a seventh of the head (Jessie, 30 Dec 2026, of the first one: "scarily huge"), set in the side of the head
    ell('head',tuple(E+np.array([-.009,0,0])),(.0215,.0270,.0320),pit,.018)
    ell('head',tuple(E+np.array([.0160,0,0])),(.0190,.0135,.0195),pit-.30,.0032,-1)   # the opening between the lids
    ell('jaw',h(.214,-.0745,.000),(.0360,.0012,.0300),pit-.02,.0024,-1)              # the line of the mouth
    ell('head',h(.2110,-.0560,0),(.0018,.0150,.0070),pit,.0050,-1)                   # the split lip
    # ---- the scut, held up against the rump
    cone('tail',(0,.545,-.420),(0,.578,-.462),.036,.038,.030);cone('tailtip',(0,.578,-.462),(0,.628,-.478),.038,.024,.026)
def paw(h,x,f0,f1,w,r,hi):
    """four toes side by side under their fur, the middle two longest"""
    ell(h+'pastern',(x,.034,f0+(f1-f0)*.10),(w*1.02,.0280,(f1-f0)*.42),0,.016)
    for i,(o,l) in enumerate(((-.98,.80),(-.34,1.),(.34,.98),(.98,.76))):
        a=(x+o*w*.62,hi*1.02,f0+(f1-f0)*.18);m=(x+o*w*.80,hi*.92,f0+(f1-f0)*.62*l);e=(x+o*w*.86,r*1.04,f0+(f1-f0)*l-r)
        cone(h+'pastern',a,m,r*1.05,r*1.10,.010);cone(h+'hoof',m,e,r*1.10,r*.92,.007)
_g.describe=describe
packed,snap,field,normals,mirror,_prim,_loft=_g.packed,_g.snap,_g.field,_g.normals,_g.mirror,_g._prim,_g._loft
def cut(step,buck=False): return _g.cut(step,BOXC,buck)
