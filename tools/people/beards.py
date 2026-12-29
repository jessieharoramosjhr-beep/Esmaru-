"""A beard painted on the skin hair by hair, for anyone: the way it was done for Gil (cast/gil.py), with every number his face had of its own turned into an option.
Short hair nearest the skin is never seen well enough as geometry, and never does without it either: where a beard thins out on cheek, lip and throat these painted hairs are all there is,
so it stops in single hairs and not in an edge. Under a longer beard they are the shade between its roots; alone they are stubble of any age up to a week or so.

Used from marks() in a cast file:   import beards;  beards.beard(M, K, BEARD, SKIN['tone'], ...)      M, K: the painter (../skin.py)
BEARD is the dict that the hair itself is grown from as well (../../hair/styles: beard=BEARD of forward-crop, round-beard, clipped-grey-beard, black-bar-moustache), so paint and hair agree:
  x, y    its upper line: height (metres, on the head every face is made on) by distance from the middle of the face
  soft    how far below that line it is still thinning out, metres: (at the lip, on the cheek)
  low     where it ends on the throat, metres: 1.386 is under the jaw, 1.372 a hand lower, .3 a neck grown over
  grey    how much of it has gone grey, 0 to 1; with GREY (where a beard greys first) the chance for every single hair
  part    None, or 'lip' (only the moustache), 'chin' (only what grows below the mouth), 'jaw' (without the moustache)
  bare    how thin it stays under the corners of the mouth, 0 to 1 (.55); most men have two bare spots there, a thick beard none
beard(): long: the hairs' length, metres (.0009 a day's shadow, .0025 three days, .006 Gil); n: how many, on the whole face; dense: how thick it stands, 1 as Gil's; shade: how dark the skin between
them gets (.78 Gil; a white beard hardly darkens skin: .25); col, white: the two colours, linear; tone: the skin's own colour as in SKIN; grey: spots [(x, y, wide, high, share), ...] or a function
(x, y, z) -> share, or a number for the same everywhere; zone: another function (x, y, z) -> 0 to 1 instead of thick(); wild: how much each goes its own way.
With Gil's own numbers it paints Gil's face to the byte (checked: tools/people/beards.py itself, run as a program)."""
import numpy as np
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
LINE = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4565, 1.4550, 1.4605, 1.4750, 1.4950, 1.5150, 1.5180], soft=(.0030, .0165), low=1.386, grey=0.)      # a grown man's full beard, let grow
GREY = [(0., 1.412, .0165, .0150, 1.), (.0235, 1.4275, .0065, .0085, .42), (.0520, 1.448, .0120, .0140, .10)]      # where it greys first: the chin, beside it under the corners of the mouth, a few before the ears


def moustache(x, y, z): return (y > 1.4475) & (np.abs(x) < .034) & (z > .03)


def thick(x, y, z, b):
    """how close the beard stands at a point of the face (0..1)"""
    b = {**LINE, **b}; ax = np.abs(x); s = np.interp(ax, [.020, .042], b['soft']); d = 1 - S(-s * .85, s * .25, y - np.interp(ax, b['x'], b['y'])); d = d * S(b['low'], b['low'] + .015, y) * S(-.035, -.012, z) * (1 - S(.0700, .0745, ax)); d = d * (1 - b.get('bare', .55) * np.exp(-(((ax - .0180) / .0045) ** 2 + ((y - 1.4285) / .0040) ** 2))) * (1 - .40 * np.exp(-((ax / .0024) ** 2)) * S(1.4495, 1.452, y))
    p = b.get('part'); return d if p is None else d * dict(lip=lambda: S(1.4395, 1.4425, y + .10 * (ax - .024).clip(0)) * (1 - S(.0300, .0365, ax)) * (z > .03), chin=lambda: (1 - S(1.4330, 1.4365, y)) * (1 - S(.0230, .0290, ax)), jaw=lambda: 1 - S(1.4395, 1.4425, y) * (1 - S(.0300, .0365, ax)) * (z > .03))[p]()


