"""Folded tail: long hair drawn straight back without a parting, flat over the tops of the ears, tied low with a thong, the tail folded up once on itself and bound in again, so it makes a knot the
length of a thumb at the nape and nothing hangs down for a rope to catch. And the same hair loose, for the night: below the shoulder blades.
Made for Arkaitz, the Basque whaler of the company (docs/research/CREW.md): near black, coarse and straight, dull with salt and smoke, a little browner in the last hand's breadth, a few grey hairs over
the ears. It lies close to the head, so a knitted cap goes over it; the knot stays out below the cap.
at: how far down from the crown it is tied, degrees; fold: how long the folded tail is, metres; big: how thick; slack: how much has worked loose since he tied it, 0 (just done) to 2
loose: True for the hair undone: it falls behind the ears down the back; long: how far below the shoulder its ends reach, metres; full: how many locks. The loose hair moves (HAIR16)
cap: the tied hair under a soft cap, saved as <name>-cap: (how high its edge runs, its slope front to back, sideways, room), None for no such version. beard: a beard in the same file, dict(style=..., ...)"""
from groom import *
from growth import seen, hat
import importlib.util


def _beside(name): s = importlib.util.spec_from_file_location('beside_' + name.replace('-', '_'), os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py')); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def _smooth(q, s): return gaussian_filter1d(q, s, mode='nearest')
def _smooth3(x): return gaussian_filter1d(x, 1.1, axis=0, mode='nearest')


def evenly(P):
    """long hair drawn round a skull: a strip of few rows is a row of flat plates and the outline of the head a row of corners (26 Dec). The same number of points laid otherwise: more of them along the strip, evenly to its
    end, fewer across"""
    lock = P.lock
    def put(x, width, col, rows=20, across=5, **k):
        if rows >= 12 and across > 2 and 'out' not in k and len(x) > 20: n = across * rows; across = 3 if across > 3 else 2; rows = int(round(n * 1.04 / across)); k['bias'] = min(k.get('bias', .35), .10)
        return lock(x, width, col, rows, across, **k)
    P.lock = put


def flyaway(P, X, n=60, out=(.0006, .0042), wander=.006, half=(.000024, .000038)):
    """hairs that have worked loose, each only for a part of the way: it lifts out of the rest, bows, and lies down again. (groom.stray() lets a hair run the whole length of the head at one distance: seen against the light
    that is a second outline drawn round the first)"""
    r = P.rng
    for _ in range(n):
        x = X[r.integers(len(X))]; m = len(x)
        if m < 16: continue
        k = int(m * r.uniform(.14, .42)); a = r.integers(0, max(int(m * .8) - k, 1)); y = x[a:a + max(k, 8)]; t = np.linspace(0, 1, len(y))[:, None]; N = unit(y - P.H.C); T = unit(np.gradient(y, axis=0)); N = unit(N - T * dot(N, T)); B = np.cross(T, N); free = r.random() < .45
        h = r.uniform(*out) * (np.sin(np.pi * t) if not free else t ** 1.6 * 1.5); wire(P.M, y + N * (.0008 + h) + B * (r.normal(0, wander) * t + r.normal(0, .0016) * np.sin(t * r.uniform(4, 9) + r.uniform(0, 6))), r.uniform(*half), 11, H=P.H, layer=9)


def by_the_ear(P, most=.25):
    """the hair right before and behind an ear lies against it: it doesn't see the open sky. strips.openness knows the head and the hair, not the ear, and gave the last finger's breadth so much light that it took two and a half times the sheen of the hair above it: a grey flap
    with an edge in the game's light, worst on black hair (Arkaitz, Ines, 26 Dec). Used as with by_the_ear(P): write(...)"""
    import contextlib, groom
    @contextlib.contextmanager
    def held():
        was = groom.openness
        def see(M, H, *a, **k):
            r = was(M, H, *a, **k); oc = r[0] if isinstance(r, tuple) else r; n = unit(M.P - P.C); az = np.arctan2(n[:, 0], n[:, 2]); a, th = np.abs(az) / DEG, np.arccos(np.clip(n[:, 1], -1, 1)); low = (th - H.hairline(az)) / DEG
            oc -= np.maximum(oc - most, 0) * .92 * S(50, 62, a) * (1 - S(118, 132, a)) * S(-24, -12, low); return r
        groom.openness = see
        try: yield
        finally: groom.openness = was
    return held()


def fold(P, at, a, W, L, hold, n=45, ends=22, slack=1., seed=5):
    """the tail folded on itself: down from the thong, round, and back up into it, its ends standing out above; and the thong wound over both. a: the way it hangs; W, hold: half its thickness, in the
    middle of the fold and where it is tied"""
    r = np.random.default_rng(seed); K = P.K; a = unit(a); up = unit(UP - a * (UP @ a)); up = up if up @ np.array([0, 0, -1.]) > -.2 else -up; sd = np.cross(up, a); s = np.linspace(0, 1, 38)[:, None]; b = np.sin(np.pi * s); lay = []
    t = np.linspace(0, 1, 38)[:, None]; leg, q = np.clip(np.minimum(t, 1 - t) / .36, 0, 1), np.pi * np.clip((t - .36) / .28, 0, 1)
    for k in range(n):                                                                    # shell in shell, each hairpin beside the next: the outer ones make the shape, the others fill it
        f = (1., .78, 1., .50, .20)[k % 5]; u = np.clip((k + .5) / n * 2 - 1 + r.normal(0, .06), -1, 1); w = W * (1 - .30 * u * u) * r.uniform(.94, 1.05) * f; l = L * (1 - .16 * u * u) * r.uniform(.97, 1.03) - W * (1 - f) * .9; h0 = hold * (.12 + .84 * f) * (1.02 - .5 * u * u); wide = S(0, 1, leg)
        x = at + a * (np.where((q > 0) & (q < np.pi), l - w + w * np.sin(q), (l - w) * leg)) + up * np.where((q > 0) & (q < np.pi), w * np.cos(q), np.where(t < .5, 1., -1.) * mix(h0, w, wide)) + sd * (u * mix(hold, W * 1.12, wide)) + sd * r.normal(0, .0016) * K * wide; g = _smooth(r.normal(size=(38, 2)), 8) * 5; x = _smooth3(x + (sd * g[:, :1] + up * g[:, 1:] * .4) * .0009 * K * b)
        o = unit((up * np.cos(q) + a * np.sin(q)) * (1.02 - u * u) ** .5 + sd * (u * abs(u) * 1.3)); m = r.uniform(.8, 1.2) * K; P.lock(x, (.0036 * m, .0054 * m, .0038 * m), r.choice([0, 1, 4], p=[.45, .40, .15]), 22 if f == 1. else 13, 3 if f == 1. else 2, out=o, roll=r.normal(0, .07), layer=9 + f, side=r.choice([-1, 1]), v=(.02, .90), smooth=0, bias=0.); f == 1. and lay.append((x, o))
    for _ in range(int(n * 1.5)):                                                         # thin locks over them, a little out of step
        x, o = lay[r.integers(len(lay))]; i, j = r.integers(0, 9), 38 - r.integers(0, 9); f = r.uniform(.7, 1.25) * K; y = x + o * .0010 * K + sd * r.normal(0, .0022) * K * b; P.lock(y[i:j], (.0010 * f, .0028 * f, .0012 * f), r.choice([2, 3]), 18, 2, out=o[i:j], roll=r.normal(0, .2), layer=11, side=r.choice([-1, 1]), v=(.02, .985), smooth=0, bias=0., far=False)
    for _ in range(int(60 + 50 * slack)): x, o = lay[r.integers(len(lay))]; i = r.integers(1, 16); j = r.integers(i + 10, 37); wire(P.M, x[i:j] + o[i:j] * r.uniform(.0006, .0032) * np.sin(np.linspace(0, np.pi, j - i))[:, None] + sd * r.normal(0, .0022), r.uniform(.000030, .000046), 9, H=P.H, layer=12)
    for k in range(ends):                                                                 # the cut ends stick out over the thong, short and stiff, fanned to both sides
        u = r.uniform(-1, 1); d = unit(-a * r.uniform(.5, 1.) + up * r.uniform(.25, .85) + sd * (u * .8 + r.normal(0, .15))); l = r.uniform(.010, .026) * K; t = np.linspace(0, 1, 9)[:, None]; y = at + up * hold * r.uniform(.3, .95) + sd * u * hold * .9 + d * l * t + a * (.28 * l * t ** 2.2) + sd * r.normal(0, .0016) * t ** 2; o = np.broadcast_to(unit(up + sd * u * .5), y.shape)
        P.lock(y, (.0030 * K, .0036 * K, .0012 * K), r.choice([2, 3]), 6, 2, out=o, roll=r.normal(0, .5), layer=13, side=r.choice([-1, 1]), v=(.30, .985), smooth=0, bias=0., far=k % 2 == 0)
        for _ in range(4): wire(P.M, y + (d * r.uniform(-.1, .35) * l + sd * r.normal(0, .0026) + up * r.normal(0, .0016)) * t ** 1.2 + sd * r.normal(0, .0012), r.uniform(.000030, .000046), 5, H=P.H, layer=13)
    m = 96; t = np.linspace(0, 1, m)[:, None]; q = TAU * 6. * t; h = hold * (1.02 + .03 * np.sin(q * .37 + 1)) * (1 - .10 * np.abs(t * 2 - 1) ** 3); c = at + a * (((t - .5) * .0125 + .0009 * np.sin(q * .5)) * K) + up * np.cos(q) * h + sd * np.sin(q) * h * 1.07; T = unit(np.gradient(c, axis=0)); N = unit(up * np.cos(q) + sd * np.sin(q)); tube(P.M, c, (N, np.cross(T, N)), .0008 * K, .00135 * K, 5, .05, m, 5, layer=20, kind=CORD); strip(P.far, P.H, c[::7], (.005, .005, .005), 6, 12, 2, out=N[::7], v=(0, 1), kind=CORD, layer=20, smooth=0)
    for j, l in ((-1, .030), (1, .021)): e = unit(a * .45 - UP * .4 + sd * .60 * j + up * .55); z = np.linspace(0, 1, 12)[:, None]; y = c[-1] + up * .0012 * K + e * l * K * z - UP * .012 * K * z ** 2 + sd * .0018 * np.sin(z * 5 + j); T = unit(np.gradient(y, axis=0)); N = unit(up - T * (T @ up)[:, None]); tube(P.M, y, (N, np.cross(T, N)), .0007 * K, .0014 * K, 5, .05, 12, 5, layer=20, kind=CORD)


def _clear(H, X, cut=True):
    """hair drawn back from before the ear goes over its rim or is too short to reach it; none is drawn across the hollow of the ear or under its lobe"""
    out = []
    for x in X:
        v = x - H.C; l = np.linalg.norm(v, axis=1); u = v / l[:, None]; e = H.rad(u, True); az, th = angles(u); az = np.abs(az) / DEG; under = (az < 122) & (th / DEG > 101); on = (e - H.rad(u) > (.0012 if cut else .0035) * H.K) & (l < e + .001 * H.K) & (az > 70) & (az < 130)
        if cut: k = int(np.argmax(on | under)) if (on | under).any() else len(x); k >= 5 and out.append(x[:k])
        elif not under.any(): out.append(H.C + u * (l + _smooth(np.where(on, e + .0022 * H.K - l, 0), 1.2))[:, None])
    return out


def _under(P, X):
    """hair flat on the skin, as groom.scalp, but each piece begins narrow: at the temples and in the nape one would see it begin; and
    beside an ear it is narrow all along and runs out before it, or its end is a straight cut on the ear's rim"""
    for x in X:
        az, th = angles(unit(x - P.H.C)); az = np.abs(az) / DEG; near = ((az > 66) & (az < 128) & (th / DEG > 74)).any() and th[0] / DEG > 58; w = (.0034, .0095, .0009) if near else (.0050, .0260, .0040)
        if near and th[-1] / DEG < 104 and az[-1] < 118 and len(x) > 8: x = x[:-2]
        P.lock(x, tuple(k * P.K for k in w), P.rng.choice([0, 1]), 9, 3, bulge=.10, layer=0, side=P.rng.choice([-1, 1]), v=(0, .985))


def back(P, o, g, seed=81, reach=None):
    """the hair on the head itself, drawn to g: the locks, thin ones over them, what lies on the skin, and the hairline hair by hair"""
    H, K, C, r = P.H, P.K, P.C, np.random.default_rng(seed); inside = lambda k: (lambda d: (angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG) & (d @ g < .97)); rim = np.linspace(-172, 172, 80) * DEG; rim = direction(rim, H.hairline(rim) - (r.uniform(4.5, 8.5, 80) + 3.5 * S(40, 55, np.abs(rim) / DEG)) * DEG); return inside, np.concatenate([rim, spread(122, inside(7.5), seed, hi=2.0)])


def head(P, o, g, tied, slack, cap, press):
    """locks, thin locks, scalp and hairline of hair drawn back to one place; tied(path) carries each on from there"""
    H, K, r = P.H, P.K, np.random.default_rng(6); low = _beside('low-bun'); inside, q = back(P, o, g); X, side, d0 = pull(P, o, q, (g, g)); Y = [tied(x) for x in ripple(P, X, .0013 + .0004 * slack, .110, 82, jitter=.6)]; show = set(seen(P, Y, cap).tolist())
    for i in np.argsort(-d0):
        if i in show: w = r.uniform(.8, 1.15) * K; ww, col = low.rooted(P, Y[i], (.0125 * w, .0168 * w, .0062 * w), r.choice([0, 1, 4], p=[.44, .40, .16])); P.lock(Y[i], ww, col, 14, 4, roll=r.normal(0, .10), layer=2 - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .90))
    near = np.linspace(-175, 175, 132) * DEG; near = direction(near, H.hairline(near) - r.uniform(1.4, 6.5, 132) * DEG)      # the first two fingers' breadths: narrow ones, or the hairline would be a row of blunt ends
    N_ = [tied(x) for x in _clear(H, ripple(P, pull(P, dict(o, thick=o['thick'] * [1, .82], skin=.0010), near, (g, g))[0], .0012, .10, 85, jitter=.7), cut=False)]
    for i in seen(P, N_, cap): w = r.uniform(.8, 1.2) * K; P.lock(N_[i], (.0036 * w, .0062 * w, .0030 * w), r.choice([2, 3]), 12, 3, roll=r.normal(0, .14), layer=4, side=r.choice([-1, 1]), v=(0, .985), far=i % 2 == 0)
    Z = [tied(x) for x in ripple(P, pull(P, dict(o, thick=o['thick'] * [1, 1.12], skin=.0024), spread(100, inside(5.), 83, hi=2.0), (g, g))[0], .0018 + .0006 * slack, .085, 84, jitter=.9)]
    for i in seen(P, Z, cap): w = r.uniform(.75, 1.25) * K; P.lock(Z[i], (.0032 * w, .0054 * w, .0024 * w), r.choice([2, 3]), 14, 3, roll=r.normal(0, .24), layer=7, side=r.choice([-1, 1]), v=(0, .985), far=False)
    flat = dict(o, thick=np.array([[0, .0006], [.03, .0016], [.6, .0034]]), skin=.0006); path = lambda s: (lambda q: pull(P, flat, q, (g, g), 24, s)[0]); _under(P, _clear(H, path(.15)(spread(200, inside(4.6), 31, hi=1.95)))); soft_line(P, o, lambda q: _clear(H, pull(P, dict(o, thick=o['thick'] * [1, .8], skin=.0006), q, (g, g), 24, .12)[0]), n=230, span=125, inside=(-.9, 3.0)); low.begin(P, lambda q: _clear(H, path(.11)(q)), 700, 47)
    hairs(P, X, 200, rows=9, width=.004, out=(.0002, .0024), wander=.0024); edge_hairs(P, o, 260, long=(.004, .011), back=.6); flyaway(P, Y, int(34 + 44 * slack), out=(.0004, .0030)); return X, Y


