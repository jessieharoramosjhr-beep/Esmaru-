#!/usr/bin/env python3
"""lining.py: bakes the rock of a lava tube seen from a hand's breadth, as two pictures that tile.
   python3 tools/caves/lining.py            writes game/images/cave/lining.jpg (relief) and lining-c.jpg (colour); --look FILE also a test picture lit from the side

   What it shows, from photographs of lava tubes (docs/CAVES.md, docs/research/RIVER-TUBE.md): the last skin of lava on the wall, broken into blocks with flat faces, blocks on blocks from two hands down to a thumb, pitted by gas bubbles that sit in swarms, smooth here and rough as cinders there. One tile is 2.4 m.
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
# broken rock, as in the photograph of the Cueva del Viento (docs/island/refs/10-lava-tube.jpg): blocks with flat faces, each leaning its own way, blocks on blocks from two hands down to a thumb, black gaps between
def blocks(G, warp, jit, seed, tall=1.):  # one block in each square of a net of G by G, so the picture still tiles; gives lift, face (its lean), distance to the gap
    r = np.random.default_rng(seed); J = r.random((G, G, 5)); a = (U + wx * warp + 6 * n1) * G / N; b = (V + wy * warp + 6 * n2) * G * tall / N; Gv = max(1, int(round(G * tall))); J = r.random((G, Gv, 5)); b = (V + wy * warp + 6 * n2) * Gv / N
    ia = np.floor(a).astype(int); ib = np.floor(b).astype(int); d1 = np.full((N, N), 1e9); d2 = d1.copy(); lift = np.zeros((N, N)); face = np.zeros((N, N))
    for p in (-1, 0, 1):
        for q in (-1, 0, 1):
            c = J[(ia + p) % G, (ib + q) % Gv]; dx = a - (ia + p + .5 + (c[..., 0] - .5) * jit); dy = b - (ib + q + .5 + (c[..., 1] - .5) * jit); d = np.hypot(dx, dy) + np.abs(dx) * .35 * (c[..., 4] - .5); near = d < d1
            d2 = np.where(near, d1, np.minimum(d2, d)); d1 = np.where(near, d, d1); lift = np.where(near, c[..., 2], lift); face = np.where(near, dx * (c[..., 3] - .5) + dy * (c[..., 4] - .5), face)
    return lift - .5, face, d2 - d1
n1, n2 = noise(6, 40, 1.4), noise(6, 40, 1.4); big = noise(1, 5, 1.8); mid = noise(5, 18, 1.6)
l1, f1, e1 = blocks(5, 34, .95, 7, 1.); l2, f2, e2 = blocks(13, 22, .95, 9, .85); l3, f3, e3 = blocks(34, 12, .95, 11); l4, f4, e4 = blocks(82, 6, .95, 13)
part = ss(-.9, .9, noise(1, 6, 1.4)); fine = ss(-.6, 1.0, noise(2, 9, 1.3))   # here broken small, there left in big smooth faces
h = .10 * big + .035 * mid + .30 * l1 + .40 * f1 + (.35 + .65 * part) * (.150 * l2 + .26 * f2) + (.2 + .8 * part * fine) * (.052 * l3 + .11 * f3) + (.15 + .85 * fine) * (.012 * l4 + .028 * f4)
wide = .45 + .75 * ss(-1., 1.6, noise(3, 16, 1.3)); gap = lambda e, w: np.exp(-(e / (w * wide)) ** 2)
crack = np.maximum(gap(e1, .030) * ss(-.4, .9, noise(2, 9, 1.2)), gap(e2, .040) * part * .8 * ss(-.6, .8, noise(3, 14, 1.2))); hair = np.maximum(gap(e3, .055) * part * fine * .7, gap(e4, .09) * fine * .35)
h = blur(h, 1.1) - .11 * crack - .030 * hair
rough = np.clip(ss(.2, -.5, (h - blur(h, 30)) / h.std()) * .7 + fine * .45, 0, 1); grit = noise(60, 380, .55); h += grit * (.0010 + .0034 * rough)
# bubbles
swarm = ss(.0, 1.6, noise(3, 14, 1.3)); pit = np.zeros((N, N)); q = R.random((5200, 4))
for x, y, s, t in q:
    i, j = int(x * N), int(y * N)
    if swarm[i, j] < t: continue
    r = 1.2 + 6.5 * s ** 5; m = int(r + 3); a = np.arange(-m, m + 1); d = np.hypot(a[:, None] * (1 + .5 * (t - .4)), a[None, :]) / r; I = (i + a) % N; J = (j + a) % N; pit[np.ix_(I, J)] = np.maximum(pit[np.ix_(I, J)], np.clip(1.15 - d, 0, 1) ** .6 * min(1, r / 4))
h -= pit * .042
h = (h - np.percentile(h, .3)) / (np.percentile(h, 99.7) - np.percentile(h, .3)); h = np.clip(h, 0, 1)
D = 175.; gx = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * D; gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * D; k = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); nx, ny = -gx * k, -gy * k
cav = np.clip((h - blur(h, 9)) * 5 + .5, 0, 1); deep = np.clip((h - blur(h, 40)) * 2.2 + .5, 0, 1)
mix = lambda a, b, t: a + (np.array(b) - a) * t[..., None]
tone = l1 * .5 + l2 * .6 + l3 * .35; c = np.ones((N, N, 3)) * np.array([.238, .190, .138]); c = mix(c, [.168, .148, .150], ss(-.2, 1.2, noise(1, 6, 1.5) + tone * 1.2) * .85); c = mix(c, [.350, .285, .195], ss(.2, 1.5, noise(2, 10, 1.4) + tone * 1.4) * .75)
iron = ss(.5, 1.8, noise(1, 9, 1.5) + .5 * (.5 - deep) * 2); c = mix(c, [.385, .262, .112], iron * .7); c = mix(c, [.290, .150, .080], ss(1.1, 2.4, noise(2, 14, 1.3)) * .6)
c = mix(c, [.46, .42, .35], ss(.60, .95, cav) * .5); c = mix(c, [.60, .575, .52], ss(1.8, 2.7, noise(30, 260, .8)) * ss(.3, 1.4, noise(2, 9, 1.4)) * .6)
c *= (1 + tone * .22 + .10 * noise(90, 480, .5) * (.4 + rough))[..., None] * (.42 + .68 * cav)[..., None] * (.66 + .44 * deep)[..., None]; c *= (1 - .70 * crack - .45 * hair - .45 * pit)[..., None]
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'images', 'cave'); os.makedirs(O, exist_ok=True)
b8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
Image.fromarray(b8(np.stack([nx * .5 + .5, ny * .5 + .5, h], -1))).save(os.path.join(O, 'lining.jpg'), quality=80, subsampling=0)
Image.fromarray(b8(np.clip(c, 0, 1) ** (1 / 2.2))).save(os.path.join(O, 'lining-c.jpg'), quality=86)
if '--look' in sys.argv:
    lx, ly, lz = (U - 260) / 420, (V - 200) / 420, -np.ones((N, N)) * .55; d = np.sqrt(lx ** 2 + ly ** 2 + lz ** 2); lam = np.clip((-nx * lx - ny * ly + k * .55) / d, 0, 1); hv = -np.stack([lx, ly, lz], -1) / d[..., None] + [0, 0, 1]; hv /= np.linalg.norm(hv, axis=-1, keepdims=True); sp = np.clip(nx * hv[..., 0] + ny * hv[..., 1] + k * hv[..., 2], 0, 1) ** 34 * (1 - rough) * .22
    im = (c * (lam / (1 + .9 * d * d) * 4.4)[..., None] + (sp / (1 + d * d))[..., None]) * np.array([1.12, .84, .56]) + c * .03; Image.fromarray(b8(np.clip(im / (im + .55) * 1.35, 0, 1) ** (1 / 2.2))).save(sys.argv[sys.argv.index('--look') + 1], quality=90)
print('lining.jpg', os.path.getsize(os.path.join(O, 'lining.jpg')) // 1024, 'KB; lining-c.jpg', os.path.getsize(os.path.join(O, 'lining-c.jpg')) // 1024, 'KB')
