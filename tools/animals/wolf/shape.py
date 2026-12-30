"""The wolf's body as one closed skin, with the goat's tools (../goat/shape.py): only what it is made of is written here. The skin is the face of the fur: three centimetres outside the animal on neck and shoulders, hardly any on face and shanks."""
import os,importlib.util
_d=os.path.dirname(os.path.abspath(__file__));_s=importlib.util.spec_from_file_location('goat_shape',os.path.join(_d,'../goat/shape.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
from skeleton import *
cone,ell,loft=_g.cone,_g.ell,_g.loft
def tube(T,c=.58): return [(b+(t-b)*c,f,w,(t-b)*(1-c),(t-b)*c) for f,t,b,w in T]      # from how high it goes, how low, and how wide it is
def describe(buck=False):
    _g.ROWS.clear();_g.LOFTS.clear()
    # ---- trunk: f, top, bottom, half width, from the root of the tail to the breast. Deep and narrow in front, drawn up behind, the back straight, the croup sloping
    loft(['pelvis','loin','back','chest'],.030,tube([(-.392,.632,.540,.034),(-.356,.662,.500,.062),(-.300,.684,.470,.080),(-.220,.692,.452,.086),(-.130,.690,.436,.090),(-.045,.688,.412,.0945),
        (.040,.689,.390,.0965),(.115,.694,.374,.0950),(.180,.700,.368,.0885),(.235,.697,.378,.0800),(.285,.674,.404,.0690),(.325,.632,.446,.0520),(.350,.585,.494,.0280)]),.14)
    ell('chest',(0,.412,.235),(.042,.044,.100),-.14,.050)                            # breastbone and the fur on it
    ell('loin',(.142,.590,-.190),(.056,.056,.056),.35,.055,-1)                       # the hollow of the flank
    # ---- shoulder and foreleg: long, straight, close together
    cone('scapula',(.034,.650,.190),(.060,.505,.272),.028,.036,.046)
    ell('humerus',(.072,.458,.212),(.029,.062,.054),.55,.040)                        # triceps
    cone('humerus',(.060,.488,.272),(.064,.402,.198),.034,.029,.046)
    ell('chest',(.028,.480,.300),(.036,.060,.036),.1,.048)
    cone('radius',(.063,.398,.182),(.060,.320,.192),.0290,.0232,.024);cone('radius',(.060,.320,.192),(.0545,.176,.199),.0225,.0158,.018)
    ell('radius',(.063,.412,.150),(.0110,.0180,.0120),0,.016)                        # point of the elbow
    cone('radius',(.062,.372,.166),(.056,.190,.182),.0120,.0070,.014)
    ell('cannon',(.054,.158,.200),(.0180,.0215,.0180),0,.012);ell('cannon',(.0545,.150,.180),(.0072,.0090,.0065),0,.007)      # the wrist and the stopper pad behind it
    cone('cannon',(.0540,.146,.200),(.0550,.060,.208),.0160,.0175,.010)
    paw('',.0555,.180,.278,.0245,.0112,.0190)
    # ---- haunch and hind leg: well bent, the hock high and sharp
    ell('femur',(.054,.572,-.276),(.047,.094,.090),-.25,.050)
    cone('femur',(.060,.578,-.296),(.077,.432,-.190),.054,.047,.042);cone('femur',(.050,.580,-.352),(.062,.448,-.285),.040,.038,.048)
    ell('femur',(.040,.500,-.240),(.030,.066,.060),-.3,.040)
    ell('tibia',(.077,.428,-.166),(.0180,.0250,.0165),0,.024)                        # knee
    cone('tibia',(.074,.420,-.190),(.066,.328,-.268),.0420,.0300,.030);cone('tibia',(.066,.328,-.268),(.057,.228,-.356),.0240,.0140,.020)
    cone('tibia',(.066,.370,-.278),(.057,.262,-.374),.0140,.0068,.020);cone('tibia',(.063,.345,-.272),(.057,.245,-.364),.0095,.0062,.018)      # the cord above the hock and the skin before it
    ell('metatarsus',(.056,.212,-.374),(.0140,.0220,.0170),.3,.012);cone('metatarsus',(.0555,.218,-.386),(.056,.245,-.386),.0085,.0075,.010)
    cone('metatarsus',(.0555,.200,-.370),(.0540,.062,-.322),.0148,.0158,.010)
    paw('h',.0540,-.346,-.256,.0222,.0104,.0175)
    # ---- neck: carried a little above the back, thick with fur
    loft(['chest','neck1','neck2','neck3','head'],.045,[(.556,.180,.080,.136,.166),(.582,.240,.085,.122,.160),(.632,.295,.0860,.104,.142),(.688,.340,.0845,.088,.126),(.738,.380,.0810,.074,.108),(.778,.412,.0720,.060,.086),(.800,.436,.052,.042,.058)],.02)
    # ---- head: s along the face, b out of the forehead, half width, up, down. A broad skull with full cheeks, a slight stop, a long straight muzzle
    H=[(-.034,-.016,.036,.026,.040),(-.018,-.007,.0535,.0385,.062),(.004,-.001,.0700,.0440,.0800),(.030,.002,.0790,.0450,.0880),(.055,.001,.0765,.0420,.0860),(.078,-.003,.0640,.0375,.0750),(.096,-.0075,.0485,.0325,.0620),(.112,-.0115,.0375,.0285,.0515),
       (.130,-.0140,.0312,.0258,.0440),(.150,-.0155,.0282,.0240,.0400),(.170,-.0165,.0262,.0225,.0372),(.188,-.0178,.0236,.0205,.0338),(.200,-.0190,.0190,.0172,.0280),(.2085,-.0205,.0100,.0100,.0170)]
    loft(['head'],.010,[(*(head(s,b)[1:]),w,u,d) for s,b,w,u,d in H],-.10)
    h=lambda s,b,x=0.: tuple(head(s,b,x));pit=np.arcsin(-HEAD_A[1])
    ell('head',h(.074,.0290,.0270),(.0150,.0100,.0240),pit,.020)                     # brow
    ell('head',h(.082,-.0100,.0500),(.0130,.0110,.0300),pit,.022)                    # cheekbone
    ell('jaw',h(.030,-.0500,.0560),(.0250,.0420,.0440),pit+.35,.034)                 # the full cheek, fur more than flesh, drawn back and down
    cone('jaw',h(.075,-.0600,.0240),h(.165,-.0500,.0120),.0150,.0092,.018)           # the lower jaw
    ell('jaw',h(.180,-.0465,.0030),(.0150,.0095,.0240),pit,.012)                     # chin
    ell('head',h(.176,-.0265,.0150),(.0125,.0120,.0260),pit,.014)                    # the pad the whiskers stand in
    ell('head',h(.2020,-.0040,.0040),(.0120,.0105,.0095),pit,.005)                   # the nose leather, a little beyond the lip
    ell('head',h(.2100,-.0085,.0082),(.0028,.0026,.0040),pit,.0018,-1)               # a nostril
    E=head(*EYES);w=np.array([.62,.16,.77]);w/=np.linalg.norm(w)                      # the eye looks forward and out; it stays modest (Jessie, 30 Dec 2026, of the rabbit's first one: "scarily huge")
    ell('head',tuple(E-w*.0030),(.0130,.0115,.0120),0,.010)
    ell('head',tuple(E+w*.0098),(.0112,.0060,.0112),.0,.0020,-1,yaw=-.62)            # the opening between the lids, a slanting almond
    ell('head',h(.1115,.0085,.0265),(.0040,.0022,.0060),pit,.0020,-1)                # its inner corner
    ell('jaw',h(.182,-.0405,.000),(.0400,.0012,.0800),pit-.075,.0014,-1)             # the line of the mouth, back to under the eye
    # ---- the tail: hangs to the hock, thick in the middle
    loft(['tail','tailtip'],.020,[(.652,-.352,.024,.024,.026),(.612,-.398,.031,.029,.033),(.550,-.434,.041,.036,.042),(.470,-.456,.0475,.041,.048),(.390,-.464,.0440,.038,.043),(.325,-.460,.0320,.028,.031),(.285,-.452,.0160,.014,.015),(.268,-.447,.0050,.005,.005)])
def paw(h,x,f0,f1,w,r,hi):
    """four toes side by side, the middle two longest, each knuckle raised; blunt claws beyond them"""
    ell(h+'pastern',(x,.030,f0+(f1-f0)*.26),(w*1.04,.0250,(f1-f0)*.34),0,.012)
    for o,l in ((-.98,.80),(-.34,1.),(.34,1.),(.98,.80)):
        a=(x+o*w*.60,hi*1.20,f0+(f1-f0)*.28);m=(x+o*w*.76,hi*1.06,f0+(f1-f0)*.66*l);e=(x+o*w*.84,r*1.02,f0+(f1-f0)*l-r)
        cone(h+'pastern',a,m,r*1.02,r*1.05,.008);cone(h+'hoof',m,e,r*1.05,r*.92,.004)
        cone(h+'hoof',(e[0],r*1.10,e[2]+r*.55),(e[0]+o*.0006,r*.42,e[2]+r*1.75),.0034,.0012,.0012)
_g.describe=describe
packed,snap,field,normals,mirror,_prim,_loft=_g.packed,_g.snap,_g.field,_g.normals,_g.mirror,_g._prim,_g._loft
def cut(step,buck=False): return _g.cut(step,BOXC,buck)
