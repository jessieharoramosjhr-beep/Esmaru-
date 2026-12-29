"""The body under the skin: muscles, tendons and bones laid out where they lie in a man (docs/research/BODY-ANATOMY.md), a skin with its fat drawn over them, and the measures of Jessie's sheet.

Why: the shared body is coarse, and bumps put on it by hand looked like bumps. Here every limb is first a clean envelope, a stack of rounded cross-sections read off the sheet's front, side and back views; then each
muscle is laid on it as a body of its own (where it springs from, its course and belly, how wide and how proud, where it runs out into its tendon), each bone that lies under the skin likewise; where two muscles meet the
furrow comes by itself; and a layer of fat, thin over shin and forearm and thicker over the belly, is drawn over all of it. How much fat and how much muscle are two numbers, so the same laying-out also gives the man
starved, fed fat and grown strong.

  refine(z, ...)       cuts the long edges of the body's mesh until its triangles have the size asked for (finer at toes, collar bones, knees); texture places and bone weights go with it
  Man(...)             his measures (tables below); .build(...) gives points and normals
  relief(...)          what the light mesh cannot hold, as slopes in texture space, for the body's relief picture
Axes: x to his left, y up, z to the front, metres, soles at 0. Angles run round each limb: 0 the front, 90 the outer side, 180 the back, -90 the inner side. Everything is built for his left side and mirrored."""
import numpy as np
import scipy.sparse as sp
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import PchipInterpolator
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
g = lambda v, c, r: np.exp(-((v - c) / r) ** 2)
ARM = {1: [3, 4, 18, 19, *range(26, 41)], -1: [5, 6, 20, 21, *range(41, 56)]}; LEG = {1: [7, 8, 22, 23], -1: [9, 10, 24, 25]}; FOOT = {1: [22, 23], -1: [24, 25]}


# ---------------------------------------------------------------- the mesh
def weld(P, tol=2e-5):
    _, f, inv = np.unique(np.round(P / tol).astype(np.int64), axis=0, return_index=True, return_inverse=True); return f, inv.ravel()


def normals(P, T):
    n = np.zeros_like(P); c = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    a = [P[T[:, (k + 1) % 3]] - P[T[:, k]] for k in range(3)]; l = [np.linalg.norm(v, axis=1) + 1e-12 for v in a]; c /= np.linalg.norm(c, axis=1, keepdims=True) + 1e-20
    for k in range(3): n_ = np.arccos(np.clip(-(a[k] * a[k - 1]).sum(1) / (l[k] * l[k - 1]), -1, 1)); [np.add.at(n[:, j], T[:, k], c[:, j] * n_) for j in range(3)]
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-20)


def edges(T):
    """each edge once, which edge lies opposite nothing: ids of the three edges (01, 12, 20) of every triangle"""
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, inv = np.unique(e, axis=0, return_inverse=True); return u, inv.ravel().reshape(3, -1).T


def curved(P, N, a, b):
    """the middle of an edge on the round surface its two ends' normals tell of, not on the straight line"""
    d = P[b] - P[a]; ta, tb = (d - (d * N[k]).sum(1, keepdims=True) * N[k] for k in (a, b)); q = (ta - tb) / 8; l = np.linalg.norm(d, axis=1, keepdims=True); m = np.linalg.norm(q, axis=1, keepdims=True); return (P[a] + P[b]) / 2 + q * np.minimum(1, .12 * l / (m + 1e-12))


class Skin:
    """a body's mesh with its seams: P points on the welded surface, T triangles on it, and for the picture: uv points (own), t triangles of those, of (which welded point each is), X anything else per own point"""
    def __init__(s, P, T, UV, X):
        f, inv = weld(P); s.P = P[f].astype(float); s.of = inv; s.UV = UV.astype(float); s.X = X.astype(float); t = inv[T]; ok = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2]); q = np.sort(t, 1); _, one = np.unique(q, axis=0, return_index=True); k = np.zeros(len(t), bool); k[one] = 1; s.t = T[ok & k]
    @property
    def T(s): return s.of[s.t]

    def cut(s, mark, N=None):
        """halve the marked edges (ids into edges(s.T)); a triangle may have one marked edge at most, or all three"""
        T = s.T; u, te = edges(T); N = normals(s.P, T) if N is None else N; new = np.full(len(u), -1); k = np.flatnonzero(mark); new[k] = len(s.P) + np.arange(len(k)); s.P = np.concatenate([s.P, curved(s.P, N, u[k, 0], u[k, 1])])
        own = np.sort(np.concatenate([s.t[:, [0, 1]], s.t[:, [1, 2]], s.t[:, [2, 0]]]), 1); m = mark[te.T.ravel()]; ow, oi = np.unique(own[m], axis=0, return_inverse=True); oi = oi.ravel(); mid = np.full(len(own), -1); mid[m] = len(s.UV) + oi; mid = mid.reshape(3, -1).T
        wid = np.zeros(len(ow), int); wid[oi] = new[te.T.ravel()[m]]; s.of = np.concatenate([s.of, wid]); s.pair = ow; s.UV = np.concatenate([s.UV, (s.UV[ow[:, 0]] + s.UV[ow[:, 1]]) / 2]); s.X = np.concatenate([s.X, (s.X[ow[:, 0]] + s.X[ow[:, 1]]) / 2]); c = (mid >= 0).sum(1); out = [s.t[c == 0]]
        for k in range(3): q = (c == 1) & (mid[:, k] >= 0); a, b, d, e = s.t[q, k], s.t[q, (k + 1) % 3], s.t[q, (k + 2) % 3], mid[q, k]; out += [np.stack([a, e, d], 1), np.stack([e, b, d], 1)]
        q = c == 3; a, b, d = s.t[q].T; e, f, h = mid[q].T; out += [np.stack(v, 1) for v in ((a, e, h), (e, b, f), (h, f, d), (e, f, h))]; assert not (c == 2).any(); s.t = np.concatenate(out)

    def flip(s, rounds=6):
        """turn the edge between two triangles where the other way gives better-shaped ones; never across a seam of the picture, never where the surface would fold"""
        for _ in range(rounds):
            T = s.T; t = s.t; own = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, inv, c = np.unique(own, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); o = np.argsort(inv, kind='stable'); st = np.concatenate([[0], np.cumsum(c)[:-1]]); two = np.flatnonzero(c == 2); h1, h2 = o[st[two]], o[st[two] + 1]; n = len(t)
            t1, k1, t2, k2 = h1 % n, h1 // n, h2 % n, h2 // n; a, b, d, e = t[t1, k1], t[t1, (k1 + 1) % 3], t[t1, (k1 + 2) % 3], t[t2, (k2 + 2) % 3]; P = s.P; A, B, D, E = (P[s.of[v]] for v in (a, b, d, e))
            ang = lambda p, q, r: np.arccos(np.clip(((q - p) * (r - p)).sum(1) / (np.linalg.norm(q - p, axis=1) * np.linalg.norm(r - p, axis=1) + 1e-15), -1, 1)); gain = ang(D, A, B) + ang(E, A, B) - np.pi; n1, n2, m1, m2 = np.cross(B - A, D - A), np.cross(A - B, E - B), np.cross(E - A, D - A), np.cross(B - E, D - E)
            unit = lambda v: v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-20); U = s.UV; ar = lambda i, j, k: (U[j, 0] - U[i, 0]) * (U[k, 1] - U[i, 1]) - (U[j, 1] - U[i, 1]) * (U[k, 0] - U[i, 0]); s0 = np.sign(ar(a, b, d)); mean = unit(n1) + unit(n2)
            ok = (gain > .05) & ((unit(n1) * unit(n2)).sum(1) > .85) & ((unit(m1) * mean).sum(1) > 1.4) & ((unit(m2) * mean).sum(1) > 1.4) & (s0 * ar(a, e, d) > 0) & (s0 * ar(e, b, d) > 0) & (s0 * ar(b, a, e) > 0) & (s.of[d] != s.of[e])
            i = np.flatnonzero(ok); i = i[np.argsort(-gain[i])]
            if not len(i): break
            best = np.full(n, len(ok) + 1); r = np.arange(len(i)); np.minimum.at(best, t1[i], r); np.minimum.at(best, t2[i], r); go = i[(best[t1[i]] == r) & (best[t2[i]] == r)]; have = set(map(tuple, np.sort(np.stack([s.of[u[:, 0]], s.of[u[:, 1]]], 1), 1))); go = np.array([q for q in go if (min(s.of[d[q]], s.of[e[q]]), max(s.of[d[q]], s.of[e[q]])) not in have], int)
            if not len(go): break
            t = t.copy(); t[t1[go]] = np.stack([a[go], e[go], d[go]], 1); t[t2[go]] = np.stack([e[go], b[go], d[go]], 1); s.t = t

    def refine(s, size, most, keep=None):
        """halve the longest edges until none is longer than size(P) asks for, or there are `most` triangles; keep(P): edges that must stay (rings)"""
        for _ in range(60):
            T = s.T; u, te = edges(T); m = (s.P[u[:, 0]] + s.P[u[:, 1]]) / 2; r = np.linalg.norm(s.P[u[:, 0]] - s.P[u[:, 1]], axis=1) / size(m); n = np.bincount(te.ravel(), minlength=len(u)); r[n != 2] *= .0 if keep is None else 1
            if keep is not None: r[keep(s.P[u[:, 0]]) & keep(s.P[u[:, 1]])] = 0
            r = r + np.arange(len(r)) * 1e-12; top = te[np.arange(len(te)), r[te].argmax(1)]; w = np.bincount(top, minlength=len(u)); mark = (w == n) & (r > 1); room = (most - len(T)) // 2
            if mark.sum() > room: k = np.flatnonzero(mark); k = k[np.argsort(-r[k])][:max(room, 0)]; mark[:] = 0; mark[k] = 1
            if not mark.any(): break
            s.cut(mark); s.flip(2)
        return s

    def finer(s):
        """every triangle in four"""
        s.cut(np.ones(len(edges(s.T)[0]), bool)); return s


def stiff(P, T, w=None):
    """how each point hangs on its neighbours (cotangent weights, none negative) and the area it stands for"""
    I, J, V = [], [], []; A = np.zeros(len(P)); a = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2 + 1e-14
    for k in range(3): i, j, l = T[:, k], T[:, (k + 1) % 3], T[:, (k + 2) % 3]; c = np.clip(((P[i] - P[l]) * (P[j] - P[l])).sum(1) / (2 * a), .02, 12) / 2; c = c if w is None else c * (w[i] + w[j]) / 2; I += [i, j]; J += [j, i]; V += [c, c]; np.add.at(A, i, a / 3)
    W = sp.coo_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(J))), (len(P),) * 2).tocsr(); return sp.diags(np.asarray(W.sum(1)).ravel()) - W, A


def spread(P, T, X, r, stay=None, twice=False):
    """X smoothed over the skin with radius r (metres, may differ from point to point); stay: points that keep their value; twice: bends are straightened, slopes kept"""
    r = np.broadcast_to(np.asarray(r, float), len(P)); K, A = stiff(P, T, r ** 2 / 2); M = sp.diags(A)
    if twice: K = K @ sp.diags(1 / A) @ K
    Q = (M + K + (sp.diags(1e3 * A * np.asarray(stay, float)) if stay is not None else 0)).tocsc(); B = A[:, None] * X.reshape(len(P), -1)
    if stay is not None: B = B + (1e3 * A * stay)[:, None] * X.reshape(len(P), -1)
    return splu(Q).solve(B).reshape(X.shape)


# ---------------------------------------------------------------- the envelopes: his measures at each height, from the sheet
#        y      out    in     front   back      (from the middle line of the limb; metres)
TRUNK = [(1.500, .0600, .0600, .0440, -.0640), (1.480, .0720, .0720, .0450, -.0735), (1.460, .1030, .1030, .0400, -.0890), (1.445, .1320, .1320, .0400, -.0960), (1.430, .1500, .1500, .0440, -.1040), (1.415, .1610, .1610, .0530, -.1110), (1.400, .1660, .1660, .0630, -.1155), (1.380, .1650, .1650, .0780, -.1195),
         (1.360, .1600, .1600, .0900, -.1215), (1.340, .1520, .1520, .0985, -.1215), (1.320, .1470, .1470, .1050, -.1195), (1.300, .1440, .1440, .1080, -.1150), (1.280, .1425, .1425, .1080, -.1090), (1.260, .1405, .1405, .1060, -.1030), (1.240, .1380, .1380, .1050, -.0980), (1.220, .1350, .1350, .1040, -.0940),
         (1.200, .1315, .1315, .1030, -.0905), (1.180, .1280, .1280, .1020, -.0870), (1.160, .1240, .1240, .1010, -.0835), (1.140, .1205, .1205, .1000, -.0800), (1.120, .1185, .1185, .0995, -.0765), (1.100, .1190, .1190, .0990, -.0735), (1.080, .1210, .1210, .0985, -.0720), (1.060, .1245, .1245, .0980, -.0720), (1.040, .1285, .1285, .0975, -.0740), (1.020, .1330, .1330, .0970, -.0790), (1.000, .1380, .1380, .0960, -.0850), (.960, .1470, .1470, .0930, -.1000), (.900, .1530, .1530, .0900, -.1100)]
