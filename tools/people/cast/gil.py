"""Gil, 36, woodcutter and fixer, from Castile; Mateo's partner in the wagon robbery. "Thick neck, broken nose, short beard going grey at the chin, axe
hands." "Low, amused, threatening only when he smiles." (cast.json)
Jessie, 25 Dec 2026: "Make Gil skinny from not eating but still stocky with a beer belly from over drinking". So the frame stays (wide shoulders, big wrists,
elbows and knees), what lay on it has gone from arms, legs, seat, chest, cheeks and temples, and the belly is high, round and hard (docs/research/DRINK-AND-HUNGER.md)."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then his own features ----------
# A wide square head on a neck as wide as it: a heavy straight brow, brown eyes set well apart and close under it, a big nose that was broken and grew
# together crooked, a wide mouth that rests a little up at the corners.
FACE = dict(eth={'caucasian': .80, 'african': .12, 'asian': .08}, sex=1., age=40, own={
    'head/head-square': .30, 'head/head-round': .06, 'head/head-fat-decr': .50, 'head/head-scale-horiz-incr': .30, 'head/head-scale-vert-decr': .15, 'cheek/*cheek-volume-decr': .62, 'cheek/*cheek-inner-decr': .35, 'cheek/*cheek-bones-incr': .55, 'forehead/forehead-temple-decr': .60, 'forehead/forehead-scale-vert-incr': .15,
    'eyebrows/eyebrows-trans-forward': .34, 'eyebrows/eyebrows-trans-down': .42, 'eyebrows/eyebrows-angle-down': .10, 'eyes/*eye-trans-out': .30, 'eyes/*eye-push1-in': .45, 'eyes/*eye-corner2-up': .30, 'eyes/*eye-eyefold-down': .30, 'eyes/*eye-bag-incr': .95, 'eyes/*eye-scale-decr': .10,
    'nose/nose-volume-incr': .45, 'nose/nose-scale-vert-decr': .10, 'nose/nose-scale-horiz-incr': .20, 'nose/nose-width1-incr': .45, 'nose/nose-width2-incr': .60, 'nose/nose-width3-incr': .35, 'nose/nose-point-width-incr': .50, 'nose/nose-hump-incr': .35, 'nose/nose-point-down': .22, 'nose/nose-flaring-incr': .15,
    'mouth/mouth-scale-horiz-incr': .32, 'mouth/mouth-lowerlip-volume-incr': .22, 'mouth/mouth-upperlip-volume-incr': .12, 'mouth/mouth-angles-up': .16, 'chin/chin-width-incr': .40, 'chin/chin-jaw-drop-decr': .12, 'chin/chin-prominent-incr': .12, 'ears/*ear-wing-incr': .25,
    'neck/measure-neck-circ-incr': .18})


def bend(P, head=None):
    """the nose as it healed: struck from his right, the bridge pushed over to his left with a knob of bone where it broke and a dent under it, the soft
    part below grown back toward the middle and a little past it. The middle of the face is found from the tip, so it holds on any size of head"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); P = P.copy(); x, y, z = P.T; f = (np.abs(x) < .02) & (np.arange(len(P)) < (head or len(P))) & np.isfinite(z); f = np.where(f)[0]; f = f[y[f] > np.nanmax(y[f]) - .20]; i = f[np.argmax(z[f])]; ty, tz = y[i], z[i]
    t = (y - ty) / .046; at = np.interp(t, [-.45, -.15, 0, .25, .45, .62, .80, 1.05, 1.35], [0, -.0012, -.0026, -.0006, .0032, .0053, .0040, .0012, 0]); w = (1 - S(.010, .031, np.abs(x))) * S(tz - .050, tz - .024, z); w[np.arange(len(P)) >= (head or len(P))] = 0
    knob = np.exp(-(((x - .0050) / .0050) ** 2 + ((t - .66) / .15) ** 2)); dent = np.exp(-(((x + .0065) / .0050) ** 2 + ((t - .60) / .20) ** 2)); bridge = np.exp(-(x / .0075) ** 2)
    P[:, 0] += w * (at + .0012 * knob + .0014 * dent); P[:, 2] += w * (.0013 * knob - .0012 * dent + bridge * (.0026 * np.exp(-((t - .66) / .15) ** 2) - .0008 * np.exp(-((t - .30) / .14) ** 2))); return P


