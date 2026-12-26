"""Lisuna's body, made anew on her own mesh:   python tools/leads/body_shape.py <mhb.json> <lead.bin before> <out folder>

Why (Jessie, 25 Dec 2026): "Fix the arms and cleavage area", then "Improve her body model it's kind of deformed and underdeveloped". Seen in plain clay the
supplied sculpt had thighs as wide as her shoulders, forearms like pipes, a lumpy waist and a notch for an armpit: it was made to stand under one long dress.

What: her face, neck ring, hands, feet, bones, weights and the way her skin is laid out flat all stay. Only where her skin lies changes: it is drawn onto the
public-domain body everyone in the game is mixed from (MakeHuman's, game/mh-data.js), mixed for a grown young woman who climbs, rows and carries, each limb set
on her own joints; then what that mesh is too coarse for is modelled by hand (shape(): collar bones, shoulder caps, upper and lower arm, blades, the furrow of
the back, ribs, navel, knees, calves). Her chest is always under cloth: it is an even, plain shape, for the cloth to lie on.
Measures aimed at: a woman of 1.60 m, about 54 kg, trained (ANSUR 1988 women, near the 35th of a hundred in stature): upper arm 27 cm round, forearm 23.5, wrist
15, waist 68, hips 92, thigh 54, calf 34.5  [S for the survey's middle women, G for her].
Writes body.npz: every point of lead.bin's skin block, moved."""
import base64, json, os, sys
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.spatial import cKDTree
b64 = lambda s, t: np.frombuffer(base64.b64decode(s), t); G = np.array([-1., 1., -1.]); S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
MIX = {'macro/caucasian-female-young': .55, 'macro/african-female-young': .45, 'uni/female-young-maxmuscle-averageweight': .42, 'uni/female-young-averagemuscle-minweight': .18, 'breast/averagecup-maxfirmness': .85, 'buttocks/buttocks-volume-decr': .15}
LEFT = dict(up=3, el=4, wr=19, hip=7, kn=8, an=22, clav=16); RIGHT = dict(up=5, el=6, wr=21, hip=9, kn=10, an=24, clav=17)
SHX, HPX = .1365, .1210   # Jessie, 25 Dec 2026: "Lisuna should have a triangle body shape, wider hips than her shoulders". Bone first: her shoulder joints 2 cm nearer her middle each, her hip joints 1.2 cm further out, so the thighs slope in to the knees as they do under a wide pelvis. "Make sure she still looks her age tho": she is 18, so the width is bone, high up at the hip, and her thighs, waist and arms stay lean
def frame(O): O = np.array(O, float); [O.__setitem__((j, 0), s * x) for j, s, x in ((3, -1, SHX), (5, 1, SHX), (7, -1, HPX), (9, 1, HPX))]; return O


def mix(M):
    P = b64(M['pos'], '<f4').reshape(-1, 3).astype(float).copy(); J = {k: np.array(v, float) for k, v in M['J'].items()}
    for n, w in MIX.items():
        v = M['t'][n]; P[b64(v[0], '<u2').astype(int)] += b64(v[1], '<i2' if v[3] == 16 else 'i1').reshape(-1, 3) * v[2] * w
        for q, d in M['JT'].get(n, {}).items(): J[q] += np.array(d) * w
    return P * G, {k: v * G for k, v in J.items()}


def nets(n, T):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); e = e[e[:, 0] != e[:, 1]]; A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A.data[:] = 1; return diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A


def normals(P, T):
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P); [np.add.at(N, T[:, i], f) for i in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1), 1e-15)[:, None]


def loop(P, W, T, lab):
    """one round of Loop's subdivision, whole mesh"""
    n = len(P); E, inv = np.unique(np.sort(T[:, [[0, 1], [1, 2], [2, 0]]], axis=2).reshape(-1, 2), axis=0, return_inverse=True); inv = inv.reshape(-1, 3); m = len(E); c = np.bincount(inv.ravel(), minlength=m)
    opp = coo_matrix((np.ones(len(T) * 3), (inv.ravel(), T[:, [2, 0, 1]].ravel())), (m, n)).tocsr(); X = np.c_[P, W]; mid = X[E[:, 0]] * .375 + X[E[:, 1]] * .375 + opp @ X * .125; k = c != 2; mid[k] = (X[E[k, 0]] + X[E[k, 1]]) / 2
    A = nets(n, T); d = np.bincount(E.ravel(), minlength=n); b = np.where(d > 0, 5 / 8 - (3 / 8 + np.cos(2 * np.pi / np.maximum(d, 1)) / 4) ** 2, 0); bd = np.zeros(n, bool); bd[E[k].ravel()] = 1; b[bd] = 0; X = X * (1 - b)[:, None] + (A @ X) * b[:, None]; X = np.r_[X, mid]
    a, q = T, inv + n; T2 = np.concatenate([np.stack(t, 1) for t in ((a[:, 0], q[:, 0], q[:, 2]), (q[:, 0], a[:, 1], q[:, 1]), (q[:, 2], q[:, 1], a[:, 2]), (q[:, 0], q[:, 1], q[:, 2]))]); return X[:, :3], X[:, 3:], T2


