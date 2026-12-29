"""Straps, buckles, buttons, purses, knives, laces, shoes: what is not cloth. Made round the finished drape, so a belt lies on the cloth it has drawn in and a
button sits where its place on the pattern has come to lie. A tailor asks for them with S.solid(solids.belt, ...), see README.md.

Every maker returns a closed shape (or an open strip) as a dict: X points (standing pose, metres), T triangles, U cloth picture in metres, W weights, mat, part."""
import copy
import numpy as np
from scipy.spatial import ConvexHull, cKDTree
import cut, body as BD

FAR_ONES = [3, 4, 5, 6, 18, 19, 20, 21, 26, 27, 8, 10, 30, 31]      # arms and shins: nothing at the waist goes with them
from body import IDLE, S as step

unit = lambda a: a / np.linalg.norm(a, axis=-1, keepdims=True).clip(1e-12)

NONE = np.zeros((0, 3), int)          # no triangles: something too small to be seen from afar


class Scene:
    """what the makers can ask: the drape, the body, where a place on a piece has come to lie"""
    def __init__(s, st, B, z, X, W, mats, parts): s.st, s.B, s.z, s.X, s.W, s.mats, s.parts = st, B, z, X, W, mats, parts; s.N = cut.normals(X, z['T']); s.P = B.put(IDLE); s.bn = cut.normals(s.P, B.T); M = B.mats(IDLE); s.O = np.einsum('jab,jb->ja', M[:, :, :3], B.O) + M[:, :, 3]
    def mat(s, cloth):
        if cloth not in s.mats: s.mats.append(cloth)
        return s.mats.index(cloth)
    def part(s, name): return s.parts.index(name)
    def number(s, piece): q = getattr(s.st, 'sheets', None) or {}; return q[piece] if piece in q else next(k for k, p in enumerate(s.st.pieces) if p.name == piece)          # sheets: laid over a finished drape (gear.sheet)
    def on(s, piece, x, y):
        """where the pattern's point (x, y) cm of a piece lies: place, outward, up along the piece, weights"""
        i = s.number(piece); T = s.z['T'][s.z['pc'][s.z['T'][:, 0]] == i]; Q = np.c_[s.z['U'], np.zeros(len(s.X))]; t, w, d = cut.nearest(np.array([[x, y, 0.]]), Q, T, 9.); q = T[t[0]]; w = w[0]
        p, n = w @ s.X[q], unit(w @ s.N[q]); a, b = s.X[q[1]] - s.X[q[0]], s.X[q[2]] - s.X[q[0]]; ua, ub = s.z['U'][q[1]] - s.z['U'][q[0]], s.z['U'][q[2]] - s.z['U'][q[0]]; k = np.linalg.solve(np.stack([ua, ub], 1), np.array([0., 1.])); up = a * k[0] + b * k[1]; up = unit(up - n * (up @ n)); return p, n, up, w @ s.W[q]
    def ons(s, piece, Q_, far=3.):
        """the same for many points at once"""
        i = s.number(piece); T = s.z['T'][s.z['pc'][s.z['T'][:, 0]] == i]; t, w, d = cut.nearest(np.c_[np.atleast_2d(Q_), np.zeros(len(Q_))], np.c_[s.z['U'], np.zeros(len(s.X))], T, max(far, getattr(s.st, 'free', 0))); q = T[t]; f = lambda a: np.einsum('ij,ijk->ik', w, a[q]); P, N = f(s.X), unit(f(s.N))
        if getattr(s.st, 'free', 0): P, N = s.past(np.atleast_2d(Q_), q, f(s.z['U']), P, N)
        return P, N, f(s.W)
    def past(s, Q_, q, U, P, N):
        """what is sewn on a piece and reaches past its edge (patch, over=): from there it hangs, off his skin"""
        D = Q_ - U; l = np.linalg.norm(D, axis=1); go = l > .25
        if not go.any(): return P, N
        X, V = s.X[q[go]], s.z['U'][q[go]]; k = np.linalg.solve(np.stack([V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]], 2), D[go][:, :, None])[:, :, 0]; way = unit((X[:, 1] - X[:, 0]) * k[:, :1] + (X[:, 2] - X[:, 0]) * k[:, 1:]); l = l[go][:, None] * .01; p = P[go] + way * np.minimum(l, .012) + unit(way * .45 + np.array([0, -.55, 0])) * np.maximum(l - .012, 0); n = N[go]
        tr = cKDTree(s.P)
        for _ in range(4): i = tr.query(p)[1]; p = p + s.bn[i] * np.clip(.011 - ((p - s.P[i]) * s.bn[i]).sum(1), 0, .02)[:, None]
        P, N = P.copy(), N.copy(); P[go] = p; N[go] = unit(n + s.bn[i]); return P, N
    def cloth_at(s, o, d, far=.4, layers=None):
        """first hit of a ray with the cloth or the body: place, outward, weights"""
        T = s.z['T']; T = T if layers is None else T[np.isin(s.z['layer'][T[:, 0]], layers)]; n0 = len(s.X); P = np.concatenate([s.X, s.P]); A = np.concatenate([T, s.B.T + n0]); W = np.concatenate([s.W, s.B.w]); N = np.concatenate([s.N, s.bn]); t, w, l = cut.rays(np.atleast_2d(o), np.atleast_2d(d), P, A, far); q = A[t]; f = lambda a: np.einsum('ij,ijk->ik', w, a[q]); return f(P), unit(f(N)), f(W), t >= 0


def shape(X, T, U, W, mat, part, thick=0., wear=.5, sway=0., far=None, air=.95, rel=None, dark=None):
    """points -> what pack.py takes: normals, tangents along the picture, lists for near and far. rel(u, v) = height in metres, dark(u, v) = shade 0..1 at a place of the shape's
    own flat picture (U, metres): then it gets room of its own in the relief picture"""
    X, T, U = np.asarray(X, float), np.asarray(T, int), np.asarray(U, float); N = cut.normals(X, T); e1, e2, a, b = X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]], U[T[:, 1]] - U[T[:, 0]], U[T[:, 2]] - U[T[:, 0]]; det = cut.cr2(a, b); det = np.where(abs(det) < 1e-12, 1e-12, det); tu, tv = (e1 * b[:, 1:] - e2 * a[:, 1:]) / det[:, None], (e2 * a[:, :1] - e1 * b[:, :1]) / det[:, None]; t = np.zeros_like(X); h = np.zeros(len(X)); [np.add.at(t, T[:, j], unit(tu)) for j in range(3)]; t -= N * (t * N).sum(1, keepdims=True)
    t = np.where(np.linalg.norm(t, axis=1, keepdims=True) < 1e-6, np.cross(N, [.3, .8, .5]), t); t = unit(t); [np.add.at(h, T[:, j], (np.cross(N[T[:, j]], t[T[:, j]]) * tv).sum(1)) for j in range(3)]; n = len(X); W = np.broadcast_to(W, (n, BD.NJ)); full = lambda v: np.broadcast_to(np.asarray(v, float), (n,)).copy()
    return dict(X=X, N=N, T=t, hand=np.where(h < 0, -1., 1.), U=U, W=np.array(W), sway=full(sway), air=full(air), mat=np.full(n, mat), part=np.full(n, part), wear=full(wear), I0=T, I1=T if far is None else np.asarray(far, int), **({} if rel is None else {'charts': [(np.arange(n), T, rel, dark)]}))


def join(*L):
    out = {k: np.concatenate([q[k] for q in L]) for k in L[0] if k not in ('I0', 'I1', 'charts')}; n = np.cumsum([0] + [len(q['X']) for q in L]); out['charts'] = [(i + a, t, r, d) for q, a in zip(L, n) for i, t, r, d in q.get('charts', [])]; out['I0'], out['I1'] = (np.concatenate([q[k] + a for q, a in zip(L, n)]) for k in ('I0', 'I1')); return out


def strip(C, Nn, Side, width, thick, U0=0., closed=False, W=None, edge=.25):
    """a strap along the line C: Nn outward, Side across. Rounded edges. -> points, triangles, picture places, index of the line's point for every point"""
    n = len(C); prof = np.array([(-.5, .0), (-.5, .6), (-.5 + edge * thick / width, 1.), (.5 - edge * thick / width, 1.), (.5, .6), (.5, .0)]); m = len(prof); X = (C[:, None] + Side[:, None] * (prof[None, :, :1] * width) + Nn[:, None] * (prof[None, :, 1:] * thick)).reshape(-1, 3); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    v = np.r_[0, np.cumsum(np.linalg.norm(np.diff(prof * [width, thick], axis=0), axis=1))]; U = np.stack([np.repeat(U0 + d, m), np.tile(v, n)], 1); k = n if closed else n - 1; i, j = np.meshgrid(np.arange(k), np.arange(m - 1), indexing='ij'); a, b = (i * m + j).ravel(), (((i + 1) % n) * m + j).ravel(); T = np.concatenate([np.stack([a, b, a + 1], 1), np.stack([a + 1, b, b + 1], 1)]); nn = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); out = np.repeat(Nn, m, 0)[T[:, 0]]
    if (nn * out).sum() < 0: T = T[:, ::-1]
    return X, T, U, np.repeat(np.arange(n), m)


def strap_far(T, n, step_=3, corners=(0, 2, 3, 5), m=6):
    """a strap from strip() as one sees it from afar: every third place along it and four of its six corners. T: its triangles near by, for which way round they go; n: places along it"""
    r = np.unique(np.r_[np.arange(0, n - 1, step_), n - 1]); c = np.asarray(corners); a, b = np.meshgrid(np.arange(len(r) - 1), np.arange(len(c) - 1), indexing='ij'); a, b = a.ravel(), b.ravel(); p, q, p1, q1 = r[a] * m + c[b], r[a + 1] * m + c[b], r[a] * m + c[b + 1], r[a + 1] * m + c[b + 1]
    F = np.concatenate([np.stack([p, q, p1], 1), np.stack([p1, q, q1], 1)]); return F if T[0][1] - T[0][0] == m else F[:, ::-1]


def tube(C, r, k=6, U0=0.):
    """a round cord along a line"""
    n = len(C); t = unit(np.gradient(C, axis=0)); a = np.cross(t, [0, 1, .01]); a = unit(np.where(np.linalg.norm(a, axis=1, keepdims=True) < .2, np.cross(t, [1, 0, 0]), a)); b = np.cross(t, a); an = np.arange(k + 1) * 2 * np.pi / k; r = np.broadcast_to(r, (n,))[:, None, None]; X = (C[:, None] + r * (a[:, None] * np.cos(an)[None, :, None] + b[:, None] * np.sin(an)[None, :, None])).reshape(-1, 3); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; U = np.stack([np.repeat(U0 + d, k + 1), np.tile(an * float(np.mean(r)), n)], 1)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(k), indexing='ij'); p, q = (i * (k + 1) + j).ravel(), ((i + 1) * (k + 1) + j).ravel(); return X, np.concatenate([np.stack([p, p + 1, q], 1), np.stack([p + 1, q + 1, q], 1)]), U


def lathe(prof, k=10):
    """a turned shape round +z: prof = (radius, height) from the rim to the top"""
    prof = np.asarray(prof, float); m = len(prof); an = np.arange(k + 1) * 2 * np.pi / k; X = np.stack([np.outer(prof[:, 0], np.cos(an)), np.outer(prof[:, 0], np.sin(an)), np.repeat(prof[:, 1:], k + 1, 1)], 2).reshape(-1, 3); i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); p, q = (i * (k + 1) + j).ravel(), ((i + 1) * (k + 1) + j).ravel(); T = np.concatenate([np.stack([p, p + 1, q], 1), np.stack([p + 1, q + 1, q], 1)]); return X, T, X[:, :2] + .1


def frame(n, up): n = unit(n); up = unit(up - n * (up @ n)); return np.stack([np.cross(up, n), up, n])          # rows: right, up, out


# ---------------------------------------------------------------- what a tailor asks for
def belt(st, B, z, X, W, mats, parts, y, cloth, part, width=3.2, thick=2.4, tilt=0., layers=None, tail=16., tail_at=-14., metal=None, side=-1, gap=.0, over=()):
    """a strap drawn tight round the body at height y (cm), with its buckle in front and the end tucked under and hanging. metal: the buckle's Fabric; over: names of pieces that hang in front of it"""
    s = Scene(st, B, z, X, W, mats, parts); k = 96; f = np.linspace(0, 2 * np.pi, k, endpoint=False); M = B.mats(IDLE)[11]; c = M[:, :3] @ np.array([0, y * .01, 0]) + M[:, 3]; zc = s.P[(abs(s.P[:, 1] - c[1]) < .01) & B.torso][:, 2]; c[2] = (zc.max() + zc.min()) / 2; dirs = np.stack([np.sin(f), np.zeros(k), np.cos(f)], 1); hs = np.linspace(-.42, .42, 5) * width * .01; R = np.zeros(k); T = z['T']; reg = z['region'][T[:, 0]]; T = T[(reg == 0) | (reg >= 3)]
    if layers is not None: T = T[np.isin(z['layer'][T[:, 0]], layers)]
    if over: T = T[~np.isin(z['pc'][T[:, 0]], [i for i, p in enumerate(st.pieces) if p.name in over])]
    P = np.concatenate([X, s.P]); A = np.concatenate([T, B.T[B.torso[B.T].all(1)] + len(X)]); Ws = np.concatenate([W, B.w])
    for h in hs:                                                                         # the outermost cloth in every direction
        o = c + np.array([0, h, 0]) + dirs * .45; o[:, 1] += tilt * dirs[:, 2] * .15; t, w, d = cut.rays(o, -dirs, P, A, .45); r = np.where(t >= 0, .45 - d, 0); R = np.maximum(R, r)
    q = np.c_[np.sin(f) * R, np.cos(f) * R]; h = ConvexHull(q); hv = q[h.vertices]; an = np.arctan2(hv[:, 0], hv[:, 1]); o = np.argsort(an); an, hv = an[o], hv[o]; a3, h3 = np.r_[an - 2 * np.pi, an, an + 2 * np.pi], np.concatenate([hv] * 3); ff = np.linspace(-np.pi, np.pi, 1441); line = np.stack([np.interp(ff, a3, h3[:, i]) for i in (0, 1)], 1); hull = np.interp(np.angle(np.exp(1j * f)), ff, np.linalg.norm(line, axis=1)); r = .72 * hull + .28 * np.maximum(R, hull - .012) + gap * .01      # taut, but leather gives a little into the hollows
    C = c + dirs * r[:, None]; C[:, 1] += tilt * dirs[:, 2] * .15; tan = unit(np.roll(C, -1, 0) - np.roll(C, 1, 0)); up = np.array([0, 1., 0]); nn = unit(np.cross(up, tan)); nn = np.where(((nn * dirs).sum(1) < 0)[:, None], -nn, nn); sd = unit(np.cross(tan, nn)); sd = np.where((sd[:, 1] < 0)[:, None], -sd, sd)
    # it goes with what lies under it
    j = cKDTree(P[np.unique(A)]).query(C, k=12)[1]; Wc = Ws[np.unique(A)][j].mean(1); Wc[:, FAR_ONES] = 0; Wc /= Wc.sum(1, keepdims=True); ker = np.exp(-.5 * (np.arange(-9, 10) / 4.) ** 2); ker /= ker.sum(); Wc = sum(k_ * np.roll(Wc, i, 0) for i, k_ in zip(range(-9, 10), ker))
    cl = np.r_[np.arange(k), 0]; x, t, u, at = strip(C[cl], nn[cl], sd[cl], width * .01, thick * 1e-3); mt, pt = s.mat(cloth), s.part(part); wm = width * .01; per = np.linalg.norm(np.diff(C[cl], axis=0), axis=1).sum(); worn = lambda a, b: .0004 * np.sin(a * 210 + 5 * np.sin(b * 160)) * np.exp(-((np.minimum(a, per - a)) / .05) ** 2)       # leather creases beside the buckle
    line = lambda a, b: -.0005 * np.exp(-((np.minimum(b, wm + 2 * thick * 1e-3 - b) - thick * 1e-3 - .004) / .0007) ** 2) + worn(a, b); out = [shape(x, t, u, Wc[cl][at], mt, pt, wear=.55, rel=line)]
    if tail:                                                                             # the long end: over the belt beside the buckle, down behind it and hanging
        i0 = int(round(tail_at / 360 * k * 1.)) % k; L = tail * .01; n = 13; e = np.linspace(0, 1, n); p0 = C[i0] + nn[i0] * thick * 1.2e-3; ax = tan[i0] * np.sign(tan[i0][0] * side or 1); pts = p0 + np.outer(np.minimum(e * L, .012), ax) + np.outer(np.minimum(e * L, .02), [0, .0, 0]); drop = np.maximum(e * L - .012, 0); pts[:, 1] -= drop; tt = cut.nearest(pts, P, A, .1)
        for _ in range(8):
            t_, w_, d_ = cut.nearest(pts, P, A, .1); q_ = np.einsum('ij,ijk->ik', w_, P[A[t_]]); m_ = unit(np.einsum('ij,ijk->ik', w_, np.concatenate([s.N, s.bn])[A[t_]])); push = np.maximum(thick * .6e-3 - d_, 0); push = np.convolve(np.pad(push, 2, 'edge'), [.1, .25, .3, .25, .1], 'valid') + .3 * np.maximum(push, 0); pts = pts + m_ * push[:, None]
        if getattr(st, 'learn', None):                                                   # over an apron's gathers it lies as a strap does: across their tops, not down into them
            hi = np.max([(lambda q: np.where(q[0] >= 0, .12 - q[2], -.05))(cut.rays(pts + nn[i0] * .12 + sd_ * width * .0045 * tan[i0], np.repeat(-nn[i0][None], n, 0), P, T, .17)) for sd_ in (-1, 0, 1)], 0) + thick * .7e-3
            hi = np.maximum.reduce([np.roll(np.pad(hi, 2, 'edge'), k_)[2:-2] for k_ in (-1, 0, 1)]); hi = np.convolve(np.pad(hi, 2, 'edge'), [.1, .25, .3, .25, .1], 'valid'); pts = pts + nn[i0] * (np.maximum(hi, 0) * step(.0, .2, e))[:, None]
        tn = unit(np.gradient(pts, axis=0)); on = unit(np.cross(tn, unit(np.cross(nn[i0], tn)))); on = np.where(((on @ nn[i0]) < 0)[:, None], -on, on); sd2 = np.cross(tn, on); wd = width * .0095 * np.minimum(1, np.sqrt(np.clip((1 - e) * 9, .02, 1))); x, t, u, at = strip(pts, on, sd2, 1., thick * .9e-3); x = pts[at] + (x - pts[at] - on[at] * ((x - pts[at]) * on[at]).sum(1, keepdims=True)) * wd[at][:, None] + on[at] * ((x - pts[at]) * on[at]).sum(1, keepdims=True)
        tj, wj, _ = cut.nearest(pts, P, A, .1); Wt = np.einsum('ij,ijk->ik', wj, Ws[A[tj]]); f1 = step(0, .5, e)[:, None]; Wt = Wc[i0] * (1 - f1) + Wt * f1; out.append(shape(x, t, u * [1, width * .019] + [.3, 0], Wt[at], mt, pt, wear=.6, sway=(e * .55 if not getattr(st, 'learn', None) else np.einsum('ij,ij->i', wj, np.r_[st.swayed, np.zeros(len(s.P))][A[tj]]))[at]))      # on a long skirt it swings as the cloth beneath it does
    if metal is not None:
        bw, bh = width * .0125, width * .0136; i = 0; F = frame(nn[i], sd[i]); an = np.linspace(0, 2 * np.pi, 21); sq = lambda c_: np.sign(c_) * np.abs(c_) ** .55; loop = np.stack([sq(np.cos(an)) * bw * .5, sq(np.sin(an)) * bh * .5, np.full(21, thick * 1.25e-3)], 1) @ F + C[i]; x, t, u = tube(loop, .0019, 6); out.append(shape(x, t, u, Wc[i], s.mat(metal), pt, wear=.6)); pin = np.stack([np.linspace(-bw * .5, bw * .52, 5), np.zeros(5), np.array([.8, 1.5, 1.7, 1.7, 1.4]) * thick * 1e-3], 1) @ F + C[i]; x, t, u = tube(pin, .0013, 5); out.append(shape(x, t, u, Wc[i], s.mat(metal), pt, wear=.5))
    return join(*out)


