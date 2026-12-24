"""Lisuna, step 2: her head (tools/leads/lisuna/head-fit.npz, fitted to Jessie's reference) on her own supplied body.

  - the head: the base's skin above the neck cut, subdivided once, with real lids, lashes, teeth and tongue, and six
    expression fields carried from the base's face shapes (blink, jaw, smile, brow up, brow in, pucker)
  - the body: Jessie's supplied sculpt with the arms rebuilt (shape_arms.py), cut at the neck, thinned under the dress
  - the join: both necks are drawn to one ring and closed
  - bones: the game's 56-bone rig, weights by measure at the arm and neck and from her supplied file elsewhere
Writes a working file (npz) that lisuna_skin.py paints and export.py packs.
Run with Blender's Python module (bpy), numpy and scipy:  python tools/leads/lisuna_body.py <work.npz>"""
import sys
from leadkit import *
import shape_arms as SA
SRC = HERE + '/../../game/models/lisuna/Lisuna-rig.glb'
SL, YB, YH, DZ = .36, 1.377, 1.387, -.074          # the neck cut leans: low under the chin, higher at the nape
lev = lambda P, y0: P[:, 1] - (y0 + SL * np.clip(-P[:, 2], -.01, .09))
HEADWIN = (.638, .145, .997, .822)                  # the face's window in the base's texture, given the atlas's left half
def head_uv(u): a, b, c, d = HEADWIN; return np.stack([(u[:, 0] - a) / (c - a) * .5, (u[:, 1] - b) / (d - b)], 1)
STRIP = dict(mouth=(.505, .004, .60, .056), teeth=(.61, .004, .69, .056), tongue=(.70, .004, .76, .056), socket=(.77, .004, .82, .056), lash=(.83, .004, .87, .056))
def strip_uv(u, name): a, b, c, d = STRIP[name]; lo, hi = u.min(0), u.max(0); return np.array([a, b]) + (u - lo) / np.maximum(hi - lo, 1e-6) * [c - a, d - b]
MAP = {'Hips': 0, 'Spine': 11, 'Chest': 1, 'Neck': 14, 'Head': 2, 'Waves': 2, 'ArmL': 3, 'ElbowL': 4, 'HandL': 19, 'ThighL': 7, 'KneeL': 8, 'FootL': 22, 'ToeL': 23, 'ArmR': 5, 'ElbowR': 6, 'HandR': 21, 'ThighR': 9, 'KneeR': 10, 'FootR': 24, 'ToeR': 25}


def expressions(nv, scale):
    """six fields over the base's points, metres; left and right share one field (each side only moves its own points)"""
    def f(*names):
        D = np.zeros((nv, 3))
        for n, w in names: i, d = expression(n); D[i] += d * w * scale
        return D
    return dict(blink=f(('eyeBlinkLeft', 1), ('eyeBlinkRight', 1)), jaw=f(('jawOpen', 1)), smile=f(('mouthSmileLeft', 1), ('mouthSmileRight', 1), ('cheekSquintLeft', .5), ('cheekSquintRight', .5)),
                browUp=f(('browInnerUp', 1), ('browOuterUpLeft', 1), ('browOuterUpRight', 1)), browIn=f(('browDownLeft', 1), ('browDownRight', 1)), pucker=f(('mouthPucker', .8), ('mouthFunnel', .3)))


def body_source():
    """her supplied body with the arms rebuilt: bind-pose points, T-pose points, triangles, rig weights (n,26)"""
    g, raw = read_glb(SRC); pr = g['meshes'][0]['primitives'][0]; at = pr['attributes']
    P = accessor(g, raw, at['POSITION']); I = accessor(g, raw, pr['indices']).reshape(-1, 3); k = 1.6 / P[:, 1].max(); P = P * k
    T, Q, share = SA.arms_down(P, I); jo = accessor(g, raw, at['JOINTS_0']); w = accessor(g, raw, at['WEIGHTS_0']); names = [g['nodes'][j]['name'] for j in g['skins'][0]['joints']]
    W = np.zeros((len(P), 26)); rid = np.array([MAP[n] for n in names])
    for q in range(4): np.add.at(W, (np.arange(len(P)), rid[jo[:, q]]), w[:, q])
    W /= W.sum(1, keepdims=True); return Q, T, I, arm_weights(T, share, W)


