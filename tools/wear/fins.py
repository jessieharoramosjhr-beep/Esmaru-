"""Take out the little fins of a sewn set: python3 tools/wear/fins.py [--do] made-man made-woman

A seam that ends in the open (the shoulder seam of a shirt at its collar) can leave a scrap of cloth a few millimetres long standing straight up out of the garment. On skin nobody sees it; in a
profile it is a dark notch in the collar (29 Dec 2026, the sons of docs/CHILDREN.md). Such a scrap ends in an open edge that runs round in less than six centimetres and stands off the cloth. This looks for
those rims in game/characters/wear/<set>.bin, near and far, and with --do folds their triangles to nothing: the size of the file and every other number in it stay as they are.
"""
import json, sys
import numpy as np

W = 'game/characters/wear/'
do = '--do' in sys.argv
for s in [a for a in sys.argv[1:] if a != '--do']:
    J = json.load(open(W + s + '.json')); ab = bytearray(open(W + s + '.bin', 'rb').read()); n, st, at = J['n'], J['stride'], J['blocks']['points'][0]
    raw = np.frombuffer(bytes(ab), np.uint8, n * st, at).reshape(n, st); P = raw[:, :12].copy().view('<f4').reshape(n, 3); part = raw[:, 38]
    k = np.round(P * 2e4).astype(int); _, first, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); one = first[inv.ravel()]; gone = 0
    for block in ('near', 'far'):
        if block not in J['blocks']: continue
        o, size = J['blocks'][block]; m = size // 6 * 3; T = np.frombuffer(ab, '<u2', m, o).reshape(-1, 3); t = one[T]; good = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2]); E = {}
        for i in np.where(good)[0]:
            for a, b in ((0, 1), (1, 2), (2, 0)): E.setdefault(tuple(sorted((int(t[i, a]), int(t[i, b])))), []).append(i)
        nb = {}
        for (a, b), l in E.items():
            if len(l) == 1: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
        up = {}                                                                              # which piece of cloth each point belongs to: laces, eyelets and the rings of a shoe are small pieces and are no fins
        def top(a):
            while up.setdefault(a, a) != a: up[a] = up[up[a]]; a = up[a]
            return a
        for a, b in E: up[top(a)] = top(b)
        size = {}
        for i in np.where(good)[0]: size[top(int(t[i, 0]))] = size.get(top(int(t[i, 0])), 0) + 1
        seen = set(); drop = set()
        for a0 in nb:
            if a0 in seen: continue
            loop, stack = [], [a0]; seen.add(a0)
            while stack:
                a = stack.pop(); loop.append(a)
                for b in nb[a]:
                    if b not in seen: seen.add(b); stack.append(b)
            q = set(loop); long = sum(np.linalg.norm(P[a] - P[b]) for a in loop for b in nb[a]) / 2
            if not .015 < long < .06 or len(loop) < 3 or size[top(a0)] < 400: continue
            tri = [i for i in np.where(good)[0] if q & set(t[i])]; rim = P[loop].mean(0)
            if len(tri) < 6: continue                                                        # a hole in the cloth, not a scrap on it
            pts = set(int(p) for i in tri for p in t[i]) - q; base = [i for i in np.where(good)[0] if i not in set(tri) and pts & set(t[i])]; nr = lambda l: np.cross(P[t[l, 1]] - P[t[l, 0]], P[t[l, 2]] - P[t[l, 0]]); b = nr(base).sum(0); b /= np.linalg.norm(b); f = nr(tri); a = np.linalg.norm(f, axis=1)
            off = float((np.abs(f @ b)).sum() / a.sum())                                     # 0: it stands straight up from the cloth. 1: it lies in it
            if off > .5: print(f'  {s} {block} left alone: lies in the cloth ({off:.2f}), at {rim.round(3)}'); continue
            print(f'  {s} {block} {J["parts"][part[loop[0]]]["name"]}: a rim of {long * 1000:.0f} mm, {len(tri)} triangles, at {rim.round(3)}'); drop |= set(tri)
        for i in drop: T0 = int(T[i, 0]); ab[o + i * 6:o + i * 6 + 6] = np.array([T0] * 3, '<u2').tobytes()
        gone += len(drop)
    print(s, 'triangles in fins:', gone, 'taken out' if do else '')
    if do and gone: open(W + s + '.bin', 'wb').write(ab)
