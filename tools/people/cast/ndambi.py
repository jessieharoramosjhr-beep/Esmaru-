"""Ndambi, 24, of the Ndasaro, from the Saro river; she comes on the second ship (docs/SECOND-SHIP.md). Nobody's likeness.
Jessie, 27 Dec 2026: "You should start creating their models and their clothing as well. Do research, make sure that it's extensive and respectful."
The research, the sources and what is still a guess: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# Senegalese faces measured in 3D are long and narrow, the nose of middle width. Hers: a long oval, a high round forehead, clear cheekbones, a straight steady look, full lips well shaped, a neat firm chin
FACE = dict(eth={'african': .84, 'caucasian': .10, 'asian': .06}, sex=0., age=25, size=1.03, own={
    'head/head-oval': .22, 'head/head-scale-vert-decr': .20, 'head/head-scale-horiz-decr': .10, 'head/head-back-scale-depth-incr': .10, 'head/head-fat-decr': .15,
    'cheek/*cheek-bones-incr': .42, 'cheek/*cheek-volume-incr': .10, 'eyebrows/eyebrows-trans-up': .15, 'eyebrows/eyebrows-angle-up': .12,
    'eyes/*eye-scale-incr': .30, 'eyes/*eye-corner2-up': .30, 'eyes/*eye-height2-incr': .10,
    'nose/nose-scale-vert-incr': .14, 'nose/nose-width2-decr': .25, 'nose/nose-width3-decr': .25, 'nose/nose-point-width-decr': .20, 'nose/nose-scale-depth-incr': .20, 'nose/nose-hump-incr': .06,
    'mouth/mouth-trans-in': .25, 'mouth/mouth-cupidsbow-incr': .40, 'mouth/mouth-scale-horiz-incr': .25, 'mouth/mouth-angles-up': .20, 'mouth/mouth-lowerlip-volume-decr': .15, 'mouth/mouth-trans-down': .12,
    'chin/chin-width-decr': .20, 'chin/chin-prominent-incr': .32, 'chin/chin-height-incr': .30, 'ears/*ear-scale-decr': .25, 'neck/neck-scale-vert-incr': .25})

# ---------- skin (../skin.py) ----------
# Very deep brown, near L* 31, with red in it where it is thin; the lower lip lighter in the middle; brows short and soft
SKIN = dict(tone=(94, 67, 52), freckles=0., brow=dict(thick=.86, up=.0002, arch=.0006, tilt=.0010, n=640, full=.92, long=.72), hair=[.0100, .0070, .0055], root=[.0045, .0033, .0028], lips=([.066, .025, .020], [.150, .058, .044]), red=.45, lids=1.10, under=1.05)


def marks(M, K): K.age_lines(M, .06, brow=.5, eyes=.8, mouth=.6, neck=.7); K.weather(M, .30, 4, .3); M.R += .085 * M.a['sk'] * (1 - M.a['lip'])        # a month at sea: no oil on the skin, a little salt


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0085, .0045, .0030], [.0210, .0095, .0050]], tones=[.0052, .0040, .0035, .0110, .0076, .0060])
HAIR = dict(style='braid-rows', line='F')
