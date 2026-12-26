"""The beard of a young man, at any length, on any head (Mateo, 23; Jessie, 25 Dec 2026: "And make different beard lengths for gameplay").
Four lengths as it grows by itself: stubble (to 6 mm), short (to 18), full (to 45), long and wild (to 80); and three ways of keeping it, each a file of its
own, after three concept pictures Jessie picked: boxed (a trimmed full beard, clean over the cheek, square and round at the chin), tuft (a moustache whose ends
turn out and up, a small patch under the lip and a pointed tuft on the chin, the rest shaved), point (long, drawn together to a point, thin on the cheeks).
At twenty-three it is thick on chin, lip and jaw and thin on the cheeks, where it stops in no line but in single hairs; bare under the corners of the mouth.
No hair is a copy: each leaves the skin at its own slant, bends its own way and has its own length, and a few at the lip and the chin are a warm brown.

What is written is not a mesh but the hairs themselves, each as long as it gets in that file: the game (BEARDLOOK16, 055zzz6zc) cuts every one of them to
the day's length and makes the mesh of that, so a beard grows by growing. A card is a tuft of some eight separate hairs (beard.jpg, ../atlas.py), a wire a single one.
How thick it stands is one function of the place on the head all faces are made on (thick()), and the shade painted on the skin (picture()) is made by the
same one, so roots and hairs agree on everybody.                                                                            (numpy, scipy, Pillow)"""
from groom import *
KINDS = dict(stubble=dict(most=6., least=1.2), short=dict(most=18., least=6.), full=dict(most=45., least=18.), long=dict(most=80., least=45.), boxed=dict(most=25., least=12.), tuft=dict(most=30., least=10.), goatee=dict(most=16., least=4.), point=dict(most=80., least=40.))
SHAPE = dict(boxed='boxed', tuft='tuft', goatee='goatee', point='point')
LOOK = dict(root=[.0052, .0032, .0024], tip=[.0105, .0062, .0042], cord=[.034, .0150, .0074], sheen=[.36, .29, .24])


# ---------- where it grows (places on the head every face is made on, metres) ----------
def wob(q, size, k=0):
    """a slow unevenness, the same for the skin's picture and for the hairs: -1 to 1"""
    x, y, z = (q / size).T; k = k * 1.7; return (np.sin(x * 1.9 + 1.3 * np.sin(y * 1.1 + k) + k) + np.sin(y * 2.3 + 1.1 * np.sin(z * 1.7 + k) + 2 * k) + np.sin(z * 2.1 + 1.2 * np.sin(x * 1.3 + k) + 3 * k) + .6 * np.sin((x + y) * 4.1 + k)) / 2.9


def off_lip(ax, y, z):
    """how far outside the lips, metres (inside is less than 0)"""
    up = y - np.interp(ax, [0, .004, .010, .018, .0255], [1.4497, 1.4507, 1.4488, 1.4450, 1.4402]); lo = np.interp(ax, [0, .010, .018, .0255], [1.4300, 1.4308, 1.4342, 1.4392]) - y; o = np.maximum(up, lo); side = ax - .0262; return np.where(z < .035, .02, np.where(side > 0, np.hypot(side, np.maximum(o, 0)), o))


def moustache(q): x, y, z = q.T; return (y > 1.4415 - .10 * (np.abs(x) - .024).clip(0)) & (np.abs(x) < .037) & (z > .035)


EDGE = []


