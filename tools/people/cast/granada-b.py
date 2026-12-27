"""A man from the Kingdom of Granada, 34: another face from the country Yusuf comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Fair-skinned, with light eyes: some people of Granada were. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

from cast.gil import beard

# ---------- the shape of the face (../faces.py) ----------
# A broad square face, a short straight nose, wide-set eyes under low even brows, full cheeks, a heavy jaw, a wide mouth
FACE = dict(eth={'caucasian': .92, 'african': .08}, sex=1., age=34, size=1.09, own={
    'head/head-square': .35, 'head/head-scale-horiz-incr': .10, 'head/head-scale-vert-decr': .20, 'head/head-fat-incr': .12,
    'cheek/*cheek-bones-incr': .20, 'cheek/*cheek-volume-incr': .20, 'eyes/*eye-trans-out': .10, 'eyes/*eye-scale-incr': .30, 'eyes/*eye-corner2-down': .25, 'eyebrows/eyebrows-trans-down': .10,
    'nose/nose-scale-vert-incr': .15, 'nose/nose-width2-incr': .20, 'nose/nose-width3-incr': .25, 'nose/nose-hump-decr': .30, 'nose/nose-point-up': .20, 'nose/nose-scale-depth-decr': .15,
    'mouth/mouth-scale-horiz-incr': .40, 'mouth/mouth-lowerlip-volume-incr': .15, 'chin/chin-bones-incr': .35, 'chin/chin-width-incr': .30, 'chin/chin-cleft-incr': .25, 'chin/chin-height-incr': .35, 'ears/*ear-scale-decr': .10})

# ---------- skin (../skin.py) ----------
# Light olive, near L* 58, reddened by the sun over nose and cheeks
SKIN = dict(tone=(172, 134, 110), freckles=.22, brow=dict(thick=1.20, up=-.0002, arch=-.0008, tilt=-.0002, n=820, full=.9, long=1.0), hair=[.0420, .0230, .0125], root=[.0130, .0080, .0050], lips=([.215, .098, .080], [.260, .125, .100]), red=1.0, lids=1.2, under=1.4)


# a moustache and a short beard cut to show the chin's line, brown with some red in it, as in a drawing from Granada of the time
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4630, 1.4590, 1.4450, 1.4330, 1.4370, 1.4560, 1.4820, 1.5120, 1.5170], soft=(.0020, .0070), low=1.396, long=.0085, hairs=2400, grey=.02)


def marks(M, K):
    K.age_lines(M, .34, brow=.8, eyes=1.4, mouth=.9, neck=1.0); K.weather(M, 1.0, 18, .35); beard(M, K, long=.0055, n=26000, shade=.90, col=(.0400, .0210, .0110), b=BEARD, tone=SKIN['tone'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0500, .0480, .0260], [.1050, .1150, .0720]], tones=[.0160, .0092, .0056, .0420, .0235, .0130])
HAIR = dict(style='short-waves', line='M', beard=BEARD, full=.66, cap=None, look=dict(root=[.0120, .0075, .0048], tip=[.0420, .0230, .0125], cord=[.30, .27, .23]))
