"""Diego, 52, fisherman and boatman, from Castile."""
import numpy as np

FACE = dict(eth={'caucasian': .86, 'african': .10, 'asian': .04}, sex=1., age=60, own={
    'head/head-oval': .20, 'head/head-rectangular': .24, 'head/head-fat-decr': .45, 'head/head-scale-vert-incr': .16, 'head/head-scale-horiz-incr': .22, 'head/head-age-incr': .55,
    'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-volume-decr': .60, 'cheek/*cheek-inner-decr': .42, 'forehead/forehead-temple-decr': .30,
    'eyebrows/eyebrows-trans-down': .22, 'eyebrows/eyebrows-trans-forward': .16, 'eyes/*eye-trans-out': 1.0, 'eyes/*eye-scale-incr': .45, 'eyes/*eye-eyefold-down': .42, 'eyes/*eye-corner2-down': .12, 'eyes/*eye-bag-incr': .70,
    'mouth/mouth-scale-horiz-incr': .30, 'mouth/mouth-lowerlip-volume-incr': .25, 'mouth/mouth-upperlip-volume-incr': .10, 'mouth/mouth-angles-down': .16, 'mouth/mouth-laugh-lines-in': .55,
    'chin/chin-prominent-incr': .12, 'chin/chin-width-incr': .26, 'ears/*ear-wing-incr': .45, 'ears/*ear-lobe-incr': .45, 'ears/*ear-scale-vert-incr': .20, 'ears/*ear-shape-round': .20})
# his face before the weather: his father has it when he walks out of the cave
FACE_YOUNG = dict(eth={'caucasian': .86, 'african': .10, 'asian': .04}, sex=1., age=25, own={
    'head/head-oval': .20, 'head/head-rectangular': .24, 'head/head-fat-decr': .25, 'head/head-scale-vert-incr': .16, 'head/head-scale-horiz-incr': .22,
    'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-volume-decr': .15, 'forehead/forehead-temple-decr': .10,
    'eyebrows/eyebrows-trans-down': .22, 'eyebrows/eyebrows-trans-forward': .12, 'eyes/*eye-trans-out': 1.0, 'eyes/*eye-scale-incr': .45, 'eyes/*eye-corner2-down': .08,
    'mouth/mouth-scale-horiz-incr': .30, 'mouth/mouth-lowerlip-volume-incr': .25, 'mouth/mouth-upperlip-volume-incr': .20, 'mouth/mouth-angles-down': .08,
    'chin/chin-prominent-incr': .12, 'chin/chin-width-incr': .26, 'ears/*ear-wing-incr': .45, 'ears/*ear-lobe-incr': .20, 'ears/*ear-scale-vert-incr': .10, 'ears/*ear-shape-round': .20})
