"""Fray Tomas, 45, Franciscan, keeper of the company's Book. "Tonsure, soft hands, ink on the right middle finger, a robe mended many times." (cast.json)"""
import numpy as np

FACE = dict(eth={'caucasian': .92, 'african': .05, 'asian': .03}, sex=.95, age=48, own={
    'head/head-round': .26, 'head/head-triangular': .10, 'head/head-fat-incr': .20, 'head/head-scale-horiz-incr': .06, 'head/head-scale-vert-decr': .06,
    'cheek/*cheek-trans-down': .55, 'cheek/*cheek-volume-incr': .42, 'cheek/*cheek-bones-decr': .10, 'forehead/forehead-scale-vert-incr': .12, 'forehead/forehead-temple-decr': .10,
    'eyebrows/eyebrows-angle-up': .14, 'eyebrows/eyebrows-trans-down': .10, 'eyebrows/eyebrows-trans-forward': .10,
    'eyes/*eye-trans-out': .55, 'eyes/*eye-scale-decr': .20, 'eyes/*eye-height1-incr': .30, 'eyes/*eye-height2-incr': .55, 'eyes/*eye-height3-incr': .15, 'eyes/*eye-eyefold-down': .50, 'eyes/*eye-eyefold-convex': .25, 'eyes/*eye-corner1-down': .35, 'eyes/*eye-bag-incr': .45,
    'nose/nose-scale-vert-decr': .55, 'nose/nose-base-up': .15, 'nose/nose-scale-depth-decr': .42, 'nose/nose-greek-decr': .15, 'nose/nose-width1-incr': .25, 'nose/nose-width2-incr': .45, 'nose/nose-width3-incr': .45, 'nose/nose-point-width-incr': .65, 'nose/nose-volume-incr': .35, 'nose/nose-flaring-incr': .20, 'nose/nose-curve-concave': .20,
    'mouth/mouth-upperlip-volume-decr': .30, 'mouth/mouth-angles-down': .04, 'mouth/mouth-lowerlip-volume-incr': .12, 'mouth/mouth-laugh-lines-in': .30, 'mouth/mouth-scale-horiz-decr': .14,
    'chin/chin-prominent-incr': .22, 'chin/chin-width-decr': .15, 'chin/chin-bones-decr': .25, 'neck/neck-double-incr': .25, 'neck/measure-neck-height-decr': .15,
    'ears/*ear-scale-incr': .35, 'ears/*ear-wing-incr': .50, 'ears/*ear-lobe-incr': .40})

# what lies under the skin of a broad face that has lost weight (../sculpt.py bones(): out from the middle, height from the eyes, millimetres; how much, how wide, how far back it reaches)
BONES = [
    ([(47, -48), (51, -62), (47, -78)], 3.2, 12., 20),              # the cheek has slid down: it is fullest beside the mouth and lower
    ([(36, -80), (31, -90)], 1.3, 6.5, 45),                         # and hangs a little over the edge of the jaw
    ([(18, -46), (25, -55), (31, -66), (33, -78)], -1.1, 3.6, 50),  # the fold from the wing of the nose down past the mouth
    ([(40, -22), (48, -20)], .8, 9., 40),
    ([(24, -13), (32, -15.5), (41, -13)], .9, 3.0, 45), ([(23, -18.5), (32, -21), (42, -18.5)], -.55, 2.4, 45),      # soft bags, and the shallow line they end in
    ([(40, -84), (46, -76)], 1.2, 7., 25), ([(26, -84), (28, -92)], -.7, 3.5, 40),      # the jowl's beginning, and the dip in front of it
    ([(0, -101)], 1.3, 10., 55), ([(0, -88), (13, -89)], -.9, 4., 60),
    ([(58, 24), (58, 40)], -1.4, 14., 5),                           # the temples
    ([(6, 17), (13, 15), (19, 15.5)], 1.5, 5., 55), ([(0, 6), (0, 20)], .5, 3., 60), ([(4.2, 8), (4.8, 18), (5.2, 25)], -.75, 1.5, 60),      # the frown he has worn for years: the muscle over the inner end of each brow, and the two upright lines between
    ([(27, 13), (38, 13), (47, 9)], .8, 5., 40)]                    # the brow bone's outer half stands over the eye