def drawcord(st, B, z, X, W, mats, parts, y, cloth, part, thick=6.4, tilt=0., layers=None, ends=((-13., 8.5), (14., 9.5)), knot=1.25, k=6, turns=.0125, sink=.35):
    """a laid cord drawn tight round the waist at height y (cm) and tied in front: the ring lies in the gathers it makes, a small flat knot, and two ends that hang down on the cloth, each
    with a knot of its own against fraying. ends: (degrees from the middle where it hangs, + his left; length in cm; how many knots, 1 if not said); thick in mm; turns: metres of cord to one turn of its strands"""
    s = Scene(st, B, z, X, W, mats, parts); n = 96; f = np.linspace(0, 2 * np.pi, n, endpoint=False); M = B.mats(IDLE)[11]; c = M[:, :3] @ np.array([0, y * .01, 0]) + M[:, 3]; zc = s.P[(abs(s.P[:, 1] - c[1]) < .01) & B.torso][:, 2]; c[2] = (zc.max() + zc.min()) / 2; dirs = np.stack([np.sin(f), np.zeros(n), np.cos(f)], 1); r0 = thick * .5e-3; T = z['T']; reg = z['region'][T[:, 0]]; T = T[(reg == 0) | (reg >= 3)]
    if layers is not None: T = T[np.isin(z['layer'][T[:, 0]], layers)]
    P = np.concatenate([X, s.P]); A = np.concatenate([T, B.T[B.torso[B.T].all(1)] + len(X)]); Ws = np.concatenate([W, B.w]); R = []
    for h in np.linspace(-.6, .6, 5) * r0: o = c + np.array([0, h, 0]) + dirs * .45; o[:, 1] += tilt * dirs[:, 2] * .15; t, w, d = cut.rays(o, -dirs, P, A, .45); R.append(np.where(t >= 0, .45 - d, 0))
    R = np.max(R, 0); ker = np.exp(-.5 * (np.arange(-6, 7) / 2.4) ** 2); ker /= ker.sum(); mean = sum(a * np.roll(R, i) for i, a in zip(range(-6, 7), ker)); r = np.maximum(mean, R - .0012) + r0 * (1 - sink); r = sum(a * np.roll(r, i) for i, a in zip((-1, 0, 1), (.25, .5, .25)))      # it lies in the gathers, over the highest of them it bites in
    C = c + dirs * r[:, None]; C[:, 1] += tilt * dirs[:, 2] * .15; j = cKDTree(P[np.unique(A)]).query(C, k=5)[1]; Wc = Ws[np.unique(A)][j].mean(1); Wc[:, FAR_ONES] = 0; Wc /= Wc.sum(1, keepdims=True); Wc = sum(a * np.roll(Wc, i, 0) for i, a in zip((-2, -1, 0, 1, 2), (.1, .25, .3, .25, .1)))
    mt, pt = s.mat(cloth), s.part(part); laid = lambda a, b: .00042 * (np.abs(np.sin(np.pi * (a / turns + b * 3 / (2 * np.pi * r0)))) ** .55 - .62) * (r0 / .0032)                      # three strands laid round each other
    dark = lambda a, b: .45 * np.exp(-(np.sin(np.pi * (a / turns + b * 3 / (2 * np.pi * r0))) / .22) ** 2); cl = np.r_[np.arange(n), 0]
    def coarse(n_, a=3):                                                 # the same cord for the far picture: every third ring, half the sides
        i = np.r_[np.arange(0, n_ - 1, a), n_ - 1]; T_ = []; [T_.extend(((p * (k + 1) + j, p * (k + 1) + j + 2, q * (k + 1) + j), (p * (k + 1) + j + 2, q * (k + 1) + j + 2, q * (k + 1) + j))) for p, q in zip(i[:-1], i[1:]) for j in range(0, k, 2)]; return np.array(T_)
    def rope(C_, r_, Wr, U0, wear=.5, sway=0.):
        x, t, u = tube(C_, r_, k, U0); return shape(x, t, u, np.repeat(Wr, k + 1, 0), mt, pt, wear=wear, sway=np.repeat(sway, k + 1) if np.ndim(sway) else sway, far=coarse(len(C_)), rel=laid, dark=dark)
    x, t, u = tube(np.concatenate([C[-1:], C[cl], C[1:2]]), r0, k); x, u = x[k + 1:-(k + 1)], u[k + 1:-(k + 1)]; t = t[(t < len(x)).all(1)]; x[-(k + 1):] = x[:k + 1]; out = [shape(x, t, u, np.repeat(Wc[cl], k + 1, 0), mt, pt, wear=.55, far=coarse(n + 1, 4), rel=laid, dark=dark)]
    # the knot: the cord goes once round itself, flat on the belly
    p0, nn = C[0], unit(np.array([C[0][0] - c[0], 0, C[0][2] - c[2]])); up = np.array([0, 1., 0]); sd = np.cross(up, nn); e = np.linspace(0, 1, 19) * 2 * np.pi; g = knot * thick * 1e-3
    K = p0 + nn * (r0 * .9 + .0006 + (.55 * r0) * np.cos(2 * e))[:, None] + sd * (g * .62 * np.sin(e))[:, None] + up * (g * .66 * np.cos(e) - .001)[:, None]; out.append(rope(K, r0 * .92, np.repeat(Wc[:1], 19, 0), 2.))
    K = p0 + nn * (r0 * 1.2 + .5 * r0 * np.sin(np.linspace(0, np.pi, 8)))[:, None] + sd * (np.linspace(-.8, .8, 8) * g * .55)[:, None] + up * (np.linspace(.5, -.55, 8) * g * .8)[:, None]; out.append(rope(K, r0 * .9, np.repeat(Wc[:1], 8, 0), 2.4))
    for i, (at, long, *more) in enumerate(ends):                                                # the ends: out of the knot, then straight down where the cloth lets them
        m = 14; e = np.linspace(0, 1, m); L = long * .01; a = np.radians(at); side = np.sign(at); off = np.sin(a) * L; q = p0 + nn * r0 + sd * (side * g * .35 + off * (1 - (1 - np.minimum(e * 1.9, 1)) ** 2) + .003 * side * np.sin(e * 5.2 + i))[:, None] + up * (-g * .3 - e * L)[:, None]
        for _ in range(40):
            o = q + nn * .10; t_, w_, d_ = cut.rays(o, np.repeat(-nn[None], m, 0), P, A, .2); face = np.where(t_ >= 0, .10 - d_, -.05); want = np.maximum(face + r0 * 1.02, -.02); want = np.convolve(np.pad(want, 2, 'edge'), [.1, .2, .4, .2, .1], 'valid'); q = q + nn * (np.maximum(want, face + r0 * .8) * (e > .06))[:, None] * .6 + 0
            if np.abs(want[e > .06]).max() < 4e-4: break
        tj, wj, _ = cut.nearest(q, P, A, .1); Wt = np.einsum('ij,ijk->ik', wj, Ws[A[tj]]); f1 = step(0, .5, e)[:, None]; Wt = Wc[0] * (1 - f1) + Wt * f1; Wt[:, FAR_ONES] = 0; none = Wt.sum(1) < 1e-6; Wt[none] = Wc[0]; Wt /= Wt.sum(1, keepdims=True); out.append(rope(q, r0 * (.94 - .1 * e), Wt, 3. + i, wear=.6, sway=e ** 1.3 * .6))
        for g_ in range(1, more[0] if more else 1):                                     # further knots up the end (a Franciscan's cord has three), each a little higher than the one before
            c_ = 1 - .21 * g_; f_ = np.clip(c_ + np.linspace(-.5, .5, 7) * 3.1 * r0 / L * 2, 0, 1); K = np.stack([np.interp(f_, e, q[:, j]) for j in range(3)], 1); out.append(rope(K + nn * r0 * .5, r0 * (.8 + 1.05 * np.sin(np.linspace(.2, np.pi - .2, 7))), np.repeat(np.stack([np.interp([c_], e, Wt[:, j]) for j in range(Wt.shape[1])], 1), 7, 0), 7. + i + g_, wear=.8, sway=float(c_ ** 1.3 * .6)))
        kn = q[-3] + (q[-1] - q[-3]) * np.linspace(-.2, .7, 6)[:, None]; out.append(rope(kn, r0 * (.7 + .85 * np.sin(np.linspace(.25, np.pi - .25, 6))), np.repeat(Wt[-1:], 6, 0), 5. + i, wear=.8, sway=.58)); tip = q[-1] + (q[-1] - q[-2]) / max(np.linalg.norm(q[-1] - q[-2]), 1e-6) * np.linspace(0, .013, 4)[:, None]; out.append(rope(tip, r0 * np.linspace(.6, .95, 4), np.repeat(Wt[-1:], 4, 0), 6. + i, wear=1., sway=.62))
    return join(*out)


def button(st, B, z, X, W, mats, parts, piece, places, cloth, part, r=6., high=5., k=9):
    """cloth-covered or horn buttons at places (x, y) on a piece; r, high in mm"""
    s = Scene(st, B, z, X, W, mats, parts); prof = np.array([(1., .0), (1.04, .35), (.86, .72), (.5, .93), (0, 1.)]) * [r * 1e-3, high * 1e-3]; x0, t, u = lathe(prof, k); out = []
    for a, b in places: p, n, up, w = s.on(piece, a, b); out.append(shape(x0 @ frame(n, up) + p + n * 2e-4, t, u, w, s.mat(cloth), s.part(part), wear=.35))
    return join(*out)



# ---------------------------------------------------------------- things that hang at the belt
def _hang(s, X, clear=.001, rounds=6):
    """push a thing's points out of cloth and body it would stand in"""
    P = np.concatenate([s.X, s.P]); A = np.concatenate([s.z['T'], s.B.T + len(s.X)]); N = np.concatenate([s.N, s.bn]); t, w, d = cut.nearest(X, P, A, .06); m = unit(np.einsum('ij,ijk->ik', w, N[A[t]])); d = np.where(t >= 0, d, .06); return np.maximum(clear - d, 0), m


def _lift(s, G_, k, n, out):
    """the same for a stiff sheet of k rows by n: it leans and turns as one piece until it lies on the outermost folds, so that no single point is pushed into a spike"""
    v, u = np.meshgrid(np.linspace(0, 1, k), np.linspace(-1, 1, n), indexing='ij'); A = np.stack([np.ones(k * n), v.ravel(), u.ravel()], 1)
    for _ in range(5):
        push, _m = _hang(s, G_)
        if (push > 3e-4).mean() < .02: break
        c = np.linalg.lstsq(A, push, rcond=None)[0]; g = A @ c; g = np.maximum(g, 0) + np.quantile(push - np.maximum(g, 0), .96) * .7; G_ = G_ + out * np.maximum(g, 0)[:, None]
    return G_


def _belt_spot(s, y, angle, out=0.):
    """a place on the outermost cloth at height y (cm), `angle` degrees from the front towards the wearer's left"""
    a = np.radians(angle); M = s.B.mats(IDLE)[11]; c = M[:, :3] @ np.array([0, y * .01, 0]) + M[:, 3]; d = np.array([np.sin(a), 0, np.cos(a)]); zc = s.P[(abs(s.P[:, 1] - c[1]) < .01) & s.B.torso][:, 2]; c[2] = (zc.max() + zc.min()) / 2; reg = s.z['region'][s.z['T'][:, 0]]; k = s.z['T'][((reg == 0) | (reg >= 3)) & (True if not getattr(s.st, 'girt', None) else np.isin(s.z['layer'][s.z['T'][:, 0]], s.st.girt))]; n0 = len(s.X); P = np.concatenate([s.X, s.P]); A = np.concatenate([k, s.B.T[s.B.torso[s.B.T].all(1)] + n0]); W = np.concatenate([s.W, s.B.w]); t, w, l = cut.rays((c + d * .5)[None], -d[None], P, A, .5); q = A[t[0]]; W = w[0] @ W[q]; W = W.copy(); W[FAR_ONES] = 0; return c + d * (.5 - l[0] + out), d, W / W.sum()


def _down(s, y, angle, p, long):
    """the way a thing hanging from p lies on the cloth below it: upwards along the cloth"""
    q = [_belt_spot(s, y - long * f, angle, .006)[0] for f in (.35, .7, 1.)]; o = max(np.linalg.norm((a - p)[[0, 2]]) / (long * f * .01) * np.sign((a - p) @ np.array([np.sin(np.radians(angle)), 0, np.cos(np.radians(angle))])) for a, f in zip(q, (.35, .7, 1.))); d = np.array([np.sin(np.radians(angle)), 0, np.cos(np.radians(angle))]); return unit(np.array([0, 1., 0]) - d * np.clip(o, -.05, .8))


