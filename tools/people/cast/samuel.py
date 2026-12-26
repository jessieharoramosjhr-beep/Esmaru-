"""Samuel, 46, physician, from Toledo."""
import numpy as np

FACE = dict(eth={'caucasian': .92, 'african': .08}, sex=1., age=55, own={
    'head/head-square': .50, 'head/head-fat-decr': .45, 'head/head-scale-horiz-incr': .20, 'head/head-age-incr': .38,
    'forehead/forehead-scale-vert-incr': .35, 'forehead/forehead-temple-decr': .10, 'forehead/forehead-trans-forward': .16,
    'cheek/*cheek-volume-decr': .34, 'cheek/*cheek-inner-decr': .30, 'cheek/*cheek-bones-incr': .28,
    'eyebrows/eyebrows-trans-down': .08, 'eyebrows/eyebrows-trans-forward': .10, 'eyebrows/eyebrows-angle-down': .22,
    'eyes/*eye-trans-out': .22, 'eyes/*eye-trans-down': .20, 'eyes/*eye-corner2-up': .10, 'eyes/*eye-eyefold-up': .25, 'eyes/*eye-bag-incr': .50, 'eyes/*eye-scale-incr': .10,
    'mouth/mouth-lowerlip-volume-incr': .04, 'mouth/mouth-upperlip-volume-decr': .10, 'mouth/mouth-laugh-lines-in': .20,
    'chin/chin-width-incr': .74, 'chin/chin-bones-incr': .20, 'chin/chin-prominent-decr': .06, 'ears/*ear-shape-round': .30, 'ears/*ear-lobe-incr': .30, 'ears/*ear-wing-decr': .45})
# ---------- the last hand on the finished head (../sculpt.py, ../nose.py): millimetres out from the middle of the face (u) and up from the middle of the eyes (v) ----------
# the opening of his eyes: long and level, the upper lid heavy over the iris, the lower one a little slack with reading by a candle
UP = np.array([(18.3, -2.7), (19.4, -1.5), (20.9, -0.1), (22.8, 1.2), (25.4, 2.3), (28.3, 2.85), (31.3, 2.85), (34.1, 2.4), (37.1, 1.55), (40.0, 0.4), (42.5, -0.8), (44.3, -1.6), (45.6, -2.1)])
LO = np.array([(18.3, -3.0), (19.8, -3.7), (21.5, -4.3), (24.1, -4.75), (27.5, -5.1), (31.2, -5.2), (34.8, -4.95), (38.0, -4.3), (40.7, -3.5), (42.9, -2.75), (44.3, -2.35), (45.6, -2.35)])
MEET = [(0, -67.6), (3, -67.4), (7, -67.0), (12, -67.0), (18, -67.3), (22, -67.5), (25, -67.6), (28, -67.6)]      # where the lips meet
import nose
NOSE = dict(nose.PROUD, side=[(14.2, 5.3), (9.5, 3.7), (6, 2.6), (3, 1.2), (0, .6), (-2.5, 1.2), (-5, 2.4), (-8, 4.2), (-11, 6.1), (-15, 8.6), (-19, 10.9), (-23, 13.1), (-27, 15.2), (-31, 16.9), (-34, 17.9), (-37, 18.4), (-41, 18.0), (-44.5, 16.8)],
    top=[(4, 5.6), (0, 5.0), (-5, 5.1), (-10, 5.3), (-16, 5.0), (-22, 4.6), (-28, 4.3), (-34, 4.2), (-39, 4.2)], edge=6.0, roof_to=-41.3, foot=-50.0,
    tip=dict(u=3.5, v=-37.9, z=13.7, r=5.0), soft_tip=8.0, wing=dict(at=(11.0, -39.2, 1.6), r=(10.2, 7.6, 5.7), yaw=30, groove=(2.0, 5.4)), roll=2.6,
    rim=[(18, -49.8), (15.5, -49.3), (13.4, -47.0), (11, -45.2), (8, -43.9), (4, -44.1), (0, -46.3), (-3, -47), (-7, -47.2)], column=[(-41.4, 14.2, 4.1), (-44.9, 10.4, 3.8), (-44.8, 6.5, 3.7), (-44.2, 3, 4.0)],
    bed=[(6, 9), (0, 10.5), (-8, 13), (-16, 17), (-24, 20.5), (-35, 22), (-43.4, 21), (-47.4, 17.5), (-53.4, 12)], cheek=[(4, 6), (-10, 6), (-22, 5.), (-31, 2.6), (-41.3, 1.6), (-45.4, 2.2), (-49.4, 3)])
