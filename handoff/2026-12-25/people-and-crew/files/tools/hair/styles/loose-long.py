"""Soren, 86: "long white hair" (cast.json), "their own hair and dress style" (the fifteen, Reference Art Brief). Nobody ties a veesatan's hair back, as a
walker's, or plaits it up, as a keeper's: it hangs loose down the back and over the shoulders, and one narrow plait at the temple says they have a share in
both. Hair thins with the years, first at the temples and the crown (docs/research/HAIR-LOOK.md): few narrow locks with room between them, skin showing
through at the parting, the ends fine and uneven, and a great many single hairs. The beard has not been cut for years: short on the cheeks, long from
the chin, gathered into soft points.
part: where the parting meets the brow, degrees to their own left; front, back: how far the ends reach, metres below the shoulder; full: how many locks (1 is
the thin hair of someone old, 2 a young head); plait: one narrow plait at the left temple; beard: how long the beard is (1: a hand's breadth at the chin; 0 for none)
wave: 0 hangs straight, as this style began; 1 is thick old hair with a coarse wave in it from the ear down (every form from straight to tight curls is likely in Keilan
hair, by the research on their faces); wave_long: from crest to crest, metres; rough: how uneven and separate the ends are, 1 as it began; high: how far
above the ear the wave begins, metres; clear: how much light goes from hair to hair (white hair is not dark inside; 0 as it began); broad: how wide each lock is (more where the scalp shows
between them); cheek: 1 for a beard that thins
out over the cheek in fine pointed tufts, 0 as it began"""
import groom
from groom import *


def lie(H, X, body, place, off, y0, y1, cling=.10, rounds=26):
    """from ear height on each lock hangs plumb until it meets shoulder, back or chest, and lies along it from there: nothing stands off the neck"""
    n, M, _ = X.shape; out = []; L = np.linalg.norm(np.diff(X, axis=1), axis=2)[:, 0]; neck = H.C[1] - .11 * H.K
    for k in range(n):
        x = X[k]; i = int(np.argmax(x[:, 1] < y0)) or M - 1; top = x[i]; m = M - i; y = top[1] - L[k] * np.arange(m); t = S(y0, y1, y); q = np.stack([top[0] * (1 - t) + place(k, y) * t, y, np.full(m, top[2])], 1); sg = -1. if off[k] < 0 else 1.
        lim = np.where(y < neck, body.at(body.b if sg < 0 else body.f, q) * sg + abs(off[k]), -9.); z = np.empty(m); z[0] = top[2] * sg
        for j in range(1, m): z[j] = max(lim[j], z[j - 1] - cling * L[k])
        q[:, 2] = z * sg; x = np.concatenate([x[:i], q]); w = x.copy(); keep = max(i - 3, 2)
        for _ in range(rounds): w[1:-1] = w[1:-1] * .5 + (w[:-2] + w[2:]) * .25; w[:keep] = x[:keep]; low = w[:, 1] < neck; v = w[low]; w[low, 2] = np.maximum(v[:, 2] * sg, body.at(body.b if sg < 0 else body.f, v) * sg + abs(off[k]) * .8) * sg
        out.append(w)
    return np.array(out)


