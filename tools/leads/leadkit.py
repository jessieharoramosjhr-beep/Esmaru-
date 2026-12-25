"""Shared by both leads' builders: the public-domain base head (tools/leads/base, see README.md there), reading and
subdividing it, cutting and joining meshes at the neck, and drawing per-vertex values into a texture.
Axes here are glTF's (x her left, y up, z front), metres, feet at 0. The game's are (-x, y, -z)."""
import gzip, json, os, sys
import numpy as np
import scipy.sparse as sp
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from meshkit import *
BASE = HERE + '/base/'
OVAL = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
LIPS = [61,146,91,181,84,17,314,405,321,375,291,185,40,39,37,0,267,269,270,409,78,95,88,178,87,14,317,402,318,324,308,191,80,81,82,13,312,311,310,415]
LIPS_OUT = [61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185]
EYES = [33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]
BROW_R = [70,63,105,66,107,55,65,52,53,46]; BROW_L = [300,293,334,296,336,285,295,282,283,276]; BROWS = BROW_R + BROW_L
NBODY = 13380                                    # the base's skin; the points after it are eyes, lashes, teeth, joints


def lines(path):
    with gzip.open(path, 'rt') as f: yield from f


class Base:
    def __init__(s):
        V, VT, F, FT, G, g = [], [], [], [], [], ''
        for l in lines(BASE + 'base.obj.gz'):
            if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
            elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
            elif l.startswith('g '): g = l[2:].strip()
            elif l.startswith('f '):
                q = [p.split('/') for p in l.split()[1:]]; F.append([int(p[0]) - 1 for p in q]); FT.append([int(p[1]) - 1 for p in q]); G.append(g)
        s.V, s.VT, s.F, s.FT, s.G = np.array(V), np.array(VT), F, FT, np.array(G)

    def quads(s, *groups):
        k = [i for i, g in enumerate(s.G) if g in groups]
        return np.array([s.F[i] for i in k]), np.array([s.FT[i] for i in k])


def target(path):
    I, D = [], []
    for l in lines(path):
        if l[0] in '#"\n': continue
        q = l.split()
        if len(q) == 4: I.append(int(q[0])); D.append([float(x) for x in q[1:]])
    return np.array(I, int), np.array(D, float).reshape(-1, 3)


def shape(name): return target(BASE + 'shape/' + name + '.target.gz')
def expression(name): return target(BASE + 'face/' + name + '.target.gz')
def tri(Q): return np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])


def face_islands(b):
    """root id of the texture island of each body quad, and the id of the face's own island"""
    Q, QT = b.quads('body'); par = np.arange(len(b.VT))
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in QT:
        a = find(t[0])
        for k in t[1:]:
            r = find(k)
            if r != a: par[r] = a
    root = np.array([find(t[0]) for t in QT]); c = b.V[Q].mean(1); return root, root[np.where(c[:, 1] > 6, c[:, 2], -9).argmax()]


