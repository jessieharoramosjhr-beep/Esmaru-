#!/usr/bin/env python3
"""lining.py: bakes the rock of a lava tube seen from a hand's breadth, as two pictures that tile.
   python3 tools/caves/lining.py            writes game/images/cave/lining.jpg (relief) and lining-c.jpg (colour); --look FILE also a test picture lit from the side

   What it shows, from photographs of lava tubes (docs/CAVES.md, docs/research/RIVER-TUBE.md): the last skin of lava on the wall, lumpy at every size, cracked where it cooled into plates of one to
   four hands, pitted by gas bubbles that sit in swarms, smooth and glazed on the lumps and rough as cinders in the hollows. One tile is 2.4 m.
   lining.jpg: red and green the lean of the surface, blue its height. lining-c.jpg: the colour, dark brown-grey basalt, purple-grey glaze, ochre and rust where iron has weathered, pale specks of mineral.
   Nothing here is cut from a photograph: every line is arithmetic, so it belongs to the game."""
import sys, os, numpy as np
from PIL import Image
N = 1024; R = np.random.default_rng(1431)
fx = np.fft.fftfreq(N)[:, None] * N; fy = np.fft.fftfreq(N)[None, :] * N; FR = np.hypot(fx, fy); FR[0, 0] = 1
def noise(lo, hi, p):  # tiles by itself: made of whole waves
    w = R.normal(size=(N, N)); A = np.where((FR >= lo) & (FR <= hi), FR ** -p, 0); n = np.fft.ifft2(np.fft.fft2(w) * A).real; return (n - n.mean()) / n.std()
def blur(a, s): return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s / N) ** 2 * FR ** 2)).real
def at(a, u, v):  # a picture read beside the point, round the edges
    u = u % N; v = v % N; i = u.astype(int); j = v.astype(int); fu = u - i; fv = v - j; i1 = (i + 1) % N; j1 = (j + 1) % N
    return (a[i, j] * (1 - fu) + a[i1, j] * fu) * (1 - fv) + (a[i, j1] * (1 - fu) + a[i1, j1] * fu) * fv
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
U, V = np.meshgrid(np.arange(N, dtype=float), np.arange(N, dtype=float), indexing='ij')
wx, wy = noise(1, 9, 1.6), noise(1, 9, 1.6)
# lumps: big, then smaller ones that lie on them, each rounded on top and pinched between (a skin that sagged while soft)
def lumps(lo, hi, p, warp): n = at(noise(lo, hi, p), U + wx * warp, V + wy * warp); return np.sqrt(n * n + .03) ** .8
big = lumps(2, 7, 1.7, 26); mid = lumps(7, 22, 1.5, 16); small = lumps(22, 70, 1.4, 7); h = .52 * big + .30 * mid + .13 * small
# plates: the cracks of cooling
def cells(n, warp, seed):
    r = np.random.default_rng(seed); P = r.random((n, 2)) * N; Q = np.concatenate([P + [a, b] for a in (-N, 0, N) for b in (-N, 0, N)]); a = U + wx * warp + 5 * small; b = V + wy * warp + 5 * mid; d1 = np.full((N, N), 1e9); d2 = d1.copy(); k1 = np.zeros((N, N), int)
    for k, (x, y) in enumerate(Q):
        if x < -200 or x > N + 200 or y < -200 or y > N + 200: continue
        d = np.hypot(a - x, b - y); near = d < d1; d2 = np.where(near, d1, np.minimum(d2, d)); k1 = np.where(near, k % n, k1); d1 = np.where(near, d, d1)
    return d2 - d1, r.random(n)[k1]
