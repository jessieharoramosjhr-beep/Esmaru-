"""A small modelling kit for things that are measured and not guessed: a shape is a field of distances on a grid (millimetres),
built by adding and cutting simple bodies that melt into each other; the skin of it becomes a mesh. Used by tools/caves/bones.py.
numpy only; `fast_simplification` (pip) is used for thinning the mesh when it is there."""
import numpy as np
F = np.float32

def v(*a): return np.array(a, F)

class Vol:
    def __init__(s, lo, hi, h):
        s.lo, s.h = np.array(lo, F), h; s.n = np.ceil((np.array(hi, F) - s.lo) / h).astype(int) + 1
        s.ax = [s.lo[i] + h * np.arange(s.n[i], dtype=F) for i in range(3)]; s.D = np.full(s.n, 60., F)
    def _box(s, lo, hi):
        a = np.clip(np.floor((np.array(lo) - s.lo) / s.h).astype(int), 0, s.n - 1); b = np.clip(np.ceil((np.array(hi) - s.lo) / s.h).astype(int) + 1, 1, s.n)
        return tuple(slice(i, max(i + 1, j)) for i, j in zip(a, b))
    def _at(s, q): return np.meshgrid(*[s.ax[i][q[i]] for i in range(3)], indexing='ij', sparse=True)
    def add(s, sh, k=1.):
        f, lo, hi = sh; m = k * 1.5 + 2 * s.h; q = s._box(np.array(lo) - m, np.array(hi) + m); d = f(*s._at(q)); a = s.D[q]
        if k > 0: e = np.maximum(k - np.abs(a - d), 0) / k; s.D[q] = np.minimum(a, d) - e * e * k * .25
        else: s.D[q] = np.minimum(a, d)
        return s
    def cut(s, sh, k=1.):
        f, lo, hi = sh; m = k * 1.5 + 2 * s.h; q = s._box(np.array(lo) - m, np.array(hi) + m); d = -f(*s._at(q)); a = s.D[q]
        if k > 0: e = np.maximum(k - np.abs(a - d), 0) / k; s.D[q] = np.maximum(a, d) + e * e * k * .25
        else: s.D[q] = np.maximum(a, d)
        return s
    def both(s, *sh, k=1.):
        """the same on the other side (x mirrored)"""
        for q in sh: s.add(q, k); s.add(mir(q), k)
        return s
    def cutboth(s, *sh, k=1.):
        for q in sh: s.cut(q, k); s.cut(mir(q), k)
        return s
    def rough(s, amp, size, seed=1, oct=3):
        """a living surface is never even: soft noise on the distance"""
        r = np.random.default_rng(seed)
        for o in range(oct):
            g = np.maximum(2, np.ceil(s.n * s.h / (size / 2 ** o)).astype(int) + 2); a = r.uniform(-1, 1, g).astype(F)
            for i in range(3):
                t = np.arange(s.n[i]) * s.h / (size / 2 ** o); j = np.minimum(t.astype(int), g[i] - 2); w = (t - j).astype(F); w = w * w * (3 - 2 * w); sh = [1, 1, 1]; sh[i] = -1; w = w.reshape(sh)
                a = np.take(a, j, i) * (1 - w) + np.take(a, j + 1, i) * w
            s.D += a * amp / 1.8 ** o
        return s
    def sample(s, P, A=None):
        A = s.D if A is None else A; q = np.clip((P - s.lo) / s.h, 0, s.n - 1.001); i = q.astype(int); w = (q - i).astype(F); r = 0
        for c in range(8):
            o = [(c >> b) & 1 for b in range(3)]; r = r + A[i[:, 0] + o[0], i[:, 1] + o[1], i[:, 2] + o[2]] * np.prod([w[:, b] if o[b] else 1 - w[:, b] for b in range(3)], 0)
        return r
    def grad(s, P, e=None):
        e = e or s.h; g = np.stack([s.sample(P + d * e) - s.sample(P - d * e) for d in np.eye(3, dtype=F)], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-6)
    def mesh(s, tris=None):
        """surface nets: one point in every cell the skin goes through"""
        D = s.D; n = s.n - 1; I = D < 0; c = np.zeros(n, np.uint8)
        cor = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
        for i, j, k in cor: c += I[i:i + n[0], j:j + n[1], k:k + n[2]]
        cells = np.argwhere((c > 0) & (c < 8)); ids = np.full(n, -1, np.int32); ids[tuple(cells.T)] = np.arange(len(cells)); S = np.zeros((len(cells), 3), F); N = np.zeros(len(cells), F)
        for a in cor:
            for ax in range(3):
                if a[ax]: continue
                b = list(a); b[ax] = 1; da = D[tuple((cells + a).T)]; db = D[tuple((cells + b).T)]; m = (da < 0) != (db < 0); t = np.where(m, da / np.where(m, da - db, 1), 0); p = np.tile(np.array(a, F), (len(cells), 1)); p[:, ax] = t; S[m] += p[m]; N[m] += 1
        V = s.lo + (cells + S / N[:, None]) * s.h; Q = []
        for ax in range(3):
            b, d = (ax + 1) % 3, (ax + 2) % 3; lo = [slice(None)] * 3; hi = [slice(None)] * 3; lo[ax] = slice(0, -1); hi[ax] = slice(1, None); x = I[tuple(lo)] != I[tuple(hi)]; e = np.argwhere(x); e = e[(e[:, b] > 0) & (e[:, d] > 0) & (e[:, b] < n[b]) & (e[:, d] < n[d])]; ins = I[tuple(e.T)]
            def at(u, w): q = e.copy(); q[:, b] -= u; q[:, d] -= w; return ids[tuple(q.T)]
            q = np.stack([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], 1); q[~ins] = q[~ins][:, ::-1]; Q.append(q)
        Q = np.concatenate(Q); Q = Q[(Q >= 0).all(1)]; T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])
        for _ in range(2): V = V - s.grad(V) * s.sample(V)[:, None]
        if tris and len(T) > tris:
            import fast_simplification as fs
            V, T = fs.simplify((V * .1).astype(np.float64), np.ascontiguousarray(T, np.int32), target_count=int(tris), agg=6); V = (V * 10).astype(F); d = s.sample(V)[:, None]; V = V - s.grad(V) * np.clip(d, -s.h, s.h) * .8
        return V, T
    def shade(s, V, N, far=14.):
        """how much of the sky a point of the skin sees: hollows are dark"""
        o = np.ones(len(V), F); 
        for i in range(1, 7): t = far * (i / 6) ** 1.5; o -= np.clip(t - s.sample(V + N * t), 0, None) / t * (.30 / 1.25 ** i) * 1.15
        return np.clip(o, 0, 1)