def arm_weights(T, share, W):
    """the shoulder shares its turn between chest, collarbone and arm; the elbow bends over 7 cm; the hand starts at the wrist"""
    W = W.copy(); arms = W[:, [3, 4, 19, 5, 6, 21]].sum(1); W[:, 1] += arms; W[:, [3, 4, 19, 5, 6, 21]] = 0
    ax, y = np.abs(T[:, 0]), T[:, 1]; L = T[:, 0] > 0; t = SA.arm_t(T[:, 0])
    clav = smoothstep(.045, .135, ax) * smoothstep(1.185, 1.265, y) * (1 - share) * .85 * (1 - smoothstep(1.37, 1.40, y)); W *= (1 - share)[:, None] * (1 - clav / np.maximum(1 - share, 1e-6))[:, None]
    fore = smoothstep(.86, 1.14, t) * share; hand = smoothstep(1.93, 2.05, t) * share; up = share - fore; fore = fore - hand
    for left, c, a, e, h in ((True, 16, 3, 4, 19), (False, 17, 5, 6, 21)):
        m = L == left; W[m, c] += clav[m]; W[m, a] += up[m]; W[m, e] += fore[m]; W[m, h] += hand[m]
    return W / W.sum(1, keepdims=True)


def neck_weights(P, W):
    """chest, two neck bones and the head up a slanted neck; everything above the jaw line is the skull's"""
    s = lev(P, 1.399); head = smoothstep(-.020, .016, s); head = np.maximum(head, smoothstep(.030, .046, P[:, 2]) * smoothstep(1.372, 1.386, P[:, 1])); up = smoothstep(-.058, -.024, s) * (1 - head); low = smoothstep(-.100, -.062, s) * (1 - head - up) * (np.hypot(P[:, 0], P[:, 2] + .04) < .085)
    N = np.zeros_like(W); N[:, 2] = head; N[:, 14] = up; N[:, 13] = low; rest = (1 - head - up - low)[:, None]; B = W.copy(); B[:, 1] += B[:, [2, 13, 14]].sum(1); B[:, [2, 13, 14]] = 0
    return N + B / np.maximum(B.sum(1, keepdims=True), 1e-9) * rest


