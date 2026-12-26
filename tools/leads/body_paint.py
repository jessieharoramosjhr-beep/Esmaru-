"""The picture of Lisuna's body below the neck:   python tools/leads/body_paint.py   ->  game/characters/lisuna/body-skin.jpg, body-skin-1k.jpg

Why (Jessie, 25 Dec 2026): "Make sure that any skin that shows has that photo realism to it". The old picture was one brown with faint clouds.
What a photograph of skin shows and this paints, point by point over her body (so nothing breaks where the picture's pieces meet):
  slow changes      blood and brown pigment vary over centimetres and millimetres, each its own way; browner where the sun falls (a girl who lives outdoors: shoulders,
                    outer arms, shins, feet), paler and yellower inside the arms and over the belly
  under the skin    veins, blue-green and soft, at the bend of the elbow, inside the forearm, over the feet and behind the knees; a faint net of blood in the thighs and arms
  on the skin       moles, freckles on the shoulders, short fine hair along the outer forearm and the shin, the dots it grows from
  use               creases at the bend of the elbow and behind the knee, thick folded skin over the elbow and knee, darker there; old scars of a climber's life: thorn lines on
                    a forearm, a shin, a knee
Darker is also deeper: the skin shader (055zzz7a, uSkin) reads the fine relief of creases and hairs out of this picture's own light and dark.
The undyed band and briefs she wears under everything (Jessie, 24 Dec 2026: her permanent base layer) stay, the band cut lower so it never shows over a top.
Sources for how skin looks: docs/LISUNA-BODY.md."""
import os, sys
import numpy as np
from leadkit import raster, grow
from lisuna_skin import noise3, lin, srgb, S, SKIN, Image
from body_shape import read
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + '/../../game/characters/lisuna') + '/'; W = 2048
g3 = lambda P, c, r: np.exp(-(((P - np.array(c)) / np.array(r)) ** 2).sum(1))


def base_layer(P, limb):
    """how far inside the edge of the band or the briefs (metres; less than nothing outside)"""
    x, y, z = P.T; ax = np.abs(x); back = S(-.02, .06, z)
    band = np.minimum(1.2020 - .004 * back - y, y - (1.158 + .002 * back)); f = np.clip(ax / .165, 0, 1); leg = np.where(back > .5, .795 + .115 * f ** 1.5, .812 + .100 * f ** .8); briefs = np.minimum(.930 + .010 * f - y, y - leg); briefs = np.where(y > .76, briefs, -.01)
    return np.where(limb < .5, np.maximum(band, briefs), -.01)


def seg(P, pts):
    """distance to a line through pts"""
    d = np.full(len(P), 9.); pts = np.array(pts, float)
    for p, q in zip(pts[:-1], pts[1:]): u = q - p; f = np.clip((P - p) @ u / (u @ u), 0, 1)[:, None]; d = np.minimum(d, np.linalg.norm(P - p - f * u, axis=1))
    return d