def under_jaw(face):
    """the skin of the face ends under the jaw, where the neck's begins, on every head alike: the beard thins out before it. Returns which points belong to the face's part"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    I, A = face['I'], face['at']; e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); lab = connected_components(coo_matrix((np.ones(len(e)), e.T), (len(A), len(A))), False)[1]; mine = lab == lab[np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; k, c = np.unique(np.sort(e, axis=1), axis=0, return_counts=True); b = np.unique(k[c == 1]); b = b[mine[b] & (A[b, 1] < 1.434) & (A[b, 2] < .05)]
    if not EDGE: EDGE.append(cKDTree(A[b]))
    return mine


def goat(q):
    """the goatee itself, without the stubble round it: a close moustache that runs down past the corners of the mouth into a full chin, thinner where the two meet, as at twenty-three;
    a small patch under the lip, bare skin on either side of it"""
    x, y, z = q.T; ax = np.abs(x); lip = off_lip(ax, y, z); n = wob(q, .0032, 3) * .0008; top = np.interp(ax, [0, .010, .018, .025, .031, .036], [1.4586, 1.4584, 1.4562, 1.4520, 1.4470, 1.4410])
    m = moustache(q) * (1 - S(-.0024, .0012, y - top + n)) * (1 - S(.0300, .0350, ax + n)) * (1 - .55 * np.exp(-(ax / .0020) ** 2)); mid = np.interp(y, [1.408, 1.418, 1.430, 1.442, 1.448], [.0225, .0262, .0302, .0312, .0300])
    strip = np.exp(-(((ax - mid + n) / .0042) ** 2)) * S(1.408, 1.414, y) * (1 - S(1.441, 1.449, y)) * .80; half = np.interp(y, [1.386, 1.394, 1.403, 1.412, 1.420], [.0170, .0225, .0252, .0262, .0262])
    chin = (1 - S(half - .0040, half + .0016, ax + n)) * (1 - S(1.4165, 1.4205, y + n - .004 * S(.014, .024, ax))) * S(1.3850, 1.3930, y); patch = np.exp(-((ax / .0070) ** 4)) * S(1.413, 1.417, y) * (1 - S(1.4290, 1.4306, y))
    return (np.maximum.reduce([m, strip, chin, patch]) * S(.0002, .0016, lip) * (z > .028)).clip(0, 1)


def areas(q, soft=.0010):
    """the three parts of a beard that are cut each by itself (Jessie, 25 Dec 2026: "Look at red dead 2 beard growing system and try to do something like that"): how much of a place
    belongs to the moustache, and how much to the chin with the strips that run up to the moustache; the rest is cheeks, jaw and throat. The edge is where a razor would go; in the skin's shade it is a soft one"""
    x, y, z = q.T; ax = np.abs(x) + wob(q, .0032, 3) * .0007; half = np.interp(y, [1.384, 1.394, 1.403, 1.412, 1.420, 1.430, 1.441, 1.448, 1.454], [.0175, .0236, .0264, .0276, .0290, .0330, .0350, .0335, .0310])
    w = (1 - S(half - 1.6 * soft, half + soft, ax)) * (z > .024); up = S(-.0010, .0010, y - 1.4415 + .10 * (np.abs(x) - .024).clip(0)); return w * up, w * (1 - up)


def thick(q, shape='natural'):
    """how close the beard stands, 0 to 1"""
    x, y, z = q.T; ax = np.abs(x); g = lambda u, v, p, r: np.exp(-((ax - u) / p) ** 2 - ((y - v) / r) ** 2); lip = off_lip(ax, y, z); n1, n2 = wob(q, .0085), wob(q, .0032, 3)
    behind = 1 - S(.0700, .0745, ax); neck = S(.0005, .012 if shape != 'boxed' else .006, EDGE[0].query(q)[0] + n1 * .002)
    if shape == 'goatee': return np.maximum(goat(q), .34 * thick(q)).clip(0, 1)      # and a few days' growth on jaw and cheeks
    if shape == 'tuft':
        lipd = S(.0004, .0016, lip); top = np.interp(ax, [0, .012, .020, .027, .034, .040], [1.4600, 1.4596, 1.4570, 1.4520, 1.4465, 1.4440]); m = moustache(q) * (1 - S(-.0016, .0010, y - top + n2 * .0006)) * S(1.4385, 1.4405, y + (ax - .026).clip(0) * .1) * (1 - S(.0290, .0345, ax)) * lipd * (1 - .45 * np.exp(-(ax / .0022) ** 2))
        patch = np.exp(-((ax / .0062) ** 4)) * S(1.4165, 1.4195, y) * (1 - S(1.4290, 1.4302, y)) * (z > .035); half = np.interp(y, [1.390, 1.397, 1.404, 1.412, 1.4165, 1.419], [.0100, .0130, .0140, .0100, .0060, .0030]); chin = (1 - S(half - .0022, half + .0016, ax + n2 * .0010)) * S(1.388, 1.394, y) * (1 - S(1.4165, 1.4195, y)) * (z > .030); return np.maximum(np.maximum(m, patch), chin).clip(0, 1)
    top = np.interp(ax, [0, .012, .020, .026, .032, .040, .048, .055, .060, .064, .069, .075], [1.4612, 1.4608, 1.4580, 1.4540, 1.4490, 1.4465, 1.4490, 1.4570, 1.4690, 1.4860, 1.5050, 1.5100]); soft = np.interp(ax, [.020, .036, .058, .066], [.0030, .0130, .0110, .0070])
    if shape == 'boxed': top = np.interp(ax, [0, .012, .020, .026, .031, .036, .044, .052, .058, .063, .069, .075], [1.4612, 1.4608, 1.4582, 1.4545, 1.4500, 1.4482, 1.4515, 1.4590, 1.4680, 1.4840, 1.5050, 1.5100]); d = 1 - S(-.0030, .0008, y - top + n2 * .0006)
    else: d = 1 - S(-soft * .95, soft * .35, y - top + n1 * .0030 + n2 * .0012)
    d = d * neck * S(-.035, -.012, z) * behind * S(.0002, .0018, lip - .0012 * (y < 1.44) * S(.006, .010, ax))
    front = np.exp(-(ax / .030) ** 4); cheek = (1 - front) * S(1.418, 1.440, y)
    d = d * (1 - dict(natural=.52, point=.45, boxed=.12)[shape] * cheek * (1 + .35 * n1)) * (1 - (.72 if shape != 'boxed' else .5) * g(.0165, 1.4265, .0058, .0042)) * (1 - .35 * np.exp(-(ax / .0022) ** 2) * (y > 1.4495))
    return (d * (1 + .13 * n1 * (shape != 'boxed'))).clip(0, 1)