def pouch(st, B, z, X, W, mats, parts, y, angle, cloth, part, width=13., high=14., deep=4.2, flap=.62, metal=None, thick=2.5, whole=False, n=17, m=13):
    """a leather purse with a flap, hanging from the belt: y = height of the belt, angle = where (his right: about -75). whole: bag and flap lean on what they hang over as one thing (where an edge of a coat runs under it, each sheet finding its own place leaves the flap standing beside the bag)"""
    s = Scene(st, B, z, X, W, mats, parts); p, d, w = _belt_spot(s, y, angle, .004); up = _down(s, y, angle, p, high * .9); F = frame(d - up * (d @ up), up); w0, h0, d0 = width * .005, high * .01, deep * .01; mt, pt = s.mat(cloth), s.part(part); out = []
    # the bag: front and back sheet meet in a welted seam round sides and bottom, fuller low down
    u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, m)); half = w0 * (1 - .13 * (1 - v) ** 2) * np.where(v > .8, np.sqrt(np.clip(1 - ((v - .8) / .2 * .72) ** 2, 0, 1)), 1.); full = np.clip(1 - np.abs(u) ** 2.6, 0, 1) ** .55 * np.clip(1 - np.clip((v - .62) / .38, 0, 1) ** 2.4, 0, 1) ** .6 * (.45 + .55 * step(0, .5, v)); idx = lambda i, j: i * n + j; i, j = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing='ij'); q = [idx(i, j).ravel(), idx(i, j + 1).ravel(), idx(i + 1, j).ravel(), idx(i + 1, j + 1).ravel()]; T = np.concatenate([np.stack([q[0], q[2], q[1]], 1), np.stack([q[1], q[2], q[3]], 1)])
    far = T[(np.arange(len(T)) % 2 == 0)] if False else T
    def rel(a, b): x, yy = (a / .001 - 0), b; e = np.minimum(w0 - np.abs(a), h0 - b); return .0006 * np.exp(-((e - .004) / .0016) ** 2) - .0007 * np.exp(-((e - .008) / .0007) ** 2) * (.5 + .5 * np.cos(a * 6.2832 / .0045) * (np.abs(a) < w0 * .8) + .5 * np.cos(b * 6.2832 / .0045) * (np.abs(a) >= w0 * .8)) + .0005 * np.sin(a * 190 + 9 * b) * np.exp(-((b - .3 * h0) / (.3 * h0)) ** 2)
    put = lambda x, rows: _lift(s, x @ F + p, rows, n, F[2])
    if whole: x = np.stack([u * half, -v * h0 - .010, 0 * u], 2).reshape(-1, 3); A = np.stack([np.ones(m * n), v.ravel(), u.ravel()], 1); c_ = np.linalg.lstsq(A, (_lift(s, x @ F + p, m, n, F[2]) - x @ F - p) @ F[2], rcond=None)[0]; put = lambda x, rows: x @ F + p + F[2] * np.maximum(np.stack([np.ones(len(x)), -x[:, 1] / h0, x[:, 0] / w0], 1) @ c_, 0)[:, None]
    for sg, dp in ((1, d0 * .72), (-1, d0 * .28)):
        x = np.stack([u * half, -v * h0 - .010, sg * full * dp + d0 * .28 + .001], 2).reshape(-1, 3); G_ = put(x, m); out.append(shape(G_, T if sg > 0 else T[:, ::-1], np.stack([(u * half).ravel(), (v * h0).ravel()], 1), w, mt, pt, wear=(.35 + .5 * np.abs(u) ** 4).ravel(), sway=(.10 + .20 * v).ravel(), rel=rel if sg > 0 else None))
    # the flap: over the belt loop, down over the front, its edge standing off a little
    k = 9; uu, vv = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, k)); hf = w0 * (1.03 - .10 * (1 - vv) ** 2) * np.sqrt(np.clip(1 - (np.clip(vv - .55, 0, 1) / .45 * .80) ** 2, 0, 1)); yy = -vv * h0 * flap - .008 + .006 * np.sin(np.clip(vv * 6, 0, 1) * np.pi / 2) - .006; fv = np.clip(vv * flap, 0, 1); fl = np.clip(1 - np.abs(uu) ** 2.6, 0, 1) ** .55 * (.45 + .55 * step(0, .5, fv)) * d0 * .72 + d0 * .28 + .0045 + .002 * np.abs(uu) ** 6; fl = fl * step(-.02, .16, vv) + .002; x = np.stack([uu * hf, yy, fl], 2).reshape(-1, 3); i, j = np.meshgrid(np.arange(k - 1), np.arange(n - 1), indexing='ij'); q = [idx(i, j).ravel(), idx(i, j + 1).ravel(), idx(i + 1, j).ravel(), idx(i + 1, j + 1).ravel()]; T = np.concatenate([np.stack([q[0], q[2], q[1]], 1), np.stack([q[1], q[2], q[3]], 1)]); G_ = put(x, k); hfl = h0 * flap
    out.append(shape(G_, T, np.stack([(uu * hf).ravel() + 3 * w0, (vv * hfl).ravel()], 1), w, mt, pt, wear=(.3 + .6 * vv ** 3).ravel(), sway=(.1 + .1 * vv).ravel(), rel=lambda a, b: -.0008 * np.exp(-((np.minimum(w0 - np.abs(a - 3 * w0), hfl - b) - .006) / .0008) ** 2) + .0004 * np.sin(b * 260 + 20 * a) * np.exp(-(b / .02) ** 2)))
    e = np.arange(n) + (k - 1) * n; rim = np.concatenate([np.arange(k) * n, e, np.arange(k)[::-1] * n + n - 1]); rim = rim[np.r_[True, rim[1:] != rim[:-1]]]; xr = G_[rim]; X2 = np.concatenate([xr, xr - F[2] * thick * 1e-3]); q = len(rim); a = np.arange(q - 1); tt = np.concatenate([np.stack([a, a + q, a + 1], 1), np.stack([a + 1, a + q, a + q + 1], 1)]); out.append(shape(X2, tt[:, ::-1], np.c_[np.tile(np.arange(q) * .008, 2), np.repeat([0, thick * 1e-3], q)], w, mt, pt, wear=.8, sway=.15))
    if metal is not None: c = np.array([0, -h0 * flap + .006, d0 + .006]) @ F + p; x, t, uv = lathe([(.0062, 0), (.0062, .002), (.004, .0035), (0, .004)], 9); out.append(shape(x @ F + c, t, uv, w, s.mat(metal), pt, wear=.5, sway=.15))
    lp = np.linspace(0, 1, 7)                                                              # two loops round the belt
    for sx in (-.55, .55): C = p + np.stack([np.full(7, sx * w0), (.019 - .034 * lp), .0035 + .0045 * np.sin(lp * np.pi)], 1) @ F; x, t, uv, at = strip(C, np.repeat(F[2:], 7, 0), np.repeat(F[:1], 7, 0), .014, .0022); out.append(shape(x, t, uv, w, mt, pt, wear=.6, sway=0))
    return join(*out)


def dagger(st, B, z, X, W, mats, parts, y, angle, sheath, part, grip=None, metal=None, long=24., tilt=14., pommel=True, clear=False):
    """a sheathed dagger or working knife at the belt; his left: about 80. grip: Fabric 'wood', 'horn' or 'leather'; metal for guard, chape and pommel. clear: it leans out from the chape until the grip stands free of the belly above the belt, instead of sinking into it"""
    s = Scene(st, B, z, X, W, mats, parts); p, d, w = _belt_spot(s, y, angle, .012); a = np.radians(tilt); up0 = _down(s, y, angle, p, long); side = np.cross([0, 1., 0], d); d = unit(d - up0 * (d @ up0)); up = up0 * np.cos(a) + side * np.sin(a); F = frame(d, up); pt = s.part(part); out = []; L = long * .01
    if clear: yy = np.array([.03, .06, .09, .115]); o_ = p + F[1] * yy[:, None] + F[2] * .15; l_ = cut.rays(o_, np.repeat(-F[2:], 4, 0), np.concatenate([s.X, s.P]), np.concatenate([s.z['T'], s.B.T + len(s.X)]), .3)[2]; q_ = np.clip((.15 - l_ + .014) / (yy + L), 0, .30).max(); p = p + F[2] * L * q_; F = frame(F[2] - F[1] * q_, unit(F[1] + F[2] * q_))
    n = 11; e = np.linspace(0, 1, n)
    def blade(e, wide, thickn, y0, y1, mat, k=10, **o):
        an = np.arange(k + 1) * 2 * np.pi / k; m = len(e); x = np.stack([np.outer(wide, np.cos(an)), np.repeat((y0 + (y1 - y0) * e)[:, None], k + 1, 1), np.outer(thickn, np.sign(np.sin(an)) * np.abs(np.sin(an)) ** .7)], 2).reshape(-1, 3); i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); q = (i * (k + 1) + j).ravel(); r = q + k + 1; t = np.concatenate([np.stack([q, q + 1, r], 1), np.stack([q + 1, r + 1, r], 1)]); G_ = x @ F + p; nn = np.cross(G_[t[:, 1]] - G_[t[:, 0]], G_[t[:, 2]] - G_[t[:, 0]]); c = (p + ((y0 + (y1 - y0) * np.repeat(e, k + 1))[:, None] * F[1]))[t[:, 0]]; t = t[:, ::-1] if ((G_[t].mean(1) - c) * nn).sum() < 0 else t; uv = np.stack([np.tile(an * .016, m), np.repeat(e * abs(y1 - y0), k + 1)], 1); out.append(shape(G_, t, uv, w, mat, pt, sway=.08, **o)); return G_
    seam = lambda a_, b: .0008 * np.exp(-((a_ - .025) / .0012) ** 2) + .0003 * np.sin(b * 400)
    wide = .0165 * (1 - .55 * e ** 1.6); wide[-1] = .003; blade(e, wide, np.where(e > .97, .003, .0062 * (1 - .3 * e)), .010, -L, s.mat(sheath), wear=.35 + .5 * np.repeat(e, 11) ** 3, rel=seam)
    push, mm = _hang(s, np.array([p - F[1] * L]), .010); 
    if grip is not None: g = np.linspace(0, 1, 7); blade(g, .0095 + .0022 * np.sin(g * np.pi) + .002 * g, .0085 + .002 * np.sin(g * np.pi), .016, .108, s.mat(grip), 8, wear=.6)
    if metal is not None:
        for y0, y1, wd, th in ((.010, .017, .024, .0095), *(((.108, .117, .0135, .0115),) if pommel else ()), (-L + .001, -L + .030, .0092, .0068)): blade(np.array([0, .12, .88, 1.]), wd * np.array([.55, 1, 1, .55]), th * np.array([.55, 1, 1, .55]), y0, y1, s.mat(metal), 8, wear=.5)
    C = p + np.stack([np.zeros(6), np.linspace(.004, -.05, 6), .0085 + .0012 * np.sin(np.linspace(0, np.pi, 6))], 1) @ F; x, t, uv, at = strip(C, np.repeat(F[2:], 6, 0), np.repeat(F[:1], 6, 0), .020, .002); out.append(shape(x, t, uv, w, s.mat(sheath), pt, wear=.6)); return join(*out)


