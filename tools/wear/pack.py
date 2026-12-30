"""The finished set as the game loads it: weights from the skin beneath, sway for what hangs, turned-in edges, which skin lies hidden.

    python tools/wear/pack.py <set>            writes game/characters/wear/<set>.bin, .json, <set>-fold.jpg and its line in sets.json
    python tools/wear/pack.py <set> check      only the table: how near the cloth lies, and whether skin or a lower layer comes through in twelve poses

The bytes are written down in README.md. Weights: a point goes with the skin it lies on (only the arm's skin for a sleeve, never the arm's for a coat's side), evened
out over the cloth so that no thread is torn between two bones; the further a point hangs from the body the more it is evened out, and the more it sways."""
import numpy as np, json, os, sys, shutil, hashlib
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from PIL import Image
import cut, under, lift, body as BD
from cut import C, WORK, f8, i4
from body import Body, IDLE, POSES, G, S as step
from bake import mean

ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..'); GAME = ROOT + '/game/characters/'; UV = 8.
PT = np.dtype([('p', '<f4', 3), ('n', 'i1', 3), ('a', 'i1'), ('t', 'i1', 4), ('c', '<u2', 2), ('f', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4), ('sway', 'u1'), ('mat', 'u1'), ('part', 'u1'), ('wear', 'u1')]); assert PT.itemsize == 40


def even_out(A, W, k, lock=None):
    for _ in range(k): N = A @ W; W = N if lock is None else W * lock + N * (1 - lock)
    return W


def weights(B, st, z, X):
    """for every point of the dense cloth (joined seams): the joints of body.py; and how freely it hangs"""
    of, T, reg0, lay = z['of'], z['T'], z['region'], z['layer']; n = of.max() + 1; x = mean(of, X); reg = np.zeros(n, int); reg[of[::-1]] = reg0[::-1]; P = B.put(IDLE); W = np.zeros((n, BD.NJ)); D = np.zeros(n)
    arm = {q: B.w26[:, list(BD.ARM[q])].sum(1) for q in 'LR'}; leg = {q: B.w26[:, list(BD.LEG[q])].sum(1) for q in 'LR'}; low = B.w26[:, [4, 6, 18, 19, 20, 21]].sum(1)
    ok = {0: (low < .05) & (arm['L'] + arm['R'] < getattr(st, 'arms', .8)), 1: arm['L'] > .04, 2: arm['R'] > .04, 3: (leg['R'] < .5) & (low < .05), 4: (leg['L'] < .5) & (low < .05), 5: np.ones(len(P), bool), 6: np.ones(len(P), bool)}
    for r in np.unique(reg): m = reg == r; t = B.T[ok[r][B.T].all(1)]; i, w, d = cut.nearest(x[m], P, t, .6); W[m] = np.einsum('ij,ijk->ik', w, B.w[t[i]]); D[m] = np.maximum(d, 0)
    e = of[np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])]; e = e[e[:, 0] != e[:, 1]]; e = np.unique(np.sort(e, 1), axis=0); i, j = np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]]; A = coo_matrix((np.ones(len(i)), (i, j)), (n, n)).tocsr(); deg = np.asarray(A.sum(1)).ravel().clip(1); A = coo_matrix((1 / deg[A.tocoo().row], (A.tocoo().row, A.tocoo().col)), (n, n)).tocsr()
    h = float(z['h']); W = even_out(A, W, int(24 / h)); hang = step(.012, .06, D)[:, None]; W2 = even_out(A, W, int(90 / h ** 1.5), lock=1 - hang); W = W * (1 - hang) + W2 * hang; W /= W.sum(1, keepdims=True)
    if getattr(st, 'ride', False):       # what lies on another garment moves with that garment, not with the skin far below: else the sleeve of a doublet follows the arm and comes out through the back of the coat over it
        lay_ = np.zeros(n, int); lay_[of[::-1]] = lay[::-1]; Tw = of[T]; nr = cut.normals(x, Tw)
        for l_ in sorted(set(lay_))[1:]:
            m = np.where(lay_ == l_)[0]; t = Tw[(lay_[Tw] < l_).all(1)]; k, w, d = cut.nearest(x[m], x, t, .035); q = t[np.maximum(k, 0)]; f = np.where((k >= 0) & (np.einsum('ij,ijk,ik->i', w, nr[q], nr[m]) > .5), 1 - step(.014, .034, np.abs(d)), 0.)[:, None]; W[m] = W[m] * (1 - f) + np.einsum('ij,ijk->ik', w, W[q]) * f
            lock = np.ones((n, 1)); lock[m] = 0; W = even_out(A, W, int(7 / h), lock=lock)
        W /= W.sum(1, keepdims=True)
    # sway: how far below the last place that rests on the body
    held = (D < .010); s = np.zeros(n); y = x[:, 1]; dist = np.where(held, 0., 9.); L = {}; ed = np.linalg.norm(x[i] - x[j], axis=1)
    for _ in range(int(130 / h)): c = dist[j] + ed; m = np.full(n, 9.); np.minimum.at(m, i, c); new = np.minimum(dist, m); done = np.abs(new - dist).max() < 1e-5; dist = new; 
    sway = step(.03, .55, dist) * step(.006, .05, D); sway = even_out(A, sway[:, None], int(12 / h))[:, 0]
    if 'tY' in z:
        low = getattr(st, 'learn', None); B.long = bool(low); W1 = learned(B, z, W, D, A, x)
        if low: f = (1 - step(low * .01 - .03, low * .01 + .05, x[:, 1])) * ((reg != 1) & (reg != 2)); W1 = W + (W1 - W) * f[:, None]      # only what hangs below S.learn has learned: a wide sleeve hangs beside the hip too, and there it learned from the legs to stay behind when the arm went up
        W = W1
    if getattr(st, 'robe', None):       # S.robe = height of the waist (cm): what hangs below it hangs from the hips alone; the game lays it over his knees (055zzz7k, uRb)
        f = ((1 - step(st.robe * .01 - .06, st.robe * .01 + .02, x[:, 1])) * ((reg != 1) & (reg != 2)))[:, None]; lay_ = np.zeros(n, int); lay_[of[::-1]] = lay[::-1]; f = f * np.isin(lay_, getattr(st, 'robed', None) or np.unique(lay_))[:, None]; W = W * (1 - f); W[:, 0] += f[:, 0]          # S.robed = layers this is true of (a gown over hose: the hose, marked snug, stay with the legs)
    cone_ = getattr(st, 'cone', None) or getattr(st, 'skirt', None)      # S.skirt: the same shares for a soft skirt that hangs as the solver laid it
    if cone_:       # a skirt that stands off the legs (cut.py, cone()): it is one piece, not two trouser legs. Down its middle the left leg and the right pulled at neighbouring points, and the hem came to a peak there. So the shares run evenly from side to side, and half of it hangs from the hips alone; a leg that swings out still pushes it (the capsules in 055zzz7k)
        q = cone_; top, full = q['top'] * .01, q['full'] * .01; f = (1 - step(full, top, x[:, 1])) * ((reg != 1) & (reg != 2)); W = W * (1 - f[:, None]) + even_out(A, W, min(4 * int((q.get('even', 9.) / h) ** 2 / 4 + 1), 1400), lock=(f <= 0).astype(float)[:, None]) * f[:, None]; g = (q.get('hips', .5) * f)[:, None]; W = W * (1 - g); W[:, 0] += g[:, 0]; k_ = min(4 * int((22. / h) ** 2 / 4 + 1), 2600); sway = sway * (1 - f) + even_out(A, sway[:, None], k_, lock=(f <= 0).astype(float)[:, None])[:, 0] * f; y_ = x[:, 1]; low = y_[f > 0].min(); sway = np.maximum(sway, .32 * step(full, low + .12, y_) * f)          # and it swings as one: as freely before the thigh as between the knees; and freely enough all along the hem for the capsules of the legs (055zzz7k) to push it: they ask .22
    for l_, n_ in getattr(st, 'even', {}).items():       # S.even = {layer: cm}: a cape lies over chest, shoulders and arms at once. It goes with the skin beneath it, but evened out over that many cm, so that its hem stays one line when an arm goes up
        lay_ = np.zeros(n, int); lay_[of[::-1]] = lay[::-1]; m = lay_ == l_; r_ = 4 * int((n_ / h) ** 2 / 4 + 1); lock = np.where(m, 0., 1.)[:, None]; W = even_out(A, W, min(r_, 900), lock=lock)
    if getattr(st, 'hangs', None):       # S.hangs = dict(layer=, top=cm, soft=cm, chest=share): a cloak. Above `top` it lies on shoulder and arm and goes with them; what hangs below hangs from the breast and the hips alone, whatever arm or leg is near it
        q = st.hangs; lay_ = np.zeros(n, int); lay_[of[::-1]] = lay[::-1]; m = lay_ == q['layer']; f = ((1 - step((q['top'] - q['soft']) * .01, q['top'] * .01, x[:, 1])) * m)[:, None]; to = np.zeros(BD.NJ); to[1], to[0] = q.get('chest', .5), 1 - q.get('chest', .5); W = W * (1 - f) + to * f; W = even_out(A, W, min(4 * int((6. / h) ** 2 / 4 + 1), 600), lock=np.where(m & (f[:, 0] > 0), 0., 1.)[:, None])
    if getattr(st, 'holds', None):       # S.hold: what is tied fast goes with the skin under it, point for point, and what is within a finger's breadth of it very nearly so
        pin = np.zeros(n, bool); names = {p.name: i for i, p in enumerate(st.pieces)}; pc, U = z['pc'], z['U']
        for p, _, ed in st.holds: k = pc == names[p.name]; k = k if ed is None else k & (cKDTree(cut.even(p.edges[ed], 400)).query(U)[0] < .05); pin[of[k]] = True
        for p in (st.ruffle[0] if getattr(st, 'ruffle', None) else ()): pin[of[pc == names[p.name]]] = True
        i_, w_, _ = cut.nearest(x, P, B.T, .6); S_ = np.einsum('ij,ijk->ik', w_, B.w[B.T[i_]]); f = np.exp(-(cKDTree(x[pin]).query(x)[0] / .022) ** 2)[:, None]; W = W * (1 - f) + S_ * f; W /= W.sum(1, keepdims=True)
    return W, sway, D


