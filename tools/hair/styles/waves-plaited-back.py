"""Made for the other of the two sisters: "long dark waves" to the chest, part of them plaited back from the temples (Jessie's direction for the sisters, 25 Dec 2026; docs/THE-SISTERS.md). A servant
who has work in her hands plaits back what would fall in her eyes and lets the rest hang: the hair of the brow, from the parting to both temples, is taken up
into a plait on each side that runs over the ears and is tied with the other behind the head with a bit of thread; under them the rest falls in thick, uneven
waves that close into loose curls toward the ends. It was done before light and slept in once: short hairs stand along the plaits, a strand has come out at each temple.
part: how far to her left the hair parts (metres, minus is her right); front, back: how far below the shoulder it reaches; curl: how wide the waves swing;
turn: how long one wave is; body: how full the hair is; strip: how many degrees behind the hairline go into the plaits; wide: how broad a plait is (metres);
high: how far down from the crown the plaits meet behind, degrees; tail: how long what is left of them hangs; wisp: the strands that came out at the temples (0 for none)"""
import importlib.util
from groom import *


def other(name):
    """another style's own helpers: they are the same hair"""
    spec = importlib.util.spec_from_file_location('style_' + name.replace('-', '_'), os.path.join(HERE, 'styles', name + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def rows_for(H, x, r, *more, low=0.):
    """r points along a lock, most where it bends and where it lies over the round of the head, fewer where it only hangs; more: directions known along it, taken with it"""
    d = np.diff(x, axis=0); L = np.linalg.norm(d, axis=1); d = d / L[:, None]; b = np.arccos(np.clip((d[1:] * d[:-1]).sum(1), -1, 1)); b = gaussian_filter1d(np.r_[b[0], b, b[-1]], 1.5, mode='nearest'); on = 1 + 1.3 * S(low - .01, low + .02, x[1:, 1]); w = L * on / (L * on).sum() + 1.1 * b[1:] / max(b[1:].sum(), 1e-6); w = np.r_[0, np.cumsum(w)]; k = np.interp(np.linspace(0, w[-1], r), w, np.arange(len(x)))
    return [np.stack([np.interp(k, np.arange(len(x)), a[:, c]) for c in range(3)], 1) for a in (x, *more)]


def ribbon(M, x, width, col, across, roll, out, layer, side, v, bulge=.28):
    """groom's strip for a lock that lies flat above and waves below: as many rows as x has points, where x has them"""
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; t = s / s[-1]; T = unit(np.gradient(x, s, axis=0)); N0 = unit(out - T * dot(out, T)); B0 = np.cross(T, N0); a = roll[:, None]; N, B = N0 * np.cos(a) + B0 * np.sin(a), B0 * np.cos(a) - N0 * np.sin(a)
    w = np.interp(t, [0, .04, .30, .68, .88, 1], [width[0], mix(width[0], width[1], .35), width[1], width[1] * .86, mix(width[1], width[2], .45), width[2]])[:, None, None]; u = np.linspace(-1, 1, across)[None, :, None]; r = len(x)
    P = x[:, None] + B[:, None] * (u * w * .5) + N[:, None] * ((1 - u ** 2) * bulge * w * .5 - bulge * .25 * w); U = (col + .02 + .96 * (u[0, :, 0] * side * .5 + .5)) / COLS
    M.add(P, np.broadcast_to(T[:, None], P.shape), unit(N[:, None] + B[:, None] * (u * bulge * 1.7)), np.broadcast_to(U, P.shape[:2]), np.broadcast_to((v[0] + (v[1] - v[0]) * t)[:, None], P.shape[:2]), t[:, None], grid(r, across), layer=layer)


def waving(H, X, R, lam, ph, hand, start=(.030, .230), least=.34, curl=(.62, .98)):
    """thick waves: each lock swings from side to side and only a little in and out, and closes into a loose curl near its end. Returns the locks and which way their outsides face"""
    n, m, _ = X.shape; L = np.concatenate([np.zeros((n, 1)), np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=2), 1)], 1); t = L / L[:, -1:]; T, N, B = frames(H, X, .85); la = lam[:, None] * (1.12 - .26 * t); f = ph[:, None] + hand[:, None] * TAU * np.concatenate([np.zeros((n, 1)), np.cumsum(np.diff(L, axis=1) / ((la[:, 1:] + la[:, :-1]) / 2), 1)], 1)
    a = R[:, None] * (least + (1 - least) * S(start[0] * H.K, start[1] * H.K, L)) * S(.004, .050 * H.K, L) * (1 - .20 * S(.90, 1, t)); e = S(*curl, t); c, s = np.cos(f), np.sin(f); q = X + B * (s * a)[..., None] + N * (c * a * mix(.42, .95, e) + a * .50)[..., None]; k = S(.25, .95, a / R[:, None])[..., None]; return q, unit(N * (1 - .45 * k * e[..., None]) + (N * c[..., None] + B * s[..., None]) * k * mix(.38, .80, e)[..., None])


