"""Short waves: five to seven centimetres all over, a crop that has been left to grow for the better part of half a year.
Jessie, 25 Dec 2026: "that way there's a hair growth system in the game", "Use the research on Castilian hair, and his hair texture to build this", "If it's short though most curly
hair will just look straight keep that in mind", "At least wavier hair". This is the length at which his hair stops looking straight: near the skin it still does, then it bends, and on top
and over the brow, where it is longest, it closes its first loose half curls. The same hair as in dark-curls.py, before it has grown to that cut.
The research (docs/research/CASTILIAN-FACES.md, "Hair and beard"): about 1495 an ordinary young man wore his hair loose, "cut at the face", over the tops of the ears; this comes just
that far. Cut with shears, once, months ago: ends a centimetre and more apart, no line anywhere, a little longer in the nape than a barber would leave it. A guess: how many
centimetres make one turn of his curl (nine), and how much of it shows at each length.
Built on growth.py (roots, whorl and the way of every lock); the locks themselves are the ones of full-curls.py, painted by waves.py: a broad one with one or two beside it a little out of
step, thinner ones that part from it, single hairs. On top they stand up and fall over; at the sides and behind they hang, four to five centimetres long, each in one slow S, in step with its
neighbours, so that the wave runs on from lock to lock. Fits anyone.
long: its length over the brow, metres; tall: how far it stands off the head; loose: how many metres of hair make one turn; full: how many clumps; push: the hand at the brow (growth.py);
fringe: locks that have fallen back on the forehead, (degrees from the middle, degrees behind the line, length, how far to the side it leans); cap: the same hair under a soft cap;
beard: a short one with it, single hairs, the one of close-curls.py (BEARD in the cast file; its 'hairs': how many)"""
from growth import *

FRINGE = ((-10, 4., .058, -.30), (-19, 5., .050, .05), (22, 4., .046, .35))


