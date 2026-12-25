"""Lisuna's own dress on somebody else:   python tools/people/dress.py aulinai      ->  game/characters/people/aulinai-dress.{bin,json,jpg}

Jessie, 25 Dec 2026, of Aulinai: "Have her wear the Same outfit as [Lisuna] but in Different color", then "Make sure the colors still make sense, and she has slight
variations, and tears that lisuna doesn't have".

What it does, in order:
  1. fit     the dress (game/characters/lisuna/clothes.*) is carried from Lisuna's body to the other one. Both bodies are measured as outlines, height by height round the trunk
             and across the shoulders, and one smooth warp takes the first set of outlines to the second, so folds and layers keep their order; then nothing may lie in the skin.
  2. mirror  Aulinai's hangs from the other shoulder and is knotted on the other hip.
  3. tears   real cuts in the net (no holes painted on): the edge is drawn as a field, the triangles near it are made finer and cut along it, the lips curl, and loose strips of
             palm and threads hang from it. None of them on the chest or the hips.
  4. colour  the same picture, part by part: hide, palm, sash, patterned bands, beads, drop.
Axes: the game's own (she looks down -z, y up, metres), rest pose. Bytes a point (32): place 3 f32, normal 3 i8, openness i8, picture 2 f32, joints 4 u8, weights 4 u8.
"""
import numpy as np, json, os, sys
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree, ConvexHull
from scipy.sparse import csr_matrix as csr
from scipy.sparse.csgraph import connected_components
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); G = ROOT + '/game/characters/'
SWAP = np.arange(26); [SWAP.__setitem__(a, b) or SWAP.__setitem__(b, a) for a, b in ((3, 5), (4, 6), (7, 9), (8, 10), (16, 17), (18, 20), (19, 21), (22, 24), (23, 25))]
ARMS = [3, 4, 5, 6, 18, 19, 20, 21]
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def body(who):
    lead = who == 'lisuna'; j = json.load(open(G + ('lisuna/lead.json' if lead else f'people/{who}.json'))); raw = open(G + ('lisuna/lead.bin' if lead else f'people/{who}.bin'), 'rb').read(); k = j['blocks']
    v = np.frombuffer(raw[k['skin'][0]:sum(k['skin'])], 'u1').reshape(-1, 48); T = np.frombuffer(raw[k['skinI'][0]:sum(k['skinI'])], 'u2').reshape(-1, 3).astype(int); h = (j['parts']['body']['head'] if lead else j['head']) // 3
    f = lambda a, b, t, n: v[:, a:b].copy().view(t).reshape(-1, n).astype(float)
    return dict(P=f(0, 12, 'f4', 3), N=f(12, 15, 'i1', 3) / 127, J=v[:, 20:24].astype(int), W=f(24, 28, 'u1', 4) / 255, T=T[h:], O=np.array(j['origins'])[:26], n=len(v), head=h)


def clothes():
    r = G + 'lisuna/'; v = np.fromfile(r + 'clothes.bin', 'u1').reshape(-1, 32)
    return dict(P=v[:, :12].copy().view('f4').astype(float), N=v[:, 12:15].copy().view('i1') / 127., UV=v[:, 16:24].copy().view('f4').astype(float), J=v[:, 24:28].astype(int), W=v[:, 28:32] / 255., T=np.fromfile(r + 'clothes.idx', 'u2').reshape(-1, 3).astype(int))


# ---------- 1. fit ----------
NT = 72; TH = np.arange(NT) / NT * 2 * np.pi; DIR = np.c_[np.sin(TH), np.cos(TH)]


def section(B, y, arms=False):
    """the points where the plane at this height crosses the body, without the arms"""
    P, T = B['P'], B['T']; a = np.isin(B['J'], ARMS); arm = (B['W'] * a).sum(1) > .5; t = T if arms else T[~arm[T].any(1)]; s = P[t][:, :, 1] - y; m = (s.min(1) < 0) & (s.max(1) > 0); q, s = P[t[m]], s[m]; out = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        c = s[:, i] * s[:, j] < 0; w = (s[c, i] / (s[c, i] - s[c, j]))[:, None]; out.append(q[c, i] * (1 - w) + q[c, j] * w)
    return np.concatenate(out)[:, [0, 2]]


def outline(p):
    """how far the stretched cloth would lie from the middle, all the way round: the convex outline"""
    h = p[ConvexHull(p).vertices]; c = np.array([0., (h[:, 1].min() + h[:, 1].max()) / 2]); q = h - c; r = np.full(NT, 9.)
    for i in range(len(q)):
        a, b = q[i], q[(i + 1) % len(q)]; e = b - a; d = DIR[:, 0] * e[1] - DIR[:, 1] * e[0]; t = (a[0] * e[1] - a[1] * e[0]) / np.where(abs(d) < 1e-12, 1e-12, d); u = (a[0] * DIR[:, 1] - a[1] * DIR[:, 0]) / np.where(abs(d) < 1e-12, 1e-12, d)
        ok = (t > 0) & (u >= -1e-6) & (u <= 1 + 1e-6); r = np.where(ok & (t < r), t, r)
    return c, r


def waist(B, lo, hi):
    ys = np.arange(lo, hi, .006); w = [np.ptp(section(B, y)[:, 0]) for y in ys]; w = np.convolve(np.pad(w, 2, 'edge'), np.ones(5) / 5, 'valid'); return ys[int(np.argmin(w))]


