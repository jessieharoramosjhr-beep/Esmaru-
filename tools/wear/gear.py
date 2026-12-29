"""What a man carries who watches over a cave at night: sash, net, coil of cord, net needle, bag, chest strap, bone toggle, necklace, wrist bands, and the long locks of a goat's hide.

Made for Halen Reed's night watch (Jessie's first sheet of him, 29 Dec 2026, docs/concepts/halen/night-watch.jpg; docs/HALEN.md). Each maker is asked for in a set with S.solid(gear.sash, ...) as those in solids.py are,
and gives back shapes laid on the finished drape. All of it is hide, plant cord, bone and shell: no metal and no cloth of wool or linen [S, docs/CLOTHING.md].
Places: angle = degrees from the front towards his left, y = cm above the ground, standing."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as gf
import cut, body as BD
from solids import Scene, shape, join, strip, tube, unit, NONE, FAR_ONES, grid
from body import IDLE, S as step

UP = np.array([0, 1., 0])


def lumps(a, b, cell, seed=0):
    """smooth chance from 0 to 1 over a flat picture (metres), its hills about `cell` metres wide. (Sines inside sines, used here before, drew rings like the grain of wood on his bag and strap)"""
    x, y = np.asarray(a, float) / cell + 91.7, np.asarray(b, float) / cell + 47.3; i, j = np.floor(x), np.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); h = lambda p, q: (lambda s: s - np.floor(s))(np.sin(p * 127.1 + q * 311.7 + seed * 74.7) * 43758.5453)
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v


def worn_hide(a, b, seed=0, deep=1.):
    """the face of old hide, metres: dents of a hand's use, finer lumps in them, and creases that wander"""
    m = lumps(a, b, .014, seed + 3) * .65 + lumps(a, b, .006, seed + 4) * .35; return deep * (.00065 * (lumps(a, b, .021, seed) - .5) + .00036 * (lumps(a, b, .0075, seed + 1) - .5) + .00020 * (lumps(a, b, .0030, seed + 2) - .5) - .00026 * np.exp(-((m - .5) / .022) ** 2))


WRIST = {'L': (18, 19), 'R': (20, 21)}          # the middle of the forearm and the wrist


# ------------------------------------------------------------------------------------------------ what lies under a thing
class Ground:
    """skin and cloth together as one surface to lay things on. layers: which cloth counts; arms: with his arms"""
    def __init__(g, s, layers=None, arms=False, body=True):
        T = s.z['T']; T = T if layers is None else T[np.isin(s.z['layer'][T[:, 0]], layers)]; n = len(s.X); bt = s.B.T if arms else s.B.T[s.B.torso[s.B.T].all(1)]
        legs = s.B.T[(s.B.legged['L'] | s.B.legged['R'])[s.B.T].all(1)]; g.P = np.concatenate([s.X, s.P]); g.T = np.concatenate([T, bt + n, legs + n]) if body else T; g.N = np.concatenate([s.N, s.bn]); g.W = np.concatenate([s.W, s.B.w])
        sw = getattr(s.st, 'swayed', None); g.S = np.r_[sw if sw is not None else np.zeros(n), np.zeros(len(s.P))]
    def _at(g, t, w): q = g.T[np.maximum(t, 0)]; f = lambda a: np.einsum('ij,ijk->ik', w, a[q]); return f(g.P), unit(f(g.N)), f(g.W), np.einsum('ij,ij->i', w, g.S[q])
    def out(g, o, d, far=.6):
        """seen from outside: the first thing met from o + d far inwards. -> place, outward, weights, sway, met"""
        o, d = np.atleast_2d(o), np.atleast_2d(d); d = np.broadcast_to(d, o.shape); t, w, l = cut.rays(o + d * far, -d, g.P, g.T, far); return (*g._at(t, w), t >= 0)
    def near(g, X, reach=.12): t, w, d = cut.nearest(X, g.P, g.T, reach); return (*g._at(t, w), np.where(t >= 0, d, reach))
    def off(g, X, clear, rounds=3, most=.03):
        """push points out until they stand `clear` metres off"""
        for _ in range(rounds): p, n, w, s, d = g.near(X); X = X + n * np.clip(clear - d, 0, most)[:, None]
        return X


def axis(s, y):
    """the middle of his trunk at height y (cm), standing"""
    M = s.B.mats(IDLE)[11]; c = M[:, :3] @ np.array([0, y * .01, 0]) + M[:, 3]; q = s.P[(abs(s.P[:, 1] - c[1]) < .012) & s.B.torso]; c[0] = (q[:, 0].min() + q[:, 0].max()) / 2; c[2] = (q[:, 2].min() + q[:, 2].max()) / 2; return c


def dirs(a): a = np.radians(np.asarray(a, float)); return np.stack([np.sin(a), np.zeros_like(a), np.cos(a)], -1)


def clean(W, none=None):
    """nothing that hangs at the waist goes with an arm"""
    W = W.copy(); W[:, FAR_ONES] = 0; s = W.sum(1); bad = s < 1e-6; W[bad] = 0; W[bad, 0] = 1; return W / W.sum(1, keepdims=True)


def cords(L, r, mt, pt, W, sway, k=3, wear=.5, far=None, seed=0):
    """many cords at once, each a line of the same number of points: L (n, m, 3), W (n, m, joints), sway (n, m). As one shape. far: None = as near, False = nothing, a number = only every so many places along it"""
    n, m = L.shape[:2]; t = unit(np.gradient(L, axis=1)); a = np.cross(t, [.05, .1, 1.]); a = unit(np.where(np.linalg.norm(a, axis=2, keepdims=True) < .2, np.cross(t, UP), a)); b = np.cross(t, a); f = np.arange(k) * 2 * np.pi / k; r = np.broadcast_to(r, (n, m))[:, :, None, None]
    X = (L[:, :, None] + r * (a[:, :, None] * np.cos(f)[None, None, :, None] + b[:, :, None] * np.sin(f)[None, None, :, None])).reshape(-1, 3); g = np.random.default_rng(seed); d = np.concatenate([np.zeros((n, 1)), np.cumsum(np.linalg.norm(np.diff(L, axis=1), axis=2), 1)], 1); U = np.stack([np.repeat((d + g.uniform(0, .3, n)[:, None]).ravel(), k), np.tile(f * .003, n * m)], 1)
    i, j, q = np.meshgrid(np.arange(n), np.arange(m - 1), np.arange(k), indexing='ij'); A = lambda j_, q_: (i * m + j_) * k + q_ % k; a_, b_, c_, d_ = A(j, q).ravel(), A(j, q + 1).ravel(), A(j + 1, q).ravel(), A(j + 1, q + 1).ravel(); T = np.concatenate([np.stack([a_, b_, c_], 1), np.stack([b_, d_, c_], 1)])
    F = None if far is None else NONE
    if far: at = np.unique(np.r_[np.arange(0, m - 1, far), m - 1]); i, j, q = np.meshgrid(np.arange(n), np.arange(len(at) - 1), np.arange(k), indexing='ij'); a_, b_, c_, d_ = A(at[j], q).ravel(), A(at[j], q + 1).ravel(), A(at[j + 1], q).ravel(), A(at[j + 1], q + 1).ravel(); F = np.concatenate([np.stack([a_, b_, c_], 1), np.stack([b_, d_, c_], 1)])
    return shape(X, T, U, np.repeat(W.reshape(n * m, -1), k, 0), mt, pt, wear=np.repeat(np.broadcast_to(wear, (n, m)).ravel(), k), sway=np.repeat(np.broadcast_to(sway, (n, m)).ravel(), k), far=F)


def solid_of(prof, k, squash=(1., 1.), gathers=0, deep=0.):
    """a turned shape round y: prof = (radius, y) from top to bottom; squash: how wide and how deep; gathers: folds round its neck -> points, triangles, places"""
    prof = np.asarray(prof, float); m = len(prof); a = np.arange(k + 1) * 2 * np.pi / k; R = prof[:, :1] * (1 + deep * np.cos(a * gathers)[None] * (np.linspace(1, 0, m) ** 2)[:, None]); X = np.stack([R * np.sin(a) * squash[0], np.repeat(prof[:, 1:], k + 1, 1), R * np.cos(a) * squash[1]], 2).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); p, q = (i * (k + 1) + j).ravel(), ((i + 1) * (k + 1) + j).ravel(); T = np.concatenate([np.stack([p, q, p + 1], 1), np.stack([p + 1, q, q + 1], 1)]); rr = prof[:, 0].max(); return X, T, np.stack([np.tile(a * rr, m), np.repeat(-prof[:, 1], k + 1)], 1)


