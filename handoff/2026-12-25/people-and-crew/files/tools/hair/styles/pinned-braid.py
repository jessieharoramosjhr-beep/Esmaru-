"""An old keeper's braid: "white hair in a long braid pinned with the shawl pin" (cast.json, Willa Reed). Fine hair parted a little off the
middle, combed low over the temples and the tops of the ears to the nape and plaited there. The plait is wound once round its own root, a
carved bone pin goes through the winding and into the hair under it, which is all that holds it, and the rest comes forward over one shoulder
and down the breast. Keepers wear braids; the pin is the one that closes her long tamarco.
  side: 1 the braid lies over the left shoulder, -1 the right; long: how far below the shoulder it ends, metres; wide: the plait at its root and
  its end; body: how full the hair is (1 for thick hair); clear: how much light goes from hair to hair (white hair is not dark inside: it
  takes little out of the light that passes through it, dark hair nearly all); ear: how many more points a lock has that bends over the top of an
  ear; edge: loose single hairs along the edge the hair makes over the ear and the temple (0 none, as this style began). look a: the pin's bone, b: what is rubbed into the carving"""
import groom
from groom import *


def pin(P, at, along, out, L=(.062, .084), r=.0028, head=.034, wide=.0052, bow=.008, rows=74, around=12):
    """a bone pin: a flat carved head, a ringed neck, a round shaft that runs out to a point. at: where it crosses the hair; along: toward its
    head; L: how much of it lies beyond that toward the point and toward the head. The carving is the diamond row of the woven band (atlas.py)"""
    K = P.K; T = unit(np.asarray(along, float)); out = unit(out - T * (out @ T)); B = np.cross(T, out); s = np.linspace(-L[0], L[1], rows) * K; e = L[1] * K - s; h = head * K                  # e: how far from the end of the head
    x = at + T * s[:, None] - out * (bow * K * (s / (L[1] * K)) ** 2)[:, None]; u = e / h; shaft = r * K * np.interp(s, np.array([-L[0], -L[0] * .93, -L[0] * .55, 0, L[1]]) * K, [.10, .34, .80, 1., 1.05])
    flat = np.interp(u, [0, .03, .10, .30, .62, .80, 1.], [.30, .62, .90, 1., .94, .60, .42]) * wide * K; ring = 1 + .50 * sum(np.exp(-((u - c) / .030) ** 2) for c in (1.06, 1.17, 1.28)) - .22 * sum(np.exp(-((u - c) / .026) ** 2) for c in (1.0, 1.115, 1.225, 1.34))
    k = S(1.02, .84, u); a = np.where(u < 1.02, mix(shaft, flat, k), shaft) * ring; b = np.where(u < 1.02, mix(shaft, .0021 * K, k), shaft) * ring; th = np.linspace(0, TAU, around); ca, sa = np.cos(th)[None, :, None], np.sin(th)[None, :, None]
    q = x[:, None] + B * ca * a[:, None, None] + out * sa * b[:, None, None]; du, dv = np.gradient(q, axis=0), np.concatenate([q[:, 1:2] - q[:, -2:-1], q[:, 2:] - q[:, :-2], q[:, 1:2] - q[:, -2:-1]], 1); n = unit(np.cross(du, dv)); n = n * np.sign((n * (q - x[:, None])).sum(-1, keepdims=True) + 1e-9)
    # the head shows the carving, the shaft one quiet spot of the same picture between two figures (plain bone)
    c = (u < .97)[:, None]; U = np.where(c, (7 + .5 + .43 * ca[..., 0]) / COLS, (7 + .5 + .21) / COLS); V = np.broadcast_to(np.where(c, e[:, None] / (.0118 * K * 8), .004), U.shape); far = np.linspace(0, rows - 1, 12).round().astype(int); w = [0, 3, 6]
    P.M.add(q, np.broadcast_to(T, q.shape), n, U, V, np.zeros((rows, 1)), grid(rows, around), kind=CLOTH, layer=21); P.far.add(q[far][:, w], np.broadcast_to(T, (12, 3, 3)), n[far][:, w], U[far][:, w], V[far][:, w], np.zeros((12, 1)), grid(12, 3), kind=CLOTH, layer=21)