def simplex(w):
    """the nearest set of weights that are none below nought and add to one"""
    u = -np.sort(-w, 1); c = np.cumsum(u, 1) - 1; k = np.arange(1, w.shape[1] + 1); r = (u - c / k > 0).sum(1); return np.maximum(w - (c[np.arange(len(w)), r - 1] / r)[:, None], 0)


# the ways of holding his arms at which the cloth round a shoulder is laid: as the game's own rig holds them (arms.json, read off in the game: each joint's turning against the one it hangs on, degrees; both arms at once, two ways a line)
WAYS = [{int(k): tuple(v) for k, v in p.items()} for p in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arms.json')))]


def close_by(X, N, far=.011, k=14):
    """for every point the mean of those round it that face its own way, whatever garment they are part of: layers that lie on each other are to move as one"""
    n = len(X); d, i = cKDTree(X).query(X, k=k); w = np.exp(-(d / far) ** 2 * 2) * (np.einsum('ik,ijk->ij', N, N[i]) > .35) * (d < far * 1.6); w[:, 0] = np.maximum(w[:, 0], 1e-3); w /= w.sum(1, keepdims=True); return coo_matrix((w.ravel(), (np.repeat(np.arange(n), k), i.ravel())), (n, n)).tocsr()


def fewer(B, Q, stiff, under_=None, hold=.15, most=8, tie=3e-4):
    """round a shoulder the cloth hangs on eight or ten joints, chosen for skin. Here it is first laid as cloth lies (lift.py) in all of WAYS and POSES, then each point gets the shares of at most eight joints that bring it there: four
    stand with the point, the rest in a list of their own (`more`, write). With four, chosen each for itself, a hem came out torn. hold: how firmly it keeps to where the skin would carry it. stiff: numbers of the small closed shapes
    (buttons), whose points stay together"""
    W = Q['W']; go = np.where((W[:, BD.SEWN:].sum(1) > .004) & (stiff < 0))[0]
    if not len(go): return W
    K = WAYS + list(POSES.values()); ms = [B.mats(k) for k in K]; r = B.back(IDLE, Q['X'], W); ring = np.where((stiff < 0) & (cKDTree(Q['X'][go]).query(Q['X'])[0] < .03))[0]; own = np.isin(ring, go); X, N = Q['X'][ring], Q['N'][ring]
    P = B.put(IDLE); n = cut.normals(P, B.T); k = cKDTree(P).query(X)[1]; gap = ((X - P[k]) * n[k]).sum(1); held = np.unique(np.round(X * 2e4).astype(int), axis=0, return_inverse=True)[1].reshape(-1); Y = []; skin = []
    for k, M in zip(K, ms): Y.append(np.einsum('iab,ib->ia', np.einsum('ij,jab->iab', W[ring], M)[:, :, :3], r[ring]) + np.einsum('ij,ja->ia', W[ring], M[:, :, 3])); p = B.put(k); skin.append((p, cut.normals(p, B.T), cKDTree(p)))
    V = lift.lie(X, N, Y, np.where(own, hold, 1.), skin=skin, gap=gap, held=held); a = lift.fit(B, W, r[go], go, close_by(X[own], N[own]), ms, [v[own] for v in V], most, tie); u = np.unique(held[own], return_index=True, return_inverse=True); a = a[u[1]][u[2].reshape(-1)]; out = W.copy(); out[go] = a
    for lo, up in under_ or []:                                                                    # what lies under another layer goes with it: with the same shares neither can come through the other. Past the hem of the upper one it goes back to its own
        a_, b_ = np.where((Q['part'] == lo) & np.isin(np.arange(len(W)), go))[0], np.where((Q['part'] == up) & (stiff < 0))[0]
        if not len(a_) or not len(b_): continue
        x, n = Q['X'][a_], Q['N'][a_]; d, k = cKDTree(Q['X'][b_]).query(x, k=16); e = Q['X'][b_[k]] - x[:, None]; h = np.einsum('ijk,ik->ij', e, n); t = np.sqrt((d ** 2 - h ** 2).clip(0)); q = np.exp(-(t / .007) ** 2) * (np.einsum('ijk,ik->ij', Q['N'][b_[k]], n) > .3) * (np.abs(h) < .026) + 1e-12
        f = (1 - step(.006, .03, np.where(q > 2e-12, t, 1.).min(1)))[:, None]; w = np.einsum('ij,ijk->ik', q / q.sum(1, keepdims=True), out[b_[k]]); w = out[a_] * (1 - f) + w * f; w = np.where(w >= -np.sort(-w, 1)[:, most - 1:most], w, 0); out[a_] = w / w.sum(1, keepdims=True)
    a = out[go]
    small = np.where((stiff >= 0) & (W[:, BD.SEWN:].sum(1) > .004))[0]
    if len(small):                                                                                 # a button goes with the cloth it is sewn to
        t = cKDTree(Q['X'][go])
        for g in np.unique(stiff[small]): m = stiff == g; out[m] = a[t.query(Q['X'][m].mean(0))[1]]
    return out


def learned(B, z, W, D, A, x, rounds=260):
    """what hangs free follows the bones that bring it nearest to where the simulated cloth lay in nine poses: a skirt lies on the thighs when they sit"""
    of, tof = z['of'], z['tof']; n = tof.max() + 1; c = np.bincount(tof); m = lambda a: np.stack([np.bincount(tof, a[:, k], n) for k in range(a.shape[1])], 1) / c[:, None]; X0 = m(z['tX']); Y = np.stack([m(y) for y in z['tY']])
    # the first guess on the coarse net: from the fine one
    i = cKDTree(x).query(X0, k=3); q = 1 / (i[0] + 1e-4); q /= q.sum(1, keepdims=True); W0 = np.einsum('ij,ijk->ik', q, W[i[1]]); d = np.einsum('ij,ij->i', q, D[i[1]]); r = B.back(IDLE, X0, W0); J = np.array([0, 11, 12, 1, 3, 5, 16, 17, 4, 6, 7, 8, 9, 10]); K = [B.mats(IDLE)] + [B.mats(POSES[k]) for k in (z['tpose'].tolist() if 'tpose' in z else cut.TEACH)]; Y = np.concatenate([X0[None], Y]); H = np.zeros((n, len(J), len(J))); b = np.zeros((n, len(J)))
    say = [1.] + [.12 if getattr(B, 'long', False) and k == 'bend' else 1. for k in (z['tpose'].tolist() if 'tpose' in z else cut.TEACH)]      # when he bows, a long skirt hangs straight down from his chest, a hand and more before his legs: no bone can bring it there, and trying to spoiled the other poses
    for M, y, s_ in zip(K, Y, say): V = np.einsum('jab,ib->ija', M[J][:, :, :3], r) + M[J][:, :, 3][None] - y[:, None]; H += s_ * np.einsum('ija,ika->ijk', V, V)                       # distance of every bone's own answer from where the cloth lay
    lam = .004 * (1 - step(.006, .035, d)) + 2.5e-4; w0 = W0[:, J]; w0 = w0 / w0.sum(1, keepdims=True).clip(1e-6); keep = W0[:, J].sum(1); H[:, range(len(J)), range(len(J))] += lam[:, None]; L = np.abs(H).sum(2).max(1)[:, None]; w = w0.copy(); v = w; t = 1.
    for _ in range(rounds): g = np.einsum('ijk,ik->ij', H, v) - lam[:, None] * w0; new = simplex(v - g / L); t2 = (1 + (1 + 4 * t * t) ** .5) / 2; v = new + (t - 1) / t2 * (new - w); w, t = new, t2
    err = lambda w_: np.sqrt(np.mean([((np.einsum('ij,ija->ia', w_, np.einsum('jab,ib->ija', M[J][:, :, :3], r) + M[J][:, :, 3][None]) - y) ** 2).sum(1) for M, y in zip(K, Y)], 0)); hang = d > .03; print('  hanging cloth misses the simulated place by', (err(w0)[hang].mean() * 100).round(1), 'cm with the skin\'s weights,', (err(w)[hang].mean() * 100).round(1), 'cm learned')
    dW = np.zeros_like(W0); dW[:, J] = (w - w0) * keep[:, None]; i = cKDTree(X0).query(x, k=4); q = 1 / (i[0] + 2e-3) ** 2; q /= q.sum(1, keepdims=True); dW = np.einsum('ij,ijk->ik', q, dW[i[1]]); h = float(z['h']); dW = even_out(A, dW, int(9 / h)); return simplex(W + dW)


def edges(L, X, N, of, free):
    """the free edges of a light net, in order round each piece: pairs of points with the cloth on their left"""
    e = np.concatenate([L[:, [0, 1]], L[:, [1, 2]], L[:, [2, 0]]]); q = of[e]; k = np.sort(q, 1); _, inv, c = np.unique(k, axis=0, return_inverse=True, return_counts=True); m = (c[inv.ravel()] == 1) & free[e].all(1); return e[m]


def lay_flat(X, N, T, of, still, rounds=24, most=.005, log=print):
    """the short list of triangles spans folds finer than itself, and here and there one of them ends up turned over: a small dark tear. Its corners are moved toward their neighbours (5 mm at most, never at an edge) until it looks the way the cloth does there"""
    _, o = np.unique(of, return_inverse=True); m = o.max() + 1; c = np.bincount(o); P = np.stack([np.bincount(o, X[:, j], m) for j in range(3)], 1) / c[:, None]; old = P.copy(); t = o[T]; e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=m).clip(1); fix = np.bincount(o, still, m) > 0; n = N[T].mean(1); first = None
    for _ in range(rounds):
        f = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); f /= np.linalg.norm(f, axis=1, keepdims=True).clip(1e-12); bad = (f * n).sum(1) < .15; first = bad.sum() if first is None else first
        if not bad.any(): break
        h = np.zeros(m); h[t[bad]] = .5; h[fix] = 0; mid = np.stack([np.bincount(e[:, 0], P[e[:, 1], j], m) for j in range(3)], 1) / deg[:, None]; P += (mid - P) * h[:, None]; v = P - old; r = np.linalg.norm(v, axis=1, keepdims=True); P = old + v * np.minimum(1, most / r.clip(1e-9))
    log(f'  triangles turned over: {first}, now {bad.sum()}'); return X + (P - old)[o]


