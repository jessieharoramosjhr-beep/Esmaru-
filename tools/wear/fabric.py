"""Cloth, thread by thread: the shared pictures game/characters/wear/fabric-*.jpg that 055zzz7k-wear.js (WEAR16) draws clothes with.

Every picture is a real piece of cloth of a known size, made here from its threads: each warp and weft thread has its own place, thickness,
twist and colour, goes over and under the others as its weave says, and carries loose fibres. Nothing is a photograph and nothing is taken
from an older picture. All of them repeat without a seam (everything is computed on a ring), and the shader breaks the repeat up further.

Channels, first row of the picture is v = 0:
  R, G  relief: 0.5 + 0.5 * normal.xy, x toward +u (across, the weft), y toward +v (along the warp, usually down)
  B     how light the thread is here, 0.5 = the dye as given: gaps between threads are dark, single threads differ a little
        brocade and strip only: below .47 the ground (0.30 = the ground's dye as given), above .53 the figure in the second dye (0.84 as given)
fabric-trim.jpg holds four small ones, two by two, each 448 pixels with 32 pixels of itself carried on round it:
  leather | leather-worn
  cord    | brass
Sizes in metres stand in SIZE; the same numbers go into a set's materials as `weave`.

Run: PYTHONDONTWRITEBYTECODE=1 python tools/wear/fabric.py [name ...] [--out folder]
What real cloth it follows (docs/research/CASTILIAN-DRESS.md has the sources): shirt linen of 14 to 20 threads a centimetre with slubs; woollen cloth
fulled until the weave is hidden under felted fibres; 2/2 twill for hose; fustian of linen warp and napped cotton weft; cut velvet; a lampas
silk with the figure in a thicker, metal-wound weft; and West African cotton woven in strips, handspun, thin indigo lines in the warp, strip sewn
to strip edge to edge (docs/research/NDAMBI-AND-YUSUF.md): one strip fills the picture's height and lies along u, so it runs round the body."""
import sys, os, json, hashlib
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw, ImageFile
ImageFile.MAXBLOCK = 1 << 24

N, OUT = 2048, 1024
SIZE = dict(hide=.13, strip=.13, linen=.08, fulled=.12, twill=.10, fustian=.0801, velvet=.10, brocade=.16, leather=.08, leatherworn=.08, cord=.03, brass=.06)
Y, X = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N, indexing='ij')   # X across, Y along
blur = lambda a, s: gaussian_filter(a, s, mode='wrap')


def noise(rng, cells, stretch=(1, 1), n=N):
    """smooth noise on a ring, 0 +- 1: cells across the picture; stretch (along, across) makes it streaky"""
    a = rng.standard_normal((n, n)); s = n / cells / 2.6; a = gaussian_filter(a, (s * stretch[0], s * stretch[1]), mode='wrap'); return a / (a.std() + 1e-9)


def at(a, y, x):
    return map_coordinates(a, [np.mod(y, 1) * a.shape[0] - .5, np.mod(x, 1) * a.shape[1] - .5], order=1, mode='grid-wrap')


def line(rng, rows, n, s):
    """for every thread a noise along its own length, on a ring"""
    a = gaussian_filter(rng.standard_normal((rows, n)), (0, s), mode='wrap'); return a / (a.std() + 1e-9)


def pick(tab, row, pos):
    n = tab.shape[1]; p = np.mod(pos, 1) * n; i = p.astype(int) % n; f = p - np.floor(p); return tab[row, i] * (1 - f) + tab[row, (i + 1) % n] * f