MEET = [(0, -67.3), (4, -67.1), (9, -66.9), (14, -67.0), (19, -67.5), (23, -68.2), (25.5, -68.7), (28, -69.1)]      # where his lips meet: straight, the corners a touch down


def set_eyes(P, I, eyes, part, down, up, lo, fill, say=False):
    """the balls a little lower behind the lids (down, mm), so the iris rests on the lower lid, and the edges of the opening moved by up and lo: millimetres at (distance out from the middle of the
    ball, move); up may be two lists, the left and the right eye's. The corners close to a point. The lids stay on the ball at the distance they had (../sculpt.py lids()). fill: how much of the
    shared head's pouch, which has a hard fold in it, is filled (../sculpt.py under_eyes())"""
    import sculpt as K
    for k, e in enumerate(eyes):
        sg = np.sign(e[0]); dx = abs(e[0]) - .0309; half = P[:, 0] * sg > 0; Q = P.copy(); Q[half, 0] -= sg * dx; f = e.copy(); f[0] -= sg * dx; c = np.arange(16, 48, .75) / 1000; o = K.opening(Q, I, f, sg, c); ok = ~np.isnan(o[:, 0]); c, o = c[ok] * 1000, o[ok] * 1000 + down
        if say: print('eye', int(sg), 'open', c[[0, -1]] + dx * 1000, 'upper edge', np.round(o[::5, 0], 1), 'lower', np.round(o[::5, 1], 1))
        up_, lo_ = np.array(up[k] if isinstance(up, tuple) else up, float), np.array(lo, float); a, b = (o[:, i] + np.interp(c - 30.9, *q.T) for i, q in enumerate((up_, lo_))); outer = K.S(-6, 0, c - c[-1]); t = np.clip((c[-1] + .2 - c) / 6.5, 0, 1); room = 7.6 * np.sqrt(1 - (1 - t) ** 2.0) + .15; over = np.maximum(a - b - room, 0); a, b = a - over * .72, b + over * .28; a, b = (np.convolve(np.pad(q, 1, 'edge'), [.25, .5, .25], 'valid') for q in (a, b))
        n = f.copy(); n[1] -= down / 1000; R = Q.copy(); K.lids(R, I, n[None], Q.copy(), f[None].copy(), part == 0, np.c_[c, a], np.c_[c, b], say=say); m = half & (np.abs(R - Q).max(1) > 0); P[m] += (R - Q)[m]; e[1] -= down / 1000; v = P - e[:3]; l = np.linalg.norm(v, axis=1); far = l - e[3]; w = half * (part == 0) * np.exp(-((v[:, 0] * sg * 1000 - (c[0] - 30.9)) / 3.0) ** 2 - ((v[:, 1] * 1000 - (a[0] + b[0]) / 2) / 3.2) ** 2) * K.S(0, 4, v[:, 2] * 1000) * (1 - K.S(3.0, 6.5, far * 1000)) * (far > .0002); P += v / l[:, None] * (-(far - .0002) * .80 * w)[:, None]      # the inner corner lies against the ball, so no dark slit opens there from the side
        B = P.copy(); K.under_eyes(B, I, e[None], part == 0, np.c_[c + dx * 1000, b]); P += (B - P) * fill


