"""The museum's own surfaces, made from numbers (no photographs): pale shell limestone in panels, fluted piers of the same stone,
polished floor tiles, rougher porch tiles, and a close-up grain. Every picture repeats without a seam. Colours are kept round one
half and multiply the plain colour of the material (scene.py, and the game's own shader).   python stone.py OUTDIR

Walnut is a photograph: 'walnut_veneer' by Jenelle van Heerden, Poly Haven, CC0."""
import sys, os
import numpy as np
from PIL import Image

def noise(n, lo, hi, seed, stretch=(1, 1), slope=1.0):
    """cloudy noise that repeats: waves between lo and hi periods across the picture"""
    r = np.random.default_rng(seed); f = np.fft.fftfreq(n) * n; fx, fy = np.meshgrid(f * stretch[0], f * stretch[1]); k = np.hypot(fx, fy); a = np.where((k >= lo) & (k <= hi), 1 / np.maximum(k, 1) ** slope, 0)
    x = np.real(np.fft.ifft2(a * np.exp(2j * np.pi * r.random((n, n))))); x -= x.mean(); return x / (x.std() + 1e-9)
def soft(a, px):
    n = a.shape[0]; f = np.fft.fftfreq(n); g = np.exp(-2 * (np.pi * px) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2)); return np.real(np.fft.ifft2(np.fft.fft2(a) * g))
def dots(n, count, r0, r1, seed, flat=1.0):
    """small round or flat spots: shells, pits, grains. gives 0 to 1"""
    r = np.random.default_rng(seed); out = np.zeros((n, n)); X, Y, R, T = r.integers(0, n, count), r.integers(0, n, count), r.uniform(r0, r1, count), r.uniform(0, np.pi, count); m = int(r1 * 2 + 2); g = np.arange(-m, m + 1)
    gy, gx = np.meshgrid(g, g, indexing='ij')
    for x, y, q, t in zip(X, Y, R, T):
        u, v = gx * np.cos(t) + gy * np.sin(t), (-gx * np.sin(t) + gy * np.cos(t)) * flat; d = np.clip(1.2 - np.hypot(u, v) / q, 0, 1) ; ix = (x + g) % n; iy = (y + g) % n; out[np.ix_(iy, ix)] = np.maximum(out[np.ix_(iy, ix)], d)
    return out

def lime(n, m, seed, bed=.5):
    """shell limestone: soft beds lying flat, clouds, grains, flecks of shell lighter and darker, tiny pits. n points for m metres"""
    px = n / m                                                                             # points a metre
    beds = noise(n, 2, 40, seed, (4, 1), 1.1); cl = noise(n, 2, 18, seed + 1, slope=1.2); gr = noise(n, 60, n / 2, seed + 2, slope=.5)
    k = int(1500 * m * m); f = max(.55, .0016 * px); light = dots(n, k, f, max(f * 1.6, .0060 * px), seed + 3, 1.7); dark = dots(n, int(k * .8), f * .8, max(f * 1.3, .0045 * px), seed + 4, 1.5); pit = dots(n, int(k * .3), f * .8, max(f * 1.3, .0036 * px), seed + 5, 1.4)
    v = .5 + bed * .013 * beds + .009 * cl + .015 * gr + .06 * light - .065 * dark - .13 * pit; h = .6 + .03 * gr - .5 * pit + .05 * light - .08 * dark
    warm = .0035 * cl + .004 * noise(n, 3, 30, seed + 6) ; return np.stack([v * (1 + warm), v, v * (1 - 1.5 * warm)], 2), h