def pairs(A, B):
    """places on and round body A, and where they belong on and round body B. Below the hips the cloth hangs free: it keeps the hips' own measure and never follows the legs"""
    a, b = A['O'], B['O']; ha, hb = a[7][1], b[7][1]; wa, wb = waist(A, ha + .20, a[3][1] - .08), waist(B, hb + .16, b[3][1] - .10)
    ya = [.30, a[8][1], ha + .02, wa, a[3][1], a[2][1]]; yb = [.30 * b[8][1] / a[8][1], b[8][1], hb - .015, wb, b[3][1], b[3][1] + (a[2][1] - a[3][1]) * 1.05]; my = lambda y: np.interp(y, ya, yb); print('heights', np.round(ya, 3), '->', np.round(yb, 3))
    p, q = [], []; g = lambda r: np.array([np.roll(r, k) for k in (-1, 0, 1)]).mean(0); hip = lambda D, y0, f: [np.mean(k, 0) for k in zip(*(outline(section(D, y0 + d)) for d in (-.03, 0, .03)))]; low = (hip(A, ha + .02, 0), hip(B, hb - .015, 0))
    for y in np.arange(.40, a[3][1] - .035, .035):
        (ca, ra), (cb, rb) = low if y < ha + .02 else (outline(section(A, y)), outline(section(B, my(y)))); ra, rb = g(ra), g(rb)
        for off in (0., .09):
            u = ca + DIR * (ra + off)[:, None]; w = cb + DIR * (rb + off)[:, None]; p.append(np.c_[u[:, 0], np.full(NT, y), u[:, 1]][::4]); q.append(np.c_[w[:, 0], np.full(NT, my(y)), w[:, 1]][::4])
    # over the shoulders and round the root of the neck: planes across x, a fan of rays from inside; the neck itself is left out (cloth never goes up it)
    fan = np.radians(np.arange(-70, 251, 10)); fx = np.c_[np.sin(fan), np.cos(fan)]                                                                          # (y, z)
    def root(D):   # how far out the neck reaches: where the top line of the shoulder starts to climb steeply
        P = D['P'][np.unique(D['T'])]; xs = np.arange(.03, .13, .005); y = np.array([P[abs(abs(P[:, 0]) - x) < .004][:, 1].max() for x in xs]); s = np.gradient(y, xs); k = np.where(s < -.9)[0]; return xs[k.max()] + .008 if len(k) else .06, D['O'][3][1]
    (na, sa), (nb, sb) = root(A), root(B); print('neck to', round(na, 3), round(nb, 3)); top = lambda D, n: D['P'][np.unique(D['T'])][abs(abs(D['P'][np.unique(D['T'])][:, 0]) - n) < .005][:, 1].max(); ta, tb = top(A, na), top(B, nb)
    def over(D, x, y0, lim):
        P, T = D['P'], D['T']; s = P[T][:, :, 0] - x; m = (s.min(1) < 0) & (s.max(1) > 0) & (P[T][:, :, 1].min(1) > y0 - .12); t, s = P[T][m], s[m]; o = []
        for i, j in ((0, 1), (1, 2), (2, 0)): k = s[:, i] * s[:, j] < 0; w = (s[k, i] / (s[k, i] - s[k, j]))[:, None]; o.append(t[k, i] * (1 - w) + t[k, j] * w)
        o = np.concatenate(o)[:, 1:]; e = o[abs(o[:, 0] - y0) < .02][:, 1]; c = np.array([y0, (e.min() + e.max()) / 2]); d = o - c; r = np.linalg.norm(d, axis=1); k = d / r[:, None]; out = np.array([r[(k @ f) > .99].max() if ((k @ f) > .99).any() else np.nan for f in fx]); out[(c[0] + fx[:, 0] * out) > lim + .004] = np.nan; return c, out
    for t in np.linspace(-1.1, 1.1, 15):
        f = lambda n, D: np.sign(t) * (abs(t) / .4 * n if abs(t) < .4 else n + (D['O'][5][0] - n) * (abs(t) - .4) / .6); xa, xb = f(na, A), f(nb, B); (ca, ra), (cb, rb) = over(A, xa, sa - .03, ta), over(B, xb, sb - .03, tb); ok = np.isfinite(ra) & np.isfinite(rb)
        for off in (0., .035): u, w = ca + fx * (ra + off)[:, None], cb + fx * (rb + off)[:, None]; p.append(np.c_[np.full(ok.sum(), xa), u[ok]]); q.append(np.c_[np.full(ok.sum(), xb), w[ok]])
    return np.concatenate(p), np.concatenate(q)


class Skin:
    def __init__(s, B, keep=None):
        T = B['T'] if keep is None else B['T'][keep]; s.B, s.T = B, T; P = B['P']; k = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [.5, .5, 0], [0, .5, .5], [.5, 0, .5], [1 / 3] * 3]); s.Q = np.einsum('kc,tcx->tkx', k, P[T]).reshape(-1, 3); n = np.einsum('kc,tcx->tkx', k, B['N'][T]).reshape(-1, 3); s.N = n / np.linalg.norm(n, axis=1)[:, None]; s.k = cKDTree(s.Q); s.t = np.repeat(np.arange(len(T)), len(k)); s.w = np.tile(k, (len(T), 1))

    def gap(s, p):
        """how far outside the skin, along the skin's own way out; and that way"""
        d, i = s.k.query(p, k=6); n = s.N[i]; g = ((p[:, None] - s.Q[i]) * n).sum(2); w = 1 / (d + 1e-4) ** 2; w /= w.sum(1)[:, None]; n = (n * w[..., None]).sum(1); return (g * w).sum(1), n / np.linalg.norm(n, axis=1)[:, None], d[:, 0], i[:, 0]


def net(T, n):
    e = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); return e


def weld(P): _, of = np.unique(np.round(P * 2e4).astype(int), axis=0, return_inverse=True); return of.ravel()


def smooth(x, e, of, n, it, k=.5):
    m = of.max() + 1; a = np.zeros((m,) + x.shape[1:]); c = np.bincount(of, minlength=m); np.add.at(a, of, x); a /= c.reshape((-1,) + (1,) * (x.ndim - 1)); E = of[e]; E = E[E[:, 0] != E[:, 1]]; d = np.bincount(E.ravel(), minlength=m).clip(1).reshape((-1,) + (1,) * (x.ndim - 1))
    for _ in range(it): b = np.zeros_like(a); np.add.at(b, E[:, 0], a[E[:, 1]]); np.add.at(b, E[:, 1], a[E[:, 0]]); a = a * (1 - k) + b / d * k
    return a[of]


def normals(P, T, of):
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n = np.zeros((of.max() + 1, 3)); [np.add.at(n, of[T[:, k]], f) for k in range(3)]; n = n[of]; return n / np.linalg.norm(n, axis=1).clip(1e-12)[:, None]


def fit(who, flip=True):
    A, B, D = body('lisuna'), body(who), clothes()
    if flip:
        for Q in (A, D): Q['P'] = Q['P'] * [-1, 1, 1]; Q['N'] = Q['N'] * [-1, 1, 1]; Q['J'] = SWAP[Q['J']]; Q['T'] = Q['T'][:, ::-1]
        A['O'] = A['O'][SWAP] * [-1, 1, 1]
    p, q = pairs(A, B); p, i = np.unique(np.round(p, 4), axis=0, return_index=True); warp = RBFInterpolator(p, (q[i] - p), smoothing=1.5e-3, kernel='thin_plate_spline'); print('control points', len(p)); X = D['P'] + warp(D['P']); of = weld(D['P']); e = net(D['T'], len(X)); trunk = lambda Q: ~((Q['W'] * np.isin(Q['J'], ARMS)).sum(1) > .5)[Q['T']].any(1); SA, SB = Skin(A, trunk(A)), Skin(B, trunk(B)); LA, LB = Skin(A, ~trunk(A)), Skin(B, ~trunk(B))
    # the cap over the shoulder rests on the arm; everything else on the trunk, whatever the arm beside it does
    ga, _, da, _ = SA.gap(D['P']); gl, _, dl, _ = LA.gap(D['P']); a = A['O']; sleeve = smooth(((gl > -.004) & (dl < da) & (abs(D['P'][:, 0]) > a[5][0] - .03) & (D['P'][:, 1] > a[5][1] - .10)).astype(float)[:, None], e, of, len(X), 4)[:, 0] > .5; ga = np.where(sleeve, gl, ga); print('sleeve points', int(sleeve.sum()))
    class Both:
        def gap(s, x): u, w = SB.gap(x), LB.gap(x); return [np.where(sleeve.reshape((-1,) + (1,) * (k.ndim - 1)), k2, k) for k, k2 in zip(u, w)]
    G_ = Both()
    want = np.clip(ga, .0035, .016); print('gap on Lisuna mm', np.round(np.percentile(ga, [1, 10, 50, 90]) * 1e3, 1))
    for it in range(14):
        g, n, d, _ = G_.gap(X); push = np.where(d < .05, np.maximum(0, want - g), 0); X = X + n * np.maximum(push * .8, smooth(push, e, of, len(X), 5))[:, None]; X = np.stack([np.bincount(of, X[:, k]) for k in range(3)], 1)[of] / np.bincount(of)[of][:, None]
    # it lies closer than the first one does: on the trunk the cloth rests on her, at the waist the skirt is drawn in under the sash, and the order of the layers stays
    g, n, d, _ = G_.gap(X); y = X[:, 1]; k = 1 - .45 * S(wb_ := waist(B, B['O'][7][1] + .16, B['O'][3][1] - .10) - .10, wb_ + .07, y) * (d < .09); pull = np.where(g > .005, (g - .005) * (1 - k), 0); pit = ~sleeve & (y > B['O'][3][1] - .26) & (g > .012) & (abs(n[:, 0]) > .45); pull = np.where(pit, np.maximum(pull, (g - .012) * .85), pull); X = X - n * smooth(pull, e, of, len(X), 8)[:, None]
    g, n, d, _ = G_.gap(X); push = np.where(d < .05, np.maximum(0, .003 - g), 0); X = X + n * np.maximum(push, smooth(push, e, of, len(X), 5))[:, None]; X = np.stack([np.bincount(of, X[:, k]) for k in range(3)], 1)[of] / np.bincount(of)[of][:, None]
    g, n, d, _ = G_.gap(X); print('gap on', who, 'mm', np.round(np.percentile(g, [0, 1, 10, 50, 90]) * 1e3, 1), 'inside', int((g < 0).sum()))
    D.update(X=X, of=of, e=e, gap=g, near=d, sleeve=sleeve); return A, B, D, SB


