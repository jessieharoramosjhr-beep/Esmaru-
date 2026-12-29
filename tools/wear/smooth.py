"""A ragged neckline in a packed set made finer and even, and laid on the skin: python tools/wear/smooth.py <set> <part> <from height, m> <skin.npz> [clear, m] [longest edge, m] [--look out.png]
Why: the neckband of the settlers' shirt stood round the throat in splinters. It is seen for four centimetres, so lod.mjs had left it few triangles, the push that lays linen under wool (layers.py) had moved each of its points
for itself, and between points three centimetres apart the neck itself came through. Draping the set anew takes the better part of an hour, and the edge is all that is wrong.
How: 0. the turned-in hem is taken off (its triangles have no width in the fold picture, so they are easy to tell). 1. the net above that height is made finer (edges of 11 mm at most; its neighbours are cut along, so nothing gapes). 2. The border is a line, so it is evened out along itself, there and back so that it does not shrink;
then the cloth between is drawn even. What lies lower, under the wool, stays where it is. 3. Every point is laid clear of the skin (`clear`: linen 2.8 mm, the wool over it 6.5). 4. A new hem is turned in along the edge. 5. Each point gets its tie to the skin of whoever wears it anew
(pack.py, BIND). Works on game/characters/wear/<set> in place; the far net keeps its own few triangles over the same points.
skin.npz: S, I: the skin the set was cut on (one-m, one-f), in the game's axes. `back(set, dump)` gets it out of the ties themselves: place = off + sum of w x skin, solved for the skin, with any made body of the game (MADEDRAW16:
pos, idx) to begin from: python tools/wear/smooth.py back <set> <dump.json> <skin.npz>. It came back to a hundredth of a millimetre."""
import base64, hashlib, json, os, sys
from collections import defaultdict
import numpy as np
from scipy.spatial import cKDTree
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/characters/wear/'); BIND = np.dtype([('i', '<u2', 6), ('w', 'u1', 6), ('gap', 'u1'), ('free', 'u1'), ('off', '<i2', 3)]); one_of = lambda P: (lambda k: np.array([k.setdefault(tuple(np.round(p * 2e4).astype(int)), i) for i, p in enumerate(P)]))({})
PT = np.dtype([('p', '<f4', 3), ('n', 'i1', 3), ('a', 'i1'), ('t', 'i1', 4), ('c', '<u2', 2), ('f', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4), ('sway', 'u1'), ('mat', 'u1'), ('part', 'u1'), ('wear', 'u1')])


def read(name):
    J = json.load(open(R + name + '.json')); b = open(R + name + '.bin', 'rb').read(); B = {k: b[v[0]:v[0] + v[1]] for k, v in J['blocks'].items()}; assert J['stride'] == PT.itemsize and J['blocks']['points'][0] == 0
    return J, B, np.frombuffer(B['points'], PT).copy(), np.frombuffer(B['bind'], BIND, count=J['n']).copy(), np.frombuffer(B['near'], '<u2', count=J['blocks']['near'][1] // 6 * 3).reshape(-1, 3).astype(int)


def back(name, dump, out):
    import scipy.sparse as sp, scipy.sparse.linalg as sl
    J, B, Q, K, T = read(name); D = json.load(open(dump)); g = lambda k, t: np.frombuffer(base64.b64decode(D[k]), t); S0 = g('pos', '<f4').reshape(-1, 3).astype(float); I = g('idx', '<u4').reshape(-1, 3).astype(int); m, n = len(S0), len(Q)
    A = sp.csr_matrix(((K['w'] / 255.).ravel(), (np.repeat(np.arange(n), 6), K['i'].ravel().astype(int))), (n, m)); r = Q['p'].astype(float) - K['off'] / 40000. - A @ S0; one = one_of(S0); d = np.where(one != np.arange(m))[0]
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]], np.stack([d, one[d]], 1)]); W = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)); W = ((W + W.T) > 0).astype(float); L = sp.diags(np.asarray(W.sum(1)).ravel()) - W
    lu = sl.splu((A.T @ A + 3e-3 * (L.T @ L) + 1e-7 * sp.eye(m)).tocsc()); S = S0 + np.stack([lu.solve(A.T @ r[:, c]) for c in range(3)], 1); print(f'{name}: the skin it was cut on, to {np.abs(Q["p"] - K["off"] / 40000. - A @ S).mean() * 1000:.3f} mm'); np.savez(out, S=S, I=I)