# ---------------------------------------------------------------- shoes and boots
def boot(st, B, z, X, W, mats, parts, side, cloth, part, top=22., sole=None, ease=2.2, loose=0., point=1.5, cuff=0., tie=None, tie_at=None, thick=2.4, seam=True, around=30):
    """a shoe or boot on the foot of `side` ('L', 'R'); top = its height above the ground in cm (ankle boot about 17, to the knee about 44). ease mm of room, loose = mm of slouch in the shaft,
    point = cm the toe is drawn out, cuff = cm of the top turned down, sole: Fabric of the sole, tie: Fabric of a thong wound round the ankle and knotted"""
    s = Scene(st, B, z, X, W, mats, parts); f, k = BD.LEG[side][2], BD.LEG[side][1]; P = B.p; keep = B.legged[side]; T = B.T[keep[B.T].all(1)]; O = B.O; an, kn = O[f], O[k]; sg = 1 if side == 'L' else -1; low = P[keep & (P[:, 1] < .05)]; toe, heel = low[:, 2].max(), low[:, 2].min(); mid = (low[:, 0].max() + low[:, 0].min()) / 2; LP = P[keep]; mm_ = lambda y: (lambda q: (q.min(0) + q.max(0)) / 2)(LP[abs(LP[:, 1] - y) < .010]); fz = lambda y: LP[abs(LP[:, 1] - y) < .010][:, 2].max(); py = an[1] + .045; pivot = np.array([mm_(py)[0], py, fz(py) + .008]); n = around; th = np.arange(n) * 2 * np.pi / n; R, C, E = [], [], []
    ys = np.linspace(top * .01, pivot[1] + .004, max(4, int((top * .01 - pivot[1]) / .022) + 1)); cen = np.array([mm_(y) for y in ys]); cen = np.array([cen[max(0, i - 1):i + 2].mean(0) for i in range(len(ys))]); planes = [(np.array([q[0], y, q[2]]), np.array([0, 0, 1.])) for q, y in zip(cen, ys)]; half = pivot[2] - mm_(py)[2]; fh = pivot[1] * .5
    for a in np.radians(np.linspace(0, 90, 10)[1:]):                                        # the planes turn about the instep, from the shin round the heel to the ball of the foot
        d = np.array([0, np.sin(a), np.cos(a)]); r = half + (fh - half) * np.sin(a) ** 2; planes.append((pivot * [0, 1, 1] + np.array([pivot[0] + (mid - pivot[0]) * np.sin(a), 0, 0]) - d * r, d))
    z0 = pivot[2]; y0 = planes[-1][0][1]
    for e in np.linspace(0, 1, 9)[1:]: planes.append((np.array([mid, y0 + (.022 - y0) * e, z0 + (toe - .004 - z0) * e]), np.array([0, 1., 0])))
    for c, d in planes:
        ex = np.array([1., 0, 0]); dirs = np.outer(np.sin(th), ex) + np.outer(np.cos(th), d); o = c + dirs * .16; t, w, l = cut.rays(o, -dirs, P, T, .16); r = np.where(t >= 0, .16 - l, np.nan); r = np.where(np.isnan(r), np.nanmin(r) if np.isfinite(r).any() else .01, r); q = np.c_[np.sin(th) * r, np.cos(th) * r]; hu = ConvexHull(q, qhull_options='QJ'); cc = q[hu.vertices]; aa = np.arctan2(cc[:, 0], cc[:, 1]); oo = np.argsort(aa); aa, cc = aa[oo], cc[oo]; ff = np.linspace(-np.pi, np.pi, 721); li = np.stack([np.interp(ff, np.r_[aa - 2 * np.pi, aa, aa + 2 * np.pi], np.tile(cc[:, i], 3)) for i in (0, 1)], 1); R.append(.8 * np.interp(np.angle(np.exp(1j * th)), ff, np.linalg.norm(li, axis=1)) + .2 * r); C.append(c); E.append(d)
    R = np.array(R); m = len(R); base = R.copy(); from scipy.ndimage import gaussian_filter; R = gaussian_filter(R, (.8, .9), mode=('nearest', 'wrap')); R = np.maximum(R, base - .0005) + ease * 1e-3; v = np.arange(m); shaft = len(ys); C, E = np.array(C), np.array(E)
    if loose: g = np.exp(-((v - shaft + .5) / max(2., shaft * .45)) ** 2); R += (loose * 1e-3 * (.55 + .45 * np.cos(v[:, None] * 2.4 + 1.3 * np.cos(th - .4)[None]) * (1 + .3 * np.cos(2 * th + v[:, None] * .7))) * g[:, None]) * (v[:, None] < shaft + 1)
    G_ = C[:, None] + R[:, :, None] * (np.sin(th)[None, :, None] * np.array([1., 0, 0]) + np.cos(th)[None, :, None] * E[:, None]); tip = G_[-1].mean(0) + np.array([0, -.002, .012 + point * .01]); last = G_[-1]; caps = [tip * a + last * (1 - a) + np.array([0, 0, .010 + point * .006]) * b for a, b in ((.18, .55), (.50, .75), (.82, .45))] + [np.repeat(tip[None], n, 0)]; G_ = np.concatenate([G_, np.array(caps)]); G_[:, :, 1] = np.maximum(G_[:, :, 1], .0015 + .0 * G_[:, :, 2])
    if cuff: dn = np.array([[.0032, .3], [.006, .02], [.0065, -.5], [.005, -1.]]); G_ = np.concatenate([np.array([G_[0] + np.array([0, -1, 0]) * 0 + (G_[0] - C[0]) / np.linalg.norm(G_[0] - C[0], axis=1, keepdims=True) * a + np.array([0, b * cuff * .01 + .004, 0]) for a, b in dn[::-1]]), G_])
    for q in (1.4e-3, 1.4e-3, 1.2e-3):                                                     # nowhere inside the foot
        f_ = G_.reshape(-1, 3); t, w, l = cut.nearest(f_, P, T, .05); m_ = unit(np.einsum('ij,ijk->ik', w, B.n[T[t]])); G_ = (f_ + m_ * np.where(t >= 0, np.maximum(q - l, 0), 0)[:, None]).reshape(G_.shape)
    M = len(G_); ring = np.concatenate([G_, G_[:, :1]], 1).reshape(-1, 3); gx = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.concatenate([G_, G_[:, :1]], 1), axis=1), axis=2).mean(0))]; gy = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G_, axis=0), axis=2).mean(1))]; U = np.stack([np.tile(gx, M), np.repeat(gy, n + 1)], 1); i, j = np.meshgrid(np.arange(M - 1), np.arange(n), indexing='ij'); q = (i * (n + 1) + j).ravel(); r = q + n + 1; T1 = np.concatenate([np.stack([q, q + 1, r], 1), np.stack([q + 1, r + 1, r], 1)]); nn = np.cross(ring[T1[:, 1]] - ring[T1[:, 0]], ring[T1[:, 2]] - ring[T1[:, 0]]); mid_ = np.repeat(np.concatenate([G_.mean(1)]), n + 1, 0)
    if ((ring[T1].mean(1) - mid_[T1[:, 0]]) * nn).sum() < 0: T1 = T1[:, ::-1]
    far = None; t, w, l = cut.nearest(ring, P, T, .2); w_ = np.einsum('ij,ijk->ik', w, B.w[T[t]]); G2 = w_.reshape(M, n + 1, BD.NJ); G2[:, :n] = np.stack([sum(np.roll(G2[:, :n], a, 1) for a in (-2, -1, 0, 1, 2)) / 5], 0)[0]; G2[:, n] = G2[:, 0]; w_ = G2.reshape(-1, BD.NJ); w_ /= w_.sum(1, keepdims=True); off = M - len(caps) - m; ya = gy[off + shaft + 3]; ytoe = gy[-1]; W2 = gx[-1]
    def rel(a, b):
        front = np.cos(a / W2 * 2 * np.pi); h = .0011 * np.sin((b - ya) * 540 + 1.6 * np.sin(a * 60)) * np.exp(-((b - ya) / .030) ** 2) * np.clip(front, 0, 1) ** .8 + .0006 * np.sin((b - ya) * 330 + 2.2 * np.sin(a * 40 + 1)) * np.exp(-((b - ya) / .055) ** 2)      # creases where the ankle bends
        br = gy[off + shaft + 9 + 4]; h += .0008 * np.sin((b - br) * 700 + 2 * np.sin(a * 55)) * np.exp(-((b - br) / .016) ** 2) * np.clip(front, 0, 1)                  # and behind the toes
        if seam: h += .0009 * np.exp(-((a - W2 / 2) / .0016) ** 2) - .0008 * np.exp(-((np.abs(a - W2 / 2) - .004) / .0008) ** 2) * (.5 + .5 * np.cos(b * 6.2832 / .0045)); vb = gy[off + shaft + 7]; e = b - vb - .020 * (1 - front); h += .0008 * step(-.0008, .0008, e) - .0007 * np.exp(-((e - .004) / .0007) ** 2) * (.5 + .5 * np.cos(a * 6.2832 / .0045))
        e = b; return h + .0007 * (1 - step(.006, .008, e)) + .0002 * np.sin(a * 330 + 3 * np.sin(b * 90)) * np.sin(b * 270)
    Y = B.put(IDLE, ring, w_); mt, pt = s.mat(cloth), s.part(part); out = [shape(Y, T1, U, w_, mt, pt, wear=(.30 + .6 * np.exp(-((U[:, 1] - ytoe) / .06) ** 2) + .4 * np.exp(-(ring[:, 1] / .02) ** 2)).clip(0, 1), air=.9, rel=rel)]
    inn = ring[:n + 1] - (ring[:n + 1] - (C[0] if not cuff else ring[:n + 1].mean(0))) * [1, 0, 1] * .10; dn = ring[off * (n + 1):(off + 1) * (n + 1)] if cuff else ring[:n + 1]; lip = np.concatenate([dn, dn - (dn - dn.mean(0)) * [1, 0, 1] * .055, dn - (dn - dn.mean(0)) * [1, 0, 1] * .055 - [0, .02, 0]]); q = np.concatenate([np.arange(n), n + 1 + np.arange(n)]); r = q + n + 1; t2 = np.concatenate([np.stack([q, r, q + 1], 1), np.stack([q + 1, r, r + 1], 1)]); nn = np.cross(lip[t2[:, 1]] - lip[t2[:, 0]], lip[t2[:, 2]] - lip[t2[:, 0]]); t2 = t2[:, ::-1] if (nn[:n, 1]).sum() < 0 else t2; wl = np.tile(w_[off * (n + 1):(off + 1) * (n + 1)], (3, 1)); out.append(shape(B.put(IDLE, lip, wl), t2, np.c_[np.tile(gx, 3), np.repeat([0, .004, .024], n + 1)], wl, mt, pt, wear=.7, air=.5))
    lo = G_[off + shaft:].reshape(-1, 3); lo = lo[lo[:, 1] < .03]; a = np.linspace(0, 2 * np.pi, 33)[:-1]; c = np.array([lo[:, 0].mean(), 0, (toe + heel) / 2]); zz = np.linspace(lo[:, 2].min(), lo[:, 2].max(), 60); xl, xr = [np.array([fn(lo[np.abs(lo[:, 2] - q) < .014][:, 0]) if (np.abs(lo[:, 2] - q) < .014).any() else c[0] for q in zz]) for fn in (np.min, np.max)]; L = np.r_[np.c_[xl, zz], np.c_[xr, zz][::-1]]; h = L[ConvexHull(L).vertices]; aa = np.arctan2(L[:, 0] - c[0], L[:, 1] - c[2]); rr = np.hypot(L[:, 0] - c[0], L[:, 1] - c[2]); o = np.argsort(aa); rad = np.interp(np.angle(np.exp(1j * a)), np.r_[aa[o] - 2 * np.pi, aa[o], aa[o] + 2 * np.pi], np.tile(rr[o], 3)); rad = np.convolve(np.r_[rad[-3:], rad, rad[:3]], [.1, .25, .3, .25, .1], 'same')[3:-3] + .0025
    rg = np.concatenate([np.stack([c[0] + np.sin(a) * rad * q, np.full(32, y_), c[2] + np.cos(a) * rad * q], 1) for q, y_ in ((.90, .0085), (1.0, .0075), (1.01, .003), (.985, .0), (.0, .0))]); i, j = np.meshgrid(np.arange(4), np.arange(32), indexing='ij'); q = (i * 32 + j).ravel(); q1 = (i * 32 + (j + 1) % 32).ravel(); t3 = np.concatenate([np.stack([q, q + 32, q1], 1), np.stack([q1, q + 32, q1 + 32], 1)]); nn = np.cross(rg[t3[:, 1]] - rg[t3[:, 0]], rg[t3[:, 2]] - rg[t3[:, 0]]); t3 = t3[:, ::-1] if ((rg[t3].mean(1) - c - [0, .004, 0]) * nn).sum() < 0 else t3; t, w, l = cut.nearest(rg + [0, .004, 0], P, T, .2); ws = np.einsum('ij,ijk->ik', w, B.w[T[t]]); out.append(shape(B.put(IDLE, rg, ws), t3, np.c_[rg[:, 0], rg[:, 2]] + [0, .3], ws, s.mat(sole or cloth), pt, wear=.95, air=.6))
    if tie is not None:
        y_ = (tie_at or an[1] * 100 + 5.5) * .01; i = off + int(np.argmin(np.abs(C[:shaft, 1] - y_))); c = C[i - off]; r = R[i - off] + .0022
        for q, (dy, tl) in enumerate(((.0, .12), (-.007, -.10))):
            u = np.linspace(0, 2 * np.pi, 33); rr = np.interp(u, np.r_[th, 2 * np.pi], np.r_[r, r[0]]) + .0008 * q; L = c + np.stack([np.sin(u) * rr, dy + tl * np.cos(u) * rr, np.cos(u) * rr], 1); x, t, uv = tube(L, .0019, 5); wl = np.broadcast_to(w_[i * (n + 1)], (len(x), BD.NJ)); out.append(shape(B.put(IDLE, x, wl), t, uv, wl, s.mat(tie), pt, wear=.6))
        a = np.radians(28 * sg); k0 = c + np.array([np.sin(a), 0, np.cos(a)]) * (np.interp(a % (2 * np.pi), np.r_[th, 2 * np.pi], np.r_[r, r[0]]) + .002) + [0, -.003, 0]; o_ = np.array([np.sin(a), 0, np.cos(a)]); sd = np.array([np.cos(a), 0, -np.sin(a)]); up = np.array([0, 1., 0]); wl = w_[i * (n + 1)]; L = bow(k0, sd, up, o_, .024, .035, .0017)
        for x, t, uv, e in L: out.append(shape(B.put(IDLE, x, np.broadcast_to(wl, (len(x), BD.NJ))), t, uv, wl, s.mat(tie), pt, wear=.6, sway=0.))      # it stays with the shoe: anything that hangs free is taken to hang from the hips, and was pulled away towards them as soon as he bent a leg
    return join(*out)


def bow(k0, side, up, out, loop=.03, end=.05, r=.0018, loops=2, seed=1):
    """a knot with loops and ends that hang: list of (points, triangles, picture, share of the way from the knot)"""
    g = np.random.default_rng(seed); L = []; x, t, uv = lathe([(0, -.9), (.8, -.6), (1.15, 0), (.8, .6), (0, .9)], 7); F = np.stack([up, out, side]); L.append((x * r * 2.1 @ F + k0 + out * r, t[:, ::-1] if np.linalg.det(F) < 0 else t, uv, np.zeros(len(x))))
    for sg in ((1, -1) if loops == 2 else (1,) if loops else ()): e = np.linspace(0, 1, 13); a = e * 2 * np.pi; ln = loop * (1 + .15 * g.normal()); C = k0 + out * r + np.outer(sg * ln * np.sin(a / 2) ** 1.0 * 1.0, side) + np.outer(-ln * .55 * np.sin(a / 2) ** 2 - ln * .30 * np.sin(a), up) + np.outer(r * 1.5 * np.sin(a / 2) + .3 * r * np.cos(a), out); x, t, uv = tube(C, r, 5); L.append((x, t, uv, np.repeat(np.sin(a / 2), 6)))
    for sg in (1, -1): e = np.linspace(0, 1, 9); ln = end * (1 + .25 * g.normal()); C = k0 + out * r + np.outer(sg * .30 * ln * np.sin(e * 2.0) ** .9, side) + np.outer(-ln * e ** 1.25, up) + np.outer(r * (1 - e) * 1.2, out); x, t, uv = tube(C, r * np.where(e > .95, .7, 1.), 5); L.append((x, t, uv, np.repeat(e, 6)))
    return L


def flat_cord(R, out, step=4):
    """a cord as seen from afar: of a tube's rings (rings, 6, 3) only a flat strip of its outer side, every step-th ring"""
    F = []
    for i in range(0, len(R) - 1, step):
        k = min(i + step, len(R) - 1); j = max(range(4), key=lambda j: abs(np.cross(R[i, j + 2] - R[i, j], R[k, j] - R[i, j]) @ out[i]) + 1e-6 * (R[i, j + 1] @ out[i])); a, b, c, d = i * 6 + j, i * 6 + j + 2, k * 6 + j, k * 6 + j + 2; F += [[a, b, c], [b, d, c]] if np.cross(R[i, j + 2] - R[i, j], R[k, j] - R[i, j]) @ out[i] > 0 else [[a, c, b], [b, c, d]]
    return np.array(F)


def lacing(st, B, z, X, W, mats, parts, piece_a, piece_b, places_a, places_b, cloth, part, r=1.3, bow_at='top', eyelets=None, loop=2.6, end=6., spiral=False, afar=True):
    """a cord through eyelets on two edges: places (x, y) on piece_a and piece_b, same number, in order; zigzag, tied in a bow. spiral: one cord winds up the opening, over the edges in front and back beneath them. afar=False: not drawn past five metres, where it is thinner than a dot; 'flat': there the cord is a flat strip, two triangles for a crossing"""
    s = Scene(st, B, z, X, W, mats, parts); A, Bp = [s.on(piece_a, *q) for q in places_a], [s.on(piece_b, *q) for q in places_b]; out = []; r *= 1e-3; pts, ws = [], []; n = len(A)
    for i in range(n):
        for j, q in enumerate((A[i], Bp[i]) if i % 2 == 0 or spiral else (Bp[i], A[i])): e = [q[0] - q[1] * (.0032 if spiral else .0012), q[0] + q[1] * r * 1.6]; pts += e[::-1] if spiral and j else e; ws += [q[3], q[3]]
    pts, ws = np.array(pts), np.array(ws); e = np.arange(len(pts)); f = np.linspace(0, len(pts) - 1, (len(pts) - 1) * 4 + 1); C = np.stack([np.interp(f, e, pts[:, k]) for k in range(3)], 1); Wc = np.stack([np.interp(f, e, ws[:, k]) for k in range(ws.shape[1])], 1); t, w, d = cut.nearest(C, s.X, z['T'], .03); m = unit(np.einsum('ij,ijk->ik', w, s.N[z['T'][t]])); lift = np.where((f % 2 > .01) & (np.floor(f).astype(int) % (4 if spiral else 2) == 1), np.maximum(r * 1.1 - d, 0), 0); C = C + m * lift[:, None]; x, t, uv = tube(C, r, 5); out.append(shape(x, t, uv, np.repeat(Wc, 6, 0), s.mat(cloth), s.part(part), wear=.5)); flat = flat_cord(x.reshape(-1, 6, 3), m)
    q = 0 if bow_at == 'top' else n - 1; k0 = (A[q][0] + Bp[q][0]) / 2 + unit(A[q][1] + Bp[q][1]) * r * 2; o_ = unit(A[q][1] + Bp[q][1]); sd = unit(np.cross([0, 1., 0], o_)); up = np.cross(o_, sd); w = (A[q][3] + Bp[q][3]) / 2
    for x, t, uv, e in bow(k0, sd, up, o_, loop * .01, end * .01, r): out.append(shape(x, t, uv, w, s.mat(cloth), s.part(part), wear=.5, sway=e * .6))
    for q in A + Bp: x, t, uv = lathe([(.0032, 0), (.0030, .0009), (.0016, .0011), (.0011, .0002)], 8); out.append(shape(x @ frame(q[1], q[2]) + q[0] + q[1] * .0003, t, uv, q[3], s.mat(eyelets or cloth), s.part(part), wear=.4))
    q = join(*out); q['I1'] = flat if afar == 'flat' else q['I1'] if afar else NONE; return q



def swings(st):
    """is there a skirt here that the legs move (055zzz7k)? Then thread and patches need the cloth's own freedom, or they stay behind when a leg lifts it"""
    return any(getattr(st, k, None) for k in ('learn', 'cone', 'skirt'))


