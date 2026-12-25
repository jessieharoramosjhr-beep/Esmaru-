"""Very old curly hair kept short: soft, white and fine, thinner at the crown and the temples (Lina Fen, 81; Jessie, 24 Dec 2026: "Make Lina's hair curly").
Every curl one sees is a lock of hair winding through the air (ringlets.py): it leaves the skin, lifts, comes over with its neighbours and winds two or three times,
so there are rings one looks through and turns that go behind others. Beside it run a thinner lock or two and single hairs that have let go of it. Under them lie
smaller curls and short curly hair on the skin, so one sees grey hair between the curls and not skin. The first centimetre and a half at the face has no edge: single
hairs, then wisps, then small curls, then whole ones. A haze of single hairs stands round the head for the light to go through.
Fits anyone. tall: how high the curls stand; long: how far they reach; loose: how wide they wind; full: how many are left (1 as Lina wears it, 1.5 for a head that is
still thick); bald: how thin the crown and temples are (0 for the young); look: the colours, as for every style"""
from scipy.interpolate import CubicSpline
from groom import *
import ringlets as R_


def field(seed, scale, n=9):
    """a slow random value over the head, about -1 to 1: scale, how far apart (on a head of radius 1) it changes"""
    r = np.random.default_rng(seed); k = unit(r.normal(0, 1, (n, 3))) * r.uniform(.7, 1.4, (n, 1)) * 2 / scale; p = r.uniform(0, TAU, n); return lambda q: np.sin(q @ k.T + p).sum(-1) / np.sqrt(n / 2) * .7


