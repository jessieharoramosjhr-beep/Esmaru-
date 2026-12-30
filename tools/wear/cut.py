"""Cut, sew, put on, wear once. The pattern pieces of sets/<set>.py are sewn round the person's own body and hang there as cloth does.

    python tools/wear/cut.py <set> [quick|new|after|keep]      ->  $WEAR_WORK/<set>/drape.npz (and drape.jpg to look at)

How a set is written: README.md beside this file. What happens here, in order:
  mesh    every piece becomes a net of small triangles, seams on both sides with the same number of points
  place   the pieces stand round the body part they belong to, arms out, legs apart
  sew     the seams are drawn together, then the two sides become one thread
  hang    weight, friction on the skin and between the layers, belts and cords drawn tight; then the arms come down
  wear    a finer net; they sit down, lift a knee, bend their arms, reach, stand up again. Folds that were held for a while stay a little
  settle  standing as the game's people stand (body.IDLE), which is where the clothes are finished"""
import re, numpy as np, ctypes, os, subprocess, sys, importlib.util, time
from scipy.spatial import ConvexHull, Delaunay, cKDTree
from scipy.interpolate import CubicSpline
import body as BD
from body import Body, IDLE, SEW, S as step, mix, limbs

ME = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('WEAR_WORK', os.path.join(ME, 'work')); D = np.float64
KIND = dict(    # weight g/m2, thickness mm, bend 1e-5 N m, how hard it is to pull askew N/m, friction on skin; for the light: weave = metres of one picture tile, roughness, sheen
    fulled=dict(weight=430, thick=1.8, bend=4.5, shear=140, mu=.45, weave=.12, rough=.92, sheen=.35), twill=dict(weight=300, thick=1.0, bend=2.2, shear=70, mu=.4, weave=.10, rough=.85, sheen=.2),
    linen=dict(weight=165, thick=.45, bend=1.3, shear=60, mu=.35, weave=.08, rough=.8, sheen=.1), fustian=dict(weight=320, thick=1.0, bend=3.2, shear=110, mu=.4, weave=.0801, rough=.86, sheen=.22),
    strip=dict(weight=255, thick=.8, bend=2.4, shear=75, mu=.42, weave=.13, rough=.84, sheen=.14), velvet=dict(weight=380, thick=1.7, bend=2.8, shear=90, mu=.45, weave=.10, rough=.75, sheen=.8), brocade=dict(weight=420, thick=1.1, bend=6.5, shear=160, mu=.35, weave=.16, rough=.6, sheen=.3),
    fur=dict(weight=760, thick=2.6, bend=50., shear=420, mu=.5, weave=.17, rough=.80, sheen=.10),      # only for gear.shag: its blades are cut into single hairs by the game
    hide=dict(weight=760, thick=2.6, bend=50., shear=420, mu=.5, weave=.17, rough=.78, sheen=.55),      # goatskin worked soft, hair outside
    leather=dict(weight=900, thick=2.0, bend=30, shear=900, mu=.5, weave=.08, rough=.6, sheen=.05), felt=dict(weight=520, thick=2.6, bend=12, shear=260, mu=.45, weave=.12, rough=.95, sheen=.4),
    metal=dict(weight=5000, thick=1.5, bend=999, shear=9999, mu=.4, weave=.06, rough=.35, sheen=0), wood=dict(weight=5000, thick=4, bend=999, shear=9999, mu=.4, weave=.05, rough=.7, sheen=0),
    leatherworn=dict(weight=900, thick=2.0, bend=26, shear=900, mu=.5, weave=.08, rough=.7, sheen=.04), horn=dict(weight=5000, thick=2, bend=999, shear=9999, mu=.4, weave=.05, rough=.4, sheen=0), cord=dict(weight=900, thick=3, bend=3, shear=300, mu=.5, weave=.03, rough=.9, sheen=.15))
REGION = {'torso': 0, 'armL': 1, 'armR': 2, 'legL': 3, 'legR': 4, 'neck': 5, 'head': 6}


def lib():
    d = os.environ.get('WEAR_LIB', WORK + '/lib'); so, src = d + '/cloth.so', ME + '/cloth.cpp'
    if not os.path.exists(so) or os.path.getmtime(so) < os.path.getmtime(src): os.makedirs(d, exist_ok=True); subprocess.check_call(['g++', '-O3', '-march=native', '-ffast-math', '-fno-finite-math-only', '-fopenmp', '-shared', '-fPIC', '-o', so + '.new', src]); os.replace(so + '.new', so)
    L = ctypes.CDLL(so); L.cl_new.restype = ctypes.c_void_p; return L


_L = None
def C(name, *a):
    """call the solver with numpy arrays and numbers"""
    global _L
    if _L is None: _L = lib()
    keep, out = [], []
    for v in a:
        if isinstance(v, np.ndarray): assert v.flags['C_CONTIGUOUS'], name; keep.append(v); out.append(v.ctypes.data_as(ctypes.c_void_p))
        elif isinstance(v, float): out.append(ctypes.c_double(v))
        elif isinstance(v, (int, np.integer)): out.append(ctypes.c_int(int(v)) if abs(v) < 2 ** 31 else ctypes.c_void_p(int(v)))
        else: out.append(v)
    return getattr(_L, name)(*out)


f8 = lambda a: np.ascontiguousarray(a, np.float64)
i4 = lambda a: np.ascontiguousarray(a, np.int32)


def nearest(X, P, T, reach=.06):
    t, b, d = np.zeros(len(X), np.int32), np.zeros((len(X), 3)), np.zeros(len(X)); C('q_nearest', len(X), f8(X), len(P), f8(P), len(T), i4(T), float(reach), t, b, d); return t, b, d


def rays(O, R, P, T, far=5.): t, b, d = np.zeros(len(O), np.int32), np.zeros((len(O), 3)), np.zeros(len(O)); C('q_rays', len(O), f8(O), f8(R), f8(P), len(T), i4(T), float(far), t, b, d); return t, b, d


def open_air(X, N, P, T, far=.25, n=48): o = np.zeros(len(X)); C('q_open', len(X), f8(X), f8(N), f8(P), len(T), i4(T), float(far), n, o); return o


def normals(P, T, n=None):
    m = np.zeros((n or len(P), 3)); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for j in range(3): np.add.at(m, T[:, j], f)
    return m / np.linalg.norm(m, axis=1, keepdims=True).clip(1e-20)


# ------------------------------------------------------------------------------------------------ what a tailor writes with
class Fabric:
    def __init__(s, name, kind='fulled', dye=(.3, .3, .3), dye2=None, wear=.4, hem=2., **o): s.name, s.kind, s.dye, s.dye2, s.wear, s.hem = name, kind, dye, dye2, wear, hem; s.__dict__.update(KIND[kind]); s.__dict__.update(o)


def curve(pts, corner):
    """an outline: straight between two corners, a soft line through what stands between them. -> list of edges, each a dense line"""
    n = len(pts); c = [i for i in range(n) if corner[i]]; E = []
    for a, b in zip(c, c[1:] + [c[0] + n]):
        q = np.array([pts[i % n] for i in range(a, b + 1)], float)
        if len(q) > 2: t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1) ** .7)]; q = CubicSpline(t, q)(np.linspace(0, t[-1], 24 * (len(q) - 1) + 1))
        E.append(q)
    return E


def even(line, n):
    """n steps of equal length along a line"""
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]; t = np.linspace(0, d[-1], n + 1); return np.stack([np.interp(t, d, line[:, k]) for k in (0, 1)], 1)


cr2 = lambda a, b: a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
length = lambda l: float(np.linalg.norm(np.diff(l, axis=0), axis=1).sum())


class Piece:
    """outline in cm, seen from outside: x to the wearer's left on the front, y up. ('name', x, y) is a corner, (x, y) a point the line bends through.
    o: grain = degrees the threads are turned against the piece (45: cut on the bias, as hose were, so it gives round a limb and hugs it); bend = its own stiffness, if it is lined or stiffened"""
    def __init__(s, name, cloth, outline, on='torso', at=0., layer=1, part='', flip=False, **o):
        s.name, s.cloth, s.on, s.at, s.layer, s.part, s.flip, s.o = name, cloth, on, at, layer, part, flip, o; s.outline = outline
        pts = [tuple(p[-2:]) for p in outline]; corner = [len(p) == 3 for p in outline]; nm = [p[0] if len(p) == 3 else None for p in outline]; E = curve(pts, corner); c = [x for x in nm if x]; s.edges = {a + '-' + b: e for a, b, e in zip(c, c[1:] + c[:1], E)}; s.count = {}; s.sewn = set(); s.lines = []
        assert len(set(c)) == len(c), name + ': two corners with one name'
    def __getitem__(s, k):
        if k in s.edges: return (s, k)
        raise KeyError(f'{s.name} has no edge {k}; it has {list(s.edges)}')
    def width(s, y):
        q = np.concatenate(list(s.edges.values())); r = np.roll(q, -1, 0); c = (q[:, 1] > y) != (r[:, 1] > y)
        if not c.any(): return None
        x = q[c, 0] + (r[c, 0] - q[c, 0]) * (y - q[c, 1]) / (r[c, 1] - q[c, 1]); return x.min(), x.max()
    def gathers(s, edge, n, long=(5., 16.), high=2.2, wide=8., to=(0, -1), seed=1):
        """the small pleats that run out from a gathered edge and die away in the cloth: too fine for the draped net, so they are drawn in the relief. n of them along `edge`, long cm (from, to), high and wide mm, `to` which way they run"""
        s.o.setdefault('gathers', []).append((edge, n, long, high, wide, to, seed)); return s
    def line(s, pts, kind='stitch', smooth=False, **o):
        """something sewn or pressed into the piece that shows in the relief: 'stitch', 'seam', 'quilt', 'fold', 'cord', 'mend'; o: width mm, height mm, step mm"""
        q = np.array(pts, float); s.lines.append((curve([tuple(p) for p in q] + [tuple(q[0])], [True] + [False] * (len(q) - 2) + [True, True])[0] if smooth and len(q) > 2 else q, kind, o)); return s


