"""One mesh for everyone: Lisuna's finished head, a neck and a body, each point known as a mix of a person's own points.

Why: Jessie, 24 Dec 2026: "the characters in the mission should look just as good as the main character. Everybody should be a
main character in their own way." The work that went into Lisuna's head (lids that close over the eyeball, lips that meet, a
picture with the room where the face needs it, the way each expression moves) is carried to other people, each on their own
bones, so nobody wears her face.

  head   the triangles of tools/leads/lisuna_body.py's head. A point is a mix of the base head's points (rows), plus what was
         done to it by hand on Lisuna (lids, lips), turned and sized to the new face
  neck   the base's own skin from her neck cut down to where the game's head mesh ends
  body   the game's body mesh (4,524 points, MakeHuman's, arms down) split once where skin shows, with the public-domain base's
         bone weights brought over (tools/leads/base/weights.json.gz) and laid out flat once for everyone
Reads the working file of lisuna_body.py and mesh.json of tools/people/dump.cjs; writes template.npz.
  python tools/people/template.py <lisuna.npz> <mesh.json> <template.npz> [bare]     (numpy, scipy, and bpy for the flat layout; bare: for
  people who wear nothing over chest and back)"""
import base64, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'leads'))
from leadkit import *
from lisuna_body import lev, YH, neck_weights
b64 = lambda s, t: np.frombuffer(base64.b64decode(s), t)
G = np.array([-1., 1., -1.])


def load(z, k='rows'): d, i, p, sh = z[k]; return sp.csr_matrix((d.astype(float), i.astype(int), p.astype(int)), shape=tuple(int(q) for q in sh))
def pack(R): R = R.tocsr(); return np.array([R.data, R.indices, R.indptr, np.array(R.shape)], dtype=object)


def loop(n, T, sel):
    """Loop subdivision, once, of the triangles in sel; a triangle beside a split edge is cut to match. Returns the point rule, triangles, source"""
    E, inv = np.unique(np.sort(T[:, [[0, 1], [1, 2], [2, 0]]], axis=2).reshape(-1, 2), axis=0, return_inverse=True); inv = inv.reshape(-1, 3); cnt = np.bincount(inv.ravel(), minlength=len(E)); split = np.zeros(len(E), bool); split[inv[sel].ravel()] = True
    ei = np.full(len(E), -1); ei[split] = n + np.arange(split.sum()); r, c, w = [], [], []
    def add(R, C, W): C = np.asarray(C).ravel(); r.append(np.asarray(R).ravel()); c.append(C); w.append(np.broadcast_to(W, C.shape).astype(float))
    opp = np.full((len(E), 2), -1)
    for k in range(3):
        for t in range(len(T)): e = inv[t, k]; opp[e, 0 if opp[e, 0] < 0 else 1] = T[t, (k + 2) % 3]
    full = split & (cnt == 2); j = np.where(full)[0]; add(np.repeat(ei[j], 2), E[j], .375); add(np.repeat(ei[j], 2), opp[j], .125); j = np.where(split & ~full)[0]; add(np.repeat(ei[j], 2), E[j], .5)
    fc = np.bincount(T.ravel(), minlength=n); fs = np.bincount(T[sel].ravel(), minlength=n); bd = np.zeros(n, bool); bd[E[cnt != 2].ravel()] = True; inner = (fc > 0) & (fc == fs) & ~bd; o = np.where(~inner)[0]; add(o, o, 1.)
    deg = np.bincount(E.ravel(), minlength=n); be = np.where(deg > 0, (5 / 8 - (3 / 8 + np.cos(2 * np.pi / np.maximum(deg, 1)) / 4) ** 2) / np.maximum(deg, 1), 0); o = np.where(inner)[0]; add(o, o, 1 - deg[o] * be[o])
    for x, y in ((0, 1), (1, 0)): j = np.where(inner[E[:, x]])[0]; add(E[j, x], E[j, y], be[E[j, x]])
    A = sp.coo_matrix((np.concatenate(w), (np.concatenate(r), np.concatenate(c))), shape=(n + split.sum(), n)).tocsr(); out, src = [], []
    for t in range(len(T)):
        a, m = T[t], ei[inv[t]]
        if (m >= 0).all(): out += [(a[0], m[0], m[2]), (m[0], a[1], m[1]), (m[2], m[1], a[2]), (m[0], m[1], m[2])]; src += [t] * 4; continue
        ring = [v for k in range(3) for v in ((a[k], m[k]) if m[k] >= 0 else (a[k],))]; st = next((i for i, v in enumerate(ring) if v >= n), 0); ring = ring[st:] + ring[:st]
        for k in range(1, len(ring) - 1): out.append((ring[0], ring[k], ring[k + 1])); src.append(t)
    return A, np.array(out), np.array(src)


