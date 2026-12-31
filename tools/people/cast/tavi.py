"""Tavi Moss, 21, Keilan, the younger of the two sisters on the boat (docs/THE-SISTERS.md, docs/research/two-sisters.md; Hesa is the elder): granddaughter of
Soren Moss, cousin of Tobin Moss. Taken at seven, fourteen years a servant in Castilian houses, and now brought home on the men's ship. The art brief: "Hesa and
Tavi look like sisters". Slighter than her sister. Deep brown, a full round face with strong cheekbones, a broad low brow, thick dark brows that nearly meet, dark
long-lashed eyes, a straight broad-winged nose, a full mouth; black hair in a low bun tied with a strip of linen, bound by hands that had other work to do. Quick, and
more open than Hesa. Jessie, 25 Dec 2026: new people, and only "the features and stuff like that" of the old ones; and the same evening "Switch their models":
this face, skin and hair were first made as Hesa's, and changed places with hers. Her height and body, shape() below, stayed her own."""
import numpy as np

# ---------- the shape of the face (../faces.py) ----------
# Her sister's lids, nose root, ears and corners of the mouth (cast/hesa.py keeps the same values for those); the rest is her own: where Hesa is long and
# narrow, she is broad and round. (eye-corner1 is the outer corner of the eye, eye-corner2 the inner one.)
FACE = dict(eth={'caucasian': .43, 'african': .57}, sex=.0, age=24, own={
    'head/head-round': .55, 'head/head-age-decr': .14, 'forehead/forehead-scale-vert-decr': .30, 'cheek/*cheek-bones-incr': .78, 'cheek/*cheek-volume-incr': .24, 'cheek/*cheek-trans-up': .20,
    'eyes/*eye-scale-incr': .32, 'eyes/*eye-corner1-up': .20, 'eyes/*eye-eyefold-down': .20, 'eyes/*eye-epicanthus-in': .15, 'eyes/*eye-height2-decr': .12, 'eyebrows/eyebrows-trans-down': .24,
    'nose/nose-width2-incr': .16, 'nose/nose-width3-incr': .54, 'nose/nose-flaring-incr': .26, 'nose/nose-point-width-incr': .22, 'nose/nose-greek-incr': .10, 'nose/nose-curve-convex': .16, 'nose/nose-scale-depth-decr': .10,
    'mouth/mouth-upperlip-volume-incr': .26, 'mouth/mouth-lowerlip-volume-incr': .30, 'mouth/mouth-angles-down': .08, 'mouth/mouth-scale-horiz-incr': .08,
    'ears/*ear-lobe-incr': .22, 'ears/*ear-shape-round': .30, 'ears/*ear-wing-incr': .06, 'chin/chin-prominent-incr': .10, 'chin/chin-height-decr': .10, 'chin/chin-width-decr': .10})
UNFOLD = 'soft'

# ---------- skin (../skin.py) ----------
SKIN = dict(tone=(98, 62, 39), freckles=.0, brow=dict(thick=1.25, up=-.0012, arch=.0002, tilt=-.0004, n=900, full=.92, long=1.10), hair=[.0125, .0085, .0068], root=[.0115, .0078, .0062], lips=([.082, .028, .018], [.128, .045, .030]), red=.35, lids=1.2, sun=.6, dust=.2, even=.65)


def lin(c): c = np.array(c) / 255.; return ((c + .055) / 1.055) ** 2.4


def full_lips(M, K):
    """the lips' own colour right into the corners, where the painter leaves two spots of bare skin between them"""
    a = M.a; c0, c1 = a['corners']; w = K.S(c0 - .0004, c0 + .0022, a['x']) * K.S(c1 + .0004, c1 - .0022, a['x']) * (1 - K.S(.0010, .0026, np.abs(a['y'] - a['line'](a['x'])))) * (a['z'] > .02) * a['sk'] * (1 - a['lip']); M.c += w[:, None] * np.log(np.array(SKIN['lips'][0]) * .62 / lin(SKIN['tone'])); M.R += .25 * w      # dry, or a corner of the mouth is one white glint


