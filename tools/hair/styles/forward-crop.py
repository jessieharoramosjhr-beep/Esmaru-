""""Short beard going grey at the chin" and dark brown hair cropped with shears (Gil, cast.json). A working man's head: cut two fingers high on top by a
friend with a pair of shears, shorter at the sides and nape, thick and coarse, lying the way it grows from the crown, forward over the top and down before
the ears. Sweat and sawdust gather neighbours into small points, so it is never a cap: tufts of every width, single hairs between and over them.
long: its length on top in metres; full: how many hairs; lie: how flat it lies; gather: how far neighbours lean together; stand: how much the front stands up.
beard: a short one with it, kept with the same shears (x, y: its upper line by distance from the middle of the face; soft: how it thins toward that line at
the lip and on the cheek; low: its end on the neck; long: its length in metres; hairs: how many; grey: how much of the chin has gone grey, 0 to 1), every hair
growing out of the skin at its own slant. wave: how far each lock swings from side to side as it lies, 0 straight. The skin under it is painted hair by hair with the same numbers (cast/gil.py). hair=False: the beard alone."""
from groom import *
GREY_AT = [(0., 1.412, .0165, .0150, 1.), (.0235, 1.4275, .0065, .0085, .42), (.0520, 1.448, .0120, .0140, .10)]      # where a beard greys first: the chin, beside it under the corners of the mouth, a few before the ears


def thick(q, b):
    """how close the beard stands at a point of the face (0..1), by the same numbers its roots are painted with (cast/<name>.py)"""
    x, y, z = q.T; ax = np.abs(x); s = np.interp(ax, [.020, .042], b['soft']); d = 1 - S(-s * .85, s * .25, y - np.interp(ax, b['x'], b['y'])); d = d * S(b['low'], b['low'] + .015, y) * S(-.035, -.012, z) * (1 - S(.0700, .0745, ax)); lip = (ax / .0285) ** 2 + ((y - 1.4395) / .0108) ** 2
    return d * np.where(z > .03, S(1.00, 1.26, lip), 1) * (1 - .55 * np.exp(-(((ax - .0180) / .0045) ** 2 + ((y - 1.4285) / .0040) ** 2))) * (1 - .40 * np.exp(-((ax / .0024) ** 2)) * S(1.4495, 1.452, y))


def greyness(a, r):
    """the chance that a hair rooted at a (on the head every face is made on) is grey: patches, thickest in the middle of the chin, never a clean edge"""
    x, y, z = a; k = sum(w * np.exp(-((abs(x) - u) / p) ** 2 - ((y - v) / q) ** 2) for u, v, p, q, w in GREY_AT); return k + .035


def hair_of(M, H, x, half, rows, out, grey, layer=8):
    """one single hair. A grey one is drawn in the style's third colour (look: cord), because on a dark head the grey hairs of a beard are its own"""
    x, t, L = resample(x, rows, 0.); T = unit(np.gradient(x, axis=0)); N = np.broadcast_to(out, x.shape); N = unit(N - T * dot(N, T)); W = half * (1 - .72 * t ** 2.2); M.add(np.repeat(x[:, None], 2, 1), np.repeat(T[:, None], 2, 1), np.repeat(N[:, None], 2, 1), np.broadcast_to(np.array([0., 1.]), (rows, 2)), np.repeat(t[:, None], 2, 1), t[:, None], grid(rows, 2), wid=W[:, None], kind=CORD if grey else HAIR, layer=layer)


