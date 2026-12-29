"""One of Jessie's people, made on the shared mesh (template.py): the head on their own bones, their neck and body, their eyes, lashes,
teeth and tongue, how open every point is to the sky.
Reads template.npz and the person's own file written by dump.cjs (their fitted head and body, joints, colours).
  python tools/people/person.py <template.npz> <person.json> <out.npz>"""
import os, sys
import bpy                                          # its ray caster (mathutils) comes with it
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'leads'))
from template import *
from lisuna_body import ambient
import faces


def turns(U, V, I):
    """how the surface around each point was turned and stretched on the way from U to V: a 3 by 3 a point"""
    f, inv = weld(U); T = inv[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; u, v = U[f], V[f]
    def frame(X): a, b = X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]; c = np.cross(a, b); A = np.linalg.norm(c, axis=1); return np.stack([a, b, c / np.sqrt(A)[:, None].clip(1e-9)], 2), A
    Fu, A = frame(u); Fv, _ = frame(v); ok = A > 1e-12; J = Fv[ok] @ np.linalg.inv(Fu[ok]); S = np.zeros((len(f), 9)); w = np.zeros(len(f)); t = T[ok]
    for k in range(3): np.add.at(S, t[:, k], J.reshape(-1, 9) * A[ok][:, None]); np.add.at(w, t[:, k], A[ok])
    S /= np.maximum(w, 1e-15)[:, None]; S[w < 1e-14] = np.eye(3).ravel(); return Smoother(len(f), T).run(S, np.ones(len(f)), 12, .6)[inv].reshape(-1, 3, 3)


def affine(X, Y):
    """the best straight map from X to Y"""
    a = np.c_[X, np.ones(len(X))]; M = np.linalg.lstsq(a, Y, rcond=None)[0]; return lambda P: np.c_[P, np.ones(len(P))] @ M, M[:3].T


def place(V, J, base_of, hv, ring, size=1.):
    """A face from faces.py (the base's units) set on this person: the size the game gives their head, the chin at the head bone, and the
    neck, which grows out of it, over the game's own neck ring. ring: where that ring is in the game (its clothes start from there).
    size: FACE['size'], for a head larger than the game's own rule makes it for somebody of that height (the game makes short people's heads too small)"""
    O, D = np.array(J['O'], float), J['D']; f = np.arange(NBODY); f = f[V[f, 1] > V[base_of[hv[hv >= 0]], 1].mean()]; mid = f[np.abs(V[f, 0]) < .12]; chin = V[mid[(V[mid, 2] > V[f, 2].max() - .55) & (V[mid, 1] < V[f, 1].max() - 1.6)], 1].min(); s = D['headH'] * .985 * size / (V[f, 1].max() - chin)
    P = V * s; r = base_of[hv[hv >= 0]]; P[:, 1] += O[2][1] - chin * s; P[:, 2] += ring[:, 2].mean() - P[r, 2].mean(); return P, s, chin


def even(n, T, fixed, value):
    """a field that has the given values at the fixed points and bends as little as it can between them, over the triangles T"""
    from scipy.sparse.linalg import splu
    e = np.unique(np.sort(T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), axis=1), axis=0); W = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); L = sp.eye(n) - sp.diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1)) @ W; L = (L.T @ L).tocsr(); fr = np.setdiff1d(np.unique(T), fixed); out = np.zeros((n, value.shape[1])); out[fixed] = value
    out[fr] = splu(sp.csc_matrix(L[fr][:, fr] + sp.eye(len(fr)) * 1e-9)).solve(-(L[fr][:, fixed] @ value)); return out