def carry(a, b, A, B):
    u, U = b - a, B - A; l, m = np.linalg.norm(u), np.linalg.norm(U); u, U = u / l, U / m; v = np.cross(u, U); c = u @ U; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); R = np.eye(3) + K + K @ K / (1 + c)
    return lambda P: A + ((P - a) + ((P - a) @ u)[:, None] * u * (m / l - 1)) @ R.T


def target(M, O):
    """the shared body as a grown woman, on Lisuna's joints. Returns points, normals, triangles, and which limb each point belongs to (0 trunk, 1 left arm, 2 right arm, 3 left leg, 4 right leg)"""
    P, J = mix(M); gr = M['ranges']['b0']; T = b64(M['idx'], '<u2')[gr[0]:gr[0] + gr[1]].reshape(-1, 3).astype(int)
    b1, b2, w2 = b64(M['bone'], 'u1').astype(int), b64(M['bone2'], 'u1').astype(int), b64(M['bw2'], 'u1') / 255.; W = np.zeros((len(P), 56)); W[np.arange(len(P)), np.minimum(b1, 55)] += 1 - w2; W[np.arange(len(P)), np.minimum(b2, 55)] += w2
    foot = P[:, 1].min(); k = (O[7][1] - 0) / (J['hpL'][1] - foot) * .985; to = lambda p: (np.asarray(p) - [0, foot, 0]) * k; P = to(P); J = {n: to(v) for n, v in J.items()}
    for _ in range(2): P, W, T = loop(P, W, T, None)
    A = nets(len(P), T)
    for _ in range(8): W = .4 * W + .6 * (A @ W)
    y = np.interp(P[:, 1], [-1, 0, J['hpL'][1] - .10, J['hpL'][1], J['shL'][1], J['neck'][1], 2], [-1, 0, O[7][1] - .10, O[7][1], O[3][1], O[13][1] + .040, 2 + O[13][1] - J['neck'][1]]); mz = (J['shL'][2] + J['hpL'][2]) / 2; trunk = np.stack([P[:, 0] * (1 - .095 * S(1.10, 1.27, y)), y, P[:, 2] - mz + np.interp(y, [.80, .90, 1.0, 1.10, 1.20, 1.28, 1.38], [.008, .030, .024, .024, .012, .022, .026])], 1)
    acc = np.zeros_like(P); tot = np.zeros(len(P)); part = []
    for q, B in (('L', LEFT), ('R', RIGHT)):
        sh, el, wr, hp, kn, an = (J[n + q] for n in ('sh', 'el', 'wr', 'hp', 'kn', 'an')); s = np.sign(O[B['up']][0]); f0 = 26 if q == 'L' else 41; SH, EL, WR = O[B['up']] + [s * .001, -.003, 0], O[B['el']] + [0, 0, 0], O[B['wr']].copy(); HP, KN, AN = O[B['hip']] + [-s * .010, 0, 0], O[B['kn']] + [0, 0, -.004], O[B['an']] + [0, 0, -.004]; w = 18 if q == 'L' else 20; toe = 23 if q == 'L' else 25; ar = W[:, [B['up'], B['el'], w, B['wr'], *range(f0, f0 + 15)]].sum(1); lg = W[:, [B['hip'], B['kn'], B['an'], toe]].sum(1); part += [ar, lg]
        for bones, go in (((B['up'],), carry(sh, el, SH, EL)), ((B['el'], w, B['wr'], *range(f0, f0 + 15)), carry(el, wr, EL, WR)), ((B['hip'],), carry(hp, kn, HP, KN)), ((B['kn'], B['an'], toe), carry(kn, an, KN, AN))): c = W[:, bones].sum(1); acc += c[:, None] * go(P); tot += c
    V = acc + (1 - tot)[:, None] * trunk; V[:, 1] += np.interp(np.abs(V[:, 0]), [0, .045, .06, .08, .10, .12, .15, .19], [.055, .053, .052, .044, .034, .024, .011, 0]) * S(1.225, 1.315, V[:, 1]) * (1 - tot * .3); lab = np.argmax(np.stack([np.maximum(1 - tot, .15), part[0], part[2], part[1], part[3]], 1), 1); return V, T, lab, W


def read(folder):
    L = json.load(open(folder + '/lead.json')); raw = open(folder + '/lead.bin', 'rb').read(); b = L['blocks']; V = np.frombuffer(raw[b['skin'][0]:sum(b['skin'])], 'u1').reshape(-1, 48); I = np.frombuffer(raw[b['skinI'][0]:sum(b['skinI'])], '<u2').reshape(-1, 3).astype(int); return L, raw, V, I


