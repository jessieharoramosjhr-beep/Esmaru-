"""A weaver from the wool towns of Old Castile, 32: indoors at the loom.
Nobody in the story and nobody's likeness: made up from docs/research/CASTILIAN-PEOPLE.md so that the creator has Castilian features to mix (Jessie, 27 Dec 2026: "make five random models
based off of that, and then use those features because there's more variety"; "Make sure that all the models have varying features")."""

# A round face, broad across full cheeks; eyes far apart with the outer corner lower than the inner; a short nose turned up at the tip; a small mouth with a clear bow; a short soft chin
FACE = dict(eth={'caucasian': .94, 'african': .02, 'asian': .04}, sex=0., age=34, own={
    'head/head-round': .38, 'head/head-scale-horiz-incr': .15, 'head/head-scale-vert-decr': .06, 'head/head-fat-incr': .2, 'cheek/*cheek-volume-incr': .34, 'cheek/*cheek-inner-incr': .30, 'cheek/*cheek-trans-up': .20,
    'eyebrows/eyebrows-trans-up': .30, 'eyes/*eye-trans-out': .28, 'eyes/*eye-eyefold-down': .22, 'eyes/*eye-corner2-down': .40, 'eyes/*eye-height3-incr': .20, 'eyes/*eye-scale-decr': .02,
    'nose/nose-scale-vert-decr': .12, 'nose/nose-curve-concave': .42, 'nose/nose-point-up': .34, 'nose/nose-base-up': .25, 'nose/nose-hump-decr': .35, 'nose/nose-point-width-incr': .35, 'nose/nose-width1-incr': .15, 'nose/nose-scale-depth-decr': .05, 'nose/nose-volume-incr': .10,
    'mouth/mouth-scale-horiz-decr': .42, 'mouth/mouth-upperlip-volume-decr': .10, 'mouth/mouth-lowerlip-volume-incr': .20, 'mouth/mouth-cupidsbow-incr': .45, 'mouth/mouth-philtrum-volume-incr': .20, 'mouth/mouth-angles-up': .15,
    'chin/chin-height-decr': .05, 'chin/chin-prominent-decr': .05, 'chin/chin-width-incr': .15, 'chin/chin-bones-decr': .40, 'ears/*ear-scale-decr': .20, 'ears/*ear-wing-incr': .15, 'neck/neck-scale-vert-decr': .05})

# Fair and quick to redden, freckled over the nose; thin arched light brown brows
SKIN = dict(tone=(205, 153, 122), freckles=.62, brow=dict(thick=.60, up=.0010, arch=.0034, tilt=.0004, n=430, full=.82, long=.85), hair=[.070, .040, .0220], root=[.0240, .0135, .0085], lips=([.300, .118, .092], [.385, .172, .134]), red=2.2, lids=1.1)


def marks(M, K): K.age_lines(M, .14, brow=.8, eyes=1., mouth=.9, neck=.7); K.weather(M, .30, 4, 1.4)


LOOK = dict(sex='f', iris=[[.0210, .0190, .0080], [.0820, .0620, .0220]], tones=[.0220, .0130, .0085, .0560, .0330, .0200])
HAIR = dict(style='long-waves', line='F')