def between(M, n=74):
    """her brows nearly meet: single hairs stand between them, fewer toward the middle, leaning outward into the brow on their side"""
    a = M.a; r = np.random.default_rng(24); q = np.where((np.abs(a['x']) < .013) & (a['y'] > 1.514) & (a['y'] < 1.538) & (a['z'] > .03) & a['sk'])[0]; x, y = a['x'][q], a['y'][q]; k = np.zeros(len(q))
    for _ in range(n):
        x0 = r.choice([-1, 1]) * (.0096 - .0096 * r.random() ** 2.6); y0 = 1.5195 + r.normal(.0010, .0026) - abs(x0) * .06; out = np.sign(x0) * r.uniform(.05, .75) * (.4 + abs(x0) / .010); L = r.uniform(.0030, .0062) * (.55 + .45 * abs(x0) / .0098); d = np.array([out, 1.]) / np.hypot(out, 1.); u = ((x - x0) * d[0] + (y - y0) * d[1]) / L
        off = np.abs((x - x0) * d[1] - (y - y0) * d[0] - np.sign(x0) * .0006 * np.clip(u, 0, 1) ** 2); w = .000052 * (1 - .65 * np.clip(u, 0, 1)); k = np.maximum(k, np.clip(1.5 - off / w, 0, 1) * (u > 0) * (u < 1) * r.uniform(.30, .72) * (.50 + .50 * abs(x0) / .0096))
    M.c[q] += np.log((lin(SKIN['tone']) * (1 - k[:, None]) + np.array(SKIN['hair']) * k[:, None]) / lin(SKIN['tone'])); M.H[q] += .03 * k


def marks(M, K):
    """little wear at twenty-one, but the sun of a yard, the smoke of a hearth and the steam of a wash-house; and the three moles she has always had, with two small
    ones. Deep brown skin is never one brown: darker round the eyes, the mouth and under the hairline, more golden where the cheekbones and the bridge of the nose are"""
    a = M.a; x, y, z, ax, sk, P = a['x'], a['y'], a['z'], a['ax'], a['sk'], a['P']; g2, S, n3 = K.g2, K.S, K.noise3; K.age_lines(M, .12, brow=.5, eyes=.8, mouth=.7, neck=.5); K.weather(M, .60, 10, .06); bare = sk * a['clear'] * (1 - a['lip']) * S(-.03, .02, z); soft = 1 + .35 * n3(P, .009, 41) + .18 * n3(P, .003, 42)
    lid = (g2(ax, y, .0310, 1.4925, .0150, .0060) * .85 + g2(ax, y, .0180, 1.5010, .0055, .0080) + .7 * g2(ax, y, .0330, 1.5150, .0170, .0052) + .5 * g2(ax, y, .0480, 1.5000, .0070, .0090)).clip(0, 1.1); M.c += (lid * soft * bare)[:, None] * [-.22, -.27, -.25]
    rim = (g2(ax, y, .0300, 1.4400, .0090, .0110) + .8 * g2(ax, y, 0, 1.4240, .0150, .0050) + .55 * g2(ax, y, .0175, 1.4720, .0050, .0080)).clip(0, 1); M.c += (rim * soft * bare)[:, None] * [-.13, -.17, -.16]
    edge = S(1.545, 1.575, y) + .8 * S(.052, .066, ax) * S(1.49, 1.52, y); M.c += (edge.clip(0, 1) * soft * bare)[:, None] * [-.12, -.16, -.16]
    gold = (g2(ax, y, .0420, 1.4840, .0150, .0085) + .7 * g2(ax, y, 0, 1.4900, .0055, .0170) + .5 * g2(ax, y, 0, 1.5450, .0200, .0100)).clip(0, 1); M.c += (gold * soft * bare)[:, None] * [.12, .125, .09]
    M.c += ((n3(P, .0055, 71) * .6 + n3(P, .0021, 72) * .5) * bare)[:, None] * [-.050, -.068, -.070]; M.R += (.05 - .02 * gold + .05 * rim) * bare; full_lips(M, K); between(M)
    # an old burn the size of a lentil on the jaw, from fat that spat: paler, smoother
    q = np.hypot((x + .0365) / .0030, (y - 1.4360) / .0022) * (1 + .18 * n3(P, .0016, 73)); q = (1 - S(.70, 1.15, q)) * bare * (x < 0); M.c += q[:, None] * [.10, .16, .20]; M.H -= .05 * q; M.R -= .05 * q
    for mx, my, w, d, h in ((.0455, 1.4925, .00118, 1.05, .16), (-.0440, 1.4585, .00130, 1.10, .20), (-.0095, 1.4262, .00112, 1.00, .14), (-.0300, 1.4830, .00055, .60, .05), (.0330, 1.4480, .00050, .55, .05)):
        t = np.arctan2(y - my, x - mx); k = 1 - S(.50, 1.18, np.hypot(x - mx, y - my) / w * (1 + .09 * np.sin(t * 2 + mx * 900) + .05 * np.sin(t * 5 + my * 700))); k = k * (z > 0) * sk; M.c += (k * d)[:, None] * [-1.00, -1.20, -1.15]; M.H += h * k; M.R += .08 * k