def finer(Q, T, sel, low, most):
    """every edge longer than `most`, both ends above `low`, is halved; triangles beside it are cut along"""
    P = Q['p'].astype(float); mids = {}; new = []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in mids: mids[k] = len(P) + len(new); new.append(k)
        return mids[k]
    out = []; own = []
    for t, s in zip(T, sel):
        if not s: out.append(t); own.append(False); continue
        m = [np.linalg.norm(P[t[i]] - P[t[(i + 1) % 3]]) > most and P[t[i], 1] > low and P[t[(i + 1) % 3], 1] > low for i in range(3)]; k = sum(m); a, b, c = t
        if k == 0: L = [t]
        elif k == 3: x, y, z = mid(a, b), mid(b, c), mid(c, a); L = [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]
        else:
            i = m.index(True) if k == 1 else (m.index(False) + 1) % 3; a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; x = mid(a, b)
            if k == 1: L = [(a, x, c), (x, b, c)]
            else: y = mid(b, c); L = [(x, b, y), (a, x, c), (x, y, c)] if np.linalg.norm((P[a] + P[b]) / 2 - P[c]) < np.linalg.norm(P[a] - (P[b] + P[c]) / 2) else [(x, b, y), (a, x, y), (a, y, c)]
        out += L; own += [True] * len(L)
    if not new: return Q, np.array(out), np.array(own), False
    e = np.array(new); A, B = Q[e[:, 0]], Q[e[:, 1]]; M = A.copy(); M['p'] = (A['p'] + B['p']) / 2
    for k in ('n', 't'):
        v = A[k].astype(float) + B[k]; h = v[:, 3:].copy() if k == 't' else None; v = v[:, :3]; v *= 127 / np.linalg.norm(v, axis=1, keepdims=True).clip(1e-6); M[k][:, :3] = np.round(v)
    for k in ('c', 'f'): M[k] = np.round((A[k].astype(float) + B[k]) / 2)
    for k in ('sway', 'wear'): M[k] = np.round((A[k].astype(float) + B[k]) / 2)
    for i, (x, y) in enumerate(zip(A, B)):      # the bones of both, the four that count most
        w = defaultdict(float)
        for z in (x, y):
            for j, v in zip(z['j'], z['w']): w[int(j)] += v / 2
        l = sorted(w.items(), key=lambda q: -q[1])[:4]; l += [(0, 0.)] * (4 - len(l)); s = sum(v for _, v in l); v = np.floor(np.array([v for _, v in l]) / s * 255 + .5).astype(int); v[0] += 255 - v.sum(); M['j'][i] = [j for j, _ in l]; M['w'][i] = v
    return np.concatenate([Q, M]), np.array(out), np.array(own), True


def skin_near(S, I, lo, fine=.003):
    """the skin above a height as many points with their normals, no further than 3 mm apart, so that the nearest one stands for the nearest place"""
    f = np.cross(S[I[:, 1]] - S[I[:, 0]], S[I[:, 2]] - S[I[:, 0]]); N = np.zeros_like(S); [np.add.at(N, I[:, c], f) for c in range(3)]; one = one_of(S); M = np.zeros_like(S); np.add.at(M, one, N); N = M[one]; N /= np.linalg.norm(N, axis=1, keepdims=True).clip(1e-12); t = I[S[I][:, :, 1].min(1) > lo]
    P, V = S[t], N[t]
    while True:
        l = np.linalg.norm(P - P[:, [1, 2, 0]], axis=2).max(1); big = l > fine
        if not big.any(): break
        a, b, c = (P[big][:, i] for i in range(3)); x, y, z = (V[big][:, i] for i in range(3)); ab, bc, ca, xy, yz, zx = (a + b) / 2, (b + c) / 2, (c + a) / 2, x + y, y + z, z + x; q = lambda *L: np.stack(L, 1); P = np.concatenate([P[~big], q(a, ab, ca), q(ab, b, bc), q(ca, bc, c), q(ab, bc, ca)]); V = np.concatenate([V[~big], q(x, xy, zx), q(xy, y, yz), q(zx, yz, z), q(xy, yz, zx)]); V /= np.linalg.norm(V, axis=2, keepdims=True).clip(1e-12)
    C, W = P.mean(1), V.mean(1); ok = np.linalg.norm(W, axis=1) > .1; C, W = C[ok], W[ok]; return cKDTree(C), C, W / np.linalg.norm(W, axis=1, keepdims=True), N


