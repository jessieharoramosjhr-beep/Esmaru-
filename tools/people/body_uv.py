"""Lays the islands of hips and thighs anew in the body's picture. As they were made (for someone who always wore a skirt over them) they are squeezed seven to one: a picture element is .6 mm wide
and over 4 mm high there, and bare thighs come out as streaks. Here each of them is spread out true to shape (as rigid as possible: every triangle keeps its form as well as it can) and set into the
room that lies free. Same points, same triangles, no new seams; every other island stays as it is.
    from body_uv import relay; UV = relay(P, I, UV)       # P points, I triangles, nh: the head's points come first and are left alone"""
import numpy as np
from scipy.sparse import coo_matrix, csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import splu
from scipy.ndimage import binary_dilation, zoom
from scipy.signal import fftconvolve
NH = 13471

def islands(I, n):
    e = np.r_[I[:, [0, 1]], I[:, [1, 2]]]; return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False)[1]

def squeeze(P, t, U):
    """how wide and how high one step of the picture is, over a whole island: its squarest side to its longest"""
    A = P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]; a = U[t[:, 1]] - U[t[:, 0]], U[t[:, 2]] - U[t[:, 0]]; D = a[0][:, 0] * a[1][:, 1] - a[0][:, 1] * a[1][:, 0]; D = np.where(np.abs(D) < 1e-12, 1e-12, D)
    pu = (A[0] * a[1][:, 1:] - A[1] * a[0][:, 1:]) / D[:, None]; pv = (A[1] * a[0][:, :1] - A[0] * a[1][:, :1]) / D[:, None]; w = np.linalg.norm(np.cross(*A), axis=1) + 1e-15; f = lambda p: np.exp((np.log(np.linalg.norm(p, axis=1) + 1e-9) * w).sum() / w.sum()); return f(pu), f(pv), w.sum() / 2

def flatten(P, t, U, rounds=60):
    """the island laid flat, in metres, from where it is now: turn each triangle as it wants to lie, then find the points that suit them all best, over and over"""
    e1, e2 = P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]; L = np.linalg.norm(e1, axis=1).clip(1e-9); x2 = (e1 * e2).sum(1) / L; y2 = np.linalg.norm(np.cross(e1, e2), axis=1) / L; mirror = np.sign(np.median((U[t[:, 1]] - U[t[:, 0]])[:, 0] * (U[t[:, 2]] - U[t[:, 0]])[:, 1] - (U[t[:, 1]] - U[t[:, 0]])[:, 1] * (U[t[:, 2]] - U[t[:, 0]])[:, 0]))
    F = np.stack([np.zeros((len(t), 2)), np.c_[L, 0 * L], np.c_[x2, y2 * mirror]], 1); n = len(P); i, j, w = [], [], []
    cot = lambda a, b: (a * b).sum(1) / np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]).clip(1e-10)
    W = np.stack([cot(F[:, (k + 1) % 3] - F[:, k], F[:, (k + 2) % 3] - F[:, k]) for k in range(3)], 1).clip(.02, 20)      # weight of the side opposite corner k
    for k in range(3): a, b = t[:, (k + 1) % 3], t[:, (k + 2) % 3]; i += [a, b, a, b]; j += [b, a, a, b]; w += [-W[:, k], -W[:, k], W[:, k], W[:, k]]
    A = csr_matrix((np.concatenate(w), (np.concatenate(i), np.concatenate(j))), (n, n)); A = A + csr_matrix((np.full(n, 1e-9), (range(n), range(n))), (n, n)); lu = splu(A.tocsc())
    su, sv, _ = squeeze(P, t, U); X = (U - U.mean(0)) * [su, sv]
    for _ in range(rounds):
        J = np.zeros((len(t), 2, 2))
        for k in range(3): a, b = (k + 1) % 3, (k + 2) % 3; J += W[:, k, None, None] * ((X[t[:, a]] - X[t[:, b]])[:, :, None] * (F[:, a] - F[:, b])[:, None, :])
        c = J[:, 0, 0] + J[:, 1, 1]; s = J[:, 1, 0] - J[:, 0, 1]; h = np.hypot(c, s).clip(1e-12); c, s = c / h, s / h; B = np.zeros((n, 2))
        for k in range(3):
            a, b = (k + 1) % 3, (k + 2) % 3; d = F[:, a] - F[:, b]; r = np.c_[c * d[:, 0] - s * d[:, 1], s * d[:, 0] + c * d[:, 1]] * W[:, k, None]; np.add.at(B, t[:, a], r); np.add.at(B, t[:, b], -r)
        X = lu.solve(B); X -= X.mean(0)
    return X