e1, lift = cells(46, 30, 7); e2, lift2 = cells(170, 18, 9); open_ = ss(-.5, 1.1, noise(1, 5, 1.2)); crack = np.exp(-(e1 / 3.4) ** 2) * (.35 + .65 * open_); fine = np.exp(-(e2 / 1.7) ** 2) * ss(.1, 1.2, noise(2, 8, 1.3))
h = h + (lift - .5) * .20 * ss(0, 26, e1) + (lift2 - .5) * .05 - .34 * crack - .13 * fine
# cinders in the hollows, glaze on the lumps
rough = ss(.25, -.75, (h - blur(h, 34)) / h.std() * .8 + noise(2, 9, 1.4) * .75); grit = noise(50, 300, .7); h += grit * (.006 + .026 * rough)
# small sagging folds across the glaze, a finger apart
fold = np.sin((U * 26 / N + at(big, U, V) * 1.6 + wx * .55) * 2 * np.pi); h += fold * .014 * (1 - rough) * ss(.2, 1.1, noise(1, 6, 1.3))
# bubbles
swarm = ss(.0, 1.6, noise(3, 14, 1.3)); pit = np.zeros((N, N)); q = R.random((5200, 4))
for x, y, s, t in q:
    i, j = int(x * N), int(y * N)
    if swarm[i, j] < t: continue
    r = 1.3 + 7.5 * s ** 5; m = int(r + 3); a = np.arange(-m, m + 1); d = np.hypot(a[:, None] * (1 + .5 * (t - .4)), a[None, :]) / r; I = (i + a) % N; J = (j + a) % N; pit[np.ix_(I, J)] = np.maximum(pit[np.ix_(I, J)], np.clip(1.15 - d, 0, 1) ** .6 * min(1, r / 4))
h -= pit * .17
h = (h - np.percentile(h, .3)) / (np.percentile(h, 99.7) - np.percentile(h, .3)); h = np.clip(h, 0, 1)
D = 150.; gx = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * D; gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * D; k = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); nx, ny = -gx * k, -gy * k
cav = np.clip((h - blur(h, 9)) * 5 + .5, 0, 1); deep = np.clip((h - blur(h, 40)) * 2.2 + .5, 0, 1)
mix = lambda a, b, t: a + (np.array(b) - a) * t[..., None]
c = np.ones((N, N, 3)) * np.array([.205, .176, .150]); c = mix(c, [.150, .132, .138], ss(-.3, 1.3, noise(1, 6, 1.5)) * .85); c = mix(c, [.300, .262, .212], ss(.3, 1.7, noise(2, 12, 1.4)) * .75)
iron = ss(.35, 1.7, noise(1, 9, 1.5) + .5 * (.5 - deep) * 2); c = mix(c, [.360, .232, .110], iron * .75); c = mix(c, [.300, .132, .066], ss(.9, 2.2, noise(2, 14, 1.3)) * .7)
c = mix(c, [.42, .385, .33], ss(.62, .95, cav) * .35 * (1 - rough)); c = mix(c, [.60, .575, .52], ss(1.7, 2.6, noise(30, 260, .8)) * ss(.3, 1.4, noise(2, 9, 1.4)) * .7)
c *= (1 + .10 * noise(90, 480, .5) * (.4 + rough))[..., None] * (.46 + .62 * cav)[..., None] * (.72 + .36 * deep)[..., None]; c *= (1 - .62 * crack - .35 * fine - .45 * pit)[..., None]
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'images', 'cave'); os.makedirs(O, exist_ok=True)
b8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
Image.fromarray(b8(np.stack([nx * .5 + .5, ny * .5 + .5, h], -1))).save(os.path.join(O, 'lining.jpg'), quality=80, subsampling=0)
Image.fromarray(b8(np.clip(c, 0, 1) ** (1 / 2.2))).save(os.path.join(O, 'lining-c.jpg'), quality=86)
if '--look' in sys.argv:
    lx, ly, lz = (U - 260) / 420, (V - 200) / 420, -np.ones((N, N)) * .55; d = np.sqrt(lx ** 2 + ly ** 2 + lz ** 2); lam = np.clip((-nx * lx - ny * ly + k * .55) / d, 0, 1); hv = -np.stack([lx, ly, lz], -1) / d[..., None] + [0, 0, 1]; hv /= np.linalg.norm(hv, axis=-1, keepdims=True); sp = np.clip(nx * hv[..., 0] + ny * hv[..., 1] + k * hv[..., 2], 0, 1) ** 34 * (1 - rough) * .22
    im = (c * (lam / (1 + .9 * d * d) * 4.4)[..., None] + (sp / (1 + d * d))[..., None]) * np.array([1.12, .84, .56]) + c * .03; Image.fromarray(b8(np.clip(im / (im + .55) * 1.35, 0, 1) ** (1 / 2.2))).save(sys.argv[sys.argv.index('--look') + 1], quality=90)
print('lining.jpg', os.path.getsize(os.path.join(O, 'lining.jpg')) // 1024, 'KB; lining-c.jpg', os.path.getsize(os.path.join(O, 'lining-c.jpg')) // 1024, 'KB')