# ---------- the last hand on the finished head (../sculpt.py, ../nose.py): millimetres out from the middle of the face (u) and up from the middle of the eyes (v) ----------
# what is bone (wide apart, the low broad nose, the long face with the broad chin, the wide mouth, the ears) is the same at twenty-five and at fifty-two: kin() ; what weather and age did comes in face()
UP = np.array([(20.9, -2.8), (21.9, -1.8), (23.3, -0.8), (25.2, 0.2), (27.6, 1.05), (30.3, 1.45), (33.1, 1.35), (35.8, 0.75), (38.5, -0.15), (41.3, -1.25), (43.6, -2.2), (45.4, -2.8), (46.6, -3.0)])      # nearer half shut than any of the others: glare off the water
LO = np.array([(20.9, -3.1), (22.2, -3.75), (23.9, -4.3), (26.3, -4.7), (29.6, -5.0), (33.0, -5.1), (36.4, -4.9), (39.5, -4.45), (42.0, -3.95), (44.0, -3.5), (45.4, -3.2), (46.6, -3.2)])
UP_YOUNG = np.array([(20.9, -2.6), (21.9, -1.3), (23.3, 0.1), (25.2, 1.4), (27.6, 2.5), (30.3, 3.1), (33.1, 3.1), (35.8, 2.6), (38.5, 1.7), (41.3, 0.5), (43.6, -0.4), (45.4, -1.5), (46.6, -2.1)])
LO_YOUNG = np.array([(20.9, -2.9), (22.2, -3.6), (23.9, -4.2), (26.3, -4.7), (29.6, -5.05), (33.0, -5.15), (36.4, -4.85), (39.5, -4.2), (42.0, -3.45), (44.0, -2.8), (45.4, -2.4), (46.6, -2.4)])
MEET = [(0, -68.6), (4, -68.3), (8, -68.0), (13, -68.1), (18, -68.6), (22, -69.1), (26, -69.6), (30, -69.9)]
import nose
# low in the bone and broad: hardly a step at the root, no hump, a shallow hollow over a wide soft tip, thick wings
NOSE = dict(nose.PROUD, side=[(14.2, 4.6), (9.5, 3.2), (6, 2.2), (3, 1.0), (0, .5), (-2.5, .9), (-5, 1.7), (-8, 2.9), (-11, 4.3), (-15, 6.3), (-19, 8.3), (-23, 10.3), (-27, 12.5), (-31, 14.8), (-34, 16.3), (-37, 17.2), (-41, 17.2), (-45, 16.2)],
    top=[(4, 5.6), (0, 4.8), (-5, 4.8), (-10, 5.3), (-16, 5.6), (-22, 5.5), (-28, 5.2), (-34, 5.4), (-39, 5.4)], edge=7.4, roof_to=-41.6, foot=-50.5,
    tip=dict(u=5.0, v=-38.6, z=12.6, r=6.2), soft_tip=9.5, wing=dict(at=(12.6, -39.3, 1.4), r=(10.6, 8.9, 7.2), yaw=34, groove=(1.9, 5.6)), roll=3.0,
    rim=[(18, -50.2), (15.5, -49.6), (13.4, -47.4), (11, -45.8), (8, -44.4), (4, -44.6), (0, -46.8), (-3, -47.6), (-7, -47.8)], column=[(-41.8, 13.2, 4.6), (-45.2, 9.8, 4.2), (-45.2, 6.3, 4.1), (-44.6, 3, 4.3)],
    nostril=[(5.2, 9.4), (6.4, 12.6), (8.8, 11.8), (11.8, 7.8), (12.8, 3.4), (11.0, .4), (7.9, .4), (5.6, 3.6)], bed=[(6, 9.5), (0, 11), (-8, 14), (-16, 18.5), (-24, 22), (-35, 24), (-43.6, 23), (-47.8, 19), (-54, 13)], cheek=[(4, 6), (-10, 6), (-22, 5.), (-31, 2.4), (-41.6, 1.4), (-45.8, 2.), (-50, 3)])
BONES = [
    ([(35, -22), (45, -19), (55, -14), (62, -8)], 2.0, 6.0, 26),            # wide cheekbones
    ([(60, -32), (53, -41), (47, -51), (43, -62)], -1.4, 9., 20),
    ([(56, -58), (55, -70)], -1.2, 8.0, -10), ([(47, -88), (38, -99)], -1.6, 7.0, 0),            # the corner of the jaw rounded off
    ([(14, -105)], 1.6, 8.0, 55), ([(0, -88), (13, -89)], -1.0, 4.2, 60),   # a broad round firm chin
    ([(24, 15), (34, 14), (42, 11)], .6, 6.0, 30)]                        # and the bone over the eye rounder
