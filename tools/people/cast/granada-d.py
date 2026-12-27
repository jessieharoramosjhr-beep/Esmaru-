"""A man from the Kingdom of Granada, 37: another face from the country Yusuf comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
A long kind face with hazel eyes and chestnut curls. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A long narrow face with a high forehead, soft brows that slope down outward, a long nose with a rounded tip, thin lips, lines from laughing, big ears
FACE = dict(eth={'caucasian': .84, 'african': .10, 'asian': .06}, sex=1., age=40, own={
    'head/head-oval': .40, 'head/head-scale-horiz-decr': .15, 'head/head-scale-vert-incr': .25, 'forehead/forehead-scale-vert-incr': .15, 'cheek/*cheek-bones-decr': .15, 'cheek/*cheek-volume-decr': .15,
    'eyes/*eye-corner2-down': .40, 'eyes/*eye-bag-incr': .20, 'eyes/*eye-scale-incr': .05, 'eyebrows/eyebrows-angle-down': .35,
    'nose/nose-scale-vert-incr': .40, 'nose/nose-point-width-incr': .25, 'nose/nose-volume-incr': .15, 'nose/nose-width3-incr': .10,
    'mouth/mouth-scale-horiz-incr': .30, 'mouth/mouth-laugh-lines-in': .25, 'mouth/mouth-angles-up': .15, 'chin/chin-width-decr': .12, 'chin/chin-height-incr': .30, 'ears/*ear-scale-incr': .35})

# ---------- skin (../skin.py) ----------
# Olive, near L* 53, freckled by the sun
SKIN = dict(tone=(157, 119, 93), freckles=.35, brow=dict(thick=1.05, up=0., arch=-.0004, tilt=-.0016, n=760, full=.85, long=1.05), hair=[.0230, .0125, .0078], root=[.0080, .0052, .0036], lips=([.175, .078, .062], [.215, .098, .078]), red=1.2, lids=1.35, under=1.7)


def marks(M, K): K.age_lines(M, .50, brow=1.0, eyes=1.6, mouth=1.4, neck=1.1); K.weather(M, .95, 16, .35)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0250, .0170, .0070], [.0800, .0560, .0220]], tones=[.0100, .0064, .0044, .0240, .0140, .0088])
HAIR = dict(style='short-curls', line='M', look=dict(root=[.0078, .0052, .0036], tip=[.0250, .0135, .0082], cord=[.30, .27, .23]))