# ---------- 2. the picture's own parts (pixels of clothes.jpg, 1024 x 1536) ----------
PW, PH = 1024, 1536
HEM_L, HEM_R = [(120, 1355), (133, 1362), (170, 1385), (230, 1410), (300, 1432), (400, 1445), (490, 1452), (510, 1452)], [(560, 1433), (580, 1430), (650, 1424), (700, 1413), (800, 1385), (858, 1355), (870, 1350)]
BAND_L, BAND_R = [(120, 1282), (150, 1290), (200, 1305), (300, 1336), (400, 1352), (500, 1373), (520, 1376)], [(545, 1346), (570, 1346), (650, 1341), (700, 1331), (800, 1302), (845, 1287), (870, 1280)]
POLY = dict(sash=[(250, 598), (312, 600), (345, 605), (400, 626), (500, 640), (600, 620), (672, 598), (735, 592), (735, 677), (693, 677), (640, 690), (560, 705), (500, 712), (400, 708), (385, 705), (370, 718), (345, 725), (338, 712), (335, 760), (322, 850), (312, 930), (295, 962), (283, 935), (268, 895), (262, 935), (253, 940), (243, 888), (240, 850), (255, 790), (275, 720), (280, 705), (278, 692), (250, 692)],
            flap=[(338, 712), (400, 706), (500, 712), (568, 702), (480, 766), (400, 812), (326, 852), (322, 850)], left=[(290, 705), (262, 740), (238, 830), (229, 888), (243, 890), (243, 850), (258, 790), (278, 720)],
            drop=[(511, 322), (522, 345), (534, 368), (536, 380), (530, 393), (511, 401), (493, 393), (486, 378), (489, 364), (501, 345)], bead1=[(500, 291), (511, 282), (522, 291), (511, 302)], bead2=[(498, 312), (511, 300), (524, 312), (511, 324)])
curve = lambda q, u: np.interp(u, [k[0] for k in q], [k[1] for k in q])
hem = lambda u: np.where(u < 530, curve(HEM_L, u), curve(HEM_R, u)); bandtop = lambda u: np.where(u < 530, curve(BAND_L, u), curve(BAND_R, u))
HIDE, SASH, WEAVE, BAND, TRIM, BEAD, DROP, CORD = range(1, 9)


def parts(pic):
    def fill(k): im = Image.new('L', (PW, PH)); ImageDraw.Draw(im).polygon(POLY[k], fill=255); return np.asarray(im) > 127
    y, x = np.mgrid[:PH, :PW]; c = pic / 255; r, g, b = c[..., 0], c[..., 1], c[..., 2]; L = np.full((PH, PW), HIDE, 'u1'); line = np.interp(x, [230, 326, 400, 480, 568, 690, 720], [880, 852, 812, 766, 702, 680, 690]); L[(y > line)] = WEAVE; L[y > bandtop(x)] = BAND
    L[fill('flap') | fill('left')] = HIDE; L[fill('sash')] = SASH; red = (r - g > .22) & (r > .40) & (r > 1.75 * g) & (b < .40); red = np.asarray(Image.fromarray((red * 255).astype('u1')).filter(ImageFilter.GaussianBlur(1.1))) / 255.; f = lambda k: np.asarray(Image.fromarray((fill(k) * 255).astype('u1')).filter(ImageFilter.MaxFilter(5))) > 0
    L[f('bead1') | f('bead2')] = BEAD; L[f('drop')] = DROP
    # the patterned bands lie along three lines of the hide: the pattern's red is dyed there and nowhere else
    def along(q, w): im = Image.new('L', (PW, PH)); ImageDraw.Draw(im).line(q, fill=255, width=w, joint='curve'); return np.asarray(im) > 0
    tr = along([(290, 288), (330, 262), (420, 228), (500, 192), (570, 150), (650, 92)], 44) | along([(845, 160), (818, 250), (805, 345)], 44) | along([(805, 350), (700, 408), (600, 470), (500, 530), (400, 600), (330, 660)], 48) | along([(545, 706), (460, 752), (330, 830)], 36); return L, np.where((L == BAND) | (tr & (L != WEAVE) & (L != BEAD)), red, 0.), tr


# ---------- 3. small helpers ----------
_R = np.random.default_rng(7).random((3, 48, 48, 48))
def noise(P, f, k=0):
    from scipy.ndimage import map_coordinates; return map_coordinates(_R[k % 3], (np.asarray(P, float).T * f + 11.3 * k) % 48, order=1, mode='grid-wrap')
fbm = lambda P, f, k=0: (noise(P, f, k) + .5 * noise(P, f * 2.1, k + 1) + .25 * noise(P, f * 4.3, k + 2)) / 1.75