class Set:
    def __init__(s, name, body): s.name, s.B, s.pieces, s.seams, s.belts, s.solids, s.parts, s.holds, s.under, s.basted, s.laces = name, body, [], [], [], [], [], [], [], [], []
    def part(s, name, off=False):
        """what follows belongs to this part; off=True: it can be taken off"""
        s.parts.append(dict(name=name, off=off)); return name
    def piece(s, name, cloth, outline, **o):
        o.setdefault('part', s.parts[-1]['name'] if s.parts else 'clothes'); p = Piece(name, cloth, outline, **o); s.pieces.append(p); return p
    def pair(s, name, cloth, outline, **o):
        """the piece for the left side as drawn, and its mirror for the right. on='arm' / 'leg' goes to armL and armR"""
        on = o.pop('on', 'torso'); at = o.pop('at', 0.); k = on if on == 'torso' else on + 'L'; a = s.piece(name + ' L', cloth, outline, on=k, at=at, **o); m = [(p[0], -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in outline]
        b = s.piece(name + ' R', cloth, m, on=on if on == 'torso' else on + 'R', at=-at, flip=True, **o); return a, b
    def sew(s, a, b, kind='seam', **o):
        """two edges together, point by point (a longer edge is gathered into a shorter one). kind: how it looks: 'seam', 'felled', 'welt', 'plain'; hidden=True: no line; turn=True: the other way round"""
        s.seams.append((a, b, kind, o)); a[0].sewn.add(a[1]); b[0].sewn.add(b[1])
    def belt(s, y, width=3.5, press=450., layers=(0, 99), on='torso', tilt=0., over=(), taut=None):
        """something tied round the body at this height (cm): it presses the cloth onto the body in a band this wide. The strap itself is made with solids.py. over: names of pieces that hang over it, untied (the open fronts of a coat).
        taut: a stiff strap that spans the hollow of the back: it presses only what stands further out than a line drawn tight round the body and this many cm of other clothes"""
        s.belts.append(dict(y=y, width=width, press=press, layers=layers, on=on, tilt=tilt, over=tuple(over), taut=taut))
    def baste(s, a, b, apart):
        """two free edges tied loosely together, at most `apart` cm from each other, while everything is sewn and the arms come down: the open fronts of a coat are held in front by it. The finer net hangs without"""
        s.basted.append((a, b, apart))
    def lace(s, a, b, places, long=1.5):
        """tied together with points (agujetas) for good: places = [((x, y) on piece a, (x, y) on piece b), ...] cm, `long`: how far apart the two may hang. Hose hold themselves up on a doublet this way"""
        s.laces += [(a, b, p, q, long) for p, q in places]
    def hold(s, *pieces, off=1.2, edge=None):
        """tied so tight that it does not slip on the skin: every point of these pieces stays on the spot of the skin it was put on (`off` mm above it) and goes with the body in every pose. For the narrow strip a drawstring draws in. edge: only the points along this edge of it ('c-d'), the rest hangs"""
        s.holds += [(p, off * 1e-3, edge) for p in pieces]
    def solid(s, f, *a, **o): s.solids.append((f, a, o))


# ------------------------------------------------------------------------------------------------ the net
def net(p, h):
    """a piece as triangles about h cm wide: points (cm), triangles, and for every edge the numbers of its points"""
    P, at = [], {}
    names = list(p.edges); n = {k: p.count.get(k) or max(2, int(round(length(p.edges[k]) / h))) for k in names}; k0 = 0
    for k in names: q = even(p.edges[k], n[k]); at[k] = np.arange(k0, k0 + n[k] + 1); P.append(q[:-1]); k0 += n[k]
    at[names[-1]][-1] = 0; R = np.concatenate(P); lo, hi = R.min(0), R.max(0)
    gx, gy = np.arange(lo[0], hi[0] + h, h), np.arange(lo[1], hi[1] + h, h * .8660254); g = np.array([(x + (j % 2) * h / 2, y) for j, y in enumerate(gy) for x in gx]); g = g[inside(R, g)]; d, _ = cKDTree(np.concatenate([even(p.edges[k], n[k] * 3) for k in names])).query(g); g = g[d > .62 * h]
    Q = np.concatenate([R, g]); T = Delaunay(Q).simplices; c = Q[T].mean(1); T = T[inside(R, c)]; a = cr2(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); T = T[abs(a) > 1e-4 * h * h]; a = a[abs(a) > 1e-4 * h * h]; T[a < 0] = T[a < 0][:, ::-1]; return Q, T, at


def inside(R, q):
    a, b = R, np.roll(R, -1, 0); out = np.zeros(len(q), bool)
    for i in range(0, len(q), 4000): x, y = q[i:i + 4000, 0:1], q[i:i + 4000, 1:2]; c = ((a[:, 1] > y) != (b[:, 1] > y)) & (x < (b[:, 0] - a[:, 0]) * (y - a[:, 1]) / np.where(b[:, 1] == a[:, 1], 1e-12, b[:, 1] - a[:, 1]) + a[:, 0]); out[i:i + 4000] = c.sum(1) % 2 == 1
    return out


class Net:
    """all pieces of a set at one fineness"""
    def __init__(s, st, h):
        s.set, s.h = st, h; todo = True
        while todo:                                                # both sides of a seam get as many points as the longer one needs, along chains of seams
            todo = False
            for (a, ea), (b, eb), *_ in [*st.seams, *st.basted]: n = max(2, a.count.get(ea, 0), b.count.get(eb, 0), int(round(max(length(a.edges[ea]), length(b.edges[eb])) / h))); todo |= a.count.get(ea) != n or b.count.get(eb) != n; a.count[ea] = b.count[eb] = n
        U, T, s.at, pc, s.start = [], [], [], [], [0]
        for i, p in enumerate(st.pieces): q, t, at = net(p, h); U.append(q); T.append(t + s.start[-1]); s.at.append(at); pc += [i] * len(q); s.start.append(s.start[-1] + len(q))
        s.U, s.T, s.pc = np.concatenate(U), np.concatenate(T).astype(np.int32), np.array(pc); s.n = len(s.U); P = st.pieces
        for p in P: p.count = {}
        g = lambda f: np.array([f(p) for p in P])[s.pc]; s.layer, s.region, s.thick, s.weight, s.bend, s.shear, s.mu = g(lambda p: p.layer).astype(np.int32), g(lambda p: REGION[p.on]).astype(np.int32), g(lambda p: p.cloth.thick) * 1e-3, g(lambda p: p.cloth.weight) * 1e-3, g(lambda p: p.o.get('bend', p.cloth.bend)) * 1e-5, g(lambda p: p.cloth.shear), g(lambda p: p.cloth.mu)
        for i, p in enumerate(P):                                 # paper, or a second ply, sewn into a hem: p.o['stiff'] = (x0, x1, y0, y1, bend)
            if 'stiff' in p.o: a, b, c, d, k = p.o['stiff']; k_ = (s.pc == i) & (s.U[:, 0] > a) & (s.U[:, 0] < b) & (s.U[:, 1] > c) & (s.U[:, 1] < d); s.bend[k_] = k * 1e-5
        # touch: which part of the body a point keeps its place among the layers with. The upper part of joined hose is on the hips, not on a leg, so what hangs over it stays over it (hips=height, cm)
        s.touch = s.region.copy()
        for i, p in enumerate(P):
            if 'hips' in p.o: s.touch[(s.pc == i) & (s.U[:, 1] > p.o['hips'])] = 0
            # S.apart = (share, down): the upper `share` of a sleeve's or cap's width, `down` cm from the shoulder, lies on breast and back when the arm hangs. It keeps its place among the layers with them, else a fold behind the armhole works its way out through the coat
            if getattr(st, 'apart', None) and p.on[:3] == 'arm': k = s.pc == i; s.touch[k & (np.abs(s.U[:, 0]) < st.apart[0] * np.abs(s.U[k, 0]).max()) & (s.U[:, 1] > -st.apart[1])] = 0
        ar = np.abs(cr2(s.U[s.T[:, 1]] - s.U[s.T[:, 0]], s.U[s.T[:, 2]] - s.U[s.T[:, 0]])) * .5e-4; s.area = np.zeros(s.n); [np.add.at(s.area, s.T[:, j], ar / 3) for j in range(3)]; s.tarea = ar
        num = {id(p): i for i, p in enumerate(P)}; s.pairs = []
        for (a, ea), (b, eb), kind, o in st.seams: s.pairs.append((s.at[num[id(a)]][ea] + s.start[num[id(a)]], s.at[num[id(b)]][eb] + s.start[num[id(b)]], kind, o))
        s.tied = [(s.at[num[id(a)]][ea] + s.start[num[id(a)]], s.at[num[id(b)]][eb] + s.start[num[id(b)]], d) for (a, ea), (b, eb), d in st.basted]
        at_ = lambda p, q: s.start[num[id(p)]] + int(np.hypot(*(s.U[s.start[num[id(p)]]:s.start[num[id(p)] + 1]] - q).T).argmin()); s.laced = [(at_(a, p), at_(b, q), d) for a, b, p, q, d in st.laces]
        # the free edge's distance, for hems that are turned in and stitched (twice as thick there)
        F = [s.at[i][k] + s.start[i] for i, p in enumerate(P) for k in p.edges if k not in p.sewn]; s.free = np.zeros(s.n, bool); s.rim = np.full(s.n, 99.)
        for f in F: s.free[f] = True
        for i, p in enumerate(P):
            m = np.arange(s.start[i], s.start[i + 1]); e = [even(p.edges[k], 200) for k in p.edges if k not in p.sewn]
            if e: s.rim[m] = cKDTree(np.concatenate(e)).query(s.U[m])[0]
    def turn_seams(s, X):
        """which way round each seam goes: the way that leaves the shorter road"""
        out = []
        for a, b, kind, o in s.pairs: d0, d1 = np.linalg.norm(X[a] - X[b], axis=1).sum(), np.linalg.norm(X[a] - X[b[::-1]], axis=1).sum(); rev = (d1 < d0) != bool(o.get('turn')); out.append((a, b[::-1] if rev else b, kind, o))
        s.pairs = out; s.tied = [(a, b[::-1] if np.linalg.norm(X[a] - X[b[::-1]], axis=1).sum() < np.linalg.norm(X[a] - X[b], axis=1).sum() else b, d) for a, b, d in s.tied]
    def held(s):
        """S.hold: which points are tied fast, and to which spot of the skin (triangle, share of its corners, distance)"""
        if not s.set.holds: return None
        if not hasattr(s, '_held'):
            B = s.set.B; P = B.put(SEW); X = place(s); num = {id(p): i for i, p in enumerate(s.set.pieces)}; all_ = [(np.arange(s.start[num[id(p)]], s.start[num[id(p)] + 1]) if e is None else s.at[num[id(p)]][e] + s.start[num[id(p)]], o) for p, o, e in s.set.holds]
            i = np.concatenate([a for a, _ in all_]); d = np.concatenate([np.full(len(a), o) for a, o in all_]); t, w, _ = nearest(X[i], P, B.T, .2); s._held = i, t, w, d
        return s._held
    def weld(s):
        r = np.arange(s.n)
        def f(i):
            while r[i] != i: r[i] = r[r[i]]; i = r[i]
            return i
        for a, b, _, _ in s.pairs:
            for i, j in zip(a, b): i, j = f(i), f(j); r[max(i, j)] = min(i, j)
        q = np.array([f(i) for i in range(s.n)]); _, s.of = np.unique(q, return_inverse=True); return s.of


class Sim:
    """one state of the net in the solver; welded: the seams are one thread"""
    def __init__(s, N, X, welded, tight=1., body=None):
        s.N = N; of = s.of = N.weld() if welded else np.arange(N.n); n = s.n = of.max() + 1; g = lambda a, f=np.add: (lambda o: (f.at(o, of, a), o)[1])(np.zeros(n) if f is np.add else np.full(n, -1e9)); cnt = np.bincount(of); mean = lambda a: np.bincount(of, a, n) / cnt
        x = np.stack([mean(X[:, k]) for k in range(3)], 1); mass = g(N.area * N.weight); s.held = N.held(); s.hof = of[s.held[0]] if s.held else None; mass[s.hof if s.held else []] = 0; off = mean(N.thick) * .5 + 3e-4 + (N.h * .01) ** 2 / .4; T = of[N.T].astype(np.int32); lay = g(N.layer.astype(float), np.maximum).astype(np.int32); reg = np.zeros(n, np.int32); reg[of[::-1]] = N.touch[::-1]
        # and where a sleeve is sewn to the body the thread belongs to neither: else, in the armpit, the net beside the seam is taken for the other part and the sleeve is pushed inside the coat it lies against
        if getattr(N.set, 'apart', None): lo, hi = np.full(n, 99), np.full(n, -1); np.minimum.at(lo, of, N.touch); np.maximum.at(hi, of, N.touch); reg = np.where(lo != hi, 1000 + np.arange(n), reg).astype(np.int32)
        good = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); T = T[good]
        # the solver takes a triangle's own face for its outer side. In a doubled fold the middle ply faces the body, and what is worn over it would be pushed in there and come out through the fold: such points lie in no order, they only keep to the side they are on
        if body is not None:
            f = np.cross(x[T[:, 1]] - x[T[:, 0]], x[T[:, 2]] - x[T[:, 0]]); f /= np.linalg.norm(f, axis=1, keepdims=True).clip(1e-12); c = x[T].mean(1); t_, w_, _ = nearest(c, *body, .25); a = c - np.einsum('ij,ijk->ik', w_, body[0][body[1][np.maximum(t_, 0)]]); a /= np.linalg.norm(a, axis=1, keepdims=True).clip(1e-9)
            turned = np.zeros(n, bool); turned[T[(t_ >= 0) & ((f * a).sum(1) < .15)]] = True; reg = np.where(turned, 1000 + np.arange(n), reg).astype(np.int32); T = np.stack([np.take_along_axis(T, (np.argmax(turned[T], 1)[:, None] + j) % 3, 1)[:, 0] for j in range(3)], 1)      # a triangle counts for the part its first corner is on
        s.T = i4(T); s.lay, s.mass = lay, mass; s.h = C('cl_new', n, f8(x), f8(mass), f8(off), f8(mean(N.mu)), i4(lay), i4(reg), len(T), s.T)
        U, TT = N.U * .01, N.T[good]; e = np.concatenate([TT[:, [0, 1]], TT[:, [1, 2]], TT[:, [2, 0]]]); c = np.concatenate([TT[:, 2], TT[:, 0], TT[:, 1]]); ew = of[e]; k = np.sort(ew, 1); o = np.lexsort((k[:, 1], k[:, 0])); k, e, c = k[o], e[o], c[o]; new = np.r_[True, (k[1:] != k[:-1]).any(1)]; first = np.where(new)[0]; m = np.diff(np.r_[first, len(k)])
        d = U[e[:, 1]] - U[e[:, 0]]; L = np.linalg.norm(d, axis=1); Lm = np.minimum.reduceat(L, first); an = np.arctan2(d[first, 1], d[first, 0]) - np.radians([p.o.get('grain', 0.) for p in N.set.pieces])[N.pc[e[first, 0]]]; sk = np.sin(2 * an) ** 2; sh = N.shear[e[first, 0]]; give = sk ** 2 / sh; give[N.pc[e[first, 0]] != N.pc[e[first, 1]]] = 0
        ij, LL, gv, kd = [of[e[first]]], [Lm * tight], [give], [np.zeros(len(first), int)]
        # long threads: cloth does not stretch over a hand's breadth either (one pass of small steps would let a long skirt sag like rubber)
        for D_ in (6 * N.h, 24 * N.h):
            for ax in (0, 1):
                for i, p in enumerate(N.set.pieces):
                    a, b = N.start[i], N.start[i + 1]; q = N.U[a:b]; t = cKDTree(q); gr = np.radians(p.o.get('grain', 0.)); r = q + D_ * (np.eye(2)[ax] @ [[np.cos(gr), np.sin(gr)], [-np.sin(gr), np.cos(gr)]] if gr else np.eye(2)[ax]); dd, j = t.query(r); w = np.where(dd < N.h * .8)[0]; j = j[w]
                    if not len(w): continue
                    R = np.concatenate([even(p.edges[k_], max(4, int(length(p.edges[k_]) / N.h)))[:-1] for k_ in p.edges]); ok = np.ones(len(w), bool)
                    for f in (.2, .4, .6, .8): ok &= inside(R, q[w] * (1 - f) + q[j] * f)
                    w, j = w[ok], j[ok]; dv = np.linalg.norm(q[w] - q[j], axis=1) * .01; ij.append(of[np.stack([w + a, j + a], 1)]); LL.append(dv * tight * 1.002); gv.append(np.zeros(len(w))); kd.append(np.ones(len(w), int))
        for a, b, d in N.tied: ij.append(of[np.stack([a, b], 1)]); LL.append(np.full(len(a), d * .01)); gv.append(np.zeros(len(a))); kd.append(np.ones(len(a), int))
        if N.laced: l_ = np.array(N.laced); ij.append(of[l_[:, :2].astype(int)]); LL.append(l_[:, 2] * .01); gv.append(np.zeros(len(l_))); kd.append(np.ones(len(l_), int))
        ij, LL, gv, kd = np.concatenate(ij), np.concatenate(LL), np.concatenate(gv), np.concatenate(kd); ok = ij[:, 0] != ij[:, 1]; C('cl_threads', s.h, int(ok.sum()), i4(ij[ok]), f8(LL[ok]), f8(gv[ok]), i4(kd[ok]))
        two = first[m == 2]; a, b = two, two + 1; A = N.tarea[good]; tid = np.concatenate([np.arange(len(TT))] * 3)[o]; q = np.stack([ew[o][a][:, 0], ew[o][a][:, 1], of[c[a]], of[c[b]]], 1); stiff = np.minimum(N.bend[e[a, 0]], 9e-3); hem = np.array([p.cloth.hem for p in N.set.pieces])[N.pc]; nearrim = N.rim[e[a, 0]] < hem[e[a, 0]]; stiff = stiff * np.where(nearrim, 2.6, 1.)
        across = N.pc[e[a, 0]] != N.pc[e[b, 0]]; across |= (np.sort(e[a], 1) != np.sort(e[b], 1)).any(1); stiff = stiff * np.where(across, 2., 1.); kb = 1.6 * stiff * Lm[m == 2] ** 2 / (A[tid[a]] + A[tid[b]]); s.folds = q; s.foldk = kb; ok = (q[:, 2] != q[:, 3]); s.folds, s.foldk = q[ok], kb[ok]
        C('cl_folds', s.h, len(s.folds), i4(s.folds), np.zeros(len(s.folds)), f8(s.foldk))
        nb = [[] for _ in range(n)]
        for i, j in k[first]: nb[i].append(j); nb[j].append(i)
        at = np.r_[0, np.cumsum([len(q) for q in nb])]; C('cl_around', s.h, i4(at), i4([j for q in nb for j in sorted(q)] or [0]), int(at[-1]))
        if not welded:
            a = np.concatenate([p[0] for p in N.pairs] or [np.zeros(0, int)]); b = np.concatenate([p[1] for p in N.pairs] or [np.zeros(0, int)]); C('cl_seams', s.h, len(a), i4(np.stack([a, b], 1)), f8(np.linalg.norm(x[a] - x[b], axis=1)))
    def x(s): o = np.zeros((s.n, 3)); C('cl_get', s.h, o); return o
    def hold(s, P, T):
        """S.hold: what is tied fast goes with the skin under it"""
        i, t, w, d = s.held; q = T[t]; p = np.einsum('ij,ijk->ik', w, P[q]); m = np.cross(P[q[:, 1]] - P[q[:, 0]], P[q[:, 2]] - P[q[:, 0]]); m /= np.linalg.norm(m, axis=1, keepdims=True).clip(1e-12); X = s.x(); n = np.bincount(s.hof, minlength=s.n); k = n > 0; X[k] = np.stack([np.bincount(s.hof, (p + m * d[:, None])[:, j], s.n) for j in range(3)], 1)[k] / n[k, None]; C('cl_set', s.h, X, 0)
    def X(s): return s.x()[s.of]
    def rest(s): r = np.zeros(len(s.folds)); C('cl_rest', s.h, r); return r
    def set_rest(s, r): C('cl_folds', s.h, len(s.folds), i4(s.folds), f8(r), f8(s.foldk))
    def free(s):
        if s.h: C('cl_free', s.h); s.h = None


