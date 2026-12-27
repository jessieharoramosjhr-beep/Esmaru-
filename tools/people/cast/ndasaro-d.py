"""A Ndasaro woman, 26: another face from the people Ndambi comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Heart-shaped, with a strong brow and a wide smile. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A heart-shaped face, a broad high forehead running down to a narrow pointed chin, brows with a clear arch, almond eyes that turn up, a broad nose with a rounded tip, a wide full mouth
FACE = dict(eth={'african': .88, 'caucasian': .12}, sex=0., age=27, own={
    'head/head-invertedtriangular': .45, 'head/head-scale-vert-decr': .30, 'forehead/forehead-temple-incr': .30, 'forehead/forehead-nubian-incr': .10, 'head/head-fat-decr': .10,
    'cheek/*cheek-bones-incr': .30, 'cheek/*cheek-volume-decr': .10, 'cheek/*cheek-trans-up': .30,
    'eyes/*eye-corner2-up': .50, 'eyes/*eye-corner1-down': .20, 'eyes/*eye-height2-decr': .10, 'eyes/*eye-scale-incr': .30, 'eyebrows/eyebrows-angle-up': .30,
    'nose/nose-width3-incr': .02, 'nose/nose-width1-decr': .20, 'nose/nose-point-width-incr': .20, 'nose/nose-scale-vert-incr': .08, 'nose/nose-scale-depth-incr': .10,
    'mouth/mouth-trans-in': .28, 'mouth/mouth-scale-horiz-incr': .32, 'mouth/mouth-angles-up': .15, 'mouth/mouth-lowerlip-volume-incr': .10,
    'chin/chin-triangle': .35, 'chin/chin-width-decr': .30, 'chin/chin-prominent-incr': .30, 'ears/*ear-scale-decr': .30, 'neck/neck-scale-vert-incr': .20})

# ---------- skin (../skin.py) ----------
# Deep brown with gold in it, near L* 35
SKIN = dict(tone=(107, 75, 57), freckles=0., brow=dict(thick=.92, up=.0004, arch=.0022, tilt=.0014, n=600, full=.95, long=.75), hair=[.0100, .0072, .0056], root=[.0045, .0034, .0028], lips=([.078, .031, .026], [.150, .058, .045]), red=.50, lids=1.12, under=1.1)


def marks(M, K): K.age_lines(M, .08, brow=.5, eyes=.9, mouth=1.0, neck=.6); K.weather(M, .32, 3, .3); M.R += .075 * M.a['sk'] * (1 - M.a['lip'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0090, .0048, .0031], [.0240, .0110, .0055]], tones=[.0052, .0040, .0035, .0110, .0076, .0060])
HAIR = dict(style='cropped', line='F')