SQUARE = [(1.48, 2.0), (1.43, 2.2), (1.38, 2.35), (1.30, 2.35), (1.20, 2.3), (1.10, 2.25), (1.0, 2.25)]
#        y      middle x (from the bone)  out  in   front  back (from the bone)
ARMS = [(1.4275, -0.0244, 0.0006, .0020, .0140, .0080), (1.4240, -0.0239, 0.0136, .0150, .0270, -.0050), (1.4160, -0.0224, 0.0256, .0270, .0390, -.0190), (1.4000, -0.0194, 0.0361, .0350, .0500, -.0330), (1.3800, -0.0154, 0.0421, .0400, .0575, -.0420), (1.3600, -0.0144, 0.0426, .0420, .0625, -.0470), (1.3400, -0.0129, 0.0426, .0420, .0640, -.0500), (1.3200, -0.0104, 0.0431, .0415, .0635, -.0510), (1.3000, -0.0084, 0.0426, .0410, .0620, -.0515),
        (1.2800, -.0050, .0437, .0408, .0610, -.0510), (1.2600, -.0032, .0434, .0410, .0600, -.0500), (1.2400, -.0015, .0434, .0415, .0585, -.0490), (1.2200, .0000, .0430, .0415, .0555, -.0475), (1.2000, .0000, .0418, .0405, .0510, -.0455), (1.1800, .0005, .0412, .0400, .0465, -.0435), (1.1600, .0025, .0415, .0400, .0440, -.0415), (1.1400, .0055, .0430, .0405, .0435, -.0400), (1.1200, .0085, .0440, .0410, .0430, -.0390),
        (1.1000, .0115, .0445, .0415, .0425, -.0375), (1.0800, .0145, .0440, .0410, .0415, -.0360), (1.0600, .0178, .0425, .0400, .0400, -.0335), (1.0400, .0210, .0400, .0375, .0380, -.0305), (1.0200, .0240, .0365, .0345, .0355, -.0275), (1.0000, .0272, .0325, .0315, .0325, -.0245), (.9800, .0305, .0290, .0285, .0300, -.0220), (.9600, .0340, .0260, .0258, .0275, -.0205), (.9400, .0370, .0245, .0243, .0260, -.0200), (.9200, .0390, .0245, .0243, .0260, -.0200)]
#        y      middle x  out   in    front   back
LEGS = [(.900, .0800, .0720, .0760, .0930, -.0980), (.840, .0820, .0790, .0780, .0945, -.0880), (.800, .0830, .0805, .0770, .0940, -.0850), (.760, .0845, .0800, .0750, .0910, -.0840), (.720, .0865, .0785, .0725, .0860, -.0835), (.680, .0895, .0755, .0690, .0785, -.0825), (.640, .0930, .0705, .0650, .0695, -.0805), (.600, .0980, .0655, .0615, .0590, -.0790), (.570, .1030, .0615, .0590, .0510, -.0780), (.540, .1090, .0585, .0570, .0440, -.0775), (.515, .1140, .0570, .0560, .0405, -.0780),
        (.495, .1175, .0560, .0560, .0380, -.0795), (.475, .1195, .0550, .0555, .0325, -.0835), (.455, .1213, .0550, .0550, .0255, -.0900), (.435, .1225, .0555, .0555, .0175, -.0990), (.415, .1240, .0565, .0570, .0105, -.1085), (.395, .1255, .0575, .0585, .0055, -.1160), (.375, .1272, .0580, .0590, .0020, -.1210), (.355, .1290, .0575, .0585, -.0010, -.1230), (.335, .1310, .0555, .0565, -.0035, -.1220), (.315, .1330, .0520, .0525, -.0060, -.1190), (.295, .1350, .0480, .0475, -.0085, -.1150), (.275, .1370, .0440, .0430, -.0110, -.1110),
        (.250, .1395, .0400, .0385, -.0145, -.1070), (.225, .1418, .0360, .0345, -.0175, -.1035), (.200, .1440, .0325, .0315, -.0200, -.1005), (.175, .1458, .0298, .0290, -.0220, -.0985), (.150, .1475, .0285, .0275, -.0225, -.0980), (.125, .1490, .0290, .0285, -.0190, -.0985), (.100, .1500, .0320, .0330, -.0100, -.1010), (.080, .1505, .0330, .0340, .0000, -.1040)]
FAT = [(.0, .0030), (.10, .0028), (.40, .0032), (.49, .0048), (.58, .0042), (.80, .0050), (1.0, .0060), (1.10, .0058), (1.25, .0045), (1.40, .0040), (1.50, .0040)]      # how far the skin over the trunk and legs rounds what lies under it


def table(rows, col, soft=.007):
    """a column of a table as a smooth run over height, one value a millimetre"""
    a = np.array(rows, float); a = a[np.argsort(a[:, 0])]; y = np.arange(a[0, 0], a[-1, 0] + 5e-4, .001); v = PchipInterpolator(a[:, 0], a[:, col])(y); v = gaussian_filter1d(v, soft / .001, mode='nearest') if soft else v; return y, v


class Limb:
    """a limb as a stack of rounded cross-sections. Asked for points it says how far outside its skin they are, and where round it"""
    def __init__(s, x, out, in_, front, back, sq=None, side=1, y=None, cap=None):
        s.y = y; s.cap = cap; s.x, s.out, s.in_, s.front, s.back = x, out, in_, front, back; s.sq = np.full(len(y), 2.) if sq is None else sq; s.side = side
    def at(s, y, *cols): return [np.interp(y, s.y, getattr(s, c)) for c in cols]
    def rho(s, X, y, Z):
        if s.cap: up = np.maximum(y - s.cap[0], 0) / (s.cap[1] - s.cap[0]); y = np.minimum(y, s.cap[0]); X = X - s.cap[2] * up ** 2
        x, o, i, f, b, n = s.at(y, 'x', 'out', 'in_', 'front', 'back', 'sq'); c = (f + b) / 2; h = (f - b) / 2; u = np.abs(X - x) / np.where(X > x, o, i); v = np.abs(Z - c) / h; r = (u ** n + v ** n + 1e-12) ** (1 / n); return np.hypot(r, up) if s.cap else r
    def far(s, P, grad=False):
        X, y, Z = P[:, 0] * s.side, P[:, 1], P[:, 2]; r = s.rho(X, y, Z); e = 4e-4; G = np.stack([(s.rho(X + e, y, Z) - s.rho(X - e, y, Z)) / (2 * e), (s.rho(X, y + 2 * e, Z) - s.rho(X, y - 2 * e, Z)) / (4 * e), (s.rho(X, y, Z + e) - s.rho(X, y, Z - e)) / (2 * e)], 1); l = np.linalg.norm(G, axis=1) + 1e-9; d = (r - 1) / l; d = np.where(r < .5, -np.minimum(np.abs(d), .03), d); return (d, G / l[:, None] * [s.side, 1, 1]) if grad else d
    def round(s, P):
        """angle round the limb in degrees, and how many metres of skin a degree is there"""
        X, y, Z = P[:, 0] * s.side, P[:, 1], P[:, 2]; y = np.minimum(y, s.cap[0]) if s.cap else y; x, o, i, f, b = s.at(y, 'x', 'out', 'in_', 'front', 'back'); c, h = (f + b) / 2, (f - b) / 2; a = np.where(X > x, o, i); t = np.arctan2((X - x) / a, (Z - c) / h); return np.degrees(t), np.sqrt((a * np.cos(t)) ** 2 + (h * np.sin(t)) ** 2) * np.pi / 180 + 1e-4
    def place(s, deg, y):
        """the point of the envelope at an angle and a height"""
        e = 1.; y1 = y
        if s.cap: e = np.sqrt(np.clip(1 - (np.maximum(y - s.cap[0], 0) / (s.cap[1] - s.cap[0])) ** 2, .02, 1)); y1 = np.minimum(y, s.cap[0])
        x, o, i, f, b, n = s.at(y1, 'x', 'out', 'in_', 'front', 'back', 'sq'); x = x + (s.cap[2] * (np.maximum(y - s.cap[0], 0) / (s.cap[1] - s.cap[0])) ** 2 if s.cap else 0); o, i = o * e, i * e; f, b = (f + b) / 2 + (f - b) / 2 * e, (f + b) / 2 - (f - b) / 2 * e; c, h, t = (f + b) / 2, (f - b) / 2, np.radians(deg); u, v = np.sin(t), np.cos(t); r = (np.abs(u) ** n + np.abs(v) ** n) ** (-1 / n); return np.stack([(x + r * u * np.where(u > 0, o, i)) * s.side, y, c + r * v * h], 1)
    def ang(s, x, y, back=False):
        """the angle at which a place x from the middle (seen from the front, or from behind) lies"""
        c, o = s.at(y, 'x', 'out'); n = s.at(y, 'sq')[0]; u = np.clip(np.abs(x - c) / o, 0, 1); a = np.degrees(np.arctan2(u * np.sign(x - c), (1 - u ** n) ** (1 / n))); return 180 - a if back else a


