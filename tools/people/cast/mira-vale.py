"""Ralena (Mira Vale in the cast), 50, keeper of names, Lisuna's mother. "Old, tall, white hair slicked back into one long braid with a woven band, ink
sash clasp, Castilian-cut sleeves on island dress" (game/story/cast.json; Jessie, 24 Dec 2026)."""

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# Keeper of names, 50: Jessie's board: long oval face, high broad cheekbones, straight nose with a soft tip, heavy straight brows,
# deep-set eyes, full lower lip, firm chin. Thirty years on: hollower cheeks, heavier lids, lines from nose to mouth. Her daughter's
# face first: broad cheeks, a soft nose with real width at the wings, full lips.
# Jessie, 24 Dec 2026: "Ralena is supposed to be old": the shape is that of a woman of seventy, with her daughter's bones under it.
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=.04, age=70, of=.60, own={
    'head/head-oval': .20, 'cheek/*cheek-bones-incr': .65, 'cheek/*cheek-volume-decr': .16, 'cheek/*cheek-inner-decr': .15, 'chin/chin-prominent-incr': .10, 'chin/chin-height-incr': .06, 'chin/chin-width-decr': .10,
    'eyes/*eye-eyefold-down': .46, 'eyes/*eye-bag-incr': .40, 'eyes/*eye-scale-incr': .22, 'eyes/*eye-corner2-down': .06, 'mouth/mouth-laugh-lines-in': .55, 'mouth/mouth-upperlip-volume-incr': .08, 'mouth/mouth-lowerlip-volume-incr': .20, 'mouth/mouth-angles-up': .22, 'mouth/mouth-scale-horiz-incr': .08,
    'nose/nose-scale-vert-incr': .08, 'nose/nose-width3-incr': .10, 'nose/nose-point-width-incr': .12})

# ---------- skin (../skin.py) ----------
# Jessie: "Ralena is supposed to be old, give her white hair": a life outdoors, as brown as her daughter, deep lines, sun spots, white brows
SKIN = dict(tone=(137, 93, 62), freckles=.12, brow=dict(thick=1.0, up=-.0006, arch=.0006, tilt=-.0010, n=760, full=.85, long=1.05), hair=[.520, .445, .340], root=[.150, .112, .080], age=1.0, sun=.8, spots=130, lips=([0.159, 0.060, 0.044], [0.231, 0.091, 0.065]), red=.6, lids=1.5)


def marks(M, K): K.age_lines(M, 1.02, brow=1.0, eyes=1.12, mouth=1.02, neck=1.15); K.weather(M, .85, 130, .16)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0175, .0092, .0050], [.0520, .0225, .0088]], tones=[.030, .024, .019, .520, .445, .340])
HAIR = dict(style='slick-braid', line='F', look=dict(root=[.410, .362, .290], tip=[.500, .452, .375], grey=.55, white=[.600, .555, .480], cord=[.105, .062, .036]))