def combed(X, U, pc, only, reach=.016):
    """S.comb = (pieces): the picture on them follows the cloth as it lies now. The set's own shapings (ribs, cone, dip: cut.py) and a crease leave triangles whose place on the pattern no longer fits their place on him, and hair drawn by the pattern broke into little shards there (Halen Reed's tunic, 29 Dec 2026).
    So every point takes the place the cloth within three centimetres says it has. U: cm on the pattern; returns new ones"""
    U = U.astype(float).copy()
    for p in only:
        m = np.where(pc == p)[0]; x = X[m]; d, j = cKDTree(x).query(x, 90); w = np.exp(-.5 * (d / reach) ** 2) + 1e-9
        for _ in range(2):
            u = U[m]; cx = (x[j] * w[:, :, None]).sum(1) / w.sum(1)[:, None]; cu = (u[j] * w[:, :, None]).sum(1) / w.sum(1)[:, None]; A = x[j] - cx[:, None]; G = np.einsum('ni,nia,nib->nab', w, A, A) + np.eye(3) * 1e-7 * w.sum(1)[:, None, None]; R = np.einsum('ni,nia,nib->nab', w, A, u[j] - cu[:, None]); U[m] = cu + np.einsum('na,nab->nb', x - cx, np.linalg.solve(G, R))
    return U


