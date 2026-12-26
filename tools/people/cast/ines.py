"""Inés, 31, a widow from Jerez, who baked bread for other people's tables; builder of households in the crew (cast.json). "Strong forearms, hair bound under a kerchief, a burn
scar along one hand from a bakery oven." "I did not come here to be a guest." DRAFT for the sculptor: the names of the shapes were checked against tools/leads/base, nothing was built or looked at."""
import numpy as np

# ---------- the shape of the face (../faces.py) ----------
# A long oval that ends in a small firm chin; a high round forehead, half of it under the cloth; broad soft planes under the cheekbones, no hollows; brows that stand high
# and break upward past the middle, the left one higher; a short slim straight nose; a full mouth held shut.
FACE = dict(eth={'caucasian': .92, 'african': .08}, sex=.04, age=30, own={
    'head/head-oval': .46, 'head/head-fat-decr': .12, 'cheek/*cheek-inner-decr': .10, 'head/head-scale-horiz-decr': .30, 'head/head-back-scale-depth-incr': .10, 'forehead/forehead-trans-forward': .12, 'forehead/forehead-temple-decr': .06,
    'cheek/*cheek-bones-incr': .26, 'cheek/*cheek-volume-incr': .18, 'cheek/*cheek-trans-down': .10,
    'eyebrows/eyebrows-trans-backward': .22, 'eyebrows/eyebrows-trans-up': .22, 'eyebrows/eyebrows-angle-down': .10,
    'eyes/*eye-trans-out': .34, 'eyes/*eye-scale-incr': .15, 'eyes/*eye-corner1-down': .12, 'eyes/*eye-eyefold-down': .10, 'eyes/*eye-bag-incr': .18,
    'mouth/mouth-lowerlip-volume-incr': .34, 'mouth/mouth-upperlip-volume-incr': .20, 'mouth/mouth-cupidsbow-decr': .06, 'mouth/mouth-laugh-lines-in': .26, 'mouth/mouth-trans-down': .10,
    'chin/chin-prominent-incr': .16, 'chin/chin-width-decr': .26, 'chin/chin-height-incr': .42, 'chin/chin-bones-decr': .22, 'chin/chin-jaw-drop-incr': .10, 'ears/*ear-scale-decr': .24, 'ears/*ear-wing-decr': .22,
    'neck/measure-neck-circ-incr': .10})


# Her nose, built from what stands under the skin of one (../nose.py): the shortest and finest of the eight. 46 mm from root to foot, 31 across the wings (women of Granada 31.15), a
# straight ridge with no step in it, the bone hardly to be seen; the tip a hair up, round and soft; thin wings with a shallow groove
def nose_of(N, root):
    return dict(N, side=[*root, (0, .5), (-2.5, 1.15), (-5, 2.35), (-8, 4.0), (-11, 5.75), (-14, 7.5), (-17, 9.25), (-20, 11.3), (-23, 13.3), (-26, 15.0), (-28.5, 16.0), (-31, 16.4), (-35, 16.0), (-39, 14.8)],
        top=[(4, 3.6), (0, 3.0), (-4, 3.0), (-9, 3.2), (-14, 3.4), (-20, 3.3), (-26, 3.4), (-31, 4.0), (-37, 4.8)], walls=[(4, .8), (0, .6), (-8, .56), (-16, .58), (-24, .56), (-34, .50)], edge=4.6, roof_to=-35.5, foot=-44.0,
        tip=dict(u=3.0, v=-31.4, z=12.3, r=4.7), soft_tip=9.5, wing=dict(at=(9.9, -34.0, 1.2), r=(9.3, 6.8, 5.3), yaw=30, groove=(2.4, 7.5)),
        rim=[(16.5, -42.8), (14, -42.3), (12, -41.0), (10, -39.9), (7, -39.0), (3.5, -39.2), (0, -40.8), (-3, -41.6), (-7, -41.8)], column=[(-34.8, 12.2, 3.9), (-38.3, 9.3, 3.5), (-38.8, 5.8, 3.4), (-38.8, 2.6, 3.6)],
        nostril=[(4.1, 8.4), (5.0, 11.4), (6.9, 10.6), (9.0, 7.0), (9.7, 3.0), (8.5, .6), (6.2, .7), (4.4, 3.3)], bed=[(6, 8.5), (0, 9.2), (-8, 11.8), (-16, 15.6), (-24, 18.6), (-31, 19.3), (-38, 18.4), (-42, 15.4), (-47.5, 10.5)], cheek=[(4, 6), (-10, 6), (-20, 4.6), (-27, 2.4), (-36, 1.5), (-40, 2.0), (-44, 3)])