class Lay:
    """muscles and bones laid on one limb. Each is given by its course: (angle, height, half width, how proud) from where it springs to where it ends"""
    def __init__(s, limb, P, on): s.k = np.flatnonzero(on); s.n = len(P); s.a, s.m = limb.round(P[s.k]); s.y = P[s.k, 1]; s.P = P[s.k]; s.limb = limb; s.sum = np.zeros(len(s.k)); s.add = np.zeros(len(s.k))
    def course(s, way):
        """distance from the course, measured in space from points a millimetre apart along it on the envelope, and what it carries there"""
        w = np.array(way, float)
        if len(w) > 1:
            step = np.hypot((w[1:, 0] - w[:-1, 0]) * np.median(s.m), w[1:, 1] - w[:-1, 1]) + 1e-6; t = np.concatenate([[0], np.cumsum(step)]); n = max(int(t[-1] / .001), 8); w = PchipInterpolator(t, w)(np.linspace(0, t[-1], n)); c = np.minimum(8, n // 4) | 1; w[:, :2] = np.stack([gaussian_filter1d(w[:, k], c, mode='nearest') * 1. for k in (0, 1)], 1)
        Q = s.limb.place(w[:, 0], w[:, 1]); far = 3.2e-3 * np.abs(w[:, 2]).max(); near = np.flatnonzero(((s.P > Q.min(0) - far) & (s.P < Q.max(0) + far)).all(1)); d, j = np.full(len(s.k), 1.), np.zeros(len(s.k), int)
        if len(near): e, i = cKDTree(Q).query(s.P[near], distance_upper_bound=far); ok = np.isfinite(e); d[near[ok]], j[near[ok]] = e[ok], i[ok]
        return d, w[j, 2:], j / max(len(w) - 1, 1)
    def muscle(s, *way, p=.85, k=1.):
        """widths and heights in millimetres"""
        d, v, _ = s.course(way); s.sum += (np.maximum(1 - (d / (v[:, 0] * 1e-3)) ** 2, 0) ** p * v[:, 1] * k * 1e-3).clip(0) ** 3.5
    def line(s, *way, k=1.):
        """a ridge (or, with a height below nothing, a furrow) that fades to both sides"""
        d, v, _ = s.course(way); s.add += np.exp(-(d / (v[:, 0] * 1e-3)) ** 2) * v[:, 1] * k * 1e-3
    def field(s, h): s.add += h * 1e-3
    def plate(s, h): s.sum += (np.clip(h, 0, None) * 1e-3) ** 3.5
    def done(s, out, w=1.): out[s.k] += (s.sum ** (1 / 3.5) + s.add) * (w if np.isscalar(w) else w[s.k]); return out


# ---------------------------------------------------------------- the man
AS_HE_IS = dict(muscle=1., bone=1., fat=1., pad=0., wasted=0.)


#        the two folds of the armpit: from (in the trunk) to (in the arm), and how thick at each end
FOLDS = [((.105, 1.345, .048), (.176, 1.352, -.008), .020, .016)]


class Man:
    def __init__(s, O, own=None):
        """O: the places of his joints, in these axes. own: MAN in the cast file of whoever stands on these bones with another build: how many times as wide and as deep as the tables above he is at each height
        (TRUNK: y, across, front, back; ARMS and LEGS: y, across, deep), and how much muscle lies on each part of him (muscle: breast, belly, back, arm, leg; fat: the skin over it), 1 being Mateo's"""
        s.O = O; s.own = own = own or {}; y, x = table(TRUNK, 1); z0 = np.zeros_like(y); q = np.interp(y, *np.array(sorted(SQUARE)).T); s.trunk = Limb(z0, x, x.copy(), table(TRUNK, 3)[1], table(TRUNK, 4)[1], q, 1, y=y); s.arm, s.leg = {}, {}
        for sg in (1, -1):
            sh, el, wr = (O[k] for k in ((3, 4, 19) if sg > 0 else (5, 6, 21))); y, c = table(ARMS, 1, .005); line = lambda k: np.interp(y, [wr[1], el[1], sh[1]], [wr[k], el[k], sh[k]]); bx = np.full(len(y), sg * el[0]); s.arm[sg] = Limb(c + bx, *(table(ARMS, k, .005)[1] for k in (2, 3)), *(table(ARMS, k, .005)[1] + line(2) for k in (4, 5)), None, sg, y=y, cap=(1.345, 1.4260, -.020))
            y, c = table(LEGS, 1); s.leg[sg] = Limb(c, *(table(LEGS, k)[1] for k in (2, 3, 4, 5)), None, sg, y=y)
        for k, limbs in (('TRUNK', [s.trunk]), ('ARMS', s.arm.values()), ('LEGS', s.leg.values())):
            if k not in own: continue
            t = np.array(sorted(own[k]), float); t = t if t.shape[1] == 4 else t[:, [0, 1, 2, 2]]
            for l in limbs:
                w, f, b = (gaussian_filter1d(np.interp(l.y, t[:, 0], t[:, c]), 12, mode='nearest') for c in (1, 2, 3)); z = 0 if k != 'ARMS' else (l.front + l.back) / 2
                l.out, l.in_, l.front, l.back = l.out * w, l.in_ * w, z + (l.front - z) * f, z + (l.back - z) * b
        s.want = {id(l): {c: getattr(l, c).copy() for c in ('out', 'in_', 'front', 'back')} for l in (s.trunk, *s.arm.values(), *s.leg.values())}

    def envelope(s, P0, T, own, low, ends):
        """the points brought onto the stacks of cross-sections; where trunk and arm meet they flow into each other, and two folds bridge them, the breast muscle's in front and the broad back muscle's behind. own: what each point belongs to (0 trunk, 1 arm, 2 leg). low: how surely it belongs to that alone (1 below the pit of the arm, 0 above it, where all flows together). ends: how far each point follows (0: it stays: neck, wrist, hips, feet)"""
        P = P0.copy(); y0 = P0[:, 1]; K = .05; sg = np.where(P0[:, 0] > 0, 1, -1); up = own < 2; isarm = own == 1
        pit = np.flatnonzero(up & (y0 > 1.25) & (y0 < 1.40) & (np.abs(P0[:, 0]) > .10) & (np.abs(P0[:, 0]) < .20) & (P0[:, 2] < .035)); e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); M = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(P),) * 2).tocsr()[pit]; M.data[:] = 1; M = sp.diags(1 / np.maximum(np.asarray(M.sum(1)).ravel(), 1)) @ M; soft = (S(1.25, 1.29, y0) * (1 - S(1.36, 1.40, y0)) * S(.10, .125, np.abs(P0[:, 0])) * (1 - S(.175, .20, np.abs(P0[:, 0]))) * (1 - S(.010, .035, P0[:, 2])))[pit][:, None] * .6
        for it in range(10):
            if it in (2, 4, 6): [P.__setitem__(pit, P[pit] + soft * (M @ P - P[pit])) for _ in range(12)]
            dT = np.full(len(P), .05); GT = np.zeros_like(P); k = np.flatnonzero(up & (~isarm | (low < 1))); dT[k], GT[k] = s.trunk.far(P[k], True); dT += K * isarm * low; dA = np.full(len(P), .05); GA = np.zeros_like(P); dF = np.full(len(P), .05); GF = np.zeros_like(P)
            for q in (1, -1):
                k = np.flatnonzero(up & (sg == q) & (isarm | (low < 1) & (np.abs(P[:, 0]) > .08))); d_, G_ = s.arm[q].far(P[k], True); dA[k] = d_; GA[k] = G_
                k = np.flatnonzero(up & (sg == q) & (y0 > 1.26) & (y0 < 1.42) & (np.abs(P[:, 0]) > .05))
                for a, b, r0, r1 in FOLDS:
                    a, b = np.array(a) * [q, 1, 1], np.array(b) * [q, 1, 1]; v = b - a; t = np.clip(((P[k] - a) @ v) / (v @ v), 0, 1); w = P[k] - a - t[:, None] * v; l = np.linalg.norm(w, axis=1) + 1e-9; d_ = l - (r0 + (r1 - r0) * t); m = d_ < dF[k]; dF[k[m]] = d_[m]; GF[k[m]] = (w / l[:, None])[m]
            dA += K * ~isarm * low; r = .011 + .028 * S(1.325, 1.400, y0 + .012 * S(-.05, .02, P[:, 2])); h = np.clip(r - np.abs(dT - dA), 0, None) / r; d = np.minimum(dT, dA) - h * h * r / 4; b = np.clip(.5 + .5 * (dT - dA) / r, 0, 1); G = GA * b[:, None] + GT * (1 - b)[:, None]; r = .016; h = np.clip(r - np.abs(d - dF), 0, None) / r; b = np.clip(.5 + .5 * (d - dF) / r, 0, 1); G = GF * b[:, None] + G * (1 - b)[:, None]; d = np.minimum(d, dF) - h * h * r / 4
            for q in (1, -1): k = np.flatnonzero((sg == q) & (own == 2)); d[k], G[k] = s.leg[q].far(P[k], True)
            G /= np.linalg.norm(G, axis=1, keepdims=True) + 1e-9; P -= np.clip(d, -.02, .02)[:, None] * G * .9
        c = (soft[:, 0] / .6 * (1 - S(.010, .022, np.abs(dT - dA)[pit])))[:, None] * .6
        for _ in range(60): P[pit] += c * (M @ P - P[pit])
        w = S(.70, .76, y0) * (1 - S(.90, .96, y0)) * (own != 1); k = np.flatnonzero((y0 > .66) & (y0 < 1.0) & (own != 1)); ix = np.full(len(P), -1); ix[k] = np.arange(len(k)); t = ix[T]; t = t[(t >= 0).all(1)]; P = P0 + (P - P0) * ends[:, None]; P[k] += w[k][:, None] * (spread(P[k], t, P[k], .022, twice=True) - P[k]); ends = np.ones(len(P))
        s.armed = S(-.018, .018, dT - dA) * (dA < .04); s.armed[isarm & (low > .9)] = 1; return P0 + (P - P0) * ends[:, None]

    def much(s, part, L=None, y=None):
        """how much muscle he has there, as a share of Mateo's"""
        q = s.own.get('muscle')
        if not q: return 1.
        if part != 'trunk': return q.get(part, 1.)
        f = q.get('belly', 1.) + (q.get('breast', 1.) - q.get('belly', 1.)) * S(1.235, 1.265, L.y); return f + (q.get('back', 1.) - f) * S(62, 100, L.a)

    # ---- the muscles and bones. Angle, height, half width, how proud (the last two in millimetres)
    def lay_trunk(s, L, L2, m, b, th):
        T = s.trunk; F = lambda x, y, *r: (float(T.ang(x, y)), y, *r); B = lambda x, y, *r: (float(T.ang(x, y, True)), y, *r); a, y = L.a, L.y; P = L.P; ax, fr, bk = P[:, 0], 1 - S(75, 105, a), S(80, 110, a)
        # the breast muscle: a plate from breast bone and collar bone out to the arm, its lower edge clear, its upper one lost under the collar bone
        low = np.interp(ax, [0, .015, .035, .060, .085, .105, .122, .138, .150], [1.281, 1.272, 1.2625, 1.2585, 1.2600, 1.2665, 1.2780, 1.2960, 1.3180]); up = np.interp(ax, [0, .05, .10, .15], [1.392, 1.398, 1.402, 1.392]); pl = S(low - .006, low + .022, y) ** .8 * (1 - S(1.318, up, y) ** 1.2 * .80) * S(.003, .034, ax) ** .8 * (1 - S(.128, .160, ax) * .35) * fr * (1 - S(up - .006, up + .012, y)); L.plate(m * 9.5 * pl * (.86 + .14 * g(ax, .090, .045)))
        L.line(F(.035, low.min() - .003, 9, -.8), F(.075, 1.252, 9, -1.6), F(.110, 1.262, 8, -1.8), F(.130, 1.280, 8, -1.4), k=m)
        L.line(F(0, 1.392, 7, -.6), F(0, 1.345, 7.5, -2.6), F(0, 1.285, 7.5, -2.4), F(0, 1.262, 9, -1.0), k=.6 * m + .4 * b)
        # the furrow between breast muscle and shoulder, widening to a small hollow under the collar bone
        L.line(F(.112, 1.408, 11, -3.2), F(.128, 1.385, 8, -2.6), F(.142, 1.355, 6.5, -2.2), F(.150, 1.330, 6, -1.6), k=m)
        # belly: the straight muscle in its sheath with the cross bands, the line down the middle, its outer edge; the rib arch
        L.muscle(F(.033, 1.246, 27, 1.8), F(.0335, 1.205, 31, 4.6), F(.0335, 1.150, 31, 4.6), F(.032, 1.095, 30, 4.0), F(.027, 1.03, 26, 3.2), F(.018, .96, 18, 2.0), p=.75, k=.85 * m)
        for h, k, t in ((1.2175, 1.9, .10), (1.1715, 2.2, .06), (1.1235, 1.8, .02)): L.line(F(.007, h, 7.5, -.5 * k), F(.020, h + t * .02, 8, -k), F(.045, h + t * .10, 8, -k), F(.060, h + t * .16, 8, -.4 * k), k=m)
        L.line(F(0, 1.255, 9, -1.0), F(0, 1.20, 8.5, -3.0), F(0, 1.115, 8, -3.0), F(0, 1.075, 4.5, -.8), F(0, 1.0, 5, -.5), k=m)
        L.line(F(.071, 1.222, 12, -1.0), F(.0735, 1.165, 15, -3.3), F(.0715, 1.105, 16, -3.9), F(.065, 1.045, 15, -3.1), F(.046, .985, 12, -1.4), k=m)
        rib = [(.006, 1.252), (.022, 1.232), (.045, 1.200), (.070, 1.165), (.093, 1.132), (.110, 1.108)]; L.line(*(F(x, h, 12., .85 * v) for (x, h), v in zip(rib, (.5, 1.7, 2.7, 3.2, 3.0, 1.6))), k=.5 + .35 * (b - 1)); L.line(*(F(x, h - .025, 18 + 8 * (th - 1), v) for (x, h), v in zip(rib, (-.3, -1.1, -2.1, -2.8, -2.7, -1.4))), k=.4 + .3 * m + .25 * (b - 1))
        # the slanting muscle of the flank, the saw on the ribs in front of the broad back muscle
        L.muscle((64, 1.185, 20, 1.8), (70, 1.130, 26, 3.4), (72, 1.085, 26, 5.0), (70, 1.055, 18, 3.6), k=m)
        for i in range(4): h = 1.2560 - .0265 * i; a0 = 47 + 2.6 * i; L.muscle((a0, h - .011, 7.5, .8), (a0 + 7, h - .003, 10, 3.0), (a0 + 17, h + .010, 10, 3.2), (a0 + 30, h + .026, 8, .8), k=m * (.55 + .5 * (th - 1)))
        # ribs, faint in a man who eats
        for i in range(7): h = 1.330 - .0245 * i; L.line((30, h - .030, 5.5, .25), (52, h - .014, 5.5, .5), (80, h + .012, 5.5, .5), (118, h + .040, 5.5, .4), (150, h + .052, 5.5, .2), k=th * b * (1 + .45 * (th - 1)))
        # hip bone: its front corner, the crest and the line down to the groin
        L.line(F(.108, 1.022, 11, 2.6), k=1 + .4 * (b - 1)); L.line((63, 1.030, 9, 1.0), (80, 1.050, 10, 1.6), (105, 1.058, 10, 1.4), (130, 1.050, 10, .8), k=1 + .4 * (b - 1))
        L.line((74, 1.060, 11, -2.2), F(.112, 1.043, 11, -3.6), F(.098, 1.008, 11, -5.4), F(.077, .974, 11, -5.2), F(.050, .945, 10, -3.0), k=.6 * m + .4 * b)
        # collar bones: an S lying flat, thick at both ends; the pit of the throat between them, the hollows over and under them, the breast bone's upper edge
        L.line(F(.0145, 1.4145, 7.5, 3.4), F(.030, 1.4190, 5.6, 4.6), F(.055, 1.4230, 5.0, 4.8), F(.085, 1.4265, 5.0, 4.2), F(.112, 1.4310, 5.6, 3.4), F(.138, 1.4350, 7.0, 2.6), k=b); L.line(F(.040, 1.4400, 9, -1.8), F(.065, 1.4440, 10, -4.4), F(.090, 1.4460, 10, -3.8), F(.112, 1.4470, 10, -1.6), k=b)
        L.line(F(.035, 1.4040, 9, -1.6), F(.070, 1.4080, 9, -2.2), F(.105, 1.4120, 10, -2.0), k=b); L.line(F(0, 1.4210, 8.5, -5.0), k=b); L.line(F(0, 1.392, 9, 1.0), k=b)
        # ---- the back. The furrow of the spine, and in it the points of the vertebrae
        L.line(B(0, 1.405, 10, -.8), B(0, 1.350, 9.5, -4.4), B(0, 1.270, 9.0, -5.4), B(0, 1.190, 8.5, -5.2), B(0, 1.110, 8.5, -6.2), B(0, 1.050, 9.5, -5.4), B(0, 1.000, 11, -2.2), k=.35 + .65 * m)
        L.line(B(0, 1.4390, 12, 2.6), k=b); [L.line(B(0, 1.412 - .0262 * i, 5.5, .5 + .18 * (i > 9)), k=b * max(th - .4, 0) * 1.6) for i in range(15)]
        L.muscle(B(.024, 1.000, 20, 2.0), B(.031, 1.050, 26, 5.4), B(.035, 1.110, 28, 6.6), B(.036, 1.170, 26, 5.0), B(.034, 1.235, 22, 3.6), B(.030, 1.300, 18, 1.8), k=m)
        # hood muscle: the slope of the shoulders, and its sheet between the blades down to a point
        L.muscle(B(.030, 1.4740, 20, 1.5), B(.060, 1.4560, 22, 3.4), B(.100, 1.4380, 20, 3.4), B(.140, 1.4260, 14, 1.4), k=m); hood = np.interp(y, [1.185, 1.25, 1.31, 1.37, 1.42, 1.45], [.004, .022, .042, .074, .125, .150]); L.plate(3.0 * m * bk * (1 - S(hood - .010, hood + .010, ax)) * S(1.175, 1.215, y) * (1 - S(1.44, 1.47, y)) * S(.002, .016, ax))
        # shoulder blade: its spine, its inner edge, the point below; on it the muscles that turn the arm; under it the round muscle and the broad one
        L.line(B(.070, 1.3700, 7, 1.0), B(.095, 1.3830, 7.5, 2.4), B(.125, 1.3980, 8, 2.6), B(.150, 1.4120, 8, 2.0), k=b); L.line(B(.073, 1.385, 8, -1.2), B(.0655, 1.345, 8, -3.0), B(.0655, 1.300, 8, -3.4), B(.074, 1.262, 8, -2.6), B(.086, 1.240, 9, -1.2), k=.5 * b + .5 * m)
        L.muscle(B(.142, 1.3600, 14, 2.0), B(.118, 1.3430, 24, 6.0), B(.096, 1.3150, 26, 6.6), B(.082, 1.2760, 18, 4.0), k=m); L.line(B(.082, 1.2550, 12, 2.4), k=b)
        L.muscle(B(.141, 1.3150, 14, 3.0), B(.124, 1.2900, 18, 5.2), B(.100, 1.2590, 14, 2.6), k=m); L.muscle((112, 1.310, 20, 5.0), (116, 1.265, 28, 6.4), (122, 1.215, 30, 5.6), (133, 1.160, 28, 3.6), (146, 1.105, 22, 1.4), k=m)
        L.line(B(.088, 1.222, 9, -1.2), B(.112, 1.236, 9, -1.8), B(.130, 1.254, 9, -1.4), k=m); L.line(B(.041, 1.004, 9, -2.6), k=.5 * m + .5 * b)
        # ---- in the skin itself, over the fat: navel with its hood, nipples
        q = np.hypot(ax / .0072, (y - 1.0915) / .0080); q2 = np.hypot(ax / .0042, (y - 1.0935) / .0036); L.field(-1.6 * g(ax, 0, .017) * g(y, 1.0915, .017) * m); L2.field((-3.2 * np.exp(-q ** 1.8) - 2.8 * np.exp(-q2 ** 2) + 1.3 * g(ax, 0, .0085) * g(y, 1.1030, .0045)) * fr)
        q = np.hypot(ax - NIPPLE[0], y - NIPPLE[1]) * 1000; L2.field((.55 * (1 - S(7, 12, q)) + 1.9 * np.exp(-(q / 2.7) ** 2.6)) * fr)

    def lay_arm(s, L, L2, m, b, th):
        # shoulder muscle: three heads that come together on the outside of the arm; the end of the collar bone and the blade over it
        L.muscle((-22, 1.402, 16, 2.6), (6, 1.375, 24, 6.0), (34, 1.340, 25, 7.0), (60, 1.305, 19, 5.6), (80, 1.272, 9, 2.0), k=m); L.muscle((70, 1.418, 20, 2.6), (84, 1.380, 25, 5.6), (90, 1.335, 26, 7.0), (90, 1.298, 18, 5.4), (88, 1.262, 7, 1.6), k=m); L.muscle((196, 1.392, 18, 3.0), (168, 1.368, 25, 5.4), (142, 1.335, 25, 6.4), (116, 1.300, 17, 4.6), (96, 1.270, 8, 1.6), k=m); L.line((60, 1.4180, 12, 1.4), (120, 1.4180, 12, 1.4), k=b)
        # upper arm: the two-headed muscle in front, the one under it showing on the outside, the three-headed one behind with its flat tendon
        L.muscle((-22, 1.342, 13, 2.0), (-12, 1.300, 22, 6.0), (-6, 1.258, 28, 8.6), (-3, 1.222, 26, 7.0), (2, 1.192, 13, 3.0), (8, 1.170, 6, 1.0), k=m); L.muscle((66, 1.262, 10, 2.0), (60, 1.228, 15, 4.6), (46, 1.196, 12, 3.0), k=m); L.muscle((-118, 1.335, 16, 3.0), (-140, 1.292, 26, 7.0), (-150, 1.250, 26, 6.6), (-164, 1.210, 15, 2.4), k=m); L.muscle((150, 1.332, 14, 3.0), (138, 1.290, 23, 7.2), (144, 1.248, 21, 5.6), (162, 1.212, 11, 1.8), k=m); L.muscle((-118, 1.235, 13, 2.6), (-130, 1.205, 11, 2.0), k=m)
        L.line((176, 1.248, 10, -1.0), (180, 1.215, 11, -2.0), (180, 1.190, 9, -.6), k=m); L.line((-68, 1.300, 8, -1.6), (-74, 1.250, 8, -2.6), (-80, 1.205, 8, -1.4), k=m)
        # elbow: its point, the two knobs, the dimple beside, the crook in front
        L.line((180, 1.1690, 9.5, 4.8), k=b); L.line((-104, 1.1800, 9, 4.2), k=b); L.line((112, 1.1840, 8, 1.6), k=b); L.line((140, 1.1740, 7, -2.2), k=b); L.line((-140, 1.1740, 8, -2.6), k=b); L.line((-20, 1.1840, 9, -1.8), (4, 1.1760, 10, -2.6), (16, 1.1600, 8, -1.8), k=m)
        # forearm: the long muscle that springs above the elbow and gives the outer curve, the ones that lift the hand, the ones that close it, the edge of the bone behind
        L.muscle((66, 1.228, 9, 2.0), (52, 1.192, 16, 6.2), (36, 1.150, 20, 7.6), (22, 1.105, 17, 5.6), (10, 1.055, 9, 2.0), (6, 1.010, 5, .8), k=m); L.muscle((92, 1.180, 11, 2.6), (84, 1.140, 18, 5.4), (78, 1.095, 17, 4.6), (74, 1.045, 10, 1.8), (66, .995, 5, .8), k=m); L.muscle((122, 1.168, 9, 2.0), (116, 1.125, 15, 4.4), (110, 1.080, 14, 3.4), (104, 1.025, 8, 1.4), k=m)
        L.muscle((-78, 1.182, 12, 3.0), (-66, 1.140, 24, 6.6), (-64, 1.095, 24, 6.0), (-58, 1.045, 14, 2.6), (-50, .990, 7, .8), k=m); L.muscle((-120, 1.168, 11, 2.6), (-124, 1.120, 18, 5.0), (-130, 1.065, 14, 3.0), (-138, 1.005, 8, 1.2), k=m); L.line((176, 1.150, 5.5, -.6), (168, 1.105, 5.5, -1.8), (164, 1.040, 5.5, -1.2), (160, .985, 6, -.3), k=.5 * m + .5 * b)
        L.muscle((58, 1.010, 8, .8), (42, .985, 11, 2.2), (22, .960, 8, 1.2), k=m); L.line((-46, 1.000, 3.2, .4), (-46, .965, 3.0, 1.3), (-48, .935, 3.0, 1.2), k=m); L.line((-22, 1.000, 3.2, .3), (-24, .965, 3.0, .9), (-26, .935, 3.0, .8), k=m); L.line((138, .9480, 8.5, 2.6), k=b)

    def lay_leg(s, L, L2, m, b, th):
        # thigh: the four-headed muscle with its two bellies over the knee, the inner one lower than the outer; the long band outside; the ones behind, whose tendons stand at both sides of the hollow of the knee
        L.muscle((8, .840, 26, 3.0), (5, .760, 34, 6.0), (2, .680, 31, 6.0), (0, .610, 19, 3.0), (0, .560, 11, 1.0), k=m); L.muscle((60, .820, 28, 3.0), (54, .730, 40, 6.6), (46, .650, 34, 7.4), (36, .588, 20, 5.2), (28, .553, 9, 1.4), k=m); L.muscle((-46, .730, 16, 2.0), (-44, .660, 25, 5.6), (-42, .600, 27, 8.0), (-38, .562, 22, 6.6), (-30, .532, 10, 2.0), k=m)
        L.muscle((-86, .820, 38, 4.0), (-82, .740, 30, 4.0), (-78, .660, 16, 1.6), k=m); L.muscle((146, .800, 28, 4.0), (144, .700, 30, 6.0), (134, .600, 18, 3.6), (118, .535, 7, 3.4), (108, .490, 6, 2.4), k=m); L.muscle((-152, .800, 28, 4.0), (-150, .700, 30, 6.0), (-140, .600, 17, 3.6), (-128, .535, 7, 3.6), (-112, .480, 6, 2.0), k=m); L.line((92, .780, 9, -1.0), (92, .660, 9, -2.2), (88, .560, 9, -1.8), k=m); L.line((-60, .760, 9, -.8), (-66, .660, 9, -2.0), (-72, .590, 9, -2.2), k=m)
        # the furrows between them, which is what shows from some steps away: on both sides of the middle belly, and the long strap muscle's way from the hip bone across to the inside of the knee
        L.line((36, .800, 18, -.6), (31, .730, 18, -1.9), (24, .660, 16, -2.3), (15, .595, 13, -1.8), (10, .560, 11, -.5), k=m); L.line((-19, .720, 16, -.5), (-21, .665, 16, -1.7), (-18, .605, 13, -2.1), (-13, .565, 11, -.8), k=m); L.line((-8, .860, 20, -.6), (-34, .790, 20, -1.9), (-60, .710, 19, -2.5), (-74, .630, 17, -2.2), (-86, .560, 14, -.9), k=m)
        # knee: the cap, a rounded shield; its band down to the knob on the shin; the soft pads beside it; the two knuckles of the thigh bone; the hollow behind
        q = np.hypot(((L.a + 180) % 360 - 180) * L.m / .0230, (L.y - .5080 - .003 * 0) / .0265); L.plate(b * 5.2 * (1 - S(.45, 1.25, q))); L.line((0, .5450, 11, -1.8), k=m); L.line((0, .4830, 7, 1.6), (0, .4600, 6.5, 2.2), (2, .4440, 8, 3.2), k=b); L.muscle((26, .4770, 9, 1.8), k=m); L.muscle((-26, .4770, 9, 1.8), k=m)
        L.line((46, .5120, 11, -1.8), (42, .4860, 10, -1.2), k=b); L.line((-46, .5120, 11, -1.7), (-42, .4860, 10, -1.1), k=b); L.line((-82, .5080, 20, 2.6), k=b); L.line((84, .5060, 19, 2.0), k=b); L.line((104, .4580, 9.5, 3.2), k=b); L.line((180, .5350, 18, -1.4), (180, .5000, 19, -3.4), (180, .4720, 12, -1.6), k=m)
        # calf: the two bellies, the inner one longer and lower, each ending in a clear edge; the flat muscle under them showing at both sides; the shin's own muscle, the edge of the shin bone and its bare inner face
        L.muscle((-148, .478, 15, 3.0), (-142, .430, 27, 7.4), (-138, .385, 32, 9.4), (-140, .345, 28, 8.0), (-146, .312, 15, 2.6), k=m, p=.8); L.muscle((148, .474, 14, 3.0), (142, .430, 25, 6.8), (138, .392, 27, 7.6), (142, .358, 22, 5.6), (150, .332, 11, 1.8), k=m, p=.8)
        L.muscle((-104, .400, 10, 1.6), (-112, .330, 14, 3.4), (-128, .275, 13, 3.4), (-148, .225, 9, 1.4), k=m); L.muscle((112, .400, 10, 2.0), (116, .330, 14, 3.8), (128, .275, 13, 3.4), (150, .225, 9, 1.4), k=m)
        L.muscle((26, .440, 9, 2.0), (22, .395, 16, 5.4), (17, .345, 17, 5.6), (11, .290, 13, 4.0), (0, .225, 8, 2.4), (-14, .165, 5, 2.0), (-24, .125, 4.5, 1.6), k=m); L.muscle((74, .435, 8, 1.6), (72, .380, 14, 4.0), (76, .310, 13, 3.6), (88, .240, 9, 2.0), (106, .170, 6, 1.6), (118, .120, 5, 1.4), k=m)
        L.line((-8, .425, 4.5, 1.6), (-9, .340, 4.5, 1.8), (-14, .260, 4.8, 1.2), (-26, .190, 6, .4), k=b); L.line((-40, .420, 13, -1.0), (-42, .330, 13, -2.4), (-46, .240, 12, -1.8), k=b)
        # heel cord with the hollows beside it
        L.muscle((180, .285, 16, 1.6), (180, .235, 13, 4.0), (180, .180, 10.5, 6.0), (180, .130, 9.5, 6.6), (180, .095, 11, 5.0), (180, .070, 14, 3.0), k=.4 + .6 * m, p=.9); L.line((134, .175, 9, -1.6), (134, .125, 11, -4.8), (132, .095, 11, -3.6), k=b); L.line((-134, .175, 9, -1.4), (-134, .125, 11, -4.4), (-134, .095, 11, -3.4), k=b)

    def feet(s, P, P0, T, h, h2, m, b):
        """toes with their joints, pads and nails, the cords on the back of the foot, the ankle bones. Worked out in the foot's own frame: u along it, v across it (small on the inner side), y up"""
        r = np.radians(9)
        WEB = (.122, .126, .122, .114, .106)      # where the toes of the net part; TOES says where they should
        for q in (1, -1):
            to = lambda P: np.stack([P[:, 0] * q * np.sin(r) + P[:, 2] * np.cos(r), P[:, 0] * q * np.cos(r) - P[:, 2] * np.sin(r), P[:, 1]], 1); back = lambda Q: np.stack([(Q[:, 0] * np.sin(r) + Q[:, 1] * np.cos(r)) * q, Q[:, 2], Q[:, 0] * np.cos(r) - Q[:, 1] * np.sin(r)], 1); k = np.flatnonzero((P0[:, 0] * q > 0) & (P0[:, 1] < .13)); at = np.full(len(P), -1); at[k] = np.arange(len(k)); t = at[T]; t = t[(t >= 0).all(1)]; F = to(P0[k]); n = len(k); toe = np.full(n, -1)
            for u0 in (.112, .1175, .1235, .130):        # each toe on its own as far back as it hangs apart from the others
                a = t[(F[t, 0] > u0).all(1)]; _, c = sp.csgraph.connected_components(sp.coo_matrix((np.ones(3 * len(a)), (a.ravel(), a[:, [1, 2, 0]].ravel())), (n, n)), directed=False)
                for i in np.unique(c[np.unique(a)]):
                    j = c == i; w = np.ptp(F[j, 1])
                    if w < (.034 if F[j, 1].mean() < .125 else .0215) and j.sum() > 12: toe[j & (toe < 0)] = int(np.abs(np.array([x[2] for x in TOES]) - np.interp(.5, [0, 1], [F[j, 1].min(), F[j, 1].max()])).argmin())
            new = F.copy(); held = toe >= 0
            for i, (web, line, v_, tip) in enumerate(TOES):
                j = np.flatnonzero(toe == i); f = F[j]; bins = np.linspace(f[:, 0].min(), f[:, 0].max(), 9); mid = (bins[1:] + bins[:-1]) / 2; w = np.clip(np.digitize(f[:, 0], bins) - 1, 0, 7); c = np.array([[(f[w == e][:, d].min() + f[w == e][:, d].max()) / 2 if (w == e).any() else np.nan for d in (1, 2)] for e in range(8)]); ok = np.isfinite(c[:, 0]); L = np.array(line); cu = np.linspace(L[0, 0], L[-1, 0], 200); D = PchipInterpolator(L[:, 0], L[:, 1:])(cu); ut = L[-1, 0]; end = f[:, 0].max(); u = web + (f[:, 0] - WEB[i]) * (tip - web) / (end - WEB[i])
                C = np.stack([np.interp(u, cu, D[:, d]) for d in range(4)], 1); old = np.stack([np.interp(f[:, 0], mid[ok], c[ok, d]) for d in (0, 1)], 1); d = f[:, 1:] - old; ph = np.arctan2(d[:, 0] / C[:, 2], d[:, 1] / C[:, 3]); e = 2.3; rr = (np.abs(np.sin(ph)) ** e + np.abs(np.cos(ph)) ** e) ** (-1 / e); g_ = np.stack([u, C[:, 0] + C[:, 2] * np.sin(ph) * rr, C[:, 1] + C[:, 3] * np.cos(ph) * rr], 1)
                x = u > ut; d3 = np.stack([(u[x] - ut) / (tip - ut), (f[x, 1] - old[x, 0]) / C[x, 2], (f[x, 2] - old[x, 1]) / C[x, 3]], 1); l = (np.abs(d3) ** 2.2).sum(1) ** (1 / 2.2) + 1e-9; d3 /= l[:, None]; g_[x] = np.stack([ut + d3[:, 0] * (tip - ut), C[x, 0] + d3[:, 1] * C[x, 2], C[x, 1] + d3[:, 2] * C[x, 3]], 1); new[j] = g_
            # what lies between the toes and the middle of the foot goes along smoothly
            D = new - F; still = (F[:, 0] < .072) | (F[:, 2] > .085); K, A = stiff(P0[k], t); K = (K @ sp.diags(1 / A) @ K).tocsr(); free = ~(held | still); D[free] = splu((K[free][:, free] + sp.diags(1e-9 * np.ones(free.sum()))).tocsc()).solve(-(K[free][:, ~free] @ D[~free])); F2 = F + D
            for _ in range(6): M = K; break
            P[k] += (back(F2) - P0[k]) * (1 - S(.095, .125, P0[k, 1]))[:, None]; N = normals(P, T)[k]; F2 = to(P[k]); top = S(.15, .55, N[:, 1])
            def cord(way, sig, hh, only=top):
                w = np.array(way); a = np.concatenate([np.linspace(w[e], w[e + 1], 40) for e in range(len(w) - 1)]); d, i = cKDTree(a[:, :2]).query(F2[:, :2]); return np.exp(-(d / sig) ** 2) * np.interp(i, np.linspace(0, len(a) - 1, len(hh)), hh) * only
            z = 1.15 * m * cord([(-.022, .1500), (.030, .1370), (.095, .1185), (.128, .1165)], .0032, (.6e-3, 2.0e-3, 2.2e-3, 1.2e-3, .4e-3))
            for v0, v1, u1, u2 in ((.1520, .1410, .092, .118), (.1545, .1555, .087, .112), (.1565, .1690, .081, .105), (.1580, .1810, .073, .095)): z = np.maximum(z, m * cord([(-.018, v0), (.030, (v0 + v1) / 2 - .001), (u1, v1), (u2, v1)], .0026, (.3e-3, 1.1e-3, 1.5e-3, 1.4e-3, .4e-3)))
            for v0, v1 in ((.1300, .1290), (.1490, .1485), (.1635, .1630), (.1755, .1755)): z -= .0011 * m * cord([(.050, v0), (.096, v1)], .0042, (0, 1, 1, .4))
            for i, (web, line, v_, tip) in enumerate(TOES):                      # knuckles, and the folds of skin over them
                for e, a in ((1, .9), (2, .5)): z += .0011 * a * b * np.exp(-(((F2[:, 0] - line[e][0]) / .0050) ** 2 + ((F2[:, 1] - line[e][1]) / .0060) ** 2)) * top * (toe == i)
            spots = [((-.050, .0930), -1, .0145, .0046), ((-.066, .0800), 1, .0135, .0046)]                                     # the ankle bones: (z, y), side, how wide, how proud: the inner one higher and further forward
            for (zz, yy), side, sig, hh in spots: j = np.flatnonzero((np.abs(P[k, 2] - zz) < .006) & (np.abs(P[k, 1] - yy) < .006)); c = P[k][j[np.argmax(P[k][j, 0] * q * side)]]; d = P[k] - c; z += b * hh * np.exp(-(np.hypot(np.hypot(d[:, 1] / 1.25, d[:, 2]), d[:, 0] * .5) / sig) ** 2) * (d[:, 0] * q * side > -.02)
            for (zz, yy), side, sig, hh in (((.030, .040), -1, .012, .0022), ((-.012, .018), 1, .010, .0020), ((.012, .024), -1, .020, -.0030)): j = np.flatnonzero((np.abs(P[k, 2] - zz) < .006) & (np.abs(P[k, 1] - yy) < .006)); c = P[k][j[np.argmax(P[k][j, 0] * q * side)]]; z += b * hh * np.exp(-(np.linalg.norm(P[k] - c, axis=1) / sig) ** 2)
            h[k] += z * (1 - S(.115, .13, P[k, 1])); s.nail = getattr(s, 'nail', {})
            # nails: a plate, a little domed, set in a fold of skin at its root and sides, its free edge standing over the tip
            for i, (web, line, v_, tip) in enumerate(TOES):
                j = np.flatnonzero((toe == i) & (F2[:, 2] > line[-1][2])); wide, long_, nip = NAILS[i]; c = line[-1][1]; u1 = tip - .0022; a = (F2[j, 1] - c) / wide; e = (u1 - F2[j, 0]) / long_; root = 1 - .16 * a ** 2; on = (1 - S(.90, 1.02, np.abs(a))) * S(-.02, .03, e) * (1 - S(root - .05, root + .03, e)); rim = np.exp(-((np.abs(a) - 1.06) / .13) ** 2) * S(-.1, .2, e) * (1 - S(1., 1.2, e)) + np.exp(-((e - root - .10) / .12) ** 2) * (1 - S(1., 1.2, np.abs(a))); h2[k[j]] += nip * (.70 * on * (1.1 - .45 * a ** 2) + 1.05 * rim) * 1e-3 - .7e-3 * nip * np.exp(-((np.abs(a) - .97) / .05) ** 2) * (e > 0) * (e < 1); s.nail[(q, i)] = (k[j], on)
        return P

    def build(s, P0, T, own, low, ends, muscle=1., bone=1., fat=1., pad=0., wasted=0., fit=0, late=True):
        """his skin. fit: how many times the envelope is corrected so that the finished outline has the sheet's measures"""
        for it in range(fit + 1):
            P = s.envelope(P0, T, own, low, ends); N = normals(P, T); h, h2 = np.zeros(len(P)), np.zeros(len(P)); A = s.armed; y = P[:, 1]; th = 1 + wasted
            on = (y > .93) & (A < .98); L, L2 = Lay(s.trunk, np.abs(P) * [1, 0, 0] + P * [0, 1, 1], on), Lay(s.trunk, np.abs(P) * [1, 0, 0] + P * [0, 1, 1], on); s.lay_trunk(L, L2, muscle * s.much('trunk', L), bone, th); w = (1 - A) * S(.935, .985, y) * (1 - S(1.462, 1.490, y)); L.done(h, w); L2.done(h2, w)
            for q in (1, -1):
                on = (A > .02) & (P[:, 0] * q > 0) & (y > .90); L, L2 = Lay(s.arm[q], P, on), Lay(s.arm[q], P, on); s.lay_arm(L, L2, muscle * s.much('arm'), bone, th); L.done(h, A * S(.926, .950, y)); L2.done(h2, A)
                on = (own == 2) & (P[:, 0] * q > 0) & (y > .05); L, L2 = Lay(s.leg[q], P, on), Lay(s.leg[q], P, on); s.lay_leg(L, L2, muscle * s.much('leg'), bone, th); w = (1 - S(.76, .86, y)) * S(.095, .120, y); L.done(h, w); L2.done(h2, w)
            P = s.feet(P, P0, T, h, h2, muscle, bone); N = normals(P, T); y = P[:, 1]; r = np.interp(y, *np.array(FAT).T) * (1 - .35 * A) * np.where(y < .05, .55, 1); h = spread(P, T, h, r * fat * s.own.get('fat', 1.)); Q = P + N * h[:, None]
            if it < fit: s.correct(Q, own)
        own2 = own[T]; k = ((own2 == 0).any(1)) & ((own2 == 1).any(1)) & (P0[T, 1].mean(1) < 1.345); d = cKDTree(Q[np.unique(T[k])]).query(Q)[0]; t = T[(d[T] < .040).all(1)]; k, t = np.unique(t, return_inverse=True); Q[k] += np.exp(-(d[k] / .015) ** 2)[:, None] * (spread(Q[k], t.reshape(-1, 3), Q[k], .010) - Q[k])
        t = t.reshape(-1, 3); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); M = sp.csr_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(k),) * 2); M = sp.diags(1 / np.asarray(M.sum(1)).ravel()) @ M; w = np.exp(-(d[k] / .008) ** 2)[:, None]   # where the arm's skin runs into the side's the triangles were squeezed to slivers: they are drawn apart again
        for _ in range(30): Q[k] += w * .5 * (M @ Q[k] - Q[k])
        N = normals(Q, T); return Q + N * h2[:, None] if late else Q

    def correct(s, P, own):
        """where the muscles have carried the outline beyond the sheet's measure (or it falls short), the envelope under them gives way"""
        y = P[:, 1]
        def meas(l, k, rng, cols):
            X, Z = P[k, 0] * l.side, P[k, 2]; b = np.round((y[k] - l.y[0]) / .001).astype(int); n = len(l.y)
            for c, v, sign in (('out', X, 1), ('in_', -X, 1), ('front', Z, 1), ('back', -Z, -1)):
                if c not in cols: continue
                top = np.full(n, -9.); ok = (b >= 0) & (b < n); np.maximum.at(top, b[ok], v[ok]); from scipy.ndimage import maximum_filter1d as mx; top = mx(top, 9); w = s.want[id(l)][c]; tgt = {'out': l.x + w, 'in_': w - l.x, 'front': w, 'back': -w}[c]; e = np.where((top > -8) & (l.y > rng[0]) & (l.y < rng[1]), tgt - top, 0); e = gaussian_filter1d(np.clip(e, -.012, .012), 9); setattr(l, c, getattr(l, c) + .9 * e * sign)
        meas(s.trunk, np.flatnonzero((own == 0) & (y > .98)), (1.02, 1.29), ('out',)); s.trunk.in_ = s.trunk.out.copy(); meas(s.trunk, np.flatnonzero((own == 0) & (y > .98)), (1.02, 1.40), ('front', 'back'))
        for q in (1, -1): k = np.flatnonzero((own == 1) & (P[:, 0] * q > 0)); meas(s.arm[q], k, (.96, 1.335), ('out',)); meas(s.arm[q], k, (.96, 1.28), ('in_',)); meas(s.arm[q], k, (.96, 1.33), ('front', 'back')); k = np.flatnonzero((own == 2) & (P[:, 0] * q > 0)); meas(s.leg[q], k, (.13, .78), ('out', 'in_', 'front', 'back'))