def girths(V, lab, O):
    """each limb's thickness, brought to the tape: how much wider or narrower at each height, about the bone"""
    X = V.copy()
    for i, B, tab in ((1, LEFT, ARM), (2, RIGHT, ARM), (3, LEFT, LEG), (4, RIGHT, LEG)):
        a = (B['up'], B['el'], B['wr']) if i < 3 else (B['hip'], B['kn'], B['an']); ys = [O[j][1] for j in a][::-1]; m = lab == i; y = V[m, 1]; c = np.stack([np.interp(y, ys, [O[j][q] for j in a][::-1]) for q in (0, 2)], 1); h, k = zip(*tab); f = np.interp(y, h, k)[:, None]; X[m] = np.c_[c[:, 0], y, c[:, 1]] + ((V[m][:, [0, 2]] - c) * f)[:, [0, 0, 1]] * [1, 0, 1]
    return X


# height above the ground, and how much wider than the shared body
ARM = [(.79, 1.03), (.90, 1.07), (.97, 1.10), (1.02, 1.08), (1.10, 1.06), (1.17, 1.02), (1.23, .97), (1.28, .95)]
LEG = [(.08, 1.05), (.12, 1.07), (.32, 1.11), (.45, 1.06), (.60, 1.00), (.72, .985), (.80, 1.0)]


HIPS = [.46, .58, .70, .80, .87, .93, .98, 1.04, 1.10], [0, .010, .070, .160, .190, .150, .095, .050, 0]