# ---------- how long, and which way ----------
def reach(q, kind, most):
    """how long a hair rooted here gets in this file, metres, and where it stops growing for good (0: it goes on)"""
    x, y, z = q.T; ax = np.abs(x); mid = np.exp(-(ax / .024) ** 2); m = moustache(q); one = np.ones(len(q))
    if kind == 'tuft': L = np.where(m, np.interp(ax, [0, .010, .022, .032], [.36, .55, .85, 1.]), np.where(y > 1.4165, .36, np.interp(ax, [0, .005, .014], [1.10, .95, .56]))); return L * most / 1000, 0 * one
    if kind == 'goatee': b = goat(q) > .28; L = np.where(b, np.where(m, np.interp(ax, [0, .010, .030], [.40, .46, .50]), np.where(y > 1.4175, .42, np.interp(ax, [0, .010, .026], [1.04, .96, .56]))), .60); stop = np.where(b, 0, 2.4); return np.where(b, L * most, 2.4) / 1000, stop / L
    if kind == 'boxed': L = np.where(m, .50, np.interp(y, [1.392, 1.404, 1.420, 1.440, 1.462, 1.50], [.72, 1., .80 + .10 * 0, .46, .34, .28]) * one); L = L * np.where(m, 1, 1 - .22 * S(.018, .045, ax) * (y < 1.43)); return L * most / 1000, 0 * one
    less = np.where(m, 1 / 24., np.interp(y, [1.39, 1.41, 1.428, 1.450, 1.475, 1.50], [1 / 60, 0, 0, 1 / 36, 1 / 25, 1 / 17])); stop = np.where(less < 1 / 220, 0, 1 / np.maximum(less, 1e-4));   # one over the length: from never to soon without a step
    L = np.where(m, .86, np.interp(y, [1.388, 1.400, 1.415, 1.435, 1.460, 1.50], [.72, .95, 1., .84, .70, .62]) * (.80 + .20 * mid)); full = L * most
    return np.where(stop > 0, full / np.sqrt(1 + (full / np.maximum(stop, 1)) ** 2), full) / 1000, np.minimum(stop / L, 250)


