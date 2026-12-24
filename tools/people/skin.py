"""Paints each person's skin on the shared head (template.py), with the painter that made Lisuna's (tools/leads/lisuna_skin.py): their
own tone, brows and lips, and what life has done to them: lines, sun, spots, stubble, scars. Writes skin.png, skin-n.png, brows.npz.

What an older, outdoor face shows, and where (sources in docs/research/PEOPLE-LOOK.md): lines first at the outer eye corners and
the forehead, across the muscles that pull there; the fold from nose to mouth deepens; fine crossed lines under the eyes, on the
lips' edge and on the neck; brown spots and uneven colour on forehead, temples, cheeks and neck, less under the brow and chin.
  python tools/people/skin.py <lisuna work.npz> <person.npz> <slug> <out folder> [<dumps> <grooms>]     (the last two: paint the roots of their hair)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'leads'))
import lisuna_skin as K
from lisuna_skin import *


def curve(*pts, n=60):
    """a smooth line through (x, y) points on the face, seen from the front"""
    q = np.array(pts, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.linspace(0, L[-1], n); return np.stack([pchip(L, q[:, 0])(t), pchip(L, q[:, 1])(t)], 1) if len(q) > 2 else np.stack([np.interp(t, L, q[:, 0]), np.interp(t, L, q[:, 1])], 1)


class Marks:
    """lines, spots and scars laid on the skin. Lengths in metres, depths and widths in millimetres"""
    def __init__(s, a, seed):
        s.a = a; s.r = np.random.default_rng(seed); s.C, s.d, s.w, s.k = [], [], [], []; s.c = np.zeros((a['n'], 3)); s.H = np.zeros(a['n']); s.R = np.zeros(a['n'])
        f = (a['N'][:, 2] > .12) & a['sk'] & (a['y'] > 1.38); s.idx = np.where(f)[0][::3]; s.tree = cKDTree(np.c_[a['x'], a['y']][s.idx])

    def line(s, q, deep, wide=.8, both=True, wob=.0004, red=1., fade=(.18, .25)):
        """one crease; both: also on the other side, not quite the same"""
        for sg in ((1, -1) if both else (1,)):
            p = q * [sg, 1]; m = len(p); g = GF(s.r.normal(size=(m, 2)), [m / 9, 0]); g = g / (np.abs(g).max() + 1e-9) * wob; p = p + g; dep = deep * s.r.uniform(.75, 1.15) * (.72 + .28 * np.clip(GF(s.r.normal(size=m), m / 14) * np.sqrt(m / 14) * 2, -1, 1)); t = np.linspace(0, 1, m); dep = dep * S(0, fade[0], t) * S(0, fade[1], 1 - t)
            L = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); k = max(int(L / .00018), 8); t2 = np.linspace(0, 1, k); p2 = np.stack([np.interp(t2, t, p[:, 0]), np.interp(t2, t, p[:, 1])], 1); dd, i = s.tree.query(p2); X = s.a['P'][s.idx[i]]; ok = dd < .0012; s.C.append(X[ok]); s.d.append(np.interp(t2, t, dep)[ok]); s.w.append(np.full(ok.sum(), wide)); s.k.append(np.full(ok.sum(), red))

    def cut(s):
        """press the lines in: a groove with a low swell on each side, a little redder at the bottom"""
        if not s.C: return
        C, d, w, k = map(np.concatenate, (s.C, s.d, s.w, s.k)); T = cKDTree(C); q = np.where(s.a['sk'])[0]; D, i = T.query(s.a['P'][q], distance_upper_bound=.006, workers=2); ok = np.isfinite(D); q, D, i = q[ok], D[ok] * 1000, i[ok]; W = w[i]; g = np.exp(-(D / W) ** 2); r = np.exp(-((D - 2.0 * W) / (1.1 * W)) ** 2); s.H[q] += -d[i] * g + d[i] * .30 * r; s.c[q] += (g * np.clip(d[i] * 1.6, 0, 1) * k[i])[:, None] * [-.13, -.21, -.21]; s.C = []

    def crepe(s, mask, deep, size=.0011, along=(1, 0), seed=81):
        """many fine lines side by side, lying one way"""
        a = s.a; u = a['x'] * along[0] + a['y'] * along[1]; v = -a['x'] * along[1] + a['y'] * along[0]; q = np.where(mask > .02)[0]; X = np.stack([u[q] * .22, v[q], a['z'][q] * .3], 1); n = noise3(X, size, seed) * .65 + noise3(X * [1.4, 1, 1], size * .55, seed + 1) * .45; s.H[q] += -mask[q] * deep * np.clip(1 - np.abs(n) * 2.6, 0, 1) ** 1.5; s.c[q] += (mask[q] * np.clip(1 - np.abs(n) * 2.6, 0, 1) ** 1.5)[:, None] * [-.030, -.05, -.05]

    def spots(s, n, where, size=(.0008, .0026), dark=.5):
        """brown sun spots with uneven edges"""
        a = s.a; q = np.where((where > .05) & a['sk'])[0]; p = where[q] / where[q].sum(); c = s.r.choice(q, n, p=p); P = a['P']; T = cKDTree(P[q])
        for i in c:
            r = s.r.uniform(*size) * s.r.uniform(.5, 1); j = q[T.query_ball_point(P[i], r * 2.2)]; d = np.linalg.norm(P[j] - P[i], axis=1) / r; d = d * (1 + .35 * noise3(P[j] + i, r * .8, 91)); k = (1 - S(.45, 1.35, d)) * dark * s.r.uniform(.35, 1); s.c[j] += k[:, None] * [-.26, -.46, -.60]


def age_lines(M, amount, brow=1., eyes=1., mouth=1., neck=1.):
    """amount: 0 at twenty-five, about .5 at fifty outdoors, 1 at eighty"""
    a, r = M.a, M.r; A = amount; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; cv = curve
    for k, (h, l, d) in enumerate([(1.5415, .030, .75), (1.5485, .036, 1.), (1.5560, .034, .9), (1.5630, .028, .6)]):       # across the forehead, dipping between the brows
        for sg in (-1, 1): e = l * r.uniform(.8, 1.1); M.line(cv((sg * r.uniform(-.004, .003), h - .0012), (sg * e * .4, h + .0008), (sg * e * .75, h + .0010 + r.normal(0, .0006)), (sg * e, h - .0014)), .55 * A * d * brow, .95, both=False, wob=.0007)
    for sg in (-1, 1): M.line(cv((sg * .0062, 1.5175), (sg * .0070, 1.5230), (sg * (.0064 + r.uniform(-.001, .001)), 1.5315)), .42 * A * brow, .8, both=False)      # between the brows
    M.line(cv((.0035, 1.5085), (.0085, 1.5110)), .18 * A * brow, .6)
    for dx, dy, L, b in ((.0, .0030, .0150, 34), (.0008, .0012, .0175, 17), (.0010, -.0010, .0180, 1), (.0004, -.0032, .0165, -17), (-.0010, -.0052, .0140, -33)):                      # crow's feet
        t = np.radians(b); p0 = np.array([.0478 + dx, 1.5035 + dy]); u = np.array([np.cos(t), np.sin(t)]); v = np.array([-u[1], u[0]]); L *= .55 + .55 * min(A * 1.4, 1); M.line(cv(p0, p0 + u * L * .5 + v * L * .05 * np.sign(b + 1), p0 + u * L), .46 * A * eyes, .62, fade=(.12, .45))
    for k in range(4): h = .0062 + k * .0022; M.line(cv((.0205 + k * .001, 1.4995 - h * .55), (.0275, 1.4985 - h), (.0350, 1.4985 - h), (.0425 + k * .0010, 1.5002 - h * .72)), (.24, .20, .16, .13)[k] * A * eyes, .55, wob=.0005)                                        # under the eyes
    M.line(cv((.0180, 1.4985), (.0215, 1.4915), (.0275, 1.4870), (.0345, 1.4850)), .34 * A * eyes, 1.3, red=1.4)             # the hollow from the inner corner
    M.line(cv((.0162, 1.4705), (.0208, 1.4640), (.0258, 1.4560), (.0295, 1.4470), (.0308, 1.4385)), .80 * A * mouth, 1.35, fade=(.10, .35)); M.line(cv((.0345, 1.4600), (.0372, 1.4510), (.0378, 1.4410)), .30 * A * mouth, 1.0)    # nose to mouth, and the smile's own line outside it
    M.line(cv((.0262, 1.4380), (.0282, 1.4310), (.0290, 1.4230), (.0280, 1.4150)), .50 * A * mouth, 1.05, fade=(.08, .45))
    for q in np.linspace(-.0185, .0185, 15): q = q + r.uniform(-.0006, .0006); h0 = 1.4500 - .0022 * (abs(q) / .018) ** 1.5; L = r.uniform(.0035, .0075); M.line(cv((q, h0), (q * 1.05 + r.normal(0, .0003), h0 + L)), .17 * A * mouth * r.uniform(.4, 1.2), .42, both=False, wob=.0002)     # up from the upper lip
    for q in np.linspace(-.015, .015, 9): q = q + r.uniform(-.0008, .0008); M.line(cv((q, 1.4290), (q * 1.03, 1.4290 - r.uniform(.003, .006))), .10 * A * mouth * r.uniform(.3, 1.2), .42, both=False, wob=.0002)
    M.line(cv((-.0135, 1.4215), (-.005, 1.4243), (.005, 1.4243), (.0135, 1.4215)), .34 * A * mouth, 1.3, both=False)
    for k in range(5): M.line(cv((.0415 + k * .0035, 1.4800 - k * .002), (.0440 + k * .0034, 1.4690 - k * .0015), (.0440 + k * .0030, 1.4580)), .20 * A * r.uniform(.5, 1.1), .7, wob=.0010)               # down the cheeks
    M.cut()
    face = S(-.02, .03, z) * sk * a['clear']; under = g2(ax, y, .032, 1.4915, .013, .0075) * face; M.crepe(under.clip(0, 1), .085 * A * eyes, .0009, (1, .12)); M.crepe((g2(ax, y, .053, 1.503, .010, .013) * face).clip(0, 1), .06 * A * eyes, .0010, (1, 0), 83)
    M.crepe((g2(ax, y, .040, 1.462, .020, .022) * face).clip(0, 1), .055 * A, .0014, (.35, .94), 85); M.crepe((g2(ax, y, .040, 1.462, .020, .022) * face).clip(0, 1), .04 * A, .0015, (.8, -.6), 87); M.crepe(S(1.536, 1.545, y) * face, .035 * A * brow, .0013, (1, 0), 89)
    nk = (1 - S(1.386, 1.402, y)) * sk; M.crepe(nk, .10 * A * neck, .0016, (1, 0), 93); M.crepe(nk, .05 * A * neck, .0014, (.3, .95), 95); M.crepe(g2(ax, y, 0, 1.411, .016, .010) * face, .05 * A * mouth, .0012, (.7, .7), 97)


def weather(M, sun, spots=0, red=0.):
    """what sun and wind do: browner where the sky reaches, paler under brow, nose and chin, uneven, some redness"""
    a = M.a; P, N, y, ax, z, sk = a['P'], a['N'], a['y'], a['ax'], a['z'], a['sk']; up = np.clip(.45 + .75 * N[:, 1], 0, 1) * a['ao'].clip(.3, 1); M.c += (sun * (up - .45) * sk * (1 - a['lip']))[:, None] * [-.20, -.29, -.42]
    b = noise3(P + 3.1, .008, 61) * .6 + noise3(P + 3.1, .0032, 62) * .5; M.c += (b * sk * a['clear'] * sun)[:, None] * [-.045, -.085, -.095]; ck = (g2(ax, y, .042, 1.474, .020, .015) + .8 * g2(ax, y, 0, 1.474, .013, .011) * S(.065, .08, z)) * a['clear']; v = np.clip(1 - np.abs(noise3(P * [1, .55, 1] + 1.7, .0024, 63)) * 3.2, 0, 1) ** 2; M.c += (ck * (.45 + .8 * v) * red)[:, None] * [.02, -.16, -.13]
    if spots: w = (g2(ax, y, .050, 1.488, .017, .026) + .9 * S(1.538, 1.55, y) * (1 - S(.05, .062, ax)) + .5 * g2(ax, y, .038, 1.466, .018, .016) + .25 * (y < 1.39)) * a['clear'] * S(-.03, .02, z); M.spots(spots, w)


def beard_mask(a):
    """where a man's beard grows: moustache, chin, jaw, the line down from the sideburns, and the top of the neck"""
    x, y, ax, z = a['x'], a['y'], a['ax'], a['z']; n = noise3(a['P'], .006, 33) * .0022 + noise3(a['P'], .0022, 34) * .0010; top = np.interp(ax, [0, .012, .022, .030, .040, .050, .058, .063, .069, .075], [1.4625, 1.4618, 1.4600, 1.4540, 1.4530, 1.4600, 1.4740, 1.4960, 1.5160, 1.5160]); m = (1 - S(-.0025, .0028, y - top + n)); m *= S(1.372, 1.386, y + n + np.where(z < .02, .010, 0)) * S(-.035, -.012, z) * (1 - S(.070, .0745, ax))
    m *= 1 - np.exp(-(((ax - .0165) / .0055) ** 2 + ((y - 1.4275) / .0045) ** 2)) * .75; m *= 1 - np.exp(-((ax / .0022) ** 2)) * S(1.4495, 1.452, y) * .5; return np.clip(m, 0, 1) * (1 - a['lip']) * a['sk'] * S(-.0005, .0016, -a['edge'] if False else np.where(np.abs(a['edge']) < 9, np.maximum(-a['edge'], 0), 1))


