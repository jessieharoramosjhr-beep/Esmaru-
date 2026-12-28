"""A servant's hair: "black hair in a low bun" (made for one of the two sisters, docs/THE-SISTERS.md). Parted with a finger a little off the middle, drawn back over the tops of the ears with
wet hands before light, twisted into one rope, wound low on the neck and tied down with a strip of linen, by somebody with other work to do. By noon it has slackened:
the rope stands open in places, a loop has slipped, single hairs are out at temple and nape. It lies close to the head everywhere, so a coif or a kerchief can go over it.
part: how far off the middle the parting starts, in degrees; at: how far down from the crown the bun sits; big: its size; slack: how much has come loose, 0 to 2"""
from groom import *


def rooted(P, x, w, col):
    """near the hairline no lock starts as a slab: it leaves the skin as a few hairs and is itself a finger's breadth on"""
    if hasattr(P, 'root'): return w, col
    az, th = angles(unit(x[:1] - P.C)); f = float(S(17, 6, (P.H.hairline(az) - th)[0] / DEG)); return (w[0] * (1 - .74 * f), w[1] * (1 - .12 * f), w[2]), int(P.rng.integers(2)) if col == 4 and f > .2 else col


def begin(P, paths, n, seed=47):
    """where the hair begins, hair by hair all the way round, nape and temples too (as in slick-braid): hardly any at the edge, more with every millimetre behind it"""
    if hasattr(P, 'root'): return
    H, K, r = P.H, P.K, np.random.default_rng(seed); az = r.uniform(-180, 180, n * 2); z = np.abs(az); az = az[(z < 88) | (z > 112)][:n]; z = np.abs(az); e = -.9 + 1.5 * value_noise(az / 7 + 60, seed) + .7 * value_noise(az / 2.3 + 90, seed + 1) + 9.5 * r.random(len(az)) ** .85; low = np.maximum(S(64, 78, z) * S(100, 88, z), S(112, 126, z)); X = paths(direction(az * DEG, H.hairline(az * DEG) - e * DEG))
    for x, k in zip(X, low):
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; L = min(r.uniform(.022, .052) * (1 - .35 * k) * K, s[-1]); t = np.linspace(0, L, 9); y = np.stack([np.interp(t, s, x[:, c]) for c in range(3)], 1); _, nn, h = H.lift(y, 0.); y = y - nn * np.where(h < .008, (h - .0003) * (1 - S(0, .011, t)), 0)[:, None]
        T = unit(np.gradient(y, axis=0)); B = np.cross(T, nn); y = y + (B * r.normal(0, .0016 + .0016 * k) + nn * r.uniform(0, .0009)) * (t / L)[:, None] ** 1.3; wire(P.M, y, r.uniform(.000028, .000050), 5, H=H, layer=8)


