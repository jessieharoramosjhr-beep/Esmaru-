"""Willa Reed, 74, keeper of the Hearth House (Jessie's fifteen: "Keeper, first hearth. Elder keeper, braids, the long tamarco, a shawl pin").
"Small, straight-backed, white hair in a long braid pinned with the shawl pin, deep lines at the eyes, dark ochre shawl" and "a quiet,
stubborn face that has buried people" (cast.json, the brief). She shares the hearth with Ivo Reed. Her dna there: a small, square face with a
low forehead and a wide jaw, large eyes set far apart that fall a little at the outer corner, thin brows, a broad short nose, a narrow
thin-lipped mouth, small ears; dark brown skin, brown eyes. Jessie, 24 Dec 2026: the old are old, and nobody here is pale."""
import numpy as np


# Jessie, 24 Dec 2026, about a finished face: "looks like a white woman with brown skin lol". So hers is Keilan in its bones too: the nose broad and
# short with round wings and a low bridge, wide cheekbones over a square jaw, the lips thin with age but still lips, level with nose and chin.
# (eye-corner1 is the outer corner of the eye, eye-corner2 the inner one.)
FACE = dict(eth={'caucasian': .42, 'african': .58}, sex=.0, age=82, own={
    'head/head-round': .22, 'head/head-square': .20, 'head/head-age-incr': 1.10, 'forehead/forehead-scale-vert-decr': .10, 'forehead/forehead-trans-forward': .15, 'chin/chin-bones-incr': .10, 'chin/chin-height-decr': .07, 'chin/chin-width-incr': .08, 'chin/chin-prominent-incr': .12, 'chin/chin-jaw-drop-incr': .36,
    'cheek/*cheek-bones-incr': .76, 'cheek/*cheek-volume-decr': .48, 'cheek/*cheek-inner-decr': .32, 'neck/neck-double-incr': .20,
    'eyes/*eye-trans-out': .42, 'eyes/*eye-scale-incr': .32, 'eyes/*eye-corner1-down': .50, 'eyes/*eye-epicanthus-in': .22, 'eyes/*eye-eyefold-down': .50, 'eyes/*eye-bag-incr': .55, 'eyebrows/eyebrows-angle-up': .04, 'eyebrows/eyebrows-trans-backward': .10,
    'nose/nose-width2-incr': .34, 'nose/nose-width3-incr': .68, 'nose/nose-point-width-incr': .40, 'nose/nose-flaring-incr': .32, 'nose/nose-hump-incr': .12, 'nose/nose-greek-decr': .12, 'nose/nose-scale-vert-decr': .32, 'nose/nose-scale-depth-decr': .38, 'nose/nose-base-down': .08,
    'mouth/mouth-scale-horiz-decr': .16, 'mouth/mouth-scale-vert-decr': .05, 'mouth/mouth-upperlip-volume-decr': .32, 'mouth/mouth-lowerlip-volume-decr': .24, 'mouth/mouth-upperlip-height-decr': .10, 'mouth/mouth-laugh-lines-in': .34, 'mouth/mouth-trans-backward': .03, 'mouth/mouth-angles-up': .24, 'ears/*ear-scale-decr': .16})
SKIN = dict(tone=(119, 77, 48), freckles=.10, brow=dict(thick=.80, up=-.0008, arch=.0002, tilt=-.0010, n=430, full=.62, long=1.05), hair=[.175, .150, .122], root=[.120, .098, .076], lips=([.106, .037, .0155], [.154, .056, .0215]), pores=1.4, net=1.7, red=.45, age=1.2, sun=.85, spots=130, lids=1.5)


