"""Hair, step 1: grow locks on a head and let them fall.

A head of hair is a few hundred locks. Each lock is one curve from its root on the scalp to its tip. The curves are found the
way hair finds its place: it leaves the parting, is combed over the skull, and then hangs, lying on whatever hair, neck,
shoulder or cloth is under it. Nothing about a lock is drawn at random: its way, its height over the scalp and its waves are
smooth functions of where its root is, so neighbours run side by side and never cross (Jessie, 24 Dec 2026, of the first
version, where they did: "The whole hair looks a mess", "It looks like a bad tv wig").

Axes: metres, y up, the face looks along +z, the person's own left is +x.
Used by tools/hair/lisuna.py and its neighbours.                                          (numpy, scipy)"""
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, gaussian_filter, grey_opening, gaussian_filter1d
DEG = np.pi / 180; TAU = 2 * np.pi
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
dot = lambda a, b: (a * b).sum(-1, keepdims=True)
mix = lambda a, b, t: a + (b - a) * t
UP = np.array([0., 1., 0.])


def direction(az, th): az, th = np.asarray(az, float), np.asarray(th, float); return np.stack([np.sin(th) * np.sin(az), np.cos(th), np.sin(th) * np.cos(az)], -1)
def angles(v): u = unit(v); return np.arctan2(u[..., 0], u[..., 2]), np.arccos(np.clip(u[..., 1], -1, 1))


class Head:
    """the skull as a radius for every direction (with and without the ears), the hairline, and the body the hair lies on"""
    NA, NT = 180, 90

    def __init__(s, C, tris, line, body, K=1.):
        s.C, s.K, s.line = np.asarray(C, float), K, np.asarray(line, float)
        r = np.random.default_rng(5); A, B, D = tris[:, 0], tris[:, 1], tris[:, 2]; area = np.linalg.norm(np.cross(B - A, D - A), axis=1); k = r.choice(len(tris), 600000, p=area / area.sum()); u, v = r.random((2, len(k), 1)); f = u + v > 1; u, v = np.where(f, 1 - u, u), np.where(f, 1 - v, v)
        q = A[k] + (B[k] - A[k]) * u + (D[k] - A[k]) * v - s.C; az, th = angles(q); g = np.zeros((s.NT, s.NA)); np.maximum.at(g, (np.minimum((th / np.pi * s.NT).astype(int), s.NT - 1), ((az / TAU + .5) * s.NA).astype(int) % s.NA), np.linalg.norm(q, axis=1))
        while (g == 0).any(): p = np.pad(g, ((1, 1), (0, 0)), 'edge'); n = np.stack([p[:-2], p[2:], np.roll(g, 1, 1), np.roll(g, -1, 1)]); c = (n > 0).sum(0); g = np.where((g == 0) & (c > 0), n.sum(0) / np.maximum(c, 1), g)
        s.full = gaussian_filter(g, .8, mode=('nearest', 'wrap')); s.bare = gaussian_filter(grey_opening(g, (19, 15), mode='wrap'), 2.2, mode=('nearest', 'wrap'))
        s.P, s.N = body; s.tree = cKDTree(s.P)

    @staticmethod
    def cover(tris, n=240000, seed=3):
        """many points spread over triangles, with the way each faces: large triangles would leave holes in what hair lies on"""
        r = np.random.default_rng(seed); A, B, D = tris[:, 0], tris[:, 1], tris[:, 2]; x = np.cross(B - A, D - A); a = np.linalg.norm(x, axis=1); k = r.choice(len(tris), n, p=a / a.sum()); u, v = r.random((2, n, 1)); f = u + v > 1; u, v = np.where(f, 1 - u, u), np.where(f, 1 - v, v); return A[k] + (B[k] - A[k]) * u + (D[k] - A[k]) * v, x[k] / np.maximum(a[k], 1e-12)[:, None]

    def rad(s, d, ears=False):
        az, th = angles(d); return map_coordinates(np.pad(s.full if ears else s.bare, ((0, 0), (2, 2)), 'wrap'), [np.clip(th / np.pi * s.NT - .5, 0, s.NT - 1), (az / TAU + .5) * s.NA - .5 + 2], order=1, mode='nearest')

    def hairline(s, az): return np.interp(np.abs(az) / DEG, s.line[:, 0], s.line[:, 1]) * DEG          # how far down from the crown hair grows, by direction
    def on_scalp(s, d, h=0.): return s.C + d * (s.rad(d) + h)[..., None]

    def lift(s, p, off):
        """push points out of the skin (and cloth) until they stand `off` from it; also gives the surface's direction there"""
        d, i = s.tree.query(p.reshape(-1, 3), k=6, distance_upper_bound=.09); ok = np.isfinite(d); w = np.where(ok, 1 / (d ** 2 + 1e-6), 0); i = np.where(ok, i, 0); W = w.sum(1, keepdims=True)
        n = unit((s.N[i] * w[..., None]).sum(1) + 1e-12); q = p.reshape(-1, 3); h = (((q[:, None] - s.P[i]) * s.N[i]).sum(2) * w).sum(1) / np.maximum(W[:, 0], 1e-9); near = ok.any(1); push = np.where(near, np.clip(np.broadcast_to(np.asarray(off, float), p.shape[:-1]).reshape(-1) - h, 0, .03), 0)
        return (q + n * push[:, None]).reshape(p.shape), n.reshape(p.shape), np.where(near, h, 1.).reshape(p.shape[:-1])