def fill(P, o, way, first, n=34, edge=4.5, part=.0040, up=.012, w=(.0070, .0150, .0080), seed=77):
    """locks where the ones laid so far (from number first on) leave the head in sight: the skull is laid out by angle, what they cover is marked, and
    in the largest gap a lock is rooted a little upstream, under its neighbours, until no gap is left. way(roots) gives their curves"""
    H, K, C, M, r = P.H, P.K, P.C, P.M, np.random.default_rng(seed); NT, NA = 120, 240; k0 = np.cumsum([0] + [len(p) for p in M.p]); seen = np.zeros((NT, NA)); cell = lambda d: (lambda a: ((a[1] / np.pi * NT).astype(int).clip(0, NT - 1), ((a[0] / TAU + .5) * NA).astype(int) % NA))(angles(d))
    def cover(a, b): q = [M.p[l][M.I[l] - k0[l]] if l < len(k0) - 1 else None for l in range(a, b) if M.wid[l].max() == 0]; q = np.concatenate(q); u, v = r.random((2, 26, len(q), 1)); f = u + v > 1; u, v = np.where(f, 1 - u, u), np.where(f, 1 - v, v); p = q[:, 0] + (q[:, 1] - q[:, 0]) * u + (q[:, 2] - q[:, 0]) * v; seen[cell(p.reshape(-1, 3) - C)] = 1
    cover(first, M.nl); th, az = np.meshgrid((np.arange(NT) + .5) / NT * np.pi, ((np.arange(NA) + .5) / NA - .5) * TAU, indexing='ij'); d = direction(az, th).reshape(-1, 3); p = H.on_scalp(d); A, B = o['part']; t = np.clip((A[2] - p[:, 2]) / (A[2] - B[2]), 0, 1)[:, None]; far = np.linalg.norm(p - H.on_scalp(unit(A + (B - A) * t - C)), axis=1); ok = ((th.ravel() < H.hairline(az.ravel()) - edge * DEG) & (far > part)).reshape(NT, NA); made = 0
    for _ in range(n):
        gap = gaussian_filter(ok * (1 - seen), (1.1, 1.1), mode=('nearest', 'wrap')) * ok; i = int(gap.argmax())
        if gap.ravel()[i] < .30: break
        q = p[i:i + 1]; f = comb(H, q, part_side(H, o)(d[i:i + 1]), o)[0]; root = unit(q - f * up * K - C); x = way(root)[0]; k0 = np.cumsum([0] + [len(a) for a in M.p]); l = M.nl; P.lock(x, tuple(a * K for a in w), r.choice([0, 1]), 18, 4, layer=1, side=r.choice([-1, 1]), v=(0, .92), far=False); k0 = np.cumsum([0] + [len(a) for a in M.p]); cover(l, M.nl); j = cell(d[i:i + 1]); seen[max(j[0][0] - 1, 0):j[0][0] + 2, j[1][0] - 1:j[1][0] + 2] = 1; made += 1
    return made