def stubble(M, amount, col=(.018, .012, .010), long=.0009, dens=.62):
    """a day or two of beard: the blue-brown shade of the roots under the skin and the short hairs themselves, each lying down and outward"""
    a = M.a; m = beard_mask(a); r = M.r; M.c += (m * amount)[:, None] * [-.20, -.15, -.12]; W = a['S']; flat = np.zeros((W, W)); flat[a['m']] = m; pp = np.zeros((W, W)); pp[a['m']] = a['ppm']; cell = 7.2; gy, gx = np.mgrid[0:W / cell, 0:W / cell]; c = np.stack([gy.ravel(), gx.ravel()], 1) * cell + r.uniform(0, cell, (gy.size, 2)); c = c[(c > 8).all(1) & (c < W - 9).all(1)]; i, j = c.astype(int).T; c = c[r.random(len(c)) < flat[i, j] * dens]; i, j = c.astype(int).T; L = long * 1000 * pp[i, j] * r.uniform(.5, 1.3, len(c)); th = np.pi / 2 + r.normal(0, .35, len(c)); ink = np.zeros((W, W))
    for s in np.linspace(0, 1, 9): v, u = c[:, 0] + np.sin(th) * L * s, c[:, 1] + np.cos(th) * L * s; i0, j0 = np.floor(v).astype(int).clip(0, W - 2), np.floor(u).astype(int).clip(0, W - 2); fv, fu = v - i0, u - j0; [np.maximum.at(ink, (i0 + di, j0 + dj), w * (1 - .5 * s)) for di, dj, w in ((0, 0, (1 - fv) * (1 - fu)), (1, 0, fv * (1 - fu)), (0, 1, (1 - fv) * fu), (1, 1, fv * fu))]
    M.ink = np.clip(GF(ink, .45)[a['m']] * 1.5, 0, 1) * amount; M.inkc = np.array(col); M.H += .03 * M.ink; M.R += .06 * m * amount


