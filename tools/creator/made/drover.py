"""A drover of the sheep roads, from the mountains of León, 23.
Nobody in the story and nobody's likeness: made up from docs/research/CASTILIAN-PEOPLE.md so that the creator has Castilian features to mix (Jessie, 27 Dec 2026: "make five random models
based off of that, and then use those features because there's more variety"; "Make sure that all the models have varying features")."""

# A long narrow face with a high forehead; eyes close together; a long thin nose that comes straight from the brow; thin lips; a long narrow chin
FACE = dict(eth={'caucasian': .97, 'african': .01, 'asian': .02}, sex=.94, age=25, own={
    'head/head-rectangular': .45, 'head/head-scale-vert-incr': .32, 'head/head-scale-horiz-decr': .40, 'head/head-fat-decr': .45, 'head/head-back-scale-depth-incr': .30, 'forehead/forehead-scale-vert-incr': .35, 'forehead/forehead-nubian-decr': .20, 'cheek/*cheek-volume-decr': .30, 'cheek/*cheek-bones-decr': .25,
    'eyebrows/eyebrows-trans-up': .12, 'eyebrows/eyebrows-angle-down': .15, 'eyes/*eye-trans-in': .28, 'eyes/*eye-height2-incr': .15, 'eyes/*eye-eyefold-up': .12, 'eyes/*eye-corner2-down': .15, 'eyes/*eye-bag-incr': .15,
    'nose/nose-scale-vert-incr': .55, 'nose/nose-scale-horiz-decr': .38, 'nose/nose-width1-decr': .30, 'nose/nose-width2-decr': .30, 'nose/nose-width3-decr': .30, 'nose/nose-greek-incr': .45, 'nose/nose-point-down': .20, 'nose/nose-scale-depth-incr': .22, 'nose/nose-nostrils-width-decr': .20,
    'mouth/mouth-scale-horiz-decr': .12, 'mouth/mouth-upperlip-volume-decr': .35, 'mouth/mouth-lowerlip-volume-decr': .15, 'mouth/mouth-upperlip-height-decr': .15, 'mouth/mouth-cupidsbow-decr': .10,
    'chin/chin-height-incr': .48, 'chin/chin-width-decr': .32, 'chin/chin-prominent-incr': .10, 'chin/chin-jaw-drop-incr': .10, 'chin/chin-bones-decr': .15, 'ears/*ear-scale-vert-incr': .25, 'ears/*ear-lobe-decr': .30, 'neck/measure-neck-circ-decr': .20, 'neck/neck-scale-vert-incr': .25})

# Fair, reddened by wind; light brown brows, thin toward the ends
SKIN = dict(tone=(196, 144, 112), freckles=.40, brow=dict(thick=.80, up=.0004, arch=.0002, tilt=-.0030, n=540, full=.80, long=1.0), hair=[.100, .060, .0310], root=[.0330, .0195, .0120], lips=([.265, .112, .086], [.345, .160, .122]), red=2.0, lids=1.1, sun=.7)


def marks(M, K): K.age_lines(M, .16, brow=.9, eyes=1.1, mouth=.7, neck=.8); K.weather(M, .65, 12, 1.3)


LOOK = dict(sex='m', iris=[[.0330, .0400, .0410], [.1150, .1300, .1250]], tones=[.0330, .0195, .0120, .0820, .0500, .0290])
HAIR = dict(style='forward-crop', line='F')
