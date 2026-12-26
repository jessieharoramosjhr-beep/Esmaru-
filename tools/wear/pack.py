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
import cut, under, body as BD
from cut import C, WORK, f8, i4
from body import Body, IDLE, POSES, G, S as step
from bake import mean

ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..'); GAME = ROOT + '/game/characters/'; UV = 8.
PT = np.dtype([('p', '<f4', 3), ('n', 'i1', 3), ('a', 'i1'), ('t', 'i1', 4), ('c', '<u2', 2), ('f', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4), ('sway', 'u1'), ('mat', 'u1'), ('part', 'u1'), ('wear', 'u1')]); assert PT.itemsize == 40


def even_out(A, W, k, lock=None):
    for _ in range(k): N = A @ W; W = N if lock is None else W * lock + N * (1 - lock)
    return W


def weights(B, st, z, X):
    """for every point of the dense cloth (joined seams): 26 joints; and how freely it hangs"""
    of, T, reg0, lay = z['of'], z['T'], z['region'], z['layer']; n = of.max() + 1; x = mean(of, X); reg = np.zeros(n, int); reg[of[::-1]] = reg0[::-1]; P = B.put(IDLE); W = np.zeros((n, 26)); D = np.zeros(n)
    arm = {q: B.w[:, list(BD.ARM[q])].sum(1) for q in 'LR'}; leg = {q: B.w[:, list(BD.LEG[q])].sum(1) for q in 'LR'}; low = B.w[:, [4, 6, 18, 19, 20, 21]].sum(1)
    ok = {0: (low < .05) & (arm['L'] + arm['R'] < .8), 1: arm['L'] > .04, 2: arm['R'] > .04, 3: (leg['R'] < .5) & (low < .05), 4: (leg['L'] < .5) & (low < .05), 5: np.ones(len(P), bool), 6: np.ones(len(P), bool)}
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
    if 'tY' in z: W = learned(B, z, W, D, A, x)
    return W, sway, D


def simplex(w):
    """the nearest set of weights that are none below nought and add to one"""
    u = -np.sort(-w, 1); c = np.cumsum(u, 1) - 1; k = np.arange(1, w.shape[1] + 1); r = (u - c / k > 0).sum(1); return np.maximum(w - (c[np.arange(len(w)), r - 1] / r)[:, None], 0)


def learned(B, z, W, D, A, x, rounds=260):
    """what hangs free follows the bones that bring it nearest to where the simulated cloth lay in nine poses: a skirt lies on the thighs when they sit"""
    of, tof = z['of'], z['tof']; n = tof.max() + 1; c = np.bincount(tof); m = lambda a: np.stack([np.bincount(tof, a[:, k], n) for k in range(a.shape[1])], 1) / c[:, None]; X0 = m(z['tX']); Y = np.stack([m(y) for y in z['tY']])
    # the first guess on the coarse net: from the fine one
    i = cKDTree(x).query(X0, k=3); q = 1 / (i[0] + 1e-4); q /= q.sum(1, keepdims=True); W0 = np.einsum('ij,ijk->ik', q, W[i[1]]); d = np.einsum('ij,ij->i', q, D[i[1]]); r = B.back(IDLE, X0, W0); J = np.array([0, 11, 12, 1, 3, 5, 16, 17, 4, 6, 7, 8, 9, 10]); K = [B.mats(IDLE)] + [B.mats(POSES[k]) for k in (z['tpose'].tolist() if 'tpose' in z else cut.TEACH)]; Y = np.concatenate([X0[None], Y]); H = np.zeros((n, len(J), len(J))); b = np.zeros((n, len(J)))
    for M, y in zip(K, Y): V = np.einsum('jab,ib->ija', M[J][:, :, :3], r) + M[J][:, :, 3][None] - y[:, None]; H += np.einsum('ija,ika->ijk', V, V)                       # distance of every bone's own answer from where the cloth lay
    lam = .004 * (1 - step(.006, .035, d)) + 2.5e-4; w0 = W0[:, J]; w0 = w0 / w0.sum(1, keepdims=True).clip(1e-6); keep = W0[:, J].sum(1); H[:, range(len(J)), range(len(J))] += lam[:, None]; L = np.abs(H).sum(2).max(1)[:, None]; w = w0.copy(); v = w; t = 1.
    for _ in range(rounds): g = np.einsum('ijk,ik->ij', H, v) - lam[:, None] * w0; new = simplex(v - g / L); t2 = (1 + (1 + 4 * t * t) ** .5) / 2; v = new + (t - 1) / t2 * (new - w); w, t = new, t2
    err = lambda w_: np.sqrt(np.mean([((np.einsum('ij,ija->ia', w_, np.einsum('jab,ib->ija', M[J][:, :, :3], r) + M[J][:, :, 3][None]) - y) ** 2).sum(1) for M, y in zip(K, Y)], 0)); hang = d > .03; print('  hanging cloth misses the simulated place by', (err(w0)[hang].mean() * 100).round(1), 'cm with the skin\'s weights,', (err(w)[hang].mean() * 100).round(1), 'cm learned')
    dW = np.zeros_like(W0); dW[:, J] = (w - w0) * keep[:, None]; i = cKDTree(X0).query(x, k=4); q = 1 / (i[0] + 2e-3) ** 2; q /= q.sum(1, keepdims=True); dW = np.einsum('ij,ijk->ik', q, dW[i[1]]); h = float(z['h']); dW = even_out(A, dW, int(9 / h)); return simplex(W + dW)