def shape(P, N, lab, O):
    """what the shared body is too coarse for, by hand, in metres; x is taken without its sign: both sides alike"""
    ax = np.abs(P[:, 0]); y, z = P[:, 1], P[:, 2]; Q = np.c_[ax / (1 - (1 - SHX / .157) * S(1.10, 1.27, y)), y, z]; fr, bk = S(.1, .6, -N[:, 2]), S(.1, .6, N[:, 2]); up = S(-.2, .4, N[:, 1]); out = S(.1, .7, N[:, 0] * np.sign(P[:, 0])); inn = S(.1, .7, -N[:, 0] * np.sign(P[:, 0])); D = np.zeros(len(P))
    arm, leg = (lab == 1) | (lab == 2), (lab > 2)
    def line(pts, s, a, w=1., d3=False):
        nonlocal D; pts = np.array(pts, float); k = [0, 1, 2] if pts.shape[1] == 3 else [0, 1]; X = Q[:, k]; d = np.full(len(X), 9.)
        for p, q in zip(pts[:-1], pts[1:]): u = q - p; f = np.clip((X - p) @ u / (u @ u), 0, 1)[:, None]; d = np.minimum(d, np.linalg.norm(X - p - f * u, axis=1))
        D += a * np.exp(-(d / s) ** 2) * w
    def spot(c, s, a, w=1.): nonlocal D; c = np.array(c, float); D += a * np.exp(-(((Q[:, :len(c)] - c) / s) ** 2).sum(1)) * w
    t = ~arm
    # collar bones, the pit of the throat, the hollows over and under
    CL = [(.016, 1.314), (.045, 1.322), (.080, 1.331), (.112, 1.332), (.146, 1.342)]
    line(CL, .0085, .0046, fr); line([(.045, 1.348), (.085, 1.356)], .014, -.0045, np.maximum(fr, up) * (z < .045)); line([(.075, 1.306), (.125, 1.300)], .015, -.0032, fr); spot((0, 1.322), (.010, .012), -.0045, fr)
    line([(0, 1.30), (0, 1.235)], .010, -.0012, fr); line([(.0, 1.300), (.11, 1.285)], .022, .0010, fr)
    # shoulder cap and the arm
    A = np.interp(y, [O[19][1], O[4][1], O[3][1]], [abs(O[19][0]), abs(O[4][0]), abs(O[3][0])]); Z = np.interp(y, [O[19][1], O[4][1], O[3][1]], [O[19][2], O[4][2], O[3][2]])
    lat = np.where(arm | (ax > SHX - .007), S(-.012, .030, ax - A), 0); fa, ba = np.where(arm, S(.0, .024, Z - z), 0), np.where(arm, S(.0, .024, z - Z), 0); g = lambda m, s: np.exp(-((y - m) / s) ** 2)
    D += .0028 * lat * g(1.248, .040) + .0012 * lat * g(1.285, .020) - .0022 * lat * g(1.168, .022)
    D += .0030 * fa * g(1.120, .038) - .0016 * fa * g(1.185, .020) - .0022 * fa * g(1.030, .016) + .0032 * ba * g(1.165, .042) - .0018 * ba * g(1.085, .022)
    el = O[4]; spot((abs(el[0]) + .002, el[1] - .002, el[2] + .036), (.013, .016, .02), .0032, arm); spot((abs(el[0]) + .017, el[1] + .004, el[2] + .030), (.008, .012, .014), -.0018, arm); spot((abs(el[0]) - .014, el[1] + .004, el[2] + .030), (.008, .012, .014), -.0018, arm)
    D += np.where(arm, .0026 * S(.004, .03, ax - A) * g(.985, .030) + .0018 * S(.004, .03, A - ax) * g(.965, .034), 0)
    # the back: furrow, the long muscles beside it, blades, the two dimples
    line([(0, 1.290), (0, .940)], .017, -.0046 * (.55 + .45 * S(1.22, 1.08, y) * S(.93, 1.0, y)), bk * t); line([(.036, 1.150), (.034, .955)], .021, .0034, bk * t); spot((.040, .912), (.011, .012), -.0026, bk * t)
    line([(.066, 1.285), (.062, 1.215), (.080, 1.168)], .018, .0024, bk * t); line([(.044, 1.280), (.041, 1.200)], .017, -.0016, bk * t); line([(.080, 1.300), (.142, 1.326)], .018, .0020, np.maximum(bk, up * (z > .04)) * t); spot((.100, 1.225), (.030, .034), .0022, bk * t); line([(.088, 1.146), (.122, 1.165)], .020, -.0016, bk * t); line([(.105, 1.150), (.080, 1.040)], .024, .0022, (bk + out * .5) * t)
    # ribs' edge, the belly's middle line and its two long muscles, navel, the crest of the hip
    line([(.014, 1.118), (.030, 1.098), (.054, 1.074), (.084, 1.052), (.108, 1.040)], .020, .0015 * (1 - .4 * S(.03, .06, ax)), fr * t); line([(.034, 1.066), (.074, 1.030)], .022, -.0009, fr * t); line([(0, 1.105), (0, 1.020)], .0125, -.0009, fr * t); line([(.063, 1.050), (.068, .985)], .018, -.0007, fr * t)
    # Jessie: "Thinner waist, a little bit more belly fat and breast". The flesh lies low on the belly, below the navel, and a little at the sides over the hip bone; the navel sinks into it
    spot((0, .950), (.085, .042), .0095, fr * t); spot((0, 1.020), (.070, .040), .0035, fr * t); line([(.095, .975), (.125, .955)], .026, .0035, (fr * .6 + out) * t)
    spot((0, .996), (.0066, .0080), -.0105, fr * t); spot((0, 1.009), (.012, .0045), .0014, fr * t); line([(.070, .945), (.118, .985)], .014, .0024, (fr + out) * t)
    # thigh, knee, calf, shin
    K = O[8]; kx = abs(K[0]); lg = leg.astype(float); Zl = np.interp(y, [.09, K[1], O[7][1]], [O[22][2], K[2], O[7][2]])
    spot((kx - .002, K[1] + .018, K[2] - .052), (.019, .022, .03), .0042, lg * fr); spot((kx + .026, K[1] + .020, K[2] - .040), (.010, .018, .03), -.0024, lg * fr); spot((kx - .028, K[1] + .018, K[2] - .040), (.010, .018, .03), -.0024, lg * fr); spot((kx, K[1] - .034, K[2] - .045), (.012, .012, .03), .0026, lg * fr)
    spot((kx - .032, K[1] + .062, K[2] - .032), (.018, .026, .03), .0038, lg); spot((kx + .034, K[1] + .085, K[2] - .028), (.016, .034, .03), .0024, lg); line([(kx + .060, .72), (kx + .048, .52)], .012, -.0016, lg * out)
    spot((kx - .020, .335, K[2] + .050), (.022, .046, .04), .0038, lg * bk); spot((kx + .022, .350, K[2] + .048), (.020, .040, .04), .0030, lg * bk); line([(kx, .400), (kx + .002, .300)], .008, -.0018, lg * bk); spot((kx, K[1] + .004, K[2] + .045), (.020, .016, .03), -.0024, lg * bk); line([(kx + .024, K[1] + .05), (kx + .026, K[1])], .007, .0020, lg * bk); line([(kx - .024, K[1] + .05), (kx - .026, K[1])], .007, .0020, lg * bk)
    line([(kx - .006, .395), (kx - .010, .150)], .008, .0016, lg * fr)
    P = P + N * D[:, None]; ax = np.abs(P[:, 0]); w = np.interp(y, *HIPS) * S(.02, .12, ax) * t; P[:, 0] *= 1 + w; wa = t * np.interp(y, [.95, 1.00, 1.045, 1.09, 1.15], [0, .55, 1, .75, 0]); P[:, 0] *= 1 - .105 * wa; P[:, 2] += (.004 - P[:, 2]) * .045 * wa; P[:, 2] += np.where(P[:, 2] > 0, 1, 0) * np.interp(y, [.70, .80, .90, .98], [0, .004, .004, 0]) * S(.02, .08, P[:, 2]) * t      # wide hips, and as deep as such hips are
    return P


def chest(P):
    """what is always under cloth over her chest: 1 there"""
    return S(1.105, 1.135, P[:, 1]) * (1 - S(1.225, 1.255, P[:, 1])) * S(.02, -.03, P[:, 2]) * (1 - S(.13, .15, np.abs(P[:, 0])))


