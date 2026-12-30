"""The skin of a whole body below the head, painted as a photograph would show it: colour (body.png), fine relief and roughness (body-n.png), both 2048 square,
and where his hair grows (hairfield(), hairmap.npz). Works on any mesh that keeps the shared layout of the picture, so the same command paints again on a finer body.

What it knows, and from where (docs/research/BODY-ANATOMY.md, section B, with links and [S]/[G]):
  - colour is two pigments, laid on separately: brown (melanin: sun, elbows, knees, armpits) and red (blood: elbows, knees, knuckles, feet, the upper chest). Forearm, back of the
    hand and instep are the brownest places, the inside of the upper arm and what the shirt covers the palest; the elbow is the darkest and reddest skin, the knee next.
  - each has patches of its own at four sizes; no two square centimetres are alike.
  - veins lie 2 to 3 mm wide under forearm, biceps, foot and shin, a little raised. They look blue because they take the red out, so here they only take red out.
  - folds run where the skin folds: rings at the neck, across elbows, knees, wrists, ankles and toes, loose waves over the point of the elbow and the kneecap.
  - shine: more oil on chest, shoulders and back; dry on elbows, knees, shins and heels; nails smooth.
  - moles, freckles on the shoulders, small scars of the trade.
The sheet of him (docs/concepts/mateo/body-sheet.png) gave the places of nipples and navel, how much redder or yellower each part is than the chest, and where the hair lies and
which way (measured, never its light). What is finer than a millimetre is in the small repeating picture grain() makes (skin-grain.jpg).

A person asks for it with BODY in their cast file: a dict, every entry optional (see WHO below). Everybody else is painted by body.py as before.
  python tools/people/body.py <person.npz> <slug> <folder with skin.png>        (body.py hands over to this one)
  python tools/people/paint_body.py grain <out.jpg>
Lengths in metres, relief in millimetres. x his left, y up, z the front."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'leads'))
from lisuna_skin import *
G = np.array([-1., 1., -1.]); ARM_, LEG_, FOOT_ = [3, 4, 5, 6, 18, 19, 20, 21], [7, 8, 9, 10, 22, 23, 24, 25], [22, 23, 24, 25]
SIDES = ((1, dict(sh=3, el=4, wr=19, hp=7, kn=8, an=22, toe=23)), (-1, dict(sh=5, el=6, wr=21, hp=9, kn=10, an=24, toe=25)))      # which joints are on which side (x of the mesh); checked in Frame

# what one step of each does to skin, in the logarithm of linear light. Brown takes the blue first, red takes green and blue, a vein takes the red, dry skin greys and lightens
BROWN, RED, VEIN, DRY = np.array([-.20, -.30, -.42]), np.array([.018, -.170, -.120]), np.array([-.150, -.060, -.045]), np.array([.060, .085, .125])

WHO = dict(tan=1., dust=.6, mottle=1., veins=1., moles=22, freckles=90, spots=9, hair=1., folds=1., seed=1476, lean=1.,
           nipple=(.0995, 1.296), areola=(.0122, .0100), navel=1.092, wrap=(203, 186, 156),
           scars=[], linen=(.030, -.080))


def w3(P, c, r): return np.exp(-(((P - np.asarray(c)) / np.asarray(r)) ** 2).sum(1))
def g1(v, c, r): return np.exp(-((v - c) / r) ** 2)
def wrapd(a, c): return (a - c + 180) % 360 - 180
def ga(th, c, r): return np.exp(-(wrapd(th, c) / r) ** 2)
def rib(n, k=2.6, p=1.5): return np.clip(1 - np.abs(n) * k, 0, 1) ** p


class Frame:
    """where a point lies on the body: which limb, how high, and by what angle round the middle of that limb (0 the front, 90 the outer side, 180 the back, -90 the inner side)"""
    def __init__(s, P, W, O):
        s.O = np.asarray(O, float); arm, leg = W[:, ARM_].sum(1), W[:, LEG_].sum(1); s.mid = {}
        for sg, j in SIDES:
            assert np.sign(s.O[j['el'], 0]) == sg, 'the joints have changed sides'
            for k, w in (('arm', arm), ('leg', leg)):
                q = (w > .6) & (np.sign(P[:, 0]) == sg) & (P[:, 1] > (.0 if k == 'arm' else .115)); y = P[q, 1]; h = np.arange(y.min() + .008, y.max() - .008, .010); c = []
                for v in h:
                    i = np.abs(y - v) < .012
                    if i.sum() > 5: a = P[q][i]; c.append((v, (a[:, 0].min() + a[:, 0].max()) / 2, (a[:, 2].min() + a[:, 2].max()) / 2, np.ptp(a[:, 0]) / 2, np.ptp(a[:, 2]) / 2))
                c = np.array(c); c[:, 1:] = GF(c[:, 1:], [1.6, 0], mode='nearest'); s.mid[k, sg] = c

    def at(s, P, W):
        """arm, leg, foot: how much of each; th: the angle; r: how far out the limb goes there"""
        f = type('At', (), {})(); f.P = P; f.x, f.y, f.z = P.T; f.ax = np.abs(f.x); f.arm, f.leg, f.foot = W[:, ARM_].sum(1), W[:, LEG_].sum(1), W[:, FOOT_].sum(1); f.trunk = (1 - S(.25, .60, f.arm)) * (1 - S(.35, .75, f.leg)); f.th, f.r = np.zeros(len(P)), np.full(len(P), .1); f.side = np.where(f.x >= 0, 1, -1)
        for sg, _ in SIDES:
            for k, w in (('arm', f.arm), ('leg', f.leg)):
                q = np.where((w > .02) & (f.side == sg) & ((w >= f.arm) & (w >= f.leg)))[0]
                if len(q): c = s.mid[k, sg]; cx, cz, rx, rz = (np.interp(P[q, 1], c[:, 0], c[:, n]) for n in (1, 2, 3, 4)); f.th[q] = np.degrees(np.arctan2((P[q, 0] - cx) * sg, P[q, 2] - cz)); f.r[q] = (rx + rz) / 2
        q = np.where((f.arm < .02) & (f.leg < .02))[0]; f.th[q] = np.degrees(np.arctan2(f.ax[q], P[q, 2] - np.interp(P[q, 1], [.93, 1.09, 1.30, 1.42], [-.010, -.012, -.026, -.036]))); return f


# ---------- where hair grows ----------
def hairfield(P, N, W, O, frame=None, much=1.):
    """for any points on the skin: dens hairs to a square centimetre (long, dark ones only), len their length in mm, dir which way they lie (unit, along the skin), thick in
    micrometres, curl 0 to 1. Read off the sheet: thick between the breasts and fanning out over them, a line down the belly that widens round the navel, forearms and shins all
    round but the inside, faint along the spine and over the hips; armpits. Never more than there are roots in the skin of that place (forearm 18, chest 22, thigh 17, calf 14 to a
    square centimetre) but in the middle of the chest and in the armpit, where the sheet has a dark tuft [G]"""
    O = np.asarray(O, float); fr = frame or Frame(P, W, O); f = fr.at(P, W); x, y, z, ax, th, sg = f.x, f.y, f.z, f.ax, f.th, f.side; el, wr, kn, an = O[4, 1], O[19, 1], O[8, 1], O[22, 1]; t_, front, back = f.trunk, S(-.02, .02, z), 1 - S(-.075, -.045, z); n1 = (1 + .55 * noise3(P, .013, 65) + .45 * noise3(P, .005, 66)).clip(.10, 1.9); D, L, V = [], [], []; up, out, fwd = np.array([0., 1, 0]), np.stack([sg * 1., 0 * x, 0 * x], 1), np.array([0., 0, 1])
    def add(d, l, v): D.append(np.maximum(d, 0)); L.append(l); V.append(v)
    am, lg = S(.35, .75, f.arm), S(.35, .75, f.leg)
    # the chest: a dark tuft in the middle, thinner over the breasts, thinnest toward collar bone and nipple. Up and out above, straight out beside, down and in below
    v = (y - 1.305) / .045; chest = 23 * g1(ax, .003, .021) * g1(y, 1.312, .038) + 13 * g1(ax, .030, .030) * g1(y, 1.310, .034) + 6.5 * g1(ax, .055, .034) * g1(y, 1.312, .046) + 4 * g1(ax, .012, .034) * g1(y, 1.368, .026) + 1.6 * w3(np.c_[ax, y, 0 * x], (.0995, 1.296, 0), (.019, .017, 1)); chest *= 1 - .92 * w3(np.c_[ax, y, 0 * x], (.0995, 1.296, 0), (.0125, .0105, 1)) ** 2
    add(chest * front * t_, 19 - 5 * S(.03, .09, ax), out * (.30 + .85 * S(.002, .040, ax))[:, None] * (1 - .75 * S(-.55, -1.1, v))[:, None] + up * (.55 * v.clip(-1.3, 1.6) - .10)[:, None])
    # down the belly: a line two fingers wide that opens round the navel and again below it, all of it leaning to the middle
    wd = np.interp(y, [1.00, 1.040, 1.066, 1.095, 1.120, 1.155, 1.21, 1.26], [.046, .034, .024, .024, .020, .013, .0085, .010]); line = np.interp(y, [.98, 1.02, 1.05, 1.10, 1.145, 1.19, 1.235, 1.262, 1.28], [17, 16, 11, 12, 12, 8, 6, 5, 0]) * np.exp(-(ax / wd) ** 2) + 1.3 * g1(ax, .02, .045) * g1(y, 1.09, .055)
    add(line * front * t_, 15 + 0 * x, -out * (.75 * S(.001, .012, ax))[:, None] * np.where(y > 1.06, 1, .4)[:, None] + up * np.where(y > 1.075, -1., .55)[:, None])
    # armpit, and the few on the back: along the spine, on the shoulder blades, two fans over the hips
    pit = np.where((np.abs(y - np.interp(ax, [.12, .17], [1.300, 1.335])) < .05) & (ax > .115) & (ax < .175), 1., 0) * (1 - np.clip(np.abs(N[:, 2]) * 1.15, 0, 1)) * w3(np.c_[ax, y, z], (.147, 1.315, -.038), (.026, .040, .032)); add(26 * pit, 27 + 0 * x, -up * 1. + out * .2)
    bk = 3.2 * g1(ax, 0, .012) * S(1.0, 1.04, y) * (1 - S(1.42, 1.47, y)) + 5.5 * g1(ax, .022, .026) * g1(y, 1.055, .030) + 1.1 * g1(ax, .085, .045) * g1(y, 1.355, .045); add(bk * back * t_, 11 + 0 * x, -out * (.55 * S(.002, .02, ax))[:, None] - up * np.where(y < 1.075, -.35, 1.)[:, None])
    # arms: the outer and back side of the forearm thick, its inside nearly bare; they sweep from the thumb's side over the back of the arm, and down. Upper arm: a few, fine
    fa = S(wr - .02, wr + .020, y) * (1 - S(el - .015, el + .055, y)); dors = .10 + .90 * np.clip(ga(th, 70, 66) + .75 * ga(th, 150, 40) + .35 * ga(th, 10, 34), 0, 1); across = np.stack([-np.sin(np.radians(th)) * 0 + np.cos(np.radians(th)) * sg, 0 * x, -np.sin(np.radians(th))], 1)
    add(15.5 * am * fa * dors * (.62 + .38 * g1(y, 1.07, .07)), 11.5 + 0 * x, across * .62 - up * (.95 + 0 * x)[:, None]); add(2.4 * am * S(el, el + .05, y) * (1 - S(1.30, 1.37, y)) * (.25 + .75 * ga(th, 100, 60)), 6.5 + 0 * x, across * .35 - up)
    # legs: shins and calves all round, thinner at the back and where the breeches rub; thighs in front; a few on the toes
    sh = S(an - .015, an + .045, y) * (1 - S(kn - .02, kn + .03, y)); add(11.5 * lg * sh * (.42 + .58 * np.clip(ga(th, 5, 62) + .8 * ga(th, 75, 50) + .55 * ga(th, -60, 40), 0, 1)), 13. + 0 * x, across * .42 * np.where(np.abs(th) < 120, 1, -1)[:, None] - up); add(8 * lg * S(kn - .01, kn + .07, y) * (1 - S(.84, .92, y)) * (.35 + .65 * ga(th, 20, 75)), 13. + 0 * x, across * .30 - up); add(2.0 * lg * ga(th, 0, 60) * g1(y, kn + .005, .030), 9. + 0 * x, across * .3 - up)
    add(np.where((y < .055) & (N[:, 1] > .25) & (z > .045), 1.6, 0) * lg, 6. + 0 * x, fwd + out * .3 + 0 * up)
    D = np.array(D) * n1 * much; d = D.sum(0); w = D / np.maximum(d, 1e-6); v = sum(w[i][:, None] * V[i] / np.maximum(np.linalg.norm(V[i], axis=1, keepdims=True), 1e-6) for i in range(len(V))); v = v - N * (v * N).sum(1, keepdims=True); v = v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6); l = sum(w[i] * L[i] for i in range(len(L)))
    return dict(dens=d, len=l, dir=v, thick=30 + 32 * np.clip((l - 6) / 13, 0, 1), curl=np.clip((w[0] + w[1] + w[2]) * 1., 0, 1) * .8 + .15)


# ---------- the finest grain: one small square of skin that repeats ----------
def grain(n=512, mm=36., seed=11):
    """plates of skin half a millimetre to a millimetre across between fine lines that cross, the deeper ones running on through several plates; a root's mouth about every 2.2 mm with
    the skin drawn up a little round it; all of it uneven. n points across mm millimetres, wraps round. Returns the slope to the right and down, and how much deeper than its
    surroundings (0 to 1), which is also darker and rougher"""
    r = np.random.default_rng(seed); wrap = dict(mode='wrap'); px = n / mm; yy, xx = (np.mgrid[0:n, 0:n] + .5) / px; soft = lambda k: (lambda a: a / a.std())(GF(r.normal(size=(n, n)), k * px, **wrap)); wx, wy = xx + soft(.8) * .16 + soft(.3) * .04, yy + soft(.8) * .16 + soft(.3) * .04
    def cells(m, st):      # how near the border between two plates (mm); st: stretched across
        c = r.uniform(0, 1, (int(mm * mm / (m * m) / 1.), 2)) * mm
        for _ in range(2):      # evened out: plates are more alike than chance would have them
            t = cKDTree(np.concatenate([c + [i * mm, j * mm] for i in (-1, 0, 1) for j in (-1, 0, 1)])); d, j = t.query(c, k=7); e = (c[:, None] - t.data[j[:, 1:]]); c = (c + (e * np.clip(m * .75 - d[:, 1:, None], 0, None) / np.maximum(d[:, 1:, None], 1e-6)).sum(1) * .30) % mm
        q = np.concatenate([c + [i * mm, j * mm] for i in (-1, 0, 1) for j in (-1, 0, 1)]) * [1, st]; d, _ = cKDTree(q).query(np.stack([wy.ravel(), wx.ravel() * st], 1), k=2); return (d[:, 1] - d[:, 0]).reshape(n, n)
    def lines(a, gap):      # lines that run right across, at an angle whose slope wraps round
        k = np.array(a); L = np.hypot(*k); ph = (k[0] * wx + k[1] * wy) / mm; m = max(1, round(mm / gap / L)); u = (ph * m + soft(2.2) * .17 + soft(.9) * .06) % 1; return np.minimum(u, 1 - u) * mm / (L * m)
    b, c2 = cells(1.02, .80), cells(.52, .85); l1, l2 = lines((2, 1), 1.55), lines((-1, 2), 1.95); brk = (.55 + .50 * soft(1.7)).clip(0, 1.3), (.55 + .50 * soft(1.9)).clip(0, 1.3)
    h = -.036 * np.exp(-(b / .115) ** 2) * (.80 + .22 * soft(1.4)).clip(.2, 1.4) - .017 * np.exp(-(c2 / .085) ** 2) - .026 * np.exp(-(l1 / .11) ** 2) * brk[0] - .020 * np.exp(-(l2 / .11) ** 2) * brk[1] + .008 * soft(.55) + .010 * soft(1.3)
    c = r.uniform(0, mm, (int(mm * mm / 4.8), 2)); c = np.concatenate([c + [i * mm, j * mm] for i in (-1, 0, 1) for j in (-1, 0, 1)]); d = cKDTree(c).query(np.stack([yy.ravel(), xx.ravel()], 1))[0].reshape(n, n); h += .026 * np.exp(-(d / .30) ** 2) - .062 * np.exp(-(d / .095) ** 2)
    h = GF(h, .45, **wrap); da, db = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 * px, (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 * px; nx, ny = -db, da; nz = 1 / np.sqrt(1 + nx * nx + ny * ny); deep = np.clip(-(h - GF(h, .5 * px, **wrap)) / .055, -.35, 1); return nx * nz, ny * nz, deep


def write_grain(out, q=92):
    nx, ny, d = grain(); a = np.stack([nx * .5 + .502, ny * .5 + .502, .5 + .14 * d], 2); Image.fromarray((a.clip(0, 1) * 255 + .5).astype('u1')).save(out, quality=q, subsampling=0, optimize=True); print('grain', os.path.getsize(out) // 1024, 'KB, steepest', np.percentile(np.hypot(nx, ny), [50, 95, 99.5]).round(3))


# ---------- the painter ----------
class Body:
    def __init__(s, me, slug, W=2048):
        z = np.load(me, allow_pickle=True); s.z, s.slug, s.W = z, slug, W; s.nh, s.P0, s.UV, s.ao0 = int(z['nh']), z['P'].astype(float), z['UV'], z['ao']; s.O = z['O'][:26].astype(float) * G; I = z['I']; T = s.T = I[(I >= s.nh).all(1)]; w = z['W'][:, :26].copy(); w[:, 19] += z['W'][:, 26:41].sum(1); w[:, 21] += z['W'][:, 41:56].sum(1)
        # how far one picture element reaches on the skin, along the picture and down it: from the triangles themselves, so squeezed parts of the picture keep their true slopes
        A, u = s.P0[T], s.UV[T] * [W, -W]; e1, e2, u1, u2 = A[:, 1] - A[:, 0], A[:, 2] - A[:, 0], u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]; det = u1[:, 0] * u2[:, 1] - u1[:, 1] * u2[:, 0]; k = np.where(np.abs(det) > 1e-9, 1 / np.where(np.abs(det) > 1e-9, det, 1), 0)[:, None]; Tu, Tv = (e1 * u2[:, 1:] - e2 * u1[:, 1:]) * k, (e2 * u1[:, :1] - e1 * u2[:, :1]) * k
        n = len(T); at = np.concatenate([s.P0[T].reshape(-1, 3), z['N'][T].reshape(-1, 3), s.ao0[T].reshape(-1, 1), w[T].reshape(-1, 26), np.repeat(Tu, 3, 0), np.repeat(Tv, 3, 0)], 1)
        im, s.m = raster(s.UV[T].reshape(-1, 2), np.arange(n * 3).reshape(-1, 3), W, W, at); Q = im[s.m].astype(float); s.P, N, s.ao, s.Wt, s.Tu, s.Tv = Q[:, :3], Q[:, 3:6], Q[:, 6], Q[:, 7:33], Q[:, 33:36], Q[:, 36:39]; s.N = N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9); s.n = len(Q); s.ij = np.argwhere(s.m)
        s.lu, s.lv = np.linalg.norm(s.Tu, axis=1).clip(2e-4, 4e-3), np.linalg.norm(s.Tv, axis=1).clip(2e-4, 4e-3); s.frame = Frame(s.P0[s.nh:], w[s.nh:], s.O); s.f = s.frame.at(s.P, s.Wt); s.tree = cKDTree(s.P); s.P32 = s.P.astype('f4'); s.H, s.R, s.c = np.zeros(s.n), np.zeros(s.n), np.zeros((s.n, 3)); s.brown, s.red, s.dry = np.zeros(s.n), np.zeros(s.n), np.zeros(s.n); s.w = w; s.cr = np.zeros(s.n)
        s.o = {**WHO, **getattr(__import__('cast').CAST.get(slug), 'BODY', {})}; s.r = np.random.default_rng(s.o['seed']); s.Pn = s.P + s.r.uniform(.1, .9, 3)
        # Q: where each point lay before the body was brought onto his photos (photofit.py): nipples, navel and hair are kept by those places. The same as P for everyone else
        import photofit; q = photofit.load(slug); s.Q = raster(s.UV[T].reshape(-1, 2), np.arange(n * 3).reshape(-1, 3), W, W, z['P_raw'][T].reshape(-1, 3).astype(float))[0][s.m].astype(float) if q is not None and 'bC' in q else s.P

    def flat(s, v, fill=0.): a = np.full((s.W, s.W) + np.shape(v)[1:], fill, float); a[s.m] = v; return a

    def spot(s, kind, sg, y, th):
        """the point of the skin at a height and angle on a limb"""
        f = s.f; s.by = getattr(s, 'by', {})
        if kind == 'trunk':                                             # breast and belly: (height, metres beside the middle), seen from the front; sg his left 1 or right -1
            if kind not in s.by: q = np.where((f.trunk > .4) & (s.N[:, 2] > .1))[0]; s.by[kind] = q, cKDTree(s.P[q][:, :2])
            q, tr = s.by[kind]; return s.P[q[tr.query([sg * th, y])[1]]]
        w = f.arm if kind == 'arm' else f.leg; k = (kind, sg)
        if k not in s.by: q = np.where((w > .5) & (f.side == sg))[0]; q = q[np.argsort(f.y[q])]; s.by[k] = q, f.y[q], f.th[q]
        q, Y, T = s.by[k]; a, b = np.searchsorted(Y, [y - .02, y + .02]); return s.P[q[a + np.argmin(((Y[a:b] - y) / .01) ** 2 + (wrapd(T[a:b], th) / 12) ** 2)]]

    def noise(s, P, size, seed):
        """noise in space, and none where the picture is too coarse to hold it: finer than two of its elements it would only stand there as streaks"""
        v = noise3(P, size, seed); return v * np.clip((size / np.maximum(s.lu, s.lv) - 1.1) / .9, 0, 1) if size < .009 and len(v) == s.n else v

    def where(s, w, scale, size, seed, turn=None):
        """noise only where it is wanted: w times something is what will be used of it"""
        n = np.zeros(s.n); q = np.where(np.abs(w) > .004)[0]; P = s.P[q] * scale; n[q] = s.noise(P if turn is None else P @ turn, size, seed) if len(q) else 0; return n

    # ----- lines, folds and veins, laid on the skin along a path -----
    def path(s, pts, step=.0008):
        """a smooth path through points of the skin, back on the skin at every step"""
        q = np.array(pts, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; n = max(4, int(d[-1] / step)); t = np.linspace(0, d[-1], n); a = np.stack([pchip(d, q[:, k])(t) for k in range(3)], 1) if len(q) > 2 else np.stack([np.interp(t, d, q[:, k]) for k in range(3)], 1); return a

    def snap(s, a): return s.P[s.tree.query(a)[1]]

    def lay(s, a, wide, taper=(.12, .12), only=None):
        """how near each point of the skin is to the path a, 1 on it, falling off over `wide` metres, thinning out at both ends"""
        t = np.linspace(0, 1, len(a)); k = S(-.001, taper[0], t) * S(-.001, taper[1], 1 - t); R = wide * 3.2; q = np.where(((s.P32 > a.min(0) - R) & (s.P32 < a.max(0) + R)).all(1))[0]; d, j = cKDTree(a).query(s.P[q], distance_upper_bound=R); i = np.isfinite(d); q, d, j = q[i], d[i], j[i]; return q, d / wide, k[j]

    def crease(s, a, deep, wide=.0009, red=.25, taper=(.25, .25)):
        q, d, k = s.lay(a, wide, taper); k = k * (.55 + .45 * s.noise(s.P[q], .009, 47)).clip(.12, 1); g = np.exp(-d ** 2) * k; s.H[q] -= deep * g; s.H[q] += deep * .28 * np.exp(-((d - 1.9) / .8) ** 2) * k; s.cr[q] = np.maximum(s.cr[q], g * min(.8, deep / .34)); s.red[q] += red * .45 * g

    # ----- the parts -----
    def zones(s):
        """what the sun, the shirt and the blood do, place by place"""
        f, o, P, N, O = s.f, s.o, s.P, s.N, s.O; x, y, z, ax, th, sg, arm, leg, tr = f.x, f.y, f.z, f.ax, f.th, f.side, f.arm, f.leg, f.trunk; el, wr, sh, kn, an = O[4, 1], O[19, 1], O[3, 1], O[8, 1], O[22, 1]; wob = s.noise(P, .022, 61) * .007 + s.noise(P, .007, 62) * .002; am, lg = S(.35, .75, arm), S(.35, .75, leg)
        # sleeves rolled to just over the elbow, the collar of a shirt left open, breeches to below the knee, feet bare on deck
        fore = am * (1 - S(el - .005, el + .075, y + wob * 1.6)); dors = .5 + .5 * np.clip(ga(th, 75, 85) + .5 * ga(th, 170, 60), 0, 1); s.brown += o['tan'] * fore * (.30 + .52 * dors)
        vee = np.exp(-(np.maximum(ax - (y - 1.325) * .62 + wob, 0) / .020) ** 2) * S(1.325, 1.375, y + wob) * S(-.04, .01, z) * tr; nape = S(1.40, 1.45, y + wob) * (1 - S(-.05, .0, z)) * (1 - S(.06, .10, ax)); s.brown += o['tan'] * (.46 * vee + .42 * nape); s.red += .10 * vee - .14 * tr
        shin = lg * (1 - S(kn - .15, kn + .05, y + wob * 1.5)); s.brown += o['tan'] * (shin * (.12 + .13 * (.5 + .5 * np.cos(np.radians(th)))) + S(.35, .75, f.foot) * .30)
        s.brown += -.22 * am * ga(th, -90, 50) * S(el + .02, el + .08, y) - .10 * am * ga(th, -90, 45) * (1 - S(el - .03, el, y)) + .10 * am * ga(th, 90, 70) * S(el + .05, el + .14, y) - .06 * lg * S(kn + .02, kn + .10, y) - .10 * tr * g1(ax, .14, .035) * g1(y, 1.17, .09) + .08 * tr * (1 - S(-.10, .0, z)) * S(1.22, 1.36, y) - .16 * tr * (1 - S(1.10, 1.34, y)) - .04 * lg * S(kn + .06, kn + .16, y); s.red -= .12 * lg * S(kn + .04, kn + .14, y)
        # elbows and knees are the brownest and reddest skin there is; armpits brown; red where blood lies near: shoulders, upper chest, the hollow of the back, feet
        for sd, j in SIDES:
            e = s.spot('arm', sd, el + .006, 178); k = s.spot('leg', sd, kn + .006, 4); i, u = s.spot('leg', sd, an - .012, -88), s.spot('leg', sd, an - .022, 92)
            a = w3(P, e, (.024, .026, .020)); b = w3(P, k, (.033, .032, .026)); m = w3(P, i, (.012, .015, .015)) + w3(P, u, (.012, .015, .015)); hl = w3(P, (O[j['an'], 0], .024, P[(f.leg > .5) & (f.side == sd), 2].min()), (.040, .030, .022))
            s.brown += .50 * a + .38 * b + .22 * m; s.red += .62 * a + .42 * b + .35 * m + .40 * hl; s.dry += .55 * a + .50 * b + .35 * m + .9 * hl
            pc = np.array([sd * .147, 1.312, -.036]); s.brown += .16 * w3(P, pc, (.034, .045, .038)) * S(.55, .15, np.abs(N[:, 2])); ep = s.spot('arm', sd, el + .012, -18); s.red += .16 * w3(P, ep, (.03, .035, .03)); s.brown -= .14 * w3(P, ep, (.03, .035, .03))
        s.red += tr * (.16 * g1(y, 1.372, .040) * S(-.03, .03, z) + .16 * g1(y, 1.345, .06) * (1 - S(-.09, -.04, z)) - .12 * g1(y, 1.12, .07) * S(-.02, .03, z)) + am * .14 * g1(y, 1.345, .05) * ga(th, 80, 70)
        s.red += lg * (.10 * (1 - S(an + .05, kn, y)) - .20 * ga(th, -8, 16) * (y < kn - .05) * S(an + .05, an + .10, y)); s.red += .17 * S(.35, .75, f.foot) + .20 * fore * (1 - S(wr, wr + .09, y)); s.dry += .30 * lg * ga(th, 0, 45) * g1(y, .32, .12) + .20 * S(.35, .75, f.foot)
        s.fore, s.shin, s.vee, s.am, s.lg = fore, shin, vee, am, lg

    def parts(s):
        """hue=dict(upper=, fore=, leg=, foot=): what else one part of him is, in the logarithm of linear light (red, green, blue), read off his own sheets against his face and never a shade"""
        h = s.o.get('hue')
        if not h: return 0.
        f, el = s.f, s.O[4, 1]; am, lg, ft = S(.35, .75, f.arm), S(.35, .75, f.leg), S(.35, .75, f.foot); lo = 1 - S(el - .02, el + .06, s.Q[:, 1] if hasattr(s, 'Q') else s.P[:, 1]); lg = lg * (1 - ft); return sum((w[:, None] * np.array(h.get(k, (0., 0., 0.)), float) for k, w in dict(upper=am * (1 - lo), fore=am * lo, leg=lg, foot=ft).items()), 0.)

    def mottle(s):
        """no skin is one colour: patches of more and less brown and, apart from them, of more and less blood, from a hand's breadth down to a pinhead; on thighs, arms and lower legs
        a faint net where the blood runs slower"""
        P, k = s.Pn, s.o['mottle']; n = s.noise; b = .30 * n(P, .060, 1) + .20 * n(P, .021, 2) + .24 * n(P, .0085, 3) + .24 * n(P, .0036, 4) + .20 * n(P, .0016, 5); r = .30 * n(P, .045, 6) + .24 * n(P, .016, 7) + .30 * n(P, .0065, 8) + .30 * n(P, .0028, 9) + .22 * n(P, .0014, 10)
        s.brown += b * .66 * k; s.red += r * .80 * k * (1 + .15 * s.shin + .2 * s.fore) * (1 - .25 * s.f.trunk); net = rib(n(P * [1, .7, 1], .0125, 11) + .25 * n(P, .004, 12), 3.0, 1.2); s.red += (.17 * net - .04) * (.45 * s.lg + .55 * s.am) * k * (.5 + .5 * n(P, .05, 13)); s.R += .030 * n(P, .012, 14) + .030 * n(P, .0045, 15) + .028 * n(P, .0019, 16)
        s.H += (.072 * n(P, .0100, 21) + .049 * n(P, .0052, 22) + .031 * n(P, .0027, 23) + .014 * n(P, .0016, 24)) * (1 - .4 * s.f.foot)

    def nipples(s):
        o, P, f, k0 = s.o, s.P, s.f, 0. if s.built else 1.; X, Y = s.built.NIPPLE if s.built else o['nipple']; a, b = o['areola']; q0 = np.where((f.trunk > .5) & (f.z > 0))[0]
        for sd in (-1, 1):
            c = P[q0[np.argmin(np.hypot(s.Q[q0, 0] - sd * X, s.Q[q0, 1] - Y))]]; q = np.array(s.tree.query_ball_point(c, .024)); d3 = P[q] - c; nn = s.N[q[np.argmin((d3 ** 2).sum(1))]]; h = np.array([0, 1., 0]) - nn * nn[1]; h /= np.linalg.norm(h); s_ = np.cross(h, nn); u, v = d3 @ s_, d3 @ h; tilt = np.radians(14 * sd); u, v = u * np.cos(tilt) - v * np.sin(tilt), u * np.sin(tilt) + v * np.cos(tilt)
            e = np.hypot(u / a, v / b) * (1 + .09 * s.noise(P[q], .0065, 63) + .06 * s.noise(P[q], .0022, 64)); d = np.hypot(u, v) * 1000; are = 1 - S(.72, 1.18, e); tip = 1 - S(1.9, 3.7, d); pat = .86 + .20 * s.noise(P[q], .0018, 67)
            s.c[q] += o.get('nip', 1.) * ((are * pat)[:, None] * [-.41, -.73, -.77] + tip[:, None] * [-.13, -.19, -.22]); fold = rib(s.noise(np.c_[np.arctan2(v, u) * .0045, d * .0007, 0 * d], .0016, 68), 2.2) * are * (1 - tip); s.H[q] += k0 * (1.9 * np.exp(-(d / 2.6) ** 2.4) + .24 * are) - .12 * np.exp(-((d - 4.8) / 1.5) ** 2) - .10 * fold - .10 * np.exp(-(d / .7) ** 2); s.R[q] += .05 * are
            for _ in range(9): t = s.r.uniform(0, 6.28); g = np.array([np.cos(t) * a, np.sin(t) * b]) * s.r.uniform(.55, .92); k = np.exp(-(np.hypot(u - g[0], v - g[1]) / .00075) ** 2); s.H[q] += .22 * k; s.c[q] += (k * .25)[:, None] * [.12, .10, .08]
            s.keep = getattr(s, 'keep', []) + [(c, .016)]

    def navel(s):
        """wider than tall under a small hood, as the sheet has it"""
        P, f = s.P, s.f; q0 = np.where((f.trunk > .5) & (f.z > 0) & (f.ax < .004))[0]; c = P[q0[np.argmin(np.abs(s.Q[q0, 1] - s.o['navel']))]]; q = np.array(s.tree.query_ball_point(c, .032)); u, v = (P[q, 0] - c[0]) * 1000, (P[q, 1] - c[1]) * 1000; v = v + .012 * u * u; e = (np.hypot(u / s.o.get('navel_at', (6.6, 9.0))[0], (s.Q[q, 1] - 1.092) * 1000 / s.o.get('navel_at', (6.6, 9.0))[1]) if s.built else np.hypot(u / 8.4, v / np.where(v > 0, 5.6, 7.4))) * (1 + .05 * s.noise(P[q], .004, 71)); pit = 1 - S(.35, 1.10, e); k0 = 0. if s.built else 1.; s.H[q] += k0 * (.55 * np.exp(-((e - 1.42) / .30) ** 2) * (.6 + .6 * S(-2, 4, v)) + 1.2 * np.exp(-((np.hypot(u, v + 1.6)) / 2.1) ** 2) - 4.6 * pit) + .16 * pit * rib(s.noise(np.c_[np.arctan2(v, u) * .0040, e * .0010, 0 * e], .0015, 69), 2.0)
        hood = S(.4, 3.6, v) * pit; deep = 1 - S(.15, .72, e); dk = .5 if s.built else 1.; s.c[q] += dk * (pit[:, None] * [-.30, -.44, -.44] + deep[:, None] * [-.55, -.66, -.66] + hood[:, None] * [-.50, -.62, -.62]) + (np.exp(-((e - 1.15) / .25) ** 2) * .5)[:, None] * [-.10, -.16, -.16]; s.R[q] += .08 * pit; s.keep.append((c, .010))
        for h, x0, x1, dy, k in ((c[1] + .001, .012, .085, .006, .075), (c[1] - .024, .004, .075, .009, .055), (1.170, .010, .062, -.004, .05), (1.214, .012, .060, -.004, .045)):       # the belly's own faint folds across
            for sd in (-1, 1): p = [(sd * a, h + dy * ((a - x0) / (x1 - x0)) ** 1.5 + s.r.normal(0, .0006), .2) for a in np.linspace(x0, x1, 7)]; q1 = np.where((f.trunk > .4) & (f.z > -.02))[0]; t = cKDTree(P[q1][:, :2]); p = P[q1][t.query(np.array(p)[:, :2])[1]]; s.crease(s.path(p), k, .0011, .10, (.3, .5))

    def folds(s):
        """where the skin folds when the joint under it bends, and the net of small folds over loose skin"""
        f, P, O = s.f, s.P, s.O; x, y, z, ax, th, sg = f.x, f.y, f.z, f.ax, f.th, f.side; el, wr, kn, an = O[4, 1], O[19, 1], O[8, 1], O[22, 1]; k0 = s.o['folds']; r = s.r
        def ring(kind, sd, y0, a0, a1, deep, wide=.0010, sag=0., red=.25, tp=(.3, .3), n=9): t = np.linspace(-1, 1, n); p = [s.spot(kind, sd, y0 + sag * (1 - u * u) + r.normal(0, .0005), (a0 + a1) / 2 + u * (a1 - a0) / 2) for u in t]; s.crease(s.path(p), deep * k0, wide, red, tp)
        for sd, _ in SIDES:
            ring('arm', sd, el + .010, -75, 45, .24, .0017, -.004); ring('arm', sd, el + .001, -62, 30, .16, .0010, -.003); ring('arm', sd, el + .021, -60, 20, .10, .0010, -.003)      # the pit of the elbow
            for i, (h, d) in enumerate(((-.014, .10), (-.0075, .16), (-.001, .20), (.0055, .22), (.012, .20), (.019, .17), (.0265, .12), (.034, .08))): ring('arm', sd, el + h + r.normal(0, .0008), 180 - r.uniform(30, 52), 180 + r.uniform(30, 52), d, .0012, r.choice([-1, 1]) * r.uniform(.0005, .0022), .10, (.4, .4), 11)
            ring('arm', sd, wr + .007, -170, 10, .24, .0010, .0012); ring('arm', sd, wr + .0155, -160, 0, .16, .0009, .001); ring('arm', sd, wr + .010, 40, 150, .08, .0010, .001)      # the wrist
            for h, d in ((.052, .07), (.044, .10), (.036, .13), (.0285, .13), (.0215, .10), (-.030, .06), (-.037, .06)): ring('leg', sd, kn + h, -r.uniform(38, 58), r.uniform(38, 58), d, .0016, .004 if h > 0 else -.004, .06, (.4, .4), 11)      # above and below the kneecap
            ring('leg', sd, kn + .012, 130, 232, .22, .0013, .002); ring('leg', sd, kn - .012, 140, 222, .12, .0012, -.002)      # behind the knee
            ring('leg', sd, an + .020, -48, 48, .16, .0012, -.004); ring('leg', sd, an + .008, -44, 44, .12, .0011, -.005); ring('leg', sd, an - .035, 150, 212, .10, .0011, .002); ring('leg', sd, an - .046, 146, 216, .08, .0010, .002)
        # over the point of the elbow and the kneecap the skin is loose and lies in small waves; crossed lines in the V of the collar and on the neck; long fine lines on dry shins
        e_, k_ = np.zeros(s.n), np.zeros(s.n)
        for sd, _ in SIDES: e_ += w3(P, s.spot('arm', sd, el + .008, 180), (.022, .032, .020)); k_ += w3(P, s.spot('leg', sd, kn + .010, 0), (.034, .040, .026))
        w1 = rib(s.where(e_ + k_, [.30, 1, .30], .0026, 81), 2.4); w2 = rib(s.where(e_ + k_, [.45, 1, .45], .0030, 82, np.array([[.86, -.5, 0], [.5, .86, 0], [0, 0, 1]])), 2.4); s.H -= (e_ * (.13 * w1 + .07 * w2) + k_ * (.10 * w1 + .07 * w2)) * k0; s.cr = np.maximum(s.cr, (e_ * .5 + k_ * .35) * w1)
        nk = S(O[14, 1] - .055, O[14, 1] - .015, y) * (f.arm < .3); c1, c2 = rib(s.where(nk + s.vee, [.25, 1, .4], .0024, 83), 2.6), rib(s.where(nk + s.vee, [.40, 1, .5], .0030, 84, np.array([[.80, -.6, 0], [.6, .8, 0], [0, 0, 1]])), 2.6); sm = s.z['seam']; far = S(.004, .040, cKDTree(sm).query(P)[0]); s.H -= ((nk * .045 + s.vee * .024) * c1 + (nk * .022 + s.vee * .028) * c2) * far
        for h, d in ((.010, .10), (.026, .17), (.044, .15), (.060, .09)): g = np.exp(-((y - (O[14, 1] - .012 + h + 5. * x * x + s.where(nk, 1., .02, 36 + int(h * 999)) * .0012)) / .0009) ** 2) * S(-.05, .02, z) * (f.arm < .3) * (ax < .075); s.H -= d * g; s.cr = np.maximum(s.cr, g * d * 4)
        c3 = rib(s.where(s.shin, [1, .30, 1], .0022, 85), 2.8); s.H -= .022 * c3 * s.shin * ga(th, 0, 60); s.dry += .25 * c3 * s.shin * ga(th, 0, 50)
        for sd in (-1, 1): p = s.snap(s.path([(sd * a, h, d) for a, h, d in ((.112, 1.352, .02), (.128, 1.328, .012), (.140, 1.300, .0), (.146, 1.275, -.01))])); s.crease(p, .16 * k0, .0013, .06, (.3, .4))      # from the breast into the armpit

    def veins(s):
        """a lean man's: the two long ones of the forearm and the one that joins them in the pit of the elbow, the one that climbs beside the biceps, small ones that run into them; the arch over
        the foot and the long one that starts before the inner ankle. Millimetres raised, soft; colour only where little lies over them"""
        O = s.O; el, wr, kn, an = O[4, 1], O[19, 1], O[8, 1], O[22, 1]; k = s.o['veins'] * s.o['lean']; r = np.random.default_rng(s.o['seed'] + 3); at = lambda a: wr + (el - wr) * a
        def vein(kind, sd, pts, wide, high, dark=1., tp=(.10, .16)):
            y, a = np.array(pts, float).T; t = np.arange(len(y)); u = np.linspace(0, len(y) - 1, 5 * len(y)); y, a = pchip(t, y)(u), pchip(t, a)(u); a = a + GF(r.normal(size=len(u)), 1.6) * 7; q, d, e = s.lay(GF(s.path([s.spot(kind, sd, h, b) for h, b in zip(y, a)]), [2.5, 0], mode='nearest'), wide, tp); e = e * (1 + .25 * s.noise(s.P[q], .016, 90)); g = np.exp(-d ** 2) * e; s.H[q] += high * k * g; s.c[q] += (np.exp(-(d / 1.15) ** 2) * e * dark * k)[:, None] * VEIN * .60
        for sd, j in SIDES:
            m = r.normal(0, 5, 8)
            vein('arm', sd, [(at(.02), 38 + m[0]), (at(.20), 30), (at(.42), 16 + m[1]), (at(.66), 12), (at(.88), 8), (at(1.02), 14), (at(1.10), 24)], .0020, .46)
            vein('arm', sd, [(at(1.04), 17), (at(1.20), 34), (at(1.42), 44), (at(1.60), 48)], .0025, .20, .6, (.25, .4))
            vein('arm', sd, [(at(.05), 142 + m[2]), (at(.25), 158), (at(.48), 178), (at(.70), 208 + m[3]), (at(.88), 246), (at(1.05), 268), (at(1.20), 276)], .0020, .46)
            vein('arm', sd, [(at(.83), 9), (at(.93), -14), (at(1.02), -44), (at(1.10), -76)], .0021, .42, 1.25); vein('arm', sd, [(at(.06), -66 + m[4]), (at(.28), -58), (at(.52), -46), (at(.75), -30), (at(.94), -20)], .0014, .24, 1.15)
            vein('arm', sd, [(at(.03), 82), (at(.16), 72 + m[5]), (at(.32), 50), (at(.46), 20)], .0015, .36); vein('arm', sd, [(at(.05), 112), (at(.18), 118), (at(.33), 138 + m[6]), (at(.47), 172)], .0015, .34); vein('arm', sd, [(at(.36), 48), (at(.46), 74), (at(.58), 92), (at(.68), 112)], .0012, .20)
            vein('leg', sd, [(an - .030, -34), (an + .02, -42), (an + .09, -58 + m[7]), (an + .19, -72), (an + .30, -96), (kn - .02, -118)], .0021, .34, .7); vein('leg', sd, [(an + .10, 60), (an + .15, 78), (an + .21, 70), (an + .28, 92)], .0014, .16, .7); vein('leg', sd, [(an + .02, 128), (an + .10, 150), (an + .20, 172), (an + .28, 184)], .0017, .18, .8)
        for sd in (-1, 1):      # two that cross the lower belly to the groin, seen on lean men
            f = s.f; q1 = np.where((f.trunk > .4) & (f.z > -.02))[0]; t = cKDTree(s.P[q1][:, :2]); p = s.P[q1][t.query(np.array([(sd * (.070 + a), h) for a, h in ((.0, 1.15), (.004, 1.11), (.0, 1.07), (-.008, 1.03), (-.018, .99))]))[1]]; q, d, e = s.lay(GF(s.path(p), [2.5, 0], mode='nearest'), .0018, (.4, .3)); g = np.exp(-d ** 2) * e; s.H[q] += .14 * k * g; s.c[q] += (g * .5 * k)[:, None] * VEIN * .62

    def feet(s):
        """tendons fanning from the ankle to the toes, the arch of veins over them, folds across each toe, nails with their fold, their pale moon and their edge; dust; the hard skin under
        heel and ball"""
        f, P, N, O = s.f, s.P, s.N, s.O; r = np.random.default_rng(s.o['seed'] + 9); s.nail = np.zeros(s.n); s.toes = {}
        for sd, j in SIDES:
            q = np.where((f.leg > .5) & (f.side == sd) & (P[:, 1] < .09))[0]; p = P[q]; heel = p[p[:, 2] < p[:, 2].min() + .02].mean(0); a0 = O[j['an']]; low = p[p[:, 1] < .05]; far = low[low[:, 2] > low[:, 2].max() - .06]; d = far.mean(0) - heel; d[1] = 0; d /= np.linalg.norm(d);
            if s.built: d = np.array([sd * np.sin(np.radians(9)), 0, np.cos(np.radians(9))])
            c = np.array([d[2], 0, -d[0]]) * sd; F, C = (p - heel) @ d, (p - heel) @ c      # F: from the heel forward, C: outward
            # the toes: where the front edge comes farthest forward, five times
            if s.built: t5 = [t_[1][-1] for t_ in s.built.TOES]; tips = [t_[3] - heel @ d for t_ in s.built.TOES]; gap = [(a_[1] + a_[3] + b_[1] - b_[3]) / 2 - heel @ c for a_, b_ in zip(t5[:-1], t5[1:])]      # as anatomy.py has made them
            else:
                cb = np.arange(C.min(), C.max(), .0010); i = np.digitize(C, cb); top = np.array([F[i == k].max() if (i == k).any() else np.nan for k in range(1, len(cb) + 1)]); ok = ~np.isnan(top); top = np.interp(cb, cb[ok], top[ok]); from scipy.signal import find_peaks; val = find_peaks(-top, distance=5, prominence=.0025)[0]; val = val[(top[val] > F.max() - .075)]; val = np.sort(val[np.argsort(-top[val])][:4]); assert len(val) == 4, ('gaps between toes', len(val))
                cut = [0, *val, len(top)]; tips = [top[a:b].max() for a, b in zip(cut[:-1], cut[1:])]; gap = cb[val] + .0005
            edge = [C.min() - .001, *gap, C.max() + .001]; toes = []
            for n, tip in enumerate(tips):
                inn = (C > edge[n]) & (C < edge[n + 1]); near = inn & (F > tip - .024) & (F < tip - .006); m1 = p[inn & (F > tip - .012)].mean(0); m2 = p[inn & (F > tip - .034) & (F < tip - .022)].mean(0); t = m1 - m2; t[1] *= .5; t /= np.linalg.norm(t); w = np.cross([0, 1., 0], t); w /= np.linalg.norm(w); w *= np.sign(w @ c); e = p[inn & (F > tip - .010)]; mid = m1 + w * (np.percentile(e @ w, 50) - m1 @ w); half = np.ptp(np.percentile((p[near] - mid) @ w, [4, 96])) / 2; toes.append((mid, t, w, max((e - mid) @ t), half, inn))
            s.toes[sd] = toes
            for n, (mid, t, w, reach, half, inn) in enumerate(toes):
                big = n == 0; L, B = ((.0135, .0150), (.0078, .0086), (.0074, .0084), (.0068, .0080), (.0056, .0068))[n]; B = min(B, half * 1.62); qq = q[inn]; v = P[qq] - mid; a, b = v @ t, v @ w; upn = np.cross(t, w); upn *= np.sign(upn[1]); ty = N[qq] @ upn; a = (a - (reach - .0022 - L)) / L; b = b / (B / 2); on = S(.15, .40, ty)     # a: 0 at the root of the nail, 1 at its edge; b: -1 to 1 across
                if s.built: Q = P[qq]; r9 = np.radians(9); U_, V_ = Q[:, 0] * sd * np.sin(r9) + Q[:, 2] * np.cos(r9), Q[:, 0] * sd * np.cos(r9) - Q[:, 2] * np.sin(r9); line, tip_ = s.built.TOES[n][1], s.built.TOES[n][3]; wide, long_, _ = s.built.NAILS[n]; b = (V_ - line[-1][1]) / wide; a = 1 - (tip_ - .0022 - U_) / long_; on = S(.05, .30, N[qq] @ upn)      # where anatomy.py has set the plate
                e = np.where(a < .5, np.hypot(np.maximum(.42 - a, 0) / .46, 0) ** 2 + np.abs(b) ** 2.6, np.abs(b) ** 2.6 + np.maximum((a - .92) / .14, 0) ** 2); plate = (1 - S(.90, 1.06, e)) * on; rim = np.exp(-((e - 1.16) / .16) ** 2) * on * (a < 1.0); fr = plate * S(.86, .93, a); moon = plate * (1 - S(.10, .17, a + .10 * b * b)) * (1. if big else .4)
                s.nail[qq] = np.maximum(s.nail[qq], plate); s.H[qq] += (0. if s.built else 1.) * (.42 * plate * (1 - .55 * b * b) - .34 * rim + .22 * np.exp(-((e - 1.62) / .25) ** 2) * on * (a < .9)) + .012 * plate * np.sin(b * 34 + n)
                s.brown[qq] *= 1 - .8 * plate; s.red[qq] *= 1 - .6 * plate; under = np.exp(-((a - 1.045) / .030) ** 2) * (np.abs(b) < .92) * on; s.c[qq] += plate[:, None] * [.17, .12, .20] + (np.exp(-((e - 1.10) / .10) ** 2) * on * (a < 1.0))[:, None] * [-.42, -.62, -.60] + fr[:, None] * [.14, .26, .34] + moon[:, None] * [.08, .14, .15] + under[:, None] * [-.55, -.75, -.75]
                s.brown[qq] += .22 * on * np.exp(-((a + .75) / .55) ** 2); s.red[qq] += .40 * S(-1.2, .2, a) * (1 - plate) + .22 * plate; u = v @ t; s.red[qq] += .25 * np.exp(-((u - (reach - .030)) / .008) ** 2)
                for back, dp in ((.0235 if big else .0135, .17), (.0265 if big else .0160, .12), (.0290 if big else .0225, .13), (.0320 if big else .0250, .09)): g = np.exp(-((u - (reach - back) + .0009 * np.cos(b * 2.2) + s.noise(P[qq], .004, 40 + n) * .0006) / .00085) ** 2) * S(.1, .5, ty); s.H[qq] -= dp * g; s.cr[qq] = np.maximum(s.cr[qq], g * .5)
            # tendons, and the arch of veins, on the back of the foot
            topq = q[(N[q, 1] > .15) & (P[q, 1] > .012)]; tr = cKDTree(np.c_[(P[topq] - heel) @ d, (P[topq] - heel) @ c]); fc = lambda a: P[topq][tr.query(np.asarray(a, float))[1]]; base = lambda n: np.array([(toes[n][0] + toes[n][1] * (toes[n][3] - (.055 if n == 0 else .040)) - heel) @ d, (toes[n][0] + toes[n][1] * (toes[n][3] - (.055 if n == 0 else .040)) - heel) @ c]); ank = np.array([(a0 - heel) @ d + .040, (a0 - heel) @ c])
            for n in range(5):
                b = base(n); a = ank + [(0, -.006), (.004, -.001), (.004, .002), (.004, .005), (.003, .009)][n]; pth = GF(s.path(fc([a + (b - a) * u for u in (0, .2, .4, .6, .8, 1., 1.12)])), [3, 0], mode='nearest'); i, dd, e = s.lay(pth, (.0030, .0022, .0021, .0021, .0019)[n], (.25, .22)); g = np.exp(-dd ** 2) * e; s.H[i] += (0. if s.built else 1.) * (1.25, .85, .85, .75, .55)[n] * s.o['lean'] * g; s.red[i] -= .22 * g
            b = [base(n) for n in range(5)]; arch = [b[0] + [-.028, -.012], b[0] + [-.014, .004], (b[1] + b[2]) / 2 + [-.018, 0], b[3] + [-.016, .002], b[4] + [-.026, .004], b[4] + [-.052, .000]]
            for pts, wd, hi in ((arch, .0019, .46), ([(b[1] + b[2]) / 2 + [-.018, 0], (b[1] + b[2]) / 2 + [-.040, -.004], ank + [.030, -.012], ank + [.010, -.016]], .0020, .60), ([arch[1], (b[0] + b[1]) / 2 + [.002, 0]], .0015, .42), ([arch[3], (b[3] + b[4]) / 2 + [.004, 0]], .0015, .40), ([arch[2], (b[2] + b[3]) / 2 + [.004, -.001]], .0014, .36)):
                pth = np.array(pts) + r.normal(0, .0026, (len(pts), 2)); pth = GF(s.path(fc(np.stack([pchip(np.arange(len(pth)), pth[:, k])(np.linspace(0, len(pth) - 1, 5 * len(pth))) for k in (0, 1)], 1))), [3, 0], mode='nearest'); i, dd, e = s.lay(pth, wd, (.22, .22)); e = e * (.75 + .5 * s.noise(P[i], .013, 92)).clip(.1, 1.2); g = np.exp(-dd ** 2) * e; s.H[i] += hi * s.o['veins'] * g; s.c[i] += (np.exp(-(dd / 1.2) ** 2) * e * s.o['veins'])[:, None] * VEIN * .60
            foot = S(.35, .75, f.foot[q]); sole = S(-.25, -.70, N[q, 1]) * (P[q, 1] < .05); s.dry[q] += .8 * sole; s.brown[q] -= .55 * sole; s.red[q] += .35 * sole; hard = sole * (w3(p, heel + [0, 0, .02], (.032, .05, .036)) + w3(p, heel + d * (F.max() * .70) + c * -.012, (.036, .05, .026))); s.c[q] += hard[:, None] * [.02, -.05, -.16]
            rim = S(.050, .012, P[q, 1]) * (1 - S(-.2, .5, N[q, 1])) * S(.055, .0, F); s.H[q] -= .16 * rim * rib(s.noise(P[q] * [.5, .5, 1.3], .0042, 47), 3.0, 2); s.cr[q] = np.maximum(s.cr[q], .5 * rim * rib(s.noise(P[q] * [.5, .5, 1.3], .0042, 47), 3.0, 2))
            s.H[q] -= .06 * sole * rib(s.noise(P[q], .0012, 48), 2.0) + .035 * foot * (1 - sole) * rib(s.noise(P[q] @ np.array([[.7, .0, -.7], [0, 1, 0], [.7, 0, .7]]) * [1, 1, .5], .0021, 49), 2.6)
            du = foot * (.12 + .40 * np.clip(s.noise(P[q], .013, 33) + .15, 0, 1)) * (.55 + .45 * S(.09, .02, P[q, 1])) + sole * .55 + .35 * np.exp(-((s.cr[q] - .7) / .5) ** 2) * foot; s.dust = getattr(s, 'dust', np.zeros(s.n)); s.dust[q] = du.clip(0, .85) * s.o['dust'] * (1 - .55 * s.nail[q])

    def marks(s):
        """moles, the freckles sun leaves on shoulders, forearms and shins, and what his trade has cost him"""
        f, o, P, r = s.f, s.o, s.P, np.random.default_rng(s.o['seed'] + 21); y, th = f.y, f.th; free = np.ones(s.n, bool)
        for c, R in getattr(s, 'keep', []): free[s.tree.query_ball_point(c, R)] = False
        area = s.lu * s.lv; body = free * (s.nail < .1) * area * (y > .06); w = body * (.5 * s.f.trunk + 1.3 * s.f.trunk * (y > 1.22) + .8 * s.am + .28 * s.lg)
        for i in r.choice(s.n, o['moles'], p=w / w.sum()):
            R = float(np.exp(r.normal(np.log(.00095), .42)).clip(.0005, .0024)); j = np.array(s.tree.query_ball_point(P[i], R * 2.4)); d = np.linalg.norm(P[j] - P[i], axis=1) / R * (1 + .16 * s.noise(P[j] + i % 97, R * 1.1, 91)); k = (1 - S(.60, 1.35, d)) * r.uniform(.55, 1.); s.c[j] += k[:, None] * [-.85, -1.15, -1.10] * r.uniform(.6, 1.) + ((1 - S(1., 2.2, d)) * .05)[:, None] * [-.4, -1, -1]; s.H[j] += (1 - S(.2, 1.2, d)) * R * r.uniform(40, 190)
        w = body * (s.f.trunk * S(1.30, 1.40, y) * 1.4 + s.am * S(1.26, 1.36, y) * (.4 + ga(th, 90, 70)) * 1.3 + s.fore * (.2 + ga(th, 85, 80)) + .35 * s.shin * ga(th, 10, 60) + s.vee * .8)
        for i in r.choice(s.n, o['freckles'], p=w / w.sum()): R = r.uniform(.0007, .0019); j = np.array(s.tree.query_ball_point(P[i], R * 2)); d = np.linalg.norm(P[j] - P[i], axis=1) / R * (1 + .30 * s.noise(P[j] + i % 97, R, 92)); s.c[j] += ((1 - S(.35, 1.4, d)) * r.uniform(.10, .36))[:, None] * [-.30, -.48, -.58]
        w = body * s.f.trunk * S(1.20, 1.33, y) * (1.3 - .8 * S(-.02, .03, f.z)) + body * .5 * s.am * S(1.30, 1.36, y)
        for i in r.choice(s.n, o['spots'], p=w / w.sum()): R = r.uniform(.0010, .0021); j = np.array(s.tree.query_ball_point(P[i], R * 2.6)); d = np.linalg.norm(P[j] - P[i], axis=1) / R * (1 + .2 * s.noise(P[j] + i % 97, R, 94)); a = r.uniform(.4, 1.); s.red[j] += 1.5 * a * np.exp(-(d / 1.1) ** 2); s.brown[j] += .35 * a * np.exp(-(d / .7) ** 2); s.H[j] += .22 * a * np.exp(-(d / .9) ** 2)
        for kind, sd, pts, wide, deep, pale, *red in o['scars']:      # paler and smoother than the skin round it, its edge a little browner
            q, d, e = s.lay(s.path([s.spot(kind, sd, h, a) for h, a in pts]), wide, (.15, .2)); g = np.exp(-d ** 2) * e * (.8 + .35 * s.noise(P[q], .003, 93)); s.H[q] += -deep * g + deep * .6 * np.exp(-((d - 1.6) / .6) ** 2) * e; s.c[q] += (g * pale)[:, None] * [.20, .26, .30] + (np.exp(-((d - 1.7) / .7) ** 2) * e * .25)[:, None] * [-.12, -.2, -.22]; s.R[q] -= .10 * g; s.red[q] += (red[0] if red else 0.) * np.exp(-(d / 1.25) ** 2) * e      # red: one that is not old yet

    def hairs(s):
        """only what a camera would blur: the brown points of the roots, the shade that lies between close hairs, and the finest hairs as single short strokes. The long ones are real (055zzz7r)"""
        h = s.hf = hairfield(s.Q, s.N, s.Wt, s.O, s.frame, s.o['hair']); hide = 1 - s.linen; dens = h['dens'] * hide; s.c += (1 - np.exp(-dens / 34))[:, None] * [-.12, -.14, -.13]; r = np.random.default_rng(s.o['seed'] + 31); area = s.lu * s.lv * 1e4      # square centimetres to a picture element
        fine = (6 * s.fore + 5 * s.shin + 3.5 * s.am + 3 * s.f.trunk + 2.5 * s.lg) * hide * (s.nail < .1) * (s.f.foot < .5); ink = np.zeros((s.W, s.W)); dots = np.zeros((s.W, s.W)); IJ = s.ij.astype(float)
        def put(a, i, j, w): i0, j0 = np.floor(i).astype(int).clip(0, s.W - 2), np.floor(j).astype(int).clip(0, s.W - 2); fi, fj = i - i0, j - j0; [np.maximum.at(a, (i0 + di, j0 + dj), w * k) for di, dj, k in ((0, 0, (1 - fi) * (1 - fj)), (1, 0, fi * (1 - fj)), (0, 1, (1 - fi) * fj), (1, 1, fi * fj))]
        def strokes(w, long, dark, spread):
            n = int(w.sum()); c = np.cumsum(w); q = np.searchsorted(c, r.uniform(0, c[-1], n)); d = h['dir'][q]; b = np.cross(s.N[q], d); a = r.normal(0, spread, n) ; bend = r.normal(0, .55, n); L = long[q] * r.uniform(.45, 1.25, n); al = dark * r.uniform(.45, 1.2, n) * np.clip((.0032 - np.maximum(s.lu[q], s.lv[q])) / .0021, 0, 1); i, j = IJ[q, 0] + r.uniform(0, 1, n) - .5, IJ[q, 1] + r.uniform(0, 1, n) - .5; m = 26; put(dots, i, j, np.clip(al * 1.5, 0, 1))
            for k in range(m): t = k / (m - 1); g = d * np.cos(a + bend * t)[:, None] + b * np.sin(a + bend * t)[:, None]; put(ink, i, j, al * (1 - .8 * t)); i = i + (g * s.Tv[q]).sum(1) / s.lv[q] ** 2 * L / m; j = j + (g * s.Tu[q]).sum(1) / s.lu[q] ** 2 * L / m
            return n
        n1 = strokes(dens * area * .70 * (1 - .75 * s.f.trunk * (s.f.z < -.02)), h['len'] * .00036, .10, .24); n2 = strokes(fine * area, 0 * h['len'] + .0032, .085, .30); ink, dots = GF(ink, .34)[s.m] * 1.35, GF(dots, .45)[s.m] * 1.5; k = np.clip(ink + dots * .42, 0, .42)[:, None]; s.ink = k; s.R += .05 * (1 - np.exp(-dens / 20)); s.H += .035 * np.clip(dots, 0, 1); s.red += .10 * GF(s.flat(np.clip(dots, 0, 1)), 1.4)[s.m] * (s.fore + s.shin); print('fine hairs painted', n1, '+', n2)

    # ----- all of it together -----
    def paint(s, out, form=None):
        import skin; L = skin.person(s.slug); f, P, O = s.f, s.P, s.O; y, ax = f.y, f.ax; arm = f.arm; edge = s.noise(P, .030, 71) * .0035 + s.noise(P, .006, 72) * .0009; hip, waist = O[7, 1], O[0, 1]; hi, lo = s.o['linen']; top = waist + hi - .012 * S(-.02, .10, f.z) + edge; low = hip + lo + .070 * S(.03, .17, ax) + edge; s.linen = S(-.0006, .0006, y - low) * S(-.0006, .0006, top - y) * (arm < .5)
        s.built = __import__('anatomy') if form is not None else None; s.nail = np.zeros(s.n); s.zones(); s.mottle(); s.nipples(); s.navel(); s.folds(); s.veins(); s.feet(); s.marks(); s.hairs()
        base = np.log(lin(np.asarray(L.tone, float))) + [-.035, -.045, -.05]; s.cr = s.cr.clip(0, 1); col = base + s.parts() + s.brown[:, None] * np.array(s.o.get('brown', BROWN)) + s.red[:, None] * RED + s.dry[:, None] * DRY * (.35 + .5 * s.noise(P, .004, 51))[:, None].clip(0, 1) * .55 + s.c + s.cr[:, None] * [-.13, -.21, -.21]
        # points of brown, pale points between them, as many as there are picture elements to hold them: what makes skin skin at arm's length
        q = GF(np.random.default_rng(s.o['seed'] + 41).normal(size=(s.W, s.W)), .62)[s.m]; q /= q.std(); col += ((np.clip(q - 1.15, 0, 1.6) * .115 - np.clip(-q - 1.5, 0, 1.3) * .050 + q * .010) * (1 - s.nail) * s.o['mottle'])[:, None] * [-.62, -1., -1.12]
        pore = rib(s.noise(s.Pn, .0015, 52), 2.2) * .6 + .4 * s.noise(s.Pn, .0011, 53); col += (pore * .075 * (1 - s.nail))[:, None] * [-.7, -1, -1.05]; dust = getattr(s, 'dust', np.zeros(s.n))[:, None]; col = np.log(np.exp(col) * (1 - .62 * dust) + .62 * dust * np.array([.150, .108, .072])); col = np.log(np.exp(col) * (1 - s.ink) + s.ink * np.array([.030, .0185, .0120]))
        # shine: oil on chest, shoulders and back, dry on elbows, knees, shins, heels
        o_dull = s.o.get('dull', 0.); ro = .485 + o_dull + s.R - .050 * f.trunk * S(1.22, 1.34, y) - .035 * s.am * S(1.26, 1.36, y) + .13 * s.dry.clip(0, 1.2) + .05 * s.cr + .10 * dust[:, 0]; ro = ro * (1 - s.nail) + (.27 + .05 * s.noise(P, .002, 54)) * s.nail
        col, ro = s.seam(col, ro, out); col = s.o['over'](s, col) if s.o.get('over') else col; hide = np.log(lin(np.array(s.o['wrap']) / 255.)) + (s.noise(P, .022, 73) * .06 + s.noise(P, .0035, 74) * .05 + .05 * np.sin(y * 3600) * np.sin((ax + f.z) * 3600))[:, None]; on = s.linen[:, None]; col = col * (1 - on) + hide * on; ro = ro * (1 - on[:, 0]) + .8 * on[:, 0]; s.H *= 1 - s.linen
        # the slopes: how the height changes along the picture and down it, over the true length of a picture element there
        Hm = grow(s.flat(s.H), s.m); da, db = np.gradient(GF(Hm, .30)); su, sv = -db[s.m] / (s.lu * 1000), da[s.m] / (s.lv * 1000)
        if form is not None: a = np.load(form) if isinstance(form, str) else form; a = a if a.shape[0] == s.W else np.repeat(np.repeat(a, 2, 0), 2, 1); a = s.gentle(a); su, sv = su + a[:, 0] * (1 - s.linen), sv + a[:, 1] * (1 - s.linen)
        nz = 1 / np.sqrt(1 + su * su + sv * sv); bend = np.stack([su * nz * .5 + .502, sv * nz * .5 + .502, ro.clip(.12, .95)], 1); save = lambda a, m0, nm: Image.fromarray((np.clip(grow(s.flat(a), m0), 0, 1) * 255 + .5).astype('u1')).save(out + '/' + nm)
        save(srgb(np.exp(col)), s.m, 'body.png'); save(bend, s.m, 'body-n.png'); print('body painted', s.W, 'square,', s.m.mean().round(2), 'used; mean skin', (srgb(np.exp(col[s.linen < .5]).mean(0)) * 255).round(), 'steepest', np.percentile(np.hypot(su, sv), [50, 90, 99, 99.9]).round(3), 'roughness', np.percentile(ro[s.linen < .5], [2, 50, 98]).round(2))
        a = s.flat(np.c_[s.hf['dens'] * (1 - s.linen), s.hf['len'], s.hf['dir'], s.hf['thick'], s.hf['curl']])[::2, ::2]; np.savez_compressed(out + '/hairmap.npz', dens=a[..., 0].astype('f2'), len=a[..., 1].astype('f2'), dir=a[..., 2:5].astype('f2'), thick=a[..., 5].astype('f2'), curl=a[..., 6].astype('f2'))

    def gentle(s, a, k=5.):
        """the slopes handed over with the body, soft on the trunk: there nothing but the collar bones, the nipples and the navel has an edge narrower than a finger"""
        m = s.m.astype(float); n = GF(m, k) + 1e-6; f, P, o = s.f, s.P, s.o; v = a[s.m].astype(float); w = np.stack([(GF(a[..., c] * m, k) / n)[s.m] for c in (0, 1)], 1); y, ax = f.y, f.ax; t = f.trunk * (f.z < -.02) + .6 * f.trunk * (f.z >= -.02); q = np.c_[ax, y, 0 * y]
        keep = np.maximum(w3(q, (o['nipple'][0], o['nipple'][1], 0), (.020, .020, 1)) * 2, w3(q, (0, o['navel'], 0), (.022, .024, 1)) * 2).clip(0, 1) * (f.z > 0); t = (t * (1 - keep) * (1 - S(1.38, 1.41, y) * (f.z > -.05)))[:, None]; v = v * (1 - t) + w * t; b = (f.trunk * S(.0, -.03, f.z))[:, None]; g = np.hypot(*v.T)[:, None] + 1e-9; return v * (1 - b + b * np.minimum(g, .075 * np.tanh(g / .075)) / g)

    def seam(s, col, ro, out):
        """matched to the head's two pictures all the way round the neck, fading out over seven centimetres, so no line shows"""
        P0, UV, nh, P, W = s.P0, s.UV, s.nh, s.P, s.W; pic = lambda n: np.asarray(Image.open(out + '/' + n).convert('RGB')) / 255.; hd = pic('skin.png'); f, inv = weld(P0, 2e-5); own = np.zeros((len(f), 2), int) - 1; own[inv[np.arange(nh)], 0] = np.arange(nh); own[inv[np.arange(nh, len(P0))], 1] = np.arange(nh, len(P0)); q = own[(own >= 0).all(1)]
        at = lambda im, uv: np.stack([map_coordinates(im[..., c], [(1 - uv[:, 1]) * im.shape[0] - .5, uv[:, 0] * im.shape[1] - .5], order=1, mode='nearest') for c in range(im.shape[2])], 1); hw = hd.shape[0]; I = s.z['I']; I = I[(I < nh).all(1)]; I = I[(s.z['part'][:nh][I] == 0).all(1)]; on = raster(UV[:nh], I, hw, hw, np.ones((nh, 1)))[1].astype(float); near = GF(on, 6) + 1e-4; soft = lambda a: np.stack([GF(a[..., c] * on, 6) / near for c in range(3)], 2)          # softened among the skin's own picture elements only: the gums lie right beside the neck in that picture, and their pink ran into the body (Halen had a pink ring at the root of his neck, 29 Dec 2026)
        want = np.log(lin(at(soft(hd), UV[q[:, 0]])).clip(1e-4)); rough = at(soft(pic('skin-n.png')), UV[q[:, 0]])[:, 2]; at3 = P0[q[:, 1]]
        d, j = cKDTree(at3).query(P, k=6); e = 1 / (d + .001) ** 2; e /= e.sum(1, keepdims=True); fall = (1 - S(.0, .070, d[:, 0])) * (s.f.arm < .4); own_px = s.tree.query(at3, k=24)[1]; step = []
        for _ in range(4): D = want - col[own_px].mean(1); step.append(float(np.abs(D).mean().round(4))); col = col + (D[j] * e[..., None]).sum(1) * fall[:, None]
        D = rough - ro[own_px].mean(1); ro = ro + (D[j] * e).sum(1) * fall; print('seam points', len(q), 'colour step, round by round', step, 'roughness step', float(np.abs(D).mean().round(3))); return col, ro


def main(me, slug, out, form=None): Body(me, slug).paint(out, form)


def pictures(pics, to, q=(90, 90)):
    """body.png and body-n.png as the game takes them: <to>-body.jpg and -bodybend.jpg at 1024 for phones, the same with -2k at 2048"""
    n = {}
    for nm, src, k in (('body', 'body.png', q[0]), ('bodybend', 'body-n.png', q[1])):
        im = Image.open(pics + '/' + src).convert('RGB'); im.save(f'{to}-{nm}-2k.jpg', quality=k - 2, subsampling=0, optimize=True); im.resize((1024, 1024), Image.BOX).save(f'{to}-{nm}.jpg', quality=k, subsampling=0, optimize=True); n[nm] = [os.path.getsize(f'{to}-{nm}{e}.jpg') // 1024 for e in ('', '-2k')]
    print('body pictures, KB', n); return n


if __name__ == '__main__':
    if sys.argv[1] == 'grain': write_grain(sys.argv[2])
    else: main(*sys.argv[1:5])
