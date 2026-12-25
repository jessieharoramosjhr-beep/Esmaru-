"""Oswin Reed, 47, the ferryman, Dara's brother, Oren's partner (game/story/cast.json: "Ferryman. Grave says 47. Brought the last ferry home; the ledger
says it came back empty. Thrown in the water."). Lisuna was nine when she put a stone on his grave. He is one of the Pale now: Oren keeps him in the goat
fold and feeds him (source/main/055zzzc). The Reference Art Brief on the Pale: "Chalk pale skin, ribs showing, dirt up the shins. Unsettlingly human, not
a zombie or a monster." His hands still tie the ferry knot; he still knows Oren."""

import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# His sister's bones (dara-wren.py), a man's and fifteen years older: the same long narrow face, hollow under high cheekbones, the long nose with its bump,
# the straight thin mouth. His own: a heavier brow and jaw, a longer chin, ears that stand off, one side of the nose broken once by a boom. And hunger.
FACE = dict(eth={'caucasian': .41, 'african': .59}, sex=.96, age=48, own={
    'head/head-rectangular': .26, 'head/head-diamond': .26, 'head/head-fat-decr': .62, 'cheek/*cheek-volume-decr': .72, 'cheek/*cheek-bones-incr': .62, 'cheek/*cheek-inner-decr': .45, 'nose/nose-scale-vert-incr': .24, 'nose/nose-hump-incr': .30, 'nose/nose-width2-incr': .06, 'nose/nose-volume-incr': .10,
    'mouth/mouth-scale-horiz-incr': .16, 'mouth/mouth-laugh-lines-in': .22, 'eyes/*eye-height2-decr': .04, 'eyes/*eye-eyefold-down': .14, 'eyes/*eye-corner2-down': .24, 'eyebrows/eyebrows-trans-forward': .22, 'chin/chin-prominent-incr': .20, 'chin/chin-bones-incr': .22, 'chin/chin-height-incr': .14, 'ears/*ear-wing-incr': .16, 'neck/measure-neck-circ-decr': .10})

# ---------- skin (../skin.py) ----------
# What the game's own turning does (turnedDNA, 011): 28 % of his brown (his sister's, 115,74,47), 72 % chalk, and a little greyer than Aulinai, because he
# has been Pale for years. The sea and the sun are gone out of it; the lines they made have stayed.
SKIN = dict(tone=(185, 173, 164), ref=.16, freckles=.10, brow=dict(thick=1.05, up=-.0006, arch=.0001, tilt=-.0006, n=760, full=.80, long=1.10), hair=[.021, .0165, .0140], root=[.0090, .0074, .0064], under=1.5, lips=([.190, .146, .146], [.245, .196, .192]), red=0., lids=.35, pores=.95, sun=.06, age=.8, dust=.75, wrap=(98, 62, 40))
EARTH = np.array([.118, .096, .076])           # wet earth of the fold, more grey than red: red would read as blood