def face(P, I, eyes, part, say=False):
    """the last hand on the finished head (../sculpt.py); P and eyes are changed in place, in metres"""
    import sculpt as K, nose
    S, g = K.S, K.g; dz = eyes[0, 2] - .079; P[:, 2] -= dz; eyes[:, 2] -= dz; sg = np.sign(P[:, 0]); mm = lambda: (np.abs(P[:, 0]) * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000); d = lambda k, w: P.__setitem__((slice(None), k), P[:, k] + w / 1000); hd = S(-150, -128, (P[:, 1] - eyes[0, 1]) * 1000)
    # the skull rounder on top, narrower at the temples than at the cheeks; the lip under the short nose and the chin short too
    u, v, z = mm(); d(0, sg * u * (.045 * g(v, 82, 26) - .030 * g(v, 28, 26)) * hd); d(1, np.interp(v, [-150, -128, -112, -96, -80, -72, -60, -54, -48], [0, 1.6, 3.6, 3.8, 3.4, 3.2, 2.4, 1., 0]) * S(-10, 40, z) * hd)
    u, v, z = mm(); d(1, 5. * S(78, 112, v) * np.clip(1 - (u / 62) ** 2 - ((z + 22) / 84) ** 2, 0, 1) ** .7)      # the crown a dome: his is shaved
    set_eyes(P, I, eyes, part, 1.3, ([(-14, 0), (0, -.2), (5, -.5), (10, -.7), (14, 0)], [(-14, 0), (0, -.8), (5, -1.1), (10, -1.0), (14, 0)]), [(-14, 0), (-6, .5), (0, .6), (6, .4), (14, 0)], .85, say)
    K.bones(P, I, eyes, part, BONES)
    K.lips(P, I, eyes, part, MEET, say=say)
    # the two sides differ: a man's face that has frowned over a page to the right of a lamp for thirty years
    u, v, z = mm(); x = P[:, 0] * 1000; fr = S(-10, 35, z) * (part == 0); d(1, (-.9 * g(x, 30, 16) * g(v, 17, 9) + .5 * g(x, -14, 9) * g(v, 17, 8) - .8 * g(x, 26, 9) * g(v, -71, 9)) * fr); d(0, (.9 * g(v, -98, 14) * g(x, 0, 24)) * fr); d(2, (-.8 * g(x, 45, 16) * g(v, -30, 18)) * fr)
    nose.bend(P, eyes, part, -1.0)
    P[:, 2] += dz; eyes[:, 2] += dz


def shape(P, W, O):
    """the shared body for now, and a neck that bends along its length (company.py)"""
    import company; return company.neck(P, W, O, .034)


# ---------- skin (../skin.py) ----------
# The fairest of the company, a man of candle and cell: rosy on cheeks and ears, and burnt where the habit leaves him bare: the shaved crown, the bridge of the nose, the rims of the ears
SKIN = dict(tone=(190, 142, 112), freckles=.05, brow=dict(thick=1.35, up=-.0006, arch=-.0006, tilt=-.0016, tail=(.35, .0010), n=640, full=.62, long=1.45, inner=-.0016), hair=[.050, .030, .018], root=[.0170, .0105, .0068],
    lips=([.285, .122, .092], [.360, .165, .124]), red=1.15, lids=.85, spots=10, sun=.35, pores=1.25, scalp=dict(ears=False, parting=False, fit=True, even=.6, thin=.12))

# where the beard grows (../beards.py, and the hair file round-beard): a grown man's, let grow, thick on the cheeks, clipped clear of the mouth; the painted hairs are also what a razor of five days leaves
GROWS = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4636, 1.4630, 1.4612, 1.4570, 1.4560, 1.4620, 1.4770, 1.4960, 1.5150, 1.5180], soft=(.0030, .0150), low=1.384, grey=.85, bare=.45)
GREYS = [(.0520, 1.4480, .0150, .0220, .62), (.0400, 1.4180, .0140, .0120, .58), (.0190, 1.4020, .0110, .0090, .60), (0., 1.4010, .0180, .0070, .42), (0., 1.4540, .0300, .0060, .16), (.0640, 1.4850, .0100, .0200, .45)]
BEARD = dict(style='round-beard', kind='round', where=GROWS, grey=.62, full=1.05)      # the hair of it: 28 to 30 mm at the chin; a file of its own as well (tools/hair/people.py ... fray-tomas+beard), for the day he is shaved
CROWN = dict(tilt=18., r=34.)      # the shaved circle: its middle behind the top of the head, and how far it reaches, degrees; the same for hair and paint
MID, TILT = np.array([0, 1.5061, .0033]), 27.4      # that circle again as the paint has to measure it: on the shared head, about the middle of the skull his hair is set on (fitted, within 1.6 degrees). About another middle the burn stopped a third short of the hair behind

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
    wet = np.exp(-((o - .4) / .5) ** 2) * near * (1 - .7 * S(.041, .045, ax)); M.c += (wet * .2)[:, None] * [.06, -.30, -.26]                        # the rim of the lids, pink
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
    M.R += dull * c * (.17 * g(ax, y, 0, 1.548, .060, .032) + .11 * g(ax, y, .038, 1.4790, .024, .018) + .12 * g(ax, y, 0, 1.412, .022, .016) + .10 * g(ax, y, 0, 1.4540, .010, .010) + .05 + .09 * n2); M.H += c * (.012 * K.noise3(P, .0011, 74) + .010 * K.noise3(P, .0019, 75))


