"""Arkaitz, 35, a Basque soldier for hire from Biscay; the wall and the watch (cast.json). "Tall, rangy, clean shaven, long dark hair tied back, a soldier's brigandine." "Few words, Basque oaths
under his breath." DRAFT for the sculptor: the names of the shapes were checked against tools/leads/base, nothing was built or looked at."""
import numpy as np

# ---------- the shape of the face (../faces.py) ----------
# A long face hung from high broad cheekbones: the forehead low, the brow heavy and level, the eyes long and narrow under it, the outer corners down; a long narrow nose; a wide
# mouth set low, shut; the jaw goes in fast below it to a small chin.
FACE = dict(eth={'caucasian': .97, 'african': .03}, sex=1., age=36, own={
    'head/head-invertedtriangular': .62, 'head/head-scale-vert-incr': .16, 'head/head-scale-horiz-incr': .34, 'head/head-fat-decr': .30, 'forehead/forehead-scale-vert-decr': .16, 'forehead/forehead-temple-decr': .20,
    'cheek/*cheek-bones-incr': .62, 'cheek/*cheek-volume-decr': .30, 'cheek/*cheek-inner-decr': .16, 'cheek/*cheek-trans-up': .14,
    'eyebrows/eyebrows-trans-down': .30, 'eyebrows/eyebrows-trans-forward': .26, 'eyebrows/eyebrows-angle-up': .08,
    'eyes/*eye-scale-incr': .30, 'eyes/*eye-corner1-down': .20, 'eyes/*eye-eyefold-down': .26, 'eyes/*eye-push1-in': .06, 'eyes/*eye-bag-incr': .40, 'eyes/*eye-trans-out': .30,
    'nose/nose-scale-vert-decr': .42, 'nose/nose-scale-horiz-decr': .10,
    'mouth/mouth-scale-horiz-incr': .42, 'mouth/mouth-trans-down': .50, 'mouth/mouth-lowerlip-volume-incr': .20, 'mouth/mouth-upperlip-volume-decr': .10, 'mouth/mouth-laugh-lines-in': .22,
    'chin/chin-width-decr': .95, 'chin/chin-prominent-decr': .34, 'chin/chin-height-incr': .30, 'chin/chin-bones-decr': .60, 'ears/*ear-scale-decr': .22, 'ears/*ear-wing-incr': .10, 'ears/*ear-trans-backward': .20,
    'neck/neck-scale-vert-incr': .20, 'neck/measure-neck-circ-decr': .06})


# His nose, built from what stands under the skin of one (../nose.py): 52 mm from root to foot and 34 across, a narrow bone, straight without a step or a hook, the tip rounder than the bone
# above it and level, thin wings close to it. No surgeon's nose: it stands a little to his left, the ridge has two soft edges and nothing dips before the tip
def nose_of(N, root):
    return dict(N, side=[*root, (0, .5), (-2.5, 1.2), (-5, 2.4), (-8, 4.2), (-12, 6.6), (-16, 8.9), (-20, 11.1), (-24, 13.2), (-28, 15.2), (-32, 17.0), (-35, 18.1), (-38, 18.6), (-42, 18.3), (-46, 17.2)],
        top=[(4, 4.2), (0, 3.4), (-4, 3.3), (-9, 3.5), (-14, 3.7), (-20, 3.6), (-26, 3.6), (-31, 4.0), (-38, 5.0)], walls=[(4, .8), (0, .6), (-8, .56), (-16, .58), (-24, .54), (-34, .48)], edge=5.9, roof_to=-43.0, foot=-52.0,
        tip=dict(u=3.5, v=-38.6, z=14.5, r=4.4), soft_tip=8., wing=dict(at=(11.4, -41.2, 1.6), r=(10, 7.6, 5.7), yaw=28, groove=(1.7, 5.6)),
        rim=[(18, -51.0), (15.5, -50.4), (13.4, -48.8), (11, -47.3), (8, -46.2), (4, -46.4), (0, -48.2), (-3, -49.1), (-7, -49.3)], column=[(-42.6, 13.9, 4.2), (-46.3, 10.4, 3.9), (-46.4, 6.5, 3.8), (-46.0, 3, 4.0)],
        nostril=[(4.4, 9.4), (5.3, 12.9), (7.3, 12.1), (9.6, 8.1), (10.6, 3.4), (9.3, .6), (6.8, .7), (4.8, 3.8)], bed=[(6, 9), (0, 10), (-8, 12.5), (-16, 16.5), (-26, 20), (-37, 21.3), (-45, 20.3), (-49, 17), (-55, 12)], cheek=[(4, 6), (-10, 6), (-24, 4.2), (-33, 1.7), (-43, 1.1), (-47, 1.7), (-51, 3)])