# the game's bones by the base's bone names, for her left (the game's 3, 4, 19 ...; her left is +x here)
def bone_map():
    m = {'root': 0, 'pelvis': 0, 'spine05': 0, 'spine04': 11, 'spine03': 12, 'spine02': 1, 'spine01': 1, 'neck01': 13, 'neck02': 14, 'neck03': 14, 'head': 2, 'jaw': 2, 'breast': 1}
    for s, arm, fore, clav, twist, hand, th, sh, ft, toe, f0 in (('L', 3, 4, 16, 18, 19, 7, 8, 22, 23, 26), ('R', 5, 6, 17, 20, 21, 9, 10, 24, 25, 41)):
        m.update({'clavicle.' + s: clav, 'shoulder01.' + s: arm, 'upperarm01.' + s: arm, 'upperarm02.' + s: arm, 'lowerarm01.' + s: fore, 'lowerarm02.' + s: twist, 'wrist.' + s: hand, 'upperleg01.' + s: th, 'upperleg02.' + s: th, 'lowerleg01.' + s: sh, 'lowerleg02.' + s: sh, 'foot.' + s: ft})
        for k in range(1, 5): m['metacarpal%d.%s' % (k, s)] = hand
        for f in range(1, 6):
            for k in range(1, 4): m['finger%d-%d.%s' % (f, k, s)] = f0 + (f - 1) * 3 + k - 1; m['toe%d-%d.%s' % (f, k, s)] = toe
    return m


def base_weights(b):
    w = json.load(gzip.open(BASE + 'weights.json.gz'))['weights']; m = bone_map(); W = np.zeros((len(b.V), 56))
    for n, v in w.items():
        k = m.get(n, m.get(n.split('.')[0])); k = 2 if k is None else k; v = np.array(v, float).reshape(-1, 2); W[v[:, 0].astype(int), k] += v[:, 1]
    return W / np.maximum(W.sum(1, keepdims=True), 1e-9)


def arms_down(b, W, J):
    """the base (arms out) brought to the pose of the game's body mesh, whose joints are J: enough to match its skin to the base's"""
    V = b.V.copy(); jo = lambda g: V[np.unique(b.quads('joint-' + g)[0])].mean(0); X = V.copy(); out = np.zeros_like(V); tot = np.zeros(len(V)); T = {}
    for s, q in (('l', 'L'), ('r', 'R')):
        for a, c, ja, jc, ids in (('shoulder', 'elbow', 'sh', 'el', (3,) if q == 'L' else (5,)), ('elbow', 'hand', 'el', 'wr', (4, 18) if q == 'L' else (6, 20)), ('upper-leg', 'knee', 'hp', 'kn', (7,) if q == 'L' else (9,)), ('knee', 'ankle', 'kn', 'an', (8,) if q == 'L' else (10,))):
            p0, p1, q0, q1 = jo(s + '-' + a), jo(s + '-' + c), np.array(J[ja + q]), np.array(J[jc + q]); u, v = (p1 - p0) / np.linalg.norm(p1 - p0), (q1 - q0) / np.linalg.norm(q1 - q0); ax = np.cross(u, v); co = u @ v; K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); R = np.eye(3) + K + K @ K / (1 + co)
            for i in ids: T[i] = (R, p0, q0)
        h = (19, 21)[q == 'R']; f0 = (26, 41)[q == 'R']
        for i in [h, *range(f0, f0 + 15)]: R = T[(4, 6)[q == 'R']][0]; T[i] = (R, jo(s + '-hand'), np.array(J['wr' + q]))
        for i in ((22, 23), (24, 25))[q == 'R']: T[i] = (np.eye(3), jo(s + '-ankle'), np.array(J['an' + q]))
    for i in range(56):
        w = W[:, i:i + 1]; R, a, c = T.get(i, (np.eye(3), np.zeros(3), np.zeros(3))); out += w * ((V - a) @ R.T + c)
    return out


