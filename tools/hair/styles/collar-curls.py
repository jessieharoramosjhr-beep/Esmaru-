"""Curls grown out to the collar. Jessie, 25 Dec 2026: "Also do these hairstyles for Mateo as well [...] that way there's a hair growth system in the game", "Use the research on
Castilian hair, and his hair texture to build this". The length and the outline follow the pictures Jessie picked; the texture is his own (dark-curls.py), some months later.
What it is: 17 to 25 centimetres on top (the longest 27), 10 to 20 at the sides, 8 to 16 in the nape, all of it ending near the collar. Waves begin a finger's breadth off the skin and run on
to the ends. No parting: a hand has gone through it from the brow back and to one side, and over the crest it lies as thick as anywhere. The locks that used to fall on the brow now reach
the cheekbone and are pushed aside with the rest; two at his left temple and one at his right have come back. The ears are covered. The nape is closer than the sides, and the ends gather at the
collar in thick loose curls; about a third of them turn up and out.
Research (docs/research/CASTILIAN-FACES.md, "Hair and beard"): long hair was usual in Spain until 1529 (A13); near the end of the century it was worn long and curling round the face
(A14); long curls on a great captain (A15). Cut with shears, so the ends are blunt and uneven by a centimetre or two; no short sides, no shaved nape.
A guess: how many centimetres it is (nobody wrote that down), the hand pushed through it, and that the ends turn out (hair of this curl does where a collar stops it).
long, tall, curl, full: shares of the length, of how far it stands off the head, of the curl's width and of the number of locks; part: metres to the person's own left; cap: full-curls.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from longcurls import *

FALLEN = ((37, 6, .185, .22, .90, .85), (50, 6, .150, .12, .80, .75), (-50, 6, .145, .06, .85, .80))      # two on his left that reach the cheekbone, one at the right temple


def grow(P, look={}, long=1., tall=1., curl=1., full=1., part=.030, cap=None, seed=3100, **opt):
    def make(cap):
        def pushed(s, p, n, aa, th, v):
            """no parting: a hand has gone through it from the forehead back and to one side; the first centimetres stand up off the brow"""
            w = S(16, 3, s.H.hairline(angles(n)[0]) / DEG - th) * S(74, 50, aa); return v * np.stack([1 - .25 * w, 0 * w + 1, 0 * w + 1], 1) + w[:, None] * np.array([0, .10, -.45])
        s = Long(P, part=part, crooked=.004, tall=1.08 * tall, curl=.0116 * curl, back=1.10, cap=cap, seed=seed, flow=pushed, hang=.34, crack=.036); K, C, H, r = s.K, s.C, s.H, s.r; s.lies, s.hug = (.012, .045), .8
        def lengths(q, sd, layers=0.):
            """twenty to twenty-five centimetres on top, less at the sides and in the nape, as last year's cut has left it; and all of it cut at the collar"""
            u = np.random.default_rng(sd); n = len(q); az = s.az(q); th = s.th(q); nape = S(100, 145, az) * S(80, 120, th); side = S(45, 85, th) * (1 - nape); L = K * long * (.255 - .050 * side - .075 * nape) * u.uniform(.86, 1.08, n) * (1 - layers * u.uniform(.3, 1., n)); y = K * (np.interp(az, [0, 55, 80, 100, 120, 140, 180], [-.050, -.070, -.090, -.112, -.128, -.134, -.134]) - .16 * (long - 1) + u.normal(0, .014, n) + .012 * s.n[1](q)); R, turn = s.bend(q, u); return L, y, R, turn
        flip = lambda q, sd: (lambda u: u.uniform(.1, .6, len(q)) * (u.random(len(q)) < .35))(np.random.default_rng(sd)) * S(85, 135, s.az(q))
        s.bed(270, .0, 5.); s.brow()
        for n, sd, lay, big, slip, one, w, inside, layers in ((64, 41, (.24, .55), 1.4, .4, 0., .0064, 6., .10), (114, 51, (.60, .94), 1.5, 1.6, .8, .0058, 5., .06), (82, 61, (.90, 1.10), 1.3, 1.9, 1.7, .0048, 7., .14)):
            q = s.places(n * full, seed + sd, inside, 6.); u = np.random.default_rng(seed + sd + 1); lay_ = u.uniform(*lay, len(q)) * (.55 + .45 * S(3, 14, s.inn(q))); L, y, R, turn = lengths(q, seed + sd + 2, layers); a = s.az(q); X, Z = s.fall(q, L, lay_, R, turn, seed + sd + 3, floor=y, side=np.interp(a, [40, 70, 100, 130], [-.25, -.45, -.30, -.05]), flip=flip(q, seed + sd + 4))
            for i in range(len(q)): s.clump(i, q[i], X[i], Z[i], R[i], turn[i], lay_[i], seed + sd, big, slip, one, w, layer=3 + lay_[i] * 3, fine=.60 if sd == 41 else .37)
        # over the crest, where the hair goes apart to both sides, as much of it lies as anywhere: it comes from in front and goes back over the crown
        k = 26; u = np.random.default_rng(seed + 65); z = u.uniform(-.030, .066, k) * K; p = np.stack([s.seam(C[2] + z) + u.uniform(-.012, .024, k) * K, z * 0 + .10 * K, z], 1); q = unit(p); lay_ = u.uniform(.60, .98, k) * (.6 + .4 * S(3, 14, s.inn(q))); L, y, R, turn = lengths(q, seed + 66); X, Z = s.fall(q, L * u.uniform(.7, 1., k), lay_, R, turn, seed + 67, own=.24, rise=.030, floor=y)
        for i in range(k): s.clump(i, q[i], X[i], Z[i], R[i], turn[i], lay_[i], seed + 68, 1.2, 1.8, 1.4, .0052, layer=3 + lay_[i] * 3, neck=.12)
        q = s.places(100 if cap else 210, seed + 71, .6, 4., till=9.); u = np.random.default_rng(seed + 73); a = S(1, 8, s.inn(q)); lay_ = .16 + .40 * a; L, y, R, turn = lengths(q, seed + 72); L = L * (.30 + .45 * a) * u.uniform(.6, 1.2, len(q)); X, Z = s.fall(q, L, lay_, R * .7, turn, seed + 74, own=.26, floor=y)
        for i in range(len(q)): s.clump(i, q[i], X[i], Z[i], R[i] * .7, turn[i], lay_[i], seed + 75, 0, 1.2 + a[i], .6, .0050 * (.7 + .3 * a[i]), far=0, layer=6)
        s.whorl(14 if cap else 44); s.settle()
        s.fallen(FALLEN, 85)
        if cap: s.brim(170)
        q = s.places(100, seed + 91, 4., 8.); u = np.random.default_rng(seed + 92); L, y, R, turn = lengths(q, seed + 93); X, _ = s.fall(q, L * u.uniform(.4, .95, len(q)), u.uniform(.9, 1.4, len(q)), R, turn, seed + 94, own=.4, floor=y); s.wisps([x for x in X if s.off_face(x)], (.0014, .0026), W_.FEW, (.002, .008), (.05, .08), 14, 9, 5000); s.young(230)

        s.down(min(max(int((61500 - P.M.k) / 10), 40), 900))
        E = np.array([l[3][-1] - C for l in s.locks]); G = np.array([np.arctan2(e[0], e[2] + .02 * K) / DEG for e in E]); low = E[:, 1] < -.050 * K; of = np.where(G < 0, np.where(G > -75, 1, np.where(G > -125, 2, 3)), np.where(G > 125, 4, np.where(G > 75, 5, 6))) * low; s.guides(of, y0=-.020); s.save(look, hold=3.2, tight=.24, give=(.045, 1.), nb=[0, 0, 1, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 6]); P.long = s
    twice(P, make, cap)