# ------------------------------------------------------------------------------------------------ where the pieces stand before they are sewn
def ring(pts, n=96, start=None, frame=None):
    """the tight tape round a cut through the body as n even steps, from the front (or `start`) towards the wearer's left"""
    from scipy.spatial import ConvexHull
    c, u, v = frame; q = np.stack([(pts - c) @ u, (pts - c) @ v], 1); h = q[ConvexHull(q).vertices]; m = h.mean(0) * 0 + (h.max(0) + h.min(0)) / 2; an = np.arctan2(h[:, 0] - m[0], h[:, 1] - m[1]); h = h[np.argsort(an)]; an = np.sort(an); an3, h3 = np.r_[an - 2 * np.pi, an, an + 2 * np.pi], np.concatenate([h, h, h])
    f = np.linspace(-np.pi, np.pi, 721); q = np.stack([np.interp(f, an3, h3[:, k]) for k in (0, 1)], 1); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; z = d[360]; t = (np.linspace(0, 1, n, endpoint=False) * d[-1] + z) % d[-1]; return m, np.stack([np.interp(t, d, q[:, k]) for k in (0, 1)], 1), d[-1]


class Stand:
    """the tapes round every part of the body in the sewing pose"""
    def __init__(s, B, pose=SEW):
        s.B = B; s.P = P = B.put(pose); M = B.mats(pose); O = np.einsum('jab,jb->ja', M[:, :, :3], B.O) + M[:, :, 3]; s.tab = {}; up = np.array([0, 1., 0])
        def table(k, keep, o, Y, e0, ys):
            Y = Y / np.linalg.norm(Y); e0 = e0 - Y * (e0 @ Y); e0 /= np.linalg.norm(e0); e1 = np.cross(Y, e0); R = []
            for y in ys:
                q = B.slice(P, keep, o + Y * y, Y); c = o + Y * y; q = q[np.linalg.norm(q - c, axis=1) < .45]; R.append(ring(q, frame=(c, e1, e0)) if len(q) > 8 else None)
            for i in range(len(R)):
                if R[i] is None: j = min((j for j in range(len(R)) if R[j]), key=lambda j: abs(j - i)); R[i] = R[j]
            s.tab[k] = (o, Y, e0, e1, np.array(ys) * 100, R)
        table('torso', B.torso, np.zeros(3), up, np.array([0, 0, 1.]), np.arange(.02, B.armpit_y / 100 + .02, .015)); table('neck', B.torso, O[13], O[2] - O[13], np.array([0, 0, 1.]), np.arange(0, .13, .01)); table('head', np.ones(len(P), bool), np.zeros(3), up, np.array([0, 0, 1.]), np.arange(O[2, 1], P[:, 1].max() - .004, .01))
        for q, sg in (('L', 1), ('R', -1)):
            a, b = BD.ARM[q][0], BD.ARM[q][3]; table('arm' + q, B.armed[q], O[a], O[a] - O[b], np.array([sg, .4, 0]), -np.arange(.06, B.arm / 100 - .005, .015)[::-1]); a, b = BD.LEG[q][0], BD.LEG[q][2]; table('leg' + q, B.legged[q], O[b] - np.array([0, O[b][1], 0]) * 0, O[a] - O[b], np.array([sg, 0, 0]), np.arange(-.03, (B.crotch_y - B.ankle_y) / 100 - .02, .015))
    def spot(s, k, y, t, girth, gap):
        """on the tape of part k at height y (cm), a share t of the way round, the tape let out to `girth` cm (at least the body plus gap)"""
        o, Y, e0, e1, ys, R = s.tab[k]; i = np.interp(y, ys, np.arange(len(ys))); a = np.clip(np.floor(i).astype(int), 0, len(ys) - 1); b = np.minimum(a + 1, len(ys) - 1); f = i - a; out = 0
        for j, w in ((a, 1 - f), (b, f)):
            m = np.array([R[q][0] for q in j]); g = np.array([R[q][2] for q in j]) * 100; tt = (t % 1) * 96; c = np.floor(tt).astype(int); u = (tt - c)[:, None]; r = np.array([R[q][1][z % 96] for q, z in zip(j, c)]) * (1 - u) + np.array([R[q][1][(z + 1) % 96] for q, z in zip(j, c)]) * u; r = r - m; r = r * (np.maximum(girth, g + 2 * np.pi * gap) / g)[:, None] + m; out = out + r * w[:, None]
        return o + Y * (np.asarray(y) * .01)[:, None] + e1 * out[:, :1] + e0 * out[:, 1:]


