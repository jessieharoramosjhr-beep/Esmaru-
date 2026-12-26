"""Mateo Arnal, 23, who carries a dead nobleman's name: Don Alvaro de Lerma (pc.founder in game/story/cast.json: "23, olive skin, dark hair, blue eyes,
and a goatee where a hidalgo is shaved. Young enough that settlers doubt the hidalgo name, old enough to carry it.").

Jessie, 25 Dec 2026, with two picture sheets of him (docs/concepts/mateo): warm tan olive skin, thick dark brown curls to the nape, straight strong dark
brows low over deep-set blue eyes, a straight nose with a soft square tip, full lips, a square jaw and a broad chin, a beauty mark low on his right cheek
and a few tiny ones; 1.70 to 1.73 m, lean, athletic, young, sturdy; dark hair on chest, belly line, forearms and shins, faint on the back."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# He is the shared young man with his own bones (Jessie, 25 Dec 2026: "he's supposed to look handsome not deformed, do research on how Castilians looked and use that too"):
# small shares of the base's shapes, one wide and gentle warp toward the marks of Jessie's sheet (tools/leads/base/shape/own/mateo), and then face() below.
FACE = dict(eth={'caucasian': .94, 'african': .06}, sex=1., age=25, own={
    'ears/*ear-trans-backward': 0.9, 'ears/*ear-wing-decr': 0.25, 'ears/*ear-scale-decr': 0.15, 'nose/nose-nostrils-angle-down': 0.13, 'eyebrows/eyebrows-angle-down': 0.11, 'mouth/mouth-trans-up': 0.1,
    'mouth/mouth-angles-up': 0.1, 'ears/*ear-trans-down': 0.1, 'eyebrows/eyebrows-trans-down': 0.09, 'forehead/forehead-trans-forward': 0.08, 'head/head-fat-decr': 0.08, 'mouth/mouth-lowerlip-volume-incr': 0.08,
    'nose/nose-scale-depth-decr': 0.08, 'head/head-scale-vert-decr': 0.08, 'nose/nose-curve-concave': 0.08, 'eyebrows/eyebrows-trans-forward': 0.07, 'nose/nose-point-up': 0.06, 'chin/chin-height-decr': 0.06,
    'nose/nose-trans-backward': 0.06, 'chin/chin-prognathism-incr': 0.05, 'mouth/mouth-upperlip-middle-up': 0.05, 'mouth/mouth-lowerlip-middle-down': 0.05, 'nose/nose-flaring-incr': 0.04, 'mouth/mouth-scale-depth-incr': 0.04,
    'nose/nose-nostrils-width-incr': 0.03, 'chin/chin-prominent-decr': 0.03,
    'own/mateo': 1.})

# Jessie, 25 Dec 2026, of the face before this one: too much of a bodybuilder; and of the one before that: "His face looks to feminine". A man, then, but of flesh: they sent
# pictures to look at ("I mostly want you to reference the facial features", "make sure to work the face to have good facial harmony"). What they share is taken, no
# one's face is copied (docs/research/CASTILIAN-FACES.md, section 4.10): a mouth as wide as the pupils, eyes a little nearer each other, a brow without a shelf, a forehead that
# stands up, cheeks with something on them, a jaw that is clean and not a block. The bones below were two to five times as heavy.

# The opening of his eyes. Jessie, 25 Dec 2026, asked how he could be more attractive: wide open they looked startled. So they rest: the upper lid hangs over 2.6 mm of the iris, the
# lower one is drawn up half a millimetre over its edge, the outer corner lies 1.5 mm higher than the inner one. Millimetres out from the middle of the face, and up from the middle of the eyeball
UP=np.array([(19.1,-2.050),(20.1,-0.895),(21.3,0.335),(22.9,1.322),(25.1,1.877),(27.7,2.216),(31,2.235),(33.6,2.095),(36.2,1.824),(39.5,1.186),(42.1,0.556),(44.9,-0.389),(46.2,-1.030)])
LO=np.array([(19.1,-2.350),(20.3,-2.929),(21.9,-3.311),(23.9,-3.504),(26.8,-3.670),(30.1,-3.907),(33.6,-3.902),(37,-3.486),(40.3,-2.660),(42.9,-1.657),(44.9,-1.066),(46.2,-0.850)])


def face(P,I,eyes,part,say=False):
    """the last hand on the finished head (../sculpt.py); P and eyes are changed in place, in metres"""
    import sculpt as K; S,g=K.S,K.g
    P0,eyes0=P.copy(),eyes.copy(); sk=part==0; x,y,z=P.T; sg=np.sign(x)
    # 62 mm from pupil to pupil, everything round each of them along with it; the balls a hair lower behind the lids
    e=eyes[0].copy(); out=.0309-e[0]; d=np.sqrt(((np.abs(x)-e[0]))**2+((y-e[1])*1.1)**2+((z-e[2]-.012)*.8)**2); P[:,0]+=sg*out*(1-S(.015,.036,d))*S(.007,.0165,np.abs(x))*(z>-.01); eyes[:,0]+=np.sign(eyes[:,0])*out; eyes[:,1]-=.0010; eyes[:,2]-=.0004
    K.lids(P,I,eyes,np.where((d<.036)[:,None],P0+(P-P0)*[1,1,1],P0),np.c_[eyes[:,0],eyes0[:,1:]],sk,UP,LO,say=say)
    # below the lower lid: the shared head has a pouch with a hard fold under it, as of a tired older man. Drawn smooth, from the edge of the lid out on to the cheek
    K.under_eyes(P,I,eyes,sk,LO); carve(P,I,eyes,part,K)
    # no face is the same on both sides, and one that is looks like a doll's: his left corner of the mouth a millimetre up, his right brow .8 mm lower, the tip of the nose a hair off
    # the middle: a man who knows something you do not
    u,v,z=P[:,0]*1000,(P[:,1]-eyes[0,1])*1000,P[:,2]*1000; fr=S(-10,35,z)*(part==0); P[:,1]+=(1.05*g(u,27,11)*g(v,-64,9)-.83*g(u,-32,17)*g(v,21,9)+.28*g(u,32,17)*g(v,21,9))*fr/1000
    P[:,0]+=(.50*g(u,27,11)*g(v,-64,9)+.88*g(v,-22,22)*g(u,0,14)*S(60,95,z))*fr/1000


# where his lips meet: a low dip in the middle, and corners a millimetre up, a mouth that has been known to smile
MEET = [(0, -65.3), (4, -65.0), (8, -64.7), (13, -64.88), (18, -64.84), (22, -64.62), (25, -64.34), (28, -64.2)]


# what makes the sheet's face a handsome one is what stands under its skin: high cheekbones that run back to the ear, a shallow hollow below them, the muscle at the corner of
# the jaw and the clean edge of the jaw itself, a chin with two soft pads. ../sculpt.py bones(): where it runs, how much, how wide, how far back
BONES = [
    ([(37, -21), (46, -19), (55, -15), (62, -10)], 2.16, 6.0, 28),              # the cheekbone
    ([(60, -31), (52, -38), (45, -47), (39, -57)], -0.88, 11., 22),             # the hollow under it
    ([(27, -27)], 1.32, 8.0, 50),                                               # the front of the cheek: a little flesh, as a man of twenty-three has
    ([(57, -48), (55, -64)], 0.36, 7.5, 5),                                     # the chewing muscle
    ([(56, -70), (50, -82), (39, -93), (26, -102)], 1.14, 3.8, 0),              # the edge of the jaw
    ([(12, -98)], 0.85, 6.0, 60), ([(0, -97)], -0.20, 3.0, 60), ([(0, -82.5), (14, -84)], -1.40, 3.8, 60),     # the chin's two corners, the dent between, the fold over them
    ([(3, 15), (10, 14.5), (20, 15.5), (30, 18), (39, 18.5)], 0, 5.5, 35),   # the brow bone, left as the base has it
    ([(18, 6.5), (24, 7.5)], -0.20, 3.6, 35),                                   # so the inner corner of the eye lies deep in its shade
    ([(0, 32), (18, 33)], 0, 9.0, 40),                                       # above it the forehead leans back a little
    ([(60, 22), (60, 36)], -0.78, 14., 5),                                               # the temple
    ([(38, 18), (47, 14)], 0, 4.5, 35), ([(32, 10), (42, 9)], 0, 3.6, 40)]                # the brow bone's outer end, and the shade under it


def carve(P,I,eyes,part,K):
    """nose, lips, chin and jaw. All in millimetres, from the middle of the face (u, both sides alike) and from the middle of the eyes (v, up). The
    profile is the sheet's own side view; where the sheet is silent, the measures of young Spanish men (docs/research/CASTILIAN-FACES.md)"""
    S,g=K.S,K.g; mm=lambda: ((np.abs(P[:,0])*1000),(P[:,1]-eyes[0,1])*1000,P[:,2]*1000); hd=P[:,1]>eyes[0,1]-.175; sg=np.sign(P[:,0])
    u,v,z=mm(); fr=S(-15,35,z)*hd                                                                      # the front of the face; nothing behind the ears moves
    # a longer lower face: lips 2 mm and chin 5 mm down; the neck under it takes it up
    P[:,1]+=np.interp(v,[-150,-128,-109,-104,-87.5,-81,-69,-63,-56,-47,0],[0,-2.6,-5.,-5.,-3.6,-3.2,-2.4,-2.2,-1.8,0,0])/1000*S(-25,25,z)*hd
    u,v,z=mm(); d=lambda k,w: P.__setitem__((slice(None),k),P[:,k]+w/1000)
    d(2,(-.5*g(v,20,8)*g(u,0,18)+1.6*g(v,3,6)*g(u,0,10)-1.4*g(v,-46,4.5)*g(u,0,8)-1.2*g(v,-84,5)*g(u,0,15)+.5*g(v,-93,8)*g(u,0,14))*fr)
    # the forehead stands up, and the brow does not hang over the eyes like a shelf
    d(2,(3.2*g(v,44,24)*g(u,0,46)-2.2*g(v,13,8)*g(u,0,42))*fr); u,v,z=mm()
    import nose; nose.build(P,I,eyes,part,nose.PROUD); nose.bend(P,eyes,part,.8)                                                  # his nose, built from what stands under the skin of one
    # the mouth: its corners level with the middle, the bow of the upper lip, the fuller lower one
    u,v,z=mm(); lip=(z>70)*fr; d(1,(.30*g(u,6.0,3.2)*g(v,-57,3.2)-.20*g(u,0,2.6)*g(v,-57.5,3))*lip); u,v,z=mm(); d(1,1.35*g(u,26.6,3.2)*g(v,-67.2,4.2)*(z>40)*hd); K.lips(P,I,eyes,part,MEET,say=True); u,v,z=mm()
    d(2,(-.5*g(u,6,9)*g(v,-72.5,4)-.3*g(u,6,6)*g(v,-60,3)-.1*g(u,0,2.7)*g(v,-52,5))*lip); K.ease(P,I,(part==0)*g(u,0,9)*g(v,-51.5,3.6)*lip*.8,10)
    # the jaw: its corners at the height of the lips, broad and clean; lean cheeks under the cheekbones
    u,v,z=mm(); w=g(v,-70,17)*S(-14,8,z)*(1-S(48,72,z))*S(38,52,u)*hd; d(0,sg*0.62*w); w=g(v,-97,10)*g(u,30,16)*S(15,45,z)*hd; d(0,sg*0.32*w)
    w=g(v,-49,15)*g(u,50,11)*S(35,60,z)*hd; d(0,-sg*1.0*w); d(2,-1.1*w); w=np.interp(v,[-85,-72,-60,-30,-15,5],[0.0, 0.26, 0.34, 0.56, 0.68, 0.0])*S(40,56,u)*S(-20,5,z)*hd; d(0,sg*w); K.bones(P,I,eyes,part,BONES)
    # a man's mouth and jaw (Jessie, 25 Dec 2026: "His face looks to feminine"): lips a seventh thinner and a little wider; from the lips down the face narrows
    # to a square chin instead of staying one width to the end; the wings of the nose a little closer
    u,v,z=mm(); w=g(u,0,30)*S(-84,-78,v)*S(-50,-55,v)*(z>62)*hd; m=np.interp(u,*np.array(MEET,float).T); d(1,-(v-m)*np.where(v<m,.19,.04)*w); d(0,sg*np.minimum(u,27)*.05*w)
    u,v,z=mm(); f=np.interp(v,[-128,-112,-103,-96,-88,-80,-72,-64,-56,-48],[0.0, 0.0935, 0.1342, 0.1463, 0.1452, 0.1342, 0.1122, 0.0814, 0.0484, 0.0198]); a,b=np.interp(v,[-96,-76],[16,26]),np.interp(v,[-96,-76],[40,50]); d(0,-sg*u*f*((u-a)/(b-a)).clip(0,1)*S(-34,-4,z)*hd)
    # the lower face as long as the middle one, a fuller lower lip, the mouth as wide as a grown man's (its corners go out, the cheek beside them takes it up)
    u,v,z=mm(); d(1,-2.4*np.interp(v,[-150,-125,-106,-92,-82,-70],[0,.45,1,1,.6,0])*S(-25,25,z)*hd); u,v,z=mm(); w=g(v,-71,5.0)*g(u,0,17)*lip; d(2,0.9*w); d(1,-0.63*g(v,-74,4)*g(u,0,17)*lip)
    u,v,z=mm(); w=g(v,-65,13)*S(25,50,z)*hd; d(0,sg*3*S(3,24,u)*(1-S(29,52,u))*w); u,v,z=mm(); d(2,-0.96*g(u,27,6)*g(v,-65,9)*(z>45)*hd)
    # the whole head a little wider, skull and jaw together (Jessie, 25 Dec 2026: "maybe make his face/head shape just a little wider"): 132 mm over the cheekbones, 124 before;
    # what lies between the eyes' outer corners stays, the neck takes it up
    u,v,z=mm(); d(0,sg*np.minimum(u,80)*np.interp(v,[-90,-70,-30],[.045,.040,.036])*S(34,64,u)*S(0,24,v-np.interp(z,[-40,0],[-88,-120])))
    # and then: "Widen the jaw just only slightly and make the chin a little smaller": the corners of the jaw 1.5 mm out on each side, the chin narrower, 1.7 mm shorter, .9 mm back
    u,v,z=mm(); d(0,sg*1.5*g(v,-68,19)*S(36,54,u)*S(-28,-4,z)*(1-S(50,72,z))*hd)
    u,v,z=mm(); w=(1-S(18,44,u))*S(-20,30,z)*hd; q=np.interp(v,[-150,-125,-106,-92,-84,-77],[0,.5,1,.8,.35,0])*w
    d(0,-sg*u*.07*q); d(2,-.9*g(v,-97,12)*g(u,0,20)*w); d(1,1.7*q)