def old_beard(P, long=1., locks=700, under=680, singles=820, seed=71, short=(.0022, .0056, .0048)):
    """a beard left to grow: hair close to the skin on the cheeks, longer down the jaw, longest from the chin, where it hangs in soft locks that gather to
    points; the moustache is parted under the nose and falls past the corners of the mouth. White hair shows every strip that is too wide or too solid, so
    the short ones are the picture's tufts of separate hairs, and the long ones leave the skin narrow and widen on the way"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); X, N, I, J, A = (P.face[k] for k in ('P', 'N', 'I', 'jaw', 'at')); g = beard_area(A); t = X[I]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; near = np.where(A[:, 1] < 1.49)[0]; near = near[A[near, 2] > -.03]; tree = cKDTree(X[near]); chin = J[np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; P.jaw = chin; P.farloose = getattr(P, 'farloose', {})
    lip = lambda a: (a[..., 1] > 1.4475) & (np.abs(a[..., 0]) < .034) & (a[..., 2] > .03)
    def roots(m, least=0., even=True, more=0., burn=0.):
        p = area * (g * (g > least))[I].mean(1) * (1 + more * lip(A[I].mean(1)) + burn * S(1.45, 1.47, A[I].mean(1)[:, 1])); i = r.choice(len(I), m * (14 if even else 1), p=p / p.sum()); w = r.dirichlet([1, 1, 1], len(i)); q, at, n, j = ((w[:, :, None] * v[I[i]]).sum(1) for v in (X, A, N, J)); d = beard_area(at).clip(.05, 1); out = np.arange(len(q))
        if even:
            out = [0]; d_ = d * (1 + burn * S(1.45, 1.47, at[:, 1])); far = np.linalg.norm(q - q[0], axis=1) * d_ ** .5
            for _ in range(m - 1): k = int(np.argmax(far)); out.append(k); far = np.minimum(far, np.linalg.norm(q - q[k], axis=1) * d_ ** .5)
        return list(zip(q[out], at[out], unit(n[out]), j[out], d[out]))
    def length(a):                                             # how long the hair is where it grows (metres): cheek, jaw, chin, under the chin, lip
        x, y = abs(a[0]), a[1]; mid = np.exp(-(x / .030) ** 2)
        return K * long * (.0135 + .42 * min(x, .030) if lip(a) else float(np.interp(y, [1.375, 1.395, 1.412, 1.432, 1.452, 1.475, 1.50], [.026, .040 + .012 * mid, .046 + .022 * mid, .036 + .022 * mid, .022, .017, .013])))
    def way(q, a, nn, L, m, off, lift=1.):
        x, y, _ = a; sg = np.sign(x) or 1.; up = lip(a); chinny = np.exp(-(x / .028) ** 2) * (y < 1.438); v = np.array([sg * (.45 + 14 * abs(x)), -1., .12]) if up else np.array([-x * 2., -1., .22 + .50 * chinny + .25 * (y < 1.41)]); v = unit(v); v = unit(v - nn * (v @ nn) * .85 + nn * (.10 if up else .22) * lift * r.uniform(.5, 1.4) + r.normal(0, .10, 3)); c = [q - nn * .0006]
        down = unit(np.array([sg * .10 if up else -x * 3.2, -1., .04 if up else .10 + .10 * chinny]))
        for i in range(1, m): v = unit(mix(v, down, (2.2 if up else 1.3) / m)); e = c[-1] + v * L / (m - 1); k = near[tree.query(e)[1]]; h = (e - X[k]) @ N[k]; c.append(e + N[k] * max(0, off * min(1, 3 * i / m) - h) if h < .02 else e)
        return np.array(c)
    def carry(l0, f0, j): k = (1, float(np.clip((j @ chin) / (chin @ chin), 0, 1.1))); P.loose.update({l: k for l in range(l0, P.M.nl)}); P.farloose.update({l: k for l in range(f0, P.far.nl)})
    def wave(c, a, L, amp, lam, own): s = np.linspace(0, 1, len(c))[:, None]; T = unit(np.gradient(c, axis=0)); e = unit(np.array([a[0] * 6, .1, 1.])); e = unit(e - T * (T @ e)[:, None]); B = np.cross(T, e); ph = (2.4 * value_noise(np.array([a[0] * 90 + 50, a[1] * 70]), seed + 3)).sum() + own * r.uniform(-1, 1) + TAU * s * L / (lam * K); return c + (B * np.sin(ph) + e * np.cos(ph) * .5) * amp * K * S(.12, .75, s), e
    for q, a, nn, j, d in roots(under, .20, burn=1.6): L = min(length(a) * .8, .022 * K); c = way(q, a, nn, L, 5, .0006, .5); w = K * r.uniform(.8, 1.2); l0, f0 = P.M.nl, P.far.nl; P.lock(c, tuple(a * w for a in short), 6, 4, 2, layer=1, side=r.choice([-1, 1]), v=(.03, .88), roll=r.normal(0, .25), far=True, out=np.broadcast_to(nn, c.shape), smooth=0, mass=.92); carry(l0, f0, j)
    ways = []
    for q, a, nn, j, d in roots(locks, .05, more=.8): L = length(a) * r.uniform(.72, 1.18) * d ** .2; ways.append([q, a, nn, j, L, way(q, a, nn, L, 13, (.0014 + .0022 * r.random()) * (1 - .55 * float(S(1.44, 1.465, a[1])) * (not lip(a))), 1 - .5 * float(S(1.44, 1.465, a[1])))])
    ends = np.array([w[5][-1] for w in ways]); heavy = np.array([w[4] > .028 * K for w in ways]); c_ = np.where(heavy)[0]; hub = [c_[0]]
    for _ in range(min(34, len(c_) - 1)): hub.append(c_[int(np.argmax(np.linalg.norm(ends[c_][:, None] - ends[hub][None], axis=2).min(1)))])       # the points it gathers to
    for (q, a, nn, j, L, c), big in zip(ways, heavy):
        s = np.linspace(0, 1, len(c))[:, None]
        if big: i = hub[int(np.argmin(np.linalg.norm(ends[hub] - c[-1], axis=1)))]; v = ends[i] - c[-1]; c = c + v * min(1, .015 * K / (np.linalg.norm(v) + 1e-6)) * r.uniform(.25, .9) * s ** 1.6
        c, e = wave(c, a, L, .0021 if big else .0008, .036 if big else .018, .9); w = K * r.uniform(.7, 1.35); l0, f0 = P.M.nl, P.far.nl; o = unit(nn * .55 + e * .45)
        if big: P.lock(c, (.0012 * w, .0062 * w, .0022 * w), r.choice([2, 3], p=[.6, .4]), 8, 2, layer=3 + L / K * 20, side=r.choice([-1, 1]), v=(r.uniform(.05, .35), .985), roll=r.normal(0, .5), far=r.random() < .70, out=o, smooth=0, mass=.75, bias=0)
        else: P.lock(c, (.0014 * w, .0050 * w, .0036 * w), 6, 5, 2, layer=4 + L / K * 20, side=r.choice([-1, 1]), v=(.03, .97), roll=r.normal(0, .5), far=r.random() < .55, out=np.broadcast_to(nn, c.shape), smooth=0, mass=.90, bias=0)
        carry(l0, f0, j)
    tips = cKDTree(np.array([w[0] for w in ways])); t = np.linspace(0, 1, 13)[:, None]
    for q, a, nn, j, d in roots(singles, 0., even=False, more=1.1):
        L = length(a) * r.uniform(.6, 1.22) * d ** .3; c = way(q, a, nn, L, 13, .0012 + .0030 * r.random(), 1.3); far, k = tips.query(q); y = ways[k][5] - ways[k][0] + q; c = c + (y - c + (ways[k][0] - q) * .6) * (r.uniform(.1, .8) * t ** 1.3 * (far < .009)); c, e = wave(c, a, L, .0009 + .0016 * r.random() * (L > .02), .026, 2.); m = 4 if L < .018 * K else 6; l0, f0 = P.M.nl, P.far.nl; wire(P.M, c, r.uniform(.000028, .000046), m, H=H, layer=9, out=np.broadcast_to(unit(nn + e * .5).mean(0), (m, 3))); carry(l0, f0, j)


def cover(P, o, side, laid, n, inside, seed=151, reach=.034):
    """thin hair flat on the skin where the locks have left the scalp bare: each lies across the widest gap there is, the way hair is combed there.
    laid: (paths, half widths) of what is on the head already"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); k = np.arange(5200) + .5; th = np.arccos(1 - 1.62 * k / 5200); d = direction(np.pi * (1 + 5 ** .5) * k, th); d = d[inside(d)]; p = H.on_scalp(d); far = np.full(len(d), 9.)
    for x, w in laid: v = x - H.C; u = np.linalg.norm(v, axis=1); on = np.abs(u - H.rad(v / u[:, None])) < .016 * K; far = np.minimum(far, cKDTree(H.on_scalp(v[on] / u[on][:, None])).query(p)[0] - w) if on.sum() > 1 else far
    flat = dict(o, thick=np.array([[0, .0007], [.03, .0014], [.6, .0022]]), skin=.0005); out = []
    for _ in range(n):
        i = int(np.argmax(far)); q = d[i:i + 1]; sd = side(q); back = r.uniform(.30, .62) * reach * K
        for _ in range(4): f, m = comb(H, H.on_scalp(q), sd, o); z = unit(H.on_scalp(q) - f * back / 4 - H.C); q = z if inside(z)[0] and side(z)[0] == sd[0] else q
        x = trace(H, q, sd, flat, np.array([reach * K * r.uniform(1.5, 2.4)]), 20)[0][0]; out.append(x); far = np.minimum(far, cKDTree(H.on_scalp(unit(x - H.C))).query(p)[0] - .0030 * K)
    return out