def grow(P, look={}, side=1, part=.13, long=.225, wide=(.0265, .0155), body=.62, wisp=1., clear=.0, ear=12, edge=0., **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; O = P.O * FLIP; sg = side; A = H.on_scalp(direction(np.array([-sg * part]), np.array([H.hairline(np.array([part]))[0] - 1.2 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * (1 - .015)]), np.array([22 * DEG])))[0]
    T = np.array([[0, .0006], [.012, .0022], [.03, .0060], [.06, .0108], [.10, .0138], [.16, .0148], [.26, .0138], [.6, .0130]]) * [1, body]; g = direction(np.array([180 * DEG]), np.array([113 * DEG]))[0]
    o = dict(part=(A, B), thick=T, front=(.05, .85), back=1.28, side_back=.42, down=.74, turn=(.045, .15)); P.groom = o; both = (g, g); inside = lambda n: lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - n * DEG
    # the ground: locks from the parting and from everywhere behind the hairline, all drawn to the nape. Each begins as a few hairs and widens, so none has an end that shows
    row = []
    for s_ in (-1, 1): t = np.linspace(-.01, 1.02, 21); q = A + (B - A) * t[:, None]; q[:, 0] += s_ * .0010; row.append(unit(q - C))
    for s_ in (-1, 0, 1): t = np.array([.02, .10, .19, .29, .40, .53, .66])[:, None] + .035 * (s_ == 0); q = unit(mix(unit(B - C), g, t)); q[:, 0] += s_ * .055; row.append(unit(q))
    row = np.concatenate(row); more = spread(176, inside(4.6), 11, hi=1.80); more = more[np.array([np.linalg.norm(row - d, axis=1).min() for d in more]) > .07]
    X, _, d0 = pull(P, o, np.concatenate([row, more]), both); Y = ripple(P, X, .0026, .082, 21)
    ears = direction(np.array([99, -99]) * DEG, np.array([88, 88]) * DEG); few = 1 if edge else 0; fine = lambda x, n: n + ear * bool(np.linalg.norm(unit(x - C)[:, None] - ears[None], axis=2).min() < .26)                     # a lock that goes over the top of an ear bends there: more points along it
    for i in np.argsort(-d0): w = r.uniform(.85, 1.15) * K; P.lock(Y[i], ((.0110 if i < 42 else .0030) * w, .0165 * w, .0085 * w), r.choice([0, 1, 4], p=[.45, .40, .15]), fine(Y[i], 18 - few), 4, roll=r.normal(0, .08), layer=2 - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .92))
    # over it, narrower ones a little out of step, the front of the parting closest: combed this morning, not lacquered
    t = np.r_[np.linspace(.0, .20, 11), np.linspace(.24, .98, 13)]; line = np.concatenate([unit(A + (B - A) * t[:, None] + [s_ * .0006, 0, 0] - C) for s_ in (-1, 1)]); brow = lambda d: inside(2.5)(d) & ~inside(17.)(d) & (np.abs(angles(d)[0]) < 58 * DEG); top = np.concatenate([line, spread(26, brow, 14, hi=1.2), spread(62, lambda d: inside(3.)(d) & (angles(d)[1] < 100 * DEG), 12, hi=1.45)]); Z = ripple(P, pull(P, dict(o, thick=T * [1, 1.10], skin=.0022), top, both)[0], .0034, .074, 33, jitter=.7)
    for k, x in enumerate(Z): w = r.uniform(.8, 1.2) * K; P.lock(x, ((.0050 if k < 48 else .0014) * w, .0080 * w, .0034 * w), r.choice([2, 3, 1]), fine(x, 18 - 2 * few), 3, roll=r.normal(0, .20), layer=7, side=r.choice([-1, 1]), v=(0, .985), far=False)
    fill(P, o, lambda q: pull(P, dict(o, thick=T * [1, .80], skin=.0016), q, both)[0], 0)
    hairs(P, Y + Z, 150 if edge else 250, width=.007, out=(.0004, .0032), wander=.0040, half=(.000024, .000040), rows=10)
    q = spread(136, inside(3.2), 31, hi=1.78); flat = pull(P, dict(o, thick=np.array([[0, .0005], [.03, .0014], [.6, .0040]]), skin=.0006), q, both, 24, .16)[0]
    for x in flat: P.lock(x, (.0030 * K, .0215 * K, .0040 * K), r.choice([0, 1, 4]), 10, 3, bulge=.10, layer=0, side=r.choice([-1, 1]), v=(0, .985))
    soft_line(P, o, lambda q: pull(P, dict(o, thick=T * [1, .80], skin=.0005), q, both, 24, .11)[0], n=345, span=180, inside=(-.9, 3.4)); edge_hairs(P, o, 480, long=(.005, .024))
    if edge: near = [x for x in Y + Z if fine(x, 0)]; hairs(P, near, int(110 * edge), width=.011, out=(.0006, .0050), wander=.0070, half=(.000024, .000040), rows=9)      # over the ears the edge is single hairs, not the rim of a cap
    stray(P, Y, 60, out=(.002, .007), wander=.006)

    # the plait: wound round its own root; what is left of it comes out under the winding, along the neck, over the collarbone, down the breast
    a = unit(np.array([0, -.24, -1.])); e1 = np.array([sg * 1., 0, 0]); e2 = unit(UP - a * (UP @ a)); at = H.on_scalp(g[None])[0] + a * .0165 * K; W0, W1 = wide[0] * K, wide[1] * K
    coil(P, at, a, (.0098 * K, .0315 * K), 1.42, (W0 * 1.02, W0), .0110 * K, start=.4, rows=108, seed=8)
    e3 = np.cross(a, e1); s = np.linspace(0, 1, 26)[:, None]                                       # its eye: the first turn is wound so tight that the hair itself closes the middle
    for k in range(11): f = TAU * k / 11 + r.normal(0, .12) + 2.5 * s; d = e1 * np.cos(f) + e3 * np.sin(f); x = at + d * (.0004 + .0172 * s ** .9) * K + a * (.0148 * (1 - s ** 1.7) + .0010 + r.uniform(-.0006, .0010)) * K; P.lock(x, (.0044 * K, .0098 * K, .0070 * K), r.choice([0, 1, 4]), 12, 3, out=unit(a + d * .5 * s), roll=r.normal(0, .15), layer=6, side=r.choice([-1, 1]), v=(.03, .92), smooth=0, far=k % 2 == 0)
    sh = O[3]; X_ = lambda x, y, z: np.array([sg * x, sh[1] + y, z]); z0 = sh[2]; neck = H.C[1] - .115 * K; p1 = at + (e1 * .60 - e2 * .80) * .036 * K - a * .002
    y = spline([at + (e1 * .2 - e2 * .5) * .014 * K - a * .008 * K, p1, np.array([sg * .052, max(neck - .012, sh[1] + .095), p1[2] + .036 * K]), X_(.070, .060, z0), X_(.082, .022, z0 + .052), X_(.084, -.045, z0 + .098), X_(.080, -.120, z0 + .125), X_(.074, -long, z0 + .130)], 90); y, n1 = lay(P, y, W0 * .30 + .003, .12); f = S(.04, .20, np.linspace(0, 1, len(y)))[:, None]
    out = unit(a * (1 - f) + unit(n1 * [1, .35, 1] + np.array([sg * .10, 0, .10])) * f); l0, f0 = P.M.nl, P.far.nl; braid(P.M, H, y, (W0, W1), out, pitch=2.45, rows=172, tie=.020, tuft=.050, seed=8); braid(P.far, H, y, (W0, W1), out, pitch=2.45, rows=36, tie=.020, tuft=.050, seed=8); P.loose.update({l: 1 for l in range(l0, P.M.nl)}); P.farloose = {l: 1 for l in range(f0, P.far.nl)}
    pin(P, at + a * .0070 * K + e2 * .004 * K, -e1 * .82 + e2 * .54 + a * .20, a)
    for k in range(9): v = r.uniform(0, TAU); d = e1 * np.cos(v) + e2 * np.sin(v); curl(P, at + d * .030 * K + a * r.uniform(-.004, .006), d * r.uniform(.6, 1.1) + a * r.uniform(.1, .7) - UP * .2, r.uniform(.014, .034), r.uniform(.0025, .006), r.uniform(.6, 1.3), r.uniform(0, 6), w=(.0014, .0036, .0010), far=False)
    # what slipped out: a thin lock before each ear, a few at the nape
    at_ = lambda az, inside=1.6: H.hairline(az * DEG) / DEG - inside; F = []
    if wisp:
        F = [fall(P, 66, at_(66), .105 * wisp, 2, (.70, .05, .35), ph=1.0, lam=.090, amp=.0036, end=1., strips=1, drop=.28, off=.0022, w=(.0008, .0024, .0007), hairs=11, wide=.0060, rows=22, far=10, chirp=.25), fall(P, -64, at_(-64), .120 * wisp, 3, (.70, .05, .35), ph=3.6, lam=.094, amp=.0036, end=1., strips=1, drop=.28, off=.0022, w=(.0008, .0024, .0007), hairs=11, wide=.0060, rows=22, far=10, chirp=.25)]
        for az, L, k, p, up in ((74, .070, 2, 4.4, .0), (-73, .062, 3, .2, .0), (82, .050, 2, 2.2, -.1), (-81, .055, 3, 5., -.1)): fall(P, az, at_(az, 1.1), L * wisp, k, (.75, up, .30), ph=p, lam=.070, amp=.0030, end=.8, w=(.0006, .0014, .0005), hairs=6, drop=.28, off=.0020, rows=16, chirp=.2)
    for az, th in ((150, 126), (-146, 126), (166, 133), (-168, 134), (134, 116), (-131, 115), (178, 136)): fall(P, az, th, r.uniform(.025, .048), None, (.35, -.4, -.4), ph=r.uniform(0, 6), lam=.040, amp=.003, w=(.0008, .0020, .0006), hairs=7, rows=12)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; y2 = np.concatenate([y[6:], y[-1:] - [0, .05, 0]]); P.G = [still, resample(y2, 6)[0]] + [resample(x, 6)[0] for x in F]; under = rests(P, y, n1, 1, wide[0] * .30, sh[1] + np.array([.075, .050, .022, -.010, -.050, -.095, -.140, -.185])); hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    see = groom.openness; lift = lambda v: 1 - (1 - v) ** (1 + clear * 1.6) if clear else v
    def through(M, H, **k): v = see(M, H, **k); return (lift(v[0]), v[1]) if isinstance(v, tuple) else lift(v)
    groom.openness = through
    try: write(P, P.out, {**dict(NIGHT, a=[.33, .235, .130], b=[.040, .024, .014], cord=[.105, .062, .036]), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 14, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .070, 2, .03], *under])
    finally: groom.openness = see