# ---------- skin (../skin.py) ----------
# his hair is worn at every length (tools/hair/styles), shorn too, so his scalp is painted without a parting, never on the ears, and its line follows his own ears; shorn, skin shows between the hairs
SKIN = dict(tone=(156, 109, 78), freckles=.05, brow=dict(thick=1.20, up=-.0005, arch=.0001, tilt=.0003, tail=(.38, .0014), n=1550, full=.95, long=1.08, inner=-.0010, outer=-.0028), hair=[.0098, .0060, .0043], root=[.0088, .0060, .0047], scalp=dict(ears=False, parting=False, fit=True), lips=([.190, .074, .045], [.242, .096, .060]), red=.12, lids=1.0, pores=1.6, net=1.7, sun=.80, dust=.15, wrap=(206, 196, 172))
SCALPS = dict(shorn=dict(even=1., thin=.07, dots=.32))

# His marks, in metres on the head everybody is painted on (found by looking where the sheet's own lie on his face, seen from the front and from the side): the
# beauty mark low on his right cheek, two tiny ones above it, one on the left cheek, one on the throat. where, half its width in millimetres, how dark
BEAUTY = [((-.0614, 1.4396, .0036), 1.05, 1.), ((-.0573, 1.4491, .0322), .55, .75), ((-.0297, 1.4731, .0540), .50, .70), ((.0284, 1.4756, .0534), .42, .45), ((.0170, 1.3890, .0300), .50, .50)]