# the opening of her eyes, millimetres out from the middle of the face and up from the middle of the ball: middling and long, the lid a little heavy, the lower one firm and nearly level, the outer corner a millimetre lower than the inner
UP = np.array([(17.6, -1.8), (18.6, -.6), (20, .7), (22, 2.0), (24.5, 2.95), (27.5, 3.45), (30.5, 3.5), (33.5, 3.2), (36.5, 2.45), (39.5, 1.15), (41.5, -.1), (43, -1.3), (44.2, -2.4), (47, -4.4)])
LO = np.array([(17.6, -2.0), (19, -2.8), (21, -3.5), (24, -4.2), (27.5, -4.75), (31, -4.95), (34.5, -4.8), (38, -4.3), (41, -3.55), (43, -2.95), (44.2, -2.7), (47, -4.5)])
BONES = [([(40, -44), (44, -56)], .9, 11., 20), ([(0, 38), (18, 38)], .6, 13., 40), ([(8, 13), (20, 14), (32, 15)], -.9, 7.0, 35), ([(38, -20), (47, -17), (55, -12)], .7, 7.0, 25), ([(26, -26)], .9, 9.0, 45), ([(0, -92)], .5, 7.0, 55), ([(0, -91)], -.35, 2.4, 60)]          # the cheekbone, the front of the cheek, the chin and the faint dent in it


def face(P, I, eyes, part, say=False):
    """the last hand on the finished head (../sculpt.py); P and eyes are changed in place, in metres"""
    import sculpt as K, nose; S, g = K.S, K.g; P0, eyes0 = P.copy(), eyes.copy(); sk = part == 0; x, y, z = P.T; sg = np.sign(x); hd = P[:, 1] > eyes[0, 1] - .175
    mm = lambda: (np.abs(P[:, 0]) * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000)
    # 60 mm from pupil to pupil, and what lies round each eye along with it
    e = eyes[0].copy(); out = .0300 - e[0]; d = np.sqrt((np.abs(x) - e[0]) ** 2 + ((y - e[1]) * 1.1) ** 2 + ((z - e[2] - .012) * .8) ** 2); P[:, 0] += sg * out * (1 - S(.015, .036, d)) * S(.007, .0165, np.abs(x)) * (z > -.01); eyes[:, 0] += np.sign(eyes[:, 0]) * out
    # and longer: the outer corner a millimetre and a half further out
    q = np.abs(P[:, 0]) - eyes[0, 0]; d = np.sqrt(q ** 2 + ((y - e[1]) * 1.2) ** 2 + ((z - e[2] - .012) * .8) ** 2); P[:, 0] += sg * q * np.where(q > 0, .19, .04) * (1 - S(.013, .034, d)) * (z > -.01)
    K.lids(P, I, eyes, np.where((d < .036)[:, None], P.copy(), P0), np.c_[eyes[:, 0], eyes0[:, 1:]], sk, UP, LO, say=say); Q = P.copy(); K.under_eyes(Q, I, eyes, sk, LO); P[:] += (Q - P) * .75
    u, v, z = mm(); K.ease(P, I, sk * g(u, 42.2, 2.4) * g(v, .2, 1.9) * (z > 20), 5)          # the end of the upper lid runs into the corner in one line
    for e_ in eyes: d = P - e_[:3]; r = np.linalg.norm(d, axis=1); far = r - e_[3]; k = (sk | (part == 2)) * (np.sign(e_[0]) * d[:, 0] < 0) * g(np.sign(e_[0]) * d[:, 0] * 1000, UP[0, 0] - abs(e_[0]) * 1000, 3.4) * g(d[:, 1] * 1000, -1.9, 3.4) * S(0, 4, d[:, 2] * 1000) * (1 - S(3.0, 6.5, far * 1000)) * (far > .0002); P -= (d / r[:, None]) * ((far - .0002) * .80 * k)[:, None]          # the inner corner lies against the ball: no dark slit there from the side
    h = type('H', (), dict(P=P, I=I, eyes=eyes, part=part)); top = np.array([13., 9, 6, 3, 0]); pr = K.profile(h, top); B4 = P.copy(); u, v, z = mm(); nose.build(P, I, eyes, part, nose_of(nose.PROUD, [(v, float(r - pr[4])) for v, r in zip(top[:4], pr)]), say=say); w = S(-5, -19, (B4[:, 1] - eyes[0, 1]) * 1000)[:, None]; P[:] = B4 + (P - B4) * w; K.ease(P, I, sk * g(u, 13, 6) * S(3, 8, u) * g(v, -20, 11) * .5, 6); nose.bend(P, eyes, part, -.5)          # the root of it is her own, and good: the new nose begins under the bone
    # from the mouth down the face narrows in one curve to a small round chin
    u, v, z = mm(); f = np.interp(v, [-128, -112, -103, -94, -84, -74, -64, -52], [0, .06, .105, .095, .055, .015, -.01, 0]); P[:, 0] -= sg * u * f * ((u - 8) / 34).clip(0, 1) * S(-34, -4, z) * hd / 1000
    u, v, z = mm(); P[:, 1] += (1.15 * g(u, 23.5, 6) * g(v, -62.5, 6) * (z > 40) * hd) / 1000; u, v, z = mm(); w = g(v, -61, 12) * S(25, 50, z) * hd; P[:, 0] += sg * 2.2 * S(3, 22, u) * (1 - S(26, 48, u)) * w / 1000          # the corners of the mouth level with its middle, and as wide as a grown woman's
    K.bones(P, I, eyes, part, BONES)
    u, v, z = mm(); w = 1.75 * g(u, 0, 2.7) * S(-31.6, -34.4, v) * S(-43, -38, v) * sk * (z - eyes[0, 2] * 1000 > 26); P[:, 2] += .87 * w / 1000; P[:, 1] -= .45 * w / 1000; K.ease(P, I, sk * g(u, 0, 5.5) * g(v, -35.5, 3.6) * (z - eyes[0, 2] * 1000 > 30), 5)          # the tip runs on into the bridge between the nostrils: a soft ridge there, not a groove
    c = np.linalg.norm(P * 1000 - [-31.5, eyes[0, 1] * 1000 -116.5, 57.3], axis=1); K.ease(P, I, np.exp(-(c / 6.5) ** 2) * (c < 20), 16)          # two triangles lie folded where the head is sewn to the body, on the right of the neck: drawn flat
    # no face is the same on both sides: the left brow stands 1.5 mm higher, the right corner of the mouth .6 mm lower
    u, v, z = P[:, 0] * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000; fr = S(-10, 35, z) * sk; P[:, 1] += (.75 * g(u, 30, 17) * g(v, 22, 9) - .45 * g(u, -30, 17) * g(v, 22, 9) - .3 * g(u, -25, 10) * g(v, -61, 9)) * fr / 1000