BONES = [
    ([(34, -24), (44, -21), (54, -16), (62, -10)], 1.7, 5.5, 26),           # the cheekbone, running back to the ear
    ([(61, -34), (53, -42), (46, -51), (42, -60)], -.6, 11., 20),           # thin cheeks under it
    ([(55, -66), (53, -80)], 4.6, 7.0, -10),                                  # the corner of the jaw: square
    ([(50, -87), (42, -97), (32, -105), (22, -110)], 1.3, 4.2, -5),          # its edge
    ([(12, -103)], .8, 6.5, 55), ([(0, -86), (13, -87)], -1.0, 4.0, 60),    # a broad chin, the fold over it
    ([(6, 13), (16, 12.5), (28, 14), (38, 15)], .2, 5.0, 35),               # the brow lies low and full
    ([(50, 14), (56, 24), (58, 40)], -1.1, 9., 5),                          # the temple has gone in
    ([(19, -43), (24.5, -51), (29, -60), (31, -69)], -2.2, 2.6, 45),       # from the wing of the nose to the mouth: a fold, and the cheek lying a little over it
    ([(25, -40), (31, -50), (35.5, -60)], 1.2, 4.5, 40),
    ([(27, -79), (28.5, -88), (27, -97)], -1.5, 2.8, 40), ([(38, -89)], 1.3, 6.5, 25)]     # and below the corner of the mouth, where the skin of the jaw has begun to hang


def corners(P, eyes, sk, up, lo, S):
    """the inner corner of the eye lies against the ball, so no dark slit opens there when he is seen from the side (as fray-tomas.py's set_eyes())"""
    for e in eyes:
        v = P - e[:3]; l = np.linalg.norm(v, axis=1); far = l - e[3]; x = v[:, 0] * np.sign(e[0]) * 1000 - (up[0][0] - abs(e[0]) * 1000); w = sk * np.exp(-(x / 3.0) ** 2 - ((v[:, 1] * 1000 - (up[0][1] + lo[0][1]) / 2) / 3.2) ** 2) * S(0, 4, v[:, 2] * 1000) * (1 - S(3.0, 6.5, far * 1000)) * (far > .0002); P += v / l[:, None] * (-(far - .0002) * .80 * w)[:, None]