class Fit:
    """her own skin (points in one place joined) drawn onto the new body, limb by limb"""
    def __init__(s, V, T, lab):
        import bpy; from mathutils.bvhtree import BVHTree
        s.V, s.N, s.sets = V, normals(V, T), [(lab == i) | (lab == 0) | ((lab < 3) & (V[:, 1] > 1.14)) for i in range(5)]; s.near = [(cKDTree(np.c_[V[k], s.N[k] * .045]), np.flatnonzero(k)) for k in s.sets]; vl = V.tolist(); s.on = [BVHTree.FromPolygons(vl, T[k[T].all(1)].tolist()) for k in s.sets]

    def limb(s, W):
        arm = [W[:, [B['up'], B['el'], w, B['wr']]].sum(1) for B, w in ((LEFT, 18), (RIGHT, 20))]; leg = [W[:, [B['hip'], B['kn'], B['an'], q]].sum(1) for B, q in ((LEFT, 23), (RIGHT, 25))]; return np.argmax(np.stack([np.maximum(1 - sum(arm) - sum(leg), .15), *arm, *leg], 1), 1)

    def draw(s, X, T, W, n_it=14):
        """each point goes toward the nearest place that faces the same way, on the same limb; neighbours move together, less strictly each time round"""
        here = s.limb(W); A = nets(len(X), T)
        for it in range(n_it):
            n = normals(X, T); D = np.zeros_like(X); ok = np.zeros(len(X))
            for i, (t, ix) in enumerate(s.near):
                m = here == i; d, j = t.query(np.c_[X[m], n[m] * .045], k=5); j = ix[j]; w = 1 / (d ** 2 + 1e-6); w /= w.sum(1)[:, None]; q = (s.V[j] * w[..., None]).sum(1) - X[m]; nn = (s.N[j] * w[..., None]).sum(1); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; al = (q * nn).sum(1); D[m] = nn * al[:, None] * .85 + q * .15; ok[m] = S(.2, .6, (nn * n[m]).sum(1))
            D *= ok[:, None]
            for _ in range(max(3, int(40 * (1 - it / n_it)))): D = .35 * D + .65 * (A @ D)
            X = X + D * .9
        return X

    def settle(s, X, T, W, n_it=10, free=None):
        """each point exactly on the new body, the net evened out along it; small folds are opened first"""
        here = s.limb(W).tolist(); A = nets(len(X), T); free = np.ones(len(X)) if free is None else free
        def on(X): r = [s.on[h].find_nearest(x) for h, x in zip(here, X.tolist())]; return np.array([q[0] for q in r]), np.array([q[1] for q in r])
        for it in range(n_it):
            Y, M = on(X)
            if it in (0, 3, 6):
                f = np.cross(Y[T[:, 1]] - Y[T[:, 0]], Y[T[:, 2]] - Y[T[:, 0]]); f /= np.linalg.norm(f, axis=1)[:, None] + 1e-12; m = M[T].sum(1); m /= np.linalg.norm(m, axis=1)[:, None] + 1e-9; bad = (f * m).sum(1) < .3; h = np.zeros(len(X)); h[T[bad].ravel()] = 1
                for _ in range(4): h = np.maximum(h, (A @ h > 0) * .9999)
                h *= free
                if h.any():
                    for _ in range(40): Y = Y + (h * .8)[:, None] * (A @ Y - Y)
                    Y, M = on(Y)
            L = A @ Y - Y; L -= M * (L * M).sum(1)[:, None]; X = X + (Y + .45 * L - X) * free[:, None]
        Y, M = on(X); return X + (Y - X) * free[:, None]


