#!/usr/bin/env python3
"""Paint both of Lisuna's lips, out to their edges, on the mouth that is sculpted in her model.

Why: Jessie, 24 Dec: "Make sure that the pink on her lips is like on all of her lip and not just like on the inner part".
The old paint was laid on from the front 3-4 mm too high, so the upper lip was nearly black and only the inner part of the
lower lip was pink. Here every texel of the mouth is placed on the model first (its x and y on her face), so the colour
follows the sculpted lips whatever the texture layout does: the whole upper lip, a little browner; the whole lower lip,
pinker; a soft edge; fine creases; and a thin soft shadow where the lips meet instead of a black line.
Colours are Jessie's reference's own, taken as a ratio to her skin, so they sit on the skin tone the picture has now.

Reads game/characters/lisuna/body.jpg (the supplied picture) and writes body-2.jpg, which the game loads. A changed picture
needs a new name: game/sw.js keeps pictures for good under the name they were first downloaded with.

Usage: python3 tools/lisuna/paint_lips.py [picture out]      (numpy, scipy, Pillow)
"""
import os, sys
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import distance_transform_edt, gaussian_filter
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'characters', 'lisuna') + '/'
LINE = 1.4367                                                     # where the lips meet (metres, bind pose)
UP = [(-.0256, 1.4378), (-.0205, 1.4408), (-.0130, 1.4446), (-.0060, 1.4474), (-.0025, 1.4470), (0, 1.4461), (.0025, 1.4470), (.0060, 1.4474), (.0130, 1.4446), (.0205, 1.4408), (.0256, 1.4378)]
LOW = [(-.0256, 1.4370), (-.0225, 1.4338), (-.0180, 1.4302), (-.0120, 1.4270), (-.0060, 1.4254), (0, 1.4250), (.0060, 1.4254), (.0120, 1.4270), (.0180, 1.4302), (.0225, 1.4338), (.0256, 1.4370)]
UPPER, LOWER = np.array([.84, .53, .80]), np.array([1.10, .70, 1.20])   # linear colour over her skin: the reference measures .72,.53,.62 and 1.03,.82,1.35 on its paler skin


def lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def places(W):
    """each texel's x, y on the front of her face, and where there is any"""
    b = np.fromfile(G + 'body.bin', np.uint8).reshape(-1, 36); P = b[:, :12].copy().view('<f4').reshape(-1, 3).astype(float); uv = b[:, 16:24].copy().view('<f4').reshape(-1, 2).astype(float)
    I = np.fromfile(G + 'body.idx', '<u2').reshape(-1, 3); Q = P[I]; I = I[(np.abs(Q[:, :, 0]).max(1) < .05) & (Q[:, :, 1].min(1) > 1.40) & (Q[:, :, 1].max(1) < 1.47) & (Q[:, :, 2].max(1) < -.02)]
    out, z = np.full((W, W, 2), np.nan), np.full((W, W), 9.)
    for t in I:
        p, q = uv[t] * W - .5, P[t]; D = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[1, 1] - p[0, 1]) * (p[2, 0] - p[0, 0])
        if abs(D) < 1e-9: continue
        (x0, y0), (x1, y1) = np.floor(p.min(0)).astype(int), np.ceil(p.max(0)).astype(int); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        b1 = ((X - p[0, 0]) * (p[2, 1] - p[0, 1]) - (Y - p[0, 1]) * (p[2, 0] - p[0, 0])) / D; b2 = ((p[1, 0] - p[0, 0]) * (Y - p[0, 1]) - (p[1, 1] - p[0, 1]) * (X - p[0, 0])) / D; b0 = 1 - b1 - b2
        m = (b0 > -.03) & (b1 > -.03) & (b2 > -.03); v = b0[..., None] * q[0] + b1[..., None] * q[1] + b2[..., None] * q[2]
        for yy, xx in zip(*np.nonzero(m)):
            if v[yy, xx, 2] < z[Y[yy, xx], X[yy, xx]]: z[Y[yy, xx], X[yy, xx]] = v[yy, xx, 2]; out[Y[yy, xx], X[yy, xx]] = v[yy, xx, :2]
    ok = ~np.isnan(out[..., 0]); i = distance_transform_edt(~ok, return_distances=False, return_indices=True); near = distance_transform_edt(~ok) < 3; return out[i[0], i[1]], near


def main(out):
    im = np.asarray(Image.open(G + 'body.jpg').convert('RGB')).astype(float) / 255; W = im.shape[0]; L = lin(im); pos, ok = places(W); x, y = pos[..., 0], pos[..., 1]
    skin = np.median(L[(np.abs(x) < .012) & (y > 1.4095) & (y < 1.415) & ok], axis=0); rng = np.random.default_rng(7)
    f = lambda k: PchipInterpolator([a for a, _ in k], [b for _, b in k])(np.clip(x, k[0][0], k[-1][0])); up, low = f(UP), f(LOW); s = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); E = .0013
    side = 1 - s(.0238, .0262, np.abs(x)); mask = s(-E, E * .35, up - y) * s(-E, E * .35, y - low) * side * ok
    t = s(LINE - .0006, LINE + .0006, y); tone = LOWER + (UPPER - LOWER) * t[..., None]
    a = np.linspace(-.03, .03, 400); c = gaussian_filter(rng.normal(size=400), 1.6) * .07 + gaussian_filter(rng.normal(size=400), 5) * .1; crease = np.interp(x * (1 + (y - LINE) * 14), a, c)   # creases fan out from the middle
    d = np.minimum(up - y, y - low); full = s(0, .0045, d); lip = skin * tone * (1 + crease[..., None] * (.4 + .6 * full[..., None])) * (.95 + .07 * full[..., None])
    meet = np.exp(-((y - LINE) / .00075) ** 2) * (1 - s(.0238, .0262, np.abs(x))); lip *= (1 - .52 * meet)[..., None] * np.array([1, .96, .95]) ** meet[..., None]
    # the old mouth goes: her skin colour under and around it first, then the lips over that
    old = ok & (np.abs(x) < .034) & (y > 1.417) & (y < 1.4545); soft = np.clip(gaussian_filter(old.astype(float), 5) * 1.6 - .3, 0, 1)[..., None]; base = L * (1 - soft) + skin * soft
    under = np.exp(-(np.maximum(low - y, 0) / .003) ** 2) * (y < low) * side * ok; base = base * (1 - .12 * under[..., None])
    done = base * (1 - mask[..., None]) + lip * mask[..., None]; k = ok[..., None]; Image.fromarray((srgb(np.where(k, done, L)) * 255 + .5).astype(np.uint8)).save(out, quality=95, subsampling=0)
    print('skin', np.round(srgb(skin) * 255), 'upper', np.round(srgb(skin * UPPER) * 255), 'lower', np.round(srgb(skin * LOWER) * 255), 'lip texels', int((mask > .5).sum()))


if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else G + 'body-2.jpg')