def short_beard(M, K, long, n, col, shade, seed=3):
    """a beard nobody has cut or combed for weeks, thin with hunger: short hairs painted one by one, lying the way they grow and were wet (after toma-fen.py),
    over the grey their roots make; sparse on the cheek, thicker on chin and lip"""
    a = M.a; r = np.random.default_rng(seed); W, m, P, N = a['S'], a['m'], a['P'], a['N']; dens = K.beard_mask(a) * (1 - K.S(.02, .30, a['lip'])) * (.62 + .38 * np.exp(-(a['x'] / .034) ** 2)) * (1 + .9 * K.noise3(P, .007, 50)).clip(.25, 1.2); dens = dens.clip(0, 1); g = np.zeros((W, W, 3)); g[m] = P; dv, du = np.gradient(g, axis=0), np.gradient(g, axis=1); no = np.zeros((W, W, 3)); no[m] = N; f = np.zeros((W, W)); f[m] = dens; ink = np.zeros((W, W)); ij = np.argwhere(m)
    under = (P[:, 1] > 1.4475) & (np.abs(P[:, 0]) < .034) & (P[:, 2] > .03); p = np.where(dens > .05, dens, 0) * (1 + .45 * K.noise3(P, .0045, 51)).clip(.2) * (1 + 1.2 * under) / np.maximum(a['ppm'], 1.5) ** 2; i = r.choice(len(P), n, p=p / p.sum()); at = ij[i] + r.random((n, 2)); x, y, z = P[i].T; sg = np.where(x < 0, -1., 1.); lip = (y > 1.4475) & (np.abs(x) < .034) & (z > .03); chin = np.exp(-(np.abs(x) / .026) ** 2) * (y < 1.436)
    v = np.where(lip[:, None], np.stack([sg * .75, 0 * x - .80, 0 * x + .10], 1), np.stack([sg * .10 - x * 2.5, 0 * x - 1, .20 + .50 * chin], 1)) + r.normal(0, .16, (n, 3)); bend = r.normal(0, .5, n); L = long * r.uniform(.45, 1.15, n) * np.where(lip, .85, 1) * (.55 + .45 * dens[i]); dark = r.uniform(.45, 1., n); steps = 44; far = np.sqrt(np.maximum((dv[m] ** 2).sum(1), (du[m] ** 2).sum(1))); fine = 1 - K.S(.00024, .00040, far); bare = 1 - K.S(.02, .30, a['lip'])
    for t in np.linspace(0, 1, steps):
        c = at.astype(int).clip(1, W - 2); ok = K.S(.02, .20, f[c[:, 0], c[:, 1]]); A, B, nn = dv[c[:, 0], c[:, 1]], du[c[:, 0], c[:, 1]], no[c[:, 0], c[:, 1]]; w = v + np.cross(nn, v) * (bend * (t - .5))[:, None]; w = w - nn * (w * nn).sum(1)[:, None]; w = w / (np.linalg.norm(w, axis=1)[:, None] + 1e-9) * (L / (steps - 1))[:, None]; aa, bb, ab, aw, bw = (A * A).sum(1), (B * B).sum(1), (A * B).sum(1), (A * w).sum(1), (B * w).sum(1); q = aa * bb - ab * ab; q = np.where(q > 1e-16, q, np.inf); s = np.stack([(bb * aw - ab * bw) / q, (aa * bw - ab * aw) / q], 1).clip(-3, 3)
        o = np.floor(at - .5).astype(int).clip(0, W - 2); u = at - .5 - o; k = dark * ok * (1 - .55 * t ** 2); [np.maximum.at(ink, (o[:, 0] + i0, o[:, 1] + j0), k * (u[:, 0] if i0 else 1 - u[:, 0]) * (u[:, 1] if j0 else 1 - u[:, 1])) for i0 in (0, 1) for j0 in (0, 1)]; at = (at + s * (ok > 0)[:, None]).clip(1, W - 2)
    k = np.clip(K.GF(ink, .38)[m] * 1.45, 0, 1) * fine * bare; M.c += (dens * shade * (1 + .7 * (1 - fine)))[:, None] * [-.62, -.60, -.58]; c = K.lin(np.array(SKIN['tone']) / 255.); k = k[:, None] * .92; M.c += np.log((c * (1 - k) + np.array(col) * k) / c); M.H += .05 * k[:, 0]; M.R += .08 * dens


