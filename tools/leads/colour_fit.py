"""The reverse of the game's colour step, for the leads' skin, eyes and lashes (LEADSKIN16's lsOut, 055zzz7a).

What: post() (source/main/000) greys warm colours, lifts the shadows and bends everything through a film curve, so skin painted
(171,112,82) reached the screen as (156,118,89): paler and yellower than the picture it came from. This finds the few numbers of a
function that undoes it for skin, lip and brow colours at seven brightnesses: a shoulder that keeps the hue in strong light, the film
curve the other way round, then the greying undone. Night, fog and grim looks still act on her, because post() itself is untouched.

Why a fit and not an exact reverse: post() mixes in things a shader cannot take back (its shadow lift, the look of the hour), and four
curve numbers are all a phone should pay for. [G] every number here; the check is what lands on the screen.

    python tools/leads/colour_fit.py          needs numpy and scipy; prints the numbers for lsOut and what each colour becomes
"""
import numpy as np
from scipy.optimize import least_squares

LU = np.array([.3, .59, .11])
# skin in light and shade, cheek, lips, brow, eye white, ear (0-255 as they should look), and how much each counts
WANT = np.array([(171, 112, 82), (200, 130, 98), (140, 88, 62), (110, 66, 46), (205, 120, 112), (150, 90, 80), (60, 38, 30), (170, 155, 148), (215, 160, 130), (90, 52, 38), (190, 120, 88)]) / 255
COUNT = np.array([4, 3, 3, 2, 2, 2, 1, 1, 1.5, 1.5, 3])
LIGHT = np.array([.12, .25, .45, .7, 1., 1.4, 2.])


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def linear(c): return ((np.asarray(c) + .055) / 1.055) ** 2.4
def screen(l): return 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - .055


def post(c, night=0., warm=0., sat=1.):
    """the game's own colour step without fog, kept in step with post() in source/main/000"""
    c = np.array(c, float); g = (c @ LU)[..., None]; r, gg, b = c[..., 0:1], c[..., 1:2], c[..., 2:3]; day = 1 - night
    leaf = smooth(.02, .25, gg - np.maximum(r, b)); c = c * (1 - leaf * .33) + g * np.array([.86, 1.04, .94]) * leaf * .33
    c = c + np.array([.016, .026, .036]) * (1 - smooth(.01, .32, g)) * (.72 + .28 * night); r, gg, b = c[..., 0:1], c[..., 1:2], c[..., 2:3]
    orange = smooth(.12, .42, r - b) * (b <= gg) * (gg <= r); f = sat * (.96 - .29 * warm * day) * (1 - .26 * orange * day); c = g + (c - g) * f
    c = c * (np.array([1.03, 1, .95]) * (1 - warm * day) + np.array([1.035, .985, .82]) * warm * day); c = np.clip(c, 0, 1) * 1.1
    c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); c = c + (c * c * (3 - 2 * c) - c) * .2; return c * .95


def shoulder(l, a=.30, b=.27, each=.35):
    """bright skin runs out of room on a screen: roll it off by its strongest colour, so sunlit skin goes light and not yellow"""
    f = lambda v: np.where(v > a, a + b * (1 - np.exp(-(v - a) / b)), v); m = l.max(-1, keepdims=True); return l * (f(m) / np.maximum(m, 1e-6)) * (1 - each) + f(l) * each


def ls_out(p, l):
    d = np.clip(shoulder(l), 1e-7, None) ** (1 / 2.2); c = d * (p[0] + d * (p[1] + d * (p[2] + d * p[3]))); y = (c @ LU)[..., None]
    return np.clip(y + (c - y) * p[4], 0, None) * np.array([p[5], 1, p[6]])


def miss(p): return np.concatenate([(np.sqrt(COUNT)[:, None] * (post(ls_out(p, linear(WANT) * k)) - screen(shoulder(linear(WANT) * k)))).ravel() for k in LIGHT])


if __name__ == '__main__':
    r = least_squares(miss, [1., -1.2, 1., .6, 1.2, 1., 1.]); p = r.x; b8 = lambda c: np.round(np.asarray(c) * 255).astype(int)
    print('curve %.4f %.4f %.4f %.4f   colour %.4f   balance %.4f 1 %.4f   miss %.4f' % (*p, (r.fun ** 2).sum()))
    show = (.25, .5, 1., 1.5, 2.2); print('colour, then what the screen shows / should show at light', show)
    for a in WANT: print(b8(a), ' '.join('%s/%s' % (b8(post(ls_out(p, linear(a[None]) * k)))[0].tolist(), b8(np.clip(screen(shoulder(linear(a[None]) * k)), 0, 1))[0].tolist()) for k in show))
