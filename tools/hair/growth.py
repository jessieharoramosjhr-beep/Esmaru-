"""How short hair grows: out of a whorl at the crown, forward over the top, down the sides, down the nape, and each hair up off the skin before its weight turns it over.

Long hair goes where its weight and a comb send it (drape.py). Hair of a few millimetres to a few centimetres does not: it stands the way its root points, and what one sees is
that growth itself, the whorl, the thin uneven line at the brow, and the cut ends. So here every root lies on the person's own skin (not on the smoothed skull the long styles use:
a millimetre too high or too low is a quarter of a shorn hair), spread as evenly as pores are, and follows one field of growth over the whole head.
Used by styles/shorn.py, styles/shear-crop.py and styles/short-waves.py; fits any head.
The research it follows: docs/research/CASTILIAN-FACES.md, "Hair and beard" (cut with shears or a knife: ends uneven by one to two centimetres in long hair, by a few millimetres
in short; no taper, no shaved nape), and docs/research/HAIR-LOOK.md. Where the whorl sits, how far it winds and how steeply hair leaves the skin are guesses from ordinary heads.
                                                                                                                                                               (numpy, scipy)"""
from groom import *
import ringlets as R_, waves as W_
from roots import ear_of, fit_line
DARK = dict(root=[.0036, .0027, .0023], tip=[.0105, .0068, .0050])                   # his colour at every length (styles/dark-curls.py)

SHORT = dict(root=[.0052, .0037, .0030], tip=[.0105, .0068, .0050])                  # the same, as it looks where a hair is only as long as the first part of a long one: neither the shade at its root nor the sun at its tip
DULL = dict(sheen=[.62, .58, .55])                                                   # short hair stands on end: it hardly shines, where long hair lies in bands that do


def field(seed, scale, n=9):
    """a slow random value over the head, about -1 to 1. scale: how far apart (on a head of radius 1) it changes"""
    r = np.random.default_rng(seed); k = unit(r.normal(0, 1, (n, 3))) * r.uniform(.7, 1.4, (n, 1)) * 2 / scale; p = r.uniform(0, TAU, n); return lambda q: np.sin(q @ k.T + p).sum(-1) / np.sqrt(n / 2) * .7


