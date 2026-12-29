"""A Ndasaro woman, 22: another face from the people Ndambi comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Round where Ndambi is long. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A round, wide face with broad cheekbones and full cheeks, a short nose with a wide base and an open bridge, big eyes far apart, a small very full mouth, a soft round chin
FACE = dict(eth={'african': .78, 'asian': .22}, sex=0., age=25, size=1.04, own={
    'head/head-round': .40, 'head/head-scale-vert-decr': .40, 'head/head-fat-incr': .10,
    'cheek/*cheek-bones-incr': .50, 'cheek/*cheek-volume-incr': .35, 'cheek/*cheek-trans-up': .20, 'eyebrows/eyebrows-trans-up': .35,
    'eyes/*eye-scale-incr': .30, 'eyes/*eye-height2-incr': .25, 'eyes/*eye-corner2-up': .10,
    'nose/nose-scale-vert-decr': .22, 'nose/nose-width2-decr': .20, 'nose/nose-width3-decr': .30, 'nose/nose-point-up': .22, 'nose/nose-point-width-decr': .10,
    'mouth/mouth-trans-in': .25, 'mouth/mouth-scale-horiz-decr': .12, 'mouth/mouth-cupidsbow-incr': .55, 'mouth/mouth-angles-up': .25, 'mouth/mouth-lowerlip-volume-decr': .20,
    'chin/chin-width-decr': .05, 'chin/chin-height-incr': .15, 'chin/chin-prominent-incr': .30, 'ears/*ear-scale-decr': .20, 'neck/neck-scale-vert-incr': 0.})

# ---------- skin (../skin.py) ----------
# The deepest of the four, near L* 29, with the blue-black shine such skin has; a dark beauty mark on the left cheek
SKIN = dict(tone=(85, 62, 53), freckles=0., brow=dict(thick=1.05, up=.0004, arch=.0012, tilt=.0004, n=760, full=1.0, long=.80), hair=[.0095, .0068, .0055], root=[.0042, .0032, .0028], lips=([.060, .027, .025], [.120, .050, .042]), red=.35, lids=1.05, under=1.0)


def marks(M, K): K.age_lines(M, .03, brow=.3, eyes=.6, mouth=.4, neck=.5); K.weather(M, .22, 7, .3); M.R += .055 * M.a['sk'] * (1 - M.a['lip'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0070, .0040, .0028], [.0165, .0080, .0045]], tones=[.0050, .0039, .0035, .0105, .0074, .0060])
HAIR = dict(style='close-curls', line='F', tall=.55, loose=.42)
