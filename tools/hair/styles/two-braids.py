""""Medium height, strong singer's chest, hair in two braids" (cast.json). Keeper of the Weaver's House, and keepers wear braids: thick dark
hair parted from the brow to the nape, combed over the tops of the ears, plaited tight behind each ear and worn forward over the
collarbones, tied off with her own dyed cord. Along the hairline the short hair has sprung loose; she sings and works in the wind."""
from groom import *


def grow(P, look={}, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; O = P.O * FLIP; A = H.on_scalp(direction(np.array([0.]), np.array([47 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi]), np.array([122 * DEG])))[0]
    o = dict(part=(A, B), mid=True, thick=np.array([[0, .0003], [.012, .0012], [.03, .0040], [.06, .0088], [.10, .0125], [.16, .0140], [.26, .0130], [.6, .0120]]), front=(.10, .85), back=.80, side_back=.40, down=.95, turn=(.05, .16)); g = direction(np.array([117, -117]) * DEG, np.array([113, 113]) * DEG); P.groom = o
    row = []
    for sd in (-1, 1): th = np.r_[np.linspace(45.5, 4, 9), np.linspace(-4, -118, 22)] * DEG; q = np.stack([0 * th + sd * .0105, np.cos(th), np.sin(th)], 1); row.append(unit(q))       # down both sides of the parting, brow to nape
    row = np.concatenate(row); more = spread(130, lambda d: (angles(d)[1] < H.hairline(angles(d)[0]) - 3 * DEG) & (np.abs(d[:, 0]) > .06), 15, hi=2.05); X, side, d0 = pull(P, o, np.concatenate([row, more]), g, 50, .34); Y = ripple(P, X, .0022, .070, 23)
    for i in np.argsort(-d0): w = r.uniform(.85, 1.15) * K; P.lock(Y[i], (.0130 * w, .0180 * w, .0100 * w), r.choice([0, 1, 4], p=[.35, .3, .35]), 22, 4, roll=r.normal(0, .08), layer=2 - d0[i] * 5, side=r.choice([-1, 1]), v=(0, .92))
    top = spread(70, lambda d: (angles(d)[1] < H.hairline(angles(d)[0]) - 2.5 * DEG) & (np.abs(d[:, 0]) > .05), 16, hi=1.9); Z = ripple(P, pull(P, dict(o, thick=o['thick'] * [1, 1.08], skin=.0026), top, g, 50, .34)[0], .0030, .064, 35, jitter=.7)
    for x in Z: w = r.uniform(.8, 1.2) * K; P.lock(x, (.0055 * w, .0085 * w, .0040 * w), r.choice([2, 3]), 22, 3, roll=r.normal(0, .22), layer=7, side=r.choice([-1, 1]), v=(0, .985), far=False)
    scalp(P, dict(o, part=(A, H.on_scalp(direction(np.array([np.pi]), np.array([24 * DEG])))[0])), 120, paths=lambda q: pull(P, dict(o, thick=np.array([[0, .0008], [.03, .0016], [.6, .0040]]), skin=.0007), q, g, 24, .15)[0], tip=True); soft_line(P, o, lambda q: pull(P, dict(o, thick=np.array([[0, .0003], [.02, .0016], [.05, .0052], [.10, .0100], [.6, .0110]]), skin=.0005), q, g, 26, .13)[0])
    G = []; sh = O[3]; under = []
    for k, sd in enumerate((1, -1)):                          # from under the ear, down the neck, over the collarbone and onto the chest
        p0 = H.on_scalp(g[k][None])[0] + unit(g[k] * [1, .1, .4]) * .010 * K; x = spline([p0 + [0, .012, -.002], p0, p0 + [sd * .004, -.045 * K, .014], [sd * .078, sh[1] + .055, .050], [sd * .086, sh[1] - .015, .112], [sd * .082, sh[1] - .110, .158], [sd * (.076 + .006 * k), sh[1] - (.215 + .012 * k), .160]], 60)
        x, n = lay(P, x, .0135, .10); out = unit(n * [1, .2, 1] + np.array([sd * .25, 0, .6])); l0, f0 = P.M.nl, P.far.nl; W = (.0300 * K, .0190 * K); braid(P.M, H, x, W, out, pitch=2.5, rows=96, tie=.020, tuft=.060, seed=6 + k); braid(P.far, H, x, W, out, pitch=2.5, rows=30, tie=.020, tuft=.055, seed=6 + k); P.loose.update({l: k + 1 for l in range(l0, P.M.nl)}); P.farloose = {**getattr(P, 'farloose', {}), **{l: k + 1 for l in range(f0, P.far.nl)}}; G.append(resample(np.concatenate([x, x[-1:] - [0, .05, 0]]), 6)[0]); under += rests(P, x, n, k + 1, .0135, sh[1] + np.array([.050, .022, -.005, -.045, -.090, -.140, -.190]))
    edge_hairs(P, o, 700, long=(.006, .026)); stray(P, Y, 110, out=(.002, .009), wander=.006); at = lambda az, inside=1.5: H.hairline(az * DEG) / DEG - inside
    F = [fall(P, 62, at(62), .120, 3, (.85, .20, .30), ph=.6, lam=.056, amp=.0052, end=1.1, drop=.25, off=.0026, w=(.0022, .0048, .0012), hairs=12, rows=44, far=14, chirp=.3, strips=2), fall(P, -60, at(-60), .100, 4, (.85, .20, .30), ph=3.1, lam=.054, amp=.0050, end=1.1, drop=.25, off=.0026, w=(.0022, .0046, .0012), hairs=12, rows=40, far=14, chirp=.3, strips=2)]
    for az, L, k, p in ((74, .070, 3, 2.), (-73, .080, 4, .6), (40, .050, 3, 4.), (-37, .058, 4, 1.7), (84, .055, 3, 3.3), (-85, .050, 4, 5.)): fall(P, az, at(az, 1.), L, k, (.8, .15, .35), ph=p, lam=.044, amp=.0040, end=1., w=(.0010, .0022, .0007), hairs=7, drop=.25, off=.0022, rows=32, chirp=.3)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still] + G + [resample(x, 6)[0] for x in F]; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0090, .0058, .0042], tip=[.0230, .0135, .0085], grey=0, a=INK, b=CREAM, cord=OCHRE), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 31, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .075, 6, .03], *under], nb=[0, 0, 1, 1, 2, 2, 3, 3, 4, 4])