def weave(rng, nx, ny, over, size, fill=(.92, .92), crimp=.35, slub=.10, wander=.10, twist=(6, 6), fibre=.18, tone=.06, gap=.30, spread=0., rise=0.):
    """threads: nx warp threads (standing), ny weft threads (lying); over[j % h, i % w] True where the warp thread lies on top.
    Returns height in metres, tint around 1, which thread is seen (1 warp)"""
    d = size / max(nx, ny); w0 = line(rng, nx, 256, 3.) * .5 + line(rng, nx, 256, 16.); f0 = line(rng, ny, 256, 3.) * .5 + line(rng, ny, 256, 16.)
    bx = noise(rng, 7) * wander * 1.6 + noise(rng, 23) * wander * .5; by = noise(rng, 6) * wander * 1.6 + noise(rng, 21) * wander * .5
    x, y = X * nx + bx, Y * ny + by; ix, iy = np.floor(x).astype(int) % nx, np.floor(y).astype(int) % ny; fx, fy = x - np.floor(x) - .5, y - np.floor(y) - .5
    ox = pick(line(rng, nx, 256, 10.), ix, Y) * wander * .5; oy = pick(line(rng, ny, 256, 10.), iy, X) * wander * .5
    wx = .5 * fill[0] * (1 + slub * pick(w0, ix, Y)); wy = .5 * fill[1] * (1 + slub * pick(f0, iy, X)); tx, ty = (fx - ox) / wx, (fy - oy) / wy
    M = np.asarray(over, float) * 2 - 1; h, w = M.shape; m = lambda j, i: M[np.mod(j, h), np.mod(i, w)]; sm = lambda t: t * t * (3 - 2 * t)
    e = lambda t: sm(np.clip(np.abs(t) * 2 - spread, 0, 1) / (1 - spread + 1e-9) * .5 + 0.) if spread else sm(np.clip(np.abs(t), 0, .5))
    here = m(iy, ix); up = m(iy + np.where(fy > 0, 1, -1), ix); si = m(iy, ix + np.where(fx > 0, 1, -1))
    cw = here * (1 - e(fy)) + up * e(fy); cf = -(here * (1 - e(fx)) + si * e(fx))
    pw, pf = np.sqrt(np.clip(1 - tx * tx, 0, 1)), np.sqrt(np.clip(1 - ty * ty, 0, 1)); hw = rise + crimp * cw + .5 * pw * fill[0] - 9 * (np.abs(tx) >= 1); hf = crimp * cf + .5 * pf * fill[1] - 9 * (np.abs(ty) >= 1)
    # the fibres of a spun thread run round it on a slant
    kw = pick(line(rng, nx, 2048, 1.2), ix, Y * 1. + np.arcsin(np.clip(tx, -1, 1)) * twist[0] / 2048 * 4); kf = pick(line(rng, ny, 2048, 1.2), iy, X * 1. + np.arcsin(np.clip(ty, -1, 1)) * twist[1] / 2048 * 4)
    top = hw >= hf; H = np.maximum(np.where(top, hw, hf), -crimp - .55); hole = (np.abs(tx) >= 1) & (np.abs(ty) >= 1); k = np.where(top, kw, kf); H = np.where(hole, -crimp - .6, H + k * .05 * fibre / .18)
    cw_, cf_ = rng.normal(0, tone, nx), rng.normal(0, tone, ny); T = 1 + np.where(top, cw_[ix] + tone * .6 * pick(w0, ix, Y), cf_[iy] + tone * .6 * pick(f0, iy, X)) + k * fibre * .30; T = np.where(hole, gap, T)
    return H * d, T, top


def fibres(H, T, rng, count, length, width, size, curl=.5, lift=2e-5, bias=None, tint=1.08, tvar=.1, alpha=.6, steps=70, clump=None):
    """loose fibres lying on the cloth: each a line that bends as it goes. length, width in metres; bias (angle, how much) lays them one way"""
    px = size / N; done = 0
    while done < count:
        n = min(4000, count - done); done += n; L = length * np.exp(rng.normal(0, .45, n)); ds = L / steps / size; a = rng.uniform(0, 2 * np.pi, n)
        if bias: a = np.where(rng.random(n) < bias[1], bias[0] + rng.normal(0, .5, n) + np.pi * (rng.random(n) < .5), a)
        k = rng.normal(0, curl, n) / steps * 3; x, y = rng.random(n), rng.random(n)
        if clump is not None: keep = clump[(y * N).astype(int), (x * N).astype(int)] > rng.random(n) * 1.2; k = np.where(keep, k * 4, k)
        dk = np.cumsum(rng.normal(0, curl / steps * 1.6, (steps, n)), 0); ang = a + np.cumsum(k + dk, 0); xs, ys = x + np.cumsum(np.cos(ang) * ds, 0), y + np.cumsum(np.sin(ang) * ds, 0)
        s = np.linspace(0, 1, steps)[:, None]; up = np.sin(np.pi * s) ** .5 * lift * rng.uniform(.5, 1.5, n); C = np.zeros(N * N, np.float32); U = np.zeros(N * N, np.float32); V = np.zeros(N * N, np.float32); tn = np.broadcast_to(tint + rng.normal(0, tvar, n), (steps, n))
        cov = min(1., width / px); fx, fy = xs * N, ys * N; i, j = np.floor(fx).astype(int), np.floor(fy).astype(int); u, v = fx - i, fy - j
        for dj, di, q in ((0, 0, (1 - u) * (1 - v)), (0, 1, u * (1 - v)), (1, 0, (1 - u) * v), (1, 1, u * v)):
            at_ = (((j + dj) % N) * N + (i + di) % N).ravel(); q = (q * cov).ravel(); C += np.bincount(at_, q, N * N).astype(np.float32); U += np.bincount(at_, q * np.broadcast_to(up, (steps, n)).ravel(), N * N).astype(np.float32); V += np.bincount(at_, q * tn.ravel(), N * N).astype(np.float32)
        C, U, V = (q.reshape(N, N) for q in (C, U, V))
        if width > px * 1.4: g = width / px / 2.6; C, U, V = blur(C, g) * g * 1.7, blur(U, g) * g * 1.7, blur(V, g) * g * 1.7
        c = np.clip(C, 0, 1); f = V / (C + 1e-6); H = H + c * U / (C + 1e-6); T = T * (1 - c * alpha) + f * c * alpha
    return H, T