AGED = [
    ([(60, -32), (53, -41), (47, -51), (43, -62)], -1.9, 9.5, 20),          # the cheeks have gone in under the bone: you could lay a finger there
    ([(50, 14), (56, 24), (58, 40)], -1.8, 9., 5),                          # and the temples
    ([(20, -44), (25.5, -52), (30.5, -61), (33.5, -71)], -2.5, 3.5, 45), ([(28, -40), (34.5, -50), (40, -61)], 1.3, 5.5, 40),      # wing of the nose to the corner of the mouth, and the cheek hanging over it
    ([(41, -58), (43, -68), (42, -78)], -1.3, 2.8, 30),                     # the shorter one in the cheek
    ([(30, -80), (31, -89), (29, -98)], -1.6, 2.8, 40), ([(40, -92)], 1.6, 6.5, 25),
    ([(0, -116), (14, -115)], .8, 6., 30)]                                  # some loose skin under the chin


def corners(P, eyes, sk, up, lo, S):
    """the inner corner of the eye lies against the ball, so no dark slit opens there when he is seen from the side (as fray-tomas.py's set_eyes())"""
    for e in eyes:
        v = P - e[:3]; l = np.linalg.norm(v, axis=1); far = l - e[3]; x = v[:, 0] * np.sign(e[0]) * 1000 - (up[0][0] - abs(e[0]) * 1000); w = sk * np.exp(-(x / 3.0) ** 2 - ((v[:, 1] * 1000 - (up[0][1] + lo[0][1]) / 2) / 3.2) ** 2) * S(0, 4, v[:, 2] * 1000) * (1 - S(3.0, 6.5, far * 1000)) * (far > .0002); P += v / l[:, None] * (-(far - .0002) * .80 * w)[:, None]


def kin(P, I, eyes, part, up=UP_YOUNG, lo=LO_YOUNG, say=False, more=()):
    """the bones he has from his father, on the finished head"""
    import sculpt as K; S, g = K.S, K.g; dz = eyes[0, 2] - .079; P[:, 2] -= dz; eyes[:, 2] -= dz; low = 2.2; sk = part == 0; sg = np.sign(P[:, 0]); ey = eyes[0, 1]
    mm = lambda: (np.abs(P[:, 0]) * 1000, (P[:, 1] - ey) * 1000, P[:, 2] * 1000); d = lambda k, w: P.__setitem__((slice(None), k), P[:, k] + w / 1000); P0, eyes0 = P.copy(), eyes.copy(); fr = lambda z, a=-10, b=40: S(a, b, z)
    # the brow: its outer end hangs, the inner one lies a little higher, so the look is mild and tired and never a scowl
    u, v, z = mm(); d(1, (.6 * g(u, 11, 10) * g(v, 13, 8) - 1.9 * g(u, 44, 12) * g(v, 13, 9)) * fr(z)); d(2, (-1.0 * g(u, 14, 14) * g(v, 14, 7) + .8 * g(u, 44, 10) * g(v, 9, 6)) * fr(z))
    # the lower face longer and broad right down to a round chin; the skull above lower
    u, v, z = mm(); d(1, -.10 * np.maximum(v - 55, 0)); u, v, z = mm(); d(1, 5. * S(70, 108, v) * np.clip(1 - (u / 66) ** 2 - ((z + 22) / 88) ** 2, 0, 1) ** .7)      # the crown a dome
    u, v, z = mm(); d(1, np.interp(v, [-165, -140, -112, -104, -92, -82, -72, -60], [0, -6, -13, -13, -9.5, -5.0, -3.2, -1.5]) * fr(z, -30, 40) * S(-52, -60, v))
    u, v, z = mm(); d(0, sg * u * np.interp(v, [-150, -125, -112, -100, -88, -72, -58, -40, -20, 0], [0, .02, .05, .06, .05, .04, .02, .0, .01, 0]) * S(10, 40, u) * fr(z, -20, 35))
    nose.build(P, I, eyes, part, NOSE); u, v, z = mm(); d(0, sg * 2.6 * S(6, 26, u) * (1 - S(30, 50, u)) * g(v, -69, 12) * fr(z, 20, 50)); K.lips(P, I, eyes, part, MEET, say=say); u, v, z = mm(); lip = fr(z, 45, 60)
    d(2, (1.5 * g(v, -74, 5) * g(u, 0, 20) + .9 * g(v, -64, 4) * g(u, 0, 17)) * lip); d(1, (-1.2 * g(v, -78.5, 4.5) * g(u, 0, 18) + .9 * g(v, -62.5, 3.5) * g(u, 0, 17)) * lip); d(2, 2.6 * g(v, -106, 13) * g(u, 0, 26) * fr(z, 10, 40)); K.bones(P, I, eyes, part, BONES + list(more))
    eyes[:, 0] += np.sign(eyes[:, 0]) * .0010; eyes[:, 1] -= low / 1000; K.lids(P, I, eyes, P0, eyes0, sk, up, lo, say=say); corners(P, eyes, sk, up, lo, S); B = P.copy(); K.under_eyes(B, I, eyes, sk, lo); P += (B - P) * .66; u, v, z = mm(); K.ease(P, I, sk * (np.exp(-((np.hypot((u - 31.5) / 1.42, np.minimum(v + 2.5, 0) / 1.0) - 9.0) / 2.6) ** 2) * S(-4.0, -6.5, v - .10 * np.maximum(u - 40, 0))).clip(0, 1) * .7, 5); K.ease(P, I, sk * (np.exp(-((u - 12.8) / 5.2) ** 2 - ((v - 3.8) / 5.6) ** 2) * 1.5).clip(0, 1) * (1 - g(u, 18.6, 3.2) * g(v, -3.2, 2.6)) * fr(z, 30, 50), 14); u, v, z = mm(); K.ease(P, I, sk * g(u, 0, 7) * g(v, -48, 5.) * fr(z, 60, 75) * .8, 9); K.ease(P, I, (sk * g(u, 0, 46) * np.exp(-((v - 47) / 11) ** 2) * 1.3).clip(0, 1) * fr(z, 30, 55), 16); P[:, 2] += dz; eyes[:, 2] += dz; return K, S, g, d, sk, sg, dz, ey


