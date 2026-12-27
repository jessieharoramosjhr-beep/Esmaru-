"""A Ndasaro woman, 26: another face from the people Ndambi comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Heart-shaped, with a strong brow and a wide smile. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A heart-shaped face, a broad high forehead running down to a narrow pointed chin, brows with a clear arch, almond eyes that turn up, a broad nose with a rounded tip, a wide full mouth
FACE = dict(eth={'african': .88, 'caucasian': .12}, sex=0., age=27, size=1.045, own={
    'head/head-invertedtriangular': .50, 'head/head-scale-vert-decr': .30, 'forehead/forehead-temple-incr': .30, 'head/head-fat-decr': .10,
    'cheek/*cheek-bones-incr': .35, 'cheek/*cheek-volume-decr': .15, 'cheek/*cheek-trans-up': .30, 'eyebrows/eyebrows-angle-up': .45, 'eyebrows/eyebrows-trans-up': .15,
    'eyes/*eye-corner2-up': .55, 'eyes/*eye-corner1-down': .25, 'eyes/*eye-scale-incr': .35, 'eyes/*eye-trans-in': .10,
    'nose/nose-width1-decr': .25, 'nose/nose-width3-decr': .05, 'nose/nose-point-width-incr': .20, 'nose/nose-scale-vert-incr': .15, 'nose/nose-scale-depth-incr': .15,
    'mouth/mouth-trans-in': .28, 'mouth/mouth-scale-horiz-incr': .55, 'mouth/mouth-angles-up': .30, 'mouth/mouth-lowerlip-volume-decr': .28, 'mouth/mouth-dimples-in': .25,
    'chin/chin-triangle': .35, 'chin/chin-width-decr': .30, 'chin/chin-height-incr': .30, 'chin/chin-prominent-incr': .35, 'ears/*ear-scale-decr': .30, 'neck/neck-scale-vert-incr': .05})

# ---------- skin (../skin.py) ----------
# Deep brown with gold in it, near L* 35
SKIN = dict(tone=(107, 75, 57), freckles=0., brow=dict(thick=.92, up=.0004, arch=.0022, tilt=.0014, n=600, full=.95, long=.75), hair=[.0100, .0072, .0056], root=[.0045, .0034, .0028], lips=([.078, .031, .026], [.150, .058, .045]), red=.50, lids=1.12, under=1.1)


def marks(M, K): K.age_lines(M, .08, brow=.5, eyes=.9, mouth=1.0, neck=.6); K.weather(M, .32, 3, .3); M.R += .075 * M.a['sk'] * (1 - M.a['lip'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0090, .0048, .0031], [.0240, .0110, .0055]], tones=[.0052, .0040, .0035, .0110, .0076, .0060])
HAIR = dict(style='close-curls', line='F', tall=.30, loose=.30)