def short_beard(P, b, seed=71):
    """a beard a finger's breadth long: close to the skin small tufts of separate hairs, over and between them single coarse hairs, each leaving the skin at its own
    slant and bending back to it. Down the cheeks, forward off the jaw, outward from under the nose and into the beard at the corners. The jaw carries what grows on it"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); X, N, I, J, A = (P.face[k] for k in ('P', 'N', 'I', 'jaw', 'at')); g = thick(A, b); t = X[I]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; tree = cKDTree(X[g > .001]); near = np.where(g > .001)[0]; P.jaw = J[np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; chin = P.jaw; P.farloose = getattr(P, 'farloose', {})
    def roots(m, least=0., even=False):
        nose = (A[I][..., 1].mean(1) > 1.4475) & (np.abs(A[I][..., 0].mean(1)) < .034) & (A[I][..., 2].mean(1) > .03); front = np.exp(-(A[I][..., 0].mean(1) / .030) ** 2) * (A[I][..., 2].mean(1) > .02); p = area * (g * (g > least))[I].mean(1) * (1 + 1.2 * nose + .55 * front); i = r.choice(len(I), m * (8 if even else 1), p=p / p.sum()); w = r.dirichlet([1, 1, 1], len(i)); q, at, n, j = ((w[:, :, None] * v[I[i]]).sum(1) for v in (X, A, N, J)); d = thick(at, b); ok = np.where((r.random(len(i)) < np.clip(d / np.maximum(g[I[i]].mean(1), 1e-3), 0, 1)) & (d > least))[0]
        if even:                                                    # spread out, so no two tufts share a place
            out = [ok[0]]; far = np.linalg.norm(q[ok] - q[ok[0]], axis=1)
            for _ in range(min(m, len(ok)) - 1): k = int(np.argmax(far)); out.append(ok[k]); far = np.minimum(far, np.linalg.norm(q[ok] - q[ok[k]], axis=1) * (.6 + .4 * d[ok]))
            ok = np.array(out)
        return zip(q[ok], at[ok], unit(n[ok]), j[ok], d[ok])
    def way(q, a, nn, d, m=5, big=1., wild=.20, off=.0005):
        x, y, z = a; sg = np.sign(x) or 1.; lip = y > 1.4475 and abs(x) < .034 and z > .03; chinny = np.exp(-(abs(x) / .026) ** 2) * (y < 1.436); low = 1 - S(1.392, 1.408, y); burn = S(1.456, 1.472, y) * (abs(x) > .05)
        v = np.array([sg * .95, -.70, .10]) if lip else np.array([sg * .10 - x * 2.5, -1., .20 + .55 * chinny + .35 * low - .30 * burn]); L = K * b['long'] * (.84 if lip else np.interp(y, [1.385, 1.40, 1.425, 1.455, 1.50], [.55, .95, 1. + .40 * chinny, .74, .52])) * r.uniform(.60, 1.20) * big * (.55 + .45 * d); v = unit(v); v = unit(v - nn * (v @ nn) * .85 + nn * r.uniform(.20, .60) * (.75 if lip else 1 - .45 * burn) + r.normal(0, wild, 3)); side = np.cross(v, nn) * r.normal(0, .38); c = [q - nn * .0004]
        for i in range(1, m): s = i / (m - 1); w = unit(v - nn * .55 * s + side * s); e = c[-1] + w * L / (m - 1); k = near[tree.query(e)[1]]; c.append(e + N[k] * max(0, off + .0004 * s - (e - X[k]) @ N[k]))
        return np.array(c)
    def carry(l0, f0, j): k = (1, float(np.clip((j @ chin) / (chin @ chin), 0, 1.1))); P.loose.update({l: k for l in range(l0, P.M.nl)}); P.farloose.update({l: k for l in range(f0, P.far.nl)})
    n = b.get('hairs', 3000); gr = b.get('grey', 0.)
    # near, every hair of it is a hair: a strip of hairs packed side by side ran together into one dark leaf (seen in the game, 25 Dec). Tufts are for further off, the grey ones too, or the chin would turn dark again
    for q, a, nn, j, d in roots(int(n * .22), .16, True):
        c = way(q, a, nn, d, 5, .92, .16, .0007); k = K * r.uniform(.75, 1.25); l0, f0 = P.M.nl, P.far.nl; w = (.0012 * k, .0032 * k, .0030 * k); P.lock(c, w, 6, near=False, kind=CORD if r.random() < gr * greyness(a, r) * .7 else HAIR, rows=4, across=2, layer=3, side=r.choice([-1, 1]), v=(.03, .97), roll=r.normal(0, .5), out=np.broadcast_to(nn, c.shape), smooth=0, mass=.88); carry(l0, f0, j)
    for q, a, nn, j, d in roots(n): c = way(q, a, nn, d, 5, 1.08); l0, f0 = P.M.nl, P.far.nl; white = r.random() < gr * greyness(a, r); hair_of(P.M, H, c, r.uniform(.000058, .000096) * (1.02 if white else 1), 3, nn, white); carry(l0, f0, j)


def grow(P, look={}, long=.023, full=1., lie=.62, gather=.34, stand=.70, beard=None, hair=True, grey=.003, wave=0., **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; A = H.on_scalp(direction(np.array([np.pi * .92]), np.array([25 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .92]), np.array([27 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0006], [.010, .0024], [.03, .0038], [.6, .0044]]), front=(.10, .9), back=0., side_back=.06, down=.22, leave=(-.2, -.15)); P.groom = o
    # the head without ears (drape.py) loses a few millimetres of the back of the skull, and hair this short would sink into it: the true skull there
    t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear)
    tips = {}
    def wavy(q, g, e, n_, l, t): ph = value_noise((q / K @ np.array([31., 23., 27.]))[None] + 60, 11)[0] * 3.2 + t * l / K / .024 * TAU; return (e * np.sin(ph) + n_ * (.55 + .55 * np.cos(ph))) * wave * .0042 * K * S(0, .35, t)      # neighbours swing together: a slow S from side to side and up off the head

    def tufts(n, sd, inside, least, up, stray, big, meet, even=True, stand=stand):
        """the way of n locks or hairs from the skin: the way hair grows there, a cowlick here and there, rising and coming down again, neighbours leaning together"""
        u = np.random.default_rng(sd); d = spread(int(n * 1.06), lambda v: angles(v)[1] < H.hairline(angles(v)[0]) - inside * DEG, sd, k=4, hi=1.9) if even else unit(u.normal(size=(n * 8, 3))); az, th = angles(d); a = np.abs(az) / DEG; inn = (H.hairline(az) - th) / DEG
        keep = S(inside - .6, inside + 5, inn + u.normal(0, 1.2, len(d))) * (d[:, 1] > -.9) * ~(np.hypot((a - 101) / 11.5, (th / DEG - 97) / 15.5) < 1); i = np.where(u.random(len(d)) < keep)[0]; i = i if even else i[:n]; d, inn, az, th, a = d[i], inn[i], az[i], th[i], a[i]
        p = H.on_scalp(d); f, nn = comb(H, p, part_side(H, o)(d), o); b = np.cross(nn, f); z = d @ np.array([13., 11., 8.]); w = value_noise(z + 40, 7) * .42 + value_noise(z * 2.3 + 90, 8) * .22 + u.normal(0, stray, len(d)); f = f * np.cos(w)[:, None] + b * np.sin(w)[:, None]; b = np.cross(nn, f)
        front = S(24, 8, inn) * S(62, 34, a); L = K * long * big * np.interp(th / DEG, [0, 40, 70, 95, 112, 140], [1., 1., .74, .50, .42, .24]) * (1 - .45 * S(118, 140, a) * S(12, 1, inn)) * np.interp(inn, [0, 4, 13], [least, .74, 1.]) * u.uniform(.62, 1.16, len(d)); t = np.linspace(0, 1, 9)[:, None]; X = []
        for q, n_, g, e, l, fr in zip(p, nn, f, b, L, front):
            s = u.uniform(.5, 1.3) * up * (1 + stand * fr); x = q - n_ * .0007 + g * l * t ** 1.12 * (1 - .22 * stand * fr * t) + n_ * l * s * (t - (.74 - .34 * stand * fr) * t ** 2) + e * l * (u.normal(0, .15) * t ** 2 + .035 * np.sin(u.uniform(0, TAU) + t * u.uniform(2., 6.)) * t) + (wavy(q, g, e, n_, l, t) if wave else 0) - UP * l * .10 * t ** 2; X.append(x)
        X = np.array(X); E = X[:, -1]
        if meet:                                                    # a point for every handful of neighbours; the finer hair goes to the points of the coarser
            if 'at' not in tips: c = E[u.permutation(len(E))[:max(len(E) // 4, 3)]]; tips['at'] = c
            j = cKDTree(tips['at']).query(E)[1]; v = tips['at'][j] - E; m = np.linalg.norm(v, axis=1)[:, None]; v = v * np.minimum(1, .0075 * K / np.maximum(m, 1e-6)) * (m < .020 * K); X = X + v[:, None] * (t[None] ** 1.6) * (meet * u.uniform(.3, 1.3, len(E)))[:, None, None]
        v = X - C; h = np.linalg.norm(v, axis=2); v = v / h[..., None]; low = H.rad(v.reshape(-1, 3)).reshape(h.shape) + (.0004 + .0018 * lie * u.random(len(X)))[:, None] * K * S(0, .25, t[:, 0])[None]; return zip(C + v * np.maximum(h, low)[..., None], nn, L)
    if hair:
        ou = lambda n_, x: np.broadcast_to(n_, x.shape)
        # short hair is seen as hairs: broad locks two fingers long read as feathers (seen in the game, 25 Dec), so the locks are narrow, lit as one head of hair, and lie under single hairs that make up what is seen
        for x, n_, l in tufts(int(1300 * full), 61, 2.4, .66, .16 * (1.6 - lie), .14, 1.02, gather * .5, stand=.12): k = K * r.uniform(.8, 1.3); P.lock(x, (.0030 * k, .0042 * k, .0009 * k), 2, 4, 2, layer=1 + l * 40, side=r.choice([-1, 1]), v=(.02, .985), roll=r.normal(0, .10), bulge=.12, far=True, out=ou(n_, x), smooth=0, mass=.95)      # close to the skin, so no scalp shines through where hair is thick
        for x, n_, l in tufts(int(4150 * full), 63, .1, .46, .46 * (1.6 - lie), .26, 1.08, gather * .9, False): hair_of(P.M, H, x, r.uniform(.000056, .000105), 3, n_, r.random() < grey, 9)
        edge_hairs(P, o, 560, long=(.003, .010), back=0.)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + ([still + [0, .001, 0]] if beard else [])
    if beard: short_beard(P, beard)
    P.M.calm = .25
    print('points', P.M.k); write(P, P.out, {**dict(root=[.0125, .0076, .0052], tip=[.0185, .0110, .0072], grey=.01, white=[.20, .18, .15], a=INK, b=CREAM, cord=[.290, .262, .225]), **look})
