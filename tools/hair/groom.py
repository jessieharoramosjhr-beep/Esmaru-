"""The hairdresser's kit: a head to work on (Person), and what every style is made of: locks, single hairs, braids, knots, loose
strands, curls, a beard, the softened hairline. Each style is a file of its own in styles/ and uses only what is here
(numpy, scipy). Sources for how hair lies and falls: docs/research/HAIR-LOOK.md."""
import base64, os, sys, json, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drape import *
from strips import *
FLIP = np.array([-1., 1., -1.])
LINE_F = [[0, 48], [12, 47.5], [25, 48.5], [38, 52], [50, 58], [60, 66], [68, 76], [76, 90], [84, 98], [92, 94], [100, 84], [108, 90], [116, 106], [124, 120], [145, 134], [180, 139]]   # hairline by angle from the face, degrees down from the crown
LINE_M = [[0, 47], [12, 46.5], [22, 44.5], [32, 45], [42, 52], [50, 61], [58, 66], [66, 76], [76, 94], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]]


def worn_off(X, N, slug, gown):
    """how far their own day clothes (game/characters/wear, tools/wear) stand off the skin at every point of it, metres: 2 or 3 mm on the shoulder, up to 25 where
    a gown bridges the chest. gown is the measure used until those clothes are cut. Cut them again and the hair has to be made again to lie on them"""
    f = os.path.normpath(f'{os.path.dirname(os.path.abspath(__file__))}/../../game/characters/wear/{slug}-day')
    if not os.path.exists(f + '.bin'): return np.full(len(X), gown)
    J = json.load(open(f + '.json')); a, l = J['blocks']['points']; g = np.frombuffer(open(f + '.bin', 'rb').read()[a:a + l], np.uint8).reshape(-1, J['stride'])[:, :12].copy().view('<f4').astype(float) * FLIP
    far, near = cKDTree(g).query(X, k=16, distance_upper_bound=.034); has = np.isfinite(far); d = g[np.where(has, near, 0)] - X[:, None]; up = (d * N[:, None]).sum(2); side = np.sqrt(np.maximum((d ** 2).sum(2) - up ** 2, 0)); up = np.where(has & (side < .012), up, 0).max(1)
    k = cKDTree(X).query(X, k=24)[1]; up = up[k].max(1); return np.clip(up[k].mean(1), .001, .028) + .003         # the highest of the cloth close by, evened out, and room for the hair's own first layer


