"""No two parts of the skin on one place of the body picture.

The flat layout of the body (template.py) folds over itself at two places: a few triangles of the back lie on top of the inside of the right arm. Whatever is painted on the back
then shows on the arm: a white dot on Mateo's forearm, where the cloth round his hips ends on his back (seen in the lab, 25 Dec 2026).
unlap(z) finds such triangles, cuts them out with the ones round them and puts them on an empty spot of the picture. Everything else keeps its place. Doing it twice changes nothing.

  python tools/people/unlap.py <person.npz>      (numpy, scipy)
"""
import sys, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from scipy.ndimage import binary_dilation, uniform_filter

ARM = [3, 4, 5, 6, 18, 19, 20, 21]
cross = lambda p, q: p[..., 0] * q[..., 1] - p[..., 1] * q[..., 0]


def pairs(U, near=28):
    """triangles (their three places U in the picture) whose middle, or a point near a corner, lies inside another one"""
    c = U.mean(1); j = cKDTree(c).query(c, k=near)[1]; out = []
    for m in [(1 / 3, 1 / 3, 1 / 3), (.7, .15, .15), (.15, .7, .15), (.15, .15, .7)]:
        p = np.einsum('ijk,j->ik', U, np.array(m))
        for k in range(1, near):
            V = U[j[:, k]]; A = cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); A = np.where(np.abs(A) < 1e-12, 1e9, A)
            a = cross(V[:, 1] - p, V[:, 2] - p) / A; b = cross(V[:, 2] - p, V[:, 0] - p) / A; on = np.where((a > .03) & (b > .03) & (a + b < .97))[0]; out.append(np.c_[on, j[on, k]])
    return np.unique(np.sort(np.concatenate(out), 1), axis=0) if out else np.zeros((0, 2), int)


def filled(U, W):
    """which picture elements are taken, with a rim of three"""
    m = np.zeros((W, W), bool)
    for t in U * W:
        lo = np.floor(t.min(0)).astype(int).clip(0, W - 1); hi = np.ceil(t.max(0)).astype(int).clip(0, W - 1); m[lo[1]:hi[1] + 1, lo[0]:hi[0] + 1] = True
    return binary_dilation(m, iterations=3)


def unlap(z, W=1024):
    z = dict(z); I, UV, nh, n = z['I'].copy(), z['UV'].copy(), int(z['nh']), len(z['P']); body = np.where((I >= nh).all(1))[0]; T = I[body]; two = pairs(UV[T])
    far = np.linalg.norm(z['P'][T[two[:, 0]]].mean(1) - z['P'][T[two[:, 1]]].mean(1), axis=1) > .04 if len(two) else np.zeros(0, bool); two = two[far]
    if not len(two): return z, 0
    arm = (np.isin(z['W'].argmax(1), ARM)[T].sum(1) >= 2); go = np.unique([a if not arm[a] else b for a, b in two]); pick = np.zeros(len(T), bool); pick[go] = True
    pick |= np.isin(T, T[pick]).any(1) & ~arm                                  # and the ones round them, so the cut runs through whole skin
    v = np.unique(T[pick]); new = np.full(n, -1); new[v] = n + np.arange(len(v)); L = T[pick]; _, lab = connected_components(coo_matrix((np.ones(len(L) * 2), (np.r_[L[:, 0], L[:, 1]], np.r_[L[:, 1], L[:, 2]])), shape=(n, n)), directed=False)
    taken = filled(UV[T[~pick]], W); at = UV[v].copy()
    for g in np.unique(lab[v]):
        q = lab[v] == g; lo, hi = UV[v[q]].min(0), UV[v[q]].max(0); w, h = np.ceil((hi - lo) * W).astype(int) + 8; full = uniform_filter(taken.astype(float), size=(h, w), mode='constant', cval=1.) < 1e-9
        full[:h // 2 + 1] = full[-h // 2 - 1:] = False; full[:, :w // 2 + 1] = full[:, -w // 2 - 1:] = False; spots = np.argwhere(full)
        if not len(spots): raise SystemExit('unlap: no room in the picture for a piece of %d by %d' % (w, h))
        y, x = spots[0]; corner = np.array([x - w // 2 + 4, y - h // 2 + 4]) / W; at[q] += corner - lo; taken[y - h // 2:y + h // 2 + 1, x - w // 2:x + w // 2 + 1] = True
    for k, a in z.items():
        if isinstance(a, np.ndarray) and a.ndim and len(a) == n and not k.startswith('x_'): z[k] = np.concatenate([a, a[v]])
    z['UV'][n:] = at; I[body[pick]] = new[T[pick]]; z['I'] = I; return z, len(go)


if __name__ == '__main__':
    z = dict(np.load(sys.argv[1], allow_pickle=True)); z2, k = unlap(z)
    if k: np.savez_compressed(sys.argv[1], **z2)
    print('triangles that lay on another part of the body, moved:', k)
