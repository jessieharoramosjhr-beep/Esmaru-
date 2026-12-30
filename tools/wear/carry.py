"""Finished clothes brought along when the body under them has been made larger (tools/people/grow.py): nothing is cut, sewn or hung again, so a drape that came out well is kept.

  python tools/wear/carry.py <slug as it was> <slug> <set> [<set> ...]      then bake.py and pack.py; WEAR_BODIES holds both bodies

Each place of the cloth goes with the sixteen places of skin nearest to it. From the hips down a skirt stands off the legs, so there it goes with the body as a whole: up with HIGH of the cast file, out by `wide`. Then twenty rounds of evening, so no thread is pulled. The first drape is kept
beside it (drape.small.npz) and every run starts from that one. A set may hold CARRY = dict(wide=1.10, hem=-.13, neck=(piece, depth, half width, reach, bow)): hem = how much less wide at the hem, neck = cut.dip on the cloth as it hangs now.
Its pattern must keep the measures it was cut to (CUT in sets/halen-plain.py), or the picture on the cloth no longer fits; belts, straps and patches are laid by heights, those go up with him (up_ there)."""
import os, shutil, sys
from types import SimpleNamespace
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../people')]
import numpy as np
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
import cut
from body import Body, IDLE


def carry(old, slug, names):
    from cast import CAST
    g = CAST[slug].touch.__globals__; soft = g['_soft']; A, B = Body(old), Body(slug); a, b = A.put(IDLE), B.put(IDLE); assert len(a) == len(b); T = cKDTree(a); D = b - a
    for n in names:
        f = f'{cut.WORK}/{n}/drape.npz'; first = f.replace('drape.npz', 'drape.small.npz'); M = cut.load(n); c = dict(wide=1.10, hem=0., neck=None); c.update(getattr(M, 'CARRY', {}))
        if not os.path.exists(first): shutil.copy(f, first)
        z = dict(np.load(first)); X = z['X'].astype(float); y = X[:, 1]; d, i = T.query(X, 16); w = 1 / (d + .004) ** 2; w /= w.sum(1, keepdims=True); m = (D[i] * w[:, :, None]).sum(1); kx = c['wide'] + c['hem'] * np.clip((.93 - y) / .45, 0, 1)
        low = np.stack([X[:, 0] * (kx - 1), soft(y, g['HIGH'], 1) - y, (X[:, 2] - .003) * .09], 1); s = np.clip((y - .86) / .16, 0, 1); s = (s * s * (3 - 2 * s))[:, None]; m = m * s + low * (1 - s)
        of, t = z['of'], z['T']; k = of.max() + 1; G = np.zeros((k, 3)); np.add.at(G, of, m); G /= np.bincount(of, minlength=k).clip(1)[:, None]; e = of[np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])]; e = np.concatenate([e, e[:, ::-1]])
        J = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (k, k)).tocsr(); J.data[:] = 1; deg = np.asarray(J.sum(1)).ravel().clip(1)[:, None]
        for _ in range(20): G = .5 * G + .5 * (J @ G) / deg
        Y = X + G[of]
        if c['neck']: st = cut.Set(n, B); M.cut(st, B); p, deep, half, reach, bow = c['neck']; Y = cut.dip(SimpleNamespace(set=st, pc=z['pc'], U=z['U']), Y, of, p, deep, half, reach, bow=bow)
        q = lambda P, K: (cKDTree(K).query(P)[0] * 1000); print(n, len(X), 'moved at most %.1f mm; nearest skin (1st, 10th, 50th percentile, mm) before' % (np.linalg.norm(G, axis=1).max() * 1000), np.percentile(q(X, a), [1, 10, 50]).round(2), 'now', np.percentile(q(Y, b), [1, 10, 50]).round(2)); z['X'] = Y.astype(z['X'].dtype); np.savez(f, **z)


if __name__ == '__main__': carry(sys.argv[1], sys.argv[2], sys.argv[3:])