def coarse(H, X, y, deep, lam, turn, seed=23):
    """a coarse wave from height y down. A lock bends much as the one beside it does, but keeps a length and a depth of its own and drifts in and out of step,
    so no crest runs right round the head as if it had been pressed in. Returns the locks, and how far each point leans to its side (-1 to 1)"""
    n, m, _ = X.shape; r = np.random.default_rng(seed); L = np.concatenate([np.zeros((n, 1)), np.cumsum(np.linalg.norm(np.diff(X, axis=1), axis=2), 1)], 1); i = np.array([int(np.argmax(x[:, 1] < y)) or m - 1 for x in X]); s = L - L[np.arange(n), i][:, None]
    la = lam * r.uniform(.80, 1.28, n)[:, None]; ph = TAU * s / la + (2.2 * value_noise(turn / 24 + 9, seed) + r.uniform(-.85, .85, n))[:, None] + .9 * np.array([value_noise(q / (lam * 2.3) + k * 7.3, seed + 1) for k, q in enumerate(s)])
    a = deep * S(-.035, .045, s) * r.uniform(.62, 1.10, n)[:, None] * (1 + .25 * np.array([value_noise(q / (lam * 1.7) + k * 5.1 + 90, seed + 2) for k, q in enumerate(s)])); t, nn, b = frames(H, X, .85)
    return X + b * (np.sin(ph) * a)[..., None] + nn * ((np.cos(ph) * .55 + .45) * a)[..., None], np.cos(ph) * S(-.035, .045, s)