# the opening of his eyes, millimetres out from the middle of the face and up from the middle of the ball: long and narrow, the outer corner a millimetre and a half lower than the inner
UP = np.array([(17.8, -1.7), (18.8, -.7), (20.2, .5), (22, 1.6), (24.5, 2.5), (27.5, 2.8), (30.5, 2.75), (33.5, 2.4), (36.5, 1.75), (39.5, .65), (42, -.5), (44.4, -1.9), (46.2, -3.2), (49, -5.4)])
LO = np.array([(17.8, -1.9), (19.2, -2.6), (21.5, -3.4), (24.5, -4.2), (28, -4.9), (31.5, -5.2), (35, -5.15), (38.5, -4.85), (41.5, -4.4), (44.4, -3.8), (46.2, -3.45), (49, -5.5)])
BONES = [
    ([(38, -19), (47, -17), (56, -13), (63, -8)], 2.6, 6.0, 28),                 # high broad cheekbones that run back to the ear
    ([(60, -32), (52, -41), (45, -51), (39, -61)], -.8, 10., 22),                # hardly a hollow under them, a flat plane
    ([(3, 15), (12, 14.5), (22, 15), (32, 16), (40, 14)], 1.5, 5.0, 35),         # the bone of the brow
    ([(36, 9.5), (42, 6.5), (47, 2.5)], 1.3, 3.2, 35),                           # and the skin that hangs from it on to the outer end of the lid
    ([(60, 22), (60, 36)], -1.2, 13., 5),                                        # the temple
    ([(27, -26)], -.4, 9.0, 45),
    ([(57, -68), (50, -84), (38, -98)], -1.5, 8.5, 0),                         # the jaw goes in fast below the mouth, and its edge is not a soldier's
    ([(0, -84), (13, -85)], -1.3, 4.0, 60), ([(0, -102)], .7, 6.5, 60)]          # the fold over the chin, and the chin