# ------------------------------------------------------------------------------------------------ a second skirt over the first
def sheet(st, B, z, X, W, mats, parts, name, cloth, part, over, off=4., even=26, h=1.55, folds=None, flare=5., seams=(), seed=1, swell=None):
    """one more skirt or rag, laid over the one that hangs already: over = {piece: outline}, each outline in the pattern of the piece it lies on, corners named as in a Piece. It bridges that one's hollows as thicker hide does, and
    goes with it in every pose, so the two can never cross. (Three skirts hung over each other by the solver rubbed one another up his hips, or rolled up at a corner.) off: mm it stands off; even: rounds of smoothing; folds = (n, mm,
    cm, slant): small folds from its upper edge down; swell(k, x, y): how much of a fold is there, k = which piece of `over` (none under what lies on it, or they come up through that); flare: mm its free lower edge stands off more; seams: names of edges that are joined to another piece and get no rim. Afterwards its pieces are called name + ' ' + piece"""
    s = Scene(st, B, z, X, W, mats, parts); mt, pt = s.mat(cloth), s.part(part); g = np.random.default_rng(seed); Ps, Ns, Ws, Qs, Ts, Is, Ss, rims, n0 = [], [], [], [], [], [], [], [], 0; st.outlines = getattr(st, 'outlines', {}); swayed = getattr(st, 'swayed', None); swayed = np.zeros(len(X)) if swayed is None else swayed
    for k, (piece, outline) in enumerate(over.items()):
        p = cut.Piece(name + ' ' + piece, cloth, outline); st.outlines[p.name] = p; Q, T, at = cut.net(p, h); i = s.number(piece); A = z['T'][z['pc'][z['T'][:, 0]] == i]; t, w, d = cut.nearest(np.c_[Q, np.zeros(len(Q))], np.c_[z['U'], np.zeros(len(X))], A, 9.); q = A[t]; f = lambda a: np.einsum('ij,ijk->ik', w, a[q]); Ps.append(f(X)); Ns.append(f(s.N)); Ws.append(f(W)); Ss.append(np.einsum('ij,ij->i', w, swayed[q])); Qs.append(Q); Ts.append(T + n0); Is.append(np.full(len(Q), 900 + 10 * len(st.sheets) + k))
        for e, idx in at.items():
            if e not in seams: rims.append((np.asarray(idx) + n0, e, k))
        n0 += len(Q)
    P0, N, Wt, Q, T, I, sw = (np.concatenate(v) for v in (Ps, Ns, Ws, Qs, Ts, Is, Ss)); N = unit(N); top = np.concatenate([np.full(len(q), q[:, 1].max()) for q in Qs]); low = top - Q[:, 1]; rim = np.full(len(Q), 99.); foot = cKDTree(np.concatenate([P0[i_] for i_, e, k in rims])); rim = foot.query(P0)[0] * 100; tw = cKDTree(P0); pair = tw.query_pairs(.0035, output_type='ndarray'); pair = pair[I[pair[:, 0]] != I[pair[:, 1]]]
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1], pair, pair[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=len(P0)).clip(1); near = lambda a: np.stack([np.bincount(e[:, 0], a[e[:, 1], j], len(P0)) for j in range(a.shape[1])], 1) / deg[:, None]; G = Ground(s, None); stand = (off + flare * np.exp(-(rim / 3.) ** 2) * step(4, 20, low)) * 1e-3
    if folds is not None:
        n, mm, cm, slant = folds; a = (Q[:, 0] + slant * low) / 5.2 + g.uniform(0, 1); jit = np.interp(np.floor(a) + .5, np.arange(-40, 40), g.uniform(.2, 1., 80)); stand = stand + mm * 1e-3 * jit * np.exp(-((a - np.floor(a) - .5) / .22) ** 2) * np.exp(-low / cm) * step(0, 1.5, low) * (1 if swell is None else np.concatenate([np.broadcast_to(swell(k, *q.T), len(q)) for k, q in enumerate(Qs)]))
    P = P0 + N * stand[:, None]; Nn = N
    for r in range(even): P = P + (near(P) - P) * .5 * np.where(rim < .3, .35, 1)[:, None]; Nn = unit(N + near(N)); d = ((P - P0) * Nn).sum(1); P = P + Nn * np.maximum(stand - d, 0)[:, None]
    for r in range(3): P[pair[:, 0]] = P[pair[:, 1]] = (P[pair[:, 0]] + P[pair[:, 1]]) / 2
    P = G.off(P, .0016, 2, .01); nr = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); turn = (nr * N[T[:, 0]]).sum(1) < 0; T = np.where(turn[:, None], T[:, ::-1], T) if turn.mean() < .5 else np.where(turn[:, None], T[:, ::-1], T); wear = .25 + .5 * np.exp(-(rim / 1.6) ** 2) + .15 * g.random(len(P)); out = [shape(P, T, Q * .01 + [k_ * 0 for k_ in (0, 0)], Wt, mt, pt, wear=wear, sway=sw, air=.95)]
    out[0]['I1'] = NONE; base = 0          # from afar the same sheet in a net three times as wide
    for k, piece in enumerate(over):
        p = st.outlines[name + ' ' + piece]; Q2, T2, _ = cut.net(p, h * 2.9); m = len(Qs[k]); t2, w2, _ = cut.nearest(np.c_[Q2, np.zeros(len(Q2))], np.c_[Qs[k], np.zeros(m)], Ts[k] - Ts[k].min(), 9.); q = (T[base:base + len(Ts[k])])[t2]; own = (Ts[k])[t2]; f = lambda a: np.einsum('ij,ijk->ik', w2, a[own]); T3 = T2 if (np.cross(f(P)[T2[:, 1]] - f(P)[T2[:, 0]], f(P)[T2[:, 2]] - f(P)[T2[:, 0]]) * f(N)[T2[:, 0]]).sum() > 0 else T2[:, ::-1]; o = shape(f(P), T3, Q2 * .01, f(Wt), mt, pt, wear=.4, sway=np.einsum('ij,ij->i', w2, sw[own]), far=T3); o['I0'] = NONE; out.append(o); base += len(Ts[k])
    th = cloth.thick * 1.3e-3 + .0006
    for idx, en, k in rims:
        i_ = np.asarray(idx); m = len(i_); nv = unit(cut.normals(P, T)[i_]); a = P[i_] + nv * .0002; b = P[i_] - nv * th; j = np.arange(m - 1); t = np.concatenate([np.stack([j, j + m, j + 1], 1), np.stack([j + 1, j + m, j + m + 1], 1)]); xx = np.concatenate([a, b]); away = np.concatenate([P[i_] - near(P)[i_]] * 2); nr = np.cross(xx[t[:, 1]] - xx[t[:, 0]], xx[t[:, 2]] - xx[t[:, 0]]); t = t if (nr * away[t[:, 0]]).sum() > 0 else t[:, ::-1]; out.append(shape(xx, t, np.concatenate([Q[i_] * .01, Q[i_] * .01 + .004]), Wt[np.r_[i_, i_]], mt, pt, wear=.9, sway=np.r_[sw[i_], sw[i_]], far=NONE))
    for k, piece in enumerate(over): st.sheets[name + ' ' + piece] = 900 + 10 * (len(st.sheets) // 1) + k if False else int(Is[k][0])
    n = len(X); m = len(P); z2 = {q: z[q] for q in z}; z2['T'] = np.concatenate([z['T'], T + n])
    for q, v in (('pc', I), ('layer', np.full(m, int(z['layer'].max()) if False else 3)), ('region', np.zeros(m)), ('rim', rim)):
        if q in z2: z2[q] = np.concatenate([z[q], np.asarray(v, np.asarray(z[q]).dtype)])
    z2['U'] = np.concatenate([z['U'], Q]); st.laid = (z2, np.concatenate([X, P]), np.concatenate([W, Wt])); st.laid_sway = np.r_[swayed, sw]; return join(*out)


# ------------------------------------------------------------------------------------------------ round the waist
def sash(st, B, z, X, W, mats, parts, y0, y1, cloth, part, turns=5, thick=9., layers=None, seed=2, tilt=.0):
    """a long strip of soft dark skin wound round his waist over and over, rolled as it lay: from y0 up to y1 (cm). Every turn is another roll, none of them level, and its upper edge lies on the skin"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, layers); n, m = 84, 5 * turns + 1; a = np.linspace(0, 360, n + 1); v = np.linspace(0, 1, m); g = np.random.default_rng(seed); ph = g.uniform(0, 6.28, 6); th = np.radians(a)
    R = []; C = []
    S0 = Ground(s, [])
    for t in v: c = axis(s, y0 + (y1 - y0) * t); p, nn, w, sw, hit = (S0 if t > .86 else G).out(np.repeat(c[None], n + 1, 0) + UP * tilt * dirs(a)[:, 2:] * .1, dirs(a), .32); R.append(np.where(hit, np.linalg.norm((p - c)[:, [0, 2]], axis=1), np.nan)); C.append(c)
    R = np.array(R); C = np.array(C); R = np.where(np.isnan(R), np.nanmedian(R, 1, keepdims=True), R); R = np.maximum(gf(R, 3., axis=1, mode='wrap'), R - .001); up_ = v > .7; R[up_] = np.minimum(R[up_], gf(R, 1.5, axis=0, mode='nearest')[up_] + .001); C = gf(C, 3., axis=0, mode='nearest')
    lean = .34 * np.sin(th + ph[0]) + .20 * np.sin(2 * th + ph[1]) + .11 * np.sin(5 * th + ph[2]); q = v[:, None] * turns + lean[None] * np.sin(np.pi * v)[:, None]; k = np.floor(q); f = q - k; size = .62 + .38 * np.sin(k * 2.4 + th[None] * 1.0 + ph[3]) ; roll = np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1)) ** .8
    fine = .10 * np.sin(q * 6.28 * 3 + 3 * np.sin(th * 3 + k) + ph[4]) + .07 * np.sin(q * 6.28 * 5 + 4 * np.sin(th * 2 + 2 * k) + ph[5]); edge = np.minimum(step(0, .07, v), step(0, .10, 1 - v))[:, None]; r = R + (thick * 1e-3 * (.30 + .70 * roll * size) + thick * 1e-3 * fine * .55) * edge + .0006
    r[:, -1] = r[:, 0]; P = C[:, None] + dirs(a)[None] * r[:, :, None]; P[:, :, 1] += (.004 * np.sin(th + 1.) + .003 * np.sin(2 * th))[None]; P[:, -1] = P[:, 0]; P = P.reshape(-1, 3); nr = G.near(P); Wt = clean(nr[2]).reshape(m, n + 1, -1); Wt = gf(gf(Wt, 2., axis=0, mode='nearest'), 3., axis=1, mode='wrap'); Wt[:, -1] = Wt[:, 0]; Wt /= Wt.sum(2, keepdims=True)
    i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); A = lambda i_, j_: (i_ * (n + 1) + j_).ravel(); t = np.concatenate([np.stack([A(i, j), A(i, j + 1), A(i + 1, j)], 1), np.stack([A(i, j + 1), A(i + 1, j + 1), A(i + 1, j)], 1)]); i, j = np.meshgrid(np.arange(0, m - 1, 5), np.arange(0, n, 6), indexing='ij'); far = np.concatenate([np.stack([A(i, j), A(i, j + 6), A(i + 5, j)], 1), np.stack([A(i, j + 6), A(i + 5, j + 6), A(i + 5, j)], 1)])
    U = np.stack([np.tile(a / 360 * 2 * np.pi * np.median(R), m), np.repeat(v * (y1 - y0) * .013, n + 1)], 1); groove = (1 - roll) * edge; return shape(P, t, U, Wt.reshape(len(P), -1), s.mat(cloth), s.part(part), wear=(.25 + .55 * roll * size).ravel(), air=(1 - .55 * groove).ravel(), far=far)


def net_on(st, B, z, X, W, mats, parts, y, a0, a1, long, cord, part, mesh=4.6, r=1.15, gather=.55, seed=4, layers=None, lift=2.2):
    """a small fishing net hung over the belt at one hip: from y (cm) down, between the angles a0 and a1, `long` cm; knotted in diamonds as wide as `mesh`, drawn together where it hangs from the belt, its lower rim torn. r: mm, half the cord"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, layers); g = np.random.default_rng(seed); mid = (a0 + a1) / 2; hip = axis(s, y - long * .5); girth = np.linalg.norm((G.out(hip[None], dirs([mid]))[0] - hip)[:, [0, 2]]); wide = abs(np.radians(a1 - a0)) * girth * 100; nx = int(round(wide / mesh)); ny = int(round(long / (mesh * .62))); K = {}
    for k in range(ny + 1):
        for j in range(nx + (k % 2 == 0)):
            f = (j + .5 * (k % 2)) / nx * 2 - 1; d = k / ny; K[k, j] = (f, d)
    key = list(K); F = np.array([K[q] for q in key]); at = {q: i for i, q in enumerate(key)}; F[:, 0] += g.normal(0, .035, len(F)) * (F[:, 1] > 0); F[:, 1] += g.normal(0, .010, len(F)) * (F[:, 1] > 0); foot = 1 - .10 * np.abs(np.sin(F[:, 0] * 4.1 + 1)) - .16 * np.clip(-F[:, 0] * np.sign(a1 - a0), 0, 1); live = F[:, 1] <= foot
    E = [(at[k, j], at[k + 1, j + o]) for k, j in key for o in ((0, 1) if k % 2 else (-1, 0)) if (k + 1, j + o) in at]; E = np.array([e for e in E if live[e[0]] and live[e[1]] and g.random() > .035 + .16 * (F[e[1], 1] > .86)])
    def lay(f, d, ex=0.):
        w_ = gather + (1 - gather) * step(0, .55, d); an = mid + f * (a1 - a0) / 2 * w_; yy = y - d * long; ys = np.linspace(y - long * 1.1, y + 1, 12); c = np.stack([np.interp(yy, ys, q) for q in np.array([axis(s, v) for v in ys]).T], 1); p, nn, w, sw, hit = G.out(c, dirs(an), .42); lone = ~hit; p[lone] = c[lone] + dirs(an)[lone] * .17; return p + dirs(an) * (r * 1e-3 + lift * 1e-3 + ex), clean(w), sw
    m = 4; e = np.linspace(0, 1, m); f = F[E[:, 0], 0][:, None] * (1 - e) + F[E[:, 1], 0][:, None] * e; d = F[E[:, 0], 1][:, None] * (1 - e) + F[E[:, 1], 1][:, None] * e; sag = np.sin(np.pi * e)[None] * g.uniform(-.004, .010, (len(E), 1)); d = d + sag; P, Wt, sw = lay(f.ravel(), d.ravel()); P = P.reshape(len(E), m, 3); mt, pt = s.mat(cord), s.part(part)
    over = .0012 * np.where(np.arange(len(E)) % 2 == 0, 1, -.4)[:, None] * np.sin(np.pi * e)[None]; P = P + unit(P - hip * [1, 0, 1] - P * UP)[:, :] * over[:, :, None]; Wt = Wt.reshape(len(E), m, -1); sw = sw.reshape(len(E), m); out = [cords(P, r * 1e-3 * g.uniform(.85, 1.2, (len(E), 1)), mt, pt, Wt, sw, wear=.5, seed=seed, far=3)]; used = np.unique(E); p, w, sw = lay(F[used, 0], F[used, 1], .0004); h = 2.1 * r * 1e-3; O = np.array([[1, 0, 0], [-1, 0, 0], [0, 1.1, 0], [0, -1.1, 0], [0, 0, 1], [0, 0, -1.]]) * h; ot = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]); n = len(used)
    kx = (p[:, None] + O[None] * g.uniform(.8, 1.25, (n, 1, 1))).reshape(-1, 3); kt = (ot[None] + 6 * np.arange(n)[:, None, None]).reshape(-1, 3); out.append(shape(kx, kt, kx[:, [0, 1]] + kx[:, [2]], np.repeat(w, 6, 0), mt, pt, wear=.7, sway=np.repeat(sw, 6), far=NONE)); lone = used[(F[used, 1] > .80)]          # torn ends along its foot
    lone = np.repeat(lone, 2)[:46]; e = np.linspace(0, 1, 4); dl = g.uniform(.03, .085, len(lone))[:, None] * e; P, Wt, sw = lay((F[lone, 0][:, None] + g.normal(0, .03, (len(lone), 1)) * e).ravel(), (F[lone, 1][:, None] + dl).ravel()); out.append(cords(P.reshape(-1, 4, 3), r * .8e-3 * (1 - .3 * e)[None], mt, pt, Wt.reshape(len(lone), 4, -1), sw.reshape(-1, 4), wear=.8, far=False, seed=seed + 1)); return join(*out)


