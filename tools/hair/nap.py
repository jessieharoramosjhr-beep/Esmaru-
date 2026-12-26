"""Short hair, the picture: hair of a few millimetres to three centimetres, cut with shears (shorn.py and shear-crop.py).
waves.py paints locks of nearly five centimetres that leave the skin side by side. Cut down to a finger's breadth, such a piece shows a square root and a flat blade: a head of them is a head of
feathers. Cropped hair is not made of locks. Every hair starts at its own pore, a millimetre from the next, and stops where the blades met it, so nothing begins or ends together. So here a whole
patch of skin's worth is painted: some three hundred hairs on a piece as broad as a finger, each with its own beginning and end, leaning together by the handful the way short hair does when it is a day
or two from the wash (nap); small tufts and a few hairs for what stands up out of it (tuft, wisp); and the same for a shorn head, some two hundred stubs to a piece, thinning out on every side, thin enough that four pieces over one another still let the skin through (nub, stub).
Same form as curls.jpg and waves.jpg: upper half tone, the hair's own number, how much of the pixel is hair; lower half which way it runs. STRAND16 (055zzz6za) reads "pic" in the hair's file.
  python tools/hair/nap.py <out folder>                                                 (numpy, scipy, Pillow)"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ringlets as R_
from ringlets import paint, finish, smooth, S, mix, LONG, SIZE
X, HALFWAY = 1.5, LONG / 2                                                           # drawn half as wide again as it is, so a hair is a pixel; and half the height of the picture, metres of hair
NAP, THIN, TUFT, WISP, NUB, FEW, STUB = ('nap1', 'nap2'), ('nap3', 'nap4'), ('tuft1', 'tuft2', 'tuft3', 'tuft4'), ('wisp1', 'wisp2', 'wisp3', 'wisp4'), ('nub1', 'nub2', 'nub3', 'nub4'), ('hair1', 'hair2', 'hair3', 'hair4'), tuple(f'stub{k + 1}' for k in range(8))
quad = lambda n, c: {f'{n}{k + 1}': ((c * 2 + k % 2) / 16, (c * 2 + k % 2 + 1) / 16, (k // 2) * .5, (k // 2) * .5 + .5) for k in range(4)}
R_.CELLS.update({**{f'nap{k + 1}': ((k // 2) / 8, (k // 2 + 1) / 8, (k % 2) * .5, (k % 2) * .5 + .5) for k in range(4)}, **quad('tuft', 2), **quad('wisp', 3), **{f'nub{k + 1}': ((4 + k // 2) / 8, (5 + k // 2) / 8, (k % 2) * .5, (k % 2) * .5 + .5) for k in range(4)}, **quad('hair', 6),
                 **{f'stub{k + 1}': ((14 + k % 2) / 16, (15 + k % 2) / 16, (k // 2) * .25, (k // 2) * .25 + .25) for k in range(8)}})
COVER = np.array([.70, .46, .50, .30, .20, .16, .14, .20])                           # how much of a strip is hair, by eighth of the picture
PIC = dict(n='short', turn=round(.001 / LONG * .5, 6), half=R_.HALF, dense=round(1 / (.0090 * 8), 2), bend=[.06, 0.])


def patch(seed, n, wide=.0080, tall=HALFWAY, start=(0., .45), long=(.0105, .0165), handful=9, lean=.15, bow=.30, meet=.5, thick=(.000024, .000036), ragged=0., deep=.0016, cross=.06, tones=(.42, 1.), fit=True):
    """a piece of skin's worth of short hair. start: where along the piece hairs begin (from, to, as shares of it); long: how long they are; handful: how many lean together; lean, bow: how far
    each handful leans to one side and bends; meet: how far its hairs come together at their ends; ragged: how much it thins toward every edge; cross: how much single hairs go their own way"""
    r = np.random.default_rng(seed); m = 40; t = np.linspace(0, 1, m); out = []; k = max(int(n / handful), 1); order = r.permutation(k); gx = (order + r.random(k)) / k * 2 - 1; gy = r.random(k) if fit else (np.arange(k) * .5698402910 + r.random()) % 1; gx = gx if fit else ((np.arange(k) * .7548776662 + r.random()) % 1) * 2 - 1; size = r.gamma(3., 1 / 3., k); size = np.maximum((size / size.sum() * n).round().astype(int), 1)
    for g in range(k):
        a, b, L = r.normal(0, lean), r.normal(0, bow), r.uniform(*long); z0 = r.uniform(0, deep); tone = r.uniform(*tones); y0 = mix(start[0], min(start[1], 1 - (L * 1.10 + .0022) / tall) if fit else start[1], gy[g])      # fit: every hair ends inside the picture, so the cut end is made of hairs and never of the picture's edge
        for _ in range(size[g]):
            if ragged and r.random() < ragged * S(.35, 1., max(abs(gx[g]), abs(gy[g] * 2 - 1))): continue
            l = L * r.uniform(.66, 1.10); d = r.normal(0, 1, 2) * [.00055 * wide / .008, .0012]; q = a + r.normal(0, cross) + b * t; x0 = np.clip(gx[g] * wide * .43 + d[0], -wide * .46, wide * .46); dx = -d[0] * meet * t + np.cumsum(np.sin(q)) / m * l + smooth(r, (1, m), 12)[0] * .00010 * t; y = y0 * tall + .0005 + d[1] * .5 + np.cumsum(np.cos(q)) / m * l
            far = np.abs(dx).max(); room = wide * .475 - abs(x0) if dx[np.abs(dx).argmax()] * x0 > 0 else wide * .475 + abs(x0); x = x0 + dx * min(1., max(room, 0) / max(far, 1e-9)); hw = r.uniform(*thick) * X * (.75 + .25 * S(0, .2, t)) * (1 - .35 * S(.75, 1, t)) * (y < tall - .0005) * (y > .0003)
            out.append((wide * X / 2 + x * X, y, z0 + .0006 * t + r.normal(0, .0002), hw, tone * r.uniform(.86, 1.), r.random(), S(0, .10, t) * (1 - S(.95, 1., t))))
    return out


def picture():
    px = LONG / (SIZE // 2); h = SIZE // 2; f = lambda hairs, w, **k: finish(paint(hairs, w, h, px), px=px, **k); low = lambda H, d=HALFWAY: [(x, y + d, *q) for x, y, *q in H]; side = lambda H, d: [(x + d, *q) for x, *q in H]; W, w = .012, .006
    four = lambda *P: P[0] + side(P[1], w) + low(P[2] + side(P[3], w)); T = dict(wide=.0040, start=(0., .16), long=(.013, .0215)); Q = dict(wide=.0040, tall=HALFWAY / 2, start=(0., .10), long=(.0070, .0105), handful=1, lean=.16, bow=.10, cross=.05, deep=.0006)
    nub = dict(start=(-.05, .88), long=(.0024, .0044), handful=2, lean=.15, bow=.14, meet=.1, cross=.11, deep=.0007, thick=(.000026, .000040), tones=(.42, 1.), fit=False)
    return np.concatenate([
        f(patch(311, 330, handful=7, lean=.10, bow=.22) + low(patch(312, 310, handful=6, lean=.12, bow=.30)), 128, deep=1.5, reach=.0011, floor=.26), f(patch(313, 190, handful=7, lean=.14, bow=.38, ragged=.4) + low(patch(314, 160, handful=5, lean=.16, bow=.45, ragged=.5)), 128, deep=1.4, reach=.0011, floor=.30),
        f(four(patch(321, 34, handful=11, lean=.05, **T), patch(322, 28, handful=9, lean=.07, bow=.5, **T), patch(323, 25, handful=8, lean=.09, bow=.4, **T), patch(324, 21, handful=5, lean=.10, bow=.55, **T)), 128, deep=1.1, reach=.0009, floor=.40),
        f(four(patch(331, 13, handful=4, lean=.09, **T), patch(332, 11, handful=3, lean=.11, bow=.55, **T), patch(333, 10, handful=5, lean=.10, bow=.4, **T), patch(334, 8, handful=2, lean=.13, bow=.6, **T)), 128, deep=1., reach=.0009, floor=.48),
        f(patch(341, 250, **nub, ragged=.30) + low(patch(342, 230, **nub, ragged=.35)), 128, deep=.6, reach=.0007, floor=.55), f(patch(343, 200, **nub, ragged=.45) + low(patch(344, 150, **nub, ragged=.7)), 128, deep=.6, reach=.0007, floor=.6),
        f(four(patch(351, 5, handful=1, lean=.10, bow=.25, **T), patch(352, 4, handful=1, lean=.12, bow=.5, **T), patch(353, 4, handful=1, lean=.09, bow=.4, **T), patch(354, 3, handful=1, lean=.14, bow=.6, **T)), 128, floor=.62),
        f([q for k in range(4) for q in low(patch(361 + k, 9 - k, **Q) + side(patch(371 + k, 8 - k, **Q), w), k * HALFWAY / 2)], 128, floor=.62)], 1)


def main(out):
    from PIL import Image
    a = picture(); im = Image.fromarray((np.clip(np.concatenate([a[..., :3], a[..., 3:]], 0), 0, 1) * 255 + .5).astype('u1')); im.save(out + '/short.jpg', quality=90, subsampling=0); im.resize((SIZE // 2, SIZE // 2), Image.LANCZOS).save(out + '/short-512.jpg', quality=90, subsampling=0); return a


if __name__ == '__main__': a = main(sys.argv[1]); print(a.shape, 'filled', [a[8:-8, k * 128:(k + 1) * 128, 2].mean().round(2) for k in range(8)])
