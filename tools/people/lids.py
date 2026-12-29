"""Shut eyes stay shut. The blink every face carries was made for the lids and the eyeball of the base head; on somebody with a longer opening or a
rounder eye the closed upper lid can lie inside the eyeball, and white shows through a shut lid. shut() looks at the closed eye from the front,
picture element by picture element, and lifts whatever skin lies behind the eyeball (or closer than a lid's thickness to it) out over it, eased
over its neighbours. Only the move is changed, never the face at rest.
  python3 lids.py people/x.npz ...     how much of the eyeball shows at each part of the way down (mm2), to check"""
import sys
import numpy as np


def seen(P, T, c, r, h=.00025):
    """the frontmost skin and the eyeball before one eye, on a grid of h metres: depth of the skin, which triangle, depth of the eyeball"""
    n = int(2.3 * r / h); X = c[0] - 1.15 * r + np.arange(n) * h; Y = c[1] - 1.15 * r + np.arange(n) * h; Z = np.full((n, n), -9.); I = np.full((n, n), -1); A = P[T]; lo, hi = A.min(1), A.max(1)
    for k in np.where((hi[:, 0] > X[0]) & (lo[:, 0] < X[-1]) & (hi[:, 1] > Y[0]) & (lo[:, 1] < Y[-1]) & (hi[:, 2] > c[2] - .002))[0]:
        a, b, d = A[k]; i0, i1 = np.searchsorted(X, [lo[k, 0], hi[k, 0]]); j0, j1 = np.searchsorted(Y, [lo[k, 1], hi[k, 1]]); D = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1])
        if i0 == i1 or j0 == j1 or abs(D) < 1e-14: continue
        x, y = np.meshgrid(X[i0:i1], Y[j0:j1]); u = ((b[1] - d[1]) * (x - d[0]) + (d[0] - b[0]) * (y - d[1])) / D; v = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / D; w = 1 - u - v
        z = np.where((u >= -1e-6) & (v >= -1e-6) & (w >= -1e-6), u * a[2] + v * b[2] + w * d[2], -9); S = Z[j0:j1, i0:i1]; q = z > S; S[q] = z[q]; I[j0:j1, i0:i1][q] = k
    x, y = np.meshgrid(X, Y); s = r * r - (x - c[0]) ** 2 - (y - c[1]) ** 2; return Z, I, np.where(s > 0, c[2] + np.sqrt(np.maximum(s, 0)), -9.)


def shut(P, F, T, eyes, thick=.0006, rounds=14):
    """P points, F (n,6,3) their moves (the first is the blink), T triangles of the skin of the head. Returns how far any point was lifted (m)"""
    P = P.astype(float); _, f, inv = np.unique(np.round(P / 2e-5).astype(int), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); U = inv[T]; e = np.concatenate([U[:, [0, 1]], U[:, [1, 2]], U[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); up = np.zeros(len(f)); moves = np.linalg.norm(F[f, 0], axis=1) > 2e-4
    for c in eyes:
        r = c[3]; own = np.zeros(len(f))
        for _ in range(rounds):
            Q = P.copy(); Q[:, 1:] += F[:, 0, 1:]; Q[:, 2] += own[inv]; Z, I, E = seen(Q, T, c[:3], r); q = (I >= 0) & (E > -1) & (Z < E + thick) & (Z > E - .004)
            if not q.any(): break
            need = np.zeros(len(f)); k = U[I[q]]; d = (E + thick - Z)[q]; [np.maximum.at(need, k[:, i], d) for i in range(3)]; near = np.zeros(len(f)); np.maximum.at(near, e[:, 0], need[e[:, 1]]); own += np.maximum(need * .7, near * .35) * moves
        up = np.maximum(up, own)
    F[:, 0, 2] += up[inv]; return up.max()


if __name__ == '__main__':
    for f in sys.argv[1:]:
        z = np.load(f, allow_pickle=True); n = int(z['nh']); P, F, T, part = z['P'].astype(float), z['F'].reshape(-1, 6, 3), z['I'], z['part']; T = T[(T < n).all(1) & (part[T[:, 0]] == 0)]; print(f)
        for c in z['eyes']:
            out = []
            for t in (0, .25, .5, .75, 1, 1.02): Q = P.copy(); Q[:, 1:] += F[:, 0, 1:] * t; Z, _, E = seen(Q, T, c[:3], c[3]); out.append((t, round(float((E > Z).sum()) / 16, 1)))
            print('   open by', out)
