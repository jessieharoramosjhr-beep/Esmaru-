"""Battista, 42, merchant sailor from Genoa. "Sun-dark face, gold ring in one ear, a merchant's good coat ruined by salt." "Numbers before names." (cast.json)"""
import numpy as np

FACE = dict(eth={'caucasian': .94, 'african': .06}, sex=1., age=44, own={
    'head/head-rectangular': .30, 'head/head-square': .24, 'head/head-fat-incr': .16, 'head/head-scale-vert-incr': .12, 'head/head-scale-horiz-incr': .30, 'forehead/forehead-scale-vert-incr': .25,
    'cheek/*cheek-volume-incr': .36, 'cheek/*cheek-bones-incr': .14,
    'eyebrows/eyebrows-trans-down': .32, 'eyebrows/eyebrows-trans-forward': .22, 'eyebrows/eyebrows-angle-up': .10,
    'eyes/*eye-trans-out': .22, 'eyes/*eye-height1-incr': .25, 'eyes/*eye-height2-incr': .50, 'eyes/*eye-height3-incr': .15, 'eyes/*eye-eyefold-up': .10, 'eyes/*eye-bag-incr': .20,
    'nose/nose-scale-vert-incr': .42, 'nose/nose-scale-depth-incr': .12, 'nose/nose-greek-incr': .50, 'nose/nose-point-width-incr': .42, 'nose/nose-width1-incr': .40, 'nose/nose-width2-incr': .42, 'nose/nose-width3-incr': .22, 'nose/nose-septumangle-decr': .35, 'nose/nose-flaring-decr': .15,
    'mouth/mouth-scale-horiz-incr': .38, 'mouth/mouth-upperlip-volume-incr': .30, 'mouth/mouth-lowerlip-volume-incr': .22, 'mouth/mouth-laugh-lines-in': .30,
    'chin/chin-width-incr': .28, 'chin/chin-prominent-incr': .28, 'chin/chin-bones-incr': .25, 'chin/chin-jaw-drop-decr': .06,
    'ears/*ear-scale-decr': .28, 'ears/*ear-wing-decr': .15, 'neck/measure-neck-circ-incr': .10})

# what lies under the skin: a filled-out rectangle, firm. (../sculpt.py bones(): out from the middle, height from the eyes, millimetres; how much, how wide, how far back it reaches)
BONES = [
    ([(48, -46), (52, -60), (50, -74)], 2.2, 12., 15),              # full, firm cheeks: no hollow under the bone
    ([(24, -103), (36, -96), (48, -86)], 1.6, 7., 25),              # the wide jaw, round at the corner
    ([(13, -103), (0, -104)], 1.2, 7., 50), ([(0, -87), (12, -88)], -.9, 4., 60),      # a strong chin, a little square, and the dip above it
    ([(18, -44), (25, -52), (31, -61), (34, -70)], -.9, 3.0, 50),   # the crease from the wing of the nose to past the corner of the mouth
    ([(44, -20), (54, -18)], .8, 8., 35),
    ([(14, 14), (26, 17), (40, 15), (49, 9)], 1.1, 5., 45),         # a straight, low bone over the eyes
    ([(30, 42), (44, 38)], .8, 13., 30)]                            # the square corner of the forehead
MEET = [(0, -68.6), (4, -68.3), (9, -68.0), (14, -68.1), (19, -68.2), (24, -68.3), (28, -68.4), (31, -68.5)]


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
    # wider from the ears forward than the dump's people, the sides upright; the crown rounder than the base's
    u, v, z = mm(); d(0, sg * u * (.050 * g(v, -40, 60) + .055 * g(v, 84, 24)) * hd * S(-110, -60, z))
    set_eyes(P, I, eyes, part, .9, ([(-14, 0), (-6, .35), (0, .55), (6, .45), (14, 0)], [(-14, 0), (-6, .15), (0, .20), (6, .15), (14, 0)]), [(-14, 0), (-6, .7), (0, .95), (6, .8), (14, 0)], .8, say)
    K.bones(P, I, eyes, part, BONES)
    K.lips(P, I, eyes, part, MEET, say=say)
    # the two sides differ: the left brow higher, the nose a hair to the right, the mouth pulled to the side he bargains with
    u, v, z = mm(); x = P[:, 0] * 1000; fr = S(-10, 35, z) * (part == 0); d(1, (1.2 * g(x, 32, 17) * g(v, 17, 9) + .7 * g(x, 28, 9) * g(v, -68, 9) - .3 * g(x, -28, 9) * g(v, -68, 9)) * fr); d(0, (-.7 * g(v, -96, 16) * g(x, 0, 26)) * fr); d(2, (.7 * g(x, -46, 16) * g(v, -28, 18)) * fr)
    nose.bend(P, eyes, part, .5)
    P[:, 2] += dz; eyes[:, 2] += dz


