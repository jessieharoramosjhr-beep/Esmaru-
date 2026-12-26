"""The outfit Lisuna has had until now, taken in to her new body:   python tools/leads/old_dress_fit.py <body.npz of body_shape.py>   ->  game/characters/lisuna/clothes.bin

Each point of the cloth goes where the skin under it went (body_shape.py knows where every point of her was), evened out so the weave isn't pulled about, and never
nearer to her than 7 mm. Below the hips the skirt hangs from them: it follows the hips, not the thighs. Nothing else about it changes (Jessie: "preserve her outfit
she has now"). Always starts from the dress as it was first cut (tools/leads/lisuna/dress-first.npz)."""
import os, sys
import numpy as np
from scipy.spatial import cKDTree
from body_shape import nets, normals, S
HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.normpath(HERE + '/../../game/characters/lisuna') + '/'; FIRST = HERE + '/lisuna/dress-first.npz'


def main(made):
    v = np.fromfile(G + 'clothes.bin', 'u1').reshape(-1, 32); T = np.fromfile(G + 'clothes.idx', '<u2').reshape(-1, 3).astype(int)
    if not os.path.exists(FIRST): np.savez_compressed(FIRST, P=v[:, :12].copy().view('<f4'), N=v[:, 12:15].copy().view('i1'))
    z = np.load(FIRST); P, N0 = z['P'].astype(float), z['N'] / 127.; b = np.load(made); limb = b['W'][:, [3, 4, 5, 6, 18, 19, 20, 21]].sum(1) > .5; was, now = b['was'][~limb], b['P'][~limb]; Tb = b['T'][(~limb)[b['T']].all(1)]; to = np.cumsum(~limb) - 1; Tb = to[Tb]
    key, one = np.unique(np.round(P / 2e-5).astype(np.int64), axis=0, return_inverse=True); one = one.ravel(); X = np.zeros((len(key), 3)); X[one] = P; t = one[T]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; A = nets(len(X), t)
    at = X.copy(); at[:, 1] = np.maximum(at[:, 1], .885); d, j = cKDTree(was).query(at, k=24); w = 1 / (d ** 2 + .006 ** 2); w /= w.sum(1)[:, None]; D = ((now - was)[j] * w[..., None]).sum(1); D[:, 1] *= .3; D *= np.interp(X[:, 1], [.45, .70, .88], [.55, .8, 1.])[:, None]
    for _ in range(30): D = .4 * D + .6 * (A @ D)
    Y = X + D; nb = normals(now, Tb); tree = cKDTree(now)
    # it stood two to five centimetres off her all round: drawn in at the waist to lie on her, by what its folds have in common, so the folds themselves stay
    def off(Y): d, j = tree.query(Y, k=8); w = 1 / (d ** 2 + 1e-6); w /= w.sum(1)[:, None]; q, n = (now[j] * w[..., None]).sum(1), (nb[j] * w[..., None]).sum(1); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; return ((Y - q) * n).sum(1), n, d[:, 0]
    sleeve = np.zeros(len(X)); tl = cKDTree(b['was'][limb]); sleeve = S(.0, .03, d.min(1) - tl.query(X)[0])
    for _ in range(1):
        g, n, _d = off(Y); g = np.clip(g, 0, .07); f = g.copy()
        for _ in range(260): f = .4 * f + .6 * (A @ f)
        low = np.minimum(f, .012 + .42 * np.maximum(f - .012, 0)); n = n * [1, 0, 1]
        for _ in range(120): n = .4 * n + .6 * (A @ n)
        Y = Y - n * ((f - low) * S(.82, .96, X[:, 1]) * (1 - S(1.06, 1.16, X[:, 1])) * (1 - sleeve))[:, None]
    for _ in range(12):   # never inside her, and the push spread over its neighbours
        d, j = tree.query(Y, k=6); w = 1 / (d ** 2 + 1e-6); w /= w.sum(1)[:, None]; q, n = (now[j] * w[..., None]).sum(1), (nb[j] * w[..., None]).sum(1); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; g = ((Y - q) * n).sum(1); push = np.where(d[:, 0] < .05, np.maximum(0, .0075 - g), 0); p = push[:, None] * n
        for _ in range(3): p = np.where(np.linalg.norm(p, axis=1)[:, None] > 0, p, A @ p)
        Y = Y + p
    d, j = tree.query(Y); g = ((Y - now[j]) * nb[j]).sum(1); d0, j0 = cKDTree(was).query(X); print('moved by', np.percentile(np.linalg.norm(Y - X, axis=1) * 1e3, [50, 95, 100]).round(1), 'mm; off her skin above the hips: was', np.percentile(d0[X[:, 1] > .95] * 1e3, [10, 50, 90]).round(1), 'now', np.percentile(d[Y[:, 1] > .95] * 1e3, [10, 50, 90]).round(1), 'inside', int((g < 0).sum()))
    N = N0 + (normals(Y, t) - normals(X, t))[one]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; v = v.copy(); v[:, :12] = Y[one].astype('<f4').view('u1').reshape(-1, 12); v[:, 12:15] = np.round(N * 127).astype('i1').view('u1').reshape(-1, 3); v.tofile(G + 'clothes.bin')


if __name__ == '__main__': main(sys.argv[1])
