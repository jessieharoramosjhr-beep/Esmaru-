"""Cropped with shears: two to three centimetres, a little more over the brow, cut round the ears and across the nape and never shaved there.
Jessie, 25 Dec 2026: "Also do these hairstyles for Mateo as well, do the ones in the other photos I sent, that way there's a hair growth system in the game", "Use the research on
Castilian hair, and his hair texture to build this", "If it's short though most curly hair will just look straight keep that in mind", "At least wavier hair". Three pictures Jessie
picked show it: dark and dense, forward from the crown and over to one side at the brow, a few wisps on the forehead, its corners bare as they grow. So it is his own hair at this length:
a full turn of his curl takes nine centimetres of hair, so at the sides and behind it looks straight, and over the brow, where it is longest, it leans, bends and flicks at the tip.
The research (docs/research/CASTILIAN-FACES.md, "Hair and beard"): about 1495 cropped hair was the priest's, the student's and the sick man's; for Mateo it is what a shorn head has grown to
in two or three months, or a crop by choice when lice and heat are worse than what people think. Cut with shears: every end where the blades met it, a few millimetres apart, no taper,
no clean edge. How long each part of the head is left is a guess from the pictures.
Built on growth.py and painted by nap.py, whose pieces hold hairs that begin and end each at its own place: a coat of them close to the skin, a looser one over it, then small tufts, wisps and
single hairs that stand up out of it and break its outline.
long: its length over the brow, metres; full: how thickly it stands; push: ((to the person's left, up), how strongly, how far back from the line in degrees) the hand at the brow; cap: the same hair
under a soft cap, which it would stand through"""
from growth import *
import nap as N_