def hang_frame(s, G, y, angle, drop, out=.004, half=5.):
    """where a flat thing hangs from the belt: its upper middle, the way it leans on what is below it (rows: right as seen from outside, up, outward), weights, sway"""
    c = axis(s, y); p, nn, w, sw, hit = G.out(c[None], dirs([angle]), .42); d = dirs([angle])[0]; best = 0.; lo = []
    for f in (.3, .6, .9):
        for b in (-half, 0, half): q = G.out((axis(s, y - drop * f) + np.cross(UP, d) * b * .01)[None], d[None], .42); lo.append(((q[0][0] - p[0]) @ d, f * drop * .01))
    lean = max(min(max((a / h for a, h in lo), default=0.), .5), -.06); up = unit(UP - d * lean); F = np.stack([np.cross(up, unit(d - up * (d @ up))), up, unit(d - up * (d @ up))]); q = G.out((axis(s, y - drop * .6))[None], d[None], .42); return p[0] + d * out, F, clean(w)[0], float(q[3][0])


def knot(st, B, z, X, W, mats, parts, y, angle, cord, part, size=1.0, r=4.2, layers=None, out=4.):
    """the knot of a cord belt: one round of the cord drawn through itself (a trefoil), pulled flat against him; size: cm, r: mm, the cord"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, layers); c = axis(s, y); d = dirs([angle]); p, nn, w, sw, hit = G.out(c[None], d, .42); d = d[0]; sd = np.cross(UP, d); n = 37; t = np.linspace(0, 2 * np.pi, n); q = size * .01
    L = p[0] + sd * ((np.sin(t) + 2 * np.sin(2 * t)) * q * .62)[:, None] + UP * ((np.cos(t) - 2 * np.cos(2 * t)) * q * .55)[:, None] + d * (out * 1e-3 + r * 1.35e-3 * (1.25 - np.sin(3 * t)))[:, None]; L[-1] = L[0]
    return cords(L[None], r * 1e-3, s.mat(cord), s.part(part), np.broadcast_to(clean(w)[0], (1, n, w.shape[1])), 0., k=7, wear=.55, seed=3, far=6)


def coil(st, B, z, X, W, mats, parts, y, angle, cord, part, wide=14., high=19., loops=8, r=1.9, seed=6, layers=None, out=2.):
    """a coil of cord looped over the belt: `loops` rounds of it, none lying quite on the other, bound together at the top with a few turns of its own end. It lies on the hip as soft as it is, not like a hoop"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, layers); g = np.random.default_rng(seed); mt, pt = s.mat(cord), s.part(part); n = 21; t = np.linspace(0, 2 * np.pi, n); r *= 1e-3; ys = np.linspace(y - high - 3, y + 3, 14); ax = np.array([axis(s, v) for v in ys]); hip = axis(s, y - high * .5); R = np.linalg.norm((G.out(hip[None], dirs([angle]), .42)[0] - hip)[:, [0, 2]])
    def lay(x, down, ex): yy = y - down; c = np.stack([np.interp(yy, ys, q) for q in ax.T], 1); d = dirs(angle + np.degrees(x * .01 / R)); p, nn, w, sw, hit = G.out(c, d, .42); a = np.linalg.norm((p - c)[:, [0, 2]], axis=1); return c, d, a, ex, w, sw
    L, Wt, Sw = [], [], []
    for i in range(loops):
        a, b = wide * .5 * g.uniform(.80, 1.04), high * .5 * g.uniform(.84, 1.05); x = np.sin(t) * a * (1 - .34 * np.clip(np.cos(t), 0, 1) ** 2) + g.normal(0, .3); down = b - np.cos(t) * b - .3; c, d, q, ex, w, sw = lay(x, down, 0); q = np.maximum(gf(q, 2., mode='wrap'), q); hi = out * 1e-3 + r * (1.05 + 1.5 * (i % 4)) + .0016 * np.sin(2 * t + i); L.append(c + d * (q + hi)[:, None] * [1, 0, 1] + 0); Wt.append(clean(w)); Sw.append(sw)
    L, Wt, Sw = np.array(L), np.array(Wt), np.array(Sw); L[:, -1] = L[:, 0]; Wt = np.repeat(Wt.mean(1, keepdims=True), n, 1); Sw = np.repeat(Sw.mean(1, keepdims=True), n, 1) * np.linspace(0, 1, n)[None] * 0 + Sw * .6; o = [cords(L, r, mt, pt, Wt, Sw, k=4, wear=.5, seed=seed, far=4)]
    c, d, q, _, w, sw = lay(np.zeros(1), np.array([1.4]), 0); p = c[0] + d[0] * q[0]; d = d[0]; sd = np.cross(UP, d); m = 9; t = np.linspace(0, 2 * np.pi, m); T = np.array([p + UP * (.0044 * k + .0012 * np.cos(t))[:, None] + sd * (np.cos(t) * .0150)[:, None] + d * (out * 1e-3 + r * 3.2 + np.sin(t) * r * 4.2)[:, None] for k in range(-2, 3)]); T = G.off(T.reshape(-1, 3), .0004, 2).reshape(T.shape); o.append(cords(T, r * .95, mt, pt, np.broadcast_to(clean(w)[0], (*T.shape[:2], w.shape[1])), 0., k=4, wear=.6, seed=seed + 1, far=False)); return join(*o)