def young(P, I, eyes, part, say=False): kin(P, I, eyes, part, say=say)


def face(P, I, eyes, part, say=False):
    K, S, g, d, sk, sg, dz, ey = kin(P, I, eyes, part, UP, LO, say, AGED); x, v, z = P[:, 0] * 1000, (P[:, 1] - ey) * 1000, (P[:, 2] - dz) * 1000; u = np.abs(x); f = S(-10, 40, z) * sk
    # a life at one oar and one sheet: the left eye shut a little more against the glare off the water, the brow over it lower; the mouth pulled down on the left where the pipe of rope-yarn sat; the nose a
    # little to his right; the right cheek the hollower
    d(1, (-1.2 * g(x, 33, 15) * g(v, 15, 9) + .5 * g(x, -26, 14) * g(v, 17, 9) - .9 * g(x, 28, 9) * g(v, -70, 8)) * f); d(0, (-.7 * g(v, -26, 20) * g(u, 0, 13) * S(50, 75, z) + .9 * g(x, -47, 14) * g(v, -48, 16) - .7 * g(v, -102, 14) * g(u, 0, 24)) * f)


def shape(P, W, O):
    """the shared body for now, and a neck that bends along its length (company.py)"""
    import company; return company.neck(P, W, O, .034)


# ---------- skin (../skin.py) ----------
# Brick, not bronze: a fair Castilian skin that forty years of salt, sun and wine have burnt, blotched and left thick; white as a boy's under the shirt
SKIN = dict(tone=(165, 112, 83), freckles=.10, brow=dict(thick=1.22, up=-.0006, arch=.0002, tilt=.0002, tail=(.62, .0016), n=600, full=.55, long=1.60), hair=[.138, .118, .093], root=[.27, .18, .125],
    lips=([.186, .076, .048], [.240, .100, .066]), red=1.05, lids=1.05, under=.80, spots=46, sun=1.0, pores=1.8, net=1.5, dust=.10, scalp=dict(ears=False, parting=False, fit=True, even=.6), wrap=(196, 184, 156))

