"""A Ndasaro woman, 28: another face from the people Ndambi comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Angular, with a high narrow nose: narrow noses are common on this coast too. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A long angular face, a strong square jaw, hollow under the cheekbones, a high narrow nose with a straight bridge, heavy-lidded eyes that turn down a little, a wide mouth with thinner lips
FACE = dict(eth={'african': .60, 'caucasian': .40}, sex=.10, age=30, own={
    'head/head-rectangular': .30, 'head/head-scale-horiz-decr': .15, 'head/head-fat-decr': .35, 'head/head-back-scale-depth-incr': .10,
    'cheek/*cheek-bones-incr': .60, 'cheek/*cheek-volume-decr': .30, 'eyebrows/eyebrows-angle-up': .10, 'eyebrows/eyebrows-trans-up': .10,
    'eyes/*eye-corner2-down': .25, 'eyes/*eye-height2-decr': .15, 'eyes/*eye-scale-incr': .20, 'eyes/*eye-eyefold-down': .30,
    'nose/nose-scale-vert-incr': .15, 'nose/nose-width1-decr': .20, 'nose/nose-width2-decr': .30, 'nose/nose-width3-decr': .25, 'nose/nose-scale-depth-incr': .15, 'nose/nose-hump-incr': .12,
    'mouth/mouth-scale-horiz-incr': .30, 'mouth/mouth-lowerlip-volume-decr': .25, 'mouth/mouth-upperlip-volume-decr': .15, 'mouth/mouth-angles-up': .08,
    'chin/chin-bones-incr': .22, 'chin/chin-height-incr': .15, 'chin/chin-prominent-incr': .25, 'ears/*ear-scale-incr': .10, 'neck/neck-scale-vert-incr': .30})

# ---------- skin (../skin.py) ----------
# Warm red-brown, near L* 40: the lightest of the four
SKIN = dict(tone=(121, 84, 64), freckles=.02, brow=dict(thick=1.20, up=-.0002, arch=-.0002, tilt=.0002, n=820, full=1.05, long=.95), hair=[.0110, .0075, .0058], root=[.0048, .0035, .0029], lips=([.100, .042, .035], [.155, .064, .052]), red=.65, lids=1.20, under=1.2)


def marks(M, K): K.age_lines(M, .14, brow=.8, eyes=.9, mouth=.8, neck=.8); K.weather(M, .45, 5, .3); M.R += .070 * M.a['sk'] * (1 - M.a['lip'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0110, .0058, .0034], [.0330, .0150, .0068]], tones=[.0054, .0041, .0036, .0115, .0079, .0062])
HAIR = dict(style='braid-rows', line='F', rows=4, wide=.0150, gap=.0028, worn=.8)
