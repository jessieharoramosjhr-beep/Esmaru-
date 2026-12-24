"""Lays a lead's head out on its own square picture, with most of the room given to the face.

The base's own layout gives the nose 1.6 pixels a millimetre on a 2048 picture; this one gives the face, nose, eyes and
lips 7 to 10, enough for pores and single brow hairs. The face, ears and front of the neck are one piece; the scalp and
nape are another, with the seam under the hair; the mouth, teeth, tongue and eye sockets take small patches."""
from leadkit import *
from scipy.sparse.linalg import splu
import scipy.sparse.csgraph as cg
SIZE = 2048
BACK = (6, 6, 536)                                                        # corner and side of the scalp's square, pixels, v up
PATCH = dict(mouth=(552, 8, 1000, 300), tongue=(552, 310, 760, 548), teeth=(770, 310, 1180, 420), socket=(1010, 8, 1200, 200), lash=(1190, 310, 1640, 450))
FACE = (4, 556, 1640)                                                     # corner and width of the face's piece


def area2(X, I): u, v = X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]; return u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]
def pieces(n, I): e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); return cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)[1]


def relax(P, I, UV, scale, iters=60, sew=None):
    """lay the skin flat again at the size we ask for (scale, per point): as rigid as possible (Liu et al. 2008), each
    triangle turned and moved as a whole, starting from the layout it has. sew: pairs of points held together, so the
    lips and lids can't slide over each other"""
    n = len(P); a, b, c = (P[I[:, k]] for k in range(3)); s = scale[I].mean(1); e1 = b - a; l = np.linalg.norm(e1, axis=1); x = e1 / l[:, None]; e2 = c - a; nn = np.cross(e1, e2); y = np.cross(nn / (np.linalg.norm(nn, axis=1)[:, None] + 1e-15), x)
    q = np.zeros((len(I), 3, 2)); q[:, 1, 0] = l; q[:, 2, 0] = (e2 * x).sum(1); q[:, 2, 1] = (e2 * y).sum(1); q *= s[:, None, None]; cot = np.zeros((len(I), 3))
    for k in range(3): u, v = q[:, (k + 1) % 3] - q[:, k], q[:, (k + 2) % 3] - q[:, k]; cot[:, k] = np.clip((u * v).sum(1) / (np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]) + 1e-15), .02, 20)
    r, cc, w = [], [], []
    for k in range(3): i, j = I[:, (k + 1) % 3], I[:, (k + 2) % 3]; g = cot[:, k] / 2; r += [i, j, i, j]; cc += [j, i, i, j]; w += [-g, -g, g, g]
    if sew is not None: i, j = sew.T; g = np.full(len(i), 4.); r += [i, j, i, j]; cc += [j, i, i, j]; w += [-g, -g, g, g]
    L = (sp.coo_matrix((np.concatenate(w), (np.concatenate(r), np.concatenate(cc))), shape=(n, n)).tocsc() + sp.identity(n, format='csc') * 1e-9).tolil(); L[0, 0] += 1; f = splu(L.tocsc()); X = UV.copy()
    if np.median(area2(X, I)) < 0: X[:, 0] *= -1
    want = q[:, 1, 0] * q[:, 2, 1]; X *= np.sqrt(want.sum() / np.abs(area2(X, I)).sum()); X -= X[0]
    for _ in range(iters):
        t = X[I]; C = np.zeros((len(I), 2, 2)); B = np.zeros((n, 2))
        for k in range(3): i, j = (k + 1) % 3, (k + 2) % 3; C += cot[:, k][:, None, None] * np.einsum('ni,nj->nij', t[:, i] - t[:, j], q[:, i] - q[:, j])
        th = np.arctan2(C[:, 1, 0] - C[:, 0, 1], C[:, 0, 0] + C[:, 1, 1]); co, si = np.cos(th), np.sin(th)
        for k in range(3):
            i, j = (k + 1) % 3, (k + 2) % 3; d = q[:, i] - q[:, j]; g = (cot[:, k] / 2)[:, None] * np.stack([co * d[:, 0] - si * d[:, 1], si * d[:, 0] + co * d[:, 1]], 1)
            for m in range(2): B[:, m] += np.bincount(I[:, i], g[:, m], n) - np.bincount(I[:, j], g[:, m], n)
        X = f.solve(B)
    return X, area2(X, I) / want