def marks(M, K):
    a, S, g2 = M.a, K.S, K.g2; x, y, z, ax, sk, P = a['x'], a['y'], a['z'], a['ax'], a['sk'], a['P']; skin = sk * (1 - a['lip']); front = S(-.03, .02, z); n3 = K.noise3
    K.age_lines(M, .60, brow=.72, eyes=1.35, mouth=.80, neck=1.0); K.weather(M, .10); M.spots(26, (g2(ax, y, .045, 1.490, .020, .022) + .5 * S(1.536, 1.55, y)) * a['clear'] * S(-.03, .02, z), size=(.0008, .0020), dark=.40)
    grey = M.c.mean(1); M.c = grey[:, None] + (M.c - grey[:, None]) * .60                                  # his lines and spots are grey, not red
    # thin skin over bone, and no blood under it (as aulinai.py), deeper: he is older and has been hungry longer
    soft = 1 + .30 * n3(P, .009, 41) + .15 * n3(P, .003, 42); under = g2(ax, y, .0300, 1.4920, .0165, .0070) + .9 * g2(ax, y, .0185, 1.5000, .0050, .0085) + .65 * g2(ax, y, .0330, 1.5155, .0170, .0052) + .5 * g2(ax, y, .0470, 1.5010, .0060, .0090)
    hollow = 1.05 * g2(ax, y, .0470, 1.4530, .0130, .0170) + .95 * g2(ax, y, .0600, 1.5240, .0110, .0180) + .35 * g2(ax, y, .0170, 1.4720, .0045, .0090) + .25 * g2(ax, y, .0, 1.4240, .0130, .0035)
    M.c += ((under.clip(0, 1.15) * soft) * skin * front)[:, None] * [-.44, -.50, -.36] + ((hollow * soft) * skin)[:, None] * [-.26, -.26, -.19]
    ear = S(.066, .078, ax) * np.exp(-((y - 1.497) / .030) ** 4) * sk; wing = g2(ax, y, .0145, 1.4680, .0040, .0050) * S(.055, .065, z); M.c += ((.9 * ear + .8 * wing) * skin)[:, None] * [-.22, -.19, -.13]
    v = lambda size, seed, thin: np.clip(1 - np.abs(n3(P * [1, .55, 1], size, seed) + .25 * n3(P, size * .3, seed + 1)) * thin, 0, 1) ** 1.4
    M.c += ((1.1 * v(.020, 34, 6.5) * g2(ax, y, .0600, 1.5270, .0120, .0200) + .9 * v(.024, 36, 8.) * (1 - S(1.385, 1.402, y)) * S(.012, .030, ax) + .35 * v(.014, 38, 6.) * under.clip(0, 1)) * skin)[:, None] * [-.27, -.11, -.09]
    near = (1 - S(.0085, .011, a['dl'])) * sk; wet = (1 - S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.270, .180, .168]) - np.log([.43, .165, .13])); inner = (1 - S(.0205, .0225, ax)) * near * (1 - S(.8, 2., a['out_e'])) * .7 * (1 - wet); M.c += inner[:, None] * (np.log([.30, .18, .167]) - np.log([.46, .15, .12]))      # the rims of the lids: no red in them
    M.R += (.075 * S(1.522, 1.540, y) + .055 * g2(ax, y, .034, 1.482, .022, .020) + .05) * skin
    dry = n3(P * [1, .35, 1], .0016, 51); crack = np.clip(1 - np.abs(n3(P * [1, .22, 1], .0024, 52)) * 7, 0, 1) ** 1.5 * a['lip'] * S(.12, .4, a['t']); M.R += a['lip'] * .17; M.H -= .045 * crack; M.c += (crack * .8)[:, None] * [-.34, -.40, -.36] + (np.clip(dry - .25, 0, 1) * a['lip'] * S(.25, .6, a['t']))[:, None] * [.22, .28, .26]
    q = (1 - a['lip']) * S(.0172, .0185, ax) * (1 - S(.0262, .0274, ax)) * (1 - S(.0014, .0026, np.abs(y - 1.4400))) * (1 - S(.34, .46, a['ao'])); M.c += q[:, None] * (np.log([.090, .058, .054]) - np.log(K.lin(np.array(SKIN['tone']) / 255.)))       # the inside of the lips, right into the corners
    # earth, where he has lain on it and wiped his face with his arm: one cheek, the chin, the brow; nothing dark at the mouth
    dirt = (.55 * g2(x, y, .046, 1.468, .020, .024) + .40 * g2(x, y, -.040, 1.545, .026, .012) + .30 * g2(x, y, -.056, 1.440, .016, .020) + .30 * (1 - S(1.385, 1.405, y))) * np.clip(.35 + 1.5 * n3(P * [1, .6, 1], .010, 71) + .6 * n3(P, .0022, 72), 0, 1) * skin * a['clear']
    c0 = np.log(K.lin(np.array(SKIN['tone']) / 255.)); M.c += np.log(np.exp(c0) * (1 - .42 * dirt[:, None]) + EARTH * .42 * dirt[:, None]) - c0; M.R += .10 * dirt
    short_beard(M, K, .0062, 11500, (.026, .0215, .0190), .42); K.scar(M, [(.0050, 1.4960), (.0010, 1.4925), (-.0050, 1.4905)], wide=.9, pale=.12, deep=.07)      # the boom of the ferry, across the bridge of the nose


