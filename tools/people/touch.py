"""The last touches on a finished head, without making the whole person again (minutes instead of an hour): moves the points that the cast file's `touch` moves, renews the light that is baked into the skin round them, and leaves everything else as it was.

  python tools/people/touch.py <slug> <untouched head.npz> <out.npz> [more pairs: a second mesh of the same head, such as the bare one]

The cast file gives touch(P, I, eyes, part): P in metres, changed in place (cast/halen-reed.py: the slope under his eyes, his nose). Always start from the untouched head, never from the last result.
Afterwards: skin.py, body.py if the neck's colour changed, pack.py, tools/hair/body.py, tools/astc/press.py."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import dijkstra


def normals(P, I):
    _, o, inv = np.unique(np.round(P / 1e-6).astype(np.int64), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros((len(o), 3))
    for j in range(3): np.add.at(N, inv[I[:, j]], f)
    return (N / (np.linalg.norm(N, axis=1)[:, None] + 1e-15))[inv]


def under_nose(P, I, part, eyes, ao, cone):
    """the light under the nose without hard edges, as living skin lets it through: evened over about 2 mm, outside the nostrils"""
    import nose, sculpt
    s = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); n = len(P); _, inv, A = sculpt.rough_net(I, P); d = np.min([dijkstra(A, indices=inv[j], unweighted=True, limit=8) for j in nose.POLE], 0)[inv]; U = P * 1000; v = U[:, 1] - eyes[0][1] * 1000
    r0 = U[(np.abs(U[:, 0]) < 2) & (np.abs(v) < 2), 2].max(); k = np.flatnonzero((part[:n] == 0) & (d > 5.5) & (np.abs(U[:, 0]) < 25) & (v < -38) & (v > -54) & (U[:, 2] > r0 - 10)); D, i = cKDTree(U[k]).query(U[k], k=60); w = np.exp(-(D / 1.7) ** 2); w /= w.sum(1)[:, None]; g = (s(-40.5, -43, v) * s(-53, -50, v) * s(24, 21, np.abs(U[:, 0])))[k]
    ao[k] += (g * ((ao[k][i] * w).sum(1) - ao[k])).astype(ao.dtype); cone[k] += (g[:, None] * ((cone[k][i] * w[:, :, None]).sum(1) - cone[k])).astype(cone.dtype)


def main(slug, pairs):
    from cast import CAST; import mateo_body
    for src, out in pairs:
        z = dict(np.load(src, allow_pickle=True)); n = int(z['nh']); I = z['I'][(z['I'] < n).all(1)]; P = z['P'][:n].astype(float).copy(); CAST[slug].touch(P, I, z['eyes'], z['part'][:n]); D = P - z['P'][:n]; moved = np.flatnonzero(np.linalg.norm(D, axis=1) > 1e-7); ao, cone = z['ao'].copy(), z['cone'].copy()
        near = np.zeros(len(z['P']), bool); near[np.unique(I[np.isin(I, moved).any(1)])] = True; sign = np.sign((normals(z['P'].astype(float), z['I']) * z['N']).sum(1).mean())
        for p, m in (('P', 'N'), ('P_raw', 'N_raw')):
            if p in z: z[p] = z[p].copy(); z[p][:n] += D.astype(z[p].dtype); z[m] = z[m].copy(); z[m][near] = (normals(z[p].astype(float), z['I']) * sign)[near]
        mateo_body.light(z); e = z['eyes'][0]; X = z['P']; r = (np.arange(len(X)) < n) & (np.abs(X[:, 0]) < .057) & (X[:, 1] > e[1] - .086) & (X[:, 1] < e[1] + .032) & (X[:, 2] > e[2] - .012); ao[r], cone[r] = z['ao'][r], z['cone'][r]
        under_nose(X[:n].astype(float), I, z['part'], z['eyes'], ao, cone); z['ao'], z['cone'] = ao, cone; np.savez_compressed(out, **z); print(slug, len(moved), 'points moved,', out, 'written')


if __name__ == '__main__': a = sys.argv[2:]; main(sys.argv[1], list(zip(a[::2], a[1::2])))
