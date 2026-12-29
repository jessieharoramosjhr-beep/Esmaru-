""""Short curly hair" (cast.json, Toma Fen): curls two fingers high, cut round the ears and nape with a stone blade every new moon and left alone in between,
so it stands up rounder on top. Hair like this dries in ringlets as thick as a rush stem that lie every way, one over the next, neighbours winding alike, with
small dark gaps between them and a haze of single hairs over all. tall: how high the hair stands; loose: how wide it winds; beard: a short one with it
(x, y: its upper line by distance from the middle of the face; soft: how it thins out toward that line at the lip and on the cheek; low: its end on the
neck; long: its length in metres; all on the head every face is made on). The skin under it is painted hair by hair with the same numbers (cast/toma-fen.py)"""
from groom import *


def thick(q, b):
    """how close a short beard stands at a point of the face (0..1), by the same numbers its roots are painted with (cast/<name>.py)"""
    if 'own' in b: return b['own'](q)          # a beard with a place of its own (cast/halen-reed.py), read off his picture: how close it stands at a point of the shared head
    x, y, z = q.T; ax = np.abs(x); s = np.interp(ax, [.020, .042], b['soft']); d = 1 - S(-s * .85, s * .25, y - np.interp(ax, b['x'], b['y'])); d = d * S(b['low'], b['low'] + .015, y) * S(-.035, -.012, z) * (1 - S(.0700, .0745, ax)); lip = (ax / .0285) ** 2 + ((y - 1.4395) / .0108) ** 2
    return d * np.where(z > .03, S(1.02, 1.30, lip), 1) * (1 - .60 * np.exp(-(((ax - .0175) / .0050) ** 2 + ((y - 1.4285) / .0042) ** 2))) * (1 - .45 * np.exp(-((ax / .0024) ** 2)) * S(1.4495, 1.452, y))


