"""A widow from Extremadura, 46, with land of her own to work.
Nobody in the story and nobody's likeness: made up from docs/research/CASTILIAN-PEOPLE.md so that the creator has Castilian features to mix (Jessie, 27 Dec 2026: "make five random models
based off of that, and then use those features because there's more variety"; "Make sure that all the models have varying features")."""

# A square face of bone: cheekbones high over hollows, a broad jaw; small eyes set deep under a low brow; an eagle's nose; a wide thin mouth with hardly a bow
FACE = dict(eth={'caucasian': .88, 'african': .08, 'asian': .04}, sex=0., age=36, own={
    'head/head-square': .3, 'head/head-scale-horiz-incr': .10, 'head/head-fat-decr': .55, 'forehead/forehead-scale-vert-decr': .08, 'forehead/forehead-temple-decr': .35, 'cheek/*cheek-bones-incr': .75, 'cheek/*cheek-volume-decr': .60, 'cheek/*cheek-inner-decr': .35,
    'eyebrows/eyebrows-trans-forward': .1, 'eyebrows/eyebrows-trans-down': .14, 'eyes/*eye-push1-in': .3, 'eyes/*eye-push2-in': .18, 'eyes/*eye-scale-decr': .0, 'eyes/*eye-height2-decr': .32, 'eyes/*eye-trans-in': .12, 'eyes/*eye-eyefold-angle-down': .25,
    'nose/nose-curve-convex': .75, 'nose/nose-hump-incr': .30, 'nose/nose-point-down': .42, 'nose/nose-scale-depth-incr': .22, 'nose/nose-width2-incr': .08, 'nose/nose-flaring-incr': .35, 'nose/nose-volume-incr': .0, 'nose/nose-septumangle-decr': .20,
    'mouth/mouth-scale-horiz-incr': .22, 'mouth/mouth-upperlip-volume-decr': .22, 'mouth/mouth-lowerlip-volume-decr': .10, 'mouth/mouth-cupidsbow-decr': .30, 'mouth/mouth-angles-down': .18,
    'chin/chin-width-incr': .26, 'chin/chin-bones-incr': .32, 'chin/chin-prominent-incr': .35, 'chin/chin-height-incr': .10, 'ears/*ear-scale-vert-incr': .25, 'neck/measure-neck-circ-decr': .10})

# Tanned and dry; dark brows that fall away at the ends
SKIN = dict(tone=(178, 128, 94), freckles=.20, brow=dict(thick=.98, up=-.0012, arch=.0016, tilt=-.0012, n=640, full=.88, long=1.0), hair=[.0210, .0140, .0100], root=[.0072, .0050, .0040], lips=([.190, .078, .060], [.255, .112, .086]), red=1.3, lids=1.4, spots=10)


def marks(M, K): K.age_lines(M, .42, brow=1.1, eyes=1.3, mouth=1.1, neck=1.); K.weather(M, .85, 26, .8)


LOOK = dict(sex='f', iris=[[.0088, .0052, .0036], [.0230, .0110, .0058]], tones=[.0082, .0060, .0050, .0230, .0165, .0120])
HAIR = dict(style='low-bun', line='F')
