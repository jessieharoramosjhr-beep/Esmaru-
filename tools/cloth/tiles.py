"""Cloth up close: the picture every garment's surface is cut from (game/characters/cloth/cloth.jpg, and cloth-s.jpg at half the size).

Why: Jessie's close-up sheet (docs/concepts/keilan/hide-and-rush-detail.png) shows goatskin with the hair still on, rush as loose
stems and as a plaited band. The old cloth shader drew those as noise and ink lines. Here every hair, stem and strip is laid down one
by one as a small round thing with a height of its own, so the light finds real edges.

Three numbers a pixel, an ordinary JPEG:
  red, green  which way the surface leans there (right, up), .5 is flat
  blue        how light it is: each hair or stem its own shade, dark in the gaps between; .5 is the garment's own colour
One picture holds the eight tiles, each 448 pixels square with 32 of its own far side round it, so it repeats without a line and
can be drawn small without its neighbours showing through. CELLS below is the order; 055zzz7c-cloth-look.js has the same list.
  hide    short goat hair lying down the garment, each hair with a small curl, light tips over dark roots
  suede   the flesh side: fine nap, small creases
  fur     long goat hair in locks
  rush    dry rush stems hanging loose, three deep
  plait   palm leaf strips, over two and under two, on the slant
  twine   rush cloth: stems side by side, held by pairs of thin cords that twist round each other between them
  leather bare skin, tanned and rubbed: grain, creases, pores
  weave   a coarse plain weave for the settlers' wool and linen
  python tools/cloth/tiles.py <out folder>            the two pictures (numpy, scipy, Pillow; about four minutes)
  python tools/cloth/tiles.py <out folder> hide ...   only these tiles, one file each, to look at"""
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as GF
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
SIZE = dict(hide=(.16, .16), suede=(.16, .16), fur=(.30, .30), rush=(.16, .32), twine=(.12, .12), plait=(.1018, .1018), leather=(.16, .16), weave=(.064, .064))
CELLS, IN, GUT = ('hide', 'suede', 'fur', 'rush', 'plait', 'twine', 'leather', 'weave'), 448, 32
EASE = dict(suede=.5, fur=.35, rush=.35, plait=.4, twine=.5, leather=.5, weave=.6)      # a touch of softness in pixels: it saves a third of the download and cannot be seen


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

    def out(p, relief, deep, soft=.6, gap=.30, floor_tone=.25, low=.18, tone=1.):
        """lean from the heights, shade from how deep it lies, then down to the picture's own size; relief: how much of the true slope is kept"""
        n = p.n; h = p.h.reshape(n, n).astype(float); bare = h < -5; h[bare] = np.percentile(h[~bare], 2) if (~bare).any() else 0; c = np.where(bare, floor_tone, p.c.reshape(n, n)); h = GF(h, soft, mode='wrap')
        gx, gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * relief, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * relief; l = np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx / l, gy / l
        d = sum(GF(h, q, mode='wrap') for q in deep) / len(deep) - h; ao = np.clip(1 - np.maximum(d, 0) / (np.abs(d).mean() * 2 + 1e-6) * gap, low, 1); c = c * ao; c = .5 * (c / c.mean()) ** tone; f = n // IN; box = lambda a: a.reshape(IN, f, IN, f).mean((1, 3))
        nx, ny, c = box(nx), box(ny), box(c); return np.stack([(nx - nx.mean()) * .5 + .5, (ny - ny.mean()) * .5 + .5, np.clip(c / c.mean() * .5, 0, 1)], 2)      # no lean of its own on the whole, and the garment's own colour on the whole