def stitches(st, B, z, X, W, mats, parts, piece, lines, cloth, part, long=.55, gap=.5, r=.45, uneven=.3, seed=1, over=None):
    """thread that shows: single stitches along lines [(x, y), ...] of a piece's pattern, each one a short stiff arc that goes in and comes out of the cloth. long, gap: cm; uneven: how much one differs from the
    next (0: a tailor's, .5: by a small light at night); r: mm; over: mm, so high lies the edge that is sewn down: then every stitch goes slanting over it, from
    `long` cm inside it to a little outside (the line runs round with its inside on the left)"""
    s = Scene(st, B, z, X, W, mats, parts); g = np.random.default_rng(seed); ends = []
    for L in lines:
        L = np.asarray(L, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; a = gap * g.uniform(.3, 1); p = lambda t: np.array([np.interp(t, d, L[:, 0]), np.interp(t, d, L[:, 1])])
        while a < d[-1] - long * .5:
            b = a + long * (1 + uneven * g.uniform(-1, 1.2)); q0, q1 = p(a), p(min(b, d[-1])); n = unit(np.array([-(q1 - q0)[1], (q1 - q0)[0]]))
            if over: q = p((a + b) / 2); w = unit(q1 - q0) * long * g.normal(.35, .25); ends.append((q + n * long * g.uniform(.7, 1.2) + w, q - n * long * g.uniform(.45, .8) - w)); a = a + gap * (1 + uneven * g.uniform(-1, 1)); continue
            ends.append((q0 + n * uneven * .3 * g.normal(), q1 + n * uneven * .3 * g.normal())); a = b + gap * (1 + uneven * g.uniform(-1.2, 1.6))
    e = np.array(ends); k = np.linspace(0, 1, 4); Q_ = (e[:, :1] + (e[:, 1:] - e[:, :1]) * k[None, :, None]).reshape(-1, 2); P, N, Wt = s.ons(piece, Q_); r *= 1e-3; P = P + N * np.tile(np.array([-.8, .9, .9, -.8]) * r + (0 if not over else np.array([over + .2, over + 1.1, over * .75 + .6, -.2]) * 1e-3), len(e))[:, None]; out = []; sw = st.swayed[cKDTree(X).query(P.reshape(-1, 4, 3).mean(1))[1]] if swings(st) else np.zeros(len(e))      # stitches in the hem of a long skirt swing with it, each one as a whole
    for i in range(len(e)): j = slice(4 * i, 4 * i + 4); x, t, u = tube(P[j], r * g.uniform(.85, 1.2), 4); out.append(shape(x, t, u, np.repeat(Wt[j], 5, 0), s.mat(cloth), s.part(part), wear=.2, far=NONE, sway=sw[i]))
    return join(*out)


def underhem(st, B, z, X, W, mats, parts, gores, cloth, part, drop=9., up=6., step_=1.1, inside=9., even=9.):
    """what shows of a second skirt under a gown: a band of it, hung inside the gown's hem all round, `drop` cm longer than the gown. gores: the names of the gown's skirt pieces in their order round
    the body. Cut and sewn whole, the second skirt crept up between the gown and the legs in every drape, and the gown with it (two skirts rubbing on each other, neither held). So only the band is made, from where the gown
    already hangs: behind it by `inside` mm, in the same folds; below the hem it falls straight and its folds open out (`even`: over how many cm they are evened). It goes with the gown's hem in every pose, so the two can never cross."""
    s = Scene(st, B, z, X, W, mats, parts); E = []
    for g in gores:
        p = next(q for q in st.pieces if q.name == g); e = np.asarray(p.edges['a-b'], float); l = np.r_[0, np.linalg.norm(np.diff(e, axis=0), axis=1).cumsum()]; n = int(round(l[-1] / step_)); t = (np.arange(n) + .5) / n * l[-1]; E.append((g, np.stack([np.interp(t, l, e[:, i]) for i in (0, 1)], 1)))
    n = sum(len(e) for _, e in E); hs = np.array([up, up * .5, 1.2, .3]); rows = []; ctr = None
    for h in hs:
        q = [s.ons(g, e + [0, h]) for g, e in E]; P, N, Wt = (np.concatenate([a[i] for a in q]) for i in range(3)); ctr = P[:, [0, 2]].mean(0) if ctr is None else ctr; out = P[:, [0, 2]] - ctr; N = np.where(((N[:, [0, 2]] * out).sum(1) < 0)[:, None], -N, N); rows.append([P - N * inside * 1e-3 * (1 if h > 1 else .9), Wt, P])
    def soft(a, w): k = np.arange(-int(3 * w), int(3 * w) + 1); f = np.exp(-.5 * (k / w) ** 2); f /= f.sum(); return sum(c * np.roll(a, i, 0) for i, c in zip(k, f))
    P0, Wh = rows[-1][0], soft(rows[-1][1], 2.); base = soft(P0, 1.2); wide_ = soft(P0, even / step_); fall = unit(soft(rows[-1][2] - rows[0][2], 6.)); fall[:, 1] = -np.abs(fall[:, 1]).clip(.93); fall = unit(fall); m = int(np.ceil(drop / 1.6)); L = [(r[0], h, r[1]) for r, h in zip(rows, hs)]
    lap = 2 * np.pi * np.arange(n) / n; wob = .35 * np.sin(5 * lap + 1.) + .25 * np.sin(11 * lap + 2.2)      # its own hem is not a drawn line
    for i in range(1, m + 1):
        f = i / m; k = step(0, 1, f) * .55; y = f * (drop + wob); q = base * (1 - k) + wide_ * k; q[:, 1] = base[:, 1]; L.append((q + fall * (y * .01)[:, None], -y, Wh))
    V = np.stack([a[0] for a in L]); k = len(L); U = np.stack([np.stack([np.arange(n + 1) * step_, np.broadcast_to(a[1] if np.ndim(a[1]) == 0 else np.r_[a[1], a[1][0]], n + 1)], 1) for a in L]); V = np.concatenate([V, V[:, :1]], 1); Wa = np.stack([np.concatenate([a[2], a[2][:1]]) for a in L])
    i, j = np.meshgrid(np.arange(k - 1), np.arange(n), indexing='ij'); a = (i * (n + 1) + j).ravel(); T = np.concatenate([np.stack([a, a + n + 1, a + 1], 1), np.stack([a + 1, a + n + 1, a + n + 2], 1)]); P = V.reshape(-1, 3); c = P[T].mean(1); nr = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T if (nr[:, [0, 2]] * (c[:, [0, 2]] - ctr)).sum() > 0 else T[:, ::-1]
    low = X[:, 1] < X[:, 1].min() + .35; return shape(P, T, U.reshape(-1, 2) * .01, Wa.reshape(len(P), -1), s.mat(cloth), s.part(part), wear=.6, sway=st.swayed[np.where(low)[0][cKDTree(X[low]).query(P)[1]]] if getattr(st, 'swayed', None) is not None else 0.)


def patch(st, B, z, X, W, mats, parts, piece, at, size, cloth, part, thread, turn=0., n=19, high=3.4, seed=3, stitch=(.45, .45, .45), inset=.93, whip=False, level=0, over=0):
    """a piece of other cloth sewn over a worn place: at (x, y) and size (wide, high) cm in the pattern of the piece, its corners cut a little round, its edge turned under and stitched down. over: cm it may reach past the edge of its piece: that much hangs free. level: so many rounds it is drawn flat, so that it bridges the hollows of what it is sewn on (thick hide on soft)"""
    st.free = over; s = Scene(st, B, z, X, W, mats, parts); g = np.random.default_rng(seed); a = np.linspace(-1, 1, n); u, v = np.meshgrid(a, a, indexing='ij'); k = 1 - .10 * (np.abs(u) * np.abs(v)) ** 3; wob = lambda t, f: .035 * np.sin(3.1 * t + f); x, y = (u * k + wob(v, 1) * u) * size[0] / 2, (v * k + wob(u, 2) * v) * size[1] / 2; c, d = np.cos(np.radians(turn)), np.sin(np.radians(turn)); Q_ = np.stack([at[0] + x * c - y * d, at[1] + x * d + y * c], -1)
    # reckoned a little nearer in the picture than it lies (`over`), or the cloth under it, whose net is coarser, comes up through it wherever it bends. The garment's own cloth is copied for it
    mended = st.__dict__.setdefault('mended', {})
    if any(q.cloth is cloth for q in st.pieces): cloth = mended.setdefault(id(cloth), copy.copy(cloth))
    cloth.over = 1
    P, N, Wt = s.ons(piece, Q_.reshape(-1, 2)); P = bridge(P, N, n, level) if level else P; rim = (np.maximum(np.abs(u), np.abs(v)) > .999).ravel(); N = unit(cut.normals(P, grid(n)) if (cut.normals(P, grid(n)) * N).sum() > 0 else -cut.normals(P, grid(n))); lift = high * 1e-3 * np.where(rim, .45, 1.); T = grid(n); T = T if (np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) * N[T[:, 0]]).sum() > 0 else T[:, ::-1]
    out = [shape(P + N * lift[:, None], T, Q_.reshape(-1, 2) * .01 @ np.array([[c, -d], [d, c]]), Wt, s.mat(cloth), s.part(part), wear=.35, sway=st.swayed[cKDTree(X).query(P)[1]] if swings(st) else 0.)]; i = np.r_[0:n]; ring = np.concatenate([Q_[i, 0], Q_[-1, i[1:]], Q_[i[::-1][1:], -1], Q_[0, i[::-1][1:]]]); ctr = np.array(at, float); sewn = join(out[0], stitches(st, B, z, X, W, mats, parts, piece, [ctr + (ring - ctr) * inset], thread, part, long=stitch[0], gap=stitch[1], r=stitch[2], uneven=.35, seed=seed, over=high if whip else None)); st.free = 0; return sewn


def bridge(P, N, n, rounds):
    """a square net of n x n points drawn flat over the hollows: only ever outward, its rim stays where it is sewn down"""
    A = P.reshape(n, n, 3).copy(); P0 = A.copy(); N0 = N.reshape(n, n, 3)
    for _ in range(rounds):
        B_ = A.copy(); B_[1:-1, 1:-1] = (A[:-2, 1:-1] + A[2:, 1:-1] + A[1:-1, :-2] + A[1:-1, 2:]) / 4; B_[0, 1:-1] = (A[0, :-2] + A[0, 2:]) / 2; B_[-1, 1:-1] = (A[-1, :-2] + A[-1, 2:]) / 2; B_[1:-1, 0] = (A[:-2, 0] + A[2:, 0]) / 2; B_[1:-1, -1] = (A[:-2, -1] + A[2:, -1]) / 2
        d = ((B_ - P0) * N0).sum(-1, keepdims=True); A = B_ + N0 * np.maximum(-d, 0)
    return A.reshape(-1, 3)


def grid(n): i, j = np.meshgrid(np.arange(n - 1), np.arange(n - 1), indexing='ij'); a, b = (i * n + j).ravel(), ((i + 1) * n + j).ravel(); return np.concatenate([np.stack([a, b, a + 1], 1), np.stack([b, b + 1, a + 1], 1)])


def eyelets(st, B, z, X, W, mats, parts, places, cloth, part):
    """holes worked round with thread and nothing in them: [(piece, x, y), ...]"""
    s = Scene(st, B, z, X, W, mats, parts); out = []
    for q in places: p, n, up, w = s.on(*q); x, t, uv = lathe([(.0031, 0), (.0029, .0009), (.0016, .0011), (.0011, .0002)], 7); out.append(shape(x @ frame(n, up) + p + n * .0003, t, uv, w, s.mat(cloth), s.part(part), wear=.3, far=NONE))
    return join(*out)