def drink(P, W, O):
    """a big frame with little left on it, and a drinker's belly. O: the joints. Bone does not shrink: at shoulder, elbow, wrist, knee and ankle nothing changes, so the
    joints stand out; between them the flesh goes, most of it from upper arm, thigh and seat. The belly pushes the wall of the body out from inside: tight and round from
    under the breastbone, fullest just above the navel, hanging a little over the belt, and nothing of it at the back"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); P = P.copy(); ln = lambda js: W[:, js].sum(1)
    def limb(a, b, js, at, k, flat=0.):
        a, b = O[a], O[b]; d = b - a; L = np.linalg.norm(d); d = d / L; t = ((P - a) @ d) / L; c = a + d * (t * L)[:, None]; w = S(.30, .75, ln(js)) * np.interp(t, at, k); P[:] = P - (P - c) * w[:, None]
    for sh, el, wr, th, kn, an, f in ((3, 4, 19, 7, 8, 22, range(26, 41)), (5, 6, 21, 9, 10, 24, range(41, 56))):
        up = {3: [3, 18], 5: [5, 20]}[sh]; limb(sh, el, up + [el], [-.05, .10, .32, .55, .80, 1.], [0, .07, .16, .20, .09, 0]); limb(el, wr, [el, wr, *up, *f], [0, .18, .40, .75, .95], [0, .07, .08, .04, 0]); limb(th, kn, [th, kn], [-.02, .12, .45, .75, .95], [.03, .13, .20, .11, 0]); limb(kn, an, [kn, an], [.03, .22, .40, .75, .95], [0, .10, .13, .06, 0])
    y0, y1, yn = O[0][1], O[1][1], O[2][1]; trunk = 1 - S(.35, .80, ln([3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)])); trunk *= 1 - S(.45, .9, ln([7, 8, 9, 10, 22, 23, 24, 25])) * .6; x, y, z = P.T; hip, sho = O[7][1], O[3][1]; mid = np.median(z[(np.abs(y - (hip + .20)) < .03) & (trunk > .9)])
    chest = S(sho - .27, sho - .16, y) * (1 - S(sho - .02, sho + .05, y)) * trunk; P[:, 2] -= chest * np.clip(z - mid, 0, .2) * .13; P[:, 0] -= chest * x * .035 * (1 - S(.12, .19, np.abs(x)))                    # the breast lies flat on the ribs
    seat = S(hip - .13, hip - .03, y) * (1 - S(hip + .06, hip + .15, y)); P[:, 2] += seat * np.clip(mid - z, 0, .2) * .20 * np.maximum(trunk, S(.3, .8, ln([7, 9])))                                          # nothing left to sit on
    nk = S(sho + .03, sho + .07, y) * (1 - S(yn - .01, yn + .03, y)) * trunk; r = np.stack([x, 0 * x, z - np.median(z[nk > .5]) if (nk > .5).any() else 0 * x], 1); P -= r * (nk * .05)[:, None]
    dip = np.exp(-((np.abs(x) - .085) / .040) ** 2 - ((y - (sho + .030)) / .016) ** 2) * (z > mid) * trunk; P[:, 2] -= dip * .007                                                                           # the hollow above the collar bones
    x, y, z = P.T; c = hip + .165; u = np.where(y > c, (y - c) / .185, (y - c) / .150); pr = np.clip(1 - u * u, 0, 1) ** 1.25; th = np.arctan2(np.abs(x), z - (mid - .02)); a = np.clip(th / np.radians(98), 0, 1); ro = (1 - a * a) ** 1.6; out = np.stack([x, 0 * x, z - (mid - .02)], 1); out /= np.linalg.norm(out, axis=1, keepdims=True).clip(1e-6)
    P += out * (.082 * pr * ro * trunk)[:, None]; P[:, 1] -= .012 * pr * ro * trunk * S(.4, -.6, u); return P


def shape(P, W, O): return drink(bend(P, None), W, O)


# ---------- skin (../skin.py) ----------
# A southern Castilian of thirty-six years outdoors: lighter and redder than any of the Keilan, burnt red-brown on nose, cheeks and neck by sun and wine
SKIN = dict(tone=(172, 122, 90), freckles=.18, brow=dict(thick=1.35, up=-.0010, arch=-.0006, tilt=-.0004, n=980, full=.95, long=1.2), hair=[.030, .0175, .0110], root=[.0092, .0054, .0036], lips=([.225, .084, .060], [.300, .122, .088]), red=2.1, lids=1.5, spots=14, sun=.85)

# where his beard grows and how close: the same numbers for the painted hairs here and for the hairs themselves (../../hair/styles/forward-crop.py)
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4565, 1.4550, 1.4605, 1.4750, 1.4950, 1.5150, 1.5180], soft=(.0030, .0165), low=1.386, long=.0112, hairs=4100, grey=.80)
GREY_AT = [(0., 1.412, .0165, .0150, 1.), (.0235, 1.4275, .0065, .0085, .42), (.0520, 1.448, .0120, .0140, .10)]


def thick(x, y, z, b):
    """how close the beard stands at a point of the face (0..1)"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); ax = np.abs(x); s = np.interp(ax, [.020, .042], b['soft']); d = 1 - S(-s * .85, s * .25, y - np.interp(ax, b['x'], b['y'])); d = d * S(b['low'], b['low'] + .015, y) * S(-.035, -.012, z) * (1 - S(.0700, .0745, ax))
    return d * (1 - .55 * np.exp(-(((ax - .0180) / .0045) ** 2 + ((y - 1.4285) / .0040) ** 2))) * (1 - .40 * np.exp(-((ax / .0024) ** 2)) * S(1.4495, 1.452, y))


