"""Thick, wavy hair that parts in the middle and falls to both sides in long waves, half of it caught low in the nape with a strip of hide, the rest fallen out again into open curls round the face. Halen Reed's,
for anyone (Jessie, 29 Dec 2026, of his model: "Make sure to add his beard style, his hairstyle [...] add that to the character customization as something that is interchangeable").
What it is: he ties it himself, without a mirror and without a comb, and it was never cut by anyone else. From the parting it rises two centimetres, goes over to its own side in waves of three to four centimetres, comes
down over the corners of the forehead and the temples and runs back over the tops of the ears; the ears show. The hide holds only what reaches it: a short bushy tail of open curls. Beside the face and over the
ears curls as wide as two fingers have come away and stand off with light between them, and a haze of single hairs stands round all of it. Ten summers beside the sea have burnt some of it copper; most is nearly black.
How it is laid: Jessie said of the first one "his hair looks a mess" (29 Dec 2026). It had been combed back by rule and broken up by chance. Now 21 locks of the front, nine of each side and every curl one sees are drawn, one by
one, along the locks on Jessie's own pictures of him (half-tied-curls.json: over the head in degrees to the person's own left and degrees below their own hairline, millimetres off the skin on a head of common size, so they
fit any brow). Hair waves together: each drawn line is a bundle of hanks that swing with it and part a little toward the end (`bundle`); one wave runs through all of them, which is what makes hair of it and not strips.
long, tall, curl, full: shares of the length of the tail, of how thick it lies, of the curl's width and of the number of hanks; low: where it is tied, degrees down from the crown; crown: how much higher the hair on top stands, metres; cap: full-curls.py; beard: dict(at=function, long=metres, hairs=how many), a short wild one that goes with the jaw.
A guess: the lengths. Hide, sinew and plant cord are what the island has for a tie (docs/CLOTHING.md)."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from longcurls import *
from scipy.interpolate import CubicSpline, RegularGridInterpolator

BURNT = dict(root=[.0030, .0019, .0014], tip=[.0460, .0195, .0100], sheen=[.30, .235, .19], a=[.012, .012, .016])          # near black at the root, copper where sun and salt have had it longest


def drawn_lines():
    D = json.load(open(os.path.splitext(os.path.abspath(__file__))[0] + '.json')); V = D['off']; f = RegularGridInterpolator((V['th'], V['az']), np.array(V['off'], float), bounds_error=False, fill_value=None)
    return D['lines'], lambda u: (lambda a, t: f(np.c_[np.clip(t / DEG, 0, 105).ravel(), (np.abs(a) / DEG).ravel()]).reshape(np.shape(t)))(*angles(u)) / 1000


def beard_on(P, b):
    """b['at'] says how close the beard stands at a place of his own face (x, y, z in millimetres from between the pupils); short_beard() asks by places on the shared head"""
    t = cKDTree(P.face['at']); own = P.face['own']
    def close(q): d, i = t.query(q, k=4); w = 1 / (d + 1e-5); w /= w.sum(1, keepdims=True); return b['at'](*(own[i] * w[..., None]).sum(1).T)
    return dict(b, own=close)


def over_ear(g):
    """the way hair lies underneath: back to the tie, but in front apart from the middle, to its own side first"""
    def way(s, p, n, aa, th, v):
        b = g - n * (n @ g)[:, None]; c = np.cross(b, n); own = np.where(angles(n)[0] > 3 * DEG, 1., -1.) * np.sign(c[:, 0]); return b + c * (own * 1.9 * S(80, 34, aa) * S(95, 60, th))[:, None]
    return way


def grow(P, look={}, long=1., tall=1., curl=1., full=1., low=107., cap=None, seed=6100, beard=None, crown=0., **opt):
    LINES, off = drawn_lines()
    def make(cap):
        g = direction(np.array([180 * DEG]), np.array([low * DEG]))[0]; back = over_ear(g)
        s = Long(P, part=.003, crooked=.004, tall=2.2 * tall, curl=.0140 * curl, back=.30, hang=.17, cap=cap, seed=seed, flow=back, stir=.7, onset=(.004, .040)); s.loft, s.lie_over = .80, 1.05; K, C, H, M, F, r = s.K, s.C, s.H, s.M, s.F, s.r
        deep = lambda w: np.maximum(H.rad(w), H.rad(w, True)); s.volume = lambda u: K * tall * off(u)
        A = H.on_scalp(direction(np.array([0.]), np.array([44 * DEG])))[0]; B0 = H.on_scalp(g[None])[0]
        o = dict(part=(A, B0), to=g, thick=np.array([[0, .0022], [.009, .0120], [.022, .0165], [.05, .0180], [.10, .0180], [.6, .0170]]) * [1, tall], turn=(-.02, -.01)); P.groom = o; n0 = unit(g + UP * .02); at = B0 + n0 * .0225 * K

        def clear(y, least=.0008):
            w = y - C; d = np.linalg.norm(w, axis=1); w = w / d[:, None]; d = np.maximum(d, deep(w) + least)
            if cap: d = mix(d, np.minimum(d, H.rad(w) + .0036 * K), S(-.010, .001, s.over(y)))
            z = C + w * d[:, None]; lo = z[:, 1] < C[1] - .055 * K
            if lo.any(): z[lo] = H.lift(z[lo], .0022)[0]
            return z

        def line(l, side=1):
            q = np.array(l['at'], float); az = q[:, 0] * side * DEG; w = direction(az, H.hairline(az) + q[:, 1] * DEG); X = C + w * (H.rad(w) + q[:, 2] * .001 * K * (tall if l['kind'] == 'hank' else 1.))[:, None]; k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]
            return resample(CubicSpline(k / k[-1], X)(np.linspace(0, 1, 400)), 160)[0], k[-1], unit(X[:1] - C)[0]
        t = np.linspace(0, 1, 160)

        def bundle(l, sd, side=1, much=1., far=1):
            """one drawn line and what goes with it: hanks that swing in the same wave, a little sooner or later, higher or lower, and part toward the end"""
            u = np.random.default_rng(sd); x, L, q = line(l, side); wide = l['wide'] * .001 * K; hank = l['kind'] == 'hank'; sg = .024 * K / L * 160 if hank else 4.; slow = gaussian_filter1d(x, sg, axis=0, mode='nearest'); slow = slow + (x[0] - slow[0]) * (1 - t[:, None]) ** 6 + (x[-1] - slow[-1]) * t[:, None] ** 6; dev = x - slow; T = unit(gaussian_filter1d(np.gradient(x, axis=0), 2, axis=0, mode='nearest')); N = unit((x - C) * [1, .7, 1]); N = unit(N - T * dot(N, T)); B = np.cross(T, N)
            n = max(int(round(l['hanks'] * much * (1.0 if hank else .8))), 2); away = l.get('edge', 0) * (-1. if np.mean([p[0] for p in l['at']]) * side > 0 else 1.)          # edge: a lock that runs along the face spreads to the far side of its line, never over the skin
            for c in range(n):
                p0 = (2 * (c + .5) / n - 1) * u.uniform(.7, 1.1); d0, d1 = p0 * .75 + u.normal(0, .22), p0 * 1.15 + u.normal(0, .45); k_ = abs(away); d0, d1 = (mix(d, np.sign(away) * abs(d) * 1.25, k_) for d in (d0, d1)); lag = u.normal(0, (.0060 if hank else .0100) * K) / L; a_ = u.uniform(.75, 1.22) * 1.18 if hank else u.uniform(.70, 1.30); dv = np.stack([np.interp(t - lag, t, dev[:, i]) for i in range(3)], 1) * a_; lam = u.uniform(.030, .050) * K; amp = u.uniform(.0004, .0014) * K
                y = slow + dv + B * ((d0 * (1 - t) + d1 * t) * wide * (1 if hank else .5 + 1.9 * t) + amp * np.sin(TAU * L * t / lam + u.uniform(0, TAU)) * S(0, .15, t))[:, None]; lay = u.uniform(.70, 1.04) if hank else u.uniform(.96, 1.04); lo = l['low'] if hank else .35
                w = y - C; d = np.linalg.norm(w, axis=1); w = w / d[:, None]; b = H.rad(w); rise = lo + (1 - lo) * S(0, .020 * K / L, t) if lo < 1 else 1.; y = clear(C + w * (b + np.maximum(d - b, .001 * K) * lay * rise)[:, None])
                i0 = 0 if lo == 0 else int(160 * u.uniform(0, .14 if hank else .05)); i1 = int(160 * (u.uniform(.70, 1.) if hank else u.uniform(.82, 1.))); y_ = y[i0:i1]; m = len(y_); z = np.linspace(0, 1, m); w = unit(y_ - C); N_ = unit(gaussian_filter1d(N[i0:i1] + w, 3, axis=0, mode='nearest')); e = unit(np.diff(y_[::3], axis=0)); ang = np.arccos(np.clip((e[1:] * e[:-1]).sum(1), -1, 1)).sum()
                k0, f0 = M.nl, F.nl; W = K * (u.uniform(.0016, .0042) if hank else u.uniform(.0005, .0011)); rows = int(np.clip(ang / (.34 if hank else .32) + 5, 9, 21 if hank else 20)); slim = lambda m: (lambda z: (.16 + .84 * S(0, .16, z)) * (1 - .72 * S(.58, 1., z) ** 1.3))(np.linspace(0, 1, m)); ly = 4 + 3 * lay
                swing = gaussian_filter1d(dv[i0:i1], 2, axis=0, mode='nearest'); swing = unit(swing + N_ * 1e-4)
                if hank and W > .0031 * K: R_.card(M, H, y_, u.choice(W_.BIG, p=(.34, .28, .22, .16)), W, rows, out=N_, turn=False, bulge=.46, round_=.80, across=2, bends=.62, roll=u.normal(0, .20), mirror=u.random() < .5, layer=ly, thin=slim(m))
                else: R_.card(M, H, y_, u.choice(W_.THIN), W, rows, bend=swing, mirror=u.random() < .5, layer=ly, thin=slim(m))
                for j in range(2 + int(u.random() < .25) if hank else 1):          # thinner strands that have left it: beside it, a little out of step
                    sg_ = (-1) ** j; e_ = z ** 1.4 * u.normal(0, .0050 if hank else .0040) * K; y2 = clear(y_ + swing * (np.sin(z * TAU * L / (.045 * K) + u.uniform(0, TAU)) * .0010 * K)[:, None] + B[i0:i1] * (sg_ * max(W, .003 * K) * u.uniform(.45, 1.15) * S(0, .2, z) + e_)[:, None] + N_ * ((.0006 + u.uniform(0, .0030) * z) * K)[:, None]); m2 = int(m * u.uniform(.72, 1.))
                    R_.card(M, H, y2[:m2], u.choice(W_.THIN), K * (u.uniform(.0014, .0026) if hank else u.uniform(.0006, .0010)), max(int(rows * .75 * m2 / m), 7), bend=swing[:m2], mirror=u.random() < .5, layer=ly + 1, thin=slim(m2))
                if u.random() < (.18 if hank else .7): a, b = int(m * u.uniform(0, .35)), int(m * u.uniform(.7, 1.)); y3 = clear(y_ + N_ * ((.0010 + z ** 1.2 * u.uniform(.001, .009)) * K)[:, None] + B[i0:i1] * ((u.normal(0, .0040) + z ** 1.5 * u.normal(0, .009)) * K)[:, None])[a:b]; R_.card(M, H, y3, u.choice(W_.FEW), K * (u.uniform(.0014, .0026) if hank else u.uniform(.0006, .0012)), max(int(rows * .85), 8), bend=swing[a:b], mirror=u.random() < .5, layer=9)
                if far and c % 2 == 0: R_.card(F, H, y_, u.choice(W_.BIG[:3]), W * (1.9 if hank else 1.6), max(rows // 2, 6), out=N_, turn=False, bulge=.4, round_=.7, across=2, mirror=u.random() < .5, layer=ly, thin=slim(m))
                s.locks.append((k0, M.nl, q, x, f0, F.nl, 1.)); [(m_.deep.update({j: float(u.choice([.10, .26, .55, 1.], p=[.30, .27, .20, .23]) if hank else u.choice([.25, .6, 1.], p=[.35, .35, .30]))})) for m_, a, b in ((M, k0, M.nl), (F, f0, F.nl)) for j in range(a, b)]; lit.append(l['lit'] * float(u.choice([.05, .16, .36, 1.05], p=[.42, .30, .18, .10]) if hank else u.choice([.03, .16, .60], p=[.42, .38, .20])))
        ok = lambda q: (q @ g < .975) & ~((s.az(q) > 70) & (s.az(q) < 104) & (s.th(q) > 78)); s.mat = (.0006, .05); lit = []; s.bed(200 if cap else 130, .0, 4.5); s.brow(60 if cap else 110)
        for m in (M, F): m.along[:] = [a * .12 for a in m.along]          # what lies on the skin has seen no sun: dark to its end, or it shone through the rest in orange patches
        M.deep, F.deep = {}, {}          # which hanks lie deep: most of the mass is dark, and the light runs over a few of them (groom.write)
        shown = lambda X: [i for i, x in enumerate(X) if s.on_ear(unit(x[:-9] - C)).mean() < .16]          # over the top of the ear, not across it
        say = lambda t: print('  ', t, M.k) if os.environ.get('SAY') else None; say('bed')
        # underneath: dark hanks, back to the tie; they are what shows in the gaps
        for n, sd, th, big, slip, one, w, inside, amp, wide in ((24, 41, .45, 1.1, .0, .0, .0088, 4., .0060, (.18, .30)), (32, 51, .72, 1.1, .6, .2, .0076, 5., .0080, (.20, .34))):
            q = s.places(n * full, seed + sd, inside, 3.5, ok=ok); u = np.random.default_rng(seed + sd + 1); X = s.drawn(q, o, at, n0, seed + sd + 2, th, amp, lam=.050, spread_=.0085)
            for i in shown(X): ln = len(X[i]) * .005 * K; s.clump(i, q[i], X[i], ln * .55 + .02 * K, .0118 * K * u.uniform(*wide), s.turn * .75, .9 * th, seed + sd, big, slip, one, w * (.8 + .4 * u.random()), far=1, layer=2 + th * 2, fine=.50, v=(.03, .90), flat=float(u.uniform(.30, .60))); lit.append(.10)
        say('under')
        first = len(s.locks); of = {}
        for j, l in enumerate(LINES):
            for side in ((1, -1) if l['both'] else (1,)):
                k = len(s.locks); bundle(l, seed + 700 + 13 * j + (side < 0), side, full if l['kind'] == 'hank' else 1.)
                if l['kind'] == 'curl': a = np.mean([p[0] for p in l['at']]) * side; of.update({i: 5 if a > 0 else 4 for i in range(k, len(s.locks))})
        say('lines')
        # behind the tie: a bush of open curls, none of them long
        n = int(35 * full); u = np.random.default_rng(seed + 81); L = K * long * u.uniform(.060, .118, n); R = s.curl * u.uniform(.58, 1.05, n); turn = s.turn * .85 * (R / s.curl) ** .5; X = s.tail(at, unit(n0 + UP * .30), L, R, turn, seed + 82, fan=3.0, held=.0150); t0 = len(s.locks)
        for i in range(n): s.clump(i, n0, X[i], L[i] * .8, R[i], turn[i], .4 + .7 * u.random(), seed + 83, 1.3, 1.6, 1.1, .0060, layer=7, fine=.42, flat=float(u.uniform(.7, 1.)), own=1.4, neck=.55); lit.append(float(u.choice([.03, .09, .20, .42], p=[.40, .30, .20, .10])))          # nearly as dark as the rest: with more sun in it the tail hung there like another man's hair
        t1 = len(s.locks); [m_.deep.update({j: float(u.choice([.14, .30, .60], p=[.42, .36, .22])) for l in s.locks[t0:t1] for j in range(*((l[0], l[1]) if m_ is M else (l[4], l[5])))}) for m_ in (M, F)]; say('tail')          # and dark between its curls
        s.thong(at, n0, .0125, turns=3.2, tab=()); s.ends_of_hide(at, n0, .0125, X, R, [(.0042, .066, 1, 38, 76), (.0040, .042, 1, 92, 118)])          # both on his left, crossing, as on the side portrait
        # short ones in the nape that never reached the hide
        s.flow, s.loft, s.stir = None, 1., 1.; s.sideburn(); az = r.uniform(120, 240, 26); q = direction(((az + 180) % 360 - 180) * DEG, (H.hairline(((az + 180) % 360 - 180) * DEG) / DEG - r.uniform(1., 9., 26)) * DEG); L = K * r.uniform(.035, .085, 26); X, _ = s.fall(q, L, r.uniform(.3, .9, 26), L * 0 + .0075 * K, L * 0 + s.turn * .7, seed + 93, own=.5, rise=.02)
        for i in range(26): s.clump(i, q[i], X[i], L[i], .0075 * K, s.turn * .7, .5, seed + 94, 0, 1.8, 1.3, .0038, far=0, layer=6); lit.append(.25)
        lit_ = {}; pale = np.random.default_rng(seed + 96); [lit_.update({(0, j): f for j in range(l[0], l[1])}) or lit_.update({(1, j): f for j in range(l[4], l[5])}) for l, f in zip(s.locks, lit)]
        for f_, m in enumerate((M, F)): m.along[:] = [np.clip(lit_.get((f_, j), .10) * float(pale.uniform(.8, 1.2)) * (.10 * S(.05, .30, np.asarray(a)) + .90 * np.asarray(a) ** 1.8), 0, 1) if (f_, j) in lit_ else a for j, a in enumerate(m.along)]
        # the haze round it: single hairs, a few together, that stand off with the light between them
        s.flow = back; q = s.places(22 * full, seed + 65, 5., 5., ok=ok); q = q[(s.th(q) > 14)]; u = np.random.default_rng(seed + 67); X = s.drawn(q, o, at, n0, seed + 66, 1.30, .0135, lam=.045)
        for i in shown(X):
            x = X[i]; k = max(int(len(x) * u.uniform(.35, .75)), 10); x = x[:k]; e = np.linspace(0, 1, k)[:, None]; side = unit((x[0] - C) * [1., .35, .35]); ax = gaussian_filter1d(x + (unit(x - C) * .4 + side * .6) * e ** 1.5 * u.uniform(.008, .026) * K + UP * (e * (1 - e)) * u.uniform(-.02, .008) * K, 2.5, axis=0, mode='nearest'); x, _, N, B, wd, a_, fl, z, _ = s.wind(ax, (len(ax) - 1) * .005 * K, K * u.uniform(.0035, .0085), K * u.uniform(.075, .150), u.uniform(0, TAU), 1 if u.random() < .5 else -1, .9, seed + 5200 + i); c = x + (B * np.sin(a_)[:, None] + N * (np.cos(a_) * fl)[:, None]) * wd[:, None]
            for _ in range(int(u.integers(1, 4))): R_.wire(M, clear(c + (B * u.normal(0, .0011) + N * u.normal(0, .0011)) * K * z[:, None] ** .6 + B * (u.normal(0, .0040) * K * z ** 3)[:, None], .0005), u.uniform(.000040, .000070), 20, H=H, layer=8)
        q = s.places(46, seed + 95, 3., 6.); X = s.drawn(q, o, at, n0, seed + 96, 1.28, .0120, lam=.045); s.wisps([x[:max(int(len(x) * r.uniform(.25, .8)), 8)] for x in X], (.0012, .0024), W_.FEW, (.0020, .0070), (.035, .06), 13, 9, 5000); s.young(110); say('haze')
        if cap: s.brim(80, to=56.)
        hairs = int(beard.get('hairs', 1900)) if beard else 0; s.down(min(max(int((61500 - hairs * 6 - M.k) / 10), 60), 600)); say('down')
        if crown:          # the hair on top stands higher, the sides stay where they are; what lies on the skin stays on it
            for m in (M, F):
                for i, X in enumerate(m.p): w = X - C; d = np.linalg.norm(w, axis=1); w = w / d[:, None]; up = S(66, 24, np.degrees(np.arccos(np.clip(w[:, 1], -1, 1)))) * S(.0006, .0046, d - H.rad(w)); m.p[i] = X + UP * (crown * K * up)[:, None]
        E = [l[3][-1] - C for l in s.locks]; grp = np.zeros(len(E), int)
        for i in range(t0, t1): grp[i] = 1 if E[i][0] < -.013 * K else 3 if E[i][0] > .013 * K else 2
        for i, v in of.items(): grp[i] = v
        if beard:          # single short hairs that go with the jaw, on a guide of their own (close-curls.py); dark to the end: with more of the sun in them they shone grey-brown on the lit cheek
            import importlib.util as iu; q_ = iu.spec_from_file_location('close_curls', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'close-curls.py')); cc = iu.module_from_spec(q_); q_.loader.exec_module(cc)
        y = (at[1] - C[1]) / K; s.guides(grp, y0=[0, y + .004, y + .004, y + .004, .020, .020])
        if beard: P.G.append(P.G[0] + [0, .001, 0]); b0 = len(M.along); cc.short_beard(P, beard_on(P, beard), hairs, guide=len(P.G) - 1); M.along[b0:] = [x * .01 for x in M.along[b0:]]
        s.save({**BURNT, **look}, hold=2.4, tight=.20, give=(.07, 1.3), nb=[0, 0, 1, 2, 1, 2, 2, 3, 4, 4, 5, 5]); P.long = s
    twice(P, make, cap)