# where his stubble grows (../beards.py, and the hair file): nobody has ever drawn a line on it: high on the cheek, down the neck into the shirt, white, a week old
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4550, 1.4510, 1.4540, 1.4690, 1.4900, 1.5130, 1.5180], soft=(.0040, .0200), low=1.352, grey=1., bare=.35)
GREYS = [(0., 1.420, .060, .040, .96), (.055, 1.470, .030, .040, .90), (0., 1.380, .060, .020, .80), (.052, 1.425, .012, .010, -.25)]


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


def thread(M, K, pts, wide, col, both=True, wob=.0004, seed=0, rough=0.):
    """colour laid along a line: what a crease keeps from the sun, a vessel, a split"""
    a = M.a; r = np.random.default_rng(seed + 811); from scipy.spatial import cKDTree
    for sg in ((1, -1) if both else (1,)):
        q = K.curve(*[(sg * x, y) for x, y in pts]); w = K.GF(r.normal(size=q.shape), [len(q) / 9, 0]); q = q + w / (np.abs(w).max() + 1e-9) * wob; t = np.linspace(0, 1, 240); s = np.linspace(0, 1, len(q)); p = np.stack([np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])], 1); _, i = M.tree.query(p); T = cKDTree(a['P'][M.idx[i]]); D, j = T.query(a['P'], distance_upper_bound=.004); ok = np.isfinite(D); g = np.exp(-(D[ok] * 1000 / wide) ** 2) * K.S(0, .15, t[j[ok]]) * K.S(0, .30, 1 - t[j[ok]]); M.c[ok] += g[:, None] * np.asarray(col); M.R[ok] += rough * g


def cut(M):
    """press the lines in and start afresh, so the ones drawn next do not lose their depth to a shallow one that runs beside them"""
    M.cut(); M.d, M.w, M.k = [], [], []


def years(M, K):
    """five level creases across the brow, the third deepest and broken in the middle; five squint lines beside each eye, still pale inside, where no sun gets when a man screws up his eyes at the water; two
    deep ones from the wings of the nose, two short ones in each cheek"""
    import company; cv, r = K.curve, M.r
    company.creases(M, K, brow=[(1.5394, -.030, -.004, .16, -.0010), (1.5408, .008, .033, .13, .0008), (1.5470, -.041, .012, .27, -.0016), (1.5455, .018, .040, .20, .0009), (1.5612, -.034, .036, .24, -.0022), (1.5668, .002, .030, .12, -.0008)])
    M.line(cv((-.043, 1.5508), (-.026, 1.5540), (-.006, 1.5526)), .36, 1.2, both=False, wob=.0012, red=.25, fade=(.3, .3)); M.line(cv((.003, 1.5534), (.022, 1.5542), (.042, 1.5506)), .30, 1.2, both=False, wob=.0012, red=.25, fade=(.3, .3))
    M.line(cv((.0066, 1.5140), (.0078, 1.5215), (.0070, 1.5270)), .20, 1.30, both=False, red=.3, fade=(.40, .55)); M.line(cv((-.0070, 1.5135), (-.0082, 1.5200), (-.0078, 1.5290)), .26, 1.30, both=False, red=.3, fade=(.40, .55)); M.line(cv((-.012, 1.5085), (-.004, 1.5062), (.004, 1.5062), (.012, 1.5085)), .30, 1.2, both=False)
    for k, (x0, y0, x1, y1, d) in enumerate(((.0488, 1.5105, .0635, 1.5215, .46), (.0498, 1.5068, .0672, 1.5125, .60), (.0502, 1.5030, .0685, 1.5030, .66), (.0496, 1.4992, .0672, 1.4938, .56), (.0480, 1.4955, .0630, 1.4850, .42))): q = [(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + .0006), (x1, y1)]; M.line(cv(*q), d * (.42, .62, .40, .66, .34)[k], .70, wob=.0009, red=0., fade=(.2, .5)); thread(M, K, q, .62, [.030, .050, .062], seed=k)
    for q, d, w in (([(.0410, 1.4740), (.0440, 1.4620), (.0440, 1.4480), (.0415, 1.4360)], .46, 1.2), ([(.0490, 1.4700), (.0515, 1.4580), (.0505, 1.4460)], .30, 1.1)): M.line(cv(*q), d, w, wob=.0010)
    cut(M)