def hollow(H, T, size, r, k):
    """light does not reach the hollows: r in metres, k how dark"""
    for q in np.atleast_1d(r): g = blur(H, q / size * N) - H; T = T * np.clip(1 - k * np.clip(g / q, -.25, 1.2), .15, 1.3)
    return T


def finish(name, H, T, size, lean=1., b=None):
    s = size / N; gx, gy = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * s) * lean, (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * s) * lean; z = 1 / np.sqrt(1 + gx * gx + gy * gy)
    T = T / T.mean() if b is None else T; a = np.stack([.5 - .5 * gx * z, .5 - .5 * gy * z, T * .5 if b is None else b], -1); q = N // OUT; a = a.reshape(OUT, q, OUT, q, 3).mean((1, 3))
    print(name, 'lean', np.round(np.hypot(a[..., 0] - .5, a[..., 1] - .5).mean() * 2, 3), 'light', np.round([a[..., 2].min(), a[..., 2].std(), a[..., 2].max()], 3), flush=True); return np.clip(a, 0, 1)


def linen(rng):
    n = 128; s = SIZE['linen']; H, T, _ = weave(rng, n, n, [[1, 0], [0, 1]], s, fill=(.90, .88), crimp=.26, slub=.16, wander=.13, fibre=.20, tone=.055, gap=.42)
    H, T = fibres(H, T, rng, 5200, .0042, 2.6e-5, s, curl=1.6, lift=2.4e-5, tint=1.12, alpha=.40); T = hollow(H, T, s, [.00035, .0009], .55); return finish('linen', H, T, s, .62)


def fulled(rng):
    n = 144; s = SIZE['fulled']; H, T, _ = weave(rng, n, n, [[1, 0], [0, 1]], s, fill=(.98, .98), crimp=.30, slub=.10, wander=.16, tone=.05, gap=.7); H = blur(H, 7) * .75 + blur(noise(rng, 46), 2) * 1.0e-5 + noise(rng, 15) * 1.6e-5; T = 1 + (blur(T, 7) - 1) * .5
    lay = np.pi / 2 + .25
    for c, l, w, up, al in ((26000, .0065, 1.1e-4, 4.2e-5, .45), (30000, .0055, 7.5e-5, 3.6e-5, .50), (26000, .0050, 5.5e-5, 3.6e-5, .55)): H, T = fibres(H, T, rng, c, l, w, s, curl=2.9, lift=up, bias=(lay, .35), tint=1.02, tvar=.24, alpha=al); H = H - (blur(H, 12) - blur(H, 60)) * .35
    T = hollow(H, T, s, [.00025, .0008], 1.3); H, T = fibres(H, T, rng, 9000, .0060, 3.2e-5, s, curl=4., lift=4e-5, tint=1.38, tvar=.2, alpha=.55); return finish('fulled', H, T, s, .85)


def twill(rng):
    n = 140; s = SIZE['twill']; M = [[((i - j) % 4) < 2 for i in range(4)] for j in range(4)]; H, T, _ = weave(rng, n, n, M, s, fill=(1.04, 1.), crimp=.20, slub=.13, wander=.13, twist=(7, 7), fibre=.34, tone=.07, gap=.55, spread=.3, rise=.16)
    H = blur(H, 2.8); T = blur(T, 1.2); H, T = fibres(H, T, rng, 42000, .0030, 4.8e-5, s, curl=2.8, lift=1.9e-5, tint=1.04, tvar=.13, alpha=.42); T = hollow(H, T, s, [.00035, .0009], .75); H, T = fibres(H, T, rng, 7000, .0045, 2.8e-5, s, curl=4., lift=3e-5, tint=1.22, alpha=.42); return finish('twill', H, T, s, .62)


def fustian(rng):
    n = 162; s = SIZE['fustian']; M = [[((i + j) % 3) == 0 for i in range(3)] for j in range(3)]; H, T, top = weave(rng, n, n, M, s, fill=(.88, 1.02), crimp=.26, slub=.13, wander=.12, fibre=.22, tone=.07, gap=.4, spread=.15)
    H = blur(H, 1.0); H, T = fibres(H, T, rng, 34000, .0020, 3.4e-5, s, curl=2.2, lift=1.5e-5, bias=(0, .5), tint=1.05, tvar=.12, alpha=.36); T = hollow(H, T, s, [.0003, .0007], .62); return finish('fustian', H, T, s, .60)