#        each toe: where it parts from its neighbour; its joints from the knuckle to the middle of its tip (u, v, y, half width, half height); v of its middle; where it ends
TOES = [(.1275, [(.098, .1175, .0270, .0190, .0190), (.130, .1165, .0170, .0148, .0150), (.146, .1160, .0138, .0160, .0132), (.1530, .1160, .0128, .0158, .0118)], .117, .1690),
        (.1335, [(.100, .1410, .0250, .0110, .0130), (.124, .1405, .0232, .0088, .0090), (.142, .1402, .0140, .0082, .0082), (.1530, .1400, .0098, .0089, .0088)], .1405, .1640),
        (.1280, [(.094, .1560, .0240, .0105, .0125), (.116, .1560, .0215, .0084, .0088), (.133, .1555, .0130, .0078, .0080), (.1435, .1545, .0092, .0085, .0084)], .1565, .1540),
        (.1190, [(.086, .1705, .0220, .0102, .0118), (.106, .1705, .0190, .0082, .0086), (.121, .1695, .0118, .0076, .0078), (.1305, .1680, .0088, .0083, .0080)], .1710, .1405),
        (.1100, [(.076, .1845, .0190, .0105, .0112), (.095, .1850, .0158, .0084, .0084), (.109, .1838, .0106, .0078, .0076), (.1175, .1815, .0082, .0082, .0074)], .1850, .1270)]
