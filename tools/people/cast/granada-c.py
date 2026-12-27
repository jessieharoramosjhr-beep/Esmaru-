"""A man from the Kingdom of Granada, 29: another face from the country Yusuf comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Dark brown, with a father from south of the desert: the kingdom had such families too. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

from cast.gil import beard

# ---------- the shape of the face (../faces.py) ----------
# A round open face, a broad low-bridged nose, full lips, large eyes with thick lashes, a short rounded chin
FACE = dict(eth={'caucasian': .42, 'african': .58}, sex=.88, age=26, size=1.08, own={
    'head/head-round': .35, 'head/head-scale-vert-decr': .25, 'head/head-fat-incr': .08, 'eyebrows/eyebrows-trans-up': .30,
    'cheek/*cheek-bones-incr': .30, 'cheek/*cheek-volume-incr': .22, 'eyes/*eye-scale-incr': .45, 'eyes/*eye-height2-incr': .15,
    'nose/nose-width2-decr': .15, 'nose/nose-width3-decr': .10, 'nose/nose-scale-vert-incr': .16, 'nose/nose-scale-depth-incr': .08,
    'mouth/mouth-trans-in': .10, 'mouth/mouth-scale-horiz-incr': .25, 'mouth/mouth-angles-up': .22, 'mouth/mouth-lowerlip-volume-decr': .12, 'chin/chin-width-incr': .10, 'chin/chin-prominent-incr': .25, 'chin/chin-height-incr': .40, 'ears/*ear-scale-decr': .20})

# ---------- skin (../skin.py) ----------
# Brown, near L* 43
SKIN = dict(tone=(129, 94, 73), freckles=0., brow=dict(thick=1.25, up=.0002, arch=.0004, tilt=.0002, n=900, full=1.0, long=.95), hair=[.0098, .0070, .0056], root=[.0044, .0033, .0028], lips=([.105, .045, .037], [.165, .070, .055]), red=.55, lids=1.15, under=1.2)


# young, and thin on the cheeks still
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4628, 1.4585, 1.4400, 1.4300, 1.4330, 1.4500, 1.4780, 1.5080, 1.5150], soft=(.0030, .0110), low=1.394, long=.0050, hairs=3000, grey=0.)


def marks(M, K):
    K.age_lines(M, .16, brow=.6, eyes=.9, mouth=.6, neck=.7); K.weather(M, .60, 8, .3); beard(M, K, long=.0040, n=28000, shade=1.0, col=(.0092, .0068, .0054), b=BEARD, tone=SKIN['tone'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0085, .0048, .0031], [.0230, .0105, .0052]], tones=[.0054, .0042, .0036, .0120, .0084, .0066])
HAIR = dict(style='close-curls', line='M', beard=BEARD, tall=.62, loose=.55)
