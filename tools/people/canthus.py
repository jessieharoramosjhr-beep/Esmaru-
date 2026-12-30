"""The inner corner of an eye, built from what lies in it, and the crease of the upper lid.

Why: Jessie, 29 Dec 2026, of Halen Reed: "how the inner corner of his eye kinda goes out. And it looks fucked up on ours, and it doesn't show, like, the pink part". On the base the
corner is a pocket whose skin lies folded on itself once the lids are moved, with a black hole in it. In life the two lids run on past the ball to a point toward the nose, and in
the bay between them lie, from the nose outward [S: any anatomy of the eye, e.g. Gray's Anatomy, "The lacrimal caruncle"]:

    caruncle  a small wet pink lump of skin, 4 to 6 mm high, with a few fine hairs and glands
    plica     a half-moon fold of the ball's own skin beside it
    ball      the white begins only there

The skin round each eye is a regular net on the base: 56 points in each ring, ring 0 the open end behind the lids. So the corner is laid anew ring by ring and the skin round it runs
out evenly into the nose and the cheek. build(P, I, eyes, part, UP, LO, ...) moves P (metres) in place and gives back which points lie in the bay (they may lie in the ball);
where(I, P) finds the net, pink(...) says how much of each point is wet and pink, for the skin's picture. u out from the middle, v up from the middle of the ball, millimetres."""
import numpy as np
from scipy.sparse.csgraph import dijkstra
from scipy.interpolate import PchipInterpolator
import sculpt as K

S, g = K.S, K.g
N, RINGS, SPACED = 56, 22, 11


def where(P, I, eyes, part):
    """the net round each eye: [ring, spoke] -> place in the welded list; spoke 0 is the one that ends in the inner corner, 1 to 27 go along the upper lid"""
    I = I[part[I[:, 0]] == 0]; one, inv, A = K.rough_net(I, P); T = inv[I]; Q = P[one]; e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); e = e[e[:, 0] != e[:, 1]]; q, c = np.unique(e, axis=0, return_counts=True); open_ = q[c == 1]; out = []
    for ey in eyes:
        be = open_[np.linalg.norm(Q[open_].mean(1) - ey[:3], axis=1) < .030]; d = dijkstra(A, indices=np.unique(be), unweighted=True, limit=RINGS + 1, min_only=True); G = []
        for r in range(RINGS):
            f = set(np.flatnonzero(d == r).tolist()); n = {k: [x for x in A[k].indices if x in f] for k in f}; assert len(f) == N, (r, len(f))
            if r == 0: n = {k: [] for k in f}; [n[a].append(b) or n[b].append(a) for a, b in be]
            ring = [min(f)]
            while len(ring) < N: ring.append(next(x for x in n[ring[-1]] if x not in ring))
            if G:          # the same way round, and each point beside its own on the ring before: by the net, not by the distance, for the corner may lie in folds
                last = {k: i for i, k in enumerate(G[-1])}; best = None
                for way in (ring, ring[::-1]):
                    hits = [sum(last.get(x, -9) == (i + s) % N for i, k in enumerate(way) for x in A[k].indices) for s in range(N)]          # each has two beside it, one straight and one across: which is straight is seen where the lids are smooth
                    far = [np.linalg.norm(Q[np.roll(way, s)] - Q[G[-1]], axis=1)[np.abs(Q[G[-1], 0]) > .026].sum() for s in range(N)]; hits = [h - 1e3 * f for h, f in zip(hits, far)]; s = int(np.argmax(hits))
                    if best is None or hits[s] > best[0]: best = hits[s], way, s
                ring = [None] * N
                for i, k in enumerate(best[1]): ring[(i + best[2]) % N] = k
            G.append(ring)
        G = np.array(G); out.append(G)
    return one, inv, A, out


def turned(G, Q, ring=16):
    """spoke 0 in the corner and the upper lid first, by a ring far enough out to lie smooth"""
    u, v = np.abs(Q[G[ring], 0]), Q[G[ring], 1]; m = v.mean(); k = np.flatnonzero(u < np.sort(u)[9]); tip = k[np.argmin(np.abs(v[k] - (m - .0035)))]; G = np.roll(G, -tip, 1); return G if Q[G[ring, 9], 1] > Q[G[ring, -9], 1] else np.roll(G[:, ::-1], 1, 1)