def velvet(rng):
    s = SIZE['velvet']; nx, ny = 190, 250; jx = rng.normal(0, .20, (ny, nx)); jy = rng.normal(0, .20, (ny, nx)); H = np.full((N, N), 0.); T = np.ones((N, N)); tone = rng.normal(1, .10, (ny, nx)); tall = rng.normal(1, .10, (ny, nx)); x, y = X * nx, Y * ny; i0, j0 = np.floor(x).astype(int), np.floor(y).astype(int); best = np.full((N, N), -9.)
    lx, ly = noise(rng, 9) * .55 + noise(rng, 26) * .30, .55 + noise(rng, 7) * .45 + noise(rng, 30) * .25   # which way the pile leans, in tufts
    for dj in (-1, 0, 1):
        for di in (-1, 0, 1):
            i, j = (i0 + di) % nx, (j0 + dj) % ny; dx, dy = x - (i0 + di) - .5 - jx[j, i], y - (j0 + dj) - .5 - jy[j, i]; h = tall[j, i] - (dx * dx + dy * dy) * 1.05; hit = h > best; best = np.where(hit, h, best); T = np.where(hit, tone[j, i], T)
    H = best * .00024 + (noise(rng, 330) * .5 + noise(rng, 600) * .4) * .000014; T = T * (1 + .10 * noise(rng, 520)) * np.clip(.30 + .95 * np.clip(best, 0, 1), .2, 1.3); H = H + (lx * X * 0 + blur(noise(rng, 18), 4) * .00010 + blur(noise(rng, 7), 8) * .00016)
    a = finish('velvet', H, T, s, .55); m = lambda q: q.reshape(OUT, N // OUT, OUT, N // OUT).mean((1, 3)); a[..., 0] = np.clip(a[..., 0] + m(lx) * .050, 0, 1); a[..., 1] = np.clip(a[..., 1] + m(ly) * .050, 0, 1); return a   # the lean of the pile stands in the relief


def hide(rng, locks=430, layers=13, hairs=26, steps=14, fine=5):
    """goatskin with the hair on, as Halen Reed's tunic is on Jessie's sheet (docs/concepts/halen/plain-tunic.jpg, close to): worn short, half a centimetre to a centimetre and a half, lying downwards on the garment (against picture y, which is up on every piece) in small flat wisps that turn a little this way
    and that; between them one sees down to the dark roots, and only the tips are bleached. Until the evening of 29 Dec 2026 it was two to four centimetres long, and beside his face it looked like a fur coat. No thread and no weave in it; the animal's patches come from the shader (two dyes)."""
    s = SIZE['hide']; px = s / N; H = noise(rng, 60) * 2e-5; T = np.full((N, N), .34) + .05 * noise(rng, 260); way = blur(noise(rng, 6), 24) * .42 + noise(rng, 17) * .34; big = blur(noise(rng, 9), 10)      # which way it lies, turning from place to place; and how bleached
    for b in range(layers):
        root = rng.random((locks, 2)); L = rng.uniform(.005, .0145, locks); wide = rng.uniform(.0005, .0015, locks); rx, ry = (root[:, 0] * N).astype(int) % N, (root[:, 1] * N).astype(int) % N; tone = (rng.normal(1, .20, locks) + .16 * big[ry, rx]).clip(.45, 1.7); lean = rng.normal(0, .34, locks); n = locks * hairs; k = np.repeat(np.arange(locks), hairs)
        off = rng.normal(0, 1, n) * wide[k]; late = rng.uniform(0, .35, n) * L[k]; long = L[k] * rng.uniform(.55, 1.08, n); q = np.linspace(0, 1, steps); x = root[k, 0] + off / s; y = root[k, 1] - late / s; xs, ys = np.zeros((steps, n)), np.zeros((steps, n)); bend = rng.normal(0, .30, n); wave = rng.uniform(0, 6.28, locks)[k]
        for i, e in enumerate(q):
            a = -np.pi / 2 - way[(y * N).astype(int) % N, (x * N).astype(int) % N] + lean[k] + bend * e + .20 * np.sin(e * 4. + wave) - off / wide[k] * .13 * (1 - .4 * e); x = x + np.cos(a) * long / steps / s; y = y + np.sin(a) * long / steps / s; xs[i], ys[i] = x, y
        f = np.linspace(0, steps - 1, (steps - 1) * fine + 1); i = np.minimum(f.astype(int), steps - 2); f = (f - i)[:, None]; xs, ys = xs[i] * (1 - f) + xs[i + 1] * f, ys[i] * (1 - f) + ys[i + 1] * f; q = np.linspace(0, 1, len(xs))      # close enough together for an unbroken line
        up = np.sin(np.pi * np.clip(q * .86 + .12, 0, 1))[:, None] ** .6 * 1.3e-4 * np.exp(-.5 * (off / wide[k]) ** 2)[None] + rng.uniform(0, 6e-5, n)[None]; tn = (tone[k] * rng.normal(1, .30, n).clip(.35, 2.))[None] * (.40 + 1.05 * q[:, None] ** 1.3); fx, fy = xs * N, ys * N; i0, j0 = np.floor(fx).astype(int), np.floor(fy).astype(int); u, v = fx - i0, fy - j0; thin = (1 - .75 * q[:, None] ** 3) * np.minimum(1, 6.5e-5 / px) * (long / len(q) / px)[None].clip(.3, 2.2) * 1.05
        C, U, V = (np.zeros(N * N, np.float32) for _ in range(3))
        for dj, di, w in ((0, 0, (1 - u) * (1 - v)), (0, 1, u * (1 - v)), (1, 0, (1 - u) * v), (1, 1, u * v)):
            at_ = (((j0 + dj) % N) * N + (i0 + di) % N).ravel(); w = (w * thin).ravel(); C += np.bincount(at_, w, N * N).astype(np.float32); U += np.bincount(at_, w * up.ravel(), N * N).astype(np.float32); V += np.bincount(at_, w * tn.ravel(), N * N).astype(np.float32)
        C, U, V = (blur(z.reshape(N, N), .40) for z in (C, U, V)); c = np.clip(C * 1.2, 0, 1); low = blur(H, 7); H = H * (1 - c) + c * (low + U / (C + 1e-6)); under = blur(np.clip(C, 0, 1), 5) * (1 - c); T = T * (1 - .34 * under) * (1 - c) + c * V / (C + 1e-6)      # a wisp throws a little shade on what lies beside and under it
        H -= blur(H, 80) * .5
    T = hollow(H, T, s, [.0004, .0012], .8); return finish('hide', H, T, s, .80)


def bez(p, n=26):
    p = np.asarray(p, float); t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3]