def skirted(W, U, p, B, tot):
    """a long wide skirt stands in upright folds before it is sewn: the ring of a body's waist, only bigger, is flat from front to back, and cloth laid flat stays flat. p.o['folds'] = how many; 0: what hangs in
    front of such a skirt (an apron), smooth, outside its folds: then p.o['skirt'] = the skirt's girth at a height, cm. p.o['outer'] = the same girth, for a skirt worn under another: it stands in the
    outer one's folds, p.o['inner'] cm inside them (two skirts folded each in its own way start out through one another, and end in a roll about the hips)"""
    tb = W.tab['torso']; wy = B.waist_y; hy = B.hip_y; n = p.o['folds']; th = np.linspace(0, 2 * np.pi, 721); X = np.zeros((len(U), 3)); lv = np.linspace(U[:, 1].min() - .1, max(U[:, 1].max(), wy) + .1, 40); out = []; amp0 = (1 + .30 * np.sin(3 * th + 2.1)) * (1 - .38 * np.cos(th)); wave = np.cos(max(n, 11) * th + .9 * np.sin(2 * th + 1) + .6 * np.sin(3 * th))
    stand = B.put(SEW)[~np.isin(np.arange(len(B.put(SEW))), np.where(B.put(SEW)[:, 1] * 100 > wy)[0])] if 'inner' in p.o else None
    def feet(y, m):      # how far out the legs stand, as they stand while it is sewn: the tables of the body end above the knee, and a skirt laid out narrower than the calves began with a leg outside it
        q = stand[np.abs(stand[:, 1] * 100 - y) < 3.5][:, [0, 2]]
        if len(q) < 8 or y > B.crotch_y: return np.zeros(len(th))      # above the crotch the hands hang in the same slice
        c = np.array([m[0], m[1] * (1 - .6 * np.clip((hy - y) / hy, 0, 1))]); h = q[ConvexHull(q).vertices]; h = np.concatenate([h + (np.roll(h, -1, 0) - h) * t for t in np.linspace(0, 1, 60)[:-1]]) - c; g = np.arctan2(h[:, 0], h[:, 1]); o = np.argsort(g); return np.interp(th, np.r_[g[o] - 2 * np.pi, g[o], g[o] + 2 * np.pi, g[o] + 4 * np.pi], np.tile(np.hypot(*h[o].T), 4))
    for y in lv:
        j = int(np.abs(tb[4] - max(y, hy - 6)).argmin()); f = np.clip((hy - y) / hy, 0, 1)
        def tape(j): m, R, _ = tb[5][j]; ang = np.arctan2(R[:, 0] - m[0], R[:, 1] - m[1]); o = np.argsort(ang); rad = np.hypot(*(R - m).T) + .022; return m, np.interp(th, np.r_[ang[o] - 2 * np.pi, ang[o], ang[o] + 2 * np.pi, ang[o] + 4 * np.pi], np.tile(rad[o], 4))
        m, body = tape(j); legs = tape(int(np.abs(tb[4] - y).argmin()))[1]
        rnd = 1 / np.hypot(np.sin(th) / .305, np.cos(th) / .275); base = body * (1 - f ** .8) + rnd * f ** .8; base = np.maximum(base, legs); want = (p.o['outer'](y) if 'outer' in p.o else tot(y) if n else p.o['skirt'](y)) * .01; line = lambda a: np.stack([np.sin(th), np.cos(th)], 1) * np.maximum(base * (1 + a * amp0 * wave) - p.o.get('inner', 0.) * .01, feet(y, m) + (.013 if 'outer' in p.o else .030) if 'inner' in p.o else 0.)[:, None]; ln = lambda q: np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; lo, hi = 0., .32
        for _ in range(24): a = (lo + hi) / 2; lo, hi = (a, hi) if ln(line(a))[-1] < want else (lo, a)
        q = line(a) * max(1., want / ln(line(a))[-1]) if n else np.stack([np.sin(th), np.cos(th)], 1) * (base * (1 + a * amp0) + .040)[:, None]; d = ln(q); out.append((q + [m[0], m[1] * (1 - .6 * f)], d))
    i = np.clip(np.searchsorted(lv, U[:, 1]) - 1, 0, len(lv) - 2); u = (U[:, 1] - lv[i]) / (lv[1] - lv[0])
    k_ = np.clip((U[:, 1] - wy + 4) / 12, 0, 1); turn = p.at + (p.o.get('low', p.at) - p.at) * (1 - k_ * k_ * (3 - 2 * k_))      # low: where it stands in the skirt, when that is not where it stands in the bodice
    for k in range(len(lv)):
        for at, w in ((i == k, 1 - u), (i + 1 == k, u)):
            if at.any(): q, d = out[k]; t = ((U[at, 0] / (tot(lv[k]) if n else d[-1] * 100) * .985 + turn[at] / 360) % 1) * d[-1]; X[at] += np.stack([np.interp(t, d, q[:, 0]), np.zeros(at.sum()), np.interp(t, d, q[:, 1])], 1) * w[at, None]
    X[:, 1] = U[:, 1] * .01; return X


def place(N):
    """where every point stands before sewing"""
    st, B = N.set, N.set.B; W = Stand(B); X = np.zeros((N.n, 3)); groups = {}
    for i, p in enumerate(st.pieces): groups.setdefault((p.on if p.on[:3] != 'leg' else 'leg', p.part, p.layer), []).append(i)
    grid = np.linspace(-80, 220, 301); under = {}                                        # how far out what is already on stands (cm round, by height): the next layer starts outside it
    lift = lambda k, y, g: np.maximum(g, np.interp(y, grid, under[k]) + 6.28 * .9) if k in under else g
    def worn(new):
        for k, y, g in new: t = np.zeros(301); j = np.clip(np.round(y - grid[0]).astype(int), 1, 299); [np.maximum.at(t, j + d, g) for d in (-1, 0, 1)]; under[k] = np.maximum(under.get(k, 0), t)
    for (on, part, layer), ids in sorted(groups.items(), key=lambda q: q[0][2]):
        new = []
        for i in ids:
            p = st.pieces[i]; a, b = N.start[i], N.start[i + 1]; U = N.U[a:b]; k = p.on; mates = [st.pieces[j] for j in ids if st.pieces[j].on == k]; gap = p.o.get('gap', .9 + .8 * layer)
            if 'where' in p.o: X[a:b] = p.o['where'](W, U, p) ; continue
            if 'push' in p.o: lo, hi, d = p.o['push']; U = U.copy(); U[:, 1] = np.where(U[:, 1] < hi, hi - (hi - U[:, 1]) * (hi - lo) / (hi - lo + d), U[:, 1])      # pushed up as it is put on: `d` cm too much length stand in rings between the heights lo and hi
            if k == 'torso': top, bot = B.armpit_y, 3.
            elif k[:3] == 'arm': top, bot = -7., -B.arm + 1
            elif k[:3] == 'leg': top, bot = 999, 999
            else: top, bot = W.tab[k][4][[-1, 0]]
            # open: cm of the way round that a garment leaves uncovered beside a piece (the breast of an open coat); 'middle': as much as there is between the piece and the middle at every height
            ys = np.linspace(U[:, 1].min(), U[:, 1].max(), 60)[1:-1]; tot = lambda y: sum((lambda w: 0 if not w else max(abs(w[0]), abs(w[1])) if m.o.get('open') == 'middle' else w[1] - w[0] + m.o.get('open', 0.))(m.width(y)) for m in mates); y1 = np.clip(ys, bot, max(bot, min(top, U[:, 1].max() - .1))); tw = np.array([tot(y) for y in y1])
            girth = np.interp(U[:, 1], ys, tw); y = U[:, 1]
            if k[:3] == 'leg':                                                      # below the crotch round the leg, above it round half of the hips
                sg = 1 if k == 'legL' else -1; cr = B.crotch_y; an = W.tab[k]; ly = y - B.ankle_y; gl = lift(k, ly, np.maximum(girth, np.interp(ly, an[4], [r[2] * 100 for r in an[5]]) + 6.28 * gap)); new.append((k, ly, gl)); low = W.spot(k, np.clip(ly, an[4][0], an[4][-1]), U[:, 0] / gl + p.at / 360, gl, gap); low += an[1] * ((ly - np.clip(ly, an[4][0], an[4][-1])) * .01)[:, None]
                ht = W.tab['torso']; hg = lift('torso', y, np.interp(y, ht[4], [r[2] * 100 for r in ht[5]]) + 6.28 * gap); hi = y > cr - 4; new.append(('torso', y[hi], hg[hi])); high = W.spot('torso', y, sg * .25 + U[:, 0] / hg, hg, gap); f = step(cr - 4, cr + 7, y)[:, None]; X[a:b] = low * (1 - f) + high * f; continue
            low = U[:, 1] <= B.waist_y if 'folds' in p.o else None
            tb = W.tab[k]; g = np.maximum(girth, np.interp(np.clip(y, bot, top), tb[4], [r[2] * 100 for r in tb[5]]) + 6.28 * gap); g = lift(k, y, g); new.append((k, y, g)); yc = np.clip(y, bot, top); X[a:b] = W.spot(k, yc, U[:, 0] / g + p.at / 360, g, gap) + tb[1] * ((y - yc) * .01)[:, None]
            if low is not None: sk = [m for m in mates if 'folds' in m.o]; ends = max(min(q[1] for e in m.edges.values() for q in e) for m in sk) + .5; tk = lambda y: sum((lambda w: w[1] - w[0] if w else 0)(m.width(np.clip(y, ends, min(B.waist_y, U[:, 1].max()) - .3))) for m in sk); X[a:b][low] = skirted(W, U[low], p, B, tk)
        worn(new)
    return X


# ------------------------------------------------------------------------------------------------ putting it on and wearing it
class Dresser:
    def __init__(s, st, log=print): s.set, s.B, s.log, s.t0 = st, st.B, log, time.time(); s.pose = SEW
    def go(s, sim, to, frames, sub=12, g=9.8, damp=2.5, setf=0., yielda=.35, reach=.05, selfc=1, seam=None, vmax=2.5, hold=0, slip=1.):
        C('cl_slip', sim.h, float(slip))
        a = s.pose; B = s.B; belts = s.set.belts
        for f in range(frames):
            t = step(0, 1, (f + 1) / max(1, frames - hold)) if frames > hold else 1.; q = mix(a, to, float(t)) if to is not a else a; P = B.put(q); M = B.mats(q)
            if f == 0 and not getattr(sim, 'dressed', 0): C('cl_body', sim.h, len(P), f8(B.put(a)), len(B.T), i4(B.T)); sim.dressed = 1
            if belts and sim.of is not None and sim.press: s.belt(sim, M)
            if sim.held: sim.hold(P, B.T)
            sm = 1. if seam is None else float(seam(f / max(1, frames - 1))); C('cl_step', sim.h, f8(P), 1 / 60., int(sub), 0., float(-g), 0., float(damp), float(setf), float(yielda), float(reach), (1 + f % 2) if selfc else 0, sm, float(vmax))
        s.pose = to
    def belt(s, sim, M):
        x = sim.x(); p = np.zeros(sim.n)
        for b in s.set.belts:
            j = {'torso': 11, 'legL': 8, 'legR': 10, 'armL': 4, 'armR': 6, 'neck': 14, 'head': 2}[b['on']]; r = (x - M[j][:, 3]) @ M[j][:, :3]; y = r[:, 1] * 100 - b['tilt'] * r[:, 2] * 100; lim = 1 if b['on'] == 'torso' else 0; ok = abs(y - b['y']) < b['width'] / 2; ok &= (sim.lay >= b['layers'][0]) & (sim.lay <= b['layers'][1]) & np.isin(sim.reg, [REGION['torso'], 3, 4] if lim else [REGION[b['on']]])
            if b['over']: ok &= ~np.isin(sim.piece, [i for i, q in enumerate(s.set.pieces) if q.name in b['over']])
            if b['taut'] is not None:
                if 'ring' not in b: q = s.B.p[s.B.torso & (abs(s.B.p[:, 1] * 100 - b['y']) < 1.)][:, [0, 2]]; h = q[ConvexHull(q).vertices]; c = (h.min(0) + h.max(0)) / 2; h = np.concatenate([h + (np.roll(h, -1, 0) - h) * t for t in np.linspace(0, 1, 40)[:-1]]) - c; a = np.arctan2(h[:, 0], h[:, 1]); i = np.argsort(a); b['ring'] = c, a[i], np.hypot(*h[i].T)
                c, a, d = b['ring']; q = r[:, [0, 2]] - c; ok &= np.hypot(*q.T) > np.interp(np.arctan2(q[:, 0], q[:, 1]), a, d, period=2 * np.pi) + b['taut'] * .01
            p[ok] = np.maximum(p[ok], b['press'])
        C('cl_press', sim.h, f8(p))
    def come_to_rest(s, m, share=1., **o):
        """S.settle = (frames, layer): a long cloak swings for seconds before it hangs still. Only the clothes from that layer on go on moving meanwhile; what is under them is put back every few frames, or three skirts
        that rub on each other creep up over the hips in that time"""
        if not getattr(s.set, 'settle', None): return
        n, low = s.set.settle; X = m.x(); keep = m.lay < low; n = int(n * share)
        for i in range(0, n, 4): s.go(m, IDLE, 4, damp=3 if i < n * .7 else 7, **o); Y = m.x(); Y[keep] = X[keep]; C('cl_set', m.h, f8(Y), 0)
    def make(s, N, X, welded): m = Sim(N, X, welded, body=(s.B.put(s.pose), s.B.T) if welded and getattr(s.set, 'apart', None) else None); reg = np.zeros(m.n, int); reg[m.of[::-1]] = N.region[::-1]; m.reg = reg; m.piece = np.zeros(m.n, int); m.piece[m.of[::-1]] = N.pc[::-1]; m.press = welded; return m

    def afresh(s, m):
        """the same clothes given to the solver again: which folds lie doubled is looked up anew (S.apart)"""
        if not getattr(s.set, 'apart', None): return m
        N, X, r = m.N, m.X(), m.rest(); m.free(); m = s.make(N, X, True); m.set_rest(r); return m


def refine(A, X, N):
    """a coarser net's shape carried to a finer net of the same pieces"""
    out = np.zeros((N.n, 3))
    for i in range(len(N.set.pieces)):
        a, b = A.start[i], A.start[i + 1]; T = A.T[(A.T[:, 0] >= a) & (A.T[:, 0] < b)]; Q = np.c_[A.U, np.zeros(A.n)]; c, d = N.start[i], N.start[i + 1]; t, w, _ = nearest(np.c_[N.U[c:d], np.zeros(d - c)], Q, T, 5.); out[c:d] = np.einsum('ij,ijk->ik', w, X[T[t]])
    return out