def beauty(M, K):
    """a little raised, soft at the edge, darkest a little off its middle"""
    a = M.a; P = a['P']; f = np.where(a['sk'])[0]
    for i, (at, r, dark) in enumerate(BEAUTY):
        c = f[np.argmin(((P[f] - at) ** 2).sum(1))]; d = np.linalg.norm(P - P[c], axis=1) * 1000 / r; k = d < 3; q = d[k] * (1 + .16 * K.noise3(P[k] + i, .0011, 41)); w = 1 - K.S(.62, 1.30, q)
        M.c[k] += (w * dark * (.86 + .22 * np.exp(-(q / .5) ** 2)))[:, None] * [-1.15, -1.45, -1.40] + ((1 - K.S(1.0, 2.1, q)) * dark * .10)[:, None] * [-.4, -1., -1.]; M.H[k] += .16 * dark * (1 - K.S(.2, 1.15, q)) * min(r, 1)


def whole_lips(M, K):
    """their own colour right into the corners, where the painter leaves two spots of bare skin"""
    a = M.a; c0, c1 = a['corners']; w = K.S(c0 - .0004, c0 + .0010, a['x']) * K.S(c1 + .0004, c1 - .0010, a['x']) * (1 - K.S(.0005, .0013, np.abs(a['y'] - a['line'](a['x'])))) * (a['z'] > .02) * a['sk'] * (1 - a['lip'])
    c = np.array(SKIN['tone']) / 255.; c = ((c + .055) / 1.055) ** 2.4; M.c += w[:, None] * np.log(np.array(SKIN['lips'][0]) * .70 / c)


