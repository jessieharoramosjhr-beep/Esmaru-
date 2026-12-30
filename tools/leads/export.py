"""Lisuna, step 5: pack her for the game (game/characters/lisuna/lead.json, lead.bin and her pictures).

  lead.bin   one file, four blocks one after the other (offsets in lead.json):
    skin     48 bytes a point: place 3f, normal 3b, how open to the air b, picture place 2H, bones 4B, weights 4B, six
             expressions 12b (blink yz, jaw yz, smile xyz, brow up y, brow in xy, pucker xz), curve B, thinness B, hair shade B, kind B,
             the part of the sky it sees 4b (middle direction, cosine of the half angle)
    skin.i   triangles, 16 bit: first the head (drawn with skin.jpg), then the body (base.jpg)
    eye      16 bytes a point: place 3f, how open B, which eye B: the front of each eyeball
    hair     32 bytes a point: place 3f, direction 3b, side b, expressions 12b, half width (1/500 mm) B, how far along B, tone B, how open B:
             every eyelash, and brow hairs that stand off the skin
  Axes are turned to the game's (she faces -z, her left is -x).
  python tools/leads/export.py <work.npz> <pictures folder>       (numpy, scipy, Pillow, and bpy for its ray caster)"""
import os, sys
from leadkit import *
from PIL import Image
import bpy                                          # its ray caster (mathutils) comes with it
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from lisuna_body import WRIST_CUT, SA
OUT = os.path.normpath(HERE + '/../../game/characters/lisuna') + '/'; G = np.array([-1., 1., -1.]); S = smoothstep
FIELDS = [('blink', (1, 2)), ('jaw', (1, 2)), ('smile', (0, 1, 2)), ('browUp', (1,)), ('browIn', (0, 1)), ('pucker', (0, 2))]


def curvature(P, I, N):
    """how sharply the surface bends at each point (1/m), eased over its neighbours"""
    f, inv = weld(P); T = inv[I]; n = len(f); e = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); a, b = e.T; d = P[f][b] - P[f][a]; k = np.abs((d * (N[f][b] - N[f][a])).sum(1)) / np.maximum((d * d).sum(1), 1e-9)
    A = sp.coo_matrix((np.ones(2 * len(e)), (np.r_[a, b], np.r_[b, a])), shape=(n, n)).tocsr(); c = np.asarray(A.sum(1)).ravel().clip(1); K = np.asarray(sp.coo_matrix((np.r_[k, k], (np.r_[a, b], np.r_[b, a])), shape=(n, n)).tocsr().sum(1)).ravel() / c
    for _ in range(4): K = .4 * K + .6 * (A @ K) / c
    return K[inv]


def thinness(P, I, N, part, at=None):
    """ears and the wings of the nose: how much light comes through (1 at 2 mm, 0 from 10 mm).
    at: the same points on Lisuna's head, where the places are known by number (for the people made on her mesh)"""
    A = P if at is None else at; ax = np.abs(A[:, 0]); ask = np.where((part == 0) & (((ax > .062) & (A[:, 1] > 1.445) & (A[:, 1] < 1.55)) | ((ax < .022) & (ax > .006) & (A[:, 1] > 1.455) & (A[:, 1] < 1.480) & (A[:, 2] > .06))))[0]; t = BVHTree.FromPolygons(P.tolist(), I[part[I[:, 0]] == 0].tolist()); out = np.zeros(len(P))
    for i in ask: h = t.ray_cast(Vector(P[i] - N[i] * 6e-4), Vector(-N[i]), .02); out[i] = 0 if h[0] is None else 1 - S(.002, .010, h[3])
    return out


def pack_fields(F):
    """(n,18) metres to 12 signed bytes, and each field's scale"""
    F = F.reshape(-1, 6, 3) * G; out, sc = [], []
    for i, (n, ax) in enumerate(FIELDS): v = F[:, i][:, list(ax)]; s = max(np.abs(v).max(), 1e-6); out.append(np.round(v / s * 127)); sc.append(float(s))
    return np.concatenate(out, 1).astype('i1'), sc


