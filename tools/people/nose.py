"""A nose built from what stands under its skin (docs/research/NOSE-ANATOMY.md), for whoever needs a truer one than the base's own shapes can give.

Why: Jessie, 25 Dec 2026, of Mateo: "Fix that nose, look at nose Anatomy and find a way to make it look like a realistic version of the reference". The base's
nostrils are dents two millimetres deep, its wings are flat sheets and its tip is one ball. Here the parts are solids, joined softly or sharply as in life:

    roof      the two nasal bones and the side cartilages under them: a narrow top with two soft edges and sides that run out into the cheek
    tip       the two bent cartilages, a dome on each side, and the plane that turns under from them
    wings     no cartilage at all: thick rolled lobes, set off from the side wall and the cheek by a groove
    column    between the nostrils, hanging a little lower than the wings
    nostrils  real openings with a rounded rim, a teardrop from below, going up a centimetre

The skin of the finished head is laid on these solids; the points round each nostril (the base has them in rings) become its rim and its walls. All in millimetres:
u out from the middle, v up from the middle of the eyes, z forward from the root of the nose. build(P, I, eyes, part, N) moves P (metres) in place."""
import numpy as np
from scipy.sparse import diags, identity
from scipy.sparse.linalg import spsolve
from scipy.sparse.csgraph import dijkstra
from scipy.interpolate import RBFInterpolator, PchipInterpolator
from scipy.ndimage import map_coordinates
import sculpt as K

S, g = K.S, K.g
RIM = 6                                      # the ring that is the edge of the nostril; those inside it are its walls


def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def at(v, t): t = np.array(t, float); o = np.argsort(t[:, 0]); return np.interp(v, t[o, 0], t[o, 1])


def cone(p, a, b, ra, rb):
    """a rod from a to b, ra thick at one end and rb at the other"""
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip((p - a) @ d / (d @ d), 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1) - ra - (rb - ra) * t


def egg(p, c, r, yaw):
    """an egg, its long way (r[0]) forward and, by yaw degrees, in towards the middle"""
    y = np.radians(yaw); q = p - np.array(c, float); f = np.array([-np.sin(y), 0, np.cos(y)]); s = np.array([np.cos(y), 0, np.sin(y)]); q = np.stack([q @ f, q[:, 1], q @ s], 1); r = np.array(r, float)
    k0 = np.linalg.norm(q / r, axis=1); return k0 * (k0 - 1) / np.maximum(np.linalg.norm(q / r ** 2, axis=1), 1e-9)


class Solid:
    """how far a place lies outside the nose (less than 0: inside)"""
    def __init__(s, N, face):
        t = np.array(N['side'], float)[::-1]; s.N, s.face = dict(N, line=lambda v: line(np.clip(v, t[0, 0], t[-1, 0]))), face; line = PchipInterpolator(*t.T)
        if 'below' in N: b = np.array(N['below'], float); b = np.r_[b, b[b[:, 0] > 0] * [-1, 1, 1]]; s.below = RBFInterpolator(b[:, :2], b[:, 2], kernel='thin_plate_spline', smoothing=N.get('below_soft', .3))

    def __call__(s, p):
        N = s.N; p = p.copy(); p[:, 0] = np.sqrt(p[:, 0] ** 2 + .04); u, v, z = p.T; T = N['line'](v); a = at(v, N['top']); w = at(v, N['walls'])
        top = (z - T) * .86; wall = (u - a + (z - T) * w) / np.sqrt(1 + w * w); roof = smax(top, wall, N['edge']); roof = smax(roof, (N['roof_to'] - v), 5)
        t = N['tip']; tip = cone(p, (0, t['v'], t['z']), (t['u'], t['v'] + t.get('lift', 0), t['z']), t['r'], t['r']); body = smin(roof, tip, N['soft_tip'])
        q = N['wing']; wing = egg(p, q['at'], q['r'], q['yaw']); body = smin(body, wing, np.interp(z, [q['at'][2], q['at'][2] + q['r'][0]], q['groove']))
        if 'below' in N: body = smax(body, s.below(np.c_[u, np.clip(z, -6, 24)]) - v, N['roll']); dep, wid = N.get('moat', (0., 1.)); return smin(body, s.face(u, v, z) + dep * np.exp(-(wing / wid) ** 2) * S(-28, -33, v) * S(-48.5, -45, v) * S(12, 16, u), at(v, N['cheek']))          # the whole underside given as one sheet: tip, column, sill and wing run into each other
        under = (at(z, N['rim']) - N.get('hang', 0.) * S(*N.get('hang_at', (13., 17.)), u) - v) + 9 * S(*N.get('free', (4.5, 1.5)), u); body = smax(body, under, N['roll'])                          # everything ends below in the edge of the wings
        c = N['column']; col = np.min([cone(p, (0, *a_[:2]), (0, *b_[:2]), a_[2], b_[2]) for a_, b_ in zip(c[:-1], c[1:])], axis=0); body = smin(body, col, N.get('soft_column', 3.))
        f = s.face(u, v, z); return smin(body, f, at(v, N['cheek']))

    def out(s, p, h=.05): d = s(p); return d, np.stack([(s(p + h * e) - s(p - h * e)) / (2 * h) for e in np.eye(3)], 1)


