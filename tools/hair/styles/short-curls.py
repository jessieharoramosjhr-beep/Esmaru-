""""Wiry, short hair, sea-roughened skin... always looking at the water" (cast.json); on Jessie's sheet of the fifteen (docs/concepts/keilan) it is a thick
cap of short dark curls that falls over the brow. Cut with a stone blade to the tops of her ears; near-black, rusted at the ends by sun and salt, and never dry
long enough to lie down."""
from groom import *


def grow(P, look={}, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; A = H.on_scalp(direction(np.array([np.pi * .90]), np.array([20 * DEG])))[0]; B = H.on_scalp(direction(np.array([np.pi * .90]), np.array([22 * DEG])))[0]
    o = dict(part=(A, B), thick=np.array([[0, .0008], [.02, .0040], [.05, .0060], [.6, .0070]]), front=(.10, .9), back=0., side_back=.10, down=.45, leave=(-.075, -.02)); P.groom = o; inside = lambda k: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - k * DEG)
    top = lambda q: (lambda az, th: 1 - S(48, 92, th / DEG) + .25 * S(120, 160, np.abs(az) / DEG) * S(118, 95, th / DEG))(*angles(q))
    def sizes(q, sd): u = np.random.default_rng(sd); m = np.clip(top(q), 0, 1); return K * (.0150 + .0150 * m) * u.uniform(.75, 1.2, len(q)), K * (.0050 + .0032 * m) * u.uniform(.72, 1.25, len(q)), (1.25 + .55 * m) * u.uniform(.80, 1.25, len(q))
    q = spread(260, inside(3.0), 51, hi=2.0); X = curls(P, o, q, *sizes(q, 52), up=.55, lean=.75, w=(.0034, .0056, .0030), cols=(2, 2, 3), seed=61, layer=2, second=.45, wires=1, fringe=16)
    q = spread(215, inside(1.2), 53, hi=2.0); l, R, n = sizes(q, 54); X += curls(P, o, q, l * 1.10, R * 1.05, n, up=.85, lean=.55, w=(.0026, .0046, .0024), seed=67, layer=6, fringe=13)
    scalp(P, o, 130, length=.020, inner=9.5, tip=True); edge_hairs(P, o, 460, long=(.005, .014)); still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still]; spring(P, X); hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0080, .0053, .0040], tip=[.0170, .0102, .0068], grey=.02, white=[.20, .17, .13], a=INK, b=CREAM, cord=RUSH), **look}, hold=3., coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .100, 126, .04]])