def hairs_of_beard(M, much=.42):
    """the short hairs K.stubble() worked out, drawn on the skin (the painter itself only takes up the shade between them)"""
    tone = ((np.array(SKIN['tone']) / 255. + .055) / 1.055) ** 2.4; M.c += (M.ink.clip(0, 1) * much * ((M.a['ppm'] - 3.) / 2.).clip(0, 1))[:, None] * (np.log(M.inkc) - np.log(tone)); M.ink = None


def shaven(M, K):
    """a beard shaved with a knife some days ago: a brown shade under the skin that draws the jaw, thinning out softly over the cheek, and hairs too short to be more than
    grain. Nothing on the lips. (The first try had an edge like a mask's and dark dashes)"""
    a = M.a; ax, y, z = a['ax'], a['y'], a['z']; n = K.noise3(a['P'], .008, 33) * .0045 + K.noise3(a['P'], .0022, 34) * .0016
    top = np.interp(ax, [0, .012, .022, .030, .040, .050, .058, .063, .069, .075], [1.4620, 1.4605, 1.4560, 1.4480, 1.4450, 1.4500, 1.4640, 1.4900, 1.5160, 1.5160]); m = (1 - K.S(-.0085, .0070, y - top + n)) * K.S(1.374, 1.396, y + n + np.where(z < .02, .010, 0)) * K.S(-.035, -.010, z) * (1 - K.S(.066, .0745, ax))
    m *= 1 - np.exp(-(((ax - .0165) / .0055) ** 2 + ((y - 1.4275) / .0045) ** 2)) * .6; m = m.clip(0, 1) * a['sk'] * (1 - a['lip']) * K.S(-.0004, -.0022, np.where(np.abs(a['edge']) < 9, a['edge'], -9))
    K.stubble(M, 1.05, col=(.020, .0135, .0100), long=.00055, dens=.95, zone=m, shade=(-.17, -.17, -.135)); M.ink = M.ink * m ** .5; hairs_of_beard(M)


def corners(M, K):
    """outside the corners of the mouth the painter takes a sliver of skin for lip: smooth, shining and without a beard. It gets both"""
    a = M.a; c0, c1 = a['corners']; out = np.maximum(c0 - a['x'], a['x'] - c1); w = K.S(-.0002, .0006, out) * (1 - K.S(.006, .009, out)) * a['sk'] * (a['z'] > .02) * (np.abs(a['y'] - a['line'](a['x'].clip(c0, c1))) < .006) * K.S(-.0016, .0, a['edge']) * (np.abs(a['edge']) < 9)
    M.c += (w * 1.15)[:, None] * [-.20, -.15, -.12]; M.R += .30 * w; M.H += w * .02 * K.noise3(a['P'], .0008, 77)


def sheet_eyes(M, K):
    """the lashes' roots make a thin dark line along the upper lid, hardly any along the lower (a broad one on both reads as makeup); and the hollow between brow and eye lies in brown shade,
    deepest at its inner end, with the fold of the lid drawn in it (the sheet's eyes: "deep set")"""
    a = M.a; S, g = K.S, K.g2; ax, y, o, sk = a['ax'], a['y'], a['out_e'], a['sk']; near = (1 - S(.0085, .011, a['dl'])) * sk; up = y > np.interp(ax, [.018, .031, .045], [1.5035, 1.5042, 1.5050]); fade = S(.0190, .0240, ax); r = .86 + .14 * K.noise3(a['P'], .0009, 71)
    line = np.where(up, .50 * np.exp(-((o - 1.35) / .95) ** 2), .12 * np.exp(-((o - 1.15) / .50) ** 2) * S(.024, .036, ax)) * near * fade * r; M.c += line[:, None] * [-1.15, -1.25, -1.15]; M.R += .15 * line
    sock = (g(ax, y, .0285, 1.5128, .0165, .0070) + .75 * g(ax, y, .0150, 1.5120, .0062, .0085)).clip(0, 1.1) * sk * S(.0, .03, a['z']) * (1 - a['base']); M.c += sock[:, None] * [-.20, -.30, -.31]; M.R += .10 * sock
    fold = np.exp(-((o - np.interp(ax, [.018, .032, .046], [4.6, 4.0, 4.4])) / .55) ** 2) * up * near * S(.0185, .0225, ax); M.c += fold[:, None] * [-.16, -.24, -.24]


def skin_life(M, K):
    """not one even brown: ruddier over the nose, the cheeks' tops and the ears' side, sallower on the brow and round the mouth, in soft uneven patches; the shine of the brow, the nose and
    the groove under it held back to what a face has after weeks at sea (docs/research/CASTILIAN-FACES.md: no even shine)"""
    a = M.a; g = K.g2; ax, y, P = a['ax'], a['y'], a['P']; c = a['clear'] * a['sk']; n1, n2 = K.noise3(P, .011, 72), K.noise3(P, .0045, 73)
    warm = (.12 * g(ax, y, .043, 1.4800, .019, .013) + .20 * g(ax, y, 0, 1.4700, .015, .016)) * (1 + .35 * n1) + .40 * n1 + .34 * n2; M.c += (warm * c)[:, None] * [-.005, -.085, -.070]; sal = .3 * g(ax, y, 0, 1.548, .055, .026); M.c += (sal * c)[:, None] * [-.015, .0, -.035]
    M.R += c * (.17 * g(ax, y, 0, 1.548, .055, .030) + .13 * g(ax, y, 0, 1.412, .022, .016) + .10 * g(ax, y, 0, 1.4540, .010, .010) + .05 * g(ax, y, 0, 1.485, .009, .028) + .05 + .09 * n2); M.H += c * (.012 * K.noise3(P, .0011, 74) + .010 * K.noise3(P, .0019, 75))


