"""What lies well under a coat is not drawn while the coat is worn (Jessie, 24 Dec 2026: "Make sure clothing looks like it fits").
A doublet and the coat over it follow the same bones, but not every point of the one follows them as the point above it does; when he takes something in both hands, specks of the doublet come
through the coat behind the shoulder. Nobody can see that part of the doublet, so it becomes a group of its own, drawn only when the coat is off (`unless` in the set's json, which WEAR16 knows).
    python under.py <set> [<over>]     changes game/characters/wear/<set>.bin and .json in place; pack.py calls split() for every set. Again on the same file: the same result."""
import json, sys, os, hashlib, numpy as np
import body, cut
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
HERE = os.path.dirname(os.path.abspath(__file__)); WEAR = os.path.join(HERE, '../../game/characters/wear/')
SWAY = 36                                  # the byte of a point that says how far it swings (pack.py, PT)
ARMS = [3, 4, 5, 6, 18, 19, 20, 21, 26, 27]        # the joints of both arms, the half ones at the elbows with them
FLANK = 1.305, .05, .16                    # m: below this height, further back than this and nearer the middle than this, behind the armpit, the coat is always closed over the doublet (split, with `look`)
EDGE, DEEP = .022, .055                    # m: this far from every edge of the coat the doublet stays drawn; no further under it than this


def rays(P, D, X, T, far, N):
    """for each point: does the ray from P along D meet, within `far`, a triangle that faces the same way (the inside of a sleeve looks at the side of the coat: that one is not under it)"""
    c = X[T].mean(1); r = np.linalg.norm(X[T] - c[:, None], axis=2).max(1); near = cKDTree(c).query_ball_point(P, far + r.max()); hit = np.zeros(len(P), bool)
    for i, q in enumerate(near):
        if not q: continue
        a, b, d = X[T[q, 0]], X[T[q, 1]], X[T[q, 2]]; e, f = b - a, d - a; h = np.cross(D[i], f); k = (e * h).sum(1); ok = np.abs(k) > 1e-12; k = np.where(ok, k, 1); s = P[i] - a; u = (s * h).sum(1) / k; g = np.cross(s, e); v = (g @ D[i]) / k; t = (f * g).sum(1) / k
        ok &= N[T[q, 0]] @ D[i] > .35
        hit[i] = (ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > -.004) & (t < far)).any()
    return hit


def rim(X, T, N):
    """the points on the open edges of a garment (points in one place are one point), and which way the cloth faces there"""
    _, w = np.unique(np.round(X * 5e3).astype(np.int64), axis=0, return_inverse=True); w = w.reshape(-1); e = np.sort(np.concatenate([w[T[:, [0, 1]]], w[T[:, [1, 2]]], w[T[:, [2, 0]]]]), 1); e = e[e[:, 0] != e[:, 1]]; u, n = np.unique(e, axis=0, return_counts=True)
    on = np.isin(w, np.unique(u[n == 1])) & np.isin(np.arange(len(X)), T); return X[on], N[on]


def by_edge(P, D, E, far):
    """is an edge of the coat this near, on cloth that faces the same way? The hem of a short sleeve lies against the ribs while the arm hangs: the ribs are not at that edge, and are seen when it lifts"""
    X, N = E; t = cKDTree(X); return np.array([bool(q) and bool((N[q] @ d > .25).any()) for q, d in zip(t.query_ball_point(P, far), D)])


def band_(P, band): lo, hi, x, front = band; return (P[:, 1] > lo) & (P[:, 1] < hi) & (np.abs(P[:, 0]) > x) & (P[:, 2] > -front)


def pit(hide, P, band):
    """the skin under the arms: between two heights and further than this from the middle, a garment that never comes off is closed all round, so none of it is drawn; and what it wears there under a coat is drawn only without the coat.
    band = (low, high, how far from the middle, how far to the front), metres (a set's PIT; in front the coat stands open, and the doublet is seen); it also stands in the set's json as "pit", for the command below"""
    h = hide.copy(); h[band_(P, band)] = 255; return h