def head(P, look, long, full, push, cap, seed):
    G = Growth(P, seed=seed, push=push); K, C, H, M, F = P.K, P.C, P.H, P.M, P.far; r = np.random.default_rng(seed + 1); p1, p2 = field(seed + 11, .40), field(seed + 12, .14)

    def cut(q):
        """how long the shears left it, metres: longest over the brow, two thirds of that at the sides, a finger's breadth over the ears and in the nape, where they were laid along the skin"""
        a, t, i = G.az(q), G.th(q), G.inn(q); top = np.interp(t, [0, 30, 50, 72, 92, 115, 140], [.74, .84, 1., .64, .50, .44, .38]) * (1 - .12 * S(110, 160, a) * S(60, 30, t)) * (1 - .20 * S(52, 84, a) * S(28, 50, t)); L = long * top * (1 + .10 * p1(q) + .10 * p2(q)); edge = np.maximum(i, 0) * .00172 + .0055 - .0025 * S(92, 104, a) * S(136, 124, a) + .0030 * p2(q) + .0040 * S(156, 170, a) * S(122, 130, t); w = S(56, 70, a)
        return K * np.maximum(mix(L * (.52 + .48 * S(0, 9, i)), np.minimum(L, edge), w), .0040)
    burn = lambda q: 1 - .55 * S(70, 78, G.az(q)) * S(106, 98, G.az(q)) * S(84, 94, G.th(q))      # the sideburn ends ragged and thin, not in a block
    up = lambda q, u: u * (1 + .25 * p1(q)) * np.interp(G.inn(q), [0, 7], [.60, 1.]) * np.interp(G.th(q), [30, 50, 66, 84, 110], [.52, .60, .25, .13, .18])
    rows = lambda l: 3 if l < .014 * K else 4 if l < .026 * K else 5
    far = lambda l: float(min(l / K / .090, .5))

    def coat(n, dense, sd, share, steep, lie_, off, half, cells, layer, curl, own=.16, roll=.12, bed=1.5):
        """one coat of pieces, each as long as the hair there; toward the edge they are narrower and thinner"""
        p, q, nn = G.roots(int(n * full), dense, seed + sd); L = cut(q) * r.uniform(*share, len(q)); X = G.locks(p, q, nn, L, up(q, r.uniform(*steep, len(q))), r.uniform(*lie_, len(q)) * np.interp(G.th(q), [40, 66], [1., .35]), seed + sd + 1, curl=curl, own=own, meet=.2, off=off, stand=.7, cap=cap); e = S(3, 14, G.inn(q)); deep = r.random(len(q)); flat = S(78, 98, G.th(q))      # low at the sides and behind it is so short that a broad piece would stand there like a tile
        for k in seen(P, X, cap):
            x = resample(X[k], rows(L[k]))[0]; h = K * r.uniform(*half) * (.34 + .66 * e[k]); w = dict(mass=.84 + .11 * flat[k], mirror=r.random() < .5, layer=layer + deep[k], roll=r.normal(0, roll) * (1 - .7 * flat[k]), far=far(L[k])); c = r.choice(cells if r.random() < e[k] * 1.4 and flat[k] < r.random() else N_.TUFT * 2 + N_.WISP + N_.THIN[1:]); card(M, x, h, c, nn[k], **w)
            if k % 2 == 0: card(F, resample(x, 3)[0], h * bed, c, nn[k], **w)
    # 1. the coat on the skin: pieces laid flat along it, over one another, so nobody looks in under them and sees the scalp; toward the edge they thin out to stubs, as the hairline itself does
    for n, sd, dense, off, half in ((900, 20, lambda q: S(3., 9., G.inn(q)) * burn(q) ** 2, (.0007, .0020), .0052), (330, 22, lambda q: S(.2, 4., G.inn(q)) * S(13, 7, G.inn(q)), (.0006, .0013), .0040)):
        p, q, nn = G.roots(int(n * full), dense, seed + sd); i = G.inn(q); X = G.lie(p, q, nn, K * .020 * (.42 + .58 * S(1, 12, i)), (off[0] * K, off[1] * K), seed + sd + 1); e = S(3, 12, i); flat = S(78, 98, G.th(q))
        for k in range(len(q)):
            c = r.choice(N_.NAP if r.random() < e[k] and flat[k] < r.random() else N_.NUB) if n > 500 else r.choice(N_.NUB); w = dict(mass=.90, mirror=r.random() < .5, layer=1, far=.10, rise=.35, v=(0., .45 + .55 * float(e[k]))); h = K * half * (.55 + .45 * e[k]); card(M, X[k], h, c, nn[k], **w)
            if n > 500 or k % 2: card(F, X[k][[0, 3]], h * 1.3, c, nn[k], **w)
    # 2. the looser one one sees: broad pieces, whose hairs start and stop everywhere, so there is neither a square root nor a blade's end; none at the edge, where a broad piece would show its shape
    coat(1020, lambda q: S(4., 12., G.inn(q)) * burn(q), 24, (.85, 1.18), (.22, .70), (.0, .22), .0016, (.0022, .0036), N_.NAP + N_.THIN * 2, 3, (.06, .34), roll=.20)
    # 3. tufts and wisps that stand up out of it: more of them on top and at the brow, where it is long enough to bend
    p, q, nn = G.roots(int(960 * full), lambda q: S(1.5, 8., G.inn(q)) * (.45 + .55 * S(80, 45, G.th(q))), seed + 28); L = cut(q) * r.uniform(.80, 1.16, len(q)); X = G.locks(p, q, nn, L, up(q, r.uniform(.45, 1.15, len(q))), r.uniform(.0, .36, len(q)) * np.interp(G.th(q), [40, 66], [1., .30]), seed + 29, curl=(.08, .56), own=.20, meet=.25, stand=.7, cap=cap); e = S(3, 11, G.inn(q))
    for k in seen(P, X, cap):
        x = resample(X[k], rows(L[k]) + (L[k] > .024 * K))[0]; c = r.choice(N_.TUFT + N_.WISP, p=np.r_[np.full(4, .17 * e[k]), np.full(4, .25 - .17 * e[k])]); h = K * r.uniform(.0012, .0022) * (.7 + .3 * e[k]); w = dict(mass=.80, mirror=r.random() < .5, layer=6, roll=r.normal(0, .30), far=far(L[k]), thin=np.interp(np.linspace(0, 1, len(x)), [0, .3, 1], [.55, 1., .85])); card(M, x, h, c, nn[k], **w)
        if k % 3 == 0: card(F, resample(x, 3)[0], h * 2., c, nn[k], **{**w, 'thin': None})
    # 4. a few hairs to a piece, over all of it, round the ears and at the edges
    p, q, nn = G.roots(int(1100 * full), lambda q: S(-1., 4, G.inn(q)) * (.55 + .45 * S(12, 4, G.inn(q))), seed + 32); L = cut(q) * r.uniform(.80, 1.24, len(q)); X = G.locks(p, q, nn, L, up(q, r.uniform(.4, 1.3, len(q))), r.uniform(.0, .50, len(q)) * np.interp(G.th(q), [40, 66], [1., .40]), seed + 33, curl=(.10, .70), own=.26, meet=.1, stand=.7, cap=cap)
    for k in seen(P, X, cap): x = resample(X[k], rows(L[k]))[0]; card(M, x, K * r.uniform(.0012, .0024), r.choice(N_.FEW), nn[k], mass=.80, mirror=r.random() < .5, layer=8, roll=r.normal(0, .4), far=far(L[k]))
    # 5. a few wisps over the forehead, each its own way
    p, q, nn = G.roots(int(46 * full), lambda q: S(1., 4, G.inn(q)) * S(12, 6, G.inn(q)) * S(44, 30, G.az(q)), seed + 36, tries=60); L = K * r.uniform(.020, .033, len(q)); X = G.locks(p, q, nn, L, .75, -.25, seed + 37, curl=(.10, .60), own=.34, meet=.5, stand=0., weight=.55, off=.0016, cap=cap)
    for k in seen(P, X, cap): x = resample(X[k], 6)[0]; card(M, x, K * r.uniform(.0010, .0018), r.choice(N_.WISP), nn[k], mass=.8, mirror=r.random() < .5, layer=8, roll=r.normal(0, .2), far=.3)
    # 6. the end of the nape: hairs that thin out over the last of the darkened skin, so that it has no edge
    p, q, nn = G.roots(int(460 * full), lambda q: S(-.8, 4.0, G.inn(q)) * (.55 + .45 * S(140, 156, G.az(q))), seed + 40, tries=30, low=.0075); L = K * r.uniform(.005, .0125, len(q)); X = G.locks(p, q, nn, L, .42, .08, seed + 41, own=.24, meet=.1, m=8)
    for k in range(len(q)): x = resample(X[k], 3)[0]; w = dict(mass=.85, mirror=r.random() < .5, layer=7, roll=r.normal(0, .3), far=.12); c = r.choice(N_.FEW); h = K * r.uniform(.0010, .0020); card(M, x, h, c, nn[k], **w); card(F, x, h * 1.4, c, nn[k], **w)
    # 7. the edge: single short hairs, thinning out on the skin
    p, q, nn = G.roots(int(640 * full), lambda q: S(-3.6, .8, G.inn(q)) * S(9, 2, G.inn(q)), seed + 44); L = np.minimum(cut(q), .016 * K) * r.uniform(.30, 1., len(q)) * (.40 + .60 * S(-2, 4, G.inn(q))); X = G.locks(p, q, nn, L, up(q, .9), .15, seed + 45, own=.42, meet=0, off=.0005, m=8, cap=cap)
    for k in seen(P, X, cap): one(M, resample(X[k], 3)[0], K * r.uniform(.000020, .000042), nn[k])
    still(P); M.calm = .35; print('points', M.k); write(P, P.out, {'least': .010, **SHORT, **DULL, **look, **hat(P, cap)}, pic=N_.PIC, cov=N_.COVER)


def grow(P, look={}, long=.034, full=1., push=((-.80, .30), .48, 17.), cap=(.047, -.08, .08, .0065), seed=2600, **opt): twice(P, lambda c: head(P, look, long, full, push, c, seed), cap)