class Net:
    """points with everything that is carried along when an edge is cut"""
    def __init__(s, T, **a): s.T, s.a = T, a
    def n(s): return len(s.a['X'])
    def mid(s, e, t):   # new points on edges
        i, j = e.T; t = np.asarray(t, float).reshape(-1, 1)
        for k, v in s.a.items(): w = (v[i].reshape(len(e), -1) * (1 - t) + v[j].reshape(len(e), -1) * t).reshape((len(e),) + v.shape[1:]); s.a[k] = np.concatenate([v, w])
    def split(s, want):
        """every edge the test names gets a point in the middle; neighbours share it, so no cracks"""
        T = s.T; E = np.sort(T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1); u, inv = np.unique(E, axis=0, return_inverse=True); m = want(u); id_ = np.full(len(u), -1); id_[m] = s.n() + np.arange(m.sum()); s.mid(u[m], np.full(m.sum(), .5)); k = id_[inv.ravel()].reshape(-1, 3); out = []
        for t, (x, y, z) in zip(T, k):
            a, b, c = t; n = (x >= 0) + (y >= 0) + (z >= 0)
            if n == 0: out.append((a, b, c))
            elif n == 3: out += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]
            else:
                while not (x >= 0 and (n == 1 or y >= 0)): a, b, c, x, y, z = b, c, a, y, z, x
                out += [(a, x, c), (x, b, c)] if n == 1 else [(x, b, y), (a, x, y), (a, y, c)]
        s.T = np.array(out)
    def cut(s, f):
        """what lies where f < 0 goes; the edge is new points exactly on f = 0"""
        T = s.T; E = np.sort(T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1); u, inv = np.unique(E, axis=0, return_inverse=True); m = (f[u[:, 0]] < 0) != (f[u[:, 1]] < 0); id_ = np.full(len(u), -1); id_[m] = s.n() + np.arange(m.sum()); n0 = s.n(); s.mid(u[m], f[u[m, 0]] / (f[u[m, 0]] - f[u[m, 1]])); k = id_[inv.ravel()].reshape(-1, 3); out = []
        for t, (x, y, z) in zip(T, k):
            a, b, c = t; q = [f[v] >= 0 for v in t]
            if all(q): out.append((a, b, c)); continue
            if not any(q): continue
            while not (q[0] and not q[2] or (sum(q) == 1 and q[0])): a, b, c, x, y, z, q = b, c, a, y, z, x, q[1:] + q[:1]
            out += [(a, x, z)] if sum(q) == 1 else [(a, b, y), (a, y, z)]
        s.T = np.array(out); return np.arange(n0, s.n())
    def score(s, g, near):
        """points exactly on g = 0 and nothing taken away: one stuff can end there and another begin without a saw's edge"""
        T = s.T; E = np.sort(T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1); u, inv = np.unique(E, axis=0, return_inverse=True); m = ((g[u[:, 0]] < 0) != (g[u[:, 1]] < 0)) & near[u].all(1) & (np.minimum(abs(g[u[:, 0]]), abs(g[u[:, 1]])) > 1e-6); id_ = np.full(len(u), -1); id_[m] = s.n() + np.arange(m.sum()); s.mid(u[m], g[u[m, 0]] / (g[u[m, 0]] - g[u[m, 1]])); k = id_[inv.ravel()].reshape(-1, 3); out = []
        for t, (x, y, z) in zip(T, k):
            a, b, c = t; n = (x >= 0) + (y >= 0) + (z >= 0)
            if n == 0: out.append((a, b, c)); continue
            while not (x >= 0 and (n == 1 or y >= 0)): a, b, c, x, y, z = b, c, a, y, z, x
            out += [(a, x, c), (x, b, c)] if n == 1 else [(x, b, y), (a, x, y), (a, y, c)]
        s.T = np.array(out)
    def tidy(s):
        u, i = np.unique(s.T, return_inverse=True); s.T = i.reshape(-1, 3); return {k: v[u] for k, v in s.a.items()}


# ---------- 4. the skirt's sides: the picture is one photograph from the front, so on the sides the weave was pulled into stripes. There it runs back inwards instead, at its own size ----------
SIL_R, SIL_L = [(596, 677), (640, 686), (684, 698), (700, 703), (760, 724), (850, 746), (950, 765), (1100, 801), (1250, 834), (1355, 853), (1420, 850)], [(596, 320), (640, 302), (690, 288), (880, 236), (1000, 208), (1150, 180), (1290, 158), (1362, 141), (1420, 230), (1450, 400)]
def inside(q):   # pixels: folded back in at the outline
    a, b = np.interp(q[:, 1], *zip(*SIL_L)) + 5, np.interp(q[:, 1], *zip(*SIL_R)) - 7; m = q[:, 1] > 600; x = np.where(m & (q[:, 0] > b), 2 * b - q[:, 0], q[:, 0]); x = np.where(m & (x < a), 2 * a - x, x); return np.c_[x, q[:, 1]]
top_ = lambda u: np.interp(u, [230, 326, 400, 480, 568, 690, 720], [892, 864, 824, 778, 716, 694, 700])
def sides(L, UV, lab):
    U = UV * [PW, PH]; U0 = U.copy(); sk = (lab == WEAVE) | (lab == BAND); y = L[:, 1]; th = np.arctan2(L[:, 0], L[:, 2]) % (2 * np.pi); rows = np.arange(y[sk].min() + .012, np.percentile(y[sk], 99.7), .02); tab = []
    for r in rows: c, q = outline(L[sk & (abs(y - r) < .013)][:, [0, 2]]); q = np.array([np.roll(q, k) for k in range(-2, 3)]).mean(0); tab.append(c + DIR * q[:, None])
    tab = np.array(tab); tab = np.stack([np.convolve(np.pad(tab[:, i, k], 2, 'edge'), np.ones(5) / 5, 'valid') for i in range(NT) for k in (0, 1)], 1).reshape(len(rows), NT, 2); ang = np.arctan2(tab[..., 0], tab[..., 1]) % (2 * np.pi)
    ux = np.polyfit(L[sk][:, 0], U[sk][:, 0] - 0, 1); k = abs(ux[0]) * .95; new = U.copy()
    for lo in (0., np.pi):
        for ri, r in enumerate(rows):
            m = sk & (abs(y - r) <= .0101) & (th >= lo) & (th < lo + np.pi)
            if not m.any(): continue
            a = np.linspace(lo, lo + np.pi, 181); q = np.c_[np.interp(a, np.r_[ang[ri] - 2 * np.pi, ang[ri], ang[ri] + 2 * np.pi], np.tile(tab[ri, :, 0], 3)), np.interp(a, np.r_[ang[ri] - 2 * np.pi, ang[ri], ang[ri] + 2 * np.pi], np.tile(tab[ri, :, 1], 3))]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
            slope = abs(np.gradient(q[:, 0], s)); steep = np.where((slope < .62) & (abs(a - lo - np.pi / 2) < 1.2))[0]
            if len(steep) < 3: continue
            s1, s2 = s[steep[0]], s[steep[-1]]; u1, u2 = np.polyval(ux, q[steep[0], 0]), np.polyval(ux, q[steep[-1], 0]); g = 1 if u1 < 512 else -1; sm = (s1 + s2) / 2 + g * (u2 - u1) / (2 * k); sv = np.interp(th[m], a, s); i = np.where(m)[0]; w = (sv > s1) & (sv < s2); i, sv = i[w], sv[w]
            un = np.where(sv < sm, u1 + g * k * (sv - s1), u2 + g * k * (s2 - sv)); h = U0[i, 1] - bandtop(U0[i, 0]); new[i, 0] = un; new[i, 1] = U0[i, 1] + (bandtop(un) - bandtop(U0[i, 0])) * S(-420, -20, h) + np.maximum(0, (top_(un) - top_(U0[i, 0]))) * S(230, 0, U0[i, 1] - top_(U0[i, 0]))
    return inside(new) / [PW, PH]


