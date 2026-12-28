"""Low knot: a working woman's hair, parted near the middle, drawn down flat behind the ears and wound into a small knot low in the nape, tied with a torn strip of cloth. Made to go under a head cloth.
Made for Inés, the cooper of the company (docs/research/CREW.md). It is low-bun.py's hair, smaller, lower and tied tighter; a head cloth has rubbed on it for years, so short broken hairs stand along the
parting, at the temples and in the nape, and that is what this file adds.
part: where the parting starts, degrees from the middle; at: how far down from the crown the knot sits; big: its size (.72; low-bun's own is 1); slack: how much has worked loose, 0 to 2; broken: how
many short hairs stand up (1); cloth: the same hair pressed flat under a head cloth that leaves a finger's breadth of it to be seen in front and covers the knot, saved as <name>-cap: (height, slope, sideways,
room) of the plane it begins at, or None"""
from groom import *
import importlib.util


def _own(name): s = importlib.util.spec_from_file_location('own_' + name.replace('-', '_'), os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py')); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


def broken_hairs(P, n, seed=61):
    """short hairs that broke off under the cloth: they stand up out of the parting, lie curved over the temples, and curl in the nape"""
    H, K, C, r = P.H, P.K, P.C, np.random.default_rng(seed); o = P.groom; A, B = o['part']; w = lambda L, k: r.uniform(.000018, .000034)
    for i in range(int(190 * n)):                                                         # in the parting
        t = r.uniform(.0, 1.05) ** .85; sd = r.choice([-1., 1.]); q = unit(A + (B - A) * t - C) + np.array([sd * abs(r.normal(.0004, .012)), 0, 0]); p = H.on_scalp(unit(q)[None])[0]; nn = unit(q); f, _ = comb(H, p[None], np.array([sd]), o); L = r.uniform(.006, .034) * K * r.uniform(.4, 1.); z = np.linspace(0, 1, 7)[:, None]; e = unit(f[0] + np.cross(nn, f[0]) * r.normal(0, .55)); up = r.uniform(.10, .55); x = p + e * L * z + nn * L * (up * z - up * .75 * z ** 2.1) + np.cross(nn, e) * L * r.normal(0, .22) * z ** 2; x, _, _ = H.lift(x, .0011 * K * S(0, .25, z[:, 0])) if False else (x, 0, 0); wire(P.M, x, w(L, i), 5, H=H, layer=10)
    for i in range(int(64 * n)):                                                         # at the temples and before the ears
        az = r.uniform(34, 84) * (1 if i % 2 else -1); q = direction(np.array([az * DEG]), H.hairline(np.array([az * DEG])) + r.normal(-1.2, 1.4) * DEG); p = H.on_scalp(q)[0]; nn = q[0]; f, _ = comb(H, p[None], np.array([np.sign(az)]), o); L = r.uniform(.008, .030) * K; z = np.linspace(0, 1, 7)[:, None]; e = unit(f[0] + np.cross(nn, f[0]) * r.normal(0, .5) - UP * r.uniform(0, .5)); e = unit(e - nn * (e @ nn)); x = p + e * L * z + nn * (.0004 + .0032 * r.random() * np.sin(np.pi * z * .8)) * K * S(0, .3, z) + np.cross(nn, e) * L * r.normal(0, .25) * z ** 2; x, _, _ = H.lift(x, .0004); wire(P.M, x, r.uniform(.000013, .000025), 5, H=H, layer=10)
    for i in range(int(80 * n)):                                                         # in the nape
        az = r.uniform(118, 178) * (1 if i % 2 else -1); q = direction(np.array([az * DEG]), H.hairline(np.array([az * DEG])) + r.normal(-1.5, 1.8) * DEG); p = H.on_scalp(q)[0]; nn = q[0]; L = r.uniform(.006, .022) * K; z = np.linspace(0, 1, 7)[:, None]; e = unit(np.array([r.normal(0, .35) - np.sign(az) * .2, -.9, 0]) + UP * r.uniform(-.2, .5)); e = unit(e - nn * (e @ nn)); x = p + e * L * z + nn * (.0004 + .0040 * r.random() * z) * K * S(0, .3, z) + np.cross(nn, e) * L * r.normal(0, .2) * z ** 2; x, _, _ = H.lift(x, .0005); wire(P.M, x, r.uniform(.000013, .000026), 5, H=H, layer=10)


def edge(P, at, n=110, seed=67):
    """narrow locks of separate hairs over the first two fingers' breadths of the nape and the temples: without them the broad ones begin there in steps"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); g = direction(np.array([180 * DEG]), np.array([at * DEG]))[0]; az = np.r_[r.uniform(112, 176, n * 2 // 3), r.uniform(40, 84, n - n * 2 // 3)] * r.choice([-1, 1], n) * DEG; q = direction(az, H.hairline(az) - r.uniform(.6, 6.5, n) * DEG)
    for x in _own('folded-tail')._clear(H, pull(P, dict(P.groom, thick=P.groom['thick'] * [1, 1.15], skin=.0016), q, (g, g), 26, .115)[0]): w = r.uniform(.8, 1.2) * K; P.lock(x, (.0030 * w, .0056 * w, .0024 * w), r.choice([2, 3]), 10, 3, roll=r.normal(0, .14), layer=6, side=r.choice([-1, 1]), v=(0, .985), far=False)


def temples(B, fall_, P_, az, th, L, *a, **k):
    """what hangs loose before the ears: half as many as low-bun has, single hairs, each in a curve of its own, or they are scratches on the cheek"""
    if abs(az) > 90: return fall_(P_, az, th, L, *a, **k)
    if az in (47, -54, 73, -84): return P_.H.on_scalp(direction(np.array([az * DEG]), np.array([th * DEG])), .0006) + np.outer(np.linspace(0, 1, 40), [0, -.01, 0])
    k = {**k, 'amp': k.get('amp', .004) * 1.5, 'lam': k.get('lam', .1) * .72, 'hairs': min(k.get('hairs', 9), 3), 'wide': .0034, 'drop': .15}; return fall_(P_, az, th, L * (.60 if L > .055 else 1.), *a, **k)


def grow(P, look={}, part=1.5, at=119, big=.72, slack=.7, broken=1., cloth=(.025, 1.24, 0., .0055), **opt):
    from growth import hat
    def one(cover):
        B = _own('low-bun'); own, pull_, fall_, hairs_, begin_ = B.write, B.pull, B.fall, B.hairs, B.begin; B.fall = lambda P_, az, th, L, *a, **k: temples(B, fall_, P_, az, th, L, *a, **k); tape_ = B.tape; B.tape = lambda P_, at_, axis, R, **k: tape_(P_, at_, axis, R, **{**k, 'w': .0058, 'tails': (.031, .021)}); B.hairs = lambda P_, X, n, **k: hairs_(P_, X, int(n * .6), **k); B.begin = lambda P_, p, n, seed=47: begin_(P_, p, int(n * .8), seed); B.edge_hairs = lambda P_, o, n, **k: edge_hairs(P_, o, int(n * .5), **{**k, 'long': (.004, .013)}); B.stray = lambda P_, X, n, **k: stray(P_, X, int(n * .5), **{**k, 'out': (.0005, .0045)})
        def from_part(P_, q, o):
            """how far a root is from the parting, metres, and on which side"""
            A, B_ = o['part']; p = P_.H.on_scalp(q); t = np.clip((A[2] - p[:, 2]) / (A[2] - B_[2]), 0, 1); d = p[:, 0] - (A[0] + (B_[0] - A[0]) * t); return np.where(p[:, 2] > B_[2] - .004, d, 1.)
        def pulled(P_, o, q, g, M=56, length=.42): d = from_part(P_, q, o); q = q.copy(); q[:, 0] += np.sign(d) * np.maximum(.0030 - np.abs(d), 0) / (.095 * P_.K); return pull_(P_, dict(o, thick=o['thick'] * [1, .55]) if cover else o, unit(q), g, M, length)      # nothing is rooted in the parting itself
        def rooted(P_, x, w, col): w, col = rooted_(P_, x, w, col); k = float(S(.014, .003, abs(from_part(P_, unit(x[:1] - P_.C), P_.groom)[0]))); return (w[0] * (1 - .75 * k), w[1] * (1 - .45 * k), w[2]), col
        rooted_ = B.rooted; B.pull = pulled; B.rooted = rooted
        def put(P_, out, lk, **k):
            broken_hairs(P_, broken); edge(P_, at); P_.M.calm = .20; _own('square-crop').hollows(P_); print('points', P_.M.k, P_.far.k)
            with _own('folded-tail').by_the_ear(P_): own(P_, out, {**lk, **(hat(P_, cover) if cover else {})}, **k)
        _own('folded-tail').evenly(P); B.stray = lambda P_, Y, n, **k: _own('folded-tail').flyaway(P_, Y, int(n * .8)); B.write = put; B.grow(P, {**LOOK, **look}, part=part, at=at, big=big, slack=slack * (.5 if cover else 1.))
    bare, slug = P.H.bare.copy(), P.slug; one(None)
    if cloth: P.slug = slug + '-cap'; P.H.bare, P.M, P.far, P.G, P.loose, P.farloose = bare, Mesh(), Mesh(), [], {}, {}; P.rng = np.random.default_rng(sum(map(ord, slug))); one(cloth); P.slug = slug


LOOK = dict(root=[.0290, .0165, .0092], tip=[.0680, .0400, .0205], grey=.03, white=[.34, .31, .27], cord=[.190, .146, .092])
