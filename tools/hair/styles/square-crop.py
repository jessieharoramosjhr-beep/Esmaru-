"""Square crop: a soldier's or a pilot's hair, twelve to twenty millimetres and thick, cut by someone who knew how, with a straight front line and its corners left square.
Made for Battista, the Genoese pilot of the company (docs/research/CREW.md): near black, dull with salt, a few grey hairs over the ears. This file is also the kit white-crop.py is made with.
How it differs from the other short hair: shear-crop.py lies forward and is pushed over at the brow, and thins out softly at its edges; this one stands. Every hair keeps the way its root points and
bends over only at the end, so one sees cut ends and between them into it, never a lock; and the front begins at once, at its full thickness, in one line that no comb has touched. Around the
ears and low in the nape it was laid along the skin and cut closer. Shears, no clipper: ends a few millimetres up and down.
Built on growth.py and painted with nap.py's picture. Where the front line runs is the cast file's (HAIR's line): straight across to thirty degrees and then a corner makes it square.
long: millimetres (on top, at the front, at the sides, low in the nape); stand: how steeply it leaves the skin there (0 lies, 1 is 45 degrees); own: how much each hair goes its own way (stiff hair more);
square: how abruptly the front begins, 0 soft to 1 at once; sit: how much it leans forward at the brow; full: how thick it stands; ring: how many single hairs stand out over its outline
pale: [degrees down from the crown where it begins, where it is full], how much of the hair low at the sides and in the nape is another colour, look's `cord` (the iron grey nape of a white head)
bare: how far behind the line, degrees (1.7 mm each), there are only single hairs and pieces with skin between them, before the close ones begin (more for white hair on dark skin); fine: how many
single hairs the edge is made of; calm: how much of each tuft's own shade is left; coats: how many pieces the body of it, the tufts and the few hairs over them are made of, as shares; uneven: how much longer and shorter the shears left it from place to place
beard: a beard in the same file, dict(style='black-bar-moustache' or another, ...); cap: the same hair under a soft cap, saved as <name>-cap (None: no such version)"""
from growth import *
import nap as N_


def beside(name):
    """another style's file, for the beard that goes with this hair"""
    import importlib.util; f = os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py'); s = importlib.util.spec_from_file_location('beside_' + name.replace('-', '_'), f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


def hollows(P):
    """the skull the shade is worked out on (drape.py) is smoothed over every hollow, so where a thin man's temple goes in, the hair on it lay inside that skull and came out as one flat grey patch before the ear (Diego,
    26 Dec). Here it is let in to the skin that is really there, once the hair is laid and before its light is measured"""
    if not hasattr(P, 'face'): return
    H, F = P.H, P.face; v = F['P'] - H.C; r = np.linalg.norm(v, axis=1); tree = cKDTree(v / r[:, None]); az, th = np.meshgrid((np.arange(H.NA) + .5) / H.NA * TAU - np.pi, (np.arange(H.NT) + .5) / H.NT * np.pi); d, i = tree.query(direction(az, th).reshape(-1, 3), k=5); own = np.where(d < .06, r[i], 9.).min(1).reshape(H.NT, H.NA); H.bare = np.minimum(H.bare, gaussian_filter(np.minimum(own, H.bare), .8, mode=('nearest', 'wrap')) - .0005)


def combed_down(G):
    """growth.py lets the whorl wind all the way down, so on one temple hair lay across, toward the eye, and on the other it hung; and in the nape the two halves met in a line. Lit from the side each such field is one grey
    patch with an edge. Below the top of the ears it lies down and a little forward on both sides alike, in the nape straight down, drawing together without a seam"""
    way = G.way
    def lie(q, n=None, g=None):
        f, n = way(q, n, g); a, t = G.az(q), G.th(q); out = lambda v: unit(v - n * dot(v, n)); x = q[:, 0]; side = S(56, 78, t) * S(48, 62, a) * (1 - S(112, 128, a)); low = S(92, 108, t) * S(108, 126, a); w = .16 * G.n1(q * 1.7) + .14 * G.n2(q)
        e = out(np.stack([0 * a, 0 * a - 1, .34 * S(100, 70, a)], 1)); m = out(np.stack([-np.tanh(x / .10) * .30 * S(108, 126, t), 0 * a - 1, 0 * a], 1)); f = unit(f * (1 - np.maximum(side * .82, low * .94))[:, None] + (e * (1 - low)[:, None] + m * low[:, None]) * np.maximum(side * .82, low * .94)[:, None]); return unit(f + np.cross(n, f) * (w * np.maximum(side, low))[:, None]), n
    return lie


