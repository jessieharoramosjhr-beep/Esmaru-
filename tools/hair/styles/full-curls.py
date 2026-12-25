"""Thick curls worn long enough to fall: loose spirals and S-waves of many sizes, ten centimetres and more, over half of the ears and down to the nape (Mateo;
Jessie's picture sheets, 25 Dec 2026). It parts by itself a little off the middle; the hair rises off the skin there, goes over to each side, lies back over the
temples and falls. How such hair is built up here: every curl is a clump of a hundred hairs or more that dried together and share one winding way; it is made of
a broad lock, one or two beside it a little out of step, and thinner ones that part from it toward the end (waves.py). Clumps lie in three depths, the shorter
ones over the longer, and end at different heights, each tip winding tighter than its middle, so the outline is made of curls and never of an edge. Hair close to the part lies
quieter than the ends (its own weight draws it straight near the root). Under everything short hair lies along the skin, so no scalp shows between two clumps.
Where hair begins at the face there is no line: down, then single hairs, then thin wisps, then clumps.
Fits anyone. tall: how far it stands off the head; long: how long it is; loose: how wide it winds; full: how many clumps; part: where it parts, metres to the
person's own left; cut: the same hair cut to a shape and brushed back by hand, with no parting (dark-curls.py). flank: how much closer it lies at the sides; crest: how much higher it
stands over the forehead, metres; sweep: to which side it goes over (-1 the person's right, 1 the left); trim: how much shorter it is at the sides; tail: how much longer in
the nape, metres; lift: how soon it rises off the skin at the hairline; top: how much wider it curls up there; fine: how many more points a curl on top gets; wave: 1 opens every curl into a wave
(dark-waves.py): a turn takes more than twice as much hair, it swings from side to side instead of round, and neighbours swing together;
fringe: the single curls that fall on the forehead, (degrees from the middle, degrees behind the line, length, how far to the side it leans);
cap: the same hair under a soft cap, saved as <name>-cap: (height of the cap's edge over the middle of the head, metres on a head of common size; how much it rises
toward the face, and toward the person's own left; how thick the hair under it stays): pressed flat above that edge, its curls bursting out under it"""
from scipy.interpolate import CubicSpline
from groom import *
import ringlets as R_, waves as W_

FRINGE = ((-16, 5., .080, -.30), (-26, 4., .072, -.10), (-37, 5., .066, -.30), (28, 5., .070, .55), (37, 4., .064, .20), (45, 4., .060, .40), (-62, 4., .058, .05), (-71, 6., .060, -.10), (63, 5., .060, -.05), (72, 6., .056, .10))


def field(seed, scale, n=9):
    """a slow random value over the head, about -1 to 1: scale, how far apart (on a head of radius 1) it changes"""
    r = np.random.default_rng(seed); k = unit(r.normal(0, 1, (n, 3))) * r.uniform(.7, 1.4, (n, 1)) * 2 / scale; p = r.uniform(0, TAU, n); return lambda q: np.sin(q @ k.T + p).sum(-1) / np.sqrt(n / 2) * .7