def face(P, I, eyes, part, say=False):
    import sculpt as K; S, g = K.S, K.g; dz = eyes[0, 2] - .079; P[:, 2] -= dz; eyes[:, 2] -= dz; low = 2.2; sk = part == 0; sg = np.sign(P[:, 0]); ey = eyes[0, 1]
    mm = lambda: (np.abs(P[:, 0]) * 1000, (P[:, 1] - ey) * 1000, P[:, 2] * 1000); d = lambda k, w: P.__setitem__((slice(None), k), P[:, k] + w / 1000); P0, eyes0 = P.copy(), eyes.copy(); fr = lambda z, a=-10, b=40: S(a, b, z)
    # the skull: a little less of it above; the temples broad
    u, v, z = mm(); d(1, -.10 * np.maximum(v - 55, 0)); d(0, sg * 2.0 * g(v, 48, 26) * S(20, 52, u)); u, v, z = mm(); d(1, 5. * S(70, 108, v) * np.clip(1 - (u / 66) ** 2 - ((z + 22) / 88) ** 2, 0, 1) ** .7)      # the crown a dome
    # a longer lower face (the base's is a third too short under the nose) and a leaner one
    u, v, z = mm(); d(1, np.interp(v, [-165, -138, -114, -108, -95, -86, -76, -60], [0, -4.5, -9, -9, -6.5, -1.8, -.6, 0]) * fr(z, -30, 40))
    u, v, z = mm(); d(0, -sg * u * np.interp(v, [-150, -125, -112, -95, -82, -70, -58, -46, -30], [0, .02, .045, .035, .02, .025, .045, .035, 0]) * S(12, 46, u) * fr(z, -30, 30))
    nose.build(P, I, eyes, part, NOSE); K.lips(P, I, eyes, part, MEET, say=say); u, v, z = mm(); lip = fr(z, 45, 60)
    d(2, (.9 * g(v, -72.5, 4.5) * g(u, 0, 18) + .5 * g(v, -63.5, 3.5) * g(u, 0, 15)) * lip); d(1, .3 * g(v, -76.5, 4.5) * g(u, 0, 17) * lip)
    d(2, 1.8 * g(v, -102, 12) * g(u, 0, 24) * fr(z, 15, 45)); K.bones(P, I, eyes, part, BONES)
    # the balls sit lower behind the lids than the base has them, and a little further out
    eyes[:, 0] += np.sign(eyes[:, 0]) * .0006; eyes[:, 1] -= low / 1000; K.lids(P, I, eyes, P0, eyes0, sk, UP, LO, say=say); corners(P, eyes, sk, UP, LO, S); B = P.copy(); K.under_eyes(B, I, eyes, sk, LO); P += (B - P) * .78; u, v, z = mm(); K.ease(P, I, sk * (np.exp(-((np.hypot((u - 31.5) / 1.42, np.minimum(v + 2.5, 0) / 1.0) - 9.0) / 2.6) ** 2) * S(-4.0, -6.5, v - .10 * np.maximum(u - 40, 0))).clip(0, 1) * .8, 6); K.ease(P, I, sk * (np.exp(-((u - 12.8) / 5.2) ** 2 - ((v - 3.8) / 5.6) ** 2) * 1.5).clip(0, 1) * (1 - g(u, 18.6, 3.2) * g(v, -3.2, 2.6)) * fr(z, 30, 50), 14)
    u, v, z = mm(); K.ease(P, I, sk * g(u, 0, 7) * g(v, -47.5, 5.) * fr(z, 60, 75) * .8, 9); K.ease(P, I, (sk * g(u, 0, 46) * np.exp(-((v - 47) / 11) ** 2) * 1.3).clip(0, 1) * fr(z, 30, 55), 16)      # and before it the hollow over the inner corner of the eye, smooth
    # no face is the same on both sides: his right brow a millimetre higher (it is the one he lifts when he doubts), the right corner of the mouth tucked in and up, the nose a hair to his left, the left cheek
    # the thinner one, the jaw a little fuller on the right where he chews (a back tooth is gone on the left)
    x = P[:, 0] * 1000; u, v, z = mm(); f = fr(z) * sk
    d(1, (1.1 * g(x, -30, 16) * g(v, 17, 9) - .35 * g(x, 30, 16) * g(v, 17, 9) + .75 * g(x, -26, 8) * g(v, -67, 7) - .45 * g(x, 27, 9) * g(v, -68, 8)) * f); d(2, -.7 * g(x, -27.5, 5) * g(v, -67, 6) * f)
    d(0, (.75 * g(v, -26, 20) * g(u, 0, 13) * fr(z, 50, 75) - .8 * g(x, 48, 14) * g(v, -48, 16) - .7 * g(x, -50, 12) * g(v, -76, 14) + .5 * g(v, -100, 14) * g(u, 0, 22)) * f)
    P[:, 2] += dz; eyes[:, 2] += dz


def shape(P, W, O):
    """the shared body for now, and a neck that bends along its length (company.py)"""
    import company; return company.neck(P, W, O, .034)


# ---------- skin (../skin.py) ----------
# A man of rooms and mules: sallow olive over good warm skin, and one summer of sun on nose, cheekbones and the lower brow that has not had time to turn brown
SKIN = dict(tone=(168, 128, 97), freckles=0., brow=dict(thick=1.26, up=-.0004, arch=-.0013, tilt=-.0002, inner=-.0006, tail=(.10, .0004), n=760, full=.56, long=1.25), hair=[.080, .064, .048], root=[.138, .102, .077],
    lips=([.174, .077, .053], [.214, .096, .067]), red=.60, lids=.90, under=1.25, spots=0, sun=.45, pores=1.2, scalp=dict(ears=False, parting=True, fit=True), wrap=(188, 181, 167))