def cap(st, B, z, X, W, mats, parts, cloth, part, front=5.2, slope=.31, brim=3.7, high=2.1, flop=(.020, -.016), tilt=.07, room=1.5, around=48, seed=1):
    """a fulled wool cap (bonete): one deep round of knitting shrunk to felt, its edge turned up, its crown soft and leaning over. front = cm from the eyes up to its edge on the brow,
    slope = how much lower it sits at the back, brim = cm of the turned-up edge, high = cm the crown stands over the skull, flop = metres the crown leans (x, z), tilt = how much lower it sits on that side, room = cm for the hair"""
    s = Scene(st, B, z, X, W, mats, parts); hd = B.w[:, 2] > .55; T = B.T[hd[B.T].all(1)]; P = B.p; top = P[hd][:, 1].max(); eye = B.O[2][1] + .1075; zc = .5 * (P[hd & (abs(P[:, 1] - top + .055) < .006)][:, 2].min() + P[hd & (abs(P[:, 1] - top + .055) < .006)][:, 2].max()); n = around; th = np.arange(n) * 2 * np.pi / n; D = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); r_ = np.random.default_rng(seed); ph = r_.uniform(0, 6.28, 8)
    zf = P[hd & (abs(P[:, 1] - top + .045) < .006)][:, 2].max(); y0 = lambda q, x_=0.: eye + front * .01 + slope * (q - zf) - tilt * x_ * np.sign(flop[0])          # the height of the edge at a depth z
    def skull(h):
        """how far the skin is from the cap's axis, all round, h metres over the edge"""
        r = np.full(n, .085)
        for _ in range(3): c = np.stack([0 * th, np.minimum(y0(zc + D[:, 2] * r, D[:, 0] * r) + h, top - .012), 0 * th + zc], 1); t, w, l = cut.rays(c + D * .2, -D, P, T, .2); r = np.where(t >= 0, .2 - l, r)
        f = np.fft.rfft(r); f[7:] = 0; return np.maximum(np.fft.irfft(f, n), r - .001)
    soft = lambda k, a, b: a * np.sin(k * th + ph[k % 8]) + b * np.sin((k + 2) * th + ph[(k + 3) % 8]); base, mid = skull(.004), skull(.030); b = brim * .01; rows = []
    for h, o in ((.006, 2.5), (.0015, 4.5), (0, 6.5), (.0012, 8.6), (.0055, 10.0), (.014, 10.9), (.024, 11.7), (.033, 12.8), (b - .0025, 13.6), (b, 12.9), (b + .0008, 11.4), (b - .0018, 10.0), (b - .007, 9.2)):
        k = np.clip(h / .030, 0, 1); q = base * (1 - k) + mid * k + o * 1e-3 + soft(3, .0009, .0006) * (.4 + k); up = h + (soft(2, .0028, .0018) * np.clip(h / b, 0, 1) if h > .003 else 0); rows.append((q, up, 0.))
    H = top + high * .01; rb = mid + .0072
    for t in np.r_[.0, .05, .11, .18, .26, .35, .45, .55, .65, .75, .84, .92, .97]:
        a = t * np.pi / 2; q = rb * np.cos(a) ** .80 + .0175 * np.clip((t - .10) / .16, 0, 1) ** 1.5 * (1 - np.clip((t - .20) / .75, 0, 1) ** 1.5) + (.0016 * np.sin(9 * th + ph[1] + 2 * t) + .0012 * np.sin(14 * th + ph[2])) * np.exp(-((t - .30) / .12) ** 2) + soft(3, .0034, .0026) * np.clip((t - .12) / .2, 0, 1) * (1 - t); rows.append((np.maximum(q, 1e-4), None, t))
    G_ = []
    for q, up, t in rows:
        c = np.stack([D[:, 0] * q, 0 * th, zc + D[:, 2] * q], 1); lo = y0(c[:, 2], c[:, 0]) + (b - .007 if up is None else up)
        if up is None: a = t * np.pi / 2; lean = t ** 1.4; side = (D[:, 0] * flop[0] + D[:, 2] * flop[1]) / np.hypot(*flop); yb = y0(zc + D[:, 2] * rb, D[:, 0] * rb) + b - .007; lo = yb + (H - yb) * np.sin(a) ** 1.05 - .013 * np.clip(side, 0, 1) * np.sin(np.pi * t) + soft(2, .0022, .0014) * np.sin(np.pi * t) - .0045 * np.exp(-((t - 1) / .22) ** 2); c[:, 0] += flop[0] * lean; c[:, 2] += flop[1] * lean
        c[:, 1] = lo; G_.append(c)
    G_ = np.array(G_); C_ = G_[13:].copy()
    for _ in range(3): C_[1:-1] += .5 * (.5 * (C_[:-2] + C_[2:]) - C_[1:-1])                     # no hard line where the crown turns in
    G_[13:] = C_; tip = G_[-1].mean(0) - [0, .0005, 0]; G_ = np.concatenate([G_, np.repeat(tip[None, None], n, 1)]); M = len(G_); f_ = G_[13:].reshape(-1, 3); t, w, l = cut.nearest(f_, P, T, .08); m_ = unit(np.einsum('ij,ijk->ik', w, B.n[T[t]])); G_[13:] = (f_ + m_ * np.where(t >= 0, np.maximum(room * .01 * .8 - l, 0), 0)[:, None]).reshape(-1, n, 3)          # nowhere into the hair
    ring = np.concatenate([G_, G_[:, :1]], 1).reshape(-1, 3); gx = np.linspace(0, 2 * np.pi * rb.mean(), n + 1); gy = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G_, axis=0), axis=2).mean(1))]; U = np.stack([np.tile(gx, M), np.repeat(gy, n + 1)], 1); i, j = np.meshgrid(np.arange(M - 1), np.arange(n), indexing='ij'); q = (i * (n + 1) + j).ravel(); r = q + n + 1; T1 = np.concatenate([np.stack([q, q + 1, r], 1), np.stack([q + 1, r + 1, r], 1)])
    nn = np.cross(ring[T1[:, 1]] - ring[T1[:, 0]], ring[T1[:, 2]] - ring[T1[:, 0]]); T1 = T1[:, ::-1] if ((ring[T1].mean(1) - [0, top - .05, zc]) * nn)[len(T1) // 4:].sum() < 0 else T1; wl = np.zeros((len(ring), BD.NJ)); wl[:, 2] = 1; lip = gy[2]; e = U[:, 1] - lip
    rel = lambda a, v: .00045 * np.sin(a * 190 + 2.1 * np.sin(v * 70)) * np.sin(v * 160 + 1.7 * np.sin(a * 60)) + .00025 * np.exp(-((v - lip - .006) / .0020) ** 2) * (.6 + .4 * np.sin(a * 420)) - .0011 * np.exp(-((v - gy[12]) / .004) ** 2); dark = lambda a, v: 1 - .34 * np.exp(-((v - lip - .003) / .010) ** 2) * (.75 + .25 * np.sin(a * 31 + 1)) - .45 * np.exp(-((v - gy[12]) / .006) ** 2) - .10 * (.5 + .5 * np.sin(a * 23 + v * 40))
    # where the hair is cut off, a centimetre inside the edge, as the hair's shader asks for it: y > a + b z + c x round the middle of the head, in the game's axes (055zzz6za, uHatP)
    st.hat = [round(float(q), 4) for q in (eye + front * .01 - slope * (zf - B.O[2][2]) + .010 - B.O[2][1] - .098, -slope, tilt * np.sign(flop[0]))]
    return shape(B.put(IDLE, ring, wl), T1, U, wl, s.mat(cloth), s.part(part), wear=(.35 + .28 * np.exp(-((U[:, 1] - gy[9]) / .009) ** 2) + .3 * np.exp(-(e / .006) ** 2)).clip(0, 1), air=.95, rel=rel, dark=dark)


def kerchief(st, B, z, X, W, mats, parts, cloth, part, front=5.6, slope=.95, room=.9, bun=(1.6, .030), ends=(9.5, 8.0), around=72, seed=2):
    """a square of linen folded on the bias, laid across the brow and over the ears and tied at the nape. front = cm from the eyes up to its edge on the brow; slope = how much lower it sits per cm further back;
    room = cm for the hair; bun = (cm it stands out over the wound hair behind, how high above the knot that lies, m); ends = length of the two ends in cm. Its folds run from the brow to the knot, because that is where it is pulled"""
    s = Scene(st, B, z, X, W, mats, parts); hd = B.w[:, 2] > .55; T = B.T[hd[B.T].all(1)]; P = B.p; top = P[hd][:, 1].max(); eye = B.O[2][1] + .1075; q = P[hd & (abs(P[:, 1] - top + .055) < .006)][:, 2]; zc = .5 * (q.min() + q.max()); zf = P[hd & (abs(P[:, 1] - top + .045) < .006)][:, 2].max()
    n = around; th = np.arange(n) * 2 * np.pi / n; D = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); g = np.random.default_rng(seed); back = np.clip(-D[:, 2], 0, 1); edge = lambda zz: eye + front * .01 + np.minimum(slope * (zz - zf), 0) * (1 - .22 * np.clip((zf - zz) / .16, 0, 1))
    r = np.full(n, .085); ax = lambda r: np.stack([0 * th, np.minimum(edge(zc + D[:, 2] * r), top - .012), 0 * th + zc], 1)
    for _ in range(4): t, w, l = cut.rays(ax(r) + D * .2, -D, P, T, .2); r = np.where(t >= 0, .2 - l, r); f = np.fft.rfft(r); f[9:] = 0; r = np.maximum(np.fft.irfft(f, n), r - .001)
    low = ax(r); low[:, 0] = D[:, 0] * r; low[:, 2] = zc + D[:, 2] * r; peak = np.array([0, top, zc - .012]); rows = []
    for a in np.r_[0, .03, .07, np.linspace(.13, 1, 17)]:                                        # from the edge up over the skull to the crown, each thread on its shortest way
        c = low * (1 - a) + peak * a; o = np.array([0, B.O[2][1] + .085, zc]); d = unit(c - o); t, w, l = cut.rays(o + d * .25, -d, P, T, .25); h = np.where(t >= 0, .25 - l, np.linalg.norm(c - o, axis=1)); rows.append(o + d * (h + .0016 + room * .01 * np.clip(a / .13, 0, 1) ** .7)[:, None])
    G = np.array(rows); m = len(G)
    for _ in range(4): G[2:-1] += .5 * (.25 * (G[1:-2] + G[3:] + np.roll(G[2:-1], 1, 1) + np.roll(G[2:-1], -1, 1)) - G[2:-1])
    knot = low[n // 2] + [0, -.004, -.006]; O_ = unit(G - np.array([0, B.O[2][1] + .085, zc])); dk = np.linalg.norm(G - knot - [0, bun[1], 0], axis=2); G += O_ * (bun[0] * .01 * np.exp(-(dk / .036) ** 2))[..., None]          # the bun under it
    A = np.abs(np.arctan2(np.sin(th), -np.cos(th))); lev = np.linspace(0, 1, m)[:, None]; fold = sum(k * np.exp(-((lev - (c0 + c1 * (A[None] / np.pi))) / wd) ** 2) for k, c0, c1, wd in ((2.4, .05, .06, .035), (2.0, .13, .16, .045), (1.6, .22, .30, .05), (1.2, .34, .42, .06))) * np.clip(1.15 - A[None] / np.pi, 0, 1) ** .8 * (.8 + .2 * np.sin(3 * th + 1)); G += O_ * (fold * 1e-3 * (lev > .001))[..., None]
    ring = np.concatenate([G, G[:, :1]], 1).reshape(-1, 3); gx = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[low, low[:1]], axis=0), axis=1))]; gy = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=2).mean(1))]; U = np.stack([np.tile(gx, m), np.repeat(gy, n + 1)], 1); i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); q = (i * (n + 1) + j).ravel(); k = q + n + 1; T1 = np.concatenate([np.stack([q, q + 1, k], 1), np.stack([q + 1, k + 1, k], 1)])
    nn = np.cross(ring[T1[:, 1]] - ring[T1[:, 0]], ring[T1[:, 2]] - ring[T1[:, 0]]); T1 = T1[:, ::-1] if ((ring[T1].mean(1) - [0, top - .05, zc]) * nn).sum() < 0 else T1; wl = lambda x, d=0.: (lambda w_: (w_.__setitem__((slice(None), 2), 1 - d), w_.__setitem__((slice(None), 1), d), w_)[2])(np.zeros((len(x), BD.NJ))); mt, pt = s.mat(cloth), s.part(part)
    out = [shape(B.put(IDLE, ring, wl(ring)), T1, U, wl(ring), mt, pt, wear=(.3 + .4 * np.exp(-(U[:, 1] / .006) ** 2)).clip(0, 1), air=.95, dark=lambda a, v: 1 - .18 * np.exp(-((v - .004) / .006) ** 2))]
    # the knot, two turns of twisted cloth, and its two ends: narrow at the knot, spreading, hanging on the neck one lower than the other
    x, t, uv = lathe([(0, -.013), (.0075, -.010), (.0105, 0), (.0075, .010), (0, .013)], 12); F = np.stack([[0, 1., 0], [0, 0, -1.], [1., 0, 0]]); x = x @ F + knot + [0, 0, -.004]; t = t if np.linalg.det(F) > 0 else t[:, ::-1]; out.append(shape(B.put(IDLE, x, wl(x)), t, uv, wl(x), mt, pt, wear=.4, air=.8))
    for sg, L in zip((1, -1), ends):
        a, b = np.linspace(0, 1, 13), np.linspace(-1, 1, 7); u, v = np.meshgrid(a, b, indexing='ij'); hw = .006 + .022 * u ** .8 * (1 - .75 * np.clip((u - .72) / .28, 0, 1) ** 1.4 * (v * sg > -9)); sw = sg * (.012 + .034 * u) + hw * v; y_ = -L * .01 * (u - .10 * np.sin(np.pi * u) * 0) ; zz = -.006 - .010 * np.sin(np.pi * np.minimum(u * 1.4, 1)) + .0035 * np.sin(v * 4.2 + 2 * u + sg) * np.clip(u * 3, 0, 1)
        x = knot + np.stack([sw, y_, zz], -1).reshape(-1, 3); tn, w_, l_ = cut.nearest(x, P, B.T, .08); nr = unit(np.einsum('ij,ijk->ik', w_, B.n[B.T[tn]])); x = x + nr * np.where(tn >= 0, np.maximum(.006 - np.einsum('ij,ij->i', x - np.einsum('ij,ijk->ik', w_, P[B.T[tn]]), nr), 0), 0)[:, None]
        t = grid(13, 7) if grid.__code__.co_argcount > 1 else None; i, j = np.meshgrid(np.arange(12), np.arange(6), indexing='ij'); q = (i * 7 + j).ravel(); t = np.concatenate([np.stack([q, q + 7, q + 1], 1), np.stack([q + 1, q + 7, q + 8], 1)]); w_ = np.zeros((len(x), BD.NJ)); d = .5 * u.ravel(); w_[:, 2] = 1 - d; w_[:, 1] = d; uv = np.stack([sw.ravel(), u.ravel() * L * .01], 1)
        for back_ in (0, 1): t_ = t[:, ::-1] if back_ else t; out.append(shape(B.put(IDLE, x + [0, 0, -.0006 * (1 - 2 * back_)], w_), t_, uv, w_, mt, pt, wear=(.35 + .4 * (np.abs(v.ravel()) > .99)), air=.9))
    # where the hair is cut off, a centimetre inside the edge (see cap)
    st.hat = [round(float(q), 4) for q in (eye + front * .01 - slope * .86 * (zf - B.O[2][2]) + .010 - B.O[2][1] - .098, -slope * .86, 0.)]
    return out


def bonnet(st, B, z, X, W, mats, parts, cloth, part, front=4.2, slope=.42, band=2.2, over=(3.0, 4.2), sag=(1.0, 3.0), high=2.8, to=(-.75, -.66), tilt=.10, room=1.5, tucks=((-.62, 1.5, .19), (.30, 1.9, .17), (1.10, 1.3, .22), (2.05, 2.1, .20), (2.75, 1.4, .17), (3.75, 2.2, .22), (4.75, 1.7, .19)), around=60, seed=4):
    """the wide soft cap (bonete) of the late 1400s: a narrow band low on the brow and, sewn to it, a crown much too wide for the head, that puffs out over the band all round and hangs lowest on one side and behind.
    front = cm from the eyes up to the band's edge on the brow, slope = how much lower it sits at the back, band = its height, over = cm the crown stands out past the band (least, most), sag = cm its lip hangs below
    the band's upper edge (least, most), to = which way it leans (x, z), high = cm the crown stands over the skull, tilt = how much lower the band sits on that side, room = cm for the hair, tucks = (angle, depth in cm, breadth)
    of the dents where the cloth is folded in to the band"""
    s = Scene(st, B, z, X, W, mats, parts); hd = B.w[:, 2] > .55; T = B.T[hd[B.T].all(1)]; P = B.p; top = P[hd][:, 1].max(); eye = B.O[2][1] + .1075; sl = P[hd & (abs(P[:, 1] - top + .055) < .006)][:, 2]; zc = .5 * (sl.min() + sl.max()); n = around; th = np.arange(n) * 2 * np.pi / n; D = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); ph = np.random.default_rng(seed).uniform(0, 6.28, 12)
    to = np.array(to) / np.hypot(*to); zf = P[hd & (abs(P[:, 1] - top + .045) < .006)][:, 2].max(); y0 = lambda q, x_=0.: eye + front * .01 + slope * (q - zf) - tilt * np.sign(to[0]) * x_          # the height of the band's edge at a depth z
    def skull(h):
        r = np.full(n, .085)
        for _ in range(3): c = np.stack([0 * th, np.minimum(y0(zc + D[:, 2] * r, D[:, 0] * r) + h, top - .012), 0 * th + zc], 1); t, w, l = cut.rays(c + D * .2, -D, P, T, .2); r = np.where(t >= 0, .2 - l, r)
        f = np.fft.rfft(r); f[7:] = 0; return np.maximum(np.fft.irfft(f, n), r - .001)
    wave = lambda *a: sum(q * np.sin(k * th + ph[(k + j) % 12]) for j, (k, q) in enumerate(a)); b = band * .01; base, mid = skull(.004), skull(b); lean = .5 + .5 * (D[:, 0] * to[0] + D[:, 2] * to[1]); mix = lambda q: .01 * (q[0] + (q[1] - q[0]) * lean ** 1.3); rows = []
    # the band: up inside a little way, round the edge, up outside. It lies on the hair
    for h, o in ((.007, 3.0), (.002, 4.4), (0, 6.2), (.0014, 8.0), (.005, 8.8), (.012, 9.6), (b, 10.6)): k = h / b; q = base * (1 - k) + mid * k + o * 1e-3 + wave((3, .0008), (5, .0005)) * (.4 + k); rows.append(np.stack([D[:, 0] * q, y0(zc + D[:, 2] * q, D[:, 0] * q) + h + wave((2, .0006)), zc + D[:, 2] * q], 1))
    rb, yb = np.hypot(rows[-1][:, 0], rows[-1][:, 2] - zc), rows[-1][:, 1]; out, dn = mix(over) + wave((3, .0035), (5, .0022)), mix(sag) + wave((2, .0022), (4, .0020)); H = top + high * .01; dent = np.zeros(n)
    for a, d, w in tucks: dent += d * np.exp(-((np.arctan2(np.sin(th - a), np.cos(th - a))) / w) ** 2)
    R = rb + out * (1.06 - .17 * dent.clip(0, 2.2)); c0 = np.array([to[0] * .016, H, zc + to[1] * .016])      # between two tucks the cloth stands full, in a tuck it is drawn in; the crown's middle moves the way it leans
    for a, f in ((.18, 1.), (.42, 1.), (.68, .92), (.88, .62), (.985, .22), (1.0, -.22), (.965, -.62)):       # from the band's seam out underneath, round the lip, up again; f = how far below the seam, in parts of the sag
        q = rb + (R - rb) * a; rows.append(np.stack([D[:, 0] * q, yb - dn * f * (1. if f > 0 else 1.) + .002, zc + D[:, 2] * q], 1))
    lip = rows[-1]
    for t in (.07, .15, .24, .34, .45, .56, .67, .78, .88, .955):                     # over the top: full near the edge, then nearly flat, the folds of the tucks running in towards the middle
        r = 1 - t; c = c0 + (lip - c0) * [r, 0, r]; run = np.exp(-((t - .16) / .30) ** 2); c[:, 1] = lip[:, 1] + (H - lip[:, 1]) * (1 - r ** 2.9) ** .68 - (.0100 * dent.clip(0, 2.2) - .0045) * run - (.012 * lean ** 2 - wave((3, .0050), (4, .0040), (6, .0024))) * np.sin(np.pi * t); c[:, [0, 2]] += (D * (.0016 * np.sin(9 * th + ph[3]) * run)[:, None])[:, [0, 2]]; rows.append(c)
    G_ = np.array(rows); C_ = G_[8:].copy()
    for _ in range(1): C_[1:-1] += .45 * (.5 * (C_[:-2] + C_[2:]) - C_[1:-1]); C_ += .25 * (.5 * (np.roll(C_, 1, 1) + np.roll(C_, -1, 1)) - C_)
    G_[8:] = C_; tip = G_[-1].mean(0) - [0, .0006, 0]; G_ = np.concatenate([G_, np.repeat(tip[None, None], n, 1)]); M = len(G_); f_ = G_[7:].reshape(-1, 3); t, w, l = cut.nearest(f_, P, T, .08); m_ = unit(np.einsum('ij,ijk->ik', w, B.n[T[t]])); G_[7:] = (f_ + m_ * np.where(t >= 0, np.maximum(room * .009 - l, 0), 0)[:, None]).reshape(-1, n, 3)          # nowhere into the hair
    ring = np.concatenate([G_, G_[:, :1]], 1).reshape(-1, 3); gx = np.linspace(0, 2 * np.pi * rb.mean() * 1.2, n + 1); gy = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G_, axis=0), axis=2).mean(1))]; U = np.stack([np.tile(gx, M), np.repeat(gy, n + 1)], 1); i, j = np.meshgrid(np.arange(M - 1), np.arange(n), indexing='ij'); q = (i * (n + 1) + j).ravel(); r = q + n + 1; T1 = np.concatenate([np.stack([q, q + 1, r], 1), np.stack([q + 1, r + 1, r], 1)])
    nn = np.cross(ring[T1[:, 1]] - ring[T1[:, 0]], ring[T1[:, 2]] - ring[T1[:, 0]]); T1 = T1[:, ::-1] if nn[ring[T1].mean(1)[:, 1] > top].sum(0)[1] < 0 else T1; wl = np.zeros((len(ring), BD.NJ)); wl[:, 2] = 1; e, seam, brim = gy[2], gy[6], gy[12]; flipped = (T1[0] != [0, 1, n + 1]).any()
    k = np.array([0, 2, 5, 6, 8, 10, 12, 13, 15, 17, 19, 21, M - 1]); q = np.concatenate([np.stack([k[:-1] * (n + 1) + c, k[:-1] * (n + 1) + c + 2, k[1:] * (n + 1) + c, k[1:] * (n + 1) + c + 2], 1) for c in range(0, n, 2)]); far = np.concatenate([q[:, [0, 1, 2]], q[:, [1, 3, 2]]]); far = far[:, ::-1] if flipped else far          # from afar every second point does
    rel = lambda a, v: .00040 * np.sin(a * 190 + 2.1 * np.sin(v * 70)) * np.sin(v * 160 + 1.7 * np.sin(a * 60)) + .00025 * np.exp(-((v - e - .006) / .0020) ** 2) * (.6 + .4 * np.sin(a * 420)) - .0012 * np.exp(-((v - seam) / .0035) ** 2); dark = lambda a, v: 1 - .30 * np.exp(-((v - e - .003) / .010) ** 2) * (.75 + .25 * np.sin(a * 31 + 1)) - .50 * np.exp(-((v - seam) / .009) ** 2) - .10 * (.5 + .5 * np.sin(a * 23 + v * 40))
    st.hat = [round(float(q), 4) for q in (eye + front * .01 - slope * (zf - B.O[2][2]) + .010 - B.O[2][1] - .098, -slope, tilt * np.sign(to[0]))]      # where the hair is cut off: see cap()
    return shape(B.put(IDLE, ring, wl), T1, U, wl, s.mat(cloth), s.part(part), far=far, wear=(.35 + .30 * np.exp(-((U[:, 1] - brim) / .012) ** 2) + .3 * np.exp(-((U[:, 1] - e) / .006) ** 2)).clip(0, 1), air=.95, rel=rel, dark=dark)