def field(P, q, at, nn, kind, r, M, L, wild, off):
    """every hair's way from its root (n, M, 3): it leaves the skin at its own slant, follows the way hair grows there, and its own weight bends it"""
    K = P.K; n = len(q); x, y, z = at.T; ax = np.abs(x); sg = np.where(x < 0, -1., 1.); m = moustache(at); chin = np.exp(-(ax / .024) ** 2) * (y < 1.424); low = 1 - S(1.395, 1.408, y); burn = S(1.456, 1.478, y) * (ax > .045); long = np.clip(L / (.030 * K), 0, 1)
    v = np.stack([-x * 3., -1. + 0 * x, .16 + .55 * chin + .35 * low - .25 * burn], 1); side = np.stack([sg * (.30 + np.minimum(ax, .03) * 30), -.80 + 0 * x, .10 + 0 * x], 1)
    if kind == 'tuft': side = np.stack([sg * (.75 + np.minimum(ax, .03) * 44), -.62 + .30 * S(.012, .026, ax), .02 + 0 * x], 1)
    v = unit(np.where(m[:, None], side, v)); lift = r.uniform(.30, .95, n) * np.where(m, .55, 1 - .45 * burn) * (1 - .35 * long); t0 = unit(v - nn * dot(v, nn) * .95); v = unit(t0 + nn * lift[:, None] + r.normal(0, wild, (n, 3)) * np.where(m, .75, 1)[:, None])
    down = np.stack([-x * 1.2, -1. + 0 * x, .10 + .10 * chin], 1); down = np.where(m[:, None], np.stack([sg * (.22 + ax * 10), -1. + 0 * x, .0 * x], 1), down)
    if kind == 'tuft': down = np.where(m[:, None], np.stack([sg, -.34 + 0 * x, -.10 + 0 * x], 1), down)      # combed out to the sides
    swing = np.cross(v, nn) * r.normal(0, .42, n)[:, None] * (1 - .5 * long)[:, None]
    X, N, tree = P.wall; c = [q - nn * .0005 * K]; ds = (L / (M - 1))[:, None]; tip = None
    if kind in ('point', 'tuft'): tip = P.tip[kind]
    for i in range(1, M):
        s = i / (M - 1); p = c[-1]; g = unit(down + swing * (1 - s)); k = np.where(m, .10, .055 + .11 * long)[:, None] * (24 / M) * (.4 + 1.2 * s)
        if kind == 'point' and tip is not None: w = (~m) * S(.0, .35, s) * np.clip(L / (.045 * K), 0, 1); to = unit(tip + np.array([0, .010, 0]) * K - p + (q - P.chin) * [.10, 0, .10] * (1 - s)); g = unit(mix(g, to, (w * .85)[:, None])); k = k + (w * .20)[:, None] * (24 / M)
        if kind == 'tuft': w = (~m) * (y < 1.4165) * S(.0, .38, s); to = unit(tip - p); g = unit(mix(g, to, (w * .9)[:, None])); k = k + (w * .16)[:, None] * (24 / M); e_ = m * S(.12, .50, s) * S(.008, .022, ax); up = np.stack([sg * .85, .15 + 1.25 * s + 0 * x, -.22 + 0 * x], 1); g = unit(mix(g, up, e_[:, None])); k = k + (e_ * .30)[:, None] * (24 / M)
        v = unit(mix(v, g, k.clip(0, .8))); e = p + v * ds; d, j = tree.query(e); h = dot(e - X[j], N[j])[:, 0]; need = off * np.minimum(1, 2.5 * s); push = np.where(d < .020 * K, np.clip(need - h, 0, .004 * K), 0); e = e + N[j] * push[:, None]; c.append(e)
    return np.stack(c, 1)


def even_way(c, rows):
    """rows points at even steps along each of many curves (n, M, 3)"""
    d = np.linalg.norm(np.diff(c, axis=1), axis=2); L = np.concatenate([np.zeros((len(c), 1)), np.cumsum(d, 1)], 1); s = np.linspace(0, 1, rows); out = np.empty((len(c), rows, 3))
    for i in range(len(c)): out[i] = np.stack([np.interp(s * L[i, -1], L[i], c[i, :, k]) for k in range(3)], 1)
    return out, L[:, -1]