def face(P, I, eyes, part, say=False):
    """the last hand on the finished head (../sculpt.py); P and eyes are changed in place, in metres"""
    import sculpt as K, nose; S, g = K.S, K.g; P0, eyes0 = P.copy(), eyes.copy(); sk = part == 0; x, y, z = P.T; sg = np.sign(x); hd = P[:, 1] > eyes[0, 1] - .175
    mm = lambda: (np.abs(P[:, 0]) * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000)
    # 63 mm from pupil to pupil, and what lies round each eye along with it; the outer corner further out: long eyes
    e = eyes[0].copy(); out = .0315 - e[0]; d = np.sqrt((np.abs(x) - e[0]) ** 2 + ((y - e[1]) * 1.1) ** 2 + ((z - e[2] - .012) * .8) ** 2); P[:, 0] += sg * out * (1 - S(.015, .036, d)) * S(.007, .0165, np.abs(x)) * (z > -.01); eyes[:, 0] += np.sign(eyes[:, 0]) * out; eyes[:, 1] -= .0021; eyes[:, 2] -= .0003
    q = np.abs(P[:, 0]) - eyes[0, 0]; d = np.sqrt(q ** 2 + ((y - e[1]) * 1.2) ** 2 + ((z - e[2] - .012) * .8) ** 2); P[:, 0] += sg * q * np.where(q > 0, .13, .08) * (1 - S(.0145, .034, d)) * (z > -.01)
    K.lids(P, I, eyes, np.where((d < .036)[:, None], P.copy(), P0), np.c_[eyes[:, 0], eyes0[:, 1:]], sk, UP, LO, say=say); Q = P.copy(); K.under_eyes(Q, I, eyes, sk, LO); P[:] += (Q - P) * .55; u, v, z = mm(); K.ease(P, I, sk * g(u, 20.5, 3.2) * g(v, 4.2, 2.8) * (z > 60) * .6, 7)          # the fold runs into the inner corner without a kink
    u, v, z = mm(); q = (v + 1.35) * sk * (z > 20); w = g(u, 19.0, 1.9) * np.exp(-((np.abs(v + 1.35) - 1.4).clip(0) / 3.2) ** 2); P[:, 1] -= (.95 * S(-.5, .9, q) - .60 * S(-.5, .9, -q)) * w * sk * (z > 20) / 1000          # the shared lids end 20 mm out: from there in, both edges run on to a point
    for e_ in eyes: d = P - e_[:3]; r = np.linalg.norm(d, axis=1); far = r - e_[3]; k = (sk | (part == 2)) * (np.sign(e_[0]) * d[:, 0] < 0) * g(np.sign(e_[0]) * d[:, 0] * 1000, UP[0, 0] - abs(e_[0]) * 1000, 3.4) * g(d[:, 1] * 1000, -1.9, 3.4) * S(0, 4, d[:, 2] * 1000) * (1 - S(3.0, 6.5, far * 1000)) * (far > .0002); P -= (d / r[:, None]) * ((far - .0002) * .80 * k)[:, None]          # the inner corner lies against the ball: no dark slit there from the side
    h = type('H', (), dict(P=P, I=I, eyes=eyes, part=part)); top = np.array([13., 9, 6, 3, 0]); pr = K.profile(h, top); B4 = P.copy(); u, v, z = mm(); nose.build(P, I, eyes, part, nose_of(nose.PROUD, [(v_, float(r - pr[4])) for v_, r in zip(top[:4], pr)]), say=say); w = S(-5, -20, (B4[:, 1] - eyes[0, 1]) * 1000)[:, None]; P[:] = B4 + (P - B4) * w; K.ease(P, I, sk * g(u, 13, 6) * S(3, 8, u) * g(v, -22, 12) * .5, 5); nose.bend(P, eyes, part, 1.2)          # the root of it is his own, and good: the new nose begins under the bone
    u, v, z = mm(); P[:, 0] += sg * (3.4 * g(v, -10, 19) * S(28, 58, u) + 1.2 * g(v, -72, 16) * S(20, 46, u)) * S(-34, 2, z) * sk * hd / 1000; u, v, z = mm(); P[:, 0] += sg * 2.4 * S(3, 22, u) * (1 - S(27, 50, u)) * g(v, -72, 13) * S(25, 50, z) * hd / 1000; u, v, z = mm(); P[:, 1] += (1.7 * g(u, 26, 6.5) * g(v, -73, 6) + .35 * g(u, 5.5, 3.2) * g(v, -64.5, 3.5)) * (z > 40) * hd / 1000          # broad over the cheekbones; a wide mouth, its corners only just lower than its middle
    K.bones(P, I, eyes, part, BONES)
    u, v, z = mm(); w = 1.35 * g(u, 0, 2.7) * S(-39.6, -42.4, v) * S(-50.5, -46, v) * sk * (z - eyes[0, 2] * 1000 > 26); P[:, 2] += .87 * w / 1000; P[:, 1] -= .45 * w / 1000; K.ease(P, I, sk * g(u, 0, 5.5) * g(v, -43, 3.6) * (z - eyes[0, 2] * 1000 > 30), 5)          # the tip runs on into the bridge between the nostrils: a soft ridge there, not a groove
    c = np.linalg.norm(P * 1000 - [-37, eyes[0, 1] * 1000 -122, 73.5], axis=1); K.ease(P, I, np.exp(-(c / 6.5) ** 2) * (c < 20), 16)          # two triangles lie folded where the head is sewn to the body, on the right of the neck: drawn flat
    # no face is the same on both sides: the right brow stands a millimetre lower, the left corner of the mouth too, and the jaw goes a millimetre and a half to his right
    u, v, z = P[:, 0] * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000; fr = S(-10, 35, z) * sk; P[:, 1] += (-.7 * g(u, -31, 17) * g(v, 18, 9) + .4 * g(u, 31, 17) * g(v, 18, 9) - .8 * g(u, 27, 10) * g(v, -73, 9)) * fr / 1000; P[:, 0] -= 1.3 * S(-62, -100, v) * hd * S(-20, 30, z) / 1000