def bun(P, at, axis, R=(.0045, .0250), rope=.0150, turns=1.85, rise=.020, start=2.2, twist=3.1, n=13, slack=1., seed=9):
    """the twisted rope of hair wound on itself, from the middle outward, its end pushed under. R: radius of the winding, inside and outside; rope: half the rope's own
    thickness; rise: how far the middle stands out; twist: turns of the rope about itself; n: locks round the rope"""
    H, K = P.H, P.K; r = np.random.default_rng(seed); a = unit(np.array(axis, float)); e1 = unit(np.cross(UP, a)); e2 = np.cross(a, e1); m = 150; t = np.linspace(0, 1, m); wob = lambda k, q: GF1(r.normal(size=m), q) * np.sqrt(q) * 1.9 * k
    ph = start + TAU * turns * t; q = (R[0] + (R[1] - R[0]) * t ** .80) * K + wob(.0011, 14) * K * S(0, .3, t); way = e1 * np.cos(ph)[:, None] + e2 * (np.sin(ph) * 1.06)[:, None]; hang = S(0, 1, t) * .0035 * K
    x = at + way * q[:, None] + a * (rise * K * (1 - t) ** 1.25 + wob(.0009, 12) * K - .014 * K * S(.90, 1, t))[:, None] - UP * hang[:, None]; T = unit(np.gradient(x, axis=0)); N = unit(a + way * (.60 * S(.2, .8, t))[:, None]); N = unit(N - T * dot(N, T)); B = np.cross(T, N); half = rope * K * (.80 + .20 * S(0, .35, t)) * (1 - .45 * S(.90, 1, t)) * (1 + wob(.05, 10))
    def ring(k, out, ease=0.): f = k + TAU * twist * t + ease; return x + (N * (np.cos(f) * .86)[:, None] + B * np.sin(f)[:, None]) * (half * out)[:, None], unit(N * np.cos(f)[:, None] + B * np.sin(f)[:, None])
    for k in range(n):
        f = TAU * k / n + r.normal(0, .10); y, o = ring(f, .90 * r.uniform(.94, 1.06) + wob(.035, 9), wob(.16, 16)); w = r.uniform(.85, 1.2) * K; i, j = r.integers(0, 5), m - r.integers(0, 5); P.lock(y[i:j], (.0105 * w, .0120 * w, .0085 * w), r.choice([0, 1, 4], p=[.45, .40, .15]), 34, 4, out=o[i:j], roll=r.normal(0, .10), layer=9 + k * .01, side=r.choice([-1, 1]), v=(.02, .90), smooth=0, bias=0.)
    for k in range(int(n * 1.6)):                              # thinner locks riding on the rope, a little out of step with it
        f = r.uniform(0, TAU); y, o = ring(f, 1.01 + wob(.05, 8), wob(.42, 14)); a0 = r.integers(0, 60); b0 = min(m, a0 + r.integers(50, 110)); w = r.uniform(.7, 1.2) * K; P.lock(y[a0:b0], (.0026 * w, .0052 * w, .0022 * w), r.choice([2, 3]), 20, 3, out=o[a0:b0], roll=r.normal(0, .25), layer=11, side=r.choice([-1, 1]), v=(0, .985), smooth=0, bias=0., far=False)
    for k in range(int(90 * slack)):                           # single hairs standing off it
        f = r.uniform(0, TAU); y, o = ring(f, 1.02, wob(.6, 12)); a0 = r.integers(0, 110); b0 = min(m, a0 + r.integers(18, 60)); s = np.linspace(0, 1, b0 - a0)[:, None]; wire(P.M, y[a0:b0] + o[a0:b0] * r.uniform(.0006, .0042) * np.sin(np.pi * s) + T[a0:b0] * r.normal(0, .002), r.uniform(.000028, .000044), 9, H=H, layer=12)
    return x, way, a, half


def tape(P, at, axis, R, turns=2.2, w=.0075, tails=(.066, .047)):
    """a torn strip of linen drawn round the foot of the bun and knotted underneath, its two ends hanging"""
    K, H = P.K, P.H; r = np.random.default_rng(3); a = unit(np.array(axis, float)); e1 = unit(np.cross(UP, a)); e2 = np.cross(a, e1); m = 64; t = np.linspace(0, 1, m); f = -np.pi / 2 + TAU * turns * t; way = e1 * np.cos(f)[:, None] + e2 * np.sin(f)[:, None]; c = at + way * R * K + a * ((np.sin(f * .5 + 1.) * .0016 + (t - .5) * .0030) * K)[:, None]; T = unit(np.gradient(c, axis=0)); N = unit(way - T * dot(way, T))
    tube(P.M, c, (np.cross(T, N), N), w * .5 * K, .0011 * K, 5, .05, 64, 6, layer=20, kind=CORD); strip(P.far, H, c[::5], (.006, .006, .006), 5, 12, 2, out=N[::5], v=(0, 1), kind=CORD, layer=20, smooth=0); p = c[-1]
    for j, L in zip((-1, 1), tails):
        s = np.linspace(0, 1, 16)[:, None]; d = unit(-UP * .7 + e1 * .55 * j + a * .35); y = p + d * L * K * s - UP * .020 * K * s ** 2 - e1 * j * .016 * K * s ** 2 + e1 * .0026 * np.sin(s * 5 + j) - a * .020 * K * s ** 1.6; y, _, _ = H.lift(y, .0060); T = unit(np.gradient(y, axis=0)); N = unit(np.broadcast_to(a, T.shape) + e1 * 1.1 * np.sin(s * 5.5 + j)); N = unit(N - T * dot(N, T)); tube(P.M, y, (np.cross(T, N), N), w * K * (.40 - .13 * s[:, 0] + .05 * np.sin(s[:, 0] * 11 + 2 * j)), .0006 * K, 5, .05, 16, 6, layer=20, kind=CORD)


