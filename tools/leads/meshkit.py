"""Small mesh tools shared by the lead-character builders (numpy only; no Blender here).

Everything works on a welded, indexed triangle mesh: P (n,3) positions, I (m,3) indices.
"""
import json, struct
import numpy as np


def read_glb(path):
    b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]
    return json.loads(b[20:20 + n]), b[28 + n:]


def accessor(g, raw, i):
    a = g['accessors'][i]
    ct = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[a['componentType']]
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    v = g['bufferViews'][a['bufferView']]
    out = np.frombuffer(raw, ct, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], k)
    return out.astype(float) if ct == '<f4' else out.astype(int)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def pchip(xk, yk):
    """Monotone cubic through the knots (Fritsch-Carlson): no overshoot, so nothing bulges between landmarks."""
    xk, yk = np.asarray(xk, float), np.asarray(yk, float)
    h, d = np.diff(xk), np.diff(yk) / np.diff(xk)
    m = np.zeros(len(xk)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(xk) - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])

    def f(x):
        x = np.asarray(x, float); i = np.clip(np.searchsorted(xk, x) - 1, 0, len(h) - 1); t = (x - xk[i]) / h[i]
        t2, t3 = t * t, t * t * t
        y = (2 * t3 - 3 * t2 + 1) * yk[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * yk[i + 1] + (t3 - t2) * h[i] * m[i + 1]
        y = np.where(x < xk[0], yk[0] + (x - xk[0]) * m[0], y)
        return np.where(x > xk[-1], yk[-1] + (x - xk[-1]) * m[-1], y)
    return f


def edges_of(I):
    E = np.sort(I[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2), axis=1)
    return np.unique(E, axis=0)


class Smoother:
    def __init__(self, n, I):
        self.E = edges_of(I); self.n = n
        self.deg = np.bincount(self.E.ravel(), minlength=n).astype(float); self.deg[self.deg == 0] = 1

    def mean(self, X):
        out = np.zeros_like(X); a, b = self.E[:, 0], self.E[:, 1]
        for k in range(X.shape[1]): out[:, k] = np.bincount(a, X[b, k], self.n) + np.bincount(b, X[a, k], self.n)
        return out / self.deg[:, None]

    def run(self, X, w, iters, lam=.5, mu=None):
        """Laplacian (mu None) or Taubin smoothing, weighted per vertex by w."""
        X = X.copy(); w = np.asarray(w)[:, None]
        for _ in range(iters):
            X += lam * w * (self.mean(X) - X)
            if mu: X += mu * w * (self.mean(X) - X)
        return X


def normals(P, I):
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    fn = np.cross(b - a, c - a); N = np.zeros_like(P)
    for k in range(3):
        for j in range(3): N[:, j] += np.bincount(I[:, k], fn[:, j], len(P))
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)


def slice_extent(P, axis, at, half, cols):
    s = np.abs(P[:, axis] - at) < half
    q = P[s][:, cols]
    return (q.min(0), q.max(0), int(s.sum())) if s.sum() > 5 else (None, None, int(s.sum()))


def nearest(Q, X, k=1, cell=.02):
    """The k nearest of X for each row of Q: indices (len(Q), k) and distances. Brute force in blocks; no scipy here."""
    idx = np.zeros((len(Q), k), int); dist = np.zeros((len(Q), k)); X2 = (X * X).sum(1)
    for s in range(0, len(Q), 2048):
        q = Q[s:s + 2048]; d = (q * q).sum(1)[:, None] + X2[None] - 2 * q @ X.T
        j = np.argpartition(d, min(k, d.shape[1] - 1), axis=1)[:, :k]; e = np.take_along_axis(d, j, 1); o = np.argsort(e, axis=1)
        idx[s:s + 2048] = np.take_along_axis(j, o, 1); dist[s:s + 2048] = np.sqrt(np.maximum(np.take_along_axis(e, o, 1), 0))
    return idx, dist