def spread(n, accept, seed, k=30, lo=0., hi=1.9):
    """roots spread evenly over the scalp: many tries, each keeping the one farthest from the rest"""
    r = np.random.default_rng(seed); y = 1 - r.random(n * k * 3) * hi; az = r.random(len(y)) * TAU - np.pi; d = direction(az, np.arccos(np.clip(y, -1, 1))); d = d[accept(d)]; out = [d[0]]; m = np.linalg.norm(d - d[0], axis=1)
    for _ in range(n - 1): i = int(np.argmax(m)); out.append(d[i]); m = np.minimum(m, np.linalg.norm(d - d[i], axis=1))
    return np.array(out)


def comb(H, q, side, o):
    """which way hair is combed at points on the skull: away from the parting, down, and back from the forehead"""
    A, B = o['part']; v = q - H.C; n = unit(v)
    if 'to' in o: return unit(o['to'] - n * dot(o['to'][None], n)), n                                      # swept straight to where it is tied
    t = np.clip((A[2] - q[:, 2]) / (A[2] - B[2]), 0, 1)[:, None]; near = A + (B - A) * t; near = H.on_scalp(unit(n * [0, 1, 1]) if o.get('mid') else unit(near - H.C))
    a = q - near + np.stack([side * .004, 0 * side, 0 * side], 1); a = unit(a - n * dot(a, n)); f = S(o.get('front', (.0, .8))[0], o.get('front', (.0, .8))[1], n[:, 2])[:, None]
    w = a * o.get('away', 1.) - UP * o.get('down', .9) + np.array([0, 0, -1.]) * (f * o.get('back', .9) + o.get('side_back', .08)); return unit(w - n * dot(w, n)), n


def trace(H, root, side, o, length, M):
    """the first shape: combed over the skull at the height its place in the layers gives it, then straight down"""
    K = H.K; ds = length / (M - 1); p = H.on_scalp(root); X = [p]; d = None; A, B = o['part']; t = np.clip((A[2] - p[:, 2]) / (A[2] - B[2]), 0, 1)[:, None]; near = unit(A + (B - A) * t - H.C)
    d0 = np.arccos(np.clip((near * root).sum(1), -1, 1)) * .1 * K; s = np.zeros(len(root)); T = o['thick']; hh = []
    for i in range(1, M):
        f, n = comb(H, p, side, o); v = p - H.C; on = S(o.get('leave', (-.062, -.002))[0] * K, o.get('leave', (-.062, -.002))[1] * K, v[:, 1])[:, None]; want = unit(f * on - UP * (1.02 - on)); d = want if d is None else unit(mix(want, d, .45)); p = p + d * ds[:, None]; s = s + ds
        q = p - H.C; r = np.linalg.norm(q, axis=1); u = q / r[:, None]; D = d0 + s; h = np.interp(D, T[:, 0] * K, T[:, 1] * K) * (1 - np.clip(d0 / np.maximum(D, 1e-4), 0, 1) ** 1.5) + o.get('skin', .0015) * K
        need = np.maximum(H.rad(u) + h, H.rad(u, True) + np.minimum(h, .0035 * K)); r = np.where(r < need, need, mix(r, need, .8 * on[:, 0])); p = H.C + u * r[:, None]; X.append(p); hh.append(h)
    return np.stack(X, 1), d0, np.stack([hh[0] * 0] + hh, 1)