def GF1(q, s): return gaussian_filter1d(q, s, mode='nearest')


def grow(P, look={}, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; slack, big = opt.get('slack', 1.), opt.get('big', 1.); pa = opt.get('part', 9.)
    A = H.on_scalp(direction(np.array([pa * DEG]), np.array([45.5 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .985]), np.array([20 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0008], [.02, .0040], [.05, .0076], [.09, .0098], [.15, .0104], [.26, .0100], [.6, .0100]]), front=(.05, .85), back=1.25, side_back=.45, down=.62, turn=(.040, .14)); g = direction(np.array([180 * DEG]), np.array([opt.get('at', 115) * DEG]))[0]; P.groom = o
    axis = np.array([0, -.16, -1.]); a0 = unit(axis); foot = H.on_scalp(g[None])[0] + a0 * .0130 * K; e1 = unit(np.cross(UP, a0)); e2 = np.cross(a0, e1)
    def tied(X):                                               # every lock goes into the foot of the bun, from its own side
        out = []
        for x in X: v = x[-1] - foot; v = v - a0 * (v @ a0); v = unit(v + 1e-6); out.append(tie_in(x, foot + v * r.uniform(.45, .95) * .0135 * K, unit(a0 * 1.1 - v * .5), 8))
        return out
    row = []                                                   # the two sides of the parting, then down the middle behind it
    for sd in (-1, 1): t = np.linspace(0, 1.02, 17); q = A + (B - A) * t[:, None]; q[:, 0] += sd * .0011 + .0010 * np.sin(t * 9); row.append(unit(q - C))
    for sd in (-1, 1): t = np.array([.07, .17, .28, .40, .53, .67])[:, None]; q = unit(mix(unit(B - C), g, t)); q[:, 0] += sd * .016; row.append(unit(q))
    row = np.concatenate(row); more = spread(150, lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - 3.2 * DEG, 11, hi=1.95); more = more[np.array([np.linalg.norm(row - d, axis=1).min() for d in more]) > .08]; X, side, d0 = pull(P, o, np.concatenate([row, more]), (g, g)); Y = tied(ripple(P, X, .0026, .092, 21, jitter=.5))
    for i in np.argsort(-d0): w = r.uniform(.85, 1.15) * K; ww, col = rooted(P, Y[i], (.0145 * w, .0190 * w, .0085 * w), r.choice([0, 1, 4], p=[.48, .40, .12])); P.lock(Y[i], ww, col, 20, 4, roll=r.normal(0, .08), layer=2 - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .90))
    # thinner locks on top, a little out of step: hands did this, not a comb
    top = spread(112, lambda d: (angles(d)[1] < H.hairline(angles(d)[0]) - 2.5 * DEG) & (angles(d)[1] < 108 * DEG), 12, hi=1.7); Z = tied(ripple(P, pull(P, dict(o, thick=o['thick'] * [1, 1.10], skin=.0026), top, (g, g))[0], .0034, .074, 33, jitter=.8))
    for x in Z: w = r.uniform(.8, 1.2) * K; P.lock(x, (.0034 * w, .0060 * w, .0026 * w), r.choice([2, 3]), 20, 3, roll=r.normal(0, .22), layer=7, side=r.choice([-1, 1]), v=(0, .985), far=False)
    flat = dict(o, thick=np.array([[0, .0008], [.03, .0016], [.6, .0040]]), skin=.0007); low = lambda s: (lambda q: pull(P, flat, q, (g, g), 24, s)[0]); scalp(P, o, 130, inner=2.5 if hasattr(P, 'root') else 7, paths=low(.15), tip=True)
    soft_line(P, o, lambda q: pull(P, dict(o, thick=o['thick'] * [1, .85], skin=.0006), q, (g, g), 24, .12)[0], n=300, span=122, inside=(-.9, 3.0)); begin(P, low(.11), 760); hairs(P, X, 130, width=.004, out=(.0002, .0022), wander=.0024, rows=11)
    R = (.0045, .0235 * big); rope = .0140 * big; x, way, a, half = bun(P, foot + a0 * .0070 * K, axis, R, rope, slack=slack); tape(P, foot + a0 * .0015 * K, axis, .0180 * big)
    for k in range(int(7 * slack)): i = r.integers(70, 146); curl(P, x[i] + way[i] * half[i] * .5 + a * half[i] * .3, way[i] * r.uniform(.4, 1.) + a * r.uniform(.1, .7) - UP * .35, r.uniform(.016, .040), r.uniform(.002, .0050), r.uniform(.4, 1.0), r.uniform(0, 6), w=(.0022, .0036, .0010), hairs=3, far=False)
    edge_hairs(P, o, 460, long=(.005, .021)); stray(P, Y, int(110 * slack), out=(.001, .007), wander=.007); at = lambda az, inside=1.6: H.hairline(az * DEG) / DEG - inside
    # what has worked loose since morning: one thin strand at each temple, finer ones before the ears, short ends at the nape
    F = [fall(P, 58, at(58), .150, 1, (.75, .12, .30), ph=.6, lam=.150, amp=.0040, end=1.2, strips=2, drop=.24, off=.0022, w=(.0008, .0019, .0005), hairs=10, rows=26, far=8, chirp=.7), fall(P, -66, at(-66), .098, 2, (.70, .02, .30), ph=3.4, lam=.125, amp=.0030, end=.9, strips=1, drop=.30, off=.0020, w=(.0007, .0015, .0005), hairs=8, rows=22, far=8, chirp=.4)]
    for az, L, k, p, up, am, la in ((47, .062, 1, 2., .25, .0016, .110), (-50, .078, 2, .8, .2, .0024, .095), (-54, .046, 2, 2.9, .3, .0012, .120), (73, .070, 1, 4.4, -.1, .0020, .085), (79, .044, 1, 2.2, -.2, .0014, .100), (-79, .058, 2, .2, -.1, .0022, .080), (-84, .040, 2, 5., -.2, .0010, .100)): fall(P, az, at(az, 1.1), L, k, (.75, up, .35), ph=p, lam=la, amp=am, end=1., w=(.0004, .0009, .0003), hairs=5, wide=.0060, drop=.25, off=.0016, rows=14, chirp=.5)
    for q in range(15): az = r.uniform(112, 176) * (1 if q % 2 else -1); fall(P, az, H.hairline(az * DEG) / DEG - r.uniform(.6, 3.5), r.uniform(.018, .052), None, (r.uniform(-.2, .5), -.8, r.uniform(-.5, -.1)), ph=r.uniform(0, 6), lam=r.uniform(.05, .10), amp=r.uniform(.0008, .0026), w=(.0005, .0013, .0004), hairs=6, wide=.0055, off=.0012, rows=11)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + [resample(f, 6)[0] for f in F]; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0068, .0050, .0042], tip=[.0140, .0095, .0072], grey=0, a=INK, b=CREAM, cord=[.36, .31, .23]), **look}, hold=1.4, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 12, .04]], nb=[0, 0, 1, 1, 2, 2])