NAILS = [(.0098, .0150, 1.0), (.0052, .0090, .8), (.0049, .0082, .75), (.0046, .0074, .7), (.0040, .0060, .65)]       # half width, length, how thick
NIPPLE = (.1005, 1.2965)


def belongs(P, T, W):
    """what each point is part of: 0 trunk, 1 arm, 2 leg. Bone weights bleed over the pit of the arm, so there it goes by how the mesh hangs together below the fold"""
    y = P[:, 1]; aw = W[:, [*ARM[1], *ARM[-1]]].sum(1); lw = W[:, [*LEG[1], *LEG[-1]]].sum(1); k = (y > .90) & (y < 1.318); t = T[k[T].all(1)]; n = len(P); _, c = sp.csgraph.connected_components(sp.coo_matrix((np.ones(3 * len(t)), (t.ravel(), t[:, [1, 2, 0]].ravel())), (n, n)), directed=False); own = np.where(aw > .5, 1, 0)
    for i in np.unique(c[k]): m = k & (c == i); own[m] = int(np.median(aw[m]) > .5) if m.sum() > 30 else own[m]
    return np.where((y < .90) & (aw < .5) & (lw > .3), 2, own)


def ends(P, W, own, roof):
    """how far each point follows his measures: not at all at the neck's ring, the wrists, the seat, the feet and in the roof of the armpit, whose hollow stays as it is"""
    y = P[:, 1]; ax = np.abs(P[:, 0]); fw = W[:, [*FOOT[1], *FOOT[-1]]].sum(1); leg = (1 - S(.77, .90, y)) * S(.075, .120, y) * (1 - S(.35, .8, fw) * (1 - S(.10, .13, y))); w = np.choose(own, [S(.93, 1.01, y) * (1 - S(1.452, 1.482, y)), S(.934, .966, y), leg])
    return w * roof


