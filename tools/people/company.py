"""What the six of the ship's company share when their skin is finished: lips that are not one recipe, and the creases each man has for himself. Called last in marks() of cast/fray-tomas, battista, ines, arkaitz,
samuel and diego. (Jessie's readers, 26 Dec: every man had the same flat mauve lips with a drawn border, and the same forehead lines and crow's feet, like a stamp.)

lips(): the vermilion of a man who lives outdoors is hardly redder than the skin round it, browner, darker toward the line where the lips meet and gone at its outer border, which is broken by skin and by single hairs;
wet only in the last millimetre before that line. creases(): forehead lines and squint lines by hand: where, how long, how deep, where they break off. No colour of their own to speak of: a crease is dark because it is deep"""
import numpy as np


def lips(M, K, skin, to_skin=.35, red=0., dark=.0, ragged=1., wet=1., hairs=None, corner=.5, seed=7):
    """skin: the cast file's SKIN (its tone and lips). to_skin: how far the lips go toward it; red: less (-) or more (+) blood; ragged: how far the border is broken, millimetres; hairs: (colour, how many) of the
    beard that lie over the upper border; corner: how much of the dark drop at the corners is taken away"""
    a = M.a; S = K.S; P, x, y, lip, ed, sk = a['P'], a['x'], a['y'], a['lip'].astype(float), a['edge'], a['sk']; t = np.array(skin['tone'], float) / 255.; t = np.log(((t + .055) / 1.055) ** 2.4) - [.10, .13, .13]; c0, c1 = a['corners']; up = a['upper'].astype(float); near = np.abs(ed) < 9
    n = K.noise3(P, .0019, 300 + seed) * .6 + K.noise3(P, .0008, 301 + seed) * .5; e = np.where(near, ed * 1000, 0) - ragged * (.55 + .9 * n); inner = lip * S(-.2, 1.5, e); line = np.abs(y - a['line'](x.clip(c0, c1))) * 1000; own = np.log(np.array(skin['lips'][0], float)) * up[:, None] + np.log(np.array(skin['lips'][1], float)) * (1 - up)[:, None]; way = (t - own) * [.90, .74, .64];      # M.c is what is added to the painter's own lip colour, not the colour itself
    low = lip * (1 - up)
    M.c += (lip * to_skin * (1 - .25 * S(2.2, .4, line)))[:, None] * way + (lip * (1 - inner) * .40)[:, None] * way * [1., .92, .88]      # toward the skin, most at the border, which it breaks
    M.c += (lip * red)[:, None] * [.02, -.16, -.13] - (lip * dark)[:, None] * [1., 1., .95]; blot = K.noise3(P * [1, .6, 1], .0042, 302 + seed); M.c += (lip * blot)[:, None] * [-.05, -.10, -.09]
    seam = lip * np.exp(-(line / .75) ** 2) * S(c0 + .001, c0 + .007, x) * S(c1 - .001, c1 - .007, x); M.c += seam[:, None] * [-.16, -.26, -.24]; M.R += wet * (-.20 * lip * np.exp(-((line - .9) / .7) ** 2) * (1 - up)); M.R += .10 * lip * (1 - inner) + .05 * lip      # wet only just inside; the border dull, so it does not shine like a rim
    out = np.minimum(np.abs(x - c0), np.abs(x - c1)) * 1000; k = np.exp(-(out / 2.2) ** 2) * np.exp(-(line / 1.4) ** 2) * sk * (a['z'] > .02); M.c += (k * corner)[:, None] * [.22, .26, .26]                      # the corner is a fold in skin, not a hole
    for sg in (0, 1): low_ = low * S(.3, 2.4, line); M.H -= .010 * low_ * (1 - np.abs(np.sin((x + .0014 * K.noise3(P * [1, .3, 1], .0036, 310 + sg + seed)) * np.pi / (.00125 + .0006 * sg)))) ** 5
    if hairs:
        col, count = hairs; r = np.random.default_rng(320 + seed); q = np.where((lip > .3) & (up > .5) & near & (ed * 1000 < 1.0) & (np.minimum(x - c0, c1 - x) > .003))[0]
        if len(q):
            pts, w = [], []
            for i in r.choice(q, count): L = r.uniform(.0018, .0038); th = -np.pi / 2 + r.normal(0, .32) + x[i] * 9; s = np.linspace(0, 1, 22); pts.append(np.c_[x[i] + np.cos(th) * L * (s - .55), y[i] + np.sin(th) * L * (s - .55)]); w.append(1 - .8 * s ** 2)
            from scipy.spatial import cKDTree
            D, i = cKDTree(np.concatenate(pts)).query(np.c_[x, y], distance_upper_bound=.0004); ok = np.isfinite(D) & (a['z'] > .02) & sk; g = np.exp(-(D[ok] / .000075) ** 2) * np.concatenate(w)[i[ok]]; M.c[ok] = M.c[ok] * (1 - .85 * g[:, None]) + .85 * g[:, None] * (np.log(np.array(col, float)) - own[ok])