def leaf_picture(k=4):
    """one repeat of the figure, 0..1: a plant with lobed leaves, a crown and a bud, mirrored about its stem, with small sprigs between; the next one stands half a step down"""
    W = 1024 * k // 2; im = Image.new('L', (W, W), 0); d = ImageDraw.Draw(im); S = W
    def put(cx, cy, sc, polys, lines, cuts):
        for mir in (1, -1):
            for ox in (-1, 0, 1):
                for oy in (-1, 0, 1):
                    f = lambda q: [((cx + ox + mir * a * sc) * S, (cy + oy + b * sc) * S) for a, b in q]
                    for q in polys: d.polygon(f(q), fill=255)
                    for q, w in lines: g = f(q); d.line(g, fill=255, width=max(1, int(w * sc * S)), joint='curve'); [d.ellipse((a - w * sc * S / 2, b - w * sc * S / 2, a + w * sc * S / 2, b + w * sc * S / 2), fill=255) for a, b in (g[0], g[-1])]
                    for q, w in cuts: d.line(f(q), fill=0, width=max(1, int(w * sc * S)), joint='curve')
    def lobed(o, tip, wide, lobes, bend):   # a leaf from o to tip with round lobes along each side, and its veins
        o, tip = np.array(o, float), np.array(tip, float); ax = tip - o; L = np.hypot(*ax); ax /= L; n = np.array([-ax[1], ax[0]]); t = np.linspace(0, 1, 120); mid = o + np.outer(t * L, ax) + np.outer(np.sin(np.pi * t) * bend, n)
        edge = wide * np.sin(np.pi * np.clip(t, 0, 1) ** .72) * (.62 + .38 * np.abs(np.sin(np.pi * lobes * t))) + .001; a, b = mid + n * edge[:, None], mid - n * edge[:, None]; q = np.vstack([a, b[::-1]]); vein = [(mid[4:-12], .010)]
        for v in np.linspace(.16, .78, lobes): i = int(v * 119); e = edge[i] * .72; vein += [([mid[i], mid[min(119, i + 9)] + n * e], .007), ([mid[i], mid[min(119, i + 9)] - n * e], .007)]
        return [tuple(p) for p in q], vein
    P, C, Ls = [], [], []
    for o, tip, w, lb, bd in (((0, .30), (.20, .17), .050, 4, -.030), ((0, .12), (.235, -.03), .056, 5, -.040), ((0, -.05), (.17, -.21), .046, 4, -.030), ((.01, -.16), (.085, -.335), .032, 3, -.014)): q, v = lobed(o, tip, w, lb, bd); P.append(q); C += v
    q, v = lobed((0, -.20), (0, -.42), .050, 4, 0); P.append(q); C += v; Ls += [(bez([(0, .42), (.008, .2), (-.006, 0), (0, -.24)]), .017)]
    Ls += [(bez([(0, .38), (.10, .42), (.20, .36), (.19, .28)]), .011), (bez([(.19, .28), (.18, .235), (.135, .25), (.150, .285)]), .010), (bez([(0, .22), (.12, .25), (.27, .20), (.285, .10)]), .010), (bez([(.285, .10), (.29, .055), (.245, .05), (.245, .085)]), .009), (bez([(.0, .03), (.10, .02), (.20, -.09), (.235, -.13)]), .009)]
    def ball(x, y, r): t = np.linspace(0, 2 * np.pi, 24); return [(x + r * np.cos(a), y + r * np.sin(a)) for a in t]
    P += [ball(.250, -.150, .017), ball(.285, -.115, .012), ball(.275, -.185, .012), ball(.155, .30, .013), ball(.25, .10, .013), ball(.045, -.40, .011), ball(.075, -.375, .010)]
    put(.25, .25, .60, P, Ls, C); put(.75, .75, .60, P, Ls, C)
    q1, v1 = lobed((0, .05), (0, -.13), .042, 3, 0); q2, v2 = lobed((.0, .06), (.105, -.01), .026, 3, -.012); sp = [q1, q2, ball(.05, .10, .012), ball(.0, .125, .013)]; sl = [(bez([(0, .11), (0, .08), (0, .03), (0, 0)]), .012)]
    put(.75, .25, .95, sp, sl, v1 + v2); put(.25, .75, .95, sp, sl, v1 + v2)
    return np.asarray(im.resize((1024, 1024), Image.LANCZOS), float) / 255