def burnt(M, K):
    """red-brown over nose, cheekbones, rims of the ears and forehead, in blotches; vessels broken on the cheeks and the wings of the nose; the rims of the ears rough and scaly; brown spots on the temples"""
    a = M.a; S, g, P = K.S, K.g2, a['P']; ax, y, z, sk = a['ax'], a['y'], a['z'], a['sk']; n, n2 = K.noise3(P, .0085, 22), K.noise3(P, .0034, 23); ear = S(.0700, .078, ax) * (z < .02) * S(1.468, 1.486, y)
    k = np.maximum.reduce([g(ax, y, 0, 1.4800, .0125, .0190) * (z > .05), .50 * g(ax, y, .046, 1.4830, .028, .021), .80 * ear, .48 * g(ax, y, 0, 1.5500, .055, .020) * (z > .0)]) * (1 + .60 * n + .45 * n2) * sk * (1 - a['lip']); M.c += k[:, None] * [-.06, -.14, -.16]
    b = S(.12, .60, K.noise3(P + 2.3, .0115, 28) + .4 * n2) * sk * a['clear'] * S(-.02, .02, z); M.c += b[:, None] * [-.07, -.12, -.13]; p = S(.30, .75, K.noise3(P + 5.1, .0070, 29) + .35 * n2) * sk * a['clear'] * S(-.02, .02, z); M.c += p[:, None] * [.07, .10, .10]
    rough = ear * S(-.05, .45, K.noise3(P, .0016, 30) + .6 * K.noise3(P, .0042, 31)); M.c += rough[:, None] * [.14, .24, .26]; M.H += .05 * rough; M.R += .14 * rough; M.H += .05 * ear * K.noise3(P, .0024, 32)
    M.spots(30, (g(ax, y, .056, 1.520, .012, .024) + .5 * S(1.548, 1.56, y) * S(.018, .034, ax)) * a['clear'], size=(.0014, .0040), dark=.46)


def lip_and_eye(M, K):
    """the lower lip dry and split, in the middle and to one side, its edge run out and pale in patches; the wedge of pink flesh that wind and glare grow from the inner corner over the white of the right eye
    is in LOOK's eye only as redness: here is the rim that goes with it, raw and wet"""
    a = M.a; P = a['P']; low = a['lip'] * (~a['upper']); pale = low * K.S(.10, .65, K.noise3(P * [1, .6, 1], .0026, 96) + .5 * K.noise3(P, .0011, 97)); M.c += pale[:, None] * [.04, .12, .13]; M.R += .12 * low
    for x, l, d in ((.0021, .0052, .8), (.0102, .0036, .5), (-.0124, .0030, .4)): t = np.clip((a['line'](x) - .0009 - a['y']) / l, 0, 1); k = np.exp(-((a['x'] - x - .0009 * K.noise3(P * [0, 1, 0] + x, .0013, 98) - .0006 * (t - .5)) / (.00020 + .00026 * (1 - t))) ** 2) * low * K.S(.05, .25, t) * K.S(0, .5, 1 - t) * d * (.55 + .7 * K.noise3(P, .0009, 99)).clip(0, 1); M.c += k[:, None] * [-.34, -.62, -.56]; M.H -= .14 * k
    rim = (np.exp(-((a['out_e'] - 1.1) / .8) ** 2) * (1 - K.S(.0085, .011, a['dl'])) * a['sk'] * (a['y'] < 1.5045)); M.c += (rim * .45)[:, None] * [.02, -.24, -.20]


