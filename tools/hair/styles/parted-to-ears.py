"""Parted to the ears: grey hair of seven or eight centimetres, combed with wet fingers from a long parting in the middle to the tops of the ears, dried in soft waves; gone back at the temples, cut
clear of the collar and closer in the nape, where it is still black.
Made for Samuel, the physician of the company (docs/research/CREW.md), the one of them who washes his hair. How far it has gone back is the line in his cast file, with the tongue of hair left between
the corners. Fits anyone, any age, with another look and line.
Every hair goes away from the parting (or from its end, behind the crown, on every side), then down; its own wave is in step with its neighbours', so one sees the wave in the head of hair and not in the
lock. Built on growth.py, painted with nap.py's picture drawn out to the length of the hair, as in tonsure.py.
long: its length on top, metres; part: where the parting starts, degrees from the middle; end: how far back it runs, degrees behind the top of the head; cut: where the ends come to, degrees down from the crown,
over the ears and behind; nape: length at the last of it, metres; wave: how strong the wave, 0 straight to 2; turn: metres of hair to one wave; back: how much it is swept off the brow; flat: how close
it lies (1; less is flatter)
dark: how much of the hair low in the nape takes the look's `cord` (black hair left in a grey head): (from, to, share), degrees down; None when a beard is in the same file, for its grey hairs use that colour
beard: a beard in the same file, dict(style='clipped-grey-beard' or another, ...); cap: the same hair under a soft cap, saved as <name>-cap (None: no such version)"""
from growth import *
import nap as N_, importlib.util