def tail(P, look, at, fold_, big, slack, cap, beard):
    evenly(P); H, K, C, r = P.H, P.K, P.C, P.rng; r = np.random.default_rng(17); g = direction(np.array([180 * DEG]), np.array([at * DEG]))[0]; A = H.on_scalp(direction(np.array([0.]), np.array([44 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .999]), np.array([40 * DEG])))[0]; press = .62 if cap else 1.
    o = dict(part=(A, B), to=g, thick=np.array([[0, .0008], [.02, .0034 * press], [.05, .0058 * press], [.09, .0074 * press], [.16, .0084 * press], [.6, .0090 * press]]), turn=(-.02, -.01)); P.groom = o; n0 = unit(g * [1, .2, 1] + UP * -.05); foot = H.on_scalp(g[None])[0] + n0 * .0125 * K; hold = .0098 * K * big ** .5
    def tied(x): v = x[-1] - foot; v = v - n0 * (v @ n0); v = unit(v + 1e-6); return tie_in(x, foot + v * r.uniform(.2, .85) * hold * [1, .8, 1] - UP * .002 * K, unit(n0 * .55 - UP * .75 - v * .35), 8)
    X, Y = head(P, o, g, tied, slack, cap, press); a = unit(np.array([.04, -.97, -.17])); fold(P, foot - UP * .0035 * K + n0 * .002 * K, a, .0150 * K * big, fold_ * K, hold, slack=slack)
    inn = lambda az, k=1.6: H.hairline(az * DEG) / DEG - k                                 # what has come out of it since: short ends before the ears and in the nape, one thin strand at a temple
    if slack: 
        if not cap: fall(P, 61, inn(61), .052 * min(slack, 1.4), 1, (.85, -.10, .10), ph=.6, lam=.075, amp=.0034, end=1.2, w=(.0003, .0007, .0002), hairs=3, rows=14, wide=.0035, drop=.16, off=.0016)
        for az, L in ((-67, .040), (74, .022)): fall(P, az, inn(az, 1.), L * min(slack, 1.4), None, (.75, -.2, .0), ph=r.uniform(0, 6), lam=.065, amp=.0028, w=(.0003, .0006, .0002), hairs=2, wide=.005, drop=.35, off=.0012, rows=10)
        for k in range(int(9 * slack)): az = r.uniform(114, 168) * (1 if k % 2 else -1); fall(P, az, H.hairline(az * DEG) / DEG - r.uniform(.4, 3.2), r.uniform(.014, .040), None, (r.uniform(-.2, .4), -.8, r.uniform(-.5, -.1)), ph=r.uniform(0, 6), lam=.09, amp=r.uniform(.0006, .0016), w=(.0003, .0010, .0003), hairs=4, wide=.0032, off=.0010, rows=9)
    s = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [s, s + [0, .001, 0]]; P.loose.setdefault(-1, 0); P.M.calm = .20; _beside('square-crop').hollows(P); beard and _beside(beard.get('style', 'round-beard')).attach(P, beard); print('points', P.M.k, P.far.k)
    with by_the_ear(P): write(P, P.out, {**look, **hat(P, cap)}, hold=1.6)


