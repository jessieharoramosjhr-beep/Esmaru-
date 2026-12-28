"""Yusuf, 31, from the Kingdom of Granada, taken at sea off Málaga; he comes on the second ship (docs/SECOND-SHIP.md). Nobody's likeness.
Jessie, 27 Dec 2026: "You should start creating their models and their clothing as well. Do research, make sure that it's extensive and respectful."
Jessie on the first round, 27 Dec 2026: "Why do the men look white?" It was too much of the European base head; all four are clearly brown now.
The research, the sources and what is still a guess: docs/research/NDAMBI-AND-YUSUF.md."""

from cast.gil import beard

# ---------- the shape of the face (../faces.py) ----------
# A man who has listened for ten years more than he has spoken: a narrow face, heavy straight brows low over deep-set eyes, a long straight nose, hollow cheeks, a square chin under the beard
FACE = dict(eth={'caucasian': .50, 'african': .42, 'asian': .08}, sex=1., age=33, size=1.10, own={
    'head/head-oval': .45, 'head/head-scale-horiz-decr': .20, 'head/head-scale-vert-decr': .05, 'head/head-fat-decr': .45, 'cheek/*cheek-bones-incr': .50, 'cheek/*cheek-volume-decr': .32, 'cheek/*cheek-inner-decr': .10,
    'eyebrows/eyebrows-trans-down': .15, 'eyes/*eye-push1-in': .20, 'eyes/*eye-corner2-down': .12, 'eyes/*eye-scale-incr': .45, 'eyes/*eye-corner1-up': .15,
    'nose/nose-scale-vert-incr': .55, 'nose/nose-width2-decr': .15, 'nose/nose-scale-depth-incr': .12,
    'mouth/mouth-lowerlip-volume-incr': .08, 'mouth/mouth-scale-horiz-incr': .35, 'chin/chin-bones-incr': .20, 'chin/chin-height-incr': .35, 'chin/chin-prominent-incr': .15, 'ears/*ear-scale-decr': .05})

# ---------- skin (../skin.py) ----------
# Warm brown, near L* 42, darkened by years of outdoor work and a month of open sea: nose, cheekbones and forehead darker and redder
SKIN = dict(tone=(128, 90, 65), freckles=0., brow=dict(thick=1.45, up=-.0006, arch=-.0010, tilt=.0004, n=980, full=1.0, long=1.10), hair=[.0105, .0074, .0058], root=[.0045, .0034, .0028], lips=([.112, .047, .037], [.165, .070, .052]), red=.55, lids=1.35, under=1.7)


# a full short beard, the cheek line kept with scissors and the jaw's own edge followed (x, y: its upper line; Gil's numbers explained in gil.py). Almost nothing grey yet
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4520, 1.4490, 1.4560, 1.4750, 1.4950, 1.5150, 1.5180], soft=(.0025, .0090), low=1.390, long=.0135, hairs=2600, grey=.02)


def marks(M, K):
    K.age_lines(M, .36, brow=1.1, eyes=1.3, mouth=.7, neck=1.0); K.weather(M, .60, 14, .35); beard(M, K, long=.0070, n=30000, shade=1.0, col=(.0095, .0070, .0055), b=BEARD, tone=SKIN['tone'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0105, .0055, .0034], [.0320, .0140, .0062]], tones=[.0056, .0043, .0037, .0130, .0090, .0070])
HAIR = dict(style='short-waves', line='M', beard=BEARD, long=.046, tall=.80, full=.62, cap=None, look=dict(root=[.0042, .0032, .0027], tip=[.0105, .0074, .0057], grey=.002))