# where the beard grows (../beards.py, and the hair file clipped-grey-beard): high on the cheek, thinning out hair by hair, clipped with scissors, let run down the throat as stubble
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4580, 1.4590, 1.4655, 1.4790, 1.4960, 1.5150, 1.5180], soft=(.0030, .0180), low=1.374, grey=.92, bare=.40)
GREYS = [(0., 1.4120, .0220, .0200, .98), (.0235, 1.4300, .0100, .0110, .80), (.0520, 1.4560, .0150, .0170, .66), (0., 1.4540, .0300, .0070, .62), (.0350, 1.4350, .0110, .0120, .52), (.0650, 1.4900, .0100, .0200, .75), (.0300, 1.3900, .0300, .0100, .55), (.0480, 1.4230, .0120, .0100, .18), (0., 1.3930, .0340, .0170, .90)]      # white at the chin, black still at the corners of the jaw


def lin(c): c = np.array(c, float) / 255.; return ((c + .055) / 1.055) ** 2.4


def lips_and_eyes(M, K, lash=.42, shade=.8, dry=.3, run=.30):
    """the lips' own colour right into the corners, running out into the skin over two millimetres instead of stopping at a line, creased across, dull; beyond the corners skin where the painter
    takes a sliver for lip; the roots of the lashes along the upper lid; the brown hollow between brow and eye, and the shade of short nights below it (as cast/mateo.py's, with this face's numbers)"""
    a = M.a; S, g, P, ed = K.S, K.g2, a['P'], a['edge']; ax, y, sk = a['ax'], a['y'], a['sk']; c0, c1 = a['corners']; tone, lip = np.log(lin(SKIN['tone'])), np.log(np.array(SKIN['lips'][0]))
    w = S(c0 - .0004, c0 + .0010, a['x']) * S(c1 + .0004, c1 - .0010, a['x']) * (1 - S(.0006, .0016, np.abs(y - a['line'](a['x'])))) * (a['z'] > .02) * sk * (1 - a['lip']); M.c += w[:, None] * (lip + np.log(.68) - tone)
    out = np.maximum(c0 - a['x'], a['x'] - c1); w = S(-.0002, .0006, out) * (1 - S(.006, .009, out)) * sk * (a['z'] > .02) * (np.abs(y - a['line'](a['x'].clip(c0, c1))) < .006) * S(-.0016, .0, ed) * (np.abs(ed) < 9); M.R += .28 * w; M.c += (w * .5)[:, None] * [-.20, -.15, -.12]
    M.c += run * (a['lip'] * (1 - S(.0001, .0026, ed + K.noise3(P, .0022, 91) * .0007)))[:, None] * (tone - lip) + .09 * ((1 - a['lip']) * sk * (a['z'] > .045) * S(-.0024, -.0002, ed))[:, None] * (lip - tone)
    crease = a['lip'] * (1 - np.abs(np.sin((a['x'] + K.noise3(P * [1, .25, 1], .0030, 92) * .0012) * 2 * np.pi / .0021))) ** 4; M.H -= .024 * crease; M.c -= crease[:, None] * [.05, .06, .06]
    flake = a['lip'] * (~a['upper'] if a['upper'].dtype == bool else 1 - a['upper']) * S(.0004, .0016, ed) * S(.15, .75, K.noise3(P * [1, .40, 1], .0008, 94) + .5 * K.noise3(P, .0024, 95)); M.c += (dry * flake)[:, None] * [.12, .20, .21]; M.H += .035 * dry * flake; M.R += (.10 + .16 * dry) * a['lip'] + .10 * flake * dry
    near = (1 - S(.0085, .011, a['dl'])) * sk; up = y > np.interp(ax, [.018, .031, .045], [1.5035, 1.5042, 1.5050]); fade = S(.0190, .0240, ax); o = a['out_e']; r = .86 + .14 * K.noise3(P, .0009, 71)
    line = np.where(up, lash * np.exp(-((o - 1.35) / .95) ** 2), .22 * lash * np.exp(-((o - 1.15) / .50) ** 2) * S(.024, .036, ax)) * near * fade * r; M.c += line[:, None] * [-1.15, -1.25, -1.15]; M.R += .15 * line
    wet = np.exp(-((o - .4) / .5) ** 2) * near; M.c += (wet * .25)[:, None] * [.06, -.30, -.26]                        # the rim of the lids, pink
    sock = (g(ax, y, .0285, 1.5128, .0165, .0070) + .75 * g(ax, y, .0150, 1.5120, .0062, .0085)).clip(0, 1.1) * sk * S(.0, .03, a['z']) * (1 - a['base']); M.c += (sock * shade)[:, None] * [-.16, -.25, -.25]; M.R += .08 * sock
    n = 1 + .5 * K.noise3(P, .006, 93); M.c += (shade * .55 * sk * (n * g(ax, y, .0255, 1.4930, .0110, .0046)).clip(0, 1.3))[:, None] * [-.17, -.23, -.14]


