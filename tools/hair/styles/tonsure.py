"""Tonsure: a friar's ring of hair, cut round at the middle of the ear, about a crown that a razor has not seen for some weeks. Or the same ring about a head that has gone bald.
Made for Fray Tomas, 45, of the company ("Tonsure, soft hands", cast.json); a ring round a bald head fits any older man.
How a tonsure was worn about 1495 (docs/research/CREW.md): a clear bare circle on the crown, larger for a friar than for a parish priest, and the hair below it cut round. How large a Canary
friar's was and how often it was shaved no source says: a hand's breadth is a guess. On this island nobody has shaved it for a month, so the circle is stubble of four to eight millimetres with
burnt skin between, and the ring's upper edge is still the step the razor left. The ring is five centimetres long, falls from that edge over the top of the ears and ends where one round of the
shears cut it, by a hand that could not see the back: a few millimetres up and down there. Under it the nape was clipped and has begun to grow. In front a strip is left between the circle and
the forehead; hair is thin there, and gone at the corners, which the line given in the cast file (HAIR's line) decides.
Built on growth.py, painted with nap.py's picture (separate hairs that begin and end each at its own place), so the cut edge is made of ends and never of a strip's own.
crown: the circle, dict(tilt: how far behind the top of the head its middle is, degrees; r: how far it reaches, degrees (34 is about 11.5 cm across); stub: the regrowth, metres (from, to), 0 for a fresh shave; tufts: 0 to 1, for a full one; thick: how much of it (1): the burnt skin has to be what one sees)
long: the ring's length, metres (from, to); cut: where the shears went round, degrees down from the crown (at the ears, at the back); uneven: how far up and down, metres; front: how thick the strip over
the forehead stands, 0 (none) to 1; nape: length below the cut, metres; bald: True for a crown that lost its hair: no stubble, no step, the ring thinning out into bare skin, and no strip in front
full: how thick the ring is. beard: a beard in the same file, dict(style='round-beard' or another, ...); its grey hairs are drawn in look's cord. Under a hood it can stay as it is; there is no version for under a cap."""
from growth import *
import nap as N_


def beside(name):
    """another style's file, for the beard that goes with this hair"""
    import importlib.util; f = os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py'); s = importlib.util.spec_from_file_location('beside_' + name.replace('-', '_'), f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