def head(P, look, long, tall, loose, full, push, fringe, cap, seed, beard=None):
    G = Growth(P, seed=seed, push=push); K, C, H, M, F = P.K, P.C, P.H, P.M, P.far; r = np.random.default_rng(seed + 1); p1, p2 = field(seed + 11, .40), field(seed + 12, .16); an_ear = lambda q: G.ear(q, .3)

    def cut(q):
        """how long the hair is, metres: longest over the brow and on top, to the tops of the ears at the sides, to the end of the nape behind"""
        a, t, i = G.az(q), G.th(q), G.inn(q); top = np.interp(t, [0, 30, 50, 72, 92, 115, 140], [.94, .98, 1., .84, .70, .62, .46]) * (1 - .10 * S(52, 84, a) * S(28, 50, t)); L = long * top * (1 + .10 * p1(q) + .10 * p2(q)); return K * np.maximum(np.minimum(L, mix(1., np.maximum(i, 0) * .00172 + .013 - .0100 * S(88, 100, a) * S(134, 122, a) - .006 * S(68, 78, a) * S(98, 90, a) + .006 * p2(q) + (.011 * S(158, 172, a) - .005 * S(134, 144, a) * S(166, 156, a)) * S(112, 124, t), S(54, 70, a))), .008)

    def room(q):
        """how far the outermost hair stands off the head, metres"""
        a, t = G.az(q), G.th(q); return K * tall * np.interp(t, [0, 40, 62, 84, 108, 130], [.0270, .0280, .0165, .0088, .0080, .0070]) * (1 - .34 * S(105, 150, a) * S(12, 36, t) * S(80, 60, t)) * (1 + .16 * p1(q) + .12 * p2(q)) + K * tall * .012 * S(62, 25, a) * S(12, 30, t) * S(-2, 5, G.inn(q)) * S(34, 14, G.inn(q))
    slim = (.30 + .70 * S(0, .20, np.linspace(0, 1, 40))) * (1 - .62 * S(.58, 1., np.linspace(0, 1, 40)))      # a lock leaves the skin as a narrow bundle and ends in a point
    out = lambda x, n: unit(gaussian_filter1d(-np.gradient(np.gradient(x, axis=0), axis=0), 2, axis=0, mode='nearest') + n * 2e-5)      # which way its turn opens

    on, locks = [True], []
    def strand(x, n, cell, half, rows, layer, mirror, thin=slim, far=0.):
        if not on[0]: return
        x = x[:np.searchsorted(np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1)), 1.18 * long * K) + 1]; m = len(x); R_.card(M, H, x, cell, half, rows, bend=out(x, n), mirror=mirror, layer=layer, thin=np.interp(np.linspace(0, 1, m), np.linspace(0, 1, 40), thin))
        if far: R_.card(F, H, x, cell, half * far, max(rows // 2 + 1, 4), bend=out(x, n), mirror=mirror, layer=layer)
    rows = lambda l, k=1.: int(np.clip(round(l / K / .0085 * k) + 2, 4, 11))

    hang = lambda q: np.maximum(S(52, 64, G.th(q)), S(110, 140, G.az(q)) * S(36, 48, G.th(q)))      # where hair hangs and no longer stands: the sides and the back (wavy, below)

    def clumps(n, dense, sd, lay, own, curl, big, slip, one, w, layer, reach=1., stand=1.):
        """one layer of clumps. lay: how high in the hair (from, to), as a share of its room"""
        p, q, nn = G.roots(int(n * full), dense, seed + sd, tries=30); u = np.random.default_rng(seed + sd + 1); y = u.uniform(*lay, len(q)); L = cut(q) * reach * u.uniform(.80, 1.18, len(q)); i = G.inn(q); low = np.interp(G.th(q), [40, 80, 115], [1., .60, .45])
        X = G.locks(p, q, nn, L, (.35 + .85 * y) * low * (.45 + .55 * S(0, 9, i)), (.02 + .30 * y) * low, seed + sd + 2, curl=(curl[0], curl[1] * np.interp(G.th(q), [45, 85], [1., .74])), turn=loose, own=own, bend=.42, meet=.12, reach=.016, stand=stand, m=40, weight=.22, most=room(q) * np.clip(y, .25, None), cap=cap)
        here = np.random.default_rng(seed + sd + 9).random(len(q)) > hang(q)
        for k in seen(P, X, cap):
            on[0] = bool(here[k]); k0, f0 = M.nl, F.nl; x, n_ = X[k], nn[k]; T = unit(np.gradient(x, axis=0)); N = unit(n_ - T * dot(np.broadcast_to(n_, T.shape), T)); B = np.cross(T, N); t = np.linspace(0, 1, 40)[:, None]; mir = u.random() < .5; e = .45 + .55 * S(1, 12, i[k]); ww = w * K * u.uniform(.62, 1.25) * e; ro = rows(L[k])
            low_ = S(62, 84, G.th(q[k:k + 1]))[0]; crook = lambda: B * (np.sin(TAU * t * L[k] / (.030 * K * u.uniform(.8, 1.4)) + u.uniform(0, TAU)) * u.uniform(.0004, .0013) * S(.1, .5, t)) * K      # each strand of a lock has a small bend of its own
            for j in range(int(big * (1 - .62 * low_) + u.random())): m = 40 if j == 0 else int(40 * u.uniform(.78, 1.)); z = (x if j == 0 else x + (B * u.normal(0, .0034) + N * u.uniform(-.0022, .0010)) * S(0, .3, t) * K + (B * u.normal(0, .0030) + N * u.normal(0, .0020)) * t ** 2 * K) + crook() * .6; strand(z[:int(m * (1 - .12 * low_))], n_, u.choice(W_.BIG, p=(.32, .28, .22, .18)), ww * (1 - .28 * low_) * (1 if j == 0 else u.uniform(.65, .95)), max(ro - (j > 0), 4), layer - .1 * j, mir ^ (j == 1), far=1.45 if j == 0 else 0)
            for j in range(int(slip * (1 + 1.1 * low_) + u.random())): m = int(40 * u.uniform(.66, 1.)); z = x + (B * u.normal(0, .0038) + N * u.uniform(-.0008, .0022)) * S(0, .3, t) * K + (B * u.normal(0, .0066) + N * u.uniform(-.0010, .0050)) * t ** 1.8 * K + crook(); strand(z[:m], n_, u.choice(W_.THIN, p=(.22 - .14 * low_, .30 - .10 * low_, .28 + .08 * low_, .20 + .16 * low_)), ww * u.uniform(.32, .60) * (1 - .15 * low_), max(ro - 1, 4), layer + 1, not mir, far=1.6 if low_ > .5 and j == 0 else 0)
            for j in range(int(one * (1 + 1.6 * low_) + u.random())): z = x + (B * u.normal(0, .0050) + N * u.uniform(0, .0045)) * S(0, .3, t) * K + (B * u.normal(0, .0100) + N * u.uniform(0, .0080)) * t ** 1.6 * K; strand(z, n_, u.choice(W_.FEW), .0022 * K * u.uniform(.7, 1.2), ro, 9, u.random() < .5)
            if on[0]: locks.append((k0, M.nl, f0, F.nl, q[k], x, y[k]))
        on[0] = True
    def round_ear(x, L, u, most=.003):
        """how much of a lock is left where the shears went round the ear: it ends within a few millimetres of the ear's edge. A share of its points"""
        d = x - C; k = G.ear(unit(d), .12); return 1. if not k.any() else min(1., np.argmax(k) / len(x) + u.uniform(-.002, most) * K / L)
    whorl = lambda q: np.exp(-(np.arccos(np.clip(q @ G.w, -1, 1)) / DEG / 32) ** 2)      # hair runs away from the whorl on every side, so there it has to stand closer to hide the skin

    def wavy(n, dense, sd, lay, w, big, slip, lone, layer, reach=1.):
        """one layer of hanging hair: every lock lies along the head and swings from side to side round its own middle line, one slow S from root to tip, wider toward the tip. Which way it swings at each
        height is nearly the same for neighbours: that is how one sees a wave in a head of hair, and not in one lock"""
        p, q, nn = G.roots(int(n * full), lambda q: dense(q) * hang(q), seed + sd, tries=30); u = np.random.default_rng(seed + sd + 1); m = 48; y = u.uniform(*lay, len(q)); i = G.inn(q); L = cut(q) * reach * u.uniform(.84, 1.16, len(q)) * (1 - .30 * u.random(len(q)) * S(16, 4, i)); c = u.beta(1.7, 1.9, len(q)); pitch = K * loose * (.47 + .22 * c)
        X = G.locks(p, q, nn, L, .10 + .45 * y * S(0, 9, i), .02 + .10 * y, seed + sd + 2, curl=(.02, .05), turn=loose, own=.15, bend=.30, meet=.22, reach=.014, stand=0., m=m, weight=.22, most=room(q) * np.clip(y, .25, None), cap=cap); ph = TAU * .62 * G.th(q) * .00172 / (.057 * loose) * .5 + 2.3 * G.n3(q) + u.normal(0, .45, len(q)); hand = np.where(G.n1(q * 1.3) > -.2, 1., -1.); t = np.linspace(0, 1, m); s_ = t * (1 + .30 * t) / 1.30
        def clear(x): d = x - C; h = np.linalg.norm(d, axis=1); d = d / h[:, None]; return C + d * np.maximum(h, np.maximum(H.rad(d), H.rad(d, True) * S(0, .2, t)) + (.0010 + .0022 * G.ear(d, .05)) * K * S(0, .15, t))[:, None]
        for k in seen(P, X, cap):
            k0, f0 = M.nl, F.nl; x, n_ = X[k], nn[k]; T = unit(np.gradient(x, axis=0)); N = unit(n_ - T * dot(np.broadcast_to(n_, T.shape), T)); B = np.cross(T, N); l = L[k] / K; R = K * loose * (.036 + .040 * c[k]) * S(.010, .036, l); g = R * S(0, .36, t) * (.70 + .55 * t); e_ = float(S(2, 15, i[k])); ww = w * K * (.80 + .45 * c[k]) * (.42 + .58 * e_); ro = int(np.clip(round(L[k] / pitch[k] * 6.5) + 4, 5, 12)); mir = u.random() < .5
            def wind(off, wide, slack=0.): f = ph[k] + off + hand[k] * TAU * L[k] / pitch[k] * s_ + slack * t; e = B * np.sin(f)[:, None] + N * (np.cos(f) * .42)[:, None]; return e, e * (g * wide)[:, None]
            nb = int(big * (.35 + .65 * e_) + u.random()) if l > .017 else 0; left = round_ear(x, L[k], u)
            if left < .3: continue
            keep = lambda z, share: (lambda v: v if v >= 8 and v * l / m > .0055 else 0)(int(m * min(share, round_ear(z, L[k], u))))      # what is left of a strand; a stump of a few millimetres would lie there as a dark crumb
            for j in range(nb):
                e, d = wind(0 if j == 0 else (-1) ** j * u.uniform(.2, .6), 1. if j == 0 else u.uniform(.8, 1.2)); z = clear(x + d + (B * (u.normal(0, .0030) * (.3 + .7 * t))[:, None] + N * (u.uniform(-.0018, .0010) * S(0, .3, t))[:, None]) * (j > 0) * K); v = keep(z, 1. if j == 0 else u.uniform(.76, 1.))
                if not v: continue
                th_ = np.interp(np.linspace(0, 1, v), np.linspace(0, 1, 40), slim)
                R_.card(M, H, z[:v], u.choice(W_.BIG, p=(.32, .28, .22, .18)), ww * (1 if j == 0 else u.uniform(.65, .95)), max(ro - (j > 0), 5), bend=e[:v], mirror=mir ^ (j == 1), layer=layer - .1 * j, thin=th_)
                if j == 0: R_.card(F, H, z[:v], u.choice(W_.BIG[:3]), ww * 1.5, max(ro // 2 + 1, 4), bend=e[:v], mirror=mir, layer=layer)
            for j in range(int(slip + .8 * (1 - e_) + (l <= .017) + u.random())):
                e, d = wind(u.uniform(-.8, .8), u.uniform(.8, 1.35), u.normal(0, .7)); z = clear(x + d + (N * (.0008 + t * u.uniform(-.0006, .0026))[:, None] * S(0, .3, t)[:, None] + B * (u.normal(0, .0026) * S(0, .3, t) + t ** 1.5 * u.normal(0, .0038))[:, None]) * K); v = keep(z, u.uniform(.70, 1.))
                if not v: continue
                R_.card(M, H, z[:v], u.choice(W_.THIN, p=(.24, .30, .28, .18)), w * K * u.uniform(.26, .52) * (.7 + .3 * e_), max(ro - 1, 5), bend=e[:v], mirror=not mir, layer=layer + 1, thin=np.interp(np.linspace(0, 1, v), np.linspace(0, 1, 40), slim))
                if j == 0 and nb == 0: R_.card(F, H, z, u.choice(W_.THIN[:2]), ww * 1.2, 4, bend=e, mirror=mir, layer=layer)
            for j in range(int(lone + u.random())):
                e, d = wind(u.uniform(-1.6, 1.6), u.uniform(.8, 1.7), u.normal(0, 1.2)); z = clear(x + d + (N * (t ** 1.3 * u.uniform(0, .0055))[:, None] + B * (t ** 1.5 * u.normal(0, .0060))[:, None]) * K); v = keep(z, 1.)
                if v: R_.card(M, H, z[:v], u.choice(W_.FEW), .0022 * K * u.uniform(.7, 1.2), ro, bend=e[:v], mirror=u.random() < .5, layer=9)
            locks.append((k0, M.nl, f0, F.nl, q[k], x, y[k]))

    # 1. short hair lying along the skin, so that none of it shows between two locks; it thins out before the line
    p, q, nn = G.roots(int(340 * full), lambda q: S(4., 11., G.inn(q)) * (.65 + .35 * whorl(q)), seed + 20); i = G.inn(q); X = G.lie(p, q, nn, K * .038 * (.36 + .64 * S(4, 20, i)), (.0008 * K, .0022 * K), seed + 21, own=.16, m=5)
    for k in range(len(q)): e = float(S(4, 16, i[k])); h = K * r.uniform(.0085, .0120) * (.40 + .60 * e); w = dict(mirror=r.random() < .5, layer=0, turn=False, bulge=.12, thin=1 - .55 * S(.5, 1., np.linspace(0, 1, 5)) * (1 - e)); R_.card(M, H, X[k], W_.BED, h, 5, roll=r.normal(0, .10), **w); R_.card(F, H, X[k], W_.BED, h * 1.3, 3, **w)
    # 2. the hair underneath, 3. what one sees, 4. the longest on top and in front: where it stands
    clumps(170, lambda q: S(1., 9., G.inn(q)) * (.55 + .45 * whorl(q)), 30, (.30, .62), .18, (.14, .62), 1.2, .7, .1, .0050, 3)
    clumps(300, lambda q: S(1., 9., G.inn(q)), 40, (.60, .98), .20, (.16, .80), 1.25, 1.6, .7, .0042, 5)
    clumps(80, lambda q: S(3., 12., G.inn(q)) * S(74, 52, G.th(q)), 50, (.85, 1.15), .26, (.20, .80), 1.0, 2.2, 1.4, .0036, 6, reach=1.06)
    # the same where it hangs: at the sides and behind
    wavy(190, lambda q: S(1., 8., G.inn(q)), 90, (.28, .60), .0052, 1.3, .5, .1, 3)
    wavy(225, lambda q: S(1., 9., G.inn(q) + 3 * S(150, 166, G.az(q))), 100, (.62, 1.05), .0046, 1.2, 2.2, .9, 5)
    # the last of the nape: a few hairs to a wisp, over the end of the darkened skin
    p, q, nn = G.roots(int(300 * full), lambda q: S(-.8, 4.0, G.inn(q)) * (.4 + .6 * S(146, 162, G.az(q))), seed + 110, tries=30, low=.0075); L = K * r.uniform(.009, .020, len(q)) * (.6 + .4 * S(146, 162, G.az(q))); X = G.locks(p, q, nn, L, .34, .08, seed + 111, curl=(.05, .5), own=.26, meet=.3, m=8)
    for k in range(len(q)): x = resample(X[k], 4)[0]; card(M, x, K * r.uniform(.0011, .0021), r.choice(W_.FEW + W_.THIN * 2), nn[k], mass=.8, mirror=r.random() < .5, layer=7, roll=r.normal(0, .3), far=.5, thin=np.array([.7, 1., .8, .5])); card(F, x[::3], K * .0022, r.choice(W_.THIN), nn[k], mass=.8, layer=7, far=.5)
    # 5. the first centimetre behind the line: thin wisps, the way the hair behind them goes
    p, q, nn = G.roots(int(380 * full), lambda q: S(-1., 3., G.inn(q)) * S(12, 5, G.inn(q)), seed + 60); i = G.inn(q); L = cut(q) * r.uniform(.35, .80, len(q)) * (.5 + .5 * S(0, 8, i)); X = G.locks(p, q, nn, L, .55 * np.interp(G.th(q), [45, 85], [1., .5]), .10, seed + 61, curl=(.10, .40), turn=loose, own=.30, meet=.1, stand=1., m=40, most=room(q) * .8, cap=cap)
    for k in seen(P, X, cap):
        v = int(40 * round_ear(X[k], L[k], r, .003))
        if v * L[k] / 40 > .005 * K and v > 5: strand(X[k][:v], nn[k], r.choice(W_.THIN + W_.FEW[:2], p=(.0, .08, .20, .28, .22, .22)), K * r.uniform(.0010, .0018), rows(L[k]), 6, r.random() < .5, far=1.3 if k % 2 else 0)
    # 6. single locks that have fallen back on the forehead
    for j, (a, back, L, side) in enumerate(fringe if not cap else [f for f in fringe if abs(f[0]) > 25]):
        u = np.random.default_rng(seed + 800 + j); az = a * DEG; q = direction(np.array([az]), H.hairline(np.array([az])) - back * DEG)[0]; p = H.on_scalp(q[None], 0.)[0]; v = unit(q * .9 + UP * .35 + np.array([side * .5, 0, 0])); x = [p]; m = 40; L = L * K; ds = L / (m - 1); ph = u.uniform(0, TAU)
        for i in range(1, m): t = i / (m - 1); v = unit(mix(v, unit(-UP + np.array([side, 0, -.10])), .10 + .10 * t)); y = x[-1] + v * ds; y = H.lift(y[None], (.0015 + .0060 * np.sin(np.pi * min(t * 1.1, 1))) * K)[0][0]; x.append(y)
        x = np.array(x); t = np.linspace(0, 1, m)[:, None]; T = unit(np.gradient(x, axis=0)); N = unit(q - T * dot(np.broadcast_to(q, T.shape), T)); B = np.cross(T, N); w = ph + TAU * t * L / (loose * .62 * K); g = .0058 * K * S(.1, .7, t); x = x + (B * np.sin(w) + N * np.cos(w) * .5) * g
        strand(x, q, 'wave4', .0030 * K, 10, 8, False, far=1.4)
        for k in range(4): z = x + (B * u.normal(0, .0016) + N * u.uniform(-.0005, .0016)) * S(0, .25, t) * K + B * u.normal(0, .0042) * t ** 1.6 * K; strand(z[:int(40 * u.uniform(.75, 1.))], q, u.choice(W_.THIN if k < 3 else W_.FEW), .0015 * K * u.uniform(.7, 1.2), 9, 8.5, u.random() < .5)
    # 7. hairs that stand off by themselves
    p, q, nn = G.roots(int(330 * full), lambda q: S(1, 8, G.inn(q)), seed + 70); L = cut(q) * r.uniform(.6, 1.1, len(q)); X = G.locks(p, q, nn, L, .9 * np.interp(G.th(q), [45, 85], [1., .6]), .30, seed + 71, curl=(.2, 1.), turn=loose, own=.6, meet=0, m=40, most=room(q) * r.uniform(.8, 1.9, len(q)), cap=cap)
    for k in seen(P, X, cap): strand(X[k], nn[k], r.choice(W_.FEW), K * r.uniform(.0012, .0026), rows(L[k], 1.2), 9, r.random() < .5)
    # 8. down and short hairs where the skin begins
    n = int(np.clip((59400 - M.k - (beard.get('hairs', 2200) * 9 if beard else 0)) / 6, 100, 1300)); p, q, nn = G.roots(n, lambda q: S(-3.4, .4, G.inn(q)) * S(10, 2, G.inn(q)), seed + 80, tries=14); L = K * r.uniform(.005, .015, len(q)) * (.5 + .5 * S(-2, 4, G.inn(q))); X = G.locks(p, q, nn, L, .55, .10, seed + 81, own=.45, meet=0, off=.0005, m=8, stand=.5)
    for k in range(len(q)): one(M, resample(X[k], 3)[0], K * r.uniform(.000020, .000042), nn[k])
    # what moves: the front to either side of the middle, the crown, the hair over each ear and the back, each with one lock that swings and carries its neighbours, by how loosely each lies; hair this short only nods
    P.G = [C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; P.loose = {-1: 0}; P.farloose = {-1: 0}
    if len(locks) > 40:
        D = np.array([l[4] for l in locks]); y = np.array([l[6] for l in locks]); l_ = np.array([np.linalg.norm(np.diff(l[5], axis=0), axis=1).sum() for l in locks]) / K; pick = []
        for a, t in ((-20, 46), (20, 46), (180, 34), (-95, 68), (95, 68), (180, 84))[:5 if beard else 6]: d = direction(np.array([a * DEG]), np.array([t * DEG]))[0]; pick.append(int(np.argmax(D @ d + 2. * np.minimum(l_, .05) - .15 * np.abs(y - .9))))
        P.G += [resample(locks[k][5], 6)[0] for k in pick]; near = np.argmax(D @ D[pick].T, 1)
        for l, g, m in zip(locks, near, l_): v = (1 + int(g), float(np.clip(.10 + .55 * l[6] * S(.015, .050, m), .05, .70))); P.loose.update({k: v for k in range(l[0], l[1])}); P.farloose.update({k: v for k in range(l[2], l[3])})
    if beard:      # its own guide, so that it follows the jaw; the game moves seven at most (STRAND16), so the hair gives one up
        import importlib.util, os; q = importlib.util.spec_from_file_location('close_curls', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'close-curls.py')); cc = importlib.util.module_from_spec(q); q.loader.exec_module(cc); P.G.append(P.G[0] + [0, .001, 0]); cc.short_beard(P, beard, beard.get('hairs', 2200), guide=len(P.G) - 1)
    print('points', M.k); write(P, P.out, {'least': .032, **DARK, **look, **hat(P, cap)}, hold=9., give=(.010, .35), own=True, pic=W_.PIC, cov=W_.COVER, tight=.35, **(dict(nb=[i for i in range(len(P.G)) for _ in (0, 1)]) if len(P.G) > 1 else {}))


def grow(P, look={}, long=.062, tall=1., loose=.086, full=1., push=((-.62, .74), .95, 20.), fringe=FRINGE, cap=(.047, -.08, .08, .0065), seed=3300, beard=None, **opt): twice(P, lambda c: head(P, look, long, tall, loose, full, push, fringe, c, seed, beard), cap)
