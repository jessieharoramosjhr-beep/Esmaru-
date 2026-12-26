"""Aulinai: "tiny holed shells ... used to string them on her hair" (source/main/055zzzb). Loose dark curls to just past the shoulders, parted a little to
her right and left to fall as they dry, and at each temple one narrow plait, tight and a bit crooked, the kind a girl does for her friend while they talk;
it hangs before the ear, tied off with twisted rush, a few small shells still threaded on it and some of them gone.
part: how far to her left the hair parts (metres, minus is her right); long: how far past the shoulder the back reaches; plait: how far below the
shoulder the plaits end; shells: where along each plait a shell is threaded (left, right), 0 at the temple, 1 at the tie; curl: how wide the curls wind,
turn: how long one full wind is; body: how full the hair is (1 a well fed girl's, .6 after weeks of hunger);
near: how close to the parting the other locks may start; crown: how many locks fall straight back from the end of the parting; root: half the width of a lock where it leaves the skin; edge: how many degrees behind the hairline
the hair that lies flat on the skin begins (nearer than 7 its broad ends show as squares at the corners of the brow);
top: how high (metres) the loose hair may stand off the crown before it gives in to its own weight (left out: as high as its curls take it)"""
from groom import *


def shell(P, at, axis, out, L, seed):
    """a small dove shell, holed and strung: a short spire, one fat whorl, the narrow mouth along its side"""
    K = P.K; r = np.random.default_rng(seed); a = unit(axis); n = unit(out - a * (out @ a)); b = np.cross(a, n); s = np.linspace(0, 1, 17); R = np.interp(s, [0, .05, .14, .26, .38, .50, .66, .82, .94, 1], [.03, .075, .135, .205, .262, .285, .262, .185, .095, .03]) * L; R = R * (1 + .030 * np.cos(np.clip((.48 - s) / .48, 0, 1) * TAU * 3.5)); th = np.linspace(0, TAU, 15)
    x = at + np.outer((s - .5) * L, a); rr = R[:, None] * (1 + .12 * np.cos(th - .7)[None] * S(.30, .6, s)[:, None]); d = np.cos(th)[None, :, None] * n + np.sin(th)[None, :, None] * b; Q = x[:, None] + d * rr[..., None]; N = unit(d - a * np.gradient(R, s * L)[:, None, None]); g = r.uniform(.05, .6); u = np.linspace(0, 1, 15)
    P.M.add(Q, np.broadcast_to(a, Q.shape), N, np.broadcast_to((4.12 + .74 * np.abs((u * 3 + g) % 2 - 1)) / COLS, Q.shape[:2]), np.broadcast_to((g + s * .10)[:, None] + u * .05, Q.shape[:2]), np.zeros((17, 1)), grid(17, 15), kind=CLOTH, layer=21)
    i = np.arange(7, 16); w = n * np.cos(1.1) + b * np.sin(1.1); y = x[i] + w * (rr[i, 3] * 1.04)[:, None]; strip(P.M, P.H, y, (.0004 * K, .0016 * K, .0005 * K), 5, 7, 2, out=np.broadcast_to(w, y.shape), v=(0, .02), kind=CORD, layer=22, smooth=0, bulge=0, bias=0)     # its mouth, in shadow


def wound(H, X, R, lam, ph, hand, start=(.040, .180), body=.85, least=.40):
    """locks wound round their own middle lines: a slow wave near the root, a full curl a hand's breadth on, tighter toward the tip. Returns the locks and which way their outsides face"""
    n, m, _ = X.shape; L = np.concatenate([np.zeros((n, 1)), np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=2), 1)], 1); t = L / L[:, -1:]; T, N, B = frames(H, X, body); la = lam[:, None] * (1.25 - .45 * t); f = ph[:, None] + hand[:, None] * TAU * np.concatenate([np.zeros((n, 1)), np.cumsum(np.diff(L, axis=1) / ((la[:, 1:] + la[:, :-1]) / 2), 1)], 1)
    a = R[:, None] * (least + (1 - least) * S(start[0] * H.K, start[1] * H.K, L)) * S(.004, .050 * H.K, L) * (1 - .25 * S(.86, 1, t)); c, s = np.cos(f)[..., None], np.sin(f)[..., None]; k = S(.25, .95, a / R[:, None])[..., None]; return X + (N * c + B * s) * a[..., None] + N * (a * .55)[..., None], unit(N * (1 - k * .50) + (N * c + B * s) * k * .75)


