""""Lean fighter's build, close-cropped hair, a healed split lip" (cast.json). Black hair shorn close with shears, a finger's breadth on top and less at the sides,
every hair lying the way it grows from the crown; the beard he has not shaved for two days is painted (tools/people/skin.py)."""
from groom import *


def grow(P, look={}, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; A = H.on_scalp(direction(np.array([np.pi * .94]), np.array([22 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .94]), np.array([23.5 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0006], [.004, .0026], [.010, .0044], [.020, .0050], [.6, .0052]]), front=(.10, .9), back=0., side_back=.02, down=.18, leave=(-.2, -.15)); P.groom = o
    def long(q): az, th = angles(q); return K * (.0052 + .0062 * (1 - S(38, 84, th / DEG)))
    # a crop stands up off the scalp like the nap of a cloth: narrow tufts with gaps in them, half upright, leaning the way they grow, and single hairs between
    def grow(n, sd, up, inside):
        d = unit(np.random.default_rng(sd).normal(size=(n * 6, 3))); az, th = angles(d); d = d[(H.hairline(az) / DEG - th / DEG + r.normal(0, .7, len(d)) > inside) & (d[:, 1] > -.9)][:n]; p = H.on_scalp(d); f, nn = comb(H, p, part_side(H, o)(d), o)
        c = np.stack([value_noise(d[:, 0] * 17 + d[:, 2] * 11 + d[:, 1] * 13 + k * 40, 95 + k) for k in range(3)], 1) * .26; L = long(d) * r.uniform(.70, 1.20, len(d)) * np.interp(H.hairline(angles(d)[0]) / DEG - angles(d)[1] / DEG, [0, 6], [.45, 1.]); v = unit(f * .80 + nn * up + c + r.normal(0, .12, (len(d), 3)))
        return [(np.array([a - n_ * .0008, a + b * l * .36, a + b * l * .72 + g * l * .05, a + b * l + g * l * .14]), n_, l) for a, b, l, n_, g in zip(p, v, L, nn, f)]
    for x, n_, l in grow(3300, 91, .62, .8): k = K * r.uniform(.75, 1.25); P.lock(x, (.0036 * k, .0044 * k, .0040 * k), 6, 3, 2, layer=2 + l * 60, side=r.choice([-1, 1]), v=(.02, .97), roll=r.normal(0, .55), bulge=.30, far=r.random() < .55, out=np.broadcast_to(n_, x.shape), smooth=0, mass=.9)
    for x, n_, l in grow(5600, 92, .80, 0.): wire(P.M, x, r.uniform(.000034, .000052), 3, H=H, layer=9, out=np.broadcast_to(n_, (3, 3)))
    edge_hairs(P, o, 520, long=(.002, .005), back=0.)
    P.G = [C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]]; write(P, P.out, {**dict(root=[.0052, .0040, .0034], tip=[.0088, .0060, .0047], grey=.01, white=[.20, .18, .15], a=INK, b=CREAM, cord=RUSH), **look})