def hollow(P, N):
    """1 everywhere but in the roof of the armpit"""
    y, ax = P[:, 1], np.abs(P[:, 0]); r = (N[:, 1] < -.45) & (y > 1.30) & (y < 1.37) & (ax > .125) & (ax < .172) & (P[:, 2] > -.070) & (P[:, 2] < -.015); return S(.004, .026, cKDTree(P[r]).query(P)[0])


def size(m):
    """how long an edge may be at a place (metres): finest at toes, nipples and navel, fine over collar bones, chest, knees, ankles, coarse where cloth always lies"""
    y, ax, z = m[:, 1], np.abs(m[:, 0]), m[:, 2]; r = np.full(len(m), .0165); r = np.where((y > 1.395) & (y < 1.46) & (z > -.05), .0105, r); r = np.where((y > 1.05) & (y < 1.40) & (z > .03) & (ax < .15), .0130, r); r = np.where((y > 1.29) & (y < 1.38) & (ax > .12) & (ax < .18), .0110, r); r = np.where((y > .44) & (y < .56), .0125, r)
    r = np.where(y < .13, .0095, r); r = np.where((y < .035) & (z > .03), .0050, r); r = np.where((y > .80) & (y < .98) & (ax < .17), .024, r); r = np.where(np.hypot(ax - NIPPLE[0], y - NIPPLE[1]) + (z < 0) < .014, .0045, r); return np.where(np.hypot(ax, y - 1.092) + (z < 0) < .014, .0045, r)


def ready(z, most=46000, say=print, build=None):
    """from the finished person (person.py) his body's mesh, smooth and clean, brought near his measures and cut fine: the light mesh is the first `nl` points (`no` own points, triangles `tl`) of the dense one"""
    G = np.array([-1., 1., -1.]); nh = int(z['nh']); O = z['O'] * G; T = z['I'][(z['I'] >= nh).all(1)] - nh; n = len(z['P']) - nh; X = np.concatenate([z['W'][nh:], z['F'][nh:].reshape(n, -1), z['part'][nh:, None], z['ao'][nh:, None], z['cone'][nh:]], 1); s = Skin(z['P'][nh:], T, z['UV'][nh:], X)
    hd = set(map(tuple, np.round(z['P'][:nh] / 2e-5).astype(np.int64))); ring = np.array([tuple(v) in hd for v in np.round(s.P / 2e-5).astype(np.int64)]); W = np.zeros((len(s.P), 56)); W[s.of] = s.X[:, :56]; y = s.P[:, 1]; rim = (W[:, [*ARM[1], *ARM[-1]]].sum(1) > .5) & (y < .9235); held = np.flatnonzero(ring | rim); at = s.P[held].copy()
    s.flip(8); s.P = spread(s.P, s.T, s.P, np.where((y < .10) | (y > 1.46), .004, .013), stay=(ring | rim).astype(float), twice=True); own = belongs(s.P, s.T, W); low = 1 - S(1.304, 1.316, s.P[:, 1]); roof = hollow(s.P, normals(s.P, s.T)); s.P = Man(O, build).envelope(s.P, s.T, own, low, ends(s.P, W, own, roof)); s.P[held] = at; s.flip(6); s.X = np.concatenate([s.X, np.eye(3)[own][s.of], low[s.of, None], roof[s.of, None]], 1)
    s.refine(size, most, keep=lambda P: (P[:, 1] > 1.488) | ((P[:, 1] < .9235) & (P[:, 1] > .9215))); nl, no, tl = len(s.P), len(s.UV), s.t.copy(); say('light mesh', nl, 'points', len(tl), 'triangles'); s.finer(); X = np.zeros((len(s.P), s.X.shape[1])); X[s.of] = s.X; W = X[:, :56]; own = X[:, -5:-2].argmax(1); s.X = s.X[:, :-5]
    return dict(s=s, W=W, own=own, low=X[:, -2], ends=ends(s.P, W, own, X[:, -1]), O=O, held=held, at=at, nl=nl, no=no, tl=tl)