# ---------- the body (../person.py) ----------
def shape(P, W, O):
    """long, roped and lean: flesh off between the joints, the joints as they are; a flat chest, collar bones with a hollow over them, the long cords and the apple of a thin man's neck. A stone
    broke his right collar bone twelve years ago: it healed with a knob, and the shoulder has hung 12 mm lower since. His height is the old one"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); g = lambda v, c, r: np.exp(-((v - c) / r) ** 2); P = P.copy(); ln = lambda *b: W[:, list(b)].sum(1)
    def limb(a, b, js, at, k):
        a, b = O[a], O[b]; d = b - a; L = np.linalg.norm(d); d = d / L; t = ((P - a) @ d) / L; c = a + d * (t * L)[:, None]; w = S(.30, .75, ln(*js)) * np.interp(t, at, k); P[:] = P - (P - c) * w[:, None]
    for sh, el, wr, th, kn, an, up, f in ((3, 4, 19, 7, 8, 22, [3, 18], range(26, 41)), (5, 6, 21, 9, 10, 24, [5, 20], range(41, 56))):
        limb(sh, el, [*up, el], [-.20, -.05, .12, .32, .60, .85, 1.], [.06, .13, .16, .16, .15, .06, 0]); limb(el, wr, [el, wr, *up, *f], [0, .20, .45, .75, .95], [0, .02, .05, .05, 0]); limb(th, kn, [th, kn], [-.02, .12, .45, .75, .95], [.01, .05, .09, .06, 0]); limb(kn, an, [kn, an], [.03, .22, .40, .75, .95], [0, .03, .05, .04, 0])
    arm = ln(3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)); leg = ln(7, 8, 9, 10, 22, 23, 24, 25); trunk = (1 - S(.25, .60, arm)) * (1 - S(.3, .7, leg)); pit = O[3][1] + .068; x, y, z = P.T.copy(); ax, sg = np.abs(x), np.sign(x); mid = np.median(z[(np.abs(y - pit + .12) < .02) & (trunk > .9)])
    ang = np.degrees(np.arctan2(ax, z - mid)); fr = 1 - S(70, 105, ang); d = np.zeros(len(P))
    cl = np.interp(ax, [.012, .05, .10, .17], [pit - .003, pit + .001, pit + .008, pit + .012]); on = S(.012, .028, ax) * (1 - S(.150, .180, ax)) * (z > mid - .02) * (1 - S(.6, .9, arm))
    d += .0036 * g(y, cl, .0088) * on * S(.012, .036, ax) - .0036 * g(y, cl + .023, .0125) * on * S(.03, .05, ax) - .0014 * g(y, cl - .018, .011) * on - .0018 * g(ax, 0, .013) * g(y, pit, .013) * fr; d += .0072 * g(x, -.068, .0135) * g(y, cl, .0095) * (z > mid)          # the knob: a third of the way out on the right
    low = pit - np.interp(ax, [0, .02, .06, .10, .14, .17], [.150, .157, .162, .152, .122, .10]); d += (.0032 * S(low - .012, low + .016, y) * (1 - S(pit - .10, pit - .03, y)) * S(.004, .03, ax) * (1 - S(.12, .16, ax)) - .0030 * g(y, low - .010, .011) * S(.03, .06, ax) * (1 - S(.12, .15, ax)) - .0026 * g(ax, 0, .012) * S(pit - .17, pit - .14, y) * (1 - S(pit - .05, pit - .02, y))) * fr * trunk
    for i in range(3): d += .0014 * g(y - .55 * (ax - .125), pit - .20 - .032 * i, .0085) * g(ang, 66, 18) * trunk
    P[:, 0] += d * np.sin(np.radians(ang)) * sg; P[:, 2] += d * np.cos(np.radians(ang))
    x, y, z = P.T.copy(); ax = np.abs(x); y = y - (pit - 1.417); a_ = np.degrees(np.arctan2(ax, z - np.median(z[(np.abs(y - 1.455) < .008) & (ax < .08)]))); on = S(1.405, 1.425, y) * (1 - S(1.485, 1.505, y)) * (1 - S(.25, .60, arm)); mus = np.interp(y, [1.415, 1.435, 1.455, 1.480, 1.510], [12, 26, 38, 58, 84])
    e = .0026 * g(a_, mus, 13) * on - .0014 * g(a_, mus - 24, 12) * on * S(1.425, 1.445, y) - .0026 * g(a_, mus + 34, 19) * g(y, 1.432, .016) * (1 - S(.25, .60, arm)); e += (.0038 * g(ax, 0, .0105) * g(y, 1.469, .0115) + .0016 * g(ax, 0, .012) * g(y, 1.450, .014)) * (z > .01); P[:, 0] += e * np.sin(np.radians(a_)) * np.sign(x); P[:, 2] += e * np.cos(np.radians(a_))
    x, y, z = P.T.copy(); right = S(.045, .165, -x) * S(pit - .30, pit - .06, y) * np.where(arm > .5, S(O[21][1] + .03, O[6][1] + .05, y), 1.); P[:, 1] -= .012 * right * (1 - S(pit + .035, pit + .065, y) * (ax < .09)); import company; return company.neck(P, W, O, .034)


# ---------- skin (../skin.py) ----------
# The fairest of the crew after the friar, and the one that shows the weather most: it burns before it browns, so nose, cheekbones, ear tops and the back of the neck are red-brown and the
# brow under the cap is not. Shaved every second or third day with a knife he keeps for it.
SKIN = dict(scalp=dict(ears=False, parting=False), tone=(176, 128, 100), freckles=.10, brow=dict(thick=1.28, up=-.0014, arch=-.0008, tilt=-.0002, inner=-.0006, n=1080, full=.95, long=1.10), hair=[.0125, .0086, .0066], root=[.0088, .0062, .0050], lips=([.232, .098, .074], [.292, .136, .106]), red=.6, lids=.95, spots=12, sun=.85, pores=1.3, net=1.2, wrap=(196, 184, 158))
MOLES = [((-.0098, 1.4262, .0640), .95, 1.15), ((.0560, 1.4420, .0250), .45, .60)]        # below the right of the lower lip: the old model's own; a small one on the left jaw. None under the left eye (Samuel's), none on the right cheek or the left of the throat (Mateo's)


def lin(c): c = np.array(c, float) / 255.; return ((c + .055) / 1.055) ** 2.4


def lips(M, K, soft=.30, dry=1.):
    """their own colour right into the corners (the painter leaves two spots of bare skin there), its edge running out into the skin over two millimetres, fine creases across, and skin beside
    the corners that is skin again: after cast/mateo.py whole_lips(), corners() and weathered()"""
    a = M.a; S, P, ed = K.S, a['P'], a['edge']; c0, c1 = a['corners']; tone, lip = np.log(lin(SKIN['tone'])), np.log(np.array(SKIN['lips'][0])); w = S(c0 - .0004, c0 + .0010, a['x']) * S(c1 + .0004, c1 - .0010, a['x']) * (1 - S(.0005, .0013, np.abs(a['y'] - a['line'](a['x'])))) * (a['z'] > .02) * a['sk'] * (1 - a['lip']); M.c += w[:, None] * (lip + np.log(.70) - tone)
    out = np.maximum(c0 - a['x'], a['x'] - c1); w = S(-.0002, .0006, out) * (1 - S(.006, .009, out)) * a['sk'] * (a['z'] > .02) * (np.abs(a['y'] - a['line'](a['x'].clip(c0, c1))) < .006) * S(-.0016, .0, ed) * (np.abs(ed) < 9); M.c += (w * 1.05)[:, None] * [-.20, -.15, -.12]; M.R += .30 * w
    ok = a['sk'] * (a['z'] > .045); M.c += soft * (a['lip'] * (1 - S(.0001, .0024, ed + K.noise3(P, .0022, 91) * .0006)))[:, None] * (tone - lip) + .07 * ((1 - a['lip']) * ok * S(-.0022, -.0002, ed))[:, None] * (lip - tone)
    crease = a['lip'] * (1 - np.abs(np.sin((a['x'] + K.noise3(P * [1, .25, 1], .0030, 92) * .0012) * 2 * np.pi / .0021))) ** 4; M.H -= .024 * dry * crease; M.c -= (crease * dry)[:, None] * [.045, .060, .060]; flake = a['lip'] * S(.15, .6, K.noise3(P * [1, .5, 1], .0016, 95)) * dry; M.c += flake[:, None] * [.05, .065, .055]; M.H += .012 * flake; M.R += (.08 + .06 * dry) * a['lip']


def eyes_of(M, K, line=.45, hollow=1., tired=.5):
    """the roots of the lashes make a thin dark line along the upper lid and hardly any along the lower; the hollow between brow and eye in brown shade, the fold of the lid drawn in it; the shade
    of little sleep under the eye: after cast/mateo.py sheet_eyes()"""
    a = M.a; S, g = K.S, K.g2; ax, y, o, sk = a['ax'], a['y'], a['out_e'], a['sk']; near = (1 - S(.0085, .011, a['dl'])) * sk; up = y > np.interp(ax, [.018, .031, .045], [1.5035, 1.5042, 1.5050]); fade = S(.0190, .0240, ax) * (1 - .92 * S(.0385, .0450, ax)); r = .86 + .14 * K.noise3(a['P'], .0009, 71)
    l = np.where(up, line * np.exp(-((o - 1.35) / .95) ** 2), .24 * line * np.exp(-((o - 1.15) / .50) ** 2) * S(.024, .036, ax)) * near * fade * r; M.c += l[:, None] * [-1.15, -1.25, -1.15]; M.R += .15 * l
    q = (g(ax, y, .0285, 1.5128, .0165, .0070) + .75 * g(ax, y, .0150, 1.5120, .0062, .0085)).clip(0, 1.1) * sk * S(.0, .03, a['z']) * (1 - a['base']) * hollow; M.c += q[:, None] * [-.20, -.30, -.31]; M.R += .10 * q
    f = np.exp(-((o - np.interp(ax, [.018, .032, .046], [4.6, 4.0, 4.4])) / .55) ** 2) * up * near * S(.0185, .0225, ax); M.c += (f * hollow)[:, None] * [-.16, -.24, -.24]; n = 1 + .5 * K.noise3(a['P'], .006, 93); M.c += (tired * sk * (a['z'] > .045) * (n * g(ax, y, .0265, 1.4935, .0105, .0042)).clip(0, 1.3))[:, None] * [-.17, -.24, -.17]


def corner(M, K):
    """the little red flesh in the inner corner of the eye: the painter leaves the lining of the socket one dull brown, and in the shade of the lid it looks grey"""
    a = M.a; I = a['I'][a['part'][a['I'][:, 0]] == 2]; w = np.ones((len(a['UV']), 1)); q = K.raster(a['UV'], I, a['S'], a['S'], w)[0][a['m']][:, 0].clip(0, 1); print('lining of the eyes painted on', int((q > .5).sum())); M.c += q[:, None] * [.50, .22, .26]


def life(M, K, warm=1., nose_=1., shine=1.):
    """not one even brown: ruddier over nose, cheekbones and ears, sallower on the brow, in soft uneven patches; the shine held back to what a face has after weeks at sea: after cast/mateo.py skin_life()"""
    a = M.a; g = K.g2; ax, y, P = a['ax'], a['y'], a['P']; c = a['clear'] * a['sk']; n1, n2 = K.noise3(P, .011, 72), K.noise3(P, .0045, 73)
    w = warm * (.22 * g(ax, y, .043, 1.4810, .019, .013) + .34 * nose_ * g(ax, y, 0, 1.4720, .014, .015)) * (1 + .45 * n1 + .25 * n2) + .32 * n1 + .28 * n2; M.c += (w * c)[:, None] * [-.02, -.17, -.14]; ear = K.S(.0690, .0735, ax) * (y > 1.452) * (y < 1.54) * (a['z'] < .0) * a['sk']; M.c += (warm * ear * (.55 + .3 * n1))[:, None] * [-.04, -.24, -.20]
    M.R += c * (.17 * g(ax, y, 0, 1.548, .055, .030) + .13 * g(ax, y, 0, 1.412, .022, .016) + .10 * g(ax, y, 0, 1.4540, .010, .010) + .05 * g(ax, y, 0, 1.485, .009, .028) + .05 + .09 * n2) * shine; M.H += c * (.012 * K.noise3(P, .0011, 74) + .010 * K.noise3(P, .0019, 75))


def moles(M, K):
    """as cast/mateo.py beauty(): a little raised, soft at the edge"""
    a = M.a; P = a['P']; f = np.where(a['sk'])[0]
    for i, (at, r, dark) in enumerate(MOLES):
        c = f[np.argmin(((P[f] - at) ** 2).sum(1))]; d = np.linalg.norm(P - P[c], axis=1) * 1000 / r; k = d < 3; q = d[k] * (1 + .16 * K.noise3(P[k] + i, .0011, 41)); w = 1 - K.S(.62, 1.30, q); M.c[k] += (w * dark)[:, None] * [-1.0, -1.30, -1.25]; M.H[k] += .16 * dark * (1 - K.S(.2, 1.15, q)) * min(r, 1)


def cuts(M, K):
    """only a nick on the right of the jaw from his own knife. The stone of twelve years ago left its mark on the collarbone (shape() and body()), not on the face: the cut brow is Gil's"""
    K.scar(M, [(-.0430, 1.4180), (-.0405, 1.4155)], wide=.55, pale=.16, deep=.10)