# ---------- the body (../person.py) ----------
def shape(P, W, O):
    """a back made by carrying: square, broad, not hard. The arm between shoulder and elbow lighter than the shared body has it, the forearm of someone who kneads (the muscle under the elbow stands out), collar bones under soft
    skin, a soft lower belly. Her height is the old one"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); g = lambda v, c, r: np.exp(-((v - c) / r) ** 2); P = P.copy(); ln = lambda *b: W[:, list(b)].sum(1)
    def limb(a, b, js, at, k):
        a, b = O[a], O[b]; d = b - a; L = np.linalg.norm(d); d = d / L; t = ((P - a) @ d) / L; c = a + d * (t * L)[:, None]; w = S(.30, .75, ln(*js)) * np.interp(t, at, k); P[:] = P - (P - c) * w[:, None]
    for sh, el, wr, up, f in ((3, 4, 19, [3, 18], range(26, 41)), (5, 6, 21, [5, 20], range(41, 56))):
        limb(sh, el, [*up, el], [-.22, -.05, .12, .32, .60, .85, 1.], [.02, .08, .11, .12, .10, .03, 0]); limb(el, wr, [el, wr, *up, *f], [0, .15, .32, .60, .95], [0, -.05, -.07, -.02, 0])
    arm = ln(3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)); leg = ln(7, 8, 9, 10, 22, 23, 24, 25); trunk = (1 - S(.25, .60, arm)) * (1 - S(.3, .7, leg)); pit = O[3][1] + .078; x, y, z = P.T.copy(); ax, sg = np.abs(x), np.sign(x); mid = np.median(z[(np.abs(y - pit + .12) < .02) & (trunk > .9)])
    ang = np.degrees(np.arctan2(ax, z - mid)); fr = 1 - S(70, 105, ang); cl = np.interp(ax, [.012, .05, .09, .15], [pit - .003, pit + .001, pit + .007, pit + .010]); on = S(.012, .028, ax) * (1 - S(.125, .155, ax)) * (z > mid - .02) * (1 - S(.6, .9, arm))
    d = .0026 * g(y, cl, .0072) * on - .0030 * g(y, cl + .020, .011) * on * S(.03, .05, ax) - .0014 * g(y, cl - .017, .010) * on - .0030 * g(ax, 0, .010) * g(y, pit, .011) * fr; hip = O[7][1]; d += .007 * g(y, hip + .055, .050) * g(ax, 0, .075) * fr * trunk
    P[:, 0] += d * np.sin(np.radians(ang)) * sg; P[:, 2] += d * np.cos(np.radians(ang)); import company; return company.neck(P, W, O, .034)


# ---------- skin (../skin.py) ----------
# Red-brown from a road, a deck and a fire; the brow a shade paler where the cloth sits, the neck below the jaw paler still
SKIN = dict(tone=(168, 119, 88), scalp=dict(ears=False), freckles=1.25, brow=dict(thick=.76, up=.0004, arch=.0006, tilt=.0005, inner=-.0006, outer=-.0024, tail=(.22, .0006), n=560, full=.56, long=1.0), hair=[.054, .0290, .0150], root=[.0200, .0110, .0060], lips=([.244, .096, .066], [.316, .136, .094]), red=.7, lids=.85, spots=9, sun=.75, wrap=(178, 168, 146))
MOLES = [((.0205, 1.4506, .0580), .92, 1.0), ((-.0220, 1.3960, .0300), .60, .60)]        # over the left corner of the lip (the old model's own), one on the neck; none on the right cheek, that is Mateo's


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
    a = M.a; S, g = K.S, K.g2; ax, y, o, sk = a['ax'], a['y'], a['out_e'], a['sk']; near = (1 - S(.0085, .011, a['dl'])) * sk; up = y > np.interp(ax, [.018, .031, .045], [1.5035, 1.5042, 1.5050]); fade = S(.0190, .0240, ax); r = .86 + .14 * K.noise3(a['P'], .0009, 71)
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
        c = f[np.argmin(((P[f] - at) ** 2).sum(1))]; d = np.linalg.norm(P - P[c], axis=1) * 1000 / r; k = d < 3; q = d[k] * (1 + .16 * K.noise3(P[k] + i, .0011, 41)); w = 1 - K.S(.62, 1.30, q); M.c[k] += (w * dark)[:, None] * [-.95, -1.25, -1.20]; M.H[k] += .16 * dark * (1 - K.S(.2, 1.15, q)) * min(r, 1)


def cloth_line(M, K):
    """a paler band along the hairline and in front of the ears, where the kerchief always lies, fading over a finger's breadth; and one pale spark of a burn on the right cheekbone"""
    a = M.a; y, ax, z = a['y'], a['ax'], a['z']; w = K.S(1.556, 1.574, y) * (z > 0) * a['sk']; M.c += w[:, None] * [.10, .16, .20]; d = np.hypot((a['x'] + .0436) / 1.12, y - 1.4826) * 1000 + K.noise3(a['P'], .0022, 99) * .55 + K.noise3(a['P'], .0009, 97) * .25; q = (1 - K.S(1.0, 2.5, d)) * a['sk'] * (z > 0); r = np.exp(-((d - 2.4) / .60) ** 2) * a['sk'] * (z > 0) * (.55 + .8 * K.noise3(a['P'], .0016, 96)).clip(0, 1); M.c += q[:, None] * [.06, .12, .13] + r[:, None] * [-.07, -.15, -.17]; M.H += (.03 * r - .05 * q); M.R -= .10 * q


