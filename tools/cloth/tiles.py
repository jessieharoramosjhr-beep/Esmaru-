"""Cloth up close: the tiles every garment's surface is cut from (game/characters/cloth/*.jpg).

Why: Jessie's close-up sheet (docs/concepts/keilan/hide-and-rush-detail.png) shows goatskin with the hair still on, rush as loose
stems and as a plaited band. The old cloth shader drew those as noise and ink lines. Here every hair, stem and strip is laid down one
by one as a small round thing with a height of its own, so the light finds real edges.

Three numbers a pixel, an ordinary JPEG, repeating in both directions:
  red, green  which way the surface leans there (right, up), .5 is flat
  blue        how light it is: each hair or stem its own shade, dark in the gaps between
Tiles (width and height in metres are SIZE below and in 055zzz7c-cloth-look.js):
  hide    short goat hair lying down the garment, in small locks, tips over the next roots
  suede   the flesh side: fine nap, small creases
  fur     long goat hair in locks
  rush    dry rush stems hanging loose, three deep
  twine   rush cloth: stems side by side, held by pairs of thin cords that twist round each other between them
  plait   palm leaf strips, over two and under two, on the slant
  weave   a coarse plain weave for the settlers' wool and linen
  python tools/cloth/tiles.py <out folder> [name ...]                                   (numpy, scipy, Pillow)"""
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as GF
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
SIZE = dict(hide=(.16, .16), suede=(.16, .16), fur=(.30, .30), rush=(.20, .40), twine=(.12, .12), plait=(.1018, .1018), weave=(.064, .064))
PIX = dict(hide=1024, fur=1024, rush=1024)


def smooth(r, n, cells):
    """smooth noise on n by n, repeating, about -1 to 1; cells = how many bumps across"""
    g = r.normal(0, 1, (cells, cells)); x = np.arange(n) / n * cells; i = x.astype(int); f = x - i; w = np.stack([(1 - f) ** 3, 3 * f ** 3 - 6 * f * f + 4, -3 * f ** 3 + 3 * f * f + 3 * f + 1, f ** 3]) / 6
    a = sum(w[k][:, None] * g[(i + k - 1) % cells] for k in range(4)); a = sum(w[k][None] * a[:, (i + k - 1) % cells] for k in range(4)); return a / (a.std() + 1e-9) * .5