def two_brows(M, K, n=190):
    """the painter draws every hair of the brows white (SKIN's hair); here the shade under them goes from the outer half, so red skin shows between the white hairs, and brown ones are drawn in one by one:
    thick by the nose, single from the middle on, none at the end"""
    from scipy.spatial import cKDTree
    a, r = M.a, np.random.default_rng(1494); ax, x, y, b = a['ax'], a['x'], a['y'], a['base'] * (a['z'] > .02); M.c += (b * K.S(.018, .036, ax + .0030 * K.noise3(a['P'], .0022, 41)))[:, None] * [.90, 1.10, 1.14]; Q, W = [], []
    for sg in (-1, 1):
        q = np.where((b > .25) & (x * sg > 0))[0]; e = np.linspace(ax[q].min(), ax[q].max(), 25); k = np.digitize(ax[q], e).clip(1, 24); lo, hi = (np.array([np.percentile(y[q][k == i], p) if (k == i).sum() > 9 else np.nan for i in range(1, 25)]) for p in (8, 92)); c = (e[1:] + e[:-1]) / 2; ok = np.isfinite(lo); lo, hi = np.interp(c, c[ok], lo[ok]), np.interp(c, c[ok], hi[ok])
        for _ in range(n * 4):
            t = r.random() ** 1.35
            if r.random() > np.interp(t, [0, .06, .30, .50, .72, .80], [.20, .80, .85, .55, .22, 0]) * .62: continue
            X = c[0] + (c[-1] - c[0]) * t; l, h = np.interp(X, c, lo), np.interp(X, c, hi); v = r.uniform(-.9, .9); slope = np.arctan2(np.interp(X + .003, c, (lo + hi) / 2) - np.interp(X - .003, c, (lo + hi) / 2), .006); th = slope + np.radians(np.interp(t, [0, .12, .3, .6, 1], [74, 60, 42, 24, 12])) * (1 - .4 * max(v, 0)) + r.normal(0, .17); L = r.uniform(.0050, .0088); s = np.linspace(0, 1, 60); d = th - s * np.radians(r.uniform(8, 30)); px, py = X + np.cumsum(np.cos(d)) * L / 60, (l + h) / 2 + v * (h - l) / 2 + np.cumsum(np.sin(d)) * L / 60 - L * .3 * np.sin(th); Q.append(np.c_[sg * px, py]); W.append(r.uniform(.55, 1.) * np.clip(1.2 - s ** 2.2, .1, 1) * K.S(0, .06, s + .02))
    q = np.where((b > .02) | ((y > 1.512) & (y < 1.545) & (ax < .062) & (a['z'] > .02)))[0]; D, i = cKDTree(np.concatenate(Q)).query(np.c_[x, y][q], distance_upper_bound=.0004); ok = np.isfinite(D); g = np.exp(-(D[ok] / .000085) ** 2) * np.concatenate(W)[i[ok]]; M.c[q[ok]] += g[:, None] * [-1.45, -1.30, -1.15]; M.H[q[ok]] += .03 * g


def marks(M, K):
    """fifty-two, forty of them on the water"""
    import beards, company, nose
    M.c += np.array([.090, .230, .270]) * M.a['sk'][:, None]      # what sun, blood and years take off again: measured on forehead and cheek, he comes out as the sheet has him
    K.age_lines(M, .98, brow=0., eyes=.62, mouth=1.15, neck=1.45); cut(M); years(M, K); K.weather(M, .85, 26, .85); living(M, K, .80, 1.2, 1.5, 1.0); burnt(M, K); lips_and_eyes(M, K, .16, .85, 1.0, .55); lip_and_eye(M, K); company.lips(M, K, SKIN, .38, -.15, .10, ragged=1.2, hairs=((.52, .45, .36), 60), seed=52); two_brows(M, K); nose.dark(M, K)
    a = M.a; face = K.S(-.02, .03, a['z']) * a['sk'] * a['clear']; M.crepe((K.g2(a['ax'], a['y'], .046, 1.472, .022, .030) * face).clip(0, 1), .090, .0016, (.40, .90), 141); M.crepe((K.g2(a['ax'], a['y'], .046, 1.472, .022, .030) * face).clip(0, 1), .060, .0015, (.80, -.60), 143); M.crepe(face, .040, .0012, (.9, .43), 173)
    beards.beard(M, K, BEARD, SKIN['tone'], long=.0055, n=19000, shade=.12, col=(.080, .062, .046), white=(.60, .52, .41), grey=lambda x, y, z: sum(w * np.exp(-((np.abs(x) - u) / p) ** 2 - ((y - v) / q) ** 2) for u, v, p, q, w in GREYS).clip(.0, 1), seed=1452, dense=.86, wild=.32)