def skin_block(z, ring, shade=None, joints=None, cut=WRIST_CUT, at=None):
    """shade: how much light her hair lets through to each point (tools/hair/lisuna.py). joints, cut: the arms' own; at: see thinness"""
    P, I, UV, N, part, ao, W, F, cone = (z[k] for k in ('P', 'I', 'UV', 'N', 'part', 'ao', 'W', 'F', 'cone')); W = W.copy(); J = joints or SA.joints(); top = J['elbow'][1]; joint = J['wrist'][1]; y = P[:, 1]; c = lambda v: np.clip(v, 0, 1)
    # the forearm shares its turn from the elbow to the wrist; its last 4 cm go over to the hand
    wh = np.where(y > joint + .018, .35 * c((joint + .04 - y) / .022), .35 + .3 * c((joint + .018 - y) / .018)); wt = c((top - y) / (top - cut)) * (1 - wh)
    for f, t, h in ((4, 18, 19), (6, 20, 21)): w = W[:, f] + W[:, t] + W[:, h]; W[:, h] = w * wh; W[:, t] = w * wt; W[:, f] = w * (1 - wh - wt)
    # what each point sees of the sky was worked out with the arms hanging against the hips. An arm moves away from there: from the middle of the
    # upper arm down, take that shade off again (its inner side stood black beside a lit hand)
    fr = c((top + .17 - y) / .14) * W[:, [3, 5, 4, 6, 18, 19, 20, 21]].sum(1).clip(0, 1); fr = (fr * fr * (3 - 2 * fr))[:, None]; cone = np.c_[cone[:, :3] * (1 - fr) + N * fr, cone[:, 3:] * (1 - fr) - fr]; ao = ao + (np.maximum(ao, .94) - ao) * fr[:, 0]
    K, thin = curvature(P, I, N), thinness(P, I, N, part, at); n0 = len(P); Is = [I]; hs = np.ones(n0) if shade is None else .06 + .94 * np.sqrt(np.clip(shade, 0, 1))
    for nm, tag in (('teeth', 5), ('tongue', 6)):
        p, f, uv, i = (z['x_%s_%s' % (nm, k)] for k in ('P', 'F', 'UV', 'I')); w = np.zeros((len(p), W.shape[1])); w[:, 2] = 1; Is.append(i + len(P)); d = np.clip((.062 - (p if 'x_%s_at' % nm not in z else z['x_%s_at' % nm])[:, 2]) / .03, 0, 1)
        P, UV, W, F, part = np.concatenate([P, p]), np.concatenate([UV, uv]), np.concatenate([W, w]), np.concatenate([F, f]), np.r_[part, np.full(len(p), tag)]; N = np.concatenate([N, smooth_normals(p, i)]); ao = np.r_[ao, (.04 + .50 * (1 - d) ** 1.3 if nm == 'teeth' else .03 + .26 * (1 - d) ** 1.5) * np.ones(len(p))]; K = np.r_[K, np.full(len(p), 60.)]; hs = np.r_[hs, z['x_%s_lit' % nm] if 'x_%s_lit' % nm in z else np.ones(len(p))]; thin = np.r_[thin, np.zeros(len(p))]; cone = np.concatenate([cone, np.tile([0, -.1, .995, .55] if nm == 'teeth' else [0, .15, .989, .72], (len(p), 1))])   # light only comes in between the lips
    I = np.concatenate(Is); head = part[I[:, 0]] != 1; I = np.concatenate([I[head], I[~head]]); n = len(P); assert n < 65536
    # four bones a point. Less the fifth strongest from all of them first: a bone's pull then always fades to nothing before it is dropped, and
    # two neighbours that drop different ones don't come apart (a step stood in the slope of the shoulders)
    W = np.maximum(W - np.sort(W, 1)[:, -5:-4], 0); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); o = np.where(q > 0, o, 0)
    E, sc = pack_fields(F); r = np.zeros(n, dtype=[('p', '<f4', 3), ('n', 'i1', 3), ('a', 'i1'), ('uv', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4), ('e', 'i1', 12), ('k', 'u1', 4), ('s', 'i1', 4)]); assert r.itemsize == 48; r['s'] = np.round(cone.clip(-1, 1) * [*G, 1] * 127)
    r['p'] = P * G; r['n'] = np.round(N * G / np.linalg.norm(N, axis=1, keepdims=True).clip(1e-9) * 127); r['a'] = np.round(ao.clip(0, 1) * 127); r['uv'] = np.round(np.stack([UV[:, 0], 1 - UV[:, 1]], 1).clip(0, 1) * 65535); r['j'] = o; r['w'] = q; r['e'] = E
    r['k'] = np.stack([(K / 250).clip(0, 1) * 255, thin * 255, hs * 255, part * 20], 1).round()
    return r, I, int(head.sum()) * 3, sc