def living(M, K, red=1., dull=1., mottle=1., veins=0.):
    """not one even colour: ruddier over nose, cheeks and ears, sallower on the brow and round the mouth, in soft uneven patches; pores wide on the nose and beside it; no even shine.
    veins: the fine vessels that show like threads beside the nose and over the cheeks"""
    a = M.a; g = K.g2; ax, y, P = a['ax'], a['y'], a['P']; c = a['clear'] * a['sk']; n1, n2, n3 = K.noise3(P, .011, 72), K.noise3(P, .0045, 73), K.noise3(P, .0018, 76)
    warm = red * (.30 * g(ax, y, .044, 1.4760, .020, .014) + .42 * g(ax, y, 0, 1.4730, .014, .014)) * (1 + .45 * n1 + .35 * n2) + mottle * (.42 * n1 + .40 * n2 + .22 * n3); M.c += (warm * c)[:, None] * [-.008, -.105, -.085]; sal = .32 * g(ax, y, 0, 1.548, .055, .026) + .22 * g(ax, y, 0, 1.4540, .026, .010); M.c += (sal * c)[:, None] * [-.02, -.005, -.045]
    b = K.noise3(P + .7, .016, 78) * .6 + K.noise3(P + .7, .0060, 79) * .5; M.c += (mottle * c * b)[:, None] * [-.055, -.045, -.050]                 # and lighter and darker, as the blood and the years left it
    if veins:
        w = (.9 * g(ax, y, .0155, 1.4700, .0065, .0090) + .8 * g(ax, y, .040, 1.4760, .020, .014) + .5 * g(ax, y, 0, 1.4740, .012, .012)).clip(0, 1) * c * (.6 + .5 * n1); l = 0
        for size, seed in ((.0050, 81), (.0032, 82)): v = K.noise3(P, size, seed) + .35 * K.noise3(P, size * .4, seed + 9); l = np.maximum(l, np.exp(-(v / .050) ** 2) * K.S(-.05, .30, K.noise3(P, .0045, seed + 4)))
        M.c += (veins * l * w)[:, None] * [-.04, -.34, -.27] + (veins * w)[:, None] * [.0, -.07, -.05]
    pore = (g(ax, y, 0, 1.4760, .013, .014) + .7 * g(ax, y, .022, 1.4760, .010, .012)).clip(0, 1) * c; h = K.noise3(P, .00085, 77); M.H -= .040 * pore * K.S(.25, .75, h); M.c -= (pore * K.S(.25, .75, h))[:, None] * [.07, .10, .10]
    M.R += dull * c * (.15 * g(ax, y, 0, 1.548, .055, .030) + .12 * g(ax, y, 0, 1.412, .022, .016) + .10 * g(ax, y, 0, 1.4540, .010, .010) + .05 + .09 * n2); M.H += c * (.012 * K.noise3(P, .0011, 74) + .010 * K.noise3(P, .0019, 75))


def cut(M):
    """press the lines in and start afresh, so the ones drawn next do not lose their depth to a shallow one that runs beside them"""
    M.cut(); M.d, M.w, M.k = [], [], []


