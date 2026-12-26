"""Wavy and loosely curled hair, the picture: broad locks of a hundred hairs and more, for hair of ten centimetres that falls in waves and wide curls (Mateo).
ringlets.py paints locks of forty hairs for small tight curls; laid along a wide wave those read as threads. Here one lock is as broad as a finger, made of
a dozen wisps that lie over one another, part, cross and stop at different lengths, so its end is a point of a few hairs and never cut straight. The locks
are painted straight; ringlets.card() lays them along the way each curl really winds, on a strip that turns to the eye at every one of its points.
Same form as curls.jpg (upper half: tone and depth, the hair's own number, how much of the pixel is hair; lower half: which way it runs), drawn by STRAND16
(055zzz6za) through "pic" in the hair's file. Used by tight-curls.py and full-curls.py.
  python tools/hair/waves.py <out folder>                                                 (numpy, scipy, Pillow)"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ringlets as R_
from ringlets import paint, finish, lock, singles, LONG, SIZE
BIG, THIN, FEW, BED = ('wave1', 'wave2', 'wave3', 'wave4'), ('slip1', 'slip2', 'slip3', 'slip4'), ('one1', 'one2', 'one3', 'one4'), 'bed'
R_.CELLS.update({**{f'wave{k + 1}': (k / 8, (k + 1) / 8, 0, 1) for k in range(4)}, **{f'slip{k + 1}': (.5 + k / 16, .5 + (k + 1) / 16, 0, 1) for k in range(4)}, 'bed': (6 / 8, 7 / 8, 0, 1),
                 'one1': (14 / 16, 15 / 16, 0, .5), 'one2': (15 / 16, 1, 0, .5), 'one3': (14 / 16, 15 / 16, .5, 1), 'one4': (15 / 16, 1, .5, 1)})
COVER = np.array([.74, .68, .62, .56, .50, .34, .90, .12])                          # how much of a strip is hair, by eighth of the picture
REAL = .0105                                                                        # an eighth of the picture is this broad on the head, metres
PIC = dict(n='waves', turn=round(.001 / LONG * .5, 6), half=R_.HALF, dense=round(1 / (REAL * 8), 2), bend=[.06, .5])      # what STRAND16 has to know of it (bend: half the breadth of a broad lock in the picture, and up to where across it the locks are broad)


def picture():
    px = LONG / (SIZE // 2); f = lambda hairs, w, **k: finish(paint(hairs, w, SIZE // 2, px), px=px, **k); low = lambda H: [(x, y + LONG / 2, *q) for x, y, *q in H]; side = lambda H, d: [(x + d, *q) for x, *q in H]; few = lambda sd, n: [(x, y * .5, *q) for x, y, *q in singles(sd, n)]
    B = dict(deep=1.5, reach=.0016, floor=.20); T = dict(deep=1.4, reach=.0011, floor=.24)
    return np.concatenate([
        f(lock(211, 150, wide=.0080, body=.0027, stray=9, own=.36, tip=.30, root=.62, parts=13, gap=.62), 128, **B), f(lock(212, 125, wide=.0080, body=.0027, stray=12, own=.52, tip=.42, root=.60, parts=11, gap=.55), 128, **B),
        f(lock(213, 135, wide=.0080, body=.0025, stray=10, own=.42, tip=.36, root=.60, split=.42, parts=12, gap=.58), 128, **B), f(lock(214, 100, wide=.0080, body=.0027, stray=16, own=.62, tip=.55, root=.55, parts=12, gap=.46), 128, **B),
        f(lock(221, 54, body=.00130, stray=6, own=.45, tip=.35, parts=7), 64, **T), f(lock(222, 42, body=.0013, stray=8, own=.60, tip=.50, parts=6), 64, **T), f(lock(223, 27, body=.0011, stray=5, own=.6, tip=.45, parts=5), 64, **T), f(lock(224, 15, body=.0012, stray=5, own=.9, tip=.8, parts=5), 64, **T),
        f(lock(231, 330, wide=.0080, body=.0033, stray=14, own=.40, tip=.92, root=.95, parts=26, gap=.95), 128, deep=1.2, reach=.0014, floor=.34),
        f(few(241, 4) + side(few(242, 3), .006) + low(few(243, 5) + side(few(244, 2), .006)), 128, floor=.6)], 1)


def main(out):
    from PIL import Image
    a = picture(); im = Image.fromarray((np.clip(np.concatenate([a[..., :3], a[..., 3:]], 0), 0, 1) * 255 + .5).astype('u1')); im.save(out + '/waves.jpg', quality=90, subsampling=0); im.resize((SIZE // 2, SIZE // 2), Image.LANCZOS).save(out + '/waves-512.jpg', quality=90, subsampling=0); return a


if __name__ == '__main__': a = main(sys.argv[1]); print(a.shape, 'filled', [a[24:-24, k * 128:(k + 1) * 128, 2].mean().round(2) for k in range(8)])