def shape(P, W, O):
    """the shared body for now, and a neck that bends along its length (company.py)"""
    import company; return company.neck(P, W, O, .034)


# ---------- skin (../skin.py) ----------
# An olive man of the Ligurian coast, twenty-five years on deck: brown to the collar and to the cuffs and up to where his cap sits, and the creases round the eyes paler than the skin beside them
SKIN = dict(tone=(157, 112, 79), freckles=.10, brow=dict(thick=.85, up=.0004, arch=.0010, tilt=-.0002, n=760, full=.90, long=.95), hair=[.0115, .0075, .0055], root=[.0070, .0050, .0040],
    lips=([.210, .088, .062], [.268, .120, .086]), red=.75, lids=.70, spots=34, sun=1.0, pores=1.45, net=1.4, scalp=dict(ears=False, parting=False, fit=True, even=.6))

# only the moustache is let grow; the rest is scraped with a knife when there is water: the line it grows from, for paint and hair (../beards.py; hair file black-bar-moustache)
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4545, 1.4500, 1.4550, 1.4700, 1.4880, 1.5060, 1.5120], soft=(.0030, .0130), low=1.386, grey=.18)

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
    q = near * (1 - S(.9, 1.6, o)); k = q * S(.0420, .0445, ax); M.c += k[:, None] * ([-.42, -.50, -.50] - M.c); k = q * (1 - S(.0168, .0192, ax)); M.c += (k * .8)[:, None] * [.10, -.42, -.30]      # the outer corner lies in its own shade; the red corner is the one at the nose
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


def sailor(M, K):
    """what a deck does to a face: brown spots on the forehead; the bottoms of the squint lines pale, because he laughs and squints them shut and the sun never gets in; a pale band under the edge of
    the cap; the lower lip split down the middle"""
    import skin
    a = M.a; P = a['P']; S, g = K.S, K.g2; ax, y, z, sk = a['ax'], a['y'], a['z'], a['sk']; cap = S(1.5555, 1.5605, y + .0012 * K.noise3(P, .006, 21) - .05 * (ax - .02).clip(0)) * sk; M.c += cap[:, None] * [.10, .165, .23]
    C = []
    for b, L in ((36, .017), (25, .021), (15, .023), (4, .024), (-7, .023), (-18, .021), (-30, .017)):
        t = np.radians(b); p0 = np.array([.0482, 1.5030 + b * .00011]); u = np.array([np.cos(t), np.sin(t)]); v = np.array([-u[1], u[0]])
        for sg in (-1, 1): l = L * M.r.uniform(.8, 1.15); q = skin.curve(p0, p0 + u * l * .5 + v * l * .06 * np.sign(b + 1), p0 + u * l); q = np.stack([np.interp(np.linspace(0, 1, 120), np.linspace(0, 1, len(q)), q[:, k]) for k in (0, 1)], 1) * [sg, 1]; _, i = M.tree.query(q); C.append(np.c_[P[M.idx[i]], np.linspace(1, .1, 120)])
    C = np.concatenate(C); d, i = K.cKDTree(C[:, :3]).query(P, distance_upper_bound=.004); ok = np.isfinite(d); k = np.zeros(len(P)); k[ok] = np.exp(-(d[ok] * 1000 / .42) ** 2) * C[i[ok], 3]; M.c += (k * sk)[:, None] * [.075, .125, .16]; r = np.zeros(len(P)); r[ok] = np.exp(-((d[ok] * 1000 - 1.1) / .5) ** 2) * C[i[ok], 3]; M.c -= (r * sk)[:, None] * [.05, .07, .08]; M.H -= .10 * k
    low = a['lip'] * (1 - a['upper'].astype(float)); dn = (a['line'](a['x']) - y).clip(0, .02); q = a['x'] + .0011 * K.noise3(P * [0, 1, 0], .0016, 22) - .0016 + .10 * dn; cut = np.exp(-(q / (.00040 - .035 * dn).clip(.0001)) ** 2) * low * (1 - S(.0028, .0056, dn)) * S(.0004, .0014, dn) * (.5 + .8 * K.noise3(P, .0009, 23)).clip(0, 1); M.c += cut[:, None] * [-.20, -.40, -.36] + (np.exp(-(q / .0013) ** 2) * low * (1 - cut))[:, None] * [.05, .06, .07]; M.H -= .20 * cut
    M.c += (low * np.exp(-((a['edge'] - .0006) / .0009) ** 2))[:, None] * [.10, .16, .16]                              # and paler at its edge