def cover_pit(X, T, one, UV, W, c=(0, 1.222, -.082), r=.045, size=2048):
    """The sculpt had a deep pinched pocket in the middle of the chest (Jessie: "fix the ... cleavage area"). Its triangles are taken out and the hole is closed with
    new, even skin, which gets a small free place of its own in the picture"""
    from scipy.spatial import Delaunay; from leadkit import raster
    t = one[T]; k = (np.linalg.norm(X - c, axis=1) < r)[t].any(1); e = np.concatenate([t[k][:, [0, 1]], t[k][:, [1, 2]], t[k][:, [2, 0]]]); s = {tuple(q) for q in e.tolist()}; nx = {p: q for p, q in s if (q, p) not in s}; ring = [next(iter(nx))]
    while nx[ring[-1]] != ring[0]: ring.append(nx[ring[-1]])
    assert len(ring) == len(nx), 'one border'; R = X[ring]; n = len(ring)
    # laid out as a round disc (the border goes round it in step), filled with points an even way apart, each then in the middle of its neighbours
    l = np.linalg.norm(np.roll(R, -1, 0) - R, axis=1); th = 2 * np.pi * np.r_[0, np.cumsum(l)[:-1]] / l.sum(); rad = l.sum() / 2 / np.pi; rc = np.c_[np.cos(th), np.sin(th)] * rad; g = np.stack(np.meshgrid(np.arange(-rad, rad, .0085), np.arange(-rad, rad, .0074)), 2).reshape(-1, 2); g[:, 0] += (np.round((g[:, 1] + rad) / .0074) % 2) * .00425; g = g[np.linalg.norm(g, axis=1) < rad - .005]; m = len(g)
    q = np.r_[rc, g]; F = Delaunay(q).simplices; u, v = q[F[:, 1]] - q[F[:, 0]], q[F[:, 2]] - q[F[:, 0]]; cr = u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; F = F[np.abs(cr) > 1e-9]; up = cr[np.abs(cr) > 1e-9] < 0; F[up] = F[up][:, ::-1]
    from scipy.sparse import eye, csc_matrix; from scipy.sparse.linalg import splu
    Lp = (eye(n + m) - nets(n + m, F)).tocsr(); bnd = np.c_[R, W[ring]]; sol = splu(csc_matrix(Lp[n:][:, n:])).solve(-(Lp[n:][:, :n] @ bnd)); G3, gW = sol[:, :3], sol[:, 3:]
    e = {tuple(q) for q in np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]).tolist()}; assert all((i, (i + 1) % n) in e for i in range(n)), 'the patch meets the border all round, the right way about'
    keep_ = T[~k]; im, occ = raster(np.c_[UV[:, 0] / 65535., 1 - UV[:, 1] / 65535.], keep_, size, size, np.ones((len(UV), 1))); ppm = 1.0e3; side = int(np.ceil(np.ptp(q, axis=0).max() * ppm)) + 8; I = np.pad(np.cumsum(np.cumsum(occ.astype(int), 0), 1), ((1, 0), (1, 0))); free = I[side:, side:] - I[:-side, side:] - I[side:, :-side] + I[:-side, :-side]; at = np.argwhere(free == 0); assert len(at), 'no free place'; y0, x0 = at[0]
    px = (q - q.min(0)) * ppm + 4; uv = np.c_[(x0 + px[:, 0]) / size, (y0 + px[:, 1]) / size]
    print('pocket in the chest:', int(k.sum()), 'triangles out,', len(F), 'in, its place in the picture', x0, y0, side); nX = len(X); X = np.r_[X, G3]; W = np.r_[W, gW]; own = np.r_[ring, nX + np.arange(m)]; T = np.r_[keep_, F + len(one)]; return X, T, np.r_[one, own], np.r_[UV, uv * 65535.], W


def fineness(m):
    """how long an edge may be, by where it is: finest where her skin is looked at from close"""
    y, ax = m[:, 1], np.abs(m[:, 0]); r = np.where(y > .94, .0105, .0165); r = np.where((ax < .03) & (y > .96) & (y < 1.04) & (m[:, 2] < 0), .0050, r); return np.where(y < .13, .022, np.where((ax > .13) & (y < 1.22), np.maximum(r, .0115), r))


def refine(X, T, C, one, W, rounds=4):
    """edges that are too long are cut in half. X, W: joined points; T: triangles of the file's own points (which are doubled where the picture's islands meet);
    one: which joined point each is; C: the file's own columns (picture place), halved with them"""
    for _ in range(rounds):
        t = one[T]; e = np.sort(t[:, [[0, 1], [1, 2], [2, 0]]], axis=2).reshape(-1, 2); E, inv, cnt = np.unique(e, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1, 3); l = np.linalg.norm(X[E[:, 0]] - X[E[:, 1]], axis=1); cut = (l > fineness((X[E[:, 0]] + X[E[:, 1]]) / 2)) & (cnt == 2) & (E[:, 0] != E[:, 1])
        # the longest edge of a triangle with a cut edge is cut too, so no slivers are left
        for _ in range(6): lt = l[inv]; big = np.argmax(lt, 1); has = cut[inv].any(1); j = inv[np.arange(len(T)), big][has]; cut[j[cnt[j] == 2]] = True
        if not cut.any(): break
        num = np.full(len(E), -1); num[cut] = len(X) + np.arange(cut.sum()); X = np.r_[X, (X[E[cut, 0]] + X[E[cut, 1]]) / 2]; W = np.r_[W, (W[E[cut, 0]] + W[E[cut, 1]]) / 2]
        f = np.sort(T[:, [[0, 1], [1, 2], [2, 0]]], axis=2); q = cut[inv]; F, fi = np.unique(f[q], axis=0, return_inverse=True); fi = fi.ravel(); mid = np.full((len(T), 3), -1); mid[q] = len(C) + fi; own = np.zeros(len(F), int); own[fi] = num[inv[q]]; C = np.r_[C, (C[F[:, 0]] + C[F[:, 1]]) / 2]; one = np.r_[one, own]; out = [T[~q.any(1)]]
        for a, m in ((np.roll(T, -k, 1), np.roll(mid, -k, 1)) for k in range(3)):   # turned so that the first edge is the one that is cut (one cut), or the last is the one that isn't (two)
            n = (m >= 0); s = n[:, 0] & ~n[:, 1] & ~n[:, 2]; out += [np.c_[a[s, 0], m[s, 0], a[s, 2]], np.c_[m[s, 0], a[s, 1], a[s, 2]]]; s = n[:, 0] & n[:, 1] & ~n[:, 2]; out += [np.c_[m[s, 0], a[s, 1], m[s, 1]], np.c_[a[s, 0], m[s, 0], m[s, 1]], np.c_[a[s, 0], m[s, 1], a[s, 2]]]
        s = (mid >= 0).all(1); a, m = T[s], mid[s]; out += [np.c_[a[:, 0], m[:, 0], m[:, 2]], np.c_[m[:, 0], a[:, 1], m[:, 1]], np.c_[m[:, 2], m[:, 1], a[:, 2]], m]; T = np.concatenate(out)
    return X, T, C, one, W