def hem(Q, T, ring, out, nor, thick, deep):
    """the edge turned in: over the rim and a little way down the inside. ring: pairs of points along the border; out: away from the cloth, in its own plane"""
    ids = sorted({i for e in ring for i in e}); at = {i: k for k, i in enumerate(ids)}; m = len(ids); a = np.array(ids); o, n = out[a], nor[a]; base = Q[a]; n0 = len(Q); L = []
    for p, v in ((base['p'], o * .8 + n * .5), (base['p'] - n * thick, o * .7 - n * .7), (base['p'] - n * thick - o * deep, -n)): q = base.copy(); q['p'] = p; q['n'] = np.round(v / np.linalg.norm(v, axis=1, keepdims=True).clip(1e-9) * 127); L.append(q)
    Q = np.concatenate([Q, *L]); t = []
    for u, v in ring:
        for r in (0, 1): a, b, c, d = n0 + r * m + at[u], n0 + r * m + at[v], n0 + (r + 1) * m + at[u], n0 + (r + 1) * m + at[v]; t += [(a, b, d), (a, d, c)]
    t = np.array(t); P = Q['p'].astype(float); g = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); w = (g * Q['n'][t].astype(float).sum(1)).sum(1) < 0; t[w] = t[w][:, [0, 2, 1]]; return Q, np.concatenate([T, t])