def on_crown(M):
    """how far from the middle of the shaved circle, degrees"""
    a = M.a; q = a['P'] - MID; q = q / np.linalg.norm(q, axis=1)[:, None]; t = np.radians(TILT); return np.degrees(np.arccos(np.clip(q @ np.array([0, np.cos(t), -np.sin(t)]), -1, 1)))


def burnt(M, K):
    """sun on skin that lived under a roof: the crown first, burnt and peeling in scales with rosy new skin between; the bridge of the nose, the rims of the ears, the tops of the cheeks. Two small scabs
    at the edge of the circle, where the company's razor slipped"""
    a = M.a; P = a['P']; S, g = K.S, K.g2; ax, y, z, sk = a['ax'], a['y'], a['z'], a['sk']; d = on_crown(M); top = (1 - S(CROWN['r'] - 4, CROWN['r'] + 5, d + 2.5 * K.noise3(P, .010, 21))) * sk
    ear = S(.0725, .079, ax) * (z < .02) * S(1.470, 1.482, y) * sk; nose = g(ax, y, 0, 1.4860, .0100, .0150) * (z > .05) * sk; brow = .35 * S(1.530, 1.560, y) * sk * S(0, .03, z)
    k = np.maximum.reduce([top, .75 * ear, .80 * nose, brow]) * (1 + .35 * K.noise3(P, .006, 22)); M.c += k[:, None] * [-.06, -.30, -.32] + top[:, None] * [-.03, -.15, -.13]
    n = K.noise3(P, .0055, 23) + .55 * K.noise3(P, .0021, 24); scale = S(.30, .38, n) * top * S(6, 12, CROWN['r'] - d + 10); rim = np.exp(-((n - .34) / .05) ** 2) * top; M.c += (scale * .32)[:, None] * [.06, .10, .10] + rim[:, None] * [.16, .24, .24]; M.H += .06 * rim; M.R += .10 * scale + .12 * rim
    f = np.where(sk)[0]
    for az, r in ((62., .0013), (74., .0009)):
        t = np.radians(TILT); c = MID; m = np.array([0, np.cos(t), -np.sin(t)]); u = np.array([0, np.sin(t), np.cos(t)]); w = np.array([1., 0, 0]); e = np.radians(CROWN['r'] + 1.0); v = m * np.cos(e) + (u * np.cos(np.radians(az)) + w * np.sin(np.radians(az))) * np.sin(e); q = P[f] - c; i = f[np.argmax((q / np.linalg.norm(q, axis=1)[:, None]) @ v)]; D = np.linalg.norm((P - P[i]) * [1, 1, 1], axis=1) / r * (1 + .30 * K.noise3(P, .0009, 25)); k = 1 - S(.7, 1.05, D); M.c += k[:, None] * [-1.0, -1.7, -1.6] + (np.exp(-((D - 1.35) / .35) ** 2) * .5)[:, None] * [.02, -.40, -.34]; M.H += .10 * k; M.R += .15 * k


def frown(M, K):
    """the two upright lines he has frowned between his brows over thirty years of small letters, one longer than the other"""
    cv = lambda *p: np.array(p, float); import skin
    M.line(skin.curve((.0052, 1.5130), (.0060, 1.5205), (.0046, 1.5290)), .24, 1.35, both=False, red=.3, fade=(.35, .5)); M.line(skin.curve((-.0056, 1.5140), (-.0066, 1.5200), (-.0068, 1.5245)), .13, 1.35, both=False, red=.3, fade=(.35, .5)); M.line(skin.curve((.0300, 1.4915), (.0350, 1.4895), (.0415, 1.4915)), .16, 1.0, wob=.0004)
    M.line(skin.curve((-.0100, 1.3990), (0, 1.3975), (.0100, 1.3990)), .22, 1.6, both=False)                          # where the second chin begins