def greyness(x, y, z, grey=GREY):
    """the chance that a hair rooted there has gone grey, before the beard's own `grey` is applied"""
    if callable(grey): return grey(x, y, z)
    if np.isscalar(grey): return np.full(np.shape(x), float(grey))
    return sum(w * np.exp(-((np.abs(x) - u) / p) ** 2 - ((y - v) / q) ** 2) for u, v, p, q, w in grey)


def beard(M, K, b, tone, long=.0062, n=21000, shade=.78, col=(.024, .0145, .0095), white=(.30, .27, .23), seed=5, dense=1., grey=GREY, zone=None, wild=.20, bold=1.):
    """paint it: M, K the painter; b the beard (above). Returns how close it stands at every painted point, for whatever else a face needs of it.
    bold: how thick a painted hair is (1 = fine). Many fine ones run together into a grey haze; a black, coarse beard is fewer hairs, each of them seen (Halen Reed's)"""
    a = M.a; r = np.random.default_rng(seed); W, m, P, N = a['S'], a['m'], a['P'], a['N']; b = {**LINE, **b}; dens = (thick(a['x'], a['y'], a['z'], b) if zone is None else zone(a['x'], a['y'], a['z'])) * (1 - K.S(.02, .30, a['lip'])) * a['sk']; dens = dens if dense == 1. else (dens * dense).clip(0, 1)
    g = np.zeros((W, W, 3)); g[m] = P; dv, du = np.gradient(g, axis=0), np.gradient(g, axis=1); no = np.zeros((W, W, 3)); no[m] = N; f = np.zeros((W, W)); f[m] = dens; ij = np.argwhere(m); under = (P[:, 1] > 1.4475) & (np.abs(P[:, 0]) < .034) & (P[:, 2] > .03)
    p = np.where(dens > .03, dens, 0) * (1 + .45 * K.noise3(P, .0045, 51)).clip(.2) * (1 + 1.2 * under) / np.maximum(a['ppm'], 1.5) ** 2; i = r.choice(len(P), n, p=p / p.sum()); at = ij[i] + r.random((n, 2)); x, y, z = P[i].T; sg = np.where(x < 0, -1., 1.); pale_ = r.random(n) < b['grey'] * greyness(x, y, z, grey)
    lip = (y > 1.4475) & (np.abs(x) < .034) & (z > .03); chin = np.exp(-(np.abs(x) / .026) ** 2) * (y < 1.436); low = 1 - K.S(1.392, 1.408, y); burn = K.S(1.456, 1.472, y) * (np.abs(x) > .05); v = np.where(lip[:, None], np.stack([sg * .95, 0 * x - .70, 0 * x + .10], 1), np.stack([sg * .10 - x * 2.5, 0 * x - 1, .20 + .55 * chin + .35 * low - .30 * burn], 1)) + r.normal(0, wild, (n, 3)); bend = r.normal(0, .5, n); L = long * r.uniform(.45, 1.15, n) * np.where(lip, .85, 1) * (.55 + .45 * dens[i]); dark = r.uniform(.45, 1., n); steps = 44; ink, pale = np.zeros((W, W)), np.zeros((W, W))
    far = np.sqrt(np.maximum((dv[m] ** 2).sum(1), (du[m] ** 2).sum(1))); fine = 1 - K.S(.00024, .00040, far); clear = 1 - K.S(.02, .30, a['lip'])
    for t in np.linspace(0, 1, steps):                                                 # every hair one step on, along the skin
        c = at.astype(int).clip(1, W - 2); ok = K.S(.02, .20, f[c[:, 0], c[:, 1]]); A, B, nn = dv[c[:, 0], c[:, 1]], du[c[:, 0], c[:, 1]], no[c[:, 0], c[:, 1]]; w = v + np.cross(nn, v) * (bend * (t - .5))[:, None]; w = w - nn * (w * nn).sum(1)[:, None]; w = w / (np.linalg.norm(w, axis=1)[:, None] + 1e-9) * (L / (steps - 1))[:, None]; aa, bb, ab, aw, bw = (A * A).sum(1), (B * B).sum(1), (A * B).sum(1), (A * w).sum(1), (B * w).sum(1); q = aa * bb - ab * ab; q = np.where(q > 1e-16, q, np.inf); s = np.stack([(bb * aw - ab * bw) / q, (aa * bw - ab * aw) / q], 1).clip(-3, 3); o = np.floor(at - .5).astype(int).clip(0, W - 2); u = at - .5 - o; k = dark * ok * (1 - .55 * t ** 2)
        for lay, who in ((ink, ~pale_), (pale, pale_)): [np.maximum.at(lay, (o[who, 0] + i0, o[who, 1] + j0), (k * (u[:, 0] if i0 else 1 - u[:, 0]) * (u[:, 1] if j0 else 1 - u[:, 1]))[who]) for i0 in (0, 1) for j0 in (0, 1)]
        at = (at + s * (ok > 0)[:, None]).clip(1, W - 2)
    M.c += (dens * shade * (1 + .7 * (1 - fine)))[:, None] * [-.62, -.60, -.56]; c = np.array(tone) / 255.; c = ((c + .055) / 1.055) ** 2.4
    for lay, tone_ in ((ink, col), (pale, white)): k = (np.clip(K.GF(lay, .38 * bold)[m] * 1.45 * bold ** 1.6, 0, 1) * fine * clear)[:, None] * .92; M.c += np.log((c * (1 - k) + np.array(tone_) * k) / c); M.H += .05 * k[:, 0]
    M.R += .10 * dens; return dens


