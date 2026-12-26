"""Shorn: three to six millimetres all over, taken off close to the skin with a pair of shears.
Jessie, 25 Dec 2026, asked for hair that grows with the days as in Red Dead Redemption 2: "that way there's a hair growth system in the game", "Use the research on Castilian hair,
and his hair texture to build this", and "If it's short though most curly hair will just look straight keep that in mind". This is the shortest of the lengths: nothing in it curls.
Who was shorn about 1495 (docs/research/CASTILIAN-FACES.md, "Hair and beard"): the priest, the student, the sick man, whoever had lice, and the thief as a punishment; never a young
man of standing by choice. So it is no barber's clipped head: the blades were laid flat, row beside row, and leave steps between the rows, some patches closer than others, and longer
hairs that were missed over the ears and in the nape. How long the rows and patches are is a guess.
What is seen is a nap: dark stubs on skin that shows between them. Pieces of a finger's breadth, each painted with some hundreds of separate stubs (nap.py), lie along the skin the way it grows,
out of a whorl at the crown (growth.py), thinner where the blades came closer; single stubs stand up out of them, so the outline is a fuzz; along the edge they thin out one by one. The skin
under it is painted by tools/people/skin.py; it has a lighter scalp for this length (SCALPS in the cast file).
long: the middle length, metres; full: how thickly it stands; rows: how much the rows of the shears show, 0 to 1"""
from growth import *
import nap as N_


def grow(P, look={}, long=.0046, full=1., rows=1., seed=1700, **opt):
    G = Growth(P, seed=seed); K, C, H, M, F = P.K, P.C, P.H, P.M, P.far; r = np.random.default_rng(seed + 1); p1, p2, p3 = (field(seed + i, k) for i, k in ((11, .75), (12, .34), (13, .10)))
    def step(q):
        """where in its row of the shears a place lies, 0 to 1: rows a finger's breadth wide, round the back and the sides, from front to back on top. Each begins close and ends longer"""
        t = G.th(q); c = mix(q[:, 0] * 8.5, t / 7.4, S(44, 60, t)) + .75 * p2(q) + .50 * p1(q); return c - np.floor(c)
    bare = lambda q: S(.35, .85, p2(q * 1.7) + .35 * p1(q * 2.1))      # here and there the blades came closer than was meant
    thick = lambda q: (1 - rows * .78 * (1 - step(q)) ** 2.) * (1 - .66 * rows * bare(q)) * (.80 + .20 * S(60, 100, G.th(q)))
    cut = lambda q: K * long * (1. + rows * (.60 * step(q) - .30) + .14 * p1(q) - rows * .34 * bare(q)) * (.60 + .40 * S(0, 8, G.inn(q)))      # how long they left it

    # 1. the nap itself, in thin pieces laid over one another four deep, from the skin to half its height: no piece is seen for itself, and between their stubs one sees into it, down to the skin
    p, q, nn = G.roots(int(1330 * full), lambda q: S(.5, 7., G.inn(q)) * (.16 + .84 * thick(q)), seed + 20); i = G.inn(q); up_ = r.uniform(0, 1, len(q)); X = G.lie(p, q, nn, K * .017 * (.50 + .50 * S(1, 11, i)), ((.0005 + .0012 * up_) * K, (.0009 + .0018 * up_) * K), seed + 21); t = thick(q)
    for k in range(len(q)):
        e = float(S(1., 10, i[k])); c = r.choice(N_.NUB[:3]) if r.random() < e * (.35 + .75 * t[k]) else r.choice(N_.NUB[2:]); h = K * .0052 * (.50 + .50 * e); w = dict(mass=.94, mirror=r.random() < .5, layer=1 + 2 * up_[k], far=.12, rise=.55, v=(0., .5 + .5 * e)); card(M, X[k], h, c, nn[k], **w)
        if k % 2: card(F, X[k][[0, 3]], h * 1.4, c, nn[k], **w)

    def stand(p, q, n, L, up, wild, m=2):
        """each stub's way: up off the skin, leaning the way it grows"""
        u = np.random.default_rng(int(1e6 * abs(L[0])) + len(L)); f, _ = G.way(q, n); b = np.cross(n, f); a = u.normal(0, wild, len(q)); f = f * np.cos(a)[:, None] + b * np.sin(a)[:, None]; e = (up * (1 + .22 * p3(q)) * u.uniform(.7, 1.3, len(q)) * (.55 + .45 * S(0, 7, G.inn(q))))[:, None]; v = unit(f + n * e); t = np.linspace(0, 1, m)[None, :, None]
        return p[:, None] - (n * .0004 * K)[:, None] + v[:, None] * (t * (L + .0004 * K)[:, None, None])
    # 3. stubs that stand up out of it, half a dozen to a piece
    p, q, nn = G.roots(int(2350 * full), lambda q: S(-.5, 6.5, G.inn(q)) * (.30 + .70 * thick(q)), seed + 28); L = cut(q) * r.uniform(1.30, 1.75, len(q)); X = stand(p, q, nn, L, 1.05, .30)      # the painted stubs begin and end a little inside their piece
    for k in range(len(q)):
        w = dict(mass=.92, mirror=r.random() < .5, layer=5, roll=r.normal(0, .5), far=.12, rise=-.45); h = K * r.uniform(.0013, .0021); c = r.choice(N_.STUB); card(M, X[k], h, c, nn[k], **w)
        if k % 5 < 2: card(F, X[k], h * 1.5, c, nn[k], **w)
    # 4. the edge: single stubs, thinning out on the skin
    p, q, nn = G.roots(int(900 * full), lambda q: S(-3.4, .8, G.inn(q)) * S(9, 2, G.inn(q)), seed + 32); L = cut(q) * r.uniform(.6, 1.3, len(q)); X = stand(p, q, nn, L, .55, .55)
    for k in range(len(q)): one(M, X[k], K * r.uniform(.000020, .000042), nn[k], far=.1)
    # 5. the end of the nape and the skin behind the ears: longer hairs that the blades missed
    p, q, nn = G.roots(int(380 * full), lambda q: S(-1., 3.5, G.inn(q)), seed + 36, tries=30, low=.0060); L = K * r.uniform(.0035, .0085, len(q)); X = stand(p, q, nn, L, .60, .35, 3)
    for k in range(len(q)): w = dict(mass=.92, mirror=r.random() < .5, layer=6, roll=r.normal(0, .35), far=.12); c = r.choice(N_.FEW); h = K * r.uniform(.0008, .0015); card(M, X[k], h, c, nn[k], **w); card(F, X[k][::2], h * 1.3, c, nn[k], **w)
    still(P); M.calm = .35; print('points', M.k); write(P, P.out, {**SHORT, 'root': [.0042, .0033, .0029], **DULL, **look}, pic=dict(N_.PIC, dense=.01), cov=N_.COVER)      # dense: from afar a lock is drawn fuller than it is, so it keeps its body; stubs must not be, or they close into a felt cap