def mir(sh): f, lo, hi = sh; return (lambda X, Y, Z: f(-X, Y, Z)), (-hi[0], lo[1], lo[2]), (-lo[0], hi[1], hi[2])

def rot(ax=0, ay=0, az=0):
    a, b, c = np.radians([ax, ay, az]); R = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); R = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]) @ R
    return (np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]) @ R).astype(F)

def ell(c, r, R=None, p=2.):
    """an egg; p above 2 makes it boxier"""
    c, r = np.array(c, F), np.array(r, F); m = float(max(r)) * (1 if R is None else 1.0)
    def f(X, Y, Z):
        x, y, z = X - c[0], Y - c[1], Z - c[2]
        if R is not None: x, y, z = R[0, 0] * x + R[1, 0] * y + R[2, 0] * z, R[0, 1] * x + R[1, 1] * y + R[2, 1] * z, R[0, 2] * x + R[1, 2] * y + R[2, 2] * z
        if p == 2.: k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2); return (k0 * (k0 - 1) / np.maximum(k1, 1e-5)).astype(F)
        k0 = (np.abs(x / r[0]) ** p + np.abs(y / r[1]) ** p + np.abs(z / r[2]) ** p) ** (1 / p); return ((k0 - 1) * float(min(r))).astype(F)
    e = r if R is None else np.array([m] * 3) ; return f, tuple(c - e), tuple(c + e)

def spline(P, n):
    """a smooth line through the given points (rows may carry radii behind the place)"""
    P = np.array(P, F); Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); o = []
    for i in range(len(P) - 1):
        a, b, c, d = Q[i:i + 4]; m = n if i < len(P) - 2 else n + 1
        for j in range(m): t = j / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o, F)

