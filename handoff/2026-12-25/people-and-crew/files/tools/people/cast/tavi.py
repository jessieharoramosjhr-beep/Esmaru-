"""Tavi, 21, the younger of the two sisters on the boat (docs/THE-SISTERS.md, docs/research/two-sisters.md; Hesa is the elder). Keilan: granddaughter of
Soren Moss, cousin of Tobin Moss. Taken at seven, fourteen years a servant in Castilian houses, and now brought home on the men's ship. The art brief: "Hesa
and Tavi look like sisters". Tavi: slighter, a lighter brown, a longer oval face, wide-set eyes, a full mouth, long dark waves to the chest; quick, more open.
Made new on the shared base (Jessie, 25 Dec 2026: the old model gives "the features and stuff like that", nothing else)."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# A long oval with a soft jaw and a small round chin; large dark eyes set wide, the lids a little heavy with too little sleep; the Moss nose, broad in the
# wings and round at the tip, but short, with a low bridge; a very full mouth. (eye-corner1 is the outer corner of the eye, eye-corner2 the inner one.)
FACE = dict(eth={'caucasian': .41, 'african': .43, 'asian': .16}, sex=.0, age=25, own={
    'head/head-oval': .68, 'head/head-scale-vert-incr': .15, 'head/head-scale-horiz-decr': .10, 'head/head-age-decr': .22, 'cheek/*cheek-bones-incr': .46, 'cheek/*cheek-volume-incr': .10,
    'eyes/*eye-trans-out': .66, 'eyes/*eye-scale-incr': .80, 'eyes/*eye-corner1-up': .23, 'eyes/*eye-eyefold-down': .20, 'eyes/*eye-epicanthus-in': .15, 'eyes/*eye-bag-incr': .18, 'eyes/*eye-height2-incr': .16, 'eyebrows/eyebrows-trans-up': .15, 'eyebrows/eyebrows-angle-up': .15,
    'nose/nose-scale-vert-decr': .34, 'nose/nose-width3-incr': .54, 'nose/nose-flaring-incr': .25, 'nose/nose-point-width-incr': .34, 'nose/nose-width2-incr': .16, 'nose/nose-scale-depth-decr': .12, 'nose/nose-curve-concave': .16, 'nose/nose-base-up': .10,
    'mouth/mouth-upperlip-volume-incr': .45, 'mouth/mouth-lowerlip-volume-incr': .52, 'mouth/mouth-scale-vert-incr': .30, 'mouth/mouth-scale-horiz-incr': .32, 'mouth/mouth-cupidsbow-incr': .20,
    'chin/chin-width-decr': .20, 'chin/chin-height-incr': .22, 'chin/chin-bones-decr': .30,
    'ears/*ear-lobe-incr': .22, 'ears/*ear-shape-round': .30, 'ears/*ear-wing-incr': .06})      # lids, nose root and ears are her sister's too (hesa.py)
UNFOLD = 'soft'

# ---------- skin (../skin.py) ----------
SKIN = dict(tone=(123, 80, 52), freckles=.10, brow=dict(thick=1.02, up=-.0007, arch=.0004, tilt=.0013, outer=.0002, n=800, full=.82, long=1.08), hair=[.018, .0120, .0090], root=[.0165, .0112, .0086], lips=([.128, .044, .027], [.185, .069, .042]), red=.5, lids=1.35)


def marks(M, K):
    a = M.a; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; face = K.S(-.02, .03, z) * sk * a['clear']; r = np.random.default_rng(21)
    K.age_lines(M, .12, brow=.4, eyes=1.35, mouth=.75, neck=.5); K.weather(M, .62, 16, .18)
    # too little sleep: a brown shade in the hollow from the inner corner and under the lid, a little violet in it, stronger on her right
    for sg, w in ((-1, 1.12), (1, .92)): t = K.g2(x * sg, y, .0245, 1.4915, .0085, .0052) + .75 * K.g2(x * sg, y, .0335, 1.4900, .0090, .0045); M.c += (t.clip(0, 1) * face * w)[:, None] * [-.20, -.27, -.19]
    # brown skin is never one brown: darker round the mouth, on the lids and at the temples, warmer over the bones of the cheeks and the bridge of the nose
    n = K.noise3(a['P'] + 5.3, .011, 71); M.c += ((K.g2(ax, y, .026, 1.4300, .013, .014) * .55 + K.g2(ax, y, .060, 1.515, .012, .022) * .5 + .22 * n) * face)[:, None] * [-.10, -.14, -.15]; M.c += ((K.g2(ax, y, .043, 1.4790, .017, .012) + .7 * K.g2(ax, y, 0, 1.4860, .009, .018)) * face)[:, None] * [.055, .015, -.02]
    M.spots(5, (K.g2(ax, y, .040, 1.465, .020, .030) + .5 * (y < 1.40)) * sk * K.S(-.02, .02, z), (.0006, .0012), .9)       # a few small moles, none where her sister has hers


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0125, .0070, .0044], [.0360, .0160, .0070]], tones=[.0070, .0050, .0042, .0150, .0100, .0078])
HAIR = dict(style='waves-plaited-back', line='F', look=dict(root=[.0092, .0062, .0046], tip=[.0245, .0145, .0090]))