def seen(B, Q, low, up, ways, back=.02, near=.014, flat=.45, rays=20, far=.7, clear=5, often=3):
    """the points of the lower garment (its triangles: low) that somebody could see past the upper one (up) in any of the ways of standing. Judged with the arms hanging, the sleeve of a doublet lost pieces that show as black holes when the arm goes up and
    one looks into the wide sleeve of the coat. From the middle of every triangle rays go out to all sides; free is one that meets neither the upper garment nor his skin. back: what stands out through the upper garment by less than this counts as under
    it; near: and its neighbours this far round are seen with it; flat: rays closer to the cloth than this are not asked; clear, often: so many rays of a triangle have to be free, in so many of the ways, for it to count: a glimpse is not worth cloth that may come through; nor does a triangle that stands out through the upper garment more often than it is seen"""
    k = np.arange(rays) + .5; z = flat + (1 - flat) * k / rays; a = k * 2.399963; h = np.sqrt(1 - z * z); D = np.stack([h * np.cos(a), h * np.sin(a), z], 1); r = B.back(body.IDLE, Q['X'], Q['W']); many = np.zeros(len(low), int); out_ = many.copy()
    for w in ways:
        M = B.mats(w); f = lambda P, W: (lambda A: np.einsum('iab,ib->ia', A[:, :, :3], P) + A[:, :, 3])(np.einsum('ij,jab->iab', W, M)); x = f(r, Q['W']); s = f(B.p, B.w); i = np.arange(len(low)); t = low[i]; c = x[t].mean(1); n = np.cross(x[t[:, 1]] - x[t[:, 0]], x[t[:, 2]] - x[t[:, 0]]); g = np.linalg.norm(n, axis=1) > 1e-9; i, c, n = i[g], c[g], n[g]; n /= np.linalg.norm(n, axis=1, keepdims=True)
        e = np.cross(n, np.where(np.abs(n[:, :1]) < .7, [[1., 0, 0]], [[0, 1., 0]])); e /= np.linalg.norm(e, axis=1, keepdims=True); b = np.cross(n, e); d = D[None, :, :1] * e[:, None] + D[None, :, 1:2] * b[:, None] + D[None, :, 2:] * n[:, None]; d = d.reshape(-1, 3); q = np.repeat(np.arange(len(i)), rays)
        m = len(q); h = np.zeros(m, np.int32); cut.C('q_rays', m, cut.f8((c + n * .0005)[q]), cut.f8(d), cut.f8(x), len(up), cut.i4(up), far, h, np.zeros((m, 3)), np.zeros(m)); bare = np.bincount(q[h < 0], minlength=len(i)) >= clear
        for P, T, o in ((x, up, c - n * back), (s, B.T, c + n * .002)): m = len(q); h = np.zeros(m, np.int32); cut.C('q_rays', m, cut.f8(o[q]), cut.f8(d), cut.f8(P), len(T), cut.i4(T), far, h, np.zeros((m, 3)), np.zeros(m)); q, d = q[h < 0], d[h < 0]
        open_ = np.bincount(q, minlength=len(i)) >= clear; many[i[open_]] += 1; out_[i[bare & ~open_]] += 1
    out = (many >= often) & (many > out_)
    on = np.zeros(len(r), bool); on[low[out].ravel()] = True; own = np.unique(low); t = cKDTree(Q['X'][on]) if on.any() else None
    if t is not None: on[own] |= t.query(Q['X'][own])[0] < near
    return on


