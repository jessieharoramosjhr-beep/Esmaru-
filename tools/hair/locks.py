"""Hair in broad locks, the picture: what one lock of loose, wavy hair two centimetres broad is made of (Mateo).
In waves.jpg a lock is one bundle from edge to edge. In a photograph of thick wavy hair a lock is six or eight ropes of hair lying side by side: each is round, with a dark line
between it and the next; they climb over one another slowly; and toward the end each goes its own length and closes to a point, so the lock ends in three or four points and never
in an edge. That is what is painted here, hair by hair; loose-waves.py lays it on strips that are bent across like the back of a rope and follow the wave of every lock.
Same form as curls.jpg and waves.jpg (upper half: tone and depth, the hair's own number, how much of the pixel is hair; lower half: which way it runs), drawn by STRAND16 (055zzz6za).
  python tools/hair/locks.py <out folder>                                                 (numpy, scipy, Pillow)"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ringlets as R_
from ringlets import paint, finish, singles, smooth, LONG, SIZE
from drape import S, TAU
import waves as W_                                                                  # the same places in the picture: four broad locks, four strands, hair lying on the skin, single hairs
BIG, THIN, FEW, BED = W_.BIG, W_.THIN, W_.FEW, W_.BED
COVER = np.array([.80, .76, .70, .64, .52, .36, .92, .12])                          # how much of a strip is hair, by eighth of the picture
PIC = dict(n='locks', turn=W_.PIC['turn'], half=R_.HALF, dense=round(1 / (.018 * 8), 2), bend=[.06, .5])


def ropes(seed, n, wide=.0080, parts=7, body=.0037, stray=10, short=.72, own=.30, root=.62, weave=.32, thick=(.000024, .000036)):
    """one lock, straight, of ropes side by side. n: how many hairs; parts: how many ropes; body: half its breadth; short: how far down the first of them ends; weave: how far each
    wanders over its neighbours; stray: hairs that keep to themselves"""
    r = np.random.default_rng(seed); m = 360; s = np.linspace(0, 1, m); y = .0006 + (LONG - .0012) * s; X = 1.5; out = []; at = ((np.arange(parts) + .5) / parts * 2 - 1) * .86 + r.normal(0, .05, parts); size = r.uniform(.75, 1.35, parts); size = size / size.sum() * 2.9
    go, dep = smooth(r, (parts, m), 75) * weave, smooth(r, (parts, m), 90) * .5; far = np.clip(1 - (1 - short) * r.permutation((np.arange(parts) + .3) / parts) * (.55 + .75 * np.abs(at)), short, 1.); tone = r.uniform(.60, 1., parts); g = (root + (1 - root) * S(0, .20, s)) * (1 - .42 * S(.62, 1., s))
    share = size / size.sum(); w1, w2 = smooth(r, (n, m), 70), smooth(r, (n, m), 26); of = r.choice(parts, n, p=share)
    for i in range(n):
        p = of[i]; e = np.tanh(r.normal(0, .62)); z0 = np.sqrt(1 - e * e) * r.uniform(.2, 1.) * 1.0; close = 1 - .90 * S(far[p] - .34, far[p], s) ** 1.2; q = (e + w1[i] * own + w2[i] * .10) * size[p] * .5 * close; x = (at[p] + go[p] * S(0, .3, s) + q) * g * body; x = np.tanh(x / (wide * .47)) * wide * .47
        end = far[p] * (1 - .16 * r.random() ** 1.8); z = (z0 * size[p] * close + dep[p] + .16 * w1[(i + 5) % n]) * g * body
        out.append((wide * X / 2 + x * X, y, z, r.uniform(*thick) * X * (1 - .55 * S(end - .25, end, s)) * (s <= end), r.uniform(.72, 1.) * tone[p], r.random(), 1 - S(end - .05, end, s)))
    w1, w2 = smooth(r, (stray, m), 70), smooth(r, (stray, m), 26)
    for i in range(stray):
        d = r.uniform(-1.25, 1.25); a, b = r.uniform(0, .4), r.uniform(.6, 1.); x = np.tanh((d + w1[i] * .45 + w2[i] * .08) * g * body / (wide * .47)) * wide * .47; out.append((wide * X / 2 + x * X, y, (.5 + w1[(i + 1) % stray] * .3) * body, r.uniform(*thick) * X * (1 - .5 * S(b - .3, b, s)) * (s >= a) * (s <= b), r.uniform(.8, 1.), r.random(), S(a, a + .06, s) * (1 - S(b - .08, b, s))))
    return out


def picture():
    px = LONG / (SIZE // 2); f = lambda hairs, w, **k: finish(paint(hairs, w, SIZE // 2, px), px=px, **k); low = lambda H: [(x, y + LONG / 2, *q) for x, y, *q in H]; side = lambda H, d: [(x + d, *q) for x, *q in H]; few = lambda sd, n: [(x, y * .5, *q) for x, y, *q in singles(sd, n)]
    B = dict(deep=1.3, reach=.0013, floor=.16); T = dict(deep=1.2, reach=.0010, floor=.20)
    return np.concatenate([
        f(ropes(311, 400, parts=7, weave=.26), 128, **B), f(ropes(312, 380, parts=8, weave=.30, short=.66), 128, **B), f(ropes(313, 360, parts=6, weave=.30, short=.62), 128, **B), f(ropes(314, 300, parts=7, weave=.42, short=.56, stray=16), 128, **B),
        f(ropes(321, 105, wide=.0040, body=.0017, parts=3, short=.70, stray=6), 64, **T), f(ropes(322, 85, wide=.0040, body=.0017, parts=3, short=.60, stray=7, weave=.45), 64, **T), f(ropes(323, 60, wide=.0040, body=.0015, parts=2, short=.75, stray=5), 64, **T), f(ropes(324, 34, wide=.0040, body=.0015, parts=2, short=.6, stray=6, weave=.5), 64, **T),
        f(ropes(331, 560, parts=12, body=.0040, short=.84, root=.95, weave=.20, own=.6), 128, deep=1.0, reach=.0014, floor=.34),
        f(few(341, 4) + side(few(342, 3), .006) + low(few(343, 5) + side(few(344, 2), .006)), 128, floor=.6)], 1)


def main(out):
    from PIL import Image
    a = picture(); im = Image.fromarray((np.clip(np.concatenate([a[..., :3], a[..., 3:]], 0), 0, 1) * 255 + .5).astype('u1')); im.save(out + '/locks.jpg', quality=90, subsampling=0); im.resize((SIZE // 2, SIZE // 2), Image.LANCZOS).save(out + '/locks-512.jpg', quality=90, subsampling=0); return a


if __name__ == '__main__': a = main(sys.argv[1]); print(a.shape, 'filled', [a[24:-24, k * 128:(k + 1) * 128, 2].mean().round(2) for k in range(8)])
