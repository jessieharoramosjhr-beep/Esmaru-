"""Ralena, as Jessie has always known her: "slick back and in the braid. I really like that" (24 Dec 2026), and "give her white hair". No parting: combed
straight back off the brow with oil and a wet comb, flat to the head and over the tops of the ears, drawn together low at the back, bound there with a
narrow woven band, and worn in one thick braid down her spine. A keeper wears braids. Only the shortest hairs at the edge ever get away.
long: how far down the back the braid reaches, metres below the shoulder; at: how far down from the crown it is tied"""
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
    H, K, C, r = P.H, P.K, P.C, P.rng; O = P.O * FLIP; g = direction(np.array([180 * DEG]), np.array([opt.get('at', 101) * DEG]))[0]; A = H.on_scalp(direction(np.array([0.]), np.array([46 * DEG])))[0]; B = H.on_scalp(g[None])[0]
    o = dict(part=(A, B), to=g, thick=np.array([[0, .0007], [.015, .0030], [.04, .0052], [.09, .0072], [.18, .0084], [.6, .0090]]), turn=(-.02, -.01)); P.groom = o; n0 = unit(g + UP * .02); at = B + n0 * .0125 * K; inside = lambda k: (lambda d: (angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG) & (d @ g < .985))
    def tied(X): return [tie_in(x, at + unit((x[-1] - at) - n0 * ((x[-1] - at) @ n0)) * r.uniform(.2, .8) * .0095 * K, unit(n0 * .7 - UP * .7), 8) for x in X]
    rim = np.linspace(-180, 180, 110) * DEG; rim = direction(rim, H.hairline(rim) - r.uniform(3.2, 6.4, 110) * DEG); X, side, d0 = pull(P, o, np.concatenate([rim, spread(128, inside(4.), 141, hi=2.0)]), (g, g)); Y = tied(ripple(P, X, .0009, .110, 142, jitter=.3))
    for i in np.argsort(-d0): w = r.uniform(.85, 1.15) * K; ww, col = rooted(P, Y[i], (.0135 * w, .0175 * w, .0064 * w), r.choice([0, 1, 4], p=[.45, .35, .20])); P.lock(Y[i], ww, col, 17, 4, roll=r.normal(0, .05), layer=2 - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .90))
    # the marks of the comb: thin locks lying along the others, hardly off them
    Z = tied(ripple(P, pull(P, dict(o, thick=o['thick'] * [1, 1.08], skin=.0022), spread(120, inside(2.4), 143, hi=2.0), (g, g))[0], .0011, .090, 144, jitter=.5))
    for x in Z: w = r.uniform(.8, 1.2) * K; P.lock(x, (.0044 * w, .0068 * w, .0030 * w), r.choice([2, 3]), 19, 3, roll=r.normal(0, .12), layer=7, side=r.choice([-1, 1]), v=(0, .985), far=False)
    flat = dict(o, thick=np.array([[0, .0006], [.03, .0014], [.6, .0034]]), skin=.0006); under = lambda q: pull(P, flat, q, (g, g), 24, .15)[0]; scalp(P, o, 130, paths=under) if hasattr(P, 'root') else bed(P, under, 230); soft_line(P, o, lambda q: pull(P, dict(o, thick=o['thick'] * [1, .8], skin=.0006), q, (g, g), 24, .11)[0], n=300, span=125, inside=(-.9, 3.0)); begin(P, lambda q: pull(P, flat, q, (g, g), 24, .11)[0], 1250)
    hairs(P, X, 150, width=.003, out=(.0002, .0014), wander=.0015, rows=11); edge_hairs(P, o, 420, long=(.004, .016), back=.8); stray(P, Y, 46, out=(.001, .004), wander=.005)
    low = O[3][1] - opt.get('long', .36) * K; bk = O[1][2]; x = spline([at - n0 * .004, at + n0 * .012 * K - UP * .012 * K, at + n0 * .004 * K - UP * .055 * K, [0, O[3][1] + .045, bk - .075], [0, O[3][1] - .04, bk - .135], [.004, O[3][1] - .16, bk - .165], [.006, (low + O[3][1] - .16) / 2, bk - .160], [.004, low, bk - .140]], 64)
    x, n = lay(P, x, .0145, .08); out = unit(n * [.6, .15, 1] + np.array([0, 0, -.7])); W = (.0350 * K, .0210 * K); l0, f0 = P.M.nl, P.far.nl; braid(P.M, H, x, W, out, pitch=2.45, rows=118, tie=.022, tuft=.062, seed=8); braid(P.far, H, x, W, out, pitch=2.45, rows=36, tie=.022, tuft=.058, seed=8)
    P.loose.update({l: 1 for l in range(l0, P.M.nl)}); P.farloose = {**getattr(P, 'farloose', {}), **{l: 1 for l in range(f0, P.far.nl)}}
    # the woven band the braid starts from: five turns, one beside the other
    t = np.linspace(0, 1, 120)[:, None]; q = TAU * 5 * t; a = unit(x[3] - x[0]); up = unit(UP - a * (UP @ a)); sd = np.cross(up, a); c = x[1] + a * ((t - .15) * .030 * K) + (up * np.cos(q) + sd * np.sin(q)) * .0192 * K; T = unit(np.gradient(c, axis=0)); N = unit(up * np.cos(q) + sd * np.sin(q)); tube(P.M, c, (N, np.cross(T, N)), .0038 * K, .0024 * K, 6, .02, 120, 6, layer=20, kind=CORD); strip(P.far, H, c[::6], (.008, .008, .008), 5, 14, 2, out=N[::6], v=(0, 1), kind=CORD, layer=20, smooth=0)
    G = [resample(np.concatenate([x, x[-1:] - [0, .05, 0]]), 6)[0]]; under = rests(P, x, n, 1, .0145, np.linspace(O[3][1] + .04, low + .02, 8)); inn = lambda az, k=1.2: H.hairline(az * DEG) / DEG - k
    for az, L, u, p in ((68, .045, .05, 1.), (-71, .050, .05, 4.), (83, .038, 0, 2.6), (-86, .034, 0, .4)): fall(P, az, inn(az), L, None, (.5, u, .45), ph=p, lam=.050, amp=.0026, end=.5, w=(.0010, .0020, .0006), hairs=5, drop=.24, off=.0018, rows=16)
    for az, th in ((158, 130), (-154, 131), (176, 135), (-172, 133), (134, 122), (-130, 121)): fall(P, az, th, r.uniform(.022, .040), None, (.3, -.4, -.6), ph=r.uniform(0, 6), lam=.045, amp=.003, w=(.0015, .0034, .0010), hairs=5, rows=10)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + G; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0095, .0062, .0046], tip=[.0225, .0138, .0090], grey=0, a=INK, b=CREAM, cord=TWINE), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 2, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .070, 2, .03], *under])