def _drape(H, X, body, lane, off, y0, sh, rounds=40):
    """from behind the ears hair falls in one line to where it meets the back, just under the shoulder's height, and lies along the back from there"""
    n, M, _ = X.shape; L = np.linalg.norm(np.diff(X, axis=1), axis=2)[:, 0]; neck = H.C[1] - .11 * H.K; out = []
    for k in range(n):
        x = X[k]; i = int(np.argmax(x[:, 1] < y0)) if x[0, 1] > y0 else 4; i = i or M - 1; top = x[i]; y = np.linspace(top[1], top[1] - L[k] * (M - i) * 1.02, 160); t = np.clip((top[1] - y) / (top[1] - sh - .012), 0, 1); t = t * (.45 + .55 * t ** .5); q = np.stack([mix(top[0], lane[k], S(y0, neck - .02, y)), y, np.full(160, top[2])], 1); at = lambda p: -body.at(body.b, p) + abs(off[k])
        rest = at(np.array([[lane[k], sh - .045, top[2]]]))[0]; z = mix(-top[2], max(rest, -top[2] - .02), t); lim = np.where(y < neck + .03, at(q), -9.); z = z + S(neck + .025, neck - .06, y) * np.maximum(lim - z, 0); low = y < sh - .05; step = .10 * (y[0] - y[1])      # below the shoulder blade's height it comes back to the body, as far as its stiffness lets it
        for j in np.flatnonzero(low): z[j] = max(lim[j], z[j - 1] - step)
        q[:, 2] = -_smooth(z, 6); w = np.concatenate([x[:i], even(q[None], M - i)[0][0]]); f = w.copy(); keep = max(i - 4, 2)
        for _ in range(rounds): w[1:-1] = w[1:-1] * .5 + (w[:-2] + w[2:]) * .25; w[:keep] = f[:keep]
        low = w[:, 1] < neck - .05; w[low, 2] = -np.maximum(-w[low, 2], at(w[low]) * 1.); w[:, 2] = np.where(low, -_smooth(-w[:, 2], 1.5), w[:, 2]); out.append(w)
    return np.array(out)