class Growth:
    """the way hair grows on one head. whorl: where it starts, (degrees round from the face, degrees down from the crown); hand: which way it winds (1 or -1); wind: how far it
    winds before it runs straight, degrees; push: at the brow, hair pushed (to the person's left, up) by a hand, how strongly, and how many degrees behind the line that ends"""

    def __init__(s, P, whorl=(166, 29), hand=1, wind=26., push=None, seed=700):
        s.P, H = P, P.H; fit_line(H); s.H, s.C, s.K = H, P.C, P.K; s.ears = np.pad(ear_of(H)[0], ((0, 0), (2, 2)), 'wrap'); s.w = direction(np.array(whorl[0] * DEG), np.array(whorl[1] * DEG)); s.hand, s.wind, s.push = hand, wind, push
        A, B = H.on_scalp(direction(np.array([whorl[0], whorl[0]]) * DEG, np.array([whorl[1], whorl[1] + 1.5]) * DEG)); P.groom = dict(part=(A, B), thick=np.array([[0, .0006], [.01, .0024], [.03, .0036], [.6, .0040]]), front=(.10, .9), back=0., side_back=.06, down=.22, leave=(-.2, -.15))
        # the head without ears (drape.py) loses a few millimetres of the back of the skull, and hair this short would sink into it: the true skull there
        t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear)
        s.n1, s.n2, s.n3, s.n4, s.n5 = (field(seed + i, k) for i, k in enumerate((.62, .26, .30, .12, .045)))

    def az(s, q): return np.abs(angles(q)[0]) / DEG
    def th(s, q): return angles(q)[1] / DEG

    def inn(s, q):
        """how far behind the hairline, degrees (some 1.7 mm each); the line itself wanders, and never runs like a ruler"""
        a, t = angles(q); return (s.H.hairline(a) - t) / DEG + 1.3 * s.n3(q) + 1.1 * s.n4(q) + .8 * s.n5(q)

    def ear(s, q, k=.5):
        """which places lie on or behind an ear, seen from the middle of the head (roots.py finds them on every head by itself). k: how near its edge, 0 outside it to 1 well inside"""
        a, t = angles(q); return map_coordinates(s.ears, [np.clip(t / np.pi * s.H.NT - .5, 0, s.H.NT - 1), (a / TAU + .5) * s.H.NA - .5 + 2], order=1, mode='nearest') > k

    def hand_at(s, q):
        """how much a place at the brow is under the hand that pushed the hair there, 0 to 1. Not at the corner the hand comes from: hair there would be combed out over the bare temple"""
        return 0 * q[:, 0] if s.push is None else np.exp(-(np.maximum(s.inn(q), 0) / s.push[2]) ** 2.2) * S(66, 40, s.az(q)) * s.push[1] * (1 - S(20, 40, s.az(q)) * S(0, .2, -np.sign(s.push[0][0]) * q[:, 0]))

    def way(s, q, n=None, g=None):
        """which way hair lies at a direction q from the middle of the head: a unit vector along the skin there, and the skin's own way out. g: how much the hand has it (hand_at)"""
        n = unit(q) if n is None else n; out = lambda v: unit(v - n * dot(v, n)); far = np.arccos(np.clip(q @ s.w, -1, 1)) / DEG; e = out(q - s.w * (q @ s.w)[:, None] + 1e-6 * UP); b = np.cross(n, e) * s.hand
        a, t = s.az(q), s.th(q); turn = 1.15 * np.exp(-(far / s.wind) ** 1.6) + .16; e = e * np.cos(turn)[:, None] + b * np.sin(turn)[:, None]
        d = S(58, 98, t) * S(28, 62, a); e = unit(e * (1 - .72 * d)[:, None] + out(np.broadcast_to(-UP, q.shape)) * (.72 * d)[:, None])                       # the sides and the nape: down
        e = unit(e + out(np.stack([-np.sign(q[:, 0]) * S(132, 170, a) * S(112, 130, t) * .5, 0 * a, 0 * a], 1)) * 1.)                                           # low in the nape it draws together to the middle
        if s.push is not None:
            x, y = s.push[0]; g = s.hand_at(q) if g is None else g; e = unit(e * (1 - g)[:, None] + out(np.stack([0 * a + x, 0 * a + y, 0 * a - .35 * y], 1)) * g[:, None])
        w = .30 * s.n1(q) + .22 * s.n2(q); return unit(e * np.cos(w)[:, None] + np.cross(n, e) * np.sin(w)[:, None]), n

    def neck(s):
        """the skin of the nape below the made head, which is the body's own: no painter darkens it, and it bends with the neck while hair moves with the head (STRAND16), so
        nothing can be rooted far down on it. (places, normals, triangles)"""
        if not hasattr(s, 'low'):
            from scipy.spatial import Delaunay
            F, (X, N) = s.P.face, s.P.shade; h = len(F['P']); X, N = X[h:], unit(N[h:]); d = X - s.C; c = unit(d); k = (s.az(c) > 112) & (s.th(c) > 104) & (np.linalg.norm(d, axis=1) < .165 * s.K) & (s.inn(c) > -12) & ((N * c).sum(1) > .05); X, N, d = X[k], N[k], d[k]
            I = Delaunay(np.stack([np.arctan2(d[:, 0], -d[:, 2]) * .06 * s.K, d[:, 1]], 1)).simplices; e = np.linalg.norm(X[I] - X[np.roll(I, 1, 1)], axis=2).max(1); s.low = X, N, I[e < .020 * s.K]
        return s.low

    def sit(s, p, off):
        """places moved out or in along the skin's way until they stand `off` metres from the true skin (not from the smoothed skull): places, the skin's way out"""
        q, n, h = s.H.lift(p, 0.); return q + n * (off - np.maximum(h, 0))[..., None], n

    def lie(s, p, q, nn, L, off, seed, own=.12, m=4):
        """pieces of skin's worth of hair laid along the skin the way it grows there: L long, begun half a length before their root, `off` from the skin at their root and at their end"""
        u = np.random.default_rng(seed); n = len(p); a = u.normal(0, own, n); X = [p]
        for sg, k in ((-1, m // 2), (1, m - 1 - m // 2)):
            x = p; Y = []
            for j in range(k): d = unit(x - s.C); f, o = s.way(d, d); b = np.cross(o, f); f = f * np.cos(a)[:, None] + b * np.sin(a)[:, None]; x, _ = s.sit(x + f * (sg * L / (m - 1))[:, None], 0.); Y.append(x)
            X = Y[::-1] + X if sg < 0 else X + Y
        X = np.stack(X, 1); t = np.linspace(0, 1, m); O = np.stack([s.sit(X[:, j], mix(off[0], off[1], t[j]))[0] for j in range(m)], 1); return O

    def roots(s, n, dense, seed, tries=9, low=0):
        """n roots on the skin, as evenly spread as pores: places, directions from the middle of the head, the skin's way out. dense(q): how thick hair stands there, 0 to 1. low: only the last of the nape, so many
        metres to either side of where the made head ends, for hairs that hang over that seam and soften it"""
        r = np.random.default_rng(seed); m = n * tries; F = getattr(s.P, 'face', None)
        if F is not None:
            X, N, I = F['P'], F['N'], F['I']; Y, O, J = s.neck(); h = len(I); X, N, I = np.concatenate([X, Y]), np.concatenate([N, O]), np.concatenate([I, J + len(X)]); t = X[I]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); mid = unit(t.mean(1) - s.C); nape = np.arange(len(I)) >= h
            def on(i): w = r.dirichlet([1, 1, 1], len(i)); return (w[:, :, None] * X[I[i]]).sum(1), unit((w[:, :, None] * N[I[i]]).sum(1))
            g = area * ~nape * (s.th(mid) > 104) * (s.az(mid) > 108); made = cKDTree(on(r.choice(len(I), 40000, p=g / g.sum()))[0])      # the back of the made head: under it the neck's skin is hidden
            g = area * (s.inn(mid) > -9) * (mid[:, 1] > -.93) * (.03 + dense(mid).clip(0, 1)) * (nape | (s.th(mid) > 116) & (s.az(mid) > 116) if low else 1); i = r.choice(len(I), m, p=g / g.sum()); p, nn = on(i); q = unit(p - s.C); nape = nape[i]
            h = np.linalg.norm(p - s.C, axis=1) - s.H.rad(q); a, t_ = s.az(q), s.th(q); ear = s.ear(q, .3); under = made.query(p)[0]; ear = ~ear & ((nn * q).sum(1) > .2); keep = np.where(nape, under < .3 * low * s.K, ear * np.exp(-(cKDTree(p[nape]).query(p)[0] / (low * s.K)) ** 2)) if low else ear & ~nape
        else: a = r.uniform(-np.pi, np.pi, m * 2); q = direction(a, np.arccos(r.uniform(-.93, 1, m * 2))); p = s.H.on_scalp(q); nn = q; keep = (s.az(q) > 125) & (s.inn(q) < low / .00172) if low else np.ones(len(q), bool)
        g = dense(q) * keep * ~s.ear(q, .3); keep = r.random(len(q)) < np.clip(g * 3, 0, 1); p, q, nn, g = p[keep], q[keep], nn[keep], g[keep].clip(.05, 1)
        # the farthest from the others first, a wider place for each where hair is thin
        lo, hi = .0002, .02
        for _ in range(9):                                                                  # how far apart they have to stand for n of them to find room
            c = np.sqrt(lo * hi); k = s.apart(p, c / np.sqrt(g), n * 2); lo, hi = (c, hi) if len(k) > n else (lo, c)
        k = s.apart(p, lo / np.sqrt(g), n); return p[k], q[k], nn[k]

    def locks(s, p, q, nn, L, up, lie, seed, curl=(.10, .30), turn=.090, own=.16, bend=.30, meet=.35, reach=.010, stand=.6, off=.0012, m=14, weight=.10, most=None, cap=None):
        """the way of many locks from the skin. up, lie: how steeply each leaves it and how steeply it stands at its end (the slope off the skin, by lock); curl: how far the hair leans
        out of its own way as it winds, at the root and at the tip, one full turn in `turn` metres of hair: the same hair looks straight at two centimetres, bends at five and
        closes its first curl at eight. own: how much each goes its own way; bend: how much neighbours swing aside together; meet, reach: how far the ends of neighbours lean together,
        and from how far (hair thick with salt and a day's oil does); stand: how much higher the hair stands that a hand has pushed up at the brow; off: how close it may come to the skin; most: how
        far each may stand off the head at most, metres; cap: a soft cap over it (full-curls.py): what lies above its edge is pressed flat, what comes out under it springs up"""
        H, C, K, u = s.H, s.C, s.K, np.random.default_rng(seed); n = len(p); x = p - nn * .0006 * K; X = [x]; v = None; ds = (L / (m - 1))[:, None]; far = np.arccos(np.clip(q @ s.w, -1, 1)) / DEG; a0 = u.normal(0, own, n) * (1 + 3 * np.exp(-(far / 8) ** 2)); g = s.hand_at(q); swing = bend * s.n1(q * 1.4) + u.normal(0, bend * .4, n); ph = 2.6 * s.n3(q * .8) + u.normal(0, .55, n); hand = np.where(s.n2(q * .8) > -.15, 1., -1.)
        up, lie = (np.broadcast_to(np.asarray(k, float), (n,)) * (1 + stand * g) for k in (up, lie)); own_c = u.uniform(.6, 1.4, n)
        for j in range(1, m):
            t = j / (m - 1); d = unit(x - C); f, o = s.way(d, d, g=g * (1 - .35 * t)); b = np.cross(o, f); a = a0 + swing * t; f = f * np.cos(a)[:, None] + b * np.sin(a)[:, None]; b = np.cross(o, f); r = np.linalg.norm(x - C, axis=1)
            axis = unit(f + o * mix(up, lie, t ** .8)[:, None] - UP * weight * t); e = np.cross(axis, b); w = ph + hand * TAU * t * L / (turn * K); c = (mix(curl[0], curl[1], t) * own_c).clip(0, 1.2)[:, None]; want = unit(axis * np.sqrt(np.maximum(1 - c * c * .8, .04)) + (b * np.cos(w)[:, None] + e * np.sin(w)[:, None]) * c); v = unit(o * .4 + want) if v is None else unit(mix(v, want, .62)); x = x + v * ds
            d = x - C; r = np.linalg.norm(d, axis=1); d = d / r[:, None]; need = H.rad(d) + off * K * min(1, 3 * t); lobe = H.rad(d, True); need = np.where((lobe - H.rad(d) > .003 * K) & s.ear(d, .2), np.maximum(need, lobe + .0012 * K), need); r = np.maximum(r, need)
            if most is not None: h, l = r - H.rad(d), most * .55; r = np.where(h > l, H.rad(d) + l + (most - l) * np.tanh((h - l) / (most - l)), r); r = np.maximum(r, need)
            if cap: r = np.where(above(s.P, C + d * r[:, None], cap) > -.003, np.minimum(r, H.rad(d) + cap[3] * K * .8), r)
            x = C + d * r[:, None]; X.append(x)
        X = np.stack(X, 1)
        if meet:                                                    # a point for every handful of neighbours
            E = X[:, -1]; at = E[u.permutation(n)[:max(n // 5, 3)]]; j = cKDTree(at).query(E)[1]; w = at[j] - E; k = np.linalg.norm(w, axis=1)[:, None]; w = w * np.minimum(1, .45 * reach * K / np.maximum(k, 1e-6)) * (k < reach * 1.6 * K); t = np.linspace(0, 1, m)[None, :, None]; X = X + w[:, None] * t ** 1.7 * (meet * u.uniform(.3, 1.4, n))[:, None, None]
            d = X - C; r = np.linalg.norm(d, axis=2); d = d / r[..., None]; X = C + d * np.maximum(r, H.rad(d.reshape(-1, 3)).reshape(r.shape) + off * .8 * K * S(0, .3, np.linspace(0, 1, m))[None])[..., None]
        X[:, 0] = p - nn * .0006 * K; return X

    @staticmethod
    def apart(p, far, most):
        """which points stand, each at least its own distance from those taken before it"""
        cell = max(float(np.median(far)), 1e-5) * 1.5; at = {}; out = []; key = np.floor(p / cell).astype(int); R = np.ceil(far / cell).astype(int).clip(1, 3); P_ = p.tolist(); F2 = (far ** 2).tolist(); K_ = key.tolist()
        for i in range(len(p)):
            x, y, z = P_[i]; a, b, c = K_[i]; f = F2[i]; R_i = int(R[i]); hit = False
            for u in range(a - R_i, a + R_i + 1):
                for v in range(b - R_i, b + R_i + 1):
                    for w in range(c - R_i, c + R_i + 1):
                        for (x2, y2, z2) in at.get((u, v, w), ()):
                            if (x - x2) ** 2 + (y - y2) ** 2 + (z - z2) ** 2 < f: hit = True; break
                        if hit: break
                    if hit: break
                if hit: break
            if not hit:
                at.setdefault((a, b, c), []).append((x, y, z)); out.append(i)
                if len(out) >= most: break
        return np.array(out, int)


def card(M, x, half, cell, n, mass=.6, v=(0., 1.), mirror=False, layer=5., roll=0., thin=None, far=1., rise=0.):
    """a piece of the picture on a straight or bent strip that lies as it is laid. x: its middle line, one row of two points for each place on it; half: half its breadth, metres;
    n: the skin's way out where it grows; mass: how much it is lit as part of the whole head and not as a strip of its own (short hair whose every tuft catches the light by itself
    looks like scales); thin: a share of the breadth, row by row; far: how far along a long hair its tip would be, 0 to 1 (STRAND16 gives a hair its colour and its sway by that); rise: how
    steeply the hairs on it stand off it, though it lies flat itself (the light falls on them as on standing hair)"""
    u0, u1, a, b = R_.CELLS[cell]; a, b = a + (b - a) * v[0], a + (b - a) * v[1]; k = len(x); T = unit(np.gradient(x, axis=0)); o = np.broadcast_to(n, x.shape); N = unit(o - T * dot(o, T)); B = np.cross(T, N)
    if roll: N, B = N * np.cos(roll) + B * np.sin(roll), B * np.cos(roll) - N * np.sin(roll)
    w = half * (np.ones(k) if thin is None else thin); P = np.stack([x - B * w[:, None], x + B * w[:, None]], 1); L = unit(N * (1 - mass) + o * mass); g = np.array([.02, .98]) if not mirror else np.array([.98, .02]); t = np.linspace(0, 1, k); V = np.clip((a + (b - a) * t) * .5, .0006, .4985) + (1. if mirror else 0.); D = unit(T + o * rise) if rise else T
    M.add(P, np.repeat(D[:, None], 2, 1), np.repeat(L[:, None], 2, 1), np.broadcast_to(u0 + (u1 - u0) * g, (k, 2)), np.repeat(V[:, None], 2, 1), t[:, None] * far, grid(k, 2), kind=HAIR, layer=layer)


def one(M, x, half, n, layer=9., far=.15):
    """a single hair, cut off square as shears leave it: hardly thinner at its end than at its root"""
    k = len(x); T = unit(np.gradient(x, axis=0)); o = np.broadcast_to(n, x.shape); N = unit(o - T * dot(o, T)); t = np.linspace(0, 1, k); W = half * (1 - .35 * t ** 3); M.add(np.repeat(x[:, None], 2, 1), np.repeat(T[:, None], 2, 1), np.repeat(N[:, None], 2, 1), np.broadcast_to(np.array([0., 1.]), (k, 2)), np.repeat(t[:, None], 2, 1), t[:, None] * far, grid(k, 2), wid=W[:, None], layer=layer)


def still(P):
    """hair this short hardly swings: one guide that never moves, and every hair's colour and tremble by its own length (far, above) and not by where on the head it grows. Without the
    second half all hair below the middle of the skull counted as the tip of a long one: three times as light as the hair above it, in a level line round the head"""
    P.G = [P.C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; P.loose = {-1: 0}; P.farloose = {-1: 0}


def twice(P, draw, cap):
    """the hair, and the same hair under a soft cap (cap: how high its edge runs and what room it leaves, as in full-curls.py), saved as <name>-cap"""
    bare, slug = P.H.bare.copy(), P.slug; draw(None)
    if cap: P.slug = slug + '-cap'; P.H.bare, P.M, P.far, P.G, P.loose, P.farloose = bare, Mesh(), Mesh(), [], {}, {}; draw(cap); P.slug = slug


def above(P, x, cap):
    """how far each place is above the edge of the cap, metres"""
    v = x - P.C; return v[..., 1] - (cap[0] * P.K + cap[1] * v[..., 2] + cap[2] * v[..., 0])


def seen(P, X, cap):
    """which locks come out under the cap; the rest is inside it and need not be drawn. Nor is one that shows no more than a finger's breadth of its tip under the edge: alone on the forehead that
    is no lock but a dark tooth, and a hand that sets a cap on its head tucks it in"""
    if not cap: return np.arange(len(X))
    h = [above(P, np.asarray(x), cap) for x in X]; return np.flatnonzero([v.min() < (-.016 if v[0] > .002 else .010) for v in h])


def hat(P, cap):
    """for the look: hair farther up than this is inside the cap and not drawn (STRAND16)"""
    if not cap: return {}
    v = P.C - P.o; return dict(hat=[round(float(v[1] - .098 + cap[0] * P.K - cap[1] * v[2] - cap[2] * v[0] + .012), 4), -cap[1], -cap[2]])
