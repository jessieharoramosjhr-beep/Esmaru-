"""Which cloth lies over which, put right after baking.

What: linen under wool may not come through it, nor a skirt through the apron on it. In the solver both touch, and when the net is made coarser some points end up on the wrong side by a millimetre or two;
in the game that is a ragged white hole at the neck. order(): for every pair (inner, outer, the one that gives way, millimetres between) the points of the one that gives way are moved along the
other's normal until it lies on its own side, near list and far list both. Only where one really lies over the other: past the outer cloth's edge nothing is touched.
Why: people made in the creator are seen from arm's length, and their clothes are carried over from this one pattern (055zzz7x), so a fault here is on everybody."""
import numpy as np
from scipy.spatial import cKDTree


def closest(v, A, B, C):
    """the nearest point of each triangle to each v, as weights; and whether it is inside"""
    ab, ac, ap = B - A, C - A, v - A; d = lambda x, y: np.einsum('...i,...i->...', x, y); d00, d01, d11, d20, d21 = d(ab, ab), d(ab, ac), d(ac, ac), d(ap, ab), d(ap, ac); q = d00 * d11 - d01 ** 2 + 1e-18; b, c = (d11 * d20 - d01 * d21) / q, (d00 * d21 - d01 * d20) / q
    w = np.stack([1 - b - c, b, c], -1); ins = w.min(-1) > -.02; w = w.clip(0); return w / w.sum(-1, keepdims=True), ins


def against(P, pts, T, side, gap, far=.014):
    """pts against the triangles T: how much further each has to go (metres) to lie on `side` of them by gap; and which triangle, with weights"""
    V = P[T]; n = np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; k = min(16, len(T)); _, i = cKDTree(V.mean(1)).query(P[pts], k=k); i = i.reshape(len(pts), -1); v = P[pts][:, None]
    w, ins = closest(v, V[i, 0], V[i, 1], V[i, 2]); c = np.einsum('abk,abkc->abc', w, V[i]); d = np.linalg.norm(v - c, axis=2); d = np.where(ins, d, 9); j = d.argmin(1); r = np.arange(len(pts)); t = i[r, j]; ok = d[r, j] < far; s = np.einsum('ij,ij->i', P[pts] - c[r, j], n[t]) * side
    return np.where(ok, np.maximum(gap - s, 0), 0), t, w[r, j], n[t]


def order(p, nm, Q, I, parts, pairs, log=print, rounds=14):
    p = p.copy(); p0 = p.copy(); part = Q['part']; tri = lambda L, k: L[part[L[:, 0]] == parts.index(k)]
    _, one = np.unique(np.round(p0 * 2e4), axis=0, return_inverse=True); one = one.ravel()
    for a, b, gives, mm in pairs:
        g = mm * 1e-3; m = a if gives == a else b; o = b if m == a else a; side = -1 if m == a else 1; first = last = None      # the one that gives way has to lie on this side of the other
        for k in range(rounds):
            push = np.zeros((len(p), 3)); most = np.zeros(len(p)); bad = 0
            for L in I[:2]:
                Tm, To = tri(L, m), tri(L, o); um, uo = np.unique(Tm), np.unique(To)
                if not len(um) or not len(uo): continue
                need, _, _, n = against(p, um, To, side, g); agree = np.einsum('ij,ij->i', n, nm[um]) > .2; need = need * agree; h = need > 1e-5; bad += (need > g).sum()      # really through, not only near
                u = um[h]; w = need[h] > most[u]; push[u[w]] = n[h][w] * (side * need[h][w])[:, None]; most[u[w]] = need[h][w]
                need, t, wt, n = against(p, uo, Tm, -side, g); agree = np.einsum('ij,ij->i', n, nm[uo]) > .2; need = need * agree; h = np.where(need > 1e-5)[0]; bad += (need > g).sum()      # a point of the other one through this one's triangles: these go out past it
                for c in range(3):
                    u = Tm[t[h], c]; w = need[h] > most[u]; push[u[w]] = n[h][w] * (side * need[h][w])[:, None]; most[u[w]] = need[h][w]
            first = bad if first is None else first; last = bad
            if not (most > 2e-5).any(): break
            q = np.where(most > 0)[0]; M = np.where(part == parts.index(m))[0]; d, i = cKDTree(p0[q]).query(p0[M], k=min(8, len(q)), distance_upper_bound=.02); d, i = d.reshape(len(M), -1), i.reshape(len(M), -1); w = np.where(np.isfinite(d), np.exp(-(np.where(np.isfinite(d), d, 1) / .008) ** 2), 0); mv = np.einsum('ab,abc->ac', w, np.r_[push[q], np.zeros((1, 3))][i]) / np.maximum(w.sum(1), 1)[:, None]
            own = most[M] > 0; mv[own] = np.where(np.linalg.norm(mv[own], axis=1, keepdims=True) > np.linalg.norm(push[M][own], axis=1, keepdims=True), mv[own], push[M][own]); full = np.zeros((len(p), 3)); full[M] = mv
            s = np.zeros((one.max() + 1, 3)); c = np.zeros(one.max() + 1); np.add.at(s, one, full); np.add.at(c, one, 1.); p += (s / c[:, None])[one] * .8      # seams stay shut
        log('  %s under %s: %d points came through, now %d; %s went %.1f mm at most' % (a, b, first, last, m, np.linalg.norm(p - p0, axis=1).max() * 1000))
    return p