def smooth(N, X, of, k=2):
    e = np.concatenate([N.T[:, [0, 1]], N.T[:, [1, 2]], N.T[:, [2, 0]]]); e = of[e]; e = np.concatenate([e, e[:, ::-1]]); n = of.max() + 1; c = np.bincount(of); x = np.stack([np.bincount(of, X[:, j], n) / c for j in range(3)], 1); m = np.bincount(e[:, 0], minlength=n)
    for _ in range(k): x = .5 * x + .5 * np.stack([np.bincount(e[:, 0], x[e[:, 1], j], n) / m for j in range(3)], 1)
    return x[of]


def tuck(N, X, of, gap=.0010, reach=.035, log=print):          # S.under_rim: how near the edge of the upper cloth (cm) the lower one is still pressed under
    """what is worn under lies under: where a fold of a lower garment has come through the one above it (the cloth of the simulation is a net, and a net has holes), it is laid
    back just beneath. Never at an open edge, where what is under may look out, and an arm's cloth only under a sleeve, a body's only under a body"""
    m = of.max() + 1; first = np.zeros(m, int); first[of[::-1]] = np.arange(len(of))[::-1]; P = np.stack([np.bincount(of, X[:, j], m) for j in range(3)], 1) / np.bincount(of)[:, None]; T = of[N.T]; lay, reg = N.layer[first], np.where(N.region[first] >= 3, 0, N.region[first]); rim = np.full(m, 99.); np.minimum.at(rim, of, N.rim)
    B = N.set.B; BP = B.put(IDLE); bt, bw, _ = nearest(P, BP, B.T, .3); away = P - np.einsum('ij,ijk->ik', bw, BP[B.T[np.maximum(bt, 0)]]); e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); ring = np.bincount(e[:, 0], minlength=m); moved = np.zeros(m)
    for _ in range(4):
        for l in sorted(set(lay))[::-1]:
            for u in [q for q in sorted(set(lay)) if q > l]:
                for g in sorted(set(reg[lay == l])):
                    me = np.where((lay == l) & (reg == g))[0]; tu = T[(lay[T[:, 0]] == u) & (reg[T[:, 0]] == g)]
                    if not len(tu): continue
                    n = normals(P, tu, m); on = np.unique(tu); n *= 1. if (n[on] * away[on]).sum() > 0 else -1.; t, w, _ = nearest(P[me], P, tu, reach); k = t >= 0; q = tu[np.maximum(t, 0)]; c = np.einsum('ij,ijk->ik', w, P[q]); v = np.einsum('ij,ijk->ik', w, n[q]); v /= np.linalg.norm(v, axis=1, keepdims=True).clip(1e-9); s = ((P[me] - c) * v).sum(1); k &= (w * rim[q]).sum(1) > getattr(N.set, 'under_rim', .9); far = np.where(k, np.clip(s + gap, 0, None), 0); P[me] -= v * far[:, None]; moved[me] = np.maximum(moved[me], far)
        k = moved > 0; avg = np.stack([np.bincount(e[:, 0], P[e[:, 1], j], m) for j in range(3)], 1) / ring[:, None].clip(1); P[k] = .6 * P[k] + .4 * avg[k]
    log(f'  tucked in: {int((moved > 1e-4).sum())} points, the furthest {moved.max() * 1000:.0f} mm'); return P[of]


def rims(T, X, of, k=12):
    """the last row of a net trembles; a hem, a neck and an armhole that were folded over and stitched down run in one line. Evened out along the edge only (and back out again, so nothing shrinks)"""
    m = of.max() + 1; c = np.bincount(of); P = np.stack([np.bincount(of, X[:, j], m) for j in range(3)], 1) / c[:, None]; t = of[T]; e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); e, n = np.unique(e, axis=0, return_counts=True); e = e[n == 1]; e = np.concatenate([e, e[:, ::-1]]); two = np.bincount(e[:, 0], minlength=m) == 2; e = e[two[e[:, 0]]]
    for i in range(2 * k): P[two] += (.5 if i % 2 == 0 else -.52) * (np.stack([np.bincount(e[:, 0], P[e[:, 1], j], m) for j in range(3)], 1) / 2 - P)[two]
    return P[of]


def laps(T, X, of, skirt, top, log=print):
    """a pleat that has fallen over lies in three layers, and as she runs they pass through each other. Below the hip the folds of a long skirt stand open: the turned-under strip is drawn out between its neighbours. `skirt`: which points; `top`: the height it is left alone above"""
    m = of.max() + 1; c = np.bincount(of); P = np.stack([np.bincount(of, X[:, j], m) for j in range(3)], 1) / c[:, None]; t = of[T[skirt[T].all(1)]]; e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.unique(np.concatenate([e, e[:, ::-1]]), axis=0); deg = np.bincount(e[:, 0], minlength=m).clip(1); near_ = lambda v: np.bincount(e[:, 0], v[e[:, 1]], m) / deg
    first = None
    for i in range(400):
        n = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); C = P[t].mean(1); d = n[:, 0] * C[:, 0] + n[:, 2] * C[:, 2]; bad = (d * np.sign(d.sum()) < 0) & (C[:, 1] < top); first = first or int(bad.sum())
        if bad.sum() < 4: break
        f = np.zeros(m); f[t[bad]] = 1.
        for _ in range(4): f = np.maximum(f, near_(f))
        f = np.minimum(f * 2.5, 1.) * np.clip((top + .04 - P[:, 1]) / .06, 0, 1)
        for a in (0, 2): P[:, a] += .6 * f * (near_(P[:, a]) - P[:, a])      # sideways only: the hem keeps its height
    log('  pleats opened:', first, 'triangles turned under,', int(bad.sum()), 'left after', i, 'rounds'); return P[of]


def armpits(B, st, T, X, of, pc, off=.014, log=print):
    """while the arms come down a sleeveless bodice is caught between arm and side, and its armhole stays stuck to the arm: laid back against her side, `off` metres from the skin"""
    m = of.max() + 1; c = np.bincount(of); P = np.stack([np.bincount(of, X[:, j], m) for j in range(3)], 1) / c[:, None]; mine = np.zeros(m, bool); mine[of[np.isin(pc, [i for i, p in enumerate(st.pieces) if p.layer == 2 and p.on == 'torso'])]] = True; a = B.armpit_y * .01
    BP = B.put(IDLE); side = np.abs(BP[B.torso & (np.abs(BP[:, 1] - a + .08) < .02)][:, 0]).max(); t = of[T]; e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=m).clip(1); near_ = lambda v: np.stack([np.bincount(e[:, 0], v[e[:, 1], j], m) for j in range(3)], 1) / deg[:, None]
    st_ = lambda q, u, v: np.clip((q - u) / (v - u), 0, 1); BT = B.T[(B.torso & (B.w[:, [4, 6, 18, 19, 20, 21]].sum(1) < .02))[B.T].all(1)]; old = P.copy()
    for _ in range(3):
        k = np.where(mine & (P[:, 1] < a + .05) & (P[:, 1] > a - .22) & (np.abs(P[:, 0]) > side * .72))[0]; i, w, d = nearest(P[k], BP, BT, .2); s = np.einsum('ij,ijk->ik', w, BP[BT[np.maximum(i, 0)]]); v = s - P[k]; v /= np.linalg.norm(v, axis=1, keepdims=True).clip(1e-9); y = P[k][:, 1]; f = st_(y, a - .22, a - .15) * (1 - st_(y, a + .0, a + .05)) * st_(np.abs(P[k][:, 0]), side * .72, side * .9) * (i >= 0)
        D = np.zeros((m, 3)); D[k] = v * (np.clip(d - off, 0, .12) * f)[:, None]
        for _ in range(6): D = np.where(mine[:, None], .5 * D + .5 * near_(D), 0)
        P = P + D
    far = np.linalg.norm(P - old, axis=1); log(f'  armholes laid back: {int((far > .002).sum())} points, the furthest {far.max() * 1000:.0f} mm'); return P[of]


def hug(N, X, of, part, low, high, off=.0035, log=print):
    """S.hug = (part, low, high, off): between these heights (metres, standing) cloth that was cut to the limb lies on it. A roll that the solver leaves at a seam, more than `off` metres from the skin, is laid flat and evened out"""
    B = N.set.B; BP = B.put(IDLE); m = of.max() + 1; c = np.bincount(of); P = np.stack([np.bincount(of, X[:, j], m) for j in range(3)], 1) / c[:, None]; mine = np.zeros(m, bool); mine[of[np.isin(N.pc, [i for i, p in enumerate(N.set.pieces) if p.part == part])]] = True
    T = of[N.T]; e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=m).clip(1); near = lambda a: np.bincount(e[:, 0], a[e[:, 1]], m) / deg; full = lambda y: np.clip((y - low) / .02, 0, 1) * np.clip((high - y) / .02, 0, 1)
    t, w, d = nearest(P, BP, B.T, .1); roll = mine & (t >= 0) & (d > off); w_ = roll * full(P[:, 1])
    for _ in range(4): w_ = np.maximum(w_, near(w_) * mine)          # the roll and a finger's breadth round it
    old = P.copy()
    for _ in range(40):
        P = P + (np.stack([near(P[:, j]) for j in range(3)], 1) - P) * (.5 * w_)[:, None]; k = np.where(w_ > .01)[0]; t, w, d = nearest(P[k], BP, B.T, .1); q = B.T[np.maximum(t, 0)]; s = np.einsum('ij,ijk->ik', w, BP[q]); v = P[k] - s; v *= np.sign(d)[:, None]; v /= np.linalg.norm(v, axis=1, keepdims=True).clip(1e-9); P[k] = P[k] * (1 - w_[k, None]) + w_[k, None] * (s + v * np.clip(d, .0014, off)[:, None])
    log(f'  laid flat: {int(roll.sum())} points of {part}, the furthest {np.linalg.norm(P - old, axis=1).max() * 1000:.0f} mm'); return P[of]


def lie(N, X, of, name, low, soft, log=print):
    """S.lie = (piece name begins with, low, soft), metres: a frill whose seam stands off like an ear comes in to the skin: nearer than `low` it stays as it is, and nothing stands further off than low + soft"""
    B = N.set.B; m = of.max() + 1; c = np.bincount(of); P = np.stack([np.bincount(of, X[:, j], m) for j in range(3)], 1) / c[:, None]; k = np.zeros(m, bool); k[of[np.isin(N.pc, [i for i, p in enumerate(N.set.pieces) if p.name.startswith(name)])]] = True; k = np.where(k)[0]
    BP = B.put(IDLE); t, w, d = nearest(P[k], BP, B.T, .2); s = np.einsum('ij,ijk->ik', w, BP[B.T[np.maximum(t, 0)]]); v = P[k] - s; r = np.linalg.norm(v, axis=1); far = (t >= 0) & (d > low); r1 = low + soft * np.tanh((r - low) / soft); P[k[far]] = (s + v * (r1 / r.clip(1e-9))[:, None])[far]; log(f'  brought in to the skin: {int(far.sum())} points of {name}, the furthest stood off {r[far].max() * 1000 if far.any() else 0:.0f} mm'); return P[of]


def ribs(N, X, of, low, high, gap, soft, log=print):
    """S.ribs = (low, high, gap, soft), cm, cm, metres, metres: a sleeveless garment of stiff hide stands off the ribs below the arm, and as soon as the arm hangs its armhole flares over it like a wing. Between these heights its sides come in to the ribs: nearer than `gap` stays, nothing stands further off than gap + soft"""
    B = N.set.B; m = of.max() + 1; c = np.bincount(of); P = np.stack([np.bincount(of, X[:, j], m) for j in range(3)], 1) / c[:, None]; BP = B.put(IDLE); arm = B.w26[:, [3, 4, 5, 6, 18, 19, 20, 21]].sum(1); T = B.T[(arm[B.T] < .30).all(1)]; st_ = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    reg = np.zeros(m, int); reg[of] = N.region; y = P[:, 1] * 100; f = (reg == 0) * st_(low - 6, low + 6, y) * st_(high + 4, high - 2, y); k = np.where(f > 0)[0]; t, w, d = nearest(P[k], BP, T, .2); s = np.einsum('ij,ijk->ik', w, BP[T[np.maximum(t, 0)]]); v = P[k] - s; r = np.linalg.norm(v, axis=1); f = f[k] * st_(.45, .85, np.abs(v[:, 0]) / r.clip(1e-9)) * st_(.085, .115, np.abs(P[k][:, 0])); far = (t >= 0) & (d > gap)
    r1 = gap + soft * np.tanh((r - gap) / soft); g = np.zeros(m); g[k[far]] = f[far]; old = P.copy(); P[k[far]] += ((s + v * (r1 / r.clip(1e-9))[:, None] - P[k]) * f[:, None])[far]; ease(N, P, of, np.minimum(1, g * 2) * .5, 6); log(f'  in to the ribs: {int(far.sum())} points, by at most {np.linalg.norm(P - old, axis=1).max() * 1000:.0f} mm'); return P[of]