# ---------------------------------------------------------------- into his file, and what the light mesh leaves out as a relief
def put(z, st, P):
    """the finished light mesh in place of the body in z (the head and everything of it stays to the last bit); normals are the dense surface's own"""
    s, nh, no = st['s'], int(z['nh']), st['no']; n = no; of = s.of[:no]; N = normals(P, s.T); X = s.X[:no]; Q = P[of]; NN = N[of].copy(); key = {tuple(v): i for i, v in enumerate(np.round(z['P'][:nh] / 2e-5).astype(np.int64))}       # at the neck the head's normals hold for both
    for i, v in enumerate(np.round(Q / 2e-5).astype(np.int64)):
        if Q[i, 1] > 1.48 and tuple(v) in key: NN[i] = z['N'][key[tuple(v)]]
    I = z['I'][(z['I'] < nh).all(1)]; cat = lambda a, b: np.concatenate([a[:nh], b]); w = X[:, :56].clip(0); w /= w.sum(1, keepdims=True); z.update(P=cat(z['P'], Q), N=cat(z['N'], NN), UV=cat(z['UV'], s.UV[:no]), W=cat(z['W'], w), F=cat(z['F'], X[:, 56:74].reshape(n, 6, 3)), part=cat(z['part'], np.round(X[:, 74])), ao=cat(z['ao'], X[:, 75]), cone=cat(z['cone'], X[:, 76:80]), WH=weights(z, st, P), I=np.concatenate([I, st['tl'] + nh]).astype(z['I'].dtype)); return z


def weights(z, st, P):
    """WH: 26 bones and the ten joints between (HELP), for every point of him; the hands' columns are added to the two hands"""
    s, no, nl = st['s'], st['no'], st['nl']; one = np.zeros(nl, int); one[s.of[:no]] = np.arange(no); h = z['W'][:int(z['nh'])]; h = np.c_[h[:, :26], np.zeros((len(h), 10))]; return np.concatenate([h, hang(P[:nl], s.of[st['tl']], s.X[one, :56], st['own'][:nl], st['O'], st['held'][st['held'] < nl])[s.of[:no]]])


def raster(UV, t, W):
    """which triangle covers each picture element, and where in it: ids (-1: none), two weights"""
    p = np.stack([UV[:, 0] * W - .5, (1 - UV[:, 1]) * W - .5], 1)[t]; lo = np.ceil(p.min(1) - 1e-6).astype(int).clip(0, W - 1); hi = np.floor(p.max(1) + 1e-6).astype(int).clip(0, W - 1); w, h = (hi - lo + 1).clip(0).T; n = w * h; T = np.repeat(np.arange(len(t)), n); o = np.arange(n.sum()) - np.repeat(np.cumsum(n) - n, n); x, y = lo[T, 0] + o % np.maximum(w[T], 1), lo[T, 1] + o // np.maximum(w[T], 1)
    a, b, c = p[T, 0], p[T, 1], p[T, 2]; cr = lambda u, v: u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; q = np.stack([x, y], 1); A = cr(b - a, c - a); A = np.where(np.abs(A) < 1e-12, 1e12, A); wa, wb = cr(b - q, c - q) / A, cr(c - q, a - q) / A; ok = (wa > -1e-4) & (wb > -1e-4) & (wa + wb < 1.0001); ids = np.full((W, W), -1); A2 = np.zeros((W, W, 2), 'f4'); ids[y[ok], x[ok]] = T[ok]; A2[y[ok], x[ok]] = np.stack([wa, wb], 1)[ok]; return ids, A2


def relief(z, st, P, W=2048):
    """form.npy: how the dense surface's normal leans from the light mesh's, along the picture (first) and up it (second): n = n_light + Tu f0 + Tv f1, Tu and Tv the unit directions in which U and V grow"""
    from scipy.ndimage import distance_transform_edt
    s, nh, no = st['s'], int(z['nh']), st['no']; UV = z['UV'][nh:]; U = np.concatenate([UV, (UV[s.pair[:, 0]] + UV[s.pair[:, 1]]) / 2]); N = normals(P, s.T); ids, ab = raster(U, s.t, W); m = ids >= 0; i = ids[m]; w = np.concatenate([ab[m], 1 - ab[m].sum(1, keepdims=True)], 1); nd = (N[s.of[s.t[i]]] * w[..., None]).sum(1); nd /= np.linalg.norm(nd, axis=1, keepdims=True)
    l = i % len(st['tl']); tl = st['tl'][l]; q = (U[s.t[i]] * w[..., None]).sum(1); a, b, c = UV[tl[:, 0]], UV[tl[:, 1]], UV[tl[:, 2]]; cr = lambda u, v: u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; A = cr(b - a, c - a); A = np.where(np.abs(A) < 1e-14, 1e-14, A); wa, wb = cr(b - q, c - q) / A, cr(c - q, a - q) / A; lw = np.stack([wa, wb, 1 - wa - wb], 1); LN = z['N'][nh:]; nl = (LN[tl] * lw[..., None]).sum(1); nl /= np.linalg.norm(nl, axis=1, keepdims=True)
    Q = z['P'][nh:]; e1, e2 = Q[tl[:, 1]] - Q[tl[:, 0]], Q[tl[:, 2]] - Q[tl[:, 0]]; d1, d2 = b - a, c - a; unit = lambda v: v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-20); Tu, Tv = unit((e1 * d2[:, 1:] - e2 * d1[:, 1:]) / A[:, None]), unit((e2 * d1[:, :1] - e1 * d2[:, :1]) / A[:, None]); M = np.stack([Tu, Tv, -nd], 2); det = np.linalg.det(M); bad = np.abs(det) < .05; M[bad] = np.eye(3); f = np.linalg.solve(M, -nl[..., None])[:, :2, 0]; f[bad] = 0; f = np.clip(f, -.9, .9)
    out = np.zeros((W, W, 2), 'f4'); out[m] = f; d, (r, k) = distance_transform_edt(~m, return_indices=True); g_ = (~m) & (d < 6); out[g_] = out[r[g_], k[g_]]; print('relief: leaning', np.percentile(np.hypot(*f.T), [50, 90, 99, 99.9]).round(3)); return out


def on(z, say=print, fit=3, own=None, **k):
    """the whole of it: his finished person with the new body, and what is needed for the relief and for his other states"""
    st = ready(z, say=say, build=own); m = Man(st['O'], own); P = m.build(st['s'].P, st['s'].T, st['own'], st['low'], st['ends'], fit=fit, **k); P[st['held']] = st['at']; return put(z, st, P), st, m, P


# ---------------------------------------------------------------- how the skin goes with the bones
# Joints that exist for the skin only, each turned part of the way from one bone to the next (source/main/055zzz7q works them out once a draw): a shoulder that lifts 140 degrees does so in three steps of 45,
# and a step of 45 costs the flesh hardly any thickness, where one of 140 pinches it flat. The first pair is the shoulder blade, which in life goes along with about a third of the arm's lift.
#        name        from the bone  to the bone   how much of the turn    about which place (his left side; None: the joint itself)   and carried how far (inwards, up, forwards) and rolled how much (radians) by the time the arm is right up:
#        the two shoulder rows were found by a search, hand in hand with the weights (shoulder()), and settled by eye: the numbers at which the skin round the shoulder is stretched and creased least, all told, in the
#        poses of ARM_UP, with two things given: by the time the arm is right up the collar bone's outer end has risen 4 to 5 cm, as it does in life, and an arm lifted to the front rolls the blade too: its lower
#        tip swings outwards round the ribs (some 30 degrees), so the flank runs up into the arm. An arm lifted to the side does that by itself
HELP = [('blade', 1, (3, 5), .237, (.1252, 1.4020, -.0540), (.006, .046, .008, .55)), ('shoulder', 1, (3, 5), .583, (.1719, 1.3680, -.0320), (.014, .054, .014, .36)), ('elbow', (3, 5), (4, 6), .5, None, None), ('hip', 0, (7, 9), .5, None, None), ('knee', (7, 9), (8, 10), .5, None, None)]


def helpers(O):
    """the ten of them in the order of their places (26..35): from, to, how much, about where"""
    out = []
    for nm, a, b, f, c, up in HELP:
        for i, q in ((0, 1), (1, -1)): out.append((a if np.isscalar(a) else a[i], b[i], f, np.array(c) * [q, 1, 1] if c else O[b[i]].copy(), (-q * up[0], up[1], up[2], q * up[3]) if up else (0., 0., 0., 0.)))
    return out


def along(P, T, zero, one, even=.35):
    """0 where `zero` holds, 1 where `one` does, and between them over the skin as evenly as it can: what share of a joint's turn each point takes"""
    k = np.flatnonzero(~(zero | one)); fix = np.flatnonzero(zero | one); K, A = stiff(P, T); K2 = (K @ sp.diags(1 / A) @ K).tocsr(); x = one.astype(float); h = lambda M: splu((M[k][:, k] + sp.diags(np.full(len(k), 1e-9))).tocsc()).solve(-(M[k][:, fix] @ x[fix])); r = np.zeros(len(P)); r[fix] = x[fix]; r[k] = even * h(K2.tocsr()).clip(-.02, 1.02) + (1 - even) * h(K.tocsr()); return r.clip(0, 1)


def steps(f, knots):
    """a share of the turn as weights on the steps before and after it"""
    w = np.zeros((len(f), len(knots)))
    for i in range(len(knots)): w[:, i] = np.interp(f, knots, np.eye(len(knots))[i])
    return w


#        how far the arm is turned at the shoulder (his left; about x, y, z, radians: x is up in front), and how much it counts
ARM_UP = [((-.57, 0, 0), .4), ((-1.14, .05, 0), .5), ((-1.5, .09, 0), .6), ((-2.0, .15, 0), .8), ((-2.43, .16, -.06), 1.), ((-2.93, .25, -.07), .9), ((.52, 0, .08), .3), ((0, 0, 1.2), .4), ((-.5, 0, 1.9), .4), ((0, 0, 2.5), .3)]


def across(P, T, own):
    """from each point straight through the flesh to the skin on the other side, where there is one within 16 cm: pairs of points"""
    N = normals(P, T); out = []
    for i, k in enumerate(cKDTree(P).query_ball_point(P, .16)):
        k = np.array(k); d = P[k] - P[i]; l = np.linalg.norm(d, axis=1); ok = (l > .02) & (own[k] == own[i]) & (N[k] @ N[i] < -.3); ok[ok] = -(d[ok] @ N[i]) > .93 * l[ok]
        if ok.any(): out.append((i, k[ok][np.argmin(l[ok])]))
    return np.array(out)


def shoulder(P, T, w, J, free, own, rounds=70, steps=12, smooth=3., thick=.3):
    """how much of trunk, blade, shoulder and arm (the four columns of w, where to begin) each point round his left shoulder hangs on, so that in the poses of ARM_UP every small patch of skin keeps its
    shape, and arm and shoulder their thickness (across()), as nearly as four turning parts allow (each patch is laid as well as it goes on where it was at rest, then the shares are moved downhill, and so on). J the joint of the arm; free: the points that may change"""
    from scipy.spatial.transform import Rotation; turn = lambda v: Rotation.from_rotvec(v).as_matrix(); n = len(P); X = np.zeros((len(ARM_UP), 4, n, 3)); K = sp.coo_matrix(stiff(P, T)[0]); k = K.row < K.col; I, Q_, c = K.row[k], K.col[k], np.maximum(-K.data[k], 1e-3); a_ = across(P, T, own); I, Q_, c = np.r_[I, a_[:, 0]], np.r_[Q_, a_[:, 1]], np.r_[c, np.full(len(a_), thick)]; m = len(I)
    for i, (v, _) in enumerate(ARM_UP):
        v = np.array(v); th = np.linalg.norm(v); R = turn(v); X[i, 0] = P; X[i, 3] = (P - J) @ R.T + J
        for b, (_, _, _, f, at, up) in enumerate(HELP[:2]): at = np.array(at); X[i, 1 + b] = (P - at) @ (turn(np.array([0, 0, up[3] * S(.5, 2.4, abs(v[0]))])) @ turn(v * f)).T + (1 - f) * at + f * (R @ (at - J) + J) + np.array([-up[0], up[1], up[2]]) * S(.5, 2.4, th)
    B = sp.coo_matrix((np.r_[np.ones(m), -np.ones(m)], (np.r_[np.arange(m), np.arange(m)], np.r_[I, Q_])), (m, n)).tocsr(); inc = abs(B).T; d0 = B @ P; L = B.T @ sp.diags(c) @ B; even = sp.diags(1 / np.maximum(np.asarray(inc @ np.ones(m)).ravel(), 1)) @ (B.T @ B); even = (even.T @ even).tocsr(); still = w.copy(); lo = np.log(w.clip(1e-4)); g1, g2, q = np.zeros_like(lo), np.zeros_like(lo), 0
    def shares(): v = np.exp(lo - lo.max(1, keepdims=True)); v /= v.sum(1, keepdims=True); v[~free] = still[~free]; return v
    for r in range(rounds):
        w = shares(); aim = []
        for x in X: U, s_, V = np.linalg.svd((inc @ ((c[:, None] * (B @ np.einsum('nb,bni->ni', w, x)))[:, :, None] * d0[:, None, :]).reshape(m, 9)).reshape(n, 3, 3)); e = np.ones((n, 3)); e[:, 2] = np.sign(np.linalg.det(U @ V)); R = (U * e[:, None, :]) @ V; aim.append(B.T @ (c[:, None] * np.einsum('eij,ej->ei', (R[I] + R[Q_]) / 2, d0)))
        for _ in range(steps):
            w = shares(); g = smooth * 40 * (even @ w)
            for x, a, (_, much) in zip(X, aim, ARM_UP): g += 2e4 * much * np.einsum('bni,ni->nb', x, L @ np.einsum('nb,bni->ni', w, x) - a)
            g = w * (g - (g * w).sum(1, keepdims=True)); g[~free] = 0; q += 1; g1 = .9 * g1 + .1 * g; g2 = .99 * g2 + .01 * g * g; lo = lo - .05 * g1 / (1 - .9 ** q) / (np.sqrt(g2 / (1 - .99 ** q)) + 1e-6)
    return shares()


