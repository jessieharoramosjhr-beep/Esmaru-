"""Toma Fen, 32, potter of the First Hearth: "First hearth. Pots. Clay cuff, his father's glaze" (Jessie's fifteen); "Broad hands, clay under the
nails, a clay cuff on the left wrist, short curly hair; slightly cool undertone, never flushes" and "Warm, practical, deflects with work. Talks to his
hands" (game/story/cast.json). His father is Pale and still leaves bowls with the glaze in the woods; Toma has cold hands and sleeps very little."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# A gentle, broad face: a round head, wide across the cheeks and full below them, a high brow. A long soft nose with a round tip that turns up a little,
# small eyes that fall at the outer corner with the shadow of short nights under them, brows that lift in the middle, a mouth that rests turned up,
# small ears lying close.
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=.93, age=33, own={
    'head/head-round': .60, 'head/head-fat-incr': .12, 'head/head-triangular': .10, 'cheek/*cheek-volume-incr': .24, 'cheek/*cheek-bones-incr': .18, 'cheek/*cheek-trans-down': .15, 'forehead/forehead-scale-vert-incr': .14,
    'nose/nose-scale-vert-incr': .42, 'nose/nose-width2-incr': .30, 'nose/nose-width3-incr': .26, 'nose/nose-point-width-incr': .52, 'nose/nose-point-up': .34, 'nose/nose-curve-concave': .20,
    'eyes/*eye-corner2-down': .36, 'eyes/*eye-scale-decr': .16, 'eyes/*eye-bag-incr': .40, 'eyes/*eye-eyefold-down': .12, 'eyebrows/eyebrows-trans-up': .25, 'eyebrows/eyebrows-angle-up': .40,
    'mouth/mouth-angles-up': .52, 'mouth/mouth-cupidsbow-incr': .26, 'mouth/mouth-upperlip-height-decr': .10, 'mouth/mouth-lowerlip-width-incr': .20, 'chin/chin-width-incr': .20, 'chin/chin-prominent-decr': .12, 'ears/*ear-scale-decr': .38, 'ears/*ear-wing-decr': .50})

# ---------- skin (../skin.py) ----------
# brown and golden like the rest, a shade cooler and never red: the hybrid's cold blood. Clay slip where the back of his wrist went across his face
SKIN = dict(tone=(126, 87, 61), freckles=0., brow=dict(thick=1.0, up=.0006, arch=.0008, tilt=-.0020, n=760, full=.86, long=1.10), hair=[.0125, .0085, .0066], root=[.0019, .0015, .0013], lips=([.120, .050, .039], [.172, .074, .056]), red=.18, lids=1.25, under=2.4)


# where a short beard grows and how close (the same numbers for the painted roots here and for the hairs, ../../hair/styles/close-curls.py): the line
# over cheek and lip by distance from the middle, how softly it thins out toward that line (at the lip, on the cheek), and where it ends on the neck
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4630, 1.4622, 1.4598, 1.4540, 1.4520, 1.4570, 1.4700, 1.4900, 1.5140, 1.5180], soft=(.0030, .0210), low=1.392, long=.0080)


def thick(x, y, z, b):
    """how close a short beard stands at a point of the face (0..1)"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); ax = np.abs(x); s = np.interp(ax, [.020, .042], b['soft']); d = 1 - S(-s * .85, s * .25, y - np.interp(ax, b['x'], b['y'])); d = d * S(b['low'], b['low'] + .015, y) * S(-.035, -.012, z) * (1 - S(.0700, .0745, ax))
    return d * (1 - .60 * np.exp(-(((ax - .0175) / .0050) ** 2 + ((y - 1.4285) / .0042) ** 2))) * (1 - .45 * np.exp(-((ax / .0024) ** 2)) * S(1.4495, 1.452, y))