def needle(st, B, z, X, W, mats, parts, y, angle, bone, cord, part, long=17., wide=3.3, layers=None, out=9., turn=6., tip=0.):
    """what a net is knotted with: a flat piece of goat's bone with a fork at its end, wound with cord, stuck behind the belt with the fork standing up. tip: mm, so much farther from the body stands the fork than the point: over the rolls of a sash"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, layers); p, F, w, sw = hang_frame(s, G, y, angle, long * .5, out * 1e-3, 2.); c, d = np.cos(np.radians(turn)), np.sin(np.radians(turn)); F = np.stack([F[0] * c + F[1] * d, F[1] * c - F[0] * d, F[2]]); h, L = wide * .005, long * .01
    v = np.linspace(0, 1, 15); u = np.linspace(-1, 1, 9); V, U = np.meshgrid(v, u, indexing='ij'); wd = h * (.80 + .20 * step(.35, .8, V)) * np.sqrt(np.clip(1 - np.clip((.10 - V) / .10, 0, 1) ** 2 * .7, .1, 1)); fork = step(.64, .70, V); x = U * wd; gap = h * .30; x = np.where(fork > 0, np.sign(U + 1e-9) * (gap * fork + (wd - gap * fork) * np.abs(U)), x); yy = V * L - L * .42 - .004 * fork * step(.55, 1, np.abs(U)) * step(.97, 1, V); th = .0024 * np.sqrt(np.clip(1.04 - U ** 4, .05, 1)) * np.where(fork > .5, np.sqrt(np.clip(1.04 - (2 * np.abs(U) - 1) ** 4, .05, 1)), 1)
    n = U.size; t = grid_of(15, 9); slit = (V.ravel()[t] > .66).all(1) & (np.sign(U.ravel()[t] + 1e-9).min(1) != np.sign(U.ravel()[t] + 1e-9).max(1)); t = t[~slit]; f = np.stack([x, yy, th], 2).reshape(-1, 3); b = np.stack([x, yy, -th], 2).reshape(-1, 3); Q = np.concatenate([f, b]); T = np.concatenate([t, t[:, ::-1] + n]); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); ks = {tuple(q) for q in e.tolist()}; rim = np.array([q for q in e.tolist() if (q[1], q[0]) not in ks]); T = np.concatenate([T, np.stack([rim[:, 1], rim[:, 0], rim[:, 0] + n], 1), np.stack([rim[:, 1], rim[:, 0] + n, rim[:, 1] + n], 1)])
    F[1] = F[1] + F[2] * (tip * 1e-3 / L); P = Q @ F + p; nr = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T if (nr[:len(t)] @ F[2]).sum() > 0 else T[:, ::-1]; out_ = [shape(P, T, Q[:, [0, 1]] + [.05, .2], w, s.mat(bone), s.part(part), wear=.35 + .4 * (V.ravel()[np.r_[0:n, 0:n]] > .9))]; m = 9; a = np.linspace(0, 2 * np.pi, m); C = np.array([np.stack([np.cos(a) * h * .98, np.full(m, L * (.06 + .036 * j)) + .0012 * np.sin(a), np.sin(a) * .0040], 1) @ F + p for j in range(9)])
    out_.append(cords(C, .00165, s.mat(cord), s.part(part), np.broadcast_to(w, (*C.shape[:2], len(w))), 0., k=3, wear=.5, far=False)); return join(*out_)


def grid_of(m, n): i, j = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing='ij'); a, b = (i * n + j).ravel(), ((i + 1) * n + j).ravel(); return np.concatenate([np.stack([a, a + 1, b], 1), np.stack([a + 1, b + 1, b], 1)])


def bag(st, B, z, X, W, mats, parts, y, angle, skin, cord, thread, part, r=6.1, high=14., drop=4., layers=None, seed=8, out=3.):
    """a round bag of goatskin, drawn together at the neck with a cord and hung from the belt by it; mended"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, layers); g = np.random.default_rng(seed); p, F, w, sw = hang_frame(s, G, y, angle, high + drop, out * 1e-3, r); R, H, D = r * .01, high * .01, drop * .01; v = np.linspace(0, 1, 15); body_ = np.interp(v, [0, .05, .11, .16, .28, .45, .65, .82, .94, 1.], [.40, .36, .22, .30, .62, .90, 1., .84, .45, .0]) * R; body_ = gf(body_, .5, mode='nearest'); body_[-1] = 0; k = 20
    x, t, u = solid_of(np.stack([body_, -D - v * H], 1), k, (1., .74), 13, .16); x[:, 2] += R * .74; dent = .0022 * np.sin(x[:, 0] * 130 + 2 * np.sin(x[:, 1] * 90)) * np.sin(x[:, 1] * 100 + 1); x[:, 2] += dent; q = x @ F + p; back = (x[:, 2] < R * .74); q[back] = G.off(q[back], .001, 2, .01); mt, pt = s.mat(skin), s.part(part); nr = np.cross(q[t[:, 1]] - q[t[:, 0]], q[t[:, 2]] - q[t[:, 0]]); mid = np.array([0, -D - H * .6, R * .74]) @ F + p; t = t if (((q[t].mean(1) - mid) * nr).sum(1)).sum() > 0 else t[:, ::-1]; e = ((-x[:, 1]) / (D + H)).clip(0, 1)
    o = [shape(q, t, u, w, mt, pt, wear=(.35 + .4 * np.exp(-((v - .12) / .05) ** 2))[np.repeat(np.arange(15), k + 1)], sway=sw * e, rel=lambda a, b: worn_hide(a, b, 5, 1.3) + .0011 * np.clip(lumps(a, b, .0050, 9) - .62, 0, 1) - .0010 * np.exp(-((np.abs(np.sin(a / R * 6.5)) - 0) / .22) ** 2) * np.exp(-np.maximum(b - D - .25 * H, 0) / (.10 * H)))]
    a = np.linspace(0, 2 * np.pi, 11); C = np.array([np.stack([np.sin(a) * R * .27, np.full(11, -D - H * (.105 + .030 * j)) + .001 * np.sin(a + j), R * .74 + np.cos(a) * R * .25], 1) @ F + p for j in range(3)]); o.append(cords(C, .0016, s.mat(cord), pt, np.broadcast_to(w, (*C.shape[:2], len(w))), sw * .3, k=3, wear=.5, far=False)); e = np.linspace(0, 1, 8); C = np.array([np.stack([sg * (.006 + .008 * np.sin(np.pi * e)) , .004 - e * (D + H * .11), R * .10 + e * R * .62], 1) @ F + p for sg in (-1, 1)]); o.append(cords(C, .0017, s.mat(cord), pt, np.broadcast_to(w, (*C.shape[:2], len(w))), sw * .2 * e, k=3, wear=.5, far=3))
    e = np.linspace(0, 1, 7); T = np.array([np.stack([sg * .007 + sg * .010 * e, -D - H * .13 - e * ln, R * .74 + R * (.26 + .50 * np.sin(e * 1.5))], 1) @ F + p for sg, ln in ((-1, .052), (1, .040))]); o.append(cords(T, .0014, s.mat(cord), pt, np.broadcast_to(w, (*T.shape[:2], len(w))), sw * .5, k=3, wear=.7, far=False))
    S_ = []; kk = np.linspace(-1, 1, 4)          # a tear low on its belly, sewn with a few crooked stitches
    for j in range(8): cx, cy = -.022 + .0065 * j, -D - H * (.70 + .02 * np.sin(j)); lx, ly = .0008 * g.normal(), .0046 * g.uniform(.8, 1.3); pt3 = np.stack([cx + lx * kk * 2, cy + ly * kk, 0 * kk], 1); rad = np.interp(-(pt3[:, 1] + D) / H, v, body_); pt3[:, 2] = R * .74 + .74 * np.sqrt(np.clip(rad ** 2 - pt3[:, 0] ** 2, 0, 1)) + np.array([-.0008, .0011, .0011, -.0008]) ; S_.append(pt3 @ F + p)
    S_ = np.array(S_); o.append(cords(S_, .00075, s.mat(thread), pt, np.broadcast_to(w, (*S_.shape[:2], len(w))), sw * .7, wear=.4, far=False)); return join(*o)


# ------------------------------------------------------------------------------------------------ on his skin
def relaxed(C, G, clear, closed=False, rounds=60, pull=.6, fixed=None):
    """a line drawn taut over a surface: it bridges hollows and never cuts in"""
    n = np.zeros_like(C)
    for _ in range(rounds):
        a = (np.roll(C, 1, 0) + np.roll(C, -1, 0)) / 2; m = C + (a - C) * pull
        if not closed: m[[0, -1]] = C[[0, -1]]
        if fixed is not None: m[fixed] = C[fixed]
        p, n, w, s, d = G.near(m); C = m + n * np.maximum(clear - d, 0)[:, None]
    return C, n


