"""Thick hair in loose, broad waves, cut to no one's measure: it parts a little off the middle, goes out and back over the temples and the tops of the ears, and ends
unevenly in the nape (Mateo; Jessie's picture sheets, 25 Dec 2026). A man's hair of his time, washed in the sea and dried in the wind: close to the head at the sides,
rough, dull, broken at the ends, no two locks of one length.
How such hair is built up here: a lock is a few hundred hairs that dried together, one and a half to three centimetres broad, and swings from side to side the way a
river does, one whole wave in five to eight centimetres, wider toward the end, where it turns round. Each is a broad strip bent across like the back of a rope, with
strands on it that part a little toward the end, thin ones that have left it and single hairs (its pictures: ../locks.py). It leaves the skin as a narrow bundle and ends
in a point. Where two cross, one is lifted over the other. The locks lie in four depths over short hair that lies along the skin, so no scalp shows between them. Those
one sees first, at the brow, the temples and beside the cheekbones, are laid by hand (BROW, TEMPLE, CHEEK); all others grow where they grow and fall by their weight.
Where hair begins at the face there is no line: single hairs, longer and longer, that go up into the waves.
No lock swings far from its place nor all at once when the head turns ("give" in ../groom.py): thick hair is heavy and hangs together.
Fits anyone. tall: how far it stands off the head; long: how long it is; loose: how wide its waves swing; full: how many locks; part: where it parts, metres to the
person's own left; front: the locks laid by hand, in degrees from the person's own hairline (see BROW), so they suit any brow; cap: the same hair under a soft cap, saved
as <name>-cap: (height of the cap's edge over the middle of the head, metres on a head of common size; how much it rises toward the face, and toward the person's own left;
how far hair may stand off the skin inside it): pressed flat above that edge, its waves coming out under it"""
from scipy.interpolate import CubicSpline
from scipy.ndimage import maximum_filter
from groom import *
import ringlets as R_, locks as W_

# the locks at the front, laid by hand: (degrees to the person's own left, degrees below the hairline there (less than 0: behind it), millimetres off the skin) from the root to the tip,
# then how broad the lock is (metres), how far its way swings (radians) and how long one wave is (metres)
BROW = (
    ([(2, -4, 1), (-3, -7, 11), (-13, -5, 13), (-22, 3, 13), (-26, 13, 8), (-25, 21, 5), (-29, 27, 6)], .020, .50, .056),
    ([(1, -6, 1), (-6, -9, 11), (-18, -6, 13), (-27, 3, 12), (-32, 11, 8), (-34, 17, 6), (-31, 22, 7)], .015, .50, .050),
    ([(4, -8, 1), (-4, -14, 12), (-19, -10, 14), (-33, -2, 13), (-45, 5, 9), (-54, 11, 8), (-57, 15, 8)], .020, .60, .060),
    ([(3, -14, 1), (-8, -21, 12), (-26, -16, 14), (-42, -8, 11), (-56, -1, 10), (-66, 5, 9), (-71, 10, 7)], .021, .65, .062),
    ([(5, -17, 1), (-18, -23, 12), (-44, -27, 11), (-60, -30, 12), (-69, -31, 12), (-75, -30, 11), (-79, -23, 10), (-78, -12, 7)], .021, .70, .064),
    ([(6, -24, 1), (-25, -28, 12), (-58, -42, 11), (-72, -49, 12), (-80, -44, 12), (-85, -32, 12), (-88, -18, 10), (-86, -9, 7)], .021, .70, .066),
    ([(8, -4, 1), (13, -8, 11), (22, -6, 13), (32, 0, 13), (40, 8, 10), (46, 16, 7), (50, 23, 6)], .018, .45, .062),
    ([(6, -9, 1), (15, -14, 12), (28, -10, 14), (42, -3, 10), (53, 3, 9), (60, 10, 7), (64, 14, 7)], .020, .60, .060),
    ([(8, -15, 1), (18, -21, 12), (34, -16, 14), (48, -9, 11), (62, -2, 10), (70, 5, 9), (75, 9, 7)], .021, .65, .062),
    ([(7, -17, 1), (22, -23, 11), (46, -28, 10), (61, -31, 10), (70, -31, 11), (76, -30, 11), (80, -22, 10), (79, -12, 7)], .021, .70, .064),
    ([(9, -24, 1), (29, -28, 11), (60, -43, 9), (74, -49, 10), (81, -44, 11), (86, -32, 12), (88, -18, 10), (86, -9, 7)], .021, .70, .066))
TEMPLE = (                                                                          # on both sides: from the temple back, and forward again in front of the ear
    ([(33, -9, 2), (45, -9, 10), (57, -5, 10), (67, 0, 10), (73, 4, 8), (75, 8, 8), (73, 12, 7)], .018, .45, .056),
    ([(29, -17, 2), (43, -19, 10), (59, -15, 11), (73, -12, 10), (83, -7, 10), (87, 0, 7), (85, 4, 8)], .020, .50, .058),
    ([(52, -3, 1), (61, -2, 8), (69, 0, 7), (74, 3, 8), (74, 8, 6), (71, 11, 5)], .012, .40, .046),
    ([(80, -62, 3), (88, -47, 10), (94, -28, 11), (98, -12, 10), (100, -4, 9), (97, 3, 8)], .017, .60, .056),                                         # over the ear, and behind it to the neck
    ([(99, -42, 3), (107, -30, 10), (115, -30, 12), (120, -28, 12), (124, -19, 10), (126, -9, 9), (124, 5, 9)], .018, .62, .058),
    ([(110, -54, 3), (118, -56, 10), (125, -50, 13), (130, -39, 13), (134, -28, 11), (136, -15, 10), (134, -4, 9)], .019, .62, .058))
