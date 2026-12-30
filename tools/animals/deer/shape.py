"""The deer's body as one closed skin, with the goat's tools (../goat/shape.py): only what it is made of is written here. buck=True: the stag (deeper in front, a thick neck); False: the hind, slim in the neck."""
import os,sys,importlib.util
_d=os.path.dirname(os.path.abspath(__file__));_s=importlib.util.spec_from_file_location('goat_shape',os.path.join(_d,'../goat/shape.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
from skeleton import *
cone,ell,loft,hoof=_g.cone,_g.ell,_g.loft,_g.hoof
def tube(T,c=.62): return [(b+(t-b)*c,f,w,(t-b)*(1-c),(t-b)*c) for f,t,b,w in T]      # from how high it goes, how low, and how wide it is
def describe(buck=True):
    _g.ROWS.clear();_g.LOFTS.clear();B=1. if buck else 0.
    # ---- trunk: f, top, bottom, half width (from the croup to the breastbone). A straight back, a deep narrow chest, drawn up behind
    loft(['pelvis','loin','back','chest'],.030,tube([(-.392,.640,.545,.044),(-.352,.670,.505,.070),(-.290,.690,.474,.088),(-.205,.692,.456,.094),(-.115,.687,.434,.0995),(-.035,.682,.415,.104),
        (.045,.681,.402-.004*B,.104),(.115,.686+.002*B,.392-.006*B,.097+.003*B),(.175,.692+.005*B,.388-.008*B,.088+.006*B),(.225,.692+.008*B,.392-.008*B,.080+.008*B),(.275,.676+.010*B,.408-.008*B,.071+.008*B),(.318,.640+.006*B,.444-.010*B,.054+.008*B),(.348,.590+.004*B,.492-.006*B,.028+.006*B)]),.18)
    ell('chest',(0,.422-.010*B,.225),(.044+.008*B,.044,.108),-.14,.052)             # breastbone
    cone('chest',(.007,.680+.006*B,.262),(.007,.686+.006*B,.180),.011,.012,.050);cone('chest',(.007,.686+.006*B,.180),(.006,.676,.060),.012,.009,.040);cone('back',(.005,.676,.060),(.005,.678,-.110),.0080,.0080,.026);cone('loin',(.005,.678,-.110),(.006,.683,-.235),.0085,.009,.026)
    ell('pelvis',(.058,.666,-.228),(.020,.013,.034),.25,.046)                       # hip bone
    ell('pelvis',(.034,.618,-.386),(.018,.022,.018),0,.040)                         # pin bone
    ell('loin',(.153,.606,-.186),(.060,.060,.050),.35,.055,-1)                      # the hollow of the flank
    # ---- shoulder and foreleg
    cone('scapula',(.032,.648,.188),(.062,.512,.274),.023,.032+.004*B,.044)
    cone('scapula',(.048,.606,.168),(.078,.514,.230),.024,.036+.003*B,.040)
    ell('humerus',(.080,.474,.212),(.028+.003*B,.062,.050),.55,.036)                # triceps
    cone('humerus',(.062,.508,.276),(.070,.412,.198),.031+.003*B,.028,.048)
    ell('chest',(.030,.486,.302),(.036+.008*B,.062,.036),.1,.048)                   # breast muscle
    cone('radius',(.071,.408,.186),(.067,.345,.196),.0310,.0255,.022);cone('radius',(.067,.345,.196),(.062,.258,.198),.0245,.0150,.018)
    ell('radius',(.070,.424,.158),(.011,.020,.012),0,.016)                          # point of the elbow
    cone('radius',(.067,.365,.180),(.061,.262,.183),.0115,.0064,.012)
    ell('cannon',(.061,.243,.200),(.0168,.0240,.0172),0,.012);ell('cannon',(.061,.238,.182),(.0085,.0125,.0068),0,.009)
    cone('cannon',(.0605,.228,.199),(.058,.106,.193),.0126,.0120,.009);cone('cannon',(.0605,.224,.188),(.058,.106,.180),.0056,.0064,.008)
    leg('',.058,.190,.213)
    # ---- haunch and hind leg
    ell('femur',(.058,.576,-.284),(.049,.096,.096),-.25,.052)
    cone('femur',(.066,.580,-.296),(.085,.446,-.196),.050,.041,.040)
    cone('femur',(.054,.590,-.356),(.069,.458,-.290),.040,.032,.050)                # behind the thigh
    ell('femur',(.042,.504,-.250),(.033,.070,.064),-.3,.040)
    ell('tibia',(.086,.444,-.172),(.018,.025,.015),0,.022)                          # kneecap
    cone('tibia',(.083,.438,-.194),(.073,.362,-.262),.0370,.0270,.026);cone('tibia',(.073,.362,-.262),(.062,.294,-.330),.0250,.0150,.018)
    cone('tibia',(.072,.398,-.282),(.062,.322,-.362),.0160,.0066,.022)              # the cord above the hock
    cone('tibia',(.069,.376,-.280),(.062,.310,-.348),.0090,.0060,.018)              # and the skin between cord and bone
    ell('metatarsus',(.061,.286,-.342),(.0152,.0255,.0190),.3,.012);cone('metatarsus',(.061,.288,-.356),(.061,.320,-.370),.0088,.0082,.012)
    cone('metatarsus',(.0605,.272,-.340),(.058,.106,-.315),.0130,.0122,.009);cone('metatarsus',(.0605,.282,-.361),(.058,.106,-.328),.0060,.0066,.009)
    leg('h',.058,-.314,-.288)
    # ---- neck: long, carried high; a stag's is twice as thick below
    loft(['chest','neck1','neck2','neck3','head'],.040,[(.580,.195,.050,.092,.108),(.606,.250,.056+.010*B,.092+.008*B,.110+.014*B),(.655,.304,.049+.016*B,.073+.014*B,.086+.022*B),(.716,.348,.0425+.0165*B,.058+.015*B,.066+.025*B),(.780,.386,.0375+.0145*B,.049+.013*B,.055+.022*B),(.842,.420,.0360+.0095*B,.044+.008*B,.050+.013*B),(.876,.437,.0340+.004*B,.033,.044+.006*B)],.08)
    cone('neck1',(.016,.505,.322),(.013,.690,.388),.021,.013,.030);cone('neck3',(.013,.690,.388),(.009,.822,.462),.013,.012,.024)   # the windpipe
    # ---- head: long, straight and narrow. s along the face, b out of the forehead, half width, up, down
    H=[(-.024,-.010,.019,.018,.026),(-.010,-.005,.0340,.0290,.045),(.010,-.001,.0430,.0365,.058),(.034,.003,.0480,.0395,.068),(.058,.004,.0500,.0380,.0715),(.080,.003,.0480,.0345,.0680),(.102,.001,.0410,.0305,.0595),(.126,-.002,.0340,.0272,.0510),(.150,-.004,.0300,.0250,.0450),(.172,-.006,.0288,.0232,.0400),(.192,-.008,.0282,.0212,.0345),(.207,-.0095,.0235,.0168,.0255)]
    loft(['head'],.010,[(*(head(s,b)[1:]),w,u,d) for s,b,w,u,d in H],-.14)
    h=lambda s,b,x=0.: tuple(head(s,b,x));pit=np.arcsin(-HEAD_A[1])
    ell('head',h(.064,.0265,.0385),(.0130,.0070,.0210),pit,.012)                    # the ridge over the eye
    ell('head',h(.104,-.0120,.0350),(.0062,.0080,.0330),pit,.020)                   # cheekbone
    cone('head',h(.026,.0200,.0240),h(.024,.0290+.015*B,.0265+.0020*B),.0130+.0030*B,.0095+.0035*B,.018)                      # the stalk an antler stands on; a hind has only the swelling
    ell('jaw',h(.054,-.0370,.0320),(.0115,.0290,.0330),pit,.026)                    # chewing muscle
    cone('jaw',h(.060,-.0640,.0175),h(.162,-.0440,.0110),.0095,.0082,.018)          # the branch of the lower jaw
    cone('jaw',h(.074,-.0420,.0300),h(.158,-.0345,.0150),.0140,.0098,.022)          # the cheek: flesh fills the hollow between cheekbone and jaw
    ell('jaw',h(.190,-.0362,.0040),(.0165,.0100,.0215),pit,.012)                    # lower lip and chin
    ell('head',h(.196,-.0060,.0150),(.0125,.0130,.0170),pit,.010)                   # wing of the nose
    ell('head',h(.197,-.0225,.0100),(.0155,.0105,.0165),pit,.016)                   # upper lip
    E=head(.080,.0130,.0485)                                                         # the eye, 3 cm between the corners
    ell('head',tuple(E+np.array([-.0035,0,0])),(.0135,.0132,.0170),pit,.008)
    ell('head',tuple(E+np.array([.0098,0,0])),(.0110,.0069,.0112),pit-.12,.0022,-1)
    ell('head',h(.1015,-.0025,.0455),(.0070,.0022,.0080),pit+.42,.0024,-1)           # the gland before the eye: a slit
    ell('jaw',h(.206,-.0322,.000),(.0360,.0017,.0500),pit-.035,.0013,-1)            # the line of the mouth
    # ---- a short hanging tail, purse or udder
    cone('tail',(0,.655,-.374),(0,.628,-.406),.0155,.0115,.026);cone('tailtip',(0,.630,-.402),(0,.586,-.414),.0110,.0060,.010)
    if buck: ell('udder',(.012,.470,-.256),(.020,.036,.026),.05,.016);ell('udder',(.011,.496,-.250),(.018,.030,.026),0,.024)
    else: ell('udder',(.022,.474,-.246),(.028,.026,.036),.1,.026)
def leg(h,x,ff,fc):
    """from the fetlock down: two slim pointed hooves, the pair of small claws behind"""
    pa,ho=h+'pastern',h+'hoof'
    ell(pa,(x,.093,ff-.001),(.0155,.0185,.0165),0,.010);ell(pa,(x,.089,ff-.015),(.0102,.0115,.0075),0,.008)
    for s in (-1,1):
        cone(pa,(x+s*.0050,.091,ff+.002),(x+s*.0085,.040,fc-.006),.0108,.0100,.007)
        cone(pa,(x+s*.0090,.080,ff-.017),(x+s*.0105,.068,ff-.021),.0048,.0030,.004)
        hoof(ho,(x+s*.0104,0.,fc-.004),s,g=.92)
        cone(ho,(x+s*.0100,.0318,fc-.015),(x+s*.0100,.0322,fc+.002),.0102,.0097,.005)
_g.describe=describe
packed,snap,field,normals,mirror,_prim,_loft=_g.packed,_g.snap,_g.field,_g.normals,_g.mirror,_g._prim,_g._loft
def cut(step,buck=True): return _g.cut(step,((0.,-.006,-.520),(.160,.965,.720)),buck)