def wavy(c, at, L, r, amp, lam, own=.9):
    """a slight wave, as in the hair of his head: neighbours wave together, no two quite alike"""
    n, M, _ = c.shape; s = np.linspace(0, 1, M)[None, :, None]; T = unit(np.gradient(c, axis=1)); e = unit(np.stack([at[:, 0] * 7, .1 + 0 * at[:, 0], 1 + 0 * at[:, 0]], 1))[:, None]; e = unit(e - T * dot(np.broadcast_to(e, T.shape), T)); B = np.cross(T, e); ph = (3.2 * wob(at, .014, 5) + own * r.uniform(-1, 1, n))[:, None, None] + TAU * s * (L / lam)[:, None, None]; a = (amp * np.clip(L / lam, 0, 1.2) * r.uniform(.4, 1.3, n))[:, None, None] * S(.05, .7, s); return c + (B * np.sin(ph) + e * np.cos(ph) * .45) * a


# ---------- the face moves: what the jaw, a smile and pursed lips do to each root ----------
def carried(P, tri, w, G=42, seed=3):
    """42 places whose moves the game works out every frame; each hair goes with the two of them that, mixed, move most like its own root"""
    F = P.face['F']; r = np.random.default_rng(seed); k = lambda T, b: np.concatenate([((b[:, :, None] * F[T][:, :, 1, 1:]).sum(1)) * .62, ((b[:, :, None] * F[T][:, :, 2]).sum(1)) * .75, ((b[:, :, None] * F[T][:, :, 5][:, :, [0, 2]]).sum(1)) * .5], 1); V = k(tri, w); C = V[r.choice(len(V), G, replace=False)]
    C[0] = V[np.argmin(np.linalg.norm(V, axis=1))]
    for _ in range(40): j = cKDTree(C).query(V)[1]; C = np.array([V[j == i].mean(0) if (j == i).any() else V[r.integers(len(V))] for i in range(G)])
    best = np.full(len(V), 9.); A, B, Mx = (np.zeros(len(V)) for _ in range(3)); near = cKDTree(C).query(V, 9)[1]
    for a in range(9):
        for b in range(9):
            if a == b: continue
            p, q = C[near[:, a]], C[near[:, b]]; t = (((V - p) * (q - p)).sum(1) / np.maximum(((q - p) ** 2).sum(1), 1e-12)).clip(0, 1); e = np.linalg.norm(p + (q - p) * t[:, None] - V, axis=1); u = e < best; best[u], A[u], B[u], Mx[u] = e[u], near[u, a], near[u, b], t[u]
    print('   the face carries it within', (np.percentile(best, [50, 95, 100]) * 1000).round(2), 'mm'); return C, A.astype(int), B.astype(int), Mx


def roots(P, n, shape, r, even=True, more=None, least=.02):
    """places to grow from: a triangle, where in it, and what is there. even: no two close together, wider apart where the beard is thin"""
    X, N, I, A = (P.face[k] for k in ('P', 'N', 'I', 'at')); g = P.dens; t = X[I]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; big = g[I].max(1); p = area * big * (big > .003); m = n * (12 if even else 6); i = r.choice(len(I), m, p=p / p.sum()); w = r.dirichlet([1, 1, 1], m); q, at, nn = ((w[:, :, None] * v[I[i]]).sum(1) for v in (X, A, N)); d = thick(at, shape); f = d * (1 if more is None else more(at)); top = f.max(); ok = np.where((r.random(m) < f / np.maximum(big[i], 1e-3) / max(top, 1)) & (d > least))[0]
    if even and len(ok) > n:
        out = [ok[0]]; w_ = f[ok].clip(.05) ** .5; far = np.linalg.norm(q[ok] - q[ok[0]], axis=1) * w_
        for _ in range(n - 1): k = int(np.argmax(far)); out.append(ok[k]); far = np.minimum(far, np.linalg.norm(q[ok] - q[ok[k]], axis=1) * w_)
        ok = np.array(out)
    ok = ok[:n]; return q[ok], at[ok], unit(nn[ok]), d[ok], I[i[ok]], w[ok]


