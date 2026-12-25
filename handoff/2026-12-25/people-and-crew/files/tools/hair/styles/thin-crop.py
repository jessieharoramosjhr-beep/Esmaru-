"""Very old hair kept short: "cropped white hair" (Lina Fen, cast.json). Cut round with a blade two fingers high and gone fine and sparse with the years: soft
short hairs that lie close, each its own way from the crown, forward over the brow and down before the ears, so the light goes through them and the scalp
shows a little between, most at the crown and the temples. No lock is ever wider than a grass blade, because hair this thin does not hold together.
long: its length on top in metres; full: how many hairs are left (1 as she wears it, 1.5 for a grey head that is still thick); lie: how flat it lies;
wave: how far each hair bends on its way; clear: how much light goes from hair to hair (white hair is not dark inside)"""
from groom import *


def grow(P, look={}, long=.027, full=1., lie=.75, wave=.0022, clear=.45, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; A = H.on_scalp(direction(np.array([np.pi * .92]), np.array([24 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .92]), np.array([26 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0006], [.010, .0022], [.03, .0032], [.6, .0036]]), front=(.10, .9), back=0., side_back=.10, down=.22, leave=(-.2, -.15)); P.groom = o
    # the head without ears (drape.py) loses a few millimetres of the back of the skull, and hair this short would sink into it: the true skull there
    t0, a0 = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); ear = S(60, 72, a0) * S(146, 130, a0) * S(56, 70, t0)[:, None]; H.bare = np.maximum(H.bare, H.full * (1 - ear) + H.bare * ear)

    def hairs(n, sd, inside, least, up, stray, even=False):
        """the way of n hairs: where they stand (fewer at the crown, the temples and along the line), how each leaves the skin, bends and lies down"""
        u = np.random.default_rng(sd); d = spread(int(n * 1.42), lambda v: angles(v)[1] < H.hairline(angles(v)[0]) - inside * DEG, sd, k=4, hi=1.9) if even else unit(u.normal(size=(n * 8, 3))); az, th = angles(d); a = np.abs(az) / DEG; inn = (H.hairline(az) - th) / DEG
        crown = np.exp(-(np.arccos(np.clip(d @ unit(A - C), -1, 1)) / DEG / 17) ** 2); temple = np.exp(-((a - 42) / 15) ** 2) * S(16, 2, inn); patch = value_noise(d[:, 0] * 9 + d[:, 2] * 7 + d[:, 1] * 5 + 60, 17) * .16
        keep = (1 - .34 * crown - .45 * temple + patch) * S(inside, inside + 9, inn + u.normal(0, 1.1, len(d))) * (d[:, 1] > -.9) * ~(np.hypot((a - 101) / 12, (th / DEG - 97) / 16) < 1); i = np.where(u.random(len(d)) < keep)[0]; i = i if even else i[:n]; d, inn, th = d[i], inn[i], th[i]
        p = H.on_scalp(d); f, nn = comb(H, p, part_side(H, o)(d), o); b = np.cross(nn, f); w = value_noise(d[:, 0] * 13 + d[:, 2] * 8 + d[:, 1] * 11 + 40, sd) * .32 + u.normal(0, stray, len(d)); f = f * np.cos(w)[:, None] + b * np.sin(w)[:, None]; b = np.cross(nn, f)
        L = K * long * np.interp(th / DEG, [0, 45, 80, 110, 140], [1., 1., .86, .62, .42]) * np.interp(inn, [0, 5, 14], [least, .72, 1.]) * u.uniform(.55, 1.15, len(d)); t = np.linspace(0, 1, 7)[:, None]; X = []
        for q, n_, g, e, l in zip(p, nn, f, b, L):
            s = u.uniform(.55, 1.35) * up; ph = u.uniform(0, TAU); x = q - n_ * .0006 + g * l * (t ** 1.15) + n_ * l * s * (t - .72 * t ** 2) + e * wave * K * np.sin(ph + t * u.uniform(2., 5.)) * t + e * l * u.normal(0, .16) * t ** 2 - UP * l * .10 * t ** 2
            v = x - C; h = np.linalg.norm(v, axis=1); v = v / h[:, None]; X.append((C + v * np.maximum(h, H.rad(v) + (.0004 + .0016 * lie * u.random()) * K * S(0, .25, t[:, 0]))[:, None], n_, l))
        return X
    out = lambda n_, x: np.broadcast_to(n_, x.shape)
    # every strip carries a few separate hairs with air between them (atlas.py, strip 6): hairs packed side by side would read as leaves this short
    for x, n_, l in hairs(int(2500 * full), 91, 1.0, .55, .42 * (1.6 - lie), .22, True): k = K * r.uniform(.7, 1.3); P.lock(x, (.0044 * k, .0058 * k, .0046 * k), 6, 5, 2, layer=2 + l * 60, side=r.choice([-1, 1]), v=(.02, .985), roll=r.normal(0, .40), bulge=.22, far=r.random() < .75, out=out(n_, x), smooth=0, mass=.55)
    for x, n_, l in hairs(int(2900 * full), 92, .6, .55, .62 * (1.6 - lie), .42): wire(P.M, x, r.uniform(.000032, .000050), 5, H=H, layer=9, out=np.broadcast_to(n_, (5, 3)))
    edge_hairs(P, o, 420, long=(.004, .011), back=0.)
    P.G = [C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; write(P, P.out, {**dict(root=[.170, .150, .122], tip=[.330, .300, .248], grey=.50, white=[.540, .500, .430], a=INK, b=CREAM, cord=RUSH), **look})