def marks(M, K):
    """forty-two, twenty-five of them at sea. No moles (the one on the right cheek is Mateo's)"""
    import beards, company, nose
    M.c += np.array([.065, .095, .125]) * M.a['sk'][:, None]      # what weather and blush take off again: measured on forehead and cheek, he comes out as the sheet has him (157,112,79)
    K.age_lines(M, 1.05, brow=0., eyes=.70, mouth=.85, neck=1.0); company.creases(M, K, brow=[(1.5432, -.034, .010, .20, -.0014), (1.5440, .014, .036, .15, .0012), (1.5506, -.030, .039, .26, -.0020), (1.5588, -.036, -.006, .17, .0008), (1.5580, .004, .026, .14, -.0012)]);      # three across the forehead, none between the brows: he is no worrier
    K.weather(M, 1.05, 34, .40); living(M, K, .9, 1.35, 1.35, .35); sailor(M, K); lips_and_eyes(M, K, .52, .75, .55, .26); company.lips(M, K, SKIN, .34, -.12, .12, ragged=1.1, seed=42); nose.dark(M, K)
    beards.beard(M, K, BEARD, SKIN['tone'], long=.0021, n=21000, shade=.50, col=(.0085, .0060, .0048), white=(.36, .33, .29), seed=1451)
    beards.beard(M, K, dict(BEARD, part='lip', grey=0.), SKIN['tone'], long=.0060, n=5200, shade=.95, col=(.0085, .0060, .0048), seed=1452, wild=.10)      # under the moustache, so it stops in single hairs and not in an edge


def body(col, P, arm, el, wr, noise3, S):
    """a line at the collar and at the cuffs as if drawn: brown above and below, and olive skin between that the sun has not seen"""
    x, y, z = P.T; ax = np.abs(x); trunk = 1 - S(.25, .55, arm); wob = noise3(P, .02, 61) * .006 + noise3(P, .007, 62) * .002; line = el[1] + .315 - .048 * S(-.02, .07, z) + 1.3 * np.maximum(ax - .045, 0)      # the collar: high behind, down to the pit of the neck before, never out on the shoulders
    under = np.maximum(trunk * (1 - S(-.009, .007, y + wob - line)) * S(.10, .16, y), S(.25, .55, arm) * S(wr[1] + .018, wr[1] + .026, y + wob)); return col + under[:, None] * [.36, .50, .66]


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
SMILE = dict(mouthSmile=.60, mouthDimple=.15, cheekSquint=.40, eyeSquint=.30)      # a real one, eyes and all
LOOK = dict(sex='m', iris=[[.0150, .0080, .0042], [.0480, .0230, .0085]], tones=[.0040, .0028, .0022, .0115, .0075, .0055], white=[.205, .165, .128], lash=(.62, .42, .8), sharp=1)
HAIR = dict(style='square-crop', long=(19., 15., 12., 6.), stand=(.48, .46, .13), own=.18, uneven=2.0, ring=.9, coats=(.95, .92, .85), line=[[0, 46], [10, 46], [20, 46], [30, 46.5], [37, 48.5], [43, 53], [50, 58.5], [58, 66], [66, 78], [76, 92], [84, 97], [92, 94], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]], look=dict(root=[.0070, .0050, .0040], tip=[.0170, .0108, .0074], cord=[.046, .042, .037]), grey_ear=.16, beard=dict(style='black-bar-moustache', grey=0., past=.0325, full=1.0))