POLE = 8279, 5273                            # the innermost point of each nostril on the shared head (same place in everybody)


def build(P, I, eyes, part, N, pole=POLE, say=True):
    one, inv, A = K.rough_net(I, P); q = P[one] * 1000; q[:, 1] -= eyes[0, 1] * 1000; skin = part[one] == 0

    class H: pass
    h = H(); h.P, h.I, h.eyes, h.part = P, I, eyes, part; q[:, 2] -= K.profile(h, np.array([0.]))[0]; start = q.copy(); sg = np.sign(q[:, 0]); sg[np.abs(q[:, 0]) < 1e-3] = 0; u, v = np.abs(q[:, 0]), q[:, 1]
    # the face as it would be with no nose on it: a smooth sheet through the cheeks, the lip and the brow round it
    b = at(v, N['bed']); ring = skin & (q[:, 2] > -34) & (((u > b + 1.5) & (u < b + 13) & (v < 0) & (v > -56)) | ((u < 14) & (v < N['foot'] - 1) & (v > N['foot'] - 9))) & ~((v > -14) & (u < 34) & (v > -20 + .8 * (34 - u))); m = np.flatnonzero(ring)
    X = np.c_[u, v][m]; X = np.concatenate([X, X * [-1, 1]]); Y = np.tile(q[m, 2], 2); _, o = np.unique(np.round(X, 1), axis=0, return_index=True); bed = RBFInterpolator(X[o], Y[o], kernel='thin_plate_spline', smoothing=8., neighbors=90)
    Vg, Ug = np.mgrid[-58:6.1:.5, 0:34.1:.5]; sheet = bed(np.c_[Ug.ravel(), Vg.ravel()]).reshape(Ug.shape); gv, gu = np.gradient(sheet, .5); tilt = np.sqrt(1 + gu * gu + gv * gv)
    def face(u, v, z): c = [(np.clip(v, -58, 6) + 58) * 2, np.clip(u, 0, 34) * 2]; return (z - map_coordinates(sheet, c, order=1, mode='nearest')) / map_coordinates(tilt, c, order=1, mode='nearest')
    body = Solid(N, face)
    # which points belong to the nose, fading out over the cheek; the eye's corner and the lip keep theirs
    reach = S(b + 5, b, u) * S(N['foot'] - 3.5, N['foot'] + .5, v) * S(7, -1, v) * skin * (q[:, 2] > -22); fixed = np.full((len(q), 3), np.nan)
    ringof = np.full(len(q), 99)
    for j in pole:
        j = inv[j]; d = dijkstra(A, indices=j, unweighted=True, limit=RIM + 1); s_ = np.sign(q[j, 0]); C = np.array(N['nostril'], float); mid = C.mean(0); an = np.arctan2(C[:, 1] - mid[1], C[:, 0] - mid[0]); r_ = np.linalg.norm(C - mid, axis=1); o = np.argsort(an); an, r_ = an[o], r_[o]; an3, r3 = np.concatenate([an - 2 * np.pi, an, an + 2 * np.pi]), np.tile(r_, 3)
        edge = PchipInterpolator(an3, r3); e0 = q[d == RIM]; cu, cz = np.abs(e0[:, 0]).mean(), e0[:, 2].mean(); sc = np.array([np.ptp(np.abs(e0[:, 0])), np.ptp(e0[:, 2])]) / np.ptp(C, axis=0)
        for r, inn, up in N['walls_in']:
            k = np.flatnonzero(d == r) if r else np.array([j]); ringof[k] = r; th = np.arctan2((q[k, 2] - cz) / sc[1], (np.abs(q[k, 0]) - cu) / sc[0]); R = edge(th) * inn; uu, zz = mid[0] + R * np.cos(th), mid[1] + R * np.sin(th)
            # the edge lies on the underside of the solid; the walls go up from there
            z_ = mid[1] + (zz - mid[1]) / max(inn, .5); Q = np.c_[mid[0] + (uu - mid[0]) / max(inn, .5), at(z_, N['rim']) - 1.3 * S(6.5, 4.5, mid[0] + (uu - mid[0]) / max(inn, .5)), z_]
            for _ in range(8): d_, G = body.out(Q); Q -= (d_.clip(-1, 1) * .8)[:, None] * G / (np.linalg.norm(G, axis=1)[:, None] + 1e-9)
            if r == RIM: uu, zz = Q[:, 0], Q[:, 2]
            vv = Q[:, 1] if inn > .8 else Q[:, 1] * inn + np.mean(Q[:, 1]) * (1 - inn)
            fixed[k] = np.c_[(uu - up * N['lean'][0]) * s_, vv + up, zz - up * N['lean'][1]]
    held = ~np.isnan(fixed[:, 0]); far = reach <= 0; n = len(q); L = identity(n) - A
    # first everything between goes along evenly, then the skin settles on the solid
    f = np.flatnonzero(~held & ~far); D = np.zeros((n, 3)); D[held] = fixed[held] - q[held]; LL = L.tocsr()[f]; Lff = LL[:, f].tocsc(); D[f] = np.stack([spsolve(Lff, -(LL @ D)[:, i]) for i in range(3)], 1); q += D
    for it in range(N.get('rounds', 26)):
        d, G = body.out(np.c_[np.abs(q[f, 0]), q[f, 1:]]); G[:, 0] *= np.where(sg[f] == 0, 0, sg[f]); G /= np.linalg.norm(G, axis=1)[:, None] + 1e-9
        t = (A @ q)[f] - q[f]; t -= (t * G).sum(1)[:, None] * G; q[f] += (t * (.45 if it < N.get('rounds', 26) - 4 else .1) - G * (d * .8).clip(-1.5, 1.5)[:, None]) * reach[f][:, None]; q[sg == 0, 0] = 0
    if say: d = body(np.c_[np.abs(q[f, 0]), q[f, 1:]]); w = reach[f] > .95; print('nose: %d points, the skin lies within %.2f mm of the solid (worst %.2f), moved by at most %.1f mm' % (len(f), np.abs(d[w]).mean(), np.abs(d[w]).max(), np.linalg.norm(q - start, axis=1).max()))
    P[:] = P + ((q - start) / 1000)[inv] * (np.abs(q - start).max(1) > 1e-6)[inv][:, None]; return body


