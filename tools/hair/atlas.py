"""Hair, step 2: the picture every strand in the game is cut from (game/characters/hair/strands.jpg).

Eight tall strips side by side. Each is drawn strand by strand: hairs gather into clumps 2 to 5 mm wide, clumps cross a little,
narrow toward the tip and end at different lengths, as a real lock does. Three numbers a pixel, no transparency channel, so it
can be an ordinary JPEG:
  red    how light the strand is, and how deep it lies among its neighbours (a gap between clumps is dark)
  green  the strand's own number, the same from root to tip: its shade, its shine a little up or down, and whether it is grey
  blue   how much of the pixel is hair
Strips: 0 and 1 full locks, 2 a loose lock with gaps, 3 a thin wisp, 4 combed hair without ends (repeats along its length),
5 one strand of a braid (repeats), 6 a few separate short hairs with skin between them (beards, a close crop, the ends of
curls: a strip of hairs packed side by side reads as a leaf), 7 a woven band (repeats; green picks the thread's colour).
beard.jpg is for beards (styles/young-beard.py): sixteen tufts, two rows of eight, each seven millimetres of skin with some eight coarse hairs rooted all
along it, every one with its own bend, thickness and length, so that between them one sees through.
  python tools/hair/atlas.py <out folder> [beard]                                              (numpy, scipy, Pillow)"""
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as GF, gaussian_filter1d as G1
W, H, C, SS = 1024, 1024, 8, 2
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def wander(r, n, size, loop=False):
    """n smooth curves down the strip, about -1 to 1; size is how much of the strip one bend takes"""
    k = max(int(round(1 / size)), 2); p = r.normal(0, .62, (n, k + 3)); x = np.linspace(0, k, H, endpoint=not loop)
    if loop: p[:, k:k + 3] = p[:, :3]
    i = np.minimum(x.astype(int), k - 1 if not loop else k - 1 + 0); f = x - i; f = f * f * (3 - 2 * f); return p[:, i] * (1 - f) + p[:, i + 1] * f