def main():
    rng = np.random.default_rng(1479); G = np.array([-1., 1., -1.]); L, raw, V, I = read(OUT); h = L['parts']['body']['head'] // 3; P0 = V[:, :12].copy().view('<f4').astype(float) * G; N0 = V[:, 12:15].copy().view('i1') / 127. * G; a0 = V[:, 15].copy().view('i1') / 127.; UV = V[:, 16:20].copy().view('<u2') / 65535.; UV = np.c_[UV[:, 0], 1 - UV[:, 1]]; J, Wt = V[:, 20:24], V[:, 24:28] / 255.; limb0 = (np.isin(J, (3, 4, 5, 6, 18, 19, 20, 21)) * Wt).sum(1)
    im, m = raster(UV, I[h:], W, W, np.concatenate([P0, N0, a0[:, None], limb0[:, None]], 1)); Q = im[m].astype(float); P, N, ao, limb = Q[:, :3], Q[:, 3:6], Q[:, 6], Q[:, 7]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; x, y, z = P.T; ax = np.abs(x); arm = S(.4, .6, limb)      # z: forward here
    gy, gx = np.gradient(im[..., :3].astype(float), axis=(0, 1)); Dx, Dy = gx[m], gy[m]; ppm = np.clip(1 / np.sqrt(np.maximum((np.square(Dx).sum(1) + np.square(Dy).sum(1)) / 2, 1e-12)) / 1000, .2, 3)
    # her face's own slow changes, so the neck shows no line; from the collar bones down they grow to what a body has
    own = 1 - S(1.315, 1.360, y); blood, pig = noise3(P, .011, 1) * .6 + noise3(P, .0045, 2) * .4, noise3(P, .016, 3) * .5 + noise3(P, .0025, 4) * .3 + noise3(P, .0011, 5) * .2
    BL, PG = np.array([.018, -.030, -.026]), np.array([-.020, -.034, -.045]); col = np.log(lin(SKIN)) + blood[:, None] * BL * (1 + 1.9 * own)[:, None] + pig[:, None] * PG * (1 + 1.7 * own)[:, None]
    col += S(1.27, 1.33, y)[:, None] * [-.035, -.045, -.05]; wide = noise3(P, .07, 31); col += wide[:, None] * [-.018, -.035, -.045]; big = noise3(P, .045, 32); col += (big * own)[:, None] * [.018, -.048, -.042]
    outer = np.clip(N[:, 0] * np.sign(x) * .8 + N[:, 1] * .5 - N[:, 2] * .1, -1, 1); shin = S(.50, .40, y); sun = np.maximum(arm * (.45 + .55 * outer), S(1.23, 1.30, y) * .5 * (.5 + .5 * N[:, 1])); sun = np.maximum(sun, shin * (.42 + .30 * N[:, 2])); sun = np.maximum(sun, S(1.255, 1.29, y) * .42); col += sun[:, None] * [-.082, -.118, -.130]
    pale = arm * np.clip(-outer, 0, 1) * .8 + (1 - arm) * S(.93, .99, y) * (1 - S(1.10, 1.14, y)) * .45; col += pale[:, None] * [.045, .056, .048]
    # blood nearer the surface where bone lies under it, a net of it in the limbs
    net = np.exp(-(noise3(P, .014, 51) / .16) ** 2) * S(-.2, .5, noise3(P, .05, 52)) * own * np.maximum(arm * .6, S(.80, .74, y)); col += net[:, None] * [.006, -.040, -.022]
    rub = np.zeros(len(P))
    for s in (-1, 1): rub += g3(P, (s * .186, 1.016, -.078), (.022, .022, .022)) + .8 * g3(P, (s * .124, .450, .022), (.034, .032, .03)) + .5 * g3(P, (s * .14, .085, -.06), (.03, .03, .03)) + .35 * g3(P, (s * .185, 1.300, -.02), (.03, .025, .04))
    toe = S(.09, .13, z) * (1 - S(.03, .05, y)); col += rub[:, None] * [-.10, -.19, -.19] + toe[:, None] * [-.02, -.13, -.11]; sole = (1 - S(.012, .030, y)) * S(.4, .8, -N[:, 1]); col += sole[:, None] * [.14, .10, .12]
    # veins: thin winding lines where a slow field passes through nothing, broken up by another; wider and softer the deeper they lie
    def veins(size, seed, wide): n = noise3(P + noise3(P, .02, seed + 7)[:, None] * .004, size, seed); return np.exp(-(n * size / wide) ** 2) * S(-.35, .25, noise3(P, size * 1.8, seed + 3))
    ely = 1.019; bend = arm * S(.0, .6, N[:, 2] - .3 * N[:, 0] * np.sign(x)) * np.exp(-((y - (ely - .035)) / .075) ** 2); foot = S(.105, .075, y) * S(.2, .7, N[:, 1]) * S(-.03, .03, z); kback = np.exp(-((y - .43) / .06) ** 2) * S(.4, .8, -N[:, 2]) * (1 - arm); up = S(1.24, 1.27, y) * (1 - S(1.315, 1.34, y)) * S(.4, .8, N[:, 2]) * (1 - arm)
    v = veins(.030, 61, .0021) * np.clip(bend + foot * .9, 0, 1) + veins(.026, 71, .0016) * np.clip(kback * .7 + up * .30, 0, 1); col += v[:, None] * [-.190, -.055, -.070]
    # folded skin over elbow and knee, creases on the inside of the bends
    def folds(c, r, gap, a): return a * np.clip(np.cos(2 * np.pi * (y + .0016 * noise3(P, .008, 81) + .0008 * noise3(P, .003, 82)) / gap) - .25, 0, 1) * g3(P, c, r)
    deep = np.zeros(len(P))
    for s in (-1, 1):
        deep += folds((s * .186, 1.022, -.084), (.017, .020, .014), .0031, .20) + folds((s * .124, .462, .020), (.026, .026, .022), .0040, .13)
        c = (s * .183, ely, 0); w = arm * (x * s > 0) * S(.35, .75, N[:, 2]); wob = noise3(P, .02, 83) * .0016
        for dy, k in ((.004, .22), (-.007, .13)): deep += w * k * np.exp(-((y - ely - dy - wob - 6 * (ax - .183) ** 2) / .00075) ** 2) * S(.036, .020, np.abs(ax - .183))
        w = (1 - arm) * (x * s > 0) * S(.4, .8, -N[:, 2])
        for dy, k in ((.002, .18), (.014, .10)): deep += w * k * np.exp(-((y - .444 - dy - wob) / .0009) ** 2) * S(.046, .028, np.abs(ax - .124))
    deep += .55 * g3(P, (0, .996, .1), (.0042, .0055, .03)) * S(.0, .5, N[:, 2]); col += deep[:, None] * [-.55, -1.0, -1.0]
    # armpit: a little darker and redder in the fold
    for s in (-1, 1): col += (g3(P, (s * .135, 1.205, -.035), (.016, .03, .03)) * .8)[:, None] * [-.10, -.17, -.16]
    idx = np.argwhere(m); D = np.zeros((W, W, 3)); num = np.full((W, W), -1); num[m] = np.arange(len(P))
    def dot(i, r, a, soft=1.7):   # a soft round mark of radius r mm at skin point i
        A, B = idx[i]; p = max(r * ppm[i], .42); q = int(np.ceil(p * 2.5)) + 1; Y, X = np.mgrid[-q:q + 1, -q:q + 1]; y0, x0 = A - q, B - q
        if y0 >= 0 and x0 >= 0 and y0 + 2 * q + 1 <= W and x0 + 2 * q + 1 <= W: k = (1 - S(.2, soft, np.hypot(Y, X * rng.uniform(.85, 1.2)) / p))[..., None] * np.array(a); t = D[y0:y0 + 2 * q + 1, x0:x0 + 2 * q + 1]; np.minimum(t, k, out=t)
    w = np.clip(S(1.22, 1.28, y) * (.35 + .65 * N[:, 1]) + S(.15, .17, ax) * S(1.10, 1.26, y) * .5, 0, 1) * (ao > .3)
    for i in rng.choice(len(P), 520, p=w / w.sum()): dot(i, rng.uniform(.3, .95), np.array([-.26, -.42, -.52]) * rng.uniform(.18, .85))
    w = (ao > .35) * (y > .12) * 1. / ppm ** 2
    for i in rng.choice(len(P), 46, p=w / w.sum()): dot(i, rng.uniform(.55, 1.6), np.array([-.95, -1.35, -1.55]) * rng.uniform(.30, .85), 1.35)
    # short fine hair, thickest along the outer forearm and the shin, lying down and a little back; and the dots it grows from
    hair = np.clip(arm * S(1.10, 1.02, y) * (.25 + .75 * S(-.2, .6, outer)) + shin * S(.10, .14, y) * (.45 + .55 * S(-.3, .6, N[:, 2])), 0, 1) / ppm ** 2; H = np.zeros(W * W)
    for sel in np.array_split(rng.choice(len(P), 11000, p=hair / hair.sum()), 4):
        n = len(sel); dr = np.tile([0, -1., -.35], (n, 1)) + rng.normal(0, .28, (n, 3)); dr -= N[sel] * (dr * N[sel]).sum(1)[:, None]; dr /= np.linalg.norm(dr, axis=1)[:, None]; c = np.cross(N[sel], dr)
        def px(d):   # the step in the picture that moves one metre along d on her
            a, b, cc = (Dx[sel] ** 2).sum(1), (Dx[sel] * Dy[sel]).sum(1), (Dy[sel] ** 2).sum(1); e, f = (Dx[sel] * d).sum(1), (Dy[sel] * d).sum(1); q = a * cc - b * b + 1e-18; return np.c_[(cc * e - b * f) / q, (a * f - b * e) / q]
        s1, s2 = px(dr), px(c); ln, cv, dk = rng.uniform(.0035, .0085, n), rng.normal(0, .0011, n), rng.uniform(.12, .46, n)
        for t in np.linspace(0, 1, 15):
            q = idx[sel][:, ::-1] + s1 * (ln * t)[:, None] + s2 * (cv * t * t)[:, None]; a = dk * (1 - t) ** .6; i0 = np.floor(q).astype(int); f = q - i0
            for ox, oy in ((0, 0), (1, 0), (0, 1), (1, 1)): X, Y = np.clip(i0[:, 0] + ox, 0, W - 1), np.clip(i0[:, 1] + oy, 0, W - 1); np.maximum.at(H, Y * W + X, a * np.abs(1 - ox - f[:, 0]) * np.abs(1 - oy - f[:, 1]))
    col += H.reshape(W, W)[m][:, None] * [-1., -1.12, -1.2]; pore = noise3(P, .0016, 91) * .5 + rng.normal(0, .5, len(P)); col += (pore * own)[:, None] * [-.034, -.046, -.050]
    for i in rng.choice(len(P), 5000, p=hair / hair.sum()): dot(i, .22, np.array([-.16, -.30, -.27]) * rng.uniform(.4, 1.))
    # a climber's old scars: paler, a little pink, smooth
    scar = np.zeros(len(P))
    for pts, w, a in (([(-.196, .962, .078), (-.186, .944, .080)], .0008, .8), ([(-.191, .966, .080), (-.180, .949, .081)], .0006, .6), ([(.118, .330, .02), (.126, .306, .02), (.129, .296, .02)], .0010, .8), ([(-.131, .447, .02), (-.121, .441, .02)], .0013, .9), ([(.206, 1.150, .0), (.203, 1.138, .01)], .0008, .7), ([(-.052, 1.028, .09), (-.043, 1.021, .09)], .0008, .5)):
        p = np.array(pts, float); q = np.linalg.norm(P - p.mean(0), axis=1) < .06
        if q.any():
            f = P[q][np.argsort(np.linalg.norm(P[q] - p.mean(0), axis=1))[:40]].mean(0) - p.mean(0); on = p + f; scar[q] = np.maximum(scar[q], a * np.exp(-(seg(P[q], on) / w) ** 2) * (.75 + .35 * noise3(P[q], .004, 95)))
    col = col * 1.; col += scar[:, None] * [.20, .17, .20]; col += D[m]
    # the base layer: undyed cloth gone soft and brown with wear, a turned hem, and the thin shade it throws beside it
    d = base_layer(P, limb); k = S(-.0008, .0008, d); near = np.exp(-np.clip(-d, 0, 1) / .0025) * (1 - k); col += near[:, None] * [-.16, -.26, -.26]
    weave = noise3(P * [1, .12, 1], .0016, 41) * .5 + noise3(P * [.12, 1, .12], .0016, 42) * .5; fold = noise3(P * [1, .35, 1], .03, 43); hem = np.exp(-((d - .0055) / .0009) ** 2); cloth = np.log([.300, .258, .205]) + weave[:, None] * .12 + fold[:, None] * .14 - hem[:, None] * .24; col = col * (1 - k[:, None]) + cloth * k[:, None]
    C = np.zeros((W, W, 3)); C[m] = np.exp(col); I8 = Image.fromarray((np.clip(srgb(grow(C, m)), 0, 1) * 255 + .5).astype('u1')); I8.save(OUT + 'body-skin.jpg', quality=93, subsampling=0); I8.resize((1024, 1024), Image.LANCZOS).save(OUT + 'body-skin-1k.jpg', quality=90, subsampling=0)
    print('body picture', m.mean().round(2), 'of the square used,', np.median(ppm).round(2), 'px/mm, mean skin', (srgb(np.exp(col[k < .1]).mean(0)) * 255).round(), os.path.getsize(OUT + 'body-skin.jpg') // 1024, 'KB')


if __name__ == '__main__': main()