def brow_lines(M, K):
    """three long shallow creases, the middle one deepest over the right brow, the one he lifts when he doubts; two upright ones between the brows, the left the longer: reading by a candle"""
    cv = K.curve; mix = lambda a, b, t: a + (b - a) * t
    for h, l0, l1, d in ((1.5405, -.033, .030, .17), (1.5480, -.041, .006, .33), (1.5492, .011, .036, .20), (1.5572, -.030, .020, .19)): M.line(cv((l0, h + .0010), (mix(l0, l1, .3), h + .0026), (mix(l0, l1, .65), h + .0004), (l1, h - .0002)), d, 1.15, both=False, wob=.0012, red=.25, fade=(.3, .35))
    M.line(cv((-.040, 1.5452), (-.030, 1.5470), (-.018, 1.5464)), .24, 1.0, both=False, wob=.0009, red=.25, fade=(.3, .3))
    M.line(cv((.0050, 1.5125), (.0062, 1.5205), (.0050, 1.5300)), .30, 1.35, both=False, red=.3, fade=(.40, .55)); M.line(cv((-.0056, 1.5140), (-.0064, 1.5200), (-.0062, 1.5245)), .15, 1.35, both=False, red=.3, fade=(.40, .55)); cut(M)


def spectacles(M, K):
    """where the two rims of his spectacles have pinched the bone every evening for twenty years: two shallow dents, smoother and a little redder than the skin about them"""
    a = M.a
    for sg, m in ((1, 1.), (-1, .85)): k = np.exp(-((a['x'] - sg * .0072) / .0017) ** 2 - ((a['y'] - 1.4865 - .22 * (a['x'] * sg - .0072)) / .0030) ** 2) * a['sk'] * (a['z'] > .04) * m; M.H -= .42 * k; M.c += k[:, None] * [-.05, -.17, -.14]; M.R -= .10 * k


def moles(M, K):
    """the one everybody sees, under the outer corner of the left eye, and a fainter one a finger's breadth lower"""
    a = M.a; P = a['P']; q = np.where(a['sk'] & (a['z'] > .02))[0]
    for (x, y), r, h, d in (((.0462, 1.4918), .00122, .30, .92), ((.0498, 1.4808), .00060, .04, .40)):
        i = q[np.argmin((a['x'][q] - x) ** 2 + (a['y'][q] - y) ** 2)]; D = np.linalg.norm(P - P[i], axis=1) / r * (1 + .10 * K.noise3(P, .0009, 25)); k = 1 - K.S(.70, 1.18, D); M.c += (k * d)[:, None] * [-1.45, -1.70, -1.55] * (1 + .18 * K.noise3(P, .0004, 26))[:, None]; M.H += h * np.sqrt(np.clip(1 - (D / 1.15) ** 2, 0, 1)); M.c += (np.exp(-((D - 1.3) / .35) ** 2) * .4 * d)[:, None] * [-.10, -.18, -.16]


def first_sun(M, K):
    """the redness of a man new to it: over the bone of the nose, the cheekbones, the rims of the ears and the brow below the edge of the cap, where a clean pale skin begins; two flakes loose on the nose"""
    a = M.a; S, g, P = K.S, K.g2, a['P']; ax, y, z, sk = a['ax'], a['y'], a['z'], a['sk']; n = K.noise3(P, .006, 22); ear = S(.0725, .079, ax) * (z < .02) * S(1.478, 1.492, y)
    k = np.maximum.reduce([g(ax, y, 0, 1.4840, .0105, .0160) * (z > .05), .62 * g(ax, y, .045, 1.4900, .017, .010), .55 * ear, .30 * g(ax, y, 0, 1.5430, .050, .014) * (z > .0)]) * (1 + .35 * n) * sk * (1 - a['lip']); M.c += k[:, None] * [-.03, -.21, -.21]
    cap = S(1.5500, 1.5660, y + .0020 * K.noise3(P, .009, 27) - .10 * np.maximum(ax - .03, 0)) * sk; M.c += cap[:, None] * [.06, .09, .12]                      # under the cap
    f = K.noise3(P, .0048, 23) + .55 * K.noise3(P, .0019, 24); on = g(ax, y, 0, 1.4850, .0085, .0130) * (z > .05) * sk; w = S(.40, .46, f) * on; rim = np.exp(-((f - .43) / .035) ** 2) * on; M.c += (w * .4)[:, None] * [.02, -.10, -.08] + (rim * .8)[:, None] * [.20, .30, .32]; M.H += .035 * rim; M.R += .10 * w + .14 * rim