def shoulders(W, P, J):
    """between neck and shoulder the skin hangs from the collar bone, not from the arm: with the base's own weights the neck is pulled into a corner
    whenever an arm moves"""
    S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); W = W.copy(); sx = (abs(J['shL'][0]) + abs(J['shR'][0])) / 2; keep = S(.52, 1.02, np.abs(P[:, 0]) / sx)
    for arm, clav in ((3, 16), (5, 17)): off = W[:, arm] * (1 - keep); W[:, arm] -= off; W[:, clav] += .7 * off; W[:, 1] += .3 * off
    return W


def flat(P, T, area, grow=None):
    """the body laid out on its own square picture: what shows (arms, shins, feet, neck, chest) large, the rest small"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('b'); me.from_pydata(P.tolist(), [], T.tolist()); me.update(); ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True); me.uv_layers.new(name='u')
    bpy.context.tool_settings.mesh_select_mode = (False, False, True); uv = np.zeros((len(me.loops), 2))
    for want, y0, h in area:
        me.vertices.foreach_set('select', np.zeros(len(me.vertices), bool)); me.edges.foreach_set('select', np.zeros(len(me.edges), bool)); me.polygons.foreach_set('select', want); me.update(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project(angle_limit=np.radians(66), island_margin=.004, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
        q = np.zeros(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', q); own = np.repeat(want, 3); uv[own] = (q.reshape(-1, 2) * [1, h] + [0, y0])[own]
    key = np.unique(np.round(uv * 1e6).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); _, f = np.unique(key, return_index=True); return uv[f], key.reshape(-1, 3)


def main(work, mesh, out, bare=''):
    z = np.load(work, allow_pickle=True); M = json.load(open(mesh)); b = Base(); R = load(z); own = np.asarray(R.sum(1)).ravel() > .5; I = z['I']; k = own[I].all(1) & (z['part'][I] != 1).all(1); used = np.unique(I[k]); re = np.full(len(own), -1); re[used] = np.arange(len(used)); hI = re[I[k]]; hR = R[used]
    pos = b64(M['pos'], '<f4').reshape(-1, 3).astype(float); q = nearest(pos, b.V, 1, .1); base_of = q[0][:, 0]; assert q[1].max() < 1e-4; skin = np.unique(b64(M['idx'], '<u2')[M['R']['skin'][0]:sum(M['R']['skin'])]); inM = np.zeros(len(b.V), bool); inM[base_of[skin]] = True
    # the neck: every skin quad the game's head has, split as Lisuna's was, cut where her head's picture ends
    V = z['V']; Q, QT = b.quads('body'); root, face = face_islands(b); on = inM[Q].all(1); Q, QT, root = Q[on], QT[on], root[on]; c = V[Q].mean(1); sel = (root == face) & ((c[:, 2] > -.075) & (c[:, 1] < 1.562) | (np.abs(c[:, 0]) > .066) | (c[:, 1] < 1.43)); inside = np.isin(root, [r for r in np.unique(root) if (root == r).sum() in (293, 398)]); sel |= (root != face) & ~inside; A, T, _, _, src = subdivide(len(b.V), Q, QT, len(b.VT), sel); T = T[~inside[src]]; P = A @ V
    made = []; nP, nI, _, ring, kept = clip(P, T, -lev(P, YH) + 1e-9, (), made); i, j, t = np.array(made).T; i, j = i.astype(int), j.astype(int); nR = sp.vstack([A, sp.diags(1 - t) @ A[i] + sp.diags(t) @ A[j]]).tocsr()[kept]
    U = hR @ V; e = np.sort(hI[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), axis=1); f, inv = weld(U); e = np.sort(inv[e], axis=1); E, cn = np.unique(e, axis=0, return_counts=True); rim = f[np.unique(E[cn == 1])]; rim = rim[(np.abs(lev(U[rim], YH)) < .004) & (z['part'][used][rim] == 0)]; d = nearest(nP[ring], U[rim], 1)[1][:, 0]; print('neck ring', len(ring), 'head ring', len(rim), 'apart at most (mm)', (d.max() * 1000).round(3))
    snap = rim[nearest(nP[ring], U[rim], 1)[0][:, 0]]; nR = nR.tolil(); 
    for a, h in zip(ring, snap): nR[a] = hR[h]
    nR = nR.tocsr()
    # the body: the game's mesh, its hands off below the wrist (the sculpted ones of 055va take their place), split where it shows
    B = M['body']; n = B['n']; bp = b64(B['pos'], '<f4').reshape(-1, 3).astype(float); bi = b64(B['idx'], '<u2').astype(int)[:B['R']['b0'][1]].reshape(-1, 3); bI0 = bi; gc, lt, hv = b64(B['gc'], 'u1'), b64(B['lt'], '<i2') / 1e4, b64(B['hv'], '<i2'); wy = min(B['J']['wrL'][1], B['J']['wrR'][1]); bi = bi[~((gc[bi] == 6).all(1) & (bp[bi][:, :, 1].max(1) < wy - .25))]; fine = np.isin(gc, (0, 2)) & (bp[:, 1] > 4.6) | np.isin(gc, (4, 5, 6, 8)); BA, BT, bs = loop(n, bi, fine[bi].all(1))
    Wb = base_weights(b); down = arms_down(b, Wb, B['J']); body = np.unique(b.quads('body')[0])
    from scipy.spatial import cKDTree
    Nd, Nb = normals(down, tri(b.quads('body')[0])), normals(bp, bi); s = np.sign(((bp - [0, 0, .1]) * Nb)[:, [0, 2]].sum(1).mean()) * np.sign(((down[body] - [0, 0, .1]) * Nd[body])[:, [0, 2]].sum(1).mean()); d, w4 = cKDTree(np.c_[down[body], Nd[body] * .5]).query(np.c_[bp, Nb * .5 * s], k=4); k4 = 1 / (d ** 2 + 1e-4); k4 /= k4.sum(1, keepdims=True); W = (Wb[body[w4]] * k4[..., None]).sum(1); print('body to base (dm)', np.percentile(d[:, 0], [50, 95, 100]).round(3))
    W = shoulders(W, bp, B['J']); sm = Smoother(n, bi); W = sm.run(W, np.ones(n), 6, .5); W /= W.sum(1, keepdims=True)
    P0 = BA @ bp; shown = (P0[BT][:, :, 1].mean(1) > 4.75) & np.isin(gc, (0, 2, 4))[np.minimum(bi[bs], n - 1)].any(1) | np.isin(gc, (4, 5, 6, 8, 9))[bi[bs]].all(1)
    if bare: hp, sh = B['J']['hpL'][1], B['J']['shL'][1]; shown |= P0[BT][:, :, 1].mean(1) > hp + .16 * (sh - hp)      # men go bare to the waist: chest, belly and back as large as the arms
    buv, bTT = flat(np.concatenate([P0, (nR @ b.V)]), np.concatenate([BT, nI + len(P0)]), [(np.r_[shown, np.ones(len(nI), bool)], 0, .8), (np.r_[~shown, np.zeros(len(nI), bool)], .8, .2)] if not bare else [(np.r_[shown, np.ones(len(nI), bool)], 0, .9), (np.r_[~shown, np.zeros(len(nI), bool)], .9, .1)])
    J = np.concatenate([BT, nI + len(P0)]); pi, ti, BI = corner_split(J, bTT)
    print('head', len(used), len(hI), 'neck', len(nP), len(nI), 'body', len(P0), len(BT), 'as laid out', len(pi))
    W0 = z['W'][used]; Wn = neck_weights(nR @ V, np.eye(26)[np.ones(nR.shape[0], int)])
    np.savez_compressed(out, hR=pack(hR), hI=hI, hUV=z['UV'][used], hpart=z['part'][used], hP=z['P'][used], hF=z['F'][used], hW=W0, hao=z['ao'][used], hcone=z['cone'][used], V=V, base_of=base_of, eyes=z['eyes'], nR=pack(nR), nW=Wn, BA=pack(BA), bW=W, gc=gc, lt=lt, hv=hv, bpos=bp, pi=pi, buv=buv[ti], BI=BI, bI0=bI0, nb=len(P0), names=z['names'],
                        **{k: z[k] for k in z.files if k.startswith('x_')})


if __name__ == '__main__': main(*sys.argv[1:5])