def dark(M, L, pole=POLE, wide=0., edge=1.):
    """the inside of the nostrils in the skin's picture: warm and dark, deep brown-red at the edge and nearly black within (skin.py's marks call it)"""
    a = M.a; one, inv, A = K.rough_net(a['I'], a['P0']); w = np.zeros(len(one)); e6, e7 = edge if isinstance(edge, tuple) else (edge, edge); deep = np.interp(np.arange(9), [0, 4, 5, 6, 7, 8], [1, .90 + .10 * wide, .58 + .38 * wide, (.24 + .38 * wide) * e6, (.08 + .10 * wide) * e7, 0])          # edge: how much of it the rim gets, or (the rim, the skin round it): with 0 for the second nothing outside the opening is dark, or it looks drawn round; wide: 1 for an opening one looks into from the front, dark right to its edge
    for j in pole: d = dijkstra(A, indices=inv[j], unweighted=True, limit=8); k = np.isfinite(d); w[k] = np.maximum(w[k], deep[d[k].astype(int)])
    T = a['I'][a['part'][a['I'][:, 0]] != 1]; q = L.raster(a['UV'], T, a['S'], a['S'], w[inv][:, None])[0][a['m']][:, 0] * a['sk']; M.c += q[:, None] * [-1.7, -2.5, -2.6]; M.R += .25 * q; M.H *= 1 - q