SET = dict(          # how many tufts of hairs, points along each, how many single hairs and points along those; how wide a tuft is, how wild, how far off the skin; its waves
    stubble=dict(cards=760, crows=2, wires=700, wrows=2, width=.0060, wild=.26, off=(.0002, .0010), wave=(0, .02)),
    short=dict(cards=1000, crows=3, wires=960, wrows=3, width=.0062, wild=.24, off=(.0006, .0030), wave=(.0005, .016)),
    full=dict(cards=1060, crows=4, wires=900, wrows=4, width=.0066, wild=.18, off=(.0010, .0065), wave=(.0013, .022)),
    long=dict(cards=880, crows=6, wires=600, wrows=6, width=.0072, wild=.17, off=(.0010, .0090), wave=(.0024, .030)),
    boxed=dict(cards=1150, crows=3, wires=1300, wrows=3, width=.0062, wild=.17, off=(.0008, .0045), wave=(.0005, .018)),
    tuft=dict(cards=560, crows=5, wires=640, wrows=5, width=.0052, wild=.12, off=(.0006, .0040), wave=(.0006, .022)),
    goatee=dict(cards=1080, crows=3, wires=1300, wrows=3, width=.0056, wild=.18, off=(.0005, .0026), wave=(.0005, .016)),
    point=dict(cards=860, crows=6, wires=640, wrows=6, width=.0068, wild=.13, off=(.0010, .0080), wave=(.0018, .032)))


def grow(P, look={}, kind='full', seed=71, name=None, **opt):
    H, K, r = P.H, P.K, np.random.default_rng(seed + sum(map(ord, kind))); o = dict(SET[kind], **opt); most, shape = KINDS[kind]['most'], SHAPE.get(kind, 'natural'); A = P.face['at']; mine = under_jaw(P.face); P.dens = np.where(mine, thick(A, shape), 0); chin = np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1)); P.chin = P.face['P'][chin]
    X, N = P.shade; k = (X[:, 1] > P.chin[1] - .20) & (X[:, 2] > P.chin[2] - .12) & (X[:, 1] < P.chin[1] + .12) & (np.abs(X[:, 0]) < .13); P.wall = X[k], N[k], cKDTree(X[k]); P.tip = dict(point=P.chin + np.array([0, -.080, .012]) * K, tuft=P.chin + np.array([0, -.036, .010]) * K)
    fuller = lambda at: (1 + .9 * moustache(at) + .5 * np.exp(-(at[:, 0] / .026) ** 2) * (at[:, 1] < 1.424)) / 2.; kinds = {}; M = Mesh(); parts = []
    for part, n, rows in (('cards', o['cards'], o['crows']), ('wires', o['wires'], o['wrows'])):
        card = part == 'cards'; q, at, nn, d, tri, w = roots(P, n, shape, r, card, fuller, .06 if card else .012); n = len(q); full, stop = reach(at, kind, most); trim = kind in SHAPE and kind != 'point'; u = r.uniform(.88, 1.04, n) if trim else r.uniform(.62, 1.10, n) * r.choice([1, .7], n, p=[.88, .12]) if card else r.uniform(.45, 1.22, n)
        L = full * u * K * (.60 + .40 * d ** .5 if not trim else 1); c = field(P, q, at, nn, kind, r, 24, L, o['wild'] * (1 if card else 1.35), r.uniform(*o['off'], n) * K); c = wavy(c, at, L, r, o['wave'][0] * K, o['wave'][1] * K); parts.append([part, rows, q, at, nn, d, tri, w, L, stop, c])
    if kind in ('full', 'long', 'point', 'tuft'): gather(P, parts, kind, r)
    tri, w = (np.concatenate([p[i] for p in parts]) for i in (6, 7)); C, ga, gb, gm = carried(P, tri, w); at0 = 0; out = []
    for part, rows, q, at, nn, d, tri, w, L, stop, c in parts:
        n = len(q); y, L = even_way(c, rows); g = slice(at0, at0 + n); at0 += n; warm = r.random(n) < np.where(moustache(at), .20, .055 + .05 * np.exp(-(at[:, 0] / .02) ** 2)); out.append(dict(part=part, y=y, nn=nn, L=L, stop=stop, ga=ga[g], gb=gb[g], gm=gm[g], warm=warm, lock=r.uniform(-1, 1, n), roll=r.normal(0, .5 if part == 'cards' else 0, n).clip(-1.4, 1.4), at=at, d=d, area=np.argmax([*areas(at), np.full(n, .5)], 0)))
        s = out[-1]
        if part == 'cards': s['wide'] = o['width'] * K * r.uniform(.60, 1.30, n) * (.42 + .58 * d); s['tuft'] = r.integers(16, size=n); s['flip'] = r.integers(2, size=n); [strip(M, H, y[i], (s['wide'][i], s['wide'][i], s['wide'][i] * .8), 3, rows, 2, bulge=0, roll=s['roll'][i], out=np.broadcast_to(nn[i], (rows, 3)), smooth=0, mass=.88, bias=0) for i in range(n)]
        else: s['wide'] = r.uniform(.000038, .000064, n) * K; s['tuft'] = s['flip'] = np.zeros(n, int)
    M.done(); w_ = out[1]; oc, ow = openness(M, H, cell=.003, reach=.030, extra=(w_['y'].reshape(-1, 3), np.repeat(w_['nn'][:, None], w_['y'].shape[1], 1).reshape(-1, 3))); out[0]['oc'] = oc.reshape(len(out[0]['L']), -1, 2).mean(2); w_['oc'] = ow.reshape(len(w_['L']), -1); save(P, out, C, kind, look, name)