def small_things(M, K):
    """the split in the lower lip, healing, left of its middle; the short crease at each corner of the mouth; the lobe pierced once, and empty"""
    a = M.a; P, x, y = a['P'], a['x'], a['y']; yl = a['line'](x); w = np.exp(-((x - .0042 - .00035 * K.noise3(P * [0, 1, 0], .0016, 98) - .10 * (yl - y)) / (.00034 - .03 * (yl - y).clip(0, .008))) ** 2) * K.S(-.0002, -.0012, y - yl) * (1 - K.S(.0040, .0062, yl - y)) * a['lip']; M.c += w[:, None] * [-.34, -.70, -.58]; M.H -= .09 * w; q = np.exp(-((x - .0042) / .0011) ** 2) * K.S(-.0002, -.0012, y - yl) * (1 - K.S(.0052, .0076, yl - y)) * a['lip']; M.c += q[:, None] * [.06, -.10, -.06]; M.R += .12 * q
    for sg in (-1, 1): c = np.array([sg * .0258, 1.4398]); d = np.hypot((x - c[0] - sg * .0006) / .0010, (y - c[1] + .0012) / .0026); k = np.exp(-d ** 2) * (a['z'] > .02) * a['sk'] * (1 - a['lip']); M.c += (.8 * k)[:, None] * [-.20, -.30, -.27]; M.H -= .05 * k
    for sg in (-1, 1): d = np.linalg.norm(P - [sg * .0765, 1.4612, -.0262], axis=1) * 1000; k = np.exp(-(d / .55) ** 2) * a['sk']; M.c += k[:, None] * [-1.2, -1.5, -1.5]; M.H -= .22 * k; M.c += (np.exp(-((d - 1.1) / .5) ** 2) * a['sk'])[:, None] * [-.03, -.12, -.10]