def undercoat(M, amount, col):
    """the skin under a full beard is hardly seen: the roots and the shade between them, dark to the edge, where it breaks up into short single hairs"""
    a = M.a; m = beard_mask(a); n = noise3(a['P'], .0016, 35) * .5 + noise3(a['P'], .0008, 36) * .4; k = S(.30, .95, m + n * .55 * (1 - m)) * amount
    M.ink = np.maximum(M.ink if M.ink is not None else 0, k * (.86 + .14 * np.clip(noise3(a['P'] * [1, .3, 1], .0006, 37) + .5, 0, 1))); M.inkc = np.array(col); M.R += .10 * k


def scar(M, pts, wide=.9, pale=.5, deep=.25, both=False):
    """a healed cut: a pale, smoother line, slightly sunken with a raised edge, crossing whatever it crosses"""
    a = M.a; q = curve(*pts); t = np.linspace(0, 1, len(q)); k = np.linspace(0, 1, 160); p2 = np.stack([np.interp(k, t, q[:, 0]), np.interp(k, t, q[:, 1])], 1); _, i = M.tree.query(p2); T = cKDTree(a['P'][M.idx[i]]); D, j = T.query(a['P'], distance_upper_bound=.006); ok = np.isfinite(D); d = D[ok] * 1000 / wide; e = S(0, .12, k[j[ok]]) * S(0, .15, 1 - k[j[ok]]); g = np.exp(-d ** 2) * e; M.H[ok] += -deep * g + deep * .5 * np.exp(-((d - 1.7) / .7) ** 2) * e; M.scar = np.zeros(a['n']); M.scar[ok] = g * pale; M.R[ok] -= .10 * g


