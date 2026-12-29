"""A stone mason from the Tagus, 38.
Nobody in the story and nobody's likeness: made up from docs/research/CASTILIAN-PEOPLE.md so that the creator has Castilian features to mix (Jessie, 27 Dec 2026: "make five random models
based off of that, and then use those features because there's more variety"; "Make sure that all the models have varying features")."""

# A broad heavy head on a short thick neck; eyes far apart under a shelf of brow; a short wide nose; full lips; a square chin with a cleft; ears that stand out
FACE = dict(eth={'caucasian': .84, 'african': .12, 'asian': .04}, sex=1., age=33, own={
    'head/head-square': .50, 'head/head-round': .25, 'head/head-scale-horiz-incr': .24, 'head/head-scale-vert-decr': .28, 'head/head-fat-incr': .28, 'forehead/forehead-scale-vert-decr': .25, 'cheek/*cheek-volume-incr': .22, 'cheek/*cheek-bones-incr': .15,
    'eyebrows/eyebrows-trans-forward': .28, 'eyebrows/eyebrows-trans-down': .30, 'eyes/*eye-trans-out': .35, 'eyes/*eye-eyefold-convex': .30, 'eyes/*eye-height1-decr': .15, 'eyes/*eye-corner1-down': .20,
    'nose/nose-scale-vert-decr': .28, 'nose/nose-scale-horiz-incr': .42, 'nose/nose-width1-incr': .40, 'nose/nose-width2-incr': .45, 'nose/nose-width3-incr': .50, 'nose/nose-point-width-incr': .55, 'nose/nose-flaring-incr': .35, 'nose/nose-hump-decr': .25, 'nose/nose-scale-depth-decr': .12,
    'mouth/mouth-upperlip-volume-incr': .48, 'mouth/mouth-lowerlip-volume-incr': .48, 'mouth/mouth-upperlip-height-incr': .25, 'mouth/mouth-scale-horiz-incr': .08, 'mouth/mouth-cupidsbow-width-incr': .35,
    'chin/chin-width-incr': .55, 'chin/chin-cleft-incr': .75, 'chin/chin-height-decr': .12, 'chin/chin-prominent-incr': .20, 'chin/chin-bones-incr': .45, 'ears/*ear-wing-incr': .60, 'ears/*ear-scale-incr': .25, 'ears/*ear-shape-round': .30, 'neck/measure-neck-circ-incr': .40, 'neck/neck-scale-vert-decr': .20})

# Brown from the open quarry; heavy brows that nearly meet
SKIN = dict(tone=(170, 121, 88), freckles=.08, brow=dict(thick=1.45, up=-.0008, arch=-.0022, tilt=-.0002, inner=-.0045, n=1000, full=.97, long=1.2), hair=[.0150, .0098, .0074], root=[.0056, .0040, .0033], lips=([.205, .080, .060], [.280, .118, .088]), red=1.6, lids=1.2, sun=.9)


def marks(M, K): K.age_lines(M, .34, brow=1.3, eyes=1., mouth=.8, neck=1.); K.weather(M, .80, 16, .9)


LOOK = dict(sex='m', iris=[[.0165, .0098, .0050], [.0560, .0290, .0110]], tones=[.0074, .0054, .0044, .0200, .0130, .0095])
HAIR = dict(style='forward-crop', line='F')
