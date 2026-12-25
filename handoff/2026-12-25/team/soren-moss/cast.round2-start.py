"""Soren Moss, 86, pathfinder of the Potter's House and a veesatan, between keeper and walker: "they". "Tall even stooped, long white hair, deeply lined
face, a bell rope over one shoulder, veesatan dress (between keeper and walker)" (cast.json); "Elder veesatan, their own hair and dress style, tends smoke
rites" (the fifteen). Grey eyes; a formal, slow voice."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# A long head gone narrow with age: hollow temples and cheeks under high wide bones, deep eyes under a full brow, a long hooked nose whose tip has come
# down, with the broad wings of the islanders on it (it was a thin blade before, and read as northern: Jessie, 24 Dec 2026, about another face, "looks like
# a white woman with brown skin lol"), a wide mouth that kept its lower lip, long ears. The two halves are not quite alike.
# (eye-corner1 is the outer corner of the eye, eye-corner2 the inner one.)
FACE = dict(eth={'caucasian': .42, 'african': .58}, sex=1., age=88, own={
    'head/head-oval': .22, 'head/head-age-incr': 1.3, 'head/head-scale-vert-incr': .15, 'head/head-fat-decr': .35, 'cheek/*cheek-bones-incr': .88, 'cheek/*cheek-volume-decr': .66, 'cheek/*cheek-inner-decr': .45, 'forehead/forehead-temple-decr': .45, 'forehead/forehead-scale-vert-incr': .12,
    'nose/nose-scale-vert-incr': .42, 'nose/nose-width3-incr': .50, 'nose/nose-flaring-incr': .36, 'nose/nose-nostrils-width-incr': .15, 'nose/nose-point-width-incr': .08, 'nose/nose-hump-incr': .34, 'nose/nose-greek-incr': .08, 'nose/nose-point-down': .42, 'nose/nose-scale-depth-decr': .08,
    'eyes/*eye-trans-in': .12, 'eyes/*eye-push1-in': .30, 'eyes/*eye-corner1-down': .35, 'eyes/*eye-eyefold-angle-down': .30, 'eyes/l-eye-eyefold-down': .34, 'eyes/r-eye-eyefold-down': .46, 'eyes/*eye-bag-incr': .85, 'eyes/*eye-scale-incr': .10, 'eyebrows/eyebrows-trans-forward': .42, 'eyebrows/eyebrows-angle-up': .18,
    'mouth/mouth-lowerlip-volume-incr': .26, 'mouth/mouth-scale-horiz-incr': .12, 'mouth/mouth-laugh-lines-in': .75, 'mouth/mouth-angles-up': .12, 'ears/*ear-scale-vert-incr': .35, 'ears/*ear-lobe-incr': .60, 'ears/*ear-wing-incr': .22, 'chin/chin-prominent-incr': .20, 'neck/neck-double-incr': .25})

# ---------- skin (../skin.py) ----------
# as brown as a life on the paths makes it, between Asha and Ralena; the deepest lines of anyone, and the brown patches that come after seventy
SKIN = dict(tone=(127, 84, 54), freckles=.10, brow=dict(thick=1.26, up=-.0013, arch=.0001, tilt=-.0014, n=920, full=.84, long=1.55), hair=[.300, .268, .222], root=[.200, .172, .136], lips=([.100, .040, .024], [.142, .058, .035]), red=.5, lids=1.35, under=.85)


def folds(M, K):
    """six long folds across the brow, temple to temple. A crease laid by nearest points steps where the forehead leans back, so these are measured along
    the skin instead: how far above or below its own line a point lies. Each is a wide soft hollow with a thin crease at the bottom, and the skin
    stands a little between them; deep in one place and shallow in another, never cut off"""
    a = M.a; x, y, N = a['x'], a['y'], a['N']; r = np.random.default_rng(86); on = np.where(a['sk'] & (y > 1.530) & (y < 1.585) & (a['z'] > .02))[0]; X, Y = x[on], y[on]
    lean = 1 / np.clip(N[on, 2] / np.hypot(N[on, 1], N[on, 2]), .35, 1); keep = a['clear'][on]
    for h, dip, d, L, off in ((1.5385, .0012, .42, .034, .004), (1.5440, .0016, .85, .043, -.003), (1.5497, .0015, 1., .047, .002), (1.5556, .0012, .95, .047, -.002), (1.5612, .0008, .80, .044, .004), (1.5664, .0004, .50, .037, -.004)):
        u = (X - off) / L; p = r.uniform(0, 6.28, 4); sway = .00055 * np.sin(u * 2.6 + p[0]) + .00028 * np.sin(u * 6.1 + p[1]); D = (Y - (h - dip * np.exp(-(X / .012) ** 2) - .0034 * np.abs(u) ** 2.6)) * lean * 1000 - sway * 1000
        k = d * (1 - K.S(.55, 1.08, np.abs(u))) * (.80 + .16 * np.sin(u * 4.3 + p[2]) + .10 * np.sin(u * 9.7 + p[3])) * keep; wide, thin = np.exp(-(D / 1.75) ** 2), np.exp(-((D + .15) / .55) ** 2); swell = np.exp(-((np.abs(D) - 3.2) / 1.7) ** 2)
        M.H[on] += k * (-.40 * wide - .18 * thin + .13 * swell); M.c[on] += (k * (.35 * wide + .55 * thin))[:, None] * [-.10, -.165, -.17]


def marks(M, K):
    a = M.a; r = M.r; cv = K.curve; ax, y, z = a['ax'], a['y'], a['z']; K.age_lines(M, 1.25, brow=.95, eyes=1.45, mouth=1.25, neck=1.3); K.weather(M, .90, 130, .14)
    for q in (M.C, M.d, M.w, M.k): del q[:8]                    # everyone's lines across the brow: these are their own, and a groove only shows where no other line lies nearer
    M.cut()
    folds(M, K)
    for sg in (-1, 1):
        M.line(cv((sg * .0112, 1.5165), (sg * .0132, 1.5235), (sg * .0118, 1.5310)), .26, .8, both=False)                                                     # between the brows
        for k in range(7): x0 = .0390 + k * .0040; M.line(cv((sg * (x0 + r.normal(0, .001)), 1.4880 - k * .0012), (sg * (x0 + .0022), 1.4760 - k * .001), (sg * (x0 + .0010), 1.4620), (sg * (x0 - .003), 1.4500)), .17 * r.uniform(.6, 1.15), 1.35, both=False, wob=.0010)      # hollows down the cheek
        for k in range(3): M.line(cv((sg * (.0085 + k * .0020), 1.5000 - k * .0034), (sg * (.0135 + k * .002), 1.4960 - k * .0040)), .08, .7, both=False)          # beside the bridge of the nose
        for k in range(3): M.line(cv((sg * (.0655 + k * .0018), 1.5010), (sg * (.0668 + k * .0014), 1.4900), (sg * (.0655 + k * .0012), 1.4780)), .12, 1.3, both=False)                                                                                       # before the ear
    M.cut()
    for sg in (-1, 1):                                          # from the outer corner to the temple, between the ones everyone has
        for x0, y0, x1, y1, d in ((.0500, 1.5095, .0655, 1.5195, .40), (.0510, 1.5050, .0690, 1.5085, .46), (.0510, 1.5005, .0690, 1.4985, .46), (.0500, 1.4960, .0665, 1.4895, .40), (.0475, 1.4915, .0620, 1.4800, .32)): M.line(cv((sg * x0, y0), (sg * (x0 + x1) / 2, (y0 + y1) / 2 + r.normal(0, .0006)), (sg * x1, y1)), d, .75, both=False, wob=.0005, fade=(.15, .5))
    M.cut(); face = K.S(-.02, .03, z) * a['sk'] * a['clear']; M.crepe(face * K.S(1.448, 1.462, y), .055, .0017, (.25, .97), 171); M.crepe(face, .045, .0012, (.9, .43), 173); M.crepe((K.g2(ax, y, .030, 1.5125, .016, .006) * face).clip(0, 1), .10, .0010, (1, .1), 175)
    M.spots(22, (K.g2(ax, y, .052, 1.520, .014, .026) + .8 * K.S(1.545, 1.56, y)) * a['clear'], size=(.0026, .0058), dark=.42)
    M.c[:, 0] = np.minimum(M.c[:, 0], M.c[:, 1] * 1.05) - .07 * K.g2(ax, y, .0190, 1.4650, .0045, .0075) * a['sk']      # the bottom of a fold is browner, not redder, beside the nose too
    M.H *= 1 - .80 * np.exp(-(((ax - .0520) / .0125) ** 2 + ((y - 1.4745) / .0165) ** 2) ** 2)      # and on the side of the cheek the folds are soft: where light only grazes the skin, steep ones glow red like a wound
    K.stubble(M, .75, col=(.36, .33, .28), long=.0026, dens=1.1); K.undercoat(M, .90, (.285, .240, .188))
    near = (1 - K.S(.0085, .011, a['dl'])) * a['sk']; wet = (1 - K.S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.165, .080, .056]) - np.log([.43, .165, .13])); inner = (1 - K.S(.0205, .0225, ax)) * near * (1 - K.S(.8, 2., a['out_e'])) * .7 * (1 - wet); M.c += inner[:, None] * (np.log([.215, .092, .068]) - np.log([.46, .15, .12]))      # the rims of the lids: brown like them, no glow


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
# the eyes: the grey that comes over brown with great age. Never blue or light grey: grey eyes are somebody else's in this story (cast.json); dark lashes, because pale ones lay over the iris like ice
LOOK = dict(sex='m', iris=[[.0170, .0102, .0062], [.0470, .0268, .0142]], tones=[.0120, .0076, .0052, .320, .286, .238])
HAIR = dict(style='loose-long', wave=1., rough=1.5, line=[[0, 39], [10, 37], [19, 32], [27, 28], [35, 28.5], [43, 34], [51, 47], [58, 60], [66, 74], [76, 93], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]],
            look=dict(root=[.095, .088, .077], tip=[.215, .203, .182], grey=.52, white=[.435, .419, .388], cord=[.150, .046, .022]))