def eased(X, most=.24):
    """hair bends round a shoulder, it doesn't break over it: where a lock turns more sharply than `most` (radians from point to point) it is drawn smooth"""
    d = np.diff(X, axis=1); d = d / np.linalg.norm(d, axis=2, keepdims=True); b = np.arccos(np.clip((d[:, 1:] * d[:, :-1]).sum(2), -1, 1)); b = np.concatenate([b[:, :1] * 0, b, b[:, :1] * 0], 1); w = np.clip(gaussian_filter1d(S(most, most * 1.8, b), 2.2, axis=1, mode='nearest') * 3.2, 0, 1)[..., None]
    return X * (1 - w) + gaussian_filter1d(X, 3., axis=1, mode='nearest') * w


def by_turn(x, r, *more):
    """r points along a curve, close together where it bends and far apart where it runs straight; more: directions or values known along it, taken with it"""
    d = np.diff(x, axis=0); L = np.linalg.norm(d, axis=1); d = d / L[:, None]; b = np.arccos(np.clip((d[1:] * d[:-1]).sum(1), -1, 1)); b = gaussian_filter1d(np.r_[b[0], b, b[-1]], 1.2, mode='nearest'); w = L / L.sum() + 1.6 * (b[1:] + b[:-1]) / max((b[1:] + b[:-1]).sum(), 1e-6); w = np.r_[0, np.cumsum(w)]; k = np.interp(np.linspace(0, w[-1], r), w, np.arange(len(x))); f = lambda a: np.stack([np.interp(k, np.arange(len(x)), a[:, c]) for c in range(a.shape[1])], 1) if a.ndim == 2 else np.interp(k, np.arange(len(x)), a)
    return [f(np.asarray(a, float)) for a in (x, *more)]


def ribbon(M, x, width, col, across, roll, out, layer, side, v, bulge=.28):
    """groom's strip for a lock that lies flat above and waves below: as many rows as x has points, where x has them"""
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; t = s / s[-1]; T = unit(np.gradient(x, s, axis=0)); N0 = unit(out - T * dot(out, T)); B0 = np.cross(T, N0); a = roll[:, None]; N, B = N0 * np.cos(a) + B0 * np.sin(a), B0 * np.cos(a) - N0 * np.sin(a)
    w = np.interp(t, [0, .04, .30, .70, 1], [width[0], mix(width[0], width[1], .35), width[1], mix(width[1], width[2], .35), width[2]])[:, None, None]; u = np.linspace(-1, 1, across)[None, :, None]; r = len(x)
    P = x[:, None] + B[:, None] * (u * w * .5) + N[:, None] * ((1 - u ** 2) * bulge * w * .5 - bulge * .25 * w); U = (col + .02 + .96 * (u[0, :, 0] * side * .5 + .5)) / COLS
    M.add(P, np.broadcast_to(T[:, None], P.shape), unit(N[:, None] + B[:, None] * (u * bulge * 1.7)), np.broadcast_to(U, P.shape[:2]), np.broadcast_to((v[0] + (v[1] - v[0]) * t)[:, None], P.shape[:2]), t[:, None], grid(r, across), layer=layer)


