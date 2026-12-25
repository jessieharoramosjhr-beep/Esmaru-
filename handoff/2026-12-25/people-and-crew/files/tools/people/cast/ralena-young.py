"""Ralena at thirty-two, in her memory of the raid (055zzzl): the same woman with dark hair. Jessie, 24 Dec 2026: "make a young version of her for the
flashback". Her board: docs/concepts/ralena-memory."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# The same woman at thirty-two, in her memory of the raid (055zzzl). Jessie, 24 Dec 2026: "make a young version of her for the flashback". Her
# bones do not change: only what the years did is taken away (hollow cheeks, bags, heavy lids, the lines beside the mouth, the tip of the nose come
# down). Bones and nose are those of mira-vale.py: change both together.
FACE = dict(eth={'caucasian': .42, 'african': .58}, sex=.02, age=31, of=.60, own={
    'head/head-oval': .20, 'cheek/*cheek-bones-incr': .75, 'cheek/*cheek-volume-decr': .04, 'chin/chin-prominent-incr': .10, 'chin/chin-height-incr': .06, 'chin/chin-width-decr': .12,
    'eyes/*eye-eyefold-down': .32, 'eyes/*eye-scale-incr': .14, 'mouth/mouth-laugh-lines-in': .08, 'mouth/mouth-upperlip-volume-incr': .22, 'mouth/mouth-lowerlip-volume-incr': .34, 'mouth/mouth-angles-up': .16, 'mouth/mouth-scale-horiz-incr': .08,
    'nose/nose-scale-vert-incr': .06, 'nose/nose-width3-incr': .46, 'nose/nose-width2-incr': .18, 'nose/nose-flaring-incr': .10, 'nose/nose-point-width-incr': .34, 'nose/nose-hump-incr': .06})

# ---------- skin (../skin.py) ----------
# herself at thirty-two, for the flashback: the same brown, her heavy straight brows still dark
# wrap: the goatskin under her clothes is as dark as her top, which gapes over her chest
SKIN = dict(tone=(133, 89, 59), wrap=(92, 62, 38), freckles=.12, brow=dict(thick=1.10, up=-.0011, arch=.0, tilt=-.0006, n=800, full=.88, long=1.05), hair=[.019, .0125, .0095], root=[.0170, .0112, .0085], lips=([.122, .043, .022], [.173, .067, .034]), red=.4, lids=1.2)


def marks(M, K):
    a = M.a; line = M.line; M.line = lambda *q, **k: line(*q, **{**k, 'red': k.get('red', 1.) * .35}); K.age_lines(M, .20, brow=.9, eyes=1.0, mouth=.8, neck=.5); M.line = line; K.weather(M, .70, 22, .15)      # brown in the folds, not red
    # the wet edge of the lids: brown rose, no pale salmon line under a brown eye. The inside of the lips dark and dull right into the corners
    near = (1 - K.S(.0085, .011, a['dl'])) * a['sk']; wet = (1 - K.S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.165, .074, .052]) - np.log([.43, .165, .13]))
    car = (1 - K.S(.0205, .0225, a['ax'])) * near * (1 - K.S(.8, 2., a['out_e'])); M.c += car[:, None] * .7 * (np.log([.270, .100, .075]) - np.log([.46, .15, .12]))      # and the inner corner
    q = K.S(.0165, .0185, a['ax']) * (1 - K.S(.0285, .0300, a['ax'])) * (1 - K.S(.0020, .0034, np.abs(a['y'] - 1.4400))) * (1 - K.S(.34, .46, a['ao'])); M.c += q[:, None] * [-.65, -.52, -.52]; M.R += .30 * q


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0175, .0092, .0050], [.0520, .0225, .0088]], tones=[.0072, .0051, .0042, .0165, .0108, .0082])
HAIR = dict(style='wound-knot', line='F', look=dict(root=[.0092, .0060, .0045], tip=[.0215, .0132, .0088], grey=0))