def grow(P, look={}, part=.006, front=.165, back=.190, curl=.0108, turn=.120, body=1., strip=15., wide=.0205, high=89., tail=.17, wisp=1., **opt):
    T_ = other('temple-plaits'); wound, fluent, rooted = T_.wound, T_.fluent, T_.rooted; H, K, C, r = P.H, P.K, P.C, P.rng; O = P.O * FLIP; sh = O[3]; w0 = abs(sh[0]) / .173; dirn = lambda a, t: direction(np.array([a * DEG]), np.array([t * DEG]))[0]; edge = lambda a: H.hairline(np.array([a * DEG]))[0] / DEG
    A = H.on_scalp(direction(np.array([part / .078]), np.array([44 * DEG])))[0]; B = H.on_scalp(unit(np.array([[part * .45, .092, -.046]])))[0]
    o = dict(part=(A, B), thick=fluent([[0, .0009], [.02, .0044], [.05, .0078], [.09, .0112], [.14, .0140], [.24, .0158], [.6, .0158]]) * [1, body], front=(.05, .85), back=1.25, side_back=.42, down=.80); P.groom = o; side = part_side(H, o); inside = lambda k: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG)
    depth = lambda d: (lambda az, th: (H.hairline(az) - th) / DEG)(*angles(d)); taken = lambda d: (np.abs(angles(d)[0]) < 76 * DEG) & (depth(d) < strip * (1 - .35 * S(50 * DEG, 76 * DEG, np.abs(angles(d)[0]))))      # what goes into the plaits
    # ---------- the loose hair: from the parting behind the strip and all over, then left to hang ----------
    row = []
    for sd in (-1, 1): t = np.linspace(.08, 1.03, 14) + (.03 if sd > 0 else 0); q = A + (B - A) * t[:, None]; q[:, 0] += sd * .0012 + .0020 * value_noise(t * 7 + 3, 12); row.append(unit(q - C))
    row = np.concatenate(row); more = spread(int(102 * body), inside(3.6), 11, hi=1.84); more = more[np.array([np.linalg.norm(row - d, axis=1).min() for d in more]) > .085]; crown = unit(unit(B - C) + np.stack([np.linspace(-1, 1, 9) * .20, -.03 - .05 * (1 - np.abs(np.linspace(-1, 1, 9))), -.10 - .06 * (np.arange(9) % 3)], 1)); b_ = np.linspace(-1, 1, 14); more = np.concatenate([crown, direction(np.pi + b_ * 17 * DEG + r.normal(0, .02, 14), (np.array([30, 52, 40, 64])[np.arange(14) % 4] + r.normal(0, 3, 14)) * DEG), more]); more = more[~taken(more)]
    root = np.concatenate([row, more]); sd = np.concatenate([np.repeat([-1., 1.], 14), side(more)]); n = len(root); X, d0, _ = trace(H, root, sd, o, np.full(n, .62), 104); X = rooted(H, X, sd)
    y0 = C[1] - .036 * K; low = np.array([min(np.argmax(x[:, 1] < y0) or 103, 103) for x in X]); pe = X[np.arange(n), low]; phi = np.abs(np.arctan2(pe[:, 0], pe[:, 2] - C[2])) / DEG; sg = np.where(pe[:, 0] < 0, -1., 1.); out = 1 - np.clip(d0 / (.17 * K), 0, 1); rank = np.random.default_rng(8).random(n); full = np.where(sg > 0, phi, 360 - phi); at = np.zeros(n)
    cut = [np.quantile(phi[sg == g], q) for g, q in ((-1, .40), (1, .47))]; fore = phi < np.where(sg > 0, cut[1], cut[0])          # more of it lies over the left shoulder than over the right
    for m, a, b in ((fore & (sg > 0), .046, .134), (fore & (sg < 0), -.050, -.128), (~fore, .118, -.118)): i = np.where(m)[0]; i = i[np.argsort(phi[i] if a * b > 0 else full[i])]; at[i] = np.linspace(a, b, len(i)) * w0
    def place(k, y):
        if not fore[k]: return at[k]
        t = S(C[1] - .10 * K, C[1] - .21 * K, y); return at[k] * t + sg[k] * .078 * K * (1 - t)
    off = np.where(fore, 1, -1) * (.0075 + (.010 * out + np.where(fore, .015, .013) * rank) * body); X = hang(H, X, P.F, place, off, y0, C[1] - .135 * K); X = mix(X, gaussian_filter1d(X, 4., axis=1, mode='nearest'), S(y0, y0 - .03, X[..., 1:2]))
    tip = sh[1] - np.where(fore, front, back * (1 - .20 * (np.abs(at) / (.122 * w0)) ** 2)) * K + .026 * value_noise(phi / 9 + 7 * sg, 3) + r.normal(0, .020, n) + .03 * (1 - out); X = np.concatenate([even(x[None, :max(np.argmax(x[:, 1] < y) or 104, 14)], 140)[0] for x, y in zip(X, tip)])
    z = full / 26; hand = np.where(value_noise(z * .8 + 60, 5) > -.15, 1, -1); ph = 2.8 * value_noise(z * 1.1 + 20, 6) + r.normal(0, .70, n); R = curl * K * (1 + .28 * value_noise(z * 1.7 + 90, 7)) * r.uniform(.75, 1.25, n); lam = turn * K * (1 + .16 * value_noise(z * 1.3 + 130, 9)) * r.uniform(.86, 1.14, n); Y, N = waving(H, X, R, lam, ph, hand); Y, _, _ = H.lift(Y, .0030)
    # ---------- the way of the plaits: over the ears and round to the back, on top of that hair, and pressed into it ----------
    meet = H.on_scalp(dirn(180, high)[None])[0]; ways = []; Yu = unit(Y - C); Yr = np.linalg.norm(Y - C, axis=2); up = Y[..., 1] > C[1] - .10 * K; tree = cKDTree(Yu[up]); rad = Yr[up]
    for s in (1, -1):
        x = spline([H.on_scalp(d[None], .0050 * K)[0] for d in (dirn(s * 55, edge(55) - 5.5), dirn(s * 70, 67), dirn(s * 92, 74), dirn(s * 116, 79.5), dirn(s * 142, 85), dirn(s * 165, high - 1), dirn(s * 176.2, high + 4), dirn(s * 178.0, high + 13))], 80); u = unit(x - C); rr = H.rad(u); on = np.array([np.percentile(rad[i], 72) if len(i) > 5 else a for i, a in zip(tree.query_ball_point(u, .075), rr)])
        t = np.linspace(0, 1, 80); h = np.maximum(gaussian_filter1d(on, 4, mode='nearest') - .0062 * K, rr + .0040 * K); h = mix(rr + .0045 * K, h, S(.02, .20, t)) + wide * K * .22 * S(0, .10, t); x = C + u * h[:, None]; ways.append((x, unit(x - C)))
    for x, u in ways:
        f, k = cKDTree(u).query(Yu.reshape(-1, 3)); f, k = f.reshape(Yr.shape), k.reshape(Yr.shape); lim = np.linalg.norm(x - C, axis=1)[k] - wide * K * .38; hold = (1 - S(.55 * wide * K, 1.9 * wide * K, f * Yr)) * (Yr > lim) * up; Yr = Yr - (Yr - np.maximum(lim, H.rad(Yu.reshape(-1, 3)).reshape(Yr.shape) + .0010 * K)).clip(0) * gaussian_filter1d(hold, 1.5, axis=1)
    Y = C + Yu * Yr[..., None]
    # ---------- the loose locks ----------
    l0, f0 = P.M.nl, P.far.nl; own, fown = {}, {}
    def lock(x, width, col, m, across, out, layer, side, v, roll=0., far=True, bulge=.30):
        """a strip with its rows where the lock bends"""
        y, o_ = rows_for(H, x, m, gaussian_filter1d(out, 1.5, axis=0, mode='nearest'), low=y0); ribbon(P.M, y, width, col, across, np.full(m, roll), o_, layer, side, v, bulge)
        if far: m = m // 2; y, o_ = rows_for(H, x, m, out, low=y0); ribbon(P.far, y, tuple(w * 1.2 for w in width), col, 3, np.full(m, roll), o_, layer, side, v, bulge)
    def mine(k): own.update({l: k for l in range(len(own) + l0, P.M.nl)}); fown.update({l: k for l in range(len(fown) + f0, P.far.nl)})
    push = Y - H.lift(waving(H, X, R, lam, ph, hand)[0], .0030)[0]                       # how far the plaits pressed each lock in: the thin strands that go with it are pressed as far
    for k in np.argsort(out + .5 * rank):
        w = r.uniform(.80, 1.22) * K; ly = 1 + out[k] + .5 * rank[k]; top = int(ly > 1.60); one = lambda *a: [v[0] for v in waving(H, X[k:k + 1], *a)]
        lock(Y[k], (.0060 * w, .0150 * w, .0011 * w), r.choice([0, 1, 2], p=[.18, .17, .65] if out[k] > .45 else [.40, .30, .30]), 50 if top else 38, 3 if top else 2, N[k], ly, r.choice([-1, 1]), (0, .988), roll=r.normal(0, .08)); mine(k)
        for j in range(top + int(ly > 2.05)):       # the same wave in thinner strands, that leave it a little and come back to it
            e = r.integers(10, 44); q, v = one(R[k:k + 1] * r.uniform(1.0, 1.30), lam[k:k + 1], ph[k:k + 1] + r.uniform(.40, 1.1) * r.choice([-1, 1]), hand[k:k + 1]); q = q[e:] + push[k][e:] + r.normal(0, .0016, 3) + np.linspace(0, 1, 140 - e)[:, None] * r.normal(0, .0060, 3); lock(q, (.0022 * w, .0056 * w, .0006 * w), r.choice([2, 3]), 32, 2, v[e:], ly + 1.2, r.choice([-1, 1]), (.03, .985), roll=r.normal(0, .25), far=False, bulge=0); mine(k)
        for j in range(1 + int(top and r.random() < .15)):              # and single hairs, each for a part of the way
            e = r.integers(24, 100); m = min(e + r.integers(28, 60), 140); q, v = one(R[k:k + 1] * r.uniform(.8, 1.6), lam[k:k + 1] * r.uniform(.94, 1.06), ph[k:k + 1] + r.normal(0, .8), hand[k:k + 1]); f = np.linspace(0, 1, m - e)[:, None]; q = q[e:m] + push[k][e:m] + f ** 1.5 * r.normal(0, .012, 3) + r.normal(0, .0016, 3); q, v = rows_for(H, q, 11, v[e:m], low=y0); wire(P.M, q, r.uniform(.000028, .000042), 11, H=H, out=v, layer=9); mine(k)
    # ---------- flat on the skin under it all, and the hair of the brow, taken up into the plaits ----------
    under = dict(o, thick=np.array([[0, .0008], [.03, .0020], [.6, .0036]]), skin=.0007); lie = lambda q, a, b: np.clip(a * ((q[:, 1] * .1 + .075) / .15), b, a) * K
    q = spread(84, lambda d: inside(3.)(d) & ~taken(d), 31, hi=1.75); q[:, 0] += side(q) * .012
    for x in trace(H, unit(q), side(q), under, lie(q, .10, .018), 22)[0]: P.lock(x, (.0060 * K, .024 * K, .003 * K), r.choice([0, 1]), 10, 3, bulge=.10, layer=0, side=r.choice([-1, 1]), v=(0, .985))
    q = spread(56, lambda d: (np.abs(angles(d)[0]) < 84 * DEG) & (depth(d) > strip * .75) & (depth(d) < strip + 16), 37, hi=1.5)                 # and behind the strip, where the hair turns from one way to the other
    for x in trace(H, q, side(q), dict(o, thick=o['thick'] * [1, .72], skin=.0009), np.full(len(q), .125 * K), 22)[0]: w = r.uniform(.8, 1.25) * K; P.lock(x, (.0030 * w, .0135 * w, .0050 * w), r.choice([0, 1, 2]), 11, 2, bulge=.10, roll=r.normal(0, .06), layer=.8, side=r.choice([-1, 1]), v=(0, .985), far=False)
    fine = np.random.default_rng(77); W = (wide * K, wide * .74 * K); loops = []
    for i, (x, u) in enumerate(ways):
        s = 1 - 2 * i; n_ = unit(gaussian_filter1d(x - C, 3, axis=0, mode='nearest')); T = unit(np.gradient(x, axis=0)); a0, a1 = np.arctan2(part, .078) / DEG * s, 76.
        def into(d, e, hi, lift, lean=1.):                               # one lock's way from the brow: up and back out of the skin, over, and into the plait at its point e
            g = u[e]; m = lambda f, b, c: C + unit(mix(d, g, f) + np.array([0, .45, -1.]) * b) * 1.; back_ = .030 + .055 * S(60, 5, np.abs(angles(d[None])[0][0]) / DEG); f = lambda t, b, h: (lambda v: v * (H.rad(v[None])[0] + h * K))(unit(mix(d, g, t) + np.array([0, .30, -1.]) * b)) + C
            c = spline([f(0, 0, .0004), f(.16, back_ * .55, .0022 * lift), f(.45, back_, .0050 * lift), f(.76, back_ * .55, .0062 * lift), x[e] - n_[e] * W[0] * .10 + np.cross(T[e], n_[e]) * hi - T[e] * .004 * K], 26); v = c - C; m_ = np.linalg.norm(v, axis=1, keepdims=True); az, th = angles(v / m_); t = np.linspace(0, 1, 26); a_ = abs(float(angles(d[None])[0][0])) / DEG; low = H.hairline(az) - (.4 + (2.6 + 5.4 * S(48, 6, a_)) * S(0, .34, t) * lean) * DEG; k = th - low; k = np.where(k > 0, k, 0) * S(1., .74, t); c = C + direction(az, th - gaussian_filter1d(k, 2., mode='nearest') * S(0, .06, t)) * m_      # never out over the skin of the brow
            return tie_in(c[:-3], x[min(e + 5, 79)] + np.cross(T[e], n_[e]) * hi * .3, T[e], 8)
        rows_ = [(a, b) for a in np.linspace(a0 + 1.5, a1, 19) for b in (1.6, 5.2, 9.2, 13.0) if b < strip * (1 - .35 * S(50, 76, a))]; order = sorted(rows_, key=lambda v: -v[1])
        for a, b in order:
            a = float(np.clip(a + fine.normal(0, 1.2), a0 + .6, 77)); d = dirn(s * a, edge(a) - max(b + fine.uniform(-1., 1.) + (b < 3) * 1.2 * float(value_noise(np.array([s * a / 6 + 40]), 91)[0]), .9)); e = int(np.clip(1 + 13 * S(52, 76, a) + 8 * b / strip, 1, 20)); w = fine.uniform(.75, 1.25) * K; near = b < 3; c = into(d, e, fine.normal(0, W[0] * .16), fine.uniform(.8, 1.25), fine.uniform(.75, 1.3))
            P.lock(c, ((.0022 if near else .0060) * w, (.0088 if near else .0125) * w, .0040 * w), r.choice([2, 0, 1], p=[.6, .2, .2] if near else [.2, .4, .4]), 12, 3, layer=11 + (strip - b) * .06, side=fine.choice([-1, 1]), v=(0, .86), roll=fine.normal(0, .10), bulge=.30)
        for _ in range(70):                                     # thinner strands and single hairs over them
            a = a0 + .3 + (77 - a0) * fine.random() ** 1.5; d = dirn(s * a, edge(a) - fine.uniform(.2, strip * .95)); e = int(fine.integers(1, 16)); c = into(d, e, fine.normal(0, W[0] * .22), fine.uniform(1.05, 1.6)); w = fine.uniform(.6, 1.2) * K
            if fine.random() < .5: P.lock(c, (.0012 * w, .0044 * w, .0022 * w), fine.choice([2, 3]), 14, 2, layer=12.5, side=fine.choice([-1, 1]), v=(0, .9), roll=fine.normal(0, .2), far=False, bulge=0)
            else: wire(P.M, c, fine.uniform(.000028, .000044), 12, H=H, layer=13)
        for _ in range(64):                                     # the edge itself: short fine hairs, not one of them as long as the next
            a = fine.uniform(a0 - 1, 88); d = dirn(s * a, edge(a) + fine.normal(-.1, 1.0)); e = unit(mix(d, u[3], fine.uniform(.12, .38)) + np.array([0, .3, -1.]) * fine.uniform(.01, .05) + fine.normal(0, .012, 3)); c = spline([H.on_scalp(d[None], .0003)[0], H.on_scalp(unit(mix(d, e, .5))[None], .0018 * K)[0], H.on_scalp(e[None], .0032 * K)[0]], 10); m = int(fine.integers(6, 11)); [wire(P.M, c[:m] + fine.normal(0, .0006, 3) * np.linspace(0, 1, m)[:, None] + fine.normal(0, .0005, 3), fine.uniform(.000016, .000030), 5, H=H, layer=14) for _ in range(2)]
        y, N_, B_, W_ = braid(P.M, H, x, W, n_, pitch=2.6, rows=88, tie=.004, tuft=.004, seed=21 + i, end=False); braid(P.far, H, x, W, n_, pitch=2.6, rows=34, tie=.004, tuft=.004, seed=21 + i, end=False); loops.append(x)
        for _ in range(34):                                     # short ends that have sprung out of it
            k = int(fine.integers(4, 82)); g = N_[k] * fine.uniform(.3, 1) + B_[k] * fine.uniform(-1, 1); L = fine.uniform(.006, .022) * K; v = unit(unit(y[min(k + 3, 87)] - y[k]) * fine.uniform(.4, 1.3) + unit(g) * .8); t = np.linspace(0, 1, 7)[:, None]; wire(P.M, y[k] + unit(g) * W_[k] * .24 + v * L * t - np.array([0, 1., 0]) * L * .35 * t ** 2, fine.uniform(.000022, .000036), 6, H=H, layer=13)
    # ---------- tied behind, with a turn or two of thread, and what is left of both hangs down over the rest ----------
    p = (loops[0][-1] + loops[1][-1]) / 2; n_ = unit(p - C); T = unit(loops[0][-1] - loops[0][-6] + loops[1][-1] - loops[1][-6]); b = unit(np.cross(T, n_)); n_ = np.cross(b, T); t = np.linspace(0, 1, 60)[:, None]; q = TAU * 3.4 * t; c = p + T * (t - .7) * .0062 * K + (b * np.cos(q) * .0098 + n_ * np.sin(q) * .0062) * K; n2 = unit(b * np.cos(q) * .6 + n_ * np.sin(q)); tube(P.M, c, (n2, np.cross(unit(np.gradient(c, axis=0)), n2)), .0011 * K, .0008 * K, 5, .05, 60, 5, layer=20, kind=CORD); tube(P.M, np.array([p - T * .012 * K, p, p + T * .010 * K]), (np.repeat(n_[None], 3, 0), np.repeat(b[None], 3, 0)), .0086 * K, .0050 * K, 4, .16, 3, 9, layer=12)
    for g in (-1, 1): e = spline([p + b * g * .004 * K + n_ * .006 * K, p + (b * g * .010 + n_ * .009 + T * .008) * K, p + (b * g * .012 + n_ * .009 + T * (.024 + .006 * g)) * K], 9); tube(P.M, e, (np.repeat(n_[None], 9, 0), np.cross(unit(np.gradient(e, axis=0)), n_)), .0010 * K, .0008 * K, 5, .05, 9, 5, layer=20, kind=CORD)      # its two ends
    m = 15; a = np.linspace(-1, 1, m); Z = np.array([spline([p + (b * v * .006 + n_ * .0008) * K - T * .004 * K, p + (b * v * .009 + n_ * .0015 + T * .020) * K, p + b * v * .016 * K + n_ * .001 + np.array([0, -.055, -.004]) * K, p + b * v * .022 * K + np.array([0, -.105, .000]) * K], 40) for v in a])
    back_ = X[~fore]; bt = cKDTree(back_.reshape(-1, 3)[:, :2]); tt = back_.reshape(-1, 3)
    long = np.array([even(np.concatenate([zz, [[zz[-1][0] + (zz[-1][0] - p[0]) * .3 * f, zz[-1][1] - f * (tail * K - .10 * K) * L - .0005, zz[-1][2]] for f in np.linspace(.1, 1, 14)]])[None], 90)[0][0] for zz, L in zip(Z, r.uniform(.45, 1.15, m))])
    near = bt.query(long.reshape(-1, 3)[:, :2], k=14)[1]; zlay = np.min(tt[near][:, :, 2], 1).reshape(m, 90); w_ = S(.02 * K, .07 * K, p[1] - long[..., 1]); long[..., 2] = np.minimum(long[..., 2], mix(long[..., 2], gaussian_filter1d(zlay, 4, axis=1, mode='nearest') - .010, w_)); long = gaussian_filter1d(long, 2.5, axis=1, mode='nearest'); wv = dict(start=(.004, .090), least=.30); Rz, lz, pz = curl * K * r.uniform(.55, 1., m), turn * K * r.uniform(.8, 1.05, m), r.uniform(0, 1.6, m) + a * 1.2; Q, V = wound(H, long, Rz, lz, pz, np.ones(m), **wv); m0, m1 = P.M.nl, P.far.nl
    for k in np.argsort(np.abs(a))[::-1]:
        w = r.uniform(.8, 1.2) * K; P.lock(Q[k], (.0058 * w, .0125 * w, .0012 * w), r.choice([2, 0], p=[.75, .25]), 34, 3, out=V[k], roll=r.normal(0, .10), layer=15, side=r.choice([-1, 1]), bias=-.10, smooth=1., bulge=.30)
        for j in range(3): e, f = r.integers(2, 26), r.integers(62, 90); q, v = [i[0] for i in wound(H, long[k:k + 1], Rz[k:k + 1] * r.uniform(.8, 1.5), lz[k:k + 1], pz[k:k + 1] + r.normal(0, .6), np.ones(1), **wv)]; q = q[e:f] + np.linspace(0, 1, f - e)[:, None] * r.normal(0, .006, 3); wire(P.M, q, r.uniform(.000028, .000042), 20, H=H, out=v[e:f][np.linspace(0, f - e - 1, 20).astype(int)], layer=16)
    held = lambda g, a, b: (P.loose.update({l: g for l in range(a, P.M.nl)}), P.farloose.update({l: g for l in range(b, P.far.nl)})); P.farloose = {}; held(5, m0, m1)
    # ---------- the strands that came out at the temples ----------
    if wisp:
        for s in (1, -1):
            g = 4 if s > 0 else 1; az = s * np.array([57, 63, 68.]) + fine.normal(0, 1.2, 3); d = direction(az * DEG, H.hairline(az * DEG) - np.array([2.2, 1.6, 2.4]) * DEG); q = trace(H, d, np.full(3, float(s)), dict(o, thick=np.array([[0, .0012], [.03, .0046], [.6, .0080]]), back=.1, side_back=.05, leave=(-.030, .010)), np.array([.17, .125, .20]) * wisp * K, 60)[0]; q = q + (S(.10, .8, np.linspace(0, 1, 60))[None, :, None]) * np.array([s * .004, 0, .006]) * K; m0, m1 = P.M.nl, P.far.nl; v = dict(start=(.010, .080), least=.25); Rw, lw, pw = np.array([.0058, .0044, .0066]) * K, np.array([.066, .054, .074]) * K, fine.uniform(0, 6, 3); Q, V = wound(H, q, Rw, lw, pw, np.array([1., -1, 1]) * s, **v)
            for k in range(3): w = np.array([1.05, .7, .9])[k] * K; P.lock(Q[k], (.0012 * w, .0056 * w, .0014 * w), 3 if k == 1 else 2, 26, 3, out=V[k], roll=r.normal(0, .15), layer=16, side=r.choice([-1, 1]), bias=0, smooth=1., bulge=.25)
            for j in range(9): k = j % 3; y = wound(H, q[k:k + 1], Rw[k:k + 1] * r.uniform(.8, 1.5), lw[k:k + 1], pw[k:k + 1] + r.normal(0, .5), np.array([1., -1, 1])[k:k + 1] * s, **v)[0][0][:r.integers(38, 60)]; wire(P.M, y + np.linspace(0, 1, len(y))[:, None] * r.normal(0, .005, 3), r.uniform(.000026, .000040), 16, H=H, layer=17)
            held(g, m0, m1)
    # ---------- along the parting: tufts and single hairs rooted unevenly in it, over the starts of the locks, so it is a line of skin and not a gap ----------
    for s in (-1, 1):
        m = int(62 * body); t = (np.arange(m) + r.uniform(0, 1, m)) / m * 1.12 - .06; q = A + (B - A) * t[:, None]; q[:, 0] += s * np.abs(r.normal(.0003, .0020, m)) + .0020 * value_noise(t * 7 + 3, 12); q = unit(q - C); q = q[depth(q) > strip * .62]; m = len(q); y = trace(H, q, np.full(m, float(s)), dict(o, thick=o['thick'] * [1, 1.0], skin=.0010), np.full(m, .088 * K), 24)[0]
        for x in y: w = r.uniform(.75, 1.3) * K; e = max(int(24 * r.uniform(.5, 1.)), 9); P.lock(x[:e], (.0022 * w, .0070 * w, .0036 * w), r.choice([2, 6]), 9, 2, roll=r.normal(0, .2), layer=8, side=r.choice([-1, 1]), v=(0, .985), far=False)
        hairs(P, list(y), 40, width=.005, out=(.0002, .0024), wander=.005, rows=6)
    # ---------- the edge of the nape and before the ears ----------
    az = np.concatenate([r.uniform(76, 112, 44), -r.uniform(76, 112, 44), r.uniform(150, 210, 44)]) * DEG; az = np.where(az > np.pi, az - TAU, az); q = direction(az, H.hairline(az) - (np.abs(r.normal(0, 2.6, len(az))) - 1.0) * DEG)
    for x in trace(H, q, side(q), dict(o, thick=np.array([[0, .0003], [.02, .0020], [.6, .0060]]), skin=.0005), np.full(len(q), .034 * K), 16)[0]: w = r.uniform(.6, 1.2) * K; m = int(r.integers(6, 16)); P.lock(x[:m] + unit(x[:1] - C) * 0, (.0022 * w, .0036 * w, .0016 * w), 6, 7, 2, roll=r.normal(0, .2), layer=8, side=r.choice([-1, 1]), v=(0, .985), far=False, bulge=0)
    edge_hairs(P, o, 170, long=(.006, .024), back=.75, half=(.000018, .000034))
    # ---------- which strands move what: right front, right and left behind, left front, and the tied tail ----------
    G, rest = [], []; mid = np.median(full[~fore]); lot = np.where(fore, np.where(sg < 0, 1, 4), np.where(full >= mid, 2, 3))
    for j in range(1, 6):
        c = np.mean([resample(x[max(int(np.argmax(x[:, 1] < y0 + .02)), 0):], 6)[0] for x in X[lot == j]], 0) if j < 5 else resample(long.mean(0)[8:], 6)[0]; G.append(c); fx = resample(c, 40)[0]; rest += rests(P, fx, H.lift(fx, 0.)[1], j, .012 * K if j < 5 else .024 * K, sh[1] + np.array([.045, .010, -.030, -.070, -.110] if j in (1, 4) else [.040, .0, -.050, -.100]))
    P.loose.update({l: int(lot[k]) for l, k in own.items()}); P.farloose.update({l: int(lot[k]) for l, k in fown.items()})
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + G; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0098, .0064, .0046], tip=[.0250, .0145, .0088], grey=0, a=INK, b=CREAM, cord=[.36, .30, .21]), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 62, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .075, 62, .03], *shoulders(P, 30), *rest], nb=[0, 0, 1, 2, 1, 3, 2, 4, 4, 3, 2, 3])