def grow(P, look={}, part=7, front=.115, back=.215, full=1., plait=True, beard=1., face=92, wave=0., wave_long=.092, rough=1., high=.010, clear=.0, cheek=0., broad=1., **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; O = P.O * FLIP; sh = O[3][1]; many = lambda n: int(round(n * full)); pa = np.array([part * DEG])
    A = H.on_scalp(direction(pa, H.hairline(pa) + .5 * DEG))[0]; B = H.on_scalp(direction(np.array([176 * DEG]), np.array([16 * DEG])))[0]; body = 1 + .45 * (full - 1)
    o = dict(part=(A, B), thick=np.array([[0, .0008], [.02, .0026], [.05, .0050], [.09, .0076], [.14, .0098], [.6, .0100]]) * [1, body], front=(.05, .85), back=.95, side_back=.10, down=.85); P.groom = o; side = part_side(H, o)
    inside = lambda m: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - m * DEG)
    # ---------- the locks: two rows laid away from the parting, the rest spread over the scalp ----------
    row = []
    for s in (-1, 1): t = np.linspace(.0, 1.03, many(20)) + r.normal(0, .010, many(20)); q = A + (B - A) * t[:, None]; q[:, 0] += s * r.uniform(.0004, .0026, many(20)); row.append(unit(q - C))
    n1 = len(row[0]); row = np.concatenate(row); more = np.concatenate([spread(many(96), inside(3.5), 111, hi=1.84), spread(many(18), lambda d: (np.abs(angles(d)[0]) > 100 * DEG) & (angles(d)[1] < 52 * DEG), 112, hi=.5)]); more = more[np.array([np.linalg.norm(row - d, axis=1).min() for d in more]) > .08]; root = np.concatenate([row, more]); sd = np.concatenate([np.repeat([-1., 1.], n1), side(more)]); n = len(root); M = 96
    X, d0, _ = trace(H, root, sd, o, np.full(n, .54 * K), M); y0 = C[1] - .036 * K; low = np.array([min(np.argmax(x[:, 1] < y0) or M - 1, M - 1) for x in X]); pe = X[np.arange(n), low]; az = np.arctan2(pe[:, 0], pe[:, 2] - C[2]) / DEG; phi, sg = np.abs(az), np.where(az < 0, -1., 1.); fore = phi < face
    up = 1 - np.clip(d0 / (.17 * K), 0, 1); at = np.zeros(n); turn = np.where(sg > 0, phi, 360 - phi)                      # up: 1 for hair from the parting, which lies on top
    for m, a, b in ((fore & (sg > 0), .064, .118), (fore & (sg < 0), -.064, -.118), (~fore, .104, -.104)): i = np.where(m)[0]; i = i[np.argsort(phi[i] if a * b > 0 else turn[i])]; at[i] = np.linspace(a, b, len(i)) * K
    def place(k, y):
        if not fore[k]: return at[k]
        t = S(sh + .11, sh + .02, y); return at[k] * t + sg[k] * (.074 * K + .22 * (abs(at[k]) - .064 * K)) * (1 - t)
    rank = np.random.default_rng(8).random(n); off = np.where(fore, 1, -1) * (.0040 + .0050 * up + .009 * rank); X = lie(H, X, P.F, place, off, y0, sh + .06)
    tip = np.where(fore, sh - front, sh - back) + .030 * rough * value_noise(turn / 11 + 5, 3) + .022 * rough ** 2 * (rank - .5) + .03 * (1 - up); X = np.concatenate([even(x[:max(int(np.argmax(x[:, 1] < y)) or M, 14)][None], 60)[0] for x, y in zip(X, tip)])
    X, ph, amp, _ = waves(H, X, y0 + .040, amp=((0, .0008), (.06, .0028), (.13, .0056), (.30, .0074)), lam=.128, seed=15); lean = 0.
    if wave: X, lean = coarse(H, X, y0 + high, .0070 * wave * K, wave_long * K, turn)
    X, _, _ = H.lift(X, .0028); X = eased(X) if wave else X; T, N, B_ = frames(H, X, .85); roll = .34 * np.cos(ph) * np.clip(amp / .010, 0, 1) * sg[:, None] + .30 * wave * lean
    # which of the five hanging strands of the simulation carries each lock: right front, right, middle and left behind, left front
    cut = np.quantile(turn[~fore], [1 / 3, 2 / 3]); lot = np.where(fore, np.where(sg < 0, 2, 6), np.where(turn < cut[0], 5, np.where(turn < cut[1], 4, 3))); G = []
    for g in range(2, 7): G.append(np.mean([resample(x[max(int(np.argmax(x[:, 1] < y0 + .03)), 0):], 6)[0] for x in X[lot == g]], 0))
    far = P.farloose = getattr(P, 'farloose', {})
    def held(g, l0, f0): P.loose.update({l: int(g) for l in range(l0, P.M.nl)}); far.update({l: int(g) for l in range(f0, P.far.nl)})
    wide = r.uniform(.62, 1.25, n) * broad * K * (1 + .25 * (body - 1)) * np.where(np.arange(n) < 2 * n1, .92, 1.08)
    rows = 38 if wave else 26
    def lock(x, width, col, m, across, roll, out, layer, side, v, far=True):
        if not wave: P.lock(x, width, col, m, across, roll=roll, out=out, layer=layer, side=side, v=v, far=far); return
        ribbon(P.M, *(lambda y, q, o: (y, width, col, across, q, o))(*by_turn(x, m, np.broadcast_to(roll, len(x)), gaussian_filter1d(out, 1.5, axis=0, mode='nearest'))), layer, side, v)
        if far: ribbon(P.far, *(lambda y, q, o: (y, tuple(w * 1.2 for w in width), col, 3, q, o))(*by_turn(x, max(m // 2, 4), np.broadcast_to(roll, len(x)), out)), layer, side, v)
    for k in np.argsort(up + .5 * rank):
        l0, f0 = P.M.nl, P.far.nl; w = wide[k]; lock(X[k], ((.0026 if k < 2 * n1 else .0040) * w, .0112 * w, .0026 * w), r.choice([0, 1, 2], p=[.18, .17, .65]), rows, 3 if k < 2 * n1 else 2, roll=roll[k] + r.normal(0, .09), out=N[k], layer=2 + up[k] + .5 * rank[k], side=r.choice([-1, 1]), v=(0, .988))
        if r.random() < (.70 if wave else .85): j = r.integers(0, 30); m = 60 - j; u = np.linspace(0, 1, m)[:, None]; q = X[k][j:] + N[k][j:] * (.0012 + .0026 * r.random()) * S(0, .15, u) + B_[k][j:] * (r.normal(0, .0050) * S(0, .3, u) + r.normal(0, .011) * u ** 1.4) * K; lock(q, (.0012 * K, .0066 * K, .0020 * K), r.choice([2, 3]), 21 if wave else 16, 2, roll=roll[k][j:], out=N[k][j:], layer=5, side=r.choice([-1, 1]), v=(.02, .988), far=False)      # a thin wisp that leaves it on the way down
        for _ in range(int(r.random() < .75) if wave else 1 + (r.random() < .5)):                 # and single hairs that went their own way
            j, e = r.integers(0, 20), r.integers(46, 61); u = np.linspace(0, 1, e - j)[:, None]; q = X[k][j:e] + N[k][j:e] * (.0012 + .0060 * r.random() * np.sin(np.pi * u * r.uniform(.5, 1.1))) + B_[k][j:e] * (r.normal(0, .0060) + r.normal(0, .012) * u + .0035 * np.sin(u * r.uniform(5, 13) + r.uniform(0, 6))) * K; m = 16 if wave else 12; wire(P.M, q, r.uniform(.000028, .000042), m, H=H, out=unit(N[k][j:e][np.linspace(0, e - j - 1, m).astype(int)]), layer=9)
        held(lot[k], l0, f0)
    # ---------- what lies on the scalp: combed flat, narrow and gappy, so the skin shows through as fine lines and not as patches ----------
    U = cover(P, o, side, [(x, w * .0046) for x, w in zip(X, wide)], many(230), inside(.8))
    for x in U: w = r.uniform(.7, 1.3) * K; P.lock(x, (.0022 * w, .0078 * w, .0040 * w), r.choice([2, 3], p=[.62, .38]), 8, 2, bulge=.10, roll=r.normal(0, .05), layer=0, side=r.choice([-1, 1]), v=(0, .985))
    soft_line(P, o, lambda q: trace(H, q, side(q), dict(o, thick=o['thick'] * [1, .7], skin=.0006), np.full(len(q), .10 * K), 24)[0], n=165, span=128, inside=(-.9, 3.2)); edge_hairs(P, o, 320, long=(.006, .026), back=.45); hairs(P, U, 150, width=.004, out=(.0002, .0022), wander=.004, rows=7)
    for s in (-1, 1):                                          # along the parting: tufts and single hairs rooted unevenly in it, over the starts of the locks, so it has no edge
        m = many(64); t = (np.arange(m) + r.uniform(0, 1, m)) / m * 1.04 - .01; q = A + (B - A) * t[:, None]; q[:, 0] += s * np.abs(r.normal(.0002, .0022, m)); q = unit(q - C); Y = trace(H, q, np.full(m, float(s)), dict(o, thick=o['thick'] * [1, 1.1], skin=.0010), np.full(m, .075 * K), 24)[0]
        for x in Y: w = r.uniform(.75, 1.3) * K; e = max(int(24 * r.uniform(.45, 1.)), 8); P.lock(x[:e], (.0024 * w, .0064 * w, .0036 * w), 6, 9, 2, roll=r.normal(0, .2), layer=8, side=r.choice([-1, 1]), v=(0, .985), far=False)
        hairs(P, list(Y), 60, width=.005, out=(.0002, .0020), wander=.005, rows=6)
    stray(P, list(X), 30, out=(.002, .008), wander=.010)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still, still + [0, .001, 0]] + G
    if plait:                                                   # from the temple, before the ear, over the collarbone
        z = 63; p0 = H.on_scalp(direction(np.array([z * DEG]), H.hairline(np.array([z * DEG])) - 9 * DEG), -.004)[0]; x = spline([p0, p0 + [.007 * K, -.012 * K, .001 * K], p0 + [.013 * K, -.040 * K, -.002 * K], [.080 * K, C[1] - .070 * K, C[2] + .030 * K], [.083 * K, C[1] - .130 * K, C[2] + .036 * K], [.090 * K, sh + .035, C[2] + .050], [.092 * K, sh - .050, C[2] + .080], [.088 * K, sh - front - .045, C[2] + .080]], 60); x, n_ = lay(P, x, .0062 * K, .06); out = unit(n_ * [1, .2, 1] + np.array([.35, 0, .6])); W = (.0128 * K, .0088 * K); l0, f0 = P.M.nl, P.far.nl
        braid(P.M, H, x, W, out, pitch=2.6, rows=84, tie=.014, tuft=.040, seed=9); braid(P.far, H, x, W, out, pitch=2.6, rows=24, tie=.014, tuft=.036, seed=9); held(6, l0, f0)
    beard and old_beard(P, beard, **(dict(singles=560) if wave else {}), **(dict(under=900, short=(.0018, .0046, .0024)) if cheek else {}))      # (a head of hair has room for 65536 points)
    hd = lambda q: (np.array(q) * FLIP).round(3).tolist(); under = []
    for g in range(2, 7): f = resample(P.G[g], 40)[0]; _, nn, h = H.lift(f, 0.); low = f[:, 1] < sh + .05; under += [w for y in np.linspace(min(sh + .035, f[:, 1].max()), f[-1, 1] + .01, 4) for w in rests(P, f, nn, g, float(np.clip(h[np.argmin(np.abs(f[:, 1] - y))], .003, .03)), [y])] if low.any() else []
    see = groom.openness; least = .30 * clear; lift = lambda v: least + (1 - least) * v if clear else v
    def through(M, H, **k): v = see(M, H, **k); return (lift(v[0]), v[1]) if isinstance(v, tuple) else lift(v)
    groom.openness = through
    try: write(P, P.out, {**SNOW, **dict(cord=OCHRE, a=INK, b=CREAM), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 124, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .075, 124, .03], *under], nb=[0, 0, 1, 1, 2, 3, 2, 4, 3, 5, 4, 6, 5, 6])
    finally: groom.openness = see