def weathered(M, K):
    """what keeps his skin from being one smooth brown: the colour of his lips runs out into the skin over two millimetres instead of stopping at a line, with fine creases across them;
    sun on the bridge of the nose and the cheekbones; a brown shade of little sleep under the eyes"""
    a = M.a; S, g, P, ed = K.S, K.g2, a['P'], a['edge']; ax, y = a['ax'], a['y']; ok = a['sk'] * (a['z'] > .045); skin = np.log(((np.array(SKIN['tone']) / 255. + .055) / 1.055) ** 2.4); lip = np.log(np.array(SKIN['lips'][0]))
    M.c += .315 * (a['lip'] * (1 - S(.0001, .0024, ed + K.noise3(P, .0022, 91) * .0006)))[:, None] * (skin - lip) + .067 * ((1 - a['lip']) * ok * S(-.0022, -.0002, ed))[:, None] * (lip - skin)
    crease = a['lip'] * (1 - np.abs(np.sin((a['x'] + K.noise3(P * [1, .25, 1], .0030, 92) * .0012) * 2 * np.pi / .0021))) ** 4; M.H -= .021 * crease; M.c -= crease[:, None] * [.042, .055, .055]; M.R += .08 * a['lip']
    c = a['clear'] * a['sk']; n = 1 + .5 * K.noise3(P, .006, 93); M.c += (.5 * c * n * (.9 * g(ax, y, .040, 1.4830, .016, .011) + g(ax, y, 0, 1.4830, .012, .016) + .5 * g(ax, y, .018, 1.4800, .012, .010)))[:, None] * [-.02, -.17, -.13]
    M.c += (.5 * ok * (n * g(ax, y, .0265, 1.4935, .0105, .0042)).clip(0, 1.3))[:, None] * [-.17, -.24, -.17]; M.R += .025 * c


def marks(M, K):
    """twenty-three: no lines, shaved with a knife yesterday: the shadow of the beard under the skin, which draws the jaw, the sun of a southern road on brow, nose and cheekbones"""
    a = M.a; K.weather(M, .62, 0, .10); shaven(M, K); M.R += .11 * a['lip']; whole_lips(M, K); corners(M, K); M.c -= (np.exp(-((a['edge'] + .0009) / .0008) ** 2) * (a['z'] > .048) * a['sk'] * np.where(a['upper'], 1, .35))[:, None] * [.05, .057, .054]; import nose; nose.dark(M, K)
    sheet_eyes(M, K)
    hollow = K.g2(a['ax'], a['y'], .052, 1.468, .013, .022) * a['sk'] * K.S(-.01, .03, a['z']); M.c += hollow[:, None] * [-.10, -.13, -.13]              # and under the cheekbone
    skin_life(M, K); beauty(M, K); weathered(M, K)