def body(col, P, arm, el, wr, noise3, S):
    """the shirt has drawn a hard line on him: brick below the elbow and in the V of the neck, white as milk above it; the back of the neck cut into diamonds; white hair on forearms and breastbone"""
    x, y, z = P.T; ax = np.abs(x); trunk = 1 - S(.25, .55, arm); line = el[1] + .312 - .050 * S(-.02, .07, z) + 1.3 * np.maximum(ax - .045, 0); wob = noise3(P, .030, 64) * .014 + noise3(P, .009, 61) * .004; soft = .003 + .013 * S(.01, -.03, z);      # the opening of a shirt: high behind, down to the pit of the neck before, never out on the shoulders
    vee = np.where(z > 0, .075 * np.clip(1 - ax / .055, 0, 1), 0); up = (y - wr[1]) / (el[1] - wr[1])
    under = np.maximum(trunk * (1 - S(-soft - .003, soft, y + wob - line + vee)) * S(.13, .20, y), S(.25, .55, arm) * S(1.04, 1.12, up + wob * 3)); col = col + under[:, None] * [.34, .52, .62]
    nape = trunk * S(-.004, .030, y + wob - line) * S(.0, -.03, z) * (.35 + .65 * S(-.2, .4, noise3(P, .012, 65))); u, v = x + noise3(P, .012, 71) * .003, y + noise3(P, .012, 72) * .003; cut = np.maximum(*(np.exp(-((np.abs(((u + s * v * .8) / .013) % 1 - .5)) / .055) ** 2) for s in (1, -1))); col = col + (nape * cut)[:, None] * [-.05, -.09, -.10]
    fore = S(.75, .95, arm) * S(-.05, .10, up) * (1 - S(.95, 1.35, up)); out = np.clip((ax - abs(wr[0])) / .035 + .35 - z * 2., 0, 1); lay = noise3(P * [1, .16, 1], .0016, 61) * .6 + noise3(P * [1, .12, 1], .0010, 62) * .5; hair = fore * (.25 + .60 * out) * S(.12, .60, lay + .10); chest = np.exp(-(ax / .050) ** 2 - ((y - el[1] - .195) / .060) ** 2) * (z > .02) * (1 - S(.2, .5, arm)); hair = np.maximum(hair, .26 * chest * S(-.25, .60, noise3(P * [1, .35, 1], .0011, 63)))
    spots = fore * S(.52, .66, noise3(P, .0050, 66)); return col + hair[:, None] * [.34, .50, .58] + spots[:, None] * [-.10, -.17, -.22]


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
SMILE = dict(mouthSmile=.95, mouthDimple=.30, mouthStretch=.22, cheekSquint=.80, eyeSquint=.60)      # broad and sudden, the eyes nearly shut
LOOK = dict(sex='m', sharp=1, iris=[[.0250, .0165, .0085], [.0620, .0400, .0200]], white=[.215, .180, .140], lash=(.50, .35, .8), tones=[.150, .124, .094, .400, .358, .292])
HAIR = dict(style='white-crop', full=1.12, long=(16., 13., 10., 6.), stand=(.92, .74, .22), own=.19, ring=.9, line=[[0, 46], [10, 45.5], [17, 43.5], [25, 36], [33, 34.5], [42, 44], [50, 55], [58, 65], [66, 76], [76, 93], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]])