def eye_block(z, rows=18, cols=28, mid=(0, 1.505, .04), under=0.):
    """the front of each eyeball, and how open every point of it is between her lids at rest. under: what lies just beneath a lid gets this share of the light beside it. Without it such a point is black, and when a frown or a
    glance draws the lid away its row of points shows as small black teeth along the lashes (seen on Halen Reed close up, 29 Dec 2026)"""
    P, I, part = z['P'], z['I'], z['part']; near = (np.abs(P[I].mean(1) - np.array(mid)) < [.075, .035, .05]).all(1); t = BVHTree.FromPolygons(P.tolist(), I[near].tolist()); k = np.arange(40) + .5; ph = np.arccos(1 - k / 40); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); pts, idx = [], []
    for s, (x, y, zz, r) in enumerate(z['eyes']):
        base = len(pts)
        for i in range(rows + 1):
            for j in range(cols):
                a = np.radians(82) * i / rows; b = 2 * np.pi * j / cols; n = np.array([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)]); p = np.array([x, y, zz]) + n * r; u = np.cross(n, [0, 1, 0]); u /= np.linalg.norm(u) + 1e-9; v = np.cross(n, u); R = D[:, :1] * u + D[:, 1:2] * v + D[:, 2:] * n; o = Vector(p + n * 3e-4); m = 0.
                for q in range(40): h = t.ray_cast(o, Vector(R[q]), .03); m += D[q, 2] * (1 if h[0] is None else min(1, h[3] / .03) ** .8)
                pts.append((*p, m / D[:, 2].sum(), s))
                if i < rows: c, d, e, f = base + i * cols + j, base + i * cols + (j + 1) % cols, base + (i + 1) * cols + j, base + (i + 1) * cols + (j + 1) % cols; idx += [(c, e, f), (c, f, d)]
    Q = np.array(pts)
    if under:
        for s in (0, 1): k = np.flatnonzero(Q[:, 4] == s); a = Q[k, 3]; d = np.linalg.norm(Q[k, None, :3] - Q[None, k, :3], axis=2) * 1000; Q[k, 3] = np.maximum(a, under * (a[None] * np.clip((3.4 - d) / 1.6, 0, 1)).max(1))
    r = np.zeros(len(Q), dtype=[('p', '<f4', 3), ('a', 'u1'), ('s', 'u1'), ('_', 'u1', 2)]); r['p'] = Q[:, :3] * G; r['a'] = np.round(Q[:, 3].clip(0, 1) * 255); r['s'] = Q[:, 4]; return r, np.array(idx)


def hair_block(z, brows): return pack_hairs(*hair_list(z, brows))


