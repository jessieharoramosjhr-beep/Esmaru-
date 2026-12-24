"""Lisuna, step 4: the picture of her body below the neck, 1024 square (work/skin/body.png).

The same skin as her face (one tone, one set of slow changes in blood and pigment, so the neck shows no line), browner where
the sun falls, darker and redder at elbows, knees, knuckles and toes, a few light freckles on the shoulders. The band and
briefs she was supplied in are painted as plain undyed cloth: they are her permanent base layer, and every outfit goes over
them (Jessie, 24 Dec 2026).
  python tools/leads/body_skin.py <work.npz> <out folder>"""
import sys
from leadkit import *
from lisuna_skin import noise3, lin, srgb, S, GF, SKIN, Image, cKDTree
g3 = lambda P, c, r: np.exp(-(((P - np.array(c)) / np.array(r)) ** 2).sum(1))


def base_layer(P):
    """1 on the band and the briefs, with a soft edge of about a millimetre; and how far inside the edge (metres)"""
    x, y, z = P.T; ax = np.abs(x); back = S(.02, -.06, z)
    band = np.minimum(1.250 - .008 * back - y, y - (1.157 - .020 * back)); band = np.where(ax < .150, band, -.01)
    f = np.clip(ax / .175, 0, 1); leg = np.where(back > .5, .800 + .135 * f ** 1.5, .822 + .112 * f ** .8); briefs = np.minimum(.968 + .012 * f - y, y - leg); briefs = np.where((ax < .175) & (y > .78), briefs, -.01)
    d = np.maximum(band, briefs); return S(-.0008, .0008, d), d


def main(work, out, W=2048):
    rng = np.random.default_rng(1479); z = np.load(work, allow_pickle=True); P0, I, UV, part, N0, ao0 = (z[k] for k in ('P', 'I', 'UV', 'part', 'N', 'ao')); sel = (part[I] == 1).all(1); limb = z['W'][:, [3, 4, 5, 6, 18, 19, 20, 21]].sum(1)   # the forearms hang beside the briefs: no cloth on them
    im, m = raster(UV, I[sel], W, W, np.concatenate([P0, N0, ao0[:, None], limb[:, None]], 1)); Q = im[m].astype(float); P, N, ao, limb = Q[:, :3], Q[:, 3:6], Q[:, 6], Q[:, 7]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; x, y, zz = P.T; ax = np.abs(x)
    J = sum(np.square(np.gradient(im[..., c].astype(float))).sum(0) for c in range(3)); ppm = np.clip(1 / np.sqrt(np.maximum(J / 2, 1e-12)) / 1000, .2, 3)[m]
    # the same slow changes as her face (lisuna_skin.py), then the body's own
    blood, pig = noise3(P, .011, 1) * .6 + noise3(P, .0045, 2) * .4, noise3(P, .016, 3) * .5 + noise3(P, .0025, 4) * .3 + noise3(P, .0011, 5) * .2; col = np.log(lin(SKIN)) + blood[:, None] * [.018, -.030, -.026] + pig[:, None] * [-.020, -.034, -.045]
    col += S(1.27, 1.33, y)[:, None] * [-.035, -.045, -.05]; wide = noise3(P, .07, 31); col += wide[:, None] * [-.018, -.035, -.045]
    arm = S(.150, .175, ax) * S(.76, .80, y); outer = np.clip(N[:, 0] * np.sign(x) * .8 + N[:, 1] * .5 - N[:, 2] * .2, -1, 1); sun = np.maximum(arm * (.45 + .55 * outer), S(1.23, 1.30, y) * .5 * (.5 + .5 * N[:, 1])); col += sun[:, None] * [-.075, -.105, -.115]; col += (arm * np.clip(-outer, 0, 1) * .8)[:, None] * [.05, .06, .06]
    rub = np.zeros(len(P)); toe = np.zeros(len(P))
    for s in (-1, 1): rub += g3(P, (s * .186, 1.016, -.038), (.030, .026, .026)) + .8 * g3(P, (s * .124, .437, .045), (.040, .036, .04)) + .5 * g3(P, (s * .14, .085, -.06), (.03, .03, .03))
    toe = S(.09, .13, zz) * (1 - S(.03, .05, y)); col += rub[:, None] * [-.11, -.20, -.21] + toe[:, None] * [-.02, -.13, -.11]; sole = (1 - S(.012, .030, y)) * S(.4, .8, -N[:, 1]); col += sole[:, None] * [.14, .10, .12]
    # freckles on the shoulders and upper chest, faint
    w = np.clip(S(1.22, 1.28, y) * (.35 + .65 * N[:, 1]) + S(.15, .17, ax) * S(1.10, 1.26, y) * .5, 0, 1) * (ao > .3); idx = np.argwhere(m); F = np.zeros((W, W))
    for i in rng.choice(len(P), 420, p=w / w.sum()):
        a, b = idx[i]; r = max(rng.uniform(.25, .75) * ppm[i], .45); h = int(np.ceil(r * 2.5)) + 1; A, B = np.mgrid[-h:h + 1, -h:h + 1]; a0, b0 = a - h, b - h
        if a0 >= 0 and b0 >= 0 and a0 + 2 * h + 1 <= W and b0 + 2 * h + 1 <= W: q = F[a0:a0 + 2 * h + 1, b0:b0 + 2 * h + 1]; np.maximum(q, rng.uniform(.10, .5) * (1 - S(.2, 1.7, np.hypot(A, B) / r)), out=q)
    col += F[m][:, None] * [-.26, -.42, -.52]
    # the base layer: undyed cloth, a turned hem, and the thin shade it throws on the skin beside it
    k, d = base_layer(P); k = k * (limb < .5); d = np.where(limb < .5, d, -.01); near = np.exp(-np.clip(-d, 0, 1) / .0025) * (1 - k); col += near[:, None] * [-.16, -.26, -.26]
    weave = noise3(P * [1, .12, 1], .0016, 41) * .5 + noise3(P * [.12, 1, .12], .0016, 42) * .5; fold = noise3(P * [1, .35, 1], .03, 43); hem = np.exp(-((d - .0055) / .0009) ** 2); cloth = np.log([.50, .435, .34]) + weave[:, None] * .10 + fold[:, None] * .10 - hem[:, None] * .22
    col = col * (1 - k[:, None]) + cloth * k[:, None]
    C = np.zeros((W, W, 3)); C[m] = np.exp(col); Image.fromarray((np.clip(srgb(grow(C, m)), 0, 1) * 255 + .5).astype('u1')).save(out + '/body.png'); print('body picture', m.mean().round(2), 'of the square used,', np.median(ppm).round(2), 'px/mm, mean skin', (srgb(np.exp(col[k < .1]).mean(0)) * 255).round())


if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