def body(col, P, arm, el, wr, noise3, S):
    """paler where the shirt has been, nipples, the shade that lies between the muscles, and the hair of a dark young man, each hair drawn on the skin: thick between the
    breasts, a line down the belly that opens round the navel, forearms and shins, a few along the spine and at the nape (all as the sheet shows it). Heights are his own"""
    from scipy.spatial import cKDTree
    x, y, z = P.T; ax = np.abs(x); g = lambda u, c, r: np.exp(-((u - c) / r) ** 2); trunk = 1 - S(.25, .55, arm); front = S(-.03, .02, z); back = 1 - S(-.06, -.03, z); wob = noise3(P, .02, 61) * .004
    open_ = g(ax + wob * 2, 0, .050) * S(1.33, 1.42, y) * front; shirt = np.maximum(trunk * S(.95, 1.0, y) * (1 - S(1.40, 1.46, y + wob)), S(.25, .55, arm) * S(el[1] - .02, el[1] + .05, y + wob)) * (1 - open_); col = col + shirt[:, None] * [.050, .085, .125]; hands = S(.4, .7, arm) * (1 - S(wr[1] - .01, wr[1] + .06, y)); col = col + hands[:, None] * [-.03, -.05, -.07]
    low = np.interp(ax, [0, .02, .06, .10, .135, .16], [1.268, 1.262, 1.256, 1.262, 1.286, 1.315]); dark = (.16 * g(y, low - .006, .008) * S(.02, .05, ax) * (1 - S(.12, .15, ax)) + .12 * g(ax, 0, .006) * S(1.27, 1.29, y) * (1 - S(1.35, 1.38, y)) + .10 * g(ax, 0, .006) * S(1.10, 1.12, y) * (1 - S(1.22, 1.25, y))) * front * trunk + .14 * g(ax, 0, .010) * back * S(1.0, 1.05, y) * (1 - S(1.36, 1.40, y)) * trunk
    col = col - dark[:, None] * [.9, 1.05, 1.]
    for s in (-1, 1):
        f = np.where((z > 0) & (np.abs(x - s * .086) < .02) & (np.abs(y - 1.284) < .02))[0]
        if len(f): c = P[f[np.argmin(np.hypot(x[f] - s * .086, y[f] - 1.284))]]; d = np.linalg.norm(P - c, axis=1) * 1000 * (1 + .10 * noise3(P, .006, 63)); col = col + ((1 - S(8.5, 12.5, d)) * (.8 + .2 * noise3(P, .0016, 64)))[:, None] * [-.34, -.66, -.60] + ((1 - S(2., 4.5, d)) * .5)[:, None] * [-.20, -.40, -.30]
    # the hairs. Fields: how close they stand (per square centimetre), and which way they lie
    r = np.random.default_rng(1469); kn, legs = .495, (y < .62) & (y > .10); up = np.stack([0 * x, 0 * x + 1, 0 * x], 1); side = np.stack([np.sign(x) + (x == 0), 0 * x, 0 * x], 1); n1 = (1 + .9 * noise3(P, .012, 65)).clip(.15, 2)
    chest = (34 * g(ax, 0, .024) * g(y, 1.300, .042) + 13 * g(ax, .040, .034) * g(y, 1.320, .034) + 4 * g(ax, .072, .026) * g(y, 1.292, .026) + 7 * g(ax, 0, .040) * g(y, 1.365, .025)) * front * trunk; line = (13 * g(ax, 0, .0075 + .012 * g(y, 1.24, .02)) * S(1.09, 1.12, y) * (1 - S(1.25, 1.27, y)) + 20 * g(ax, 0, np.interp(y, [1.02, 1.05, 1.088, 1.12], [.034, .026, .024, .010])) * S(.98, 1.0, y) * (1 - S(1.11, 1.14, y))) * front * trunk
    fore = S(.5, .8, arm) * S(wr[1] - .03, wr[1] + .02, y) * (1 - S(el[1] - .02, el[1] + .05, y)); out_ = np.clip(.35 + .9 * np.sign(x) * (x - np.sign(x) * np.interp(y, [wr[1], el[1]], [abs(wr[0]), abs(el[0])])) / .03 + .5 * (-(z - el[2])) / .04, 0, 1.4); fore = 15 * fore * out_; shin = 11 * legs * S(.10, .15, y) * (1 - S(kn + .02, kn + .12, y)) * (1 - .6 * g(y, kn, .03)); nape = 5 * g(ax, 0, .012) * back * trunk * S(1.0, 1.04, y) + 7 * g(ax, 0, .030) * back * trunk * g(y, 1.01, .030)
    dens = (chest + line + fore + shin + nape) * n1; area = 1.75 / max(len(P), 1) * 1e4; tot = dens.sum() * area; n = int(min(tot * .42, 11000)); i = r.choice(len(P), n, p=dens / dens.sum()); at = P[i].copy(); way = (chest / (dens / n1 + 1e-9))[i]; li = (line / (dens / n1 + 1e-9))[i]; fo = ((fore + shin) / (dens / n1 + 1e-9))[i]; xi, yi = x[i], y[i]
    v = way[:, None] * (np.stack([np.sign(xi) * S(.004, .035, np.abs(xi)) * 1.1, np.where(yi > 1.30, .75, -.55), 0 * xi], 1)) + li[:, None] * np.stack([np.sign(xi) * S(.002, .02, np.abs(xi)) * .8, np.where(yi < 1.075, .3, -1.), 0 * xi], 1) + fo[:, None] * np.stack([np.sign(xi) * .35, 0 * xi - 1., -.25 + 0 * xi], 1) + np.array([0, -.35, 0]); v = v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-9) + r.normal(0, .30, (n, 3)); L = (.0125 * way + .012 * li + .011 * fo + .004) * r.uniform(.45, 1.25, n); bend = r.normal(0, 1.0, n) + r.choice([-1.1, 1.1], n) * way; near = cKDTree(P[::2]); k0 = 34; wide = max(.00022, .50 * np.sqrt(area / 1e4)); pts, thick = [], []; prev = at.copy(); nrm = None
    for t in np.linspace(0, 1, k0):
        d, j = near.query(at, workers=2); at = P[::2][j] + (at - P[::2][j]) * .15; pts.append(at.copy()); thick.append((1 - .75 * t ** 2) * (d < .004)); d3, j3 = near.query(at, k=6, workers=2); e1 = P[::2][j3[:, 3]] - at; e2 = P[::2][j3[:, 5]] - at; nn = np.cross(e1, e2); q = np.linalg.norm(nn, axis=1, keepdims=True); nn = np.where(q > 1e-12, nn / (q + 1e-15), 0); nn = nn * np.where((nn * np.stack([at[:, 0] * 0, at[:, 1] * 0, np.where(at[:, 2] > -.02, 1., -1.)], 1)).sum(1) < 0, -1, 1)[:, None]; nrm = nn if nrm is None else nrm * .7 + nn * .3
        u = v - nrm * (v * nrm).sum(1, keepdims=True); u = u / (np.linalg.norm(u, axis=1, keepdims=True) + 1e-9); w = np.cross(nrm, u); a_ = bend * (t - .15); u = u * np.cos(a_)[:, None] + w * np.sin(a_)[:, None]; at = at + u * (L / (k0 - 1))[:, None]
    pts, thick = np.concatenate(pts), np.concatenate(thick); ok = np.where(dens > .05)[0]; reach = cKDTree(P[ok]).query(P, distance_upper_bound=.012, workers=2)[0]; q = np.where(np.isfinite(reach))[0]; tr = cKDTree(pts); d, j = tr.query(P[q], k=12, distance_upper_bound=wide * 2.6, workers=2); th = np.where(np.isfinite(d), thick[np.minimum(j, len(thick) - 1)], 0); ink = (np.exp(-(np.where(np.isfinite(d), d, 1) / wide) ** 2) * th); own = ink.max(1) + .35 * (ink.sum(1) - ink.max(1)).clip(0, 1.2); k = np.zeros(len(P)); k[q] = np.clip(own * .40, 0, .58); k = k[:, None]
    shade = (1 - np.exp(-(chest + line) * n1 / 60))[:, None] * [-.20, -.22, -.20]; col = col + shade; print('hairs on the body', n, 'covering', float((k > .2).mean().round(4)))
    return np.log(np.exp(col) * (1 - k) + np.array([.030, .0185, .0120]) * k)

