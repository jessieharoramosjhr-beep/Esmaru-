"""Ivo Reed, 32, watcher (game/story/cast.json)."""

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# "Lean fighter's build, close-cropped hair, a healed split lip": a hard wedge of a face, cheekbones, a nose that has been broken, narrow steady eyes.
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=1., age=31, own={
    'head/head-invertedtriangular': .22, 'head/head-fat-decr': .30, 'cheek/*cheek-bones-incr': .50, 'cheek/*cheek-volume-decr': .50, 'cheek/*cheek-inner-decr': .30, 'nose/nose-hump-incr': .35, 'nose/nose-width1-incr': .20, 'nose/nose-scale-vert-incr': .10, 'eyes/*eye-height2-decr': .28, 'eyes/*eye-eyefold-angle-down': .20, 'eyes/*eye-corner2-up': .18,
    'eyebrows/eyebrows-trans-down': .25, 'eyebrows/eyebrows-trans-forward': .20, 'mouth/mouth-upperlip-volume-incr': .10, 'mouth/mouth-lowerlip-volume-incr': .15, 'chin/chin-bones-incr': .30, 'chin/chin-prominent-incr': .18, 'chin/chin-jaw-drop-incr': .15})

# ---------- skin (../skin.py) ----------
# "Lean fighter's build, close-cropped hair, a healed split lip": deep brown, stubble, straight low brows
SKIN = dict(tone=(104, 66, 43), freckles=.04, brow=dict(thick=1.12, up=-.0016, arch=-.0006, tilt=.0006, n=860, full=.90, long=1.0), hair=[.018, .012, .009], root=[.0050, .0036, .0029], lips=([0.091, 0.037, 0.028], [0.131, 0.053, 0.040]), red=.6, lids=.9, under=2.4)


def marks(M, K):
    K.age_lines(M, .30, brow=1.2, eyes=1.0, mouth=.7, neck=.6); K.weather(M, .80, 24, .15); K.stubble(M, .85)
    K.scar(M, [(.0098, 1.4535), (.0088, 1.4475), (.0079, 1.4425), (.0074, 1.4385)], wide=1.0, pale=.60, deep=.40)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', iris=[[.0095, .0060, .0043], [.0230, .0112, .0060]], tones=[.0065, .0048, .0042, .0140, .0094, .0075])
HAIR = dict(style='cropped', line='M')