# ---------- 5. her tears ----------
def tears(X, UV0, L, lab, O, sleeve, whole=False):
    """how far each point is from being torn away (metres, < 0 gone)"""
    U = UV0 * [PW, PH]; th = np.arctan2(X[:, 0], X[:, 2] - .0) % (2 * np.pi); R = np.hypot(X[:, 0], X[:, 2]); f = np.full(len(X), .06); sk = (lab == WEAVE) | (lab == BAND); h = (hem(U[:, 0]) - U[:, 1]) / (.882 * PH) * 1.06; tri = lambda t: abs((t % 1) * 2 - 1); ring = np.c_[np.cos(th), np.sin(th), th * 0]
    dep = -.002 + .030 * np.maximum(0, noise(ring, 3.4, 1) - .62) + .0030 * tri(th * .27 / .012)
    if whole: return np.where(((lab == HIDE) | (lab == TRIM)) & (sleeve > .5), X[:, 1] - CAPY, np.where(((lab == HIDE) | (lab == TRIM)) & (X[:, 1] < CAPY + .02) & (X[:, 1] > O[4][1] - .03), abs(O[3][0]) - .012 - abs(X[:, 0]), .06)).clip(-.06, .06)
    for c, w, d, lean in ((np.pi + .62, .062, .088, .25), (.55, .045, .055, -.2), (5.25, .028, .034, .1), (np.pi - .95, .020, .026, 0), (1.9, .022, .030, .2)):      # bites out of the hem: where round her, half as wide, how deep
        t = ((th - c + np.pi) % (2 * np.pi) - np.pi) * .27 / w; t = t - lean * t * t; dep = np.maximum(dep, d * np.clip(1 - abs(t) ** 2.2, 0, 1) * (.80 + .35 * noise(ring, 9, 2)) + (abs(t) < 1) * .008 * tri(th * .27 / .017 + .3))
    f = np.where(sk, np.minimum(f, h - dep), f)
    for c, H, w, lean in ((np.pi - 1.12, .215, .017, .10), (2 * np.pi - .75, .10, .007, -.12)):                                                                        # rips that run up from it
        q = abs(((th - c - lean * h + np.pi) % (2 * np.pi) - np.pi) * R + .003 * (tri(h / .022) - .5) + .004 * (noise(np.c_[h, h * 0, h * 0 + c], 60) - .5)); rip = np.maximum(q - w * np.clip(1 - h / H, 0, 1) ** .8, (h - H) * .5); f = np.where(sk & (h < H + .03), np.minimum(f, rip), f)
    hide = (lab == HIDE) | (lab == TRIM) | (X[:, 2] > .03) & (X[:, 1] > 1.09) & (X[:, 1] < 1.33)      # the whole back is hide, whatever the front's picture had there (the shell's outline had punched a hole)
    for (x, y, z), d, H, w, bow in ((RIB, (-.62, -.40), .044, .0070, .006), (BLADE, (-.62, .79), .036, .0075, .003)):                                               # slits in the hide: middle, direction, half length, half width
        c = np.array([x, y, z]); out = np.array([x, 0, z]) / np.hypot(x, z); side = np.cross([0, 1, 0], out); q = X - c; a, b, n = q @ side, q[:, 1], q @ out; dx, dy = np.array(d) / np.hypot(*d); u, v = a * dx + b * dy, -a * dy + b * dx; v = v + bow * (u / H) ** 2 + .0035 * (noise(np.c_[u, u * 0, u * 0 + y], 95) - .5); s = abs(v) - w * np.clip(1 - (u / H) ** 2, 0, 1) ** .7; s = np.maximum(s, (abs(u) - H) * .6); f = np.where(hide & (n > -.05), np.minimum(f, s), f)
    cap = hide & (sleeve > .5) & (abs(X[:, 0]) > .128); y0 = CAPY + .020 * noise(np.c_[X[:, 2], X[:, 2] * 0, X[:, 2] * 0], 38) + .016 * np.clip(1 - ((X[:, 2] + .035) / .022) ** 2, 0, 1); f = np.where(cap, np.minimum(f, X[:, 1] - y0), f)          # the edge of the cap over her arm
    f = np.where(hide & (sleeve < .5) & (X[:, 1] < CAPY + .02) & (X[:, 1] > O[4][1] - .03), np.minimum(f, abs(O[3][0]) - .012 - abs(X[:, 0])), f)
    return f


RIB, BLADE, CAPY = (-.112, 1.160, -.075), (.030, 1.236, .070), 1.262


def fray(A, T, new, B, rng):
    """loose strips of palm along the torn hem, and thread ends in the hide's tears: narrow ribbons, hanging"""
    e = T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2); m = np.isin(e, new).all(1); e = e[m]; k = np.sort(e, 1); u, i, n = np.unique(k, axis=0, return_index=True, return_counts=True); e = e[i[n == 1]]; X, N, lab = A['X'], A['N'], A['lab']; P, NN, UV, J, W, I = [], [], [], [], [], []; n0 = 0
    ln = np.linalg.norm(X[e[:, 0]] - X[e[:, 1]], axis=1); s = np.cumsum(ln[rng.permutation(len(e))]) if len(e) else []; o = rng.permutation(len(e)); s = np.cumsum(ln[o]); pick = o[np.searchsorted(s, np.arange(.003, s[-1], .0105))]
    for q in pick:
        a = e[q, 0]; weave = lab[a] in (WEAVE, BAND)
        if not weave and (rng.random() < .6 or min(np.linalg.norm(X[a] - RIB), np.linalg.norm(X[a] - BLADE)) > .06 and A['slv'][a] < .5): continue
        p = X[e[q]].mean(0); n = N[e[q]].mean(0); n = np.array([n[0], n[1] * .3, n[2]]); n /= np.linalg.norm(n) + 1e-9; long = rng.random() < .13; l = (rng.uniform(.006, .020) if not long else rng.uniform(.035, .072)) if weave else rng.uniform(.006, .020); w = rng.uniform(.0014, .0030) if weave else .0006
        d = np.array([0, -1, 0]) + n * rng.uniform(-.05, .5) + np.cross(n, [0, 1, 0]) * rng.normal(0, .38 if weave else .8); d /= np.linalg.norm(d); sd = np.cross(d, n); sd /= np.linalg.norm(sd) + 1e-9; u0 = rng.uniform(.06, .9); segs = 4 if long else 3; p = p - d * .006 + n * .0008
        for g in range(segs + 1):
            t = g / segs; c = p + d * l * t + n * (.10 * l * np.sin(t * 2.4)) + np.array([0, -1, 0]) * l * .25 * t * t; ww = w * (1 - .75 * t ** 3)
            for sg in (-1, 1): P.append(c + sd * sg * ww); NN.append(n); UV.append((SW0 + 2 + (u0 * .86 + (.05 if sg > 0 else 0)) * (SW1 - SW0 - 4), 60 + t * 300 + (420 if not weave else 0))); J.append(A['J'][a]); W.append(A['W'][a])
            if g: k = n0 + g * 2; I += [(k - 2, k - 1, k), (k - 1, k + 1, k)]
        n0 += (segs + 1) * 2
    return [np.array(v) for v in (P, NN, UV, J, W, I)]


# ---------- 6. her picture ----------
AW, AH, SCALE, YB = 2048, 1024, 1018., .488
SW0, SW1 = 2000, 2048
HALF = (.274, .274, .212, .212); X0 = (2, 562, 1122, 1562)


def charts(X, N, T, of):
    n = N[T].mean(1); s = np.where(abs(n[:, 0]) > 1.55 * abs(n[:, 2]) + .06, np.where(n[:, 0] > 0, 2, 3), np.where(n[:, 2] < 0, 0, 1)); E = {}; T2 = of[T]
    for i, t in enumerate(T2):
        for a, b in ((0, 1), (1, 2), (2, 0)): E.setdefault((min(t[a], t[b]), max(t[a], t[b])), []).append(i)
    nb = np.array([v[:2] for v in E.values() if len(v) >= 2])
    for _ in range(7): c = np.zeros((len(T), 4)); c[np.arange(len(T)), s] = 1.01; [np.add.at(c, nb[:, a], np.eye(4)[s[nb[:, 1 - a]]]) for a in (0, 1)]; s = c.argmax(1)
    return s


def place(X, ch): x = np.choose(ch, [X[:, 0], -X[:, 0], X[:, 2], -X[:, 2]]); return np.c_[np.take(X0, ch) + (x + np.take(HALF, ch)) * SCALE, AH - 8 - (X[:, 1] - YB) * SCALE]


