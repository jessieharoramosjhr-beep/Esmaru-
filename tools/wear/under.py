"""What lies well under a coat is not drawn while the coat is worn (Jessie, 24 Dec 2026: "Make sure clothing looks like it fits").
A doublet and the coat over it follow the same bones, but not every point of the one follows them as the point above it does; when he takes something in both hands, specks of the doublet come
through the coat behind the shoulder. Nobody can see that part of the doublet, so it becomes a group of its own, drawn only when the coat is off (`unless` in the set's json, which WEAR16 knows).
    python under.py <set> [<over>]     changes game/characters/wear/<set>.bin and .json in place; pack.py calls split() for every set. Again on the same file: the same result."""
import json, sys, os, hashlib, numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); WEAR = os.path.join(HERE, '../../game/characters/wear/')
SWAY = 36                                  # the byte of a point that says how far it swings (pack.py, PT)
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


def rim(X, T):
    """the points on the open edges of a garment (points in one place are one point)"""
    _, w = np.unique(np.round(X * 5e3).astype(np.int64), axis=0, return_inverse=True); w = w.reshape(-1); e = np.sort(np.concatenate([w[T[:, [0, 1]]], w[T[:, [1, 2]]], w[T[:, [2, 0]]]]), 1); e = e[e[:, 0] != e[:, 1]]; u, n = np.unique(e, axis=0, return_counts=True)
    on = np.unique(u[n == 1]); return X[np.isin(w, on)]


def split(j, raw, over='coat', what=('doublet', 'tunic', 'shirt'), log=print):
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
    coat = next(m for m in merged if m['part'] == U)['near']; edge = cKDTree(rim(X, coat)); out = []; saved = 0; cov = np.zeros(n, bool); who = np.unique(np.concatenate([m['near'].ravel() for m in merged if names[m['part']] in what] or [np.zeros(0, int)]))
    if len(who): cov[who] = rays(X[who], N[who] / np.linalg.norm(N[who], axis=1, keepdims=True).clip(1e-6), X, coat, DEEP, N) & (edge.query(X[who])[0] > EDGE)
    # never where the coat swings: under its skirts the doublet stays, for it looks out when he runs
    if len(who): cu = np.unique(coat); sway = pt[:, SWAY].astype(float) / 255; belt = [q for q in range(len(names)) if names[q] in ('belt', 'sash')]; low = np.median(X[pt[:, SWAY + 2] == belt[0], 1]) + .01 if belt else -9.; cov[who] &= (sway[cu][cKDTree(X[cu]).query(X[who])[1]] < .03) & (X[who, 1] > low)
    # a doublet's own points may face a fold; a point is under the coat when most of those round it are
    if len(who): t = cKDTree(X[who]); cov[who] = np.array([cov[who[q]].mean() > .6 for q in t.query_ball_point(X[who], .012)]) & (edge.query(X[who])[0] > EDGE)
    for m in merged:
        if names[m['part']] not in what: out.append(m); continue
        c = {k: cov[m[k]].all(1) for k in ('near', 'far')}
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
    name = sys.argv[1]; f = WEAR + name; j = json.load(open(f + '.json')); raw = open(f + '.bin', 'rb').read(); j, raw = split(j, raw, *(sys.argv[2:3]))
    v = hashlib.md5(raw + open(WEAR + name.split('@')[0] + '-fold.jpg', 'rb').read()).hexdigest()[:8]; j['pics'] = v; open(f + '.bin', 'wb').write(raw); json.dump(j, open(f + '.json', 'w'), separators=(',', ':')); s = json.load(open(WEAR + 'sets.json'))
    if name in s: s[name]['v'] = v; json.dump(s, open(WEAR + 'sets.json', 'w'), indent=1)
    print(' ', name, v)
