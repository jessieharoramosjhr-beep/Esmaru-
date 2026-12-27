"""A Ndasaro woman, 22: another face from the people Ndambi comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Round where Ndambi is long. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A round, wide face with broad cheekbones and full cheeks, a short nose with a wide base and an open bridge, big eyes far apart, a small very full mouth, a soft round chin
FACE = dict(eth={'african': .92, 'asian': .08}, sex=0., age=25, own={
    'head/head-round': .45, 'head/head-scale-vert-decr': .55, 'head/head-scale-horiz-incr': .12, 'head/head-fat-incr': .12, 'forehead/forehead-scale-vert-decr': .15,
    'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-volume-incr': .40, 'cheek/*cheek-trans-up': .20,
    'eyes/*eye-scale-incr': .50, 'eyes/*eye-trans-out': .20, 'eyes/*eye-height2-incr': .15, 'eyebrows/eyebrows-trans-up': .20,
    'nose/nose-scale-vert-decr': .20, 'nose/nose-width2-incr': .05, 'nose/nose-width1-incr': .15, 'nose/nose-point-up': .20, 'nose/nose-scale-depth-decr': .10,
    'mouth/mouth-trans-in': .25, 'mouth/mouth-scale-horiz-decr': .10, 'mouth/mouth-cupidsbow-incr': .55, 'mouth/mouth-philtrum-volume-incr': .20,
    'chin/chin-width-incr': .10, 'chin/chin-height-decr': .15, 'chin/chin-prominent-incr': .20, 'ears/*ear-scale-decr': .15, 'neck/neck-scale-vert-incr': .10})

# ---------- skin (../skin.py) ----------
# The deepest of the four, near L* 29, with the blue-black shine such skin has; a dark beauty mark on the left cheek
SKIN = dict(tone=(85, 62, 53), freckles=0., brow=dict(thick=1.05, up=.0004, arch=.0012, tilt=.0004, n=760, full=1.0, long=.80), hair=[.0095, .0068, .0055], root=[.0042, .0032, .0028], lips=([.060, .027, .025], [.120, .050, .042]), red=.35, lids=1.05, under=1.0)


def marks(M, K): K.age_lines(M, .03, brow=.3, eyes=.6, mouth=.4, neck=.5); K.weather(M, .22, 7, .3); M.R += .055 * M.a['sk'] * (1 - M.a['lip'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0070, .0040, .0028], [.0165, .0080, .0045]], tones=[.0050, .0039, .0035, .0105, .0074, .0060])
HAIR = dict(style='close-curls', line='F', tall=.55, loose=.42)
