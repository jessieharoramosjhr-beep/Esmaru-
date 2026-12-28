"""Fray Tomas's clothes: "a robe mended many times" (cast.json). A Franciscan of 45 who has lost weight, keeper of the company's Book, 1495.
Jessie, 28 Dec 2026: "Yes do the crew as you work on the eagle eye".

From the skin out (docs/research/CASTILIAN-CREW.md, CASTILIAN-DRESS.md): a second tunic of undyed grey wool, of which one sees the neck, the wrists and a line under the hem; the habit, coarse
fulled wool of dark fleece, not dyed, cut in one from the shoulder to the ground with gores let into the sides, no seam at the waist, sleeves wide enough to hide his hands in; the cape to the elbow
with the hood lying behind the neck, closed with one wooden toggle; a rope as thick as a finger, once round on top of the belly, three knots in its longer end; bare feet in sandals.
It hangs from the shoulders and touches him again only at the belly: from behind a bell."""
import numpy as np
from cut import Fabric
import body as BD
import cut as cut_
import blocks, solids
from solids import Scene, shape, join, strip, tube, unit
import os
WHO = os.environ.get('WEAR_WHO', 'fray-tomas')
FINE = .95
JSON = {'sweat': .35, 'salt': .3}
CLOSED = (.15, .95)          # m: the habit is closed all round, and nobody sees his legs above the calf


def robe(S, B, cloth, layer, ease, hem, flare, gore, top, neck, front_neck, back_neck, shoulder, armhole, name, slope=3.6, up=1., folds=9):
    """a habit as it was made: a front and a back nearly straight from shoulder to ground, and one long wedge let into each side from `top` (cm above the ground) down, `gore` cm wide at its foot.
    The foot of each piece is part of a circle, so it hangs level."""
    w = B.waist_y; sh, nk = B.shoulder / 2 + shoulder, B.neck / 6.283 + neck; ap = B.armpit_y - armhole; F, K = w + B.front_len + up, w + B.back_len + up; c = max(B.chest / 4 + ease / 4, B.hip / 4 + ease / 5); out = []
    for nm, at, Y, low, a0, a1 in (('front', 0, F, front_neck, sh - 1.4, .62), ('back', 180, K, back_neck, sh - .5, .8)):
        x = c + flare; rise = flare ** 2 / (2 * (top - hem)); L = [('hL', x, hem + rise), ('gL', c + flare * .12, top), ('uL', c, ap), (a0, ap + 7.5), ('sL', sh, Y - slope), ('nL', nk, Y), (nk * (.80 if at == 0 else .62), Y - low * a1)]
        m = [(q[0].replace('L', 'R'), -q[1], q[2]) if len(q) == 3 else (-q[0], q[1]) for q in L[::-1]]; out.append(S.piece(name + nm, cloth, [(0, hem), *L, (0, Y - low), *m], at=at, layer=layer, folds=folds))
    f, b = out; f.neck_y = F - front_neck; S.sew(f['sL-nL'], b['nR-sR']); S.sew(f['nR-sR'], b['sL-nL']); S.sew(f['gL-uL'], b['uR-gR']); S.sew(f['uR-gR'], b['gL-uL']); r = (gore / 2) ** 2 / (2 * (top - hem))
    for q, at, p0, p1 in (('L', 90, f, b), ('R', -90, b, f)):
        g = S.piece(name + 'gore ' + q, cloth, [('a', -gore / 2, hem + r), (0, hem), ('b', gore / 2, hem + r), ('c', .4, top), ('d', -.4, top)], at=at, layer=layer, folds=folds); S.sew(g['b-c'], p1['gR-hR']); S.sew(g['d-a'], p0['hL-gL'])
    return f, b


def over_head(cone, z, r0, wide=1.35, fore=2.5):
    """put on over the head: the hole is held open while it comes down over the shoulder flaps of what is under it, which still stand up then.
    Mirrored: blocks.cone lays a piece with its outside down, and a layer whose outside is inside goes under the one it should lie on"""
    def f(W, U, p):
        X = cone(W, U * [-1, 1], p); k = np.clip((np.hypot(U[:, 0], U[:, 1]) - r0) / 14., 0, 1)[:, None]; g = wide + (1 - wide) * k; c = np.array([0, 0, z * .01]); d = np.array([0, 0, fore * .01]) * (1 - k); X[:, [0, 2]] = (c + (X - c) * g + d)[:, [0, 2]]; return X
    return f