CHEEK = (                                                                           # one loose lock on each side that falls in its waves beside the cheekbone
    ([(-42, -10, 2), (-54, -6, 9), (-62, 2, 10), (-67, 10, 9), (-69, 18, 8), (-68, 26, 8), (-71, 33, 9)], .0135, .62, .050),
    ([(39, -12, 2), (51, -9, 9), (60, -2, 10), (65, 7, 9), (67, 14, 8), (65, 20, 7), (68, 26, 8)], .0125, .62, .047))
FRONT = BROW + CHEEK + TEMPLE + tuple(([(-a - 2, d + 1, h) for a, d, h in p], w, A * 1.15, l * .94) for p, w, A, l in TEMPLE)


def field(seed, scale, n=9):
    """a slow random value over the head, about -1 to 1: scale, how far apart (on a head of radius 1) it changes"""
    r = np.random.default_rng(seed); k = unit(r.normal(0, 1, (n, 3))) * r.uniform(.7, 1.4, (n, 1)) * 2 / scale; p = r.uniform(0, TAU, n); return lambda q: np.sin(q @ k.T + p).sum(-1) / np.sqrt(n / 2) * .7


def head(P, look, tall, long, loose, full, part, front, cap, seed):
    H, K, C, r = P.H, P.K, P.C, np.random.default_rng(seed); az_, th_ = lambda q: np.abs(angles(q)[0]) / DEG, lambda q: angles(q)[1] / DEG
    A, B = H.on_scalp(direction(np.array([part / .075, np.pi * .985]), np.array([47., 24.]) * DEG)); P.groom = dict(part=(A, B), thick=np.array([[0, .0006], [.010, .0024], [.03, .0036], [.6, .0040]]), front=(.10, .9), back=0., side_back=.08, down=.22, leave=(-.2, -.15))
    t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear)      # the true skull at the back
    near = S(140, 122, a0) * S(66, 84, a0) * S(60, 74, t0)[:, None]; near = np.maximum(near, S(118, 140, a0))       # the bend is only there where the ears are: over the temples and the sides hair lies on the skull itself
    shell = np.pad(np.maximum(H.bare, mix(H.full, gaussian_filter(maximum_filter(H.full, (7, 7), mode=('nearest', 'wrap')), (2., 2.), mode=('nearest', 'wrap')), near)), ((0, 0), (2, 2)), 'wrap')
    def skin(w):
        """how far out the skin lies in a direction, the ears a smooth rise of it: hair goes over an ear in one bend"""
        a, th = angles(w); return map_coordinates(shell, [np.clip(th / np.pi * H.NT - .5, 0, H.NT - 1), (a / TAU + .5) * H.NA - .5 + 2], order=1, mode='nearest')
    n1, n2, n3, n4, n5, n6, n7 = (field(seed + s, k) for s, k in ((1, .60), (2, .25), (3, .60), (4, .40), (5, .30), (6, .12), (7, .30)))
    inn = lambda q: (H.hairline(angles(q)[0]) - angles(q)[1]) / DEG + 1.5 * n5(q) + 1.2 * n6(q)          # how far behind the line, degrees; the line itself wanders
    an_ear = lambda q, k=1.: (np.hypot((az_(q) - 101) / (11 * k), (th_(q) - 97) / (15 * k)) < 1) | (az_(q) > 91) & (az_(q) < 124) & (th_(q) > 95) & (th_(q) < 122)      # and the bare skin behind it
    on_ear = lambda q: (az_(q) > 89) & (az_(q) < 113) & (th_(q) > 88 + .25 * (az_(q) - 89)) & (th_(q) < 118)      # where no lock lies: the lower half of the ear
    over = lambda p: (lambda v: v[..., 1] - (cap[0] * K + cap[1] * v[..., 2] + cap[2] * v[..., 0]))(p - C)          # how far above the cap's edge
    seam = lambda z: part * K * np.clip((z - C[2]) / (.09 * K) + .2, 0, 1)                                  # the parting: how far to the left, by depth; it runs into the crown

    def way(p, turn):
        """which way hair lies: away from the parting over the top, back and down along the sides, down the back; and out from the head"""
        n = unit(p - C); a, th = angles(n); th = th / DEG; x = p[:, 0] - C[0] - seam(p[:, 2]); lat = np.tanh(x / (.0010 + .034 * S(.005, -.035, p[:, 2] - C[2]))); fr = S(.02, .55, n[:, 2]) * S(100, 66, th); brow = S(62, 28, np.abs(a) / DEG) * S(36, 48, th) * S(92, 74, th)
        v = np.stack([lat * (1 - S(45, 88, th) * .85), -(.12 + 1.0 * S(25, 78, th) * (1 - .55 * brow)), -((.62 * (1 - fr) + .34 * fr) * S(-.95, -.30, n[:, 2]) + .16 * S(60, 100, th)) * (1 - .92 * S(102, 90, np.abs(a) / DEG) * S(56, 70, np.abs(a) / DEG) * S(70, 86, th))], 1); v = unit(v - n * dot(v, n)); b = np.cross(n, v); return unit(v * np.cos(turn)[:, None] + b * np.sin(turn)[:, None]), n

    def volume(u):
        """how far the outermost hair stands off the head in a direction, metres: fullest on top and behind, close at the temples, over the ears and in the nape"""
        a, th = np.abs(angles(u)[0]) / DEG, angles(u)[1] / DEG; low = S(98, 128, th); side = np.exp(-((a - 100) / 45) ** 2); return K * tall * (.0175 - .0015 * S(50, 18, th) - .0092 * S(44, 78, th) * side - .0052 * np.exp(-((a - 62) / 22) ** 2) * S(38, 58, th) + .0060 * S(130, 180, a) * S(40, 70, th) - .0085 * low - .0070 * S(62, 30, a) * S(20, 42, th) - .0050 * S(-.05, -.55, u[..., 2]) * S(56, 24, th)) * (1 + .12 * n7(u)) * mix(.42, 1., S(.004, .050, np.abs(u[..., 0] * .11 - seam(C[2] + u[..., 2] * .11 * K) / K) + .06 * S(.05, -.40, u[..., 2]) + .05 * S(30, 60, th)))

    def floor(p):
        """how far down hair hangs, by direction: over the temples in front, over the upper half of the ears, to the jaw behind"""
        a = az_(unit(p - C)); return K * np.interp(a, [0, 48, 62, 74, 84, 94, 110, 119, 128, 180], [.036, .024, -.002, -.012, .006, .015, .015, -.030, -.070, -.090]) * (1 + (long - 1) * .8 * S(100, 125, a))

    def fall(q, L, lay, sd, m=30, own=.10, till=None, rise=.030):
        """the middle line of every lock: off the skin at its root, over the skull at its own depth in the hair, and from the widest part of the head down by its weight"""
        u = np.random.default_rng(sd); g = .30 * n1(q) + .12 * n2(q) + u.normal(0, own, len(q)); bend = .40 * n3(q) + u.normal(0, .16, len(q)); p = H.on_scalp(q, -.0004); X = [p]; d = None; ds = (L / (m - 1))[:, None]; s = np.zeros(len(q)); out = u.uniform(-.05, .30, len(q))
        for j in range(1, m):
            t = j / (m - 1); v = p - C; on = S(-.050 * K, .006 * K, v[:, 1])[:, None]; f, n = way(p, g * (1 - .3 * t) + bend * t); flat = unit(n * [1, .0, 1]); want = unit(f * on + (-UP + flat * (out * t - np.interp(az_(n), [60, 110, 150], [0, .12, .36]) * S(-.020, -.055, v[:, 1] / K))[:, None]) * (1.02 - on)); d = want if d is None else unit(mix(want, d, .55)); p = p + d * ds; s = s + ds[:, 0]
            v = p - C; R = np.linalg.norm(v, axis=1); w = v / R[:, None]; h = volume(w) * lay * S(-.002, rise * K, s) ** .8 + .0010
            if cap: h = np.where(over(p) > -.004, np.minimum(h, cap[3] * K * (.25 + .75 * lay) + .0008), h * (1 + .15 * S(-.045, -.012, over(p))))
            need = np.maximum(H.rad(w) + h, skin(w) + np.minimum(h, .0060 * K) * S(.004, .02, s)); R = np.where(R < need, mix(R, need, .75), mix(R, need, .70 * on[:, 0])); p = C + w * R[:, None]
            low = v[:, 1] < -.035 * K
            if low.any(): p[low] = H.lift(p[low], .0040 + .0070 * lay[low])[0]
            X.append(p)
        X = np.stack(X, 1); Y = []
        for i, x in enumerate(X):
            x = gaussian_filter1d(x, 1.3, axis=0, mode='nearest'); x[0] = X[i, 0]; k = m
            if till is not None: b = x[:, 1] - C[1] < floor(x) + till[i]; k = max(int(np.argmax(b)) if b.any() else m, 9)
            b = on_ear(unit(x - C))
            if b.any(): k = min(k, max(int(np.argmax(b)), 4))
            Y.append(resample(x[:k], m)[0])
        return np.array(Y)

    M, F = P.M, P.far; locks = []; N_ = 84; t_ = np.linspace(0, 1, N_)
    def clear(x, least=.0008, most=1.1, more=.0045):
        """no hair under the skin, and none that stands up by itself on top of the head (most: how far out, as a share of the hair's depth there, and how much more, metres); under a cap no farther off than the cap lets it"""
        w = x - C; d = np.linalg.norm(w, axis=1); w = w / d[:, None]; s = skin(w); d = np.where(w[:, 1] > -.55, np.maximum(d, s + least), d); d = np.where(w[:, 1] > .35, np.minimum(d, s + most * volume(w) + more), d)
        if cap: d = mix(d, np.minimum(d, s + cap[3] * K), S(-.016, -.002, over(x)))
        return C + w * d[:, None]

    def wave(ax, A, lam, ph, sd, flat=.5, tip=1., hook=0., m=N_):
        """a lock's middle line in its wave. The way a river bends: its heading swings to both sides of the way it goes (A: how far, radians), quiet at the root, wider toward the tip,
        where the last centimetres turn on round (hook, radians). flat: how much of that it does toward and away from the head"""
        u = np.random.default_rng(sd); L = np.linalg.norm(np.diff(ax, axis=0), axis=1).sum(); x = resample(CubicSpline(np.linspace(0, 1, len(ax)), ax)(np.linspace(0, 1, 160)), 160)[0]; T = unit(gaussian_filter1d(np.gradient(x, axis=0), 6, axis=0, mode='nearest')); N = unit((x - C) * [1, .4, 1]); N = unit(N - T * dot(N, T)); B = np.cross(T, N)
        t = np.linspace(0, 1, m); pace = np.cumsum((1 + .35 * tip * t ** 3) * (1 + .16 * np.sin(t * TAU * u.uniform(.5, 1.1) + u.uniform(0, TAU)))); pace = (pace - pace[0]) / (pace[-1] - pace[0]); f = ph + TAU * L / lam * pace; amp = A * S(0, .28, t) * (.88 + .30 * t * tip) * (1 + .15 * np.sin(t * 6 * u.uniform(.7, 1.3) + u.uniform(0, 6)))
        if cap: amp = amp * np.where(over(resample(x, m)[0]) > -.002, .5, 1.)
        amp = amp * (1 - .30 * min(abs(hook), 2.) * S(.62, 1., t)); th = amp * np.sin(f) + hook * S(.62, 1., t) ** 1.4; most = .0080 * K; dt = np.diff(th) * (m - 1) / L; th = np.r_[0, np.cumsum(np.tanh(dt * most) / most * L / (m - 1))] + th[0]; go = np.r_[0, np.cumsum(np.cos(th[1:] * .5 + th[:-1] * .5))]; ds = L / max(go.max(), 1e-6); go = np.clip(go * ds / L, 0, 1); off = np.r_[0, np.cumsum(np.sin(th[1:] * .5 + th[:-1] * .5))] * ds; off = off - S(0, 1, t) * gaussian_filter1d(off, m * .2, mode='nearest') * .6
        at = lambda v: np.stack([np.interp(go, np.linspace(0, 1, 160), v[:, c]) for c in range(3)], 1); x, T, N, B = at(x), unit(at(T)), unit(at(N)), unit(at(B)); w = x - C; h = np.linalg.norm(w, axis=1); w = w / h[:, None]; k = amp * lam / TAU * flat; room = np.clip((h - skin(w) - .001) / np.maximum(k, 1e-5), .10, 1); room = np.where(w[:, 1] < -.5, 1, room)
        return x + B * off[:, None], T, N, B, amp * lam / TAU, f, flat * room, t

    body = (.07 + .93 * S(0, .22, t_)) * (1 - .30 * S(.62, 1., t_))                                          # a lock leaves the skin as a narrow bundle and ends in a point
    plan = []
    def lock(i, q, ax, W, A, lam, lay, sd, n=2, slip=1.5, one=.6, far=1, layer=5., fine=.30, tip=1., own=.55, up=None, inn_=False):
        """plans one broad lock: where its middle runs in its wave. up: which lies over which when two meet (as high as they lie, if not said); fine: how far it may turn from one row of points to the next, radians"""
        u = np.random.default_rng(sd * 7919 + i); W = W * K; ph = 2.4 * n3(q[None] * 1.2)[0] + u.normal(0, own); flat = float(np.clip(u.normal(.50, .12), .25, .8)) * mix(.45, 1., S(25, 60, th_(q[None])[0])); end = float(S(-.02, -.06, (ax[-1][1] - C[1]) / K)); hook = (u.normal(0, .3) + (.95 + .35 * end) * tip * (1 if n4(q[None])[0] + u.normal(0, .5) > 0 else -1)) * S(.03, -.03, (ax[-1][1] - C[1]) / K)
        if inn_: v = np.cross(ax[-1] - ax[-4], (ax[-1] - C) * [1, .4, 1]); hook = abs(hook) * (1 if v[0] * (C[0] - ax[-1][0]) > 0 else -1)          # the ends at the forehead turn in toward the face
        x, T, N, B, g, f, fl, t = wave(ax, A, lam * K, ph, sd * 31 + i, flat, tip, hook); y = x + N * (np.sin(f) * g * fl)[:, None]; d = unit(np.diff(y[::3], axis=0)); rows = int(np.clip(np.arccos(np.clip((d[1:] * d[:-1]).sum(1), -1, 1)).sum() / fine + 3, 8, 26)); plan.append(dict(x=y, w=(T, N, B, g, f, fl), q=q, ax=ax, W=W, lay=lay, up=lay if up is None else up, rows=rows, n=n, slip=slip, one=one, far=far, layer=layer, u=u))

    def settle(P_, rounds=14, thick=.30, step=5):
        """locks do not run through one another: where two cross, the one that lies higher is lifted over the other, and that one is pressed a little toward the head"""
        P_ = [l for l in P_ if l['n']]; k = np.arange(2, N_, step); X = np.concatenate([l['x'][k] for l in P_]); N = np.concatenate([l['w'][1][k] for l in P_]); m = len(k); who = np.repeat(np.arange(len(P_)), m); W = np.array([l['W'] for l in P_])[who] * np.tile(.45 + .55 * body[k], len(P_)); up = np.array([l['up'] for l in P_])[who]; loose_ = np.tile(S(0, .16, t_[k]), len(P_)); D = np.zeros(len(X)); top_ = mix(.35, 1., S(25, 60, angles(X - C)[1] / DEG))
        for _ in range(rounds):
            Y = X + N * D[:, None]; i, j = cKDTree(Y).query_pairs(.017 * K, output_type='ndarray').T; o = who[i] != who[j]; i, j = i[o], j[o]; o = up[i] < up[j]; i, j = np.where(o, j, i), np.where(o, i, j); n = unit(N[i] + N[j]); d = Y[i] - Y[j]; h = (d * n).sum(1); w = (W[i] + W[j]) / 2; side = np.linalg.norm(d - n * h[:, None], axis=1); want = thick * w * S(.80, .30, side / w); lack = np.maximum(want - h, 0) * (np.abs(h) < .014 * K); a, b = np.zeros(len(X)), np.zeros(len(X)); np.maximum.at(a, i, lack); np.maximum.at(b, j, lack); D = D + (.42 * a * top_ - .22 * b) * loose_; D = gaussian_filter1d(D.reshape(-1, m), 1.0, axis=1, mode='nearest').ravel(); D = np.clip(D, -.008 * K, .006 * K * top_)
        for l, d in zip(P_, D.reshape(-1, m)): 
            x = l['x'] + l['w'][1] * (np.interp(np.arange(N_), k, gaussian_filter1d(d, .8, mode='nearest')))[:, None]; w = x - C; R = np.linalg.norm(w, axis=1); w = w / R[:, None]; top = skin(w) + 1.10 * volume(w) + .001; l['x'] = clear(C + w * np.where(w[:, 1] > -.25, np.where(R > top, mix(R, top, .75), R), R)[:, None], .0012)      # nor does one stand off the top or the sides of the head by itself

    def draw(l):
        """one broad lock: its body, strands on it side by side that part a little toward the end, thin ones that have left it, single hairs"""
        u, x, (T, N, B, g, f, fl), W, rows, t, layer = l['u'], l['x'], l['w'], l['W'], l['rows'], t_, l['layer']; k0, f0 = M.nl, F.nl; mir = u.random() < .5
        at = lambda df, k=1.: B * (-(np.cos(f + df) * k - np.cos(f)) * g)[:, None] + N * ((np.sin(f + df) * k - np.sin(f)) * g * fl)[:, None]; swing = unit(B * -np.cos(f)[:, None] + N * (np.sin(f) * fl)[:, None] + N * 1e-5)
        band = lambda y, cell, hw, m, bulge, round_, across, la: R_.card(M, H, y[:m], cell, hw, rows, out=N[:m], mirror=u.random() < .5, layer=la, turn=False, bulge=bulge, thin=body[:m], across=across, round_=round_, bends=.70)      # bent across like the back of a rope
        band(x, u.choice(W_.BIG, p=(.32, .28, .22, .18)), W * .52, N_, .22 if cap and over(x[N_ // 3]) > 0 else .50, .75, 4 if l['n'] > 2 else 3, layer); split = u.normal(0, .45)
        for sd_ in np.linspace(-1, 1, l['n']) if l['n'] > 1 else []:
            o = sd_ * .30 * W + u.normal(0, .05) * W; rise = (.20 - .16 * sd_ ** 2 + u.normal(0, .04)) * W; m = int(N_ * u.uniform(.80, 1.)); y = clear(x + at(u.normal(0, .14) + (split * sd_ + u.normal(0, .45)) * t ** 2, 1 + u.normal(0, .10)) + B * (o * (body * (1 - .3 * t ** 2) + .35 * t ** 3))[:, None] + N * (rise * S(0, .2, t))[:, None]); R_.card(M, H, y[:m], u.choice(W_.BIG + W_.THIN[:2]), W * u.uniform(.17, .27), max(int(rows * .68 * m / N_), 8), bend=swing[:m], mirror=u.random() < .5, layer=layer + .2, thin=body[:m])
        for j in range(int(l['slip'] + u.random())):
            sg = u.choice([-1, 1]); m = int(N_ * u.uniform(.62, 1.)); y = clear(x + at(sg * u.uniform(.2, .6) + u.normal(0, .8) * t ** 1.5, u.uniform(.8, 1.3)) + B * (sg * W * (.25 + .30 * t ** 1.5) * u.uniform(.6, 1.2) * S(0, .2, t))[:, None] + N * (W * u.uniform(.05, .28) * S(0, .2, t))[:, None]); R_.card(M, H, y[:m], u.choice(W_.THIN, p=(.30, .30, .24, .16)), W * u.uniform(.10, .17), max(int(rows * .80 * m / N_), 9), bend=swing[:m], mirror=not mir, layer=layer + 1, thin=body[:m])
        for j in range(int(l['one'] + u.random())):
            a, z = u.integers(8, 34), u.integers(60, N_ + 1); y = clear(x + at(u.uniform(-.9, .9), u.uniform(.7, 1.6)) + N * (W * .2 + t ** 1.3 * u.uniform(0, .007) * K)[:, None] + B * (u.normal(0, .3) * W * S(0, .3, t))[:, None])[a:z]; R_.card(M, H, y, u.choice(W_.FEW), .0024 * K * u.uniform(.7, 1.2), max(int(rows * 1. * (z - a) / N_), 10), bend=swing[a:z], mirror=not mir, layer=9)
        if l['far']: y = clear(x + N * (.1 * W * S(0, .2, t))[:, None]); R_.card(F, H, y, u.choice(W_.BIG[:3]), W * .40, max(rows // 2, 6), bend=swing, mirror=mir, layer=layer, thin=body)
        locks.append((k0, M.nl, l['q'], l['ax'], f0, F.nl, l['lay']))

    # a thin hair that would fall over the middle of the forehead is left out
    off_brow = lambda X: [x for x in X if not ((inn(unit(x - C)) < -1.2) & (az_(unit(x - C)) < 26)).any()]
    def places(n, sd, inside, soft, till=None):
        u = np.random.default_rng(sd); ok = lambda q: (inn(q) > inside - 3) & ((inn(q) < till) if till else True); q = spread(int(n * full), ok, sd, k=8, hi=1.95); i = inn(q); return q[(u.random(len(q)) < S(inside - soft * .4, inside + soft * .6, i)) & ~an_ear(q, 1.3)]

    def lengths(q, sd):
        """how long the hair is by where it grows, and how much sooner or later than its neighbours it ends"""
        u = np.random.default_rng(sd); a, th = az_(q), th_(q); nape = S(115, 150, a) * S(92, 122, th); temple = S(70, 40, a) * S(30, 48, th); L = K * long * (.168 - .100 * nape - .040 * temple - .052 * S(50, 95, th) * (1 - nape)) * u.uniform(.84, 1.10, len(q)); return L, K * u.normal(0, .0110, len(q))
    # 1. short hair lying along the skin
    q = places(230, seed + 31, 10., 5.); p = H.on_scalp(q); q = q[(np.abs(p[:, 0] - seam(p[:, 2])) > .0055 * K) | (p[:, 2] < C[2] - .030 * K) | (th_(q) > 75)]; X = fall(q, np.full(len(q), .052 * K), np.full(len(q), .10), seed + 32, m=16); X = [x[:int(np.argmax(np.r_[(inn(unit(x - C)) < 5.) | an_ear(unit(x - C), 1.6), True]))] for x in X]; X = [resample(x, 12)[0] for x in X if len(x) > 3]
    for i, x in enumerate(X): R_.card(M, H, clear(x, .0010), W_.BED, K * r.uniform(.0085, .0120), 4, mirror=r.random() < .5, layer=0, turn=False, roll=r.normal(0, .10), bulge=.12, thin=1 - .65 * S(.45, 1., np.linspace(0, 1, 12)) * S(26, 14, inn(unit(x - C))[-1])); R_.card(F, H, clear(x, .0010), W_.BED, K * .0135, 3, mirror=r.random() < .5, layer=0, turn=False)
    for a in np.linspace(-3, 9, 7):                                                                             # and in the parting where it opens at the front, or the skin would show pale there
        w = np.linspace(0, 1, 12); az = mix(a, 4., w * .5) * DEG; x = H.on_scalp(direction(az, H.hairline(az) - mix(r.uniform(.8, 3.5), 17., w) * DEG)); R_.card(M, H, clear(x, .0009), W_.BED, K * .0050, 5, mirror=r.random() < .5, layer=1, turn=False, bulge=.10, thin=.12 + .88 * S(0, .55, w))
    # 2. the hair underneath, 3. the locks one sees, 4. shorter ones on top
    for n, sd, lay, ns, slip, one, w, s_, inside in ((120, 41, (.32, .62), 0, .0, .0, .0200, .95, 6.), (92, 51, (.70, .98), 2, 1.8, .9, .0190, 1.0, 7.), (34, 61, (.98, 1.18), 2, 1.6, 1.2, .0150, .80, 14.)):
        q = places(n, seed + sd, inside, 7.); q = q[(az_(q) > 56) | (inn(q) > 14)]; u = np.random.default_rng(seed + sd + 1); p = H.on_scalp(q); q = q[(np.abs(p[:, 0] - C[0] - seam(p[:, 2])) > .009 * K) | (p[:, 2] < C[2] - .045 * K) | (lay[1] < .6)]; p = H.on_scalp(q); q = q[(lay[1] < .7) | (cap is not None) | ~((p[:, 2] > C[2] - .012 * K) & (np.abs(p[:, 0] - C[0] - seam(p[:, 2])) < .042 * K) & (th_(q) < 46))]; lay = u.uniform(*lay, len(q)) * (.50 + .50 * S(4, 18, inn(q))) * (1 - .42 * S(38, 100, th_(q))); L, till = lengths(q, seed + sd + 2); X = fall(q, L * s_, lay, seed + sd + 3, till=till)
        for i in range(len(q)): c = u.beta(2., 2.); lock(i, q[i], X[i], w * (.78 + .44 * c), loose * u.uniform(.72, 1.05), loose * (.044 + .020 * c), lay[i], seed + sd, ns, slip, one, layer=3 + lay[i] * 3, tip=u.uniform(.6, 1.5), far=1, fine=.31 if ns else .50)
    # along the parting both sides begin at the same line
    k = 32
    def sides(k, lo, hi, z):
        f = (40 - 92 * z) * DEG; q = np.stack([f * 0, np.cos(f), np.sin(f)], 1); p = H.on_scalp(q); p[:, 0] += seam(p[:, 2]) + np.tile([1., -1.], k)[:k] * r.uniform(lo, hi, k) * K; return unit(p - C)
    q = sides(k, .0005, .0068, np.linspace(.02, 1, k)); L, till = lengths(q, seed + 65); lay = r.uniform(.70, .96, k); X = fall(q, L * r.uniform(.85, 1.05, k), lay, seed + 66, own=.07, till=till, rise=.046)
    for i in range(k): lock(i, q[i], X[i], r.uniform(.016, .022), loose * r.uniform(.55, .85), loose * r.uniform(.054, .070), lay[i], seed + 67, 2, 1.4, .8, layer=6)
    k = 230; q = sides(k, -.0026, .0032, np.r_[r.uniform(-.075, .10, k // 6), r.uniform(-.02, .86, k - k // 6)]); lay = r.uniform(.15, .75, k); X = fall(q, K * r.uniform(.035, .075, k), lay, seed + 68, m=16, own=.13, rise=.050); X = off_brow(X)      # and between them thin wisps that lie on the skin
    for i, ax in enumerate(X): x, T, N, B_, g, f, fl, t = wave(ax, r.uniform(.08, .28), K * r.uniform(.035, .055), r.uniform(0, TAU), seed + 6900 + i, .3); R_.card(M, H, clear(x + N * (np.sin(f) * fl * g)[:, None], .0005, .8, .0008), r.choice(W_.THIN), K * r.uniform(.0018, .0034), 8, bend=B_, mirror=r.random() < .5, layer=2, thin=.08 + .92 * S(0, .35, t_))
    # finer ones that lie over the locks there, and at the front, where the parting opens, the first hairs of both sides
    n = 56; q = sides(n, .0004, .0060, r.uniform(-.02, .9, n)); a = r.uniform(-4, 11, 60) * DEG; q = np.concatenate([q, direction(a, H.hairline(a) - r.uniform(-.3, 11., 60) * DEG)]); k = len(q); lay = np.r_[r.uniform(.6, .95, n), r.uniform(.12, .8, 60)]; X = fall(q, K * r.uniform(.035, .090, k), lay, seed + 69, m=20, own=.24, rise=.030); X = off_brow(X)
    for i, ax in enumerate(X): x, T, N, B_, g, f, fl, t = wave(ax, r.uniform(.2, .5), K * r.uniform(.045, .065), r.uniform(0, TAU), seed + 7200 + i, .3); R_.card(M, H, clear(x + N * (np.sin(f) * fl * g)[:, None], .0006, .9, .0012), r.choice(W_.THIN), K * r.uniform(.0018, .0036), 9, bend=B_, mirror=r.random() < .5, layer=8, thin=.08 + .92 * S(0, .35, t_))
    # 5. the locks at the front, laid by hand
    for j, (pts, w, A_, lam) in enumerate(front):
        if cap and max(abs(p[0]) for p in pts) < 40: continue
        a, d, h = np.array(pts, float).T; az = a * DEG; u_ = direction(az, H.hairline(az) + d * DEG); X = H.C + u_ * (skin(u_) + h * .001 * K * tall * (1 - .30 * S(42, 74, np.abs(a))))[:, None]; ax = CubicSpline(np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))], X); ax = ax(np.linspace(0, ax.x[-1], 30)); lock(j, u_[0], ax, w, loose * A_ * 1.25, loose * lam * .92, 1.05, seed + 81, 3, 2.2, 1.8, layer=8, fine=.24, tip=1.1, own=1.1, up=1.5 - .02 * j, inn_=True)
    # 6. the first centimetre behind the line: thin wisps that go the way of the hair behind them
    q = places(120, seed + 71, .6, 4., till=9.); L, till = lengths(q, seed + 72); u = np.random.default_rng(seed + 73); a = S(1, 8, inn(q)); lay = .16 + .40 * a; X = fall(q, L * (.35 + .40 * a) * u.uniform(.7, 1.2, len(q)), lay, seed + 74, own=.25, till=till)
    for i in range(len(q)): lock(i, q[i], X[i], .0085 * (.7 + .5 * a[i]), loose * u.uniform(.35, .75), loose * u.uniform(.030, .048), lay[i], seed + 75, 0, .4 + .6 * a[i], .4, far=0, layer=6, fine=.42)
    # 6b. short locks low at the back that turn round at their ends, one over the other
    k = 30; u = np.random.default_rng(seed + 85); q = direction(np.linspace(-1, 1, k) * u.uniform(.93, 1.07, k) * 66 * DEG + np.pi, u.uniform(88, 114, k) * DEG); q = q[~an_ear(q, 1.6)]; k = len(q); lay = u.uniform(.75, 1.15, k); X = fall(q, K * long * u.uniform(.052, .078, k), lay, seed + 86, own=.16, till=K * u.normal(.004, .008, k), rise=.020)
    for i in range(k): lock(i, q[i], X[i], u.uniform(.013, .019), loose * u.uniform(.5, .9), loose * u.uniform(.036, .048), lay[i], seed + 87, 2, .8, .3, layer=6, tip=u.uniform(1.2, 1.9), fine=.34)
    settle(plan)
    for l in plan: draw(l)
    # 7. hairs that stand off by themselves
    q = places(70, seed + 91, 4., 8.); u = np.random.default_rng(seed + 92); L, till = lengths(q, seed + 93); X = fall(q, L * u.uniform(.4, .9, len(q)), u.uniform(.9, 1.25, len(q)), seed + 94, own=.3, till=till + .006 * K)
    for i, ax in enumerate(X): x, T, N, B, g, f, fl, t = wave(ax, loose * u.uniform(.25, .55), K * loose * u.uniform(.040, .070), u.uniform(0, TAU), seed + 5000 + i, .8); R_.card(M, H, clear(x + N * (np.sin(f) * fl * g)[:, None]), u.choice(W_.FEW), K * u.uniform(.0014, .0028), 14, bend=B, mirror=u.random() < .5, layer=9)
    # 8. where the skin begins, single hairs: soft short ones first, and behind them longer and longer ones that go up into the waves
    n = min(max(int((61000 - M.k) / 14), 50), 480); az = np.where(r.random(n * 3) < .55, r.uniform(-62, 62, n * 3), r.uniform(-180, 180, n * 3)); az = np.where(r.random(n * 3) < .16, r.uniform(-14, 18, n * 3), az) * DEG; q = direction(az, H.hairline(az) - (-.6 + 9 * r.random(n * 3) ** 1.1) * DEG); i_ = inn(q); q = q[(i_ > -.9) & ~an_ear(q)][:n]; i_ = S(-1.2, 5., inn(q)); X = fall(q, K * (.007 + .036 * i_) * r.uniform(.7, 1.25, len(q)), .06 + .55 * i_ * r.uniform(.4, 1., len(q)), seed + 96, m=14, own=.13, rise=.030)
    for i, ax in enumerate(X):
        x = resample(ax, 24)[0]; t = np.linspace(0, 1, 24); T = unit(np.gradient(x, axis=0)); N = unit(x - C); B = np.cross(T, N); hook = K * r.uniform(-.0030, .0030) * i_[i] * t ** r.uniform(1.4, 3.); R_.card(M, H, clear(x + B * hook[:, None], .0003), r.choice(W_.FEW), K * r.uniform(.0008, .0013) * (1 + .7 * i_[i]), 5 + int(3 * i_[i]), bend=B * np.sign(hook[-1] + 1e-9), mirror=r.random() < .5, layer=9, thin=.25 + .75 * S(0, .4, t))

    # what moves: a guide each for the two sides of the forehead, the hair over each ear and three down the back; every lock goes with the nearest of them
    dirs = np.array([l[2] for l in locks]); outer = np.array([l[6] for l in locks]); low = np.array([l[3][-1][1] for l in locks]); P.G = [C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; pick = []
    for a, th in ((-32, 52), (32, 52), (-95, 70), (95, 70), (180, 88)): d = direction(np.array([a * DEG]), np.array([th * DEG]))[0]; pick.append(int(np.argmax(dirs @ d - .25 * np.abs(outer - .8) - (0 if a in (-32, 32) else 1.2 * (low - low.min())))))
    P.G += [resample(locks[i][3], 6)[0] for i in pick]; D = dirs[pick]; P.farloose = {}
    for l in locks: j = int(np.argmax(D @ l[2])); share = float(np.clip(.20 + .75 * l[6], .2, .95)); P.loose.update({k: (1 + j, share) for k in range(l[0], l[1])}); P.farloose.update({k: (1 + j, share) for k in range(l[4], l[5])})
    hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    if cap: v = C - P.o; look = dict(look, hat=[round(float(v[1] - .098 + cap[0] * K - cap[1] * v[2] - cap[2] * v[0] + .012), 4), -cap[1], -cap[2]])      # what STRAND16.draw takes as "hat": hair farther up than this is inside the cap and not drawn
    write(P, P.out, {**dict(root=[.0088, .0043, .0029], tip=[.0245, .0104, .0062], grey=0, white=[.34, .33, .31], sheen=[.62, .46, .37], a=INK, b=CREAM, cord=RUSH), **look}, hold=7., pic=W_.PIC, cov=W_.COVER, tight=.42, give=(.016, .16), own=True, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), round(.100 * K, 3), sum(1 << i for i in range(1, len(P.G))), .04]], nb=[i for i in range(len(P.G)) for _ in (0, 1)])


def grow(P, look={}, tall=1., long=1., loose=1., full=1., part=.0062, front=FRONT, cap=None, seed=1000, **opt):
    bare = P.H.bare.copy(); head(P, look, tall, long, loose, full, part, front, None, seed)
    if cap:                                                  # the same head of hair again, under a cap
        slug = P.slug; P.slug = slug + '-cap'; P.H.bare, P.M, P.far, P.G, P.loose, P.farloose = bare, Mesh(), Mesh(), [], {}, {}; head(P, look, tall, long, loose, full, part, front, cap, seed); P.slug = slug