def gather(P, parts, kind, r):
    """tips lean together into soft points, more the longer they are; single hairs go along with the tufts, or stray"""
    K = P.K; _, _, q, at, nn, d, _, _, L, _, c = parts[0]; heavy = np.where(L > .016 * K)[0]
    if len(heavy) < 8: return
    ends = c[:, -1]; hub = [heavy[0]]; dist = np.linalg.norm(ends[heavy] - ends[hub[0]], axis=1)
    for _ in range(dict(full=70, long=46, point=26, tuft=16)[kind]): k = heavy[int(np.argmax(dist))]; hub.append(k); dist = np.minimum(dist, np.linalg.norm(ends[heavy] - ends[k], axis=1))
    T = cKDTree(ends[hub]); s = np.linspace(0, 1, c.shape[1])[None, :, None]
    for p in parts:
        c, L = p[10], p[8]; far, j = T.query(c[:, -1]); v = ends[np.array(hub)[j]] - c[:, -1]; reach_ = (.0075 if kind == 'full' else .012) * K; k = np.minimum(1, reach_ / np.maximum(far, 1e-6)) * (L > .012 * K) * (r.uniform(.25, .85, len(L)) if p[0] == 'cards' else r.uniform(-.15, .75, len(L))); p[10] = c + (v * k[:, None])[:, None] * s ** 1.7