def crown(M, K, at, r, long=.005, n=9000, seed=9, dense=1., soft=4., shade=.36, col=(.030, .020, .014), white=(.30, .27, .23), grey=0., tone=(172, 122, 90)):
    """the regrowth on a shaved crown (../../hair/styles/tonsure.py), painted the same way: at, r: the middle of the circle (a direction from the middle of the skull) and its size, degrees; grey: a share. Where the skin's
    picture is too coarse for a hair (on most crowns: over .4 mm to a point) this is the shade of the stubble only; the hairs themselves are tonsure.py's"""
    a = M.a; c0 = np.array([0, 1.502, -.0143]); q = a['P'] - c0; q = q / np.linalg.norm(q, axis=1)[:, None]; d = np.degrees(np.arccos(np.clip(q @ np.asarray(at), -1, 1))); inside = 1 - S(r - soft, r + soft, d + 1.8 * K.noise3(a['P'], .012, 53) + 1.2 * K.noise3(a['P'], .004, 54)); inside = inside * (.82 + .30 * K.noise3(a['P'], .0032, 55)).clip(.3, 1.2)
    return beard(M, K, dict(grey=1.), tone, long, n, shade, col, white, seed, dense, float(grey), lambda x, y, z: inside, .5)


if __name__ == '__main__':
    # Gil's face painted by his own file and by this one, compared:   python tools/people/beards.py <folder with lisuna.npz, gil.npz> [<his skin.png>]
    import os, sys, tempfile, hashlib; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'leads')]; import skin as K; from cast import CAST; g = CAST['gil']; f = sys.argv[1]; z, p = (np.load(f'{f}/{n}.npz', allow_pickle=True) for n in ('lisuna', 'gil')); own, out = g.beard, []
    for how in (own, lambda M, K_: beard(M, K_, g.BEARD, g.SKIN['tone'], grey=g.GREY_AT)):
        g.beard = how; d = tempfile.mkdtemp(); K.paint(z, d, K.person('gil', p), f'{f}/lisuna.npz') if False else K.paint(z, d, K.person('gil', p, lambda P, *_: np.zeros(len(P))), f'{f}/lisuna.npz'); out.append([hashlib.md5(open(f'{d}/{n}.png', 'rb').read()).hexdigest() for n in ('skin', 'skin-n')]); print(out[-1])
    g.beard = own; print('the same to the byte' if out[0] == out[1] else 'NOT THE SAME'); sys.exit(out[0] != out[1])