def beard(M, K, long=.0062, n=21000, shade=.78, col=(.024, .0145, .0095), white=(.30, .27, .23), seed=5, b=None, tone=None):
    """the short hairs nearest the skin, painted one by one the way each grows, dark and at the chin some grey, over the darker skin their roots make: where the
    beard thins out on cheek and neck these are all there is, so it never ends in an edge"""
    b = b or BEARD; a = M.a; r = np.random.default_rng(seed); W, m, P, N = a['S'], a['m'], a['P'], a['N']; dens = thick(a['x'], a['y'], a['z'], b) * (1 - K.S(.02, .30, a['lip'])) * a['sk']; g = np.zeros((W, W, 3)); g[m] = P; dv, du = np.gradient(g, axis=0), np.gradient(g, axis=1); no = np.zeros((W, W, 3)); no[m] = N; f = np.zeros((W, W)); f[m] = dens; ij = np.argwhere(m); under = (P[:, 1] > 1.4475) & (np.abs(P[:, 0]) < .034) & (P[:, 2] > .03)
    p = np.where(dens > .03, dens, 0) * (1 + .45 * K.noise3(P, .0045, 51)).clip(.2) * (1 + 1.2 * under) / np.maximum(a['ppm'], 1.5) ** 2; i = r.choice(len(P), n, p=p / p.sum()); at = ij[i] + r.random((n, 2)); x, y, z = P[i].T; sg = np.where(x < 0, -1., 1.); grey = r.random(n) < b['grey'] * sum(w * np.exp(-((np.abs(x) - u) / p_) ** 2 - ((y - v) / q) ** 2) for u, v, p_, q, w in GREY_AT)
    lip = (y > 1.4475) & (np.abs(x) < .034) & (z > .03); chin = np.exp(-(np.abs(x) / .026) ** 2) * (y < 1.436); low = 1 - K.S(1.392, 1.408, y); burn = K.S(1.456, 1.472, y) * (np.abs(x) > .05); v = np.where(lip[:, None], np.stack([sg * .95, 0 * x - .70, 0 * x + .10], 1), np.stack([sg * .10 - x * 2.5, 0 * x - 1, .20 + .55 * chin + .35 * low - .30 * burn], 1)) + r.normal(0, .20, (n, 3)); bend = r.normal(0, .5, n); L = long * r.uniform(.45, 1.15, n) * np.where(lip, .85, 1) * (.55 + .45 * dens[i]); dark = r.uniform(.45, 1., n); steps = 44; ink, pale = np.zeros((W, W)), np.zeros((W, W))
    far = np.sqrt(np.maximum((dv[m] ** 2).sum(1), (du[m] ** 2).sum(1))); fine = 1 - K.S(.00024, .00040, far); bare = 1 - K.S(.02, .30, a['lip'])
    for t in np.linspace(0, 1, steps):
        c = at.astype(int).clip(1, W - 2); ok = K.S(.02, .20, f[c[:, 0], c[:, 1]]); A, B, nn = dv[c[:, 0], c[:, 1]], du[c[:, 0], c[:, 1]], no[c[:, 0], c[:, 1]]; w = v + np.cross(nn, v) * (bend * (t - .5))[:, None]; w = w - nn * (w * nn).sum(1)[:, None]; w = w / (np.linalg.norm(w, axis=1)[:, None] + 1e-9) * (L / (steps - 1))[:, None]; aa, bb, ab, aw, bw = (A * A).sum(1), (B * B).sum(1), (A * B).sum(1), (A * w).sum(1), (B * w).sum(1); q = aa * bb - ab * ab; q = np.where(q > 1e-16, q, np.inf); s = np.stack([(bb * aw - ab * bw) / q, (aa * bw - ab * aw) / q], 1).clip(-3, 3); o = np.floor(at - .5).astype(int).clip(0, W - 2); u = at - .5 - o; k = dark * ok * (1 - .55 * t ** 2)
        for lay, who in ((ink, ~grey), (pale, grey)): [np.maximum.at(lay, (o[who, 0] + i0, o[who, 1] + j0), (k * (u[:, 0] if i0 else 1 - u[:, 0]) * (u[:, 1] if j0 else 1 - u[:, 1]))[who]) for i0 in (0, 1) for j0 in (0, 1)]
        at = (at + s * (ok > 0)[:, None]).clip(1, W - 2)
    M.c += (dens * shade * (1 + .7 * (1 - fine)))[:, None] * [-.62, -.60, -.56]; c = np.array(tone or SKIN['tone']) / 255.; c = ((c + .055) / 1.055) ** 2.4
    for lay, tone in ((ink, col), (pale, white)): k = (np.clip(K.GF(lay, .38)[m] * 1.45, 0, 1) * fine * bare)[:, None] * .92; M.c += np.log((c * (1 - k) + np.array(tone) * k) / c); M.H += .05 * k[:, 0]
    M.R += .10 * dens


