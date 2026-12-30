"""Shoulders that stay round when the arm moves, for a body with the two plain helpers a shoulder (blade and shoulder, anatomy.py): half a minute, no simulation.

Halen Reed, 29 Dec 2026: with his arms folded the back of the shoulder came out as a corner, and dents lay on the muscle. The corner was in his resting body already (flat on top, full low behind); every turn of the
arm only sharpened it, and softer weights did not take it away. So the shoulder is made round in the poses he stands and walks in: in each, every point near the joint goes along its normal towards the piece laid
through its neighbours a hand's breadth round and most of the way out again (Taubin: round, not thinner); what that asks for is turned back to the resting body and averaged over the poses.
Mateo has more than this: ten joints a shoulder from a soft body worked out in 29 poses (shoulder/).

  WEAR_BODIES=<folder> python3 tools/people/round.py <name> [<other.npz>: a coarser body of the same person, which gets the moves of the nearest points]
After it: pack.py, tools/hair/body.py, the clothes (tools/wear/carry.py), tools/astc/press.py. Run it once on a body as grow.py left it (a second run would round it again); the body before it stays beside it (.unround)."""
import sys, os, shutil, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wear')); from body import Body, limbs

HANG = limbs(armL=9, armR=9, elL=16, elR=16); FOLD = limbs(fwdL=28, fwdR=28, armL=6, armR=6, elL=95, elR=95, twL=-55, twR=-55); STEP = limbs(fwdL=26, fwdR=-22, elL=30, elR=20, armL=7, armR=7)
POSES = [(HANG, .4), (FOLD, .4), (STEP, .2)]; WIDE = .030          # a pose and its share; how far round a point looks, metres
S = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((t - a) / (b - a), 0, 1))


def normals(X, T, inv): f = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); n = np.zeros((inv.max() + 1, 3)); [np.add.at(n, inv[T[:, k]], f) for k in range(3)]; return (n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None])[inv]


def where(p, O):
    """0..1: round the joint, on top, outside and behind; not the armpit, not the breast"""
    m = np.zeros(len(p))
    for s, j in ((1, 3), (-1, 5)): D = (p - O[j] - np.array([0, -.015, -.01])) * [s, 1, 1]; r = np.linalg.norm(D, axis=1); u = D / r[:, None]; m = np.maximum(m, S(.165, .105, r) * S(-.90, -.45, u[:, 1] + .35 * np.maximum(u[:, 0], 0)) * S(.75, .25, u[:, 2] * S(.35, -.15, u[:, 0])))
    return m


def off(X, N, b, near=120):
    """how far each point b lies, along its normal, from the flat piece through its neighbours"""
    T = cKDTree(X); n = N[b]; e = np.cross(n, [.13, .9, .41]); e /= np.linalg.norm(e, axis=1)[:, None]; f = np.cross(n, e); d, j = T.query(X[b], k=near); D = X[j] - X[b][:, None]; room = T.query(X[j.ravel()], k=7)[0][:, -1].reshape(j.shape) ** 2
    w = np.exp(-(d / WIDE) ** 2) * ((N[j] * n[:, None]).sum(2) > 0) * room; V = np.stack([np.ones_like(d), (D * e[:, None]).sum(2), (D * f[:, None]).sum(2)], 2); return np.linalg.solve(np.einsum('nki,nk,nkj->nij', V, w, V) + np.eye(3) * 1e-13, np.einsum('nki,nk,nk->ni', V, w, (D * n[:, None]).sum(2))[:, :, None])[:, 0, 0]


def turning(B, pose, X, e=1e-3):
    """how each point is turned in a pose, from three small steps"""
    p, J = B.p, []
    for k in range(3): q = p.copy(); q[:, k] += e; B.p = q; J.append((B.put(pose) - X) / e)
    B.p = p; return np.stack(J, 2)


def rounded(B, times=7):
    u, one, inv = np.unique(np.round(B.p, 5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); old = B.p.copy(); m = where(old, B.O)[one]; b = np.where(m > .01)[0]
    for _ in range(times):
        want = np.zeros((len(u), 3))
        for pose, share in POSES:
            X = B.put(pose); N = normals(X, B.T, inv)[one]; Y = X[one].copy()
            for k in (.6, -.55): Y[b] += N[b] * (off(Y, N, b) * k * m[b])[:, None]
            want += share * np.einsum('nji,nj->ni', turning(B, pose, X)[one], Y - X[one])
        B.p = B.p + want[inv]
    return B.p - old


if __name__ == '__main__':
    base = os.environ['WEAR_BODIES']; name = sys.argv[1]; files = [os.path.realpath(f'{base}/{name}.npz')] + sys.argv[2:]
    for f in files: shutil.copy2(f, f + '.unround')
    B = Body(name); d = rounded(B); print('moved at most %.1f mm, %d points' % (np.linalg.norm(d, axis=1).max() * 1000, (np.linalg.norm(d, axis=1) > 2e-4).sum()))
    for f in files:
        z = dict(np.load(f, allow_pickle=True)); P = z['P'].astype(float); Q = P.copy(); far, k = cKDTree(B.p - d).query(P, k=4); w = 1 / np.maximum(far, 1e-6); near = (far[:, 0] < .02) & np.isin(z['part'], (0, 1)); Q[near] += ((d[k] * w[:, :, None]).sum(1) / w.sum(1)[:, None])[near]; inv = np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].ravel(); N = z['N'] + normals(Q, z['I'], inv) - normals(P, z['I'], inv)
        z['P'], z['N'] = Q.astype(z['P'].dtype), (N / np.linalg.norm(N, axis=1)[:, None]).astype(z['N'].dtype); np.savez_compressed(f, **z)