class Fall:
    """the front and the back of the body as two height maps, so hair in front lies on the chest and hair behind on the back"""
    def __init__(s, H, soft=2.2, cell=.006):
        s.x0, s.y0, s.c = -.30, .90, cell; w, h = int(.60 / cell), int(.62 / cell); q = H.P; i, j = ((q[:, 0] - s.x0) / cell).astype(int), ((q[:, 1] - s.y0) / cell).astype(int); ok = (i >= 0) & (i < w) & (j >= 0) & (j < h) & (q[:, 1] < H.C[1] - .07 * H.K)
        s.f = s.grid(i[ok], j[ok], q[ok, 2], w, h, soft); s.b = -s.grid(i[ok], j[ok], -q[ok, 2], w, h, soft)

    def grid(s, i, j, z, w, h, soft):
        g = np.full((h, w), -9.); np.maximum.at(g, (j, i), z); far = -.10
        for _ in range(5): p = np.pad(g, 1, 'edge'); n = np.max([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]], 0); g = np.where(g < -8, n, g)
        return gaussian_filter(np.where(g < -8, far, g), soft)

    def at(s, g, p): return map_coordinates(g, [(p[..., 1] - s.y0) / s.c - .5, (p[..., 0] - s.x0) / s.c - .5], order=1, mode='nearest')


def hang(H, X, body, place, off, y0, y1, rounds=30, cling=.10):
    """from ear height on, let the locks fall. Each is drawn to its own place across the chest or the back (place: how far to
    the side, by lock and height). On its way to the shoulder (y1) it moves to the farthest point it has to clear there; below
    that it hangs plumb from the last thing it lay on, drifting back in only a little (cling), so it never follows the back's
    hollows in and out. off: how far out each one lies, negative behind her."""
    n, M, _ = X.shape; out = []; L = np.linalg.norm(np.diff(X, axis=1), axis=2)[:, 0]; neck = H.C[1] - .09 * H.K
    for k in range(n):
        x = X[k]; i = int(np.argmax(x[:, 1] < y0)) or M - 1; top = x[i]; m = M - i; y = top[1] - L[k] * np.arange(m); t = S(y0, y1, y); q = np.stack([top[0] * (1 - t) + place(k, y) * t, y, np.full(m, top[2])], 1)
        sg = -1. if off[k] < 0 else 1.; lim = body.at(body.b if sg < 0 else body.f, q) * sg + abs(off[k]); lim = gaussian_filter1d(lim, 2, mode='nearest')      # out from the body is up from here on
        at = (y < y1 + .01) & (y > y1 - .05); goal = lim[at].max() if at.any() else lim[-1]; z = np.empty(m); z0 = top[2] * sg
        for j in range(m):
            if y[j] > y1: z[j] = z0 + (goal - z0) * S(y0, y1, y[j]); z[j] = max(z[j], lim[j] if y[j] < neck else -9)
            else: z[j] = max(lim[j], z[j - 1] - cling * L[k])
        q[:, 2] = z * sg; x = np.concatenate([x[:i], q]); w = x.copy(); keep = max(i - 3, 2)
        for _ in range(rounds):                                        # hair is stiff: it bridges hollows and rounds corners
            w[1:-1] = w[1:-1] * .5 + (w[:-2] + w[2:]) * .25; w[:keep] = x[:keep]; low = w[:, 1] < neck; v = w[low]
            if len(v): w[low, 2] = np.maximum(v[:, 2] * sg, body.at(body.b if sg < 0 else body.f, v) * sg + abs(off[k]) * .8) * sg
        out.append(w)
    return np.array(out)