# A young man's straight nose, Mateo's off Jessie's sheet (side view, one picture element .445 mm). Others change what is theirs
STRAIGHT = dict(
    side=[(14.2, 5.3), (9.5, 3.6), (6, 2.6), (3, 1.2), (0, .5), (-2.5, 1.5), (-5, 3.0), (-8, 5.2), (-10, 6.9), (-12, 8.3), (-14, 9.3), (-18, 11.4), (-22, 13.5), (-24, 15.0), (-26, 16.8), (-28, 18.1), (-30, 18.6), (-36, 18.)],         # the ridge: height, how far forward (a slight rise at 11, a slight dip at 22)
    top=[(4, 5.5), (0, 4.7), (-4, 4.9), (-9, 4.9), (-15, 4.3), (-21, 3.5), (-28, 5.2), (-34, 5.6)], walls=[(4, 1.2), (0, .8), (-8, .66), (-16, .70), (-24, .56), (-34, .5)], edge=2.8, roof_to=-37,
    tip=dict(u=4.4, v=-33.3, z=16.2, r=4.6), soft_tip=5., wing=dict(at=(10.3, -35.6, 2.2), r=(10, 8.0, 6.4), yaw=33, groove=(2.0, 7.)),
    rim=[(18, -45), (15.5, -43.2), (13.4, -41.6), (11, -41.3), (8, -40.9), (4, -41.7), (0, -43.0), (-3, -43.7), (-7, -43.8)], roll=2.2, column=[(-36.4, 15.0, 4.3), (-40.3, 10., 4.3), (-41.2, 6.5, 4.3), (-41.7, 3., 4.4)],
    nostril=[(5.0, 9.3), (6.4, 12.4), (8.9, 10.8), (11.2, 6.5), (11.6, 2.9), (9.9, .5), (7.2, 1.0), (5.2, 4.2)], lean=(.10, .25),
    walls_in=[(6, 1., 0.), (5, .84, .7), (4, .74, 2.4), (3, .68, 4.8), (2, .52, 7.2), (1, .28, 8.8), (0, 0., 9.4)],
    cheek=[(4, 6), (-10, 6), (-22, 4), (-28, 1.4), (-38, 1.0), (-42, 1.6), (-46, 3)], bed=[(6, 9), (0, 10.5), (-8, 13), (-16, 17), (-24, 20), (-32, 21.5), (-40, 20.5), (-44, 17), (-50, 12)], foot=-46.5)

# The nose Mateo has now. Jessie of the straight one: "lol he still looks like he got a nose job from Turkey" (25 Dec 2026). What gave it away: a ridge dead straight and
# narrow, a dip above the tip, the tip a small ball that points up, wings drawn in, and all of it short (45 mm from root to foot; grown men have about 52). Three judges
# who did not know which was which called only that one operated. Here the ridge starts broad on the bone, stands a little proud a third of the way down and then only gets
# flatter, so nothing dips; it is longer, the tip is full and hangs by a millimetre, a crease sets the wings off, and bend() takes it a hair to one side.
PROUD = dict(STRAIGHT,
    side=[(14.2, 5.3), (9.5, 3.6), (6, 2.6), (3, 1.2), (0, 0.6), (-2.5, 1.32), (-5, 2.73), (-7.5, 4.58), (-10, 6.46), (-12.5, 8.24), (-15, 9.79), (-17.5, 11.19), (-20, 12.47), (-22.5, 13.72), (-25, 14.96), (-27.5, 16.19), (-30, 17.37), (-32.5, 18.32), (-35, 18.82), (-39.9, 18.5), (-43.4, 17.5)],
    top=[(4, 5.8), (0, 5.3), (-4, 5.5), (-9, 6), (-14, 5.9), (-20, 5.2), (-26, 5), (-31, 5.4), (-37, 5.5)], edge=3.7, roof_to=-40.4, foot=-48.9,
    tip=dict(u=5, v=-36.4, z=15.25, r=4.2), soft_tip=6.5, wing=dict(at=(11.1, -38, 1.8), r=(10, 8.2, 6.6), yaw=30, groove=(1.2, 4.4)),
    rim=[(18, -48.3), (15.5, -47.8), (13.4, -45.5), (11, -43.95), (8, -42.7), (4, -42.9), (0, -45.1), (-3, -46), (-7, -46.2)],
    column=[(-40, 14.3, 4.3), (-43.2, 10.4, 4), (-43.1, 6.5, 3.9), (-42.8, 3, 4.1)], nostril=[(4.6, 9.6), (5.6, 13.2), (7.7, 12.4), (10.2, 8.2), (11.2, 3.4), (9.8, 0.6), (7.1, 0.7), (5, 3.8)],
    bed=[(6, 9), (0, 10.5), (-8, 13), (-16, 17), (-24, 20.5), (-34.4, 22), (-42.4, 21), (-46.4, 17.5), (-52.4, 12)], cheek=[(4, 6), (-10, 6), (-22, 4.5), (-30.4, 1.8), (-40.4, 1.1), (-44.4, 1.7), (-48.4, 3)])


def bend(P, eyes, part, mm):
    """hardly any grown nose stands dead straight: the bones go a hair to one side and the tip comes back"""
    x, y, z = P.T; v = (y - eyes[0, 1]) * 1000; u = np.abs(x) * 1000; P[:, 0] += mm / 1000 * g(v, -17, 9) * S(24, 9, u) * (z > .06) * (part == 0)