def even(name, part, low, skin, clear=.0028, look=None, most=.011, rounds=45, thick=.0012, deep=.007):
    J, B, Q, K, T = read(name); pt = [q['name'] for q in J['parts']].index(part); z = np.load(skin); S, I = z['S'], z['I']; n0 = len(Q); nt = len(T); g = [q for q in J['groups'] if q['part'] == pt]; assert len(g) == 1; g = g[0]; a0, a1 = g['near'][0] // 3, (g['near'][0] + g['near'][1]) // 3; mine = T[a0:a1]; T0 = mine.copy(); m_ = Q['mat'][mine[:, 0]]; cloth = np.bincount(m_).argmax(); rest = mine[m_ != cloth]; mine = mine[m_ == cloth];      # laces, buckles and pins are no cloth: they only go along
    P00 = Q['p'].astype(float)
    F = Q['f'].astype(float); fl = np.abs((F[mine[:, 1], 0] - F[mine[:, 0], 0]) * (F[mine[:, 2], 1] - F[mine[:, 0], 1]) - (F[mine[:, 1], 1] - F[mine[:, 0], 1]) * (F[mine[:, 2], 0] - F[mine[:, 0], 0])); old = (fl < 2) & (P00[mine][:, :, 1].min(1) > low); gone = np.setdiff1d(mine[old], mine[~old]); mine = mine[~old]; print(f'{name} {part}: the old hem, {old.sum()} triangles')
    for _ in range(6):
        Q, mine, _own, more = finer(Q, mine, np.ones(len(mine), bool), low - .02, most)
        if not more: break
    P = Q['p'].astype(float); P0 = P.copy(); one = one_of(P); t = one[mine]; E = defaultdict(int); nb = defaultdict(set); rim = defaultdict(set)
    for a in t:
        for u, v in ((a[0], a[1]), (a[1], a[2]), (a[2], a[0])):
            if u != v: E[(min(u, v), max(u, v))] += 1; nb[u].add(v); nb[v].add(u)
    for (u, v), c in E.items():
        if c == 1: rim[u].add(v); rim[v].add(u)
    q = ((P0[:, 1] - low) / .035).clip(0, 1); q = q * q * (3 - 2 * q); move = [i for i in nb if q[i] > 0]; edge = [i for i in move if len(rim.get(i, ())) == 2]; inner = [i for i in move if i not in rim]
    def step(ids, near, k):
        o = {i: P[i] + (P[list(near[i])].mean(0) - P[i]) * k * q[i] for i in ids}
        for i, v in o.items(): P[i] = v
    for r in range(rounds * 3): step(edge, rim, .55); step(edge, rim, -.565)
    for r in range(rounds): step(inner, nb, .6)
    tree, C, V, SN = skin_near(S, I, low - .12); mv = np.array(move)
    def lay():
        d, i = tree.query(P[mv]); h = ((P[mv] - C[i]) * V[i]).sum(1); P[mv] += V[i] * (np.maximum(clear - h, 0) * (d < .03))[:, None]
    for r in range(12):
        lay()
        if r < 9: step(inner, nb, .3); step(edge, rim, .3); step(edge, rim, -.31)
    P = P[one]; far = cKDTree(P0[mv]).query(P0[gone])[1] if len(gone) else gone; P[gone] += (P - P0)[mv[far]] if len(gone) else 0; lace = np.setdiff1d(rest, mine); d, i = cKDTree(P0[mv]).query(P0[lace], k=4) if len(lace) else (np.zeros((0, 4)), np.zeros((0, 4), int)); w = np.exp(-(d / .012) ** 2); P[lace] += np.einsum('ij,ijk->ik', w / w.sum(1, keepdims=True).clip(.05), (P - P0)[mv[i]]); lace = lace[w.max(1, initial=0) > .01]; D = P - P0; moved = np.union1d(np.union1d(np.where(np.isin(one, mv))[0], gone), lace); print(f'{name} {part}: {n0} points became {len(Q)}, {len(edge)} of them on the border; moved {np.linalg.norm(D[moved], axis=1).mean() * 1000:.1f} mm in the mean, {np.linalg.norm(D, axis=1).max() * 1000:.1f} at the most')
    N = np.zeros((len(Q), 3)); f = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); [np.add.at(N, t[:, c], f) for c in range(3)]; N = N[one]; l = np.linalg.norm(N, axis=1); ok = np.isin(np.arange(len(Q)), np.setdiff1d(moved, rest)) & (l > 1e-12); Q['p'] = P; Q['n'][ok] = np.round(N[ok] / l[ok, None] * 127)
    # the new hem along the whole border up here
    ring = []; out = np.zeros_like(P); un = N / l[:, None].clip(1e-12)
    for a in mine:
        k = one[a]
        for x, y, w_ in ((0, 1, 2), (1, 2, 0), (2, 0, 1)):
            u, v = k[x], k[y]
            if u != v and E[(min(u, v), max(u, v))] == 1 and P[u, 1] > low and P[v, 1] > low: e = P[v] - P[u]; c = P[k[w_]] - P[u]; c = e * (c @ e) / max(e @ e, 1e-12) - c; c /= max(np.linalg.norm(c), 1e-9); out[u] += c; out[v] += c; ring.append((u, v))
    out /= np.linalg.norm(out, axis=1, keepdims=True).clip(1e-9); Q, mine = hem(Q, mine, ring, out, un, thick, deep); P = Q['p'].astype(float); print(f'  a new hem along {sum(np.linalg.norm(P[u] - P[v]) for u, v in ring) * 100:.0f} cm')
    # the ties to the skin, for all that moved or is new
    who = np.unique(np.concatenate([moved, np.arange(n0, len(Q))])); K = np.concatenate([K, np.zeros(len(Q) - n0, BIND)]); d, i = cKDTree(S).query(P[who], k=6); w = 1 / (d ** 2 + .006 ** 2); w /= w.sum(1, keepdims=True); iw = np.floor(w * 255 + .5).astype(int); iw[:, 0] += 255 - iw.sum(1); m = np.einsum('ij,ijk->ik', iw / 255., S[i]); h = ((P[who] - S[i[:, 0]]) * SN[i[:, 0]]).sum(1); h = np.where(np.abs(h) > d[:, 0] * .5, h, d[:, 0]); s = ((d[:, 0] - .018) / .052).clip(0, 1)
    K['i'][who], K['w'][who], K['gap'][who], K['free'][who], K['off'][who] = i, iw, np.round(np.clip(h, 0, .051) * 5000), np.round(255 * s * s * (3 - 2 * s)), np.round((P[who] - m) * 40000)
    mine = np.concatenate([mine, rest])
    if look:
        from PIL import Image, ImageDraw
        o = Image.new('RGB', (1800, 1100), 'white'); d = ImageDraw.Draw(o); sk = I[(S[I][:, :, 1].min(1) > low - .04)]
        for row, (X, tr) in enumerate(((P00, T0), (P, mine))):
            for k, yaw in enumerate((np.pi, np.pi - .8, np.pi + 1.4)):
                c_, s_ = np.cos(yaw), np.sin(yaw); L = []
                for Y, tt, col in ((S, sk, (225, 180, 150)), (X, tr, (200, 215, 200))):
                    x = Y[:, 0] * c_ + Y[:, 2] * s_; zz = -Y[:, 0] * s_ + Y[:, 2] * c_; sx = 300 + k * 600 + x * 2600; sy = row * 550 + 520 - (Y[:, 1] - low + .02) * 2600; L += [(zz[a].mean(), [(sx[j], sy[j]) for j in a], col) for a in tt if Y[a][:, 1].min() > low - .04]
                for _, p, col in sorted(L, key=lambda q: q[0]): d.polygon(p, fill=col, outline=tuple(int(v * .62) for v in col))
        o.save(look); print(look); return
    grow = (len(mine) - (a1 - a0)) * 3; T = np.concatenate([T[:a0], mine, T[a1:]])
    for q_ in J['groups']:
        if q_ is g: q_['near'][1] += grow
        elif q_['near'][0] > g['near'][0]: q_['near'][0] += grow
    B['points'], B['near'], B['bind'] = Q.tobytes(), T.astype('<u2').tobytes(), K.tobytes(); J['n'] = len(Q); at = 0; assert len(Q) < 65536
    for k in J['blocks']: B[k] += bytes(-len(B[k]) % 4); J['blocks'][k] = [at, len(B[k])]; at += len(B[k])
    open(R + name + '.bin', 'wb').write(b''.join(B[k] for k in J['blocks'])); open(R + name + '.json', 'w').write(json.dumps(J, separators=(',', ':'))); stamp(name)



def stamp(name):
    """the number the game asks for the set by (sets.json, `v`): without a new one whoever has played before keeps the old cloth from the browser's store"""
    v = hashlib.md5(open(R + name + '.bin', 'rb').read() + open(R + name + '-fold.jpg', 'rb').read()).hexdigest()[:8]; J = json.load(open(R + name + '.json')); J['pics'] = v; open(R + name + '.json', 'w').write(json.dumps(J, separators=(',', ':')))
    s = json.load(open(R + 'sets.json')); s[name]['v'] = v; json.dump(s, open(R + 'sets.json', 'w'), indent=1); print(' ', name, v)


if __name__ == '__main__':
    a = sys.argv[1:]; look = None
    if a[:1] == ['stamp']: [stamp(n) for n in a[1:]]; sys.exit()
    if '--look' in a: i = a.index('--look'); look = a[i + 1]; del a[i:i + 2]
    back(*a[1:]) if a[0] == 'back' else even(a[0], a[1], float(a[2]), a[3], float(a[4]) if len(a) > 4 else .0028, look, float(a[5]) if len(a) > 5 else .011)