def marks(M, K):
    """deep at the eyes, where she has looked into sun and smoke for seventy years; the cheeks crossed with fine lines, the skin under the jaw loose"""
    r, a = M.r, M.a; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; cv = K.curve; face = K.S(-.02, .03, z) * sk * a['clear']
    for k, (dy, L, b, d) in enumerate(((.0046, .017, 40, .5), (.0022, .021, 24, .75), (.0003, .023, 8, .85), (-.0020, .022, -9, .80), (-.0042, .020, -26, .65), (-.0066, .016, -44, .45))):      # the fan at the outer corner, long and deep, each line forking
        t = np.radians(b); p = np.array([.0492 + .0006 * (k % 2), 1.5030 + dy]); u = np.array([np.cos(t), np.sin(t)]); v = np.array([-u[1], u[0]]); M.line(cv(p, p + u * L * .5 - v * L * .04, p + u * L - v * L * .02), d * .78, .70, fade=(.10, .50)); f = r.uniform(.40, .60); q = p + u * L * f; M.line(cv(q, q + (u * .9 + v * r.choice([-.35, .35])) * L * .42), d * .36, .50, fade=(.2, .5))
    for k in range(3): M.line(cv((.0440 + k * .0040, 1.4900 - k * .0030), (.0490 + k * .0036, 1.4815 - k * .0040), (.0505 + k * .0030, 1.4710 - k * .0045)), .22 * r.uniform(.7, 1.1), .95, wob=.0009, red=.5)      # where the fan runs down into the cheek
    for k in range(1, 4): M.line(cv((.0330 + k * .0046, 1.4520 - k * .0008), (.0352 + k * .0046, 1.4420 - k * .0006), (.0350 + k * .0042, 1.4310 + k * .0012)), (0, .08, .06, .04)[k], 1.20, wob=.0008, red=.5, fade=(.40, .50))      # and beside the mouth, faint, one after another
    for h, l, d, w in ((1.5408, .029, .40, 1.45), (1.5478, .037, .50, 1.75), (1.5549, .033, .42, 1.65), (1.5614, .023, .26, 1.45)):      # the forehead: long soft folds that run right across, not cuts
        q = r.uniform(-.004, .004); M.line(cv((-l + q, h - .0016), (-l * .55 + q, h + .0009), (q, h - .0008), (l * .55 + q, h + .0009), (l + q, h - .0016)), d, w, both=False, wob=.0009, red=.45, fade=(.32, .32))
    for g in (-1, 1): M.line(cv((g * .0064, 1.5178), (g * .0073, 1.5235), (g * .0068, 1.5310)), .34, 1.05, both=False, wob=.0005, red=.6)      # and two between the brows
    for k in range(3): M.line(cv((.0655 + k * .0018, 1.5010), (.0668 + k * .0014, 1.4900), (.0655 + k * .0012, 1.4780)), .13, 1.2, wob=.0008, red=.5)      # before the ear
    K.age_lines(M, 1.22, brow=.16, eyes=1.20, mouth=.80, neck=1.9)
    M.crepe((K.g2(ax, y, .045, 1.468, .022, .030) * face).clip(0, 1), .045, .0017, (.30, .95), 101); M.crepe((K.g2(ax, y, .046, 1.462, .020, .026) * face).clip(0, 1), .035, .0015, (.86, -.5), 102); M.crepe((K.g2(ax, y, .053, 1.500, .013, .016) * face).clip(0, 1), .10, .0010, (1, .1), 103); M.crepe((K.S(1.530, 1.540, y) * face).clip(0, 1), .060, .0014, (1, .05), 104); M.crepe((1 - K.S(1.388, 1.404, y)) * sk, .12, .0020, (1, .08), 105)
    fold = np.exp(-(((ax - .0270) / .0120) ** 2 + ((y - 1.4540) / .0200) ** 2) ** 2); M.H *= 1 - .40 * fold; M.R += .16 * fold * face      # from the wing of the nose to the mouth the shape itself has the fold: paint and shine only follow it
    M.H *= 1 - .55 * np.exp(-(((ax - .0450) / .0130) ** 2 + ((y - 1.4740) / .0170) ** 2) ** 2)      # high on the cheek the lines are soft: where light only grazes the skin, steep ones glow red like a wound
    M.c[:, 0] = np.minimum(M.c[:, 0], M.c[:, 1] * 1.05)      # the bottom of a fold is browner, not redder: in low light red ones look like blood
    M.c[:, 0] -= .16 * K.g2(ax, y, .0262, 1.4392, .0034, .0030) * face + .10 * K.g2(ax, y, .0350, 1.4480, .0050, .0140) * face      # nor the corners of the mouth, nor the fold beside it
    M.R += .24 * a['lip']; K.weather(M, .85, 130, .14)
    near = (1 - K.S(.0085, .011, a['dl'])) * sk; wet = (1 - K.S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.150, .070, .048]) - np.log([.43, .165, .13])); inner = (1 - K.S(.0205, .0225, ax)) * near * (1 - K.S(.8, 2., a['out_e'])) * .7 * (1 - wet); M.c += inner[:, None] * (np.log([.200, .082, .060]) - np.log([.46, .15, .12]))      # the rims of the lids: brown like her, no glow


UNFOLD = True       # person.py lays the small folds under her jaw flat (they showed as a dark slit in the side of the throat)
LOOK = dict(sex='f', iris=[[.0120, .0068, .0043], [.0330, .0150, .0068]], tones=[.016, .0115, .0085, .165, .138, .108])
HAIR = dict(style='pinned-braid', clear=.60, body=.75, ear=16, edge=1.4, line=[[0, 49.5], [12, 48.5], [25, 49], [38, 52], [50, 57.5], [60, 65.5], [68, 75.5], [76, 89.5], [84, 98], [92, 94], [100, 84], [108, 90], [116, 106], [124, 120], [145, 134], [180, 139]], look=dict(root=[.066, .063, .058], tip=[.130, .128, .122], grey=.56, white=[.288, .294, .294]))
