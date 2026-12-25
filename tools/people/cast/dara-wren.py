"""Dara Wren, 32, ferry keeper, witness (game/story/cast.json)."""

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# "Wiry, short hair, sea-roughened skin, always looking at the water": a long narrow face, all bone: high cheekbones over hollows, a long nose with
# a bump, a straight thin mouth, eyes narrowed by glare.
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=.14, age=37, own={
    'head/head-rectangular': .22, 'head/head-diamond': .30, 'head/head-fat-decr': .35, 'cheek/*cheek-volume-decr': .55, 'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-inner-decr': .35, 'nose/nose-scale-vert-incr': .22, 'nose/nose-hump-incr': .26, 'nose/nose-width2-decr': .10,
    'mouth/mouth-scale-horiz-incr': .14, 'mouth/mouth-upperlip-volume-decr': .06, 'mouth/mouth-laugh-lines-in': .22, 'eyes/*eye-height2-decr': .35, 'eyes/*eye-eyefold-down': .30, 'eyes/*eye-corner2-down': .15, 'chin/chin-prominent-incr': .22, 'chin/chin-bones-incr': .25, 'chin/chin-width-decr': .12})

# ---------- skin (../skin.py) ----------
# "Wiry, short hair, sea-roughened skin": sea-burned, darkest over the bones, dry lips, thin brows bleached at the ends
SKIN = dict(tone=(115, 74, 47), freckles=.22, brow=dict(thick=.80, up=-.0004, arch=.0002, tilt=-.0004, n=560, full=.70, long=.90), hair=[.018, .0118, .0088], root=[.0062, .0042, .0033], lips=([0.111, 0.043, 0.031], [0.163, 0.066, 0.046]), red=.6, lids=1.15, under=2.0)


def marks(M, K): K.age_lines(M, .50, brow=.95, eyes=1.45, mouth=.90, neck=1.1); K.weather(M, 1.15, 80, .28)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0105, .0062, .0042], [.0270, .0125, .0062]], tones=[.0075, .0054, .0045, .0160, .0106, .0080])
HAIR = dict(style='short-curls', line='F')