def short_hairs(M, K, dens, long, n, col, shade, seed=3):
    """short hairs painted one by one where they stand, each lying the way it grows (down the cheeks, forward off the jaw, outward from under the
    nose), over the darker skin their roots make. Dark hairs with skin between them, so nothing on the face has a cut edge"""
    a = M.a; r = np.random.default_rng(seed); W, m, P, N = a['S'], a['m'], a['P'], a['N']; g = np.zeros((W, W, 3)); g[m] = P; dv, du = np.gradient(g, axis=0), np.gradient(g, axis=1); no = np.zeros((W, W, 3)); no[m] = N; f = np.zeros((W, W)); f[m] = dens; ink = np.zeros((W, W)); ij = np.argwhere(m); under = (P[:, 1] > 1.4475) & (np.abs(P[:, 0]) < .034) & (P[:, 2] > .03); p = np.where(dens > .05, dens, 0) * (1 + .45 * K.noise3(P, .0045, 51)).clip(.2) * (1 + 1.3 * under) / np.maximum(a['ppm'], 1.5) ** 2; i = r.choice(len(P), n, p=p / p.sum()); at = ij[i] + r.random((n, 2)); x, y, z = P[i].T; sg = np.where(x < 0, -1., 1.)
    lip = (y > 1.4475) & (np.abs(x) < .034) & (z > .03); chin = np.exp(-(np.abs(x) / .026) ** 2) * (y < 1.436); low = 1 - K.S(1.392, 1.408, y); burn = K.S(1.456, 1.472, y) * (np.abs(x) > .05); v = np.where(lip[:, None], np.stack([sg * .95, 0 * x - .62, 0 * x + .10], 1), np.stack([sg * .10 - x * 2.5, 0 * x - 1, .20 + .55 * chin + .35 * low - .30 * burn], 1)) + r.normal(0, .20, (n, 3)); bend = r.normal(0, .5, n); L = long * r.uniform(.45, 1.15, n) * np.where(lip, .85, 1) * (.55 + .45 * dens[i]); dark = r.uniform(.45, 1., n); steps = 44; far = np.sqrt(np.maximum((dv[m] ** 2).sum(1), (du[m] ** 2).sum(1))); fine = 1 - K.S(.00024, .00040, far); bare = 1 - K.S(.02, .30, a['lip'])
    for t in np.linspace(0, 1, steps):
        c = at.astype(int).clip(1, W - 2); ok = K.S(.02, .20, f[c[:, 0], c[:, 1]]); A, B, nn = dv[c[:, 0], c[:, 1]], du[c[:, 0], c[:, 1]], no[c[:, 0], c[:, 1]]; w = v + np.cross(nn, v) * (bend * (t - .5))[:, None]; w = w - nn * (w * nn).sum(1)[:, None]; w = w / (np.linalg.norm(w, axis=1)[:, None] + 1e-9) * (L / (steps - 1))[:, None]; aa, bb, ab, aw, bw = (A * A).sum(1), (B * B).sum(1), (A * B).sum(1), (A * w).sum(1), (B * w).sum(1); q = aa * bb - ab * ab; q = np.where(q > 1e-16, q, np.inf); s = np.stack([(bb * aw - ab * bw) / q, (aa * bw - ab * aw) / q], 1).clip(-3, 3)
        o = np.floor(at - .5).astype(int).clip(0, W - 2); u = at - .5 - o; k = dark * ok * (1 - .55 * t ** 2); [np.maximum.at(ink, (o[:, 0] + i0, o[:, 1] + j0), k * (u[:, 0] if i0 else 1 - u[:, 0]) * (u[:, 1] if j0 else 1 - u[:, 1])) for i0 in (0, 1) for j0 in (0, 1)]; at = (at + s * (ok > 0)[:, None]).clip(1, W - 2)
    k = np.clip(K.GF(ink, .38)[m] * 1.45, 0, 1) * fine * bare; M.c += (dens * shade * (1 + .7 * (1 - fine)))[:, None] * [-.62, -.60, -.56]; c = np.array(SKIN['tone']) / 255.; c = ((c + .055) / 1.055) ** 2.4; k = k[:, None] * .92; M.c += np.log((c * (1 - k) + np.array(col) * k) / c); M.H += .05 * k[:, 0]; M.R += .10 * dens