def round_neck(S, B, cloth, layer, inner, long, name, up=12., sector=330., steep=66., back=None, side=None, **o):
    """cut from a circle with a hole for the neck, in two halves sewn on the shoulders: `inner` cm round the neck, `long` cm from there to the edge in front, `back` behind, `side` on the shoulders (as good as between the two)"""
    half = np.radians(sector / 4); r0 = inner / np.radians(sector); P = B.put(BD.SEW); q = P[(abs(P[:, 1] * 100 - B.neck_y) < 1.) & (abs(P[:, 0]) < .07)]; z = (q[:, 2].max() + q[:, 2].min()) * 50; top = B.neck_y + up + r0 * np.cos(np.radians(steep)); out = []; back = back or long; mid = side or (long + back) / 2
    at = lambda r, a: (r * np.sin(a), r * np.cos(a)); A = np.linspace(1, -1, 9)
    for nm, turn, L in (('front', 0., long), ('back', 180., back)):
        edge = [at(r0 + L + (mid - L) * abs(t) ** 1.6, t * half) for t in A]; hole = [at(r0, t * half) for t in A[::-1]]
        out.append(S.piece(name + nm, cloth, [('oL', *edge[0]), *edge[1:-1], ('oR', *edge[-1]), ('nR', *hole[0]), *hole[1:-1], ('nL', *hole[-1])], where=over_head(blocks.cone((0, top, z), 0, turn, 180., steep), z, r0), sector=2 * half, layer=layer, **o))
    f, b = out; S.sew(f['oR-nR'], b['nL-oL']); S.sew(f['nL-oL'], b['oR-nR']); return f, b


def toggle(st, B, z, X, W, mats, parts, y, wood, cord, part):
    """one wooden peg through a loop of cord at the throat: all the closing there is"""
    s = Scene(st, B, z, X, W, mats, parts); p, n, w, hit = s.cloth_at(np.array([[.0, y * .01, .5]]), np.array([[0, 0, -1.]]), .5); p, n, w = p[0], n[0], w[0]; up = unit(np.array([0, 1., 0]) - n * n[1]); sd = np.cross(up, n); e = np.linspace(-1, 1, 9)[:, None]
    x, t, u = tube(p + n * .0062 + (sd + up * .22) * e * .017, .0052 * np.sqrt(np.clip(1.06 - e[:, 0] ** 8, .02, 1)) * (1 - .12 * e[:, 0] ** 2), 7); a = np.linspace(-.9, .9, 9)[:, None] * np.pi / 2
    L = p + n * (.0014 + .0105 * np.cos(a) ** .5) + up * np.sin(a) * .012; x2, t2, u2 = tube(L, .0012, 5); mt = s.part(part); return join(shape(x, t, u, w, s.mat(wood), mt, wear=.7), shape(x2, t2, u2, w, s.mat(cord), mt, wear=.6))


def cross(st, B, z, X, W, mats, parts, y0, y1, wide, wood, cord, part, high=7.2):
    """two pieces of olive wood pegged together, on a cord round the neck, lying on the cape; its edges rounded by his thumb"""
    s = Scene(st, B, z, X, W, mats, parts); e = np.linspace(0, 1, 15); out = []; mt = s.part(part); from scipy.ndimage import gaussian_filter1d
    o, n, w, hit = s.cloth_at(np.array([[0, y1 * .01 - high * .004, .5]]), np.array([[0, 0, -1.]]), .5); o, n, w = o[0], unit(n[0] * [.3, 1, 1]), w[0]; up = unit(np.array([0, 1., 0]) - n * n[1]); sd = np.cross(up, n)
    for q in (-1, 1):
        x = q * wide * .01 * (1 - e) ** .85; yy = (y0 + (y1 - y0) * e) * .01; P, N, w_, h = s.cloth_at(np.stack([x, yy, np.full(15, .5)], 1), np.repeat([[0, 0, -1.]], 15, 0), .5); d = gaussian_filter1d(P[:, 2], 1.2, mode='nearest'); P[:, 2] = np.maximum(d, P[:, 2]) + .0016; P[-1] = o + up * high * .0052 + n * .004
        a, t, u = tube(P, .0013, 5); out.append(shape(a, t, u, np.repeat(w_, 6, 0), s.mat(cord), mt, wear=.6))
    for c, d, sd_, long, lift in ((0., up, sd, high, .0010), (.17, sd, -up, high * .62, .0024)):
        k = np.linspace(-.5, .5, 5)[:, None]; C = o + up * c * high * .01 + d * k * long * .01 + n * lift; a, t, u, i = strip(C, np.repeat(n[None], 5, 0), np.repeat(sd_[None], 5, 0), .0095, .0062); m = a.mean(0); out.append(shape(a, t, u, w, s.mat(wood), mt, wear=.75))
        for j in (0, 4): b = a[i == j]; f = np.arange(1, len(b) - 1); T = np.stack([np.zeros_like(f), f, f + 1], 1); T = T if np.cross(b[1] - b[0], b[2] - b[0]) @ (b.mean(0) - m) > 0 else T[:, ::-1]; out.append(shape(b, T, np.c_[b @ sd_, b @ n], w, s.mat(wood), mt, wear=.9))
    return join(*out)


