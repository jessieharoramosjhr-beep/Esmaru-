"""Wet hair, and hair that has not been combed since: it lies flat on the skull and hangs in strings to the jaw (Oswin Reed: "Thrown in the water", cast.json).
Water pulls neighbouring hairs together, so there is no body in it and no curl: from the crown each part of the head runs into its own few strings, wide and
flat on the scalp, narrow as cord from the ear down, ending in points, with skin showing between them. They stick to forehead, cheek and neck.
long: how far the ends hang below the ear, metres; full: how many strings (1 is thin hair, 1.6 thick); face: strings that fall over the brow; bend: how far
from straight they hang; part: where the hair falls apart, degrees to their own left"""
from groom import *


def grow(P, look={}, long=.060, full=1., face=5, bend=.0030, part=9, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; many = lambda n: int(round(n * full)); pa = np.array([part * DEG]); P.farloose = {}
    A = H.on_scalp(direction(pa, H.hairline(pa) + .5 * DEG))[0]; B = H.on_scalp(direction(np.array([170 * DEG]), np.array([20 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0005], [.02, .0016], [.05, .0026], [.09, .0034], [.6, .0040]]), front=(.10, .9), back=.62, side_back=.04, down=.80, skin=.0012); P.groom = o; side = part_side(H, o); inside = lambda m: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - m * DEG)
    ear = C[1] - .010 * K
    # ---------- the strings: where each hangs, and the hair that runs into it ----------
    root = spread(many(270), inside(.6), 111, hi=1.84); sd = side(root); M = 64; X, d0, _ = trace(H, root, sd, o, np.full(len(root), .33 * K), M); X, _, _ = H.lift(X, .0022)
    low = np.array([int(np.argmax(x[:, 1] < ear)) or M - 1 for x in X]); pe = X[np.arange(len(X)), low]; az = np.arctan2(pe[:, 0], pe[:, 2] - C[2]) / DEG
    m = many(38); hub = np.sort(np.linspace(-180, 180, m, endpoint=False) + r.normal(0, 2.6, m)); own = np.array([int(np.argmin(np.abs((hub - a + 180) % 360 - 180))) for a in az]); tip = C[1] - (.048 + long + .022 * value_noise(hub / 14 + 40, 3) + r.normal(0, .013, m)) * K + .010 * K * (np.abs(hub) > 120)
    ways, G = {}, []
    for j in range(m):
        i = np.where(own == j)[0]
        if not len(i): continue
        y = X[i]; c = np.mean([resample(x[max(int(np.argmax(x[:, 1] < C[1] + .035 * K)), 0):], 40)[0] for x in y], 0); s = np.linspace(0, 1, 40)[:, None]; T = unit(np.gradient(c, axis=0)); N = unit((c - C) * [1, .1, 1]); N = unit(N - T * dot(N, T)); Bn = np.cross(T, N); ph = r.uniform(0, TAU); c = c + Bn * (np.sin(ph + TAU * s * r.uniform(1.0, 1.7)) - np.sin(ph)) * bend * K * r.uniform(.5, 1.5) * S(.1, .6, s); c, _, _ = H.lift(c, .0030); c[1:-1] = gaussian_filter1d(c, 1.5, axis=0, mode='nearest')[1:-1]; ways[j] = c
    def into(x, c, tight):
        """one lock over the skull, drawn into the string c on its way down, and cut where the string ends"""
        q = x.copy() 
        for a in range(len(x)):
            w = float(S(C[1] + .055 * K, C[1] - .040 * K, x[a, 1])) * tight
            if w > 0: b = c[int(np.argmin(np.abs(c[:, 1] - x[a, 1])))]; q[a] = x[a] + (b - x[a]) * w
        q[1:-1] = gaussian_filter1d(q, 1.6, axis=0, mode='nearest')[1:-1]; return q
    def cut(x, y): n = max(int(np.argmax(x[:, 1] < min(y, x[0, 1] - .030 * K))) or len(x), 10); return resample(x[:n], 48)[0]
    up = 1 - np.clip(d0 / (.17 * K), 0, 1); turn = lambda a: a % 360; cuts = np.quantile([turn(hub[j]) for j in ways], [.25, .5, .75]); quarter = lambda a: 1 + int((turn(a) >= cuts).sum()); lay_ = []
    for k in np.argsort(up + r.random(len(root)) * .4):
        j = own[k]
        if j not in ways: continue
        q = cut(into(X[k], ways[j], r.uniform(.80, 1.)), tip[j] + r.uniform(-.004, .040) * K); q, N, h = H.lift(q, .0026 + .0018 * r.random()); w = r.uniform(.75, 1.25) * K; s = np.linspace(0, 1, 48); g = quarter(hub[j]); l0, f0 = P.M.nl, P.far.nl
        P.lock(q, (.0062 * w, .0104 * w, .0010 * w), r.choice([0, 1, 2], p=[.35, .35, .30]), 24, 3, out=N, roll=r.normal(0, .10), layer=2 + up[k], side=r.choice([-1, 1]), v=(0, .985), bulge=.22, bias=.0); lay_.append(q)
        if r.random() < .6: P.lock(q + N * .0009 + r.normal(0, .0007, 3) * s[:, None], (.0014 * w, .0042 * w, .0008 * w), r.choice([2, 3]), 20, 2, out=N, roll=r.normal(0, .3), layer=4 + up[k], side=r.choice([-1, 1]), v=(.02, .985), bulge=.1, far=False)
        for _ in range(2): e = r.integers(34, 49); wire(P.M, (q + N * r.uniform(.0004, .0022) + r.normal(0, .0016, 3) * s[:, None])[:e], r.uniform(.000028, .000044), 12, H=H, layer=9)
        P.loose.update({l: g for l in range(l0, P.M.nl)}); P.farloose.update({l: g for l in range(f0, P.far.nl)})
    # ---------- the skin of the head shows through, but not in patches: hair flat on it everywhere ----------
    flat = dict(o, thick=np.array([[0, .0004], [.03, .0010], [.6, .0016]]), skin=.0005)
    scalp(P, flat, 235, paths=lambda q: list(trace(H, q, side(q), flat, (np.clip(.10 * ((q[:, 1] * .1 + .075) / .15), .018, .10)) * K, 22)[0]), tip=True)
    soft_line(P, o, lambda q: trace(H, q, side(q), flat, np.full(len(q), .055 * K), 24)[0], n=230, span=125, inside=(-.9, 2.6)); edge_hairs(P, o, 460, long=(.008, .030), back=.10)
    for s in (-1, 1):                                          # no combed line where it falls apart: hair from both sides crosses it unevenly
        n = many(90); t = (np.arange(n) + r.uniform(0, 1, n)) / n * 1.12 - .03; q = A + (B - A) * t[:, None]; q[:, 0] += -s * np.abs(r.normal(.0016, .0040, n)); q = unit(q - C); q = q[inside(-.4)(q)]; n = len(q); Y = trace(H, q, np.full(n, float(s)), dict(o, thick=o['thick'] * [1, 1.15]), np.full(n, .085 * K), 24)[0]
        for x in Y: w = r.uniform(.7, 1.3) * K; e = max(int(24 * r.uniform(.5, 1.)), 8); P.lock(x[:e], (.0022 * w, .0066 * w, .0030 * w), r.choice([1, 2, 3]), 10, 2, roll=r.normal(0, .15), layer=6, side=r.choice([-1, 1]), v=(0, .985), far=False)
    n = many(110); az = r.uniform(-np.pi, np.pi, n); q = unit(unit(B - C) + direction(az, np.full(n, np.pi / 2)) * [1, .3, 1] * np.abs(r.normal(0, .26, n))[:, None])      # and at the crown, where every way of lying meets
    for x in trace(H, q, side(q), dict(o, thick=o['thick'] * [1, 1.1]), np.full(n, .10 * K), 24)[0]: w = r.uniform(.8, 1.4) * K; e = max(int(24 * r.uniform(.6, 1.)), 8); P.lock(x[:e], (.0040 * w, .0100 * w, .0030 * w), r.choice([0, 1, 4]), 10, 2, roll=r.normal(0, .10), layer=5, side=r.choice([-1, 1]), v=(0, .985), far=r.random() < .5)
    # ---------- strings that have come forward and stick to the brow and the cheek ----------
    for i, a in enumerate(np.array([-31, 24, -13, 40, -47, 33, -22, 11])[:face]):
        g = 5 if a < 0 else 6; L = (.110, .135, .080, .125, .130, .12, .10, .09)[i]
        for j in range(3): l0 = P.M.nl; fall(P, a + r.normal(0, 1.1), H.hairline(np.array([a * DEG]))[0] / DEG - 2.5 - 1.2 * j, L * r.uniform(.82, 1.05), guide=g, first=(.35, .1, .5), off=.0032 + .0006 * j, amp=.0016, lam=.075, ph=1.7 * i, w=(.0016 * K, .0040 * K, .0008 * K), hairs=3, wide=.0016, drop=.30, rows=20, far=10 if j == 0 else 0)
    stray(P, lay_, 26, out=(.0000, .0012), wander=.004)
    # ---------- what moves: the game has room for seven guides: four parts of the head hang free below the ear, the strings on the face by themselves ----------
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still]
    for g in range(1, 5): c = [resample(np.concatenate([w, w[-1:] - [0, .004, 0]]), 6)[0] for j, w in ways.items() if quarter(hub[j]) == g]; P.G.append(np.mean(c, 0))
    for s in (-1, 1): e = H.on_scalp(direction(np.array([s * 36 * DEG]), H.hairline(np.array([36 * DEG]))))[0]; x = np.stack([np.linspace(e[0], e[0] * 1.12, 6), np.linspace(e[1], e[1] - .150 * K, 6), np.full(6, e[2] + .004)], 1); P.G.append(H.lift(x, .004)[0])
    hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0062, .0046, .0038], tip=[.0125, .0090, .0070], grey=0, a=INK, b=CREAM, cord=OCHRE), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .100, 124, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .066, 124, .03]], nb=[0, 0, 1, 2, 1, 3, 2, 4, 3, 4, 5, 5, 6, 6])