def hair(r, n, per, size, length, hw, turn, up, curl, tone, close=.75, loose=0., own=.15, root=.66, tip=1.10):
    """hairs lying down the tile in locks. per: hairs a lock; size: a lock's width; close: how far its tips draw together;
    turn: how much the way they lie wanders; up: how far a tip rises over the roots below it; loose: a share that lies as it likes; own: how much one lock's shade differs from the next; root, tip: a hair's shade where it leaves the skin and at its end"""
    P = 18; gx, gy = max(int(round(n / size)), 3), max(int(round(n / (length * .62))), 3); u, v = np.meshgrid(np.arange(gx), np.arange(gy)); u, v = u.ravel(), v.ravel(); cx, cy = (u + .5 * (v % 2) + r.uniform(-.34, .34, len(u))) / gx * n, (v + r.uniform(-.40, .40, len(v))) / gy * n
    way = smooth(r, n, 4) * turn + smooth(r, n, 9) * turn * .7; at = lambda f, x, y: f[y.astype(int) % n, x.astype(int) % n]; a = at(way, cx, cy) + r.normal(0, turn * .45, len(cx)); shade = np.exp(r.normal(0, own, len(cx))); high = r.uniform(0, 1, len(cx)); m = len(cx) * per; l = np.repeat(np.arange(len(cx)), per)
    t = np.linspace(0, 1, P)[None]; w = r.normal(0, .42, m)[:, None] * size; L = (length * np.exp(r.normal(0, .22, m)))[:, None]; back = r.uniform(-.75, .15, m)[:, None] * length; free = (r.random(m) < loose)[:, None]; bend = r.normal(0, curl, m)[:, None] * length; A = a[l][:, None] + np.where(free, r.normal(0, .55, (m, 1)), r.normal(0, .06, (m, 1)))
    side = w * (1 - np.where(free, 0, close) * S(.05, 1, t)) + bend * t * t + np.sin(t * 5 + r.uniform(0, 6.28, (m, 1))) * length * .012; on = back + t * L; x = cx[l][:, None] + np.sin(A) * on + np.cos(A) * side; y = cy[l][:, None] + np.cos(A) * on - np.sin(A) * side
    z = (high[l][:, None] * .55 + (1 - np.minimum((w / size) ** 2, 1)) * .35 + r.uniform(0, .25, (m, 1))) * up + up * 1.1 * t * (1 - .3 * t) + free * up * .5; W = hw * r.uniform(.75, 1.25, (m, 1)) * (1 - .75 * S(.55, 1, t)); c = tone * shade[l][:, None] * np.exp(r.normal(0, .15, (m, 1))) * (root + (tip - root) * S(0, .7, t)) * np.where(free, 1.16, 1.); return [q.astype(np.float32) for q in (x, y, W.clip(.55), z, c)]


def stems(r, n, count, hw, wander, z0, z1, tone, fibre, apart=.35):
    """stems that run the whole height of the tile and join up with themselves; each is a few fibres side by side"""
    P = n // 6; t = np.linspace(0, 1, P + 1); out = []
    for i in range(count):
        x0 = (i + r.uniform(-apart, apart)) / count * n; ph, f = r.uniform(0, 6.283, 4), [1, 2, 3, 5]; g = sum(np.sin(t * 6.2832 * f[k] + ph[k]) * r.normal(0, [.6, .45, .30, .16][k]) for k in range(4)); x = x0 + g * wander; y = t * n; w = hw * r.uniform(.7, 1.3) * (1 + .10 * np.sin(t * 6.2832 * r.integers(1, 4) + ph[0])); z = r.uniform(z0, z1) + np.sin(t * 6.2832 * r.integers(1, 3) + ph[1]) * (z1 - z0) * .30; c = tone * np.exp(r.normal(0, .19)) * (1 + .08 * np.sin(t * 6.2832 * r.integers(2, 6) + ph[2])); out.append((x, y, w, z, c))
    X, Y, W, Z, C = [np.array(v, np.float32) for v in zip(*out)]; res = [(X, Y, W, Z, C)]
    for k in range(fibre): o = r.uniform(-.8, .8, count)[:, None]; res.append((X + W * o, Y, np.maximum(W * r.uniform(.10, .22, (count, 1)), .6), Z + np.sqrt(1 - o * o) * W * .86, C * np.exp(r.normal(0, .16, (count, 1)))))
    return res