def person(slug, own=None, roots=None):
    """the painter's settings for one of the cast; the words in quotes are Jessie's (cast.json)"""
    L = type('L', (Look,), {}); L.ref, L.freckles, L.seed = .55, .0, sum(map(ord, slug)) + 7; L.spread = np.random.default_rng(L.seed).uniform(.1, .9, 3); W = WHO[slug]; L.tone = np.array(W['tone']) / 255.
    for k in ('lips', 'brow', 'hair', 'root', 'freckles', 'red', 'lids', 'pores', 'net', 'ref'):
        if k in W: setattr(L, k, W[k])
    def more(a):
        M = Marks(a, L.seed + 1); M.ink = M.scar = None; W['marks'](M); M.cut(); c = M.c
        if M.scar is not None: c = c + M.scar[:, None] * [.32, .42, .46] * np.where(a['lip'] > .4, .8, 1)[:, None]
        if M.ink is not None: L.ink = (M.ink, M.inkc)
        return c, M.H, M.R
    under = W.get('under', 1); L.more = more; L.roots = roots and (lambda *a: 1 - (1 - roots(*a).clip(0, 1)) ** under); return L      # under: how closely short hair stands, so how little skin shows between


def ralena(M): age_lines(M, 1.02, brow=1.0, eyes=1.12, mouth=1.02, neck=1.15); weather(M, .85, 130, .16)
def asha(M): age_lines(M, .24, brow=.45, eyes=1.5, mouth=1.15, neck=.6); weather(M, .75, 26, .18)              # laughs with her eyes
def dara(M): age_lines(M, .50, brow=.95, eyes=1.45, mouth=.90, neck=1.1); weather(M, 1.15, 80, .28)             # looks at the water all day: glare, wind, salt
def oren(M): age_lines(M, .36, brow=1.15, eyes=1.1, mouth=.6, neck=.8); weather(M, .85, 34, .20); stubble(M, 1., col=(.014, .009, .0068), long=.0015, dens=.85); undercoat(M, .90, (.014, .009, .0068))   # the skin under a full beard (the beard itself: tools/hair/people.py)
def ivo(M):
    age_lines(M, .30, brow=1.2, eyes=1.0, mouth=.7, neck=.6); weather(M, .80, 24, .15); stubble(M, .85)
    scar(M, [(.0098, 1.4535), (.0088, 1.4475), (.0079, 1.4425), (.0074, 1.4385)], wide=1.0, pale=.60, deep=.40)     # "a healed split lip"