def edges(L, X, N, of, free):
    """the free edges of a light net, in order round each piece: pairs of points with the cloth on their left"""
    e = np.concatenate([L[:, [0, 1]], L[:, [1, 2]], L[:, [2, 0]]]); q = of[e]; k = np.sort(q, 1); _, inv, c = np.unique(k, axis=0, return_inverse=True, return_counts=True); m = (c[inv.ravel()] == 1) & free[e].all(1); return e[m]


def build(name, log=print, X=None, B=None, light=None):
    M = cut.load(name); B = B or Body(M.WHO); st = cut.Set(name, B); M.cut(st, B); z = dict(np.load(f'{WORK}/{name}/drape.npz')); l = dict(np.load(f'{WORK}/{name}/light.npz')) if light is None else light; X = z['X'] if X is None else X; U, pc, of = z['U'], z['pc'], z['of']; L0, L1 = l['L0'], l['L1']; ln = l['ln']
    W, sway, D = weights(B, st, z, X) if light is not None or 'W' not in l else (l['W'], l['sway'], l['gapD']); W, sway, D = W[of], sway[of], D[of]; P = st.pieces; th = z['thick']; mats = []; [mats.append(p.cloth) for p in P if p.cloth not in mats]; parts = [q['name'] for q in st.parts]; pm, pp = np.array([mats.index(p.cloth) for p in P]), np.array([parts.index(p.part) for p in P]); wear = np.array([p.cloth.wear for p in P])[pc]
    # rubbed and faded where it is used: edges, elbows, knees, seat, the front of the belly
    O = np.einsum('jab,jb->ja', B.mats(IDLE)[:, :, :3], B.O) + B.mats(IDLE)[:, :, 3]; near = lambda j, r: np.exp(-(np.linalg.norm(X - O[j], axis=1) / r) ** 2); w = .18 + .82 * np.maximum.reduce([np.exp(-(z['rim'] / 2.6) ** 2), .8 * near(4, .09), .8 * near(6, .09), .9 * near(8, .10), .9 * near(10, .10), .45 * np.exp(-((X[:, 1] - B.waist_y * .01) / .05) ** 2)]); wear = (wear * w).clip(0, 1)
    use = np.unique(np.concatenate([L0.ravel(), L1.ravel()])); new = np.full(len(X), -1); new[use] = np.arange(len(use)); Q = dict(X=X[use], N=ln[use], T=l['tan'][use], hand=l['hand'][use], U=U[use] * .01, F=l['uv'][use], W=W[use], sway=sway[use], air=l['wide'][use], mat=pm[pc[use]], part=pp[pc[use]], wear=wear[use]); I = [new[L0], new[L1]]
    # an edge is turned in: cloth has a thickness, and from below its other side shows
    add = {k: [] for k in Q}; n = len(use); rims = []
    e = edges(L0, X, ln, of, z['free']); far_use = np.zeros(len(X), bool); far_use[L1.ravel()] = True
    if len(e):
        u, inv = np.unique(e, return_inverse=True); inv = inv.reshape(-1, 2); d = X[e[:, 1]] - X[e[:, 0]]; o = np.cross(d, ln[e[:, 0]] + ln[e[:, 1]]); o /= np.linalg.norm(o, axis=1, keepdims=True).clip(1e-9); out = np.zeros((len(u), 3)); [np.add.at(out, inv[:, k], o) for k in (0, 1)]; out /= np.linalg.norm(out, axis=1, keepdims=True).clip(1e-9); t = th[u][:, None]; nu = ln[u]; inn = np.minimum(.012, 4 * t + .006)
        for pos, nor in ((X[u] + out * t * .45 - nu * t * .55, out * .9 - nu * .43), (X[u] - nu * t * 1.15 - out * inn, -nu)):
            for k, v in dict(X=pos, N=nor / np.linalg.norm(nor, axis=1, keepdims=True), T=l['tan'][u], hand=l['hand'][u], U=U[u] * .01, F=l['uv'][u], W=W[u], sway=sway[u], air=l['wide'][u] * .8, mat=pm[pc[u]], part=pp[pc[u]], wear=wear[u]).items(): add[k].append(v)
        a, b = new[e[:, 0]], new[e[:, 1]]; m = len(u); a1, b1 = n + inv[:, 0], n + inv[:, 1]; a2, b2 = a1 + m, b1 + m; rim = np.concatenate([np.stack([b, a, a1], 1), np.stack([b, a1, b1], 1), np.stack([b1, a1, a2], 1), np.stack([b1, a2, b2], 1)]); I[0] = np.concatenate([I[0], rim]); Q = {k: np.concatenate([Q[k]] + add[k]) for k in Q}
    import solids; S0 = solids.make(st, B, z, X, W, mats, parts, log); k0 = 0
    for q in S0:                                                        # belts, buckles, buttons, shoes: small closed shapes with weights of their own
        k = len(Q['X']); m = len(q['X']); q['F'] = l['solidF'][k0:k0 + m]; k0 += m; turned(q)
        for key in Q: Q[key] = np.concatenate([Q[key], np.broadcast_to(q[key], (m, *Q[key].shape[1:]))]) if len(q[key]) != m else np.concatenate([Q[key], q[key]])
        I[0] = np.concatenate([I[0], q['I0'] + k]); I[1] = np.concatenate([I[1], q['I1'] + k])
    flat = np.isnan(Q['F'][:, 0]); Q['F'][flat] = [.9985, .9985]; return M, B, st, z, l, Q, I, mats, parts