def thin(P, I, keep, ratio):
    """fewer triangles where the dress covers her (Blender's collapse decimation, weighted), the open neck edge kept"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('b'); me.from_pydata(P.tolist(), [], I.tolist()); me.update(); ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    g = ob.vertex_groups.new(name='k')
    for i, v in enumerate(np.round(keep, 2)): g.add([i], float(v), 'REPLACE')
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = ratio; m.vertex_group = 'k'; m.invert_vertex_group = True; m.vertex_group_factor = 1; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=np.radians(72), island_margin=.004, area_weight=.5); bpy.ops.object.mode_set(mode='OBJECT'); me.calc_loop_triangles(); uv = np.zeros(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); T = np.array([t.vertices for t in me.loop_triangles]); L = np.array([t.loops for t in me.loop_triangles]); key = np.unique(np.round(uv * 1e6).astype(np.int64), axis=0, return_inverse=True)[1].ravel()
    _, f = np.unique(key, return_index=True); return co.reshape(-1, 3), T, uv[f], key[L]


def ambient(P, I, N, ask, reach=.11, n=48):
    """how open each point is to the air: rays over its hemisphere against the mesh"""
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    t = BVHTree.FromPolygons(P.tolist(), I.tolist()); k = np.arange(n) + .5; ph = np.arccos(1 - k / n); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); out = np.ones(len(P))
    for i in ask:
        nn = N[i]; a = np.cross(nn, [0, 1, 0] if abs(nn[1]) < .9 else [1, 0, 0]); a /= np.linalg.norm(a) + 1e-9; b = np.cross(nn, a); R = D[:, :1] * a + D[:, 1:2] * b + D[:, 2:] * nn; o = Vector(P[i] + nn * .0012); s = w = 0.
        for j in range(n):
            c = D[j, 2]; w += c; hit = t.ray_cast(o, Vector(R[j]), reach); s += c * (1 if hit[0] is None else min(1, hit[3] / reach) ** .7)
        out[i] = s / w
    return out


def main(out):
    b = Base(); z = np.load(HERE + '/lisuna/head-fit.npz'); V = z['V'].astype(float) + [0, 0, DZ]; SC = float(z['scale'])
    root, face = face_islands(b); Q, QT = b.quads('body'); y = V[Q][:, :, 1]; c = V[Q].mean(1); sock = [r for r in np.unique(root) if (root == r).sum() == 293]; mouth = [r for r in np.unique(root) if (root == r).sum() == 398]
    X = expressions(len(b.V), SC); names = list(X); F = np.concatenate([X[n] for n in names], 1)
    # face, ears and front of the neck in full detail; the scalp under the hair stays as it is
    above = y.max(1) > 1.352; on = (root == face) | np.isin(root, sock + mouth) | (above & ~np.isin(root, sock + mouth)); k = above & on; Q, QT, root, c = Q[k], QT[k], root[k], c[k]
    sel = (root == face) & ((c[:, 2] > -.075) & (c[:, 1] < 1.562) | (np.abs(c[:, 0]) > .066) | (c[:, 1] < 1.43)); A, T, AT, TT, src = subdivide(len(b.V), Q, QT, len(b.VT), sel); P = A @ V; F = A @ F; VT = AT @ b.VT; r = root[src]
    keep = ~np.isin(r, sock) | True; pi, ti, I = corner_split(T[keep], TT[keep]); r = r[keep]; P, F, uv = P[pi], F[pi], VT[ti]; UV = head_uv(uv); part = np.zeros(len(P)); 
    for ids, nm, tag in ((sock, 'socket', 2), (mouth, 'mouth', 3)): v = np.unique(I[np.isin(r, ids)]); UV[v] = strip_uv(uv[v], nm); part[v] = tag
    hP, hI, (hF, hUV, hpart), rh, _ = clip(P, I, np.where(part > 1, 1., lev(P, YH)), (F, UV, part[:, None])); hpart = np.round(hpart[:, 0])
    # the body
    BQ, BT, BI, BW = body_source(); bP, bI, (bT, bW), rb, _ = clip(BQ, BI, -lev(BQ, YB), (BT, BW)); ax = np.abs(bT[:, 0]); keep = np.maximum(np.maximum(smoothstep(.12, .16, ax) * (bT[:, 1] > 1.18), smoothstep(1.17, 1.22, bT[:, 1])), 1 - smoothstep(.46, .52, bP[:, 1])); keep[rb] = 1
    nP, nT, nuv, nTT = thin(bP, bI, .25 + .75 * keep, .52); near = nearest(nP, bP, 4); w = 1 / (near[1] ** 2 + 1e-9); w /= w.sum(1, keepdims=True); W = (bW[near[0]] * w[..., None]).sum(1); print('body triangles', len(bI), '->', len(nT))
    e = np.sort(nT[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), axis=1); E, cn = np.unique(e, axis=0, return_counts=True); rim = np.unique(E[cn == 1]); rim = rim[nP[rim, 1] > 1.3]; print('neck rim points', len(rb), len(rim))
    cen = np.array([0., -.040]); rb2, ab = ring_order(nP, rim, cen); 
    fh, ih = weld(hP[rh]); rhu, ah = ring_order(hP, rh[fh], cen); rad = lambda P, q: np.hypot(P[q, 0] - cen[0], P[q, 2] - cen[1]); per = lambda a, v: (np.r_[a - 2 * np.pi, a, a + 2 * np.pi], np.tile(v, 3)); xb, xh = per(ab, rad(nP, rb2)), per(ah, rad(hP, rhu))
    a = np.arctan2(hP[:, 0] - cen[0], hP[:, 2] - cen[1]); lh = lev(hP, YH); front = smoothstep(-.02, .02, hP[:, 2]); w = (1 - smoothstep(0, .045, lh)) * (1 - front * smoothstep(.003, .012, lh)) * (hpart < 1); k = 1 + (np.interp(a, *xb) / np.interp(a, *xh) - 1) * w; hP[:, 0] = cen[0] + (hP[:, 0] - cen[0]) * k; hP[:, 2] = cen[1] + (hP[:, 2] - cen[1]) * k
    # one mesh: head, body, the strip between. The strip takes the head's side of the texture
    pi, ti, I2 = corner_split(nT, nTT); buv = nuv[ti] * [.5 - .012, 1 - .066] + [.506, .062]; n0 = len(hP); P = np.concatenate([hP, nP[pi]]); first = np.full(len(nP), -1); first[pi[::-1]] = n0 + np.arange(len(pi))[::-1]
    lo = first[rb2]; strip = zipper(P, lo, ab, rhu, ah); fn = np.cross(P[strip[:, 1]] - P[strip[:, 0]], P[strip[:, 2]] - P[strip[:, 0]]); out_ = ((P[strip].mean(1) - [cen[0], 0, cen[1]]) * fn * [1, 0, 1]).sum(1); strip = strip if (out_ > 0).mean() > .5 else strip[:, ::-1]
    # body rim points used by the strip are repeated with the head ring's texture position just above them
    dup = np.unique(strip[strip >= n0]); j = nearest(P[dup], hP[rhu], 1)[0][:, 0]; P = np.concatenate([P, P[dup]]); re = {v: len(P) - len(dup) + i for i, v in enumerate(dup)}; strip = np.array([[re.get(v, v) for v in t] for t in strip])
    UV = np.concatenate([hUV, buv, hUV[rhu][j]]); FF = np.concatenate([hF, np.zeros((len(pi) + len(dup), F.shape[1]))]); part = np.concatenate([hpart, np.ones(len(pi)), np.zeros(len(dup))]); dupw = np.array([np.where(first == v)[0][0] for v in dup]); WW = np.concatenate([np.zeros((n0, 26)), W[pi], W[dupw]]); I = np.concatenate([hI, I2 + n0, strip])
    f, inv = weld(P); sm = Smoother(len(f), inv[I]); near = 1 - smoothstep(.006, .032, np.abs(lev(P[f], (YB + YH) / 2))); near[(lev(P[f], YH) > 0) & (P[f][:, 2] > -.01)] *= .3; near[part[f] > 1] = 0; P = sm.run(P[f], near, 10, .5)[inv]
    WW = neck_weights(P, WW); N = smooth_normals(P, I)
    # lashes, teeth, tongue: the base's own pieces (its points past the skin), posed with the head
    extra = []
    for nm, groups, uvn, tag in (('lash', ['helper-l-eyelashes-1', 'helper-r-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-2'], 'lash', 4), ('teeth', ['helper-upper-teeth', 'helper-lower-teeth'], 'teeth', 5), ('tongue', ['helper-tongue'], 'tongue', 6)):
        q, qt = b.quads(*groups); pp, tt, ii = corner_split(tri(q), tri(qt)); extra.append((nm, V[pp], np.concatenate([X[n] for n in names], 1)[pp], strip_uv(b.VT[tt], uvn), ii, tag, b.VT[tt]))
    eyes = {}
    for s, g in (('L', 'helper-l-eye'), ('R', 'helper-r-eye')): q, _ = b.quads(g); v = np.unique(q); c = V[v].mean(0); eyes[s] = np.r_[c, np.linalg.norm(V[v] - c, axis=1).mean()]
    print('eyes', {k: v.round(4).tolist() for k, v in eyes.items()})
    ask = np.where((part == 0) | ((part == 1) & (P[:, 1] > 1.12)))[0]; ff, inv = weld(P); m = np.isin(np.arange(len(P)), ask); reps = np.array([i for i in ff if m[i]]); ao = ambient(P, I, N, reps)[ff[inv]]; ao = Smoother(len(P), I).run(ao[:, None], np.ones(len(P)), 1, .4)[:, 0]
    np.savez_compressed(out, P=P, N=N, I=I, UV=UV, W=WW, F=FF, part=part, ao=ao, names=np.array(names), eyes=np.stack([eyes['L'], eyes['R']]), V=V, **{f'x_{e[0]}_{k}': v for e in extra for k, v in zip(('P', 'F', 'UV', 'I', 'tag', 'T'), e[1:])})
    print('points', len(P), 'triangles', len(I), 'head', len(hI), 'ao', ao[ask].min().round(2), ao[ask].mean().round(2), 'height', P[:, 1].max().round(4), P[:, 1].min().round(4))


if __name__ == '__main__': main(sys.argv[1])