def build(name, log=print, X=None, B=None, light=None):
    M = cut.load(name); B = B or Body(M.WHO); st = cut.Set(name, B); M.cut(st, B); z = dict(np.load(f'{WORK}/{name}/drape.npz')); l = dict(np.load(f'{WORK}/{name}/light.npz')) if light is None else light; X = z['X'] if X is None else X; U, pc, of = z['U'], z['pc'], z['of']; U = combed(X, U, pc, [i for i, p in enumerate(st.pieces) if p.name in st.comb]) if getattr(st, 'comb', None) else U; L0, L1 = l['L0'], l['L1']; ln = l['ln']
    # the weights always anew: the body's own may have changed since the pictures were baked
    W, sway, D = weights(B, st, z, X); W, sway, D = W[of], sway[of], D[of]; W0 = W
    if B.girdle or B.help: w_ = B.w; B.w = np.pad(B.w0, ((0, 0), (0, BD.NJ - B.w0.shape[1]))); W0 = weights(B, st, z, X)[0][of]; B.w = w_      # the same without the shoulders' own joints: tells a sleeve from a back
    P = st.pieces; th = z['thick']; mats = []; [mats.append(p.cloth) for p in P if p.cloth not in mats]; parts = [q['name'] for q in st.parts]; pm, pp = np.array([mats.index(p.cloth) for p in P]), np.array([parts.index(p.part) for p in P]); wear = np.array([p.cloth.wear for p in P])[pc]
    # rubbed and faded where it is used: edges, elbows, knees, seat, the front of the belly
    O = np.einsum('jab,jb->ja', B.mats(IDLE)[:, :, :3], B.O) + B.mats(IDLE)[:, :, 3]; near = lambda j, r: np.exp(-(np.linalg.norm(X - O[j], axis=1) / r) ** 2); w = .18 + .82 * np.maximum.reduce([np.exp(-(z['rim'] / 2.6) ** 2), .8 * near(4, .09), .8 * near(6, .09), .9 * near(8, .10), .9 * near(10, .10), .45 * np.exp(-((X[:, 1] - B.waist_y * .01) / .05) ** 2)]); wear = (wear * w).clip(0, 1)
    use = np.unique(np.concatenate([L0.ravel(), L1.ravel()])); new = np.full(len(X), -1); new[use] = np.arange(len(use)); Q = dict(X=X[use], N=ln[use], T=l['tan'][use], hand=l['hand'][use], U=U[use] * .01, F=l['uv'][use], W=W[use], W0=W0[use], sway=sway[use], air=l['wide'][use], mat=pm[pc[use]], part=pp[pc[use]], wear=wear[use]); I = [new[L0], new[L1]]
    # an edge is turned in: cloth has a thickness, and from below its other side shows
    add = {k: [] for k in Q}; n = len(use); rims = []
    e = edges(L0, X, ln, of, z['free']); Q['X'] = lay_flat(Q['X'], Q['N'], I[0], of[use], np.isin(use, e), log=log); far_use = np.zeros(len(X), bool); far_use[L1.ravel()] = True
    if len(e):
        u, inv = np.unique(e, return_inverse=True); inv = inv.reshape(-1, 2); d = X[e[:, 1]] - X[e[:, 0]]; o = np.cross(d, ln[e[:, 0]] + ln[e[:, 1]]); o /= np.linalg.norm(o, axis=1, keepdims=True).clip(1e-9); out = np.zeros((len(u), 3)); [np.add.at(out, inv[:, k], o) for k in (0, 1)]; out /= np.linalg.norm(out, axis=1, keepdims=True).clip(1e-9); t = th[u][:, None]; nu = ln[u]; inn = np.minimum(.012, 4 * t + .006)
        # in a wave of a frill the cloth curves inward under its edge, and the turned-in edge would stand out through it: there it is laid deeper
        at = X[u] - nu * t * 1.15 - out * inn; k, _, far_ = cut.rays(at + nu * .006, -nu, X, L0, .012); deep = np.where(k >= 0, np.clip(far_ - .006 + .5 * t[:, 0], 0, .006), 0)[:, None]
        for pos, nor in ((X[u] + out * t * .45 - nu * t * .55, out * .9 - nu * .43), (at - nu * deep, -nu)):
            for k, v in dict(X=pos, N=nor / np.linalg.norm(nor, axis=1, keepdims=True), T=l['tan'][u], hand=l['hand'][u], U=U[u] * .01, F=l['uv'][u], W=W[u], W0=W0[u], sway=sway[u], air=l['wide'][u] * .8, mat=pm[pc[u]], part=pp[pc[u]], wear=wear[u]).items(): add[k].append(v)
        a, b = new[e[:, 0]], new[e[:, 1]]; m = len(u); a1, b1 = n + inv[:, 0], n + inv[:, 1]; a2, b2 = a1 + m, b1 + m; mid = np.stack([(at - nu * deep)[inv[:, 0]], (at - nu * deep)[inv[:, 1]]]); cen = np.concatenate([mid, mid.mean(0, keepdims=True), .5 * mid.mean(0, keepdims=True) + .25 * (X[e[:, 0]] + X[e[:, 1]])[None]]); no = nu[inv[:, 0]] + nu[inv[:, 1]]; no /= np.linalg.norm(no, axis=1, keepdims=True).clip(1e-9); in_ = np.all([cut.rays(c + no * 1e-4, no, X, L0, .02)[0] >= 0 for c in cen], 0)      # what of it would still be seen from outside is left away
        rim = np.concatenate([np.stack([b, a, a1], 1), np.stack([b, a1, b1], 1), np.stack([b1, a1, a2], 1)[in_], np.stack([b1, a2, b2], 1)[in_]]); log(f'  turned-in edge: {(~in_).sum()} of {len(in_)} left away where they would show'); I[0] = np.concatenate([I[0], rim]); Q = {k: np.concatenate([Q[k]] + add[k]) for k in Q}
    for lo, up, how in getattr(st, 'press', ()):       # S.press: (lower part, upper part, metres): a sleeve pressed down by the cap of the coat over it, so that it does not work out at that cap's hem when the arm moves
        a = np.where((Q['part'] == parts.index(lo)) & (Q['W0'][:, [3, 4, 5, 6, 26, 27]].sum(1) > .5))[0]; Tu = I[0][Q['part'][I[0][:, 0]] == parts.index(up)]; k, _, _ = cut.rays(Q['X'][a], Q['N'][a], Q['X'], Tu, .03); E = under.rim(Q['X'], Tu, Q['N'])[0]
        f = np.where(k >= 0, 1., 1 - step(0, .012, cKDTree(E).query(Q['X'][a])[0])); Q['X'][a] -= Q['N'][a] * (how * f)[:, None]
    import solids; st.swayed = sway; S0 = solids.make(st, B, z, X, W, mats, parts, log); k0 = 0; stiff = [np.full(len(Q['X']), -1)]
    for q in S0:                                                        # belts, buckles, buttons, shoes: small closed shapes with weights of their own
        k = len(Q['X']); m = len(q['X']); q['W0'] = q['W']; stiff.append(np.full(m, len(stiff))); q['F'] = l['solidF'][k0:k0 + m]; k0 += m; turned(q)
        for key in Q: Q[key] = np.concatenate([Q[key], np.broadcast_to(q[key], (m, *Q[key].shape[1:]))]) if len(q[key]) != m else np.concatenate([Q[key], q[key]])
        I[0] = np.concatenate([I[0], q['I0'] + k]); I[1] = np.concatenate([I[1], q['I1'] + k])
    flat = np.isnan(Q['F'][:, 0]); Q['F'][flat] = [.9985, .9985]; Q['solid'] = np.concatenate(stiff) >= 0; Q['W'] = fewer(B, Q, np.concatenate(stiff), [(parts.index(a), parts.index(b)) for a, b in (('doublet', 'coat'), ('shirt', 'doublet')) if a in parts and b in parts]); return M, B, st, z, l, Q, I, mats, parts