def save(P, out, C, kind, look, name):
    """hairs, in the game's axes (x and z change sign). Places: 3 x 16 bit in a box, by row; openness 8 bit by row; then outward 3 x 8, the hair's own number, half width, what it is, where it
    stops growing (mm, 0 never), how the tuft is turned, and which two places of the face carry it, how much of the second"""
    b8 = lambda v: np.clip(np.round(v * 127), -127, 127).astype('i1').tobytes(); u8 = lambda v: np.clip(np.round(v), 0, 255).astype('u1').tobytes(); Y = np.concatenate([s['y'].reshape(-1, 3) for s in out]) * FLIP; lo, hi = Y.min(0) - .002, Y.max(0) + .002; hw = max(s['wide'].max() for s in out[:1]); hh = out[1]['wide'].max(); places, rest, meta = b'', b'', {}
    for s in out:
        o = np.argsort(s['oc'].mean(1), kind='stable'); n, rows, _ = s['y'].shape; k = lambda a: s[a][o]; big = hw if s['part'] == 'cards' else hh; places += np.round((k('y') * FLIP - lo) / (hi - lo) * 65535).astype('<u2').tobytes(); rest += u8(k('oc') * 255) + b8(k('nn') * FLIP) + b8(k('lock')) + u8(k('wide') / big * 255) + u8(k('tuft') + 16 * k('flip') + 32 * k('warm') + 64 * k('area')) + u8(k('stop')) + b8(k('roll') / 1.5) + u8(k('ga')) + u8(k('gb')) + u8(k('gm') * 255); meta[s['part']] = [n, rows, round(float(big), 7)]
    f = lambda v, sc: (v / sc).round(6).tolist(); js = dict(version=3, beard=kind, mm=[KINDS[kind]['least'], KINDS[kind]['most']], shape=SHAPE.get(kind, 'natural'), box=[lo.round(5).tolist(), hi.round(5).tolist()], **meta, origin=(P.o * FLIP).round(5).tolist(), wire=WIRE, face=dict(n=len(C), jaw=f(C[:, 0:2] * [1, -1], .62), smile=f(C[:, 2:5] * FLIP, .75), pucker=f(C[:, 5:7] * [-1, -1], .5)), look={**dict(root=LOOK['root'], tip=LOOK['tip'], grey=0, cord=LOOK['cord'], sheen=LOOK['sheen']), **look})
    # where the chin is, how far the beard's end lies from it, and the ball of the chest it comes to rest on
    s = out[0]; near = np.linalg.norm(s['at'] - [0, 1.408, .066], axis=1) < .012; tip = (s['y'][near, -1] - P.chin).mean(0); X = P.shade[0]; k = (np.abs(X[:, 0]) < .012) & (X[:, 2] > P.O[1][2] * -1 + .02) & (X[:, 1] < P.chin[1] - .075) & (X[:, 1] > P.chin[1] - .22); Q = X[k]
    M = np.c_[2 * Q[:, 1:], np.ones(len(Q))]; a = np.linalg.lstsq(M, (Q[:, 1:] ** 2).sum(1), rcond=None)[0]; R = float(np.clip(np.sqrt(a[2] + a[0] ** 2 + a[1] ** 2), .07, .30)); c = np.array([0, Q[:, 1].mean(), 0]); c[2] = np.median(Q[:, 2] - np.sqrt(np.maximum(R ** 2 - (Q[:, 1] - c[1]) ** 2, 0))); js.update(chin=(P.chin * FLIP).round(4).tolist(), tip=(tip * FLIP).round(4).tolist(), rest=[1, *(c * FLIP).round(4).tolist(), round(R, 4)])
    nm = name or f'{P.slug}-beard-{kind}'; open(f'{P.out}/{nm}.bin', 'wb').write(places + rest); json.dump(js, open(f'{P.out}/{nm}.json', 'w'), separators=(',', ':')); pts = out[0]['y'].shape[0] * out[0]['y'].shape[1] * 2 + out[1]['y'].shape[0] * out[1]['y'].shape[1] * 2; print(nm, 'tufts', len(out[0]['L']), 'hairs', len(out[1]['L']), 'points', pts, (len(places) + len(rest)) // 1024, 'KB, longest', (max(s['L'].max() for s in out) * 1000).round(1), 'mm')


# ---------- the shade and the roots on the skin ----------
def picture(face, UV, path, size=256, box=(0., .260, .800, .480)):
    """one small picture for everybody (the head's points lie at the same places of every skin picture): how close the beard stands, soft; the roots themselves the game draws in it. Upper half: natural,
    boxed, tuft in red, green, blue; lower half: point, and which part is moustache (green) and chin (blue). box: x, y, width, height of the part of the skin's picture it covers, from the top left"""
    from PIL import Image; sys.path.insert(0, os.path.join(HERE, '..', 'leads')); from leadkit import raster; W = 1024; im, m = raster(UV, face['I'][under_jaw(face)[face['I'][:, 0]]], W, W, face['at']); q = im[m].astype(float); out = np.zeros((size, size, 3)); x0, y0, w, h = box
    from scipy.ndimage import distance_transform_edt
    for i, (row, c, s) in enumerate(((0, 0, 'natural'), (0, 1, 'boxed'), (0, 2, 'tuft'), (1, 0, 'point'), (1, 1, 0), (1, 2, 1))):
        f = np.zeros((W, W)); f[m] = (thick(q, s) * S(1.3835, 1.3845, q[:, 1])) if isinstance(s, str) else areas(q, .0034)[s]; j = distance_transform_edt(~m, return_indices=True)[1]; f = f[j[0], j[1]]; f = gaussian_filter(f, 1.); v, u = np.meshgrid((np.arange(size // 2) + .5) / (size // 2), (np.arange(size) + .5) / size, indexing='ij'); out[row * size // 2:(row + 1) * size // 2, :, c] = map_coordinates(f, [(y0 + v * h) * W - .5, (x0 + u * w) * W - .5], order=1)
    for a in (0, size // 2): out[a:a + size // 2, [0, -1]] = 0; out[[a, a + size // 2 - 1]] = 0
    Image.fromarray((out.clip(0, 1) * 255 + .5).astype('u1')).save(path, quality=92, subsampling=0, optimize=True); print(path, os.path.getsize(path) // 1024, 'KB')