def down(P, look, at, long, full, slack, beard):
    """the hair undone: back from the brow over the ears as it has lain all day, then straight down the back"""
    H, K, C = P.H, P.K, P.C; r = np.random.default_rng(23); O = P.O * FLIP; sh = O[3][1]; LL = _beside('loose-long'); A = H.on_scalp(direction(np.array([0.]), np.array([44 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .999]), np.array([40 * DEG])))[0]; o = dict(part=(A, B), thick=np.array([[0, .0008], [.02, .0030], [.05, .0046], [.09, .0058], [.16, .0068], [.6, .0076]]), turn=(-.02, -.01)); mid = direction(np.array([180 * DEG]), np.array([at * DEG]))[0]; P.groom = dict(o, to=mid)
    def drawn(q, o, seed=0, **w):
        """each lock to its own place across the back of the head, so it stays as wide as the head"""
        a, t = angles(q); u = np.sign(q[:, 0]) * np.clip(np.abs(q[:, 0]) * (.45 + .55 * S(100, 30, t / DEG)) + .60 * S(60, 100, np.abs(a) / DEG) * S(40, 75, t / DEG) * (np.abs(a) / DEG < 150), 0, .92); key = np.clip(np.round(u / .92 * 24 + r.normal(0, .5, len(q))), -24, 24).astype(int); out = [None] * len(q); d0 = np.zeros(len(q))
        for k in np.unique(key):
            g = direction(np.array([(180 - abs(k) / 24 * 58) * DEG * (1 if k >= 0 else -1)]), np.array([104 * DEG]))[0]; i = np.flatnonzero(key == k); X, _, d = pull(P, dict(o, to=g), q[i], (g, g), **w)
            for j, x, e in zip(i, X, d): out[j] = x; d0[j] = e
        return out, d0
    def over(x): v = x - C; l = np.linalg.norm(v, axis=1); u = v / l[:, None]; e = H.rad(u, True); return C + u * (l + _smooth(np.where(e - H.rad(u) > .0025 * K, np.maximum(e + .0024 * K - l, 0), 0), 1.2))[:, None]
    inside = lambda k: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG); rim = np.linspace(-178, 178, int(84 * full)) * DEG; rim = direction(rim, H.hairline(rim) - r.uniform(3.4, 7.4, len(rim)) * DEG); q = np.concatenate([rim, spread(int(132 * full), inside(4.), 81, hi=2.1)]); X, d0 = drawn(q, o); X = [over(x) for x in X]; n = len(X); M = 100; step = .0062 * K; Z = np.empty((n, M, 3))
    for k, x in enumerate(X): m = min(max(int(np.linalg.norm(np.diff(x, axis=0), axis=1).sum() / step), 4), 60); y = resample(x, m)[0]; Z[k, :m] = y; Z[k, m:] = y[-1] - UP * step * np.arange(1, M - m + 1)[:, None]
    y0 = C[1] - .034 * K; e = np.array([z[(int(np.argmax(z[:, 1] < y0)) or M - 1) if z[0, 1] > y0 else 4] for z in Z]); order = np.argsort(e[:, 0]); lane = np.empty(n); lane[order] = np.linspace(-.090, .090, n) * K; up = 1 - np.clip(d0 / (.17 * K), 0, 1); rank = r.random(n); off = -(.0040 + .0060 * up + .010 * rank * (1 - .4 * np.abs(lane) / .1)); Z = _drape(H, Z, P.F, lane, off, y0, sh)
    tip = sh - long + .022 * value_noise(lane / K / .016 + 5, 3) + .030 * (rank - .5) - .018 * np.exp(-(lane / .05) ** 2); Z = np.concatenate([even(x[:max(int(np.argmax(x[:, 1] < y)) or M, 14)][None], 60)[0] for x, y in zip(Z, tip)]); Z, ph, amp, _ = waves(H, Z, y0 + .040, amp=((0, .0005), (.06, .0014), (.13, .0026), (.30, .0036)), lam=.150, seed=15); Z, _, _ = H.lift(Z, .0024); T, N, B_ = frames(H, Z, .85)
    cut = np.quantile(lane, [.22, .5, .78]); lot = 2 + np.searchsorted(cut, lane); G = [np.mean([resample(x[max(int(np.argmax(x[:, 1] < y0 + .03)), 0):], 6)[0] for x in Z[lot == g]], 0) for g in range(2, 6)]; far = P.farloose = getattr(P, 'farloose', {})
    for k in np.argsort(up + .5 * rank):
        l0, f0 = P.M.nl, P.far.nl; w = r.uniform(.70, 1.2) * K; P.lock(Z[k], (.0036 * w, .0118 * w, .0034 * w), r.choice([0, 1, 2], p=[.34, .30, .36]), 25, 3 if up[k] > .30 else 2, roll=r.normal(0, .12), out=N[k], layer=2 + up[k] + .5 * rank[k], side=r.choice([-1, 1]), v=(0, .985))
        j = r.integers(0, 26); m = 60 - j; u = np.linspace(0, 1, m)[:, None]; y = Z[k][j:] + N[k][j:] * (.0010 + .0026 * r.random()) * S(0, .15, u) + B_[k][j:] * (r.normal(0, .0050) * S(0, .3, u) + r.normal(0, .009) * u ** 1.4) * K; P.lock(y, (.0012 * K, .0058 * K, .0016 * K), r.choice([2, 3]), 16, 2, roll=r.normal(0, .3), out=N[k][j:], layer=5, side=r.choice([-1, 1]), v=(.02, .985), far=False)
        for _ in range(2): j, z = r.integers(0, 24), r.integers(48, 61); u = np.linspace(0, 1, z - j)[:, None]; y = Z[k][j:z] + N[k][j:z] * (.0010 + .0050 * r.random() * np.sin(np.pi * u * r.uniform(.5, 1.1))) + B_[k][j:z] * (r.normal(0, .0060) + r.normal(0, .010) * u) * K; wire(P.M, y, r.uniform(.000030, .000046), 12, H=H, out=unit(N[k][j:z][np.linspace(0, z - j - 1, 12).astype(int)]), layer=9)
        P.loose.update({l: int(lot[k]) for l in range(l0, P.M.nl)}); far.update({l: int(lot[k]) for l in range(f0, P.far.nl)})
    near = np.linspace(-175, 175, 120) * DEG; near = direction(near, H.hairline(near) - r.uniform(1.4, 6.5, 120) * DEG)
    for i, x in enumerate(_clear(H, drawn(near, dict(o, thick=o['thick'] * [1, .8], skin=.0010), M=30, length=.17)[0])): w = r.uniform(.8, 1.2) * K; P.lock(x, (.0036 * w, .0062 * w, .0030 * w), r.choice([2, 3]), 11, 3, roll=r.normal(0, .14), layer=4, side=r.choice([-1, 1]), v=(0, .985), far=i % 2 == 0)
    flat = dict(o, thick=np.array([[0, .0006], [.03, .0016], [.6, .0034]]), skin=.0006); path = lambda s, f=flat: (lambda q: drawn(q, f, M=24, length=s)[0]); P.groom = dict(o, to=mid); _under(P, _clear(H, path(.15)(spread(200, inside(4.6), 31, hi=1.95)))); soft = path(.12, dict(o, thick=o['thick'] * [1, .8], skin=.0006)); soft_line(P, o, lambda q: _clear(H, soft(q)), n=250, span=125, inside=(-.9, 3.0)); _beside('low-bun').begin(P, lambda q: _clear(H, path(.11)(q)), 900, 47); edge_hairs(P, o, 280, long=(.004, .012), back=.5); stray(P, list(Z), 60, out=(.002, .008), wander=.010)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still, still + [0, .001, 0]] + G; hd = lambda q: (np.array(q) * FLIP).round(3).tolist(); under = []
    for g in range(2, 6): f = resample(P.G[g], 40)[0]; _, nn, h = H.lift(f, 0.); under += [w for y in np.linspace(min(sh + .035, f[:, 1].max()), f[-1, 1] + .01, 4) for w in rests(P, f, nn, g, float(np.clip(h[np.argmin(np.abs(f[:, 1] - y))], .003, .03)), [y])] if (f[:, 1] < sh + .05).any() else []
    beard and _beside(beard.get('style', 'round-beard')).attach(P, beard); print('points', P.M.k, P.far.k); write(P, P.out, look, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 60, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .075, 60, .03], *under], nb=[0, 0, 1, 1, 2, 3, 2, 4, 3, 5, 4, 5])


LOOK = dict(root=[.0078, .0056, .0046], tip=[.0250, .0165, .0108], grey=.04, white=[.26, .24, .21], a=INK, b=CREAM, cord=[.046, .025, .0125])


def grow(P, look={}, at=119, fold=.056, big=1., slack=1., loose=False, long=.225, full=1., cap=(.030, -.10, .0, .0065), beard=None, **opt):
    look = {**LOOK, **look}
    if loose: return down(P, look, at, long, full, slack, beard)
    bare, slug = P.H.bare.copy(), P.slug; tail(P, look, at, fold, big, slack, None, beard)
    if cap: P.slug = slug + '-cap'; P.H.bare, P.M, P.far, P.G, P.loose, P.farloose = bare, Mesh(), Mesh(), [], {}, {}; tail(P, look, at, fold, big, slack, cap, beard); P.slug = slug