def make(st, B, z, X, W, mats, parts, log):
    out = []; d = (z, X, W); st.sheets = {}; sw = getattr(st, 'swayed', None)
    for f, a, o in st.solids:
        r = f(st, B, *d, mats, parts, *a, **o); out += r if isinstance(r, list) else [r]          # a maker may give several things at once
        if getattr(st, 'shell', None) is not None and f.__name__ == 'brigandine': import plates; d = plates.over(st, z, X, W, plates.shell(st, B, z, X, W, **st.shell)); log('  rivets', st.rivets)          # what comes after the plates lies on them
        if f.__name__ == 'sheet': d = st.laid; st.swayed = st.laid_sway          # what comes after a sheet lies on it
    st.swayed = sw; return out


def earring(st, B, z, X, W, mats, parts, side, cloth, part, r=5.2, wire=.85, drop=-.036, k=5, n=20):
    """a plain ring through the lobe of an ear. side 'L' or 'R'; r = radius of the ring to the middle of the wire, wire = its radius (mm); drop = how far under the eyes the lobe ends (m).
    The lobe is looked for on the body itself: the outermost points of the head just above that height. It hangs from there, turned a little to the front, and moves with the head only."""
    s = Scene(st, B, z, X, W, mats, parts); sg = -1 if side == 'R' else 1; eye = B.O[2][1] + .1075; q = B.p[(B.w[:, 2] > .55) & (B.p[:, 0] * sg > .066) & (B.p[:, 2] < .058)]
    e = q[abs(q[:, 1] - eye - drop - .003) < .0035]; e = e[e[:, 0] * sg > (e[:, 0] * sg).max() - .0035]; c = np.array([(e[:, 0] * sg).max() * sg - sg * .0022, eye + drop + .0045 - r * 1e-3, np.median(e[:, 2])])
    th = np.linspace(0, 2 * np.pi, n + 1) + np.pi / 2; a = .32 * sg; ax = np.array([np.cos(a) * sg, 0, np.sin(a) * abs(sg)]); C = c + r * 1e-3 * (np.cos(th)[:, None] * ax + np.sin(th)[:, None] * [0, 1., 0])
    x, t, u = tube(C, wire * 1e-3 * (1 + .12 * np.cos(th - np.pi / 2 + np.pi)), k); w = np.zeros((len(x), B.w.shape[1])); w[:, 2] = 1
    return shape(B.put(IDLE, x, w), t, u, w, s.mat(cloth), s.part(part), wear=.3, air=1.)


