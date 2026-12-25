"""The same clothes on another body:   python tools/wear/refit.py <set> <slug> [quick]      ->  game/characters/wear/<set>@<slug>.bin and .json

The pattern is cut again with the other person's measures and sewn, hung and worn on them like the first. The points stand in the same order and the picture is the same one, so a set
costs one picture however many people wear it: the net of the new drape is read at the places on the pattern (each piece's own share of its width and height) where the first one's points are."""
import numpy as np, os, sys
import cut, bake, pack, check, view
from cut import WORK, Set, Net, drape, save
from body import Body


def share(p, U):
    """a place on a piece as shares of its height and of its width there, so it can be found on the same piece cut for somebody else"""
    q = np.concatenate(list(p.edges.values())); lo, hi = q[:, 1].min(), q[:, 1].max(); ys = np.linspace(lo, hi, 160); w = np.array([p.width(np.clip(y, lo + 1e-3 * (hi - lo), hi - 1e-3 * (hi - lo))) for y in ys]); a, b = np.interp(U[:, 1], ys, w[:, 0]), np.interp(U[:, 1], ys, w[:, 1]); return lo, hi, ys, w, (U[:, 1] - lo) / (hi - lo), (U[:, 0] - a) / np.maximum(b - a, 1e-6)


def refit(name, slug, quick=False, log=print):
    M = cut.load(name); d0, tag = f'{WORK}/{name}', f'{name}@{slug}'; os.makedirs(f'{WORK}/{tag}', exist_ok=True); A = Set(name, Body(M.WHO)); M.cut(A, A.B); B = Body(slug); st = Set(tag, B); M.cut(st, B); N, X, of = drape(st, fine=1.5 if quick else getattr(M, 'FINE', .7), log=log); save(st, N, X, of, f'{WORK}/{tag}/drape.npz')
    z = dict(np.load(d0 + '/drape.npz')); out = np.zeros_like(z['X'])
    for i, (p, q) in enumerate(zip(A.pieces, st.pieces)):                                    # where the first drape's points are on the new one
        a, b = z['start'][i], z['start'][i + 1]; _, _, _, _, v, u = share(p, z['U'][a:b]); lo, hi, ys, w, _, _ = share(q, N.U[N.start[i]:N.start[i + 1]][:1]); y = lo + v * (hi - lo); l, r = np.interp(y, ys, w[:, 0]), np.interp(y, ys, w[:, 1]); G = np.c_[l + u * (r - l), y, np.zeros(b - a)]
        T = N.T[(N.T[:, 0] >= N.start[i]) & (N.T[:, 0] < N.start[i + 1])]; t, wt, _ = cut.nearest(G, np.c_[N.U, np.zeros(N.n)], T, 9.); out[a:b] = np.einsum('ij,ijk->ik', wt, X[T[t]])
    c = np.bincount(z['of']); out = np.stack([np.bincount(z['of'], out[:, k]) / c for k in range(3)], 1)[z['of']]; l = dict(np.load(d0 + '/light.npz')); T0 = z['of'][z['T']]; n = cut.normals(bake.mean(z['of'], out), T0)[z['of']]; ln = cut.normals(bake.mean(z['of'], out), z['of'][l['L0']], len(c))[z['of']]; l['ln'] = np.where((np.linalg.norm(ln, axis=1) > .5)[:, None], ln, n)
    L0, uv = l['L0'], l['uv']; e1, e2, a, b = out[L0[:, 1]] - out[L0[:, 0]], out[L0[:, 2]] - out[L0[:, 0]], uv[L0[:, 1]] - uv[L0[:, 0]], uv[L0[:, 2]] - uv[L0[:, 0]]; det = cut.cr2(a, b); tu = (e1 * b[:, 1:] - e2 * a[:, 1:]) * np.sign(det)[:, None]; t = np.zeros_like(out); [np.add.at(t, L0[:, j], tu) for j in range(3)]; t -= l['ln'] * (t * l['ln']).sum(1, keepdims=True); l['tan'] = t / np.linalg.norm(t, axis=1, keepdims=True).clip(1e-12)
    zs = dict(z); zs['X'] = out; np.savez(f'{WORK}/{tag}/fitted.npz', **zs); r = pack.build(name, log, X=out, B=B, light=l); pack.write(name, tag=slug, res=r, log=log); check.main(tag, log)


if __name__ == '__main__': sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); refit(sys.argv[1], sys.argv[2], 'quick' in sys.argv)