def _beside(name): s = importlib.util.spec_from_file_location('beside_' + name.replace('-', '_'), os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py')); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


class Parted(Growth):
    """hair that lies as a comb left it, away from a parting"""
    def __init__(s, P, part, end, back, seed):
        s.a = direction(np.array(part * DEG), np.array(28 * DEG)); super().__init__(P, whorl=(180, end), wind=5., seed=seed); H = P.H; a = np.array([part * DEG]); s.a = direction(a, H.hairline(a) - .5 * DEG)[0]; s.b = direction(np.array([np.pi]), np.array([end * DEG]))[0]; s.m = unit(np.cross(s.a, s.b)); s.span = float(np.arccos(s.a @ s.b)); s.back = back
        A, B = H.on_scalp(np.stack([s.a, s.b])); P.groom = dict(part=(A, B), thick=np.array([[0, .0006], [.02, .0030], [.05, .0050], [.6, .0060]]), front=(.05, .85), back=back, side_back=.10, down=.8)

    def near(s, q):
        """the nearest place on the parting, and how far away it is, degrees"""
        c = unit(q - s.m * (q @ s.m)[:, None]); t = np.arctan2((np.cross(np.broadcast_to(s.a, c.shape), c) * s.m).sum(1), c @ s.a); t = np.where(t < -2, t + TAU, t); t = np.clip(t, 0, s.span) / s.span; o = (s.a * np.sin((1 - t) * s.span)[:, None] + s.b * np.sin(t * s.span)[:, None]) / np.sin(s.span); return o, np.arccos(np.clip((o * q).sum(1), -1, 1)) / DEG, t

    def way(s, q, n=None, g=None):
        n = unit(q) if n is None else n; out = lambda v: unit(v - n * dot(v, n)); o, far, t = s.near(unit(q)); sd = np.where(q @ s.m < 0, -1., 1.)[:, None]; e = out(q - o + s.m * sd * .012 * S(1., .9, t)[:, None] + 1e-6 * UP); a, th = s.az(q), s.th(q)
        e = out(e + np.array([0, 0, -1.]) * (s.back * S(100, 40, a) * mix(.55, 1., S(6, 22, far)) + 1.5 * S(13, 2, s.inn(unit(q))) * S(74, 46, a))[:, None]); d = S(30, 74, far) * .74 * S(30, 60, a); e = unit(e * (1 - d)[:, None] + out(np.broadcast_to(-UP, q.shape)) * d[:, None]); e = unit(e + out(np.stack([-np.sign(q[:, 0]) * S(132, 170, a) * S(108, 128, th) * .5, 0 * a, 0 * a], 1)))
        w = .16 * s.n1(q) + .12 * s.n2(q); return unit(e * np.cos(w)[:, None] + np.cross(n, e) * np.sin(w)[:, None]), n


def head(P, look, long, part, end, cut, nape, wave, turn, back, flat, dark, beard, full, cap, seed):
    G = Parted(P, part, end, back, seed); K, C, H, M, F = P.K, P.C, P.H, P.M, P.far; r = np.random.default_rng(seed + 1); p1, p2, p3 = field(seed + 11, .40), field(seed + 12, .16), field(seed + 13, .07); away = lambda q: G.near(q)[1]
    stop = lambda q: mix(cut[0], cut[1], S(104, 146, G.az(q))) - 5. * np.exp(-((G.az(q) - 90) / 13) ** 2) + 2.2 * p2(q) + 1.4 * p3(q)
    def length(q):
        """as long as on top, or as far as the shears; in the nape tapered to the skin"""
        a, t = G.az(q), G.th(q); L = long * (1 + .07 * p1(q) + .05 * p2(q)) * (1 - .10 * S(60, 20, a) * S(14, 3, G.inn(q))); s = np.maximum(stop(q) - t, 0) * .00182 + .012 * S(40, 90, t); low = mix(nape * 1.45, nape * .8, S(9, 1, G.inn(q))); return K * np.maximum(np.minimum(np.minimum(L, s), np.where(a > 106, np.maximum(G.inn(q), 0) * .00175 + .0055 + .002 * p3(q), 9.)), np.minimum(low, .0060 + .0016 * np.maximum(G.inn(q), 0)))
    room = lambda q: K * flat * np.interp(away(q), [0, 6, 20, 45, 80, 120], [.0042, .0080, .0125, .0120, .0095, .0080]) * (1 + .14 * p1(q) + .10 * p2(q)); near = lambda q, a, b: S(a, b, G.inn(q)) * S(.6, 2.2, away(q)); far = lambda l: float(np.clip(l / K / .085, .10, .95)); rows = lambda l: int(np.clip(round(l / K / .0105) + 2, 3, 9)); shape = np.array([.55, .90, 1., 1., .95, .82])
    grey_dark = (lambda q: r.random(len(q)) < dark[2] * S(dark[0], dark[1], G.th(q)) * S(96, 122, G.az(q))) if dark and not beard else (lambda q: np.zeros(len(q), bool))
    def clear(X): v = X - C; l = np.linalg.norm(v, axis=-1); u = v / l[..., None]; e = H.rad(u, True); up = np.where(e - H.rad(u) > .0018 * K, np.maximum(e + .0036 * K - l, 0), 0) * S(.05, .30, np.linspace(0, 1, X.shape[1])); return C + u * (l + gaussian_filter1d(up, 1.3, axis=1, mode='nearest') * 1.12)[..., None]
    # 1. flat on the skin, under everything
    p, q, nn = G.roots(int(620 * full), lambda q: near(q, 1.5, 9.), seed + 20); i = G.inn(q); e = S(1, 10, i) * S(.5, 5, away(q)); X = G.lie(p, q, nn, K * .022 * (.45 + .55 * e), (.0006 * K, .0018 * K), seed + 21, own=.12)
    soft = np.random.default_rng(seed + 22); brow = lambda q, a, b: np.where(G.az(q) < 88, S(a, b, G.inn(q)), 1.)      # no broad piece begins at the brow: its straight end is a saw's edge there
    for k in np.flatnonzero(soft.random(len(q)) < brow(q, 6, 16)): c = r.choice(N_.NAP if r.random() < e[k] and (G.az(q[k:k + 1])[0] > 88 or i[k] > 15) else N_.NUB); w = dict(mass=.94, mirror=r.random() < .5, layer=1, far=.15, rise=.2, v=(0., .5 + .5 * float(e[k]))); h = K * .0050 * (.50 + .50 * e[k]); card(M, X[k], h, c, nn[k], **w); card(F, X[k][[0, 3]], h * 1.3, c, nn[k], **w)
    side = lambda q: np.where(q @ G.m < 0, -1., 1.)
    def apart(X, q):
        """no hair crosses the parting: from the brow to its end one sees skin there"""
        sd = side(q); _, d0, t0 = G.near(q); k = S(1., .93, t0) * (d0 < 60); w = np.linspace(0, 1, X.shape[1])[None]; d = ((X - C) @ G.m) * sd[:, None]; want = K * (.0016 + .010 * w) * k[:, None]; return X + G.m * (sd[:, None] * np.maximum(want - d, 0) * (k[:, None] > 0))[..., None]
    def on_ear(X):
        """at which of its points a hair comes over the rim of an ear (99: never)"""
        v = X - C; u = v / np.linalg.norm(v, axis=-1)[..., None]; k = (H.rad(u.reshape(-1, 3), True) - H.rad(u.reshape(-1, 3))).reshape(u.shape[:2]) > .0030 * K; return np.where(k.any(1), np.argmax(k, 1), 99)
    def fall_(n, dense, sd, u, up, own, half, cells, layer, high, roll=.14, bed=1.5, each=2, meet=.24, wavy=1., loose=0.):
        p, q, nn = G.roots(int(n * full), dense, seed + sd, tries=12); L = length(q) * r.uniform(*u, len(q)); y = r.uniform(*high, len(q)); lift = r.uniform(*up, len(q)) * np.interp(away(q), [0, 8, 40, 80], [.55, 1., .7, .5]) * (.5 + .5 * S(0, 7, G.inn(q)))
        X = G.locks(p, q, nn, L, lift, .03 * lift, seed + sd + 1, curl=(.05 * wave, .24 * wave * wavy), turn=turn, own=own, bend=.20 + loose, meet=meet, reach=.012, weight=.34, m=22, off=.0010 + .0002 * layer, most=room(q) * y, cap=cap); X = apart(X, q); ear = on_ear(X); X = clear(X) if not cap else X; e = S(1, 10, G.inn(q)) * S(.3, 4, away(q)); kd = grey_dark(q); keep = soft.random(len(q)) < (brow(q, 3, 16) ** 1.6 if layer < 6 else brow(q, -1.5, 8) ** 1.3)
        for k in seen(P, X, cap):
            if not keep[k]: continue
            lies = ear[k] < 99                                    # only narrow pieces lie over an ear: a broad one shows as a slab from its edge, so it ends before it
            if lies and ear[k] < 6 and layer < 4: continue
            m = rows(L[k]); x = resample(X[k], m)[0]; h = K * r.uniform(*half) * (.24 + .76 * e[k]); c = r.choice(cells)
            if lies and (layer < 4 or r.random() < .5): x = resample(X[k][:max(ear[k] + 1, 7)], m)[0]
            elif lies: h = min(h, .0013 * K); c = r.choice(N_.TUFT + N_.WISP); x = resample(X[k][:int(r.integers(13, 23))], m)[0]
            if e[k] < .45 and G.az(q[k:k + 1])[0] < 80: h = min(h, .0016 * K); c = r.choice(N_.FEW + N_.WISP + N_.TUFT[2:])      # the brow's edge is made of single hairs
            elif G.az(q[k:k + 1])[0] < 86 and G.inn(q[k:k + 1])[0] < 12 and c in N_.NAP + N_.THIN: h = min(h, .0019 * K); c = r.choice(N_.TUFT[2:] + N_.WISP)      # nor of broad pieces with a square end, at the bare temples
            w = dict(mass=.80, mirror=r.random() < .5, layer=layer + r.random(), roll=r.normal(0, roll), far=far(L[k])); ends = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, 6), shape); card(M, x, h * (1 - .55 * S(6, 1.5, away(q[k:k + 1]))[0]), c, nn[k], thin=ends, **w)
            if k % each == 0: card(F, resample(x, 3 if m < 6 else 4)[0], h * bed, c, nn[k], **w)
            if kd[k]:
                b = unit(np.cross(x[-1] - x[0], nn[k])); t = np.linspace(0, 1, m)[:, None]
                for v in r.uniform(-1, 1, 2): one(M, x + b * v * h + nn[k] * r.uniform(.0002, .0014) * K * t, K * r.uniform(.000022, .000036), nn[k], far=.3); M.kind[-1][:] = CORD
    # 2. the body, 3. what one sees, 4. tufts and wisps over it, 5. single hairs that went their own way
    fall_(430, lambda q: near(q, 1, 8.), 24, (.80, 1.02), (.12, .34), .08, (.0028, .0042), N_.NAP * 2 + N_.THIN, 2, (.30, .70))
    fall_(640, lambda q: near(q, .5, 6.5), 26, (.84, 1.08), (.18, .52), .11, (.0018, .0030), N_.NAP + N_.THIN * 2 + N_.TUFT, 4, (.50, 1.), roll=.20)
    fall_(700, lambda q: near(q, 0, 5.), 28, (.70, 1.12), (.22, .66), .15, (.0010, .0019), N_.TUFT + N_.WISP, 6, (.60, 1.15), roll=.30, each=3, wavy=1.15)
    fall_(560, lambda q: near(q, -1, 3.), 30, (.60, 1.15), (.25, .90), .22, (.0010, .0021), N_.FEW + N_.WISP[2:], 8, (.80, 1.45), roll=.4, each=6, meet=.05, wavy=1.3, loose=.1)
    # 6. along the parting: short ones that stand up in it or fall across it
    p, q, nn = G.roots(int(130 * full), lambda q: S(3.4, 1.0, away(q)) * S(.5, 5, G.inn(q)) * (.4 + .6 * S(1., .9, G.near(q)[2])), seed + 50, tries=60); X = G.locks(p, q, nn, K * r.uniform(.006, .030, len(q)), r.uniform(.3, 1.5, len(q)), .10, seed + 51, curl=(.03, .30), turn=turn, own=.75, meet=0, m=10, off=.0006, most=.011 * K * np.ones(len(q)), cap=cap)
    for k in seen(P, X, cap): one(M, resample(X[k], 4)[0], K * r.uniform(.000022, .000038), nn[k], far=.3)
    # 7. the last of the nape, cut close, and 8. the hairline hair by hair, finest at the bare temples
    p, q, nn = G.roots(int(340 * full), lambda q: S(-.8, 4.0, G.inn(q)) * (.5 + .5 * S(140, 156, G.az(q))), seed + 80, tries=30, low=.0070); L = K * r.uniform(.5, 1.1, len(q)) * nape; X = G.locks(p, q, nn, L, .40, .06, seed + 81, own=.28, meet=.1, m=8); kd = grey_dark(q)
    for k in range(len(q)):
        x = resample(X[k], 3)[0]; w = dict(mass=.85, mirror=r.random() < .5, layer=7, roll=r.normal(0, .3), far=.15); c = r.choice(N_.FEW); h = K * r.uniform(.0008, .0016); card(M, x, h, c, nn[k], **w); card(F, x[::2], h * 1.4, c, nn[k], **w)
        if kd[k]: one(M, x + nn[k] * .0004 * K, K * r.uniform(.000022, .000036), nn[k]); M.kind[-1][:] = CORD
    p, q, nn = G.roots(int(2100 * full), lambda q: S(-3.0, .8, G.inn(q)) * np.where(G.az(q) < 88, S(20, 7, G.inn(q)), .6 * S(12, 3, G.inn(q))), seed + 84); L = K * r.uniform(.006, .038, len(q)) * (.30 + .70 * S(-2, 6, G.inn(q))); L = np.where(G.az(q) > 100, np.minimum(L, .010 * K), L); X = G.locks(p, q, nn, L, .40, .08, seed + 85, own=.34, meet=0, off=.0005, m=8, cap=cap)
    for k in seen(P, X, cap): one(M, resample(X[k], 3)[0], K * r.uniform(.000018, .000038), nn[k])
    still(P); M.calm = .20; _beside('square-crop').hollows(P)
    if beard: _beside(beard.get('style', 'clipped-grey-beard')).attach(P, beard)
    print('points', M.k); write(P, P.out, {'least': .012, **DULL, **LOOK, **look, **hat(P, cap)}, pic=N_.PIC, cov=N_.COVER)


LOOK = dict(root=[.0400, .0340, .0290], tip=[.0720, .0620, .0520], grey=.42, white=[.400, .372, .330], cord=[.0300, .0255, .0215])


def grow(P, look={}, long=.076, part=1.5, end=30, cut=(95., 119.), nape=.010, wave=1., turn=.078, back=.55, flat=1., dark=(98., 122., .85), beard=None, full=1., cap=None, seed=7100, **opt):
    twice(P, lambda c: head(P, look, long, part, end, cut, nape, wave, turn, back, flat, dark, beard, full, c, seed), cap)