def build(P, I, eyes, part, UP, LO, tip=(16.2, -5.3), depth=13.0, white=21.6, till=25.0, lump=1.0, fold=None, say=False):
    """tip: where the lids meet. depth: how far the corner lies before the middle of the ball. white: where the white of the eye begins. till: from here outward the lids stay as they were.
    fold: the crease of the upper lid, [(u, mm above the lid's edge, how deep)]"""
    one, inv, A, nets = where(P, I, eyes, part); Q = P[one].copy(); start = Q.copy(); bay = np.zeros(len(one), bool)
    top = np.array([q for q in UP if q[0] > tip[0] + .5]); low = np.array([q for q in LO if q[0] > tip[0] + .5]); up, lo = (PchipInterpolator(*np.r_[[tip], q].T) for q in (top, low))
    for ey, G in zip(eyes, nets):
        G = turned(G, Q); q = np.stack([np.abs(Q[G][..., 0]) * 1000, (Q[G][..., 1] - ey[1]) * 1000, (Q[G][..., 2] - ey[2]) * 1000], -1); sg, cu, R = np.sign(ey[0]), abs(ey[0]) * 1000, ey[3] * 1000; old = q.copy(); ups = np.arange(N) <= N // 2
        # which spokes take part: from the corner to `till` on either lid, spaced along the lids as they are on a ring further out, where nothing is folded
        reach = {}
        for side, js in ((1, range(1, 24)), (0, range(N - 1, N - 24, -1))):
            js = list(js); u5 = np.maximum.accumulate(old[5, js, 0]); k = next(i for i, x in enumerate(u5) if x > till); way = np.r_[0, np.linalg.norm(np.diff(old[SPACED, [0, *js[:k + 1]], :2], axis=0), axis=1).cumsum()]; us = tip[0] + (u5[k] - tip[0]) * (way[1:] / way[-1]) ** 1.15
            inside = max((us < white + .5).sum(), 1); nth = .5 * ((np.arange(k + 1) + 1) / (inside + 1)) ** .8; reach.update({j: (u, side, (up if side else lo)(u), h) for j, u, h in zip(js, us, nth)})
            zj = js[k]; reach[(side, 'z')] = old[5, zj, 2], old[5, zj, 0]
        reach[0] = tip[0], 2, tip[1], 0.; js = [j for j in reach if not isinstance(j, tuple)]
        edge = lambda u, side: depth + (reach[(side, 'z')][0] - depth) * S(tip[0], reach[(side, 'z')][1], u) if side < 2 else depth
        ball = lambda u, v: np.sqrt(np.maximum(R * R - (u - cu) ** 2 - v * v, 1))
        for j in js:
            u, side, v, k = reach[j]; w = 1 - S(till - 2.6, till, u); wb = 1 - S(white + .2, white + 1.8, u); z = edge(u, side); d = {1: 1., 0: -1., 2: 0.}[side]; away = np.array([-.55 * np.exp(-((u - tip[0]) / 1.6) ** 2), d * (1 - .5 * np.exp(-((u - tip[0]) / 1.) ** 2))])
            new = old[:, j].copy()
            # the bay: from the edge of the lids toward the place where the white begins, down into the ball
            k = .5 - d * min(k, .5); end = np.array([white + .5, up(white) * (1 - k) + lo(white) * k])
            for r in range(5):
                a = ((5 - r) / 5) ** .85; b = np.array([u, v]) * (1 - a) + end * a; m = (up(b[0]) + lo(b[0])) / 2; h = max(up(b[0]) - lo(b[0]), .3); s_ = np.clip(1 - (2 * (b[1] - m) / h) ** 2, 0, 1)
                zb = (edge(b[0], 0) + edge(b[0], 1)) / 2 - .5 - .5 * s_ + lump * np.exp(-((b[0] - tip[0] - 2.7) / 1.35) ** 2) * s_ + .35 * np.exp(-((b[0] - white + .9) / .45) ** 2) * s_
                t = S(white - .7, white + .25, b[0]); zb = zb * (1 - t) + (ball(*b) - .7) * t; new[r] = np.array([*b, zb]) * wb + new[r] * (1 - wb)
            # the edge itself, a millimetre and a half thick, rounded over to the front
            for r, out_, dz in ((5, 0., -.25), (6, .25, .35), (7, .75, .65)): new[r] = np.array([u + away[0] * out_, v + away[1] * out_, z + dz]) * w + new[r] * (1 - w)
            q[:8, j] = new[:8]
            if j in js: bay[G[:5, j]] |= wb > .5
        # and the skin round it runs out evenly: rings 8 to 17 of these spokes are found again between the new edge and what lies further out
        free = np.zeros((RINGS, N), bool); free[8:18, js] = True; near = 1 - S(till - 2.6, till + .5, np.array([reach[j][0] for j in js]))
        ix = -np.ones((RINGS, N), int); ix[free] = np.arange(free.sum()); from scipy.sparse import lil_matrix; from scipy.sparse.linalg import spsolve
        def smooth(q, bend):
            m = free.sum(); L = lil_matrix((m, m)); B = np.zeros((m, 3))
            for r, j in np.argwhere(free):
                i = ix[r, j]; terms = [((r - 1, j), -4 * bend - 1), ((r + 1, j), -4 * bend - 1), ((r - 2, j), bend), ((min(r + 2, RINGS - 1), j), bend), ((r, (j - 1) % N), -.35), ((r, (j + 1) % N), -.35)]; L[i, i] = -sum(c for _, c in terms)
                for (a, b), c in terms:
                    if free[a, b]: L[i, ix[a, b]] += c
                    else: B[i] -= c * q[a, b]
            q = q.copy(); q[free] = np.stack([spsolve(L.tocsc(), B[:, i]) for i in range(3)], 1); return q
        s_ = smooth(q, 1.); wj = np.zeros(N); wj[js] = near; q[8:18] = q[8:18] * (1 - wj[None, :, None]) + s_[8:18] * wj[None, :, None]
        if fold:          # the crease of the upper lid: its line lies this far over the edge; under it the lid is drawn in to the ball, over it the skin hangs forward a little
            fu, fh, fd = np.array(fold, float).T; U = np.array(UP, float); x, y = q[..., 0], q[..., 1]; h = y - np.interp(x, U[:, 0], U[:, 1]); hc, dc = np.interp(x, fu, fh), np.interp(x, fu, fd, left=0, right=0); t = np.arange(RINGS)[:, None] >= 7; n = q - [cu, 0, 0]; n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
            q = q + n * (dc * t * ups * (-np.exp(-((h - hc) / .55) ** 2) + .55 * np.exp(-((h - hc - 1.5) / .9) ** 2) - .25 * np.exp(-((h - hc + 1.1) / .8) ** 2)))[..., None]
        Q[G, 0], Q[G, 1], Q[G, 2] = q[..., 0] * sg / 1000, q[..., 1] / 1000 + ey[1], q[..., 2] / 1000 + ey[2]
        if say: print('corner of the eye %+d: moved by at most %.1f mm' % (sg, np.linalg.norm(Q[G] - start[G], axis=-1).max() * 1000))
    P[:] = np.where((np.abs(Q - start).max(1) > 1e-7)[inv][:, None], Q[inv], P); return bay[inv]


def pink(P, I, part):
    """for the skin's picture, by the net: (the wet pink bed of the corner, the wet edge all round the lids), 0 to 1 for each point. P: the shared head, before anything was moved"""
    b = P[I[part[I[:, 0]] == 0]].reshape(-1, 3); b = b[(np.abs(b[:, 1] - 1.505) < .004) & (b[:, 2] > .045)]; mid = np.median(np.abs(b[(np.abs(b[:, 0]) > .018) & (np.abs(b[:, 0]) < .046)]), axis=0); one, inv, A, nets = where(P, I, [mid * [s, 1, 1] for s in (1, -1)], part); Q = P[one]; bed, rim = np.zeros(len(one)), np.zeros(len(one))
    for G in nets:
        G = turned(G, Q); j = np.minimum(np.arange(N), N - np.arange(N)); c = 1 - S(8.5, 12.5, j); bed[G[:6]] = np.array([1, 1, 1, 1, 1, .75])[:, None] * c; bed[G[6]] = .25 * c; rim[G[:7]] = np.array([1, 1, 1, 1, .9, .7, .25])[:, None]
    return bed[inv], rim[inv]