def cut(rgb, h, cols, rows, joint, tone, seed, shift=0, turn=True, groove=.35):
    """cut into cols x rows pieces: each has its own tone and its own piece of stone; a thin joint between. shift: every other row moved by half"""
    n = h.shape[0]; r = np.random.default_rng(seed); oc, oh = np.empty_like(rgb), np.empty_like(h); ys = np.linspace(0, n, rows + 1).round().astype(int); xs = np.linspace(0, n, cols + 1).round().astype(int)
    J = np.zeros((n, n))
    for j in range(rows):
        off = int(round(n / cols / 2)) if shift and j % 2 else 0
        for i in range(cols):
            H, W = ys[j + 1] - ys[j], xs[i + 1] - xs[i]; a, b = r.integers(0, n, 2); iy, ix = (np.arange(H) + a) % n, (np.arange(W) + b) % n
            if turn and r.random() < .5: iy = iy[::-1]
            if turn and r.random() < .5: ix = ix[::-1]
            p = rgb[np.ix_(iy, ix)]; q = h[np.ix_(iy, ix)]; t = 1 + tone * r.normal(); w = 1 + tone * .35 * r.normal(); p = p * np.array([t * w, t, t / w]); X = (np.arange(W) + xs[i] + off) % n; Y = np.arange(ys[j], ys[j + 1])
            d = np.minimum(np.minimum(np.arange(H), np.arange(H)[::-1])[:, None], np.minimum(np.arange(W), np.arange(W)[::-1])[None, :]); k = np.clip(1 - (d + .5) / (joint * n / 2 + .5), 0, 1); oc[np.ix_(Y, X)] = p; oh[np.ix_(Y, X)] = q; J[np.ix_(Y, X)] = k
    J = soft(J, .45); return oc * (1 - groove * np.clip(J, 0, 1))[..., None], oh - .55 * J, J

def save(d, name, rgb, h, gloss=None):
    rgb = rgb * (.5 / rgb.mean((0, 1)))
    a = np.clip((gloss if gloss is not None else np.full(h.shape, .5)), 0, 1)
    Image.fromarray((np.dstack([np.clip(rgb, 0, 1), a]) * 255 + .5).astype(np.uint8)).save(f'{d}/{name}.rgba.png'); Image.fromarray((np.clip(rgb, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{d}/{name}.col.png'); Image.fromarray((np.clip(h, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{d}/{name}.hgt.png')
    gy, gx = np.roll(h, -1, 0) - np.roll(h, 1, 0), np.roll(h, -1, 1) - np.roll(h, 1, 1); nn = np.dstack([-gx * 2.2, gy * 2.2, np.ones_like(h)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True); Image.fromarray(((nn * .5 + .5) * 255 + .5).astype(np.uint8)).save(f'{d}/{name}.nor.png')

def main(d):
    os.makedirs(d, exist_ok=True); N = 1024
    c, h = lime(N, 3.0, 11); s, q, J = cut(c, h, 2, 4, .0016, .03, 5, shift=1); save(d, 'stone', s, q, .30 - .25 * J)
    c, h = lime(N, 3.0, 23, .45); s, q, J = cut(c, h, 1, 2, .0014, .018, 6, turn=False, groove=.3); J[:, :4] = J[:, -4:] = 0; save(d, 'flute', c * (1 - .3 * np.clip(J.max(1), 0, 1))[:, None, None], h - .5 * J.max(1)[:, None], np.full_like(h, .3))
    N = 2048; c, h = lime(N, 4.8, 37, .8); v = np.exp(-np.abs(noise(N, 2, 24, 41, slope=1.3)) * 9) * .028; c = c - v[..., None]; s, q, J = cut(c, h * .25 + .5, 5, 5, .0005, .035, 7, groove=.42)
    wear = soft(noise(N, 2, 30, 43), 3); save(d, 'floor', s, q, np.clip(.86 + .05 * wear - .7 * J - .25 * np.clip(.52 - q * 1.0, 0, 1), 0, 1))
    c, h = lime(N, 4.8, 53, .6); s, q, J = cut(c, h, 4, 8, .0009, .05, 8, shift=1, groove=.5); stain = soft(noise(N, 2, 14, 59), 2); save(d, 'porch', s * (1 - .025 * np.clip(stain, 0, 3))[..., None], q, np.clip(.42 + .06 * stain - .4 * J, 0, 1))
    c, h = lime(512, .6, 71, .5); save(d, 'grain', c, h)
if __name__ == '__main__': main(sys.argv[1])