def turned(q):
    """tangents of a shape with its own place in the relief picture: along that picture"""
    X, N, T, F = q['X'], q['N'], q['I0'], q['F']; ok = ~np.isnan(F[T]).any((1, 2)); T = T[ok]
    if not len(T): return
    e1, e2, a, b = X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]], F[T[:, 1]] - F[T[:, 0]], F[T[:, 2]] - F[T[:, 0]]; d = np.sign(cut.cr2(a, b))[:, None]; tu, tv = (e1 * b[:, 1:] - e2 * a[:, 1:]) * d, (e2 * a[:, :1] - e1 * b[:, :1]) * d; t, h = np.zeros_like(X), np.zeros(len(X)); [np.add.at(t, T[:, j], tu) for j in range(3)]; t -= N * (t * N).sum(1, keepdims=True); L = np.linalg.norm(t, axis=1); ok = L > 0; t[ok] /= L[ok, None]; [np.add.at(h, T[:, j], (np.cross(N[T[:, j]], t[T[:, j]]) * tv).sum(1)) for j in range(3)]; q['T'] = np.where(ok[:, None], t, q['T']); q['hand'] = np.where(ok, np.where(h < 0, -1., 1.), q['hand'])


def back(B, Q):
    r, n = B.back(IDLE, Q['X'], Q['W'], Q['N']); t = np.einsum('iba,ib->ia', np.einsum('ij,jab->iab', Q['W'], B.mats(IDLE))[:, :, :3], Q['T']); t -= n * (t * n).sum(1, keepdims=True); return r, n, t / np.linalg.norm(t, axis=1, keepdims=True).clip(1e-12)


def four(W): W = np.maximum(W - np.sort(W, 1)[:, -5:-4], 0); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); return np.where(q > 0, o, 0), q


def rest(W, j):
    """what four() left out: the joints with the fifth to the eighth largest share, and how much of the whole each of them has (in 255ths; the four share what is left). Only for points of which one of the four is a joint of a shoulder"""
    o = np.argsort(-W, 1)[:, 4:8]; w = np.take_along_axis(W, o, 1); own = (j >= BD.SEWN).any(1); q = np.round(w * 255).astype(int) * own[:, None]; return np.concatenate([np.where(q > 0, o, 0), q], 1)[own].astype(np.uint8)