def fluent(points):
    """how thick the hair lies, by distance from the parting, without a crease at any of the given points"""
    from scipy.interpolate import PchipInterpolator as pchip
    p = np.array(points, float); x = np.r_[np.linspace(0, p[-2, 0], 60), p[-1, 0]]; return np.stack([x, pchip(p[:, 0], p[:, 1])(x)], 1)


def rooted(H, X, side, amount=.011, wide=62):
    """hair at the brow does not start out along its own edge: it comes up and back out of the skin first, then turns over and falls. X: paths from the scalp"""
    X = np.asarray(X); d = unit(X[:, 0] - H.C); az, th = angles(d); near = np.exp(-np.clip((H.hairline(az) - th) / DEG, 0, 99) / 15) * (1 - S(wide * DEG, (wide + 26) * DEG, np.abs(az))); L = np.concatenate([np.zeros((len(X), 1)), np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=2), 1)], 1) / H.K
    n = unit(X - H.C); b = np.array([0, .55, -1.]); b = unit(b - n * (n @ b)[..., None]); e = S(0, .026, L) * (1 - .85 * S(.045, .150, L)); Y = X + b * (amount * H.K * near[:, None] * e)[..., None]; r = np.linalg.norm(X - H.C, axis=2, keepdims=True); return H.C + unit(Y - H.C) * (r + (.0050 * H.K * near[:, None] * e)[..., None])