def full_lips(M, K):
    """the lips' own colour right into the corners, where the painter leaves two spots of bare skin between them"""
    a = M.a; c0, c1 = a['corners']; w = K.S(c0 - .0002, c0 + .0008, a['x']) * K.S(c1 + .0002, c1 - .0008, a['x']) * (1 - K.S(.0016, .0028, np.abs(a['y'] - a['line'](a['x'])))) * (a['z'] > .02) * a['sk'] * (1 - a['lip'])
    c = np.array(SKIN['tone']) / 255.; c = ((c + .055) / 1.055) ** 2.4; M.c += w[:, None] * np.log(np.array(SKIN['lips'][0]) * .62 / c)


def marks(M, K):
    a = M.a; K.age_lines(M, .24, brow=1.1, eyes=1.35, mouth=.8, neck=.8); K.weather(M, .70, 16, .0); d = thick(a['x'], a['y'] + K.noise3(a['P'], .005, 33) * .0030 + K.noise3(a['P'], .0018, 34) * .0016, a['z'], BEARD) * (1 - K.S(.02, .30, a['lip'])) * a['sk']; short_hairs(M, K, d, .0052, 15000, (.0070, .0052, .0043), .62); full_lips(M, K)
    k, r = 0 * d, np.random.default_rng(9)                      # the wheel of his hands throws slip: a few dried specks of it on brow and cheek
    for _ in range(34): k = np.maximum(k, (1 - K.S(.6, 1.15, np.hypot(a['x'] - r.normal(.018, .026), a['y'] - r.normal(1.516, .020)) * (1 + .3 * K.noise3(a['P'], .0004, 47)) / (.00016 + .0005 * r.random() ** 2.5))) * r.uniform(.45, .95))
    k = k * a['clear'] * a['sk'] * (a['z'] > .01) * (1 - d); c = np.array(SKIN['tone']) / 255.; c = ((c + .055) / 1.055) ** 2.4; M.c += np.log((c * (1 - .60 * k[:, None]) + np.array([.270, .170, .105]) * .60 * k[:, None]) / c); M.R += .22 * k; M.H += .06 * k


def body(col, P, arm, el, wr, noise3, S):
    """slip thrown up from the wheel and dried on his forearms: single grey-brown specks and short runs, fewer toward the elbow, none where the hand begins"""
    up = np.clip((P[:, 1] - wr[1]) / (el[1] - wr[1]), -.5, 1.6); r = np.random.default_rng(23); i = np.where((arm > .8) & (up > .16) & (up < 1.0))[0]; k = np.zeros(len(P)); i = r.choice(i, 150, p=(1.15 - up[i]) ** 2 / ((1.15 - up[i]) ** 2).sum())
    for j in i:
        R = .0005 + .0019 * r.random() ** 3; run = r.uniform(1, 1 + 2.2 * (R > .0011)); near = np.where(np.abs(P[:, 1] - P[j, 1]) < R * 5)[0]; q = P[near] - P[j]; d = np.linalg.norm(q * [1, 1 / run, 1], axis=1) / R * (1 + .30 * noise3(P[near], .0009, 65)); k[near] = np.maximum(k[near], (1 - S(.75, 1.15, d)) * r.uniform(.40, .85))
    return np.log(np.exp(col) * (1 - k[:, None]) + k[:, None] * np.array([.215, .160, .115]))


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0150, .0080, .0046], [.0480, .0215, .0090]], tones=[.0062, .0046, .0039, .0128, .0088, .0069])
HAIR = dict(style='close-curls', line=[[0, 46], [10, 45.5], [20, 43.5], [30, 44], [40, 50], [49, 59], [58, 66], [66, 76], [76, 93], [84, 100], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]], beard=BEARD)