def hidden(B, Q, I, parts, join=0., closed=None, lim=.022, sleeves=None, opened=0.):
    """skin that nobody can ever see, because cloth that never comes off lies over it, well away from any edge. join (metres; a set's JOIN): the skin's net is made of many patches that only lie side by side; points this near
    to each other count as neighbours. Without it a covered patch of less than 140 points is taken for a single spot and drawn after all, and comes through the hose at every step.
    closed = (low, high), metres (a set's CLOSED): between these heights the innermost garment is closed all round, legs and trunk; in the groin no ray finds it, because there is only a fold between the thighs.
    lim (metres; a set's SKIN_TO): so far in from every edge the skin is still drawn.
    sleeves = (out, down) in metres (a set's SLEEVES): under a shirt with sleeves the shoulder, the armpit and the arm are never seen: from `out` metres beside the middle, and down the arm to `down` above (or, below nought, under) the elbow. When somebody reaches, the armhole behind opens a finger wide, and skin came out of it
    opened (metres above the ground; a set's OPEN): a skirt hangs open below. Up to this height the legs are drawn although cloth lies before them: when somebody kneels or runs one looks in under the hem, and there a leg ended in torn edges. They lie a few
    millimetres further in than they are, more the farther from the hem. Keep it well below the groin (the hips are never drawn)"""
    off = [i for i, q in enumerate(parts) if q['off']]; T = I[0][~np.isin(Q['part'][I[0][:, 0]], off)]; P = B.put(IDLE); n = cut.normals(P, B.T); e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); a = np.cross(n, [0, .3, 1.]); a /= np.linalg.norm(a, axis=1, keepdims=True).clip(1e-9); b = np.cross(n, a); best = np.zeros(len(P)); main_ = np.zeros(len(P), bool)
    for u, v in ((0, 0), (.5, 0), (-.5, 0), (0, .5), (0, -.5), (.9, .0), (-.9, 0), (0, .9), (0, -.9)): t, w, d = cut.rays(P - n * .010, n + a * u + b * v, Q['X'], T, .12); h = (t >= 0) & (d < .065); best += h; main_ |= h if (u, v) == (0, 0) else False
    hit0 = main_.copy(); best = main_ & (best >= 6); e2 = np.concatenate([B.T[:, [0, 1]], B.T[:, [1, 2]], B.T[:, [2, 0]]]); g = coo_matrix((np.ones(len(e2)), (e2[:, 0], e2[:, 1])), (len(P), len(P))); g = g + g.T; pr = cKDTree(P).query_pairs(join, output_type='ndarray') if join else []; g = g if not len(pr) else g + (lambda q: q + q.T)(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), (len(P), len(P))))
    for want in (False, True):                                          # single spots, bare or covered, are a ray through a fold, not a hole
        i = np.where(best == want)[0]; c, lab = connected_components(g.tocsr()[i][:, i]); few = np.bincount(lab) < 140; open_ = np.bincount(lab, ~hit0[i]) >= 6; few &= want | ~open_; best[i[few[lab]]] = not want      # (but six points side by side with nothing straight in front of them are an opening: a neck slit)
    for q in ([] if not os.environ.get('WEAR_SAY') else [best]): i = np.where(~hit0)[0]; c, lab = connected_components(g.tocsr()[i][:, i]); print([(int(k), np.round(P[i[lab == j]].mean(0), 2).tolist()) for j, k in enumerate(np.bincount(lab)) if k < 200])
    if closed: best |= (P[:, 1] > closed[0]) & (P[:, 1] < closed[1]) & (B.w26[:, [i for q in 'LR' for i in BD.ARM[q]]].sum(1) < .3)
    if sleeves:
        M_ = B.mats(IDLE); J_ = np.einsum('jab,jb->ja', M_[:, :, :3], B.O) + M_[:, :, 3]; low = (closed or (0, .95))[1]
        for sh, el in ((3, 4), (5, 6)): best |= (P[:, 0] * np.sign(J_[sh][0]) > sleeves[0]) & (P[:, 1] < J_[sh][1] + .035) & (P[:, 1] > max(low, J_[el][1] + sleeves[1]))
    # not by a hand's breadth from where the covering ends: the last centimetres before an edge stay drawn
    under = best & (P[:, 1] < opened) & (B.w26[:, [i for q in 'LR' for i in BD.LEG[q]]].sum(1) > .5); edge = cKDTree(P[~best]).query(P[under])[0] if under.any() else None; best &= ~under
    bare = np.where(~best)[0]; d = cKDTree(P[bare]).query(P)[0] if len(bare) else np.full(len(P), 9.); o = np.zeros(len(B.P), np.uint8); o[B.of] = np.where(best & (d > lim), 255, 0); s = best & (d <= lim); o[B.of[s]] = np.round(20 * d[s] / lim).astype(np.uint8)
    if under.any(): o[B.of[under]] = np.round(np.minimum(60, 900 * edge)).astype(np.uint8)
    return o


def cuffs(p, n, t, O, pick, low=.027, soft=.008):
    """linen gathered into a cuff lies round the wrist: a pleat that the cloth simulation left standing off like a thorn is laid down. p, n, t: places, normals and tangents of the person at rest,
    O the joints at rest, pick the points of the frill. Farther than `low` metres from the middle of the wrist a point comes in, never past low + soft, and what lay outside still lies outside"""
    p, n, t = p.copy(), n.copy(), t.copy()
    for el, wr in ((4, 19), (6, 21)):
        a = O[el] - O[wr]; a = a / np.linalg.norm(a); i = np.where(pick & (np.linalg.norm(p - O[wr], axis=1) < .09))[0]; q = p[i] - O[wr]; h = q @ a; v = q - h[:, None] * a; r = np.linalg.norm(v, axis=1); far = r > low; i, h, v, r = i[far], h[far], v[far], r[far]
        if not len(i): continue
        e = v / r[:, None]; k = np.tanh((r - low) / soft); r1 = low + soft * k; f = 1 - k * k; s = r1 / r; p[i] = O[wr] + h[:, None] * a + e * r1[:, None]
        for w, (cr, ca, cu) in ((n, (s, f * s, f)), (t, (f, np.ones_like(f), s))):      # a normal turns with the inverse of the squeeze, a thread with the squeeze itself
            x, y = (w[i] * e).sum(1), w[i] @ a; u = w[i] - e * x[:, None] - np.outer(y, a); w[i] = e * (x * cr)[:, None] + np.outer(y * ca, a) + u * cu[:, None]; w[i] /= np.linalg.norm(w[i], axis=1, keepdims=True).clip(1e-9)
        t[i] -= n[i] * (t[i] * n[i]).sum(1, keepdims=True); t[i] /= np.linalg.norm(t[i], axis=1, keepdims=True).clip(1e-9)
    return p, n, t


