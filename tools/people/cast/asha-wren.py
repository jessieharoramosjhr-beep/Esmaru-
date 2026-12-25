"""Asha Wren, 32, singer, keeper of the Weaver's House (game/story/cast.json)."""

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# "Medium height, strong singer's chest, hair in two braids": a round open face that is always near a smile: full cheeks, wide full mouth,
# wide-set eyes, a short broad nose.
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=.0, age=30, own={
    'head/head-round': .22, 'head/head-oval': .15, 'cheek/*cheek-volume-incr': .10, 'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-trans-up': .25, 'mouth/mouth-scale-horiz-incr': .22, 'mouth/mouth-upperlip-volume-incr': .05, 'mouth/mouth-lowerlip-volume-incr': .12,
    'mouth/mouth-dimples-in': .45, 'mouth/mouth-angles-up': .55, 'nose/nose-scale-vert-decr': .10, 'nose/nose-point-up': .12, 'eyes/*eye-scale-incr': .60, 'eyes/*eye-trans-out': .12, 'eyes/*eye-corner2-up': .20, 'chin/chin-width-decr': .38, 'chin/chin-prominent-incr': .15})

# ---------- skin (../skin.py) ----------
# "Medium height, strong singer's chest": warm brown, full dark-rose lips, soft high brows, a few freckles from the sun
SKIN = dict(tone=(123, 81, 52), freckles=.10, brow=dict(thick=.95, up=.0010, arch=.0016, tilt=.0004, n=700, full=.80, long=1.0), hair=[.020, .013, .010], root=[.018, .012, .009], lips=([0.133, 0.042, 0.030], [0.200, 0.069, 0.049]), red=.6, lids=1.25)


def marks(M, K): K.age_lines(M, .24, brow=.45, eyes=1.5, mouth=1.15, neck=.6); K.weather(M, .75, 26, .18)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0160, .0082, .0046], [.0460, .0195, .0080]], tones=[.0070, .0050, .0042, .0165, .0108, .0082])
HAIR = dict(style='two-braids', line='F')