def draw(U, t, W):
    from PIL import Image, ImageDraw
    im = Image.new('L', (W, W)); d = ImageDraw.Draw(im)
    for q in (U[t] * W): d.polygon([tuple(x) for x in q.tolist()], fill=255, outline=255)
    return np.array(im) > 0

def relay(P, I, UV, nh=NH, G=1024, gap=3, most=1.32, say=True):
    """gap: free elements (of G across) kept round every island; most: no finer than this many picture elements (of 2048) to a millimetre"""
    P = np.asarray(P, float); UV = np.array(UV, dtype=float); t = I[(I >= nh).all(1)]; lab = islands(t, len(P)); li = lab[t[:, 0]]; bad = []
    for c in np.unique(li):
        m = li == c; su, sv, a = squeeze(P, t[m], UV)
        if max(su / sv, sv / su) > 3: bad.append((a, c))
    if not bad: return UV
    free = np.ones(len(t), bool); flat = []
    for a, c in sorted(bad)[::-1]:
        m = li == c; free &= ~m; q, k = np.unique(t[m], return_inverse=True); k = k.reshape(-1, 3); X = flatten(P[q], k, UV[q]) if len(k) > 3 else (UV[q] - UV[q].mean(0)) * squeeze(P[q], k, UV[q])[:2]
        w, V = np.linalg.eigh(np.cov(X.T)); V[:, 0] *= np.sign(np.linalg.det(V)); X = X @ V; flat.append((c, q, k, X))
    full = binary_dilation(draw(UV, t[free], G), iterations=gap); full[:2] = full[-2:] = True; full[:, :2] = full[:, -2:] = True
    def fit(px):        # px: elements of 2048 to a millimetre
        occ = full.copy(); out = {}
        for c, q, k, X in flat:
            best = None
            for turn in range(0, 180, 15 if len(k) > 60 else 90):
                for flip in (0, 180):
                    a = np.radians(turn + flip); Y = X @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) * px * 1000 / 2048; lo = Y.min(0); Y = Y - lo; s = np.ceil(Y.max(0) * G).astype(int) + 3
                    if (s >= G).any(): continue
                    M = draw(Y + 1 / G, k, G)[:s[1], :s[0]]; hit = fftconvolve(occ.astype('f4'), M[::-1, ::-1].astype('f4'), mode='valid') < .5
                    if hit.any(): r, cc = np.nonzero(hit); z = (r + cc * .35).argmax(); v = (r[z] + cc[z] * .35 + .35 * s[0] + s[1]) ; best = max(best or (-1,), (v, r[z], cc[z], turn + flip), key=lambda b: b[0]); hold = (Y + 1 / G, M) if best[1:] == (r[z], cc[z], turn + flip) else hold
            if best is None: return None
            Y, M = hold; r, cc = best[1:3]; out[c] = (q, Y + [cc / G, r / G]); b = binary_dilation(np.pad(M, gap), iterations=gap); r0, c0 = max(r - gap, 0), max(cc - gap, 0); b = b[r0 - r + gap:, c0 - cc + gap:]; b = b[:G - r0, :G - c0]; occ[r0:r0 + b.shape[0], c0:c0 + b.shape[1]] |= b
        return out
    lo, hi, got = .3, most, fit(most)
    if got is None:
        for _ in range(7):
            mid = (lo + hi) / 2; g = fit(mid)
            if g is None: hi = mid
            else: lo, got = mid, g
    else: lo = most
    assert got, 'no room for the thighs'
    for q, Y in got.values(): UV[q] = Y
    if say: print('body picture: %d islands laid anew at %.2f elements to a millimetre' % (len(got), lo), [(round(1000 / 2048 * np.sqrt(np.prod(squeeze(P, t[li == c], UV)[:2])), 2)) for c in got], 'mm')
    return UV

if __name__ == '__main__':
    import sys; z = dict(np.load(sys.argv[1], allow_pickle=True)); z['UV'] = relay(z['P'], z['I'], z['UV']).astype(z['UV'].dtype); np.savez_compressed(sys.argv[2], **z)