def turned(q):
    """tangents of a shape with its own place in the relief picture: along that picture"""
    X, N, T, F = q['X'], q['N'], q['I0'], q['F']; ok = ~np.isnan(F[T]).any((1, 2)); T = T[ok]
    if not len(T): return
    e1, e2, a, b = X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]], F[T[:, 1]] - F[T[:, 0]], F[T[:, 2]] - F[T[:, 0]]; d = np.sign(cut.cr2(a, b))[:, None]; tu, tv = (e1 * b[:, 1:] - e2 * a[:, 1:]) * d, (e2 * a[:, :1] - e1 * b[:, :1]) * d; t, h = np.zeros_like(X), np.zeros(len(X)); [np.add.at(t, T[:, j], tu) for j in range(3)]; t -= N * (t * N).sum(1, keepdims=True); L = np.linalg.norm(t, axis=1); ok = L > 0; t[ok] /= L[ok, None]; [np.add.at(h, T[:, j], (np.cross(N[T[:, j]], t[T[:, j]]) * tv).sum(1)) for j in range(3)]; q['T'] = np.where(ok[:, None], t, q['T']); q['hand'] = np.where(ok, np.where(h < 0, -1., 1.), q['hand'])


def back(B, Q):
    r, n = B.back(IDLE, Q['X'], Q['W'], Q['N']); t = np.einsum('iba,ib->ia', np.einsum('ij,jab->iab', Q['W'], B.mats(IDLE))[:, :, :3], Q['T']); t -= n * (t * n).sum(1, keepdims=True); return r, n, t / np.linalg.norm(t, axis=1, keepdims=True).clip(1e-12)


def four(W): W = np.maximum(W - np.sort(W, 1)[:, -5:-4], 0); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); return np.where(q > 0, o, 0), q