def cuts(M, K):
    """what an axe and other men have left: a chip of wood across the left cheekbone, an old split over the right brow, and the break on the bridge of the nose"""
    all_ = 0
    for q, wide, pale, deep in (([(.0330, 1.4900), (.0400, 1.4835), (.0465, 1.4745)], .85, .34, .26), ([(-.0300, 1.5330), (-.0335, 1.5255), (-.0350, 1.5190)], .75, .30, .22), ([(-.0045, 1.4935), (.0010, 1.4915), (.0060, 1.4920)], .60, .22, .14)): K.scar(M, q, wide=wide, pale=pale, deep=deep); all_ = np.maximum(all_, M.scar)
    M.scar = all_


def threads(M, K):
    """what years of wine leave in a face: the skin of nose and cheeks stays flushed, and fine broken vessels show in it like threads"""
    a = M.a; x, y, z = np.abs(a['x']), a['y'], a['z']; nose = np.exp(-(x / .017) ** 2 - ((y - 1.4720) / .015) ** 2) * (z > .06); cheek = np.exp(-((x - .044) / .025) ** 2 - ((y - 1.4740) / .020) ** 2) * (z > .02); w = np.maximum(nose * .8, cheek * .50 * (.72 + .5 * K.S(-.3, .4, K.noise3(a['P'], .011, 83)))) * a['sk']; P = a['P']
    l = 0
    for size, seed in ((.0052, 81), (.0034, 82)): n = K.noise3(P, size, seed) + .35 * K.noise3(P, size * .4, seed + 9); l = np.maximum(l, np.exp(-(n / .055) ** 2) * K.S(-.05, .30, K.noise3(P, .0045, seed + 4)))
    M.c += w[:, None] * [.02, -.13, -.10] + (l * w)[:, None] * [-.03, -.32, -.27]; M.R -= .05 * nose