def chest_strap(st, B, z, X, W, mats, parts, low, over, hide, thread, part, width=5.4, thick=3., n=76, under=None, seed=9):
    """a broad strap of old leather from under his right arm to his left shoulder and back behind him: low = (x, y, cm) under the arm, over = (x, y) on the shoulder. Pieces of hide sewn end to end with thongs. under: layers
    of cloth it runs beneath; what they hide is left out"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, [], True); M = B.mats(IDLE)[11]; a, b = [M[:, :3] @ np.array([q[0] * .01, q[1] * .01, 0]) + M[:, 3] for q in (low, over)]; c = (a + b) / 2; c[2] = axis(s, (low[1] + over[1]) / 2)[2]; e1 = unit((b - a) * [1, 1, 0]); e2 = np.array([0, 0, 1.]); f = np.linspace(0, 2 * np.pi, n, endpoint=False); D = e1 * np.cos(f)[:, None] + e2 * np.sin(f)[:, None]
    K = Ground(s, []); L = K.out(np.repeat(c[None], n, 0), D, .34); C0 = L[0]; rad = gf(np.linalg.norm(C0 - c, axis=1), 2., mode='wrap'); C = c + D * rad[:, None]; C, nm = relaxed(C, K, .0006, True, 80); nm = unit(gf(nm, 2., axis=0, mode='wrap')); tg = unit(np.roll(C, -1, 0) - np.roll(C, 1, 0)); sd = unit(np.cross(tg, nm)); hw = width * .005; u = np.array([-1.02, -1., -.93, -.5, 0, .5, .93, 1., 1.02]); hi = np.array([0, .7, 1., 1., 1., 1., 1., .7, 0]) * thick * 1e-3; m = len(u)
    P = C[:, None] + sd[:, None] * (u * hw)[None, :, None]; g = np.random.default_rng(seed); base = P.reshape(-1, 3); pr = K.near(base, .06); base = base + pr[1] * (np.clip(.0004 - pr[4], -.0045, .02))[:, None]; base = base.reshape(n, m, 3); base = gf(base, 1.2, axis=0, mode='wrap'); pr = K.near(base.reshape(-1, 3), .06); base = (base.reshape(-1, 3) + pr[1] * np.maximum(.0003 - pr[4], 0)[:, None]).reshape(n, m, 3); nn = unit(gf(gf(pr[1].reshape(n, m, 3), 2., axis=0, mode='wrap'), 1., axis=1, mode='nearest')); P = base + nn * hi[None, :, None]; Wt = gf(pr[2].reshape(n, m, -1), 1.5, axis=0, mode='wrap'); Wt = np.repeat(Wt.mean(1, keepdims=True) * .5, m, 1) + Wt * .5; Wt /= Wt.sum(2, keepdims=True)
    keep = np.ones(n, bool)
    if under is not None:
        CL = Ground(s, under, body=False); t, w_, d_ = cut.rays(C + nm * .002, nm, CL.P, CL.T, .10); cov = t >= 0; cov = np.array([cov[np.arange(i - 4, i + 5) % n].all() for i in range(n)]); keep = ~cov
    dl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; cl = np.r_[np.arange(n), 0]; Q = P[cl].reshape(-1, 3); U = np.stack([np.repeat(np.r_[dl, dl[-1] + .01], m), np.tile(u * hw + hw * 1.1, n + 1)], 1); t = grid_of(n + 1, m); ok = keep[cl][t // m].all(1); nr = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]); t = t if (nr * np.repeat(nn[cl].reshape(-1, 3), 1, 0)[t[:, 0]]).sum() > 0 else t[:, ::-1]; t = t[ok]
    i, j = np.meshgrid(np.arange(0, n, 4), [1, 4], indexing='ij'); A = lambda i_, j_: (np.minimum(i_, n) * m + j_).ravel(); far = np.concatenate([np.stack([A(i, j), A(i, j + 3), A(i + 4, j)], 1), np.stack([A(i, j + 3), A(i + 4, j + 3), A(i + 4, j)], 1)]); fr = np.cross(Q[far[:, 1]] - Q[far[:, 0]], Q[far[:, 2]] - Q[far[:, 0]]); far = far if (fr * nn[cl].reshape(-1, 3)[far[:, 0]]).sum() > 0 else far[:, ::-1]; far = far[keep[cl][far // m].all(1)]; mt, pt = s.mat(hide), s.part(part); every = .066; W2 = Wt[cl].reshape(-1, Wt.shape[2])
    rel = lambda a_, b_: -.0012 * np.exp(-(((a_ + .02) % every - every / 2) / .0009) ** 2) + .0004 * np.exp(-((np.minimum(b_ - hw * .1, hw * 2.1 - b_) - .004) / .0008) ** 2) + worn_hide(a_, b_, 11, .8); o = [shape(Q, t, U, W2, mt, pt, wear=np.tile(.35 + .5 * np.abs(u.clip(-1, 1)) ** 5, n + 1), rel=rel, far=far)]
    # the thongs: across every join four stitches, and one here and there along the edge
    S_, V_ = [], []; at = lambda d, b_: (np.array([np.interp(d, dl, base[:, :, i_].dot(np.interp(np.arange(m), np.arange(m), np.eye(m)[0]) * 0 + lerp(u, b_))) for i_ in range(3)]), unit(np.array([np.interp(d, dl, nn[:, 4, i_]) for i_ in range(3)])), np.array([np.interp(d, dl, Wt[:, 4, i_]) for i_ in range(Wt.shape[2])]))
    for d in np.arange(every / 2 - .02, dl[-1], every):
        if d < 0 or not keep[int(np.interp(d, dl, np.arange(n)))]: continue
        for b_ in np.linspace(-.72, .72, 5) + g.normal(0, .03, 5):
            q = []
            for e, h in ((-1, -.3), (-.5, 1.32), (.5, 1.32), (1, -.3)): p, nq, wq = at(np.clip(d + e * .0062 * g.uniform(.9, 1.2), 0, dl[-1]), np.clip(b_ + e * .06, -.95, .95)); q.append(p + nq * thick * 1e-3 * h)
            S_.append(q); V_.append([wq] * 4)
    o.append(cords(np.array(S_), .00105, s.mat(thread), pt, np.array(V_), 0., wear=.4, far=False)); return join(*o)


def lerp(u, b):
    """shares of the columns u that make the place b"""
    w = np.zeros(len(u)); k = int(np.clip(np.searchsorted(u, b) - 1, 0, len(u) - 2)); f = (b - u[k]) / (u[k + 1] - u[k]); w[k], w[k + 1] = 1 - f, f; return w


def capsule(a, b, r, k=9, m=13, waist=.10, bend=None):
    """a bone peg from a to b, rounded at its ends, a little thinner in the middle"""
    e = np.linspace(-1, 1, m); C = a + (b - a) * ((e + 1) / 2)[:, None]; C = C if bend is None else C + bend * (1 - e ** 2)[:, None]; return tube(C, r * np.sqrt(np.clip(1 - np.abs(e) ** 9, .02, 1)) * (1 - waist * (1 - e ** 2)), k)


def toggle(st, B, z, X, W, mats, parts, piece, at, bone, cord, part, long=11., r=5.4, turn=-8., out=8.):
    """the cloak's fastening: a peg of goat's bone through a loop of cord, on the place (x, y) of a piece; two ends of the cord hang from it"""
    s = Scene(st, B, z, X, W, mats, parts); p, n, up, w = s.on(piece, *at); n = unit(n * [1, .5, 1]); u = unit(UP - n * n[1]); sd = np.cross(u, n); c, d = np.cos(np.radians(turn)), np.sin(np.radians(turn)); ax = sd * c + u * d; ot = np.cross(n, ax); r *= 1e-3; q = p + n * (out * 1e-3 + r); L = long * .005; pt = s.part(part); o = []; x, t, uv = capsule(q - ax * L, q + ax * L, r, bend=n * -.002); o.append(shape(x, t, uv, w, s.mat(bone), pt, wear=.4)); a = np.linspace(0, 2 * np.pi, 12); C = []
    for j in range(5): C.append(q + ax * (.0032 * (j - 2)) + ot * (np.cos(a) * (r + .0014))[:, None] + n * (np.sin(a) * (r + .0014))[:, None])
    for sg in (-1, 1): C.append(q + ax * (np.cos(a) * .0085)[:, None] + ot * (sg * .0045 + np.sin(a) * .0105)[:, None] * 1. + n * (.0045 + .0022 * np.cos(2 * a))[:, None])
    o.append(cords(np.array(C), .0019, s.mat(cord), pt, np.broadcast_to(w, (len(C), 12, len(w))), 0., k=4, wear=.5, far=False)); e = np.linspace(0, 1, 10); T = []
    G = Ground(s, None)
    for sg, ln in ((-1, .072), (1, .055)): T.append(q + ax * (sg * .006 + sg * .008 * e)[:, None] - u * (.010 + e * ln)[:, None] + n * (.004 * (1 - e))[:, None])
    T = np.array(T); T = G.off(T.reshape(-1, 3), .0045, 3).reshape(T.shape); o.append(cords(T, .0018, s.mat(cord), pt, np.broadcast_to(w, (2, 10, len(w))), .15 * e[None], k=3, wear=.6, far=4)); return join(*o)


def necklace(st, B, z, X, W, mats, parts, cord, bone, part, low=(0., 128.), side=6.4, back=144.5, r=1.25, fish=5.0):
    """a cord round his neck with a little fish cut from bone, and two splinters of bone beside it. low = (x, y): where on the breast the fish hangs from; it lies on the skin"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, [], True); M = B.mats(IDLE)[14]; n0 = B.neck_y; P = s.P; mt, pt = s.mat(cord), s.part(part); r *= 1e-3; c = axis(s, low[1]); fr = G.out(np.array([[low[0] * .01, low[1] * .01, c[2]]]), np.array([[0, 0, 1.]]), .3)[0][0]; q = P[abs(P[:, 1] * 100 - n0 - 1) < 1.2]; q = q[abs(q[:, 0]) < .075]; cz = (q[:, 2].min() + q[:, 2].max()) / 2
    K = np.array([[0, back, q[:, 2].min()], [side * .62, back + .3, cz - .035], [side, back - 1.2, cz + .004], [side * .86, back - 4.6, cz + .05], [side * .50, back - 9.0, cz + .08]]); K[:, :2] *= .01; K = np.concatenate([K[::-1] * [-1, 1, 1], K[1:]]); K = np.concatenate([[fr], K, [fr]]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(K, axis=0), axis=1))]; t = np.linspace(0, d[-1], 61); C = np.stack([np.interp(t, d, K[:, i]) for i in range(3)], 1); C = gf(C, 1.5, axis=0, mode='nearest'); C[0] = C[-1] = fr
    for _ in range(4): p_, n_, w_, s_, d_ = G.near(C, .15); C[1:-1] = (p_ + n_ * r)[1:-1]; C[1:-1] = gf(C, 1.5, axis=0, mode='nearest')[1:-1]
    C, nm = relaxed(C, G, r * .8, False, 24, .5); C = np.concatenate([C[31:], C[1:31], C[30:31]])[:61] if False else C; pr = G.near(C); Wt = gf(pr[2], 1.2, axis=0, mode='nearest'); Wt /= Wt.sum(1, keepdims=True); o = [cords(C[None], r, mt, pt, Wt[None], 0., k=5, wear=.4, far=3)]
    n = unit(pr[1][0] * [.6, .3, 1]); u = unit(UP - n * n[1]); sd = np.cross(u, n); w = Wt[0]; L = fish * .01
    # the fish: a flat piece of bone, its outline cut, its ribs scratched in and rubbed dark
    v = np.linspace(0, 1, 21); half = np.interp(v, [0, .05, .14, .28, .45, .62, .76, .83, .90, .97, 1.], [.02, .11, .175, .205, .19, .14, .075, .07, .13, .20, .19]) * L; half = gf(half, .8, mode='nearest'); g = np.linspace(-1, 1, 9); V, Ug = np.meshgrid(v, g, indexing='ij'); xx = Ug * half[:, None]; notch = np.where(V > .9, (.10 * (1 - np.abs(Ug)) * step(.9, 1., V)), 0); yy = -(V - notch) * L; thk = .0021 * np.sqrt(np.clip(1.03 - Ug ** 4, .03, 1)) * np.interp(V, [0, .3, .8, 1], [.8, 1.15, .7, .6]); F = np.stack([sd, u, n]); top = fr + n * .0022 - u * .006; a = np.stack([xx, yy, thk + .0021], 2).reshape(-1, 3); b = np.stack([xx, yy, -thk + .0021], 2).reshape(-1, 3); tt = grid_of(21, 9); N_ = len(a)
    def ribs(p, q): e = q / L; m = np.abs(p) / (.2 * L); d = np.zeros_like(p); d += np.exp(-((((e * 13 - m * .9) % 1) - .5) / .13) ** 2) * (e > .30) * (e < .80); d += np.exp(-(p / .0005) ** 2) * (e > .26) * (e < .86); d += np.exp(-((np.hypot(p - .0022, q - .11 * L) - .0011) / .0004) ** 2) * 1.2; d += np.exp(-((e - .245 - .05 * (1 - m ** 2)) / .012) ** 2) * (m < 1.1); return np.clip(d, 0, 1)
    def flat(X3, tri, rel, dark): Q = X3 @ F + top; nr = np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]); return Q, tri
    A_ = a @ F + top; tf = tt if (np.cross(A_[tt[:, 1]] - A_[tt[:, 0]], A_[tt[:, 2]] - A_[tt[:, 0]]) @ n).sum() > 0 else tt[:, ::-1]; o.append(shape(A_, tf, np.stack([xx.ravel(), (V * L).ravel()], 1), w, s.mat(bone), pt, wear=.35, sway=.05, rel=lambda p, q: -.0007 * ribs(p, q), dark=lambda p, q: .75 * ribs(p, q))); o.append(shape(b @ F + top, tf[:, ::-1], np.stack([xx.ravel(), (V * L).ravel()], 1), w, s.mat(bone), pt, wear=.35, sway=.05, far=NONE)); e = np.concatenate([tf[:, [0, 1]], tf[:, [1, 2]], tf[:, [2, 0]]]); ks = {tuple(q) for q in e.tolist()}; rim = np.array([q for q in e.tolist() if (q[1], q[0]) not in ks]); R_ = np.concatenate([A_, b @ F + top]); T_ = np.concatenate([np.stack([rim[:, 1], rim[:, 0], rim[:, 0] + N_], 1), np.stack([rim[:, 1], rim[:, 0] + N_, rim[:, 1] + N_], 1)]); o.append(shape(R_, T_, np.r_[a[:, :2], b[:, :2]] + [.1, .1], w, s.mat(bone), pt, wear=.5, sway=.05, far=NONE))
    for q, ln, lean in ((.0125, .024, -.10), (.0215, .018, -.32)):          # splinters of bone, bored through
        ax = -u * np.cos(lean) - sd * np.sin(lean); hd = fr + sd * q + u * .0015 + n * .0042; m = np.linspace(0, 1, 9); x, t, uv = tube(hd - ax * -.002 + ax * (m * ln)[:, None], .0034 * np.interp(m, [0, .1, .3, .75, 1], [.45, 1.0, .85, 1.1, .55]), 6); pp = G.near(x); x = x + pp[1] * np.maximum(.0005 - pp[4], 0)[:, None]; o.append(shape(x, t, uv, w, s.mat(bone), pt, wear=.5, sway=.05))
    a = np.linspace(0, 2 * np.pi, 10); K = np.array([fr + n * (.0022 + .0020 * np.sin(a))[:, None] + u * (-.0045 + .0056 * np.cos(a))[:, None] + sd * (.0012 * j)  for j in (-1, 0, 1)] + [fr + sd * .013 + n * (.0032 + .0022 * np.sin(a))[:, None] + u * (.0012 + .0046 * np.cos(a))[:, None]]); o.append(cords(K, r * .9, mt, pt, np.broadcast_to(w, (4, 10, len(w))), 0., k=4, wear=.5, far=False)); return join(*o)