# a week without a knife, cut short again with scissors: nowhere long, thickest on chin and upper lip. The same numbers for whoever grows it out
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4630, 1.4600, 1.4520, 1.4490, 1.4550, 1.4700, 1.4930, 1.5150, 1.5180], soft=(.0035, .0170), low=1.380, grey=.10, bare=.50)


def cap_line(M, K):
    """two colours of skin: above the brows, where the cap sits, he is as pale as under his shirt; nose, cheekbones and ears are burnt red; and there is a pale band low on the neck, under the collar"""
    a = M.a; S, P = K.S, a['P']; y, z, ax = a['y'], a['z'], a['ax']; n = K.noise3(P, .012, 81) * .0045; pale = np.log(lin((212, 176, 152)) / lin(SKIN['tone'])); w = S(1.5310, 1.5530, y + n - .010 * S(.03, .06, ax)) * S(-.03, .02, z) * a['sk']; M.c += (.50 * w)[:, None] * pale; w = (1 - S(1.352, 1.374, y + n)) * a['sk']; M.c += (.45 * w)[:, None] * pale
    c = a['clear'] * a['sk']; b = (.80 * K.g2(ax, y, .040, 1.4860, .024, .013) + .85 * K.g2(ax, y, 0, 1.4790, .015, .020) * (z > .055) + .35 * K.g2(ax, y, .030, 1.4740, .026, .024)).clip(0, 1.1) * (1 + .5 * K.noise3(P, .007, 82) + .25 * K.noise3(P, .0024, 84)); M.c += (.60 * b * c)[:, None] * np.log(lin((157, 110, 85)) / lin(SKIN['tone']))