def creases(M, K, brow=(), eyes=(), red=.22):
    """brow: (height, from x, to x, how deep, how it hangs) in metres, a line across the forehead; a list of such pieces makes a broken one. eyes: (side, from (x, y), to (x, y), how deep) one squint line on one side"""
    for h, x0, x1, d, sag in brow:
        s = np.linspace(0, 1, 5); q = np.stack([x0 + (x1 - x0) * s, h + sag * (4 * (s - .5) ** 2 - .4) + M.r.normal(0, .0005, 5)], 1); M.line(K.curve(*q), d, M.r.uniform(.85, 1.35), both=False, wob=.0009, red=red, fade=(.30, .34))
    for sg, p, q, d in eyes: p, q = np.array(p, float), np.array(q, float); u = q - p; m = (p + q) / 2 + np.array([-u[1], u[0]]) * M.r.normal(0, .07); M.line(K.curve(p * [sg, 1], m * [sg, 1], q * [sg, 1]), d, M.r.uniform(.6, .85), both=False, wob=.0006, red=red * .5, fade=(.18, .50))
    M.cut(); M.C, M.d, M.w, M.k = [], [], [], []


def brow_hairs(M, K, col, n=60, share=((0, .9), (.5, .7), (.8, .3), (1, .1)), slope=((0, 72), (.15, 58), (.35, 36), (.65, 18), (1, 4)), long=(.0052, .0090), thick=.000085, strong=1., seed=3):
    """single hairs of another colour drawn into the brows one by one (after cast/diego.py two_brows()): a dark brow that greys, or a grey one that still has black in it. share: how many of them along the brow, from the nose out"""
    from scipy.spatial import cKDTree
    a, r = M.a, np.random.default_rng(500 + seed); ax, x, y, b = a['ax'], a['x'], a['y'], a['base'] * (a['z'] > .02); Q, W = [], []
    for sg in (-1, 1):
        q = np.where((b > .25) & (x * sg > 0))[0]
        if len(q) < 50: continue
        e = np.linspace(ax[q].min(), ax[q].max(), 25); k = np.digitize(ax[q], e).clip(1, 24); lo, hi = (np.array([np.percentile(y[q][k == i], p) if (k == i).sum() > 9 else np.nan for i in range(1, 25)]) for p in (6, 94)); c = (e[1:] + e[:-1]) / 2; ok = np.isfinite(lo); lo, hi = np.interp(c, c[ok], lo[ok]), np.interp(c, c[ok], hi[ok]); mid = (lo + hi) / 2
        for _ in range(n):
            t = r.random()
            while r.random() > np.interp(t, *zip(*share)): t = r.random()
            X = c[0] + (c[-1] - c[0]) * t; l, h = np.interp(X, c, lo), np.interp(X, c, hi); v = r.uniform(-1, 1); th = np.arctan2(np.interp(X + .003, c, mid) - np.interp(X - .003, c, mid), .006) + np.radians(np.interp(t, *zip(*slope))) * (1 - .5 * max(v, 0)) + r.normal(0, .20); L = r.uniform(*long); s = np.linspace(0, 1, 60); d = th - s * np.radians(r.uniform(6, 34)); Q.append(np.c_[sg * (X + np.cumsum(np.cos(d)) * L / 60), (l + h) / 2 + v * (h - l) / 2 + np.cumsum(np.sin(d)) * L / 60 - L * .3 * np.sin(th)]); W.append(r.uniform(.5, 1.) * np.clip(1.2 - s ** 2.2, .1, 1) * K.S(0, .06, s + .02))
    q = np.where((y > 1.508) & (y < 1.548) & (ax < .064) & (a['z'] > .02))[0]; D, i = cKDTree(np.concatenate(Q)).query(np.c_[x, y][q], distance_upper_bound=.0004); ok = np.isfinite(D); g = np.exp(-(D[ok] / thick) ** 2) * np.concatenate(W)[i[ok]] * strong; M.c[q[ok]] += g[:, None] * np.array(col, float); M.H[q[ok]] += .03 * g


def neck(P, W, O, r=.024, much=1.):
    """a neck that bends along its whole length. The shared weights let the chest, the neck and the head each take over within a centimetre or two: standing at ease the chest leans forward and the neck comes up again out of it, and
    the skin folded there to a corner before and a notch behind, like a pipe set on the shoulders (Battista, Fray Tomás, Gil, 26 Dec). W is evened out over about r metres, in place; points on one spot get one answer, so
    the join between head and body stays shut. Called last in shape()"""
    from scipy.spatial import cKDTree
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); y, ax = P[:, 1], np.abs(P[:, 0]); lo, hi = O[14][1], O[2][1]
    k = S(lo - .085, lo - .035, y) * (1 - S(hi + .010, hi + .045, y)) * (1 - S(.055, .085, ax)) * much; q = np.flatnonzero(k > .002); near = np.flatnonzero((y > lo - .15) & (y < hi + .10) & (ax < .13)); key, back = np.unique(np.round(P[near] / 2e-5).astype(int), axis=0, return_index=True)[0::1]; one = near[back]
    T = cKDTree(P[one]); area = np.array([len(v) for v in T.query_ball_point(P[one], .006)], float); new = np.empty((len(q), W.shape[1]))
    for i, v in enumerate(T.query_ball_point(P[q], 2.2 * r)): v = np.asarray(v); g = np.exp(-(((P[one[v]] - P[q[i]]) ** 2).sum(1)) / r ** 2) / area[v]; new[i] = (W[one[v]] * g[:, None]).sum(0) / g.sum()      # by area, not by how finely it is cut into triangles
    W[q] += (new - W[q]) * k[q, None]; W[q] /= W[q].sum(1, keepdims=True); return P