def sandal(st, B, z, X, W, mats, parts, side, wood, lea, part, thick=1.2):
    """a wooden sole cut to the foot and two straps nailed to its sides: one behind the toes, one round the instep"""
    s = Scene(st, B, z, X, W, mats, parts); keep = B.legged[side]; P = B.p; T = B.T[keep[B.T].all(1)]; F = P[keep & (P[:, 1] < .06)]; z0, z1 = F[:, 2].min() - .004, F[:, 2].max() + .006; zz = np.linspace(z0, z1, 26); half = lambda v, f: np.array([f(F[abs(F[:, 2] - q) < .012][:, 0]) for q in np.clip(v, z0 + .012, z1 - .014)]); from scipy.ndimage import gaussian_filter1d as gf
    xl, xr = gf(half(zz, np.min), 1.6) - .003, gf(half(zz, np.max), 1.6) + .003; m = (xl + xr) / 2; h = (xr - xl) / 2 * np.clip(1 - (abs(np.linspace(-1, 1, 26)) ** 7), .02, 1) ** .5; mt = s.part(part); low = F[:, 1].min(); y1, y0 = low + .0015, low + .0015 - thick * .01
    L = np.r_[np.c_[m - h, zz], np.c_[m + h, zz][::-1]]; n = len(L); c = np.array([L[:, 0].mean(), L[:, 1].mean()]); R = []
    for q, y in ((.0, y1), (.965, y1), (1., y1 - .002), (1., y0 + .002), (.97, y0), (.0, y0)): v = c + (L - c) * q; R.append(np.stack([v[:, 0], np.full(n, y), v[:, 1]], 1))
    X_ = np.concatenate(R); i, j = np.meshgrid(np.arange(5), np.arange(n), indexing='ij'); a, b = (i * n + j).ravel(), (i * n + (j + 1) % n).ravel(); T_ = np.concatenate([np.stack([a, a + n, b], 1), np.stack([b, a + n, b + n], 1)]); v = X_[T_]; nn = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); mid = np.array([c[0], (y0 + y1) / 2, c[1]]); big = np.linalg.norm(nn, axis=1) > 1e-12; T_ = T_[big]; nn = nn[big]; T_ = T_ if ((X_[T_].mean(1) - mid) * nn).sum() > 0 else T_[:, ::-1]
    bone = lambda Q: np.einsum('ij,ijk->ik', cut_.nearest(Q, P, T, .3)[1], B.w[T[cut_.nearest(Q, P, T, .3)[0]]]); wf = bone(np.array([[c[0], low + .01, c[1] - .02]])); out = [shape(B.put(BD.IDLE, X_, np.repeat(wf, len(X_), 0)), T_, X_[:, [0, 2]] + X_[:, 1:2], np.repeat(wf, len(X_), 0), s.mat(wood), mt, wear=.75)]
    for f, lean, wide in ((.70, 0., .026), (.36, .75, .022)):
        zc = z0 + (z1 - z0) * f; k = int(np.argmin(abs(zz - zc))); o = np.array([m[k], y1 + .004, zc]); a = np.linspace(-1, 1, 25) * np.pi * .5; up = unit(np.array([0, 1., lean])); D = np.sin(a)[:, None] * np.array([1., 0, 0]) + np.cos(a)[:, None] * up; t, w, l = cut_.rays(o + D * .16, -D, P, T, .16); r = np.where(t >= 0, .16 - l, 0); r = np.maximum(gf(r, 1.2, mode='nearest'), r) + .0008; r[[0, -1]] = np.maximum(r[[0, -1]], h[k] + .0004); C = o + D * r[:, None]
        C = np.concatenate([[C[0] - [0, .009, 0]], C, [C[-1] - [0, .009, 0]]]); D = np.concatenate([D[:1], D, D[-1:]]); ax = unit(np.cross(np.array([1., 0, 0]), up)); Q, t, u, i = strip(C, D, np.repeat(ax[None], len(C), 0), wide, .0022); w = np.einsum('ij,ijk->ik', cut_.nearest(C, P, T, .2)[1], B.w[T[cut_.nearest(C, P, T, .2)[0]]]); w[[0, 1, -2, -1]] = wf; w = w[i]; out.append(shape(B.put(BD.IDLE, Q, w), t, u, w, s.mat(lea), mt, wear=.7))
    return join(*out)


