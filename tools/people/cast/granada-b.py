"""A man from the Kingdom of Granada, 34: another face from the country Yusuf comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Jessie on the first round, 27 Dec 2026: "Why do the men look white?" It was too much of the European base head; all four are clearly brown now.
Amazigh, from a family that came over the strait to serve Granada: a broad face, high wide cheekbones. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

from cast.gil import beard

# ---------- the shape of the face (../faces.py) ----------
# A broad square face, a short straight nose, wide-set eyes under low even brows, full cheeks, a heavy jaw, a wide mouth
FACE = dict(eth={'caucasian': .54, 'african': .28, 'asian': .18}, sex=1., age=34, size=1.09, own={
    'head/head-square': .60, 'head/head-scale-horiz-incr': .28, 'head/head-scale-vert-decr': .20, 'head/head-fat-incr': .12,
    'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-volume-incr': .12, 'eyes/*eye-trans-out': .10, 'eyes/*eye-scale-incr': .30, 'eyes/*eye-corner2-up': .30, 'eyes/*eye-height2-decr': .15, 'eyebrows/eyebrows-trans-down': .10,
    'nose/nose-scale-vert-incr': .25, 'nose/nose-width2-incr': .20, 'nose/nose-width3-incr': .25, 'nose/nose-hump-decr': .30, 'nose/nose-point-up': .10,
    'mouth/mouth-scale-horiz-incr': .40, 'mouth/mouth-lowerlip-volume-incr': .15, 'chin/chin-bones-incr': .35, 'chin/chin-width-incr': .30, 'chin/chin-cleft-incr': .25, 'chin/chin-height-incr': .35, 'ears/*ear-scale-decr': .10})

# ---------- skin (../skin.py) ----------
# Tan brown, near L* 46, darker over nose and cheekbones
SKIN = dict(tone=(143, 103, 75), freckles=.04, brow=dict(thick=1.20, up=-.0002, arch=-.0008, tilt=-.0002, n=820, full=.9, long=1.0), hair=[.0130, .0084, .0062], root=[.0050, .0037, .0030], lips=([.140, .060, .047], [.190, .083, .064]), red=.65, lids=1.2, under=1.4)


# a moustache and a short beard cut to show the chin's line, black-brown
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4630, 1.4590, 1.4450, 1.4330, 1.4370, 1.4560, 1.4820, 1.5120, 1.5170], soft=(.0020, .0070), low=1.396, long=.0085, hairs=2400, grey=.02)


def marks(M, K):
    K.age_lines(M, .34, brow=.8, eyes=1.4, mouth=.9, neck=1.0); K.weather(M, 1.0, 18, .35); beard(M, K, long=.0055, n=26000, shade=.90, col=(.0125, .0082, .0060), b=BEARD, tone=SKIN['tone'])


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0120, .0060, .0036], [.0400, .0180, .0078]], tones=[.0062, .0046, .0038, .0145, .0095, .0072])
HAIR = dict(style='short-waves', line='M', beard=BEARD, long=.034, tall=.50, full=.52, cap=None, look=dict(root=[.0050, .0037, .0030], tip=[.0135, .0088, .0064], cord=[.30, .27, .23]))