def hang(P, T, W, own, O, held=()):
    """the weights of the skin: 26 bones and the ten joints between them. P, T the welded body, W the weights it had (which still tell trunk from neck, shin from foot)"""
    y = P[:, 1]; n = len(P); out = np.zeros((n, 36)); arms = [*ARM[1], *ARM[-1]]; rest = [b for b in range(26) if b not in arms and b not in (7, 8, 9, 10, 22, 23, 24, 25)]; tr = W[:, rest].copy(); sm = tr.sum(1); tr += S(1.455, 1.40, y)[:, None] * (spread(P, T, tr, .012) - tr); tr = tr.clip(0) + 1e-9 * (np.array(rest) == 1); tr /= tr.sum(1, keepdims=True); left = np.ones(n)
    X = [P[:, 0] * q for q in (1, -1)]; sh, hp = [], []
    for i, q in enumerate((1, -1)):
        side = P[:, 0] * q > 0; el = O[4 if q > 0 else 6]; kn = O[8 if q > 0 else 10]; a = (own == 1) & side; l = (own == 2) & side
        f = along(P, T, ~a & ((X[i] < .072) | (y < 1.165) | (y > 1.462)), a & (y < 1.258)); s = steps(f, [0, .30, .62, 1]); near = np.flatnonzero((X[i] > 0) & (y > 1.10) & (y < 1.505) & (own != 2)); ix = np.full(n, -1); ix[near] = np.arange(len(near)); t = ix[T]; t = t[(t >= 0).all(1)]; m_ = np.array([q, 1, 1]); t = t if q > 0 else t[:, ::-1]
        x_, y_, a_ = X[i][near], y[near], a[near]; s[near] = shoulder(P[near] * m_, t, s[near], O[3 if q > 0 else 5] * m_, ~((x_ < .055) | (~a_ & (y_ < 1.150)) | (y_ > 1.490) | (a_ & (y_ < 1.205))), a_); fore = [4, 18, 19] if q > 0 else [6, 20, 21]; up, dn = (3, 4) if q > 0 else (5, 6); z = P[:, 2] - el[2]
        e = np.zeros(n); k = np.flatnonzero(a & (y < 1.27)); ix = np.full(n, -1); ix[k] = np.arange(len(k)); t = ix[T]; t = t[(t >= 0).all(1)]; hi = np.interp(z, [-.04, -.02, .0, .04], [.040, .050, .054, .050]); lo = np.interp(z, [-.045, -.030, .0, .04], [.006, -.022, -.046, -.052]); e[k] = along(P[k], t, (y > el[1] + hi)[k], (y < el[1] + lo)[k]); v = steps(e, [0, .5, 1]); r = W[:, fore].clip(1e-9); r /= r.sum(1, keepdims=True)
        out[:, 26 + i] += s[:, 1]; out[:, 28 + i] += s[:, 2]; out[:, up] += s[:, 3] * v[:, 0]; out[:, 30 + i] += s[:, 3] * v[:, 1]; out[:, fore] += (s[:, 3] * v[:, 2])[:, None] * r; left -= s[:, 1:].sum(1)
        th, shn, ft, to = (7, 8, 22, 23) if q > 0 else (9, 10, 24, 25); h = along(P, T, ~side & (y < 1.02) | (y > 1.015) | a | (np.abs(P[:, 0]) < .004) & (y > .80), side & (own == 2) & (y < .745), 1.); h[~side] = 0; s = steps(h, [0, .5, 1]); z = P[:, 2] - kn[2]; k = np.flatnonzero(l & (y < .70)); ix = np.full(n, -1); ix[k] = np.arange(len(k)); t = ix[T]; t = t[(t >= 0).all(1)]; e = np.zeros(n)
        hi = np.interp(z, [-.05, 0, .05], [.055, .070, .085]); lo = np.interp(z, [-.05, 0, .05], [-.055, -.052, -.046]); e[k] = along(P[k], t, (y > kn[1] + hi)[k], (y < kn[1] + lo)[k]); v = steps(e, [0, .5, 1]); g_ = [shn, ft, to]; r = W[:, g_].clip(1e-9); r[y > .16] = [1, 0, 0]; r /= r.sum(1, keepdims=True)
        out[:, 32 + i] += s[:, 1]; out[:, th] += s[:, 2] * v[:, 0]; out[:, 34 + i] += s[:, 2] * v[:, 1]; out[:, g_] += (s[:, 2] * v[:, 2])[:, None] * r; left -= s[:, 1:].sum(1)
    out[:, rest] += left.clip(0)[:, None] * tr; out = out.clip(0); out /= out.sum(1, keepdims=True)
    out = (out - np.sort(out, 1)[:, -5:-4]).clip(0); out /= out.sum(1, keepdims=True)      # the game reads four a point: the fifth is taken off them all, so that nothing jumps where one falls away and another comes in
    if len(held): out[held, :26] = W[held, :26]; out[held, 19] += W[held, 26:41].sum(1); out[held, 21] += W[held, 41:56].sum(1); out[held, 26:] = 0; out[held] /= out[held].sum(1, keepdims=True)
    return out


# ---------------------------------------------------------------- his other states: how a fat, a starved and a strong man differ in form (girth itself comes from his food, 055zzp)
#        what             middle (his left side)     how far it reaches (x, y, z)   how thick, m    sinks by its weight, m
SOFT = [('belly', (.030, 1.045, .085), (.075, .058, .060), .0110, .0030), ('upper belly', (.035, 1.150, .090), (.070, .050, .060), .0050, .0020), ('flank', (.120, 1.050, .000), (.034, .034, .060), .0100, .0045), ('small of the back', (.085, 1.040, -.090), (.045, .030, .050), .0060, .0030),
        ('breast', (.088, 1.283, .085), (.044, .034, .045), .0095, .0070), ('back fold', (.110, 1.225, -.075), (.040, .030, .045), .0050, .0035), ('back of the arm', (.200, 1.265, -.100), (.030, .055, .035), .0045, .0010), ('inside of the thigh', (.045, .800, .000), (.035, .075, .060), .0045, .0010), ('knee', (.095, .545, .025), (.035, .025, .040), .0030, .0010)]
LEAN = [('flank', (.110, 1.105, .010), (.040, .085, .080), -.0045, 0), ('belly', (.025, 1.085, .095), (.070, .070, .060), -.0095, 0), ('above the collar bone', (.085, 1.452, -.010), (.034, .012, .025), -.0045, 0), ('temple of the shoulder', (.120, 1.385, .040), (.020, .024, .030), -.0040, 0), ('inside of the thigh', (.055, .780, .000), (.040, .090, .055), -.0070, 0),
        ('front of the thigh', (.105, .700, .060), (.045, .100, .040), -.0050, 0), ('seat', (.080, .900, -.110), (.050, .045, .050), -.0090, 0), ('hip bone', (.108, 1.022, .062), (.020, .026, .028), .0025, 0), ('rim of the hip', (.128, 1.035, .015), (.022, .020, .055), .0015, 0), ('corner of the shoulder', (.178, 1.432, -.040), (.018, .010, .022), .0030, 0), ('edge of the blade', (.085, 1.330, -.110), (.014, .065, .030), .0030, 0), ('corner of the blade', (.105, 1.262, -.115), (.020, .022, .030), .0040, 0)]

#        what is too large, or lies on too much else, for steps of his skin's points: places in space that swell, for skin, shirt and beard alike (055zzp soft(); mateo.json, layers.soft).
#        middle (his left side), how far it reaches, how far it goes (outwards, up, forwards), all in metres
FIELD = dict(fat=[((0, 1.095, .10), (.140, .130, .13), (0, -.002, .034)), ((0, 1.045, .11), (.110, .055, .10), (0, -.012, .012)), ((.125, 1.060, .00), (.055, .070, .09), (.015, -.005, 0)), ((.05, 1.13, -.10), (.10, .12, .08), (0, 0, -.013)),      # belly, its apron, flank, back
                  ((0, 1.499, .052), (.044, .020, .040), (0, -.008, .004)), ((.054, 1.538, .040), (.024, .034, .040), (.0060, -.001, .002)), ((.046, 1.572, .070), (.022, .024, .030), (.0035, -.001, .0035)), ((.055, 1.465, -.005), (.035, .045, .050), (.007, 0, 0))],      # under the chin, jaw, cheek, neck
             thin=[((.046, 1.562, .066), (.015, .022, .024), (-.0028, 0, -.0020)), ((.064, 1.632, .052), (.016, .018, .022), (-.0026, 0, 0))])      # cheek, temple


def bodies(P, N, table):
    """soft bodies laid over (or taken out of) the skin, on both sides"""
    d = np.zeros_like(P); X = np.abs(P) * [1, 0, 0] + P * [0, 1, 1]
    for _, c, r, much, sag in table: w = np.exp(-(((X - c) / r) ** 2).sum(1) ** 1.3 * .9)[:, None]; d += w * (N * much + np.array([0, -sag, 0]))
    return d


def states(z, st, man, P):
    """L_fat, L_thin, L_strong: how far each point of the light mesh goes in each. The rings at neck and wrist and the feet's soles stay"""
    s, nh, no = st['s'], int(z['nh']), st['no']; of = s.of[:no]; T = s.T; y = P[:, 1]; still = np.ones(len(P)); still[y < .10] = 0; still *= S(.10, .16, y); d = cKDTree(P[st['held']]).query(P)[0]; still *= S(.004, .040, d); N = normals(P, T); a = (s.P, T, st['own'], st['low'], st['ends']); out = {}
    for nm, k, table in (('fat', dict(muscle=.12, bone=.35, fat=2.1), SOFT), ('thin', dict(muscle=.80, bone=1.9, fat=.62, wasted=1.), LEAN), ('strong', dict(muscle=1.55, bone=1.0, fat=.92), [])):
        D = man.build(*a, fit=0, **k) - P + bodies(P, N, table)
        nv = 1 - np.exp(-((P[:, 0] / .020) ** 2 + ((y - 1.0925) / .020) ** 2) ** 2) * (P[:, 2] > 0) * (1 if nm == 'thin' else .5); D[:, :2] *= nv[:, None]      # the navel keeps its form: it only goes in and out with the belly
        if nm == 'fat':      # and no lean man's furrows are left on belly and breast bone
            D = np.stack([spread(P, T, D[:, c], np.full(len(P), .006)) for c in range(3)], 1); w = S(.02, .05, P[:, 2]) * S(1.000, 1.030, y) * (1 - S(1.330, 1.390, y)) * (1 - S(.075, .125, np.abs(P[:, 0]))) * nv
            for _ in range(2): Q = P + D; D += w[:, None] * (spread(P, T, Q, np.full(len(P), .016)) - Q)
        D *= still[:, None]; D *= np.minimum(1, .022 / (np.linalg.norm(D, axis=1, keepdims=True) + 1e-9)); e = np.zeros((len(z['P']), 3)); e[nh:] = D[of]; out['L_' + nm] = e; print('  ', nm, 'moves the skin by', np.percentile(np.linalg.norm(D, axis=1), [50, 90, 99, 100]).round(4) * 1000, 'mm')
    return out