def keep(X, W):
    """what stays hers as it was (1), what is new (0): neck, the rings where her hands begin, and her feet"""
    r = np.hypot(X[:, 0], X[:, 2] - .030); k = S(1.300, 1.360, X[:, 1] - np.clip(r - .054, 0, .1) * .62); k = np.maximum(k, S(.115, .082, X[:, 1])); a = W[:, [4, 6, 18, 19, 20, 21]].sum(1) > .5; return np.maximum(k, S(.835, .806, X[:, 1]) * a)


def even(T, X, k):
    """the points between what is kept (k = 1) and what is new (k = 0) lie as smooth as they can"""
    from scipy.sparse import eye, csc_matrix; from scipy.sparse.linalg import splu
    n = len(X); L = (eye(n) - nets(n, T)).tocsr(); B = (L.T @ L).tocsr(); fr = np.flatnonzero((k > .001) & (k < .999)); fx = np.setdiff1d(np.arange(n), fr); Y = X.copy(); Y[fr] = splu(csc_matrix(B[fr][:, fr] + eye(len(fr)) * 1e-9)).solve(-(B[fr][:, fx] @ X[fx])); return Y


def soft_chest(V, T, n=22):
    """under cloth in every outfit: one plain, even shape for the cloth to lie on"""
    c = chest(V)[:, None]; A = nets(len(V), T)
    for _ in range(n): V = V + c * .6 * (A @ V - V)
    return V


def main(mhb, folder, out):
    keepf = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lisuna', 'body-first.npz')   # her body as the sculpt gave it: always the starting point
    L, raw, V, I = read(folder); O = frame(L['origins'][:26])
    if not os.path.exists(keepf):
        h = L['parts']['body']['head'] // 3; b = np.unique(I[h:]); to = np.full(len(V), -1); to[b] = np.arange(len(b)); hp = np.unique(I[:h]); np.savez_compressed(keepf, V=V[b], I=to[I[h:]].astype('u2'), ring=V[hp][:, :12].copy().view('<f4'))
    z = np.load(keepf); V, T = z['V'], z['I'].astype(int); P = V[:, :12].copy().view('<f4').astype(float); J, Wt = V[:, 20:24].astype(int), V[:, 24:28] / 255.; W = np.zeros((len(P), 26)); [np.add.at(W, (np.arange(len(P)), J[:, c]), Wt[:, c]) for c in range(4)]; UV = V[:, 16:20].copy().view('<u2').astype(float)
    r = lambda p: np.round(p / 2e-5).astype(np.int64); key, first, one = np.unique(r(P), axis=0, return_index=True, return_inverse=True); one = one.ravel(); X0 = P[first]; W = W[first]; t = one[T]; ok = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2]); T = T[ok]; seam = cKDTree(z['ring']).query(X0)[0] < 5e-5
    X0, T, one, UV, W = cover_pit(X0, T, one, UV, W); used = np.unique(T); to = np.full(len(one), -1); to[used] = np.arange(len(used)); T, one, UV = to[T], one[used], UV[used]; u = np.unique(one); to = np.full(len(X0), -1); to[u] = np.arange(len(u)); one, X0, W, seam = to[one], X0[u], W[u], np.r_[seam, np.zeros(len(X0) - len(seam), bool)][u]
    V1, T1, lab, _ = target(json.load(open(mhb)), O); V1 = girths(V1, lab, O); V1 = shape(V1, normals(V1, T1), lab, O); V1 = soft_chest(V1, T1); np.savez(out.replace('.npz', '-target.npz'), P=V1, T=T1, lab=lab)
    fit = Fit(V1, T1, lab); X = fit.draw(X0.copy(), one[T], W); k = keep(X0, W); k[seam] = 1; X = X * (1 - k)[:, None] + X0 * k[:, None]; n0 = len(X); C = np.c_[UV, X0[one]]
    X, T, C, one, W = refine(X, T, C, one, W); X00 = np.zeros((len(X), 3)); X00[one] = C[:, 2:5]; k = keep(X00, W); k[:n0][seam] = 1; X[k >= .999] = X00[k >= .999]
    X = fit.settle(X, one[T], W, free=(k < .001) * 1.); X = even(one[T], X, k); print(len(X), 'points', len(C), 'in the file,', len(T), 'triangles; moved by at most', (np.linalg.norm(X - X00, axis=1).max() * 1e3).round(1), 'mm')
    w = np.median(np.linalg.norm(X[one[T]][:, 0] - X[one[T]][:, 1], axis=1)); ff = np.cross(X[one[T]][:, 1] - X[one[T]][:, 0], X[one[T]][:, 2] - X[one[T]][:, 0]); print('middle edge', (w * 1e3).round(1), 'mm; crushed triangles', int((np.linalg.norm(ff, axis=1) < 4e-7).sum()))
    np.savez_compressed(out, P=X[one], T=T, UV=C[:, :2], W=W[one], X=X, one=one, was=X00[one])