def tube(P, n=4, up=None):
    """a rod along a line: rows of x, y, z, r, or x, y, z, a, b with a across and b along `up` (flat bones, ribs, arches)"""
    Q = spline(P, n) if len(P) > 2 and n > 1 else np.array(P, F); flat = Q.shape[1] > 4; U = None if up is None else np.array(up, F); m = Q[:, 3:].max(1); lo, hi = (Q[:, :3] - m[:, None]).min(0), (Q[:, :3] + m[:, None]).max(0)
    def f(X, Y, Z):
        o = None
        for a, b in zip(Q[:-1], Q[1:]):
            d = b[:3] - a[:3]; L = float(d @ d) + 1e-9; x, y, z = X - a[0], Y - a[1], Z - a[2]; t = np.clip((x * d[0] + y * d[1] + z * d[2]) / L, 0, 1)
            x, y, z = x - t * d[0], y - t * d[1], z - t * d[2]
            if not flat: e = np.sqrt(x * x + y * y + z * z) - (a[3] + t * (b[3] - a[3]))
            else:
                w = d / np.sqrt(L); u = U - w * (U @ w); u = u / max(1e-5, np.linalg.norm(u)); s = np.cross(w, u); A, B = a[3] + t * (b[3] - a[3]), a[4] + t * (b[4] - a[4]); p, q, r = x * s[0] + y * s[1] + z * s[2], x * u[0] + y * u[1] + z * u[2], x * w[0] + y * w[1] + z * w[2]
                k0 = np.sqrt((p / A) ** 2 + (q / B) ** 2 + (r / np.minimum(A, B)) ** 2); k1 = np.sqrt((p / A ** 2) ** 2 + (q / B ** 2) ** 2 + (r / np.minimum(A, B) ** 2) ** 2); e = k0 * (k0 - 1) / np.maximum(k1, 1e-5); e = np.where(k0 < 1e-3, -np.minimum(A, B), e)
            o = e if o is None else np.minimum(o, e)
        return o.astype(F)
    return f, tuple(lo), tuple(hi)

def sheet(T, th):
    """a thin plate through triangles (shoulder blade, hip bone): th = half its thickness, a number or one for each corner"""
    T = np.array(T, F); th = np.broadcast_to(np.array(th, F), T.shape[:2]); m = float(th.max())
    def f(X, Y, Z):
        o = None
        for t, w in zip(T, th):
            a, b, c = t; n = np.cross(b - a, c - a); n = n / np.linalg.norm(n); x, y, z = X - a[0], Y - a[1], Z - a[2]; h = x * n[0] + y * n[1] + z * n[2]; u, r = b - a, c - a; px, py, pz = x - h * n[0], y - h * n[1], z - h * n[2]; d00, d01, d11 = u @ u, u @ r, r @ r; d20 = px * u[0] + py * u[1] + pz * u[2]; d21 = px * r[0] + py * r[1] + pz * r[2]; q = d00 * d11 - d01 * d01
            B, C = (d11 * d20 - d01 * d21) / q, (d00 * d21 - d01 * d20) / q; A = 1 - B - C; e = None
            for p0, p1 in ((a, b), (b, c), (c, a)): k = p1 - p0; s = np.clip(((X - p0[0]) * k[0] + (Y - p0[1]) * k[1] + (Z - p0[2]) * k[2]) / (k @ k), 0, 1); g = (X - p0[0] - s * k[0]) ** 2 + (Y - p0[1] - s * k[1]) ** 2 + (Z - p0[2] - s * k[2]) ** 2; e = g if e is None else np.minimum(e, g)
            A, B, C = np.clip(A, 0, 1), np.clip(B, 0, 1), np.clip(C, 0, 1); s = A + B + C; W = (A * w[0] + B * w[1] + C * w[2]) / s; ins = ((d11 * d20 - d01 * d21) / q >= 0) & ((d00 * d21 - d01 * d20) / q >= 0) & (((d11 - d01) * d20 + (d00 - d01) * d21) / q <= 1); d = np.where(ins, np.abs(h), np.sqrt(e)) - W; o = d if o is None else np.minimum(o, d)
        return o.astype(F)
    return f, tuple(T.reshape(-1, 3).min(0) - m), tuple(T.reshape(-1, 3).max(0) + m)