class Pile:
    """a square of n by n into which round strands are laid; whatever is highest at a pixel is what is seen there"""
    def __init__(p, n, floor=-9.): p.n = n; p.h = np.full(n * n, floor, np.float32); p.c = np.zeros(n * n, np.float32); p.k = np.full(n * n, -1, np.int32); p.count = 0

    def lay(p, x, y, hw, z, tone, flat=1., chunk=6000):
        """x, y (strands, points) in pixels, hw half width, z height of the middle line, tone lightness: each (strands,) or (strands, points)"""
        n = p.n; m, q = x.shape; full = lambda a: np.broadcast_to(np.asarray(a, np.float32).reshape(-1, 1) if np.ndim(a) < 2 else a, (m, q)); hw, z, tone = full(hw), full(z), full(tone)
        k = int(np.ceil(np.percentile(np.hypot(np.diff(x, axis=1), np.diff(y, axis=1)), 97) / .75))                          # never further apart than three quarters of a pixel
        if k > 1: t = np.linspace(0, q - 1, (q - 1) * k + 1); i = np.minimum(t.astype(int), q - 2); f = (t - i).astype(np.float32); up = lambda a: a[:, i] * (1 - f) + a[:, i + 1] * f; chunk = max(1, chunk // k)
        else: up = None
        for s in range(0, m, chunk):
            e = slice(s, s + chunk); X, Y, R, Z, T = [a[e] if up is None else up(a[e]) for a in (x, y, hw, z, tone)]; dx, dy = np.gradient(X, axis=1), np.gradient(Y, axis=1); l = np.hypot(dx, dy) + 1e-6; nx, ny = -dy / l, dx / l; w = int(np.ceil(R.max())) + 1
            for o in np.arange(-w, w + .1, .7):
                d = np.abs(o) / R; ok = d < 1; H = Z + np.sqrt(np.maximum(1 - d * d, 0)) * R * flat; j = (np.floor(Y + ny * o).astype(np.int64) % n) * n + np.floor(X + nx * o).astype(np.int64) % n; j, H_, T_ = j[ok], H[ok].astype(np.float32), T[ok]
                if not len(j): continue
                np.maximum.at(p.h, j, H_); top = H_ >= p.h[j]; p.c[j[top]] = T_[top]
        p.count += m

    def out(p, name, size, relief, deep, soft=.6, gap=.30, floor_tone=.25, lift=1., cap=1.):
        """lean from the heights, shade from how deep it lies, then down to the picture's own size"""
        n = p.n; h = p.h.reshape(n, n).astype(float); bare = h < -5; h[bare] = np.percentile(h[~bare], 2) if (~bare).any() else 0; c = np.where(bare, floor_tone, p.c.reshape(n, n)); h = GF(h, soft, mode='wrap'); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * relief; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * relief
        l = np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx / l, gy / l; low = sum(GF(h, s, mode='wrap') for s in deep) / len(deep) - h; sc = np.abs(low).mean() * 2 + 1e-6; ao = np.clip(1 - np.maximum(low, 0) / sc * gap, .18, 1); c = np.clip(c * ao * lift, 0, cap); m = PIX.get(name, 512); f = n // m; box = lambda a: a.reshape(m, f, m, f).mean((1, 3))
        im = np.stack([box(nx) * .5 + .5, box(ny) * .5 + .5, box(c)], 2); return im


def hair(r, n, per, size, length, hw, turn, up, curl, tone, close=.75, loose=0., own=.15):
    """hairs lying down the tile in locks. per: hairs a lock; size: a lock's width; close: how far its tips draw together;
    turn: how much the way they lie wanders; up: how far a tip rises over the roots below it; loose: a share that lies as it likes; own: how much one lock's shade differs from the next"""
    P = 18; gx, gy = max(int(round(n / size)), 3), max(int(round(n / (length * .62))), 3); u, v = np.meshgrid(np.arange(gx), np.arange(gy)); u, v = u.ravel(), v.ravel(); cx, cy = (u + .5 * (v % 2) + r.uniform(-.34, .34, len(u))) / gx * n, (v + r.uniform(-.40, .40, len(v))) / gy * n
    way = smooth(r, n, 4) * turn + smooth(r, n, 9) * turn * .7; at = lambda f, x, y: f[y.astype(int) % n, x.astype(int) % n]; a = at(way, cx, cy) + r.normal(0, turn * .45, len(cx)); shade = np.exp(r.normal(0, own, len(cx))); high = r.uniform(0, 1, len(cx)); m = len(cx) * per; l = np.repeat(np.arange(len(cx)), per)
    t = np.linspace(0, 1, P)[None]; w = r.normal(0, .42, m)[:, None] * size; L = (length * np.exp(r.normal(0, .22, m)))[:, None]; back = r.uniform(-.75, .15, m)[:, None] * length; free = (r.random(m) < loose)[:, None]; bend = r.normal(0, curl, m)[:, None] * length; A = a[l][:, None] + np.where(free, r.normal(0, .55, (m, 1)), r.normal(0, .06, (m, 1)))
    side = w * (1 - np.where(free, 0, close) * S(.05, 1, t)) + bend * t * t + np.sin(t * 5 + r.uniform(0, 6.28, (m, 1))) * length * .012; on = back + t * L; x = cx[l][:, None] + np.sin(A) * on + np.cos(A) * side; y = cy[l][:, None] + np.cos(A) * on - np.sin(A) * side
    z = (high[l][:, None] * .55 + (1 - np.minimum((w / size) ** 2, 1)) * .35 + r.uniform(0, .25, (m, 1))) * up + up * 1.1 * t * (1 - .3 * t) + free * up * .5; W = hw * r.uniform(.75, 1.25, (m, 1)) * (1 - .75 * S(.55, 1, t)); c = tone * shade[l][:, None] * np.exp(r.normal(0, .15, (m, 1))) * (.66 + .44 * S(0, .7, t)) * np.where(free, 1.16, 1.); return [q.astype(np.float32) for q in (x, y, W.clip(.55), z, c)]


def stems(r, n, count, hw, wander, z0, z1, tone, fibre, cross=.02):
    """stems that run the whole height of the tile and join up with themselves; each is a few fibres side by side"""
    P = n // 6; t = np.linspace(0, 1, P + 1); out = []
    for i in range(count):
        x0 = (i + r.uniform(-.35, .35)) / count * n; ph, f = r.uniform(0, 6.283, 4), [1, 2, 3, 5]; g = sum(np.sin(t * 6.2832 * f[k] + ph[k]) * r.normal(0, [.6, .45, .30, .16][k]) for k in range(4)); x = x0 + g * wander; y = t * n; w = hw * r.uniform(.7, 1.3) * (1 + .10 * np.sin(t * 6.2832 * r.integers(1, 4) + ph[0])); z = r.uniform(z0, z1) + np.sin(t * 6.2832 * r.integers(1, 3) + ph[1]) * (z1 - z0) * .30; c = tone * np.exp(r.normal(0, .19)) * (1 + .08 * np.sin(t * 6.2832 * r.integers(2, 6) + ph[2])); out.append((x, y, w, z, c))
    X, Y, W, Z, C = [np.array(v, np.float32) for v in zip(*out)]; res = [(X, Y, W, Z, C)]
    for k in range(fibre): o = r.uniform(-.8, .8, count)[:, None]; res.append((X + W * o, Y, np.maximum(W * r.uniform(.10, .22, (count, 1)), .6), Z + np.sqrt(1 - o * o) * W * .86, C * np.exp(r.normal(0, .16, (count, 1)))))
    return res


def make(name):
    r = np.random.default_rng(dict(hide=3, suede=5, fur=7, rush=11, twine=13, plait=17, weave=19)[name]); N = PIX.get(name, 512) * 2; mm = N / (SIZE[name][0] * 1000); p = Pile(N)
    if name == 'hide':                                       # short hair that lies one way in small locks, over a thick even undercoat
        p.lay(*hair(r, N, 170, 5 * mm, 11 * mm, .075 * mm, .15, 4., .05, .82, close=.35, loose=.0, own=.05)); p.lay(*hair(r, N, 95, 5.5 * mm, 14 * mm, .080 * mm, .20, 9., .07, .90, close=.80, loose=.004, own=.10)); return p.out(name, SIZE[name], .42, (4, 12, 34), soft=1.2, gap=.22, floor_tone=.60, lift=1.02)
    if name == 'fur':                                        # a winter goat's long coat: wavy locks one over another, tips drawn to points
        p.lay(*hair(r, N, 330, 15 * mm, 46 * mm, .17 * mm, .20, 22., .08, .74, close=.86, loose=.0, own=.18)); p.lay(*hair(r, N, 170, 11 * mm, 56 * mm, .15 * mm, .26, 34., .11, .92, close=.93, loose=.008, own=.18)); return p.out(name, SIZE[name], .28, (6, 20, 60), soft=1.5, gap=.42, floor_tone=.42, lift=1.08)
    if name == 'rush':
        for c, hw, z0, z1, tone in [(74, 1.25, 0, 3, .50), (62, 1.3, 5, 9, .68), (44, 1.35, 11, 17, .82), (10, .7, 20, 23, .95)]:
            for q in stems(r, N, c, hw * mm, 2.3 * mm, z0, z1, tone, 9): p.lay(*q, flat=.8)
        return p.out(name, SIZE[name], .34, (4, 12, 30), soft=.9, gap=.50, floor_tone=.10)
    if name == 'twine':
        n = 32; rows = 12
        for q in stems(r, N, n, 1.98 * mm, .16 * mm, 0, 2.0, .66, 8): p.lay(*q, flat=.75)
        t = np.linspace(-.80, .80, 26); X, Y, Z, C = [], [], [], []
        for j in range(rows):                               # two thin cords a row: one passes in front of a stem while the other is behind it
            y0 = (j + .5) / rows * N; jig = r.normal(0, .25 * mm)
            for i in range(n): sg = 1; X.append((i + .5 + t) / n * N); Y.append(y0 + jig + sg * t * 1.5 * mm + r.normal(0, .10 * mm)); Z.append(1.98 * mm * .75 + 1.0 * mm * np.cos(t * 1.95)); C.append(np.full(26, .62 * np.exp(r.normal(0, .12))))
        X, Y, Z, C = [np.array(v, np.float32) for v in (X, Y, Z, C)]; p.lay(X, Y, .78 * mm, Z, C)
        for o in (-.30, .30): p.lay(X, Y + o * mm, .22 * mm, Z + .52 * mm, C * 1.14)
        return p.out(name, SIZE[name], .36, (3, 9, 22), soft=.9, gap=.50, floor_tone=.10)
    if name == 'plait':
        n = 12; s = N / n; w = s * .7071 * .5 * .94; u = np.linspace(0, 1, 260) * N      # strips on both slants, 12 of each across the tile; over two, under two
        for d in (1, 0):
            for i in range(n):
                x = (i + .5) * s + (u if d else -u); along = (i + .5 + 2 * u / s) - i if d else (i + 1) - (i + .5 - 2 * u / s); over = np.cos(np.pi / 2 * along) * (1 if d else -1); z = S(-.45, .45, over) * 6. + r.uniform(-.3, .3); tone = .76 * np.exp(r.normal(0, .13)); lit = .84 + .20 * S(-.6, .8, over); f4 = lambda a: np.asarray(a, np.float32)[None]
                p.lay(f4(x), f4(u), w, f4(z), f4(tone * lit), flat=.10)
                for k in range(11): o = r.uniform(-.90, .90) * w; p.lay(f4(x + o * .7071), f4(u + o * .7071 * (-1 if d else 1)), r.uniform(.07, .20) * mm, f4(z + w * .10 * np.sqrt(1 - (o / w) ** 2) + .15), f4(tone * np.exp(r.normal(0, .15)) * lit))
        return p.out(name, SIZE[name], .42, (3, 8, 18), soft=.9, gap=.45, floor_tone=.16)
    if name == 'weave':
        n = 44; T = np.linspace(0, 1, 512)
        for d in (0, 1):
            slub = np.stack([1 + .16 * sum(np.sin(T * 6.2832 * f + r.uniform(0, 6.28)) for f in (1, 3, 5)) * r.uniform(.3, 1.) for _ in range(n)]); a = (np.arange(n) + .5)[:, None] / n * N + sum(np.sin(T[None] * 6.2832 * f + r.uniform(0, 6.28, (n, 1))) for f in (1, 2)) * .10 * mm; b = np.broadcast_to(T[None] * N, a.shape); over = np.cos((T[None] * n + np.arange(n)[:, None] + d) * np.pi); z = over * 2.6; c = (.76 * np.exp(r.normal(0, .09, n)))[:, None] * (.92 + .10 * over); X, Y = (a, b) if d else (b, a); p.lay(X.astype(np.float32), Y.astype(np.float32), .60 * mm * slub, z.astype(np.float32), c.astype(np.float32), flat=.8)
            for k in range(3): o = r.uniform(-.7, .7, (n, 1)) * .55 * mm; p.lay((X + (o if d else 0)).astype(np.float32), (Y + (0 if d else o)).astype(np.float32), .10 * mm, (z + .42 * mm).astype(np.float32), (c * np.exp(r.normal(0, .12, (n, 1)))).astype(np.float32))
        return p.out(name, SIZE[name], .42, (2, 5, 12), soft=.8, gap=.45, floor_tone=.2)
    # suede: a soft nap of short fibres over a skin that has folded in the same places for years
    h = sum(np.abs(smooth(r, N, c)) ** 1.15 * a for c, a in ((14, 5.0), (31, 2.4), (67, 1.1))) + smooth(r, N, 300) * .50; p.h[:] = h.ravel(); p.c[:] = (.80 + .06 * smooth(r, N, 9) + .05 * smooth(r, N, 90)).ravel(); X, Y, W, Z, C = hair(r, N, 60, 2.2 * mm, 1.9 * mm, .06 * mm, .9, .9, .2, .84, close=.3, loose=.3); Z = Z + h[Y.astype(int) % N, X.astype(int) % N]; p.lay(X, Y, W, Z.astype(np.float32), C); return p.out(name, SIZE[name], .34, (4, 14, 40), soft=1.3, gap=.07)


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k in sys.argv[2:] or SIZE: im = make(k); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/{k}.jpg', quality=88, subsampling=0); print(k, im.shape[:2], 'lean', (im[..., :2].std((0, 1)) * 2).round(2), 'light', im[..., 2].mean().round(2), im[..., 2].std().round(2), os.path.getsize(f'{out}/{k}.jpg') // 1024, 'KB', flush=True)