def split(j, raw, over='coat', what=('doublet', 'tunic', 'shirt'), look=None, log=print):
    """look: what seen() says of the points; without it, only how it all hangs at rest is asked"""
    names = [p['name'] for p in j['parts']]
    if over not in names or not j['parts'][names.index(over)].get('off'): return j, raw
    U = names.index(over); n, st = j['n'], j['stride']; raw = bytearray(raw); at = j['blocks']; pt = np.frombuffer(bytes(raw[at['points'][0]:at['points'][0] + n * st]), np.uint8).reshape(n, st); X = pt[:, :12].copy().view('<f4').astype(float); N = pt[:, 12:15].copy().view(np.int8) / 127.
    lists = {k: np.frombuffer(bytes(raw[at[k][0]:at[k][0] + at[k][1]]), '<u2').astype(int) for k in ('near', 'far')}; old = j['groups']; merged = []
    for g in old:                                     # what an earlier run took apart is put together again
        m = next((q for q in merged if q['part'] == g['part']), None)
        if m is None: merged.append(m := dict(part=g['part'], unless=None if g.get('unless') == over else g.get('unless'), near=[], far=[]))
        for k in ('near', 'far'): m[k].append(lists[k][g[k][0]:g[k][0] + g[k][1]].reshape(-1, 3))
    for m in merged:
        for k in ('near', 'far'): m[k] = np.concatenate(m[k])
    coat = next(m for m in merged if m['part'] == U)['near']; edge = rim(X, coat, N); out = []; saved = 0; cov = np.zeros(n, bool); side_ = cov.copy(); who = np.unique(np.concatenate([m['near'].ravel() for m in merged if names[m['part']] in what] or [np.zeros(0, int)]))
    if len(who): open_ = by_edge(X[who], N[who], edge, EDGE); cov[who] = rays(X[who], N[who] / np.linalg.norm(N[who], axis=1, keepdims=True).clip(1e-6), X, coat, DEEP, N)
    # under a hanging arm both garments are pushed into folds and the lower one may lie outside the coat, so nothing finds the coat over it; there the set's own band counts (PIT, see pit)
    sl = np.zeros(n, bool); [sl.__setitem__(np.cumsum(d), True) for d in j.get('sleeve', {}).values()]      # round the shoulder the heaviest joint does not tell an arm (pack.py, sewn)
    if len(who): sleeve = sl[who]; arm = (np.isin(pt[who, 28:32], ARMS) * pt[who, 32:36]).sum(1) / 255.; ribs = band_(X[who], j['pit']) & (arm < .6) & ~sleeve if 'pit' in j else np.zeros(len(who), bool); cov[who] = cov[who] & ~open_ | ribs
    if len(who): side_[who] = ribs
    # never where the coat swings: under its skirts the doublet stays, for it looks out when he runs
    if len(who): cu = np.unique(coat); sway = pt[:, SWAY].astype(float) / 255; belt = [q for q in range(len(names)) if names[q] in ('belt', 'sash')]; low = np.median(X[pt[:, SWAY + 2] == belt[0], 1]) + .01 if belt else -9.; cov[who] &= (sway[cu][cKDTree(X[cu]).query(X[who])[1]] < .03) & (X[who, 1] > low)
    # behind, high above the hem of a coat that has no slit there, the skirts of the doublet are never seen, and when he sits they would come through the coat ('behind' in the json: low, high, how far from the middle, how far from the middle to the back)
    if len(who) and 'behind' in j: lo, hi, side, back = j['behind']; ribs = ribs | (X[who, 1] > lo) & (X[who, 1] < hi) & (np.abs(X[who, 0]) < side) & (X[who, 2] > back)
    # a doublet's own points may face a fold; a point is under the coat when most of those round it are
    if len(who): t = cKDTree(X[who]); cov[who] = np.array([cov[who[q]].mean() > .6 for q in t.query_ball_point(X[who], .012)]) & ~open_ | ribs
    if len(who) and look is not None: cov[who] = np.where((sleeve | (arm > .5)) & ~ribs, False, cov[who]) | ~look[who] & (sway[cu][cKDTree(X[cu]).query(X[who])[1]] < .03) & (X[who, 1] > low)      # the trunk as it hangs; and whatever nobody ever sees
    for m in merged:
        if names[m['part']] not in what: out.append(m); continue
        flank = {k: side_[m[k]].any(1) & (cov[m[k]].sum(1) >= 2) & (X[m[k]][:, :, 1].mean(1) < FLANK[0]) & (X[m[k]][:, :, 2].mean(1) > FLANK[1]) & (np.abs(X[m[k]][:, :, 0].mean(1)) < FLANK[2]) if look is not None else np.zeros(len(m[k]), bool) for k in ('near', 'far')}; c = {k: cov[m[k]].all(1) | flank[k] for k in flank}
        if look is not None:                      # a small piece in the middle of what is seen is seen too (not under the arm: there the coat is always closed)
            for k in c:
                t = m[k][c[k]]
                if len(t): u = np.unique(np.round(X[t] * 5e3).astype(np.int64).reshape(-1, 3), axis=0, return_inverse=True)[1].reshape(-1, 3); g = connected_components(coo_matrix((np.ones(2 * len(u)), (u[:, [0, 1]].T.ravel(), u[:, [1, 2]].T.ravel())), (u.max() + 1,) * 2), directed=False)[1][u[:, 0]]; c[k][np.where(c[k])[0][(np.bincount(g)[g] < (60 if k == 'near' else 16)) & ~flank[k][c[k]]]] = False
        if not c['near'].any(): out.append(m); continue
        out.append({**m, **{k: m[k][~c[k]] for k in c}}); out.append(dict(part=m['part'], unless=over, **{k: m[k][c[k]] for k in c})); log(f"  {names[m['part']]}: {int(c['near'].sum())} of {len(m['near'])} triangles are drawn only without the {over} ({int(c['far'].sum())} of {len(m['far'])} from afar)")
    out.sort(key=lambda m: (j['parts'][m['part']]['off'], bool(m['unless'])))      # what is always worn first, in one draw
    groups = [dict(part=m['part'], near=None, far=None, unless=m['unless']) for m in out]
    for k in ('near', 'far'):
        a = 0; L = []
        for g, m in zip(groups, out): g[k] = [a, int(m[k].size)]; a += m[k].size; L.append(m[k].ravel())
        b = np.concatenate(L).astype('<u2').tobytes(); assert len(b) <= at[k][1] and at[k][1] - len(b) < 4, (k, len(b), at[k]); raw[at[k][0]:at[k][0] + len(b)] = b
    return {**j, 'groups': groups}, bytes(raw)