def hidden(B, Q, I, parts, join=0., closed=None):
    """skin that nobody can ever see, because cloth that never comes off lies over it, well away from any edge. join (metres; a set's JOIN): the skin's net is made of many patches that only lie side by side; points this near
    to each other count as neighbours. Without it a covered patch of less than 140 points is taken for a single spot and drawn after all, and comes through the hose at every step.
    closed = (low, high), metres (a set's CLOSED): between these heights the innermost garment is closed all round, legs and trunk; in the groin no ray finds it, because there is only a fold between the thighs"""
    off = [i for i, q in enumerate(parts) if q['off']]; T = I[0][~np.isin(Q['part'][I[0][:, 0]], off)]; P = B.put(IDLE); n = cut.normals(P, B.T); e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); a = np.cross(n, [0, .3, 1.]); a /= np.linalg.norm(a, axis=1, keepdims=True).clip(1e-9); b = np.cross(n, a); best = np.zeros(len(P)); main_ = np.zeros(len(P), bool)
    for u, v in ((0, 0), (.5, 0), (-.5, 0), (0, .5), (0, -.5), (.9, .0), (-.9, 0), (0, .9), (0, -.9)): t, w, d = cut.rays(P - n * .010, n + a * u + b * v, Q['X'], T, .12); h = (t >= 0) & (d < .065); best += h; main_ |= h if (u, v) == (0, 0) else False
    hit0 = main_.copy(); best = main_ & (best >= 6); e2 = np.concatenate([B.T[:, [0, 1]], B.T[:, [1, 2]], B.T[:, [2, 0]]]); g = coo_matrix((np.ones(len(e2)), (e2[:, 0], e2[:, 1])), (len(P), len(P))); g = g + g.T; pr = cKDTree(P).query_pairs(join, output_type='ndarray') if join else []; g = g if not len(pr) else g + (lambda q: q + q.T)(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), (len(P), len(P))))
    for want in (False, True):                                          # single spots, bare or covered, are a ray through a fold, not a hole
        i = np.where(best == want)[0]; c, lab = connected_components(g.tocsr()[i][:, i]); few = np.bincount(lab) < 140; open_ = np.bincount(lab, ~hit0[i]) >= 6; few &= want | ~open_; best[i[few[lab]]] = not want      # (but six points side by side with nothing straight in front of them are an opening: a neck slit)
    for q in ([] if not os.environ.get('WEAR_SAY') else [best]): i = np.where(~hit0)[0]; c, lab = connected_components(g.tocsr()[i][:, i]); print([(int(k), np.round(P[i[lab == j]].mean(0), 2).tolist()) for j, k in enumerate(np.bincount(lab)) if k < 200])
    if closed: best |= (P[:, 1] > closed[0]) & (P[:, 1] < closed[1]) & (B.w[:, [i for q in 'LR' for i in BD.ARM[q]]].sum(1) < .3)
    # not by a hand's breadth from where the covering ends: the last centimetres before an edge stay drawn
    bare = np.where(~best)[0]; d = cKDTree(P[bare]).query(P)[0] if len(bare) else np.full(len(P), 9.); lim = .022; o = np.zeros(len(B.P), np.uint8); o[B.of] = np.where(best & (d > lim), 255, 0); s = best & (d <= lim); o[B.of[s]] = np.round(20 * d[s] / lim).astype(np.uint8); return o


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