def grow(P, look={}, tall=1., long=1., loose=1., full=1., bald=1., **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; A = H.on_scalp(direction(np.array([np.pi * .92]), np.array([24 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .92]), np.array([26 * DEG])))[0]
    P.groom = dict(part=(A, B), thick=np.array([[0, .0006], [.010, .0024], [.03, .0036], [.6, .0040]]), front=(.10, .9), back=0., side_back=.08, down=.22, leave=(-.2, -.15))
    # the head without ears (drape.py) loses a few millimetres of the back of the skull, and hair this short would sink into it: the true skull there
    t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear); crown_at = unit(A - C)
    n1, n2, n3, n4, n5, n6 = (field(s, k) for s, k in ((101, .34), (102, .13), (103, .42), (104, .5), (105, .30), (106, .12)))
    az_, th_ = lambda q: np.abs(angles(q)[0]) / DEG, lambda q: angles(q)[1] / DEG
    inn = lambda q: (H.hairline(angles(q)[0]) - angles(q)[1]) / DEG + 1.8 * n5(q) + 1.3 * n6(q)          # how far behind the line, degrees (1.8 mm each); the line itself wanders
    top = lambda q: np.clip(1 - S(50, 92, th_(q)), 0, 1)                                                  # 1 on top, 0 from the temples down
    nape = lambda q: S(118, 150, az_(q)) * S(100, 128, th_(q))
    thin = lambda q: np.exp(-(np.arccos(np.clip(q @ crown_at, -1, 1)) / DEG / 25) ** 2)
    temple = lambda q: np.exp(-((az_(q) - 46) / 15) ** 2) * S(17, 3, inn(q))
    an_ear = lambda q, k=1.: np.hypot((az_(q) - 101) / (11 * k), (th_(q) - 97) / (15 * k)) < 1

    calm = lambda q: 1 - .55 * S(16, 4, inn(q))                                                          # hair on the brow and at the nape goes the way it grows

    def way(p, turn):
        """which way hair lies at points of the head: back off the forehead and the temples, over the top, down the back; turned a little from place to place, neighbours alike"""
        n = unit(p - C); f = S(-.10, .55, n[:, 2]); v = np.stack([n[:, 0] * .55, -1.15 * (1 - f), -.65 - .35 * f], 1); v = unit(v - n * dot(v, n)); b = np.cross(n, v); return unit(v * np.cos(turn)[:, None] + b * np.sin(turn)[:, None]), n

    def places(n, sd, inside, soft, bare, till=None, full=full):
        """where hair still grows. inside: from how far behind the line (degrees), soft: over how much more it fills in; bare: how much age has thinned it; till: only this near the line"""
        u = np.random.default_rng(sd); ok = lambda q: (angles(q)[1] < H.hairline(angles(q)[0]) - (inside - 5) * DEG) & ((angles(q)[1] > H.hairline(angles(q)[0]) - (till + 5) * DEG) if till else True); q = spread(int(n * full), ok, sd, k=8, hi=2.0); i = inn(q)
        keep = (1 - bald * bare * (.62 * thin(q) + .55 * temple(q))) * S(inside, inside + soft, i + u.normal(0, soft * .16, len(q))) * ((i < till) if till else 1); return q[(u.random(len(q)) < keep) & ~an_ear(q)]

    def axes(q, sd, L, high, m=18, own=.22):
        """the middle line of every curl: it leaves the skin, lifts to its own height, and goes over with its neighbours; its end sinks a little with its weight"""
        u = np.random.default_rng(sd); g = (1.05 * n1(q) + .55 * n2(q)) * calm(q) + u.normal(0, own, len(q)); bend = n3(q) * .9 + u.normal(0, .45, len(q)); w = q.copy(); X = [C + w * (H.rad(w) - .0004)[:, None]]; h0 = np.zeros(len(q)); up = u.uniform(.30, .48, len(q)); sink = u.uniform(.10, .34, len(q))
        for j in range(1, m):
            t = j / (m - 1); h = high * (np.array([S(0, a, t) for a in up])) * (1 - sink * S(.55, 1, t)); d, n = way(X[-1], g + bend * t); st = np.sqrt(np.maximum((L / (m - 1)) ** 2 - (h - h0) ** 2, (.28 * L / (m - 1)) ** 2)); w = unit(X[-1] + d * st[:, None] - C); X.append(C + w * (H.rad(w) + h)[:, None]); h0 = h
        X = np.stack(X, 1); on = an_ear((X - C).reshape(-1, 3), .88).reshape(len(q), m)                           # a curl stops at the ear: none lies in it or comes out of it
        for i in np.where(on.any(1))[0]: k = max(on[i].argmax() - 1, 3) / (m - 1); X[i] = np.stack([np.interp(np.linspace(0, k, m), np.linspace(0, 1, m), X[i][:, c]) for c in range(3)], 1)
        return X

    M, F = P.M, P.far; locks = []; LOCKS = ('lock1', 'lock2', 'lock3', 'lock4'); FEW = ('few1', 'few2', 'few3', 'few4'); RINGS = ('ring1', 'ring2', 'ring3', 'ring4', 'ring5', 'ring6')
    def skin(w): a = H.rad(w); d = np.maximum(H.rad(w, True) - a, 0); return a + d * (1 - S(.0018, .0038, d / K))      # the skull with its own bumps but without the ear: hair beside an ear lies behind it, never on it
    def clear(x, least=.0007): w = x - C; d = np.linalg.norm(w, axis=1); w = w / d[:, None]; return C + w * np.maximum(d, skin(w) + least)[:, None]

    def wound(ax, R, turns, ph, hand, sd, root=.20, end=1., pace=.22, m=72):
        """the winding way of a lock round the middle line ax. end: how much wider the last turn is (an open ring at the tip)"""
        u = np.random.default_rng(sd); x = resample(CubicSpline(np.linspace(0, 1, len(ax)), ax)(np.linspace(0, 1, 160)), m)[0]; t = np.linspace(0, 1, m); T = unit(np.gradient(x, axis=0)); N = unit(x - C); N = unit(N - T * dot(N, T)); B = np.cross(T, N); s = np.cumsum(1 + pace * np.sin(t * TAU * u.uniform(.5, 1.1) + u.uniform(0, TAU))); s = (s - s[0]) / (s[-1] - s[0]); f = ph + hand * TAU * turns * s
        g = R * S(0, root, t) * (1 + (end - 1) * S(.60, 1., t)) * (1 + .14 * np.sin(t * 7 * u.uniform(.7, 1.3) + u.uniform(0, 6)))
        w = x - C; h = np.linalg.norm(w, axis=1); w = w / h[:, None]; h = h - skin(w); flat = np.clip((h + .0002) / np.maximum(g, 1e-5), .12, 1)      # close to the skin a curl lies down on its side: rings, as flat as there is room for
        p = np.linalg.norm(np.diff(x, axis=0), axis=1).sum() / TAU / max(turns, .1); lean = np.sqrt(1 - flat ** 2); tight = lean * (g * lean < 2.2 * p); lean = np.where(tight > 0, np.minimum(lean, .15 * p / np.maximum(g, 1e-5)), lean); g = g * mix(1, np.minimum(1, 1.05 * p / np.maximum(g, 1e-5)), S(.15, .6, tight)); N = N * flat[:, None] + T * lean[:, None]      # where there is no room for a ring it is a soft wave on the skin, never a zigzag
        e = B * np.sin(f)[:, None] + N * np.cos(f)[:, None]; return x, T, N, B, g, f, e, t

    def curl(i, q, ax, R, turns, sd, main=.0014, side=2.2, few=.7, far=1., per=6.1, layer=5., cells=LOCKS, p=(.30, .28, .20, .22)):
        """one curl: its lock, thinner ones that run beside it and part from it toward the end, a few hairs that have let go"""
        u = np.random.default_rng(sd * 7919 + i); hand = 1 if n4(q[None])[0] > -.15 else -1; ph = 2.4 * n3(q[None] * 1.7)[0] + u.normal(0, .8); many = max(full, 1.); side, few, per = side / many ** 1.6, few / many, per / many ** .30; k0 = M.nl; end = u.uniform(1.15, 1.75) if u.random() < .5 else u.uniform(.55, 1.); x, T, N, B, g, f, e, t = wound(ax, R, turns, ph, hand, sd * 31 + i, end=end); rows = int(np.clip(round(turns * per) + 3, 5, 34)); mir = u.random() < .5
        y = clear(x + e * g[:, None]); w = min(main * K * u.uniform(.70, 1.25) * min(1.12, (R / .0036) ** .5), .60 * R); R_.card(M, H, y, u.choice(cells, p=p), w, rows, bend=e, mirror=mir, layer=layer)
        for j in range(int(side + u.random())):
            f2 = f + hand * u.uniform(.35, 1.2) * (-1) ** j + u.normal(0, .8) * t ** 1.5; g2 = g * u.uniform(.80, 1.35) * (1 + .35 * t * u.normal()); e2 = B * np.sin(f2)[:, None] + N * np.cos(f2)[:, None]; m = int(72 * u.uniform(.70, 1.)); y = clear(x + e2 * g2[:, None] + N * (t * u.uniform(-.001, .0025))[:, None] + B * (t ** 1.4 * u.normal(0, .0016))[:, None])[:m]
            R_.card(M, H, y, u.choice(('lock5', 'lock6', 'lock4', 'lock2'), p=(.36, .30, .20, .14)), w * u.uniform(.55, .95), max(int(rows * m / 72 * .95), 5), bend=e2[:m], mirror=not mir, layer=layer + 1)
        for j in range(int(few + u.random())):
            f2 = f * u.uniform(.70, 1.05) + u.uniform(-1.4, 1.4); g2 = g * u.uniform(.9, 1.7); e2 = B * np.sin(f2)[:, None] + N * np.cos(f2)[:, None]; a, z = u.integers(4, 30), u.integers(56, 73); y = clear(x + e2 * g2[:, None] + N * (t ** 1.5 * u.uniform(0, .005) * tall)[:, None])[a:z]; R_.card(M, H, y, u.choice(FEW), .0020 * K * u.uniform(.7, 1.2), max(int(rows * (z - a) / 72 * .85), 5), bend=e2[a:z], mirror=not mir, layer=9)
        locks.append((k0, M.nl, q, ax))
        if u.random() < far: R_.card(F, H, clear(ax, .0030), u.choice(RINGS), R * 1.75 * u.uniform(.9, 1.2), 5, out=N[::4], mirror=mir, layer=5)

    n7 = field(107, .26); height = lambda q: K * tall * (1 + .16 * n7(q)) * (.0070 + .0085 * top(q)) * (1 - .62 * nape(q)) * (.25 + .75 * S(3, 16, inn(q))) * (1 - .25 * thin(q) * bald)      # over the skin, to the middle of a curl
    reach = lambda q: K * long * (.025 + .013 * top(q)) * (1 - .55 * nape(q)) * (.55 + .45 * S(3, 14, inn(q)))
    # 1. small curls close to the head, under the others, and 2. short curly hair on the skin wherever these leave a gap: soft pieces of a mat, lying the way the hair does
    q = places(400, 73, 12.5, 9., .35); X = axes(q, 74, reach(q) * .85, height(q) * .45); seen = [unit(x - C) for x in X]
    for i, x in enumerate(X): u = r.random(); k0 = M.nl; R_.card(M, H, clear(x, .0016), r.choice(RINGS), .0058 * loose * K * r.uniform(.70, 1.05), 5, mirror=r.random() < .5, layer=2); locks.append((k0, M.nl, q[i], x)); r.random() < .5 and R_.card(F, H, clear(x, .0016), r.choice(RINGS), .0070 * loose * K, 4, mirror=u < .5, layer=2)
    e = spread(2600, lambda q: inn(q) > 9., 71, k=4, hi=2.0); e = e[~an_ear(e)]; gap = np.min([np.full(len(e), .5)] + [np.linalg.norm(e[:, None] - s_[None, ::3], axis=2).min(1) for s_ in seen], axis=0); n = 0
    want = 1 + .55 * bald * thin(e)                                                                       # (closer where so little lies over it)
    while (gap * want).max() > .029 and n < 700:
        i = int((gap * want).argmax()); L = K * long * (.017 + .006 * top(e[i:i + 1])) * (1 - .45 * nape(e[i:i + 1])); w = e[i:i + 1]
        for _ in range(4): w = unit(w - way(C + w, (1.05 * n1(w) + .55 * n2(w)) * calm(w))[0] * L / .1 / K / 8)
        x = axes(w, 7200 + n, L, K * (.0014 + .0020 * top(w)) * S(4, 14, inn(w)), own=.10)[0]; k = K * r.uniform(.75, 1.10); s = r.random() < .5; s_ = unit(x - C); gap = np.minimum(gap, np.linalg.norm(e[:, None] - s_[None, ::3], axis=2).min(1)); gap[i] = 0; n += 1
        old, brow = bald * thin(w)[0], 1 - S(12, 17, inn(w))[0]; b = unit(np.cross(np.gradient(x, axis=0), x - C)); swing = np.linspace(-1, 1, len(x)) ** 2
        def hairs(js, wide, at): [R_.card(M, H, clear(x + b * (k * (wide * j + .0022 * r.normal() * swing + .0036 * r.normal() * np.linspace(-1, 1, len(x))))[:, None], at), r.choice(FEW), .0022 * k, 5, bend=b * r.choice([-1, 1]), mirror=r.random() < .5, layer=1) for j in js]
        if r.random() < brow:                                                                              # near the line: a small open curl or two, nothing painted flat
            for j in ((-1, 1) if r.random() < .5 else (0,)): at_ = np.linspace(0, 1, len(x))[:, None]; y, T, N, B, g, f, e_, t = wound(x + b * (.0016 * j * k + .008 * k * r.normal(0, .8) * at_) + unit(x - C) * (K * r.uniform(.0014, .0034) * np.sin(np.pi * np.minimum(at_ * 1.6, 1) / 2)), K * r.uniform(.0015, .0029), r.uniform(1.0, 2.0), r.uniform(0, TAU), r.choice([-1, 1]), 9000 + 2 * n + j, root=.35, end=r.uniform(.7, 1.5)); R_.card(M, H, clear(y + e_ * g[:, None]), r.choice(('lock4', 'lock5', 'lock6', 'few1')), .0010 * k * r.uniform(.7, 1.2), 11, bend=e_, mirror=s, layer=1)
            hairs((-1, 1), .0020, .0008)
        elif r.random() < .62 - .20 * min(old, 1): R_.card(M, H, clear(x, .0012), r.choice(RINGS), .0062 * k, 5, mirror=s, layer=1)
        elif r.random() < .75 * old: hairs((-2, -1, 0, 1, 2), .0017, .0009)                                 # the crown of an old head: single hairs across the skin, so it shows softly and nowhere as a hole
        else:                                                                                              # short curly hair on the skin
            R_.card(M, H, clear(x, .0010), 'mat', (.0066 - .0014 * min(old, 1)) * k, 4, mirror=s, layer=0, turn=False, roll=r.normal(0, .2))
        brow < .5 and r.random() < .7 and R_.card(F, H, x, 'mat', .0086 * k, 3, mirror=s, layer=0, turn=False)
    # 3. the curls
    q = places(286, 75, 5., 12., .38); u = np.random.default_rng(76); lift = u.uniform(.66, 1.22, len(q)); X = axes(q, 77, reach(q) * u.uniform(.80, 1.25, len(q)), height(q) * lift)
    for i in np.argsort(lift): R = K * loose * (.0021 + .0032 * u.beta(1.6, 2.2)) * (1 - .30 * nape(q[i:i + 1])[0]) * (.70 + .30 * S(3, 12, inn(q[i:i + 1])[0])); L = np.linalg.norm(np.diff(X[i], axis=0), axis=1).sum(); curl(i, q[i], X[i], R, float(np.clip(L / (.0045 + R * u.uniform(1.3, 2.8)), 1., 3.6)), 1)
    # 4. toward the skin of the face: thin open curls, then wisps
    q = places(560, 81, 1.5, 9., .40, till=16., full=min(full, 1.15)); X = axes(q, 82, K * long * (.010 + .013 * S(0, 10, inn(q))) * (1 - .30 * nape(q)), K * tall * (.0020 + .0058 * S(0, 9, inn(q))) * u.uniform(.7, 1.4, len(q)), own=.75)
    for i in range(len(q)): a = S(2, 11, inn(q[i:i + 1])[0]) * (1 - .45 * nape(q[i:i + 1])[0]); r.random() < .45 and R_.card(F, H, clear(X[i], .0012), r.choice(('lock4', 'lock6', 'lock2')), .0030 * K * r.uniform(.6, 1.1), 4, out=X[i] - C, mirror=r.random() < .5, layer=6); curl(i, q[i], X[i], K * loose * u.uniform(.0015, .0034), u.uniform(.7, 1.7) + .5 * a, 2, main=.0008 + .0005 * a, side=.9 * a, few=.35, far=.25 * (a > .8), layer=6, per=7.5, cells=('few1', 'few3', 'lock6', 'lock5', 'lock4'), p=mix(np.array([.32, .58, .10, 0, 0]), np.array([.05, .12, .40, .28, .15]), S(.45, 1., a)))
    # 5. single hairs: standing round the head, and where the skin begins
    q = places(270, 91, 3., 8., .20, full=min(full, 1.)); X = axes(q, 92, K * long * r.uniform(.012, .034, len(q)), height(q) * r.uniform(1.0, 1.75, len(q)), own=.8)
    for i, ax in enumerate(X): R = K * r.uniform(.0014, .0036); a = r.uniform(.3, 1.5); x, T, N, B, g, f, e, t = wound(ax, R, a, r.uniform(0, TAU), r.choice([-1, 1]), 5000 + i, end=r.uniform(.8, 1.8)); R_.card(M, H, clear(x + e * g[:, None]), r.choice(FEW), min(R * .75, K * r.uniform(.0012, .0026)), int(7 + a * 6), bend=e, mirror=r.random() < .5, layer=9)
    n = int((64900 - M.k) / 10); az = r.uniform(-180, 180, n * 4) * DEG; q = direction(az, H.hairline(az) - r.normal(3.4, 3.6, n * 4) * DEG); i_ = inn(q); q = q[(i_ > -2.4) & ~an_ear(q)][:n]; X = axes(q, 94, K * r.uniform(.005, .014, len(q)) * (.7 + .3 * S(0, 6, inn(q))), K * r.uniform(.0006, .0042, len(q)), m=12, own=.55)
    for i, ax in enumerate(X):                                                                            # (each one plain sweep, or a hook at the tip: no wobble in a hair this short)
        x = resample(CubicSpline(np.linspace(0, 1, len(ax)), ax)(np.linspace(0, 1, 40)), 24)[0]; t = np.linspace(0, 1, 24); T = unit(np.gradient(x, axis=0)); N = unit(x - C); B = np.cross(T, N); k = K * r.normal(0, .0030); a = r.uniform(1.4, 2.6); hook = K * r.uniform(-.0022, .0022) * S(.45, 1., t) ** 1.5
        y = clear(x + B * (k * t ** a + hook)[:, None], .0002); b = B * np.sign(k + hook[-1] + 1e-9); R_.card(M, H, y, r.choice(FEW), K * r.uniform(.0010, .0020), 5, bend=b, mirror=r.random() < .5, layer=9)
    # curls this short are springs: they give a millimetre or two and come back. A softer hold (3) lets them sink into the head when she turns, and bald patches come and go
    P.G = [C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; spring(P, [l[:4] for l in locks], n=6, share=.5); hd = lambda q: (np.array(q) * FLIP).round(3).tolist()      # seven guides at most (STRAND16)
    write(P, P.out, {**dict(root=[.200, .195, .186], tip=[.300, .292, .278], grey=.92, white=[.60, .60, .605], a=INK, b=CREAM, cord=RUSH), **look}, hold=40., pic=R_.PIC, cov=R_.COVER, tight=.45, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .100, sum(1 << i for i in range(1, len(P.G))), .04]], nb=[i for i in range(len(P.G)) for _ in (0, 1)])
