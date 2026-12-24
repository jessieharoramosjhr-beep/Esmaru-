"""Ralena at thirty-two, in her memory of the raid (055zzzl): the same woman with dark hair. Jessie, 24 Dec 2026: "make a young version of her for the
flashback". Her board: docs/concepts/ralena-memory."""

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# The same woman at thirty-two, in her memory of the raid (055zzzl). Jessie, 24 Dec 2026: "make a young version of her for the flashback". Her
# bones do not change: only what the years did is taken away (hollow cheeks, bags, heavy lids, the lines beside the mouth).
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=.02, age=31, of=.60, own={
    'head/head-oval': .20, 'cheek/*cheek-bones-incr': .65, 'cheek/*cheek-volume-decr': .04, 'chin/chin-prominent-incr': .10, 'chin/chin-height-incr': .06, 'chin/chin-width-decr': .12,
    'eyes/*eye-eyefold-down': .16, 'eyes/*eye-scale-incr': .30, 'eyes/*eye-corner2-down': .04, 'mouth/mouth-laugh-lines-in': .08, 'mouth/mouth-upperlip-volume-incr': .10, 'mouth/mouth-lowerlip-volume-incr': .24, 'mouth/mouth-angles-up': .16, 'mouth/mouth-scale-horiz-incr': .08,
    'nose/nose-scale-vert-incr': .06, 'nose/nose-width3-incr': .10, 'nose/nose-point-width-incr': .12})

# ---------- skin (../skin.py) ----------
# herself at thirty-two, for the flashback: the same brown, her heavy straight brows still dark
# wrap: the goatskin under her clothes is as dark as her top, which gapes over her chest
SKIN = dict(tone=(133, 89, 59), wrap=(92, 62, 38), freckles=.12, brow=dict(thick=1.08, up=-.0006, arch=.0006, tilt=-.0010, n=800, full=.88, long=1.05), hair=[.019, .0125, .0095], root=[.0170, .0112, .0085], lips=([0.146, 0.050, 0.036], [0.214, 0.080, 0.057]), red=.6, lids=1.2)


def marks(M, K): K.age_lines(M, .20, brow=.9, eyes=1.0, mouth=.8, neck=.5); K.weather(M, .70, 22, .15)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0175, .0092, .0050], [.0520, .0225, .0088]], tones=[.0072, .0051, .0042, .0165, .0108, .0082])
HAIR = dict(style='wound-knot', line='F', look=dict(root=[.0092, .0060, .0045], tip=[.0215, .0132, .0088], grey=0))