def sewn(B, Q, r):
    """for the game: that this set rises with the shoulders' own joints (`girdle`: which of the ten go more with the arm than with the chest), and which of its points are part of an arm though their heaviest joint does not say so (`sleeve`: bone -> how far to the next one)"""
    if not (r['j'].max() >= BD.SEWN): return {}
    top = r['j'][np.arange(len(r)), r['w'].argmax(1)]; limb = Q['W0'].argmax(1); limb = np.where(np.isin(limb, (3, 4, 18, 19, 26)), 3, np.where(np.isin(limb, (5, 6, 20, 21, 27)), 5, 1)); return dict(girdle=[int(f > .5) for f in (B.girdle['f'] if B.girdle else [h[2] for h in B.help[::2]] + [0] * 8)], sleeve={str(b): np.diff(np.r_[0, np.where((top >= BD.SEWN) & (limb == b))[0]]).tolist() for b in (3, 5)})


BIND = np.dtype([('i', '<u2', 6), ('w', 'u1', 6), ('gap', 'u1'), ('free', 'u1'), ('off', '<i2', 3)])      # 26 bytes a point


def bound(B, p, n, k=6):
    """for a set that everybody made in the creator can wear (055zzz7x): which six points of skin every point of cloth goes with, their weights (of 255), how far it hung off the skin (a fifth of a millimetre), how free it is of
    the single spot beneath it (0 lies on the skin, 255 hangs), and where it stands from the middle of the six (1/40 mm). All in the game's own axes, so that place = off + sum of w x that person's skin"""
    P, N = B.P * G, B.N * G; use = np.where(np.isin(B.part, (0, 1)))[0]; d, i = cKDTree(P[use]).query(p, k=k); i = use[i]; w = 1 / (d ** 2 + .006 ** 2); w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1)
    m = np.einsum('ij,ijk->ik', q / 255., P[i]); o = np.zeros(len(p), BIND); o['i'], o['w'] = i, q; g = np.einsum('ij,ij->i', p - P[i[:, 0]], N[i[:, 0]]); g = np.where(np.abs(g) > d[:, 0] * .5, g, d[:, 0]); o['gap'] = np.round(np.clip(g, 0, .051) * 5000); o['free'] = np.round(255 * step(.018, .07, d[:, 0])); v = np.round((p - m) * 40000)
    assert np.abs(v).max() < 32767, np.abs(p - m).max(); o['off'] = v; return o


def clear(B, Q, I, hd, off=.0004, rounds=4, most=.006, log=print):
    """by an edge the last of the cloth lies on skin that is drawn (`hidden`), and both are nets of flat triangles: here and there the skin's corner stood out through a cuff or a collar by a few tenths of a millimetre, at a wrist by
    four, another one after each fresh draping. Where it does in any of the poses the cloth is lifted off, all its layers together and softly to the sides, never by more than 4.5 mm"""
    vis = np.unique(B.T[(hd[B.of] < 255)[B.T].any(1)]); T = I[0]; R0 = B.put(IDLE); n0 = B.turn(IDLE, B.n, B.w); X = Q['X'].copy(); ways = [IDLE] + list(POSES.values()); was = None
    for t in range(rounds):
        r = B.back(IDLE, X, Q['W']); need = np.zeros(len(X)); bad = 0
        for q in ways:
            x, y = B.put(q, r, Q['W']), B.put(q); n = B.turn(q, B.n, B.w); k, _, d = cut.rays(y[vis] + n[vis] * 1e-4, -n[vis], x, T, most); k1, _, _ = cut.rays(y[vis], n[vis], x, T, .05); h = (k >= 0) & (k1 < 0); bad += h.sum()
            for c in range(3): np.maximum.at(need, T[k[h], c], d[h] + 1e-4 + off)
        was = was if was is not None else bad
        if not bad: break
        m = np.where(need > 0)[0]; d, i = cKDTree(X[m]).query(X, k=min(12, len(m)), distance_upper_bound=.012); d, i = (d.reshape(len(X), -1), i.reshape(len(X), -1)); up = (np.where(np.isfinite(d), np.r_[need[m], 0][i] * np.exp(-(np.where(np.isfinite(d), d, 1.) / .005) ** 2), 0)).max(1); g = np.where(up > 1e-6)[0]; X[g] += n0[cKDTree(R0).query(X[g])[1]] * up[g][:, None]; v = X - Q['X']; X = Q['X'] + v * np.minimum(1, .0045 / np.linalg.norm(v, axis=1).clip(1e-9))[:, None]
    log('  skin that stood out through an edge: %d points in %d poses, now %d; the cloth went %.1f mm at most' % (was, len(ways), bad, np.linalg.norm(X - Q['X'], axis=1).max() * 1000)); return X