def write(name, tag='', slug=None, res=None, log=print):
    M, B, st, z, l, Q, I, mats, parts = res or build(name, log); off = [q['name'] for q in st.parts if q['off']]; n = len(Q['X']); assert n < 65536, n; p, nm, t = back(B, Q); p, nm, t = cuffs(p, nm, t, B.O, np.isin(Q['mat'], [i for i, m in enumerate(mats) if m.name == M.CUFF])) if hasattr(M, 'CUFF') else (p, nm, t); r = np.zeros(n, PT); r['p'] = p * G; r['n'] = np.round(nm * G * 127); r['a'] = np.round(Q['air'].clip(0, 1) * 127); r['t'][:, :3] = np.round(t * G * 127); r['t'][:, 3] = np.where(Q['hand'] < 0, -127, 127)
    u = Q['U'] - Q['U'].min(0); r['c'] = np.round((u / UV).clip(0, 1) * 65535); r['f'] = np.round(Q['F'].clip(0, 1) * 65535); r['j'], r['w'] = four(Q['W']); r['sway'] = np.round(Q['sway'].clip(0, 1) * 255); r['mat'], r['part'] = Q['mat'], Q['part']; r['wear'] = np.round(Q['wear'].clip(0, 1) * 255)
    order = sorted(range(len(parts)), key=lambda i: (st.parts[i]['off'], i)); lists = []; groups = [{} for _ in parts]; far = []
    for i in order: q = I[0][Q['part'][I[0][:, 0]] == i]; groups[i]['near'] = [int(sum(map(len, lists)) * 3), int(len(q) * 3)]; lists.append(q)
    for i in order: q = I[1][Q['part'][I[1][:, 0]] == i]; groups[i]['far'] = [int(sum(map(len, far)) * 3), int(len(q) * 3)]; far.append(q)
    hd = hidden(B, Q, I, st.parts, getattr(M, 'JOIN', 0.), getattr(M, 'CLOSED', None)); skin_n = (json.load(open(f"{GAME}people/{B.slug}.json"))['blocks']['skin'][1] // 48) if os.path.exists(f"{GAME}people/{B.slug}.json") else len(hd); hh = np.zeros(skin_n, np.uint8); k = min(len(hd), skin_n); hh[:k] = hd[:k]; hh[:k] = under.pit(hh[:k], B.P[:k] * [-1, 1, -1], M.PIT) if hasattr(M, 'PIT') else hh[:k]
    blocks, raw, at = {}, [], 0
    for k, a in dict(points=r, near=np.concatenate(lists).astype('<u2'), far=np.concatenate(far).astype('<u2'), hide=hh).items(): b = a.tobytes(); b += b'\0' * (-len(b) % 4); blocks[k] = [at, len(b)]; raw.append(b); at += len(b)
    out = GAME + 'wear/'; os.makedirs(out, exist_ok=True); fn = name + (tag and '@' + tag); raw = b''.join(raw)
    if not tag: shutil.copy(f'{WORK}/{name}/{name}-fold.jpg', out + name + '-fold.jpg')
    v = hashlib.md5(raw + open(out + name + '-fold.jpg', 'rb').read()).hexdigest()[:8]; mj = [{k: x for k, x in dict(name=m.name, kind=m.kind, dye=list(m.dye), dye2=list(m.dye2) if m.dye2 else None, weave=m.weave, rough=m.rough, sheen=m.sheen, thick=round(m.thick * 1e-3, 5), wear=m.wear, **{k: getattr(m, k) for k in ('mend', 'trans', 'salt') if hasattr(m, k)}).items() if x is not None} for m in mats]
    j = dict(version=1, set=name, who=B.slug, pics=v, uvScale=UV, n=n, stride=40, blocks=blocks, box=[r['p'].min(0).round(3).tolist(), r['p'].max(0).round(3).tolist()], fold=dict(size=int(l['size'])), materials=mj, parts=[{k: v2 for k, v2 in q.items()} for q in st.parts], groups=[dict(part=i, near=groups[i]['near'], far=groups[i]['far'], unless=st.parts[i].get('unless')) for i in order], **({'hat': st.hat} if getattr(st, 'hat', None) else {}), **({'pit': M.PIT} if hasattr(M, 'PIT') else {}), **getattr(M, 'JSON', {}))
    j, raw = under.split(j, raw, log=log); v = j['pics'] = hashlib.md5(raw + open(out + name + '-fold.jpg', 'rb').read()).hexdigest()[:8]; open(out + fn + '.bin', 'wb').write(raw)      # what a coat covers is drawn only without it
    json.dump(j, open(out + fn + '.json', 'w'), separators=(',', ':'), default=float); f = out + 'sets.json'; a = json.load(open(f)) if os.path.exists(f) else {}; e = a.setdefault(name, {'on': [], 'v': v}); e['v'] = v; e['on'] = ([B.slug] + [s for s in e['on'] if s != B.slug]) if not tag else e['on'] + [B.slug] * (B.slug not in e['on']); e.update({'cap': 1} if getattr(st, 'hat', None) else {}); e.update({'for': M.FOR} if hasattr(M, 'FOR') else {}); json.dump(a, open(f, 'w'), indent=1); log(f'  {fn}: {n} points, {len(I[0])} near and {len(I[1])} far triangles, {len(raw) // 1024} kB; skin hidden {round(100 * (hd == 255).mean())} percent'); return j, Q, I, B, st, hd


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); a = sys.argv[1:]
    if 'check' not in a: write(a[0])
    import check; check.main(a[0])