class Person:
    def __init__(s, folder, slug, line, heads=None, gown=None):
        J = s.J = json.load(open(f'{folder}/{slug}.json')); s.slug, s.name, s.age = slug, J['name'], J['age']; O = s.O = np.array([o[:3] for o in J['O']], float); v = np.frombuffer(base64.b64decode(J['v']), '<f4').reshape(-1, 16).astype(float); s.headH = J['D']['headH']; s.K = s.headH / .1992
        b0, b2, w2, tag = np.floor(v[:, 9] + .02).astype(int), np.round(v[:, 10]).astype(int), v[:, 11], np.round(v[:, 12]).astype(int); mat = tag % 32; sec = (w2 > .5) & (b2 != b0) & (b2 >= 0) & (b2 < len(O)); bone = np.where(sec, b2, b0).clip(0, len(O) - 1); P = (v[:, :3] + np.where(sec[:, None], v[:, 13:16], 0) + O[bone]) * FLIP
        T = P.reshape(-1, 3, 3); m = mat.reshape(-1, 3); tg = tag.reshape(-1, 3); bn = bone.reshape(-1, 3); skull = ((m == 0) & (tg >= 32)).all(1); arm = np.isin(bn, [4, 6, 18, 19, 20, 21]).any(1) | (bn > 25).any(1); s.o = O[2] * FLIP; s.C = s.o + [0, .0994 * s.K, 0]
        s.skull, s.cloth = T[skull], None; lie = np.isin(m, [0, 1, 3, 15]).all(1) & ~arm & (T[..., 1] > O[1][1] - .16).all(1) & ~(skull & (T[..., 1] > s.o[1] + .02).all(1)); s.lie = T[lie]; s.shade = None; me = f'{heads}/{slug}.npz'
        if heads and os.path.exists(me):                       # the head and body made for this person (tools/people); of the game's own only the clothes stay
            z = np.load(me); X, I, nh, part, W = z['P'], z['I'], int(z['nh']), z['part'], z['W']; hd = (I < nh).all(1); free = W[I][:, :, [3, 4, 5, 6, 18, 19, 20, 21]].sum(2).max(1) < .35; s.C, s.K = z['skull'][:3], float(z['skull'][3]); s.skull = X[I[hd & (part[I] == 0).all(1)]]; cloth = np.isin(m, [1, 3, 15]).all(1) & ~arm & (T[..., 1] > O[1][1] - .16).all(1) & (T[..., 1] < s.o[1] + .02).all(1); skin = ~hd & free & (X[I][..., 1] > O[1][1] - .16).all(1); s.cloth = None if gown is None else worn_off(X, z['N'], slug, gown); worn = T[cloth] if gown is None else (X + z['N'] * s.cloth[:, None])[I[skin]]      # gown: their clothes are sewn for this body and lie so close to it (metres); the game's old ones stood up to 5 cm off it, and long hair hung on those
            s.shade, s.W = (X, z['N']), W; s.face = dict(P=X[:nh], N=z['N'][:nh], I=I[hd & (part[I] == 0).all(1)], jaw=z['F'].reshape(-1, 6, 3)[:nh, 1], F=z['F'].reshape(-1, 6, 3)[:nh], UV=z['UV'][:nh], at=np.load(f'{heads}/template.npz')['hP'][:nh], own=__import__('photofit').undo((X[:nh] - z['eyes'][:, :3].mean(0) * [0, 1, 1]) * 1000, z['eyes'], slug)); s.jaw = None          # own: the same places on their own face, millimetres from between the pupils
            s.H = Head(s.C, s.skull[(s.skull[..., 1] > s.o[1] - .045 * s.K).all(1)], line, Head.cover(np.concatenate([worn, X[I[skin]], s.skull])), K=s.K); s.H.body = None; s.F = Fall(s.H); s.M, s.far, s.G, s.rng, s.loose = Mesh(), Mesh(), [], np.random.default_rng(sum(map(ord, slug))), {}; s.Q = s.shade[0]; return
        s.H = Head(s.C, s.skull[(s.skull[..., 1] > s.o[1] - .045 * s.K).all(1)], line, Head.cover(T[lie | (skull & (T[..., 1] > s.o[1] - .20).all(1))]), K=s.K); s.H.body = None; s.F = Fall(s.H)
        s.M, s.far, s.G, s.rng, s.loose = Mesh(), Mesh(), [], np.random.default_rng(sum(map(ord, slug))), {}
        Q = np.frombuffer(base64.b64decode(J['Q']), '<f4').reshape(-1, 3).astype(float); s.Q = Q * FLIP + s.o       # the 5000 points of the head the game fits to everyone

    def lock(s, x, width, col, rows=20, across=5, near=True, far=True, **k):
        if col == 6: a, b = k.get('v', (0, .985)); q = s.rng.integers(4); k = dict(k, v=((q + a) / 4, (q + b) / 4))      # one of its four tufts (atlas.py)
        L = strip(s.M, s.H, x, width, col, rows, across, **k) if near else 0
        if far: strip(s.far, s.H, x, tuple(w * 1.2 for w in width), col, max(rows // 2, 4), 3, **k)
        return L


def part_side(H, o): A, B = o['part']; return lambda d: np.where((lambda q: q[:, 0] > np.interp(q[:, 2], [B[2], A[2]], [B[0], A[0]]))(H.on_scalp(d)), 1., -1.)


def pull(P, o, roots, gathers, M=56, length=.42):
    """hair combed back from the parting, over the tops of the ears, and drawn to where it is tied. gathers: the direction of
    the tie for hair left and right of the parting. Each lock ends at its tie; returns the curves"""
    H, K = P.H, P.K; side = part_side(H, o)(roots); g = np.where(side[:, None] > 0, gathers[0], gathers[1]); ds = length / (M - 1); p = H.on_scalp(roots, .0012 * K); X = [p]; d = None; A, B = o['part']; t = np.clip((A[2] - p[:, 2]) / (A[2] - B[2]), 0, 1)[:, None]; d0 = np.arccos(np.clip((unit(roots * [0, 1, 1]) if o.get('mid') else unit(A + (B - A) * t - H.C)).__mul__(roots).sum(1), -1, 1)) * .1 * K
    if 'to' in o: d0 = swept(H, roots, o['to']) * .1 * K                                                  # no parting: what grows at the brow lies on top of what grows behind it
    D = d0.copy(); stop = np.full(len(roots), M); T = o['thick']; ear = [direction(np.array([sg * 99 * DEG]), np.array([97 * DEG]))[0] for sg in (1, -1)]
    for i in range(1, M):
        f, n = comb(H, p, side, o); to = unit(g - n * dot(g, n)); a = S(o.get('turn', (.02, .13))[0], o.get('turn', (.02, .13))[1], D)[:, None]; w = f * (1 - a) + to * a
        for e in ear: q = np.arccos(np.clip(dot(n, e[None]), -1, 1)); away = unit(n * np.cos(q) * 0 + unit(n - e * dot(n, e[None])) + UP * .8); away = unit(away - n * dot(away, n)); w = w + away * S(.40, .22, q) * 1.1
        w = unit(w); d = w if d is None else unit(mix(w, d, .55)); p = p + d * ds; D = D + ds; u = unit(p - H.C); left = np.arccos(np.clip((u * g).sum(1), -1, 1)); h = np.interp(D, T[:, 0] * K, T[:, 1] * K) * (1 - np.clip(d0 / np.maximum(D, 1e-4), 0, 1) ** 1.5) * (o['press'](u) if 'press' in o else 1) + o.get('skin', .0013) * K
        p = H.C + u * np.maximum(H.rad(u) + h, H.rad(u, True) + .0022 * K)[:, None]; X.append(p); stop = np.where((left < .13) & (stop == M), i + 1, stop)
    X = np.stack(X, 1); return [x[:max(k, 5)] for x, k in zip(X, stop)], side, d0


def swept(H, d, g):
    """how far (an angle) the hairline is behind each root, looking from where the hair is tied"""
    c = np.clip(d @ g, -1, 1); a = np.arccos(c); e = unit(d - g * c[:, None]); t = np.linspace(0, 1.9, 96); q = d[:, None] * np.cos(t)[None, :, None] + (e * c[:, None] - g * np.sin(a)[:, None])[:, None] * np.sin(t)[None, :, None]; az, th = angles(q); return t[np.argmax(th > H.hairline(az), axis=1)]


def knot(P, at, axis, W, L, n=34, ends=14, seed=5, hold=.0085):
    """hair drawn through its tie only half way: loops that stand out from the thong, one beside the other, and the ends sticking out under them.
    W: half the width of the bundle; L: how far the loops reach; hold: half the thickness where it is tied"""
    r = np.random.default_rng(seed); K = P.K; a = unit(axis); up = unit(UP - a * (UP @ a)); sd = np.cross(up, a); s = np.linspace(0, 1, 34)[:, None]; order = np.linspace(-1, 1, n) + r.normal(0, .08, n)
    for k in r.permutation(n):
        u = float(np.clip(order[k], -1, 1)); lean = r.normal(0, .16) + u * .35; l = L * (1 - .34 * u * u) * r.uniform(.86, 1.1); w = W * (1 - .25 * u * u) * r.uniform(.82, 1.1); e = unit(up + sd * lean); f = np.cross(a, e)                                        # a hairpin: out over the top, round, back in underneath
        x = at + a * (l * np.sin(np.pi * s) ** .72) + e * (np.cos(np.pi * s) * (hold * .75 + (w - hold * .75) * np.sin(np.pi * s) ** .85)) + f * (u * (hold + (W * 1.05 - hold) * np.sin(np.pi * s) ** .8)) - UP * (.010 * K * np.sin(np.pi * s) ** 2); x += (f * np.sin(np.pi * 5 * s + r.uniform(0, 6)) + a * np.cos(np.pi * 4.4 * s + r.uniform(0, 6))) * .0011 * np.sin(np.pi * s); c = x.mean(0); o = unit(x - (at + a * l * .42) + a * .004)
        P.lock(x, (.0085 * K * r.uniform(.8, 1.2), .0115 * K * r.uniform(.8, 1.2), .0080 * K), r.choice([0, 1, 4]), 20, 4, out=o, roll=r.normal(0, .15), layer=9 + abs(u), side=r.choice([-1, 1]), v=(.02, .90), smooth=0)
        for _ in range(2): wire(P.M, x[3:-3] + o[3:-3] * r.uniform(.0004, .0030) + f * r.normal(0, .0020), r.uniform(.000030, .000044), 11, H=P.H, layer=11)
    for _ in range(ends): d = unit(a * r.uniform(.25, 1.) - up * r.uniform(.35, 1.1) + sd * r.normal(0, .65)); curl(P, at + a * .004 - up * hold * .4 + sd * r.normal(0, .004), d, r.uniform(.026, .055) * K, r.uniform(.0025, .0060), r.uniform(.4, 1.1), r.uniform(0, 6), w=(.0050 * K, .0060 * K, .0012 * K), far=True)
    t = np.linspace(0, 1, 60)[:, None]; q = TAU * 3.4 * t; c = at + a * ((t - .5) * .0090 * K) + (up * np.cos(q) + sd * np.sin(q)) * (hold + .0016) * K; T = unit(np.gradient(c, axis=0)); N = unit(up * np.cos(q) + sd * np.sin(q)); tube(P.M, c, (N, np.cross(T, N)), .0017 * K, .0013 * K, 5, .05, 60, 6, layer=20, kind=CORD)      # the thong
    strip(P.far, P.H, c[::6], (.006, .006, .006), 5, 10, 2, out=N[::6], v=(0, 1), kind=CORD, layer=20, smooth=0)
    for j in (-1, 1): e = unit(-UP + sd * .55 * j + a * .35); y = c[-1] + np.linspace(0, 1, 12)[:, None] * e * .034 * K + a * .004 * np.sin(np.linspace(0, 3, 12))[:, None]; T = unit(np.gradient(y, axis=0)); N = unit(np.broadcast_to(a, T.shape) - T * dot(np.broadcast_to(a, T.shape), T)); tube(P.M, y, (N, np.cross(T, N)), .0015 * K, .0011 * K, 5, .05, 12, 5, layer=20, kind=CORD)


def tie_in(x, at, way, n=10, spread=None):
    """carry a lock from where it stops into the top of the braid"""
    p = x[-1]; d = unit(x[-1] - x[-2]); L = np.linalg.norm(at - p); t = np.linspace(0, 1, n)[:, None]; h = (2 * t ** 3 - 3 * t ** 2 + 1) * p + (t ** 3 - 2 * t ** 2 + t) * d * L * 1.1 + (-2 * t ** 3 + 3 * t ** 2) * at + (t ** 3 - t ** 2) * way * L * 1.2; return np.concatenate([x[:-1], h])


def spline(points, n=60):
    from scipy.interpolate import CubicSpline
    q = np.array(points, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1) ** .7)]; f = CubicSpline(L, q); e, _ = even(f(np.linspace(0, L[-1], 200))[None], n); return e[0]