def write(name, tag='', slug=None, res=None, log=print):
    M, B, st, z, l, Q, I, mats, parts = res or build(name, log); assert len(mats) <= 12, 'the game takes 12 cloths (MATS in 055zzz7k-wear.js), this set has %d' % len(mats); off = [q['name'] for q in st.parts if q['off']]; n = len(Q['X']); assert n < 65536, n; hd = hidden(B, Q, I, st.parts, getattr(M, 'JOIN', 0.), getattr(M, 'CLOSED', None), getattr(M, 'SKIN_TO', .022), getattr(M, 'SLEEVES', None), getattr(M, 'OPEN', 0.)); Q['X'] = clear(B, Q, I, hd, log=log); p, nm, t = back(B, Q); p, nm, t = cuffs(p, nm, t, B.O, np.isin(Q['mat'], [i for i, m in enumerate(mats) if m.name == M.CUFF])) if hasattr(M, 'CUFF') else (p, nm, t); I, p = __import__('layers').order(p, nm, Q, I, parts, M.LAYERS, log) if hasattr(M, 'LAYERS') else (I, p); r = np.zeros(n, PT); r['p'] = p * G; r['n'] = np.round(nm * G * 127); r['a'] = np.round(Q['air'].clip(0, 1) * 127); r['t'][:, :3] = np.round(t * G * 127); r['t'][:, 3] = np.where(Q['hand'] < 0, -127, 127)
    u = Q['U'] - Q['U'].min(0); r['c'] = np.round((u / UV).clip(0, 1) * 65535); r['f'] = np.round(Q['F'].clip(0, 1) * 65535); r['j'], r['w'] = four(Q['W']); more = rest(Q['W'], r['j']); r['sway'] = np.round(Q['sway'].clip(0, 1) * 255); r['mat'], r['part'] = Q['mat'], Q['part']; r['wear'] = np.round(Q['wear'].clip(0, 1) * 255)
    look, I_ = None, I; T = lambda *q: np.concatenate([I[0][:0]] + [I[0][Q['part'][I[0][:, 0]] == parts.index(k)] for k in q if k in parts])      # what of a lower garment is seen past the upper one, however he holds his arms (under.seen)
    if B.girdle and 'coat' in parts and 'doublet' in parts: look = under.seen(B, Q, T('doublet', 'shirt'), T('coat'), WAYS + list(POSES.values()))
    if B.girdle and 'doublet' in parts and 'shirt' in parts and not st.parts[parts.index('doublet')]['off']: d = T('doublet'); s = under.seen(B, Q, T('shirt'), d, WAYS + list(POSES.values())); q = np.unique(T('shirt')); s[q] &= ~under.rays(Q['X'][q], Q['N'][q], Q['X'], d, under.DEEP, Q['N']) | under.by_edge(Q['X'][q], Q['N'][q], under.rim(Q['X'], d, Q['N']), .018); I_ = [t[(Q['part'][t[:, 0]] != parts.index('shirt')) | s[t].any(1)] for t in I]; log('  shirt: %d of %d triangles lie under the doublet however he moves, and are left out' % (len(I[0]) - len(I_[0]), len(T('shirt'))))
    order = sorted(range(len(parts)), key=lambda i: (st.parts[i]['off'], i)); lists = []; groups = [{} for _ in parts]; far = []
    for i in order: q = I_[0][Q['part'][I_[0][:, 0]] == i]; groups[i]['near'] = [int(sum(map(len, lists)) * 3), int(len(q) * 3)]; lists.append(q)
    for i in order: q = I_[1][Q['part'][I_[1][:, 0]] == i]; groups[i]['far'] = [int(sum(map(len, far)) * 3), int(len(q) * 3)]; far.append(q)
    skin_n = (json.load(open(f"{GAME}people/{B.slug}.json"))['blocks']['skin'][1] // 48) if os.path.exists(f"{GAME}people/{B.slug}.json") else len(hd); hh = np.zeros(skin_n, np.uint8); k = min(len(hd), skin_n); hh[:k] = hd[:k]; hh[:k] = under.pit(hh[:k], B.P[:k] * [-1, 1, -1], M.PIT) if hasattr(M, 'PIT') else hh[:k]
    blocks, raw, at = {}, [], 0
    for k, a in dict(points=r, near=np.concatenate(lists).astype('<u2'), far=np.concatenate(far).astype('<u2'), hide=hh, **({'more': more} if more[:, 4:].any() else {}), **({'bind': bound(B, p * G, nm * G)} if B.slug.startswith('one-') else {})).items(): b = a.tobytes(); b += b'\0' * (-len(b) % 4); blocks[k] = [at, len(b)]; raw.append(b); at += len(b)
    out = GAME + 'wear/'; os.makedirs(out, exist_ok=True); fn = name + (tag and '@' + tag); raw = b''.join(raw)
    if not tag: shutil.copy(f'{WORK}/{name}/{name}-fold.jpg', out + name + '-fold.jpg')
    v = hashlib.md5(raw + open(out + name + '-fold.jpg', 'rb').read()).hexdigest()[:8]; mj = [{k: x for k, x in dict(name=m.name, kind=m.kind, dye=list(m.dye), dye2=list(m.dye2) if m.dye2 else None, weave=m.weave, rough=m.rough, sheen=m.sheen, thick=round(m.thick * 1e-3, 5), wear=m.wear, **{k: getattr(m, k) for k in ('mend', 'trans', 'salt', 'over', 'snug') if hasattr(m, k)}).items() if x is not None} for m in mats]
    j = dict(version=1, set=name, who=B.slug, pics=v, uvScale=UV, n=n, stride=40, blocks=blocks, box=[r['p'].min(0).round(3).tolist(), r['p'].max(0).round(3).tolist()], fold=dict(size=int(l['size'])), materials=mj, parts=[{k: v2 for k, v2 in q.items()} for q in st.parts], groups=[dict(part=i, near=groups[i]['near'], far=groups[i]['far'], unless=st.parts[i].get('unless')) for i in order], **({'hat': st.hat} if getattr(st, 'hat', None) else {}), **({'pit': M.PIT} if hasattr(M, 'PIT') else {}), **({'half': 1} if r['j'].max() > 25 else {}), **sewn(B, Q, r), **({'skirt': 1} if getattr(st, 'cone', None) or getattr(st, 'skirt', None) else {}), **({'robe': round(st.robe * .01, 3)} if getattr(st, 'robe', None) else {}), **getattr(M, 'JSON', {}))
    j, raw = under.split(j, raw, look=look, log=log); v = j['pics'] = hashlib.md5(raw + open(out + name + '-fold.jpg', 'rb').read()).hexdigest()[:8]; open(out + fn + '.bin', 'wb').write(raw)      # what a coat covers is drawn only without it
    json.dump(j, open(out + fn + '.json', 'w'), separators=(',', ':'), default=float); f = out + 'sets.json'; a = json.load(open(f)) if os.path.exists(f) else {}; e = a.setdefault(name, {'on': [], 'v': v}); e['v'] = v; e['on'] = ([B.slug] + [s for s in e['on'] if s != B.slug]) if not tag else e['on'] + [B.slug] * (B.slug not in e['on']); e.update({'cap': 1} if getattr(st, 'hat', None) else {}); e.update({'for': M.FOR} if hasattr(M, 'FOR') else {}); json.dump(a, open(f, 'w'), indent=1); log(f'  {fn}: {n} points, {len(I[0])} near and {len(I[1])} far triangles, {len(raw) // 1024} kB; skin hidden {round(100 * (hd == 255).mean())} percent'); return j, Q, I, B, st, hd


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); a = sys.argv[1:]
    if 'check' not in a: write(a[0])
    import check; check.main(a[0])