LOOK = dict(aulinai=dict(hide=(.325, .262, .222), hide2=(.420, .322, .248), sash=(.350, .165, .122), weave=(.545, .496, .418), weave2=(.580, .488, .372), bark=(.235, .175, .132), dark=(.205, .168, .145), dye=(.690, .500, .205), bead=(.800, .745, .640), drop=(.760, .705, .610), cord=(.300, .235, .175), stitch=(.640, .560, .430), soil=(.270, .225, .180)))
LOOK['aulinai-before'] = dict(LOOK['aulinai'], hide=(.360, .282, .228), hide2=(.450, .338, .250), sash=(.410, .190, .135), weave=(.640, .540, .372), weave2=(.660, .505, .310), dye=(.760, .555, .225))


def bake(A, T, chart, who, whole=False):
    """every texel knows its place on her, which part of the picture it came from and how near a torn edge it is"""
    pic = np.asarray(Image.open(G + 'lisuna/clothes.jpg').convert('RGB')).astype(float); lab, red, trim = parts(pic); C = LOOK[who]; n = len(A['X']); at = np.full((AH, AW), 1e9); uv, geo = np.zeros((AH, AW, 2)), np.zeros((AH, AW, 7)); F = place(A['X'], A['ch'].astype(int)); depth = np.choose(A['ch'].astype(int), [A['X'][:, 2], -A['X'][:, 2], -A['X'][:, 0], A['X'][:, 0]]); G7 = np.c_[A['X'], A['N0'], A['f']]
    for t in T:
        x, y = F[t].T; x0, x1, y0, y1 = int(max(0, x.min() - 1.5)), int(min(AW - 1, x.max() + 2)), int(max(0, y.min() - 1.5)), int(min(AH - 1, y.max() + 2)); D = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(D) < 1e-7 or x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); a = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / D; b = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / D; w = np.stack([a, b, 1 - a - b], -1); lo = w.min(-1); pad = min(.9, 1.6 / max(1e-3, abs(D) / max(np.hypot(x[1] - x[0], y[1] - y[0]), np.hypot(x[2] - x[1], y[2] - y[1]), np.hypot(x[0] - x[2], y[0] - y[2])))); m = lo > -pad
        if not m.any(): continue
        w = np.clip(w, 0, 1); w /= w.sum(-1, keepdims=True); z = w @ depth[t] + np.where(lo < -1e-6, .5 - lo, 0); q = at[y0:y1 + 1, x0:x1 + 1]; m &= z < q
        if m.any(): q[m] = z[m]; uv[y0:y1 + 1, x0:x1 + 1][m] = w[m] @ A['UV'][t]; geo[y0:y1 + 1, x0:x1 + 1][m] = w[m] @ G7[t]
    ok = at < 1e8; u = np.clip(inside(uv[ok] * [PW, PH]) - .5, 0, [PW - 1.01, PH - 1.01]); i = u.astype(int); fr = u - i
    def tex(q): q = q.reshape(PH, PW, -1).astype(float); a, b = i[:, 0], i[:, 1]; x, y = fr[:, :1], fr[:, 1:]; return (q[b, a] * (1 - x) + q[b, a + 1] * x) * (1 - y) + (q[b + 1, a] * (1 - x) + q[b + 1, a + 1] * x) * y
    c = tex(pic) / 255; dye = tex(red)[:, 0]; k = lab[(u[:, 1] + .5).astype(int), (u[:, 0] + .5).astype(int)]; X, N0, f = geo[ok][:, :3], geo[ok][:, 3:6], geo[ok][:, 6]; lum = lambda q: q @ [.3, .59, .11]
    big = fbm(X, 13, 0); fine = fbm(X, 60, 1); sp = (k == SASH) & (X[:, 0] > .01) & (X[:, 1] < .985); c[sp] *= (Lw_ := lum(pic[lab == WEAVE] / 255).mean() / lum(pic[lab == SASH] / 255).mean()); k = np.where(sp, WEAVE, k)   # specks of sash on her right hip
    # clean hide, for where one photograph from the front was drawn out over the shoulder and round the sides
    ph = pic[300:556, 360:478]; bl = np.asarray(Image.fromarray(ph.astype('u1')).filter(ImageFilter.GaussianBlur(22))).astype(float) + 1; det = lum(ph / bl); det = np.clip(1 + (det - det.mean()) * 1.15, .4, 1.8); mir = lambda a, n: (lambda t: np.where(t < n, t, 2 * n - 1 - t))(np.floor(a).astype(int) % (2 * n)); px = 1097.
    def leather(a, b): a, b = a + .035 * (big - .5) + .010 * (fine - .5), b + .05 * (noise(X, 17, 2) - .5); return det[mir(b * px, det.shape[0]), mir(a * px, det.shape[1])]
    an = abs(N0) / (np.linalg.norm(N0, axis=1)[:, None] + 1e-9); wx, wy, wz = [v ** 4 for v in an.T]; tot = wx + wy + wz + 1e-9; own = S(.50, .80, an[:, 2]); own = np.where((k == HIDE), own, 1.)
    flat = (leather(X[:, 2], X[:, 1]) * wx + leather(X[:, 0], X[:, 2]) * wy + leather(X[:, 0], X[:, 1]) * wz) / tot
    Lm = {q: lum(pic[lab == q] / 255).mean() for q in (HIDE, SASH, WEAVE, BAND)}; t = lum(c)[:, None]; mix = lambda a, b, w: np.asarray(a) * (1 - np.asarray(w).reshape(-1, 1)) + np.asarray(b) * np.asarray(w).reshape(-1, 1); V = lambda q: np.array(C[q])
    # hide: soot-dark, in pieces that took it differently; the sinew stitches stay pale
    th = np.where(own[:, None] > .999, t / Lm[HIDE], (t / Lm[HIDE]) * own[:, None] + (flat[:, None] * (.82 + .36 * big[:, None])) * (1 - own[:, None])); st = S(.40, .56, t[:, 0]) * S(.05, .15, c[:, 0] - c[:, 2]) * own * (k == HIDE); piece = S(.42, .60, big + .35 * S(.10, .26, c[:, 0] - c[:, 1] - .10)); col = mix(V('hide'), V('hide2'), piece) * np.clip(th, .15, 2.4) ** .92; col = mix(col, V('stitch') * np.clip(t / .5, .6, 1.25), st); out = col
    # palm: bleached by sun and salt, some strands dyed with bark
    tw = t / Lm[WEAVE]; ww = mix(V('weave'), V('weave2'), S(.38, .66, big)) * np.clip(tw, .1, 1.8) ** 1.05; ww = mix(ww, V('bark') * np.clip(tw / .72, .3, 1.5), S(.80, .46, tw[:, 0]) * .75); out = np.where((k == WEAVE)[:, None], ww, out)
    out = np.where((k == SASH)[:, None], V('sash') * np.clip(t / Lm[SASH], .2, 2.6) ** .85 * (.86 + .28 * fine[:, None]), out)
    band = V('dark') * np.clip(t / (Lm[BAND] * .86), .25, 1.9) ** .95; out = np.where((k == BAND)[:, None], band, out); out = mix(out, V('dye') * np.clip(t / .40, .45, 1.45) * (.80 + .36 * fine[:, None]), dye * (.72 + .28 * S(.30, .55, fine)))
    out = np.where((k == BEAD)[:, None], V('bead') * np.clip(t / .36, .30, 1.35), out); out = np.where((k == DROP)[:, None], V('drop') * np.clip(.62 + t * .85, .5, 1.32) * (.90 + .16 * noise(X, 150, 1)[:, None]), out)
    # torn edges: raw hide pale and hairy with a dark crease behind it, broken palm ends
    soft = np.isin(k, (HIDE,)); e = f + .0012 * (fine - .5); out = mix(out, out * .55, S(.013, .004, e) * soft); out = mix(out, np.array((.47, .375, .285)) * (.75 + .5 * fine[:, None]), S(.0032, .0012, e) * soft * (abs(X[:, 0]) < .148)); wv = np.isin(k, (WEAVE, BAND)); out = mix(out, V('weave') * (.55 + .8 * noise(X, 420, 2)[:, None]), S(.0065, .0015, e) * wv * .85)
    # and the ground she has lain on: soil worked into the hem and the hide's low places
    h = X[:, 1] - YB + 9 * whole; so = (1 - .75 * whole) * (S(.20, 0, h + .10 * (big - .5)) * (.30 + .55 * fine) + .16 * S(.55, .75, big) * (fine > .45)); out = mix(out, V('soil') * np.clip(t / .36, .5, 1.3), np.clip(so, 0, .72) * np.where(k == DROP, .2, 1))
    im = np.zeros((AH, AW, 3)); im[ok] = np.clip(out, 0, 1); g = np.random.default_rng(3); a = im[:, SW0:SW1]; streak = np.repeat(g.random((1, SW1 - SW0)), AH, 0); streak = .62 + .55 * streak + .10 * g.random(a.shape[:2]); a[:] = V('weave')[None, None] * streak[..., None]; a[450:] = V('hide2') * 1.15 * streak[450:, :, None]
    # what nobody shows takes the colour beside it, so nothing bleeds in from afar
    ok[:, SW0:] = True; from scipy.ndimage import distance_transform_edt as edt; i = edt(~ok, return_distances=False, return_indices=True); im = im[i[0], i[1]]; return (im * 255).round().astype('u1')