def body(col, P, arm, el, wr, noise3, S):
    """fourteen years of lye, hot water and other people's hearths: the skin above the wrists is drier and darker where the sleeves were pushed up, with the small pale
    and brown marks of oven doors and spat fat on it"""
    up = np.clip((P[:, 1] - wr[1]) / (el[1] - wr[1]), -.5, 1.6); on = (arm > .8) * S(-.25, -.05, up) * S(.62, .30, up); dry = np.clip(1 - np.abs(noise3(P * [1, .5, 1], .0040, 61)) * 2.6, 0, 1) ** 2; col += (on * (.55 + .45 * dry))[:, None] * [-.085, -.150, -.170]; col += (on * np.clip(noise3(P, .0018, 62) - .2, 0, 1))[:, None] * [.10, .15, .19]
    r = np.random.default_rng(14); i = np.where((arm > .8) & (up > -.05) & (up < .55))[0]
    for j in r.choice(i, 13):
        long = r.uniform(1, 5) if r.random() < .45 else 1.; R = r.uniform(.0012, .0026); t = r.uniform(0, 6.28); d = np.array([np.cos(t), .35 * np.sin(t), np.sin(t)]); d /= np.linalg.norm(d); near = np.where(np.abs(P[:, 1] - P[j, 1]) < R * 6)[0]; q = P[near] - P[j]; u = q @ d; w = np.linalg.norm(q - u[:, None] * d, axis=1); k = (1 - S(.65, 1.2, np.hypot(u / long, w) / R * (1 + .25 * noise3(P[near], .0014, 63)))) * r.uniform(.5, 1.); pale = r.random() < .6
        col[near] += k[:, None] * (np.array([.16, .24, .30]) if pale else np.array([-.22, -.34, -.38]))
    return col


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0115, .0062, .0038], [.0330, .0145, .0066]], tones=[.0060, .0044, .0038, .0125, .0085, .0068], white=[.325, .268, .208])
HAIR = dict(style='low-bun', line='F', look=dict(root=[.0068, .0050, .0042], tip=[.0140, .0095, .0072], grey=0, cord=[.105, .085, .058]))


def shape(P, W, O):
    """seat, hips and thighs brought in from the old model's 111 cm to a natural, full 101 cm (decided by the lead, 25 Dec: the old model is not a base; her gown is sewn on this body)"""
    S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); s, d = .89, .95
    hip, knee, waist = O[7][1], O[8][1], O[11][1]; arm = W[:, [3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)]].sum(1); y = P[:, 1]
    k = S(waist + .10, hip + .02, y) * S(knee + .06, hip - .16, y) * (1 - S(.02, .30, arm)); out = P.copy(); out[:, 0] *= 1 - (1 - s) * k
    c = np.median(P[(abs(y - hip) < .05) & (arm < .1), 2]); c = c + (O[8][2] - c) * S(hip, hip - .20, y) * .5; out[:, 2] = c + (P[:, 2] - c) * (1 - (1 - d) * k); return out