def wristband(st, B, z, X, W, mats, parts, side, dark, bright, part, low=1.2, high=6.6, thick=2.8, points=7):
    """a band woven of dark cord round the wrist, with two zigzags of ochre cord that make a row of diamonds. low, high: cm above the wrist"""
    s = Scene(st, B, z, X, W, mats, parts); el, wr = WRIST[side]; M = B.mats(IDLE); o_, e_ = s.O[wr], s.O[el]; ax = unit(e_ - o_); own = B.w26[:, [q for q in BD.ARM[side]]].sum(1) > .5; T = B.T[own[B.T].all(1)]; f = np.linspace(0, 2 * np.pi, 29); a = unit(np.cross(ax, [0, 0, 1.])); b = np.cross(ax, a); D = a * np.cos(f)[:, None] + b * np.sin(f)[:, None]; v = np.linspace(low, high, 7) * .01; R = []; Ws = []; C = []
    for h in v: c = o_ + ax * h; t, w, l = cut.rays(c + D * .09, -D, s.P, T, .09); hit = s.P[T[np.maximum(t, 0)]]; p = np.einsum('ij,ijk->ik', w, hit); c2 = p[t >= 0].mean(0); c2 = c + (c2 - c) - ax * ((c2 - c) @ ax); t, w, l = cut.rays(c2 + D * .09, -D, s.P, T, .09); R.append(np.where(t >= 0, .09 - l, .03)); C.append(c2); Ws.append(np.einsum('ij,ijk->ik', w, B.w[T[np.maximum(t, 0)]]))
    R = np.array(R); R = np.maximum(gf(R, 1.5, axis=1, mode='wrap'), R - .0004); C = np.array(C); Wm = np.array(Ws); Wm = np.repeat(Wm.mean(1, keepdims=True), 29, 1) * .6 + Wm * .4; Wm = gf(Wm, 1., axis=0, mode='nearest'); Wm /= Wm.sum(2, keepdims=True); th = thick * 1e-3 * np.array([0, .9, 1, 1, 1, .9, 0]); R[:, -1] = R[:, 0]; P = C[:, None] + D[None] * (R + th[:, None] + .0002)[:, :, None]; P[:, -1] = P[:, 0]; t = grid_of(7, 29); Q = P.reshape(-1, 3); nr = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]); t = t if (nr * np.tile(D, (7, 1))[t[:, 0]]).sum() > 0 else t[:, ::-1]; rr = R.mean(); hh = (high - low) * .01; pt = s.part(part)
    U = np.stack([np.tile(f * rr, 7), np.repeat(v - v[0], 29)], 1); rel = lambda p, q: .00055 * (np.abs(np.sin(p * np.pi / .0032 + (np.floor(q / .0030) % 2) * np.pi / 2)) - .5) - .0005 * np.exp(-((q % .0030 - .0015) / .0004) ** 2 * .2); i, j = np.meshgrid([1], np.arange(0, 28, 4), indexing='ij'); A = lambda i_, j_: (i_ * 29 + j_).ravel(); far = np.concatenate([np.stack([A(i, j), A(i, j + 4), A(i + 4, j)], 1), np.stack([A(i, j + 4), A(i + 4, j + 4), A(i + 4, j)], 1)]); fr = np.cross(Q[far[:, 1]] - Q[far[:, 0]], Q[far[:, 2]] - Q[far[:, 0]]); far = far if (fr * np.tile(D, (7, 1))[far[:, 0]]).sum() > 0 else far[:, ::-1]
    out = [shape(Q, t, U, Wm.reshape(len(Q), -1), s.mat(dark), pt, wear=.45, rel=rel, far=far)]; m = points * 6; L = []; WW = []; g = np.linspace(0, 2 * np.pi, m + 1); tri = np.abs(((g / (2 * np.pi) * points) % 1) * 2 - 1); cx = lambda h, g_: (np.stack([np.interp(h, v, C[:, i_]) for i_ in range(3)], 1) + (a * np.cos(g_)[:, None] + b * np.sin(g_)[:, None]) * (np.array([np.interp(q, f, gf(R, 1., axis=0)[3]) for q in g_ % (2 * np.pi)]) + thick * 1e-3 + .0004)[:, None])
    for y0, y1 in ((.22, .60), (.60, .22), (.44, .82), (.82, .44)): h = v[0] + hh * (y0 + (y1 - y0) * tri); L.append(cx(h, g)); WW.append(np.stack([np.interp(h, v, Wm[:, :, k_].mean(1)) for k_ in range(Wm.shape[2])], 1))
    out.append(cords(np.array(L), .00115, s.mat(bright), pt, np.array(WW), 0., wear=np.array([[.2], [.2], [.6], [.6]]), k=3, far=3)); return join(*out)


