"""The same shoulder-long curls pulled back by hand and tied low in the nape with a leather cord, for work. Jessie, 25 Dec 2026: "Also do these hairstyles for Mateo as well [...] that
way there's a hair growth system in the game", "Use the research on Castilian hair, and his hair texture to build this". The texture is his own (dark-curls.py).
What it is: no comb went through it. Drawn back, his hair keeps a slight wave and lies in soft ridges; it goes over the top of the ear and behind it, and the ear shows. Behind the cord nothing pulls on the curls
any more, so they spring open, 10 to 21 centimetres of them. What is too short to reach the cord, or has been worked loose, hangs at both temples (a long
one from the brow and two short ones at his left, two at his right) and stands off in the nape. In front of the ears the short hair of the temple thins out on the cheek.
Research (docs/research/CASTILIAN-FACES.md, "Hair and beard"): the length is that of A13 to A16 (long until 1529, long curls, hair to the shoulders on a gentleman). How it is drawn
to its tie: tied-back.py and groom.py.
A guess: the tie itself. No source found shows a Castilian of about 1495 with his hair tied back; it is what a man who carries, digs and rows would do with hair this long.
long, tall, curl, full: shares of the length of tail and loose strands, of how thick it lies, of the curl's width and of the number of locks; low: where it is tied, degrees down from the
crown; cap: full-curls.py. The cord needs STRAND16 to draw cords on a curly head."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from longcurls import *

LOOSE = ((27, 15, .225, .10, .75, 1.), (56, 13, .140, .06, .60, .85), (68, 9, .090, .05, .50, .70), (-57, 14, .185, .08, .70, .95), (-69, 10, .115, .05, .55, .75))      # one long one from the brow and two short at his left temple, two at the right: no pair


def grow(P, look={}, long=1., tall=1., curl=1., full=1., low=121., cap=None, seed=4300, **opt):
    def make(cap):
        g = direction(np.array([180 * DEG]), np.array([low * DEG]))[0]; back = lambda s, p, n, aa, th, v: g - n * (n @ g)[:, None]
        s = Long(P, part=.004, crooked=.002, tall=tall, curl=.0118 * curl, back=.10, cap=cap, seed=seed, flow=back, stir=.25); s.loft, s.lie_over = .30, 1.12; K, C, H, r = s.K, s.C, s.H, s.r
        A = H.on_scalp(direction(np.array([0.]), np.array([44 * DEG])))[0]; B = H.on_scalp(g[None])[0]; bump = lambda u: np.clip(1 + (.04 + .15 * S(.90, .50, u[:, 1])) * (s.n[6](u) + .4 * s.n[1](u)), .60, 1.4) * (np.where(s.over(C + u * .1 * K) > -.004, .55, 1.) if cap else 1.)
        o = dict(part=(A, B), to=g, thick=np.array([[0, .0008], [.02, .0052], [.05, .0086], [.09, .0100], [.6, .0106]]), turn=(-.02, -.01), press=bump); P.groom = o; n0 = unit(g + UP * .04); at = B + n0 * .0195 * K
        ok = lambda q: (q @ g < .975) & ~((s.az(q) > 68) & (s.az(q) < 106) & (s.th(q) > 74)); s.tall = 1.6 * tall
        s.mat = (.0004, .03); s.bed(200 if cap else 270, .0, 4.5); s.brow(60 if cap else 110)
        def shown(X, q):
            """the hand has drawn it over and behind the ears: none of it lies across one"""
            return [i for i, x in enumerate(X) if not s.on_ear(unit(x[:-9] - C)).any()]
        for n, sd, th, big, slip, one, w, inside, amp in ((74, 41, .68, 1.3, .3, 0., .0060, 5., .0040), (150, 51, 1.0, 1.5, 1.6, .5, .0048, 4.2, .0060), (84, 61, 1.06, 1.2, 1.9, .9, .0040, 5., .0060)):
            q = s.places(n * full, seed + sd, inside, 3.5, ok=ok); u = np.random.default_rng(seed + sd + 1); X = s.drawn(q, o, at, n0, seed + sd + 2, th, amp)
            for i in shown(X, q): ln = len(X[i]) * .005 * K; s.clump(i, q[i], X[i], ln + .15 * K, s.curl * u.uniform(.30, .50), s.turn, .9 * th, seed + sd, big, slip, one, w * (.8 + .4 * u.random()), layer=3 + th * 3, fine=.42, v=(.03, .86), flat=.10)
        q = s.places(90 if cap else 300, seed + 71, .4, 2.4, till=7.5, ok=ok); u = np.random.default_rng(seed + 73); X = s.drawn(q, o, at, n0, seed + 72, .40, .0018, skin=.0007)
        for i in shown(X, q): side_ = s.az(q[i:i + 1])[0] > 56; k = max(int(len(X[i]) * (u.uniform(.25, .5) if side_ else u.uniform(.35, .8))), 8); s.clump(i, q[i], X[i][:k], k * .005 * K + .2 * K, s.curl * .3, s.turn, .4, seed + 75, 0, 1.4, .5, .0030 if side_ else .0046, far=0, layer=6, neck=.08, flat=.10)
        s.settle(.0008, .24, .55); s.settle(.0004, .11, .80)
        # behind the tie the curls spring open: what is left of each length
        n = int(66 * full); u = np.random.default_rng(seed + 81); L = K * long * u.uniform(.105, .215, n); R = s.curl * u.uniform(.70, 1.30, n); turn = s.turn * (R / s.curl) ** .5; X = s.tail(at, n0, L, R, turn, seed + 82); first = len(s.locks)
        for i in range(n): s.clump(i, n0, X[i], L[i], R[i], turn[i], .4 + .7 * u.random(), seed + 83, 1.5, 1.8, 1.3, .0052, layer=7, fine=.36, flat=float(u.uniform(.6, 1.)), own=1.1, neck=.55)
        s.thong(at, n0, .0094)
        # what the hand missed, or work has pulled out: at the temples, one from the brow, short ones in the nape
        s.flow, own, s.tall, s.loft, s.stir = None, len(s.locks), tall, 1., 1.; s.fallen(LOOSE, 91, .0030); s.sideburn()
        az = r.uniform(138, 222, 16); q = direction(((az + 180) % 360 - 180) * DEG, (H.hairline(((az + 180) % 360 - 180) * DEG) / DEG - r.uniform(1., 7., 16)) * DEG); L = K * r.uniform(.035, .075, 16); X, _ = s.fall(q, L, r.uniform(.3, .9, 16), L * 0 + .006 * K, L * 0 + s.turn * .75, seed + 93, own=.5, rise=.02)
        for i in range(16): s.clump(i, q[i], X[i], L[i], .006 * K, s.turn * .75, .5, seed + 94, 0, 1.5, 1., .0036, far=0, layer=6)
        s.flow, s.tall = back, 1.6 * tall; q = s.places(90, seed + 95, 3., 6.); X = s.drawn(q, o, at, n0, seed + 96, 1.10, .0070); s.wisps([x[:max(int(len(x) * r.uniform(.3, .9)), 8)] for x in X], (.0013, .0024), W_.FEW, (.0006, .0020), (.06, .09), 10, 9, 5000); s.young(300)
        if cap: s.brim(80, to=56.)

        s.down(min(max(int((61500 - P.M.k) / 10), 60), 700))
        E = [l[3][-1] - C for l in s.locks]; of = np.zeros(len(E), int)
        for i in range(first, first + n): of[i] = 1 if E[i][0] < -.018 * K else 3 if E[i][0] > .018 * K else 2
        of[own:own + 3], of[own + 3:own + len(LOOSE)] = 5, 4; y = (at[1] - C[1]) / K; s.guides(of, y0=[0, y - .008, y - .008, y - .008, .012, .012]); s.save(look, hold=2.6, tight=.17, give=(.06, 1.2), nb=[0, 0, 1, 2, 1, 2, 2, 3, 4, 4, 5, 5]); P.long = s
    twice(P, make, cap)