def make(name):
    r = np.random.default_rng(dict(hide=3, suede=5, fur=7, rush=11, twine=13, plait=17, weave=19, leather=23)[name]); N = IN * 4; mm = N / (SIZE[name][0] * 1000); p = Pile(N)
    if name == 'hide':                                       # short hair that lies one way, each with a curl of its own, over a darker undercoat
        p.lay(*hair(r, N, 95, 6 * mm, 8 * mm, .15 * mm, .42, 5., .22, .60, close=.25, loose=.20, own=.10)); p.lay(*hair(r, N, 34, 7 * mm, 12 * mm, .20 * mm, .42, 13., .30, .92, close=.55, loose=.10, own=.13, root=.55, tip=1.16)); return p.out(.30, (6, 16, 44), soft=1.1, gap=.34, floor_tone=.40)
    if name == 'fur':                                        # a winter goat's long coat: wavy locks one over another, tips drawn to points
        p.lay(*hair(r, N, 200, 15 * mm, 46 * mm, .24 * mm, .20, 22., .08, .70, close=.86, loose=.0, own=.18)); p.lay(*hair(r, N, 100, 11 * mm, 56 * mm, .22 * mm, .26, 34., .11, .92, close=.93, loose=.008, own=.18)); return p.out(.24, (6, 20, 60), soft=1.4, gap=.42, floor_tone=.36)
    if name == 'rush':
        for c, hw, z0, z1, tone in [(46, 1.5, 0, 4, .46), (36, 1.5, 7, 13, .66), (27, 1.55, 17, 26, .86), (8, .8, 30, 36, .98)]:
            for q in stems(r, N, c, hw * mm, 2.6 * mm, z0, z1, tone, 9): p.lay(*q, flat=.8)
        return p.out(.34, (5, 16, 40), soft=1.1, gap=.50, floor_tone=.10)
    if name == 'twine':
        n = 32; rows = 12
        for q in stems(r, N, n, 1.98 * mm, .16 * mm, 0, 3.0, .66, 8, .14): p.lay(*q, flat=.75)
        t = np.linspace(-.80, .80, 26); X, Y, Z, C = [], [], [], []
        for j in range(rows):                               # two thin cords a row: one passes in front of a stem while the other is behind it
            y0 = (j + .5) / rows * N; jig = r.normal(0, .25 * mm)
            for i in range(n): X.append((i + .5 + t) / n * N); Y.append(y0 + jig + t * 1.5 * mm + r.normal(0, .10 * mm)); Z.append(1.98 * mm * .75 + 1.0 * mm * np.cos(t * 1.95)); C.append(np.full(26, .62 * np.exp(r.normal(0, .12))))
        X, Y, Z, C = [np.array(v, np.float32) for v in (X, Y, Z, C)]; p.lay(X, Y, .78 * mm, Z, C)
        for o in (-.30, .30): p.lay(X, Y + o * mm, .22 * mm, Z + .52 * mm, C * 1.14)
        return p.out(.36, (5, 14, 34), soft=1.3, gap=.50, floor_tone=.10)
    if name == 'plait':
        n = 12; s = N / n; w = s * .7071 * .5 * .94; u = np.linspace(0, 1, 260) * N      # strips on both slants, 12 of each across the tile; over two, under two
        for d in (1, 0):
            for i in range(n):
                x = (i + .5) * s + (u if d else -u); along = (i + .5 + 2 * u / s) - i if d else (i + 1) - (i + .5 - 2 * u / s); over = np.cos(np.pi / 2 * along) * (1 if d else -1); z = S(-.45, .45, over) * 10. + r.uniform(-.5, .5); tone = .76 * np.exp(np.clip(r.normal(0, .08), -.14, .08)); lit = .84 + .20 * S(-.6, .8, over); f4 = lambda a: np.asarray(a, np.float32)[None]
                p.lay(f4(x), f4(u), w, f4(z), f4(tone * lit), flat=.10)
                for k in range(11): o = r.uniform(-.90, .90) * w; p.lay(f4(x + o * .7071), f4(u + o * .7071 * (-1 if d else 1)), r.uniform(.07, .20) * mm, f4(z + w * .10 * np.sqrt(1 - (o / w) ** 2) + .25), f4(tone * np.exp(r.normal(0, .15)) * lit))
        return p.out(.42, (5, 14, 30), soft=1.4, gap=.45, floor_tone=.16)
    if name == 'weave':
        n = 44; T = np.linspace(0, 1, 512)
        for d in (0, 1):
            slub = np.stack([1 + .16 * sum(np.sin(T * 6.2832 * f + r.uniform(0, 6.28)) for f in (1, 3, 5)) * r.uniform(.3, 1.) for _ in range(n)]); a = (np.arange(n) + .5)[:, None] / n * N + sum(np.sin(T[None] * 6.2832 * f + r.uniform(0, 6.28, (n, 1))) for f in (1, 2)) * .10 * mm; b = np.broadcast_to(T[None] * N, a.shape); over = np.cos((T[None] * n + np.arange(n)[:, None] + d) * np.pi); z = over * 4.5; c = (.76 * np.exp(r.normal(0, .09, n)))[:, None] * (.92 + .10 * over); X, Y = (a, b) if d else (b, a); p.lay(X.astype(np.float32), Y.astype(np.float32), .60 * mm * slub, z.astype(np.float32), c.astype(np.float32), flat=.8)
            for k in range(3): o = r.uniform(-.7, .7, (n, 1)) * .55 * mm; p.lay((X + (o if d else 0)).astype(np.float32), (Y + (0 if d else o)).astype(np.float32), .10 * mm, (z + .42 * mm).astype(np.float32), (c * np.exp(r.normal(0, .12, (n, 1)))).astype(np.float32))
        return p.out(.42, (4, 10, 22), soft=1.4, gap=.45, floor_tone=.2)
    if name == 'leather':                                    # the grain side with the hair off: small cells between fine creases, longer folds where it has bent, pores
        cell = sum(1 - np.abs(smooth(r, N, c)) * 2 for c in (150, 205)); fold = sum(np.maximum(0, .10 - np.abs(smooth(r, N, c))) * a for c, a in ((9, 34.), (17, 26.))); rub = smooth(r, N, 7); h = np.minimum(cell, 1.7) * -2.6 - fold * (.6 + .5 * smooth(r, N, 5)) + smooth(r, N, 26) * 3.; po = np.zeros((N, N)); po[r.integers(0, N, 5200), r.integers(0, N, 5200)] = 1; po = GF(po, 2.6, mode='wrap'); h = h - np.minimum(po / po.max(), .5) * 5; h -= h.min()
        p.h[:] = h.ravel(); p.c[:] = (.76 + .05 * rub + .05 * smooth(r, N, 40) - fold * .035).ravel(); return p.out(.40, (5, 14, 40), soft=1.6, gap=.16)
    # suede: a soft nap of short fibres over a skin that has folded in the same places for years
    h = sum(np.abs(smooth(r, N, c)) ** 1.15 * a for c, a in ((14, 9.0), (31, 4.4), (67, 2.0))) + smooth(r, N, 260) * 1.1 + smooth(r, N, 130) * .9; p.h[:] = h.ravel(); p.c[:] = (.80 + .05 * smooth(r, N, 9) + .05 * smooth(r, N, 90) + .04 * smooth(r, N, 240)).ravel(); X, Y, W, Z, C = hair(r, N, 9, 2.4 * mm, 2.2 * mm, .07 * mm, .9, 1.2, .3, .83, close=.1, loose=.4, own=.03, root=.97, tip=1.05); Z = Z + h[Y.astype(int) % N, X.astype(int) % N]; p.lay(X, Y, W, Z.astype(np.float32), C); return p.out(.34, (6, 22, 60), soft=1.6, gap=.09, low=.6)