def marks(M, K):
    import company, nose
    K.age_lines(M, .46, brow=0., eyes=1.05, mouth=.95, neck=.70); company.creases(M, K, brow=[(1.5462, -.034, .012, .15, -.0016), (1.5470, .014, .034, .09, .0008), (1.5538, -.028, .024, .10, -.0020)]); K.weather(M, .85, 12, .45); cloth_line(M, K); lips(M, K, soft=.42, dry=1.15); nose.dark(M, K); corner(M, K); eyes_of(M, K, line=.32, hollow=.95, tired=1.0); life(M, K, warm=.62, nose_=.55); small_things(M, K); company.lips(M, K, SKIN, .22, .0, .10, ragged=.8, seed=31); moles(M, K)


def body(col, P, arm, el, wr, noise3, S):
    """a baker's forearms: brown to above the elbow, pale beyond; two old stripes across the outside of the right forearm where it met the iron of an oven's mouth, and the end of the
    long burn that comes up from the back of the hand over the wrist. The hand's own part of it needs a picture of its own (see the sheet, part 4)"""
    x, y, z = P.T; up = (y - wr[1]) / (el[1] - wr[1]); fore = S(.75, .95, arm); right = x < 0; ax = np.abs(x); n = noise3(P, .02, 61) * .5 + noise3(P, .006, 62) * .3; pit = el[1] + .306
    under = (1 - S(.25, .55, arm)) * (1 - S(-.010, .010, y - (pit - .030 + .35 * (ax - .05).clip(0, .10)) + .006 * n)) + S(.25, .55, arm) * S(.062, .080, y - el[1] + .006 * n); col = col + (.80 * under)[:, None] * np.log(lin((204, 164, 138)) / lin(SKIN['tone']))          # the shift: wide at the neck, its sleeves rolled to a hand above the elbow
    for at, tilt, wide in ((.40, .10, .0042), (.57, -.06, .0032)):
        t = np.clip((z + .024) / .044, 0, 1); d = np.abs(y - (wr[1] + (el[1] - wr[1]) * (at + tilt * (t - .5))) + noise3(P, .007, 64) * .0012) / wide; k = np.exp(-d ** 2) * S(0, .25, t) * S(0, .3, 1 - t) * right * fore; col = col + k[:, None] * [.13, .10, .12]
    c = np.hypot(z - (wr[2] + .004), (y - wr[1] - .012) * .55) / .0085; k = np.exp(-c ** 2) * right * fore * (np.abs(x) > abs(wr[0]) - .004); return col + k[:, None] * [.22, .24, .30]


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
SMILE = dict(mouthSmile=.55, mouthDimple=.10, mouthPress=.25, cheekSquint=.45)          # one corner, the left, and the eyes do join it; rare
LOOK = dict(sex='f', sharp=1, iris=[[.0205, .0195, .0090], [.0580, .0380, .0135]], tones=[.0095, .0068, .0052, .0310, .0185, .0112], white=[.345, .285, .225])
HAIR = dict(style='low-knot', line='F', look=dict(root=[.0290, .0165, .0092], tip=[.0680, .0400, .0205], grey=.012, cord=[.105, .080, .050]))