def marks(M, K):
    """forty-six, most of them over a book"""
    import beards, company, nose
    M.c += np.array([.075, .140, .180]) * M.a['sk'][:, None]      # what sun, blush and years take off again: measured on forehead and cheek, he comes out as the sheet has him
    K.age_lines(M, .80, brow=0., eyes=.50, mouth=1.0, neck=.85); cut(M); brow_lines(M, K); K.weather(M, .45, 0, .30); living(M, K, .62, 1., 1.15, 0.); first_sun(M, K); lips_and_eyes(M, K, .46, 1.9, 1.0, .50); company.lips(M, K, SKIN, .40, -.05, .06, ragged=1.2, hairs=((.30, .265, .215), 70), seed=46); spectacles(M, K); nose.dark(M, K)
    a = M.a; face = K.S(-.02, .03, a['z']) * a['sk'] * a['clear']; M.crepe((K.g2(a['ax'], a['y'], .046, 1.468, .018, .022) * face).clip(0, 1), .055, .0013, (.55, .83), 141); M.c += (.5 * face * K.g2(a['ax'], a['y'], 0, 1.500, .070, .050))[:, None] * [-.015, .005, -.05]      # dry, and a little yellow
    beards.beard(M, K, BEARD, SKIN['tone'], long=.0052, n=24000, shade=.36, col=(.044, .035, .028), white=(.45, .41, .35), grey=GREYS, seed=1446); moles(M, K); M.c += (a['base'] * (a['z'] > .02))[:, None] * [.10, .10, .06]      # a soft shade under the brow hairs, brown, or in the open they are two bars of blue felt
    company.brow_hairs(M, K, [-1.7, -1.6, -1.5], n=95, thick=.000095, seed=46); company.brow_hairs(M, K, [1.15, 1.20, 1.25], n=80, share=((0, .35), (.4, .8), (1, .8)), seed=47)      # near black ones among the iron, and white ones, more of them outward


def body(col, P, arm, el, wr, noise3, S):
    """pale and clean where clothes have lain on him all his life; the hands and the open neck a shade darker; grey and black hair on the forearms"""
    x, y, z = P.T; ax = np.abs(x); trunk = 1 - S(.25, .55, arm); line = el[1] + .312 - .050 * S(-.02, .07, z) + 1.3 * np.maximum(ax - .045, 0); wob = noise3(P, .02, 61) * .006      # the opening of a shirt: high behind, down to the pit of the neck before, never out on the shoulders
    under = np.maximum(trunk * (1 - S(-.012, .012, y + wob - line)) * S(.13, .20, y), S(.25, .55, arm) * S(wr[1] + .010, wr[1] + .040, y + wob)); col = col + under[:, None] * [.28, .35, .42]
    up = (y - wr[1]) / (el[1] - wr[1]); fore = S(.75, .95, arm) * S(-.05, .10, up) * (1 - S(.95, 1.35, up)); out = np.clip((ax - abs(wr[0])) / .035 + .35 - z * 2., 0, 1); lay = noise3(P * [1, .16, 1], .0016, 61) * .6 + noise3(P * [1, .12, 1], .0010, 62) * .5
    return col + (fore * (.30 + .60 * out) * S(.05, .60, lay + .12))[:, None] * [-.34, -.34, -.32]


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
SMILE = dict(mouthSmile=.34, mouthDimple=.22, cheekSquint=.30)      # small, the right corner first, the mouth shut
LOOK = dict(sex='m', sharp=1, iris=[[.0112, .0062, .0042], [.0290, .0142, .0078]], white=[.215, .185, .150], lash=(.62, .42, .8), tones=[.0105, .0080, .0066, .074, .056, .040])
HAIR = dict(style='parted-to-ears', line=[[0, 40], [10, 39], [19, 36], [28, 34], [37, 40], [47, 49], [58, 61], [66, 73], [76, 93], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]],
    look=dict(root=[.0470, .0380, .0300], tip=[.0800, .0650, .0510], grey=.36, white=[.400, .362, .305]), beard=dict(style='clipped-grey-beard', spots=GREYS, cards=760, wires=1750, grey_hairs=2))