if __name__ == '__main__':
    name = sys.argv[1]; f = WEAR + name; j = json.load(open(f + '.json')); assert 'more' not in j['blocks'], 'this one is judged in motion: pack it again (pack.py)'; raw = open(f + '.bin', 'rb').read(); j, raw = split(j, raw, *(sys.argv[2:3]))
    if 'pit' in j: a, m = j['blocks']['hide']; w = name.split('@')[1] if '@' in name else j['who']; s = json.load(open(WEAR + f'../people/{w}.json'))['blocks']['skin']; P = np.frombuffer(open(WEAR + f'../people/{w}.bin', 'rb').read()[s[0]:s[0] + s[1]], np.uint8).reshape(-1, 48)[:, :12].copy().view('<f4'); h = np.frombuffer(raw[a:a + len(P)], np.uint8); raw = raw[:a] + pit(h, P, j['pit']).tobytes() + raw[a + len(P):]
    v = hashlib.md5(raw + open(WEAR + name.split('@')[0] + '-fold.jpg', 'rb').read()).hexdigest()[:8]; j['pics'] = v; open(f + '.bin', 'wb').write(raw); json.dump(j, open(f + '.json', 'w'), separators=(',', ':')); s = json.load(open(WEAR + 'sets.json'))
    if name in s: s[name]['v'] = v; json.dump(s, open(WEAR + 'sets.json', 'w'), indent=1)
    print(' ', name, v)