def marks(M, K, beard=True):
    """forty-five, most of them indoors"""
    import beards, company, nose
    M.c += np.array([.045, .125, .160]) * M.a['sk'][:, None]      # what blush, sun and thirty years of weather take off again: measured on forehead and cheek, he comes out as the sheet has him (190,142,112)
    K.age_lines(M, .92, brow=0., eyes=.90, mouth=.80, neck=1.0); company.creases(M, K, brow=[(1.5425, -.014, .031, .19, -.0012), (1.5490, -.036, .034, .22, -.0026), (1.5560, -.031, -.004, .15, -.0008), (1.5572, .006, .029, .12, .0010), (1.5630, -.018, .022, .10, -.0014)]); M.C, M.d, M.w, M.k = [], [], [], []; frown(M, K); M.cut(); M.C, M.d, M.w, M.k = [], [], [], []; K.weather(M, .45, 14, .75); living(M, K, 1.5, 1.15, 1.45, .75); burnt(M, K)
    beards.beard(M, K, dict(grey=.25), SKIN['tone'], long=.0030, n=5200, shade=.10, col=(.034, .0225, .015), white=(.36, .33, .29), grey=1., zone=lambda *q: (1 - K.S(CROWN['r'] - 1.5, CROWN['r'] + 1.5, on_crown(M))) * M.a['sk'], wild=.6, seed=1496)      # four weeks of hair on the crown
    lips_and_eyes(M, K, .36, .95, .85, .34); company.lips(M, K, SKIN, .32, -.08, .10, ragged=1.1, hairs=((.060, .040, .026), 50), seed=45); nose.dark(M, K)
    beards.beard(M, K, GROWS, SKIN['tone'], long=.0050, n=26000, shade=.60, col=(.036, .0235, .0155), white=(.42, .385, .335), grey=GREYS, seed=1495)


def body(col, P, arm, el, wr, noise3, S):
    """a friar's skin: pale where the habit has lain on it for twenty-eight years, a brown V at the open neck, hands and wrists to where the sleeve ends, burnt tops of the feet between the straps, and
    the ink that no washing takes out of the side of the right middle finger"""
    x, y, z = P.T; ax = np.abs(x); trunk = 1 - S(.25, .55, arm); line = el[1] + .312 - .046 * S(-.02, .07, z) + 1.3 * np.maximum(ax - .045, 0); wob = noise3(P, .02, 61) * .006
    under = np.maximum(trunk * (1 - S(-.014, .012, y + wob - line)) * S(.13, .20, y), S(.25, .55, arm) * S(wr[1] + .010, wr[1] + .045, y + wob)); col = col + under[:, None] * [.145, .285, .385]
    feet = (1 - S(.05, .09, y)) * S(.0, .05, z); col = col + feet[:, None] * [-.08, -.27, -.33]; knee = np.exp(-((y - .455) / .035) ** 2) * S(.02, .06, z) * trunk; return col + knee[:, None] * [-.10, -.16, -.17] * (1 + .5 * noise3(P, .003, 62))[:, None]


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
SMILE = dict(mouthSmile=.34, mouthDimple=.12, cheekSquint=.45, eyeSquint=.40)      # the eyes smile first
LOOK = dict(sex='m', sharp=1, iris=[[.0250, .0145, .0088], [.0860, .0445, .0185]], tones=[.0150, .0095, .0064, .0500, .0300, .0180], white=[.215, .175, .145], lash=(.62, .42, .8))
HAIR = dict(style='tonsure', line=[[0, 42], [10, 39], [20, 35], [30, 36], [40, 44], [49, 57], [58, 66], [66, 77], [76, 92], [84, 96], [92, 92], [100, 84], [108, 90], [116, 106], [124, 116], [145, 124], [180, 128]], crown=dict(tilt=18., r=34., stub=(.0022, .0042)), long=(.045, .055),
    look=dict(root=[.0200, .0125, .0080], tip=[.074, .0450, .0270], cord=[.118, .104, .086], grey=.10), beard=BEARD)
