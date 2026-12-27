"""How a coat, a doublet and a shirt lie when an arm goes up. Their shoulders hang on the joints of the skin under them, and those were found for skin: over a lifted arm skin stands in one sharp crease between the round of the
shoulder and the trunk, and pinches together under the arm. Cloth is woven and stiffer than that, three layers of it on each other are stiffer still: it goes over the crease in one curve, and a hem stays a line. So for every way
of holding the arm the garments are first laid as the skin would carry them, then allowed to straighten: each point keeps its place among those round it, of whatever layer (they are held together as one thick cloth, so none comes
through the next), and gives way as little as that allows, never into his skin. pack.fewer then looks for the shares that bring each point there."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu


def net(X, N, near=.016, k=18):
    """who is held to whom, and how firmly: points within `near` whose cloth faces much the same way. A sleeve is not held to the ribs it hangs against"""
    n = len(X); d, i = cKDTree(X).query(X, k=k); w = np.exp(-(d / near * 1.6) ** 2) * np.clip((np.einsum('ik,ijk->ij', N, N[i]) - .1) / .5, 0, 1) * (d < near); w[:, 0] = 0
    A = coo_matrix((w.ravel(), (np.repeat(np.arange(n), k), i.ravel())), (n, n)).tocsr(); return A.maximum(A.T)


def turns(A, X, Y):
    """how each point's neighbourhood has turned from X to Y (3 x 3, one a point)"""
    c = A.tocoo(); a, b = X[c.row] - X[c.col], Y[c.row] - Y[c.col]; H = np.zeros((len(X), 3, 3)); np.add.at(H, c.row, c.data[:, None, None] * a[:, :, None] * b[:, None, :]); H += np.eye(3) * 1e-12; U, _, Vt = np.linalg.svd(H); D = np.linalg.det(np.einsum('nij,njk->nik', U, Vt)); Vt[:, 2] *= D[:, None]; return np.einsum('nji,nkj->nik', Vt, U)


def lie(X, N, Y, hold, A=None, rounds=10, skin=None, gap=None, held=None):
    """X at rest, Y (a list, one for each pose) where the skin would carry them; hold: how firmly a point stays there. skin: for each pose (points, normals) of his body; gap: how far off it the cloth lay. held: shared numbers of
    points that lie in one place"""
    A = net(X, N) if A is None else A; n = len(X); s = np.asarray(A.sum(1)).ravel(); h = hold * s.clip(1e-3); L = diags(2 * s) - 2 * A + diags(h); F = splu(L.tocsc()); c = A.tocoo(); e = X[c.row] - X[c.col]; out = []
    for p, y in enumerate(Y):
        x = y.copy(); to = y.copy()
        for t in range(rounds):
            R = turns(A, X, x); v = np.einsum('nij,nj->ni', R[c.row] + R[c.col], e) * c.data[:, None]; b = np.zeros((n, 3)); np.add.at(b, c.row, v); x = F.solve(b + h[:, None] * to)
            if skin is not None and t > 1:          # not into him: what is too deep is asked to lie further out
                P, M, K = skin[p]; d, k = K.query(x); q = ((x - P[k]) * M[k]).sum(1); deep = (np.minimum(gap, .004) - q).clip(0) * (d < .03); to = to + M[k] * (deep * 1.0)[:, None]
        if held is not None: m = held.max() + 1; q = np.bincount(held, minlength=m).clip(1); x = np.stack([np.bincount(held, x[:, r], m) / q for r in range(3)], 1)[held]
        out.append(x)
    return out


def fit(B, W, X, go, near, K, V, most=8, tie=3e-6, log=print):
    """the shares of at most `most` joints that bring the points `go` where V (one list of places for each of the ways K: the matrices) wants them, as near as can be; neighbours (near: a table of means) share alike. X: where they stand in the
    way all of him is packed in, taken back to the joints. Least squares with the shares adding to one; a joint that would pull instead of push is given up, then those that matter least"""
    J = np.where(W[go].max(0) > 1e-3)[0]; k = len(J); n = len(go); w0 = W[go][:, J]; H = np.zeros((n, k, k)); E = np.eye(k)
    for M, v in zip(K, V): d = np.einsum('jab,ib->ija', M[J][..., :3], X) + M[J][None, ..., 3] - v[:, None]; H += np.einsum('ija,ika->ijk', d, d) / len(K)
    some = near @ (w0 > 2e-3).astype(float) > .02; on = some.copy()                                    # a joint of the neighbours' may be taken up too
    def share(on, w, mu): A = np.zeros((n, k + 1, k + 1)); A[:, :k, :k] = np.where(on[:, :, None] & on[:, None, :], H + E * mu, 0) + E * (~on)[:, :, None]; A[:, :k, k] = A[:, k, :k] = on; I = np.linalg.inv(A); return np.where(on, np.einsum('ijk,ik->ij', I[:, :k, :k], mu * w * on) + I[:, :k, k], 0), np.einsum('ijj->ij', I)[:, :k].clip(1e-12)
    w = w0
    for _ in range(6): w = share(on, near @ w, tie)[0].clip(0); w /= w.sum(1, keepdims=True)
    for left in range(3 * k):
        u, v = share(on, near @ w, tie); c = np.where(on, u.clip(0) ** 2 / v, 0)
        for _ in range(3): c = near @ c
        c = np.where(on, np.where(u < 0, c * 1e-3 + u * 1e-9, c), np.inf); worst = c.argmin(1); off = (on.sum(1) > most) | (u.min(1) < -1e-3)
        if not off.any(): break
        on[np.where(off)[0], worst[off]] = False; w = u.clip(0); w /= w.sum(1, keepdims=True)
    for _ in range(10): w = share(on, near @ w, tie)[0].clip(0); w /= w.sum(1, keepdims=True)
    e = np.sqrt(np.einsum('ij,ijk,ik->i', w, H, w).clip(0)); log('  shoulders of the cloth: %d points on at most %d joints, from where they should lie %.1f mm, 95 in a hundred under %.1f' % (n, most, 1e3 * np.sqrt((e ** 2).mean()), 1e3 * np.percentile(e, 95)))
    o = np.zeros((n, W.shape[1])); o[:, J] = w; return o
