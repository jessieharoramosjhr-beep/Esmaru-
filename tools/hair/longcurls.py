"""Curly hair left to grow, twenty centimetres and more: what its own weight does to it, and how it lies on head, neck and shoulders (Mateo, 25 Dec 2026).
The same curl at every length. One full turn of it uses up about nine centimetres of hair, whether it is stretched or not. Close to the skin the whole length hangs on it, so there it
is drawn nearly straight; toward the end less and less hangs below, and it winds: first a long S, then an open spiral. So a lock is described here by the hair itself: how far
along it, how wide it winds there (weight below), and how much of its length that leaves for the way it has to go. That is why 35 centimetres of hair only reach the shoulder.
A lock is a few hundred hairs that dried together: one or two broad strips, thinner ones a little out of step that part from it toward the end, and single hairs (waves.jpg, waves.py).
It is led from its root the way hair is combed there, over the skull at its own depth, hangs from the widest part of the head by its weight, and lies on neck, shoulder and shirt where
it meets them. Neighbours wind together; no two end at one height, since it was cut with shears or never. Under it short hair lies along the skin, so no scalp shows between two locks;
at the face there is no line: down, single hairs, thin wisps, then locks.
Neighbours wind alike (field 7), so a wave runs on from lock to lock. On top the locks lie on one another: none bridges the air (settle). A few locks the hand did not take along fall
beside the face, split into thin ones (fallen); under a cap the brow's hair runs back beneath the band (brim); in front of the ear it is short and fine (sideburn).
The strips turn to the eye. Where two of them cross, the one behind was cut off square, like a shingle; and where one runs straight at the eye over the crest it stood up as a blunt stump.
'lean' in the hair's file asks STRAND16 to tilt each about its own length, to sink and narrow the ones on the outline and to let the ones seen end on fade. 0 leaves a head as it was.
What hangs below the ear follows the simulated strands of the game (HAIR16): guides for both sides of the face, over the shoulders and down the back.
Used by collar-curls.py, shoulder-curls.py and tied-curls.py, which say what each looks like and why.                                             (numpy, scipy)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from groom import *
import ringlets as R_, waves as W_
from scipy.ndimage import maximum_filter
DARK = dict(root=[.0036, .0027, .0023], tip=[.0105, .0068, .0050])                   # nearly black, brown only where the sun goes through it (dark-curls.py)
TURN = .090                                                                          # metres of hair in one full turn of the curl


def field(seed, scale, n=9):
    """a slow random value over the head, about -1 to 1: scale, how far apart (on a head of radius 1) it changes"""
    r = np.random.default_rng(seed); k = unit(r.normal(0, 1, (n, 3))) * r.uniform(.7, 1.4, (n, 1)) * 2 / scale; p = r.uniform(0, TAU, n); return lambda q: np.sin(q @ k.T + p).sum(-1) / np.sqrt(n / 2) * .7


class Long:
    """one head of long curls on the work bench. part: where it parts, metres to the person's own left; crooked: how far the parting wanders; tall: how far the hair stands off the
    head; curl: half the width of an open curl at the end, metres; turn: metres of hair in one turn; back: how much the hair at the front is pushed back; hang: metres of hair below that halve the curl; shirt: how thick what he wears is, and between which heights it begins (a standing collar); cap: see full-curls.py;
    onset: between which lengths from the root the wave sets in, metres; crack: how sharply it parts, metres (wide, over .01: no parting, it only goes over to both sides); lean: see above; stir: how unevenly the locks
    lie over one another; own: how far each winds out of step with its neighbours"""
    def __init__(s, P, part=.006, crooked=.0025, tall=1., curl=.0115, turn=TURN, back=.45, cap=None, seed=2000, flow=None, hang=.210, shirt=(.0090, -.080, -.110), onset=(.004, .045), crack=.0012, lean=1., stir=1., own=.32):
        s.P, s.H, s.K, s.C, s.M, s.F, s.cap, s.seed, s.r = P, P.H, P.K, P.C, P.M, P.far, cap, seed, np.random.default_rng(seed); H, K = s.H, s.K; s.part, s.tall, s.curl, s.turn, s.back = part, tall, curl * K, turn * K, back; s.locks = []; s.flow = flow; s.hang = hang; s.onset, s.crack, s.lean, s.stir, s.own = onset, crack, lean, stir, own
        t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; s.lobe = gaussian_filter((maximum_filter(H.full - H.bare, 3) > .0016 * K) * ((a0 > 74) & (a0 < 130)) * ((t0 > 70) & (t0 < 130))[:, None], 1.0, mode=('nearest', 'wrap')); H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear)      # the true skull at the back
        if P.shade is not None:                                                    # what it lies on: this person's own neck and shoulders and a shirt's thickness, not the clothes of an older wardrobe
            X, N = P.shade[0], unit(P.shade[1]); k = (X[:, 1] > s.C[1] - .42 * K) & (np.abs(X[:, 0]) < .27); X, N = X[k], N[k]; H.P, H.N = X + N * (shirt[0] * K * S(shirt[1], shirt[2], (X[:, 1] - s.C[1]) / K))[:, None], N; H.tree = cKDTree(H.P)
        s.n = [field(seed + k, z) for k, z in ((1, .55), (2, .22), (3, .50), (4, .40), (5, .30), (6, .12), (7, .24), (8, .45))]; w = np.random.default_rng(seed + 9).uniform(0, TAU, 3)
        s.seam = lambda z: (part + crooked * (np.sin(z / K * 95 + w[0]) * .6 + np.sin(z / K * 210 + w[1]) * .4)) * K * np.clip((z - s.C[2]) / (.09 * K) + .55, 0, 1)      # how far to the left it parts, by depth; it runs into the crown
        A, B = H.on_scalp(direction(np.array([part / .075, np.pi * .985]), np.array([47., 24.]) * DEG)); P.groom = dict(part=(A, B), thick=np.array([[0, .0006], [.010, .0024], [.03, .0036], [.6, .0040]]), front=(.10, .9), back=0., side_back=.08, down=.22, leave=(-.2, -.15))

    down_back = 0.                                                                   # how much farther it goes on lying down the back
    crown = 1.                                                                       # how far it stands off on top, a share
    mat = (.0010, .10)                                                               # how high the short hair on the skin lies, metres, and how unevenly
    lie_over = .80                                                                   # how high a lock that has fallen forward lies over the hair it comes from, a share
    hug = 0.                                                                         # how much closer it lies in the nape
    loft = 1.                                                                        # how far the strips of one lock lie over one another
    lies = (.030, .085)                                                              # how far a lock goes on along the top of a shoulder, metres
    az = lambda s, q: np.abs(angles(q)[0]) / DEG
    th = lambda s, q: angles(q)[1] / DEG
    def inn(s, q): return (s.H.hairline(angles(q)[0]) - angles(q)[1]) / DEG + 1.5 * s.n[4](q) + 1.2 * s.n[5](q)          # how far behind the hairline, degrees; the line itself wanders
    def ear(s, q, k=1.): return np.hypot((s.az(q) - 101) / (11 * k), (s.th(q) - 97) / (15 * k)) < 1
    def on_ear(s, q):
        """where this person's own ears stand out from the skull"""
        a, t = angles(q); i = np.clip(t / DEG / 180 * s.H.NT, 0, s.H.NT - 1).astype(int); j = ((a / DEG + 180) / 360 * s.H.NA).astype(int) % s.H.NA; return s.lobe[i, j] > .5
    def over(s, p): v = p - s.C; c = s.cap; return v[..., 1] - (c[0] * s.K + c[1] * v[..., 2] + c[2] * v[..., 0])          # how far above the cap's edge

    def way(s, p, turn, sg=None):
        """which way hair lies on the head: away from the parting over the top, down and back at the sides, down behind; and out from the head"""
        C, K = s.C, s.K; n = unit(p - C); a, th = angles(n); th = th / DEG; aa = np.abs(a) / DEG; x = p[:, 0] - C[0] - s.seam(p[:, 2]); x = x if sg is None or s.crack > .01 else np.where(sg * x < .0006 * K, sg * .0006 * K, x); lat = np.tanh(x / (s.crack + .045 * S(.030, -.030, p[:, 2] - C[2]))); front = S(.05, .60, n[:, 2])
        v = np.stack([lat * (1 - .80 * S(50, 92, th)) * (1 - .60 * S(.02, -.06, (p[:, 2] - C[2]) / K)), -(.10 + 1.05 * S(28, 80, th)), -(mix(.66, s.back, front) * S(-.95, -.25, n[:, 2]) * (1 - .55 * S(70, 95, th)))], 1)
        if s.flow: v = s.flow(s, p, n, aa, th, v)
        v = unit(v - n * dot(v, n)); b = np.cross(n, v); return unit(v * np.cos(turn)[:, None] + b * np.sin(turn)[:, None]), n

    def volume(s, u):
        """how far the outermost hair stands off the head in a direction, metres: its weight presses it flat on top, it is thickest where it has come together over the sides and behind"""
        a, th = np.abs(angles(u)[0]) / DEG, angles(u)[1] / DEG; x = np.abs(u[..., 0] * .1 * s.K - s.seam(s.C[2] + u[..., 2] * .1 * s.K)); d = S(0, .040 * s.K, x) + S(.12, -.42, u[..., 2]) + (s.crack > .01); return s.K * s.tall * (.0136 + .0059 * S(35, 85, th) + .0020 * S(120, 180, a)) * mix(.62, 1., np.clip(d, 0, 1)) * (1 + (.16 * s.n[6](u) + .10 * s.n[1](u)) * mix(.45, 1., S(18, 50, th))) * mix(s.crown, 1., S(25, 62, th))

    def bend(s, q, u, wide=1.):
        """how wide each lock winds and how much hair one turn takes: much the same as its neighbours, or no wave would run on from lock to lock"""
        R = s.curl * wide * np.clip(np.exp(.24 * s.n[7](q) + u.normal(0, .13, len(q))), .58, 1.45); return R, s.turn * (R / s.curl) ** .5 * u.uniform(.95, 1.05, len(q))

    def radius(s, S_, L, R):
        """how wide a lock winds at S_ metres from its root: wide at the end, drawn straight above by all that hangs below"""
        w = np.maximum(L - S_, 0) / s.K; return R / (1 + (w / s.hang) ** 1.7) * S(*s.onset, S_ / s.K)

    def fall(s, q, L, lay, R, turn, sd, own=.14, rise=.044, floor=None, side=None, flip=None, step=.005, out=.06, weigh=None):
        """the way every lock goes, from root to end: rows of points, evenly spaced along the hair itself. lay: how deep in the hair it lies (1 outermost); floor: the height it was cut at,
        by lock; side: how much each goes to the back (-) or the front (+) once it hangs; flip: how far its end turns up and out, by lock"""
        H, K, C = s.H, s.K, s.C; u = np.random.default_rng(sd); n = len(q); ds = step * K; m = int(np.ceil(L.max() / ds)) + 1; g = .30 * s.n[0](q) + .16 * s.n[1](q) + u.normal(0, own, n); bend = .34 * s.n[2](q) + u.normal(0, .16, n); p = H.on_scalp(q, -.0004); sg = np.where(p[:, 0] - C[0] - s.seam(p[:, 2]) < 0, -1., 1.); sg = np.where((np.abs(p[:, 0] - C[0]) < .02 * K) | (p[:, 2] > C[2]), sg, np.sign(p[:, 0] - C[0])); X = [p]; d = None; rest = np.full(n, 9.); lies = K * u.uniform(*s.lies, n) * (1 + s.down_back * S(115, 155, s.az(q))); z0 = u.uniform(-1, 1, n)
        side = np.zeros(n) if side is None else side; flip = np.zeros(n) if flip is None else flip; L0 = L if weigh is None else weigh
        for j in range(1, m):
            z = j * ds; t = np.clip(z / L, 0, 1); v = p - C; on = S(-.050 * K, .006 * K, v[:, 1])[:, None]; f, nn = s.way(p, g * (1 - .3 * t) + bend * t, sg); flat = unit(nn * [1, 0, 1]); a = s.az(nn); r = s.radius(z, L0, R); use = np.sqrt(1 - np.minimum((TAU * r / turn) ** 2, .70))
            low = v[:, 1] / K; drift = np.stack([0 * a, 0 * a, side * S(-.01, -.05, low)], 1) + flat * ((out * z0 + .04 - .16 * S(66, 86, a) * S(150, 120, a) - .30 * (1 - np.clip(lay, 0, 1)) * S(-.03, -.07, low)) * S(-.02, -.05, low))[:, None]; want = unit(f * on + (-UP + drift) * (1.02 - on))
            e = S(.060, .005, (L0 - z) / K) * flip                                    # the last few centimetres turn out and up
            want = unit(want + (flat * 1.05 + UP * 1.45 * S(.25, 1., e)[:, None]) * e[:, None]); d = want if d is None else unit(mix(want, d, .55)); old = p; p = p + d * (ds * use)[:, None]
            v = p - C; Rr = np.linalg.norm(v, axis=1); w = v / Rr[:, None]; h = s.volume(w) * lay * S(-.002, rise * K, z) ** .8 + .0010
            if s.cap: h = np.where(s.over(p) > -.004, np.minimum(h, s.cap[3] * K * (.25 + .75 * lay) + .0008), h * (1 + .12 * S(-.045, -.012, s.over(p))))
            need = np.maximum(H.rad(w) + h, H.rad(w, True) + np.minimum(h, .0060 * K) * S(.004, .02, z)); Rr = np.where(Rr < need, mix(Rr, need, .75), mix(Rr, need, .70 * on[:, 0])); p = C + w * Rr[:, None]; lo = v[:, 1] < -.050 * K
            if lo.any():                                                             # neck, shoulders, shirt: it lies on them and slides down them, never through
                off = (.0030 + .011 * np.clip(lay[lo], 0, 1.2) * S(-.05, -.09, v[lo, 1] / K) * (1 - s.hug * S(120, 150, a[lo]))) * K + .6 * r[lo] * (1 - .5 * s.hug * S(120, 150, a[lo])); y, nb, hh = H.lift(p[lo], off); p[lo] = y; touch = hh < off * 1.15; k = np.where(lo)[0][touch]; nb = nb[touch]; o_ = k[nb[:, 1] > .60]; rest[o_] = np.minimum(rest[o_], z)
                dd = d[k]; dd = (dd - nb * np.minimum(dot(dd, nb), 0)) * [.30, 1., 1.]; dd = dd + np.stack([np.sign(v[k, 0]) * .02, 0 * k, np.where(v[k, 2] + side[k] * .05 > -.045 * K, .30, -.15)], 1) * np.clip(nb[:, 1:2], 0, 1); d[k] = unit(dd)
            d = unit(mix(d, unit(p - old), .35)); X.append(p)
        X = np.stack(X, 1); Y = []; Z = []
        for i, x in enumerate(X):
            k = max(min(int(round(L[i] / ds)) + 1, m, int((rest[i] + lies[i]) / ds)), 8)      # what comes down on top of the shoulder was cut there: it lies on it by a finger's length and no more
            if floor is not None: b = x[:k, 1] - C[1] < floor[i]; k = max(int(np.argmax(b)), 8) if b.any() else k
            x = x[:k]; y = gaussian_filter1d(x, 1.6, axis=0, mode='nearest'); y[0] = x[0]; Y.append(y); Z.append((k - 1) * ds)
        Z = np.array(Z); return s.fall(q, L, lay, R, turn, sd, own, rise, floor, side, flip, step, out, Z) if floor is not None and weigh is None else (Y, Z)      # once more, now that it is known where each was cut and what hangs on it

    def clear(s, x, least=.0008, over=0.):
        """nothing under the skin, the ears, the neck or the shirt; and on top nothing stands up far out of the rest: the weight below holds it down"""
        H, C = s.H, s.C; w = x - C; d = np.linalg.norm(w, axis=1); w = w / d[:, None]; high = d - H.rad(w) - 1.08 * s.volume(w) - (.0014 * S(.85, .45, w[:, 1]) + over) * s.K; d = d - mix(.70, .96, S(.0, .45, w[:, 1])) * np.maximum(high, 0) * S(-.45, -.05, w[:, 1])
        if s.cap: d = mix(d, np.minimum(d, H.rad(w) + .0036 * s.K), S(-.010, .001, s.over(x)))      # pressed to the head from the cap's edge upward
        y = C + w * np.where(w[:, 1] > -.55, np.maximum(d, np.maximum(H.rad(w), H.rad(w, True)) + least), d)[:, None]; lo = y[:, 1] < C[1] - .055 * s.K
        if lo.any(): y[lo] = H.lift(y[lo], .0022)[0]
        return y

    N_ = 128
    def wind(s, ax, L, R, turn, ph, hand, flat, sd, meet=-.055):
        """a lock's middle line, winding round the way it goes. L: how long the hair is (what weighs on it); meet: the height, metres from the middle of the head, at which it is as far round
        as its neighbours: waves that lie side by side, as on any head of hair, though every lock is its own length"""
        H, C, K = s.H, s.C, s.K; u = np.random.default_rng(sd); k = len(ax); z = np.linspace(0, 1, s.N_); f0 = np.linspace(0, 1, k); from scipy.interpolate import CubicSpline
        x = CubicSpline(f0, ax)(z); l = np.linalg.norm(np.diff(ax, axis=0), axis=1); T = unit(gaussian_filter1d(np.gradient(x, axis=0), 4, axis=0, mode='nearest')); N = unit((x - C) * np.stack([np.ones(s.N_), mix(1., .12, S(.0, -.06, (x[:, 1] - C[1]) / K)), np.ones(s.N_)], 1)); N = unit(N - T * dot(N, T)); B = np.cross(T, N)
        long = (k - 1) * .005 * K; S_ = z * long; g = s.radius(S_, L, R) * (1 + .22 * np.sin(z * 7 * u.uniform(.7, 1.3) + u.uniform(0, 6))); pace = 1 + .10 * np.sin(z * TAU * u.uniform(.6, 1.3) + u.uniform(0, TAU)) + .25 * S(.7, 1., z); f = np.cumsum(pace); f = (f - f[0]) / (f[-1] - f[0]); low = x[:, 1] < C[1] + meet * K; f = ph + hand * TAU * long / turn * (f - (f[int(np.argmax(low))] if low.any() else 1.))
        w = x - C; h = np.linalg.norm(w, axis=1); w = w / h[:, None]; room = np.clip((h - np.maximum(H.rad(w), H.rad(w, True)) + .0002) / np.maximum(g, 1e-5), .12, 1); room = np.where(w[:, 1] < -.5, 1, room)
        if s.cap: up = s.over(x) > -.002; room = np.minimum(room, np.where(up, .22, 1)); g = g * np.where(up, .75, 1.)
        slow = np.stack([gaussian_filter1d(u.normal(0, 1, s.N_ + 60), 15)[30:-30] for _ in range(2)]) * 7.3; g2 = .0026 * K * S(.03, .12, S_ / K); x = x + B * (slow[0] * g2)[:, None] + N * (np.abs(slow[1]) * g2 * .7 * s.stir)[:, None]      # and no lock hangs quite as its neighbour does
        return x, T, N, B, g, f, np.minimum(room, flat), z, long

    def clump(s, i, q, ax, L, R, turn, lay, sd, big=1.5, slip=1.6, one=1.0, w=.0058, far=1, layer=5., rough=1., most=30, fine=.43, v=(.03, .985), flat=None, own=None, neck=.16, laid=None):
        """one lock: broad strips a little out of step, thinner ones that leave them toward the end, a few hairs that have let go. neck: how narrow it is where it begins; laid: for hair combed flat, how far (radians) its strips may lean from lying on the head; without it they turn to the eye"""
        M, F, H, K = s.M, s.F, s.H, s.K; u = np.random.default_rng(sd * 7919 + i); hand = 1 if s.n[3](q[None])[0] > -.10 else -1; ph = 1.9 * s.n[0](q[None])[0] + u.normal(0, s.own if own is None else own); flat = float(np.clip(u.normal(.50, .18), .25, 1.)) if flat is None else flat; flat = flat * mix(.55, 1., float(S(20, 55, s.th(q)))); fine = fine * mix(.56, 1., float(S(20, 50, s.th(q)))); x, T, N, B, g, f, fl, t, long = s.wind(ax, L, R, turn, ph, hand, flat, sd * 31 + i); k0, f0 = M.nl, F.nl; n = s.N_; v_ = ax - s.C; at_face = ((s.az(unit(v_)) < 62) & (v_[:, 1] < -.005 * K) & (v_[:, 1] > -.115 * K)).sum() > 5
        if at_face and big and layer < 8: big, slip, one, w, fine = 1., slip + 1.6, one + 1.2, w * .66, fine * .80      # beside the face one sees every hair: the lock there falls apart into thin ones
        e = B * np.sin(f)[:, None] + N * (np.cos(f) * fl)[:, None]; y = s.clear(x + e * g[:, None]); c = unit(np.diff(y[::3], axis=0)); ang = np.arccos(np.clip((c[1:] * c[:-1]).sum(1), -1, 1)).sum(); rows = int(np.clip(ang / fine + 4, 7, most)); w = w * K * u.uniform(.80, 1.20); mir = u.random() < .5; nb = 1 + int(big - 1 + u.random()) if big else 0
        spread_ = K * (.4 + .6 * t) * rough; root = min(.25, .030 * K / long)
        def slim(m): z = np.linspace(0, 1, m); return (neck + (1 - neck) * S(0, root, z)) * (1 - u.uniform(.45, .75) * S(.66, 1., z) ** 1.4)      # a lock leaves the skin as a narrow bundle and ends in a point, wherever it ends
        def strip_(M_, y, cell, half, rows_, bend, **o):
            if s.cap and (s.over(y) > .020 * K).all(): return      # inside the cap
            if laid is None: return R_.card(M_, H, y, cell, half, rows_, bend=bend, **o)
            return R_.card(M_, H, y, cell, half, rows_, out=N[:len(y)], turn=False, across=2, bends=.5, roll=u.normal(0, laid), **o)
        for j in range(nb):
            if j: o = (-1) ** j * u.uniform(.25, .60); f2 = f + hand * o + u.normal(0, .25) * t; g2 = g * u.uniform(.80, 1.20); e2 = B * np.sin(f2)[:, None] + N * (np.cos(f2) * fl)[:, None]; y = s.clear(x + e2 * g2[:, None] + B * (u.normal(0, .0042) * spread_)[:, None] + N * (u.uniform(-.0026, .0014) * S(0, .2, t) * K * s.loft)[:, None])
            else: e2 = e
            m = n if j == 0 else int(n * u.uniform(.84, 1.)); strip_(M, y[:m], u.choice(W_.BIG, p=(.32, .28, .22, .18)), w * (1 if j == 0 else u.uniform(.66, .95)), max(int(rows * m / n), 7), e2[:m], mirror=mir ^ (j == 1), layer=layer - .1 * j, thin=slim(m), v=v)
        for j in range(int(slip + u.random())):
            f2 = f + hand * u.uniform(.15, .75) * (-1) ** j + u.normal(0, .55) * t ** 1.5; g2 = g * u.uniform(.85, 1.30) * (1 + .20 * t * u.normal()); e2 = B * np.sin(f2)[:, None] + N * (np.cos(f2) * np.maximum(fl, .4 * (fl > .25)))[:, None]; m = int(n * (1 - .34 * u.random() ** 1.7)); y = s.clear(x + e2 * g2[:, None] + (N * (.0012 + t * u.uniform(-.0010, .0040) * s.loft)[:, None] * S(0, .15, t)[:, None] + B * (u.normal(0, .0036) * S(0, .25, t) + t ** 1.4 * u.normal(0, .0065) * rough)[:, None]) * K)
            strip_(M, y[:m], u.choice(W_.THIN, p=(.30, .30, .24, .16)), w * u.uniform(.34, .62), max(int(rows * m / n * .95), 7), e2[:m], mirror=not mir, layer=layer + 1, thin=slim(m), v=v)
        for j in range(int(one + u.random())):
            f2 = f * u.uniform(.8, 1.1) + u.uniform(-1.2, 1.2); g2 = g * u.uniform(.9, 1.7) + .0010 * K; e2 = B * np.sin(f2)[:, None] + N * (np.cos(f2) * np.maximum(fl, .3 * s.loft))[:, None]; a, z = u.integers(4, 64), u.integers(96, n + 1); y = s.clear(x + e2 * g2[:, None] + N * ((.0012 * s.loft ** .5 + t ** 1.2 * u.uniform(0, .008) * rough * s.loft) * K)[:, None] + B * ((u.normal(0, .0034) + t ** 1.3 * u.normal(0, .010) * rough) * K)[:, None])[a:z]; R_.card(M, H, y, u.choice(W_.FEW), .0024 * K * u.uniform(.7, 1.3), max(int(rows * (z - a) / n * .85), 6), bend=e2[a:z], mirror=not mir, layer=9)
        if far: y = s.clear(x + e * g[:, None]); strip_(F, y, u.choice(W_.BIG[:3]), w * 1.6, max(rows // 2, 6), e, mirror=mir, layer=layer, thin=slim(n))
        s.locks.append((k0, M.nl, q, ax, f0, F.nl, lay)); return y

    def drawn(s, q, o, at, n0, sd, thick, amp=.0024, lam=.063, spread_=.0064, skin=.0013):
        """hair drawn back by hand to where it is tied (groom.pull): o as there; at, n0: the middle of the tie and which way the tail leaves it. Rows of points .005 apart, from root to tie"""
        K, u = s.K, np.random.default_rng(sd); X = pull(s.P, dict(o, thick=o['thick'] * [1, thick], skin=skin), q, (o['to'], o['to']))[0]; X = [s.sway(x, amp, lam, u) for x in X]; Y = []
        for x in X: e = x[-1] - at; e = unit(e - n0 * (e @ n0)); x = tie_in(x, at + e * u.uniform(.25, .95) * spread_ * K, n0, 8); Y.append(resample(x, max(int(np.linalg.norm(np.diff(x, axis=0), axis=1).sum() / (.005 * K)) + 1, 8))[0])
        return Y

    def sway(s, x, amp, lam, u):
        """the wave that is left in hair under tension: from side to side along the head, hardly up and down, in step with its neighbours, and gone at root and tie"""
        K = s.K; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; q = unit(x[:1] - s.C); T = unit(np.gradient(x, axis=0)); N = unit(x - s.C); N = unit(N - T * dot(N, T)); B = np.cross(T, N); f = TAU * (L[-1] - L) / (lam * K * (1 + .12 * s.n[7](q)[0])) + 1.5 * s.n[0](q)[0] + u.normal(0, .35); A = amp * K * S(.012, .060, L / K) * (1 - S(L[-1] - .050 * K, L[-1] - .008 * K, L)) * (1 + .3 * s.n[2](q)[0])
        return x + (B * np.sin(f)[:, None] + N * (.12 + .12 * np.cos(f))[:, None]) * A[:, None]

    def tail(s, at, n0, L, R, turn, sd, fan=.8, held=.0056):
        """what comes out behind the tie: every lock starts within it, goes its own way, and falls on neck, shirt and back"""
        H, K, C = s.H, s.K, s.C; u = np.random.default_rng(sd); n = len(L); ds = .005 * K; m = int(np.ceil(L.max() / ds)) + 1; up = unit(UP - n0 * (UP @ n0)); sd_ = np.cross(up, n0); a = u.uniform(0, TAU, n); b = np.sqrt(u.random(n)); off = (np.cos(a) * b)[:, None] * sd_ + (np.sin(a) * b)[:, None] * up; p = at - n0 * .005 * K + off * held * K; d0 = unit(n0 + off * fan * [1.25, 1, 1] + u.normal(0, .12, (n, 3))); d = np.repeat(n0[None], n, 0); X = [p]
        for j in range(1, m):
            z = j * ds; r = s.radius(z, L, R); use = np.sqrt(1 - np.minimum((TAU * r / turn) ** 2, .70)); free = S(.010, .024, z / K); d = unit(d + (d0 - d) * (.45 * free * (z < .035 * K)) - UP * (.03 + .14 * S(0, .05, z / K)) * free + off * .02); old = p; p, nb, h = H.lift(p + d * (ds * use)[:, None], .0025 * K + .75 * r * S(.01, .05, z / K)); w = p - C; l = np.linalg.norm(w, axis=1); w = w / l[:, None]; up_ = w[:, 1] > -.80; p = np.where(up_[:, None], C + w * np.maximum(l, H.rad(w) + .003 * K)[:, None], p); d = unit(mix(d, unit(p - old), .5)); X.append(p)
        X = np.stack(X, 1); return [gaussian_filter1d(x[:max(int(L[i] / ds), 8)], 1.4, axis=0, mode='nearest') for i, x in enumerate(X)]

    def thong(s, at, n0, hold, turns=3.6, ends=.045, seed=8, tab=None):
        """a leather cord wound a few times round the hair and knotted, its two ends hanging. tab: (half its width, its length, how far it stands out over the tail) for a strip of hide instead, that is wound flat and hangs with one broad end; or a list of such strips, each with (…, lean, twist)"""
        K, M, u = s.K, s.M, np.random.default_rng(seed); up = unit(UP - n0 * (UP @ n0)); sd = np.cross(up, n0); k = 72; t = np.linspace(0, 1, k)[:, None]; q = TAU * turns * t; c = at + n0 * ((t - .5) * .0130 * K + .0009 * K * np.sin(q * .5 + 1)) + (up * np.cos(q) + sd * np.sin(q)) * hold * K * (1 + .05 * np.sin(q * 1.3)); T = unit(np.gradient(c, axis=0)); N = unit(up * np.cos(q) + sd * np.sin(q)); tube(M, c, (N, np.cross(T, N)), .0019 * K, .0012 * K, 5, .05, k, 7, layer=20, kind=CORD)
        for x, w, e in ((c[::6], N[::6], k // 6),): strip(s.F, s.H, x, (.0065, .0065, .0065), 5, e, 2, out=w, v=(0, 1), kind=CORD, layer=20, smooth=0)
        for w_, l_, o_, lean, twist in ([tuple(tab) + (0., 0.)] if tab and np.ndim(tab[0]) == 0 else tab or ()):          # lean: how far its free end goes to one side, metres; twist: how far it turns on its way, radians, so that one sees its broad side from beside him too
            z = np.linspace(0, 1, 16)[:, None]; r_ = hold * K * 1.08; bow = np.minimum(z / .34, 1.); a_ = bow * np.pi * .5          # up over the winding, out over the tail and down
            y = at + n0 * (.004 * K + np.sin(a_) * o_ * K) + up * (np.cos(a_) * r_ * .55 + r_ * .5) - UP * (np.maximum(z - .28, 0) / .72 * l_ * K) + sd * (.004 * K * np.sin(z * 2.6) + lean * K * z ** 1.3) - n0 * (np.maximum(z - .5, 0) ** 2 * .030 * K); T = unit(np.gradient(y, axis=0)); N = np.cross(sd + 0 * T, T); N = unit(np.where((N @ n0 + N @ UP)[:, None] < 0, -N, N)); B_ = np.cross(T, N); a_ = twist * np.minimum(z / .5, 1.); N, B_ = N * np.cos(a_) + B_ * np.sin(a_), B_ * np.cos(a_) - N * np.sin(a_)
            tube(M, y, (N, B_), w_ * K, .0011 * K, 6, .05, 16, 6, layer=21, kind=CORD); strip(s.F, s.H, y[::3], (w_ * 2, w_ * 2, w_ * 2), 5, 5, 2, out=N[::3], v=(0, 1), kind=CORD, layer=20, smooth=0)
        if tab is not None: return
        for j in (-1, 1): e = unit(-UP + sd * .50 * j + n0 * .30); z = np.linspace(0, 1, 12)[:, None]; y = c[-1] + n0 * .002 * K + z * e * ends * u.uniform(.8, 1.2) * K + (n0 * np.sin(z * 3) + sd * j * np.sin(z * 5)) * .0035 * K; y = s.H.lift(y, .0030)[0]; T = unit(np.gradient(y, axis=0)); N = unit(n0 - T * dot(np.broadcast_to(n0, T.shape), T)); tube(M, y, (N, np.cross(T, N)), .0016 * K, .0010 * K, 5, .05, 12, 5, layer=20, kind=CORD)

    def ends_of_hide(s, at, n0, hold, X, R, ends):
        """the free ends of a strip of hide that lie on the side of the tail, where one sees them from beside him. X, R: the tail's locks and the width of their curls. ends: (half its width, its length, which side: his left 1 or right -1, its way at the start and at the end in degrees: 0 straight back, 90 straight down)
        The strip looks up how far the curls reach where it passes and lies on them: guessed distances put it inside the tail or hanging in the air (Halen, 29 Dec 2026)"""
        K, M = s.K, s.M; p = np.concatenate(X); r = np.concatenate([np.full(len(x), k) for x, k in zip(X, R)]); m = 18; z = np.linspace(0, 1, m)
        for w_, l_, side, a0, a1 in ends:
            sd = np.array([float(side), 0, 0]); sd = unit(sd - n0 * (sd @ n0)); dn = unit(-UP + n0 * (UP @ n0)); g = np.radians(a0 + (a1 - a0) * z); d = np.cos(g)[:, None] * n0 + np.sin(g)[:, None] * dn; c = at + n0 * .002 * K + dn * -.004 * K + np.cumsum(d, 0) * (l_ * K / m)
            out = np.array([(lambda q, h: np.percentile((q - at) @ sd + .55 * h, 88) if len(q) > 3 else np.nan)(p[k], r[k]) for k in (np.linalg.norm((p - x) - ((p - x) @ sd)[:, None] * sd, axis=1) < .011 * K for x in c)]); ok = ~np.isnan(out); out = np.interp(z, z[ok], out[ok]) if ok.any() else np.full(m, hold * K); out[0] = max(out[0], hold * K * 1.05); out = gaussian_filter1d(np.maximum.accumulate(out[::-1])[::-1] * .3 + out * .7, 2., mode='nearest') + .0022 * K
            y = c + sd * out[:, None]; T = unit(np.gradient(y, axis=0)); N = unit(sd - T * dot(np.broadcast_to(sd, T.shape), T)); tube(M, y, (N, np.cross(T, N)), w_ * K, .0011 * K, 6, .05, m, 6, layer=21, kind=CORD); strip(s.F, s.H, y[::3], (w_ * 2, w_ * 2, w_ * 2), 5, 5, 2, out=N[::3], v=(0, 1), kind=CORD, layer=20, smooth=0)

    def places(s, n, sd, inside, soft, till=None, ok=None):
        u = np.random.default_rng(sd); fit = lambda q: (s.inn(q) > inside - 3) & ((s.inn(q) < till) if till else True) & (ok(q) if ok else True); q = spread(int(n), fit, sd, k=8, hi=1.95); i = s.inn(q); return q[(u.random(len(q)) < S(inside - soft * .4, inside + soft * .6, i)) & ~s.ear(q)]

    def brow(s, n=110):
        """and at the forehead, right behind the line, finer and shorter: no skin shines through where the hair rises"""
        r = s.r; q = s.places(n, s.seed + 35, 2.5, 3., till=16., ok=lambda q: s.az(q) < 80); k = len(q); X, _ = s.fall(q, s.K * r.uniform(.022, .040, k), np.full(k, .08), np.full(k, 0.), np.full(k, s.turn), s.seed + 36, step=.0025)
        for x in X: x = s.clear(resample(x, 12)[0], .0008); z = np.linspace(0, 1, 12); R_.card(s.M, s.H, x, r.choice(W_.THIN[:2]), s.K * r.uniform(.0040, .0062), 5, mirror=r.random() < .5, layer=0, turn=False, roll=r.normal(0, .10), bulge=.12, thin=(.30 + .70 * S(0, .3, z)) * (1 - .8 * S(.40, 1., z)))

    def bed(s, n=230, keep=.0070, inside=9.):
        """short hair lying along the skin under everything"""
        H, K, C, r = s.H, s.K, s.C, s.r; q = s.places(n, s.seed + 31, inside, 5.); p = H.on_scalp(q); q = q[(np.abs(p[:, 0] - C[0] - s.seam(p[:, 2])) > keep * K) | (p[:, 2] < C[2] + .012 * K) | (s.th(q) > 75)]; X, _ = s.fall(q, np.full(len(q), .052 * K), np.full(len(q), .10), np.full(len(q), 0.), np.full(len(q), s.turn), s.seed + 32, step=.0035)
        for x in X:
            k = max(int(np.argmax(np.r_[(s.inn(unit(x - C)) < min(5., inside - 3.5)) | s.ear(unit(x - C), 1.1), True])), 4); x = resample(x[:k], 12)[0]; x = s.clear(x, s.mat[0]); R_.card(s.M, H, x, W_.BED, K * r.uniform(.0085, .0120), 5, mirror=r.random() < .5, layer=0, turn=False, roll=r.normal(0, s.mat[1]), bulge=s.mat[1] * 1.2, thin=(.35 + .65 * S(0, .2, np.linspace(0, 1, 12))) * (1 - .85 * S(.40, 1., np.linspace(0, 1, 12)))); R_.card(s.F, H, x, W_.BED, K * .0135, 3, mirror=r.random() < .5, layer=0, turn=False)

    def whorl(s, n, sd=101, long=(.06, .12)):
        """the crown, where hair goes out to all sides from one place: shorter locks one over the other, so that no skin shows in the middle of it"""
        K, r = s.K, s.r; a = np.arange(n) * 2.39996; z = np.sqrt((np.arange(n) + .5) / n) * 30 * DEG; c = direction(np.array([np.pi * .97]), np.array([18 * DEG]))[0]; e1 = unit(np.cross(UP, c)); e2 = np.cross(c, e1); q = unit(c * np.cos(z)[:, None] + (e1 * np.cos(a)[:, None] + e2 * np.sin(a)[:, None]) * np.sin(z)[:, None]); L = K * r.uniform(*long, n); lay = r.uniform(.22, .58, n); R = np.full(n, .0030 * K); X, Z = s.fall(q, L, lay, R, R * 0 + s.turn, s.seed + sd, own=.22, rise=.030)
        for i in range(n): s.clump(i, q[i], X[i], Z[i], R[i], s.turn, lay[i], s.seed + sd, 1.3, 1.2, .8, .0052, layer=4, fine=.5)

    def settle(s, over=.0010, near=.13, share=.72, first=0):
        """hair lies on hair: over the top of the head no lock bridges the air by itself. Whatever stands higher than nearly all the hair round about sinks down onto it.
        over: what is left to it, metres; near: how far round about, radians; share: which share of the neighbours counts as the surface"""
        M, H, C, K = s.M, s.H, s.C, s.K; J = [(j, i) for i, l in enumerate(s.locks) for j in range(l[0], l[1]) if l[0] >= first and M.p[j].shape[0] % 2 == 0]
        for _ in range(2):
            c = [(M.p[j][::2] + M.p[j][1::2]) / 2 - C for j, i in J]; n = [len(x) for x in c]; own = np.repeat([i for j, i in J], n); c = np.concatenate(c); d = np.linalg.norm(c, axis=1); w = c / d[:, None]; h = d - H.rad(w); top = np.where(w[:, 1] > .40)[0]; tree = cKDTree(w[top]); ex = np.zeros(len(h))
            for a, b in zip(top, tree.query_ball_point(w[top], near)): b = top[b]; b = b[own[b] != own[a]]; ex[a] = max(h[a] - (np.quantile(h[b], share) if len(b) > 5 else .75 * h[a]) - over * K, 0)
            ex = ex * S(.40, .62, w[:, 1]) * .85; k = 0
            for (j, i), m in zip(J, n): e = gaussian_filter1d(ex[k:k + m], .8, mode='nearest'); M.p[j] = M.p[j] - np.repeat(w[k:k + m] * e[:, None], 2, 0); k += m

    def wisps(s, X, half, cells=None, waves=(.0008, .0026), turn=(.025, .045), rows=9, layer=2, sd=6900, least=.0005):
        """thin, short pieces laid along the skin or over the locks"""
        r = s.r
        for i, ax in enumerate(X): x, T, N, B, g, f, fl, t, _ = s.wind(ax, (len(ax) - 1) * .005 * s.K, s.K * r.uniform(*waves), s.K * r.uniform(*turn), r.uniform(0, TAU), 1, .35, s.seed + sd + i); e = B * np.sin(f)[:, None] + N * (np.cos(f) * fl)[:, None]; R_.card(s.M, s.H, s.clear(x + e * g[:, None], least), r.choice(cells or W_.THIN), s.K * r.uniform(*half), rows, bend=e, mirror=r.random() < .5, layer=layer, thin=(.10 + .90 * S(0, .22, t)) * (1 - .45 * S(.70, 1., t)))

    def fallen(s, T, sd, w=.0030, slip=5.6, one=4.2, fine=.18, most=60, close=None, fore=.35, from_=0.):
        """locks the hand did not take along: they come up out of the hair behind the line, over it, and hang beside the face, off the skin by no more than their own curl.
        T: degrees from the middle, degrees behind the line, length, how far they lean (across the face -, away from it +), how wide they wind and how much hair one turn takes (shares)
        close: a function of the degrees from the middle: how much of the usual distance from the forehead a lock keeps. At 1 a wide curl over the brow stands three centimetres off it, which only shows from the side; fore: how far forward they start (.35: over the brow; 0: beside it); from_: how far up in the hair they are first seen, a share (0: at the skin, and then a long lock lies like a bar between skin and curl)"""
        H, K, C = s.H, s.K, s.C
        for i, (a, back, L, lean, wide, turn) in enumerate(T):
            near_ = 1. if close is None else float(close(abs(a)))
            az = np.array([a * DEG]); q = direction(az, H.hairline(az) - back * DEG)[0]; p = H.on_scalp(q[None], 0.)[0]; L = L * K; m = int(L / (.005 * K)) + 1; side = np.sign(a); d = unit(unit(p - C) * .30 + np.array([side * .45, 0, fore])); x = [p]; R = s.curl * wide
            for j in range(1, m):
                t = j / m; r = s.radius(j * .005 * K, L, R); use = np.sqrt(1 - min((TAU * r / s.turn / turn) ** 2, .70)); d = unit(mix(unit(-UP + np.array([lean * side, 0, -.04])), d, .72)); y = x[-1] + d * .005 * K * use; w_ = unit(y - C)[None]; hair = float(S(-9, 3, (H.hairline(angles(w_)[0]) - angles(w_)[1])[0] / DEG)); off = float(mix((.0030 + .0030 * np.sin(np.pi * min(t * 1.6, 1.))) * K * near_ + .55 * r * near_, s.lie_over * s.volume(w_)[0] + .3 * r, hair)) * float(S(-.004, .016, j * .005))
                y, nb, h = H.lift(y[None], off); y, nb, h = y[0], nb[0], h[0]; y = y - nb * max(h - off, 0) * .40 * (y[1] > C[1] - .085 * K and h < .06); x.append(y)
            x = np.array(x); x = mix(gaussian_filter1d(x, 3.2, axis=0, mode='nearest'), gaussian_filter1d(x, 1.5, axis=0, mode='nearest'), S(8, 16, np.arange(m))[:, None]); x[0] = mix(p, x[1], from_); s.clump(i, q, x, L, R, s.turn * turn, 1., s.seed + sd, 0, slip, one, w * 1.15, layer=8, fine=fine, rough=1.25, most=most, neck=.45)

    def brim(s, n, sd=121, to=84.):
        """under a cap: what grows at the brow runs up and back beneath the band; to: how far round to the side, degrees"""
        u = np.random.default_rng(s.seed + sd); q = s.places(n, s.seed + sd, .0, 1.4, till=6., ok=lambda q: s.az(q) < to); k = len(q); L = s.K * u.uniform(.040, .065, k); X, _ = s.fall(q, L, u.uniform(.10, .55, k), np.full(k, .0022 * s.K), np.full(k, s.turn * .7), s.seed + sd + 1, own=.20, rise=.030, step=.0035)
        for i in range(k): s.clump(i, q[i], X[i], L[i], .0022 * s.K, s.turn * .7, .4, s.seed + sd + 2, 0, 2.2, 1.2, .0042, far=int(i % 3 == 0), layer=6, neck=.30, v=(.14, .92))

    def sideburn(s, n=130, sd=131):
        """in front of the ear: short fine hair that grows down and back and thins out on the cheek"""
        H, K, u = s.H, s.K, np.random.default_rng(s.seed + sd); a = u.uniform(58, 94, n) * u.choice([-1, 1], n) * DEG; q = direction(a, H.hairline(a) - u.normal(2.6, 3.0, n) * DEG); q = q[~s.on_ear(q)]; k = len(q); flow = s.flow; s.flow = lambda s, p, n, aa, th, v: np.array([0, -1., -.55]) - n * (n @ np.array([0, -1., -.55]))[:, None]
        X, _ = s.fall(q, K * u.uniform(.009, .022, k), u.uniform(.05, .24, k), np.full(k, .0008 * K), np.full(k, s.turn * .5), s.seed + sd + 1, own=.30, rise=.014, step=.002); s.flow = flow; s.wisps(X, (.0008, .0016), W_.FEW, (.0002, .0008), (.02, .04), 7, 9, 7700, .0003)

    def off_face(s, x):
        """hair that would hang over eyes, nose or mouth"""
        q = unit(x - s.C); return not ((s.az(q) < 50) & (s.H.hairline(angles(q)[0]) / DEG + 3 < s.th(q))).any()

    def young(s, n, sd=97):
        """new and broken hair at the forehead and the temples, one to five centimetres long, that has not joined any lock: it stands off a little and goes its own way"""
        H, K, r = s.H, s.K, s.r; az = np.where(r.random(n * 3) < .8, r.uniform(-80, 80, n * 3), r.uniform(-180, 180, n * 3)) * DEG; q = direction(az, H.hairline(az) - r.uniform(-1.2, 7., n * 3) * DEG); q = q[(s.inn(q) > -1.5) & ~s.ear(q)][:n]; k = len(q); L = K * (.010 + .040 * r.random(k) ** 1.6); X, _ = s.fall(q, L, r.uniform(.05, .75, k), L * 0 + .0012 * K, L * 0 + s.turn, s.seed + sd, own=.42, rise=.020, step=.0025); s.wisps([x for x in X if s.off_face(x)], (.0009, .0019), W_.FEW, (.0005, .0022), (.030, .06), 8, 9, 7300, .0003)

    def down(s, n, sd=96, long=(.006, .017)):
        """the short soft hair where the skin begins"""
        H, K, C, r = s.H, s.K, s.C, s.r; az = np.where(r.random(n * 4) < .45, r.uniform(-75, 75, n * 4), r.uniform(-180, 180, n * 4)) * DEG; q = direction(az, H.hairline(az) - r.normal(2.2, 3.0, n * 4) * DEG); i_ = s.inn(q); q = q[(i_ > -2.6) & ~s.ear(q)][:n]; i_ = s.inn(q); L = K * r.uniform(*long, len(q)) * (.7 + .5 * S(0, 6, i_)); X, _ = s.fall(q, L, r.uniform(.02, .22, len(q)), L * 0, L * 0 + s.turn, s.seed + sd, own=.45, rise=.012, step=.0018)
        for ax in X: x = resample(ax, 24)[0]; t = np.linspace(0, 1, 24); T = unit(np.gradient(x, axis=0)); N = unit(x - C); B = np.cross(T, N); hook = K * r.uniform(-.0026, .0026) * t ** r.uniform(1.4, 3.); y = s.clear(x + B * hook[:, None], .0002); R_.card(s.M, H, y, r.choice(W_.FEW), K * r.uniform(.0009, .0019), 5, bend=B * np.sign(hook[-1] + 1e-9), mirror=r.random() < .5, layer=9)

    def guides(s, groups, y0=-.040, k=6):
        """the strands of the simulation: the middle of every group of locks from ear height down. groups: by lock, which it belongs to (0 for none); y0: how low they begin, for all or by group"""
        P, C, K = s.P, s.C, s.K; y0 = np.broadcast_to(y0, max(groups) + 1); P.G = [C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; P.farloose = {}; of = np.array(groups)
        for g in range(1, of.max() + 1):
            Y = []
            for j in np.where(of == g)[0]:
                x = s.locks[j][3]; i = int(np.argmax(x[:, 1] < C[1] + y0[g] * K))
                if x[-1, 1] < C[1] + (y0[g] - .035) * K: Y.append(resample(x[max(i - 1, 0):], k)[0])
            P.G.append(np.mean(Y, 0))
        for l, g in zip(s.locks, of):
            if not g: P.loose.update({j: (1, 0.) for j in range(l[0], l[1])}); P.farloose.update({j: (1, 0.) for j in range(l[4], l[5])})      # held by the hair round it: it stays where it is
            if g: share = float(np.clip(.45 + .5 * l[6], .4, 1.)); P.loose.update({j: (int(g), share) for j in range(l[0], l[1])}); P.farloose.update({j: (int(g), share) for j in range(l[4], l[5])})

    def save(s, look, hold=2.2, coll=None, nb=None, give=None, tight=.45):
        P, C, K, cap = s.P, s.C, s.K, s.cap; hd = lambda q: (np.array(q) * FLIP).round(3).tolist(); n = len(P.G); bits = sum(1 << i for i in range(1, n)); under = []; sh = P.O[3][1]
        if P.shade is not None:                                                    # what every strand rests on: a ball just under the skin of neck, shoulder or back, going with the bone there
            for g in range(1, n):
                f = resample(np.array(P.G[g]), 40)[0]; _, nn, h = s.H.lift(f, 0.)
                for y in np.linspace(min(sh + .055 * K, f[:, 1].max()), f[-1, 1] + .006, 4): i = int(np.argmin(np.abs(f[:, 1] - y))); under += rests(P, f, nn, g, float(np.clip(h[i], .003, .03)), [y]) if h[i] < .045 and nn[i, 1] > -.3 else []
        if cap: v = C - P.o; look = dict(look, hat=[round(float(v[1] - .098 + cap[0] * K - cap[1] * v[2] - cap[2] * v[0] + .027), 4), -cap[1], -cap[2]])      # what STRAND16.draw takes as "hat"
        write(P, P.out, {**dict(grey=0, white=[.34, .33, .31], a=INK, b=CREAM, cord=[.030, .0155, .0090]), **DARK, **look}, hold=hold, pic=dict(W_.PIC, lean=s.lean), cov=W_.COVER, tight=tight, give=give, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), round(.100 * K, 3), bits, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .075, bits, .03], *under, *(coll or [])], nb=nb or [i for i in range(n) for _ in (0, 1)])


def twice(P, make, cap):
    """the same head of hair, and again under a cap: <name>-cap"""
    bare = P.H.bare.copy(); make(None)
    if cap: slug = P.slug; P.slug = slug + '-cap'; P.H.bare, P.M, P.far, P.G, P.loose, P.farloose = bare, Mesh(), Mesh(), [], {}, {}; make(cap); P.slug = slug