def dip(N, X, of, piece, depth, wide, reach=11., log=print, bow=None):
    """S.dip = (piece, depth, half width, reach), cm: a neckline cut that much deeper in the middle, on the cloth as it came to rest: near the edge every point takes the place of the one below it, so all of them stay on the same surface and the seams to the sides stay where they are"""
    from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator; i = [p.name for p in N.set.pieces].index(piece); k = np.flatnonzero(N.pc == i); U = N.U[k]; x, y = U.T; g = np.clip(1 - (x / wide) ** 2, 0, 1) ** 1.5; near = np.abs(x) < wide + .6
    bx = np.arange(-wide, wide + .1, .7); top = np.array([y[near & (np.abs(x - b) < .8)].max() for b in bx]); edge = np.interp(x, bx, top)
    if bow is not None:   # bow: what hangs as a V becomes a round neck: at the sides as high as it is, in the middle `depth` lower, a half ellipse between them (bow = how full, 2 = an ellipse), measured on the body and not on the pattern
        q = np.array([k[near & (np.abs(x - b) < .8)][np.argmax(y[near & (np.abs(x - b) < .8)])] for b in bx]); h = X[q, 1] * 100; h = np.convolve(np.pad(h, 2, 'edge'), np.ones(5) / 5, 'valid'); low = h[len(h) // 2] - depth; end = .5 * (h[0] + h[-1]); goal = low + (end - low) * (1 - (1 - np.abs(bx / wide).clip(0, 1) ** bow) ** (1 / bow)); g = np.interp(x, bx, (h - goal).clip(0)) / depth; log('  hangs', h.round(1).tolist(), 'to', goal.round(1).tolist())
    t = np.clip((y - edge + reach) / reach, 0, 1); d = depth * g * t * t * (3 - 2 * t); m = d > 1e-4; V = U[m] - np.stack([0 * d[m], d[m]], 1)
    f = LinearNDInterpolator(U, X[k]); Y = f(V); bad = ~np.isfinite(Y[:, 0]); Y[bad] = NearestNDInterpolator(U, X[k])(V[bad]); out = X.copy(); out[k[m]] = Y; c = np.bincount(of); log(f'  neckline {depth} cm deeper: {int(m.sum())} points'); return np.stack([np.bincount(of, out[:, j]) / c for j in range(3)], 1)[of]


def ease(N, P, of, f, rounds):
    """each welded point moved toward the middle of its neighbours, f = how much (0..1), and kept off the skin (in place)"""
    m = len(P); T = of[N.T]; e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=m).clip(1); near = lambda a: np.stack([np.bincount(e[:, 0], a[e[:, 1], j], m) for j in range(3)], 1) / deg[:, None]; BP = N.set.B.put(IDLE); k = np.where(f > 0)[0]
    for _ in range(rounds): P += (near(P) - P) * (.6 * f)[:, None]
    t, w, d = nearest(P[k], BP, N.set.B.T, .1); n = normals(BP, N.set.B.T); q = N.set.B.T[np.maximum(t, 0)]; P[k] += unit3(np.einsum('ij,ijk->ik', w, n[q])) * np.clip(.0022 - np.where(t >= 0, d, 1), 0, .02)[:, None]; return k


def calm(N, X, of, pick, reach, rounds, log=print):
    """S.calm = [([(piece, edge) ...], reach in cm on the pattern, rounds), ...]: cloth gathered closer than the net can fold is a crumpled heap of net along its seam. It is evened out there, most at the seam and not at all beyond `reach`, and kept off the skin"""
    m = of.max() + 1; c = np.bincount(of); mean_ = lambda a: np.stack([np.bincount(of, a[:, j], m) for j in range(3)], 1) / c[:, None]; P = mean_(X); f = np.zeros(m); names = {id(p): i for i, p in enumerate(N.set.pieces)}
    for p, e in pick: k = N.pc == names[id(p)]; d = cKDTree(even(p.edges[e], 400)).query(N.U[k])[0]; np.maximum.at(f, of[k], np.clip(1.25 * (1 - d / reach), 0, 1))
    old = P.copy(); held = np.zeros(m, bool)
    for p, off, ed in N.set.holds: k = N.pc == names[id(p)]; held[of[k]] = True
    f[held] = 0; k = ease(N, P, of, f, rounds)
    log(f'  evened out along {len(pick)} gathered seams: {len(k)} points, the furthest {np.linalg.norm(P - old, axis=1).max() * 1000:.0f} mm'); return X + (P - mean_(X))[of]


unit3 = lambda a: a / np.linalg.norm(a, axis=1, keepdims=True).clip(1e-9)


def around(u, p, n=160, wide=1.2):
    """points p that stand at u (0..1) round a ring: the ring as a smooth closed line, read at any u"""
    g = np.arange(n) / n; d = np.abs(u[None] - g[:, None]); d = np.minimum(d, 1 - d); w = np.exp(-(d * n / wide) ** 2) + 1e-9 / (d + 1e-3) ** 2; q = (w @ p) / w.sum(1, keepdims=True); q = np.concatenate([q, q[:1]]); return lambda a: np.stack([np.interp(a % 1, np.arange(n + 1) / n, q[:, k]) for k in range(p.shape[1])], 1)


def ruffle(N, X, of, pieces, high, long, seed=5, log=print):
    """S.ruffle = (pieces, metres, cm): the frill above a drawstring is laid by rule, not by the net, which leaves broken corners there: it stands up from its seam as high as it was cut and its edge goes in and out and a little
    up and down in waves this long, none quite like the next. pieces: strips side by side round the body, the seam along their edge 'a-b'"""
    m = of.max() + 1; c = np.bincount(of); mean_ = lambda a: np.stack([np.bincount(of, a[:, j], m) for j in range(3)], 1) / c[:, None]; P = mean_(X); old = P.copy(); rng = np.random.default_rng(seed); names = {id(p): i for i, p in enumerate(N.set.pieces)}; at, up = np.full(m, np.nan), np.zeros(m); x0 = 0.; tall = 0.
    for p in pieces: k = np.where(N.pc == names[id(p)])[0]; u = N.U[k]; lo, hi = u.min(0), u.max(0); at[of[k]] = x0 + u[:, 0] - lo[0]; up[of[k]] = u[:, 1] - lo[1]; x0 += hi[0] - lo[0]; tall = hi[1] - lo[1]
    k = np.where(np.isfinite(at))[0]; u, h = at[k] / x0, up[k]; low = h < .12; seam = around(u[low], P[k][low]); BP = N.set.B.put(IDLE); nb = normals(BP, N.set.B.T); S = seam(u); t, w, d = nearest(S, BP, N.set.B.T, .1); out = unit3(np.einsum('ij,ijk->ik', w, nb[N.set.B.T[np.maximum(t, 0)]])); e = unit3(np.array([0, 1., 0]) - out * out[:, 1:2])
    n = int(round(x0 / long)); size = rng.uniform(.4, 1.15, n); size = np.r_[size, size[:1]]; ph = u * n + .22 * np.sin(6.2832 * u * 7) + .15 * np.sin(6.2832 * u * 17 + 1.); a = np.interp(ph % n, np.arange(n + 1), size); v = h / tall; g = high * a * v ** 1.3
    P[k] = S + e * (h * .0093 + g * .5 * np.sin(6.2832 * ph + 1.1))[:, None] + out * (.0004 + g * (1.05 + np.sin(6.2832 * ph)))[:, None]; P[k[low]] = old[k[low]]; log(f'  a frill of {n} waves: {len(k)} points'); return X + (P - old)[of]


def roll(N, X, of, legs, tall, seed=3, log=print):
    """S.roll = (pieces with the edge 'af-ab' gathered into a band, cm): the last hand's breadth above the band, where the net is a heap, is laid as one clean roll: straight out of the seam and up into the cloth as it hangs"""
    from scipy.interpolate import LinearNDInterpolator
    m = of.max() + 1; c = np.bincount(of); mean_ = lambda a: np.stack([np.bincount(of, a[:, j], m) for j in range(3)], 1) / c[:, None]; P = mean_(X); old = P.copy(); BP = N.set.B.put(IDLE); nb = normals(BP, N.set.B.T); names = {id(p): i for i, p in enumerate(N.set.pieces)}; far = 0.; soft = np.zeros(m)
    for q, p in enumerate(legs):
        k = np.where(N.pc == names[id(p)])[0]; u = N.U[k]; b0 = u[:, 1].min(); f = LinearNDInterpolator(u, P[of[k]]); g = (np.arange(160) + .5) / 160; line = lambda y: (lambda y: (lambda q: np.nan_to_num(f(np.c_[q[:, 0] + .15 + g * (q[:, 1] - q[:, 0] - .3), y])))(np.array([p.width(v) for v in y])))(np.broadcast_to(y, 160).astype(float))
        # where the cloth has sunk down on the band there is no room for a roll: there it reaches further up, to where the cloth hangs 3 cm above its seam
        fall = np.stack([line(b0 + tall + e)[:, 1] for e in range(11)]); foot = line(b0 + .1)[:, 1]; more = np.where((fall > foot + .030).any(0), (fall > foot + .030).argmax(0), 10).astype(float); more = np.max([np.roll(more, e) for e in range(-6, 7)], 0); w = np.exp(-.5 * (np.arange(-14, 15) / 6.) ** 2); more = np.convolve(np.r_[more[-14:], more, more[:14]], w / w.sum(), 'valid'); tg = tall + more
        s = u[:, 1] - b0; i = s < tall + 18; k, u, s = k[i], u[i], s[i]; wd = np.array([p.width(y + 1e-3) for y in u[:, 1]]); fx = ((u[:, 0] - wd[:, 0]) / (wd[:, 1] - wd[:, 0])).clip(0, 1); top_ = np.interp(fx, g, tg); z = np.clip(np.minimum((s - top_ + 3) / 2.5, (top_ + 7 - s) / 4.5), 0, 1); soft[of[k]] = z; i = s < top_; k, u, s, fx, top_ = k[i], u[i], s[i], fx[i], top_[i]; low = s < .1; A = around(fx[low], P[of[k]][low])(fx); B1, B2 = around(g, line(b0 + tg), wide=2.4)(fx), around(g, line(b0 + tg + 1.4), wide=2.4)(fx)
        t, w, d = nearest(A, BP, N.set.B.T, .1); out = unit3(np.einsum('ij,ijk->ik', w, nb[N.set.B.T[np.maximum(t, 0)]])); v = np.clip(s / top_, 0, 1)[:, None]; L = tall * .01; tA = unit3(out + np.array([0, .85, 0])) * min(L, .05)      # up and out: straight out, it hung over its own seam and looked torn there
        tB = unit3(B2 - B1) * L
        H = (2 * v ** 3 - 3 * v ** 2 + 1) * A + (v ** 3 - 2 * v ** 2 + v) * tA + (-2 * v ** 3 + 3 * v ** 2) * B1 + (v ** 3 - v ** 2) * tB; n = 17; H += out * (.0026 * (.65 + .35 * np.sin(6.2832 * fx * 3 + 2 * q)) * np.sin(6.2832 * (fx * n + .3 * np.sin(6.2832 * fx * 5 + q))) * np.sin(np.pi * v[:, 0]) ** 1.2)[:, None]
        top = line(b0 + tg); ex = np.stack([np.interp(fx, g, top[:, j]) for j in range(3)], 1); H += v ** 3 * (ex - B1)      # it meets the cloth above exactly where that hangs
        t, w, d = nearest(H, BP, N.set.B.T, .1); H += out * np.clip(.0032 - np.where(t >= 0, d, 1), 0, .02)[:, None]; H[low] = A[low]; far = max(far, np.linalg.norm(H - P[of[k]], axis=1).max()); P[of[k]] = H
    ease(N, P, of, soft, 12)
    log(f'  rolled over {len(legs)} bands, the furthest point went {far * 1000:.0f} mm; reaching {tall + 0:.1f} cm up, {tg.max():.1f} where the cloth had sunk'); return X + (P - old)[of]