WHOLE = {'aulinai-before'}   # the same dress before it was torn: for flashbacks to the time she was alive


def dress(who):
    out = os.environ.get('OUT', '/tmp'); whole = who in WHOLE; A, B, D, SB = fit(who); pic = np.asarray(Image.open(G + 'lisuna/clothes.jpg').convert('RGB')).astype(float); L0 = D['P']; of = D['of']; X = D['X']; lab, red, trim = parts(pic); px = np.clip((D['UV'] * [PW, PH]).astype(int), 0, [PW - 1, PH - 1]); vl = lab[px[:, 1], px[:, 0]].astype(float)
    m = np.isin(vl, (BEAD, DROP)) & (L0[:, 2] < 0); c0, c1 = L0[m].mean(0), X[m].mean(0); rig = c1 - c0 - [0, 0, .001]                                                                                    # beads and drop keep their own shape
    # small crumples left by the fit go, the folds stay: only what bends more than it did on the first body
    e = D['e']; n0 = normals(L0, D['T'], of); d = X - L0; w = np.clip(smooth(np.where(m, 1.6, 0.)[:, None], e, of, len(X), 5), 0, 1); w = np.where(m[:, None], 1., w); L1 = L0.copy()
    for q, (cx, cy), (ax, ay), deep in ((DROP, (511, 366), (27, 41), .0125), (BEAD, (511, 291), (12, 12), .0100), (BEAD, (511, 312), (14, 14), .0115)):
        u = D['UV'] * [PW, PH]; rr = ((u[:, 0] - cx) / ax) ** 2 + ((u[:, 1] - cy) / ay) ** 2; fr = (L0[:, 2] < 0) & (n0[:, 2] < 0); o = fr & (rr > 1.5) & (rr < 3.2) & (vl == HIDE); M = np.c_[L0[:, :2], np.ones(len(L0))]; pl = np.linalg.lstsq(M[o], L0[o, 2], rcond=None)[0]; i = fr & (rr < 1.45); L1[i, 2] = (M[i] @ pl) - .0006 - deep * np.sqrt(np.clip(1 - rr[i] / 1.05, 0, 1))
    X = L1 + smooth(d, e, of, len(X), 6) * (1 - w) + rig * w; n1 = normals(X, D['T'], of); uv = sides(L0, D['UV'], vl); U0 = D['UV'] * [PW, PH]; n3 = smooth(n0, e, of, len(X), 4); n3 /= np.linalg.norm(n3, axis=1)[:, None]
    # the sash goes all the way round (at the back the first picture had hide there), and the plaited rim over her hip is plait
    # (whole triangles change over, further down: a picture stretched from one place to another between two points drew zigzags)
    y = L0[:, 1]; far = abs(U0[:, 0] - (.568 + 1.071 * L0[:, 0] - .109 * y) * PW) > 45; top = lambda q: 1.056 + .006 * np.sin(q[:, 0] * 24 + .8) + .0025 * np.sin(q[:, 0] * 71); low = lambda q: .985 + .004 * np.sin(q[:, 0] * 19 + 2); bk = (y > .955) & (y < 1.085) & (L0[:, 2] > -.045) & (far | (U0[:, 1] < 596) | (L0[:, 2] > .02)) & (vl != WEAVE); on = bk & (y > low(L0)) & (y < top(L0)); vl[on] = SASH
    rm = (L0[:, 0] > 0) & (U0[:, 0] > 560) & (U0[:, 1] > 676) & (U0[:, 1] < 790) & ((abs(n3[:, 0]) > .5) | (L0[:, 2] > 0)) & (vl != HIDE); vl[rm] = WEAVE; r0, y1 = np.hypot(L0[rm, 0], L0[rm, 2]).min(), y[rm].max(); print('sash round the back', int(on.sum()), 'rim', int(rm.sum()))
    def round_(q): u = 530 - np.clip(q[:, 0] / .15, -1, 1) * 100; lo, hi = np.interp(u, [400, 500, 600, 660], [626, 640, 620, 604]) + 8, np.interp(u, [400, 500, 600, 660], [708, 712, 698, 684]) - 6; return np.c_[u, lo + np.clip((1.060 - q[:, 1]) / .076, 0, 1) * (hi - lo)]
    def rim_(q): return np.c_[540 + (np.pi / 2 - np.arctan2(q[:, 0], q[:, 2])) * 150, 815 + (np.hypot(q[:, 0], q[:, 2]) - r0 + y1 - q[:, 1]) * 1000]
    W = np.zeros((len(X), 26)); [np.add.at(W, (np.arange(len(X)), D['J'][:, k]), D['W'][:, k]) for k in range(4)]
    f = tears(X, D['UV'], L0, vl, B['O'], D['sleeve'].astype(float), whole); net_ = Net(D['T'], X=X, L=L0, UV=uv, UV0=D['UV'], N=n1, N0=n0, W=W, lab=vl, slv=D['sleeve'].astype(float), bk=bk.astype(float), rm=rm.astype(float))
    for _ in range(3):
        f = tears(net_.a['X'], net_.a['UV0'], net_.a['L'], np.round(net_.a['lab']), B['O'], net_.a['slv'], whole); q = net_.a['X']; net_.split(lambda u: (np.linalg.norm(q[u[:, 0]] - q[u[:, 1]], axis=1) > .0042) & (np.minimum(abs(f[u[:, 0]]), abs(f[u[:, 1]])) < np.maximum(.010, .55 * np.linalg.norm(q[u[:, 0]] - q[u[:, 1]], axis=1) * (abs(np.round(net_.a['lab'][u[:, 0]]) - HIDE) < .5))) | ((f[u[:, 0]] < 0) != (f[u[:, 1]] < 0)) & (np.linalg.norm(q[u[:, 0]] - q[u[:, 1]], axis=1) > .0030))
        near = np.isin(np.round(net_.a['lab'], 3), range(1, 9)); from_ = np.clip((net_.a['UV0'] * [PW, PH]).astype(int), 0, [PW - 1, PH - 1]); net_.a['lab'] = np.where(near, net_.a['lab'], lab[from_[:, 1], from_[:, 0]])
    for g in (top, low): net_.score(net_.a['L'][:, 1] - g(net_.a['L']), net_.a['bk'] > .5)
    f = tears(net_.a['X'], net_.a['UV0'], net_.a['L'], net_.a['lab'], B['O'], net_.a['slv'], whole); net_.a['f'] = f; new = net_.cut(f); net_.a['f'] = np.clip(net_.a['f'], 0, .06); net_.a['new'] = np.isin(np.arange(net_.n()), new).astype(float); of = weld(net_.a['X']); g = csr((np.ones(len(net_.T) * 2), (of[net_.T[:, [0, 1]]].ravel(), of[net_.T[:, [1, 2]]].ravel())), shape=(len(of),) * 2); _, w = connected_components(g, False); q = np.bincount(w[of[net_.T[:, 0]]], minlength=w.max() + 1); net_.T = net_.T[q[w[of[net_.T[:, 0]]]] > 250]; print('pieces', np.sort(q[q > 0])[::-1][:8]); a = net_.tidy(); T = net_.T; of = weld(a['X']); lb = lab[np.clip((a['UV0'][:, 1] * PH).astype(int), 0, PH - 1), np.clip((a['UV0'][:, 0] * PW).astype(int), 0, PW - 1)]; a['lab'] = lb
    lip = S(.012, 0, a['f']) * np.isin(lb, (HIDE,)); a['X'] = a['X'] + a['N'] * (lip * (.0030 + .0035 * noise(a['X'], 40)))[:, None] - [0, 0, 0] ; lip = S(.02, 0, a['f']) * np.isin(lb, (WEAVE, BAND)); a['X'] = a['X'] + a['N'] * (lip * .012 * (noise(a['X'], 26) - .42))[:, None]; a['N'] = normals(a['X'], T, of)
    ix = np.argsort(-a['W'], 1)[:, :4]; w4 = np.take_along_axis(a['W'], ix, 1); w4 /= w4.sum(1)[:, None]; a['J'], a['W'] = ix, w4; print('net', len(a['X']), 'points', len(T), 'triangles')
    ch = charts(a['X'], a['N'], T, of); n3 = smooth(a['N0'], net(T, len(a['X'])), of, len(of), 4); n3 /= np.linalg.norm(n3, axis=1)[:, None]; sd = (abs(n3[:, 0]) > .66) & (a['UV0'][:, 1] * PH > 722) & (a['UV0'][:, 1] * PH < 1000); red_ = a['lab'] == SASH; hip = sd[T].all(1) & red_[T].any(1)
    alt = np.where(hip, 1, 0); alt[(a['rm'][T] > .5).any(1)] = 3; mid = a['L'][T].mean(1); alt[((a['bk'][T] > .5).sum(1) >= 2) & (mid[:, 1] > low(mid)) & (mid[:, 1] < top(mid))] = 2; key = T.ravel() * 16 + np.repeat(ch + 4 * alt, 3); u, inv = np.unique(key, return_inverse=True); a = {k: v[u // 16] for k, v in a.items()}; a['ch'] = u % 4; alt = u % 16 // 4; q = a['L']
    i = alt == 1; a['UV'][i] = np.c_[540 + (q[i, 2] - q[i, 2].mean()) * 1000, a['UV0'][i, 1] * PH + 46] / [PW, PH]; i = alt == 2; a['UV'][i] = round_(q[i]) / [PW, PH]; i = alt == 3; a['UV'][i] = rim_(q[i]) / [PW, PH]; T = inv.reshape(-1, 3); im = bake(a, T, ch, who, whole); F = place(a['X'], a['ch']) / [AW, AH]
    fr = fray(a, T, np.where(a['new'] > .5)[0], B, np.random.default_rng(11)) if not whole else [np.zeros((0, k), int if k == 4 or k == 3.5 else float) for k in (3, 3, 2, 4, 4)] + [np.zeros((0, 3), int)]; P = np.concatenate([a['X'], fr[0]]); N = np.concatenate([a['N'], fr[1]]); F = np.concatenate([F, fr[2] / [AW, AH]]); J = np.concatenate([a['J'], fr[3]]); W = np.concatenate([a['W'], fr[4]]); I = np.concatenate([T, fr[5] + len(a['X'])]); print('with fringe', len(P), 'points', len(I), 'triangles')
    np.savez(out + '/dress.npz', P=P, N=N, UV=F, J=J, W=W, T=I, BP=B['P'], BT=B['T'], body=len(T)); Image.fromarray(im).save(out + '/dress.png'); return pack(who, P, N, F, J, W, I, len(T), im, out)


def pack(who, P, N, F, J, W, I, body_, im, out):
    """near: everything. far (past two and a half metres): the cloth with fewer triangles, over the same points; the loose strips stay, they are what the hem looks like against the light"""
    import subprocess, hashlib; P[:].astype('<f4').tofile(out + '/p.f32'); N.astype('<f4').tofile(out + '/n.f32'); I[:body_].astype('<u4').tofile(out + '/t.u32'); subprocess.run(['node', ROOT + '/tools/wear/lod.mjs', out + '/p.f32', out + '/n.f32', out + '/t.u32', out + '/lod.u32', str(body_), '9000', '.020'], check=True)
    q = np.fromfile(out + '/lod.u32', '<u4'); near = q[2:2 + q[0]].reshape(-1, 3); far = q[2 + q[0]:].reshape(-1, 3); near, far = np.concatenate([near, I[body_:]]), np.concatenate([far, I[body_:]]); assert len(P) < 65536
    v = np.zeros((len(P), 32), 'u1'); v[:, :12] = P.astype('<f4').view('u1').reshape(-1, 12); v[:, 12:15] = (np.clip(N, -1, 1) * 127).round().astype('i1').view('u1'); v[:, 15] = 127; v[:, 16:24] = F.astype('<f4').copy().view('u1').reshape(-1, 8); w = np.round(W * 255).astype(int); w[:, 0] += 255 - w.sum(1); v[:, 24:28] = J; v[:, 28:32] = w
    b = v.tobytes() + near.astype('<u2').tobytes() + far.astype('<u2').tobytes(); o = G + f'people/{who}-dress'; open(o + '.bin', 'wb').write(b); Image.fromarray(im).save(o + '.jpg', quality=90, optimize=True, progressive=True); pic = hashlib.sha1(open(o + '.jpg', 'rb').read()).hexdigest()[:8]
    json.dump(dict(about='Lisuna\'s dress on ' + who + ', made by tools/people/dress.py', points=len(P), near=int(near.size), far=int(far.size), rough=.78, pic=pic), open(o + '.json', 'w')); print(who, 'points', len(P), 'near', len(near), 'far', len(far), 'bytes', len(b), os.path.getsize(o + '.jpg'))


if __name__ == '__main__':
    dress(sys.argv[1])