def subdivide(nv, Q, QT, nt, sel):
    """Catmull-Clark once over the quads in sel. A quad beside a split edge takes the new point too, so nothing cracks.
    Returns the point rule A (new points = A @ old), triangles, the texture-point rule AT and its triangles, each
    triangle's source quad."""
    pairs = [[0, 1], [1, 2], [2, 3], [3, 0]]; m = len(Q)
    E, inv = np.unique(np.sort(Q[:, pairs], axis=2).reshape(-1, 2), axis=0, return_inverse=True); inv = inv.reshape(m, 4)
    split = np.zeros(len(E), bool); split[inv[sel].ravel()] = True; ei = np.full(len(E), -1); ei[split] = nv + np.arange(split.sum()); ne = split.sum()
    fi = np.full(m, -1); fi[sel] = nv + ne + np.arange(sel.sum()); N = nv + ne + sel.sum()
    TE, tinv = np.unique(np.sort(QT[:, pairs], axis=2).reshape(-1, 2), axis=0, return_inverse=True); tinv = tinv.reshape(m, 4); ts = np.zeros(len(TE), bool)
    for k in range(4): ts[tinv[split[inv[:, k]], k]] = True
    ti = np.full(len(TE), -1); ti[ts] = nt + np.arange(ts.sum()); tf = np.full(m, -1); tf[sel] = nt + ts.sum() + np.arange(sel.sum()); NT = nt + ts.sum() + sel.sum()
    r, c, w = [], [], []
    def add(R, C, W): C = np.asarray(C).ravel(); r.append(np.asarray(R).ravel()); c.append(C); w.append(np.broadcast_to(W, C.shape).astype(float))
    s = np.where(sel)[0]; add(np.repeat(fi[s], 4), Q[s], .25)                                          # face points
    cnt = np.zeros(len(E), int); np.add.at(cnt, inv[s].ravel(), 1); full = split & (cnt == 2); half = split & ~full
    j = np.where(half)[0]; add(np.repeat(ei[j], 2), E[j], .5); j = np.where(full)[0]; add(np.repeat(ei[j], 2), E[j], .25)   # edge points
    for k in range(4): q = s[full[inv[s, k]]]; add(np.repeat(ei[inv[q, k]], 4), Q[q], .0625)
    fc = np.bincount(Q.ravel(), minlength=nv); fs = np.bincount(Q[s].ravel(), minlength=nv); ed = np.bincount(E.ravel(), minlength=nv); ec = np.bincount(inv.ravel(), minlength=len(E))
    bord = np.zeros(nv, bool); bord[E[ec != 2].ravel()] = True; inner = (fc > 0) & (fc == fs) & ~bord & (ed == fc); n = np.maximum(fc, 1).astype(float)
    o = np.where(~inner)[0]; add(o, o, 1.); o = np.where(inner)[0]; add(o, o, (n[o] - 3) / n[o])         # old points: (F + 2R + (n-3)P)/n
    for k in range(4): q = s[inner[Q[s, k]]]; a = Q[q, k]; add(np.repeat(a, 4), Q[q], np.repeat(.25 / n[a] ** 2, 4))
    for x, y in ((0, 1), (1, 0)): j = np.where(inner[E[:, x]])[0]; a = E[j, x]; add(a, a, 1 / n[a] ** 2); add(a, E[j, y], 1 / n[a] ** 2)
    A = sp.coo_matrix((np.concatenate(w), (np.concatenate(r), np.concatenate(c))), shape=(N, nv)).tocsr()
    r, c, w = [], [], []; o = np.arange(nt); add(o, o, 1.); j = np.where(ts)[0]; add(np.repeat(ti[j], 2), TE[j], .5); add(np.repeat(tf[s], 4), QT[s], .25)
    AT = sp.coo_matrix((np.concatenate(w), (np.concatenate(r), np.concatenate(c))), shape=(NT, nt)).tocsr(); T, TT, src = [], [], []
    for q in range(m):
        a, t, ee, tt = Q[q], QT[q], ei[inv[q]], ti[tinv[q]]
        if sel[q]:
            for k in range(4):
                p, u = (a[k], ee[k], fi[q], ee[k - 1]), (t[k], tt[k], tf[q], tt[k - 1]); T += [(p[0], p[1], p[2]), (p[0], p[2], p[3])]; TT += [(u[0], u[1], u[2]), (u[0], u[2], u[3])]; src += [q, q]
        else:
            ring, rt = [], []
            for k in range(4):
                ring.append(a[k]); rt.append(t[k])
                if ee[k] >= 0: ring.append(ee[k]); rt.append(tt[k])
            st = next((i for i, v in enumerate(ring) if v >= nv), 0); ring = ring[st:] + ring[:st]; rt = rt[st:] + rt[:st]
            for k in range(1, len(ring) - 1): T.append((ring[0], ring[k], ring[k + 1])); TT.append((rt[0], rt[k], rt[k + 1])); src.append(q)
    return A, np.array(T), AT, np.array(TT), np.array(src)


def corner_split(T, TT):
    """one index for points and texture points: a point on a texture seam is stored once a side"""
    u, inv = np.unique(T.ravel().astype(np.int64) * 10 ** 7 + TT.ravel(), return_inverse=True); return u // 10 ** 7, u % 10 ** 7, inv.reshape(-1, 3)