def head(P, look, tall, long, loose, full, part, fringe, cap, seed, cut=None):
    H, K, C, r = P.H, P.K, P.C, np.random.default_rng(seed); az_, th_ = lambda q: np.abs(angles(q)[0]) / DEG, lambda q: angles(q)[1] / DEG
    A, B = H.on_scalp(direction(np.array([part / .075, np.pi * .985]), np.array([47., 24.]) * DEG)); P.groom = dict(part=(A, B), thick=np.array([[0, .0006], [.010, .0024], [.03, .0036], [.6, .0040]]), front=(.10, .9), back=0., side_back=.08, down=.22, leave=(-.2, -.15))
    t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear)      # the true skull at the back (thin-curls.py)
    n1, n2, n3, n4, n5, n6, n7 = (field(seed + s, k) for s, k in ((1, .55), (2, .22), (3, .50), (4, .40), (5, .30), (6, .12), (7, .24)))
    inn = lambda q: (H.hairline(angles(q)[0]) - angles(q)[1]) / DEG + 1.5 * n5(q) + 1.2 * n6(q)          # how far behind the line, degrees; the line itself wanders
    an_ear = lambda q, k=1.: np.hypot((az_(q) - 101) / (11 * k), (th_(q) - 97) / (15 * k)) < 1
    over = lambda p: (lambda v: v[..., 1] - (cap[0] * K + cap[1] * v[..., 2] + cap[2] * v[..., 0]))(p - C)          # how far above the cap's edge

    flank, crest, sweep, trim, lift, top, tail, fine, wave = ((cut or {}).get(k, 0.) for k in ('flank', 'crest', 'sweep', 'trim', 'lift', 'top', 'tail', 'fine', 'wave'))      # a cut (dark-curls.py): 0 everywhere is the head of curls that parts by itself
    seam = lambda z: part * K * np.clip((z - C[2]) / (.09 * K) + .2, 0, 1)                                  # the parting: how far to the left, by depth; it runs into the crown
    def way(p, turn):
        """which way hair lies: away from the parting over the top, down the sides and back over the ears, down the back; and out from the head"""
        n = unit(p - C); a, th = angles(n); th = th / DEG; x = p[:, 0] - C[0] - seam(p[:, 2]); lat = np.tanh(x / (.0010 + .034 * S(.005, -.035, p[:, 2] - C[2]))) if not cut else sweep * S(-.05, .02, p[:, 2] - C[2]) + (1 - abs(sweep)) * np.tanh(x / (.040 * K)); front = S(.02, .55, n[:, 2]) * S(100, 66, th); brow = S(62, 28, np.abs(a) / DEG) * S(36, 48, th) * S(92, 74, th)
        v = np.stack([lat * (1 - S(45, 88, th) * .85), -(.12 + 1.0 * S(25, 78, th) * (1 - .55 * brow)), -((.62 * (1 - front) + (.62 if cut else .30) * front) * S(-.95, -.30, n[:, 2]) + .10 * S(60, 100, th))], 1); v = unit(v - n * dot(v, n)); b = np.cross(n, v); return unit(v * np.cos(turn)[:, None] + b * np.sin(turn)[:, None]), n

    def volume(u):
        """how far the outermost hair stands off the head in a direction, metres"""
        a, th = np.abs(angles(u)[0]) / DEG, angles(u)[1] / DEG; low = S(95, 125, th); side = np.exp(-((a - 95) / 42) ** 2); return K * tall * (.0215 + .0060 * S(48, 14, th) + .0068 * S(52, 92, th) * (.35 + .65 * side) + .0030 * S(130, 180, a) - .0110 * low - .0060 * S(62, 30, a) * S(20, 42, th) * (0 if cut else 1)) * (1 - flank * S(38, 74, th)) * (1 + .20 * n7(u) + .10 * n2(u)) + K * crest * (1 - .25 * wave) * S(75, 25, a) * S(4, 16, th) * S(62, 40, th) * (1 + .25 * n7(u))

    def floor(p):
        """how far down hair hangs, by direction: to the brow in front, over the upper half of the ears, to the end of the nape behind"""
        a = az_(unit(p - C)); return K * np.interp(a, [0, 48, 60, 76, 106, 116, 132, 180], np.array([.036, .026, -.004, -.010, -.012, -.058, -.080, -.092]) - tail * np.array([0, 0, 0, 0, 0, .6, 1., 1.])) * (1 + (long - 1) * .8 * S(100, 125, a))

    def fall(q, L, lay, sd, m=30, own=.16, till=None, rise=.030):
        """the middle line of every clump: off the skin at its root, over the skull at its own depth in the hair, and from the widest part of the head down by its weight"""
        u = np.random.default_rng(sd); g = .42 * n1(q) + .24 * n2(q) + u.normal(0, own, len(q)); bend = .55 * n3(q) + u.normal(0, .28, len(q)); p = H.on_scalp(q, -.0004); X = [p]; d = None; ds = (L / (m - 1))[:, None]; s = np.zeros(len(q)); out = u.uniform(-.12, .30, len(q)); n0 = unit(q); inn0 = inn(q)
        for j in range(1, m):
            t = j / (m - 1); v = p - C; on = S(-.045 * K, .012 * K, v[:, 1])[:, None]; f, n = way(p, g * (1 - .3 * t) + bend * t); flat = unit(n * [1, .0, 1]); want = unit(f * on + (-UP + flat * (out * t - np.interp(az_(n), [60, 110, 150], [0, .12, .42]) * S(-.015, -.05, v[:, 1] / K))[:, None]) * (1.02 - on)); d = want if d is None else unit(mix(want, d, .50)); p = p + d * ds; s = s + ds[:, 0]
            v = p - C; R = np.linalg.norm(v, axis=1); w = v / R[:, None]; h = volume(w) * lay * S(-.002, (rise * (1 - lift * S(12, 2, inn0)) if cut else rise) * K, s) ** .8 + .0010
            if cap: h = np.where(over(p) > -.004, np.minimum(h, cap[3] * K * (.25 + .75 * lay) + .0008), h * (1 + .22 * S(-.045, -.012, over(p))))
            need = np.maximum(H.rad(w) + h, H.rad(w, True) + np.minimum(h, .0045 * K) * S(.004, .02, s)); R = np.where(R < need, mix(R, need, .75), mix(R, need, .70 * on[:, 0])); p = C + w * R[:, None]
            low = v[:, 1] < -.035 * K
            if low.any(): p[low] = H.lift(p[low], .0040 + .0060 * lay[low])[0]
            X.append(p)
        X = np.stack(X, 1); Y = []
        for i, x in enumerate(X):
            x = gaussian_filter1d(x, 1.1, axis=0, mode='nearest'); x[0] = X[i, 0]; k = m
            if till is not None: b = x[:, 1] - C[1] < floor(x) + till[i]; k = max(int(np.argmax(b)) if b.any() else m, 9)
            Y.append(resample(x[:k], m)[0])
        return np.array(Y)

    M, F = P.M, P.far; locks = []
    def clear(x, least=.0008): x = np.concatenate([x[:1], gaussian_filter1d(x, 2.2, axis=0, mode='nearest')[1:]]) if len(x) > 40 else x; w = x - C; d = np.linalg.norm(w, axis=1); w = w / d[:, None]; return C + w * np.where(w[:, 1] > -.55, np.maximum(d, np.maximum(H.rad(w), H.rad(w, True)) + least), d)[:, None]

    def wound(ax, R, pitch, ph, hand, sd, flat=1., tight=1., root=.34, m=84):
        """the winding way of a clump round its middle line: quiet at the root, wider and faster toward the tip. flat: 1 a round spiral, .3 a wave that swings from side to side"""
        u = np.random.default_rng(sd); L = np.linalg.norm(np.diff(ax, axis=0), axis=1).sum(); x = resample(CubicSpline(np.linspace(0, 1, len(ax)), ax)(np.linspace(0, 1, 160)), m)[0]; t = np.linspace(0, 1, m); T = unit(gaussian_filter1d(np.gradient(x, axis=0), 2, axis=0, mode='nearest')); N = unit((x - C) * [1, .4, 1]); N = unit(N - T * dot(N, T)); B = np.cross(T, N)
        s = np.cumsum((.80 + (.35 + .45 * tight) * t ** 1.6) * (1 + .22 * np.sin(t * TAU * u.uniform(.6, 1.2) + u.uniform(0, TAU)))); s = (s - s[0]) / (s[-1] - s[0]); f = ph + hand * TAU * L / pitch * s; g = R * S(0, root, t) * (.80 + .42 * t * tight) * (1 + .16 * np.sin(t * 7 * u.uniform(.7, 1.3) + u.uniform(0, 6))); k = np.maximum(np.gradient(np.abs(f - ph)) / (L / (m - 1)), 1.); lim = (.95 + 1.05 * flat) / k; g = lim * np.tanh(g / lim)      # never so wide for its length that a wave becomes a zigzag
        w = x - C; h = np.linalg.norm(w, axis=1); w = w / h[:, None]; room = np.clip((h - np.maximum(H.rad(w), H.rad(w, True)) + .0002) / np.maximum(g, 1e-5), .15, 1); room = np.where(w[:, 1] < -.5, 1, room)
        if cap: room = np.minimum(room, np.where(over(x) > -.002, .22, 1)); g = g * np.where(over(x) > -.002, .75, 1.)
        e = B * np.sin(f)[:, None] + N * (np.cos(f) * np.minimum(room, flat))[:, None]; return x, T, N, B, g, f, e, t

    slim = (.22 + .78 * S(0, .17, np.linspace(0, 1, 84))) * (1 - (.45 + .22 * wave) * S(.70 - .12 * wave, 1., np.linspace(0, 1, 84)))      # a lock leaves the skin as a narrow bundle and ends in a point
    def clump(i, q, ax, R, pitch, lay, sd, big=1.5, slip=1.6, one=1.0, w=.0050, far=1, layer=5., tight=1., per=6.3, most=22):
        """one curl: broad locks a little out of step, thinner ones that leave them toward the end, a few hairs that have let go"""
        u = np.random.default_rng(sd * 7919 + i); hand = 1 if n4(q[None])[0] > -.10 else -1; ph = 2.6 * n3(q[None] * 1.5)[0] + u.normal(0, .7) * (1 - .55 * wave); flat = float(np.clip(u.normal(.62, .24), .30, 1.)) * (1 if not cut else .74); pitch = pitch * (1 + 1.0 * wave); R = R * (1 + .30 * wave); flat = flat + (.34 - flat) * wave; tight = tight * (1 - .5 * wave); per = per * (1 + .15 * wave); w = w * (1 - .16 * wave * (layer < 8)); x, T, N, B, g, f, e, t = wound(ax, R, pitch, ph, hand, sd * 31 + i, flat, tight)
        if cut and layer < 7:       # on top of a cut head no lock stands up out of the others as a ring one can see through: it is laid down among them, less wound
            v = x + e * g[:, None] - C; h = np.linalg.norm(v, axis=1); v = v / h[:, None]; out = (h - H.rad(v, True) - volume(v)) / K; o = int(out.argmax())
            if out[o] > .0100 - .0050 * wave and th_(v[o][None])[0] < 60: ax = C + (ax - C) * (1 - (out[o] - .002) * K / h[o] * S(0, .3, np.linspace(0, 1, len(ax))))[:, None]; x, T, N, B, g, f, e, t = wound(ax, R * .6, pitch, ph, hand, sd * 31 + i, flat, tight)
        k0 = M.nl; f0 = F.nl
        L = np.linalg.norm(np.diff(ax, axis=0), axis=1).sum(); rows = int(np.clip(round(L / pitch * per) + 5, 8, most)); w = w * K * u.uniform(.80, 1.20); mir = u.random() < .5; nb = 1 + int(big - 1 + u.random())
        for j in range(nb):
            o = (0 if j == 0 else (-1) ** j * u.uniform(.35, .75)); f2 = f + hand * o + u.normal(0, .25) * t; g2 = g * (1 if j == 0 else u.uniform(.80, 1.20)); e2 = B * np.sin(f2)[:, None] + N * (np.cos(f2) * flat)[:, None]; y = clear(x + e2 * g2[:, None] + (B * (u.normal(0, .0030) * (.4 + .6 * t))[:, None] + N * (u.uniform(-.0022, .0012) * S(0, .2, t))[:, None]) * (j > 0) * K); m = 84 if j == 0 else int(84 * u.uniform(.74, 1.))
            R_.card(M, H, y[:m], u.choice(W_.BIG, p=(.32, .28, .22, .18)), w * (1 if j == 0 else u.uniform(.70, 1.)), max(int(rows * m / 84), 7), bend=e2[:m], mirror=mir ^ (j == 1), layer=layer - .1 * j, thin=slim[:m])
        for j in range(int(slip + u.random())):
            f2 = f + hand * u.uniform(.3, 1.3) * (-1) ** j + u.normal(0, .9) * t ** 1.5; g2 = g * u.uniform(.85, 1.40) * (1 + .30 * t * u.normal()); e2 = B * np.sin(f2)[:, None] + N * (np.cos(f2) * max(flat, .5))[:, None]; y = clear(x + e2 * g2[:, None] + (N * (.0012 + t * u.uniform(-.0010, .0035))[:, None] * S(0, .2, t)[:, None] + B * (u.normal(0, .0022) * S(0, .25, t) + t ** 1.4 * u.normal(0, .0040))[:, None]) * K); m = int(84 * u.uniform(.66, 1.))
            R_.card(M, H, y[:m], u.choice(W_.THIN, p=(.30, .30, .24, .16)), w * u.uniform(.34, .62), max(int(rows * m / 84 * .95), 7), bend=e2[:m], mirror=not mir, layer=layer + 1, thin=slim[:m])
        for j in range(int(one + u.random())):
            f2 = f * u.uniform(.7, 1.1) + u.uniform(-1.4, 1.4); g2 = g * u.uniform(.9, 1.8); e2 = B * np.sin(f2)[:, None] + N * np.cos(f2)[:, None]; a, z = u.integers(8, 34), u.integers(64, 85); y = clear(x + e2 * g2[:, None] + N * (t ** 1.3 * u.uniform(0, .008) * tall * K)[:, None])[a:z]; R_.card(M, H, y, u.choice(W_.FEW), .0024 * K * u.uniform(.7, 1.2), max(int(rows * (z - a) / 84 * .85), 6), bend=e2[a:z], mirror=not mir, layer=9)
        if far: y = clear(x + e * g[:, None]); R_.card(F, H, y, u.choice(W_.BIG[:3]), w * 1.45, max(rows // 2, 6), bend=e, mirror=mir, layer=layer)
        locks.append((k0, M.nl, q, ax, f0, F.nl, lay)); return ax

    def places(n, sd, inside, soft, till=None):
        u = np.random.default_rng(sd); ok = lambda q: (inn(q) > inside - 3) & ((inn(q) < till) if till else True); q = spread(int(n * full), ok, sd, k=8, hi=1.95); i = inn(q); return q[(u.random(len(q)) < S(inside - soft * .4, inside + soft * .6, i)) & ~an_ear(q)]

    def lengths(q, sd):
        """how long the hair is by where it grows, and how much sooner or later than its neighbours it ends"""
        u = np.random.default_rng(sd); a, th = az_(q), th_(q); nape = S(115, 150, a) * S(92, 122, th); temple = S(70, 40, a) * S(30, 48, th); L = K * long * (.118 - .058 * nape - .020 * temple - .020 * S(60, 95, th) * (1 - nape)) * u.uniform(.80, 1.16, len(q)) * (1 - trim * S(38, 80, th) * (1 - nape)) + K * tail * nape
        return L, K * u.normal(0, .0105, len(q))
    # 1. short hair lying along the skin
    q = places(230, seed + 31, 10., 5.); p = H.on_scalp(q); q = q[(np.abs(p[:, 0] - seam(p[:, 2])) > .0075 * K) | (th_(q) > 75) | bool(cut)]; L = np.full(len(q), .052 * K); X = fall(q, L, np.full(len(q), .10), seed + 32, m=16); X = [resample(x[:max(int(np.argmax(np.r_[inn(unit(x - C)) < 5., True])), 4)], 12)[0] for x in X]
    for i, x in enumerate(X): R_.card(M, H, clear(x, .0010), W_.BED, K * r.uniform(.0085, .0120), 5, mirror=r.random() < .5, layer=0, turn=False, roll=r.normal(0, .10), bulge=.12, thin=1 - .65 * S(.45, 1., np.linspace(0, 1, 12)) * S(26, 14, inn(unit(x - C))[-1])); R_.card(F, H, clear(x, .0010), W_.BED, K * .0135, 3, mirror=r.random() < .5, layer=0, turn=False)
    # 2. the hair underneath, 3. the hair one sees, 4. the shorter clumps on top
    for n, sd, lay, big, slip, one, w, s_, inside in ((118 if not cut else 84, 41, (.34, .62), 1.2, .5, .0, .0064, 1.0, 5.), (175, 51, (.62, .92), 1.5, 1.5, .5, .0051, 1.0, 5.), (88, 61, (.88, 1.26), 1.3, 1.9, 1.5, .0044, .80, 9.)):
        q = places(n, seed + sd, inside, 7.); u = np.random.default_rng(seed + sd + 1); lay = u.uniform(*lay, len(q)) * (.45 + .55 * S(4, 16, inn(q))); L, till = lengths(q, seed + sd + 2); X = fall(q, L * s_, lay, seed + sd + 3, till=till)
        big_ = 1 + top * S(62, 36, th_(q)) * S(4, 12, inn(q)) - flank * .25 * S(50, 80, th_(q))
        for i in range(len(q)): c = u.beta(1.7, 1.9); clump(i, q[i], X[i], K * loose * big_[i] * (.0032 + .0066 * c), K * loose * big_[i] * (.025 + .029 * c) * u.uniform(.9, 1.15), lay[i], seed + sd, big, slip, one, w * (.80 + .35 * c), layer=3 + lay[i] * 3, tight=u.uniform(.5, 1.5) * (1 - .55 * S(1.05, 1.4, big_[i]) if cut else 1), **(dict(per=6.3 + fine * (lay[i] > .6), most=26) if cut else {}))
    # along the parting both sides begin at the same line: a lock every few millimetres, now left, now right of it
    k = 44 if not cut else 0
    def sides(k, lo, hi, z):
        f = np.interp(z, [0, 1], [46.5, -52]) * DEG; q = np.stack([f * 0, np.cos(f), np.sin(f)], 1); p = H.on_scalp(q); p[:, 0] += seam(p[:, 2]) + np.tile([1., -1.], k)[:k] * r.uniform(lo, hi, k) * K; return unit(p - C)
    q = sides(k, .0004, .0060, np.linspace(.02, 1, k)); L, till = lengths(q, seed + 65); lay = r.uniform(.55, 1.05, k); X = fall(q, L * r.uniform(.7, 1., k), lay, seed + 66, own=.10, till=till, rise=.045)
    for i in range(k): clump(i, q[i], X[i], K * loose * r.uniform(.0035, .0075), K * loose * r.uniform(.028, .048), lay[i], seed + 67, 1.5, 1.5, .8, .0052, layer=5)
    k = 190 if not cut else 0; q = sides(k, -.0022, .0038, r.uniform(0, 1, k)); lay = r.uniform(.10, .45, k); X = fall(q, K * r.uniform(.035, .070, k), lay, seed + 68, m=16, own=.22, rise=.055)      # and between them thin wisps that lie on the skin
    for i, ax in enumerate(X): x, T, N, B_, g, f, e, t = wound(ax, K * r.uniform(.0008, .0026), K * r.uniform(.025, .045), r.uniform(0, TAU), 1, seed + 6900 + i, .3); R_.card(M, H, clear(x + e * g[:, None], .0005), r.choice(W_.THIN), K * r.uniform(.0018, .0034), 9, bend=e, mirror=r.random() < .5, layer=2, thin=.5 + .5 * slim)
    # 5. the first centimetre behind the line: thin wisps that go the way of the hair behind them
    q = places(185, seed + 71, .6, 4., till=9.); L, till = lengths(q, seed + 72); u = np.random.default_rng(seed + 73); a = S(1, 8, inn(q)); lay = .16 + .40 * a; X = fall(q, L * (.35 + .40 * a) * u.uniform(.7, 1.2, len(q)), lay, seed + 74, own=.30, till=till)
    for i in range(len(q)): clump(i, q[i], X[i], K * loose * u.uniform(.0018, .0046), K * loose * u.uniform(.018, .034), lay[i], seed + 75, 0., 1.2 + a[i], .7, .0050 * (.7 + .3 * a[i]), far=0, layer=6)
    n = 80; a = r.uniform(30, 78, n) * r.choice([-1, 1], n) * DEG; q = direction(a, H.hairline(a) - r.uniform(-.5, 6., n) * DEG); X = fall(q, K * r.uniform(.028, .055, n), r.uniform(.12, .34, n), seed + 77, m=16, own=.28, rise=.020)      # the temples, where hair is finest
    for i, ax in enumerate(X): x, T, N, B_, g, f, e, t = wound(ax, K * r.uniform(.0010, .0030), K * r.uniform(.020, .036) * (1 + 1.6 * wave), r.uniform(0, TAU), 1, seed + 7700 + i, .4); R_.card(M, H, clear(x + e * g[:, None], .0005), r.choice(W_.THIN, p=(.1, .2, .3, .4)), K * r.uniform(.0014, .0028), 9, bend=e, mirror=r.random() < .5, layer=5, thin=.5 + .5 * slim)
    # 6. single curls that fall on the forehead
    front = []
    for j, (a, back, L, side) in enumerate(fringe if not cap else [f for f in fringe if abs(f[0]) > 25]):
        u = np.random.default_rng(seed + 800 + j); az = a * DEG; q = direction(np.array([az]), H.hairline(np.array([az])) - back * DEG)[0]; p = H.on_scalp(q[None], 0.)[0]; v = unit(unit(p - C) * .80 + UP * .30 + np.array([np.sign(a) * .55 + side * .5, 0, 0])); x = [p]; m = 26; ds = L * K * long / (m - 1)
        for i in range(1, m): t = i / (m - 1); v = unit(mix(v, unit(-UP + np.array([side, 0, -.15])), .15 + .20 * t)); y = x[-1] + v * ds; y = H.lift(y[None], (.0015 + .0050 * np.sin(np.pi * min(t * 1.1, 1))) * K)[0][0]; x.append(y)
        x = gaussian_filter1d(np.array(x), 1.5, axis=0, mode='nearest'); x[0] = p; front.append(len(locks)); clump(j, q, x, K * loose * u.uniform(.0036, .0066), K * loose * u.uniform(.034, .050), 1., seed + 81, 1., 2.6, 2.4, .0034, layer=8, tight=1.4, per=15, most=36)
    # 7. hairs that stand off by themselves
    q = places(120 if not cut else 210, seed + 91, 4., 8.); u = np.random.default_rng(seed + 92); L, till = lengths(q, seed + 93); X = fall(q, L * u.uniform(.4, .9, len(q)), u.uniform(.9, 1.35, len(q)), seed + 94, own=.5)
    for i, ax in enumerate(X): x, T, N, B, g, f, e, t = wound(ax, K * loose * u.uniform(.002, .008), K * loose * u.uniform(.018, .045) * (1 + 1.8 * wave), u.uniform(0, TAU), u.choice([-1, 1]), seed + 5000 + i); R_.card(M, H, clear(x + e * g[:, None]), u.choice(W_.FEW), K * u.uniform(.0014, .0028), 13 if not cut else 18, bend=e, mirror=u.random() < .5, layer=9)
    # 8. down and short hairs where the skin begins
    n = min(max(int((64800 - M.k) / 10), 50), 1500); az = r.uniform(-180, 180, n * 4) * DEG; q = direction(az, H.hairline(az) - r.normal(2.6, 3.2, n * 4) * DEG); i_ = inn(q); q = q[(i_ > -2.2) & ~an_ear(q)][:n]; i_ = inn(q); X = fall(q, K * r.uniform(.006, .017, len(q)) * (.7 + .5 * S(0, 6, i_)), r.uniform(.02, .22, len(q)), seed + 96, m=10, own=.45, rise=.012)
    for i, ax in enumerate(X):
        x = resample(ax, 24)[0]; t = np.linspace(0, 1, 24); T = unit(np.gradient(x, axis=0)); N = unit(x - C); B = np.cross(T, N); hook = K * r.uniform(-.0026, .0026) * t ** r.uniform(1.4, 3.); y = clear(x + B * hook[:, None], .0002); R_.card(M, H, y, r.choice(W_.FEW), K * r.uniform(.0009, .0019), 5, bend=B * np.sign(hook[-1] + 1e-9), mirror=r.random() < .5, layer=9)

    # what moves: a guide each for the two sides of the forehead, the hair over each ear and three down the back; every clump goes with the nearest of them
    dirs = np.array([l[2] for l in locks]); outer = np.array([l[6] for l in locks]); low = np.array([l[3][-1][1] for l in locks]); P.G = [C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; pick = []
    for a, th in ((-32, 52), (32, 52), (-95, 70), (95, 70), (180, 88)): d = direction(np.array([a * DEG]), np.array([th * DEG]))[0]; pick.append(int(np.argmax(dirs @ d - .25 * np.abs(outer - .8) - (0 if a in (-32, 32) else 1.2 * (low - low.min())))))
    P.G += [resample(locks[i][3], 6)[0] for i in pick]; D = dirs[pick]; P.farloose = {}
    for l in locks: j = int(np.argmax(D @ l[2])); share = float(np.clip(.20 + .75 * l[6], .2, .95)); P.loose.update({k: (1 + j, share) for k in range(l[0], l[1])}); P.farloose.update({k: (1 + j, share) for k in range(l[4], l[5])})
    hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    if cap: v = C - P.o; look = dict(look, hat=[round(float(v[1] - .098 + cap[0] * K - cap[1] * v[2] - cap[2] * v[0] + .012), 4), -cap[1], -cap[2]])      # what STRAND16.draw takes as "hat": hair farther up than this is inside the cap and not drawn
    write(P, P.out, {**dict(root=[.0122, .0068, .0048], tip=[.0335, .0162, .0102], grey=0, white=[.34, .33, .31], a=INK, b=CREAM, cord=RUSH), **look}, hold=7., pic=W_.PIC, cov=W_.COVER, tight=.45, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), round(.100 * K, 3), sum(1 << i for i in range(1, len(P.G))), .04]], nb=[i for i in range(len(P.G)) for _ in (0, 1)])


def grow(P, look={}, tall=1., long=1., loose=1., full=1., part=.008, fringe=FRINGE, cap=None, seed=1000, cut=None, **opt):
    bare = P.H.bare.copy(); head(P, look, tall, long, loose, full, part, fringe, None, seed, cut)
    if cap:                                                  # the same head of hair again, under a cap
        slug = P.slug; P.slug = slug + '-cap'; P.H.bare, P.M, P.far, P.G, P.loose, P.farloose = bare, Mesh(), Mesh(), [], {}, {}; head(P, look, tall, long, loose, full, part, fringe, cap, seed, cut); P.slug = slug