def marks(M, K):
    import beards, company, nose
    K.age_lines(M, .46, brow=0., eyes=.45, mouth=1.0, neck=.85); company.creases(M, K, brow=[(1.5402, -.026, .030, .12, -.0010), (1.5478, -.038, .018, .27, -.0024), (1.5472, .022, .037, .16, .0010), (1.5552, -.016, .028, .11, -.0016)], eyes=[(1, (.0490, 1.5030), (.0625, 1.5062), .20), (1, (.0488, 1.4990), (.0610, 1.4935), .22), (-1, (.0492, 1.5045), (.0640, 1.5100), .18), (-1, (.0490, 1.5000), (.0655, 1.4965), .26)]); K.weather(M, .80, 16, .8); cap_line(M, K); cuts(M, K); beards.beard(M, K, BEARD, SKIN['tone'], long=.0011, n=40000, shade=.60, col=(.0215, .0160, .0135), white=(.22, .20, .18), seed=8, dense=.86, wild=.32, zone=lambda x, y, z: beards.thick(x, y, z, BEARD) * (1 - K.S(1.464, 1.482, y) * K.S(-.004, .010, z))); lips(M, K, soft=.36, dry=1.5); nose.dark(M, K); corner(M, K); eyes_of(M, K, line=.20, hollow=.75, tired=.75); life(M, K, warm=.30, nose_=.7); company.lips(M, K, SKIN, .30, -.04, .16, ragged=1.2, hairs=((.030, .022, .018), 26), seed=35); moles(M, K)
    a = M.a; rim = (1 - K.S(.6, 1.9, a['out_e'])) * (1 - K.S(.0085, .011, a['dl'])) * a['sk']; M.c += (.24 * rim)[:, None] * [.02, -.26, -.20]          # red rims: he does not sleep