def sheet(ims):
    """the tiles side by side, four across, each with its own far side round it"""
    im = np.full((1024, 2048, 3), .5); C = IN + 2 * GUT
    for k, a in ims.items(): e = EASE.get(k, 0); a = GF(a, (e, e, 0), mode='wrap') if e else a; i = CELLS.index(k); im[i // 4 * C:i // 4 * C + C, i % 4 * C:i % 4 * C + C] = np.pad(a, ((GUT, GUT), (GUT, GUT), (0, 0)), mode='wrap')
    return im


if __name__ == '__main__':
    out, names = sys.argv[1], sys.argv[2:]; os.makedirs(out, exist_ok=True); im8 = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')); ims = {}
    for k in names or CELLS:
        im = ims[k] = make(k); print(k, 'lean', (im[..., :2].std((0, 1)) * 2).round(2), 'light', im[..., 2].mean().round(2), im[..., 2].std().round(2), flush=True)
        if names: im8(im).save(f'{out}/{k}.png')
    if not names:
        big = sheet(ims); im8(big).save(f'{out}/cloth.jpg', quality=68, subsampling=0, optimize=True, progressive=True); im8(big.reshape(512, 2, 1024, 2, 3).mean((1, 3))).save(f'{out}/cloth-s.jpg', quality=68, subsampling=0, optimize=True, progressive=True)
        for k in ('cloth', 'cloth-s'): print(k, os.path.getsize(f'{out}/{k}.jpg') // 1024, 'KB')