def cut(S, B):
    hab = Fabric('habit', 'fulled', dye=(.079, .060, .045), dye2=(.135, .109, .084), wear=.8, weight=520, bend=4., hem=2., mend=.6, salt=.35)
    cap = Fabric('cape', 'fulled', dye=(.069, .053, .040), dye2=(.118, .095, .073), wear=.7, weight=500, bend=4., hem=1.6, mend=.3)
    grey = Fabric('greyer cloth', 'twill', dye=(.155, .130, .105), wear=.7); sack = Fabric('sackcloth', 'linen', dye=(.225, .165, .095), dye2=(.30, .23, .14), wear=.75); yarn = Fabric('pale yarn', 'cord', dye=(.30, .24, .165)); boiled = Fabric('boiled leather', 'leatherworn', dye=(.040, .020, .010), dye2=(.085, .046, .024), wear=.7); iron = Fabric('iron', 'metal', dye=(.105, .10, .095), rough=.55)
    rope = Fabric('rope', 'cord', dye=(.36, .31, .22), dye2=(.22, .18, .12), wear=.7); wood = Fabric('olive wood', 'horn', dye=(.085, .050, .026)); lea = Fabric('sandal leather', 'leatherworn', dye=(.060, .030, .014), dye2=(.110, .062, .032), wear=.8)
    w = B.waist_y; S.learn, S.slow, S.wear, S.still = w - 14., 130, (), True; S.even = {3: 9., 4: 7.}; S.girt, S.robe = (0, 2), w - 4.          # girt: what hangs from the rope hangs on the habit, under the cape
             # what hangs below the hips learns to walk, kneel and climb from his legs; the rest stays as it was sewn
    # no second tunic: the Rule lets those have one who wish it, the island is warm, and next to nothing of it would show. It was tried, and each time the habit rolled its front up under the chest
    # two and a half metres round the hem, and nothing taken in at the waist: from shoulder to ground it hangs straight
    S.part('habit'); f, b = robe(S, B, hab, 2, 22., 7.5, 5., 52., w - 6., 2.4, 9.0, 3.0, 1.5, 6., 'habit '); blocks.sleeves(S, B, hab, f, b, layer=2, ease=22, cuff=17., long=3., name='habit sleeve')
    S.late, S.shake = True, .25; y = w + 2.; S.belt(y, 1.8, press=750, layers=(0, 2))          # round the habit; the cape hangs over it, free
    S.solid(solids.drawcord, y, rope, 'habit', thick=12., layers=(0, 2), ends=((6., 40.), (9., 56., 3)), knot=1.3, turns=.030)
    # his mends, each with its reason: he kneels (both knees), writes (right forearm on the desk), sits; the long tear is the boat's. Small even stitches, like his writing
    k = B.knee_y; el = -(B.arm * .74)
    S.solid(solids.patch, 'habit front', (-12.5, k + 1.), (10., 12.), grey, 'habit', yarn, turn=4.); S.solid(solids.patch, 'habit front', (12., k + .5), (9., 10.5), sack, 'habit', yarn, turn=-6., seed=5)
    S.solid(solids.patch, 'habit back', (3., B.crotch_y + 13.), (17., 13.), grey, 'habit', yarn, turn=-3., seed=7); S.solid(solids.patch, 'habit sleeve R', (0., el), (8.5, 11.), sack, 'habit', yarn, turn=5., seed=9)
    S.solid(solids.stitches, 'habit front', [[(19.5, k + 33.), (20.6, k + 24.), (19.8, k + 14.)]], yarn, 'habit', long=.7, gap=.45, uneven=.25, seed=11)
    S.solid(solids.pouch, y, -52, boiled, 'habit', width=4.2, high=16., deep=2.6, flap=.30); S.solid(solids.dagger, y, 58, boiled, 'habit', grip=wood, metal=iron, long=11., tilt=8., pommel=False)
    S.part('cape', off=True); nk = B.neck + 13.; round_neck(S, B, cap, 3, nk, 37., 'cape '); round_neck(S, B, cap, 4, nk + 1., 8., 'hood ', up=15., back=25., side=8.)          # side: a hood that went over the ends of the shoulders stood up there like two wings as soon as his arms hung down
    n = B.neck_y; S.solid(toggle, n - 6., wood, rope, 'cape'); S.solid(cross, n - 3., n - 21., 7., wood, rope, 'cape')
    S.part('sandals')
    for q in 'LR': S.solid(sandal, q, wood, lea, 'sandals')