def seams(p, t):
    """pairs across the closed mouth and the two eye openings: each edge point and the one facing it"""
    e = np.sort(t[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), axis=1); E, k = np.unique(e, axis=0, return_counts=True); b = E[k == 1]; n = len(p); lab = cg.connected_components(sp.coo_matrix((np.ones(len(b)), (b[:, 0], b[:, 1])), shape=(n, n)), directed=False)[1]; mid, cn = np.zeros(n), np.zeros(n)
    np.add.at(mid, t.ravel(), np.repeat(p[t].mean(1)[:, 1], 3)); np.add.at(cn, t.ravel(), 1); out = []
    for q in np.unique(lab[b[:, 0]]):
        v = np.unique(b[lab[b[:, 0]] == q])
        if np.ptp(p[v, 1]) > .03: continue                                 # the piece's own outer edge
        up = mid[v] / cn[v] > p[v, 1]; U, D = v[up], v[~up]
        for A, B in ((U, D), (D, U)): out += [(i, B[np.argmin(np.abs(p[B, 0] - p[i, 0]))]) for i in A]
    return np.array(out)


def lay_out(P, I, UV, part, ao, eyes):
    """new texture points for the head. Points on the new seam are stored twice: returns the texture points, the triangles
    and, for every point, which old point it is"""
    n = len(P); hd = part[I[:, 0]] == 0; T = I[hd]; x, y, z = P[T].mean(1).T; front = (z > -.030) & (y < 1.575) & (np.arctan2(np.abs(x), z + .02) < np.radians(118)); lab = pieces(n, T[front]); u, c = np.unique(lab[T[front][:, 0]], return_counts=True); front[front] = lab[T[front][:, 0]] == u[c.argmax()]
    v = np.unique(T[front]); re = np.full(n, -1); re[v] = np.arange(len(v)); t = re[T[front]]; p = P[v]; x, y, z = p.T; ss = smoothstep; bump = lambda q, r: np.exp(-((p - q) ** 2).sum(1) / r ** 2)
    s = np.interp(y, [1.34, 1.385, 1.41, 1.545, 1.575], [.5, .6, 1, 1, .6]) * (.55 + .45 * ss(-.005, .035, z)) + .4 * (bump([0, 1.474, .09], .024) + bump([.032, 1.506, .05], .022) + bump([-.032, 1.506, .05], .022) + bump([0, 1.440, .08], .027))
    e = np.minimum(*[np.linalg.norm(p - q[:3], axis=1) - q[3] for q in eyes]); s *= .12 + .88 * np.minimum(ss(.10, .30, ao[v]), ss(.0002, .0018, e) * .9 + .1); X, kept = relax(p, t, UV[v], s, 60, seams(p, t))   # the hidden inside of lids, lips and nostrils takes little room
    m = np.nonzero(np.abs(x) < .004)[0]; d = X[m[y[m].argmax()]] - X[m[y[m].argmin()]]; a = np.pi / 2 - np.arctan2(d[1], d[0]); X = X @ np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]).T; lo, hi = X.min(0), X.max(0); k = FACE[2] / (hi[0] - lo[0]); X = (X - lo) * k + [FACE[0], FACE[1]]
    print('face piece', (np.ptp(X, axis=0)).round(), 'px; pixels a millimetre', round(k / 1000 * np.sqrt(np.median(kept)), 2), 'top', X[:, 1].max().round(), 'turned over', int((kept <= 0).sum())); assert X[:, 1].max() < SIZE - 2
    new = np.r_[np.arange(n)]; uv = UV.copy(); uv[v] = X / SIZE; bk = T[~front]; w = np.unique(bk); both = w[np.isin(w, v)]; re = np.arange(n); re[both] = n + np.arange(len(both)); bk = re[bk]; new = np.r_[new, both]; uv = np.concatenate([uv, np.zeros((len(both), 2))]); w = np.unique(bk)
    d = P[new[w]] - [0, 1.50, -.02]; d /= np.linalg.norm(d, axis=1, keepdims=True); pole = np.array([0, .35, -1.]) / np.hypot(.35, 1); up = np.array([0, 1, .35]) / np.hypot(.35, 1); th = np.arccos(np.clip(d @ pole, -1, 1)); ph = np.arctan2(d @ up, -d[:, 0]); r = th / np.radians(150) / 2; uv[w] = (np.array(BACK[:2]) + BACK[2] * (.5 + np.stack([r * np.cos(ph), r * np.sin(ph)], 1))) / SIZE
    I = I.copy(); H = I[hd].copy(); H[~front] = bk; I[hd] = H; return uv, I, new


def patch(u, name): a, b, c, d = np.array(PATCH[name]) / SIZE; lo, hi = u.min(0), u.max(0); return np.array([a, b]) + (u - lo) / np.maximum(hi - lo, 1e-6) * [c - a, d - b]