def crop(P, look, long, stand, own, square, sit, full, ring, pale, beard, cap, seed, whorl=(166, 29), grey_ear=0., bare=5., fine=1., calm=.35, coats=(1., 1., 1.), uneven=1.):
    G = Growth(P, whorl=whorl, seed=seed, push=((.10, .16), sit, 13.) if sit else None); G.way = combed_down(G); K, C, H, M, F = P.K, P.C, P.H, P.M, P.far; r = np.random.default_rng(seed + 1); p1, p2, p3 = field(seed + 11, .40), field(seed + 12, .14), field(seed + 13, .07); top, front, side, nape = (v / 1000 for v in long); s_top, s_front, s_side = stand
    fore = lambda q: S(56, 40, G.az(q)) * S(16, 5, G.inn(q))                          # the hair that makes the front line
    down = lambda q: np.maximum(S(60, 82, G.th(q)) * S(50, 66, G.az(q)), S(74, 100, G.th(q)))
    low = lambda q: S(92, 116, G.th(q)) * S(100, 124, G.az(q))
    def cut(q):
        """how long the shears left it, metres"""
        L = mix(mix(top, front, fore(q)), side, down(q)); L = mix(L, nape, low(q)) * (1 + uneven * (.09 * p1(q) + .10 * p2(q) + .05 * p3(q))); i = np.maximum(G.inn(q), 0) * .00172; edge = i + .0050 - .0020 * S(88, 100, G.az(q)) * S(134, 122, G.az(q)) + .002 * p2(q); return K * np.maximum(mix(L, np.minimum(L, edge), S(54, 68, G.az(q))), .0030)
    def up(q, u): return u * (1 + .22 * p1(q)) * mix(mix(s_top, s_front, fore(q)), s_side, down(q)) * mix(np.interp(G.inn(q), [0, 6], [.60, 1.]), 1., fore(q) * square)
    near = lambda q, a, b: mix(S(a, b, G.inn(q)), S(a * .2 - .5 * (1 - square), a * .2 + 1.4, G.inn(q)), fore(q) * square)      # how thick it stands behind the line: slowly at the temples, at once at the front
    burn = lambda q: 1 - .60 * S(68, 76, G.az(q)) * S(106, 98, G.az(q)) * S(84, 94, G.th(q))
    far = lambda l: float(np.clip(l / K / .036, .10, .55)); rows = lambda l: 2 if l < .008 * K else 3 if l < .016 * K else 4
    other = (lambda q: r.random(len(q)) < pale[2] * S(pale[0], pale[1], G.th(q) + .10 * np.maximum(G.az(q) - 60, 0)) * S(60, 78, G.az(q))) if pale else (lambda q: np.zeros(len(q), bool)); ear_grey = lambda q: r.random(len(q)) < grey_ear * S(16, 5, np.hypot((G.az(q) - 92) * .55, G.th(q) - 76))

    ear_only = [not pale]
    def put(k, x, h, c, nn, kd, every, wide=1.5, **w):
        card(M, x, h, c, nn[k], **w)
        if k % every == 0: card(F, x if len(x) < 4 else resample(x, 3)[0], h * wide, c, nn[k], **{**w, 'thin': None})
        if kd[k]:                                                                   # hair of the other colour: single ones (the game draws a whole piece in the cord's colour solid)
            y = resample(x, 2 if len(x) < 4 else 3)[0]; e = unit(np.cross(y[-1] - y[0], nn[k])); t = np.linspace(0, 1, len(y))[:, None]
            for u in r.uniform(-1, 1, 1 if ear_only[0] or k % 2 else 2): one(M, y + e * u * (h + .0010 * K * t) + nn[k] * r.uniform(0, .0012) * K * t, K * (r.uniform(.000022, .000032) if ear_only[0] else r.uniform(.000030, .000048)), nn[k], far=.2); M.kind[-1][:] = CORD
    # 1. close to the skin: pieces that lie along it, so nobody looks in between the hairs and sees the scalp where hair is this thick
    p, q, nn = G.roots(int(1240 * full), lambda q: near(q, 1.5, 8.) * burn(q) * (.58 + .42 * np.maximum(S(66, 50, G.az(q)) * S(26, 14, G.inn(q)), S(40, 26, G.th(q)))), seed + 20); i = G.inn(q); e = np.maximum(S(2, 11, i), .8 * square * fore(q) * S(.5, 3, i)); X = G.lie(p, q, nn, K * .016 * (.46 + .54 * e), (.0005 * K, .0019 * K), seed + 21, own=.22); flat = S(78, 98, G.th(q)); kd = other(q)
    # near the line only pieces of short single hairs with skin between them (nub), narrower and shorter the nearer they lie: the close ones (nap) have straight sides, and one of those on bare skin is a tile with four
    # corners, black on Battista's temple, white on Diego's (26 Dec). Farther in the ones that thin out toward their sides, then the close ones, all of them narrower at both ends
    deep = S(bare, bare + 5., i); close = S(bare + 5., bare + 12., i); shape = lambda a: None if a else (.55, 1., .62)
    def cell(k): return r.choice(N_.NUB) if deep[k] < r.random() or flat[k] > r.random() else r.choice(N_.NAP if close[k] > r.random() else N_.THIN)
    for k in range(len(q)):
        c = cell(k); a = c in N_.NUB; w = K * .0054 * (.52 + .48 * e[k]) * (mix(.50, 1., S(.5, bare + 2., i[k])) if a else 1.); x = X[k] if k % 4 == 0 else X[k][[0, 1, 3]]
        put(k, x, w, c, nn, kd, 1 if k % 4 == 0 else 2, 1.3, mass=.97, mirror=r.random() < .5, layer=1, far=.12, rise=.45, v=(0., 1. if a else .45 + .55 * float(e[k])), thin=None if a else np.interp(np.linspace(0, 1, len(x)), [0, .4, 1], shape(a)))
    def coat(n, dense, sd, share, steep, half, cells, layer, wild, roll, lie_=(.55, .95), every=2, curl=(.02, .16), meet=.12, thin=None):
        """hair that stands: every piece as long as the hair there, steeper at its root than at its end"""
        p, q, nn = G.roots(int(n * full), dense, seed + sd, tries=7); L = cut(q) * r.uniform(*share, len(q)); u = up(q, r.uniform(*steep, len(q))); X = G.locks(p, q, nn, L, u, u * r.uniform(*lie_, len(q)) * mix(1., .45, down(q)), seed + sd + 1, curl=curl, turn=.05, own=own * wild, bend=.22, meet=meet, reach=.005, off=.0006, stand=.4, weight=.05, m=10, cap=cap); e = np.maximum(S(1, 9, G.inn(q)), square * fore(q)); flat = S(76, 100, G.th(q)); kd = other(q) | ear_grey(q)
        i = G.inn(q); slim = tuple(c for c in cells if c not in N_.NAP + N_.THIN) or N_.TUFT[2:] + N_.WISP
        for k in seen(P, X, cap):
            m = rows(L[k]); x = resample(X[k], m)[0]; c = r.choice((cells if S(bare - 1., bare + 5., i[k]) > r.random() else slim if i[k] > 1.5 + r.random() * 2 else N_.FEW) if flat[k] * .8 < r.random() else N_.WISP + N_.STUB); put(k, x, K * r.uniform(*half) * (.45 + .55 * e[k]), c, nn, kd, every, 1.6, mass=.84 + .10 * flat[k], mirror=r.random() < .5, layer=layer + r.random(), roll=r.normal(0, roll) * (1 - .5 * flat[k]), far=far(L[k]), thin=thin and np.interp(np.linspace(0, 1, m), [0, .35, 1], thin))
    # 2. the body of it, 3. tufts, 4. a few hairs to a piece, to its outline and over it
    coat(900 * coats[0], lambda q: near(q, 2.5, 9.) * burn(q), 24, (.80, 1.04), (.65, 1.10), (.0018, .0030), N_.NAP + N_.THIN * 2 + N_.TUFT, 3, .8, .30)
    coat(1180 * coats[1], lambda q: near(q, .5, 6.) * burn(q), 28, (.84, 1.12), (.75, 1.30), (.0010, .0019), N_.TUFT * 2 + N_.WISP, 5, 1., .45, every=3, meet=.25, thin=[.6, 1., .85])
    coat(1250 * coats[2], lambda q: near(q, -.6, 3.5) * (.6 + .4 * burn(q)), 32, (.80, 1.20), (.70, 1.55), (.0009, .0018), N_.FEW + N_.WISP[2:], 8, 1.7, .6, every=6, curl=(.03, .30), meet=.04)
    # 5. single hairs that stand out over the outline: against the sky short hair is a fringe of ends, never a line
    p, q, nn = G.roots(int(1100 * ring), lambda q: near(q, 0, 4.), seed + 36, tries=6); L = cut(q) * r.uniform(.90, 1.30, len(q)); u = up(q, r.uniform(.8, 1.9, len(q))); X = G.locks(p, q, nn, L, u, u * .8, seed + 37, curl=(.02, .20), turn=.05, own=own * 2.2, meet=0, off=.0005, stand=.4, weight=.03, m=8, cap=cap); kd = other(q) | ear_grey(q)
    for k in seen(P, X, cap): one(M, resample(X[k], 3)[0], K * r.uniform(.000026, .000044), nn[k], far=far(L[k])); M.kind[-1][:] = CORD if kd[k] else HAIR
    # 6. the front line itself: a close row of ends at full height, a hair's breadth forward and back; a few hairs to a piece at most, or the row is a row of crumbs
    if square:
        p, q, nn = G.roots(int(300 * square * full), lambda q: S(-.9, .3, G.inn(q)) * S(4.5, 2.2, G.inn(q)) * S(48, 36, G.az(q)), seed + 40, tries=60); L = cut(q) * r.uniform(.72, 1.06, len(q)); u = up(q, r.uniform(.7, 1.25, len(q))); X = G.locks(p, q, nn, L, u, u * .7, seed + 41, curl=(.02, .14), turn=.05, own=own, meet=.15, off=.0005, stand=.4, weight=.06, m=8, cap=cap); kd = other(q)
        for k in seen(P, X, cap): put(k, resample(X[k], 3)[0], K * r.uniform(.0009, .0017), r.choice(N_.WISP * 2 + N_.FEW), nn, kd, 3, mass=.86, mirror=r.random() < .5, layer=6, roll=r.normal(0, .5), far=far(L[k]))
    # 7. the end of the nape and the skin behind the ears: cut closest there, thinning out over the last of the darkened skin
    p, q, nn = G.roots(int(480 * full), lambda q: S(-.8, 4.0, G.inn(q)) * (.55 + .45 * S(140, 156, G.az(q))), seed + 44, tries=30, low=.0070); L = np.minimum(cut(q), .010 * K) * r.uniform(.55, 1.15, len(q)); X = G.locks(p, q, nn, L, .42, .08, seed + 45, own=.28, meet=.1, m=8); kd = other(q)
    for k in range(len(q)): put(k, resample(X[k], 3)[0], K * r.uniform(.0008, .0016), r.choice(N_.FEW), nn, kd, 1, 1.4, mass=.85, mirror=r.random() < .5, layer=7, roll=r.normal(0, .3), far=.12)
    # 8. the edge: single short hairs on the skin, from a finger's breadth behind the line to a little before it, so it is a line made of hairs: long and close inside, short, fine and far apart at its end
    for n_, dense, share, wide, up_, sd in ((900 * fine, lambda q: S(-3.6, 1.2, G.inn(q)) ** 1.6 * S(9, 3, G.inn(q)), (.30, 1.), (.000018, .000033), (.35, .10), 48), (620 * fine, lambda q: S(-.8, 2.4, G.inn(q)) * S(10, 5, G.inn(q)) * S(76, 60, G.az(q)), (.55, 1.05), (.000022, .000038), (.9, .55), 52)):
        p, q, nn = G.roots(int(n_ * full), dense, seed + sd); i = G.inn(q); L = np.minimum(cut(q), .011 * K if sd == 48 else 1.) * r.uniform(*share, len(q)) * mix(.55, 1., S(-2.5, 2.5, i)); X = G.locks(p, q, nn, L, up_[0] * (s_side * 1.6 + .5), up_[1], seed + sd + 1, own=.34, meet=0, off=.0005, m=8, cap=cap); kd = other(q)
        for k in seen(P, X, cap): one(M, resample(X[k], 3)[0], K * r.uniform(*wide) * mix(.7, 1., S(-2.5, 1.5, i[k])), nn[k]); M.kind[-1][:] = CORD if kd[k] else HAIR
    still(P); M.calm = calm; hollows(P)
    if beard and not cap: beside(beard.get('style', 'black-bar-moustache')).attach(P, beard)
    elif beard: beside(beard.get('style', 'black-bar-moustache')).attach(P, beard)
    print('points', M.k); write(P, P.out, {'least': .010, **SHORT, **DULL, **look, **hat(P, cap)}, pic=N_.PIC, cov=N_.COVER)


def grow(P, look={}, long=(18., 15., 13., 7.), stand=(.95, .80, .26), own=.17, square=1., sit=.26, full=1., ring=1., pale=None, beard=None, cap=(.047, -.08, .08, .0065), grey_ear=.14, seed=5200, bare=5., fine=1., calm=.35, coats=(1., 1., 1.), uneven=1., **opt):
    twice(P, lambda c: crop(P, look, long, stand, own, square, sit, full, ring, pale, beard, c, seed, grey_ear=grey_ear, bare=bare, fine=fine, calm=calm, coats=coats, uneven=uneven), cap)