class Body:
    def __init__(s, tpl, person, who=None):
        t = np.load(tpl, allow_pickle=True); s.t = t; J = json.load(open(person)); s.J = J; O = np.array(J['O'], float); s.O = O; Q = b64(J['Q'], '<f4').reshape(-1, 3).astype(float) + O[2]; b = Base(); s.b = b; base_of, hv = t['base_of'], t['hv']; k = hv >= 0
        # the body as the game has it (its clothes are cut to it). With a face from faces.py the neck keeps the body's own width; the game
        # widens it to meet its own broader heads (011:427), which is what happens here too for anyone without a face of their own
        W = b64(J['B'], '<f4').reshape(-1, 3).astype(float); sc, zc, ft = J['BF']
        if who not in faces.FACES: d = (Q[hv[k]] - W[k]).mean(0); y1 = (6. - ft) * sc; W = W + d * smoothstep(y1 - .4 * sc, y1, W[:, 1])[:, None]; W[k] = Q[hv[k]]
        W = W * G; s.W0 = W
        if who in faces.FACES:   # their own face, on the game's neck ring: what lies between is drawn out evenly over the neck
            V, s.size, s.chin = place(faces.make(b, who), J, base_of, hv, W[k], faces.FACES[who].get('size', 1.)); r = base_of[hv[k]]; BQ = b.quads('body')[0]; inM = np.zeros(len(b.V), bool); inM[base_of] = True; BQ = BQ[inM[BQ].all(1)]; f = np.unique(BQ); T = tri(BQ); jaw = f[V[f, 1] > O[2][1] - .012 + np.maximum(0, -(V[f, 2] - W[k][:, 2].mean())) * .55]; jaw = np.setdiff1d(jaw, r); fix = np.r_[r, jaw]; s.stretch = W[k] - V[r]; print('neck ring moved (mm): mean', (s.stretch.mean(0) * 1000).round(1).tolist(), 'most', (np.abs(s.stretch).max(0) * 1000).round(1).tolist()); V = V + np.where(inM[:, None], even(len(V), T, fix, np.concatenate([s.stretch, np.zeros((len(jaw), 3))])), 0)
            keep = np.zeros(len(V), bool); keep[base_of] = True; V[~keep] = np.nan
        else: V = np.full((len(b.V), 3), np.nan); V[base_of] = Q * G
        s.V = V
        hR, nR, BA = load(t, 'hR'), load(t, 'nR'), load(t, 'BA'); VL = t['V']; fill = np.nan_to_num(V); U0, U = hR @ VL, hR @ fill; hI = t['hI']; K = turns(U0, U, hI); y, ax = U0[:, 1], np.abs(U0[:, 0])
        # what was done by hand to Lisuna's head goes over with it, but for the smoothing of her brow and temples, which was hers alone
        fair = np.maximum(smoothstep(1.532, 1.552, y), smoothstep(.052, .062, ax) * smoothstep(1.492, 1.512, y) * smoothstep(-.075, -.045, U0[:, 2])); c = (t['hP'] - U0) * ((1 - fair) * smoothstep(.0, .035, lev(U0, YH)))[:, None]; P = U + np.einsum('nij,nj->ni', K, c); s.K = K; F = np.einsum('nij,nkj->nki', K, t['hF'].reshape(-1, 6, 3)); part = np.round(t['hpart'])
        own = getattr(faces.CAST.get(who), 'SMILE', None)
        if own:   # nobody smiles like anybody else: their own mix of the base's small movements in place of the shared one (cast/<name>.py)
            D = np.zeros((len(b.V), 3))
            for n, w in [(q + e, v) for q, v in own.items() for e in ('Left', 'Right')] + [(q + e, -v) for q, v in (('mouthSmile', 1.), ('cheekSquint', .5)) for e in ('Left', 'Right')]:
                try: i, d = expression(n)
                except FileNotFoundError: i, d = expression(n[:-4] if n.endswith('Left') else n[:-5]); w = w / 2
                D[i] += d * w * s.size
            F[:, 2] += (hR @ D) * (part == 0)[:, None]
        # the eyes
        s.eyes = []
        for g in ('helper-l-eye', 'helper-r-eye'): q = np.unique(b.quads(g)[0]); q = q[~np.isnan(V[q, 0])]; m = V[q].mean(0); s.eyes.append(np.r_[m, np.linalg.norm(V[q] - m, axis=1).mean()])
        s.eyes = np.array(s.eyes); s.e0 = t['eyes']
        for (x, y_, z_, r), e0 in zip(s.eyes, s.e0):   # no lid inside its eyeball
            c0, c1 = e0[:3], np.array([x, y_, z_]); d0 = np.linalg.norm(t['hP'] - c0, axis=1); near = np.where((d0 < e0[3] + .004) & (part != 2) & (t['hP'][:, 2] > c0[2] - .002))[0]; v = P[near] - c1; l = np.linalg.norm(v, axis=1); want = r * d0[near] / e0[3]; w = 1 - smoothstep(e0[3] + .0015, e0[3] + .004, d0[near]); P[near] = c1 + v / l[:, None] * (l + (want - l) * w)[:, None]
        W = s.arms(W); nP, bP = nR @ fill, BA @ W; bP = np.concatenate([bP, nP])[t['pi']]; bI = t['BI'] + len(P); nh = len(P); s.nh = nh; nb = t['nb']
        s.P = np.concatenate([P, bP]); s.I = np.concatenate([hI, bI]); s.part = np.r_[part, np.ones(len(bP))]; s.UV = np.concatenate([t['hUV'], t['buv']]); s.F = np.concatenate([F, np.zeros((len(bP), 6, 3))])
        bW = np.concatenate([BA @ t['bW'], np.pad(t['nW'], ((0, 0), (0, 30)))])[t['pi']]; s.W = np.concatenate([np.pad(t['hW'], ((0, 0), (0, 30))), bW])
        # the seam between neck and body: both sides share place and weights
        f, inv = weld(s.P, 2e-5); s.P = s.P[f][inv]; s.W = s.W[f][inv]; s.neck_blend(); s.collar(); s.soften(); own = getattr(faces.CAST.get(who), 'shape', None); s.P = own(s.P, s.W, O * G) if own else s.P; s.face(who); s.unfold(getattr(faces.CAST[who], 'UNFOLD') == 'soft') if getattr(faces.CAST.get(who), 'UNFOLD', False) else None; s.lids(); s.throat(); s.wrists(); s.N = smooth_normals(s.P, s.I)
        s.extras()

    def skull(s):
        """the middle of the skull and its size, carried over from Lisuna's (tools/hair/lisuna.py), so every head's hair is groomed in the same terms"""
        A, B = s.t['hP'], s.P[:len(s.t['hP'])]; k = (s.t['hpart'] == 0) & (A[:, 1] > 1.500); a, b = A[k].mean(0), B[k].mean(0); q = np.sqrt(((B[k] - b) ** 2).sum() / ((A[k] - a) ** 2).sum()); return np.r_[(np.array([0, 1.502, -.0143]) - a) * q + b, .982 * q]

    def arms(s, W):
        """the forearms end where the game's hands begin: the narrowest part of each wrist is brought to the wrist joint and onto the line of
        the bones, so the hand sits square on it and the arm turns about its own middle"""
        O, J, (sc, zc, ft) = s.O, s.J['BJ'], s.J['BF']; W = W.copy(); gc = s.t['gc']; to = lambda p: np.array([p[0] * sc, (p[1] - ft) * sc, (p[2] - zc) * sc])
        for q, e, w, sg in (('L', 4, 19, 1), ('R', 6, 21, -1)):
            a, b, A, B = to(J['el' + q]), to(J['wr' + q]), O[e] * G, O[w] * G; k = np.isin(gc, (4, 5, 6)) & (W[:, 0] * sg > 0); Q = W[k]; best = (9., b); T = s.t['bI0'][k[s.t['bI0']].all(1)]; E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); E0, E1 = W[E[:, 0]], W[E[:, 1]]
            for y in np.linspace(b[1], b[1] + .45 * (a[1] - b[1]), 40):   # cut straight through the arm at each height
                x = (E0[:, 1] > y) != (E1[:, 1] > y); f = ((y - E0[x, 1]) / (E1[x, 1] - E0[x, 1]))[:, None]; r = E0[x] + (E1[x] - E0[x]) * f; lo, hi = r.min(0), r.max(0); wide = (hi - lo)[[0, 2]].sum()
                if wide < best[0]: best = (wide, (lo + hi) / 2)
            b = best[1]; t = (a[1] - Q[:, 1]) / (a[1] - b[1]); u = np.clip(t, 0, 1)[:, None]; y = np.where(t > 0, A[1] + (B[1] - A[1]) * t, Q[:, 1]); Q = Q + (1 - u) * (A - a) * [1, 0, 1] * smoothstep(-.6, 0, t)[:, None] + u * (B - b) * [1, 0, 1]; Q[:, 1] = y; W[k] = Q
        return W

    def wrists(s, cut=.005):
        """each forearm ends in a flat ring just above the wrist joint, where the sculpted hand (055va) takes over"""
        O = s.O; s.cut = cut; P = s.P; lim = np.full(len(P), 1.); q = (np.arange(len(P)) >= s.nh) & (s.W[:, [4, 6, 18, 19, 20, 21, *range(26, 56)]].sum(1) > .5); lim[q] = P[q, 1] - (O[19][1] + cut); n0 = len(P)
        P, I, (F, UV, W, part), ring, used = clip(P, s.I, lim, (s.F.reshape(n0, 18), s.UV, s.W, s.part[:, None])); assert (used[:s.nh] == np.arange(s.nh)).all(); s.P, s.I, s.F, s.UV, s.W, s.part = P, I, F.reshape(-1, 6, 3), UV, W, np.round(part[:, 0]); s.ring = ring

    def neck_blend(s):
        """the neck's weights were measured on Lisuna's neck and the body's on the base: eased into each other below the seam (and no further out than the
        neck: along the tops of the shoulders it would spread the arm's pull, and the slope of the shoulder would kink whenever an arm moves)"""
        ring = s.P[s.nh:][s.t['pi'] >= s.t['nb']]; y0 = np.percentile(ring[:, 1], 5) if len(ring) else 0; f, inv = weld(s.P); w = smoothstep(y0 - .06, y0 - .01, s.P[f][:, 1]) * (1 - smoothstep(y0 + .02, y0 + .05, s.P[f][:, 1])) * (1 - smoothstep(.070, .100, np.abs(s.P[f][:, 0]))); W = Smoother(len(f), inv[s.I]).run(s.W[f], w, 30, .6); s.W = (W / W.sum(1, keepdims=True))[inv]

    def collar(s):
        """between neck and arm the skin hangs from the collar bone. How much of the arm's pull reaches in, by distance over the shoulder's own, is measured
        on Lisuna: nothing at three quarters, a fifth just inside the joint, all of it at 1.2; and the neck's ends at half way"""
        P, W = s.P, s.W; jx, jy = abs(s.O[3][0]), s.O[3][1]; a = np.abs(P[:, 0]) / jx; high = smoothstep(jy - .11, jy - .03, P[:, 1]) * (np.arange(len(P)) >= s.nh); keep = np.interp(a, [.70, .80, .92, 1., 1.08, 1.2], [0, .05, .18, .35, .65, 1.]); nk = 1 - smoothstep(.40, .60, a); s.W = W = W.copy()
        for arm, clav, sg in ((3, 16, 1), (5, 17, -1)):
            k = high * (P[:, 0] * sg > 0); off = W[:, arm] * (1 - keep) * k; W[:, arm] -= off; W[:, clav] += off * .75; W[:, 1] += off * .25
            for b in (2, 13, 14): off = W[:, b] * (1 - nk) * k; W[:, b] -= off; W[:, clav] += off * .55; W[:, 1] += off * .45
        f, inv = weld(P); V = Smoother(len(f), inv[s.I]).run(W[f], (high * smoothstep(.35, .50, a) * (1 - smoothstep(1.2, 1.4, a)))[f], 6, .5); s.W = (V / V.sum(1, keepdims=True))[inv]

    def face(s, who):
        """the last hand on the finished head: face() in their own file (sculpt.py)"""
        own = getattr(faces.CAST.get(who), 'face', None); s.mouth = np.zeros(3)
        if not own: return
        n = s.nh; before = s.P.astype(float); P = before[:n].copy(); own(P, s.I[(s.I < n).all(1)], s.eyes, s.part[:n], True); s.P[:n] = P; s.mouth = (P - before[:n])[s.part[:n] == 2].mean(0)      # teeth and tongue go along with the lining of the mouth
        # the neck hangs on the jaw: where the two meet they stay together, and over the next nine centimetres the throat takes up what the jaw has moved
        from scipy.sparse.csgraph import laplacian; from scipy.sparse import coo_matrix; from scipy.sparse.linalg import spsolve; from scipy.spatial import cKDTree
        f, inv = weld(before, 2e-5); T = inv[s.I]; m = len(f); D = np.zeros((m, 3)); D[inv[:n]] = P - before[:n]; head = np.zeros(m, bool); head[inv[:n]] = 1; body = np.zeros(m, bool); body[inv[n:]] = 1; X = before[f]; seam = np.flatnonzero(head & body); near = body & ~head; near[near] = cKDTree(X[seam]).query(X[near])[0] < .09
        e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)).tocsr(); A.data[:] = 1; L = laplacian(A).tocsr(); k = np.flatnonzero(near); D[k] = np.stack([spsolve(L[k][:, k].tocsc(), -(L[k] @ np.where(near[:, None], 0, D))[:, i]) for i in range(3)], 1); s.P[n:] = (before + D[inv])[n:]; print('the neck follows the jaw: %d points, by at most %.1f mm' % (len(k), np.abs(D[k]).max() * 1000))

    def throat(s, wide=.022):
        """the edge where the head meets the body stays still when the face moves, and what is above it takes that up over two centimetres: the jaw pulled
        it up to 7 mm off the body's own edge, and a broken line opened across the throat whenever somebody spoke (Hesa and Tavi, 26 Dec)"""
        from scipy.spatial import cKDTree
        n = s.nh; seam = s.P[:n][cKDTree(s.P[n:]).query(s.P[:n])[0] < 5e-5]; k = smoothstep(0, wide, cKDTree(seam).query(s.P[:n])[0]); s.F[:n] *= k[:, None, None]

    def lids(s):
        """the shut lids lie over their own eyeball"""
        import lids; T = s.I[(s.I < s.nh).all(1)]; print('shut lids lifted, mm', round(lids.shut(s.P, s.F, T[s.part[T[:, 0]] == 0], s.eyes) * 1000, 2))

    def soften(s):
        """the join of neck and shoulders, where two surfaces of different fineness meet, relaxed into one"""
        t = s.t; f, inv = weld(s.P); T = inv[s.I]; y = s.W0[t['hv'] >= 0][:, 1]; r = s.W0[t['hv'] >= 0]; from scipy.spatial import cKDTree
        d = cKDTree(r).query(s.P[f])[0]; w = (1 - smoothstep(.012, .034, d)) * (np.abs(s.P[f][:, 0]) < .12); P = s.P[f]; m = Smoother(len(f), T)
        for k in (.55, -.57) * 8: P = P + (m.run(P, w, 1, 1.) - P) * k
        # under the jaw the skin comes from two meshes of different make, drawn out to this neck: the upright folds that gives are smoothed away
        q = np.zeros(len(s.P)); q[:s.nh] = (1 - smoothstep(.004, .024, lev(t['hP'], YH))) * (np.round(t['hpart']) == 0); q[s.nh:][t['pi'] >= t['nb']] = 1.; w = np.zeros(len(f)); np.maximum.at(w, inv, q)
        for k in (.60, -.62) * 22: P = P + (m.run(P, w, 1, 1.) - P) * k
        # the line from neck to shoulder is one long hollow curve in life, not a corner: the hollow is filled, nothing is taken away, and the pit of the throat is left alone
        w = (1 - smoothstep(.040, .090, d)) * smoothstep(.016, .042, np.abs(P[:, 0])) * (1 - smoothstep(.125, .150, np.abs(P[:, 0]))); Q = m.run(P, w, 60, .6); n = smooth_normals(P, T); up = np.clip(((Q - P) * n).sum(1), 0, .014); up = m.run(up[:, None], np.ones(len(f)), 4, .5)[:, 0]; P = P + n * up[:, None]; print('neck to shoulder filled by at most', (up.max() * 1000).round(1), 'mm')
        s.P = P[inv]

    def unfold(s, soft=False):
        """under the jaw a few small triangles of the two meshes lie folded over each other (a dark slit in the side of the throat): the skin round
        each fold is drawn even between what lies about it, which lays it flat. Only the neck; nothing else moves"""
        f, inv = weld(s.P); T = inv[s.I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; t = s.t; q = np.zeros(len(s.P)); q[:s.nh] = (1 - smoothstep(.004, .030, lev(t['hP'], YH))) * (np.round(t['hpart']) == 0); q[s.nh:][t['pi'] >= t['nb']] = 1.
        w = np.zeros(len(f)); np.maximum.at(w, inv, q); P = s.P[f]; neck = w > .2; m = Smoother(len(f), T); hit = np.zeros(len(f), bool)
        for _ in range(3):
            n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-15; vn = np.zeros_like(P)
            E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); o = np.tile(np.arange(len(T)), 3); E.sort(1); k = np.lexsort(E.T); same = (E[k[1:]] == E[k[:-1]]).all(1); a, b = o[k[1:]][same], o[k[:-1]][same]; bad = (n[a] * n[b]).sum(1) < .75; v = np.unique(np.concatenate([T[a[bad]], T[b[bad]]])) if bad.any() else np.zeros(0, int); v = v[neck[v]]
            if not len(v): break
            hit[v] = 1; d = np.sqrt(((P[:, None] - P[hit][None]) ** 2).sum(-1)).min(1); P = m.run(P, (1 - smoothstep(.003, .011, d)) * neck, 300, .8)
        if soft:   # where jaw and throat meet, the skin of an old neck hangs in one soft line and not in a row of small steps: the hollow there is eased out
            from scipy.spatial import cKDTree
            for near, far in ((.004, .016), (.005, .022), (.004, .026)):
                n = smooth_normals(P, T); h = ((m.run(P, neck * 1., 40, .7) - P) * n).sum(1); hollow = neck & (h > .0005) & (P[:, 1] > np.percentile(P[neck, 1], 40))
                if hollow.any(): d = cKDTree(P[hollow]).query(P)[0]; P = m.run(P, (1 - smoothstep(near, far, d)) * neck, 70, .8)
        print('folds laid flat at', int(hit.sum()), 'points'); s.P = P[inv]

    def extras(s):
        """lashes are placed later, hair by hair; teeth and tongue go with the jaws they stand in"""
        t = s.t; b = Base(); X = []
        for nm, groups in (('teeth', ('helper-upper-teeth', 'helper-lower-teeth')), ('tongue', ('helper-tongue',))):
            q = np.unique(b.quads(*groups)[0]); q = q[~np.isnan(s.V[q, 0])]; go, L = affine(t['V'][q], s.V[q]); X.append(dict(P=go(t[f'x_{nm}_P']) + s.mouth, F=np.einsum('ij,nkj->nki', L, t[f'x_{nm}_F'].reshape(-1, 6, 3)), UV=t[f'x_{nm}_UV'], I=t[f'x_{nm}_I'], tag=int(t[f'x_{nm}_tag'])))
        s.x = X

    def light(s, over=None):
        """how open each point is to the air and which part of the sky it sees; over: (points, triangles) of clothes that shade her"""
        P, I = s.P, s.I; f, inv = weld(P)
        if over is not None: P2, I2 = np.concatenate([P[f], over[0]]), np.concatenate([inv[I], over[1] + len(f)])
        else: P2, I2 = P[f], inv[I]
        N2 = np.concatenate([s.N[f], np.zeros((len(P2) - len(f), 3))]); arms = s.W[f][:, [3, 4, 5, 6, 18, 19, 20, 21]].sum(1); far = np.r_[np.where(arms > .4, .05, .30), np.zeros(len(P2) - len(f))]; ao, cone = ambient(P2, I2, N2, np.arange(len(f)), far, n=48, thin=.0022); ao, cone = ao[:len(f)], cone[:len(f)]; sm = Smoother(len(f), inv[I]); ao = sm.run(ao[:, None], np.ones(len(f)), 1, .4)[:, 0]; cone = sm.run(cone, np.ones(len(f)), 2, .5); cone[:, :3] /= np.linalg.norm(cone[:, :3], axis=1, keepdims=True).clip(1e-6); s.ao, s.cone = ao[inv], cone[inv]


if __name__ == '__main__':
    who = os.path.basename(sys.argv[2])[:-5]; p = Body(sys.argv[1], sys.argv[2], who); p.light(); print('points', len(p.P), 'triangles', len(p.I), 'tall', p.P[:, 1].max().round(3), 'eyes', p.eyes.round(4).tolist()); np.savez_compressed(sys.argv[3], P=p.P, N=p.N, I=p.I, UV=p.UV, W=p.W, F=p.F, part=p.part, ao=p.ao, cone=p.cone, eyes=p.eyes, nh=p.nh, O=p.O, K=p.K, ring=p.ring, cut=p.cut, seam=p.W0[p.t['hv'] >= 0], skull=p.skull(), names=p.t['names'], **{f'x_{k}_{q}': v for k, x in zip(('teeth', 'tongue'), p.x) for q, v in x.items()})
    import unlap; z, k = unlap.unlap(np.load(sys.argv[3], allow_pickle=True)); print('triangles moved off another part of the body in the picture', k); np.savez_compressed(sys.argv[3], **z)