def iron(N, X, of, pieces, turns=14, log=print):
    """S.iron = pieces: a net that is crumpled small ends up with single triangles turned over, which are seen as little dark tears. Only those, and the ring round them, are evened out until they look the way their neighbours do"""
    m = of.max() + 1; c = np.bincount(of); mean_ = lambda a: np.stack([np.bincount(of, a[:, j], m) for j in range(3)], 1) / c[:, None]; P = mean_(X); old = P.copy(); names = [i for i, p in enumerate(N.set.pieces) if p in pieces]; T = of[N.T]; mine = np.isin(N.pc[N.T[:, 0]], names); T = T[mine]; first = None
    held = np.zeros(m, bool)
    for p, off, ed in N.set.holds: held[of[N.pc == [i for i, q in enumerate(N.set.pieces) if q is p][0]]] = True
    ring = lambda a: np.stack([np.bincount(T.ravel(), np.repeat(a[T].mean(1)[:, j], 3), m) for j in range(3)], 1) / np.bincount(T.ravel(), minlength=m).clip(1)[:, None]
    for _ in range(turns):
        f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); f /= np.linalg.norm(f, axis=1, keepdims=True).clip(1e-12); v = np.stack([np.bincount(T.ravel(), np.repeat(f[:, j], 3), m) for j in range(3)], 1)
        for _ in range(3): v = ring(unit3(v))
        bad = (f * unit3(v)[T].mean(1)).sum(1) < .15; first = bad.sum() if first is None else first
        if not bad.any(): break
        h = np.zeros(m); h[T[bad]] = 1; h[T[(h[T] > 0).any(1)]] = np.maximum(h[T[(h[T] > 0).any(1)]], .6); h[held] = 0; ease(N, P, of, h, 3)
    log(f'  triangles turned over: {first}, now {bad.sum()}; the furthest point went {np.linalg.norm(P - old, axis=1).max() * 1000:.0f} mm'); return X + (P - old)[of]


def cone(N, X, of, front, back, top, full, keep=.22, waves=(5, .0035, .8), ease=1., **for_pack):
    """S.cone = dict(front='front', back='back', top=cm, full=cm, ...): a skirt of thick hide does not fall into folds, it stands off the body as a cone, as wide as it was cut. The solver, which bends the cloth place by place, cannot hold a
    shape that large, however stiff: it drew the hem in to the knees. So here every ring of the skirt (front and back piece sewn at the sides, no other) is laid evenly round what is inside it, both thighs together, at the distance its own cut leaves.
    top: height on the pattern where that begins, full: where it is wholly so; keep: how much of what the solver found stays in it; waves: how many slow ones run round it, how deep at the hem (m), where they begin; ease: cm that never lie on the skin; hips, even: pack.py"""
    from scipy.spatial import ConvexHull
    B = N.set.B; k = {p.name: i for i, p in enumerate(N.set.pieces)}; f, b = N.pc == k[front], N.pc == k[back]; go = (f | b) & (N.U[:, 1] < top); P = B.put(IDLE); leg = P[B.torso | B.legged['L'] | B.legged['R']]; y = N.U[:, 1]; hem = y[go].min(); Y = np.linspace(hem, top, 24); out = X.copy()
    TURN = np.arange(72) * np.pi / 36; c = [np.polyfit(y[go & m], X[go & m][:, 1], 2) for m in (f, b)]; high = lambda v: (np.polyval(c[0], v) + np.polyval(c[1], v)) / 2          # how high a ring hangs
    wide = lambda m, v: np.array([np.abs(N.U[m & (np.abs(y - q) < 1.6)][:, 0]).max() for q in v]) * .01; wf, wb = (np.polyval(np.polyfit(Y, wide(m, Y), 3), Y) for m in (f, b)); rings = []
    for q, a, e in zip(Y, wf, wb):
        s = leg[np.abs(leg[:, 1] - high(q)) < .012][:, [0, 2]]; h = s[ConvexHull(s).vertices]; per = np.linalg.norm(h - np.roll(h, 1, 0), axis=1).sum(); d = max((2 * (a + e) - per) / (2 * np.pi), ease * .01); mid = (h.min(0) + h.max(0)) / 2
        r = (h[:, None] + d * np.stack([np.sin(TURN), np.cos(TURN)], 1)[None]).reshape(-1, 2); r = r[ConvexHull(r).vertices]; r = r[np.argsort(np.arctan2(r[:, 0] - mid[0], r[:, 1] - mid[1]) % (2 * np.pi))]; r = np.concatenate([r, r[:1]]); i0 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(r, axis=0), axis=1))]; t = np.linspace(0, i0[-1], 241)[:-1]; r = np.stack([np.interp(t, i0, r[:, j]) for j in (0, 1)], 1)
        ff = np.fft.fft(r[:, 0] + 1j * r[:, 1]); fr = np.abs(np.fft.fftfreq(240, 1 / 240)); r = np.fft.ifft(ff * np.exp(-(fr / 9.) ** 2)); r = np.stack([r.real, r.imag], 1); r = np.roll(r, -int(np.argmin(np.abs(np.angle(np.exp(1j * np.arctan2(r[:, 0] - mid[0], r[:, 1] - mid[1])))))), 0); rings.append(r)          # it begins in the middle of the front and goes round by his left
    R = np.array(rings); R = np.stack([np.apply_along_axis(lambda v: np.polyval(np.polyfit(Y, v, 4), Y), 0, R[:, :, j]) for j in (0, 1)], 2); i = np.where(go)[0]; v = np.clip((y[i] - hem) / (top - hem) * 23, 0, 22.999); lo = v.astype(int); v = (v - lo)[:, None]; w = np.interp(y[i], Y, wf + wb); x = N.U[i, 0] * .01; at = np.where(f[i], x, w + x) / (2 * w) % 1.; at = np.clip(at, 0, .999999) * 240; j = at.astype(int); u = (at - j)[:, None]
    ring = lambda a: R[a, j] * (1 - u) + R[a, (j + 1) % 240] * u; q = ring(lo) * (1 - v) + ring(lo + 1) * v; mid = R.mean((0, 1)); n = q - mid; n /= np.linalg.norm(n, axis=1, keepdims=True); low = np.clip((top - y[i]) / (top - hem), 0, 1); m, deep, start = waves; ph = at / 240 * 2 * np.pi; q = q + n * (deep * low ** 1.5 * (np.sin(m * ph + start) + .6 * np.sin((m - 2) * ph + 2.1 * start)))[:, None]
    g = np.clip((top - y[i]) / (top - full), 0, 1); g = (g * g * (3 - 2 * g))[:, None]; old = X[i]; new = np.c_[q[:, 0], high(y[i]), q[:, 1]]; out[i] = old * (1 - g) + (new * (1 - keep) + old * keep) * g; n = np.bincount(of); return np.stack([np.bincount(of, out[:, j]) / n for j in range(3)], 1)[of]          # the sides stay sewn


def pleats(N, X, of, pieces, n=20, deep=.013, top=80., full=60., seed=4, flat=()):
    """S.pleats = dict(pieces=(...), n=, deep=m, top=cm, full=cm): the folds of a skirt gathered at the belt. The solver, with thin soft skin on a net a centimetre wide, lets most of them fall flat again. n of them round him, none as wide or as
    deep as the next, round on the outside and sharp in the hollows, only ever outward from where the cloth came to rest, deeper toward the hem. flat = [(piece, x, y, r cm)]: no fold there, something stiff is sewn on"""
    k = {p.name: i for i, p in enumerate(N.set.pieces)}; go = np.isin(N.pc, [k[p] for p in pieces]) & (N.U[:, 1] < top); y = X[:, 1]; c = [np.polyfit(y[go], X[go][:, j], 1) * 0 + np.r_[0, (X[go][:, j].max() + X[go][:, j].min()) / 2] for j in (0, 2)]; g = np.random.default_rng(seed); s = g.uniform(0, 6.28, 4); d = np.stack([X[:, 0] - np.polyval(c[0], y), X[:, 2] - np.polyval(c[1], y)], 1); a = np.arctan2(d[:, 0], d[:, 1])
    d /= np.linalg.norm(d, axis=1, keepdims=True); low = np.clip((top - N.U[:, 1]) / (top - full), 0, 1); low = low * low * (3 - 2 * low); ph = n * a + 1.3 * np.sin(2 * a + s[0]) + 1.1 * np.sin(3 * a + s[1]) + .8 * np.sin(5 * a + s[2]); one = np.interp(ph / (2 * np.pi), np.arange(-n, n + 1) * 1., np.r_[(q := g.uniform(.45, 1.15, n)), q, q[:1]]); h = deep * low * one * np.abs(np.cos(ph / 2)) ** .8 * go
    for p, x_, y_, r_ in flat: w = np.where(N.pc[go] == k[p], 1 - np.clip((np.hypot(N.U[go, 0] - x_, N.U[go, 1] - y_) - r_) / 3.5, 0, 1), 0); e = np.zeros(len(h)); e[go] = w * w * (3 - 2 * w); h = h * (1 - e) + e * .55 * deep * low
    out = X.copy(); out[:, 0] += d[:, 0] * h; out[:, 2] += d[:, 1] * h; m = np.bincount(of); return np.stack([np.bincount(of, out[:, j]) / m for j in range(3)], 1)[of]


def finish(st, N, X, of):
    """what is put right by hand once the cloth has come to rest"""
    learn = getattr(st, 'learn', None)      # a long skirt (the sisters' gowns)
    if learn: X = laps(N.T, armpits(st.B, st, N.T, X, of, N.pc), of, (np.asarray(N.layer) == 2) & (np.asarray(N.region) == 0), learn * .01 - .12)
    X = tuck(N, X, of, gap=getattr(st, 'under_by', .0010))
    if learn: X = rims(N.T, X, of)
    for q in getattr(st, 'calm', ()): X = calm(N, X, of, *q)
    if getattr(st, 'lie', None): X = lie(N, X, of, *st.lie)
    if getattr(st, 'ruffle', None): X = ruffle(N, X, of, *st.ruffle)
    if getattr(st, 'roll', None): X = roll(N, X, of, *st.roll)
    if getattr(st, 'ribs', None): X = ribs(N, X, of, *st.ribs)
    if getattr(st, 'dip', None): X = dip(N, X, of, *st.dip)
    if getattr(st, 'iron', None): X = iron(N, X, of, st.iron)
    if getattr(st, 'cone', None): X = cone(N, X, of, **st.cone)
    if getattr(st, 'pleats', None): X = pleats(N, X, of, **st.pleats)
    return hug(N, X, of, *st.hug) if getattr(st, 'hug', None) else X


def after(name):
    """python cut.py <set> after: finish() once more on the cloth as it came to rest, without hanging it again"""
    from types import SimpleNamespace; M = load(name); B = Body(M.WHO); st = Set(name, B); M.cut(st, B); f = f'{WORK}/{name}/drape.npz'; z = dict(np.load(f)); N = SimpleNamespace(set=st, **{k: z[k] for k in ('U', 'T', 'pc', 'layer', 'region', 'rim')}); z['X'] = finish(st, N, z['settled'], z['of']); np.savez(f, **z); import view; view.drape(name)


TEACH = ('sit', 'run left', 'run right', 'crouch', 'climb', 'bend', 'arms up', 'reach', 'kneel')       # what the cloth does in these poses teaches the points which bones to follow