def short_beard(P, b, hairs=3150, seed=71, guide=1):
    """a beard kept to a finger's breadth or less with a blade: single coarse hairs, each standing off the skin at its own slant and bending back to it.
    Down the cheeks, forward off the jaw, outward from under the nose. The lower jaw carries what grows on it. No bands of hair: this short, one reads as a scale"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); X, N, I, J, A = (P.face[k] for k in ('P', 'N', 'I', 'jaw', 'at')); g = thick(A, b); t = X[I]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; tree = cKDTree(X[g > .001]); near = np.where(g > .001)[0]; P.jaw = J[np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; chin = P.jaw; P.farloose = getattr(P, 'farloose', {})
    def roots(m):
        nose = (A[I][..., 1].mean(1) > 1.4475) & (np.abs(A[I][..., 0].mean(1)) < .034) & (A[I][..., 2].mean(1) > .03); p = area * g[I].mean(1) * (1 + b.get('over', 1.1) * nose); i = r.choice(len(I), m, p=p / p.sum()); w = r.dirichlet([1, 1, 1], len(i)); q, at, n, j = ((w[:, :, None] * v[I[i]]).sum(1) for v in (X, A, N, J)); d = thick(at, b); ok = r.random(len(i)) < np.clip(d / np.maximum(g[I[i]].mean(1), 1e-3), 0, 1); return zip(q[ok], at[ok], unit(n[ok]), j[ok], d[ok])
    def way(q, a, nn, d, m=5, big=1.1, wild=.22):
        x, y, z = a; sg = np.sign(x) or 1.; lip = y > 1.4475 and abs(x) < .034 and z > .03; chinny = np.exp(-(abs(x) / .026) ** 2) * (y < 1.436); low = 1 - S(1.392, 1.408, y); burn = S(1.456, 1.472, y) * (abs(x) > .05)
        v = np.array([sg * .95, -.62, .10]) if lip else np.array([sg * .10 - x * 2.5, -1., .20 + .55 * chinny + .35 * low - .30 * burn]); L = K * b['long'] * (b.get('lip', .92) if lip else np.interp(y, [1.385, 1.40, 1.425, 1.455, 1.50], [.55, .95, 1. + .35 * chinny, .74, .52])) * r.uniform(.62, 1.18) * big * (.55 + .45 * d); v = unit(v); v = unit(v - nn * (v @ nn) * .85 + nn * r.uniform(.22, .62) * (.7 if lip else 1 - .4 * burn) + r.normal(0, wild, 3)); side = np.cross(v, nn) * r.normal(0, .35); c = [q - nn * .0004]
        for i in range(1, m): s = i / (m - 1); w = unit(v - nn * .55 * s + side * s); e = c[-1] + w * L / (m - 1); k = near[tree.query(e)[1]]; c.append(e + N[k] * max(0, .0005 + .0004 * s - (e - X[k]) @ N[k]))
        return np.array(c)
    def carry(l0, f0, j): k = (guide, float(np.clip((j @ chin) / (chin @ chin), 0, 1.1))); P.loose.update({l: k for l in range(l0, P.M.nl)}); P.farloose.update({l: k for l in range(f0, P.far.nl)})
    for q, a, nn, j, d in roots(hairs): c = way(q, a, nn, d); l0, f0 = P.M.nl, P.far.nl; wire(P.M, c, r.uniform(.000050, .000080), 3, H=H, layer=8, out=np.broadcast_to(nn, (3, 3))); carry(l0, f0, j)


def grow(P, look={}, tall=1., loose=1., beard=None, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; chin = beard; A = H.on_scalp(direction(np.array([np.pi * .93]), np.array([22 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .93]), np.array([24 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0006], [.010, .0024], [.03, .0036], [.6, .0040]]), front=(.10, .9), back=0., side_back=.04, down=.22, leave=(-.2, -.15)); P.groom = o; inside = lambda k: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG)
    # the head without ears (drape.py) loses up to six millimetres of the back of the skull, and curls this short would sink into it: the true skull there
    t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear)
    def top(q): az, th = angles(q); return np.clip((1 - S(52, 96, th / DEG)) * (1 - .35 * S(100, 160, np.abs(az) / DEG) * S(40, 80, th / DEG)), 0, 1)
    def rim(q): az, th = angles(q); return S(0, 8, (H.hairline(az) - th) / DEG)

    def ringlets(q, sd, L, R, turns, up, lean, stray, off, w, across, cols, layer, mass, far, per=8.2, fringe=0.):
        """each lock leaves the scalp, leans its own way (stray: how far from the way it grows) and winds on itself, closing a little toward its tip.
        off: how high over the scalp its middle line runs"""
        u = np.random.default_rng(sd); p = H.on_scalp(q, .0002); f, n = comb(H, p, part_side(H, o)(q), o); az, th = angles(q); z = q @ np.array([11., 7., 13.]); b = np.cross(n, f); w_ = value_noise(z * 1.1, sd) * 2.2 + u.normal(0, .8, len(q)); f = f * np.cos(w_ * stray)[:, None] + b * np.sin(w_ * stray)[:, None]; hand = np.where(value_noise(z * .5 + 200, sd + 5) > -.15, 1, -1); out = []
        if fringe: c = S(fringe, fringe * .2, (H.hairline(az) - th) / DEG) * S(70, 40, np.abs(az) / DEG) * .8; d = -UP - n * (n @ -UP)[:, None]; f = unit(mix(f, unit(d + np.stack([np.sin(az) * .3, 0 * az, 0 * az], 1)), c[:, None]))
        for i in u.permutation(len(q)):
            m = int(np.clip(round(turns[i] * per) + 2, 8, 18)); hear = np.hypot((abs(az[i]) / DEG - 101) / 13, (th[i] / DEG - 97) / 17)
            if hear < 1: continue
            t = np.linspace(0, 1, m * 2)[:, None]; l = L[i] * u.uniform(.80, 1.24); g = R[i] * u.uniform(.72, 1.26); d = unit(n[i] * up + f[i] * lean + u.normal(0, .16, 3)); a = p[i] + n[i] * off[i] * S(0, .3, t) + d * l * t * (1 - .15 * t) - UP * .16 * l * t ** 2; T = unit(np.gradient(a, axis=0)); e1 = unit(np.cross(T, n[i] + [.01, .02, .03])); e2 = np.cross(T, e1)
            ph = u.uniform(0, TAU) + hand[i] * TAU * turns[i] * u.uniform(.85, 1.15) * t ** .95; s = g * S(0, .18, t) * (1 - .30 * S(.6, 1., t)); y = unit((e1 * np.cos(ph) + e2 * np.sin(ph)) * .8 + n[i] * .35); x = a + (e1 * np.cos(ph) + e2 * np.sin(ph)) * s; v = x - H.C; h = np.linalg.norm(v, axis=1); v = v / h[:, None]; x = H.C + v * np.maximum(h, H.rad(v) + .0007 + .0010 * t[:, 0])[:, None]
            k = u.uniform(.78, 1.24) * K; k0 = P.M.nl; c = u.choice(cols); L_ = dict(out=y, layer=layer + l * 30, side=u.choice([-1, 1]), v=(.02, .985), bulge=.30, roll=u.normal(0, .20), bias=0, smooth=0, mass=mass); strip(P.M, H, x, (w[0] * k, w[1] * k, w[2] * k), c, m, across, **L_)
            if u.random() < far: strip(P.far, H, x, tuple(b_ * 1.25 * k for b_ in w), c, max(m * 2 // 3, 5), 2, **L_)
            out.append((k0, P.M.nl, q[i], a, e1, e2, ph, s))
        return out

    def flat(m):
        """the shortest hair, lying on the skin in half rings: between the curls one sees hair, not bare scalp"""
        q = spread(m, inside(3.2), 61, hi=2.0); az, th = angles(q); q = q[np.hypot((np.abs(az) / DEG - 101) / 19, (th / DEG - 97) / 23) > 1]; u = np.random.default_rng(62); n = q; e = unit(np.cross(q, u.normal(0, 1, q.shape))); g = np.cross(n, e); t = np.linspace(0, 1, 12)[:, None]
        for i in range(len(q)):
            b_ = t * u.uniform(2.4, 3.6) * u.choice([-1, 1]); R = K * u.uniform(.0038, .0056); d = unit(q[i] + (e[i] * np.cos(b_) + g[i] * np.sin(b_)) * R / .095); x = H.on_scalp(d, .0005 + .0007 * u.random() + .0004 * t[:, 0]); k = K * u.uniform(.8, 1.2)
            strip(P.M, H, x, (.0066 * k, .0092 * k, .0062 * k), u.choice([0, 1, 4]), 6, 2, out=d, layer=0, side=1, v=(.02, .95), bulge=.10, roll=0, bias=0, smooth=0, mass=.6)

    size = lambda q, a, b: K * tall * (a + (b - a) * top(q)) * (.60 + .40 * rim(q)); wide = lambda q, a, b: K * loose * (a + (b - a) * top(q)) * (.72 + .28 * rim(q))
    flat(440)
    q = spread(350, inside(1.2), 51, hi=2.0); ringlets(q, 52, size(q, .0095, .0120), wide(q, .0026, .0032), 1.05 + 0 * q[:, 0], .10, 1., 1.0, K * .0012 * rim(q), (.0070, .0092, .0064), 2, (0, 1), 2, .60, .45, per=7.6)
    q = spread(470, inside(1.6), 53, hi=2.0); X = ringlets(q, 54, size(q, .0105, .0165), wide(q, .0034, .0047), 1.30 + .25 * top(q), .30, .95, 1.2, K * tall * (.0022 + .0044 * top(q)) * rim(q), (.0044, .0062, .0040), 2, (0, 1, 2), 5, .35, .85, fringe=12)
    q = spread(400, inside(.3), 55, hi=2.0); X += ringlets(q, 56, size(q, .0100, .0180), wide(q, .0032, .0050), 1.35 + .35 * top(q), .52, .80, 1.3, K * tall * (.0026 + .0080 * top(q)) * rim(q), (.0030, .0048, .0026), 2, (2, 2, 1, 3), 7, .28, .70, fringe=9)
    az = np.random.default_rng(57).uniform(-66, 66, 130) * DEG; q = direction(az, H.hairline(az) - np.random.default_rng(58).uniform(2.5, 15, 130) * DEG); X += ringlets(q, 59, size(q, .0110, .0150), wide(q, .0034, .0044), 1.35 + 0 * az, .34, 1., 1.0, K * .0040 * rim(q), (.0042, .0060, .0036), 2, (0, 1, 2), 5, .40, .80, fringe=14)
    for i in r.integers(len(X), size=190):                      # the haze: single hairs that went their own way out of a curl
        _, _, d, a, e1, e2, ph, s = X[i]; m = len(a); k = r.uniform(1.0, 1.8); y = a + (e1 * np.cos(ph + r.normal(0, .8)) + e2 * np.sin(ph + r.normal(0, .8))) * s * k + d * np.linspace(0, 1, m)[:, None] ** 1.5 * r.uniform(-.001, .006) * K; wire(P.M, y[:r.integers(m * 2 // 3, m + 1)], r.uniform(.000026, .000042), 11, H=H, layer=9)
    edge_hairs(P, o, 260, long=(.003, .008), back=.05)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + ([still + [0, .001, 0]] if chin else [])
    if chin: short_beard(P, chin)
    g0 = len(P.G); spring(P, [x[:4] for x in X], n=7 - g0); hd = lambda q: (np.array(q) * FLIP).round(3).tolist()      # seven guides at most (STRAND16)
    write(P, P.out, {**dict(root=[.0048, .0036, .0031], tip=[.0105, .0070, .0052], grey=.01, white=[.20, .18, .15], a=INK, b=CREAM, cord=RUSH), **look}, hold=3., coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .100, sum(1 << i for i in range(g0, len(P.G))), .04]], nb=[i for i in range(len(P.G)) for _ in (0, 1)])
