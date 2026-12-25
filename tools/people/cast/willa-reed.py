"""Willa Reed, 74, keeper of the Hearth House (Jessie's fifteen: "Keeper, first hearth. Elder keeper, braids, the long tamarco, a shawl pin").
"Small, straight-backed, white hair in a long braid pinned with the shawl pin, deep lines at the eyes, dark ochre shawl" and "a quiet,
stubborn face that has buried people" (cast.json, the brief). She shares the hearth with Ivo Reed. Her dna there: a small, square face with a
low forehead and a wide jaw, large eyes set far apart that fall a little at the outer corner, thin brows, a broad short nose, a narrow
thin-lipped mouth, small ears; dark brown skin, brown eyes. Jessie, 24 Dec 2026: the old are old, and nobody here is pale."""
import numpy as np


FACE = dict(eth={'caucasian': .52, 'african': .48}, sex=.0, age=82, own={
    'head/head-round': .22, 'head/head-square': .08, 'head/head-age-incr': .85, 'forehead/forehead-scale-vert-decr': .10, 'forehead/forehead-trans-forward': .15, 'chin/chin-bones-incr': .10, 'chin/chin-height-decr': .07, 'chin/chin-width-decr': .14, 'chin/chin-prominent-incr': .16, 'chin/chin-jaw-drop-incr': .42,
    'cheek/*cheek-bones-incr': .40, 'cheek/*cheek-volume-decr': .38, 'cheek/*cheek-inner-decr': .25, 'neck/neck-double-incr': .28,
    'eyes/*eye-trans-out': .42, 'eyes/*eye-scale-incr': .32, 'eyes/*eye-corner2-down': .38, 'eyes/*eye-eyefold-down': .42, 'eyes/*eye-bag-incr': .40, 'eyebrows/eyebrows-angle-up': .08, 'eyebrows/eyebrows-trans-backward': .25,
    'nose/nose-width2-incr': .22, 'nose/nose-width3-incr': .28, 'nose/nose-point-width-incr': .20, 'nose/nose-hump-incr': .15, 'nose/nose-scale-vert-decr': .15, 'nose/nose-scale-depth-decr': .10, 'nose/nose-base-down': .08,
    'mouth/mouth-scale-horiz-decr': .14, 'mouth/mouth-scale-vert-decr': .20, 'mouth/mouth-upperlip-volume-decr': .66, 'mouth/mouth-lowerlip-volume-decr': .66, 'mouth/mouth-upperlip-height-decr': .32, 'mouth/mouth-lowerlip-height-decr': .22, 'mouth/mouth-laugh-lines-in': .70, 'mouth/mouth-trans-backward': .24, 'mouth/mouth-angles-up': .30, 'ears/*ear-scale-decr': .16})
SKIN = dict(tone=(119, 77, 48), freckles=.10, brow=dict(thick=.70, up=.0002, arch=.0010, tilt=-.0014, n=300, full=.46, long=1.02), hair=[.270, .225, .170], root=[.150, .112, .080], lips=([.112, .042, .030], [.160, .063, .044]), pores=1.4, net=1.7, red=.45, age=1.2, sun=.85, spots=130, lids=1.5)


def marks(M, K):
    """deep at the eyes, where she has looked into sun and smoke for seventy years; the cheeks crossed with fine lines, the skin under the jaw loose"""
    r, a = M.r, M.a; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; cv = K.curve; face = K.S(-.02, .03, z) * sk * a['clear']
    for k, (dy, L, b, d) in enumerate(((.0046, .017, 40, .5), (.0022, .021, 24, .75), (.0003, .023, 8, .85), (-.0020, .022, -9, .80), (-.0042, .020, -26, .65), (-.0066, .016, -44, .45))):      # the fan at the outer corner, long and deep, each line forking
        t = np.radians(b); p = np.array([.0492 + .0006 * (k % 2), 1.5030 + dy]); u = np.array([np.cos(t), np.sin(t)]); v = np.array([-u[1], u[0]]); M.line(cv(p, p + u * L * .5 - v * L * .04, p + u * L - v * L * .02), d * .78, .70, fade=(.10, .50)); f = r.uniform(.40, .60); q = p + u * L * f; M.line(cv(q, q + (u * .9 + v * r.choice([-.35, .35])) * L * .42), d * .36, .50, fade=(.2, .5))
    for k in range(3): M.line(cv((.0440 + k * .0040, 1.4900 - k * .0030), (.0490 + k * .0036, 1.4815 - k * .0040), (.0505 + k * .0030, 1.4710 - k * .0045)), .22 * r.uniform(.7, 1.1), .95, wob=.0009, red=.5)      # where the fan runs down into the cheek
    for k in range(4): M.line(cv((.0330 + k * .0046, 1.4520 - k * .0008), (.0352 + k * .0046, 1.4420 - k * .0006), (.0350 + k * .0042, 1.4310 + k * .0012)), (.30, .24, .19, .14)[k], .95, wob=.0008, red=.5)      # and beside the mouth, one after another
    for h, l, d, w in ((1.5408, .029, .40, 1.45), (1.5478, .037, .50, 1.75), (1.5549, .033, .42, 1.65), (1.5614, .023, .26, 1.45)):      # the forehead: long soft folds that run right across, not cuts
        q = r.uniform(-.004, .004); M.line(cv((-l + q, h - .0016), (-l * .55 + q, h + .0009), (q, h - .0008), (l * .55 + q, h + .0009), (l + q, h - .0016)), d, w, both=False, wob=.0009, red=.45, fade=(.32, .32))
    for g in (-1, 1): M.line(cv((g * .0064, 1.5178), (g * .0073, 1.5235), (g * .0068, 1.5310)), .34, 1.05, both=False, wob=.0005, red=.6)      # and two between the brows
    K.age_lines(M, 1.22, brow=.16, eyes=1.10, mouth=1.05, neck=1.3)
    M.crepe((K.g2(ax, y, .045, 1.468, .022, .030) * face).clip(0, 1), .080, .0017, (.30, .95), 101); M.crepe((K.g2(ax, y, .046, 1.462, .020, .026) * face).clip(0, 1), .060, .0015, (.86, -.5), 102); M.crepe((K.g2(ax, y, .053, 1.500, .013, .016) * face).clip(0, 1), .10, .0010, (1, .1), 103); M.crepe((K.S(1.530, 1.540, y) * face).clip(0, 1), .060, .0014, (1, .05), 104)
    M.R += .14 * a['lip']; K.weather(M, .85, 130, .14)


UNFOLD = True       # person.py lays the small folds under her jaw flat (they showed as a dark slit in the side of the throat)
LOOK = dict(sex='f', iris=[[.0165, .0088, .0050], [.0470, .0205, .0085]], tones=[.030, .024, .019, .360, .305, .235])
HAIR = dict(style='pinned-braid', clear=.45, line=[[0, 49.5], [12, 48.5], [25, 49], [38, 52], [50, 57.5], [60, 65.5], [68, 75.5], [76, 89.5], [84, 98], [92, 94], [100, 84], [108, 90], [116, 106], [124, 120], [145, 134], [180, 139]], look=dict(root=[.115, .102, .086], tip=[.170, .154, .131], grey=.66, white=[.370, .342, .302]))