def hair_list(z, brows, most=520):
    """Every eyelash as its own curved hair, rooted in the lid's edge and closing with it; and the brow's hairs, lying on her skin as the painter
    drew them (so the painted brow under them is the same brow), lifted off it by up to a millimetre."""
    rng = np.random.default_rng(1480); P, I, part, N, F, eyes = (z[k] for k in ('P', 'I', 'part', 'N', 'F', 'eyes')); F = F.reshape(-1, 6, 3); sk = I[part[I[:, 0]] == 0]; t = BVHTree.FromPolygons(P.tolist(), sk.tolist()); hairs = []
    def add(X, D, w, tone, op): hairs.append((X, D, w, tone, op))
    def on_skin(x, y):
        """the skin straight behind (x, y) seen from the front: place, normal, fields"""
        h = t.ray_cast(Vector((x, y, .2)), Vector((0, 0, -1)), .3)
        if h[0] is None: return None
        q = sk[h[2]]; p = np.array(h[0]); T = P[q]; w = np.linalg.lstsq(np.r_[T.T, [[1, 1, 1]]], np.r_[p, 1], rcond=None)[0].clip(0, 1); w /= w.sum(); n = w @ N[q]; return p, n / np.linalg.norm(n), (w[:, None, None] * F[q]).sum(0)
    for x, y, zz, r in eyes:
        # the lids' edges as they are seen: at every step across the eye, where the eyeball stops showing
        C = np.array([x, y, zz]); side = np.sign(x); xs = np.arange(.015, .056, .0004); up_, lo_, ok = [], [], []
        for a in xs:
            ys = np.arange(y - .012, y + .013, .00015); open_ = []
            for b in ys:
                h = t.ray_cast(Vector((side * a, b, .2)), Vector((0, 0, -1)), .3); d2 = r * r - (side * a - x) ** 2 - (b - y) ** 2; open_.append(d2 > 0 and (h[0] is None or h[0][2] < zz + np.sqrt(d2)))
            o = np.where(open_)[0]; ok.append(len(o) > 2); up_.append(ys[o[-1]] if len(o) else np.nan); lo_.append(ys[o[0]] if len(o) else np.nan)
        ok = np.array(ok); xs, up_, lo_ = xs[ok], np.array(up_)[ok], np.array(lo_)[ok]; fit = lambda v: np.polyval(np.polyfit(xs - xs.mean(), v, 5), xs - xs.mean()); up_, lo_ = fit(up_), fit(lo_); print('eye opening', round((xs[-1] - xs[0]) * 1000, 1), 'x', round(np.max(up_ - lo_) * 1000, 1), 'mm')
        for up in (1, 0):
            cnt = 150 if up else 52; t0 = np.sort((np.arange(cnt) + rng.uniform(-.4, .4, cnt)) / cnt * .93 + (.06 if up else .09)); group = np.cumsum(rng.random(cnt) < .42); tips = {}
            for g in np.unique(group): tips[g] = t0[group == g].mean()
            for u_, g in zip(t0, group):
                a = xs[0] + (xs[-1] - xs[0]) * np.clip(u_, 0, 1); hit = on_skin(side * a, np.interp(a, xs, up_ if up else lo_) + (rng.uniform(.00025, .0008) if up else -rng.uniform(.0004, .0009)))
                if hit is None: continue
                root, nn, fd = hit; u = root - C; u /= np.linalg.norm(u); root = root - nn * .0002; k = .6 * u_ + .4 * tips[g]; fan = side * (k - .42) * (.80 if up else .7) + rng.normal(0, .05); fw = np.array([u[0] * .55 + fan, 0, abs(u[2])]); fw /= np.linalg.norm(fw)
                L = (np.interp(u_, [0, .15, .5, .82, 1], [.0042, .0066, .0088, .0100, .0072]) if up else np.interp(u_, [0, .2, .6, .9, 1], [.0016, .0025, .0035, .0041, .0030])) * rng.uniform(.70, 1.12); a0, a1 = (np.radians(rng.normal(-27, 5)), np.radians(rng.normal(36, 9))) if up else (np.radians(rng.normal(-48, 6)), np.radians(rng.normal(-4, 8)))
                s = np.linspace(0, 1, 7); th = a0 + (a1 - a0) * s ** 1.15; d = np.cos(th)[:, None] * fw + np.sin(th)[:, None] * np.array([0, 1, 0]); v = np.concatenate([[np.zeros(3)], np.cumsum((d[1:] + d[:-1]) / 2, 0)]) * L / 6; turn = np.radians(-58 if up else 6); R = np.array([[1, 0, 0], [0, np.cos(turn), np.sin(turn)], [0, -np.sin(turn), np.cos(turn)]]); D = np.repeat(fd[None], 7, 0); D[:, 0] += v @ R.T - v
                add(root + v, D, .056e-3 * (1 - s ** 2 * .85) * (1 if up else .62), rng.uniform(.7, 1.3), 1 - .3 * (1 - s))
    lash = len(hairs)
    for nm in ('right', 'left'):
        cv = brows[nm]; pick = rng.permutation(len(cv))[:most]
        for q in cv[pick]:
            s = np.linspace(0, 1, 6); xy = q[np.round(s * (len(q) - 1)).astype(int)]; X, D = [], []; lift = rng.uniform(.25e-3, 1.0e-3)
            for (x, y), k in zip(xy, s):
                hit = on_skin(x, y)
                if hit is None: break
                p, n, fd = hit; X.append(p + n * (.05e-3 + lift * np.sin(np.pi * k ** .75) + .12e-3 * k)); D.append(fd)
            if len(X) == 6: add(np.array(X), np.array(D), rng.uniform(.030e-3, .046e-3) * (1 - s ** 2 * .85), rng.uniform(.75, 1.35), np.ones(6))
    return hairs, lash


