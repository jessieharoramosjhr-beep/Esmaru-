"""Ralena (Mira Vale in the cast), 50, keeper of names, Lisuna's mother. "Old, tall, white hair slicked back into one long braid with a woven band, ink
sash clasp, Castilian-cut sleeves on island dress" (game/story/cast.json; Jessie, 24 Dec 2026)."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# Keeper of names, 50: Jessie's board: long oval face, high broad cheekbones, straight nose with a soft tip, heavy straight brows,
# deep-set eyes, full lower lip, firm chin. Thirty years on: hollower cheeks, heavier lids, lines from nose to mouth. Her daughter's
# face first: broad cheeks, a soft nose with real width at the wings, full lips.
# Jessie, 24 Dec 2026: "Ralena is supposed to be old": the shape is that of a woman of seventy, with her daughter's bones under it.
# Keilan by her features, not only by her skin (docs/research/PEOPLE-LOOK.md): a nose with broad, rounded wings and a full tip that has come down with
# the years, fuller lips, wide high cheekbones, almond eyes under heavy lids. Bones and nose are the same in ralena-young.py: change both together.
FACE = dict(eth={'caucasian': .42, 'african': .58}, sex=.04, age=70, of=.60, own={
    'head/head-oval': .20, 'cheek/*cheek-bones-incr': .75, 'cheek/*cheek-volume-decr': .10, 'cheek/*cheek-inner-decr': .10, 'chin/chin-prominent-incr': .10, 'chin/chin-height-incr': .06, 'chin/chin-width-decr': .10,
    'eyes/*eye-eyefold-down': .60, 'eyes/*eye-bag-incr': .40, 'eyes/*eye-scale-incr': .12, 'eyes/*eye-corner1-down': .12, 'mouth/mouth-laugh-lines-in': .55, 'mouth/mouth-upperlip-volume-incr': .22, 'mouth/mouth-upperlip-height-incr': .06, 'mouth/mouth-lowerlip-volume-incr': .32, 'mouth/mouth-lowerlip-height-incr': .04, 'mouth/mouth-angles-up': .22, 'mouth/mouth-scale-horiz-incr': .08,
    'nose/nose-scale-vert-incr': .08, 'nose/nose-width3-incr': .46, 'nose/nose-width2-incr': .18, 'nose/nose-flaring-incr': .10, 'nose/nose-point-width-incr': .34, 'nose/nose-hump-incr': .06, 'nose/nose-point-down': .20})

# ---------- skin (../skin.py) ----------
# Jessie: "Ralena is supposed to be old, give her white hair": a life outdoors, as brown as her daughter, deep lines, sun spots. Her brows
# went grey later than her hair, as brows do: still heavy, low and straight, dark at the root with grey hairs lying over it, so they frame her eyes
SKIN = dict(tone=(137, 93, 62), freckles=.12, brow=dict(thick=1.08, up=-.0011, arch=.0, tilt=-.0004, n=760, full=.78, long=1.05), hair=[.045, .036, .028], root=[.150, .118, .088], age=1.0, sun=.8, spots=130, lips=([.122, .046, .023], [.172, .069, .034]), red=.4, lids=1.5, under=.55)


def brow_folds(M, K):
    """four long soft folds across the forehead. Pressed in by nearest points a line breaks into dashes where the forehead leans back, so each is measured
    along the skin: how far above or below its own line a point lies"""
    a = M.a; x, y, N = a['x'], a['y'], a['N']; r = np.random.default_rng(50); on = np.where(a['sk'] & (y > 1.532) & (y < 1.580) & (a['z'] > .02))[0]; X, Y = x[on], y[on]; lean = 1 / np.clip(N[on, 2] / np.hypot(N[on, 1], N[on, 2]), .35, 1)
    for h, d, L, off in ((1.5405, .60, .030, .003), (1.5465, 1.15, .039, -.002), (1.5525, 1.25, .041, .002), (1.5585, .95, .037, -.003), (1.5640, .50, .028, .003)):
        u = (X - off) / L; p = r.uniform(0, 6.28, 4); D = (Y - (h - .0013 * np.exp(-(X / .012) ** 2) - .0030 * np.abs(u) ** 2.4)) * lean * 1000 - .55 * np.sin(u * 2.7 + p[0]) - .26 * np.sin(u * 6.3 + p[1])
        k = d * (1 - K.S(.50, 1.08, np.abs(u))) * (.80 + .16 * np.sin(u * 4.1 + p[2]) + .10 * np.sin(u * 9.3 + p[3])) * a['clear'][on]; wide, thin = np.exp(-(D / 1.6) ** 2), np.exp(-((D + .15) / .5) ** 2)
        M.H[on] += k * (-.30 * wide - .15 * thin + .10 * np.exp(-((np.abs(D) - 3.0) / 1.6) ** 2)); M.c[on] += (k * (.32 * wide + .50 * thin))[:, None] * [-.10, -.16, -.16]


def fold(M, K, q, deep, W, both, fade):
    """a wide soft fold. M.cut presses a line in no farther than 6 mm to each side: anything wider than 1.4 ends there in a step, which the light drew as a thin
    hooked scratch beside the mouth. This one runs out to nothing by itself"""
    a = M.a; P = a['P']; on = np.where(a['sk'])[0]
    for sg in ((1, -1) if both else (1,)):
        X = P[M.idx[M.tree.query(q * [sg, 1])[1]]]; t = np.linspace(0, 1, len(X)); f = K.S(0, fade[0], t) * K.S(0, fade[1], 1 - t); D, i = K.cKDTree(X).query(P[on], distance_upper_bound=.018); ok = np.isfinite(D); j, D, k = on[ok], D[ok] * 1000, deep * f[i[ok]] * (1 - a['lip'][on[ok]])
        g = np.exp(-(D / W) ** 2); M.H[j] += k * (.30 * np.exp(-((D - 2.0 * W) / (1.1 * W)) ** 2) - g); M.c[j] += (k * g)[:, None] * [-.10, -.14, -.14]


def marks(M, K):
    a = M.a; line = M.line; ax, y = a['ax'], a['y']
    # everyone's lines (K.age_lines), softer: brown in the fold and not red, wide and shallow beside the mouth and down the cheek; the brow has its own
    def soft(q, deep, wide=.8, both=True, wob=.0004, red=1., fade=(.18, .25)):
        if wob == .0007 or wide == .42: return
        k, w = (.55, 1.8) if wob == .0010 else (.70, 1.7) if wide >= 1. or not both and wide == .8 else (.9, 1.1)
        if wide * w < 1.4: line(q, deep * k, wide * w, both, wob, red * .3, fade)
        else: fold(M, K, q, deep * k, wide * w, both, fade)
    M.line = soft; K.age_lines(M, 1.02, brow=.85, eyes=1.12, mouth=1.02, neck=1.6); M.line = line; brow_folds(M, K)
    face = K.S(-.02, .03, a['z']) * a['sk'] * a['clear']; M.crepe((K.g2(ax, y, .044, 1.466, .022, .030) * face).clip(0, 1), .050, .0015, (.30, .95), 101); M.crepe((K.g2(ax, y, .046, 1.462, .021, .028) * face).clip(0, 1), .035, .0013, (.86, -.5), 102)      # thin dry skin over the cheeks, creased both ways
    M.crepe((K.g2(ax, y, .009, 1.4535, .011, .0035) * face * (1 - a['lip'])).clip(0, 1), .035, .0011, (0, 1), 103)      # and over the upper lip, too fine to be single lines
    K.weather(M, .85, 130, .16)
    # the wet edge of the lids: brown rose, no pale salmon line under a brown eye. The inside of the lips dark and dull right into the corners
    near = (1 - K.S(.0085, .011, a['dl'])) * a['sk']; wet = (1 - K.S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.165, .074, .052]) - np.log([.43, .165, .13]))
    car = (1 - K.S(.0205, .0225, ax)) * near * (1 - K.S(.8, 2., a['out_e'])); M.c += car[:, None] * .7 * (np.log([.270, .100, .075]) - np.log([.46, .15, .12]))      # and the inner corner
    q = K.S(.0165, .0185, ax) * (1 - K.S(.0285, .0300, ax)) * (1 - K.S(.0020, .0034, np.abs(y - 1.4400))) * (1 - K.S(.34, .46, a['ao'])); M.c += q[:, None] * [-.65, -.52, -.52]; M.R += .30 * q


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
# the hair white as Jessie wants it: iron grey at the root, silver along its length, nothing blond in it
LOOK = dict(sex='f', iris=[[.0175, .0092, .0050], [.0520, .0225, .0088]], tones=[.024, .019, .015, .128, .107, .084])
HAIR = dict(style='slick-braid', line='F', look=dict(root=[.080, .078, .074], tip=[.235, .231, .223], grey=.48, white=[.415, .411, .402], cord=[.105, .062, .036]))