def lay(P, x, off, start=.12):
    """keep a braid's middle its own half thickness off neck, shoulder and chest"""
    y = x.copy()
    for _ in range(14):
        y[1:-1] = y[1:-1] * .5 + (y[:-2] + y[2:]) * .25; q, n, h = P.H.lift(y, off); t = S(0, start, np.linspace(0, 1, len(y)))[:, None]; y = y * (1 - t) + q * t
    return y, n


def rests(P, path, nrm, bit, off, heights, R=.055):
    """what a braid lies on: a ball just under the skin, or the cloth over it, at each of these heights along it, moving with the bone the skin
    there moves with (the collarbones lift and roll with the arms, so a braid resting on them has to ride up too)"""
    X = P.shade[0]; low = X[:, 1] < P.o[1] - .02; X, W = X[low], P.W[low]; tr = cKDTree(X); out = []
    for h in heights:
        k = np.argmin(np.abs(path[:, 1] - h)); n = unit(nrm[max(k - 2, 0):k + 3].mean(0)); w = W[tr.query(path[k], k=14)[1]].mean(0); g = ((path[k] - n * (R + off)) * FLIP).round(4).tolist(); out.append([int(np.argmax(w)), *g, *g, R + off - .0015, 1 << bit, R])
    return out


def shoulders(P, bits, off=.008, xs=(.052, .088, .125), R=.045, half=.022):
    """the ridge of both shoulders, from the neck outward. rests() holds loose hair where it hangs with the head straight; when she looks to the side
    a lock slides from her chest or back up onto the shoulder, and without this it sinks into it and ends in one straight edge.
    half: the lock's own half thickness, for a guide is the middle of it, and what it sags between two of the guide's points"""
    X = P.shade[0]; at = (X[:, 1] < P.o[1] + .012) & (X[:, 1] > P.o[1] - .20); X, N, Q = X[at], P.shade[1][at], P.cloth[at] if P.cloth is not None else None; w = abs(P.O[3][0]) / .173; out = []
    for s in (1, -1):
        q = []
        for x in xs: m = np.abs(X[:, 0] - s * x * w) < .011; m &= X[:, 1] > np.quantile(X[m, 1], .93); q.append((X[m].mean(0) - [0, R + off, 0]) * FLIP)
        out += [[1, *q[i].round(4).tolist(), *q[i + 1].round(4).tolist(), R + off + half, bits, .02] for i in (0, 1)]
        if P.cloth is None: continue
        q = []                                                  # and the slope before it, collarbone to armpit, where a gown stands off the most
        for x in xs: m = (np.abs(X[:, 0] - s * x * w) < .012) & (N[:, 2] > .35); top = X[m, 1].max(); m &= np.abs(X[:, 1] - top + .030) < .012; n = unit(N[m].mean(0)); q.append((X[m].mean(0) + n * (Q[m].mean() - R)) * FLIP)
        out += [[1, *q[i].round(4).tolist(), *q[i + 1].round(4).tolist(), R + half, bits, .02] for i in (0, 1)]
    return out