def brocade(rng):
    s = SIZE['brocade']; nx, ny = 400, 300; F = leaf_picture(); M8 = [[((i * 2 + j) % 5) != 0 for i in range(5)] for j in range(5)]
    H, T, top = weave(rng, nx, ny, M8, s, fill=(1.02, .98), crimp=.12, slub=.05, wander=.05, fibre=.10, tone=.035, gap=.5, spread=.3); H = H * 1.5
    # the figure: thick picks of silk wound with a gilt strip, floating over the ground, tied down by every sixth warp thread. The pattern was drawn on squared paper: it goes in steps of threads
    gx, gy = nx // 2, ny; y, x = Y * ny + noise(rng, 9) * .07, X * nx + noise(rng, 9) * .07; jy = np.floor(y).astype(int) % ny; ix = np.floor(x).astype(int) % nx; fig = map_coordinates(F, [((jy + .5) / ny) * 1024 - .5, ((ix + .5) / nx) * 1024 - .5], order=1, mode='grid-wrap') > .5
    ty = (y - np.floor(y) - .5) / (.49 * (1 + .05 * pick(line(rng, ny, 256, 6.), jy, X))); fx = x - np.floor(x); tie = ((ix + (jy % 6) * 3 + (jy // 6 % 2)) % 6 == 0); r = np.sqrt(np.clip(1 - ty * ty, 0, 1)); wind = X * nx * 1.55 + ty * .55 + rng.random(ny)[jy]; w = wind - np.floor(wind)
    strip = np.clip(1 - np.abs(w - .5) * 2.4, 0, 1) ** .5; hf = s / ny * (.42 + .52 * r + .05 * strip) - tie * s / ny * .52 * np.sin(np.pi * fx); tf = (.62 + .55 * strip) * (.45 + .62 * r) * (1 + rng.normal(0, .045, ny)[jy]) * np.where(tie, .42 + .3 * np.abs(fx - .5) * 2, 1.)
    on = fig & (np.abs(ty) < 1); H2 = np.where(on, hf, H); H2 = blur(H2, .7); T = hollow(H2, T / T.mean(), s, [.0003, .0008], .5); tf = hollow(H2, tf / tf[on].mean(), s, [.0004], .25); lit = np.where(on, .56 + .28 * np.clip(tf, 0, 1.5), np.clip(.30 * T, .02, .44)); edge = blur(on.astype(float), 3) * (1 - on); lit = lit * (1 - .45 * edge * (1 - on))
    return finish('brocade', H2, None, s, .52, b=lit)


def strip(rng, lines=((20, 24), (27, 28), (69, 71), (74, 78), (81, 83), (124, 125), (128, 132))):
    """one strip, a hand and a half wide: thick and thin handspun cotton. `lines`: which warp threads were dyed with indigo; the weft is undyed, so a line is only blue where the warp lies on top, as in the real cloth.
    Its two edges are the selvedges, laid edge to edge with the next strip and oversewn with a cotton thread"""
    s = SIZE['strip']; nx, ny = 152, 132; w_ = line(rng, nx, 256, 6.); H, T, top = weave(rng, nx, ny, [[1, 0], [0, 1]], s, fill=(.98, .92), crimp=.30, slub=.26, wander=.20, twist=(5, 5), fibre=.30, tone=.085, gap=.40)
    H, T = fibres(H, T, rng, 16000, .0050, 4.0e-5, s, curl=2.4, lift=3.0e-5, tint=1.10, tvar=.12, alpha=.42); T = hollow(H, T, s, [.0004, .0011], .60)
    ix = np.floor(X * nx + noise(rng, 7) * .30).astype(int) % nx; blue = np.isin(ix, [i for a, b in lines for i in range(a, b)]) & (top > .5); fade = .84 + .10 * pick(w_, ix, Y).clip(-1.5, 1.5) / 1.5                                 # no two threads took the dye alike
    d = (np.minimum(X, 1 - X)) * s; side = np.where(X < .5, 1., -1.); H = H - 3.4e-4 * np.exp(-(d / .0007) ** 2) + 1.3e-4 * np.exp(-((d - .0022) / .0012) ** 2); T = T * (1 - .42 * np.exp(-(d / .0006) ** 2))                # the two rounded edges and the ditch between them
    n = 21; ph = np.mod(Y * n - side * d / .0046 + .12 * noise(rng, 11), 1) - .5; on = np.exp(-(ph / .085) ** 2) * np.clip((.0030 - d) / .0006, 0, 1); H = np.maximum(H, H.mean() + on * 4.2e-4 - 1e-4) * (on > .05) + H * (on <= .05); T = T * (1 - on) + on * 1.12     # the sewing thread, slanting over both
    b = blur((blue & (on < .3)).astype(float), 1.1); T = T / T.mean(); lit = np.where(b > .5, .56 + .28 * np.clip(T * fade, .35, 1.4), np.clip(.30 * T, .03, .45)); a = finish('strip', H, None, s, .60, b=lit)
    a = a.transpose(1, 0, 2); return a[..., [1, 0, 2]]                                      # laid down: the strip along u


def cells(rng, n, size, st=(1, 1), bend=0.):
    """how near the nearest and the second nearest of n scattered points are, on a ring; in units of their mean spacing"""
    y_, x_ = Y[::2, ::2], X[::2, ::2]
    if bend: y_, x_ = y_ + noise(rng, 6)[::2, ::2] * bend, x_ + noise(rng, 6)[::2, ::2] * bend
    p = rng.random((n * st[0] * st[1], 2)) if st != (1, 1) else rng.random((n, 2)); q = np.concatenate([p + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)]); q = q[(q > -.25).all(1) & (q < 1.25).all(1)]; w = np.array([st[0], st[1]], float); t = cKDTree(q * w); d, i = t.query(np.stack([y_, x_], -1).reshape(-1, 2) * w, k=3); f = np.sqrt(n); d = [zoom(d[:, k].reshape(N // 2, N // 2) * f, 2, order=1, mode='grid-wrap', grid_mode=True) for k in range(3)]; return d[0], d[1], d[2]


def leather(rng, worn=False):
    s = SIZE['leather']; a, b, _ = cells(rng, 9500, s); g = np.clip((b - a) * 1.9, 0, 1) ** .55; a2, b2, _ = cells(rng, 1500, s); g2 = np.clip((b2 - a2) * 1.6, 0, 1) ** .5; m = np.clip(.5 + .4 * noise(rng, 6), 0, 1); H = (g * 6.0e-5 + g2 * 4.5e-5 * m) + noise(rng, 11) * 4.5e-5
    p, _, _ = cells(rng, 2600, s); pore = np.exp(-(p / .16) ** 2); H -= pore * 5.0e-5; T = 1 + noise(rng, 5) * .07 + noise(rng, 17) * .06 + (g - .8) * .30 - pore * .30; a3, b3, _ = cells(rng, 260, s, (1, 2), .02); cr = np.exp(-(b3 - a3) * 16) * np.clip(noise(rng, 5) * .6 + .25, 0, 1); H -= blur(cr, 3) * 7e-5; T *= 1 - .22 * cr
    if worn:   # rubbed smooth and pale where it stands up, dark and cracked where it bends, scratched
        w = np.clip(.45 + .55 * noise(rng, 5) + .25 * noise(rng, 19), 0, 1); H = H * (1 - .55 * w); T = 1 + (T - 1) * (1 - .4 * w) + w * .42 * (.75 + .25 * noise(rng, 90)); a4, b4, _ = cells(rng, 420, s, (2, 1), .03); a5, b5, _ = cells(rng, 2600, s, (2, 1), .02); c = np.exp(-(b4 - a4) * 15) * np.clip(.25 + .7 * noise(rng, 6), 0, 1) + .8 * np.exp(-(b5 - a5) * 9) * np.clip(.7 * noise(rng, 7) - .1, 0, 1); c = np.clip(c, 0, 1); H -= blur(c, 1.5) * 1.1e-4; T *= 1 - .48 * c
        S, Z = fibres(np.zeros((N, N)), np.zeros((N, N)), rng, 260, .012, 6e-5, s, curl=.15, lift=1., tint=1., tvar=0, alpha=1.); S = np.clip(Z, 0, 1); H -= S * 3.0e-5; T = T * (1 + .30 * S)
    T = hollow(H, T, s, [.0005], .8); return finish('leather worn' if worn else 'leather', H, T, s, .95)


def cord(rng):
    """laid cord: strands side by side on a slant, each of several yarns twisted the other way, each yarn of long hemp fibres"""
    s = SIZE['cord']; k = 5; q = (X * k + Y * 3) + noise(rng, 5) * .03; i = np.floor(q).astype(int) % k; t = (q - np.floor(q) - .5) * 2; a = np.sqrt(np.clip(1 - t * t, 0, 1)); along = Y * k - X * 3; r = along * 1.4 - t * .9 + rng.random(k)[i]; yn = np.floor(r * 2).astype(int); u = (r * 2 - np.floor(r * 2) - .5) * 2; b = np.sqrt(np.clip(1 - u * u * .92, 0, 1))
    # it must close on itself: along the slant the pattern repeats after one tile because 1.4 * 5 and 1.4 * 3 are carried by whole steps below
    r = along * 2 - t * .9; u = (r - np.floor(r) - .5) * 2; b = np.sqrt(np.clip(1 - u * u * .92, 0, 1)); f = at(noise(rng, 420, (1, 1)), Y * 0 + u * .013 + i * .19, (along * .2 + t * .02)); H = s / k * .32 * (a * .9 + .16 * b * a) + f * 1.6e-5 * a; T = (.55 + .5 * a) * (.82 + .22 * b) * (1 + .10 * f) * (1 + .05 * noise(rng, 9))
    H, T = fibres(H, T, rng, 2600, .0045, 3e-5, s, curl=1.8, lift=4e-5, tint=1.22, alpha=.45, bias=(-.6, .5)); T = hollow(H, T, s, [.0007, .002], .5); return finish('cord', H, T, s, .55)


def brass(rng):
    s = SIZE['brass']; H = noise(rng, 9) * 9e-5 + noise(rng, 22) * 2.2e-5; a, _, _ = cells(rng, 700, s); pit = np.exp(-(a / .10) ** 2) * (rng.random() * 0 + 1) * np.clip(noise(rng, 6), 0, 1); H -= pit * 3e-5; T = 1 + noise(rng, 6) * .10 + noise(rng, 30) * .05 - np.clip(-noise(rng, 8) - .4, 0, 1) * .30 - pit * .4
    for c, l, w, k in ((900, .014, 3e-5, 1.), (180, .02, 7e-5, 1.6)): _, Z = fibres(np.zeros((N, N)), np.zeros((N, N)), rng, c, l, w, s, curl=.10, lift=1., tint=1., tvar=0, alpha=1., bias=(.3, .5)); Z = np.clip(Z, 0, 1); H -= Z * 6e-6 * k; T *= 1 + .10 * Z
    return finish('brass', H, T, s, .9)


def trim(parts):
    """the four small ones in one picture, each carried on past its edge"""
    P = np.zeros((1024, 1024, 3)); P[...] = .5
    for c, a in enumerate(parts): b = np.stack([np.asarray(Image.fromarray((np.tile(a[..., k], (3, 3))[1024 - 128:2048 + 128, 1024 - 128:2048 + 128] * 65535).astype(np.uint16).astype(np.int32), 'I').resize((560, 560), Image.BOX), float) / 65535 for k in range(3)], -1); y, x = c // 2 * 512, c % 2 * 512; P[y:y + 512, x:x + 512] = b[24:536, 24:536]
    return P


MAKE = dict(hide=hide, strip=strip, linen=linen, fulled=fulled, twill=twill, fustian=fustian, velvet=velvet, brocade=brocade, trim=lambda r: trim([leather(r), leather(r, True), cord(r), brass(r)]))
SEED = dict(hide=21, strip=18, linen=11, fulled=12, twill=13, fustian=14, velvet=15, brocade=16, trim=17)

if __name__ == '__main__':
    av = sys.argv[1:]; out = av[av.index('--out') + 1] if '--out' in av else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'characters', 'wear'); names = [a for i, a in enumerate(av) if a in MAKE] or list(MAKE); os.makedirs(out, exist_ok=True)
    for n in names:
        a = MAKE[n](np.random.default_rng(SEED[n])); f = os.path.join(out, 'fabric-%s.jpg' % n); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f, quality=89, subsampling=0, optimize=True); print(f, os.path.getsize(f) // 1024, 'KB', flush=True)
    # what the drawing module and the tailors' tools read: the real size of each picture, and a mark that changes with the pictures
    h = hashlib.sha1(); [h.update(open(os.path.join(out, q), 'rb').read()) for q in sorted(os.listdir(out)) if q.startswith('fabric-') and q.endswith('.jpg')]
    json.dump(dict(v=h.hexdigest()[:8], size=SIZE, trim=['leather', 'leatherworn', 'cord', 'brass']), open(os.path.join(out, 'fabric.json'), 'w'))