def pack(folder, made):
    """the new skin written into lead.bin and lead.json: her head block as it is, the body's points and triangles in place of the old ones"""
    from leadkit import smooth_normals, weld; from export import curvature; from lisuna_body import ambient
    L, raw, V, I = read(folder); h = L['parts']['body']['head'] // 3; hp = np.unique(I[:h]); hi = np.searchsorted(hp, I[:h])
    H = V[hp]; z = np.load(made); P, T, W, UV = z['P'], z['T'], z['W'], z['UV']; HP = H[:, :12].copy().view('<f4').astype(float); al = np.r_[HP, P]; IA = np.r_[hi, T + len(HP)]; N = smooth_normals(al, IA)
    body = np.arange(len(HP), len(al)); far = np.full(len(al), .5); far[(np.abs(al[:, 1] - 1.34) < .06)] = .4
    ao, cone = ambient(al, IA, N, body, far); y = al[:, 1]; c = lambda v: np.clip(v, 0, 1); top = L['origins'][4][1]; fr = c((top + .17 - y[body]) / .14) * W[:, [3, 5, 4, 6, 18, 19, 20, 21]].sum(1).clip(0, 1); fr = (fr * fr * (3 - 2 * fr))[:, None]; co = cone[body]; nb = N[body]; co = np.c_[co[:, :3] * (1 - fr) + nb * fr, co[:, 3:] * (1 - fr) - fr]; a = ao[body]; a = a + (np.maximum(a, .94) - a) * fr[:, 0]
    # where neck meets head the old values hold: the two blocks were lit together
    K = curvature(al, IA, N)[body]; R = np.zeros((len(P), 48), 'u1'); put = lambda at, v: R.__setitem__((slice(None), slice(at, at + v.dtype.itemsize * (v.shape[1] if v.ndim > 1 else 1))), np.ascontiguousarray(v).view('u1').reshape(len(P), -1))
    seam = cKDTree(HP); d, j = seam.query(P); on = d < 5e-5; nb = nb.copy(); hn = H[:, 12:15].copy().view('i1') / 127.; nb[on] = hn[j[on]]; a[on] = H[j[on], 15].copy().view('i1') / 127.; co[on] = H[j[on]][:, 44:48].copy().view('i1') / 127.
    w = np.maximum(W - np.sort(W, 1)[:, -5:-4], 0); o = np.argsort(-w, 1)[:, :4]; w = np.take_along_axis(w, o, 1); w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); o = np.where(q > 0, o, 0)
    put(0, P.astype('<f4')); put(12, np.round(nb / np.linalg.norm(nb, axis=1)[:, None] * 127).astype('i1')); put(15, np.round(a.clip(0, 1) * 127).astype('i1')); put(16, np.round(UV).astype('<u2')); put(20, o.astype('u1')); put(24, q.astype('u1')); put(40, np.stack([(K / 250).clip(0, 1) * 255, 0 * K, 0 * K + 255, 0 * K + 20], 1).round().astype('u1')); put(44, np.round(co.clip(-1, 1) * 127).astype('i1'))
    S0 = np.r_[H, R]; assert len(S0) < 65536; b = L['blocks']; out, at, B = [], 0, {}
    for n in b:
        d = S0.tobytes() if n == 'skin' else IA.astype('<u2').tobytes() if n == 'skinI' else raw[b[n][0]:sum(b[n])]; d += b'\0' * (-len(d) % 4); B[n] = [at, len(S0) * 48 if n == 'skin' else IA.size * 2 if n == 'skinI' else b[n][1]]; out.append(d); at += len(d)
    L['blocks'] = B; O = frame(L['origins']); L['origins'] = [[round(float(v), 6) for v in o] for o in O]; q = lambda a, b: float(np.linalg.norm(O[a] - O[b])); L['dims'].update(shX=SHX, hipX=HPX, ua=round(q(3, 4), 5), thigh=round(q(7, 8), 5)); m = L['parts']['body']; m.update(vertices=len(S0), indices=int(IA.size), min=al.min(0).round(5).tolist(), max=al.max(0).round(5).tolist()); open(folder + '/lead.bin', 'wb').write(b''.join(out)); json.dump(L, open(folder + '/lead.json', 'w'), separators=(',', ':')); print('packed', len(S0), 'points', IA.size // 3, 'triangles', at, 'bytes')


if __name__ == '__main__':
    if len(sys.argv) == 3: pack(*sys.argv[1:])
    else: main(*sys.argv[1:4])