def waves(H, X, y_ear, amp=((0, .001), (.06, .0042), (.13, .0090), (.30, .0105)), lam=.112, seed=5, front=None, tight=0., turn=np.pi):
    """heavy waves that line up from lock to lock: the phase runs with the length below the ear and changes slowly round the
    head, so crests sit side by side and turn over together. X (n, m, 3), evenly spaced. Returns the locks and their phase"""
    n, m, _ = X.shape; seg = np.linalg.norm(np.diff(X, axis=1), axis=2); L = np.concatenate([np.zeros((n, 1)), np.cumsum(seg, 1)], 1); i = np.array([int(np.argmax(x[:, 1] < y_ear)) or m - 1 for x in X]); s = L - L[np.arange(n), i][:, None]
    v = X[np.arange(n), i] - H.C; az = np.arctan2(v[:, 0], v[:, 2]) / DEG; full = np.where(az < -90, az + 360, az); shift = np.clip((full - 90) / 180, -.25, 1.25); la = lam * (1 + .07 * value_noise(full / 40 + 3, seed)) * (1 - tight * S(.10, .40, s / 1.).mean(1)); ph = TAU * s / la[:, None] + (turn * shift + .7 * value_noise(full / 28, seed + 1))[:, None]
    a = np.interp(s + .05, [q[0] for q in amp], [q[1] for q in amp]) * (1 + .22 * value_noise(full / 15, seed + 2))[:, None] * S(-.05, .03, s); t, nn, b = frames(H, X); out = X + b * (np.sin(ph) * a)[..., None] + nn * (np.cos(ph) * a * .45 + a * .35)[..., None]; return out, ph, a, full


def even(X, n):
    """the same curves with n points spaced evenly, by a smooth curve through the old ones"""
    M = X.shape[1]; L = np.concatenate([np.zeros((len(X), 1)), np.cumsum(np.linalg.norm(X[:, 1:] - X[:, :-1], axis=2), 1)], 1); out = np.zeros((len(X), n, 3))
    for i in range(len(X)):
        t = np.interp(np.linspace(0, L[i, -1], n), L[i], np.arange(M)); out[i] = np.stack([map_coordinates(X[i, :, c], [t], order=3, mode='nearest') for c in range(3)], 1)
    return out, L[:, -1]


def frames(H, X, body_mix=.0):
    """for every point: along the lock, out from the head or body, and across"""
    t = np.gradient(X, axis=1); t = unit(t); v = X - H.C; low = S(.02, -.05, v[..., 1])[..., None]; out = unit(v * np.concatenate([np.ones_like(low), 1 - low, np.ones_like(low)], 2))
    if body_mix: _, nb, hg = H.lift(X, 0.); w = (S(-.10, -.17, v[..., 1]) * S(.06, .02, hg))[..., None] * body_mix; out = unit(mix(out, nb, w))
    out = gaussian_filter1d(out, 1.5, axis=1, mode='nearest'); n = unit(out - t * dot(out, t)); return t, n, np.cross(t, n)


def value_noise(x, seed): r = np.random.default_rng(seed).uniform(-1, 1, 512); i = np.floor(x).astype(int); f = x - i; f = f * f * (3 - 2 * f); return r[i % 512] * (1 - f) + r[(i + 1) % 512] * f


def view(path, H, sets, size=520, box=None):
    """a quick look: front, side and back, the body as dots and the locks as lines shaded by depth"""
    from PIL import Image, ImageDraw
    b = box or .27; im = Image.new('RGB', (size * 3, size), (236, 234, 230)); d = ImageDraw.Draw(im); cy = H.C[1] - .115
    for k, (ax, sg, dp) in enumerate([(0, 1, 2), (2, -1, 0), (0, -1, 2)]):                             # front view: her left is on the right
        dz = {0: 1, 1: 1, 2: -1}[k]; f = lambda p: (size * k + size / 2 + p[:, ax] * sg / b * size / 2, size / 2 - (p[:, 1] - cy) / b * size / 2); q = H.P[H.N[:, dp] * dz > .0]; x, y = f(q)
        for a, c in zip(x[::2], y[::2]):
            if size * k < a < size * (k + 1) and 0 < c < size: im.putpixel((int(a), int(c)), (200, 150, 125))
        for X, col in sets:
            o = np.argsort((X[:, :, dp] * dz).mean(1))
            for i in o:
                p = X[i]; x, y = f(p); z = np.clip((p[:, dp] * dz + .1) / .2, 0, 1)
                for j in range(len(p) - 1):
                    if size * k < x[j] < size * (k + 1): d.line([x[j], y[j], x[j + 1], y[j + 1]], fill=tuple(int(c * (.35 + .65 * z[j])) for c in col), width=2)
    im.save(path, quality=90)
