"""Big loose curls caught low in the nape with a strip of hide, most of the front fallen out of it again. Halen Reed's, for anyone (Jessie, 29 Dec 2026, of his model: "Make sure to add his beard
style, his hairstyle [...] add that to the character customization as something that is interchangeable"). From Jessie's sheet of him (docs/HALEN.md).
What it is: he ties it himself, without a mirror and without a comb, and it was never cut by anyone else. It goes apart near the middle, stands two to three centimetres off the head and runs back in
thick, winding hanks over the tops of the ears; the ears show. The hide holds only what reaches it: a short bushy tail of open curls. Round the face, at the temples and over the ears a good two dozen
curls have come away, each its own length and width, and a haze of single hairs stands round all of it. Ten summers beside the sea have burnt the ends copper; the roots are nearly black.
How it is drawn back: tied-curls.py; its curls: longcurls.py. Here the hair is thicker, the waves are deeper and the front is loose.
long, tall, curl, full: shares of the length of tail and loose curls, of how thick it lies, of the curl's width and of the number of locks; low: where it is tied, degrees down from the crown; cap: full-curls.py; beard: dict(at=function, long=metres, hairs=how many), a short wild one that goes with the jaw.
A guess: the lengths. Hide, sinew and plant cord are what the island has for a tie (docs/CLOTHING.md)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from longcurls import *

BURNT = dict(root=[.0008, .0006, .0005], tip=[.036, .0152, .0072], sheen=[1.25, .88, .62], a=[.012, .012, .016])          # near black at the root, copper where sun and salt have had it longest
# degrees from the middle, degrees behind the line, length, how far it leans away from the face, how wide it winds, how much hair one turn takes
LOOSE = ((16, 9, .150, .55, .95, .80), (27, 14, .185, .42, 1.15, .95), (36, 7, .120, .50, .85, .70), (44, 17, .165, .26, 1.15, .95), (53, 8, .135, .30, .95, .75), (61, 18, .145, .24, 1.10, .85), (69, 9, .110, .22, .85, .70), (77, 20, .135, .26, 1.05, .80), (84, 12, .120, .40, .95, .75), (-13, 12, .165, .60, 1.05, .85), (-24, 7, .125, .52, .85, .70), (-33, 16, .165, .30, 1.15, .95), (-42, 8, .140, .42, .95, .80), (-51, 18, .180, .32, 1.15, .90), (-59, 7, .115, .26, .85, .70), (-67, 17, .150, .24, 1.10, .88), (-75, 10, .125, .30, .90, .75), (-83, 20, .135, .28, 1.05, .80))



def beard_on(P, b):
    """b['at'] says how close the beard stands at a place of his own face (x, y, z in millimetres from between the pupils); short_beard() asks by places on the shared head"""
    t = cKDTree(P.face['at']); own = P.face['own']
    def close(q): d, i = t.query(q, k=4); w = 1 / (d + 1e-5); w /= w.sum(1, keepdims=True); return b['at'](*(own[i] * w[..., None]).sum(1).T)
    return dict(b, own=close)


def grow(P, look={}, long=1., tall=1., curl=1., full=1., low=119., cap=None, seed=6100, beard=None, **opt):
    def make(cap):
        g = direction(np.array([180 * DEG]), np.array([low * DEG]))[0]; back = lambda s, p, n, aa, th, v: g - n * (n @ g)[:, None]
        s = Long(P, part=.003, crooked=.004, tall=1.68 * tall, curl=.0118 * curl, back=.30, hang=.17, cap=cap, seed=seed, flow=back, stir=.7, onset=(.004, .040)); s.loft, s.lie_over = .80, 1.05; K, C, H, r = s.K, s.C, s.H, s.r
        A = H.on_scalp(direction(np.array([0.]), np.array([44 * DEG])))[0]; B = H.on_scalp(g[None])[0]; bump = lambda u: np.clip(1 + (.16 + .16 * S(.90, .50, u[:, 1])) * (s.n[6](u) + .5 * s.n[1](u)), .55, 1.5) * (np.where(s.over(C + u * .1 * K) > -.004, .30, 1.) if cap else 1.)
        o = dict(part=(A, B), to=g, thick=np.array([[0, .0022], [.009, .0150], [.022, .0208], [.05, .0226], [.10, .0215], [.6, .0190]]) * [1, tall], turn=(-.02, -.01), press=bump); P.groom = o; n0 = unit(g + UP * .02); at = B + n0 * .0225 * K
        ok = lambda q: (q @ g < .975) & ~((s.az(q) > 70) & (s.az(q) < 104) & (s.th(q) > 78)); s.mat = (.0006, .05); s.bed(200 if cap else 185, .0, 4.5); s.brow(60 if cap else 110)
        for m in (P.M, P.far): m.along[:] = [a * .18 for a in m.along]          # what lies on the skin has seen no sun: dark to its end, or it shone through the rest in orange patches
        shown = lambda X: [i for i, x in enumerate(X) if s.on_ear(unit(x[:-9] - C)).mean() < .16]          # over the top of the ear, not across it
        say = lambda t: print('  ', t, P.M.k) if os.environ.get('SAY') else None
        for n, sd, th, big, slip, one, w, inside, amp, wide in ((26, 41, .50, 1.1, .2, .0, .0078, 5., .0055, (.30, .50)), (62, 51, .86, 1.25, 1.4, .6, .0060, 4., .0085, (.45, .80)), (46, 61, 1.10, 1.1, 1.9, 1.2, .0046, 5., .0100, (.55, 1.0))):
            q = s.places(n * full, seed + sd, inside, 3.5, ok=ok); u = np.random.default_rng(seed + sd + 1); X = s.drawn(q, o, at, n0, seed + sd + 2, th, amp, lam=.058, spread_=.0085)
            for i in shown(X): ln = len(X[i]) * .005 * K; s.clump(i, q[i], X[i], ln * .55 + .02 * K, s.curl * u.uniform(*wide), s.turn * .85, .9 * th, seed + sd, big, slip, one, w * (.8 + .4 * u.random()), layer=3 + th * 3, fine=.50, v=(.03, .90), flat=float(u.uniform(.30, .70)))
        say('drawn')
        # what does not reach the hide: shorter curls all over the front and the sides, that go back with the rest and spring up out of it
        q = s.places(46 * full, seed + 71, 3., 4., till=44., ok=ok); u = np.random.default_rng(seed + 73); X = s.drawn(q, o, at, n0, seed + 72, 1.12, .0110, lam=.050)
        for i in shown(X): k = max(int(len(X[i]) * u.uniform(.30, .75)), 8); s.clump(i, q[i], X[i][:k], k * .005 * K, s.curl * u.uniform(.55, .95), s.turn * .75, 1., seed + 75, .4, 1.9, 1.2, .0046, far=int(i % 2 == 0), layer=6, neck=.12, flat=float(u.uniform(.5, .95)))
        q = s.places(90 if cap else 120, seed + 77, .4, 2.4, till=7.5, ok=ok); u = np.random.default_rng(seed + 78); X = s.drawn(q, o, at, n0, seed + 79, .45, .0030, skin=.0007)
        for i in shown(X): side_ = s.az(q[i:i + 1])[0] > 56; k = max(int(len(X[i]) * u.uniform(.25, .6)), 8); s.clump(i, q[i], X[i][:k], k * .005 * K + .05 * K, s.curl * .35, s.turn * .8, .4, seed + 80, 0, 1.4, .5, .0030 if side_ else .0046, far=0, layer=6, neck=.08, flat=.2)
        # and all round the sides and the back: ends that broke or slipped out, each sprung up into a curl of its own that stands off the rest. They are the outline one sees against the light (Jessie's sheet from behind)
        q = s.places(24 * full, seed + 61, 9., 8., ok=ok); u = np.random.default_rng(seed + 63); X = s.drawn(q, o, at, n0, seed + 62, 1.30, .0125, lam=.050); out_ = lambda x: x + unit(x - C) * (np.linspace(0, 1, len(x))[:, None] ** 1.6 * u.uniform(.018, .042) * K)
        for i in shown(X): k = max(int(len(X[i]) * u.uniform(.30, .62)), 9); s.clump(i, q[i], out_(X[i][:k]), k * .005 * K * .75, s.curl * u.uniform(.65, 1.15), s.turn * u.uniform(.60, .85), 1., seed + 64, 0, 1.6, .8, .0032, far=int(i % 3 == 0), layer=6, neck=.12, flat=float(u.uniform(.7, 1.)))
        # thin, open curls of a few hairs each that stand well off the sides, with light between them: without them the outline is a helmet's (Jessie's face sheet)
        q = s.places(72 * full, seed + 65, 6., 5., ok=ok); q = q[(s.az(q) > 32) & (s.th(q) > 34)]; u = np.random.default_rng(seed + 67); X = s.drawn(q, o, at, n0, seed + 66, 1.34, .0135, lam=.045)
        def fly(x): k = max(int(len(x) * u.uniform(.35, .75)), 10); x = x[:k]; e = np.linspace(0, 1, k)[:, None]; side = unit((x[0] - C) * [1., .15, .35]); return x + (unit(x - C) * .4 + side * .6) * e ** 1.5 * u.uniform(.020, .052) * K + UP * (e * (1 - e)) * u.uniform(-.01, .03) * K
        for i in shown(X):          # each three to five single hairs that keep together and part toward the end; as strips of the strand picture they broke up into specks against the light
            ax = gaussian_filter1d(fly(X[i]), 2.5, axis=0, mode='nearest'); x, _, N, B, wd, a_, fl, z, _ = s.wind(ax, (len(ax) - 1) * .005 * K, K * u.uniform(.0055, .0125), K * u.uniform(.060, .115), u.uniform(0, TAU), 1 if u.random() < .5 else -1, .9, seed + 5200 + i); c = x + (B * np.sin(a_)[:, None] + N * (np.cos(a_) * fl)[:, None]) * wd[:, None]
            for _ in range(int(u.integers(2, 5))): R_.wire(s.M, s.clear(c + (B * u.normal(0, .0011) + N * u.normal(0, .0011)) * K * z[:, None] ** .6 + B * (u.normal(0, .0030) * K * z ** 3)[:, None], .0005), u.uniform(.000050, .000085), 17, H=H, layer=8)
        say('front')
        s.settle(.0026, .22, .66); s.settle(.0016, .11, .82)
        # behind the tie: a bush of open curls, none of them long
        n = int(40 * full); u = np.random.default_rng(seed + 81); L = K * long * u.uniform(.080, .160, n); R = s.curl * u.uniform(.80, 1.35, n); turn = s.turn * .85 * (R / s.curl) ** .5; X = s.tail(at, unit(n0 + UP * .30), L, R, turn, seed + 82, fan=2.4, held=.0128); first = len(s.locks)
        for i in range(n): s.clump(i, n0, X[i], L[i] * .8, R[i], turn[i], .4 + .7 * u.random(), seed + 83, 1.3, 1.6, 1.1, .0060, layer=7, fine=.42, flat=float(u.uniform(.7, 1.)), own=1.4, neck=.55)
        say('tail')
        s.thong(at, n0, .0125, turns=3.2, tab=(.0046, .056, .062))
        # what the hand missed and the wind took: the curls round the face and over the ears, short ones in the nape
        s.flow, own, s.loft, s.stir = None, len(s.locks), 1., 1.; s.fallen([(a, b, l * long * float(r.uniform(.92, 1.08)), e, c, t) for a, b, l, e, c, t in LOOSE], 91, .0036, slip=3.4, one=2.2, fine=.30, most=34); s.sideburn()
        az = r.uniform(120, 240, 30); q = direction(((az + 180) % 360 - 180) * DEG, (H.hairline(((az + 180) % 360 - 180) * DEG) / DEG - r.uniform(1., 9., 30)) * DEG); L = K * r.uniform(.035, .085, 30); X, _ = s.fall(q, L, r.uniform(.3, .9, 30), L * 0 + .0075 * K, L * 0 + s.turn * .7, seed + 93, own=.5, rise=.02)
        for i in range(30): s.clump(i, q[i], X[i], L[i], .0075 * K, s.turn * .7, .5, seed + 94, 0, 1.8, 1.3, .0038, far=0, layer=6)
        say('loose')
        # the brow: waves out of the line itself, up, over and to the side, that lie across the corners of the forehead
        u = np.random.default_rng(seed + 97); T = [(sd * float(a + u.normal(0, 1.5)), float(u.uniform(2.5, 9)), float(u.uniform(.070, .125)) * long, float(u.uniform(.75, 1.25)), float(u.uniform(.70, 1.05)), float(u.uniform(.6, .85))) for sd in (1, -1) for a in (8, 15, 22, 29, 36, 43, 50, 57, 64)]; s.fallen(T, 98, .0042, slip=2.2, one=1.4, fine=.36, most=30)
        # the sun has not had every hand of hair alike: most of it is dark to its end, one in five lights up (Jessie's sheet: a dark head with copper in it, not a copper head)
        for m in (P.M, P.far): k = u.choice([.03, .13, .50, 1.], len(m.along), p=[.46, .25, .15, .14]); m.along[:] = [a * b for a, b in zip(m.along, k)]
        # the haze round it
        s.flow = back; q = s.places(100, seed + 95, 3., 6.); X = s.drawn(q, o, at, n0, seed + 96, 1.32, .0120, lam=.045); s.wisps([x[:max(int(len(x) * r.uniform(.25, .8)), 8)] for x in X], (.0012, .0024), W_.FEW, (.0020, .0070), (.035, .06), 13, 9, 5000); s.young(150)
        say('haze')
        if cap: s.brim(80, to=56.)
        hairs = int(beard.get('hairs', 1900)) if beard else 0
        s.down(min(max(int((61500 - hairs * 6 - P.M.k) / 10), 60), 700))
        E = [l[3][-1] - C for l in s.locks]; of = np.zeros(len(E), int)
        for i in range(first, first + n): of[i] = 1 if E[i][0] < -.013 * K else 3 if E[i][0] > .013 * K else 2
        for i, l in enumerate(LOOSE): of[own + i] = 5 if l[0] > 0 else 4
        if beard:          # single short hairs that go with the jaw, on a guide of their own (close-curls.py); dark to the end: with more of the sun in them they shone grey-brown on the lit cheek
            import importlib.util as iu; q_ = iu.spec_from_file_location('close_curls', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'close-curls.py')); cc = iu.module_from_spec(q_); q_.loader.exec_module(cc)
        y = (at[1] - C[1]) / K; s.guides(of, y0=[0, y + .004, y + .004, y + .004, .020, .020]); (P.G.append(P.G[0] + [0, .001, 0]), b0 := len(P.M.along), cc.short_beard(P, beard_on(P, beard), hairs, guide=len(P.G) - 1), P.M.along.__setitem__(slice(b0, None), [x * .01 for x in P.M.along[b0:]])) if beard else None;   s.save({**BURNT, **look}, hold=2.4, tight=.20, give=(.07, 1.3), nb=[0, 0, 1, 2, 1, 2, 2, 3, 4, 4, 5, 5]); P.long = s
    twice(P, make, cap)
