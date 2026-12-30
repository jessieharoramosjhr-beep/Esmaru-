"""The bull's body as one closed skin, with the goat's tools (../goat/shape.py): only what it is made of is written here. bull=True: the full bull (its high shoulder, crest and dewlap); False: a cow of the kind."""
import os,sys,importlib.util
_d=os.path.dirname(os.path.abspath(__file__));_s=importlib.util.spec_from_file_location('goat_shape',os.path.join(_d,'../goat/shape.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
from skeleton import *
cone,ell,loft,hoof=_g.cone,_g.ell,_g.loft,_g.hoof
def tube(T,c=.64): return [(b+(t-b)*c,f,w,(t-b)*(1-c),(t-b)*c) for f,t,b,w in T]      # from how high it goes, how low, and how wide it is
def describe(buck=True):
    _g.ROWS.clear();_g.LOFTS.clear();B=1. if buck else 0.
    # ---- trunk: f, top, bottom, half width (from the croup to the breastbone). High over the shoulder, slim behind
    loft(['pelvis','loin','back','chest'],.034,tube([(-.384,.638,.520,.050),(-.330,.664,.462,.082),(-.268,.672,.424,.097),(-.195,.668,.396,.106),(-.115,.664,.372,.118),(-.035,.664,.350,.126),
        (.045,.670+.006*B,.336-.004*B,.127),(.115,.680+.020*B,.328-.006*B,.119+.004*B),(.175,.688+.034*B,.326-.006*B,.110+.008*B),(.225,.686+.038*B,.332-.006*B,.102+.010*B),(.275,.668+.038*B,.350-.006*B,.092+.012*B),(.320,.630+.020*B,.390-.010*B,.070+.012*B),(.356,.575+.010*B,.440-.010*B,.036+.008*B)]),.14)
    ell('belly',(.046,.418,-.050),(.082,.078,.180),.03,.055)                        # the paunch
    ell('chest',(0,.372-.008*B,.235),(.058+.010*B,.052,.120),-.12,.060)             # breastbone and brisket
    cone('chest',(.012,.688+.036*B,.255),(.012,.692+.038*B,.190),.018,.020,.050);cone('chest',(.012,.692+.038*B,.190),(.010,.672+.008*B,.050),.019,.014,.034);cone('back',(.009,.668,.050),(.009,.662,-.120),.012,.011,.022);cone('loin',(.009,.662,-.120),(.011,.672,-.250),.011,.014,.020)   # spines of the back
    ell('pelvis',(.076,.652,-.225),(.024,.016,.036),.25,.036)                       # hip bone
    ell('pelvis',(.044,.610,-.402),(.022,.022,.020),0,.030)                         # pin bone
    ell('loin',(.170,.588,-.195),(.066,.066,.056),.35,.055,-1)                      # the hollow of the flank
    # ---- shoulder and foreleg
    cone('scapula',(.044,.655+.010*B,.200),(.078,.492,.286),.030,.044+.006*B,.050)
    cone('scapula',(.064,.610,.170),(.098,.500,.236),.032,.046+.004*B,.046)
    ell('humerus',(.100,.458,.215),(.038+.004*B,.076,.062),.55,.042)                # triceps
    cone('humerus',(.080,.488,.282),(.086,.396,.198),.042+.004*B,.040,.055)
    ell('chest',(.040,.462,.312),(.050+.008*B,.074,.044),.1,.055)                   # breast muscle
    cone('radius',(.088,.392,.186),(.082,.326,.194),.0510,.0450,.030);cone('radius',(.082,.326,.194),(.073,.236,.195),.0425,.0265,.022)
    ell('radius',(.084,.408,.152),(.015,.024,.015),0,.018)                          # point of the elbow
    cone('radius',(.081,.345,.174),(.071,.236,.178),.0160,.0095,.014)
    ell('cannon',(.070,.212,.196),(.0285,.0330,.0262),0,.015);ell('cannon',(.070,.208,.172),(.0125,.0160,.0088),0,.010)
    cone('cannon',(.0695,.196,.195),(.067,.102,.188),.0208,.0198,.012);cone('cannon',(.0695,.194,.178),(.067,.102,.171),.0100,.0112,.012)
    leg('',.067,.186,.214)
    # ---- haunch and hind leg
    ell('femur',(.074,.552,-.285),(.060,.108,.108),-.25,.050)
    cone('femur',(.082,.566,-.300),(.104,.428,-.206),.062,.060,.050)
    cone('femur',(.064,.575,-.366),(.086,.430,-.306),.052,.050,.050)                # behind the thigh
    ell('femur',(.050,.486,-.250),(.040,.080,.070),-.3,.044)
    ell('tibia',(.102,.424,-.176),(.024,.030,.020),0,.026)                          # kneecap
    cone('tibia',(.100,.418,-.204),(.087,.340,-.266),.056,.0450,.036);cone('tibia',(.087,.340,-.266),(.073,.266,-.322),.0420,.0270,.024)
    cone('tibia',(.086,.378,-.296),(.073,.298,-.358),.0290,.0115,.032)              # the cord above the hock
    cone('tibia',(.081,.352,-.280),(.072,.280,-.340),.0130,.0095,.020)
    ell('metatarsus',(.071,.254,-.334),(.0255,.0360,.0300),.3,.016);cone('metatarsus',(.071,.256,-.350),(.072,.292,-.364),.0130,.0118,.014)
    cone('metatarsus',(.0700,.238,-.332),(.067,.102,-.312),.0205,.0195,.012);cone('metatarsus',(.0700,.248,-.355),(.067,.102,-.328),.0105,.0115,.012)
    leg('h',.067,-.312,-.284)
    # ---- neck: short, deep and thick; the bull's crest runs from the poll to the shoulder
    loft(['chest','neck1','neck2','neck3','head'],.050,[(.562,.195,.076,.124+.006*B,.150),(.572,.255,.090+.010*B,.130+.020*B,.166+.010*B),(.594,.312,.082+.020*B,.114+.040*B,.156+.012*B),(.628,.366,.072+.026*B,.094+.046*B,.130+.012*B),(.666,.416,.063+.026*B,.076+.040*B,.104+.010*B),(.700,.462,.057+.018*B,.060+.022*B,.084+.006*B),(.722,.494,.050+.008*B,.044+.006*B,.070)],.04)
    cone('beard',(.006,.470,.362),(.004,.398,.322),.020,.018+.006*B,.055);cone('neck3',(.004,.592,.440),(.006,.470,.362),.014,.020,.050)   # the dewlap, small in a wild bull
    # ---- head: s along the face, b out of the forehead, half width, up, down
    H=[(-.034,-.020,.022,.018,.034),(-.020,-.012,.043,.031,.062),(.002,-.005,.0560,.0400,.084),(.030,.000,.0600,.0410,.097),(.058,.002,.0625,.0385,.099),(.080,.001,.0570,.0360,.092),(.102,-.001,.0495,.0340,.081),(.126,-.003,.0440,.0325,.0700),(.150,-.005,.0415,.0315,.0615),(.172,-.007,.0420,.0305,.0555),(.190,-.010,.0415,.0280,.0440),(.200,-.011,.0370,.0235,.0300),(.2085,-.0135,.0260,.0150,.0160)]
    loft(['head'],.012,[(*(head(s,b)[1:]),w,u,d) for s,b,w,u,d in H],-.10)
    h=lambda s,b,x=0.: tuple(head(s,b,x));pit=np.arcsin(-HEAD_A[1])
    ell('head',h(-.018,.004,.034),(.026,.023,.024),pit,.024);ell('head',h(-.026,.008,.0),(.030,.026,.026),pit,.026)                        # the ridge of the poll between the horns
    ell('head',h(.054,.0280,.0480),(.0170,.0095,.0230),pit,.016)                    # the ridge over the eye
    ell('head',h(.096,-.0120,.0440),(.0075,.0085,.0380),pit,.018)                   # cheekbone
    ell('jaw',h(.048,-.0560,.0440),(.0170,.0420,.0420),pit,.028)                    # chewing muscle
    cone('jaw',h(.056,-.0960,.0270),h(.160,-.0630,.0180),.0140,.0120,.026)          # the branch of the lower jaw
    ell('jaw',h(.1885,-.0560,.0050),(.0230,.0108,.0250),pit,.014)                    # lower lip and chin
    ell('head',h(.193,-.0110,.0235),(.0185,.0180,.0220),pit,.014)                   # wing of the nose
    ell('head',h(.1860,-.0305,.0150),(.0230,.0145,.0185),pit,.022);ell('head',h(.2030,.0010,.0270),(.0062,.0085,.0100),pit,.0040,-1)                   # upper lip
    E=head(.068,.0120,.0560)                                                        # the eye, 5 cm across the lids
    ell('head',tuple(E+np.array([-.0015,0,0])),(.0130,.0128,.0160),pit,.010)
    ell('head',tuple(E+np.array([.0110,0,0])),(.0110,.0056,.0095),pit-.16,.0022,-1)   # the opening between the lids
    ell('jaw',h(.206,-.0480,0),(.0600,.0019,.0520),pit-.035,.0024,-1)               # the line of the mouth
    # ---- tail to the hocks, purse
    loft(['tail','tailtip'],.026,[(.640,-.372,.020,.020,.020),(.630,-.398,.0165,.016,.016),(.585,-.414,.0135,.0135,.0135),(.520,-.420,.0115,.0115,.0115),(.440,-.424,.0095,.0095,.0095),(.360,-.428,.0078,.0078,.0078),(.310,-.430,.0060,.0060,.0060)],0.)
    if buck: ell('udder',(.015,.418,-.232),(.025,.050,.032),.05,.016);ell('udder',(.012,.458,-.226),(.022,.040,.030),0,.026)
    else: ell('udder',(.030,.430,-.240),(.040,.036,.050),.1,.026)
def leg(h,x,ff,fc,g=1.28):
    """from the fetlock down: two toes with a hoof each, the pair of small claws behind"""
    pa,ho=h+'pastern',h+'hoof'
    ell(pa,(x,.090,ff-.001),(.0262,.0265,.0255),0,.013);ell(pa,(x,.085,ff-.022),(.0170,.0165,.0120),0,.011)
    for s in (-1,1):
        cone(pa,(x+s*.0070,.088,ff+.002),(x+s*.0122,.048,fc-.008),.0188,.0176,.011)
        cone(pa,(x+s*.0130,.078,ff-.023),(x+s*.0148,.064,ff-.028),.0070,.0044,.005)
        hoof(ho,(x+s*.0118*g,0.,fc-.005),s,g=g)
        cone(ho,(x+s*.0112*g,.0340*g,fc-.020),(x+s*.0112*g,.0345*g,fc+.003),.0120*g,.0116*g,.009)
_g.describe=describe
packed,snap,field,normals,mirror,_prim,_loft=_g.packed,_g.snap,_g.field,_g.normals,_g.mirror,_g._prim,_g._loft
def cut(step,buck=True): return _g.cut(step,((0.,-.006,-.540),(.185,.900,.760)),buck)
