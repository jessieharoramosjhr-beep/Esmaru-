"""Jessie, 24 Dec 2026: "Ralena is supposed to be old, give her white hair". Tall, her hair under a woven band, after Jessie's board of her in docs/concepts/ralena-memory: thick
waves parted in the middle and swept back over the tops of the ears, held by a narrow plait of rush across the crown, wound
low on the neck in a loose knot, with strands come down at her brow and temples. Keeper of the Reed House, so what is wound in the
knot is the keepers' braid."""
from groom import *


def rooted(P, x, w, col):
    """near the hairline no lock starts as a slab: it leaves the skin as a few hairs and is itself a finger's breadth on (Lisuna's own head does this for her)"""
    if hasattr(P, 'root'): return w, col
    az, th = angles(unit(x[:1] - P.C)); f = float(S(17, 6, (P.H.hairline(az) - th)[0] / DEG)); return (w[0] * (1 - .74 * f), w[1] * (1 - .12 * f), w[2]), int(P.rng.integers(2)) if col == 4 and f > .2 else col


def bed(P, paths, n, inner=6.5, seed=31):
    """hair lying flat on the skin under everything else, as scalp() in groom.py, but no sheet is wider than its distance to the hairline: a broad one laid along the temple
    or the nape shows its square corner on the skin"""
    H, K = P.H, P.K; az = np.linspace(-180, 180, 361)[:-1] * DEG; T = cKDTree(H.on_scalp(direction(az, H.hairline(az)))); X = paths(spread(n, lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - inner * DEG, seed, hi=1.75))
    for x in X:
        k = max(len(x) // 5, 1); a, th = angles(unit(x - P.C)); gap = np.where(th < H.hairline(a), T.query(x)[0], 0); mid = float(np.clip(1.7 * gap[k:len(x) * 3 // 4].min(), .004 * K, .026 * K)); P.lock(x, (min(.45 * mid, 1.1 * gap[0]), mid, .8 * mid), P.rng.choice([0, 1]), 10, 3, bulge=.10, layer=0, side=P.rng.choice([-1, 1]), v=(0, .75))


def begin(P, paths, n, seed=47):
    """where the hair begins, hair by hair all the way round, nape and temples too: hardly any at the edge, more with every millimetre behind it, till they lie over the roots
    of the locks. The edge itself wanders; the fine hairs before the ear and at the nape are short, and end where they please"""
    if hasattr(P, 'root'): return
    H, K, r = P.H, P.K, np.random.default_rng(seed); az = r.uniform(-180, 180, n * 2); z = np.abs(az); az = az[(z < 88) | (z > 112)][:n]; z = np.abs(az); e = -.9 + 1.5 * value_noise(az / 7 + 60, seed) + .7 * value_noise(az / 2.3 + 90, seed + 1) + 9.5 * r.random(len(az)) ** .85; low = np.maximum(S(64, 78, z) * S(100, 88, z), S(112, 126, z)); X = paths(direction(az * DEG, H.hairline(az * DEG) - e * DEG))
    for x, k in zip(X, low):
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; L = min(r.uniform(.022, .052) * (1 - .35 * k) * K, s[-1]); t = np.linspace(0, L, 9); y = np.stack([np.interp(t, s, x[:, c]) for c in range(3)], 1); _, nn, h = H.lift(y, 0.); y = y - nn * np.where(h < .008, (h - .0003) * (1 - S(0, .011, t)), 0)[:, None]
        T = unit(np.gradient(y, axis=0)); B = np.cross(T, nn); y = y + (B * r.normal(0, .0016 + .0016 * k) + nn * r.uniform(0, .0009)) * (t / L)[:, None] ** 1.3; wire(P.M, y, r.uniform(.000028, .000050), 5, H=H, layer=8)


def grow(P, look={}, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; band, front = loop(21, (109, 97)); press = lambda u: 1 - .62 * np.exp(-(front(u) / .085) ** 2)
    A = H.on_scalp(direction(np.array([.03]), np.array([46.5 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .98]), np.array([24 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0012], [.02, .0055], [.05, .0110], [.09, .0150], [.15, .0165], [.26, .0150], [.6, .0140]]), front=(.05, .85), back=1.25, side_back=.45, down=.62, turn=(.045, .15), press=press); g = direction(np.array([180 * DEG]), np.array([113 * DEG]))[0]; P.groom = o
    row = []
    for sd in (-1, 1): t = np.linspace(0, 1.02, 17); q = A + (B - A) * t[:, None]; q[:, 0] += sd * .0011; row.append(unit(q - C))
    for sd in (-1, 1): t = np.array([.07, .17, .28, .40, .53, .67])[:, None]; q = unit(mix(unit(B - C), g, t)); q[:, 0] += sd * .016; row.append(unit(q))      # behind the end of the parting, down the middle, so no scalp shows between left and right
    row = np.concatenate(row); more = spread(136, lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - 3.2 * DEG, 11, hi=1.80); more = more[np.array([np.linalg.norm(row - d, axis=1).min() for d in more]) > .08]; X, side, d0 = pull(P, o, np.concatenate([row, more]), (g, g))
    soft = lambda u: .35 + .65 * (1 - np.exp(-(front(u) / .11) ** 2)); Y = ripple(P, X, .0044, .086, 21, clear=soft)
    for i in np.argsort(-d0): w = r.uniform(.85, 1.15) * K; ww, col = rooted(P, Y[i], (.0150 * w, .0200 * w, .0100 * w), r.choice([0, 1, 4], p=[.5, .42, .08])); P.lock(Y[i], ww, col, 25, 4, roll=r.normal(0, .10), layer=2 - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .90))
    # thinner locks riding on top, a little out of step, so the surface breaks up the way combed hair does an hour later
    top = spread(110, lambda d: (angles(d)[1] < H.hairline(angles(d)[0]) - 2.5 * DEG) & (angles(d)[1] < 100 * DEG), 12, hi=1.45); Z = ripple(P, pull(P, dict(o, thick=o['thick'] * [1, 1.10], skin=.0030), top, (g, g))[0], .0052, .078, 33, clear=soft, jitter=.7)
    for x in Z: w = r.uniform(.8, 1.2) * K; P.lock(x, (.0035 * w, .0060 * w, .0022 * w), r.choice([2, 3]), 25, 3, roll=r.normal(0, .25), layer=7, side=r.choice([-1, 1]), v=(0, .985), far=False)
    flat = dict(o, thick=np.array([[0, .0008], [.03, .0016], [.6, .0040]]), skin=.0007); under = lambda q: pull(P, flat, q, (g, g), 24, .15)[0]; scalp(P, o, 130, paths=under, tip=True) if hasattr(P, 'root') else bed(P, under, 230)
    # the edge itself: thin wisps rooted unevenly along the hairline, over the square ends of the locks (dark hair shows every one of them)
    soft_line(P, o, lambda q: pull(P, dict(o, thick=o['thick'] * [1, .85], skin=.0006), q, (g, g), 24, .12)[0], n=300, span=118, inside=(-.9, 3.0)); begin(P, lambda q: pull(P, flat, q, (g, g), 24, .11)[0], 620)
    plait(P, band, .0112 * K, .0014 if hasattr(P, 'root') else -.0006, rows=112, over=hair_over(P, [x[:-7] for x in Y]), dive=(60, 82)); axis = np.array([0, -.24, -1.]); at = H.on_scalp(g[None])[0] + unit(axis) * .0215 * K; x, way, a = coil(P, at, axis, (.0070 * K, .0350 * K), 1.5, (.0310 * K, .0240 * K), .0135 * K, start=.6, rows=100)
    for k in range(13): i = r.integers(45, 118); curl(P, x[i] + way[i] * .008 + a * r.uniform(-.004, .009), way[i] * r.uniform(.5, 1.1) + a * r.uniform(.1, .8) - UP * .25, r.uniform(.022, .058), r.uniform(.003, .0075), r.uniform(.7, 1.5), r.uniform(0, 6), far=k < 4)
    edge_hairs(P, o, 460, long=(.006, .026)); stray(P, Y, 130, out=(.002, .010), wander=.008); at = lambda az, inside=2.: H.hairline(az * DEG) / DEG - inside
    slim = 1. if hasattr(P, 'root') else .47; W = lambda *w: tuple(q * slim for q in w)      # a loose strand is hairs that keep company, not a ribbon (Lisuna's own kit narrows hers itself)
    # what has come loose since morning: two that part at the corners of her brow and fall outside the eyes, two before the ears, finer ones between them
    F = [fall(P, 41, at(41), .220, 1, (.90, .30, .24), ph=.2, lam=.120, amp=.0062, end=.9, strips=3, drop=.29, off=.0024, w=W(.0028, .0056, .0014), hairs=17, rows=34, far=12, chirp=.18), fall(P, -38, at(-38), .185, 2, (.90, .28, .26), ph=2.6, lam=.112, amp=.0058, end=.9, strips=3, drop=.30, off=.0024, w=W(.0024, .0050, .0012), hairs=17, rows=34, far=12, chirp=.18),
         fall(P, 63, at(63, 1.5), .200, 3, (.75, .10, .30), ph=1.0, lam=.100, amp=.0066, end=1., strips=3, drop=.27, off=.0028, w=W(.0030, .0066, .0015), hairs=17, rows=34, far=12, chirp=.25), fall(P, -61, at(-61, 1.5), .225, 4, (.75, .10, .30), ph=3.6, lam=.106, amp=.0066, end=1., strips=3, drop=.27, off=.0028, w=W(.0030, .0066, .0015), hairs=17, rows=34, far=12, chirp=.25)]
    for az, L, k, p, up in ((50, .150, 1, 3., .30), (-47, .125, 2, .8, .28), (71, .130, 3, 4.4, .05), (-70, .115, 4, .2, .05), (81, .085, 3, 2.2, .0), (-80, .095, 4, 5., .0), (27, .085, 1, 1.4, .55), (-22, .070, 2, 4., .55)): fall(P, az, at(az, 1.2), L, k, (.75, up, .35), ph=p, lam=.080, amp=.0046, end=.8, w=(.0012, .0026, .0008), hairs=6, drop=.26, off=.0024, rows=20, chirp=.2)
    for az, th in ((143, 121), (-150, 124), (168, 133), (-170, 134), (128, 108), (-125, 106)): fall(P, az, th, r.uniform(.04, .075), None, (.5, -.3, -.6), ph=r.uniform(0, 6), lam=.045, amp=.004, w=(.002, .005, .0012), hairs=6, rows=14)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + [resample(x, 6)[0] for x in F]; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.410, .362, .290], tip=[.500, .452, .375], grey=.55, white=[.600, .555, .480], a=INK, b=CREAM, cord=TWINE), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 1, .04]])
