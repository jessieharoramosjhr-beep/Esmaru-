"""A brigandine: canvas with small iron plates riveted inside it, faced with fustian. It is the one garment here that must not drape. So it is not cut and sewn but drawn as a skin stretched taut over what
is worn beneath it: it touches at the shoulders, the shoulder blades, the chest and the hip bones and stands off in the hollows between, and it goes with the trunk in long smooth bends, never in folds.

A set asks for it with plates.brigandine_on(S, B, cloth, 'brigandine', binding, iron, strap, ...) after its close clothes and before the belt; the belt, the purse and the knife then lie on it (solids.make).
[S] rivets in groups of three through a cloth cover, plates overlapping upwards, buckled or laced in front: brigandines of the 1400s, casting sheet handoff/2026-12-26/crew/arkaitz.md, part 5."""
import numpy as np
from scipy.spatial import ConvexHull, cKDTree
import cut, solids
from solids import Scene, shape, strip, tube, join, frame, unit, NONE, FAR_ONES
from body import IDLE, S as step


def brigandine_on(S, B, cloth, part, binding, iron, strap, **o):
    S.shell = o; S.solid(brigandine, cloth, part, binding, iron, strap)


def shell(st, B, z, X, W, below=14., arm=4.5, gap=3.5, scoop=2.6, neck=3.0, front=52., back=66., tip=2.2, taut=.80, nu=8, nw=5, rows=14, over=22, lap=1.6):
    """the skin itself. below: cm from the waist to its hem; arm: cm the armhole's bottom lies under the armpit; gap: mm off the cloth beneath; front, back: how high (degrees, 90 = the top of the shoulder) the opening for the neck begins"""
    s = Scene(st, B, z, X, W, [], [q['name'] for q in st.parts]); M = B.mats(IDLE)[11]; yy = lambda y: (M[:, :3] @ np.array([0, y * .01, 0]) + M[:, 3])[1]; reg = z['region'][z['T'][:, 0]]; T = z['T'][((reg == 0) | (reg >= 3)) & (z['layer'][z['T'][:, 0]] < 3)]; P = np.concatenate([X, s.P]); A = np.concatenate([T, B.T[B.torso[B.T].all(1)] + len(X)]); Ws = np.concatenate([W, B.w])
    yA, yH = yy(B.armpit_y - arm), yy(B.waist_y - below); q = s.P[(abs(s.P[:, 1] - yA) < .01) & B.torso]; zc = (q[:, 2].min() + q[:, 2].max()) / 2; f = np.linspace(0, np.pi, 91); D = np.stack([np.sin(f), 0 * f, np.cos(f)], 1); far = .5
    hit = lambda o, d: (lambda t, w, l: np.where(t >= 0, far - l, 0.))(*cut.rays(o + d * far, -d, P, A, far)); ring = np.maximum(hit(np.tile([0, yA, zc], (91, 1)), D), hit(np.tile([0, yA, zc], (91, 1)), D * [-1, 1, 1])); R = D * ring[:, None]; arc = np.r_[0, np.linalg.norm(np.diff(R, axis=0), axis=1).cumsum()]; arc /= arc[-1]
    share = np.r_[np.linspace(0, .36, nu), np.linspace(.36, .60, nw + 2)[1:-1], np.linspace(.60, 1, nu)]; ph = np.interp(share, arc, f); c_ = len(ph); xf, xb = (np.interp(ph[i], f, R[:, 0]) for i in (nu - 1, nu + nw)); al = np.linspace(0, np.pi, over + 2)[1:-1]; al = np.sort(np.r_[al[abs(al - np.pi / 2) > .08], np.pi / 2]); h = len(al)
    out = np.where(al < np.pi / 2, xf + (B.shoulder * .005 - tip * .01 - xf) * np.sin(al) ** 1.5, xb + (B.shoulder * .005 - tip * .01 - xb) * np.sin(al) ** 1.5) - scoop * .01 * np.sin(2 * al) ** 2; nk = B.neck / 628.3 + neck * .01; lo = np.where(al < np.pi / 2, np.radians(front), np.radians(back)); a2 = np.minimum(al, np.pi - al); inn = nk * np.sqrt(np.clip(1 - ((np.pi / 2 - a2) / (np.pi / 2 - lo)) ** 2, 0, 1))
    C, Dn, UV, V = [], [], [], {}; Yt = np.linspace(yH, yA, rows); half = None; per = arc * 0
    def add(c, d, uv): C.append(c); Dn.append(d); UV.append(uv); return len(C) - 1
    L = np.linalg.norm(np.diff(R, axis=0), axis=1).sum(); u_ = (1 - share) * L; mid = int(np.where(al == np.pi / 2)[0][0]); long = .245; IT, IU, IS = {}, {}, {}
    for sg in (1, -1):
        IT[sg] = np.array([[IT[1][i, j] if sg < 0 and j == c_ - 1 else add([0, y, zc], [sg * np.sin(ph[j]), 0, np.cos(ph[j])], [sg * u_[j], y]) for j in range(c_)] for i, y in enumerate(Yt)]); g = np.zeros((h, nu), int); seam = np.zeros(nu, int)
        for i, a in enumerate(al):
            for k in range(nu):
                x = inn[i] + (out[i] - inn[i]) * k / (nu - 1); fr = a <= np.pi / 2; v = yA + long * (a if fr else np.pi - a) / (np.pi / 2); w = abs(np.cos(a)); jt = k if fr else c_ - 1 - k; x0 = xf * k / (nu - 1) if fr else xb * k / (nu - 1); ut = u_[jt]; uv = [sg * ((L - x if fr else x) + (ut - (L - x0 if fr else x0)) * w ** 2), v]
                if not fr and inn[i] == 0 and k == 0 and sg < 0: g[i, k] = IU[1][i, 0]; continue
                g[i, k] = add([sg * x, yA, zc], [0, np.sin(a), np.cos(a)], uv)
                if i == mid: seam[k] = add([sg * x, yA, zc], [0, np.sin(a), np.cos(a)], [sg * x, v])
        IU[sg], IS[sg] = g, seam
    Tr = []
    def quads(G, flip): a, b, c, d = G[:-1, :-1].ravel(), G[:-1, 1:].ravel(), G[1:, :-1].ravel(), G[1:, 1:].ravel(); t = np.concatenate([np.stack([a, b, c], 1), np.stack([b, d, c], 1)]); Tr.append(t[:, ::-1] if flip else t)
    for sg in (1, -1):
        quads(IT[sg], sg < 0); quads(np.concatenate([IT[sg][-1:, :nu], IU[sg][:mid + 1]]), sg < 0); quads(np.concatenate([IS[sg][None], IU[sg][mid + 1:], IT[sg][-1:, ::-1][:, :nu]]), sg < 0)
    T_ = np.concatenate(Tr); C, Dn, UV = np.array(C, float), np.array(Dn, float), np.array(UV, float); n = len(C); side = unit(np.cross(Dn, [[0, 1., 0]]) + np.array([1e-9, 0, 0])); side = np.where((abs(Dn[:, :1]) < 1e-6), np.array([[1., 0, 0]]), side); up = np.cross(side, Dn)
    lim = np.max([hit(C + side * a + up * b, Dn) for a, b in ((0, 0), (.010, 0), (-.010, 0), (0, .010), (0, -.010))], 0) + gap * 1e-3
    for i in range(rows):                                                                 # plates make a box: across a hollow they go straight
        for sg in (1, -1): ix = np.r_[IT[1][i], IT[-1][i][::-1]]
        q = (C + Dn * lim[:, None])[ix][:, [0, 2]] - [0, zc]; hv = q[ConvexHull(q).vertices]; an = np.arctan2(hv[:, 0], hv[:, 1]); o = np.argsort(an); a3, h3 = np.r_[an[o] - 2 * np.pi, an[o], an[o] + 2 * np.pi], np.concatenate([hv[o]] * 3); ff = np.linspace(-np.pi, np.pi, 1441); line = np.stack([np.interp(ff, a3, h3[:, k]) for k in (0, 1)], 1); hr = np.interp(np.arctan2(q[:, 0], q[:, 1]), ff, np.linalg.norm(line, axis=1)); lim[ix] = np.maximum(lim[ix], taut * hr + (1 - taut) * lim[ix])
    e = np.concatenate([T_[:, [0, 1]], T_[:, [1, 2]], T_[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); tw = np.concatenate([np.stack([IU[sg][mid], IS[sg]], 1) for sg in (1, -1)]); same = np.arange(n); same[tw[:, 1]] = tw[:, 0]; e = np.unique(same[e], axis=0); e = e[e[:, 0] != e[:, 1]]; cnt = np.bincount(e[:, 0], minlength=n).clip(1); r = lim.copy()
    mean = lambda a: np.stack([np.bincount(e[:, 0], a[e[:, 1], k], n) for k in range(a.shape[1])], 1) / cnt[:, None]
    for _ in range(260): p = C + Dn * r[:, None]; r = np.maximum(r + .7 * ((mean(p) - p) * Dn).sum(1), lim); r[tw[:, 1]] = r[tw[:, 0]]
    p = C + Dn * r[:, None]; nm = cut.normals(p, same[T_])[same]
    # it goes with the trunk, in long bends
    use = np.unique(A); j = cKDTree(P[use]).query(p, k=16)[1]; w = Ws[use][j].mean(1); w[:, FAR_ONES] = 0; w /= w.sum(1, keepdims=True)
    for _ in range(26): w = .4 * w + .6 * np.where((cnt > 1)[:, None], mean(w), w); w[tw[:, 1]] = w[tw[:, 0]]
    w /= w.sum(1, keepdims=True); rim = {'hem': np.r_[IT[1][0], IT[-1][0][::-1][1:]], 'arm': {}, 'neck': None}
    f0 = int(np.argmax(inn > 0)); b0 = h - 1 - int(np.argmax(inn[::-1] > 0)); fr = {sg: np.r_[IT[sg][:, 0], IU[sg][:f0, 0]] for sg in (1, -1)}; nk_ = {sg: IU[sg][f0:b0 + 1, 0] for sg in (1, -1)}
    rim['neck'] = np.r_[fr[1][::-1][:0], nk_[1], [IU[1][b0 + 1, 0]] if b0 + 1 < h else [IT[1][-1, -1]], nk_[-1][::-1]]; rim['front'] = fr
    for sg in (1, -1): rim['arm'][sg] = np.r_[IT[sg][-1, nu - 1:nu + nw + 1], IU[sg][::-1, nu - 1]]
    if lap:                                                                                # the right side closes over the left
        for sg, o_ in ((-1, .0042), (1, 0.)): i = np.r_[fr[sg]]; p[i] += np.array([-sg * lap * .01 * .5, 0, 0]) + Dn[i] * o_
    return dict(X=p, T=T_, U=UV - [0, yA], W=w, N=nm, rim=rim, yA=yA, zc=zc, same=same)


def under(st, B, z, X, N, W, deep=.030):
    """1 for cloth that lies under it and well inside its edges: it is never seen. The doublet ends under it, so there its hem counts for nothing (else the doublet's own hem looked out along it)"""
    H = shell(st, B, z, X, W, **st.shell); r = H['rim']; E = [r['neck'], r['front'][1][-3:], *r['arm'].values()]; f = lambda L: (lambda e: cKDTree(np.concatenate([H['X'][e], .5 * (H['X'][e][1:] + H['X'][e][:-1])])).query(X)[0])(np.concatenate(L)); lay = z['layer']; d = np.where(lay == 2, f(E), f(E + [r['hem']])); t, w, l = cut.rays(X - N * .004, N, H['X'], H['T'], .09)
    low = X[:, 1] < H['X'][:, 1].min() + .05; return ((t >= 0) | (lay == 2) & low) & (d > deep) & (lay < 3)


def over(st, z, X, W, H):
    """the drape with the plates counted as one more piece on it: what is made after them lies on them"""
    n = len(X); m = len(H['X']); z2 = {k: z[k] for k in z}; z2['T'] = np.concatenate([z['T'], H['T'] + n])
    for k, v in (('pc', 999), ('layer', 9), ('region', 0), ('rim', 99.)):
        if k in z2: z2[k] = np.concatenate([z[k], np.full(m, v, np.asarray(z[k]).dtype)])
    z2['U'] = np.concatenate([z['U'], H['U'] * 100 + 1e4]); return z2, np.concatenate([X, H['X']]), np.concatenate([W, H['W']])


def brigandine(st, B, z, X, W, mats, parts, cloth, part, binding, iron, strap, plate=(4.4, 5.2), rivet=2.6, at=(-1.5, 9., -8.), wide=2.3):
    """at: cm above the waist where the three straps close it (the first is counted from the armhole's bottom)"""
    s = Scene(st, B, z, X, W, mats, parts); H = shell(st, B, z, X, W, **st.shell); p, T, U, w, N = (H[k] for k in 'XTUWN'); mt, pt = s.mat(cloth), s.part(part); a, b = plate[0] * .01, plate[1] * .01; g = np.random.default_rng(7)
    saw = lambda t: t - np.floor(t); odd = lambda v: .5 * (np.floor(v / b) % 2)                      # every other row stands half a plate across
    def rel(u, v): x, y = saw(u / a + odd(v)), saw(v / b); return .0011 * step(0, .85, y) * (1 - step(.93, 1., y)) + .0005 * step(0, .8, x) * (1 - step(.92, 1., x)) + .00016 * np.sin(u * 900 + 2 * np.sin(v * 300)) * np.sin(v * 700)
    def three(u, v): x, y = (saw(u / a + odd(v)) - .5) * a, (saw(v / b) - .66) * b; return np.min([np.hypot(x - q, y - r) for q, r in TRI], 0)
    TRI = ((-.0072, -.0042), (.0072, -.0042), (0., .0076)); dark = lambda u, v: 1 - .42 * np.exp(-(three(u, v) / .0062) ** 2) - .16 * np.exp(-((saw(v / b)) / .07) ** 2) - .10 * (.5 + .5 * np.sin(u * 37 + 2 * np.sin(v * 29))); low = np.exp(-((U[:, 1] - U[:, 1].min()) / .05) ** 2)
    out = [shape(p, T, U, w, mt, pt, wear=(.42 + .4 * low).clip(0, 1), rel=rel, dark=dark)]; out[0]['N'] = N; mi, mb, ms = s.mat(iron), s.mat(binding), s.mat(strap)
    # the rivets: small iron domes, by threes
    r0 = rivet * .001; q = []; lo, hi = U.min(0), U.max(0)
    for j in range(int(np.floor(lo[1] / b)), int(np.ceil(hi[1] / b)) + 1):
        for i in range(int(np.floor(lo[0] / a)) - 1, int(np.ceil(hi[0] / a)) + 1): c = np.array([(i + .5 - .5 * (j % 2)) * a, (j + .66) * b]); q += [c + t for t in TRI]
    q = np.array(q); q3 = np.c_[q, 0 * q[:, :1]]; U3 = np.c_[U, 0 * U[:, :1]]; ok = np.ones(len(q), bool)
    for d in ((.011, 0), (-.011, 0), (0, .011), (0, -.011), (0, 0)): t, bw, l = cut.nearest(q3 + [*d, 0], U3, T, .02); ok &= (t >= 0) & (l < 1e-4)
    t, bw = t[ok], bw[ok]; f = lambda v: np.einsum('ij,ijk->ik', bw, v[T[t]]); c, n, wr = f(p), unit(f(N)), f(w); m = len(c); k = 5; an = np.arange(k) * 2 * np.pi / k; e1 = unit(np.cross(n, [.1, 1., .2])); e2 = np.cross(n, e1); size = r0 * g.uniform(.9, 1.12, m)[:, None]
    ring = [c + size * (e1 * np.cos(x) + e2 * np.sin(x)) - n * .0004 for x in an]; V = np.stack([c + n * size * .62] + ring, 1).reshape(-1, 3); base = np.arange(m)[:, None] * (k + 1); tr = np.concatenate([np.concatenate([base, base + 1 + i, base + 1 + (i + 1) % k], 1) for i in range(k)]); nn = np.cross(V[tr[:, 1]] - V[tr[:, 0]], V[tr[:, 2]] - V[tr[:, 0]]); tr = tr if (nn * n[tr[:, 0] // (k + 1)]).sum() > 0 else tr[:, ::-1]; uv = np.tile(np.r_[[[0, 0]], np.stack([np.cos(an), np.sin(an)], 1)] * r0 + .1, (m, 1)) + np.repeat(g.uniform(0, .05, (m, 2)), k + 1, 0)
    out.append(shape(V, tr, uv, np.repeat(wr, k + 1, 0), mi, pt, wear=np.repeat(g.uniform(.35, .75, m), k + 1), far=NONE)); st.rivets = m
    # its edges are bound in leather
    def bound(ix, closed=False, r=.0036): i = np.r_[ix, ix[:1]] if closed else ix; L = p[i]; t_ = np.linspace(0, len(i) - 1, (len(i) - 1) * 2 + 1); L = np.stack([np.interp(t_, np.arange(len(i)), L[:, k_]) for k_ in range(3)], 1); Wt = np.stack([np.interp(t_, np.arange(len(i)), w[i][:, k_]) for k_ in range(w.shape[1])], 1); x, t__, u = tube(L, r, 5); out.append(shape(x, t__, u, np.repeat(Wt, 6, 0), mb, pt, wear=.6))
    bound(H['rim']['hem']); bound(H['rim']['neck']); bound(H['rim']['front'][1]); [bound(v, True) for v in H['rim']['arm'].values()]
    # three straps with their buckles
    M = B.mats(IDLE)[11]; yw = lambda y: (M[:, :3] @ np.array([0, y * .01, 0]) + M[:, 3])[1]; ys = [H['yA'] + at[0] * .01] + [yw(B.waist_y + v) for v in at[1:]]; thick = 2.6
    for y in ys:
        xs = np.linspace(-.075, .062, 15); o = np.stack([xs, np.full(15, y), np.full(15, H['zc'])], 1); t, bw, l = cut.rays(o + [0, 0, .5], np.tile([0, 0, -1.], (15, 1)), p, T, .5); f = lambda v: np.einsum('ij,ijk->ik', bw, v[T[t]]); c = f(p); c[:, 2] = np.maximum(c[:, 2], np.convolve(np.pad(c[:, 2], 2, 'edge'), np.ones(5) / 5, 'valid')) + .0006; tn = unit(np.gradient(c, axis=0)); up = np.array([0, 1., 0]); nn = unit(np.cross(tn, up)); nn = np.where((nn[:, 2] < 0)[:, None], -nn, nn); sd = unit(np.cross(nn, tn)); sd = np.where((sd[:, 1] < 0)[:, None], -sd, sd); x, tt, u, ai = strip(c, nn, sd, wide * .01, thick * 1e-3); wm = wide * .01
        ww = np.repeat(f(w).mean(0)[None], 15, 0) * .5 + f(w) * .5; out.append(shape(x, tt, u, ww[ai], ms, pt, wear=.6, rel=lambda a_, b_: -.0005 * np.exp(-((np.minimum(b_, wm + thick * 2e-3 - b_) - thick * 1e-3 - .003) / .0007) ** 2))); i = 5; F = frame(nn[i], sd[i]); an = np.linspace(0, 2 * np.pi, 17); sq = lambda c_: np.sign(c_) * np.abs(c_) ** .55
        loop = np.stack([sq(np.cos(an)) * wm * .55, sq(np.sin(an)) * wm * .72, np.full(17, thick * 1.3e-3)], 1) @ F + c[i]; x, tt, u = tube(loop, .0017, 5); out.append(shape(x, tt, u, ww[i], mi, pt, wear=.6)); pin = np.stack([np.linspace(-wm * .5, wm * .56, 4), np.zeros(4), np.array([.8, 1.6, 1.7, 1.4]) * thick * 1e-3], 1) @ F + c[i]; x, tt, u = tube(pin, .0012, 5); out.append(shape(x, tt, u, ww[i], mi, pt, wear=.5))
    return join(*out)