# ------------------------------------------------------------------------------------------------ sewn on, hanging from, growing out of the hide
def diamonds(st, B, z, X, W, mats, parts, piece, line, bright, pale, part, high=3.2, wide=5.4, r=1.25, between=1.6, rails=(-1, 1)):
    """a band of diamonds sewn along a line [(x, y), ...] of a piece with ochre cord, a pale stitch between every two, and a cord along both sides (rails: -1 the lower one, 1 the upper). high, wide, between: cm; r: mm"""
    s = Scene(st, B, z, X, W, mats, parts); L = np.asarray(line, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; at = lambda t: np.stack([np.interp(t, d, L[:, i]) for i in (0, 1)], -1); n = int(d[-1] // (wide + between)); g = np.random.default_rng(5); r *= 1e-3; pt = s.part(part); Q, S_ = [], []; ed = (d[-1] - n * (wide + between)) / 2
    def pts(t, h): tt = unit(at(np.minimum(t + .3, d[-1])) - at(np.maximum(t - .3, 0))); nn = np.stack([-tt[:, 1], tt[:, 0]], 1); return at(t) + nn * h[:, None]
    e = np.linspace(0, 1, 4)
    for i in range(n):
        c = ed + (i + .5) * (wide + between); a, h = wide / 2 * g.uniform(.92, 1.05), high / 2 * g.uniform(.92, 1.06); K = np.array([[-a, 0], [0, h], [a, 0], [0, -h]]) + g.normal(0, .07, (4, 2))
        for j in range(4): p, q = K[j], K[(j + 1) % 4]; k_ = p + (q - p) * (e[:, None] * .96 + .02); Q.append(pts(c + k_[:, 0], k_[:, 1]))
        for m_ in (.5,): k_ = K * m_; Q.append(pts(c + np.interp(e, [0, 1], [k_[0, 0] * .55, k_[2, 0] * .55]), 0 * e)) if i % 2 else None
        if i: S_.append(pts(np.full(4, c - (wide + between) / 2) + np.linspace(-.12, .12, 4), np.linspace(-high * .34, high * .34, 4)))
    def lay(Q, col, r_, far=None): Q = np.array(Q); P, N, Wt = s.ons(piece, Q.reshape(-1, 2)); m = Q.shape[1]; h = np.tile(np.interp(np.linspace(0, 1, m), [0, .12, .88, 1], [-.5, .75, .75, -.5]), len(Q)); sw = st.swayed[cKDTree(X).query(P)[1]] if getattr(st, 'swayed', None) is not None else np.zeros(len(P)); return cords((P + N * (h * r_)[:, None]).reshape(-1, m, 3), r_, s.mat(col), pt, Wt.reshape(len(Q), m, -1), sw.reshape(-1, m), k=3, wear=g.uniform(.1, .7, (len(Q), 1)), far=far)
    o = [lay(Q, bright, r, 3), lay(S_, pale, r * 1.15, 3)]
    for h in [q * high * .82 for q in rails]:
        t = np.arange(.2, d[-1] - .2, 1.25); R_ = [pts(np.linspace(q, q + 1.05, 4), np.full(4, h) + .04 * np.sin(q * 3)) for q in t]; o.append(lay(R_, bright if h < 0 else pale, r * .62, False))
    return join(*o)


def fringe(st, B, z, X, W, mats, parts, piece, edge, t0, t1, cord, part, long=6.5, step_=.42, r=1.1, seed=12, under=3.):
    """loose ends of plant fibre hanging out under an edge 'a-b' of a piece, between the shares t0 and t1 of its length; none as long as the next"""
    s = Scene(st, B, z, X, W, mats, parts); p = getattr(st, 'outlines', {}).get(piece) or next(q for q in st.pieces if q.name == piece); L = np.asarray(p.edges[edge], float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; g = np.random.default_rng(seed); t = np.arange(t0 * d[-1], t1 * d[-1], step_); t = np.clip(t + g.normal(0, step_ * .3, len(t)), 0, d[-1]); q = np.stack([np.interp(t, d, L[:, i]) for i in (0, 1)], 1); P, N, Wt = s.ons(piece, q + [0, .8]); c = P[:, [0, 2]].mean(0); m = 5; e = np.linspace(0, 1, m); ln = long * .01 * g.uniform(.55, 1.1, len(t)); sd = unit(np.cross(UP, N)); sw = st.swayed[cKDTree(X).query(P)[1]] if getattr(st, 'swayed', None) is not None else np.zeros(len(P))
    C = P[:, None] - N[:, None] * (under * 1e-3 * (1 - .4 * e))[None, :, None] - UP * (ln[:, None] * e + .0)[:, :, None] + sd[:, None] * (g.normal(0, .006, len(t))[:, None] * e + .0015 * np.sin(e * 6 + t[:, None]))[:, :, None] + N[:, None] * (.004 * e ** 2 * g.uniform(-1, 1.4, (len(t), 1)))[:, :, None]; return cords(C, r * 1e-3 * (1 - .45 * e)[None], s.mat(cord), s.part(part), np.repeat(Wt[:, None], m, 1), np.repeat(sw[:, None], m, 1) * (1 + .2 * e), wear=g.uniform(.2, .9, (len(t), 1)), seed=seed, far=4)


def shag(st, B, z, X, W, mats, parts, piece, cloth, part, gap, long, away=None, bare=None, over=None, wide=.62, blades=4, spread=1.15, seed=14, lift=.0045, far=2, reach=24., own_light=.45, tips=.38, stand=.02, base=None, wild=1., rows=None, up=0.):
    """the long hair of an old goat's hide: tufts that grow out of it and lie over one another like tiles, each a few thin blades from one root that run to a point. gap(x, y): cm from one tuft to the next, long(x, y): cm, at a
    place of the piece's pattern; away = (x, y): the place on the pattern the hair grows away from (else it falls straight down); bare(x, y): True where none grows (under a patch); over(x, y): metres it has to lie higher there (above
    one); reach: cm, how far from `away` that still tells; wide: cm, a blade; spread: cm, how far the roots of a tuft lie apart; lift: metres, how far it stands off in the middle, stand: at most so much at each step; own_light: 0 lit as the hide under it, 1 each blade by itself; tips: how pale the ends are; base(x, y): metres, how high the hide itself is raised there (cushion); wild: how far the tufts part from one another; up: metres, how far the ends stand off at most (a mane). A cloth of kind 'fur' draws every blade as single hairs in locks: then few and wide blades (1.6 to 2.4 cm)"""
    s = Scene(st, B, z, X, W, mats, parts); g = np.random.default_rng(seed); p = next(q for q in st.pieces if q.name == piece); R = np.concatenate([np.asarray(q, float) for q in p.edges.values()]); lo, hi = R.min(0), R.max(0); N = int(np.prod(hi - lo) * 9); C = g.uniform(lo, hi, (N, 2)); C = C[cut.inside(R, C)]; C = C if bare is None else C[~bare(C[:, 0], C[:, 1])]; gp = gap(C[:, 0], C[:, 1]); tr = cKDTree(C); live = np.ones(len(C), bool); take = []
    for i in range(len(C)):
        if live[i]: take.append(i); live[tr.query_ball_point(C[i], gp[i])] = False
    C = C[take]; nt = len(C); C = np.repeat(C, blades, 0) + g.normal(0, spread * .5, (nt * blades, 2)); n = len(C); own = np.repeat(np.arange(nt), blades); L = long(C[:, 0], C[:, 1]) * np.repeat(g.uniform(.75, 1.2, nt), blades) * g.uniform(.62, 1.1, n); G = Ground(s, None, True); P0, N0, W0 = s.ons(piece, np.clip(C, lo + .2, hi - .2)); hairs = getattr(cloth, 'kind', '') == 'fur'; rows = rows or (3 if hairs else 2); m = rows + 1; e = np.linspace(0, 1, m) ** .9; de = np.diff(e)
    fall = unit(-UP - N0 * (-UP @ N0.T)[:, None])
    if away is not None:
        d2 = unit(C - np.asarray(away, float)); q = s.ons(piece, C + d2 * .8)[0] - P0; q = unit(q - N0 * (q * N0).sum(1)[:, None]); near = np.exp(-(np.linalg.norm(C - np.asarray(away, float), axis=1) / reach) ** 2)[:, None]; fall = unit(fall * (1 - near) + q * near)
    sd = unit(np.cross(N0, fall)); tw = wild * (np.repeat(g.normal(0, .17, nt), blades) + g.normal(0, .16, n)); fall = unit(fall + sd * tw[:, None]); wd = wide * .01 * g.uniform(.6, 1.3, n); bow_ = g.normal(0, .16, n); high = lift * np.repeat(g.uniform(.5, 1.5, nt), blades) * g.uniform(.7, 1.3, n); ex = np.zeros(n) if over is None else over(C[:, 0], C[:, 1]); K = np.zeros((n, m, 3)); lie_ = (lambda k: np.zeros(n)) if base is None else (lambda k: base(*(C + (0 if away is None else unit(C - np.asarray(away, float)) * (L * k)[:, None])).T)); K[:, 0] = P0 + N0 * (.0004 + lie_(0.))[:, None]; dr = fall.copy(); Nn = np.zeros((n, m, 3)); Nn[:, 0] = N0; sw0 = st.swayed[cKDTree(X).query(P0)[1]] if getattr(st, 'swayed', None) is not None else np.zeros(n); gone = np.zeros(n, bool); stood = up * np.repeat(g.uniform(.1, 1., nt), blades) * g.uniform(.5, 1.2, n)
    for j in range(1, m):          # it follows the hide, and falls where the hide ends
        side_ = unit(np.cross(Nn[:, j - 1], dr)); q = K[:, j - 1] + (dr + side_ * (bow_ * (e[j] - .3))[:, None]) * (L * .01 * de[j - 1])[:, None]; pp, nn, ww, ss, dd = G.near(q, .05); aside = np.linalg.norm((q - pp) - nn * ((q - pp) * nn).sum(1)[:, None], axis=1); gone |= (aside > .004) | (dd > .049); want = high * np.sin(np.pi * (.2 + .62 * e[j])) + .0008 + ex + lie_(e[j]) + stood * e[j] ** 1.3; ok = ~gone; q = q + nn * (np.where(ok, np.clip(want - dd, -.012, stand), 0))[:, None]; q[gone] = q[gone] - UP * (L[gone] * .01 * de[j - 1] * .45)[:, None]; K[:, j] = q; Nn[:, j] = np.where(ok[:, None], unit(nn + Nn[:, j - 1]), Nn[:, j - 1]); down = unit(-UP - Nn[:, j] * (-UP * Nn[:, j]).sum(1)[:, None]); dr = np.where(gone[:, None], unit(dr * .35 - UP), unit(dr * .72 + down * .28))
    if hairs:          # a band as wide at its end as at its root: the game cuts single hairs out of it (055zzz7k, kind 'fur'), so what it needs is where across and where along
        S_ = unit(np.cross(Nn, np.gradient(K, axis=1))); S_ = unit(S_ + Nn * g.normal(0, .35, n)[:, None, None]); w_ = wd[:, None] * np.interp(e, [0, .4, 1], [.7, 1., .9]); X_ = np.stack([K - S_ * w_[..., None] * .5, K + S_ * w_[..., None] * .5], 2).reshape(-1, 3); q = np.arange(m - 1)[:, None, None] * 2 + np.array([[0, 1, 2], [1, 3, 2]])[None]; q = q.reshape(-1, 3); T = (q[None] + np.arange(n)[:, None, None] * 2 * m).reshape(-1, 3); NN = np.repeat(Nn.reshape(-1, 3), 2, 0)
        way = lambda T: np.where(((np.cross(X_[T[:, 1]] - X_[T[:, 0]], X_[T[:, 2]] - X_[T[:, 0]]) * NN[T[:, 0]]).sum(1) < 0)[:, None], T[:, ::-1], T); f0 = np.arange(0, nt, far) * blades; F1 = way((np.array([[0, 1, 2 * m - 2], [1, 2 * m - 1, 2 * m - 2]])[None] + f0[:, None, None] * 2 * m).reshape(-1, 3)); T = way(T); at = np.tile(np.repeat(e, 2), n); print('  fur on', piece + ':', nt, 'tufts,', n, 'bands, points', len(X_), 'triangles', len(T), 'from afar', len(F1))
        o = shape(X_, T, np.stack([np.repeat(g.uniform(0, .5, n), 2 * m), at * .08], 1), np.repeat(W0, 2 * m, 0), s.mat(cloth), s.part(part), wear=at, sway=np.repeat(sw0, 2 * m) + .10 * at, air=np.clip(.35 + 1.1 * at, 0, 1), far=F1); o['T'] = np.repeat(S_.reshape(-1, 3), 2, 0); o['hand'] = np.tile([-1., 1.], n * m); o['N'] = unit(o['N'] * own_light + NN * (1 - own_light)); return o
    # a blade: two places wide, a single point at its end
    pr = np.array([.65, 1.]); S_ = unit(np.cross(Nn, np.gradient(K, axis=1))); tilt = g.normal(0, .35, n)[:, None, None]; S_ = unit(S_ + Nn * tilt); X_ = np.concatenate([(K[:, :2, None] + S_[:, :2, None] * (np.array([-.5, .5])[None, None] * pr[None, :, None] * wd[:, None, None])[..., None]).reshape(n, 4, 3), K[:, 2:]], 1).reshape(-1, 3); b = np.arange(n)[:, None, None] * 5; T = (np.array([[0, 1, 2], [1, 3, 2], [2, 3, 4]])[None] + b).reshape(-1, 3); NN = np.repeat(Nn[:, [0, 0, 1, 1, 2]].reshape(n, 5, 3), 1, 0).reshape(-1, 3); nr = np.cross(X_[T[:, 1]] - X_[T[:, 0]], X_[T[:, 2]] - X_[T[:, 0]]); T = np.where(((nr * NN[T[:, 0]]).sum(1) < 0)[:, None], T[:, ::-1], T)
    ev = np.array([0, 0, 1, 1, 2]); u = np.array([-.5, .5, -.5, .5, 0.]) * np.array([.65, .65, 1, 1, 0]); kind = g.integers(0, 8, n); lw, ll = .0075, .085; U = np.stack([(u[None] * lw + (kind[:, None] * 1.15 + 1) * lw).ravel(), np.tile(e[ev] * ll, n)], 1); fur = lambda a, b: np.sin(a * 2 * np.pi / .0010 + 4 * np.sin(b * 38 + np.floor(a / (lw * 1.15)) * 2) + 2 * np.sin(b * 95 + a * 900)) * .6 + np.sin(a * 2 * np.pi / .0027 + 3 * np.sin(b * 22 + a * 300)) * .6
    f0 = np.arange(0, nt, far) * blades; F1 = (np.array([[0, 1, 2], [1, 3, 2], [2, 3, 4]])[None] + f0[:, None, None] * 5).reshape(-1, 3); X2 = X_.copy(); fr = np.cross(X_[F1[:, 1]] - X_[F1[:, 0]], X_[F1[:, 2]] - X_[F1[:, 0]]); F1 = np.where(((fr * NN[F1[:, 0]]).sum(1) < 0)[:, None], F1[:, ::-1], F1); tip = e[ev][None]; pale = np.repeat(g.uniform(0, 1, nt) ** 2.5, blades)[:, None]; print('  hair on', piece + ':', nt, 'tufts,', n, 'blades, triangles', len(T), 'from afar', len(F1))
    o = shape(X_, T, U, np.repeat(W0, 5, 0), s.mat(cloth), s.part(part), wear=np.clip(.05 + tips * tip ** 2 + .45 * pale * tip + .10 * g.uniform(0, 1, (n, 1)), 0, 1).ravel(), sway=(sw0[:, None] + .10 * tip).ravel(), air=np.clip(.30 + .70 * np.minimum(tip * 1.6, 1) + 0 * pale, 0, 1).ravel(), rel=lambda a, b: .00022 * fur(a, b), dark=lambda a, b: np.clip(-.22 * fur(a, b), 0, .4), far=F1); o['N'] = unit(o['N'] * own_light + NN * (1 - own_light)); return o          # lit mostly as the hide under it is: each blade by itself glittered like a feather


def tear(st, B, z, X, W, mats, parts, piece, line, thread, part, wide=2.6, step_=1.7, r=1.5, out=5., seed=17):
    """a rip in the hide drawn together again: stitches of thong across the line [(x, y), ...] of a piece, every other one aslant, none as long as the next; out: mm they lie off the piece (over its hair)"""
    s = Scene(st, B, z, X, W, mats, parts); L = np.asarray(line, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; g = np.random.default_rng(seed); t = np.arange(step_ * .5, d[-1], step_); t = t + g.normal(0, step_ * .10, len(t)); at = lambda v: np.stack([np.interp(v, d, L[:, i]) for i in (0, 1)], -1); c = at(t); tt = unit(at(np.minimum(t + .4, d[-1])) - at(np.maximum(t - .4, 0))); nn = np.stack([-tt[:, 1], tt[:, 0]], 1); m = 5; e = np.linspace(-.5, .5, m); w = wide * g.uniform(.7, 1.15, len(t)); sl = np.where(np.arange(len(t)) % 2 == 0, .12, .62) + g.normal(0, .12, len(t))
    Q = c[:, None] + (nn[:, None] + tt[:, None] * sl[:, None, None]) * (e[None] * w[:, None])[:, :, None]; Q2 = np.stack([at(np.linspace(a, b, m)) for a, b in zip(t[:-1], t[1:])]); o = []
    for q, r_, h in ((Q, r, out), (Q2, r * .7, out * .6)): P, N, Wt = s.ons(piece, q.reshape(-1, 2)); up = np.tile(np.interp(np.linspace(0, 1, m), [0, .18, .82, 1], [-.2, 1, 1, -.2]), len(q)); sw = st.swayed[cKDTree(X).query(P)[1]] if getattr(st, 'swayed', None) is not None else np.zeros(len(P)); o.append(cords((P + N * (h * 1e-3 * up)[:, None]).reshape(-1, m, 3), r_ * 1e-3, s.mat(thread), s.part(part), Wt.reshape(len(q), m, -1), sw.reshape(-1, m), k=4, wear=g.uniform(.2, .8, (len(q), 1)), far=4))
    return join(*o)


def cushion(st, B, z, X, W, mats, parts, piece, cloth, part, place, high, n=(40, 9)):
    """a part of a hide that stands up by itself, thick with hair: place(u, v) -> (x, y) on the piece, u and v from 0 to 1; high(x, y): metres it is raised. Hair (shag, base=high) grows on it"""
    s = Scene(st, B, z, X, W, mats, parts); u, v = np.meshgrid(np.linspace(0, 1, n[0]), np.linspace(0, 1, n[1]), indexing='ij'); Q = np.stack(place(u.ravel(), v.ravel()), 1); P, N, Wt = s.ons(piece, Q, 9.); P = P + N * (high(*Q.T) + .0006)[:, None]; T = grid_of(*n); nr = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T if (nr * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; sw = st.swayed[cKDTree(X).query(P)[1]] if getattr(st, 'swayed', None) is not None else 0.
    i, j = np.meshgrid(np.arange(0, n[0] - 1, 3), np.arange(0, n[1] - 1, 4), indexing='ij'); a, c, d, e = ((np.minimum(i + p, n[0] - 1) * n[1] + np.minimum(j + q, n[1] - 1)).ravel() for p, q in ((0, 0), (0, 4), (3, 0), (3, 4))); F = np.concatenate([np.stack([a, c, d], 1), np.stack([c, e, d], 1)]); nr = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); F = F if (nr * N[F[:, 0]]).sum() > 0 else F[:, ::-1]; return shape(P, T, Q * .01, Wt, s.mat(cloth), s.part(part), wear=.10, sway=sw, air=.5, far=F)


def rope_belt(st, B, z, X, W, mats, parts, y, angle, cord, part, r=5., layers=None, ends=((-4., 33.), (6., 37.)), twist=.055, seed=19):
    """a rope of two strands round his waist at height y (cm), tied at `angle`, with its two ends hanging down on the skirt and unravelled at the foot. ends: (degrees further round, how long in cm); r: mm, one strand; twist: metres, one turn of it"""
    s = Scene(st, B, z, X, W, mats, parts); G = Ground(s, layers); mt, pt = s.mat(cord), s.part(part); g = np.random.default_rng(seed); r *= 1e-3; o = []; n = 161; a = np.linspace(0, 360, n); c = np.repeat(axis(s, y)[None], n, 0); d = dirs(a); p, nn, w, sw, hit = G.out(c, d, .42); R = np.where(hit, np.linalg.norm((p - c)[:, [0, 2]], axis=1), np.nan); R = np.where(np.isnan(R), np.nanmedian(R), R); R = np.maximum(gf(np.r_[R[:-1]], 4., mode='wrap'), R[:-1] - .001); R = gf(R, 2., mode='wrap'); R = np.r_[R, R[:1]]; Wt = gf(clean(w)[:-1], 4., axis=0, mode='wrap'); Wt = np.r_[Wt, Wt[:1]]; Wt /= Wt.sum(1, keepdims=True)
    def two(C, out, side, turn, W_, sw_, lone=False): f = turn[:, None]; L = np.array([C + (out * np.cos(f + q) + side * np.sin(f + q)) * r * .86 for q in (0, np.pi)]); o.append(cords(L, r * g.uniform(.96, 1.04, (2, 1)), mt, pt, np.stack([W_, W_]), np.stack([sw_, sw_]), k=6, wear=.45 + .25 * np.sin(f.T * 2), far=5, seed=seed + len(o)))
    C = c + d * (R + r * 1.7)[:, None]; C[:, 1] += .0035 * np.sin(np.radians(a) + 2.); turns = round(2 * np.pi * R.mean() / twist); two(C, d, np.repeat(UP[None], n, 0), np.linspace(0, 2 * np.pi * turns, n), Wt, np.zeros(n))
    for da, long in ends:
        m = int(long / .8); t = np.linspace(0, 1, m); an = angle + da * (.15 + .85 * step(0, .25, t)); yy = y - .6 - t * long; ys = np.linspace(y - long - 3, y + 2, 14); ax = np.array([axis(s, v) for v in ys]); c = np.stack([np.interp(yy, ys, q) for q in ax.T], 1); d = dirs(an); p, nn, w, sw, hit = G.out(c, d, .42); R = np.where(hit, np.linalg.norm((p - c)[:, [0, 2]], axis=1), np.nan); R = np.interp(np.arange(m), np.where(hit)[0], R[hit]) if hit.any() else np.full(m, .17); R = np.maximum(gf(R, 6., mode='nearest'), R); R = gf(R, 1.5, mode='nearest'); C = c + d * (R + r * 1.75 + .003 * np.exp(-t * 9))[:, None]; Wt = gf(clean(w), 2.5, axis=0, mode='nearest'); Wt /= Wt.sum(1, keepdims=True); sw = gf(np.where(hit, sw, sw[hit].max(initial=0.)), 2., mode='nearest') * step(0, .2, t); sd = np.cross(UP, d); two(C, d, sd, t * long * .01 / twist * 2 * np.pi, Wt, sw)
        # bound off, and the strands below it loose
        q = np.linspace(0, 2 * np.pi, 9); B_ = np.array([C[-3] + UP * (.0032 * (j - 1.5)) + (d[-3] * np.cos(q)[:, None] + sd[-3] * np.sin(q)[:, None]) * r * 2.15 for j in range(4)]); o.append(cords(B_, .0021, mt, pt, np.broadcast_to(Wt[-3], (4, 9, Wt.shape[1])), np.full((4, 9), sw[-3]), k=4, wear=.6, far=False)); k = 13; e = np.linspace(0, 1, 4); th = g.uniform(0, 6.28, k); ln = g.uniform(.035, .060, k); fr = d[-1] * np.cos(th)[:, None] * .6 + sd[-1] * np.sin(th)[:, None]
        T = C[-2][None, None] - UP * (e[None] * ln[:, None])[:, :, None] + fr[:, None] * ((.35 + .9 * e[None]) * r * g.uniform(.6, 1.5, (k, 1)))[:, :, None]; o.append(cords(T, r * .30 * (1 - .4 * e)[None], mt, pt, np.broadcast_to(Wt[-2], (k, 4, Wt.shape[1])), np.broadcast_to(sw[-2] * (1 + .15 * e), (k, 4)), k=3, wear=.8, far=3))
    return join(*o)
