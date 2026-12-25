""""Big, soft-spoken, heavy shoulders, beard, the mended coat always on" (cast.json), and Jessie's sheet of the fifteen (docs/concepts/keilan): dark
brown hair drawn straight back off the brow and tied in a small knot high at the back, full dark beard. He carries and herds, and walkers tie theirs back
for the paths. It was tied this morning with a hide thong and has been under a load since, so it has slackened over the ears and some of it is out."""
from groom import *


def grow(P, look={}, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; g = direction(np.array([180 * DEG]), np.array([46 * DEG]))[0]; A = H.on_scalp(direction(np.array([0.]), np.array([44 * DEG])))[0]; B = H.on_scalp(g[None])[0]
    o = dict(part=(A, B), to=g, thick=np.array([[0, .0009], [.02, .0050], [.05, .0085], [.09, .0105], [.6, .0115]]), turn=(-.02, -.01)); P.groom = o; n0 = unit(g + UP * .10); at = B + n0 * .0185 * K; inside = lambda k: (lambda d: (angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG) & (d @ g < .985))
    def tied(X): return [tie_in(x, at + unit(np.cross(n0, unit(np.cross(x[-1] - at, n0)))) * 0 + (unit((x[-1] - at) - n0 * ((x[-1] - at) @ n0)) * r.uniform(.3, .9) * .0085 * K), n0, 8) for x in X]
    rim = np.linspace(-180, 180, 96) * DEG; rim = direction(rim, H.hairline(rim) - r.uniform(3.6, 7.6, 96) * DEG); X, side, d0 = pull(P, o, np.concatenate([rim, spread(104, inside(4.), 81, hi=2.0)]), (g, g))
    Y = tied(ripple(P, X, .0022, .070, 82, jitter=.5))
    for i in np.argsort(-d0): w = r.uniform(.85, 1.15) * K; P.lock(Y[i], (.0135 * w, .0170 * w, .0062 * w), r.choice([0, 1, 4], p=[.40, .30, .30]), 15, 4, roll=r.normal(0, .10), layer=2 - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .90))
    Z = tied(ripple(P, pull(P, dict(o, thick=o['thick'] * [1, 1.14], skin=.0026), spread(84, inside(2.6), 83, hi=2.0), (g, g))[0], .0030, .060, 84, jitter=.9))
    for x in Z: w = r.uniform(.8, 1.2) * K; P.lock(x, (.0050 * w, .0075 * w, .0032 * w), r.choice([2, 3]), 18, 3, roll=r.normal(0, .25), layer=7, side=r.choice([-1, 1]), v=(0, .985), far=False)
    flat = dict(o, thick=np.array([[0, .0006], [.03, .0016], [.6, .0040]]), skin=.0006); scalp(P, o, 120, paths=lambda q: pull(P, flat, q, (g, g), 24, .15)[0]); soft_line(P, o, lambda q: pull(P, dict(o, thick=o['thick'] * [1, .8], skin=.0006), q, (g, g), 24, .11)[0], n=250, span=125, inside=(-.9, 3.0))
    knot(P, at, n0, .0185 * K, .040 * K, n=30, ends=12); hairs(P, X, 120, rows=11); edge_hairs(P, o, 340, long=(.006, .022), back=.6); stray(P, Y, 70, out=(.001, .007), wander=.007)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still, still + [0, .001, 0]]; opt.get('beard', True) and beard(P); inn = lambda az, k=2.: H.hairline(az * DEG) / DEG - k
    F = [fall(P, az, inn(az), L, k, (d, u, .30), ph=p, lam=.070, amp=.0046, end=.9, w=(w_, w_ * 2., w_ * .5), hairs=8, drop=dr, off=.0024, rows=20, far=8, strips=n) for az, L, k, d, u, p, w_, dr, n in ((57, .105, 2, .8, .1, .3, .0024, .26, 2), (-63, .080, 3, .8, .0, 2.6, .0020, .27, 2))]
    for az, th in ((150, 128), (-162, 131), (172, 134), (-140, 124), (126, 116)): fall(P, az, th, r.uniform(.035, .065), None, (.5, -.3, -.6), ph=r.uniform(0, 6), lam=.042, amp=.004, w=(.002, .0045, .0012), hairs=6, rows=12)
    P.G += [resample(F[0], 6)[0], resample(F[1], 6)[0]]; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0095, .0062, .0046], tip=[.0225, .0138, .0090], grey=.02, white=[.26, .22, .17], a=INK, b=CREAM, cord=TWINE), **look}, hold=1.6, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 12, .04]], nb=[0, 0, 1, 1, 2, 2, 3, 3])
