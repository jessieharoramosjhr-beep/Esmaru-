"""Mateo Arnal, 23, who carries a dead nobleman's name: Don Alvaro de Lerma (pc.founder in game/story/cast.json: "23, clean shaven, olive skin, dark hair,
blue eyes. Young enough that settlers doubt the hidalgo name, old enough to carry it.").

Jessie, 25 Dec 2026, with two picture sheets of him (docs/concepts/mateo): warm tan olive skin, thick dark brown curls to the nape, straight strong dark
brows low over deep-set blue eyes, a straight nose with a soft square tip, full lips, a square jaw and a broad chin, a beauty mark low on his right cheek
and a few tiny ones; 1.70 to 1.73 m, lean, athletic, young, sturdy; dark hair on chest, belly line, forearms and shins, faint on the back."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# Read off Jessie's sheet: 60 marks (corners and lids of the eyes, brow bone, bridge, tip and wings of the nose, lips, chin, the line of the jaw, the beauty
# marks) from the front and from the side, one picture element of the sheet = .445 mm. The base's own shapes were weighted until they lay on them; what
# they cannot say is his own target, tools/leads/base/shape/own/mateo: a soft pull of at most a few millimetres.
FACE = dict(eth={'caucasian': .94, 'african': .06}, sex=1., age=25, own={
    'nose/nose-nostrils-angle-down': 0.51, 'eyes/*eye-scale-incr': 0.44, 'head/head-fat-decr': 0.43, 'eyes/*eye-corner2-down': 0.41, 'eyes/*eye-height3-incr': 0.39, 'eyebrows/eyebrows-trans-forward': 0.23,
    'forehead/forehead-trans-forward': 0.23, 'eyebrows/eyebrows-angle-down': 0.22, 'mouth/mouth-angles-up': 0.22, 'head/head-scale-vert-decr': 0.21, 'nose/nose-trans-up': 0.19, 'nose/nose-flaring-incr': 0.18,
    'mouth/mouth-lowerlip-volume-incr': 0.18, 'eyes/*eye-trans-out': 0.16, 'chin/chin-prognathism-incr': 0.15, 'mouth/mouth-trans-up': 0.14, 'eyes/*eye-corner1-up': 0.14, 'eyebrows/eyebrows-trans-down': 0.13,
    'nose/nose-curve-concave': 0.13, 'eyes/*eye-trans-up': 0.12, 'forehead/forehead-scale-vert-decr': 0.12, 'nose/nose-scale-vert-decr': 0.11, 'nose/nose-point-up': 0.11, 'mouth/mouth-scale-depth-incr': 0.11,
    'nose/nose-nostrils-angle-up': 0.1, 'eyes/*eye-height2-incr': 0.1, 'nose/nose-scale-depth-decr': 0.09, 'mouth/mouth-lowerlip-middle-down': 0.08, 'chin/chin-prominent-decr': 0.08, 'mouth/mouth-cupidsbow-width-incr': 0.08,
    'head/head-triangular': 0.07, 'eyes/*eye-height1-decr': 0.05, 'mouth/mouth-upperlip-volume-decr': 0.05, 'chin/chin-width-decr': 0.05, 'nose/nose-nostrils-width-incr': 0.04, 'head/head-round': 0.04,
    'head/head-scale-horiz-incr': 0.04, 'mouth/mouth-trans-forward': 0.04, 'head/head-scale-depth-decr': 0.04, 'mouth/mouth-upperlip-height-incr': 0.03, 'ears/*ear-trans-backward': 1.1, 'ears/*ear-scale-decr': 0.12,
    'ears/*ear-wing-incr': 0.1, 'ears/*ear-trans-down': 0.1,
    'own/mateo': 1.})

# ---------- skin (../skin.py) ----------
SKIN = dict(tone=(169, 115, 78), freckles=.05, brow=dict(thick=1.15, up=-.0010, arch=.0002, tilt=.0000, n=1100, full=.98, long=1.05), hair=[.0190, .0112, .0076], root=[.018, .0115, .0080], lips=([.190, .064, .046], [.290, .094, .069]), red=.75, lids=1.10, sun=.80, dust=.15, wrap=(206, 196, 172))

# His marks, in metres on the head everybody is painted on (found by looking where the sheet's own lie on his face, seen from the front and from the side): the
# beauty mark low on his right cheek, two tiny ones above it, one on the left cheek, one on the throat. where, half its width in millimetres, how dark
BEAUTY = [((-.0614, 1.4396, .0036), 1.05, 1.), ((-.0573, 1.4491, .0322), .55, .75), ((-.0297, 1.4731, .0540), .50, .70), ((.0284, 1.4756, .0534), .42, .45), ((.0170, 1.3890, .0300), .50, .50)]


def beauty(M, K):
    """a little raised, soft at the edge, darkest a little off its middle"""
    a = M.a; P = a['P']; f = np.where(a['sk'])[0]
    for i, (at, r, dark) in enumerate(BEAUTY):
        c = f[np.argmin(((P[f] - at) ** 2).sum(1))]; d = np.linalg.norm(P - P[c], axis=1) * 1000 / r; k = d < 3; q = d[k] * (1 + .16 * K.noise3(P[k] + i, .0011, 41)); w = 1 - K.S(.62, 1.30, q)
        M.c[k] += (w * dark * (.86 + .22 * np.exp(-(q / .5) ** 2)))[:, None] * [-1.15, -1.45, -1.40] + ((1 - K.S(1.0, 2.1, q)) * dark * .10)[:, None] * [-.4, -1., -1.]; M.H[k] += .16 * dark * (1 - K.S(.2, 1.15, q)) * min(r, 1)


def whole_lips(M, K):
    """their own colour right into the corners, where the painter leaves two spots of bare skin"""
    a = M.a; c0, c1 = a['corners']; w = K.S(c0 - .0004, c0 + .0010, a['x']) * K.S(c1 + .0004, c1 - .0010, a['x']) * (1 - K.S(.0014, .0028, np.abs(a['y'] - a['line'](a['x'])))) * (a['z'] > .02) * a['sk'] * (1 - a['lip'])
    c = np.array(SKIN['tone']) / 255.; c = ((c + .055) / 1.055) ** 2.4; M.c += w[:, None] * np.log(np.array(SKIN['lips'][0]) * .70 / c)


def marks(M, K):
    """twenty-three: no lines, a fresh shave with only its shadow left, the sun of a southern road on brow, nose and cheekbones"""
    a = M.a; K.weather(M, .62, 0, .22); K.stubble(M, .42, long=.0005, dens=.55); whole_lips(M, K)
    sock = K.g2(a['ax'], a['y'], .027, 1.5125, .017, .0085) * a['sk'] * K.S(.0, .03, a['z']); M.c += sock[:, None] * [-.10, -.15, -.15]                       # brown in the hollow between brow and eye
    hollow = K.g2(a['ax'], a['y'], .052, 1.468, .013, .022) * a['sk'] * K.S(-.01, .03, a['z']); M.c += hollow[:, None] * [-.05, -.075, -.075]              # and under the cheekbone
    beauty(M, K)


def body(col, P, arm, el, wr, noise3, S):
    """paler where the shirt has been, nipples, the shade that lies between the muscles, and the hair of a dark young man, each hair drawn on the skin: thick between the
    breasts, a line down the belly that opens round the navel, forearms and shins, a few along the spine and at the nape (all as the sheet shows it). Heights are his own"""
    from scipy.spatial import cKDTree
    x, y, z = P.T; ax = np.abs(x); g = lambda u, c, r: np.exp(-((u - c) / r) ** 2); trunk = 1 - S(.25, .55, arm); front = S(-.03, .02, z); back = 1 - S(-.06, -.03, z); wob = noise3(P, .02, 61) * .004
    open_ = g(ax + wob * 2, 0, .050) * S(1.33, 1.42, y) * front; shirt = np.maximum(trunk * S(.95, 1.0, y) * (1 - S(1.40, 1.46, y + wob)), S(.25, .55, arm) * S(el[1] - .02, el[1] + .05, y + wob)) * (1 - open_); col = col + shirt[:, None] * [.050, .085, .125]; hands = S(.4, .7, arm) * (1 - S(wr[1] - .01, wr[1] + .06, y)); col = col + hands[:, None] * [-.03, -.05, -.07]
    low = np.interp(ax, [0, .02, .06, .10, .135, .16], [1.268, 1.262, 1.256, 1.262, 1.286, 1.315]); dark = (.16 * g(y, low - .006, .008) * S(.02, .05, ax) * (1 - S(.12, .15, ax)) + .12 * g(ax, 0, .006) * S(1.27, 1.29, y) * (1 - S(1.35, 1.38, y)) + .10 * g(ax, 0, .006) * S(1.10, 1.12, y) * (1 - S(1.22, 1.25, y))) * front * trunk + .14 * g(ax, 0, .010) * back * S(1.0, 1.05, y) * (1 - S(1.36, 1.40, y)) * trunk
    col = col - dark[:, None] * [.9, 1.05, 1.]
    for s in (-1, 1):
        f = np.where((z > 0) & (np.abs(x - s * .086) < .02) & (np.abs(y - 1.284) < .02))[0]
        if len(f): c = P[f[np.argmin(np.hypot(x[f] - s * .086, y[f] - 1.284))]]; d = np.linalg.norm(P - c, axis=1) * 1000 * (1 + .10 * noise3(P, .006, 63)); col = col + ((1 - S(8.5, 12.5, d)) * (.8 + .2 * noise3(P, .0016, 64)))[:, None] * [-.34, -.66, -.60] + ((1 - S(2., 4.5, d)) * .5)[:, None] * [-.20, -.40, -.30]
    # the hairs. Fields: how close they stand (per square centimetre), and which way they lie
    r = np.random.default_rng(1469); kn, legs = .495, (y < .62) & (y > .10); up = np.stack([0 * x, 0 * x + 1, 0 * x], 1); side = np.stack([np.sign(x) + (x == 0), 0 * x, 0 * x], 1); n1 = (1 + .9 * noise3(P, .012, 65)).clip(.15, 2)
    chest = (34 * g(ax, 0, .024) * g(y, 1.300, .042) + 13 * g(ax, .040, .034) * g(y, 1.320, .034) + 4 * g(ax, .072, .026) * g(y, 1.292, .026) + 7 * g(ax, 0, .040) * g(y, 1.365, .025)) * front * trunk; line = (13 * g(ax, 0, .0075 + .012 * g(y, 1.24, .02)) * S(1.09, 1.12, y) * (1 - S(1.25, 1.27, y)) + 20 * g(ax, 0, np.interp(y, [1.02, 1.05, 1.088, 1.12], [.034, .026, .024, .010])) * S(.98, 1.0, y) * (1 - S(1.11, 1.14, y))) * front * trunk
    fore = S(.5, .8, arm) * S(wr[1] - .03, wr[1] + .02, y) * (1 - S(el[1] - .02, el[1] + .05, y)); out_ = np.clip(.35 + .9 * np.sign(x) * (x - np.sign(x) * np.interp(y, [wr[1], el[1]], [abs(wr[0]), abs(el[0])])) / .03 + .5 * (-(z - el[2])) / .04, 0, 1.4); fore = 15 * fore * out_; shin = 11 * legs * S(.10, .15, y) * (1 - S(kn + .02, kn + .12, y)) * (1 - .6 * g(y, kn, .03)); nape = 5 * g(ax, 0, .012) * back * trunk * S(1.0, 1.04, y) + 7 * g(ax, 0, .030) * back * trunk * g(y, 1.01, .030)
    dens = (chest + line + fore + shin + nape) * n1; area = 1.75 / max(len(P), 1) * 1e4; tot = dens.sum() * area; n = int(min(tot * .30, 8000)); i = r.choice(len(P), n, p=dens / dens.sum()); at = P[i].copy(); way = (chest / (dens / n1 + 1e-9))[i]; li = (line / (dens / n1 + 1e-9))[i]; fo = ((fore + shin) / (dens / n1 + 1e-9))[i]; xi, yi = x[i], y[i]
    v = way[:, None] * (np.stack([np.sign(xi) * S(.004, .035, np.abs(xi)) * 1.1, np.where(yi > 1.30, .75, -.55), 0 * xi], 1)) + li[:, None] * np.stack([np.sign(xi) * S(.002, .02, np.abs(xi)) * .8, np.where(yi < 1.075, .3, -1.), 0 * xi], 1) + fo[:, None] * np.stack([np.sign(xi) * .35, 0 * xi - 1., -.25 + 0 * xi], 1) + np.array([0, -.35, 0]); v = v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-9) + r.normal(0, .30, (n, 3)); L = (.021 * way + .018 * li + .015 * fo + .005) * r.uniform(.55, 1.25, n); bend = r.normal(0, 1.5, n) + r.choice([-1.6, 1.6], n) * way; near = cKDTree(P[::2]); k0 = 34; wide = max(.00030, .60 * np.sqrt(area / 1e4)); pts, thick = [], []; prev = at.copy(); nrm = None
    for t in np.linspace(0, 1, k0):
        d, j = near.query(at, workers=2); at = P[::2][j] + (at - P[::2][j]) * .15; pts.append(at.copy()); thick.append((1 - .75 * t ** 2) * (d < .004)); d3, j3 = near.query(at, k=6, workers=2); e1 = P[::2][j3[:, 3]] - at; e2 = P[::2][j3[:, 5]] - at; nn = np.cross(e1, e2); q = np.linalg.norm(nn, axis=1, keepdims=True); nn = np.where(q > 1e-12, nn / (q + 1e-15), 0); nn = nn * np.where((nn * np.stack([at[:, 0] * 0, at[:, 1] * 0, np.where(at[:, 2] > -.02, 1., -1.)], 1)).sum(1) < 0, -1, 1)[:, None]; nrm = nn if nrm is None else nrm * .7 + nn * .3
        u = v - nrm * (v * nrm).sum(1, keepdims=True); u = u / (np.linalg.norm(u, axis=1, keepdims=True) + 1e-9); w = np.cross(nrm, u); a_ = bend * (t - .15); u = u * np.cos(a_)[:, None] + w * np.sin(a_)[:, None]; at = at + u * (L / (k0 - 1))[:, None]
    pts, thick = np.concatenate(pts), np.concatenate(thick); ok = np.where(dens > .05)[0]; reach = cKDTree(P[ok]).query(P, distance_upper_bound=.012, workers=2)[0]; q = np.where(np.isfinite(reach))[0]; tr = cKDTree(pts); d, j = tr.query(P[q], k=12, distance_upper_bound=wide * 2.6, workers=2); th = np.where(np.isfinite(d), thick[np.minimum(j, len(thick) - 1)], 0); ink = (np.exp(-(np.where(np.isfinite(d), d, 1) / wide) ** 2) * th); own = ink.max(1) + .35 * (ink.sum(1) - ink.max(1)).clip(0, 1.2); k = np.zeros(len(P)); k[q] = np.clip(own * .60, 0, .80); k = k[:, None]
    shade = (1 - np.exp(-(chest + line) * n1 / 60))[:, None] * [-.20, -.22, -.20]; col = col + shade; print('hairs on the body', n, 'covering', float((k > .2).mean().round(4)))
    return np.log(np.exp(col) * (1 - k) + np.array([.030, .0185, .0120]) * k)

# ---------- the body (../mateo_body.py sets the shared one on his bones and gives it the sheet's widths): the muscles, bones and hollows under a lean young skin ----------
def shape(P, W, O):
    """P is the finished mesh in metres, W the bone weights (changed in place), O his joints. Heights are his own: pit of the throat 1.417, nipples 1.296, navel 1.09"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); g = lambda v, c, r: np.exp(-((v - c) / r) ** 2)
    P = P.copy(); ln = lambda *b: W[:, list(b)].sum(1); arm = ln(3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)); leg = ln(7, 8, 9, 10, 22, 23, 24, 25); x, y, z = P.T.copy(); ax, sg = np.abs(x), np.sign(x); trunk = (1 - S(.25, .60, arm)) * (1 - S(.3, .7, leg)) * (y < 1.455)
    # his spine is jointed all the way up (the others bend at the waist only): each part of the back turns with the joint below it
    J = [O[11][1], O[12][1], O[1][1]]; T = ln(0, 11, 12, 1); q = [S(j - .050, j + .050, y) for j in J]; W[:, 0], W[:, 11], W[:, 12], W[:, 1] = T * (1 - q[0]), T * (q[0] - q[1]).clip(0), T * (q[1] - q[2]).clip(0), T * q[2]
    zc = np.interp(y, [.93, 1.09, 1.30, 1.42], [-.010, -.012, -.026, -.036]); ang = np.degrees(np.arctan2(ax, z - zc)); fr, bk = 1 - S(70, 100, ang), S(95, 125, ang); nx, nz = np.sin(np.radians(ang)) * sg, np.cos(np.radians(ang)); d = np.zeros(len(P))
    # chest: the breast muscle is a flat plate that ends in a low edge, squarer than the shared body has it
    low = np.interp(ax, [0, .02, .06, .10, .135, .16], [1.274, 1.268, 1.264, 1.272, 1.296, 1.325]); d -= .0105 * g(ax, .070, .042) * g(y, 1.280, .030) * fr
    pl = S(low - .012, low + .016, y) * (1 - S(1.325, 1.400, y)) * S(.004, .030, ax) * (1 - S(.115, .155, ax)); d += .0085 * pl * fr; d -= .0030 * g(ax, 0, .012) * S(1.255, 1.275, y) * (1 - S(1.38, 1.42, y)) * fr; d -= .0030 * g(y, low - .012, .011) * S(.03, .06, ax) * (1 - S(.12, .15, ax)) * fr
    # belly: the line down the middle, the two edges of the straight muscle, three faint bands across, the hollow under the ribs, the hip bone's line
    mid = S(1.02, 1.10, y) * (1 - S(1.235, 1.265, y)); e = np.interp(y, [1.0, 1.10, 1.25], [.050, .064, .072]); d -= (.0032 * g(ax, 0, .0075) * mid + .0028 * g(ax, e, .012) * mid) * fr; d += .0030 * S(.006, .020, ax) * (1 - S(e - .016, e, ax)) * mid * fr
    for h, k in ((1.128, .0016), (1.170, .0022), (1.212, .0020)): d -= k * g(y, h + .10 * ax, .0065) * S(.004, .012, ax) * (1 - S(e - .012, e + .004, ax)) * fr
    arch = np.interp(ax, [0, .02, .05, .09, .13], [1.240, 1.222, 1.180, 1.135, 1.105]); d -= .0035 * g(y, arch - .016, .016) * S(.03, .06, ax) * (1 - S(.11, .14, ax)) * fr; d += .0018 * g(y, arch + .008, .012) * S(.03, .06, ax) * (1 - S(.12, .15, ax)) * fr
    hip = np.interp(ax, [.05, .09, .13], [.955, 1.000, 1.045]); d -= .0040 * g(y, hip, .012) * S(.05, .08, ax) * (1 - S(.13, .15, ax)) * fr
    for i in range(4): h = 1.235 - .030 * i; d += .0016 * g(y - .55 * (ax - .125), h, .0085) * g(ang, 66, 16)                                          # the saw of muscle on the ribs
    # collar bones and the pit between them
    cl = np.interp(ax, [.010, .05, .10, .16], [1.408, 1.408, 1.413, 1.416]); on = S(.010, .025, ax) * (1 - S(.135, .165, ax)) * (z > zc - .005); d += .0036 * g(y, cl, .0070) * on; d -= .0036 * g(y, cl + .020, .010) * on * (ax > .03) + .0024 * g(y, cl - .017, .010) * on; d -= .0030 * g(ax, 0, .010) * g(y, 1.417, .012) * fr
    # back: the furrow of the spine between two long muscles, the shoulder blades, the broad muscle that makes the V, the dimples over the hips
    d -= .0060 * g(ax, 0, .012) * S(.99, 1.04, y) * (1 - S(1.36, 1.41, y)) * bk; d += .0036 * g(ax, .032, .017) * S(.99, 1.05, y) * (1 - S(1.20, 1.32, y)) * bk
    bl = np.interp(y, [1.21, 1.27, 1.37], [.088, .066, .082]); d -= .0030 * g(ax, bl, .012) * S(1.20, 1.23, y) * (1 - S(1.35, 1.39, y)) * bk; d += .0034 * g(ax, bl + .030, .022) * S(1.215, 1.25, y) * (1 - S(1.34, 1.39, y)) * bk; d -= .0024 * g(y, 1.212 + .25 * (ax - .09), .010) * S(.06, .09, ax) * (1 - S(.13, .15, ax)) * bk
    d += .0040 * g(y, 1.200, .045) * g(ang, 118, 22); d -= .0030 * (g(ax, .040, .013) * g(y, 1.005, .014)) * bk
    # the front as the sheet's side view has it (5 mm at most is left between them): fuller under the collar bones, the belly flat, and the furrow down the middle a line and not a ditch
    d += np.interp(y, [1.00, 1.03, 1.06, 1.09, 1.12, 1.16, 1.20, 1.23, 1.26, 1.33, 1.37, 1.41], [0, -.006, -.010, -.010, -.006, -.002, .001, .003, 0, -.003, .007, 0]) * (1 - S(35, 85, ang)); d += (.0065 * g(y, 1.17, .055) + .0055 * g(y, 1.335, .040)) * g(ax, 0, .016) * fr
    d = d * trunk; P[:, 0] += d * nx; P[:, 2] += d * nz
    # arms and legs, each round its own middle: outward by angle (0 is the front, 90 the outer side, 180 the back)
    for s_, (sh, el, wr, hp, kn, an) in ((1, (3, 4, 19, 7, 8, 22)), (-1, (5, 6, 21, 9, 10, 24))):
        a = S(.35, .75, arm) * (np.sign(x) == s_); c = lambda k, A, B: np.interp(y, [O[B][1], O[A][1]], [O[B][k], O[A][k]])
        cx, cz = np.where(y > O[el][1], c(0, sh, el), c(0, el, wr)), np.where(y > O[el][1], c(2, sh, el), c(2, el, wr)); an_ = np.degrees(np.arctan2((x - cx) * s_, z - cz)); w = lambda c0, r: np.exp(-((((an_ - c0 + 180) % 360) - 180) / r) ** 2)
        e_ = .0042 * w(5, 42) * g(y, 1.262, .034) - .0022 * w(5, 40) * g(y, 1.205, .016) + .0036 * w(150, 40) * g(y, 1.285, .040) + .0026 * w(-150, 40) * g(y, 1.275, .038) - .0022 * w(175, 22) * g(y, 1.225, .026) + .0030 * w(78, 45) * g(y, 1.345, .032) - .0036 * w(75, 34) * g(y, 1.283, .016) - .0020 * (w(35, 14) + w(120, 14)) * g(y, 1.313, .024)
        e_ += .0040 * w(48, 34) * g(y, 1.120, .036) + .0030 * w(-45, 38) * g(y, 1.105, .036) - .0020 * w(5, 16) * g(y, 1.125, .030) + .0020 * w(150, 30) * g(y, 1.085, .045) + .0022 * w(180, 20) * g(y, 1.166, .012)
        P[:, 0] += a * e_ * np.sin(np.radians(an_)) * s_; P[:, 2] += a * e_ * np.cos(np.radians(an_))
        l = S(.4, .8, leg) * (np.sign(x) == s_); cx, cz = np.where(y > O[kn][1], c(0, hp, kn), c(0, kn, an)), np.where(y > O[kn][1], c(2, hp, kn), c(2, kn, an)) + .010; an_ = np.degrees(np.arctan2((x - cx) * s_, z - cz))
        e_ = .0045 * w(35, 30) * g(y, .640, .075) + .0050 * w(-42, 28) * g(y, .590, .042) - .0026 * w(-5, 20) * g(y, .585, .035) + .0034 * w(0, 30) * g(y, .500, .020) - .0030 * (w(38, 14) + w(-38, 14)) * g(y, .505, .024) + .0016 * w(0, 18) * g(y, .448, .012) - .0020 * w(180, 24) * g(y, .505, .040)
        e_ += .0040 * w(-150, 32) * g(y, .365, .046) + .0034 * w(150, 32) * g(y, .380, .046) - .0024 * w(180, 12) * g(y, .370, .050) - .0022 * (w(178, 18)) * g(y, .270, .030) + .0014 * w(-18, 10) * g(y, .330, .090) - .0016 * w(-45, 20) * g(y, .330, .070) + .0018 * (w(85, 22) + w(-88, 22)) * g(y, .085, .013) - .0024 * (w(135, 20) + w(-135, 20)) * g(y, .100, .026)
        P[:, 0] += l * e_ * np.sin(np.radians(an_)) * s_; P[:, 2] += l * e_ * np.cos(np.radians(an_))
    return P


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
# his smile is warm and closed, a little fuller on the lips than wide, and the lower lids come up with it (sheet: warmth)
SMILE = dict(mouthSmile=.88, mouthDimple=.10, cheekSquint=.70, eyeSquint=.22)
LOOK = dict(sex='m', iris=[[.020, .060, .120], [.085, .200, .330]], tones=[.0070, .0050, .0041, .0150, .0096, .0070])
HAIR = dict(style='full-curls', line='M', cap=(.034, .32, 0., .0065))      # and the same hair under his soft cap: <name>-cap
