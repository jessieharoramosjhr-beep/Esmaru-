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
from skinmap import lay_out, patch, PATCH, SIZE
SRC = HERE + '/../../game/models/lisuna/Lisuna-rig.glb'
SL, YB, YH, DZ = .36, 1.377, 1.387, -.074          # the neck cut leans: low under the chin, higher at the nape
SHOWN = .68                                          # share of the body's picture for arms, shoulders, shins and feet
WRIST_CUT = .7957                                   # just above the wrist joint, bind pose
lev = lambda P, y0: P[:, 1] - (y0 + SL * np.clip(-P[:, 2], -.01, .09))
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
    W /= W.sum(1, keepdims=True); W = arm_weights(T, share, W)
    # the supplied sculpt is lumpy under the dress (thighs, knees, waist): eased, the feet and the shoulders left alone
    ease = smoothstep(.13, .20, Q[:, 1]) * (1 - smoothstep(1.06, 1.12, Q[:, 1])) * (1 - share); f, inv = weld(Q); Q = Smoother(len(f), inv[I]).run(Q[f], ease[f], 26, .5, -.52)[inv]
    return Q, T, I, W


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


def thin(P, I, keep, ratio, seen):
    """fewer triangles where the dress covers her (Blender's collapse decimation, weighted), the open neck edge kept"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('b'); me.from_pydata(P.tolist(), [], I.tolist()); me.update(); ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    g = ob.vertex_groups.new(name='k')
    for i, v in enumerate(np.round(keep, 2)): g.add([i], float(v), 'REPLACE')
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = ratio; m.vertex_group = 'k'; m.invert_vertex_group = True; m.vertex_group_factor = .5; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); near = nearest(co.reshape(-1, 3), P, 1)[0][:, 0]; vis = np.array([seen[near[list(p.vertices)]].mean() > .5 for p in me.polygons]); me.uv_layers.new(name='u'); uv = np.zeros((len(me.loops), 2)); own = np.repeat(vis, [p.loop_total for p in me.polygons])
    # laid out twice: what shows with a dress on gets the lower SHOWN of the picture, what the dress covers the rest
    for want, y0, h in ((True, 0, SHOWN), (False, SHOWN, 1 - SHOWN)):
        bpy.context.tool_settings.mesh_select_mode = (False, False, True); me.vertices.foreach_set('select', np.zeros(len(me.vertices), bool)); me.edges.foreach_set('select', np.zeros(len(me.edges), bool)); me.polygons.foreach_set('select', vis == want); me.update(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project(angle_limit=np.radians(66), island_margin=.004, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
        q = np.zeros(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', q); uv[own == want] = (q.reshape(-1, 2) * [1, h] + [0, y0])[own == want]
    me.calc_loop_triangles()
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); T = np.array([t.vertices for t in me.loop_triangles]); L = np.array([t.loops for t in me.loop_triangles]); key = np.unique(np.round(uv * 1e6).astype(np.int64), axis=0, return_inverse=True)[1].ravel()
    _, f = np.unique(key, return_index=True); return co.reshape(-1, 3), T, uv[f], key[L]


def ambient(P, I, N, ask, far, reach=.11, n=64, thin=0.):
    """how open each point is to the air (rays over its hemisphere against the mesh; what is near counts most), and the part of the sky
    it sees, as a cone: the middle direction and the cosine of its half angle. The game tests the light against the cone, so her nose,
    brows, chin and head shade the rest of her from any side (after Oat and Sander's ambient aperture lighting). far: how far each
    point looks for that. thin: a ray that comes out through the back of a surface this near started under a paper-thin fold
    (the corner of closed lips, the foot of the nose) and goes on from there, or such points stand in black triangles"""
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    t = BVHTree.FromPolygons(P.tolist(), I.tolist()); k = np.arange(n) + .5; ph = np.arccos(1 - k / n); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); out = np.ones(len(P)); cone = np.concatenate([N, np.zeros((len(P), 1))], 1)
    for i in ask:
        nn = N[i]; a = np.cross(nn, [0, 1, 0] if abs(nn[1]) < .9 else [1, 0, 0]); a /= np.linalg.norm(a) + 1e-9; b = np.cross(nn, a); R = D[:, :1] * a + D[:, 1:2] * b + D[:, 2:] * nn; o = Vector(P[i] + nn * .0012); s = w = 0.; see = []
        for j in range(n):
            c = D[j, 2]; w += c; hit = t.ray_cast(o, Vector(R[j]), far[i])
            for _ in range(4 if thin else 0):
                if hit[0] is None or (hit[0] - o).length > thin or hit[1].dot(Vector(R[j])) <= 0: break
                hit = t.ray_cast(hit[0] + Vector(R[j]) * 1e-5, Vector(R[j]), far[i])
            if hit[0] is None: s += c; see.append(j)
            else: s += c * min(1, hit[3] / reach) ** .7
        out[i] = s / w; b = R[see].sum(0) if see else nn; cone[i] = np.r_[b / (np.linalg.norm(b) + 1e-9), 1 - len(see) / n]
    return out, cone


def close_lips(P, I, jaw, over=.0005):
    """The fitted lips stand about a millimetre apart, so her teeth show at rest. Bring them together along the whole mouth:
    look at the mouth from the front, measure the opening at every step across it, move the lower lip up by most of it and
    the upper down by the rest (fading out over each lip's own height), and look again. jaw: how far each point drops when
    the jaw opens, which tells the lower lip from the upper."""
    X0, X1, Y0, Y1, PX = -.032, .032, 1.424, 1.456, 8000; W, H = int((X1 - X0) * PX), int((Y1 - Y0) * PX); P = P.copy()
    box = (np.abs(P[I][:, :, 0]).max(1) < .045) & (P[I][:, :, 1].min(1) < 1.47) & (P[I][:, :, 1].max(1) > 1.41) & (P[I][:, :, 2].max(1) > .03); T = I[box]
    region = (np.abs(P[:, 0]) < .034) & (P[:, 1] > 1.408) & (P[:, 1] < 1.470) & (P[:, 2] > .03); low = jaw > .45 * jaw[region].max(); x = X0 + (np.arange(W) + .5) / PX; y = Y1 - (np.arange(H) + .5) / PX
    for k in range(6):
        t = T[np.argsort(P[T][:, :, 2].mean(1))]; z, m = raster(np.stack([(P[:, 0] - X0) / (X1 - X0), (P[:, 1] - Y0) / (Y1 - Y0)], 1), t, W, H, P[:, 2:3]); z = np.where(m, z[..., 0], -1)
        band = np.abs(y[:, None] - 1.4395) < .0065; top = np.where(band, z, -1).max(0); hole = band & (z < top - .0042); n = hole.sum(0); hi = np.where(n > 0, y[np.argmax(hole, 0)], np.nan); lo = np.where(n > 0, y[H - 1 - np.argmax(hole[::-1], 0)], np.nan)
        if k == 0 or k == 5: print('mouth open (mm) across', np.round(n[::40] / PX * 1000, 2))
        ok = n > 1
        if ok.sum() < 3: break
        size = np.convolve(np.pad(np.where(ok, n / PX + over, 0), 8, 'edge'), np.ones(17) / 17, 'valid'); mid = np.interp(P[:, 0], x[ok], ((hi + lo) / 2)[ok]); g = np.interp(P[:, 0], x, size)
        d = np.where(low, mid - P[:, 1], P[:, 1] - mid); w = np.exp(-(np.maximum(d - .0006, 0) / .0058) ** 2) * region * np.where(low, .74, -.26) * (1 - smoothstep(.0285, .034, np.abs(P[:, 0]))); P[:, 1] += g * w
    return P


def open_eyes(P, D, eyes):
    """her eyes as wide and as open as the reference's (28 x 9.9 mm; the fit left them 23.5 x 7.8): the inner corners drawn toward the
    nose, the lower lids let down, the eyeballs a little lower. The blink takes back what the lower lid was let down, so it still shuts"""
    P, D = P.copy(), D.copy(); near = P[:, 2] > .02
    for e in eyes.values():
        s = np.sign(e[0]); u, v = P[:, 0] * s - abs(e[0]), P[:, 1] - 1.5035; on = near & (P[:, 0] * s > .008)
        dx = -.0021 * np.exp(-((u + .0118) / .0052) ** 2 - ((v + .002) / .0065) ** 2) * on; dy = -.0011 * np.exp(-(np.maximum(np.abs(u) - .006, 0) / .0055) ** 2) * (1 - smoothstep(-.0040, -.0010, v)) * np.exp(-(np.minimum(v + .004, 0) / .0060) ** 2) * on
        P[:, 0] += dx * s; P[:, 1] += dy; D[:, 1] -= dy; e[1] -= .0012; e[3] -= .0001
    return P, D


def corners(P, F, part, x=.0255, y=1.4405):
    """At the mouth's corners the lining dropped up to 3 mm farther than the skin in front of it when she opened her mouth, and a pink flap
    showed outside her lips. Near each corner the lining now moves as the skin in front of it does, in every expression"""
    F = F.copy()
    for s in (1, -1):
        d = np.hypot(P[:, 0] - s * x, P[:, 1] - y); near = (d < .010) & np.isin(part, (0, 3)) & (P[:, 2] > .044); front = near & (part == 0) & (P[:, 2] > .0585); back = np.where(near & ~front)[0]
        j = np.where(front)[0][nearest(P[back][:, :2], P[front][:, :2], 1)[0][:, 0]]; w = (1 - smoothstep(.0035, .010, d[back]))[:, None]; F[back] = F[back] * (1 - w) + F[j] * w
    return F


def rest_lids(P, D, eyes, b=.085):
    """lower the lids by b of a blink, sliding round the eyeball (not through it). Returns the points and the blink that is left"""
    Q, E = P.copy(), P + D
    for x, y, z, _ in eyes.values():
        c = np.array([x, y, z]); m = np.where((np.abs(D).sum(1) > 1e-6) & (P[:, 0] * x > 0))[0]; r0, r1 = np.linalg.norm(P[m] - c, axis=1), np.linalg.norm(E[m] - c, axis=1); v = P[m] + D[m] * b - c; Q[m] = c + v / np.linalg.norm(v, axis=1, keepdims=True) * (r0 + (r1 - r0) * b)[:, None]
    return Q, E - Q


# width and height of each crown from the middle back, mm (the usual table of adult teeth), and the light and wear they show in talk
CROWN = dict(up=[(8.5, 10.2), (6.5, 9.0), (7.6, 9.9), (7.0, 8.5), (6.8, 8.2), (10.0, 7.5)], low=[(5.2, 8.8), (5.8, 9.0), (6.8, 10.2), (7.0, 8.6), (7.0, 8.0), (10.8, 7.5)])


def teeth(base_P, base_F, lip_y, zf):
    """two rows of real crowns on her own arch, with the gum they stand in. The uppers show 2 mm once the lip lifts, the lowers sit just
    behind them, and they move as the base's teeth do. Each crown has its own cell of the teeth's patch: across, and from edge to gum.
    Returns points, moves, picture places, triangles"""
    k = .93e-3; NU, NV = 7, 8; out = [[], [], [], []]; low = np.abs(base_F[:, 3:6]).sum(1) > 1e-5; rng = np.random.default_rng(5); n0 = 0
    for row, nm in enumerate(('up', 'low')):
        sgn, back, y0, src = (1, 0., lip_y - .0021, ~low) if nm == 'up' else (-1, .0024, lip_y - .0016, low); arc = lambda x: zf - back - x * x / .036; P, UV, I = [], [], []
        for side in (-1, 1):
            x = 6e-5
            for t, (w, h) in enumerate(CROWN[nm]):
                w, h, x1 = w * k, h * k, x
                while np.hypot(x1 - x, arc(x1) - arc(x)) < w: x1 += 2e-5
                a, b = np.array([side * x, arc(x)]), np.array([side * x1, arc(x1)]); mid, tan = (a + b) / 2, (b - a) / np.linalg.norm(b - a); nor = np.array([-tan[1], tan[0]]); nor = nor if nor @ (mid - [0, zf - .045]) > 0 else -nor
                lift, tilt, q0 = [0, .0007, .0001, .0006, .0010, .0014][t] * sgn, rng.normal(0, .02), n0 + len(P); x = x1 + 1.2e-4
                for j in range(NV + 1):
                    v = j / NV; g = smoothstep(.68, .80, v); hw = w / 2 * ((1 - .20 * smoothstep(.35, .75, v)) * (1 - g) + 1.03 * g) * (.97 - .10 * (1 - smoothstep(0, .12, v)))   # v: 0 the biting edge, .72 the gum line
                    for i in range(NU):
                        u = i / (NU - 1) * 2 - 1; bulge = .0011 * (1 - abs(u) ** 3) * (1 - .5 * g) + .0006 * np.sin(np.pi * min(v / .72, 1)) - .0017 * (1 - smoothstep(0, .14, v)) ** 2 + .0004 * g; p = mid + tan * u * hw + nor * bulge
                        P.append([p[0], y0 + lift + sgn * (v / .72 * h + .0004 * abs(u) ** 3 * (1 - smoothstep(0, .15, v))) + tilt * u * hw * (1 - g), p[1]]); UV.append([(t + .5 + u * .46) / 6, (row + .03 + .94 * v) / 2])
                for j in range(NV):
                    for i in range(NU - 1): c = q0 + j * NU + i; I += [f if side * sgn > 0 else f[::-1] for f in ((c, c + 1, c + NU), (c + 1, c + NU + 1, c + NU))]
        P = np.array(P); q, d = nearest(P, base_P[src], 4); w = 1 / (d ** 2 + 1e-9); w /= w.sum(1, keepdims=True); n0 += len(P)
        for o, v in zip(out, (P, (base_F[src][q] * w[..., None]).sum(1), np.array(UV), np.array(I))): o.append(v)
    return [np.concatenate(o) for o in out]


def fair(P, I):
    """the brow, temples and scalp smoothed: the fit left small ripples at the temples and a line where the finer mesh ends"""
    f, inv = weld(P); q = P[f]; T = inv[I]; ax = np.abs(q[:, 0]); w = smoothstep(1.532, 1.552, q[:, 1]); w = np.maximum(w, smoothstep(.052, .062, ax) * smoothstep(1.492, 1.512, q[:, 1]) * smoothstep(-.075, -.045, q[:, 2]))
    return Smoother(len(f), T).run(q, w, 60, .52, -.53)[inv]


def main(out):
    b = Base(); z = np.load(HERE + '/lisuna/head-fit.npz'); V = z['V'].astype(float) + [0, 0, DZ]; SC = float(z['scale'])
    root, face = face_islands(b); Q, QT = b.quads('body'); y = V[Q][:, :, 1]; c = V[Q].mean(1); sock = [r for r in np.unique(root) if (root == r).sum() == 293]; mouth = [r for r in np.unique(root) if (root == r).sum() == 398]
    X = expressions(len(b.V), SC); names = list(X); F = np.concatenate([X[n] for n in names], 1)
    # face, ears and front of the neck in full detail; the scalp under the hair stays as it is
    above = y.max(1) > 1.352; on = (root == face) | np.isin(root, sock + mouth) | (above & ~np.isin(root, sock + mouth)); k = above & on; Q, QT, root, c = Q[k], QT[k], root[k], c[k]
    sel = (root == face) & ((c[:, 2] > -.075) & (c[:, 1] < 1.562) | (np.abs(c[:, 0]) > .066) | (c[:, 1] < 1.43)); A, T, AT, TT, src = subdivide(len(b.V), Q, QT, len(b.VT), sel); P = A @ V; F = A @ F; VT = AT @ b.VT; r = root[src]; P = fair(close_lips(P, T, np.linalg.norm(F[:, 3:6], axis=1)), T)
    keep = ~np.isin(r, sock) | True; pi, ti, I = corner_split(T[keep], TT[keep]); r = r[keep]; P, F, uv = P[pi], F[pi], VT[ti]; UV = uv.copy(); part = np.zeros(len(P)); 
    for ids, nm, tag in ((sock, 'socket', 2), (mouth, 'mouth', 3)): v = np.unique(I[np.isin(r, ids)]); UV[v] = patch(uv[v], nm); part[v] = tag
    made = []; hP, hI, (hF, hUV, hpart), rh, used = clip(P, I, np.where(part > 1, 1., lev(P, YH)), (F, UV, part[:, None]), made); hpart = np.round(hpart[:, 0])
    # every head point as a mix of the base's points, so that another person's head can be made on the same mesh (tools/people/)
    i, j, t = np.array(made).T; i, j = i.astype(int), j.astype(int); e = np.arange(len(made)); R0 = A[pi]; R1 = sp.diags(1 - t) @ R0[i] + sp.diags(t) @ R0[j]; rows = sp.vstack([R0, R1]).tocsr()[used]
    # the body. Its own hands go: Jessie's sculpted hands are fitted at the wrist when the game loads (055va). Shoulders, arms, shins and
    # feet keep all their triangles, the rest about half: every outfit lies over this body, so it stays whole under all of them
    BQ, BT, BI, BW = body_source(); armv = (np.abs(BT[:, 0]) > .30) & (BT[:, 1] > 1.17); BQ, BI, (BT, BW), _, _ = clip(BQ, BI, np.where(armv, BQ[:, 1] - WRIST_CUT, 1.), (BT, BW)); bP, bI, (bT, bW), rb, _ = clip(BQ, BI, -lev(BQ, YB), (BT, BW)); ax = np.abs(bT[:, 0]); keep = np.maximum(np.maximum(smoothstep(.12, .16, ax) * (bT[:, 1] > 1.18), smoothstep(1.17, 1.22, bT[:, 1])), 1 - smoothstep(.40, .48, bP[:, 1])); keep[rb] = 1
    seen = np.maximum(smoothstep(.13, .15, ax) * (bT[:, 1] > 1.18), smoothstep(1.235, 1.245, bP[:, 1])); seen = np.maximum(seen, bP[:, 1] < .47); nP, nT, nuv, nTT = thin(bP, bI, .60 + .40 * keep, .60, seen);  near = nearest(np.c_[nP, normals(nP, nT) * .03], np.c_[bP, normals(bP, bI) * .03], 4); w = 1 / (near[1] ** 2 + 1e-9);   # by place and by facing: a forearm hangs millimetres from the hip, and must not take its weights
    w /= w.sum(1, keepdims=True); W = (bW[near[0]] * w[..., None]).sum(1); w = (np.abs(nP[:, 1] - WRIST_CUT) < .0015) & (W[:, [4, 6, 19, 21]].sum(1) > .5); nP[w, 1] = WRIST_CUT; print('body triangles', len(bI), '->', len(nT))
    e = np.sort(nT[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), axis=1); E, cn = np.unique(e, axis=0, return_counts=True); rim = np.unique(E[cn == 1]); rim = rim[nP[rim, 1] > 1.3]; print('neck rim points', len(rb), len(rim))
    cen = np.array([0., -.040]); rb2, ab = ring_order(nP, rim, cen); 
    fh, ih = weld(hP[rh]); rhu, ah = ring_order(hP, rh[fh], cen); rad = lambda P, q: np.hypot(P[q, 0] - cen[0], P[q, 2] - cen[1]); per = lambda a, v: (np.r_[a - 2 * np.pi, a, a + 2 * np.pi], np.tile(v, 3)); xb, xh = per(ab, rad(nP, rb2)), per(ah, rad(hP, rhu))
    a = np.arctan2(hP[:, 0] - cen[0], hP[:, 2] - cen[1]); lh = lev(hP, YH); front = smoothstep(-.02, .02, hP[:, 2]); w = (1 - smoothstep(0, .045, lh)) * (1 - front * smoothstep(.003, .012, lh)) * (hpart < 1); k = 1 + (np.interp(a, *xb) / np.interp(a, *xh) - 1) * w; hP[:, 0] = cen[0] + (hP[:, 0] - cen[0]) * k; hP[:, 2] = cen[1] + (hP[:, 2] - cen[1]) * k
    # one mesh: head, body, the strip between. The strip takes the head's side of the texture
    pi, ti, I2 = corner_split(nT, nTT); buv = nuv[ti]; n0 = len(hP); P = np.concatenate([hP, nP[pi]]); first = np.full(len(nP), -1); first[pi[::-1]] = n0 + np.arange(len(pi))[::-1]
    lo = first[rb2]; strip = zipper(P, lo, ab, rhu, ah); fn = np.cross(P[strip[:, 1]] - P[strip[:, 0]], P[strip[:, 2]] - P[strip[:, 0]]); out_ = ((P[strip].mean(1) - [cen[0], 0, cen[1]]) * fn * [1, 0, 1]).sum(1); strip = strip if (out_ > 0).mean() > .5 else strip[:, ::-1]
    # body rim points used by the strip are repeated with the head ring's texture position just above them
    dup = np.unique(strip[strip >= n0]); j = nearest(P[dup], hP[rhu], 1)[0][:, 0]; P = np.concatenate([P, P[dup]]); re = {v: len(P) - len(dup) + i for i, v in enumerate(dup)}; strip = np.array([[re.get(v, v) for v in t] for t in strip])
    UV = np.concatenate([hUV, buv, hUV[rhu][j]]); FF = np.concatenate([hF, np.zeros((len(pi) + len(dup), F.shape[1]))]); part = np.concatenate([hpart, np.ones(len(pi)), np.zeros(len(dup))]); dupw = np.array([np.where(first == v)[0][0] for v in dup]); WW = np.concatenate([np.zeros((n0, 26)), W[pi], W[dupw]]); I = np.concatenate([hI, I2 + n0, strip])
    f, inv = weld(P); sm = Smoother(len(f), inv[I]); near = 1 - smoothstep(.006, .032, np.abs(lev(P[f], (YB + YH) / 2))); near[(lev(P[f], YH) > 0) & (P[f][:, 2] > -.01)] *= .3; near[part[f] > 1] = 0; P = sm.run(P[f], near, 10, .5)[inv]
    WW = neck_weights(P, WW); N = smooth_normals(P, I)
    # lashes, teeth, tongue: the base's own pieces (its points past the skin), posed with the head
    extra = []
    for nm, groups, uvn, tag in (('lash', ['helper-l-eyelashes-1', 'helper-r-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-2'], 'lash', 4), ('teeth', ['helper-upper-teeth', 'helper-lower-teeth'], 'teeth', 5), ('tongue', ['helper-tongue'], 'tongue', 6)):
        q, qt = b.quads(*groups); pp, tt, ii = corner_split(tri(q), tri(qt)); extra.append((nm, V[pp], np.concatenate([X[n] for n in names], 1)[pp], patch(b.VT[tt], uvn), ii, tag, b.VT[tt]))
    # her own teeth in place of the base's plain strips; the tongue lies low behind them
    pt, ft = extra[1][1], extra[1][2]; tP, tF, tU, tI = teeth(pt, ft, 1.4405, pt[:, 2].max()); c0, c1 = np.array(PATCH['teeth'][:2]), np.array(PATCH['teeth'][2:]); extra[1] = ('teeth', tP, tF, (c0 + tU * (c1 - c0)) / SIZE, tI, 5, tU)
    g = list(extra[2]); q = g[1].copy(); lo = q[:, 1].min(); q[:, 1] = lo + (q[:, 1] - lo) * .55; q[:, 2] -= .0075; q[:, 0] *= .84; g[1] = q; extra[2] = tuple(g)
    eyes = {}
    for s, g in (('L', 'helper-l-eye'), ('R', 'helper-r-eye')): q, _ = b.quads(g); v = np.unique(q); c = V[v].mean(0); eyes[s] = np.r_[c, np.linalg.norm(V[v] - c, axis=1).mean()]
    print('eyes', {k: v.round(4).tolist() for k, v in eyes.items()})
    P, FF[:, :3] = rest_lids(*open_eyes(P, FF[:, :3], eyes), eyes); FF = corners(P, FF, part); N = smooth_normals(P, I)
    ask = np.where((part == 0) | ((part == 1) & (P[:, 1] > 1.12)))[0]; ff, inv = weld(P); m = np.isin(np.arange(len(P)), ask); reps = np.array([i for i in ff if m[i]]); arms = WW[:, [3, 4, 5, 6, 19, 21]].sum(1); ao, cone = ambient(P, I, N, reps, np.where(arms > .4, .05, .30)); ao, cone = ao[ff[inv]], cone[ff[inv]]; sm = Smoother(len(P), I); ao = sm.run(ao[:, None], np.ones(len(P)), 1, .4)[:, 0]; cone = sm.run(cone, np.ones(len(P)), 2, .5); cone[:, :3] /= np.linalg.norm(cone[:, :3], axis=1, keepdims=True).clip(1e-6)
    UV, I, nw = lay_out(P, I, UV, part, ao, [eyes['L'], eyes['R']]); P, N, WW, FF, part, ao, cone = (q[nw] for q in (P, N, WW, FF, part, ao, cone)); own = np.where(nw < len(hP))[0]; rows = sp.coo_matrix((np.ones(len(own)), (own, nw[own])), shape=(len(nw), len(hP))).tocsr() @ rows; print('points on the seam', len(nw) - len(inv))
    np.savez_compressed(out, rows=np.array([rows.data, rows.indices, rows.indptr, rows.shape], dtype=object), P=P, N=N, I=I, UV=UV, W=WW, F=FF, part=part, ao=ao, cone=cone, names=np.array(names), eyes=np.stack([eyes['L'], eyes['R']]), V=V, **{f'x_{e[0]}_{k}': v for e in extra for k, v in zip(('P', 'F', 'UV', 'I', 'tag', 'T'), e[1:])})
    print('points', len(P), 'triangles', len(I), 'head', len(hI), 'ao', ao[ask].min().round(2), ao[ask].mean().round(2), 'height', P[:, 1].max().round(4), P[:, 1].min().round(4))


if __name__ == '__main__': main(sys.argv[1])