def strip(seed, clumps, per, spread, cw, tip, start=(0, .02), end=(.86, 1.), stray=10, loop=False, twist=0., thick=(1.5, 2.5), gather=.75, soft=0.):
    """one strip. clumps: how many, per: hairs in each, spread: how much of the width they fill, cw: a clump's half width,
    tip: how much a clump narrows to its end, start/end: where hairs begin and stop, along the strip"""
    r = np.random.default_rng(seed); w = W // C * SS; v = np.linspace(0, 1, H); mid = (np.arange(clumps) + .5) / clumps * 2 - 1; r.shuffle(mid) if clumps > 3 else None; mid = mid * spread + r.normal(0, .05, clumps)
    cen = mid[:, None] * (1 - S(.45, 1.05, v)[None] * tip * .55 * (not loop)) + wander(r, clumps, .30, loop) * .075 + wander(r, clumps, .11, loop) * .018; ce = r.uniform(*end, clumps) if not loop else np.full(clumps, 2.); zc = r.uniform(0, 1, clumps); tc = r.normal(0, .10, clumps)
    X, A, R, G, Z = [], [], [], [], []
    for c in range(clumps):
        n = int(per * r.uniform(.8, 1.2)); o = r.normal(0, .48, n).clip(-1.1, 1.1); nar = 1 - gather * S(.35, 1., v / min(ce[c], 1.0)) if not loop else np.ones(H)
        ph = o[:, None] * np.cos(twist * v * 6.283)[None] + np.sqrt(np.maximum(1 - o ** 2, 0))[:, None] * np.sin(twist * v * 6.283)[None] * .8 if twist else o[:, None] * np.ones(H)
        X.append(cen[c] + ph * cw * r.uniform(.85, 1.15) * nar + wander(r, n, .22, loop) * .016 + wander(r, n, .05, loop) * .004); s0 = r.uniform(*start, n); s1 = (ce[c] - np.abs(r.normal(0, .07, n))) if not loop else np.full(n, 9.)
        A.append(S(0, .02, v[None] - s0[:, None] + .001) * (1 - S(-.10, 0, v[None] - s1[:, None])) if not loop else np.ones((n, H))); R.append((.80 + tc[c] + r.normal(0, .085, n)).clip(.45, 1.)); G.append(r.random(n)); dep = 1 - (ph if twist else o[:, None]) ** 2 * .55; Z.append(zc[c] * .55 + dep * .45 + r.normal(0, .05, (n, 1)) + (0 if not twist else 0))
    if stray:
        n = stray; X.append(r.uniform(-spread * 1.05, spread * 1.05, n)[:, None] + wander(r, n, .4, loop) * .16 + wander(r, n, .1, loop) * .02); s0 = r.uniform(*start, n); s1 = r.uniform(.55, 1.02, n) if not loop else np.full(n, 9.); A.append((S(0, .03, v[None] - s0[:, None] + .001) * (1 - S(-.16, 0, v[None] - s1[:, None]))) * .9 if not loop else np.ones((n, H)) * .9); R.append(r.uniform(.8, 1., n)); G.append(r.random(n)); Z.append(np.full((n, H), 1.12))
    X = np.concatenate(X); A = np.concatenate(A); R = np.concatenate(R); G = np.concatenate(G); Z = np.concatenate([np.broadcast_to(z, (len(z), H)) for z in Z]); o = np.argsort(Z.mean(1)); th = r.uniform(*thick, len(X)); th[-stray:] = 1.6 if stray else th[-stray:]
    im = np.zeros((H, w, 4)); im[..., 0] = .5; im[..., 1] = .5; rows = np.arange(H)
    for s in o:
        x = (X[s] * .5 + .5) * (w - 10) + 5; b = np.floor(x - 2.5).astype(int); hw = th[s] * .5 * (.35 + .65 * np.sqrt(np.clip(A[s], 0, 1)))
        for k in range(6):
            i = b + k; ok = (i >= 1) & (i < w - 1); a = np.clip(hw + .5 - np.abs(i + .5 - x), 0, 1) * np.clip(A[s] * 1.6, 0, 1); a = np.where(ok, a, 0)[:, None]; i = np.clip(i, 0, w - 1); im[rows, i] = im[rows, i] * (1 - a) + a * np.stack([np.full(H, R[s]), np.full(H, G[s]), np.ones(H), Z[s]], 1)
    z = im[..., 3]; cov = im[..., 2]; md = 'wrap' if loop else 'nearest'; deep = np.clip(GF(z, (5, 9), mode=md) / np.maximum(GF(cov, (5, 9), mode=md), .05) * cov - z, -.2, .6); im[..., 0] *= np.clip(1 - 1.25 * deep, .30, 1.12)
    out = im[:, :, :3].reshape(H, w // SS, SS, 3); a = out[..., 2:3]; col = (out[..., :2] * (a + 1e-3)).sum(2) / (a + 1e-3).sum(2); return np.concatenate([col, a.mean(2)], 2)


def singles(seed, n, thick, start=(0, .16), end=(.52, 1.), bend=.10, wave=.030, tufts=4):
    """a few hairs, each on its own: round, a little crooked, beginning and ending where it likes, with gaps between. Four such tufts stand one
    above the other, each a quarter of the strip: a hair a centimetre long needs no more, and squeezed any further it blurs into a stroke"""
    return np.concatenate([tuft(seed + k, n, thick, start, end, bend, wave, W // tufts) for k in range(tufts)])


def tuft(seed, n, thick, start, end, bend, wave, H):
    r = np.random.default_rng(seed); w = W // C * SS; v = np.linspace(0, 1, H); at = (np.arange(n) + .5 + r.normal(0, .22, n)) / n * 1.74 - .87; X = at[:, None] + wander(r, n, .55)[:, ::1024 // H] * bend + wander(r, n, .16)[:, ::1024 // H] * wave; x0 = np.arange(w) + .5; im = np.zeros((H, w, 3)); im[..., :2] = .5
    for k in r.permutation(n):
        a, b = r.uniform(*start) + .015, r.uniform(*end) - .015; th = r.uniform(*thick) * .5 * (S(a - .012, a + .035, v) * (.30 + .70 * np.sqrt(np.clip((b - v) / (b - a) * 1.6, 0, 1)))); x = (X[k].clip(-.93, .93) * .5 + .5) * w; q = np.abs(x0[None] - x[:, None]); c = np.clip(th[:, None] + .5 - q, 0, 1) * ((v > a) & (v < b))[:, None]
        tone = r.uniform(.70, .98) * (.62 + .38 * np.sqrt(np.clip(1 - (q / np.maximum(th, .6)[:, None]) ** 2, 0, 1))); g = r.random(); im = im * (1 - c[..., None]) + c[..., None] * np.stack([tone, np.full_like(tone, g), np.ones_like(tone)], 2)
    out = im.reshape(H, w // SS, SS, 3); a = out[..., 2:3]; col = (out[..., :2] * (a + 1e-3)).sum(2) / (a + 1e-3).sum(2); return np.concatenate([col, a.mean(2)], 2)


def band():
    """a tablet-woven strap: warp-faced rows with small raised diamonds; green picks the thread"""
    w = W // C; y, x = np.mgrid[0:H, 0:w]; u = (x + .5) / w * 2 - 1; q = np.abs(u); n = 34; cx = (x / w * n) % 1; row = y / 8.; cy = (row + (np.floor(x / w * n) % 2) * .5) % 1
    cord = np.sqrt(np.clip(1 - (cx * 2 - 1) ** 2, 0, 1)); hump = np.sqrt(np.clip(1 - (cy * 2 - 1) ** 2, 0, 1)); tone = (.42 + .58 * cord * (.45 + .55 * hump)) * (1 + np.random.default_rng(4).normal(0, .05, (H, w)))
    p = (y / 128) % 1; dia = np.abs(p - .5) * 2 + np.abs(((u * 1.7 + 1) % 2) - 1) * 1.0; fig = ((dia > .82) & (dia < 1.12) | (dia < .32)) & (q < .62); edge = (q > .70) & (q < .80); idx = np.where(fig | edge, .92, np.where(q > .86, .55, .08))
    cov = S(1.0, .965, q); return np.stack([tone.clip(0, 1), idx, cov], 2)


def beard(out, hairs=(7, 11), mm=7., SS=4):
    """coarse separate hairs: a tenth of a millimetre and more thick at the skin, finer toward the tip, a few of them broken off short"""
    w, h = W // C, W // 4; im = np.zeros((h * 2, W, 3)); im[..., :2] = .5; r = np.random.default_rng(1500); v = (np.arange(h) + .5) / h; k = v[:, None]
    for cell in range(16):
        n = r.integers(*hairs); acc = np.zeros((h, w * SS, 3)); acc[..., :2] = .5; x0 = np.arange(w * SS) + .5; at = ((np.arange(n) + .5 + r.uniform(-.42, .42, n)) / n * .80 + .10)
        for q in r.permutation(n):
            lean = r.normal(0, .10); bow = r.normal(0, .07); ph = r.uniform(0, 6.283); x = at[q] + lean * v ** 1.2 + bow * np.sin(3.1416 * v) + .010 * np.sin(ph + v * r.uniform(5, 11)); over = np.maximum(np.maximum(.045 - x.min(), x.max() - .955), 0); x = x + (over if x.min() < .045 else -over); a, b = r.uniform(.012, .075), r.choice([r.uniform(.78, .985), r.uniform(.40, .75)], p=[.72, .28]); s = np.clip((v - a) / (b - a), 0, 1)
            half = r.uniform(.050, .078) / mm * w * SS * (1 - .62 * s ** 1.8) * S(0, .05, s + .012) * ((v > a) & (v < b)); d = np.abs(x0[None] - x[:, None] * w * SS); c = np.clip(half[:, None] + .5 - d, 0, 1) * (half[:, None] > 0); tone = r.uniform(.72, 1.) * (.58 + .42 * np.sqrt(np.clip(1 - (d / np.maximum(half, .6)[:, None]) ** 2, 0, 1))); g = r.random(); acc = acc * (1 - c[..., None]) + c[..., None] * np.stack([tone, np.full_like(tone, g), np.ones_like(tone)], 2)
        o = acc.reshape(h, w, SS, 3); a = o[..., 2:3]; col = (o[..., :2] * (a + 1e-3)).sum(2) / (a + 1e-3).sum(2); y, x = cell // 8 * h, cell % 8 * w; im[y:y + h, x:x + w] = np.concatenate([col, a.mean(2)], 2)
    # round every hair its own colour runs on, or the smaller pictures of it would mix in grey
    from scipy.ndimage import distance_transform_edt; j = distance_transform_edt(im[..., 2] < .25, return_indices=True)[1]; im[..., :2] = im[j[0], j[1], :2]; im = (np.clip(im, 0, 1) * 255 + .5).astype('u1'); Image.fromarray(im).save(out + '/beard.jpg', quality=88, subsampling=0, optimize=True); Image.fromarray(im).resize((W // 2, h), Image.LANCZOS).save(out + '/beard-512.jpg', quality=88, subsampling=0, optimize=True); print('beard: hair covers', (im[..., 2].mean() / 255).round(3), [os.path.getsize(f'{out}/beard{k}.jpg') // 1024 for k in ('', '-512')], 'KB')


def main(out):
    a = [strip(11, 9, 26, .74, .150, .5, stray=9, start=(0, .055)), strip(23, 7, 32, .70, .170, 1., stray=12, start=(0, .055), end=(.80, 1.)), strip(37, 8, 15, .80, .115, .35, stray=14, start=(0, .07), end=(.70, 1.)), strip(41, 3, 13, .34, .110, .9, stray=8, start=(0, .05), end=(.80, 1.)),
         strip(53, 11, 24, .90, .125, 0, stray=16, loop=True), strip(67, 6, 80, .46, .300, 0, stray=14, loop=True, twist=1.), singles(71, 12, (7.0, 11.0), start=(0, .10), end=(.62, 1.)), band()]
    im = np.concatenate(a, 1); im = (np.clip(im, 0, 1) * 255 + .5).astype('u1'); Image.fromarray(im).save(out + '/strands.jpg', quality=90, subsampling=0); Image.fromarray(im).resize((512, 512), Image.LANCZOS).save(out + '/strands-512.jpg', quality=90, subsampling=0); return im


if __name__ == '__main__' and sys.argv[2:] == ['beard']: beard(sys.argv[1])
elif __name__ == '__main__': im = main(sys.argv[1]); print(im.shape, 'filled', [(im[:, k * 128:(k + 1) * 128, 2].mean() / 255).round(2) for k in range(8)])