# ---------------------------------------------------------------- goatskin clothes: whip stitches, a plaited belt, laced sandals (Halen Reed, 29 Dec 2026; docs/HALEN.md)
def whip(st, B, z, X, W, mats, parts, edges, cloth, part, gap=.95, inset=.75, r=1.15, lean=.42, seed=1):
    """thick thongs sewn round and round over an edge, or over a seam from one side to the other, each a stitch one sees: up out of a hole, slanting over the rim and down behind it.
    edges: [(piece, 'a-b'), ...] for hems, [(piece, 'a-b', piece2, 'c-d'), ...] for seams. gap: cm from one to the next, inset: cm from the hole to the edge, r: mm, lean: how far a stitch slants, in gaps"""
    s = Scene(st, B, z, X, W, mats, parts); g = np.random.default_rng(seed); byname = {p.name: p for p in st.pieces}; out = []; r *= 1e-3; mt, pt = s.mat(cloth), s.part(part)
    def run(name, e, n=None):
        p = byname[name]; L = np.asarray(p.edges[e], float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; ring = np.concatenate([np.asarray(q, float)[:-1] for q in p.edges.values()]); turn = np.sign(cut.cr2(ring, np.roll(ring, -1, 0)).sum()); n = n or max(2, int(d[-1] / gap))
        t = (np.arange(n) + .5) / n * d[-1]; at = lambda t: np.stack([np.interp(t, d, L[:, i]) for i in (0, 1)], 1); tan = unit(at(np.minimum(t + .2, d[-1])) - at(np.maximum(t - .2, 0))); return t, at, np.stack([-tan[:, 1], tan[:, 0]], 1) * turn, tan, n, d[-1]
    for q in edges:
        t, at, inn, tan, n, L = run(*q[:2]); jit = g.normal(0, .07, n) * gap; deep = inset * g.uniform(.86, 1.14, n); a = np.clip(t + jit - lean * gap * .5, .05, L - .05); b = np.clip(a + lean * gap, .05, L - .05); P0, N0, W0 = s.ons(q[0], at(a) + inn * deep[:, None]); P1, N1, W1 = s.ons(q[0], at(b) + inn * .06); thick = byname[q[0]].cloth.thick * 1e-3
        if len(q) == 2: o = unit(P1 - P0); pts = np.stack([P0 - N0 * r * .7, P0 * .55 + P1 * .45 + (N0 + N1) * r * .72, P1 + o * (r * .9) + N1 * r * .10, P1 + o * r * .3 - N1 * (thick * .5 + r * 1.1)], 1); Ws = np.stack([W0, (W0 + W1) / 2, W1, W1], 1)
        else:
            t2, at2, inn2, _, _, L2 = run(q[2], q[3], n); f = at2(np.array([.0, L2])); e0 = s.ons(q[0], at(np.array([.05])))[0][0]; back = np.linalg.norm(s.ons(q[2], f[:1])[0][0] - e0) > np.linalg.norm(s.ons(q[2], f[1:])[0][0] - e0); u = b / L * L2; u = L2 - u if back else u; P2, N2, W2 = s.ons(q[2], at2(u) + inn2[::-1 if back else 1] * deep[:, None])
            Nm = unit(N0 + N2); hi = np.maximum(((P1 - (P0 + P2) / 2) * Nm).sum(1), 0); pts = np.stack([P0 - N0 * r * .7, (P0 * .72 + P2 * .28) + Nm * (r * .8 + hi * .9)[:, None], (P0 * .28 + P2 * .72) + Nm * (r * .8 + hi * .9)[:, None], P2 - N2 * r * .7], 1); Ws = np.stack([W0, W0 * .72 + W2 * .28, W0 * .28 + W2 * .72, W2], 1)
        for i in range(n): x, t_, u_ = tube(pts[i], r * g.uniform(.85, 1.18), 3); sw = st.swayed[cKDTree(X).query(pts[i][1])[1]] if getattr(st, 'swayed', None) is not None else 0.; out.append(shape(x, t_, u_ + [i * .017, 0], np.repeat(Ws[i], 4, 0), mt, pt, wear=.35, sway=float(sw), far=NONE))
    return out          # each stitch a shape of its own: pack.py gives a small shape at a shoulder one place in the cloth (as to a button), and as one single shape the whole row stood off the hem


def plait_rows(width, rows, pitch, high):
    """the relief of a flat plait (metres): `rows` plaits side by side in `width`, each of strands that slant in from both sides and dive under one another in the middle -> height(u, v), shade(u, v)"""
    w = width / rows
    def parts_(u, v): k = np.floor(np.clip(v / w, 0, rows - 1e-6)); y = (v / w - k - .5) * 2; a = np.abs(y); side = y > 0; q = u / pitch + .5 * side + a * .62 + .27 * k; f = q - np.floor(q) - .5; return y, a, f
    def h(u, v): y, a, f = parts_(u, v); return high * (np.sqrt(np.clip(1 - (f / .5) ** 2, 0, 1)) * (.55 + .45 * np.sqrt(np.clip(1 - (a * .98) ** 4, 0, 1))) * (1 - .25 * np.exp(-(a / .16) ** 2)) - .5)
    def d(u, v): y, a, f = parts_(u, v); return np.clip(.62 * np.exp(-((np.abs(f) - .5) / .11) ** 2) + .45 * np.exp(-((a - 1) / .10) ** 2), 0, .8)
    return h, d


def braid(C, Nn, W, sway, wide, pitch, mt, pt, flat=.72, per=7, k=4, wear=.5, phase=0.):
    """a plait of three thongs laid one over the other along the line C, as one plaits hair: each goes from side to side once in `pitch` and dives twice (x = a sin t, z = b sin 2t). wide: metres over all; flat: how much
    flatter than broad; per: rings to one pitch, k: corners of a thong. Only near: from afar plait_belt has a plain cord in its place"""
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; n = max(4, int(round(d[-1] / pitch * per)) + 1); q = np.linspace(0, d[-1], n); at = lambda a: np.stack([np.interp(q, d, a[:, i]) for i in range(a.shape[1])], 1); c, nm, w = at(C), unit(at(Nn)), at(np.broadcast_to(W, (len(C), W.shape[-1]))); sw = np.interp(q, d, np.broadcast_to(sway, (len(C),)))
    tg = unit(np.gradient(c, axis=0)); sd = unit(np.cross(tg, nm)); nm = unit(np.cross(sd, tg)); r = wide * .225; a, b = wide / 2 - r * .95, r * .80; out = []
    for j in range(3):
        f = 2 * np.pi * (q / pitch + j / 3.) + phase; deep = np.sin(2 * f); L = c + sd * (a * np.sin(f))[:, None] + nm * (b * flat * deep)[:, None]; t_ = unit(np.gradient(L, axis=0)); s_ = unit(np.cross(t_, nm)); n_ = unit(np.cross(s_, t_)); e = (np.arange(k + 1) + .5) * 2 * np.pi / k
        x = (L[:, None] + s_[:, None] * (np.cos(e) * r * 1.12)[None, :, None] + n_[:, None] * (np.sin(e) * r * flat * 1.12)[None, :, None]).reshape(-1, 3); u = np.stack([np.repeat(q * 1.15 + j * .031, k + 1), np.tile(e * r, n)], 1); i, m = np.meshgrid(np.arange(n - 1), np.arange(k), indexing='ij'); p, p1 = (i * (k + 1) + m).ravel(), ((i + 1) * (k + 1) + m).ravel(); t = np.concatenate([np.stack([p, p + 1, p1], 1), np.stack([p + 1, p1 + 1, p1], 1)])
        nr = np.cross(x[t[:, 1]] - x[t[:, 0]], x[t[:, 2]] - x[t[:, 0]]); t = t if ((x[t].mean(1) - L[t[:, 0] // (k + 1)]) * nr).sum() > 0 else t[:, ::-1]; low = np.repeat(.5 - .5 * deep, k + 1); edge = np.abs(np.tile(np.cos(e), n)); out.append(shape(x, t, u, np.repeat(w, k + 1, 0), mt, pt, wear=(wear + .25 * (1 - low)), sway=np.repeat(sw, k + 1), air=.95 - .42 * low - .12 * edge, far=NONE))      # where one goes under the next no light comes
    return out


def plait_belt(st, B, z, X, W, mats, parts, y, cloth, part, width=4.2, rows=2, thick=4.2, tilt=0., layers=None, at=37., ends=((-1., 24.5, -.55), (6., 27.5, .75), (19., 17., 1.9)), tail=1.55, pitch=.026):
    """a belt of plaited goatskin drawn tight at height y (cm), knotted at `at` degrees from the front towards his left, with its plaited ends hanging down on the cloth and end in a knot and a tassel of loose thongs.
    ends: (degrees further round where it hangs, how long in cm, how far beside the knot it comes out in cm); tail: cm, how broad an end is"""
    s = Scene(st, B, z, X, W, mats, parts); wm = width * .01 + 2 * thick * 1e-3 * .75; h, dk = plait_rows(wm, rows, pitch, .0027); ring = belt(st, B, z, X, W, mats, parts, y, cloth, part, width=width, thick=thick, tilt=tilt, layers=layers, tail=0); q = ring['charts'][0]; ring['charts'] = [(q[0], q[1], h, dk)]; out = [ring]; mt, pt = s.mat(cloth), s.part(part)
    P = np.concatenate([X, s.P]); reg = z['region'][z['T'][:, 0]]; T = z['T'][(reg == 0) | (reg >= 3)]; A = np.concatenate([T, B.T[B.torso[B.T].all(1)] + len(X)]); Ws = np.concatenate([W, B.w]); up = np.array([0, 1., 0])
    M = B.mats(IDLE)[11]; c = M[:, :3] @ np.array([0, y * .01, 0]) + M[:, 3]; rx = ring['X']; c[[0, 2]] = (rx[:, [0, 2]].min(0) + rx[:, [0, 2]].max(0)) / 2; an = np.arctan2(rx[:, 0] - c[0], rx[:, 2] - c[2]); rr = np.hypot(rx[:, 0] - c[0], rx[:, 2] - c[2]); a0 = np.radians(at)
    def on_belt(a, dy=0.): k = np.abs(np.angle(np.exp(1j * (an - a)))) < .09; d = np.array([np.sin(a), 0, np.cos(a)]); return c + d * rr[k].max() + up * dy, d, ring['W'][k].mean(0)
    p0, nn, w0 = on_belt(a0); p1 = on_belt(a0 + .12)[0]; sd = unit((p1 - p0) * [1, 0, 1]); nn = unit(np.cross(sd, up)); nn = nn if nn @ (p0 - c) > 0 else -nn; hw = width * .005; th = thick * 1e-3; h2, d2 = plait_rows(np.pi * tail * .0072, 2, pitch * .86, .0017)
    def cord(C_, Nn, w_, t_, Wr, wear=.5, sway=0., k=8, far=None):                          # a flat-oval plaited cord: w_ broad, t_ thick (metres); Nn outward
        tg = unit(np.gradient(C_, axis=0)); a = unit(np.cross(tg, Nn)); b = unit(np.cross(a, tg)); b = np.where(((b * Nn).sum(1) < 0)[:, None], -b, b); f = np.arange(k + 1) * 2 * np.pi / k; w_, t_ = (np.broadcast_to(v, (len(C_),))[:, None, None] for v in (w_, t_)); x = (C_[:, None] + a[:, None] * np.cos(f)[None, :, None] * w_ / 2 + b[:, None] * np.sin(f)[None, :, None] * t_ / 2).reshape(-1, 3)
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C_, axis=0), axis=1))]; u = np.stack([np.repeat(d, k + 1), np.tile(f / (2 * np.pi) * np.pi * tail * .0072, len(C_))], 1); i, j = np.meshgrid(np.arange(len(C_) - 1), np.arange(k), indexing='ij'); p, q = (i * (k + 1) + j).ravel(), ((i + 1) * (k + 1) + j).ravel(); t = np.concatenate([np.stack([p, p + 1, q], 1), np.stack([p + 1, q + 1, q], 1)])
        nr = np.cross(x[t[:, 1]] - x[t[:, 0]], x[t[:, 2]] - x[t[:, 0]]); mid = C_[t[:, 0] // (k + 1)]; t = t if ((x[t].mean(1) - mid) * nr).sum() > 0 else t[:, ::-1]; return shape(x, t, u, np.repeat(Wr, k + 1, 0), mt, pt, wear=wear, sway=np.repeat(sway, k + 1) if np.ndim(sway) else sway, rel=h2, dark=d2)
    tw, tt = tail * .01, tail * .0062
    # the knot: one end comes up behind the belt, over it and through; seen from in front a short thick band standing across the belt, and a loop slanting over it
    dup = lambda v, n: np.repeat(v[None], n, 0); far_only = lambda q: dict(q, I0=NONE)
    for k_, (ax, tilt_, long_, high_, wide_) in enumerate(((up, .10, hw + .0030, .55, .0052), (sd, .42, .0155, 1.45, .0048))):          # a knot is strands lying side by side, drawn tight round each other: first the turn that stands over the belt, then the one that goes slanting over it
        ot = np.cross(nn, ax); d_ = unit(ax + ot * tilt_ * (1 if k_ else -1)); o_ = np.cross(nn, d_); e = np.linspace(-1, 1, 9); mid_ = p0 + nn * (th * .55 + tt * high_) - up * .0015
        for j_ in (-1, 0, 1):
            C = mid_ + d_ * (e * long_)[:, None] + o_ * (j_ * wide_ * (1 - .22 * np.abs(e) ** 3) + .0012 * np.sin(e * 2.2 + j_))[:, None] + nn * (.0050 * np.sqrt(np.clip(1 - (e * .98) ** 2, 0, 1)) - .0050 * np.abs(e) ** 5 + (.0012 if j_ == 0 else 0))[:, None]
            out.append(cord(C, dup(nn, 9), .0062 * (1 - .15 * np.abs(e) ** 3), .0056 * (1 - .15 * np.abs(e) ** 3), dup(w0, 9), wear=.6 + .1 * (j_ == 0), k=6, far=NONE if j_ else None))
    for i, (da, long, beside) in enumerate(ends):
        m = 22; e = np.linspace(0, 1, m); L = long * .01; side = sd * (beside * .01 * np.minimum(e * 9, 1) + np.sin(np.radians(da)) * .10 * np.minimum(e * 2, 1) + .004 * np.sin(e * 4. + i * 2))[:, None]; q = p0 + nn * (th * .5 + tt * .6) + side + up * (-hw * .3 - e * L)[:, None]
        for _ in range(40):
            o = q + nn * .10; t_, w_, d_ = cut.rays(o, np.repeat(-nn[None], m, 0), P, A, .2); face = np.where(t_ >= 0, .10 - d_, -.05); want = np.maximum(face + tt * .56, -.02); want = np.convolve(np.pad(want, 2, 'edge'), [.1, .2, .4, .2, .1], 'valid'); q = q + nn * (np.maximum(want, face + tt * .5) * step(.02, .16, e))[:, None] * .6
            if np.abs(want[e > .16]).max() < 4e-4: break
        tj, wj, _ = cut.nearest(q, P, A, .1); Wt = np.einsum('ij,ijk->ik', wj, Ws[A[tj]]); f1 = step(0, .5, e)[:, None]; Wt = w0 * (1 - f1) + Wt * f1; Wt[:, FAR_ONES] = 0; none = Wt.sum(1) < 1e-6; Wt[none] = w0; Wt /= Wt.sum(1, keepdims=True); under_ = np.r_[st.swayed, np.zeros(len(s.P))] if getattr(st, 'swayed', None) is not None else np.zeros(len(P)); sw = np.einsum('ij,ij->i', wj, under_[A[tj]]); out += braid(q, dup(nn, m), Wt, sw, tw, pitch * 1.12, mt, pt, phase=i * 1.7, wear=.55); out.append(far_only(cord(q[::3], dup(nn, len(q[::3])), tw, tt * 1.2, Wt[::3], wear=.55, sway=sw[::3], k=5)))
        en = q[-1]; dn = unit(q[-1] - q[-3]); f = np.linspace(-1, 1, 6); out.append(cord(en + dn * (f * .008)[:, None] + nn * .001, np.repeat(nn[None], 6, 0), tw * (.62 + .55 * np.sqrt(np.clip(1 - (f * .9) ** 2, 0, 1))), tt * (.8 + .75 * np.sqrt(np.clip(1 - (f * .9) ** 2, 0, 1))), np.repeat(Wt[-1:], 6, 0), wear=.7, sway=float(sw[-1]))); g = np.random.default_rng(31 + i)
        for j in range(9):                                                               # the tassel: thongs that were not plaited any further
            a = (j - 4) / 4.; ln = .050 * g.uniform(.80, 1.12); f = np.linspace(0, 1, 6); C = en + dn * (.004 + f * ln)[:, None] + sd * (a * (.0040 + .0050 * f) + .0022 * np.sin(f * 4 + j * 1.9) * f)[:, None] + nn * (.0030 * (j % 2) - .0004)
            x, t, u = tube(C, .0019 * (1 - .25 * f), 3); out.append(shape(x, t, u + [j * .013, 0], Wt[-1], mt, pt, wear=.8, sway=float(sw[-1]), air=.95 - .35 * (j % 2 == 0), far=NONE))      # they swing with the skirt they lie on: with more or less of it they sank into it
    return join(*out)


def sandal(st, B, z, X, W, mats, parts, side, cloth, part, sole=None, straps=((.090, .066, 1.5), (.060, .034, 1.4), (.030, .006, 1.4)), high=(13.6, 15.0), thong=.55, thick=1.9):
    """an open sandal on the foot of `side`: a sole cut round the foot, broad straps over it that go down into the sole on both sides, a band round the heel, and thongs that cross behind the ankle, go round the leg twice and are
    tied in front. straps: (metres before the foot's middle on the inner side, on the outer side, cm broad); high: cm above the ground where the thong goes round, as often as heights are given. Every strap is laid on the skin and drawn taut over it"""
    s = Scene(st, B, z, X, W, mats, parts); f, k = BD.LEG[side][2], BD.LEG[side][1]; keep = B.legged[side]; P = B.p; T = B.T[keep[B.T].all(1)]; sg = 1 if side == 'L' else -1; LP = P[keep]; low = LP[LP[:, 1] < .05]; toe, heel = low[:, 2].max(), low[:, 2].min(); mt, pt = s.mat(cloth), s.part(part); out = []; ms = s.mat(sole or cloth); TOP = .0045
    row = lambda zz, r=.012: low[np.abs(low[:, 2] - zz) < r]
    def over(a, zz):                                                                          # the skin across the foot at zz; a: degrees, 0 on top, + outwards
        q = row(zz); c = np.array([(q[:, 0].min() + q[:, 0].max()) / 2, .016, zz]); d = np.array([sg * np.sin(np.radians(a)), np.cos(np.radians(a)), 0]); t, w, l = cut.rays((c + d * .12)[None], -d[None], P, T, .12); return c + d * (.12 - l[0] if t[0] >= 0 else .03)
    def round_(a, y):                                                                         # and round the ankle at height y; 0 in front, + outwards
        q = LP[np.abs(LP[:, 1] - y) < .010]; q = q[q[:, 2] < B.O[f][2] + .075]; c = np.r_[(q[:, 0].min() + q[:, 0].max()) / 2, y, (q[:, 2].min() + min(q[:, 2].max(), B.O[f][2] + .05)) / 2]; d = np.array([sg * np.sin(np.radians(a)), 0, np.cos(np.radians(a))]); t, w, l = cut.rays((c + d * .12)[None], -d[None], P, T, .12); return c + d * (.12 - l[0] if t[0] >= 0 else .035)
    def sole_at(a, zz): q = row(zz); x = q[:, 0].max() if a * sg > 0 else q[:, 0].min(); return np.array([x + (.0012 if a * sg > 0 else -.0012), TOP - .001, zz])
    def laid(ctrl, wide, th, closed=False, step_=.0075, clear=.0003, lift=0.):
        c = np.asarray(ctrl, float); c = np.concatenate([c, c[:1]]) if closed else c; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; n = max(6, int(d[-1] / step_)); t = np.linspace(0, d[-1], n + 1); C_ = np.stack([np.interp(t, d, c[:, i]) for i in range(3)], 1); C_ = C_[:-1] if closed else C_
        nm = None
        for r in range(46):
            a = (np.roll(C_, 1, 0) + np.roll(C_, -1, 0)) / 2; m = C_ + (a - C_) * .6
            if not closed: m[[0, -1]] = C_[[0, -1]]
            tj, w, dd = cut.nearest(m, P, T, .05); hit = tj >= 0; nm = np.where(hit[:, None], unit(np.einsum('ij,ijk->ik', w, B.n[T[np.maximum(tj, 0)]])), [0, 1., 0]); push = np.where(hit, np.maximum(clear + lift - dd, 0), 0)
            if not closed: push[[0, -1]] = 0
            C_ = m + nm * push[:, None]
        tj, w, dd = cut.nearest(C_, P, T, .05); Wt = np.einsum('ij,ijk->ik', w, B.w[T[np.maximum(tj, 0)]]); sm = lambda a, m_: (lambda q: sum(b * np.roll(q, i, 0) for i, b in zip((-1, 0, 1), (.25, .5, .25)))[1:-1] if not closed else sum(b * np.roll(a, i, 0) for i, b in zip((-1, 0, 1), (.25, .5, .25))))(np.concatenate([a[:1], a, a[-1:]]))
        for _ in range(4): nm = unit(sm(nm, 0))
        for _ in range(3): Wt = sm(Wt, 0)
        tg = unit((np.roll(C_, -1, 0) - np.roll(C_, 1, 0)) if closed else np.gradient(C_, axis=0)); sd = unit(np.cross(tg, nm)); nm = unit(np.cross(sd, tg)); cl = np.r_[np.arange(len(C_)), 0] if closed else np.arange(len(C_)); x, t_, u, at_ = strip(C_[cl], nm[cl], sd[cl], wide, th)
        # a broad strap bends over the skin across itself too: no edge of it cuts into the foot
        tj, w, dd = cut.nearest(x, P, T, .05); mm = unit(np.einsum('ij,ijk->ik', w, B.n[T[np.maximum(tj, 0)]])); x = x + mm * np.where(tj >= 0, np.clip(clear * .3 - dd, 0, .006), 0)[:, None]; Wx = Wt[cl][at_]; wd = wide + 2 * th * .7; rel = (lambda a, b: .00045 * np.exp(-((np.minimum(b, wd - b) - th * .7 - .0022) / .0005) ** 2) * -1 + .00016 * np.sin(a * 420 + 3 * np.sin(b * 300))) if wide > .009 else None
        out.append(shape(B.put(IDLE, x, Wx), t_, u, Wx, mt, pt, wear=.55, air=.9, rel=rel, far=strap_far(t_, len(cl)))); return C_, nm, Wt
    for i, (zi, zo, wd) in enumerate(straps): laid([sole_at(-1, zi), *[over(a, zi + (zo - zi) * (a + 90) / 180) for a in range(-84, 85, 12)], sole_at(1, zo)], wd * .01, thick * 1e-3, lift=.0004 * (i % 2))
    mid = B.O[f][2]; laid([sole_at(-1, mid + .012), round_(-105, .030), round_(-140, .046), round_(180, .052), round_(140, .046), round_(105, .030), sole_at(1, mid + .012)], .012, thick * 1e-3)
    y0, y1 = high[0] * .01, high[-1] * .01; tw = thong * .01
    for q in (1, -1): laid([sole_at(q, mid + .034), round_(62 * q, .045), round_(100 * q, .072), round_(140 * q, .092), round_(180, .112), round_(-135 * q, .126), round_(-90 * q, y0 + .001)], tw, .0022, lift=.0003 if q > 0 else .0024)
    for i, y in enumerate((y0, *[v * .01 for v in high[1:]])): C_, nm, Wt = laid([round_(a, y + .0035 * np.cos(np.radians(a + 40)) * (1 if i % 2 else -1)) for a in range(0, 360, 20)], tw, .0023, closed=True, lift=.0002)
    i = int(np.argmin(np.linalg.norm(C_ - round_(38, y1), axis=1))); o_ = nm[i]; sdv = unit(np.cross([0, 1., 0], o_)); wl = Wt[i]
    for x, t, uv, e in bow(C_[i] + o_ * .003 + [0, -.004, 0], sdv, np.array([0, 1., 0]), o_, .020, .034, .0017): out.append(shape(B.put(IDLE, x, np.broadcast_to(wl, (len(x), BD.NJ))), t, uv, wl, mt, pt, wear=.6, sway=0., far=NONE))
    # the sole: cut round the foot a finger's breadth wider, two layers with a seam in the edge
    lo = LP[LP[:, 1] < .022]; a = np.linspace(0, 2 * np.pi, 49)[:-1]; c = np.array([0, 0, (toe + heel) / 2]); zz = np.linspace(heel, toe, 70); xl, xr = [np.array([fn(lo[np.abs(lo[:, 2] - q) < .010][:, 0]) if (np.abs(lo[:, 2] - q) < .010).any() else np.nan for q in zz]) for fn in (np.min, np.max)]; ok = ~np.isnan(xl); zz, xl, xr = zz[ok], xl[ok], xr[ok]; c[0] = (xl.mean() + xr.mean()) / 2; L = np.r_[np.c_[xl, zz], np.c_[xr, zz][::-1]]; h = L[ConvexHull(L).vertices]; h = np.concatenate([np.linspace(p, q, 12, endpoint=False) for p, q in zip(h, np.roll(h, -1, 0))]); 
    aa = np.arctan2(h[:, 0] - c[0], h[:, 1] - c[2]); rr = np.hypot(h[:, 0] - c[0], h[:, 1] - c[2]); o = np.argsort(aa); rad = np.interp(np.angle(np.exp(1j * a)), np.r_[aa[o] - 2 * np.pi, aa[o], aa[o] + 2 * np.pi], np.tile(rr[o], 3)); rad = np.convolve(np.r_[rad[-3:], rad, rad[:3]], [.1, .25, .3, .25, .1], 'same')[3:-3] + .0052; n = 48
    prof = ((.0, TOP), (.80, TOP), (.985, TOP), (1.0, TOP - .0012), (1.0, -.0010), (.992, -.0018), (1.0, -.0026), (.995, -.0068), (.0, -.0072)); rg = np.concatenate([np.stack([c[0] + np.sin(a) * rad * q, np.full(n, y_), c[2] + np.cos(a) * rad * q], 1) for q, y_ in prof]); i, j = np.meshgrid(np.arange(len(prof) - 1), np.arange(n), indexing='ij'); q = (i * n + j).ravel(); q1 = (i * n + (j + 1) % n).ravel(); t3 = np.concatenate([np.stack([q, q + n, q1], 1), np.stack([q1, q + n, q1 + n], 1)]); nn = np.cross(rg[t3[:, 1]] - rg[t3[:, 0]], rg[t3[:, 2]] - rg[t3[:, 0]]); t3 = t3[np.linalg.norm(nn, axis=1) > 1e-12]; nn = np.cross(rg[t3[:, 1]] - rg[t3[:, 0]], rg[t3[:, 2]] - rg[t3[:, 0]]); t3 = t3[:, ::-1] if ((rg[t3].mean(1) - c) * nn).sum() < 0 else t3
    t, w, l = cut.nearest(rg + [0, .006, 0], P, T, .2); ws = np.einsum('ij,ijk->ik', w, B.w[T[t]]); q = np.concatenate([np.stack([a_ * n + i2, b_ * n + i2, a_ * n + i3], 1) for a_, b_ in zip([0, 2], [2, 7]) for i2, i3 in [(np.arange(0, n, 2), (np.arange(0, n, 2) + 2) % n)]] + [np.stack([a_ * n + i3, b_ * n + i2, b_ * n + i3], 1) for a_, b_ in zip([0, 2], [2, 7]) for i2, i3 in [(np.arange(0, n, 2), (np.arange(0, n, 2) + 2) % n)]]); nn = np.cross(rg[q[:, 1]] - rg[q[:, 0]], rg[q[:, 2]] - rg[q[:, 0]]); q = q[np.linalg.norm(nn, axis=1) > 1e-12]; nn = np.cross(rg[q[:, 1]] - rg[q[:, 0]], rg[q[:, 2]] - rg[q[:, 0]]); q = q[:, ::-1] if ((rg[q].mean(1) - c) * nn).sum() < 0 else q          # from afar: its top and its rim, half as many corners
    out.append(shape(B.put(IDLE, rg, ws), t3, np.c_[rg[:, 0] + rg[:, 1] * .8, rg[:, 2] + rg[:, 1] * .6] + [0, .3], ws, ms, pt, wear=.8, air=.75, far=q)); return join(*out)
