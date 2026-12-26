"""Curls left to grow to the shoulder. Jessie, 25 Dec 2026: "Also do these hairstyles for Mateo as well [...] that way there's a hair growth system in the game", "Use the research on
Castilian hair, and his hair texture to build this", "At least wavier hair". The length and the way it falls follow the pictures Jessie picked; the texture is his own (dark-curls.py).
What it is: hair let grow to 38 centimetres or so and ending near one height: 24 to 36 on top (the longest 40), 14 to 26 at the sides, 11 to 21 in the nape. So much hangs on every root that it
falls apart near the middle by itself, along a crooked line with hairs across it. At the brow it comes up out of the skin and goes back before it goes over. The first centimetres are nearly
straight; from the temple down less and less hangs below it, and it goes over into long waves and, at the ends, open spirals. A thin lock hangs beside each cheek, no two alike. It reaches the shoulder and rests there: some of it in front, most behind.
What comes down on top of the shoulder lies there and goes no farther; behind and in front of it the ends hang lower.
Research (docs/research/CASTILIAN-FACES.md, "Hair and beard"): hair to the shoulders at the sides was the gentleman's (A16); long hair until 1529 (A13); long and curling round the
face near the end of the century (A14); long curls on a great captain (A15). Cut with shears once, long ago: no two ends at one height.
A guess: the centimetres, and the parting in the middle (the gentleman of A16 wears a fringe instead).
long, tall, curl, full: shares of the length, of how far it stands off the head, of the curl's width and of the number of locks; part: metres to the person's own left; cap: full-curls.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from longcurls import *

FALLEN = ((40, 6, .270, .05, .60, 1.25), (-46, 6, .245, .0, .52, 1.35))      # a lock beside each cheek, no two alike


def grow(P, look={}, long=1., tall=1., curl=1., full=1., part=.010, cap=None, seed=2000, **opt):
    def make(cap):
        def rising(s, p, n, aa, th, v):
            """at the brow it does not lie along the line of the forehead: it comes up out of the skin, goes back for a finger's breadth and only then over to its side"""
            w = S(17, 3, s.H.hairline(angles(n)[0]) / DEG - th) * S(76, 56, aa); return v * np.stack([1 - .45 * w, 1 - .5 * w, 0 * w + 1], 1) + w[:, None] * np.array([0, .16, -.55])
        s = Long(P, part=part, crooked=.0040, tall=.96 * tall, curl=.0122 * curl, back=.80, hang=.35, shirt=(.0165, -.062, -.098), cap=cap, seed=seed, flow=rising, onset=(.006, .052)); K, C, H, r = s.K, s.C, s.H, s.r; s.lies, s.down_back, s.hug, s.crown = (.010, .035), 2.6, .6, .84
        def lengths(q, sd, layers=0.):
            """all of it one length from the crown, cut once at the shoulder with shears: no two locks at one height"""
            u = np.random.default_rng(sd); n = len(q); az = s.az(q); L = K * long * (.375 - .02 * S(60, 30, az)) * u.uniform(.90, 1.06, n) * (1 - layers * u.uniform(.3, 1., n)); y = K * (np.interp(az, [0, 60, 90, 130, 180], [-.172, -.164, -.150, -.166, -.174]) - .20 * (long - 1) + np.clip(u.normal(0, .017, n), -.021, .040) + .014 * s.n[1](q)); R, turn = s.bend(q, u); return L, y, R, turn
        s.bed(270, .0030, 6.); s.brow()
        for n, sd, lay, big, slip, one, w, inside, layers in ((48, 41, (.22, .55), 1.4, .4, 0., .0064, 6., .10), (80, 51, (.60, .92), 1.5, 1.6, .8, .0054, 5., .05), (54, 61, (.90, 1.10), 1.3, 1.9, 1.7, .0046, 8., .16)):
            q = s.places(n * full, seed + sd, inside, 6.); u = np.random.default_rng(seed + sd + 1); p = H.on_scalp(q); near = np.abs(p[:, 0] - C[0] - s.seam(p[:, 2])) < .006 * K; q = q[~(near & (p[:, 2] > C[2] + .005 * K))]; lay_ = u.uniform(*lay, len(q)) * (.55 + .45 * S(3, 14, s.inn(q))); L, y, R, turn = lengths(q, seed + sd + 2, layers); a = s.az(q); X, Z = s.fall(q, L, lay_, R, turn, seed + sd + 3, floor=y, side=np.interp(a, [40, 60, 74, 100, 130], [.0, -.10, -.50, -.35, -.10]))
            for i in range(len(q)): s.clump(i, q[i], X[i], Z[i], R[i], turn[i], lay_[i], seed + sd, big, slip, one, w, layer=3 + lay_[i] * 3, fine=.60 if sd == 41 else .40)
        # along the parting both sides begin at one line, a lock every few millimetres, now left, now right of it; none leaves it square, each slants its own way
        k = 26; z = np.linspace(.05, 1, k); f = np.interp(z, [0, 1], [46.0, -4]) * DEG; q = np.stack([f * 0, np.cos(f), np.sin(f)], 1); p = H.on_scalp(q); p[:, 0] += s.seam(p[:, 2]) + np.tile([1., -1.], k)[:k] * r.uniform(-.0008, .0060, k) * K; q = unit(p - C); lay_ = r.uniform(.45, .92, k) * np.interp(z, [0, .55, 1], [.80, .85, .50]); L, y, R, turn = lengths(q, seed + 65); X, Z = s.fall(q, L, lay_, R, turn, seed + 66, own=.30, rise=.050, floor=y, side=np.interp(z, [0, .3, .6, 1], [-.10, -.20, -.25, -.1]))
        for i in range(k): s.clump(i, q[i], X[i], Z[i], R[i], turn[i], lay_[i], seed + 67, 1.4, 2., 1.8, .0044, layer=6, neck=.08)
        k = 190; z = r.uniform(-.03, 1, k); f = np.interp(z, [0, 1], [46.0, -30]) * DEG; q = np.stack([f * 0, np.cos(f), np.sin(f)], 1); p = H.on_scalp(q); p[:, 0] += s.seam(p[:, 2]) + r.choice([-1, 1], k) * r.normal(.0002, .0028, k) * K; q = unit(p - C); X, _ = s.fall(q, K * r.uniform(.03, .09, k), r.uniform(.08, .55, k), np.full(k, .0015 * K), np.full(k, s.turn), seed + 68, own=.42, rise=.050); s.wisps(X, (.0011, .0030), cells=(*W_.THIN, *W_.FEW), layer=2)
        # the first centimetre behind the line at the face
        q = s.places(100 if cap else 210, seed + 71, .6, 4., till=9.); u = np.random.default_rng(seed + 73); a = S(1, 8, s.inn(q)); lay_ = .16 + .40 * a; L, y, R, turn = lengths(q, seed + 72); L = L * (.18 + .45 * a) * u.uniform(.6, 1.2, len(q)); X, Z = s.fall(q, L, lay_, R * .7, turn, seed + 74, own=.34, floor=y)
        for i in range(len(q)): s.clump(i, q[i], X[i], Z[i], R[i] * .7, turn[i], lay_[i], seed + 75, 0, 1.2 + a[i], .6, .0046 * (.7 + .3 * a[i]), far=0, layer=6, neck=.08)
        # over the crest, where the hair goes apart to both sides, as much of it lies as anywhere: it comes from in front and goes back over the crown
        k = 18; u = np.random.default_rng(seed + 45); z = u.uniform(-.030, .056, k) * K; p = np.stack([s.seam(C[2] + z) + u.uniform(-.026, .026, k) * K, z * 0 + .10 * K, z], 1); q = unit(p); lay_ = u.uniform(.60, .98, k) * (.6 + .4 * S(3, 14, s.inn(q))); L, y, R, turn = lengths(q, seed + 46); X, Z = s.fall(q, L * u.uniform(.7, 1., k), lay_, R, turn, seed + 47, own=.24, rise=.030, floor=y)
        for i in range(k): s.clump(i, q[i], X[i], Z[i], R[i], turn[i], lay_[i], seed + 48, 1.2, 1.8, 1.4, .0052, layer=3 + lay_[i] * 3, neck=.12)
        s.whorl(14 if cap else 44); s.settle()
        s.fallen(FALLEN, 85)
        if cap: s.brim(170)
        # hairs that stand off by themselves
        q = s.places(100, seed + 91, 4., 8.); u = np.random.default_rng(seed + 92); L, y, R, turn = lengths(q, seed + 93); X, _ = s.fall(q, L * u.uniform(.4, .95, len(q)), u.uniform(.9, 1.4, len(q)), R, turn, seed + 94, own=.4, floor=y); s.wisps([x for x in X if s.off_face(x)], (.0014, .0026), W_.FEW, (.002, .008), (.06, .09), 16, 9, 5000); s.young(260)

        s.down(min(max(int((61500 - P.M.k) / 10), 40), 700))
        # what swings: both sides of the face, the hair over each shoulder, and behind on both sides
        E = np.array([l[3][-1] - C for l in s.locks]); G = np.array([np.arctan2(e[0], e[2] + .02 * K) / DEG for e in E]); low = E[:, 1] < -.075 * K; of = np.where(G < 0, np.where(G > -72, 1, np.where(G > -118, 2, 3)), np.where(G > 118, 4, np.where(G > 72, 5, 6))) * low; s.guides(of); s.save(look, tight=.24, give=(.09, 1.6), nb=[0, 0, 1, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 6]); P.long = s
    twice(P, make, cap)