def grow(P, look={}, body=1., **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; O = P.O * FLIP; sh = O[3]; px, wide, turn = opt.get('part', -.012), opt.get('curl', .0118) * (.4 + .6 * body), opt.get('turn', .086); A = H.on_scalp(direction(np.array([px / .078]), np.array([48 * DEG])))[0]; B = H.on_scalp(unit(np.array([[px * .45, .092, -.042]])))[0]
    o = dict(part=(A, B), thick=fluent([[0, .0009], [.02, .0062], [.05, .0112], [.09, .0148], [.14, .0176], [.24, .0190], [.6, .0190]]) * [1, body], front=(.05, .85), back=1.15, side_back=.12, down=.80); P.groom = o; side = part_side(H, o); inside = lambda k: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG)
    temple = lambda d: (lambda az, th: (np.abs(np.abs(az) / DEG - 50) < 15) & ((H.hairline(az) - th) / DEG < 11))(*angles(d))            # what goes into the plaits
    # ---- the loose hair: from the parting and all over, combed with the fingers, then left to hang
    row = []
    for sd in (-1, 1): t = np.linspace(.0, 1, 15) if sd > 0 else np.linspace(.03, 1.04, 15); q = A + (B - A) * t[:, None]; q[:, 0] += sd * .0012 + .0022 * value_noise(t * 7 + 3, 12); row.append(unit(q - C))
    row = np.concatenate(row); more = spread(int(74 + 60 * body) - 2 * opt.get('crown', 0), inside(3.6), 11, hi=1.84); more = more[np.array([np.linalg.norm(row - d, axis=1).min() for d in more]) > opt.get('near', .095)]; more = more[~temple(more)]; nc = opt.get('crown', 0)
    if nc: u = np.linspace(-1, 1, nc); b = unit(B - C); more = np.concatenate([unit(b + np.stack([u * .20, -.03 - .05 * (1 - np.abs(u)), -.10 - .12 * (np.arange(nc) % 3) / 2 * (1 - .5 * np.abs(u))], 1)), more])       # behind the end of the parting the two sides would open in a V and show the skin: hair from there falls straight back
    root = np.concatenate([row, more]); sd = np.concatenate([np.repeat([-1., 1.], 15), side(more)]); n = len(root); X, d0, _ = trace(H, root, sd, o, np.full(n, .56), 96); X = rooted(H, X, sd)
    y0 = C[1] - .036 * K; low = np.array([min(np.argmax(x[:, 1] < y0) or 95, 95) for x in X]); pe = X[np.arange(n), low]; phi = np.abs(np.arctan2(pe[:, 0], pe[:, 2] - C[2])) / DEG; sg = np.where(pe[:, 0] < 0, -1., 1.); out = 1 - np.clip(d0 / (.17 * K), 0, 1); rank = np.random.default_rng(8).random(n)
    front = phi < np.where(sg > 0, 99, 90); full = np.where(sg > 0, phi, 360 - phi); at = np.zeros(n); w0 = abs(sh[0]) / .173                # more of it has fallen forward over the left shoulder
    for m, a, b in ((front & (sg > 0), .068, .112 + .030 * body), (front & (sg < 0), -.074, -.108 - .026 * body), (~front, .110 + .024 * body, -.110 - .024 * body)): i = np.where(m)[0]; i = i[np.argsort(phi[i] if a * b > 0 else full[i])]; at[i] = np.linspace(a, b, len(i)) * w0
    def place(k, y):
        if not front[k]: return at[k]
        t = S(C[1] - .10 * K, C[1] - .20 * K, y); return at[k] * t + sg[k] * .080 * K * (1 - t)
    off = np.where(front, 1, -1) * (.0075 + (.010 * out + np.where(front, .016, .013) * rank) * body); X = hang(H, X, P.F, place, off, y0, C[1] - .135 * K); long = opt.get('long', .150)
    tip = sh[1] - np.where(front, long * .55, long * (1 - .22 * (np.abs(at) / (.122 * w0)) ** 2)) * K + .022 * value_noise(phi / 9 + 7 * sg, 3) + r.normal(0, .018, n) + .02 * (1 - out); X = np.concatenate([even(x[None, :max(np.argmax(x[:, 1] < y) or 96, 14)], 132)[0] for x, y in zip(X, tip)])
    z = full / 26; hand = np.where(value_noise(z * .8 + 60, 5) > -.15, 1, -1); ph = 2.6 * value_noise(z + 20, 6) + r.normal(0, .50, n); R = wide * K * (1 + .22 * value_noise(z * 1.7 + 90, 7)) * r.uniform(.82, 1.18, n); lam = turn * K * (1 + .14 * value_noise(z * 1.3 + 130, 9)) * r.uniform(.9, 1.1, n); Y, N = wound(H, X, R, lam, ph, hand); Y, _, _ = H.lift(Y, .0030)
    def settle(q):                                                         # on top of the head a lock lies on the ones below it: a bow of loose hair standing over the crown is a tuft, not a curl
        if 'top' not in opt: return q
        v = q - C; d = unit(v); h = np.linalg.norm(v, axis=-1) - H.rad(d); c = opt['top'] * K; w = S(-.004, .034, v[..., 1] - .030 * K) * (h > 0); u = np.maximum(h - c * .5, 0); low = np.minimum(h, c * .5) + c * .42 * np.tanh(u / (c * .5)) + .16 * u; return q + d * ((low - h) * w)[..., None]
    Y = settle(Y)
    l0, f0 = P.M.nl, P.far.nl; own, fown = {}, {}
    def mine(k): own.update({l: k for l in range(len(own) + l0, P.M.nl)}); fown.update({l: k for l in range(len(fown) + f0, P.far.nl)})
    for k in np.argsort(out + .5 * rank):
        w = r.uniform(.86, 1.16) * K; ly = 1 + out[k] + .5 * rank[k]; top = int(ly > 1.60); one = lambda *a: [v[0] for v in wound(H, X[k:k + 1], *a)]; P.lock(Y[k], (opt.get('root', .0165) * w, .0150 * w, .0050 * w), r.choice([0, 1, 2], p=[.18, .17, .65] if out[k] > .45 else [.40, .30, .30]), 48 if top else 30, 3, out=N[k], roll=r.normal(0, .06), layer=ly, side=r.choice([-1, 1]), bias=-.22, smooth=1., bulge=.30); mine(k)
        for j in range(top + int(ly > 1.9)):       # the same curl in thinner strands, that leave it a little and come back to it
            e = r.integers(14, 40); q, v = one(R[k:k + 1] * r.uniform(1.02, 1.28), lam[k:k + 1], ph[k:k + 1] + r.uniform(.45, 1.0) * r.choice([-1, 1]), hand[k:k + 1]); q = q[e:] + r.normal(0, .0016, 3) + np.linspace(0, 1, 132 - e)[:, None] * r.normal(0, .0050, 3); q = settle(q); P.lock(q, (.0036 * w, .0084 * w, .0026 * w), r.choice([2, 3]), 38, 2, out=v[e:], roll=r.normal(0, .25), layer=ly + 1.2, side=r.choice([-1, 1]), bias=-.18, smooth=1., bulge=0, far=False, v=(.03, .985)); mine(k)
        for j in range(top): e = r.integers(6, 50); m = r.integers(100, 132); q, v = one(R[k:k + 1] * r.uniform(.8, 1.5), lam[k:k + 1] * r.uniform(.95, 1.05), ph[k:k + 1] + r.normal(0, .8), hand[k:k + 1]); q = q[e:m] + np.linspace(0, 1, m - e)[:, None] * r.normal(0, .007, 3) + r.normal(0, .002, 3); q = settle(q); wire(P.M, q, r.uniform(.000028, .000042), 32, H=H, out=v[e:m][np.linspace(0, m - e - 1, 32).astype(int)], layer=9); mine(k)
    under = dict(o, thick=np.array([[0, .0008], [.03, .0020], [.6, .0036]]), skin=.0007); lie = lambda q, a, b: np.clip(a * ((q[:, 1] * .1 + .075) / .15), b, a) * K        # hair near the ears is left short, or it would hang down straight beside the curls
    flat = lambda q: list(trace(H, q, side(q), under, lie(q, .10, .018), 22)[0])
    if 'root' in opt:                                                      # as groom.scalp, but every strip leaves the skin as a few hairs: a broad end is a square on the crown and at the temples
        q = spread(132, inside(opt.get('edge', 2.5)), 31, hi=1.75); q[:, 0] += side(q) * .012
        for x in flat(unit(q)): P.lock(x, (opt['root'] * .8 * K, .024 * K, .003 * K), r.choice([0, 1]), 10, 3, bulge=.10, layer=0, side=r.choice([-1, 1]), v=(0, .985))
    else: scalp(P, under, 116, paths=flat, tip=True, inner=opt.get('edge', 2.5))
    # ---- the edge: short hairs that never reach the rest
    az = r.uniform(-112, 112, 330) * DEG; q = direction(az, H.hairline(az) - (np.abs(r.normal(0, 3.2, 330)) - 1.3) * DEG)
    for x in rooted(H, trace(H, q, side(q), dict(o, thick=np.array([[0, .0003], [.02, .0020], [.05, .0050], [.6, .0080]]), skin=.0005), lie(q, .070, .020), 24)[0], side(q), .010):
        w = r.uniform(.6, 1.2) * K; m = max(int(24 * r.uniform(.35, 1.)), 6); n_ = unit(x - C); b = unit(np.cross(np.gradient(x, axis=0), n_)); x = x + b * (np.linspace(0, 1, 24)[:, None] ** 1.4 * r.normal(0, .0060)); P.lock(x[:m], (.0026 * w, .0038 * w, .0018 * w), 6, 8, 2, roll=r.normal(0, .2), layer=8, side=r.choice([-1, 1]), v=(0, .985), far=False, bulge=0)
    edge_hairs(P, o, 460, long=(.007, .028), back=.85, half=(.000018, .000034))
    # ---- the plaits
    fine = np.random.default_rng(77); G = []; rest = []; ends = opt.get('plait', .100); sets = opt.get('shells', ((.30, .47, .84), (.40, .90))); P.farloose = {}
    for k, s in enumerate((1, -1)):
        g = direction(np.array([s * 57 * DEG]), np.array([H.hairline(np.array([57 * DEG]))[0] - 3.5 * DEG]))[0]; p0 = H.on_scalp(g[None])[0] + g * .0075 * K; a = r.uniform(36, 66, 15); d = direction(s * a * DEG, H.hairline(a * DEG) - np.r_[np.linspace(1.2, 3., 7), np.linspace(4., 10.5, 8)] * DEG)
        x = spline([p0, H.on_scalp(direction(np.array([s * 63 * DEG]), np.array([78 * DEG])))[0] + [s * .006, 0, .003], H.on_scalp(direction(np.array([s * 67 * DEG]), np.array([96 * DEG])))[0] + [s * .007, 0, .003], [s * (.066 - .003 * k) * K, C[1] - .098 * K, C[2] + .044 * K], [s * .073, sh[1] + .045, .058], [s * (.080 + .006 * k), sh[1] - .025, .105], [s * (.078 + .010 * k), sh[1] - ends * K + .012 * k, .128]], 70)
        x, nn = lay(P, x, .0062 * K, .06); ou = unit(nn * [1, .3, 1] + np.array([s * .35, 0, .35])); W = (.0128 * K, .0092 * K); T = unit(x[2] - x[0])
        for q in d:                                                        # the hair that is taken up into it
            q = unit(q - np.array([0, 0, 1.]) * abs(fine.normal(0, .020))); b = H.on_scalp(q[None], .0006)[0]; c = spline([b, H.on_scalp(unit(mix(q, g, .5))[None], .0045 * K)[0], p0 + T * .004], 16); y = tie_in(c, x[4] + unit(np.cross(T, ou[4])) * r.normal(0, .0016), T, 8); w = r.uniform(.8, 1.2) * K; P.lock(y, (.0013 * w, .0070 * w, .0030 * w), r.choice([0, 1, 2]), 14, 3, layer=12, side=r.choice([-1, 1]), v=(0, .8), roll=r.normal(0, .12))      # thin where it leaves the skin: a broad end there is a square dark patch on the temple
        for b0 in fine.uniform(33, 66, 30):                                # and the short fine hairs in front of it, so the temple has no edge
            q = direction(np.array([s * b0 * DEG]), H.hairline(np.array([b0 * DEG])) + fine.uniform(-1.6, .9) * DEG)[0]; e = unit(mix(q, g, fine.uniform(.25, .6)) + fine.normal(0, .012, 3)); c = spline([H.on_scalp(q[None], .0004)[0], H.on_scalp(unit(mix(q, e, .5))[None], .0020 * K)[0], H.on_scalp(e[None], .0034 * K)[0]], 9); w = fine.uniform(.6, 1.2) * K; P.lock(c, (.0009 * w, .0022 * w, .0009 * w), 6, 6, 2, roll=fine.normal(0, .2), layer=13, side=fine.choice([-1, 1]), v=(0, .985), far=False, bulge=0)
        m0, m1 = P.M.nl, P.far.nl; y, N_, B_, W_ = braid(P.M, H, x, W, ou, pitch=2.7, rows=96, tie=.012, tuft=.034, seed=21 + k); braid(P.far, H, x, W, ou, pitch=2.7, rows=30, tie=.012, tuft=.032, seed=21 + k)
        for j, f in enumerate(sets[k]):                                    # each shell sits in the plait, tied on with a turn of rush
            i = int(f * 90); n_ = unit(N_[i] + B_[i] * r.normal(0, .25)); tn = unit(y[i + 2] - y[i - 2]); shell(P, y[i] + n_ * (W_[i] * .30 + .0026 * K), unit(tn * r.choice([-1, 1]) + B_[i] * r.uniform(-.7, .7)), n_, r.uniform(.0098, .0128) * K, 31 + 7 * k + j)
            t = np.linspace(0, 1, 26)[:, None]; q = TAU * 2.1 * t; c = y[i] + tn * ((t - .5) * .0030 * K) + (N_[i] * np.cos(q) + B_[i] * np.sin(q)) * W_[i] * np.where(np.abs(np.cos(q)) > .7, .36, .50); tt = unit(np.gradient(c, axis=0)); n2 = unit(N_[i] * np.cos(q) + B_[i] * np.sin(q)); tube(P.M, c, (n2, np.cross(tt, n2)), .0009 * K, .0007 * K, 5, .05, 26, 4, layer=20, kind=CORD)
        P.loose.update({l: k + 1 for l in range(m0, P.M.nl)}); P.farloose.update({l: k + 1 for l in range(m1, P.far.nl)}); G.append(resample(np.concatenate([x, x[-1:] - [0, .03, 0]]), 6)[0]); rest += rests(P, x, nn, k + 1, .0062 * K, sh[1] + np.array([.035, .005, -.030, -.070]))
    # ---- which strands move what: four for the loose hair (front right, back right, back left, front left)
    mid = np.median(full[~front]); w = np.where(front, np.where(sg < 0, 3, 6), np.where(full >= mid, 4, 5))
    for j in range(3, 7):
        c = np.mean([resample(x[max(int(np.argmax(x[:, 1] < y0 + .02)), 0):], 6)[0] for x in X[w == j]], 0); G.append(c); fx = resample(c, 40)[0]; rest += rests(P, fx, H.lift(fx, 0.)[1], j, .012 * K, sh[1] + np.array([.045, .010, -.030, -.070] if j in (3, 6) else [.040, .0, -.050, -.100]))
    P.loose.update({l: int(w[k]) for l, k in own.items()}); P.farloose.update({l: int(w[k]) for l, k in fown.items()}); stray(P, list(Y), 26, out=(.003, .010), wander=.008)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + G; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0092, .0060, .0044], tip=[.0240, .0142, .0088], grey=0, a=[.56, .46, .33], b=[.30, .165, .085], cord=[.17, .118, .060]), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 126, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .075, 126, .03], *rest], nb=[0, 0, 1, 1, 2, 2, 3, 4, 3, 5, 4, 6, 6, 5])