def headband(P, tilt, lift, width=.022, rows=54, a=0., over=None):
    """a woven strap round the head, over the hair: tilt = how far down from the crown it sits at the brow, over the ears and at the nape, degrees"""
    H = P.H; az = np.linspace(-np.pi, np.pi, 73); th = np.interp(np.abs(az) / DEG, [0, 40, 95, 140, 180], tilt) * DEG; d = direction(az, th); r = H.rad(d) + np.interp(np.abs(az) / DEG, [0, 45, 95, 180], lift) * P.K
    if over is not None: r = np.maximum(r, over(d) + .0012)
    r = gaussian_filter1d(r, 2, mode='wrap'); x = H.C + d * r[:, None]; L = np.linalg.norm(np.diff(x, axis=0), axis=1).sum()
    for M, k, c in ((P.M, rows, 3), (P.far, rows // 2, 2)): strip(M, H, x, (width, width, width), 7, k, c, bulge=.06, out=d, v=(0, L / (width * 8)), bias=0, kind=CLOTH, layer=20, smooth=0)
    return th


def hair_over(P, X):
    """how far out the hair already laid stands, by direction (for a band or cap on top of it)"""
    q = np.concatenate(X) - P.H.C; az, th = angles(q); g = np.zeros((90, 180)); np.maximum.at(g, ((th / np.pi * 90).astype(int).clip(0, 89), ((az / TAU + .5) * 180).astype(int) % 180), np.linalg.norm(q, axis=1)); from scipy.ndimage import maximum_filter; g = gaussian_filter(maximum_filter(g, (5, 5), mode=('nearest', 'wrap')), 1.2, mode=('nearest', 'wrap')); return lambda d: map_coordinates(np.pad(g, ((0, 0), (2, 2)), 'wrap'), [angles(d)[1] / np.pi * 90 - .5, (angles(d)[0] / TAU + .5) * 180 - .5 + 2], order=1, mode='nearest')


def loop(top, ear, n=181):
    """the way a band goes round a head: the plane through a point above the brow (degrees down from the crown) and one behind each ear
    (degrees from the face, degrees down). Returns directions all the way round, and how far to the face's side of it a direction lies"""
    T = direction(np.array([0.]), np.array([top * DEG]))[0]; E = direction(np.array([ear[0] * DEG]), np.array([ear[1] * DEG]))[0]; w = unit(np.cross([1., 0, 0], T - E * [0, 1, 1])); w = w if w[2] > 0 else -w; k = float(T @ w); e2 = unit(T - w * k); e1 = np.cross(e2, w); t = np.linspace(-np.pi, np.pi, n)[:, None]; return w * k + np.sqrt(1 - k * k) * (e2 * np.cos(t) + e1 * np.sin(t)), (lambda d: d @ w - k)


def plait(P, d, width, sink=.0, pitch=2.7, rows=168, over=None, dive=None):
    """a narrow plait of split rush lying on the hair along directions d: closed on itself (first and last the same), or, with dive = (from, to)
    degrees down from the crown, slipping under the hair behind the ears, where its ends are tied out of sight"""
    H = P.H; r = np.maximum(H.rad(d) + .003, over(d) - sink if over else 0); r = gaussian_filter1d(r[:-1], 2.2, mode='wrap'); r = np.r_[r, r[0]]
    if dive: th = angles(d)[1] / DEG; r = np.maximum(r - .013 * P.K * S(dive[0], dive[1], th), H.rad(d) + .0015); k = np.where(th < dive[1])[0]; d, r = d[k[0]:k[-1] + 1], r[k[0]:k[-1] + 1]
    x = H.C + d * r[:, None]; f, t, L = resample(x, rows); T = unit(np.gradient(np.concatenate([f[-3:-1], f, f[1:3]]), axis=0)[2:-2]); N = unit(f - H.C); N = unit(N - T * dot(N, T)); B = np.cross(T, N); turns = round(L / (width * pitch))
    thin = .35 + .65 * S(0, .09, np.minimum(t, 1 - t)) if dive else np.ones(rows)
    for k in range(3):
        p = TAU * (turns * t + k / 3); c = f + B * (np.sin(p) * width * .27 * thin)[:, None] + N * ((np.sin(2 * p) * width * .13 + width * .22) * thin)[:, None]; Nk = unit(N + B * (np.cos(p) * .25)[:, None]); Tk = unit(np.gradient(c, axis=0)); Nk = unit(Nk - Tk * dot(Nk, Tk)); tube(P.M, c, (Nk, np.cross(Tk, Nk)), width * .27, width * .16, 5, .045, rows, 6, layer=20, v0=k * .3, kind=CORD)
    strip(P.far, H, x, (width, width, width), 5, 40, 2, bulge=.1, out=d, v=(0, 6), bias=0, kind=CORD, layer=20, smooth=0)


def ripple(P, X, amp, lam, seed, near=1., clear=None, jitter=.35):
    """loose waves in hair that is combed back and tied: they start a little way from the root, line up with their neighbours', and die out at the tie"""
    H, K, r, Y = P.H, P.K, np.random.default_rng(seed), []
    for x in X:
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; a, b = angles(x[0] - H.C); z = a / DEG; la = lam * (1 + .14 * value_noise(np.array([z / 33 + 40 + b * 2]), seed)[0]); ph = TAU * L / la + 1.6 * value_noise(np.array([z / 21 + 60 + b * 3]), seed + 1)[0] + r.normal(0, jitter); T = unit(np.gradient(x, axis=0)); N = unit(x - H.C); N = unit(N - T * dot(N, T)); B = np.cross(T, N)
        A = amp * K * S(.008, .055, L) * (1 - S(L[-1] - .045, L[-1] - .004, L)) * (1 + .30 * value_noise(np.array([z / 14 + 90]), seed + 2)[0]) * (clear(unit(x - H.C)) if clear else 1); Y.append(x + (B * np.sin(ph)[:, None] + N * (np.cos(ph) * .45 + .35)[:, None]) * A[:, None])
    return Y


def coil(P, at, axis, R, turns, W, rise, start=0., hand=1, rows=112, seed=4):
    """a thick plait wound into a knot: from the middle outward, its end tucked under"""
    a = unit(axis); e1 = unit(np.cross(UP, a)); e2 = np.cross(a, e1); t = np.linspace(0, 1, 120); ph = start + hand * TAU * turns * t; q = mix(R[0], R[1], t ** .85); way = e1 * np.cos(ph)[:, None] + e2 * np.sin(ph)[:, None]; x = at + way * q[:, None] + a * (rise * (1 - t) ** 1.3 - .016 * S(.88, 1, t))[:, None]; out = unit(a + way * (.55 * S(.25, .9, t))[:, None])
    for M, k in ((P.M, rows), (P.far, rows // 3)): braid(M, P.H, x, W, out, pitch=2.35, rows=k, seed=seed, end=False)
    return x, way, a


def curl(P, p, d, L, r, turns, ph=0., w=(.004, .008, .002), sag=.35, n=18, hairs=4, far=False):
    """a short lock that has slipped the knot and winds on itself"""
    s = np.linspace(0, 1, n)[:, None]; x = p + unit(d) * L * s - UP * L * sag * s ** 2; T = unit(np.gradient(x, axis=0)); A = unit(np.cross(T, UP + [.2, 0, .1])); B = np.cross(T, A); q = r * S(0, .4, s) * (1 - .3 * s); x = x + A * np.cos(ph + TAU * turns * s) * q + B * np.sin(ph + TAU * turns * s) * q; P.lock(x, w, P.rng.choice([2, 3]), 14, 3, layer=8, v=(0, .985), far=far)
    for _ in range(hairs): wire(P.M, x + P.rng.normal(0, .0016, 3) + s * P.rng.normal(0, .006, 3), P.rng.uniform(.000028, .00004), 9, H=P.H)


def fall(P, az, th, L, guide=None, first=(0, .3, .6), off=.0035, amp=.004, lam=.065, ph=0., w=(.0035, .0075, .0018), n=40, hairs=9, wide=.0045, strips=1, end=.0, drop=.20, rows=20, far=0, chirp=0.):
    """a long strand that has come loose at the hairline and hangs down beside the face, lying a few millimetres off the skin. drop: how soon its
    own weight turns it down; lam, amp: its waves, which open (end) and shorten (chirp) toward the tip; far: rows of it drawn from a distance"""
    H, K = P.H, P.K; d = direction(np.array([az * DEG]), np.array([th * DEG])); p = H.on_scalp(d, .0006)[0]; v = unit(np.array(first, float) * [np.sign(az), 1, 1]); ds = L * K / (n - 1); x = [p]; g = 1 - (1 - drop) ** (30 / n)
    for i in range(1, n): v = unit(mix(v, -UP, g)); q, _, _ = H.lift((x[-1] + v * ds)[None], off * min(1, i / 6)); v = unit(mix(v, unit(q[0] - x[-1]), .6)); x.append(q[0])
    x = np.array(x); x[1:-1] = gaussian_filter1d(x, 2.2, axis=0, mode='nearest')[1:-1]; s = np.linspace(0, 1, n); T = unit(np.gradient(x, axis=0)); N = unit((x - H.C) * [1, .15, 1]); N = unit(N - T * dot(N, T)); B = np.cross(T, N); a = amp * K * S(.05, .5, s) * (1 + end * s); f = ph + TAU * L * s / lam * (1 + chirp * s); y = x + B * (np.sin(f) * a)[:, None] + N * ((np.cos(f) * .5 + .5) * a)[:, None]; l0 = P.M.nl
    for j in range(strips): P.lock(y + (B * P.rng.normal(0, .0016) * S(0, .3, s)[:, None] + N * .0006 * j) * (1 + .8 * s[:, None]), w, 3 if j else P.rng.choice([2, 3]), rows, 3, layer=8, v=(0, .985), far=False, roll=P.rng.normal(0, .3), bias=.0)
    if far: strip(P.far, H, y, tuple(q * 1.2 for q in w), 2, far, 2, layer=8, v=(0, .985), bias=.0)
    for _ in range(hairs): o = P.rng.normal(0, 1, 2); q = P.rng.uniform(.82, 1.); wire(P.M, y[:max(int(n * q), 6)] + ((B * o[0] + N * abs(o[1]) * .5) * (wide * (.35 * np.sin(np.pi * np.clip(s * P.rng.uniform(.7, 1.25), 0, 1)) + .65 * s ** 1.5) + .0006)[:, None])[:max(int(n * q), 6)], P.rng.uniform(.000026, .000040), rows - 2, H=H)
    if guide is not None: P.loose.update({l: guide for l in range(l0, P.M.nl)})
    return y


def edge_hairs(P, o, n=420, long=(.006, .020), back=.35, span=180, half=(.000014, .000026)):
    """fine short hairs along the hairline"""
    H, K, r = P.H, P.K, P.rng; az = r.uniform(-span, span, n) * DEG; th = H.hairline(az) + r.normal(-1.6, 1.9, n) * DEG; d = direction(az, th); p = H.on_scalp(d); sd = part_side(H, o)(d); f, nn = comb(H, p, sd, o)
    for i in range(n):
        L = r.uniform(*long) * K * (1.5 if abs(az[i]) > .75 else 1); w = unit(f[i] + np.cross(nn[i], f[i]) * r.normal(0, .25) + np.array([0, 0, -1.]) * back + UP * .10); q = [p[i] + nn[i] * .0002]; hk = r.uniform(.2, .9)
        for j in range(1, 7): v = q[-1] + w * L / 6; u = unit(v - H.C); q.append(H.C + u * (H.rad(u[None], True)[0] + .0005 + .0024 * np.sin(np.pi * j / 6 * .9) * hk)); w = unit(w * .7 + comb(H, v[None], sd[i:i + 1], o)[0][0] * .5)
        wire(P.M, np.array(q), r.uniform(*half), 5, H=H, layer=9)


def stray(P, X, n=90, out=(.002, .008), wander=.006, half=(.000028, .000042)):
    """long hairs that have worked loose"""
    r = P.rng
    for _ in range(n):
        x = X[r.integers(len(X))]; m = len(x)
        if m < 12: continue
        a = r.integers(0, m // 3); b = r.integers(2 * m // 3, m); t = np.linspace(0, 1, b - a)[:, None]; y = x[a:b]; N = unit(y - P.H.C); T = unit(np.gradient(y, axis=0)); N = unit(N - T * dot(N, T)); B = np.cross(T, N); wire(P.M, y + N * (.002 + r.uniform(*out) * np.sin(np.pi * t * r.uniform(.6, 1.05))) + B * (r.normal(0, wander) * t + r.normal(0, .004)), r.uniform(*half), 15, H=P.H, layer=9)


def soft_line(P, o, paths, n=170, span=100, inside=(-.6, 1.3), seed=41):
    """the first centimetre of hair is never an edge: thin wisps rooted unevenly along the hairline, lying close to the skin, over the edge of the locks"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); az = r.uniform(-span, span, n) * DEG; q = direction(az, H.hairline(az) - (np.abs(r.normal(0, inside[1], n)) + inside[0]) * DEG); X = paths(q)
    for x in X: w = r.uniform(.7, 1.3) * K; m = max(int(len(x) * r.uniform(.45, 1.)), 6); P.lock(x[:m], (.0044 * w, .0056 * w, .0030 * w), 6, 10, 2, roll=r.normal(0, .2), layer=8, side=r.choice([-1, 1]), v=(0, .985), far=False)


def scalp(P, o, n=120, length=.09, seed=31, inner=2.5, paths=None, tip=False):
    """hair lying flat on the skin under everything else"""
    H = P.H; q = spread(n, lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - inner * DEG, seed, hi=1.75); sd = part_side(H, o)(q); q[:, 0] += sd * .012; q = unit(q); X = paths(q) if paths else trace(H, q, sd, dict(o, thick=np.array([[0, .0008], [.03, .0016], [.6, .0026]]), skin=.0007), np.full(len(q), length), 22)[0]
    for x in X: P.lock(x, (.020 * P.K, .024 * P.K, .003 * P.K) if tip else (.024 * P.K, .028 * P.K, .020 * P.K), P.rng.choice([0, 1, 4]), 10 if tip else 8, 3, bulge=.10, layer=0, side=P.rng.choice([-1, 1]), v=(0, .985 if tip else .60))
    return X


def write(P, out, look, hold=1, coll=None, nb=None, pic=None, cov=None, tight=0., give=None, own=False):
    """pic, cov: a picture of its own (ringlets.py) and how much of a card is hair in each of its columns; without them strands.jpg.
    tight: how much the hair right beside a point shades it, besides the hair at large (0 to 1; round curls lie in one another's shade). give: how far from its place the hair may swing at its tips, metres, and how fast, metres a second
    (HAIR16). own: every lock moves more from its own root to its own tip, whichever way it runs beside its guide; without it, by the nearest point of the guide"""
    M, F = P.M.done(), P.far.done(); H = P.H; G = np.array(P.G) if P.G else np.stack([np.linspace(P.C + [0, .1, 0], P.C + [0, -.3, -.1], 6)]); used = np.unique(np.r_[0, len(P.Q)]); up = P.Q[:, 1] > P.o[1] - .30
    n = P.shade[1] if P.shade else unit(P.Q - P.C); near = P.Q[:, 1] > P.o[1] - .42; sh = np.ones(len(P.Q)); oc, sh[near] = openness(M, H, extra=(P.Q[near], n[near]), cov=cov); of = openness(F, H, cov=cov);
    if tight: oc, of = (o * (1 - tight + tight * np.clip(openness(m, H, .0025, .012, cov=cov) * 1.35, 0, 1)) for m, o in ((M, oc), (F, of)))
    for m, o, of_ in ((M, oc, P.M), (F, of, P.far)):            # deep: {lock: share of the light}: thick wild hair is dark between its strands, more than the shade of the mass alone tells
        if getattr(of_, 'deep', None): o *= np.array([of_.deep.get(j, 1.) for j in range(m.nl)])[m.L]
    if hasattr(P.M, 'calm'):                                   # cropped hair is one surface: the shade of the whole head on it, and only a little of its own neighbour's, or every lock is a scale with a dark edge
        def even(m, o): k = m.K == HAIR; q = m.P[k]; j = cKDTree(q).query(q, 40, workers=2)[1]; o = o.copy(); o[k] = o[k] * P.M.calm + o[k][j].mean(1) * (1 - P.M.calm); return o
        F.calm = P.M.calm; M.calm = P.M.calm; oc, of = even(M, oc), even(F, of)
    gd = guides(M, G); gf = guides(F, G)
    if not P.G: gd, gf = [(a, b, w, al * 0) for a, b, w, al in (gd, gf)]
    if P.loose:                                                # only the locks that hang free move, each with its own guide; the rest is held by band and knot
        def only(M, t):
            share = np.array([t[l][1] if isinstance(t.get(l), tuple) else 1. for l in range(M.nl)])[M.L]; t = {l: g[0] if isinstance(g, tuple) else g for l, g in t.items()}; i = np.array([t.get(l, -1) for l in range(M.nl)])[M.L]; al = np.zeros(len(M.P)); f = [resample(g, 40)[0] for g in G]; al[i < 0] = M.A[i < 0]; [al.__setitem__(i == k, M.A[i == k] if own or getattr(P, 'jaw', None) is not None and k == 1 else cKDTree(f[k]).query(M.P[i == k])[1] / 39) for k in range(1, len(G)) if (i == k).any()]; return i.clip(0), i.clip(0) * 0, 1 - share, al   # guide 0 stands still
        gd, gf = only(M, P.loose), only(F, getattr(P, 'farloose', {}))
    size = pack(out, P.slug, M, oc, gd, G if P.G else None, dict(origin=(P.o * FLIP).round(5).tolist(), origins=np.round(P.O[:6], 4).tolist(), headH=round(P.headH, 5), coll=coll or [], look=look, **({'pic': pic} if pic else {}), **({'nb': nb} if nb else {}), **({'hold': hold} if hold != 1 else {}), **(dict(most=give[0], pace=give[1]) if give else {}), **({'jaw': [1, *(P.jaw * FLIP).round(5).tolist()]} if getattr(P, 'jaw', None) is not None else {})), far=(F, of, gf)); print(f'{P.slug}: near {len(M.P)} points {len(M.I)} triangles, far {len(F.P)}, {size // 1024} KB, open', np.percentile(oc, [5, 50, 95]).round(2)); np.save(f'{out}/{P.slug}-shade.npy', sh.astype('f4')); np.save(f'{out}/{P.slug}-groom.npy', {k: v for k, v in P.groom.items() if not callable(v)}, allow_pickle=True); np.savez(f'{out}/{P.slug}-mesh.npz', P=M.P, I=M.I, N=M.N, T=M.T, UV=M.UV, W=M.W, K=M.K, L=M.L, OC=oc, HW=M.HW, A=M.A)


GREY, WHITE = [.300, .290, .270], [.420, .410, .385]
DARK = dict(root=[.0095, .0064, .0050], tip=[.0190, .0120, .0084]); INK, CREAM, OCHRE, RUSH, BLUE, TWINE = [.020, .024, .045], [.42, .34, .22], [.20, .050, .022], [.26, .19, .085], [.020, .045, .16], [.14, .095, .05]


def short(P, o, roots, L, w, out=.010, turn=.30, wave=.0035, lam=.045, cols=(2, 3, 2, 0), rows=11, seed=61, far=True, layer=5, gather=0., skin=None):
    """short hair in separate tapering tufts. L: length by root; out: how far the ends stand off; turn: how far each swings aside; gather: how
    much neighbours lean together into points (hair stiff with salt, or thick with a day's oil and dust)"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); X, d0, _ = trace(H, roots, part_side(H, o)(roots), dict(o, skin=skin) if skin else o, L, 24); Y = []
    for i, x in enumerate(X):
        y = resample(x, 18)[0]; t = np.linspace(0, 1, 18)[:, None]; T = unit(np.gradient(y, axis=0)); N = unit(y - H.C); N = unit(N - T * dot(N, T)); B = np.cross(T, N); az, th = angles(roots[i]); z = az / DEG
        lean = value_noise(np.array([z / 17 + th * 3.1 + 50]), seed)[0] * .7 + r.normal(0, .45); lift = (.35 + .65 * r.random()) * (1 + .5 * value_noise(np.array([z / 23 + 70 + th * 4]), seed + 1)[0]); ph = r.uniform(0, TAU) + z * .05; s_ = t * L[i] / (lam * K)
        Y.append(y + B * (lean * turn * L[i] * t ** 1.7) + N * (out * K * lift * t ** 1.9) + (B * np.sin(ph + TAU * s_) + N * (np.cos(ph + TAU * s_) * .5)) * wave * K * S(.1, .6, t))
    if gather:
        E = np.array([y[-1] for y in Y]); C_ = E[r.choice(len(E), max(len(E) // 4, 2), replace=False)]; j = cKDTree(C_).query(E)[1]
        for i, y in enumerate(Y): t = np.linspace(0, 1, 18)[:, None]; v = C_[j[i]] - y[-1]; v *= min(1, .022 * K / (np.linalg.norm(v) + 1e-6)); y += v * gather * t ** 1.5
    for i in np.argsort(-d0):
        k = r.uniform(.8, 1.2) * K; c = r.choice(cols); P.lock(Y[i], (w[0] * k, w[1] * k, w[2] * k), c, rows, 4 if w[1] > .009 else 3, roll=r.normal(0, .22), layer=layer - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .985), bulge=.34, far=far)
    return Y, d0


def curls(P, o, roots, L, R, turns, up=.85, lean=.60, sag=.35, w=(.0026, .0050, .0012), cols=(2, 3, 3), seed=61, layer=5, second=.6, wires=2, far=.6, fringe=0., mass=0.):
    """short curly hair: every lock stands up off the scalp and winds on itself. L, R, turns: how far each reaches, how wide it winds and how often, by root;
    up, lean: how much it stands and how much it follows the way it grows; sag: its own weight; fringe: how far back from the hairline (degrees) locks
    fall forward over the brow. Neighbours lean the same way and mostly wind the same way, as curls that dried together do. Returns [(first lock, one past
    the last, root direction, the middle line)]"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); p = H.on_scalp(roots, .0003); f, n = comb(H, p, part_side(H, o)(roots), o); az, th = angles(roots); t = np.linspace(0, 1, 26)[:, None]; out = []; z = roots @ np.array([11., 7., 13.]); drift = np.stack([value_noise(z * .55 + 40 * k, seed + k) for k in range(3)], 1) * .34; hand = np.where(value_noise(z * .30 + 200, seed + 5) > -.25, 1, -1)
    if fringe: q = S(fringe, fringe * .3, (H.hairline(az) - th) / DEG) * S(74, 46, np.abs(az) / DEG); d = -UP - n * (n @ -UP)[:, None]; f = unit(mix(f, unit(d + np.stack([np.sin(az) * .25, 0 * az, 0 * az], 1)), q[:, None]))
    for i in r.permutation(len(roots)):
        l, q = L[i], R[i]; d = unit(n[i] * up + f[i] * lean + drift[i] + r.normal(0, .10, 3)); a = p[i] + d * l * t * (1 - .22 * t) + (f[i] * .55 - UP * sag) * l * t ** 2 * .6; T = unit(np.gradient(a, axis=0)); e1 = unit(np.cross(T, n[i] + [.01, .02, .03])); e2 = np.cross(T, e1); k0 = P.M.nl
        ph = r.uniform(0, TAU) + hand[i] * TAU * turns[i] * t ** .9; g = q * S(0, .30, t) * (1 + .22 * t); wind = lambda da, k: (lambda c, m: (a + (e1 * c + e2 * m) * g * k, unit((e1 * c + e2 * m) * .75 + n[i] * .55)))(np.cos(ph + da), np.sin(ph + da))
        def clear(x): u = x - H.C; m = np.linalg.norm(u, axis=1); u = u / m[:, None]; return H.C + u * np.maximum(m, H.rad(u) + .0012 + .0015 * t[:, 0])[:, None]
        k = r.uniform(.8, 1.2) * K; x, y = wind(0, 1); P.lock(clear(x), (w[0] * k, w[1] * k, w[2] * k), r.choice(cols), 14, 3, out=y, layer=layer + l * 20, side=r.choice([-1, 1]), v=(.01, .985), bulge=.26, roll=r.normal(0, .25), bias=0, smooth=0, far=r.random() < far, mass=mass)
        if r.random() < second: x, y = wind(hand[i] * r.uniform(.5, 1.1), r.uniform(1.02, 1.22)); m = r.integers(18, 26); P.lock(clear(x)[:m], (w[0] * .6 * k, w[1] * .62 * k, w[2] * .6 * k), 3, 12, 3, out=y[:m], layer=layer + 1 + l * 20, side=r.choice([-1, 1]), v=(.01, .985), bulge=.2, roll=r.normal(0, .4), bias=0, smooth=0, far=False)
        for _ in range(wires): x, y = wind(r.normal(0, .55), r.uniform(.85, 1.35)); m = r.integers(16, 26); wire(P.M, clear(x + r.normal(0, .0011, 3) * t)[:m], r.uniform(.000032, .000048), 14, H=H, layer=layer + 3)
        out.append((k0, P.M.nl, roots[i], a))
    return out


def spring(P, C_, n=6, share=.6):
    """short hair gives a little with every step: a few of the locks swing, and each of the others goes a share of the way with the nearest of them"""
    d = np.array([c[2] for c in C_]); k = [int(np.argmax(d[:, 2]))]
    for _ in range(n - 1): k.append(int(np.argmin((d @ d[k].T).max(1))))
    g0 = len(P.G); P.G += [resample(C_[i][3] if len(C_[i][3]) > 6 else C_[i][3], 6)[0] for i in k]; near = np.argmax(d @ d[k].T, axis=1)
    for c, j in zip(C_, near): P.loose.update({l: (g0 + int(j), share) for l in range(c[0], c[1])})


def beard_area(q):
    """how thick a full beard grows at a point of the face, in the coordinates of the head every face is made on: up the sideburns, over the jaw and
    chin, the moustache, down to the top of the neck; thin beside the chin, none on the lips"""
    x, y, z = q.T; ax = np.abs(x); top = np.interp(ax, [0, .012, .022, .030, .040, .050, .058, .063, .069, .075], [1.4635, 1.4625, 1.4600, 1.4535, 1.4525, 1.4600, 1.4750, 1.4980, 1.5180, 1.5180]); m = (1 - S(-.0025, .0028, y - top)) * S(1.368, 1.384, y + np.where(z < .02, .010, 0)) * S(-.035, -.012, z) * (1 - S(.0705, .0745, ax))
    lip = (np.clip(ax - .0, 0, 1) / .0285) ** 2 + ((y - 1.4395) / .0108) ** 2; return m * np.where(z > .03, S(.80, 1.10, lip), 1) * (1 - .55 * np.exp(-(((ax - .0185) / .0045) ** 2 + ((y - 1.4290) / .0040) ** 2)))


def beard(P, under=460, tufts=980, hairs=2050, length=1., curl=.0014, lam=.015, seed=71):
    """a full beard. The skin under it is painted dark (skin.py, undercoat); over that lie short wisps close to the skin, longer ones that part into
    points, and single coarse hairs that gather round those and stray from them. No strip is a full lock: a beard is many hairs with gaps between them,
    and a solid strip this short reads as a leaf. All point the way beards grow: down the sideburns and cheeks, forward off the jaw, outward from under
    the nose. The lower jaw carries what grows on it (guide 1 of the groom, moved by the speaking face; STRAND16)"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); X, N, I, J, A = (P.face[k] for k in ('P', 'N', 'I', 'jaw', 'at')); g = beard_area(A); t = X[I]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; tree = cKDTree(X[g > .02]); near = np.where(g > .02)[0]; chin = J[np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; P.jaw = chin
    under_nose = lambda a: (a[..., 1] > 1.4475) & (np.abs(a[..., 0]) < .034) & (a[..., 2] > .03)
    def roots(m, least=0., even=True, more=0.):               # spread evenly, thinner where the beard is thin
        p = area * (g * (g > least))[I].mean(1) * (1 + more * under_nose(A[I].mean(1))); i = r.choice(len(I), m * (14 if even else 1), p=p / p.sum()); w = r.dirichlet([1, 1, 1], len(i)); q, at, n, j = ((w[:, :, None] * v[I[i]]).sum(1) for v in (X, A, N, J)); d = beard_area(at).clip(.05, 1); out = np.arange(len(q))
        if even:
            out = [0]; far = np.linalg.norm(q - q[0], axis=1) * d ** .5
            for _ in range(m - 1): k = int(np.argmax(far)); out.append(k); far = np.minimum(far, np.linalg.norm(q - q[k], axis=1) * d ** .5)
        return list(zip(q[out], at[out], unit(n[out]), j[out], d[out]))
    def grow(q, a, nn, d, m, big, amp, off):                  # one hair's way from its root
        x, y, z = a; sg = np.sign(x) or 1.; lip = bool(under_nose(a)); chinny = np.exp(-(abs(x) / .026) ** 2) * (y < 1.436); low = 1 - S(1.392, 1.408, y); burn = S(1.456, 1.472, y) * (abs(x) > .05)
        v = np.array([sg * .95, -.62, .10]) if lip else np.array([sg * .10 - x * 2.5, -1., .20 + .55 * chinny + .35 * low - .30 * burn]); L = K * length * (.0135 if lip else np.interp(y, [1.38, 1.40, 1.425, 1.455, 1.50], [.013, .024, .021 + .010 * chinny, .0140, .0105])) * r.uniform(.70, 1.20) * big * d ** .25
        v = unit(v); v = unit(v - nn * (v @ nn) * .8 + nn * (.20 if lip else .32 - .16 * burn) * r.uniform(.5, 1.4) + r.normal(0, .15, 3)); c = [q - nn * .0006]; ph = r.uniform(0, TAU)
        for i in range(1, m): v = unit(mix(v, unit(np.array([0, -1., .22 + .25 * chinny])), .9 / m)); e = c[-1] + v * L / (m - 1); k = near[tree.query(e)[1]]; h = (e - X[k]) @ N[k]; c.append(e + N[k] * max(0, off * min(1, 3 * i / m) - h))
        c = np.array(c); s_ = np.linspace(0, 1, m)[:, None]; T = unit(np.gradient(c, axis=0)); o = unit(nn - T * dot(np.broadcast_to(nn, T.shape), T)); B = np.cross(T, o); turn = ph + TAU * s_ * L / (lam * K); return c + (B * np.sin(turn) + o * (.5 + .5 * np.cos(turn))) * amp * K * S(.1, .7, s_), o, L, lip
    def carry(l0, f0, j):
        k = (1, float(np.clip((j @ chin) / (chin @ chin), 0, 1.1))); P.loose.update({l: k for l in range(l0, P.M.nl)}); P.farloose = getattr(P, 'farloose', {}); P.farloose.update({l: k for l in range(f0, P.far.nl)})
    ways = []
    for q, a, nn, j, d in roots(under, .30):                  # close to the skin
        c, o, L, lip = grow(q, a, nn, d, 5, .72, curl * .5, .0007); w = K * r.uniform(.8, 1.25); l0, f0 = P.M.nl, P.far.nl; P.lock(c, (.0022 * w, .0054 * w, .0050 * w), 6, 3, 2, layer=1, side=r.choice([-1, 1]), v=(.03, .86), roll=r.normal(0, .30), far=True, out=np.broadcast_to(o.mean(0), c.shape), smooth=0, mass=.92); carry(l0, f0, j)
    for q, a, nn, j, d in roots(tufts, .08, more=.5):         # over them, standing off a little more, each at its own slant
        c, o, L, lip = grow(q, a, nn, d, 9, 1., curl, .0020 + .0016 * r.random()); w = K * r.uniform(.75, 1.30); l0, f0 = P.M.nl, P.far.nl; ways.append((q, resample(c, 9)[0])); P.lock(c, (.0014 * w, .0046 * w, .0036 * w), 6, 4, 2, layer=4 + (L / K) * 20, side=r.choice([-1, 1]), v=(.03, .97), roll=r.normal(0, .55), far=r.random() < .45, out=np.broadcast_to(o.mean(0), c.shape), smooth=0, mass=.88); carry(l0, f0, j)
    tips = cKDTree(np.array([w[0] for w in ways])); t = np.linspace(0, 1, 9)[:, None]
    for q, a, nn, j, d in roots(hairs, 0., even=False, more=1.2):
        c, o, L, lip = grow(q, a, nn, d, 9, 1.05, curl * r.uniform(.4, 1.3), .0016 + .0022 * r.random()); far, k = tips.query(q); y = ways[k][1] - ways[k][0] + q; c = resample(c, 9)[0]; c = c + (y - c + (ways[k][0] - q) * .6) * (r.uniform(.1, .75) * t ** 1.3 * (far < .007))
        l0, f0 = P.M.nl, P.far.nl; wire(P.M, c, r.uniform(.000042, .000070), 3 if L < .017 * K else 4, H=H, layer=8, out=np.broadcast_to(o.mean(0), (3 if L < .017 * K else 4, 3))); carry(l0, f0, j)


def hairs(P, paths, n, width=.004, out=(.0003, .0032), wander=.0030, half=(.000032, .000050), rows=8, layer=8):
    """single hairs among the locks: each goes along with one of them, a little to its side, and leaves it toward the tip"""
    r = P.rng
    for k in r.integers(len(paths), size=n): y = resample(paths[k], 18)[0]; m = r.integers(13, 19); y = y[:m]; t = np.linspace(0, 1, m)[:, None]; T = unit(np.gradient(y, axis=0)); N = unit(y - P.H.C); N = unit(N - T * dot(N, T)); B = np.cross(T, N); wire(P.M, y + B * (r.uniform(-1, 1) * width * P.K + r.normal(0, wander) * t ** 1.4) + N * (r.uniform(*out) * (.3 + t)), r.uniform(*half), rows, H=P.H, layer=layer)


def braid_far(P, path, W, out):
    M = Mesh(); braid(M, P.H, path, W, out, rows=30, seed=4); keep = [i for i, w in enumerate(M.wid) if w.max() == 0 and len(w) > 60]; k0 = np.cumsum([0] + [len(w) for w in M.wid])
    for i in keep: F = P.far; F.p.append(M.p[i]); F.t.append(M.t[i]); F.n.append(M.n[i]); F.uv.append(M.uv[i]); F.along.append(M.along[i]); F.wid.append(M.wid[i]); F.lock.append(np.full(len(M.wid[i]), F.nl)); F.kind.append(M.kind[i]); F.I.append(M.I[i] - k0[i] + F.k); F.layer.append(M.layer[i]); F.half.append(M.half[i]); F.k += len(M.wid[i]); F.nl += 1


def wisps(P, o, at):
    """a few thin locks too short to stay tied, at the temples and before the ears: (angle, degrees down, length)"""
    H = P.H
    for a, t, L in at:
        d = direction(np.array([a * DEG]), np.array([t * DEG])); X, _, _ = trace(H, d, np.array([np.sign(a)]), dict(o, thick=np.array([[0, .001], [.03, .004], [.6, .006]]), leave=(-.01, .02)), np.array([L]), 18); x = X[0]; s = np.linspace(0, 1, 18); x = x + np.stack([np.sign(a) * .004 * np.sin(s * 5), 0 * s, .010 * s ** 2 + .003 * np.sin(s * 6 + a)], 1); P.lock(x, (.005, .010, .003), 3, 12, 3, layer=8, v=(0, .985), far=False)
        for _ in range(5): wire(P.M, x + P.rng.normal(0, .0025, 3) + s[:, None] * P.rng.normal(0, .006, 3), .000035, 7, H=H)


SNOW = dict(root=[.410, .362, .290], tip=[.500, .452, .375], grey=.55, white=[.600, .555, .480], cord=[.105, .062, .036])      # white hair, brown cord
NIGHT = dict(root=[.0092, .0060, .0045], tip=[.0215, .0132, .0088], grey=0)                                                         # near-black
