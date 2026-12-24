"""Oren Clay, 32, herder (game/story/cast.json)."""

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# "Big, soft-spoken, heavy shoulders, beard": a broad square head on a thick neck, a wide soft nose, heavy brow, and kind eyes that turn down outside.
FACE = dict(eth={'caucasian': .46, 'african': .54}, sex=1., age=36, own={
    'head/head-square': .28, 'head/head-fat-incr': .22, 'head/head-scale-horiz-incr': .12, 'cheek/*cheek-volume-incr': .25, 'nose/nose-scale-horiz-incr': .08, 'nose/nose-width2-incr': .12, 'nose/nose-point-width-incr': .20, 'nose/nose-point-down': .10, 'nose/nose-volume-incr': .25, 'eyes/*eye-corner2-down': .45, 'eyes/*eye-bag-incr': .20,
    'eyes/*eye-eyefold-down': .25, 'eyebrows/eyebrows-trans-forward': .30, 'mouth/mouth-lowerlip-volume-incr': .25, 'mouth/mouth-scale-horiz-incr': .10, 'chin/chin-width-incr': .25, 'neck/measure-neck-circ-incr': .20})

# ---------- skin (../skin.py) ----------
# "Big, soft-spoken, beard": brown, heavy brows that almost meet
SKIN = dict(tone=(119, 80, 52), freckles=.05, brow=dict(thick=1.30, up=-.0014, arch=-.0002, tilt=-.0012, n=980, full=.95, long=1.20), hair=[.017, .0105, .0075], root=[.016, .010, .0072], lips=([0.107, 0.044, 0.033], [0.152, 0.062, 0.045]), red=.6, lids=.9)


def marks(M, K): K.age_lines(M, .36, brow=1.15, eyes=1.1, mouth=.6, neck=.8); K.weather(M, .85, 34, .20); K.stubble(M, 1., col=(.014, .009, .0068), long=.0015, dens=.85); K.undercoat(M, .90, (.014, .009, .0068))


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0155, .0082, .0047], [.0430, .0190, .0080]], tones=[.0070, .0050, .0041, .0150, .0096, .0070])
HAIR = dict(style='tied-back', line='M', beard=True)