def shape(P, W, O):
    """hunger, on the body the game gives him: the belly gone in under the ribs, the waist narrow, the flesh off arms, chest and legs. The hips, where the
    clothes are cut to the game's body, and the ends of the limbs stay as they are"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); P = P.copy(); x, y, z = P.T; arm = W[:, [3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)]].sum(1); a = S(.25, .75, arm); t = 1 - a; sg = np.sign(x)
    x1 = x * (1 - t * .125 * S(.985, 1.06, y) * (1 - S(1.15, 1.30, y))); z1 = z * (1 - t * np.where(z > 0, .30 * S(.985, 1.05, y) * (1 - S(1.13, 1.235, y)) + .085 * S(1.15, 1.23, y) * (1 - S(1.32, 1.375, y)), .06 * S(1.0, 1.1, y) * (1 - S(1.30, 1.37, y))))
    k = 1 - a * .18 * S(.915, .975, y) * (1 - S(1.345, 1.41, y)); ox = sg * abs(O[3][0]); x1, z1 = ox + (x1 - ox) * k, z1 * k; k = 1 - t * .13 * S(.075, .17, y) * (1 - S(.70, .84, y)); ox = sg * abs(O[7][0]); x1, z1 = np.where(y < .86, ox + (x1 - ox) * k, x1), np.where(y < .86, z1 * k, z1)
    return np.stack([x1, y, z1], 1)


def body(col, P, arm, el, wr, noise3, S):
    """ribs, collarbones and spine under thin skin, veins, and the earth of the fold on shins and forearms. Heights are his own (people2/oswin-reed.json): the
    pit of the throat at 1.405, the end of the breastbone at 1.215, the lowest rib at the side at 1.055"""
    x, y, z = P.T; ax = np.abs(x); trunk = 1 - S(.25, .55, arm); g = lambda u, c, r: np.exp(-((u - c) / r) ** 2); ang = np.degrees(np.arctan2(ax, z + .01)); wob = noise3(P, .035, 61) * .0035 + noise3(P, .012, 62) * .0010
    # a rib leaves the breastbone, falls a little to the side of the chest and climbs round to the spine
    line = np.interp(ang, [0, 18, 38, 62, 90, 125, 160, 180], [.010, .004, -.012, -.026, -.020, .018, .058, .068]); r = (y - line + wob) / .0255; f = r - np.floor(r); own = 1 - .45 * np.random.default_rng(4).random(64)[np.floor(r - .35).astype(int) % 64]; way = lambda c, w: np.exp(-(np.minimum(np.abs(f - c), 1 - np.abs(f - c)) / w) ** 2); gap = way(.06, .19) * own; bone = way(.60, .17) * own      # lit from above: the shade lies under each rib
    arch = np.interp(ax, [0, .02, .05, .09, .13, .20], [1.222, 1.205, 1.150, 1.095, 1.060, 1.050]); ribbed = S(-.012, .016, y - np.where(ang < 95, arch, 1.075) + wob) * (1 - S(1.330, 1.385, y)) * trunk
    show = ribbed * (.75 + .9 * noise3(P, .055, 68)).clip(.25, 1.15) * np.where(ang < 95, .22 + .78 * np.maximum(1 - S(1.200, 1.260, y), S(38, 62, ang)) - .22 * g(ax, .085, .040) * g(y, 1.285, .035), .62 * (1 - .75 * g(ax, .075, .045) * S(1.22, 1.28, y))) * (1 - .8 * g(ax, 0, .013) * (ang > 90)) * S(.010, .026, ax + (ang > 90))
    dark = .34 * gap * show; light = .13 * bone * show
    dark += .20 * S(.046, .004, arch - y) * S(-.012, .010, arch - y) * (ang < 80) * trunk * (1 - S(.12, .16, ax))                # the belly falls in under the ribs
    dark += .13 * g(ax + wob, 0, .010) * S(1.215, 1.235, y) * (1 - S(1.37, 1.39, y)) * (ang < 60) * trunk + .07 * g(ax + wob, 0, .008) * S(1.02, 1.05, y) * (1 - S(1.18, 1.21, y)) * (ang < 60) * trunk
    cl = np.interp(ax, [.012, .05, .10, .16], [1.396, 1.403, 1.411, 1.417]); on = S(.008, .022, ax) * (1 - S(.140, .165, ax)) * (z > -.012) * (1 - S(.6, .9, arm)); dark += (.36 * g(y, cl + .020, .010) + .24 * g(y, cl - .014, .008)) * on; light += .09 * g(y, cl, .0055) * on      # the collarbones, the hollow behind and under them
    dark += .34 * g(ax, 0, .011) * g(y, 1.400, .010) * (z > 0)
    back = (ang > 120) * trunk; kn = .5 + .5 * np.cos(2 * np.pi * (y + .003) / .031); dark += .26 * (g(ax, .019, .009) + g(ax, 0, .010) * (1 - kn) ** 1.5 * .9) * back * S(.99, 1.03, y) * (1 - S(1.39, 1.42, y)); light += .10 * g(ax, 0, .007) * kn * back * (y > 1.0)      # the spine, knob by knob
    e = np.interp(y, [1.18, 1.24, 1.36], [.070, .058, .078]); dark += .24 * g(ax, e, .009) * S(1.185, 1.215, y) * (1 - S(1.335, 1.365, y)) * back                      # the inner edge of the shoulder blades
    col = col + (light - dark)[:, None] * [.95, 1., .86]
    v = np.clip(1 - np.abs(noise3(P * [1, .45, 1], .034, 63) + .2 * noise3(P, .010, 64)) * 9, 0, 1) ** 1.4; where = (.8 * g(y, 1.335, .050) * (ang < 80) + .5 * g(y, 1.10, .06) * (ang < 80)) * trunk + S(.6, .9, arm) * .9 + .5 * (y < .85); col = col + (v * where)[:, None] * [-.150, -.055, -.045]
    # earth: thick at the feet and up the shins, thinning in streaks to the knee; on the knees he kneels on; hands and forearms from the ground of the fold
    n = noise3(P * [1, .35, 1], .012, 65) * .6 + noise3(P, .0035, 66) * .4; up = 1 - S(.12, .56, y + n * .20); leg = up * (.35 + .75 * np.clip(.45 + n * 1.3, 0, 1)); knee = g(y, .52, .045) * (z > 0) * np.clip(.35 + n * 1.5, 0, 1) * .75
    reach = np.clip((el[1] - y) / (el[1] - wr[1]), 0, 1.4); hand = S(.5, .8, arm) * S(.15, 1.0, reach + n * .35) * np.clip(.62 + n * .7, 0, 1); smear = np.clip(noise3(P * [1, .5, 1], .030, 67) - .28, 0, 1) * 1.1 * trunk * (y > 1.0)
    k = np.clip(np.maximum.reduce([leg * 1.05 * (y < .7), knee, hand * .85, smear * .65]), 0, .88)[:, None]
    return np.log(np.exp(col) * (1 - k) + EARTH * k)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
# the Pale's own eyes, as the game gives them (the last of EYE_COLS): the colour gone, a thin grey ring left of it round the pupil's edge
LOOK = dict(sex='m', iris=[[.110, .106, .102], [.420, .405, .390]], tones=[.0085, .0072, .0064, .0190, .0155, .0135])
HAIR = dict(style='drowned', line='M')
