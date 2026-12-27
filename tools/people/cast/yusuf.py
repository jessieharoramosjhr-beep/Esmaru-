"""Yusuf, 31, from the Kingdom of Granada, taken at sea off Málaga; he comes on the second ship (docs/SECOND-SHIP.md). Nobody's likeness.
Jessie, 27 Dec 2026: "You should start creating their models and their clothing as well. Do research, make sure that it's extensive and respectful."
The research, the sources and what is still a guess: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A man who has listened for ten years more than he has spoken: a narrow face, heavy straight brows low over deep-set eyes, a high narrow nose with a small bend, hollow cheeks, a square chin under the beard
FACE = dict(eth={'caucasian': .74, 'african': .26}, sex=1., age=33, own={
    'head/head-rectangular': .28, 'head/head-scale-horiz-decr': .20, 'head/head-fat-decr': .45, 'head/head-scale-vert-incr': .05,
    'cheek/*cheek-bones-incr': .45, 'cheek/*cheek-volume-decr': .50, 'cheek/*cheek-inner-decr': .25, 'eyebrows/eyebrows-trans-down': .30,
    'eyes/*eye-push1-in': .25, 'eyes/*eye-height2-decr': .18, 'eyes/*eye-corner2-down': .12, 'eyes/*eye-scale-incr': .10,
    'nose/nose-scale-vert-incr': .30, 'nose/nose-hump-incr': .30, 'nose/nose-width1-decr': .25, 'nose/nose-width2-decr': .18, 'nose/nose-scale-depth-incr': .25, 'nose/nose-point-down': .12,
    'mouth/mouth-lowerlip-volume-incr': .35, 'mouth/mouth-upperlip-volume-incr': .22, 'mouth/mouth-scale-horiz-incr': .08, 'chin/chin-bones-incr': .30, 'chin/chin-prominent-incr': .15, 'ears/*ear-scale-incr': .12})

# ---------- skin (../skin.py) ----------
# Olive, burnt by years of outdoor work and a month of open sea: nose, cheekbones and forehead darker and redder
SKIN = dict(tone=(150, 104, 72), freckles=.06, brow=dict(thick=1.45, up=-.0006, arch=-.0010, tilt=.0004, n=980, full=1.0, long=1.10), hair=[.0105, .0074, .0058], root=[.0045, .0034, .0028], lips=([.150, .060, .046], [.205, .088, .066]), red=1.0, lids=1.35, under=1.7)


def marks(M, K): K.age_lines(M, .36, brow=1.1, eyes=1.3, mouth=.7, neck=1.0); K.weather(M, .95, 14, .35)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0105, .0055, .0034], [.0320, .0140, .0062]], tones=[.0056, .0043, .0037, .0130, .0090, .0070])
HAIR = dict(style='close-curls', line='M')