def body(col, P, arm, el, wr, noise3, S):
    """sun to the wrists and in the opening of the shirt only; brown patches rubbed by the plates on both collar bones; dark hair on the forearms; the skin over the healed bone a little pale and shiny"""
    x, y, z = P.T; pit = el[1] + .245 + .068; ax = np.abs(x); front = z > np.median(z); vee = np.exp(-(ax / (.018 + .30 * np.clip(y - pit + .085, 0, .2))) ** 2) * S(pit - .10, pit - .05, y) * front * (1 - S(.2, .6, arm)); pale = np.log(lin((212, 176, 152)) / lin(SKIN['tone'])); n = noise3(P, .02, 61)
    under = (1 - S(.75, .98, arm) * (1 - S(wr[1] + .02, wr[1] + .055, y + .01 * n))) * (1 - vee) * (1 - S(pit + .018, pit + .064, y + .5 * .01 * n)); col = col + (.60 * under)[:, None] * pale
    rub = (np.exp(-((ax - .105) / .035) ** 2 - ((y - pit - .010) / .013) ** 2)) * front * (1 + .5 * n); col = col + (.30 * rub)[:, None] * [-.45, -.62, -.70]; k = np.exp(-((x + .068) / .014) ** 2 - ((y - pit - .003) / .008) ** 2) * front; return col + k[:, None] * [.05, .12, .14]


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
SMILE = dict(mouthSmile=.35, mouthDimple=.30, mouthPress=.20, cheekSquint=.30)          # hardly a smile: the corners go in, not up
LOOK = dict(sex='m', sharp=1, iris=[[.0300, .0280, .0230], [.0740, .0640, .0430]], tones=[.0072, .0052, .0043, .0128, .0088, .0068], lash=(.80, .55, .85), white=[.265, .220, .182])
HAIR = dict(style='folded-tail', line=[[0, 47], [10, 46.5], [20, 45.5], [30, 45.5], [40, 49.5], [49, 57.5], [58, 65], [66, 76], [76, 93], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]],
            look=dict(root=[.0078, .0056, .0046], tip=[.0250, .0165, .0108], grey=0., cord=[.075, .040, .018]))
