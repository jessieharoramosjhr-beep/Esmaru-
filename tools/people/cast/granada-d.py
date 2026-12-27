"""A man from the Kingdom of Granada, 37: another face from the country Yusuf comes from. Nobody's likeness.
Jessie, 27 Dec 2026: "Try to make like variants. Make sure that they don't look the same, that it's not stereotyped or like racist."
Jessie on the first round, 27 Dec 2026: "Why do the men look white?" It was too much of the European base head; all four are clearly brown now.
Arab-Andalusi: a long kind face, dark eyes, black curls with the first grey. The research, and what the measures say about how far people of one place differ: docs/research/NDAMBI-AND-YUSUF.md."""

# ---------- the shape of the face (../faces.py) ----------
# A long narrow face with a high forehead, soft brows that slope down outward, a long nose with a rounded tip, lines from laughing, big ears
FACE = dict(eth={'caucasian': .60, 'african': .28, 'asian': .12}, sex=1., age=40, size=1.11, own={
    'head/head-oval': .50, 'head/head-scale-horiz-decr': .22, 'head/head-scale-vert-incr': .08, 'cheek/*cheek-bones-decr': .15, 'cheek/*cheek-volume-decr': .38,
    'eyes/*eye-corner2-down': .55, 'eyes/*eye-bag-incr': .25, 'eyes/*eye-scale-incr': .20, 'eyebrows/eyebrows-angle-up': .55, 'eyebrows/eyebrows-trans-up': .15,
    'nose/nose-scale-vert-incr': .70, 'nose/nose-hump-incr': .12, 'nose/nose-point-width-incr': .40, 'nose/nose-volume-incr': .20, 'nose/nose-width3-incr': .25,
    'mouth/mouth-scale-horiz-incr': .40, 'mouth/mouth-laugh-lines-in': .30, 'mouth/mouth-angles-up': .30, 'chin/chin-width-decr': .15, 'chin/chin-height-incr': .40, 'ears/*ear-scale-incr': .15})

# ---------- skin (../skin.py) ----------
# Deep olive brown, near L* 44
SKIN = dict(tone=(135, 95, 70), freckles=.03, brow=dict(thick=1.05, up=0., arch=-.0004, tilt=-.0016, n=760, full=.85, long=1.05), hair=[.0110, .0078, .0060], root=[.0046, .0035, .0029], lips=([.125, .055, .044], [.175, .077, .060]), red=.75, lids=1.35, under=1.7)


def marks(M, K): K.age_lines(M, .50, brow=1.0, eyes=1.6, mouth=1.4, neck=1.1); K.weather(M, .95, 16, .35)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0100, .0052, .0033], [.0290, .0130, .0060]], tones=[.0056, .0043, .0037, .0130, .0090, .0070])
HAIR = dict(style='close-curls', line='M', tall=1.35, loose=1.45, look=dict(root=[.0044, .0033, .0028], tip=[.0115, .0082, .0064], grey=.07, cord=[.30, .27, .23]))