# ---------- the body (../mateo_body.py sets the shared one on his bones and gives it the sheet's widths): the muscles, bones and hollows under a lean young skin ----------
def shape(P, W, O):
    """P is the finished mesh in metres, W the bone weights (changed in place), O his joints. Heights are his own: pit of the throat 1.417, nipples 1.296, navel 1.09"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); g = lambda v, c, r: np.exp(-((v - c) / r) ** 2)
    P = P.copy(); ln = lambda *b: W[:, list(b)].sum(1); arm = ln(3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)); leg = ln(7, 8, 9, 10, 22, 23, 24, 25); x, y, z = P.T.copy(); ax, sg = np.abs(x), np.sign(x); trunk = (1 - S(.25, .60, arm)) * (1 - S(.3, .7, leg)) * (y < 1.455)
    # his spine is jointed all the way up (the others bend at the waist only): each part of the back turns with the joint below it
    J = [O[11][1], O[12][1], O[1][1]]; T = ln(0, 11, 12, 1); q = [S(j - .050, j + .050, y) for j in J]; W[:, 0], W[:, 11], W[:, 12], W[:, 1] = T * (1 - q[0]), T * (q[0] - q[1]).clip(0), T * (q[1] - q[2]).clip(0), T * q[2]
    zc = np.interp(y, [.93, 1.09, 1.30, 1.42], [-.010, -.012, -.026, -.036]); ang = np.degrees(np.arctan2(ax, z - zc)); fr, bk = 1 - S(70, 100, ang), S(95, 125, ang); nx, nz = np.sin(np.radians(ang)) * sg, np.cos(np.radians(ang)); d = np.zeros(len(P))
    # chest: the breast muscle is a flat plate that ends in a low edge, squarer than the shared body has it
    low = np.interp(ax, [0, .02, .06, .10, .135, .16], [1.274, 1.268, 1.264, 1.272, 1.296, 1.325]); d -= .0105 * g(ax, .070, .042) * g(y, 1.280, .030) * fr
    pl = S(low - .012, low + .016, y) * (1 - S(1.325, 1.400, y)) * S(.004, .030, ax) * (1 - S(.115, .155, ax)); d += .0085 * pl * fr; d -= .0030 * g(ax, 0, .012) * S(1.255, 1.275, y) * (1 - S(1.38, 1.42, y)) * fr; d -= .0030 * g(y, low - .012, .011) * S(.03, .06, ax) * (1 - S(.12, .15, ax)) * fr
    # belly: the line down the middle, the two edges of the straight muscle, three faint bands across, the hollow under the ribs, the hip bone's line
    mid = S(1.02, 1.10, y) * (1 - S(1.235, 1.265, y)); e = np.interp(y, [1.0, 1.10, 1.25], [.050, .064, .072]); d -= (.0032 * g(ax, 0, .0075) * mid + .0028 * g(ax, e, .012) * mid) * fr; d += .0030 * S(.006, .020, ax) * (1 - S(e - .016, e, ax)) * mid * fr
    for h, k in ((1.128, .0016), (1.170, .0022), (1.212, .0020)): d -= k * g(y, h + .10 * ax, .0065) * S(.004, .012, ax) * (1 - S(e - .012, e + .004, ax)) * fr
    arch = np.interp(ax, [0, .02, .05, .09, .13], [1.240, 1.222, 1.180, 1.135, 1.105]); d -= .0035 * g(y, arch - .016, .016) * S(.03, .06, ax) * (1 - S(.11, .14, ax)) * fr; d += .0018 * g(y, arch + .008, .012) * S(.03, .06, ax) * (1 - S(.12, .15, ax)) * fr
    hip = np.interp(ax, [.05, .09, .13], [.955, 1.000, 1.045]); d -= .0040 * g(y, hip, .012) * S(.05, .08, ax) * (1 - S(.13, .15, ax)) * fr
    for i in range(4): h = 1.235 - .030 * i; d += .0016 * g(y - .55 * (ax - .125), h, .0085) * g(ang, 66, 16)                                          # the saw of muscle on the ribs
    # collar bones and the pit between them
    cl = np.interp(ax, [.010, .05, .10, .16], [1.408, 1.408, 1.413, 1.416]); on = S(.010, .025, ax) * (1 - S(.135, .165, ax)) * (z > zc - .005); d += .0036 * g(y, cl, .0070) * on; d -= .0036 * g(y, cl + .020, .010) * on * (ax > .03) + .0024 * g(y, cl - .017, .010) * on; d -= .0030 * g(ax, 0, .010) * g(y, 1.417, .012) * fr
    # back: the furrow of the spine between two long muscles, the shoulder blades, the broad muscle that makes the V, the dimples over the hips
    d -= .0060 * g(ax, 0, .012) * S(.99, 1.04, y) * (1 - S(1.36, 1.41, y)) * bk; d += .0036 * g(ax, .032, .017) * S(.99, 1.05, y) * (1 - S(1.20, 1.32, y)) * bk
    bl = np.interp(y, [1.21, 1.27, 1.37], [.088, .066, .082]); d -= .0030 * g(ax, bl, .012) * S(1.20, 1.23, y) * (1 - S(1.35, 1.39, y)) * bk; d += .0034 * g(ax, bl + .030, .022) * S(1.215, 1.25, y) * (1 - S(1.34, 1.39, y)) * bk; d -= .0024 * g(y, 1.212 + .25 * (ax - .09), .010) * S(.06, .09, ax) * (1 - S(.13, .15, ax)) * bk
    d += .0040 * g(y, 1.200, .045) * g(ang, 118, 22); d -= .0030 * (g(ax, .040, .013) * g(y, 1.005, .014)) * bk
    # the front as the sheet's side view has it (5 mm at most is left between them): fuller under the collar bones, the belly flat, and the furrow down the middle a line and not a ditch
    d += np.interp(y, [1.00, 1.03, 1.06, 1.09, 1.12, 1.16, 1.20, 1.23, 1.26, 1.33, 1.37, 1.41], [0, -.006, -.010, -.010, -.006, -.002, .001, .003, 0, -.003, .007, 0]) * (1 - S(35, 85, ang)); d += (.0065 * g(y, 1.17, .055) + .0055 * g(y, 1.335, .040)) * g(ax, 0, .016) * fr
    d = d * trunk; P[:, 0] += d * nx; P[:, 2] += d * nz
    # the neck of a man: the long muscle from behind the ear down to the pit of the throat, the hollow before it and the one behind it over the collar bone, the Adam's apple
    x, y, z = P.T.copy(); ax = np.abs(x); a_ = np.degrees(np.arctan2(ax, z + .006)); on = S(1.405, 1.425, y) * (1 - S(1.492, 1.512, y)) * (1 - S(.25, .60, arm)); mus = np.interp(y, [1.415, 1.435, 1.455, 1.480, 1.510], [12, 24, 36, 56, 84]); gg = lambda v, c, r: np.exp(-((v - c) / r) ** 2)
    e = .0050 * gg(a_, 88, 42) * on * S(1.43, 1.46, y) + .0042 * gg(a_, mus, 11) * on - .0024 * gg(a_, mus - 21, 9) * on * S(1.425, 1.445, y) - .0050 * gg(a_, mus + 34, 17) * gg(y, 1.432, .016) * (1 - S(.25, .60, arm)); e += (.0052 * gg(ax, 0, .0085) * gg(y, 1.468, .0085) + .0022 * gg(ax, 0, .010) * gg(y, 1.452, .012) - .0016 * gg(ax, 0, .011) * gg(y, 1.484, .008)) * (z > .01)
    P[:, 0] += e * np.sin(np.radians(a_)) * np.sign(x); P[:, 2] += e * np.cos(np.radians(a_))
    # arms and legs, each round its own middle: outward by angle (0 is the front, 90 the outer side, 180 the back)
    for s_, (sh, el, wr, hp, kn, an) in ((1, (3, 4, 19, 7, 8, 22)), (-1, (5, 6, 21, 9, 10, 24))):
        a = S(.35, .75, arm) * (np.sign(x) == s_); c = lambda k, A, B: np.interp(y, [O[B][1], O[A][1]], [O[B][k], O[A][k]])
        cx, cz = np.where(y > O[el][1], c(0, sh, el), c(0, el, wr)), np.where(y > O[el][1], c(2, sh, el), c(2, el, wr)); an_ = np.degrees(np.arctan2((x - cx) * s_, z - cz)); w = lambda c0, r: np.exp(-((((an_ - c0 + 180) % 360) - 180) / r) ** 2)
        e_ = .0042 * w(5, 42) * g(y, 1.262, .034) - .0022 * w(5, 40) * g(y, 1.205, .016) + .0036 * w(150, 40) * g(y, 1.285, .040) + .0026 * w(-150, 40) * g(y, 1.275, .038) - .0022 * w(175, 22) * g(y, 1.225, .026) + .0030 * w(78, 45) * g(y, 1.345, .032) - .0036 * w(75, 34) * g(y, 1.283, .016) - .0020 * (w(35, 14) + w(120, 14)) * g(y, 1.313, .024)
        e_ += .0040 * w(48, 34) * g(y, 1.120, .036) + .0030 * w(-45, 38) * g(y, 1.105, .036) - .0020 * w(5, 16) * g(y, 1.125, .030) + .0020 * w(150, 30) * g(y, 1.085, .045) + .0022 * w(180, 20) * g(y, 1.166, .012)
        P[:, 0] += a * e_ * np.sin(np.radians(an_)) * s_; P[:, 2] += a * e_ * np.cos(np.radians(an_))
        l = S(.4, .8, leg) * (np.sign(x) == s_); cx, cz = np.where(y > O[kn][1], c(0, hp, kn), c(0, kn, an)), np.where(y > O[kn][1], c(2, hp, kn), c(2, kn, an)) + .010; an_ = np.degrees(np.arctan2((x - cx) * s_, z - cz))
        e_ = .0045 * w(35, 30) * g(y, .640, .075) + .0050 * w(-42, 28) * g(y, .590, .042) - .0026 * w(-5, 20) * g(y, .585, .035) + .0034 * w(0, 30) * g(y, .500, .020) - .0030 * (w(38, 14) + w(-38, 14)) * g(y, .505, .024) + .0016 * w(0, 18) * g(y, .448, .012) - .0020 * w(180, 24) * g(y, .505, .040)
        e_ += .0040 * w(-150, 32) * g(y, .365, .046) + .0034 * w(150, 32) * g(y, .380, .046) - .0024 * w(180, 12) * g(y, .370, .050) - .0022 * (w(178, 18)) * g(y, .270, .030) + .0014 * w(-18, 10) * g(y, .330, .090) - .0016 * w(-45, 20) * g(y, .330, .070) + .0018 * (w(85, 22) + w(-88, 22)) * g(y, .085, .013) - .0024 * (w(135, 20) + w(-135, 20)) * g(y, .100, .026)
        P[:, 0] += l * e_ * np.sin(np.radians(an_)) * s_; P[:, 2] += l * e_ * np.cos(np.radians(an_))
    return P


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
# his smile is warm and closed, a little fuller on the lips than wide, and the lower lids come up with it (sheet: warmth)
SMILE = dict(mouthSmile=.88, mouthDimple=.10, cheekSquint=.70, eyeSquint=.22)
# his eyes: Jessie sent a photograph of the shade, 25 Dec 2026, "I want them to be blue but dark enough where the could be mistaken for brown in certain lightings". Measured there against the white of
# the eye: a slate blue so deep that daylight shows it and shade or a fire does not
LOOK = dict(sex='m', sharp=1, calm=(1.425, 1.548), lash=(.78, .50, .8), iris=[[.0092, .0120, .0154], [.0148, .0194, .0258]], white=[.225, .192, .163], tones=[.0058, .0040, .0031, .0098, .0060, .0043])
HAIR = dict(style='dark-waves', line='M', cap=(.047, -.08, .08, .0065))      # and the same hair under his soft cap: <name>-cap. The heads he wore before are kept: dark-curls (the same cut, curled: "too curly", Jessie, 25 Dec), full-curls, loose-waves
# and his beard, as many files as it has lengths and shapes: mateo-beard-<kind>. The game puts on the one the day calls for (BEARDLOOK16)
BEARD = dict(style='young-beard', look=dict(root=[.0034, .0025, .0021], tip=[.0054, .0036, .0028], cord=[.017, .0086, .0054], sheen=[.11, .090, .075]))
