"""Hair, an afterthought: short under-hair gets tips.

    python3 tools/hair/tips.py [name ...] [--dry]      (all of game/characters/hair without a name)

Under the locks lies a layer of short hair, flat on the scalp (tools/hair/lisuna.py), that shows only the first part of the strand picture. It never reached the part where hairs thin out, so wherever the
locks fall apart, at the nape above all, it ended in a straight cut, like paper (seen on 29 Dec 2026 on the children of Lisuna and Mateo; Lisuna's own long hair had it too). Here every such strip runs on to
the tips in the picture and narrows over its last third. Done to `lisuna`; tied and braided styles hide that layer inside the tie and are left as they are. Runs once: a strip that already ends in tips is left alone. Only place and picture place of those points change; nothing else in the file moves."""
import json, os, sys, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
D = 'game/characters/hair/'; dry = '--dry' in sys.argv; names = [a for a in sys.argv[1:] if a != '--dry'] or sorted(f[:-5] for f in os.listdir(D) if f.endswith('.json'))
TIP, FROM = .247, .35                                                                    # where the tips end in the picture; the share of the strip that stays as it is
for n0 in names:
    if not os.path.exists(D + n0 + '.bin'): continue
    J = json.load(open(D + n0 + '.json'))
    if J.get('stride') != 24 or J.get('pic') or 'near' not in J: continue                 # waves, curls and crops are painted on pictures of their own
    b = bytearray(open(D + n0 + '.bin', 'rb').read()); lo, hi = np.array(J['box'][0]), np.array(J['box'][1]); at = 0; told = []
    for f in ('near', 'far'):
        if f not in J: continue
        n, m = J[f]; V = np.frombuffer(b, np.uint16, n * 12, at).reshape(n, 12); I = np.frombuffer(b, np.uint16, m, at + n * 24).astype(int); at += n * 24 + m * 2
        B = V.view(np.uint8).reshape(n, 24); T = I.reshape(-1, 3); e = np.r_[T[:, :2], T[:, 1:]]; k, c = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False)
        order = np.argsort(c, kind='stable'); cut = np.flatnonzero(np.diff(c[order])) + 1; done = 0
        for i in np.split(order, cut):
            if len(i) < 8 or B[i, 23].any() or B[i, 7].any(): continue                    # kind 0 is hair; a width of its own is a single hair
            v = V[i, 9] / 65535.
            if v.max() > .2 or v.max() < .08 or v.min() > .02: continue
            t = v / v.max(); g = np.clip((t - FROM) / (1 - FROM), 0, 1); V[i, 9] = np.round((v + (TIP - v.max()) * g ** 1.4) * 65535); w = 1 - .72 * np.clip((t - .62) / .38, 0, 1) ** 1.3
            for r in np.unique(v): q = i[v == r]; p = V[q, :3].astype(float); m0 = (p.max(0) + p.min(0)) / 2; V[q, :3] = np.clip(np.round(m0 + (p - m0) * w[v == r][0]), 0, 65535)
            done += 1
        told.append(f'{f}: {done} of {k}')
    print(n0, ', '.join(told))
    if not dry: open(D + n0 + '.bin', 'wb').write(b)