def grow(P, look={}, crown={}, long=(.045, .055), cut=(99., 104.), uneven=.0030, front=1., nape=.0065, bald=False, full=1., beard=None, seed=4100, **opt):
    cr = {**dict(tilt=16. if not bald else 4., r=34. if not bald else 42., stub=(.004, .008)), **crown}; tilt, r0, stub, thick = abs(cr['tilt']), cr['r'], cr['stub'], cr.get('thick', 1.); mid = direction(np.array(np.pi), np.array(tilt * DEG)); fore = direction(np.array(0.), np.array(46 * DEG))
    G = Growth(P, whorl=(180, max(tilt, 4)), wind=9., seed=seed); K, C, H, M, F = P.K, P.C, P.H, P.M, P.far; r = np.random.default_rng(seed + 1); p1, p2, p3, p4 = (field(seed + i, k) for i, k in ((11, .60), (12, .22), (13, .10), (14, .05)))
    arc = lambda q, c: np.arccos(np.clip(q @ c, -1, 1)) / DEG
    def bare(q):
        """how far inside the bare crown, degrees; below 0 outside it. A razor's edge that has softened, or the wandering edge of a bald head"""
        b = r0 - arc(q, mid) + (.9 * p2(q) + .7 * p3(q) + .5 * p4(q) if not bald else 4. * p1(q) + 2. * p2(q)); return b if not bald else np.maximum(b, 36 - arc(q, fore) + 3 * p2(q))
    ring = (lambda q: S(1.1, -.6, bare(q))) if not bald else (lambda q: S(2, -26, bare(q)) ** 1.8)
    thin_ = lambda q: 1. if not bald else S(0, -27, bare(q))                       # a bald head's ring has no upper edge: up there the hair is fewer, finer and lies flat
    end = lambda q: mix(cut[0], cut[1], S(108, 150, G.az(q))) + (.6 * p2(q) + .4 * p3(q)) * uneven / .00172 * (.5 + S(110, 150, G.az(q)))      # where the shears went round, degrees down from the crown
    strip_ = lambda q: S(60, 46, G.az(q)) * S(66, 58, G.th(q))                      # the hair between the circle and the forehead
    left = lambda q: end(q) - G.th(q)                                               # how far above the cut a hair is rooted
    hang = lambda q: ring(q) * S(-2.5, 1.5, left(q)) * (1 - strip_(q)); clip_ = lambda q: S(1.5, -2., left(q)) * S(100, 116, G.az(q))
    def length(q, u):
        """a hair of the ring: as long as they all are, or as far as the shears"""
        L = mix(*long, .5 + .4 * p1(q)) * (1 - .10 * S(25, 60, 90 - G.az(q))); return K * np.maximum(np.minimum(L * u, left(q) * .00176 + .0050 + .0022 * p4(q) + .003 * np.minimum(u - 1, 0)), .007) * (.45 + .55 * S(-1, 7, G.inn(q)))
    far = lambda l: float(np.clip(l / K / .060, .10, .95))
    rows = lambda l: 3 if l < .013 * K else 4 if l < .024 * K else 5 if l < .040 * K else 6
    round_ = np.array([.62, .95, 1., 1., .92, .80])                                 # a piece leaves the skin a little narrower than it lies

    # 1. hair flat on the skin of the ring, so none of it shows between two locks; it stops short of both edges, or the edge would be drawn with these
    p, q, nn = G.roots(int(430 * full), lambda q: hang(q) * S(.5, 8., G.inn(q)) * S(0, -4 if not bald else -22, bare(q)) ** (3. if bald else 1.), seed + 20); i = G.inn(q); e = S(1, 10, i) * S(0, -7 if not bald else -26, bare(q)); X = G.lie(p, q, nn, K * .024 * (.45 + .55 * e), (.0006 * K, .0018 * K), seed + 21, own=.10); keep = np.ones(len(q), bool) if not bald else np.random.default_rng(seed + 22).random(len(q)) < S(-52, -62, bare(q)) * (G.az(q) > 118)      # (wide and blunt at the root: on a bald head only low at the back)
    for k in np.flatnonzero(keep):
        c = r.choice(N_.NAP if r.random() < e[k] else N_.NUB); w = dict(mass=.90, mirror=r.random() < .5, layer=1, far=.12, rise=.25, v=(0., .5 + .5 * float(e[k]))); h = K * .0054 * (.50 + .50 * e[k]); card(M, X[k], h, c, nn[k], **w); card(F, X[k][[0, 3]], h * 1.3, c, nn[k], **w)
    def clear(X):
        """over the ear hair lies on its rim, not through it"""
        v = X - C; l = np.linalg.norm(v, axis=-1); u = v / l[..., None]; e = H.rad(u, True); up = np.where(e - H.rad(u) > .0018 * K, np.maximum(e + .0030 * K - l, 0), 0) * S(.05, .30, np.linspace(0, 1, X.shape[1])); up = np.maximum(up, np.maximum.accumulate(up, 1) * .85); return C + u * (l + gaussian_filter1d(up, 1.3, axis=1, mode='nearest') * 1.12)[..., None]
    def on_ear(X): v = X[:, 4:] - C; u = v / np.linalg.norm(v, axis=-1)[..., None]; return (H.rad(u.reshape(-1, 3), True) - H.rad(u.reshape(-1, 3))).reshape(u.shape[:2]).max(1) > .0030 * K      # which hairs come down over the rim of an ear
    def fall_(n, dense, sd, u, up, own, half, cells, layer, bow=(.03, .16), roll=.14, most=None, bed=1.5, each=2, meet=.22):
        """hair of the ring: up off the skin at its root, over, and down to the shears"""
        p, q, nn = G.roots(int(n * full), dense, seed + sd); v = r.uniform(*u, len(q)); L = length(q, v); lift = r.uniform(*up, len(q)) * np.interp(G.th(q), [45, 70, 95], [.80, .50, .34]) * (1 + .3 * p1(q)) * np.interp(G.inn(q), [0, 6], [.5, 1.]) * (.10 + .90 * thin_(q)); thin = thin_(q) * np.ones(len(q)); keep = np.random.default_rng(seed + sd + 9).random(len(q)) < (1. if not bald else S(.30, 1., thin) ** 4); X = G.locks(p, q, nn, L, lift, .02 * lift, seed + sd + 1, curl=bow, turn=.11, own=own, bend=.16, meet=meet, reach=.008, weight=.60, m=16, off=.0010 + .0002 * layer, most=most); ear = on_ear(X); X = clear(X); e = S(2, 11, G.inn(q)) * (1. if not bald else .08 + .92 * S(-2, -28, bare(q)))
        for k in range(len(q)):
            if not keep[k]: continue
            if ear[k] and (layer < 4 or r.random() < .45): continue                    # a broad piece over the ear's rim shows as a slab, seen from its edge: only narrow ones lie there
            n_ = rows(L[k]); x = resample(X[k], n_)[0]; h = K * r.uniform(*half) * (.40 + .60 * e[k]); c = r.choice(cells)
            if ear[k]: h = min(h, .0013 * K); c = r.choice(N_.TUFT + N_.WISP); x = resample(X[k][:int(r.integers(10, 17))], n_)[0]      # and they end one by one
            if thin[k] < .985: h = min(h, (.0005 + .0012 * thin[k] ** 2) * K); c = r.choice(N_.FEW + N_.WISP)      # towards the bare skin: a few hairs at a time
            w = dict(mass=.86, mirror=r.random() < .5, layer=layer + r.random(), roll=r.normal(0, roll), far=far(L[k])); card(M, x, h, c, nn[k], thin=np.interp(np.linspace(0, 1, n_), np.linspace(0, 1, 6), round_), **w)
            if k % each == 0: card(F, resample(x, 3)[0], h * bed, c, nn[k], **w)
    # 2. the ring's body, 3. what one sees of it, 4. tufts and wisps over that, more of them along the cut
    fall_(400, lambda q: hang(q) * S(1, 7, G.inn(q)), 24, (.80, 1.04), (.10, .30), .10, (.0030, .0044), N_.NAP * 2 + N_.THIN, 2)
    fall_(480, lambda q: hang(q) * S(.5, 6, G.inn(q)), 26, (.86, 1.10), (.16, .46), .12, (.0020, .0032), N_.NAP + N_.THIN * 2 + N_.TUFT, 4, roll=.20)
    fall_(640, lambda q: hang(q) * S(0, 5, G.inn(q)), 28, (.80, 1.12), (.20, .62), .15, (.0011, .0020), N_.TUFT + N_.WISP, 6, bow=(.05, .26), roll=.30, each=3)
    fall_(560, lambda q: hang(q) * S(-1, 3, G.inn(q)), 30, (.70, 1.16), (.22, .85), .22, (.0011, .0022), N_.FEW + N_.WISP[2:], 8, bow=(.06, .34), roll=.4, each=6, meet=.05)
    # 5. the strip over the forehead: thin, forward from the circle and a little to one side, skin between
    if front and not bald:
        there = lambda q: strip_(q) * ring(q) * (.40 + .60 * S(34, 10, G.az(q))) * (.55 + .45 * S(-.4, .5, p2(q)))
        p, q, nn = G.roots(int(66 * front), lambda q: there(q) * S(2, 8, G.inn(q)), seed + 40); X = G.lie(p, q, nn, K * .017 * np.ones(len(q)), (.0005 * K, .0013 * K), seed + 41, own=.16)
        for k in range(len(q)): w = dict(mass=.9, mirror=r.random() < .5, layer=1, far=.15, rise=.3); card(M, X[k], K * .0046, r.choice(N_.NUB), nn[k], **w); card(F, X[k][[0, 3]], K * .0060, r.choice(N_.NUB), nn[k], **w)
        for n, sd, a, b, c_, lay_ in ((90, 42, .0010, .0018, N_.TUFT[2:] + N_.WISP, 4), (190, 44, .0008, .0015, N_.WISP + N_.FEW, 6), (330, 46, .0009, .0018, N_.FEW, 8)):
            p, q, nn = G.roots(int(n * front), lambda q: there(q) * S(-.5, 4, G.inn(q)), seed + sd); L = K * (.013 + .0011 * np.clip(G.inn(q), 0, 18)) * r.uniform(.70, 1.15, len(q)); X = G.locks(p, q, nn, L, r.uniform(.25, .75, len(q)), .02, seed + sd + 1, curl=(.04, .30), own=.38, bend=.35, meet=.08, weight=.15)
            for k in range(len(q)): x = resample(X[k], rows(L[k]))[0]; c = r.choice(c_); w = dict(mass=.85, mirror=r.random() < .5, layer=lay_, roll=r.normal(0, .25), far=far(L[k])); h = K * r.uniform(a, b); card(M, x, h, c, nn[k], **w); k % 3 or card(F, resample(x, 3)[0], h * 1.6, c, nn[k], **w)
    # 6. short standing hair: the circle as the razor left it some weeks ago, and the nape under the cut
    def stubble(n1, n2, n3, dense, L_, sd, up=.95, wide=.0050, lie=.016):
        if n1: p, q, nn = G.roots(n1, dense, seed + sd); g = dense(q); X = G.lie(p, q, nn, K * lie * np.ones(len(q)), (.0004 * K, .0011 * K), seed + sd + 1, own=.30)
        for k in range(len(q) if n1 else 0): c = r.choice(N_.NUB[2:] if r.random() > .35 * g[k] else N_.NUB[:2]); w = dict(mass=.94, mirror=r.random() < .5, layer=1 + r.random(), far=.10, rise=.6, v=(0., .5 + .5 * float(g[k]))); h = K * wide * (.55 + .45 * g[k]); card(M, X[k], h, c, nn[k], **w); k % 2 or card(F, X[k][[0, 3]], h * 1.35, c, nn[k], **w)
        for n, one_ in ((n2, False), (n3, True)):
            p, q, nn = G.roots(n, dense, seed + sd + 2 + one_, tries=6); u = np.random.default_rng(seed + sd + 5); f, _ = G.way(q, nn); a = u.normal(0, .45, len(q)); f = f * np.cos(a)[:, None] + np.cross(nn, f) * np.sin(a)[:, None]; v = unit(f + nn * (up * u.uniform(.6, 1.5, len(q)))[:, None]); L = K * mix(*L_, (.5 + .45 * p2(q) + .15 * p3(q)).clip(0, 1)) * u.uniform(.8, 1.2, len(q)) * (1 if one_ else 1.35)
            for k in range(len(q)):
                x = p[k] - nn[k] * .0004 * K + v[k] * L[k] * np.linspace(0, 1, 2)[:, None]
                if one_: one(M, x, K * r.uniform(.000022, .000040), nn[k], far=.2, layer=5)
                else: w = dict(mass=.92, mirror=r.random() < .5, layer=4, roll=r.normal(0, .5), far=.18, rise=-.4); h = K * r.uniform(.0012, .0020); c = r.choice(N_.STUB); card(M, x, h, c, nn[k], **w); k % 3 or card(F, x, h * 1.5, c, nn[k], **w)
    if not bald and max(stub) > 0:                             # hair by hair, as evenly as pores. The flat tufts of stubble(), 16 mm long, lay in dark stripes from the whorl outward over the burnt skin (Fray Tomas from behind, 26 Dec): crown's tufts=1 has them back
        t = cr.get('tufts', 0.); stubble(int(150 * thick * t), int(mix(640, 560, t) * thick), int(mix(2350, 1900, t) * thick), lambda q: S(-5.0, -1.5, bare(q)), stub, 60, wide=.0040)
    elif bald: # what is left on a bald head: the ring's upper edge hair by hair, then down, here and there one
        p, q, nn = G.roots(3000, lambda q: S(9, -16, bare(q)) ** 1.5 * S(-46, -30, bare(q)) * S(0, 4, G.inn(q)), seed + 58, tries=8); X = G.locks(p, q, nn, K * r.uniform(.012, .042, len(q)) * (.4 + .6 * S(8, -14, bare(q))), r.uniform(.10, .35, len(q)), .02, seed + 59, curl=(.03, .16), turn=.11, own=.26, meet=.15, m=10)
        for k in range(len(q)): one(M, resample(X[k], 4)[0], K * r.uniform(.000020, .000040), nn[k], far=.4, layer=7)
        p, q, nn = G.roots(170, lambda q: S(2, 12, bare(q)) * S(2, 6, G.inn(q)), seed + 60, tries=4); X = G.locks(p, q, nn, K * r.uniform(.006, .020, len(q)), .25, .02, seed + 61, own=.6, meet=0, m=8)
        for k in range(len(q)): one(M, resample(X[k], 4)[0], K * r.uniform(.000014, .000026), nn[k], far=.6)
    if nape: stubble(190, 400, 380, lambda q: clip_(q) * S(-.5, 6, G.inn(q)), (nape * .7, nape * 1.25), 70, up=.45, wide=.0044)
    p, q, nn = G.roots(300, lambda q: S(-.8, 4.0, G.inn(q)) * (.5 + .5 * S(140, 156, G.az(q))), seed + 80, tries=30, low=.0070); L = K * r.uniform(.004, .009, len(q)); X = G.locks(p, q, nn, L, .42, .08, seed + 81, own=.3, meet=.1, m=8)
    for k in range(len(q)): x = resample(X[k], 3)[0]; w = dict(mass=.85, mirror=r.random() < .5, layer=7, roll=r.normal(0, .3), far=.12); c = r.choice(N_.FEW); h = K * r.uniform(.0008, .0016); card(M, x, h, c, nn[k], **w); card(F, x[::2], h * 1.4, c, nn[k], **w)
    # 7. the hairline: single short hairs, thinning out on the skin
    p, q, nn = G.roots(int(620 * full), lambda q: S(-3.4, .8, G.inn(q)) * S(8, 2, G.inn(q)) * (.4 + .6 * S(-6, 0, -bare(q))), seed + 84); L = K * r.uniform(.004, .014, len(q)) * (.5 + .5 * S(-2, 4, G.inn(q))); X = G.locks(p, q, nn, L, .45, .10, seed + 85, own=.42, meet=0, off=.0005, m=8)
    for k in range(len(q)): one(M, resample(X[k], 3)[0], K * r.uniform(.000018, .000036), nn[k])
    still(P); M.calm = .35; beside('square-crop').hollows(P)
    if beard: beside(beard.get('style', 'round-beard')).attach(P, beard)
    P.groom['bare'] = (mid, r0, 1.6, .10) if not bald else (mid, r0 + 20., 14., 0.); print('points', M.k)
    write(P, P.out, {'least': .010, **dict(root=[.0230, .0142, .0092], tip=[.0720, .0440, .0265], grey=0), **DULL, **look}, pic=N_.PIC, cov=N_.COVER)