def drape(st, fine=.7, coarse=1.5, log=print, teach=True):
    B = st.B; D_ = Dresser(st, log); t0 = time.time(); say = lambda *a: log(f'  {time.time() - t0:6.1f} s', *a, flush=True) if log is print else log(*a); os.makedirs(f'{WORK}/{st.name}', exist_ok=True)
    stage = lambda n, X: np.savez(f'{WORK}/{st.name}/{n}.npz', X=X, T=N.T, pc=N.pc)      # python view.py <set> sewn | hangs: to see where something goes wrong
    N = Net(st, coarse); X = place(N); N.turn_seams(X); np.savez(f'{WORK}/{st.name}/place.npz', X=X, T=N.T, pc=N.pc); m = D_.make(N, X, False); say('net', N.n, 'points', len(N.T), 'triangles')
    D_.go(m, SEW, 90, g=0., damp=6, seam=lambda t: max(0, 1 - 1.15 * t), reach=.09, slip=.12); X = m.X(); stage('sewn', X); g = [(np.linalg.norm(X[a] - X[b], axis=1).max() * 1000, f'{p[0].name} {p[1]} to {q[0].name} {q[1]}') for (a, b, _, _), (p, q, _, _) in zip(N.pairs, st.seams)]; say('sewn; widest seams still open (mm):', '; '.join(f'{d:.0f} {n}' for d, n in sorted(g)[::-1][:3])); m.free()
    skip = getattr(st, 'skip', ())      # poses this person's clothes do not come through (a set may name them: S.skip)
    def slid(Y): d = [(np.median(np.linalg.norm(Y[N.pc == i] - was[i], axis=1) if len(Y) == len(X0) and 'folds' not in p.o else abs(np.median(Y[N.pc == i][:, 1]) - was[i][:, 1].mean())), p.name) for i, p in enumerate(st.pieces)]; d = [f'{n} {v * 1000:.0f} mm' for v, n in d if v > .06]; return 'SLID: ' + ', '.join(d) if d else ''
    m = D_.make(N, X, True); m.press = not getattr(st, 'late', False)      # S.late: he puts it on, lets his arms down and only then ties the belt. Tied with his arms up, all the cloth his shoulders give when they drop is caught above it, in a roll across the chest
    D_.go(m, SEW, 40, damp=3, slip=.25); D_.go(m, SEW, 30, damp=3); say('hangs'); stage('hangs', m.X()); [(D_.go(m, mix(SEW, IDLE, (i + 1) / 5), 10, damp=3, slip=getattr(st, 'shake', 1.)), stage(f'arms{i}', m.X())) for i in range(5)]; D_.go(m, IDLE, 40 if getattr(st, 'late', False) else 0, damp=3, slip=.1); m.press = True; D_.go(m, IDLE, 40, damp=3, slip=getattr(st, 'shake', 1.)); D_.go(m, IDLE, 30 if hasattr(st, 'shake') else 0, damp=3); D_.come_to_rest(m); X = m.X(); X0 = X; stage('worn', X); was = [X[N.pc == i] for i in range(len(st.pieces))]; say('arms down'); st.taught = None
    if teach and not getattr(st, 'still', False):      # S.still: nothing to learn. A long skirt that has S.robe is laid over the legs by the game itself (055zzz7k, uRb), and in the poses an unbelted gown only crept off
        Y = []; low = getattr(st, 'learn', None); TEACH_ = [q for q in TEACH if q not in skip and not (low and q in ('arms up', 'reach'))]; arms = {k: IDLE[k] for k in (3, 4, 5, 6, 16, 17)} if low else {}      # a skirt learns from the legs and the back: the arms stay down, so no sleeve pulls at the waist
        r0, off, all_ = m.rest(), [], TEACH_; fresh = getattr(st, 'fresh', False)      # S.fresh: every pose is learned from the clothes as he put them on, and he is dressed anew after it. One pose after the other, what crept up under the arms in one went on creeping in the next, until shirt and sayo lay in a roll across the chest
        for q in all_:
            if fresh: m.free(); D_.pose = IDLE; m = D_.make(N, X0, True); m.set_rest(r0)
            D_.go(m, {**BD.POSES[q], **arms}, getattr(st, 'slow', 40), damp=3, hold=12 if not hasattr(st, 'slow') else 30); y = m.X()
            if fresh:
                stage('taught-' + q.replace(' ', '-'), y); D_.go(m, IDLE, 40, damp=3); l = slid(m.X())
                if l: say(q, l)
                if any(int(v) > 150 for v in re.findall(r'(\d+) mm', l)): off.append(q); continue      # a garment that does not come down again has come off, and teaches nothing
            Y.append(y)
        TEACH_ = [q for q in all_ if q not in off]
        #      # S.slow = 130: a knee that comes up fast goes through a long skirt instead of lifting it
        D_.go(m, IDLE, 30, damp=3); D_.go(m, IDLE, 20, damp=4); say(len(TEACH_), 'poses learned', slid(m.X())); st.taught = dict(tpose=np.array(TEACH_), tU=N.U, tT=N.T, tof=m.of, tstart=np.array(N.start), tX=X, tY=np.array(Y), tregion=N.region, tlayer=N.layer, th=N.h); X = X0 if fresh or getattr(st, 'learn', None) else m.X()      # S.learn = height (cm): the nine poses teach only what hangs below it (a long skirt); sleeves and bodice stay as they were, else they slip in the poses and learn that
    if fine < coarse:
        m.free(); F = Net(st, fine); F.tied = []; X = refine(N, X, F); gap = lambda a, b: np.linalg.norm(X[a] - X[b], axis=1)
        was_ = [b[::-1] if n[1][0] > n[1][-1] else b for (a, b, k, o), n in zip(F.pairs, N.pairs)]; F.pairs = [(a, min((b, b[::-1]), key=lambda q: gap(a, q).sum()), k, o) for a, b, k, o in F.pairs]      # the cloth is sewn by now: the way round that lies together is the right one
        print('  seams that were joined the wrong way round:', [st.pieces[F.pc[p[0][0]]].name + ' to ' + st.pieces[F.pc[p[1][0]]].name for p, w in zip(F.pairs, was_) if (p[1] != w).any()], 'widest gap', f'{max(gap(a, b).max() for a, b, _, _ in F.pairs) * 1000:.0f} mm'); of = F.weld(); X = smooth(F, X, of, 1); X = tuck(F, X, of, gap=.0016, log=lambda *a: 0) if getattr(st, 'apart', None) else X; N = F; m = D_.make(N, X, True); say('finer:', N.n, 'points'); calmly = getattr(st, 'still', False); D_.go(m, IDLE, 8 if calmly else 25, sub=16, damp=6); o = dict(sub=16, damp=2.5, setf=2.2)      # S.still: cloth against cloth is pushed apart for a moment only: over several layers those pushes add up, and sleeves and bodices ride up by centimetres
        for nm, q, k in getattr(st, 'wear', (('sits', BD.POSES['sit'], 42), ('stands', IDLE, 34), ('knee up', BD.POSES['climb'], 40), ('other arm', BD.POSES['run right'], 36), ('stands', IDLE, 34), ('bends', limbs(bend=30, hipL=20, hipR=20, fwdL=60, fwdR=60, elL=95, elR=95, armL=10, armR=10), 34), ('stands', IDLE, 34))):
            if nm in skip: continue
            m = D_.afresh(m); D_.go(m, q, k, hold=8, **o); stage(nm.replace(' ', '-'), m.X()); far = slid(m.X()) if nm == 'stands' else ''; say(nm, far)
            if far: raise SystemExit('a garment has come off in the last poses: see S.skip, S.belt')
        m = D_.afresh(m); r = m.rest(); m.set_rest(r * (.8 if not hasattr(st, 'fall') else st.fall[1]))
        if hasattr(st, 'fall'): D_.go(m, IDLE, 70, sub=16, damp=2.5, slip=st.fall[0])      # S.fall = (friction, creases): he shakes his legs, and cloth that has crept up falls again to where it is tied; of the creases this share stays
        D_.go(m, IDLE, 22 if calmly else 50, sub=16, damp=3.5, selfc=0 if calmly else 1); X = m.X(); st.rest = m.rest()
        if getattr(st, 'settle', None): D_.come_to_rest(m, .35, sub=16); X = m.X(); st.rest = m.rest()
    say('settled'); of = m.of; m.free(); st.settled = X; return N, finish(st, N, X, of), of


def load(name):
    p = f'{ME}/sets/{name}.py'; sp = importlib.util.spec_from_file_location('set_' + name.replace('-', '_'), p); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    if hasattr(m, 'STANCE'): SEW.update(limbs(armL=52, armR=52, legL=m.STANCE, legR=m.STANCE))      # degrees: long skirts are put on with the feet together. With the legs apart, as for hose, one of them came through the skirt while it was sewn, and all of it crept up over the hips
    return m


def inwards(B, pose, X, T):
    """the share of the cloth whose outer side looks at him: folded over, or twisted. Good breeches have .2 %, a leg that closed twisted 2 to 3"""
    Y = B.put(pose); a, b, c = X[T[:, 0]], X[T[:, 1]], X[T[:, 2]]; n = np.cross(b - a, c - a); return float(np.linalg.norm(n, axis=1)[(n * normals(Y, B.T)[cKDTree(Y).query((a + b + c) / 3)[1]]).sum(1) < 0].sum() / np.linalg.norm(n, axis=1).sum())


def keep(name):
    """python cut.py <set> keep: this hanging is a good one (somebody looked at drape.jpg): it is kept beside the set, and from now on the set is made from it"""
    z = dict(np.load(f'{WORK}/{name}/drape.npz')); z.pop('X'); small = lambda v: np.round(v * 1e5).astype(np.int32) if v.dtype.kind == 'f' else v.astype(np.int32) if v.dtype.kind == 'i' else v      # places to a hundredth of a millimetre
    along = lambda k, v: np.diff(v, axis=0, prepend=v[:1] * 0) if v.ndim and v.dtype == np.int32 else v; np.savez_compressed(f'{ME}/sets/{name}-hung.npz', **{('~' if v.dtype.kind == 'f' else '') + k: along(k, small(v)) for k, v in z.items()})


def hung(name, st, fine):
    """how cloth comes to rest is partly luck: the same leg hangs well, or with its seam twisted and a fold that never opens, and a hair's breadth in his body decides which. So a hanging that was looked at and found good is kept (keep), as long as the set is cut as it was"""
    f = f'{ME}/sets/{name}-hung.npz'
    if not os.path.exists(f): return None
    z = {k.strip('~'): (lambda q: q * 1e-5 if k[0] == '~' else q)(np.cumsum(v, axis=0) if v.ndim and v.dtype.kind == 'i' else v) for k, v in np.load(f).items()}; N = Net(st, fine); same = z['U'].shape == N.U.shape and np.abs(z['U'] - N.U).max() < 2e-4 and (z['T'] == N.T).all()
    if not same: print('  the pattern has changed since', os.path.basename(f), 'was kept: hung anew'); return None
    Y = st.B.put(IDLE); n = normals(Y, st.B.T); d, i = cKDTree(Y).query(z['settled']); deep = ((d < .05) & (((z['settled'] - Y[i]) * n[i]).sum(1) < -.003)).mean()
    if deep > .005: print('  he is another shape since', os.path.basename(f), 'was kept, %.1f %% of the cloth would lie in him: hung anew' % (deep * 100)); return None
    return z


def main(name, quick=False, new=False):
    os.makedirs(f'{WORK}/{name}', exist_ok=True); M = load(name); B = Body(M.WHO); st = Set(name, B); M.cut(st, B); z = None if quick or new else hung(name, st, getattr(M, 'FINE', .7))
    if z: np.savez(f'{WORK}/{name}/drape.npz', X=z['settled'], **z); print('  hung as it was kept'); after(name); return st
    N, X, of = drape(st, fine=getattr(M, 'FINE', .7) if not quick else 1.5, teach=getattr(M, 'LEARN', True) and not quick or 'teach' in sys.argv); save(st, N, X, of, f'{WORK}/{name}/drape.npz'); print('  looking inwards: %.2f %% of the cloth' % (inwards(B, IDLE, X, N.T) * 100))
    import view; view.drape(name); return st


def save(st, N, X, of, f):
    import pickle; e = N.pairs; np.savez(f, X=X, settled=getattr(st, 'settled', X), U=N.U, T=N.T, pc=N.pc, of=of, layer=N.layer, region=N.region, thick=N.thick, free=N.free, rim=N.rim, start=np.array(N.start), h=N.h, seams=np.array([len(e)]), **(st.taught or {}), **{f'sa{i}': p[0] for i, p in enumerate(e)}, **{f'sb{i}': p[1] for i, p in enumerate(e)})


if __name__ == '__main__': sys.path.insert(0, ME); after(sys.argv[1]) if 'after' in sys.argv else keep(sys.argv[1]) if 'keep' in sys.argv else main(sys.argv[1], 'quick' in sys.argv, 'new' in sys.argv)