def pack_hairs(hairs, lash):
    V, D, T, sd, wd, al, to, op, idx, n = [], [], [], [], [], [], [], [], [], 0
    for X, d, w, tone, o in hairs:
        m = len(X); g = np.gradient(X, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-12
        for q in (-1, 1): V.append(X); D.append(d); T.append(g); sd.append(np.full(m, q)); wd.append(w); al.append(np.linspace(0, 1, m)); to.append(np.full(m, tone)); op.append(np.broadcast_to(o, m))
        a = n + np.arange(m - 1); idx.append(np.stack([a, a + m, a + 1, a + 1, a + m, a + m + 1], 1).reshape(-1, 3)); n += 2 * m
    V, D, T = map(np.concatenate, (V, D, T)); E, sc = pack_fields(D.reshape(len(V), 18)); r = np.zeros(len(V), dtype=[('p', '<f4', 3), ('t', 'i1', 3), ('s', 'i1'), ('e', 'i1', 12), ('w', 'u1'), ('l', 'u1'), ('c', 'u1'), ('a', 'u1')]); assert r.itemsize == 32
    cat = lambda v, k: np.round(np.concatenate(v) * k).clip(0, 255); r['p'] = V * G; r['t'] = np.round(T * G * 127); r['s'] = np.concatenate(sd) * 127; r['e'] = E; r['w'] = cat(wd, 5e6); r['l'] = cat(al, 255); r['c'] = cat(to, 128); r['a'] = cat(op, 255)
    I = np.concatenate(idx); return r, I, sc, lash * 36, len(hairs)


def wrists(z, pic):
    """the ring each forearm ends in, and the skin's colour round it, so the sculpted hand (055va) carries on from it"""
    P, I, UV, part = (z[k] for k in ('P', 'I', 'UV', 'part')); arm = (z['W'][:, [4, 6, 19, 21]].sum(1) > .5) & (part == 1); im = np.asarray(Image.open(pic).convert('RGB')) / 255.; W = im.shape[0]; J = SA.joints()['wrist']; wr, ring, O = [], [], []
    for s in (1, -1):   # her left first
        q = np.where((np.abs(P[:, 1] - WRIST_CUT) < 1e-4) & (P[:, 0] * s > 0) & arm)[0]; a, b = P[q].min(0), P[q].max(0); c = (a + b) / 2; wr.append(dict(cx=0, cz=0, rx=round(float(b[0] - a[0]) / 2, 5), rz=round(float(b[2] - a[2]) / 2, 5))); O.append([round(float(v), 5) for v in (-c[0], J[1], -c[2])])
        q = np.where((P[:, 1] > WRIST_CUT + .004) & (P[:, 1] < WRIST_CUT + .03) & (P[:, 0] * s > 0) & arm)[0]; dx, dz = -(P[q, 0] - c[0]) * (-s), -(P[q, 2] - c[2]); k = np.floor((np.arctan2(dz, dx) / (2 * np.pi) + 1) % 1 * 12).astype(int); col = im[np.clip(((1 - UV[q, 1]) * W).astype(int), 0, W - 1), np.clip((UV[q, 0] * W).astype(int), 0, W - 1)]
        ring.append([[round(float(v), 3) for v in (np.median(col[k == j], 0) if (k == j).any() else np.median(col, 0))] for j in range(12)])
    return wr, ring, O


ELBOW_Z = .046   # the elbow turns in the middle of the arm. The supplied rig has it at 0, 4.5 cm in front, on the skin of the crook: every bent arm pushed out a pad behind it (24 Dec 2026)


def main(work, pics):
    z = dict(np.load(work, allow_pickle=True)); old = json.load(open(OUT + 'model.json')); J = SA.joints(); O = [list(map(float, o)) for o in old['origins']]; D = dict(old['dims'])
    V, I, nh, sc = skin_block(z, None, np.load(pics + '/shade.npy') if os.path.exists(pics + '/shade.npy') else None); E, EI = eye_block(z); H, HI, hs, nl, count = hair_block(z, np.load(pics + '/brows.npz')); wr, ring, W = wrists(z, pics + '/body.png')
    for s in (0, 1):
        g = [-1, 1][s]; a, e, h = (3, 4, 19) if s == 0 else (5, 6, 21); O[a] = [g * J['shoulder'][0], J['shoulder'][1], -J['shoulder'][2]]; O[e] = [g * J['elbow'][0], J['elbow'][1], ELBOW_Z]; O[h] = [float(v) for v in W[s]]; O[h - 1] = [O[e][k] + (O[h][k] - O[e][k]) * .52 for k in range(3)]
    d3 = lambda a, b: float(np.linalg.norm(np.subtract(O[a], O[b]))); D.update(ua=d3(3, 4), fa=d3(4, 19), shX=abs(O[3][0]), faR=.0428)
    blocks, at = {}, 0; data = b''
    for nm, a in (('skin', V), ('skinI', I.astype('<u2')), ('eye', E), ('eyeI', EI.astype('<u2')), ('hair', H), ('hairI', HI.astype('<u2'))): b = a.tobytes(); b += b'\0' * (-len(b) % 4); blocks[nm] = [at, len(b)]; data += b; at += len(b)
    assert len(H) < 65536; open(OUT + 'lead.bin', 'wb').write(data); P = V['p']; r = lambda v: [round(float(x), 5) for x in v]
    js = dict(version=2, source='tools/leads (README.md there): head fitted to the reference, body Lisuna-rig.glb, arms rebuilt', height=1.6, origins=[r(o) for o in O], dims={k: round(float(v), 5) for k, v in D.items()}, blocks=blocks,
              parts=dict(body=dict(vertices=len(V), indices=int(I.size), head=nh, stride=48, min=r(P.min(0)), max=r(P.max(0))), clothes=old['parts']['clothes'], hair=old['parts']['hair']), eyes=[r(np.r_[e[:3] * G, e[3]]) for e in z['eyes']], eyeIndices=int(EI.size), fine=dict(indices=int(HI.size), lash=nl, hairs=count),
              morph=[round(s, 6) for s in sc], fineMorph=[round(s, 6) for s in hs], hands=dict(cut=WRIST_CUT, joint=round(float(J['wrist'][1]), 4), wr=wr, ring=ring, sk=[round(float(v), 3) for v in np.mean(ring, (0, 1))]), hairColor=old['hairColor'], roughness=old['roughness'])
    json.dump(js, open(OUT + 'lead.json', 'w'), separators=(',', ':')); print('points', len(V), 'triangles', I.size // 3, 'head', nh // 3, 'eye', len(E), 'fine hairs', count, 'points', len(H), 'lead.bin', len(data) // 1024, 'KB'); print('wrists', wr, W, 'ua fa', D['ua'], D['fa'])
    for nm, src, q in (('skin', 'skin.png', 91), ('skin-n', 'skin-n.png', 93), ('base', 'body.png', 90)):
        im = Image.open(pics + '/' + src).convert('RGB'); full = im if im.width == 2048 else im.resize((2048, 2048), Image.LANCZOS)
        for t, i, qq in ((nm, full, q), (nm + '-1k', full.resize((1024, 1024), Image.BOX), q)): i.save(OUT + t + '.jpg', quality=qq, subsampling=0, optimize=True); print(t, os.path.getsize(OUT + t + '.jpg') // 1024, 'KB', end='  ')
    print()


if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