# Jessie, 24 Dec 2026: "Make sure none of these people look white. They're literally from the Canary Islands." Every tone here is brown and
# golden: the order and depth of the cast file (game/story/cast.json: Ivo and Dara darkest, Ralena lightest at 43 in Lab lightness), the hue
# of Jessie's own sheet of the fifteen (docs/concepts/keilan/fifteen-sheet.png: 57 to 60, 40 to 50 where the light falls). An earlier set
# was 10 to 15 lighter and taken from flushed cheeks (hue 49 to 53): it came out pink. Lips are rose brown, a little darker than the skin.
WHO = {
    # Jessie: "Ralena is supposed to be old, give her white hair": a life outdoors, as brown as her daughter, deep lines, sun spots, white brows
    'mira-vale': dict(tone=(137, 93, 62), freckles=.12, brow=dict(thick=1.0, up=-.0006, arch=.0006, tilt=-.0010, n=760, full=.85, long=1.05), hair=[.520, .445, .340], root=[.150, .112, .080], age=1.0, sun=.8, spots=130, lips=([0.159, 0.060, 0.044], [0.231, 0.091, 0.065]), red=.6, lids=1.5, marks=ralena),
    # "Medium height, strong singer's chest": warm brown, full dark-rose lips, soft high brows, a few freckles from the sun
    'asha-wren': dict(tone=(123, 81, 52), freckles=.10, brow=dict(thick=.95, up=.0010, arch=.0016, tilt=.0004, n=700, full=.80, long=1.0), hair=[.020, .013, .010], root=[.018, .012, .009], lips=([0.133, 0.042, 0.030], [0.200, 0.069, 0.049]), red=.6, lids=1.25, marks=asha),
    # "Wiry, short hair, sea-roughened skin": sea-burned, darkest over the bones, dry lips, thin brows bleached at the ends
    'dara-wren': dict(tone=(115, 74, 47), freckles=.22, brow=dict(thick=.80, up=-.0004, arch=.0002, tilt=-.0004, n=560, full=.70, long=.90), hair=[.018, .0118, .0088], root=[.0062, .0042, .0033], lips=([0.111, 0.043, 0.031], [0.163, 0.066, 0.046]), red=.6, lids=1.15, under=2.0, marks=dara),
    # "Big, soft-spoken, beard": brown, heavy brows that almost meet
    'oren-clay': dict(tone=(119, 80, 52), freckles=.05, brow=dict(thick=1.30, up=-.0014, arch=-.0002, tilt=-.0012, n=980, full=.95, long=1.20), hair=[.017, .0105, .0075], root=[.016, .010, .0072], lips=([0.107, 0.044, 0.033], [0.152, 0.062, 0.045]), red=.6, lids=.9, marks=oren),
    # "Lean fighter's build, close-cropped hair, a healed split lip": deep brown, stubble, straight low brows
    'ivo-reed': dict(tone=(104, 66, 43), freckles=.04, brow=dict(thick=1.12, up=-.0016, arch=-.0006, tilt=.0006, n=860, full=.90, long=1.0), hair=[.018, .012, .009], root=[.0050, .0036, .0029], lips=([0.091, 0.037, 0.028], [0.131, 0.053, 0.040]), red=.6, lids=.9, under=2.4, marks=ivo),
}


def scalp(slug, p, dumps, grooms, heads):
    """how dark their own hair makes the skin it grows from (tools/hair/roots.py), on their own head"""
    sys.path.insert(0, os.path.join(HERE, '..', 'hair')); import people as salon; from roots import roots; o = np.load(f'{grooms}/{slug}-groom.npy', allow_pickle=True).item(); H = salon.Person(dumps, slug, salon.WHO[slug][1], heads=heads).H; nh = int(p['nh']); T = p['I'][(p['I'] < nh).all(1)]
    return lambda v, q, m, I, noise: roots(H, o, raster(p['UV'][:nh], T, SIZE, SIZE, p['P'][:nh])[0][m][q].astype(float), noise)


def main(work, me, slug, out, dumps=None, grooms=None):
    z = np.load(work, allow_pickle=True); p = np.load(me, allow_pickle=True); os.makedirs(out, exist_ok=True); fn = scalp(slug, p, dumps, grooms, os.path.dirname(me)) if grooms and os.path.exists(f'{grooms}/{slug}-groom.npy') else None
    L = person(slug, p, fn); paint(z, out, L, work)


if __name__ == '__main__': main(*sys.argv[1:7])