def clip(P, I, d, attrs=(), made=None):
    """Keep the part of the mesh where d > 0; triangles that cross are split there. Returns P, I, attrs, the cut's points, the kept old points.
    made: a list that takes (i, j, t) for every new point, in order: it lies t of the way from old point i to old point j"""
    d = np.asarray(d, float); P = list(map(np.asarray, P)); A = [list(map(np.asarray, a)) for a in attrs]; out, new = [], {}
    def mid(i, j):
        k = (min(i, j), max(i, j))
        if k not in new:
            i, j = k; t = d[i] / (d[i] - d[j]); new[k] = len(P); P.append(P[i] + (P[j] - P[i]) * t)
            for a in A: a.append(a[i] + (a[j] - a[i]) * t)
            if made is not None: made.append((i, j, t))
        return new[k]
    pos = d > 0
    for t in I:
        s = pos[t]; k = s.sum()
        if k == 3: out.append(tuple(t)); continue
        if not k: continue
        r = int(np.argmax(s)) if k == 1 else int(np.argmin(s)); a, b, c = t[r], t[(r + 1) % 3], t[(r + 2) % 3]
        if k == 1: out.append((a, mid(a, b), mid(c, a)))
        else: x, y = mid(a, b), mid(c, a); out += [(x, b, c), (x, c, y)]
    P, I = np.array(P), np.array(out); used = np.unique(I); re = np.full(len(P), -1); re[used] = np.arange(len(used))
    return P[used], re[I], [np.array(a)[used] for a in A], np.array(sorted(re[v] for v in new.values() if re[v] >= 0)), used


def ring_order(P, ring, c): a = np.arctan2(P[ring, 0] - c[0], P[ring, 2] - c[1]); o = np.argsort(a, kind='stable'); return ring[o], a[o]


def zipper(P, lo, alo, hi, ahi):
    """triangles that close the gap between two rings ordered by angle, facing out"""
    n, m = len(lo), len(hi); T = []; i = j = 0; j0 = int(np.argmin(np.abs(np.angle(np.exp(1j * (ahi - alo[0]))))))
    un = lambda a, k, q: a[k % q] + 2 * np.pi * (k // q); off = -2 * np.pi * round((ahi[j0] - alo[0]) / (2 * np.pi))
    while i < n or j < m:
        if i < n and (un(alo, i + 1, n) <= un(ahi, j0 + j + 1, m) + off or j >= m): T.append((lo[i % n], lo[(i + 1) % n], hi[(j0 + j) % m])); i += 1
        else: T.append((lo[i % n], hi[(j0 + j + 1) % m], hi[(j0 + j) % m])); j += 1
    return np.array(T)


def weld(P, tol=1e-6):
    """an index that joins points at the same place, for smoothing and normals across texture seams"""
    _, first, inv = np.unique(np.round(P / tol).astype(np.int64), axis=0, return_index=True, return_inverse=True); return first, inv.ravel()


def smooth_normals(P, I): f, inv = weld(P); return normals(P[f], inv[I])[inv]


def raster(uv, T, W, H, vals):
    """per-vertex values drawn over the triangles T in texture space (v up). Returns the picture and where it was drawn"""
    out = np.zeros((H, W, vals.shape[1]), 'f4'); mask = np.zeros((H, W), bool); px = np.stack([uv[:, 0] * W - .5, H - uv[:, 1] * H - .5], 1)
    A, B, C = px[T[:, 0]], px[T[:, 1]], px[T[:, 2]]; det = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    lo = np.floor(np.minimum(np.minimum(A, B), C)).astype(int); hi = np.ceil(np.maximum(np.maximum(A, B), C)).astype(int); vals = vals.astype('f4')
    for i, t in enumerate(T):
        if abs(det[i]) < 1e-12: continue
        x0, y0 = max(lo[i, 0], 0), max(lo[i, 1], 0); x1, y1 = min(hi[i, 0], W - 1), min(hi[i, 1], H - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.arange(x0, x1 + 1)[None], np.arange(y0, y1 + 1)[:, None]; a, b, c = A[i], B[i], C[i]
        w1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / det[i]; w2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / det[i]; w0 = 1 - w1 - w2
        k = (w0 >= -.02) & (w1 >= -.02) & (w2 >= -.02)
        if k.any():
            yy, xx = np.nonzero(k); out[y0 + yy, x0 + xx] = w0[k][:, None] * vals[t[0]] + w1[k][:, None] * vals[t[1]] + w2[k][:, None] * vals[t[2]]; mask[y0 + yy, x0 + xx] = True
    return out, mask


def grow(img, mask):
    """carry colours past the edges of the islands, so nothing bleeds in at a seam"""
    from scipy.ndimage import distance_transform_edt
    i = distance_transform_edt(~mask, return_distances=False, return_indices=True); return img[i[0], i[1]]