def full_lips(M, K):
    """the lips' own colour right into the corners, where the painter leaves two spots of bare skin between them"""
    a = M.a; c0, c1 = a['corners']; w = K.S(c0 - .0002, c0 + .0008, a['x']) * K.S(c1 + .0002, c1 - .0008, a['x']) * (1 - K.S(.0016, .0028, np.abs(a['y'] - a['line'](a['x'])))) * (a['z'] > .02) * a['sk'] * (1 - a['lip'])
    c = np.array(SKIN['tone']) / 255.; c = ((c + .055) / 1.055) ** 2.4; M.c += w[:, None] * np.log(np.array(SKIN['lips'][0]) * .62 / c)


def marks(M, K): K.age_lines(M, .62, brow=1.10, eyes=1.25, mouth=.85, neck=1.); K.weather(M, .95, 34, 1.15); cuts(M, K); threads(M, K); full_lips(M, K); beard(M, K)


def body(col, P, arm, el, wr, noise3, S):
    """an axeman's arms and chest: dark hair down the outside of the forearms and between the collarbones, two old cuts on the left forearm where a blade
    glanced off the wood, resin and bark dust that no washing takes out above the wrists"""
    x, y, z = P.T; ax = np.abs(x); up = (y - wr[1]) / (el[1] - wr[1]); fore = S(.75, .95, arm) * S(-.05, .10, up) * (1 - S(.95, 1.35, up)); out = np.clip((ax - abs(wr[0])) / .035 + .35 - z * 2., 0, 1); lay = noise3(P * [1, .16, 1], .0017, 61) * .6 + noise3(P * [1, .12, 1], .0010, 62) * .5
    hair = fore * (.35 + .65 * out) * S(-.05, .55, lay + .15); top = el[1] + .205; chest = np.exp(-(ax / .062) ** 2 - ((y - top) / .070) ** 2) * (z > .02) * (1 - S(.2, .5, arm)); hair = np.maximum(hair, chest * S(-.10, .50, noise3(P * [.5, .5, 1], .0022, 63) + .10)); col = col + hair[:, None] * [-.42, -.46, -.46]
    for a, b, c in ((.62, .47, .010), (.34, .27, -.004)):         # the two cuts: across the outside of the left forearm, healed pale and a little shiny
        t = np.clip((z - c + .022) / .040, 0, 1); d = np.abs(y - (wr[1] + (el[1] - wr[1]) * (a + (b - a) * t)) + noise3(P, .008, 64) * .0012) / .0011; k = np.exp(-d ** 2) * S(0, .15, t) * S(0, .2, 1 - t) * (x > 0) * (arm > .8) * (ax > abs(wr[0]) - .01); col = col + k[:, None] * [.20, .30, .32]
    grime = fore * (1 - S(.10, .60, up)) * S(.05, .55, noise3(P, .006, 65) * .6 + noise3(P, .0018, 66) * .6 + .12); return col + grime[:, None] * [-.30, -.36, -.44]


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
# "the eyes do not join the smile" (Jessie's card: threatening only when he smiles): the mouth goes wide and up on one side sooner than the other, cheeks and lids stay where they are
SMILE = dict(mouthSmile=.92, mouthDimple=.35, mouthStretch=.18, cheekSquint=.04)
LOOK = dict(sex='m', iris=[[.0190, .0100, .0052], [.0560, .0250, .0100]], tones=[.0085, .0060, .0048, .0270, .0165, .0110])
HAIR = dict(style='forward-crop', line=[[0, 45], [10, 44.5], [20, 42.5], [30, 42], [40, 48], [49, 58], [58, 66], [66, 77], [76, 94], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]], beard=BEARD)
