"""A neck from a body that has a good one, set between this person's own jaw and shoulders.

Jessie, 29 Dec 2026, of Halen Reed's neck, which had been carved after an AI picture: "The neck is looking crazy. Keep in mind that the reference photo is AI generated, so it might not be anatomically
correct", and "You know what the human body looks like, though. You have all the [...] human [models]". All our people stand on one shared net of points, so a place on one neck is the same place on
another. Everything between the edge of the jaw and the collar bones takes the giver's shape whole (cords, windpipe, hollows, the sweep to the shoulder); only a slow shift is laid over it (the smoothest there
is, biharmonic: no step and no kink where it begins), which brings its upper edge to this jaw and its lower edge to this chest.

  graft(P, I, UV, part, giver, free) -> P with the neck replaced.  giver: dict(P, I, UV, part) of the good body.  free: 0..1 a point, where the neck is new.  crisp: how much deeper its muscles are drawn.
  own(X, N) -> X: what is this person's own about it (how wide, how deep), said of the neck once it stands in its place; it is joined to jaw and chest the same way, so no edge of it shows
  was: where the points stood before this person was moved about, if they were: places are looked for from there.  keep: 0..1 a point, where this person's own shape stays instead of the giver's"""
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.spatial import cKDTree


def places(giver, UV, part, P):
    """where each of our points lies on the giver: through the shared pictures of the skin (UV), inside the giver's triangles"""
    out = np.full((len(UV), 3), np.nan); G = {k: np.asarray(giver[k]) for k in ('P', 'I', 'UV', 'part')}; uv = G['UV'].astype(float); X = G['P'].astype(float)
    for p in (0, 1):
        us = np.where(part == p)[0]; T = G['I'][(G['part'][G['I']] == p).all(1)]; mid = cKDTree(uv[T].mean(1)); near = mid.query(UV[us], k=24)[1]; a, b, c = uv[T[near, 0]], uv[T[near, 1]], uv[T[near, 2]]; q = UV[us][:, None].astype(float)
        cr = lambda u, v: u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]; D = cr(b - a, c - a); D = np.where(np.abs(D) < 1e-14, 1e-14, D); w1, w2 = cr(q - a, c - a) / D, cr(b - a, q - a) / D; w = np.stack([1 - w1 - w2, w1, w2], -1); r = np.arange(len(us)); w0 = w.clip(0, 1); w0 = w0 / w0.sum(-1, keepdims=True); far = np.linalg.norm((X[T[near]] * w0[..., None]).sum(2) - P[us][:, None], axis=2)      # two places of the skin may share a spot of the picture: the one that is near
        best = (np.clip(-w.min(-1) - .02, 0, None) * 10 + far).argmin(1); w = w[r, best].clip(0, 1); w /= w.sum(1, keepdims=True)
        out[us] = (X[T[near[r, best]]] * w[..., None]).sum(1)
    n = min(len(UV), len(uv)); same = np.where((np.abs(uv[:n] - UV[:n]) < 1e-6).all(1) & (G['part'][:n] == part[:n]) & (np.linalg.norm(X[:n] - P[:n], axis=1) < .15))[0]; out[same] = X[same]; return out


def graft(P, I, UV, part, giver, free, crisp=0., own=None, was=None, keep=None):
    P = np.asarray(P, float); A = places(giver, UV, part, P if was is None else was); at, inv = np.unique(np.round(P, 6), axis=0, return_inverse=True); inv = inv.ravel(); n = len(at); c = np.bincount(inv, minlength=n)
    mean = lambda V: np.stack([np.bincount(inv, V[:, k], n) for k in range(3)], 1) / c[:, None]; ok = np.isfinite(A).all(1); A = np.where(ok[:, None], A, P); X, Y = mean(P), mean(A); f = np.bincount(inv, free, n) / c > .5
    # a few points find no place in the picture, or the wrong one: they go where their neighbours go
    near = cKDTree(X).query(X, k=13)[1][:, 1:]; e = Y - X; odd = np.linalg.norm(e - np.median(e[near], 1), axis=1) > .006
    for _ in range(60):
        if odd.any(): e[odd] = np.median(e[near[odd]], 1)
    Y = X + e
    T = inv[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; W = sp.coo_matrix((n, n))
    for a, b, o in ((0, 1, 2), (1, 2, 0), (2, 0, 1)):
        u, v = Y[T[:, a]] - Y[T[:, o]], Y[T[:, b]] - Y[T[:, o]]; k = (.5 * (u * v).sum(1) / np.maximum(np.linalg.norm(np.cross(u, v), axis=1), 1e-9)).clip(.02, 4); W = W + sp.coo_matrix((np.r_[k, k], (np.r_[T[:, a], T[:, b]], np.r_[T[:, b], T[:, a]])), (n, n))
    # head and body are two skins that only lie against each other along a line round the neck: what is said to one edge has to be said to the other
    E = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); e, k = np.unique(E, axis=0, return_counts=True); rim = np.unique(e[k == 1]); side = np.zeros(n); side[inv] = part; h, b = rim[side[rim] == 0], rim[side[rim] == 1]; H, B = np.where(side == 0)[0], np.where(side == 1)[0]
    for u, V in ((h, B), (b, H)):
        d_, j = cKDTree(Y[V]).query(Y[u], k=3); m = d_ < .015; r = np.repeat(u[:, None], 3, 1)[m]; q = V[j[m]]; w = 6 * np.exp(-(d_[m] / .004) ** 2) + .3; W = W + sp.coo_matrix((np.r_[w, w], (np.r_[r, q], np.r_[q, r])), (n, n))
    W = W.tocsr(); L = sp.diags(np.asarray(W.sum(1)).ravel()) - W; area = np.zeros(n); np.add.at(area, T.ravel(), np.repeat(np.linalg.norm(np.cross(Y[T[:, 1]] - Y[T[:, 0]], Y[T[:, 2]] - Y[T[:, 0]]), axis=1) / 6, 3)); M = L @ sp.diags(1 / np.maximum(area, 1e-9)) @ L
    if crisp:      # the giver's own cords and hollows, a little deeper: what stands out against a neck smoothed over about a finger's breadth
        R = sp.diags(1 / np.asarray(W.sum(1)).ravel()) @ W; s = Y.copy(); fine = None      # not what is finer than a cord: that is only the roughness of the net, and deeper it looks like lumps
        for k in range(90):
            s = .5 * s + .5 * (R @ s)
            if k == 9: fine = s.copy()
        fade = f.astype(float)
        for _ in range(40): fade = np.minimum(f, .5 * fade + .5 * (R @ fade))
        Y = Y + (crisp * fade)[:, None] * (fine - s)
    i, o = np.where(f)[0], np.where(~f)[0]; go = sl.splu(M[i][:, i].tocsc())
    def set_in(Y): d = X - Y; d[i] = go.solve(-(M[i][:, o] @ d[o])); return np.where(f[:, None], Y + d, X)
    def faces(Q): m = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); N = np.zeros((n, 3)); [np.add.at(N, T[:, k], m) for k in range(3)]; [N := N + R @ N for _ in range(6)]; return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
    R = sp.diags(1 / np.asarray(W.sum(1)).ravel()) @ W; Q = set_in(Y)
    if own is not None:
        for _ in range(4): s = Q + .5 * (R @ Q - Q); s = s - .52 * (R @ s - s); Q = np.where(f[:, None], s, Q)          # the roughness of the net, not the shape
        Q = set_in(own(Q, faces(Q)))
    if keep is not None: Q = Q + (X - Q) * (np.bincount(inv, keep, n) / c)[:, None]
    return Q[inv]
