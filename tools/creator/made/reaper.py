"""A day labourer from the Guadalquivir, 26: she reaps, gleans and carries.
Nobody in the story and nobody's likeness: made up from docs/research/CASTILIAN-PEOPLE.md so that the creator has Castilian features to mix (Jessie, 27 Dec 2026: "make five random models
based off of that, and then use those features because there's more variety"; "Make sure that all the models have varying features")."""

# A long oval face on a long neck; big almond eyes that lift at the outer corner; a long narrow nose with a high bridge; a wide mouth, the lower lip much the fuller; a small pointed chin
FACE = dict(eth={'caucasian': .82, 'african': .14, 'asian': .04}, sex=0., age=27, own={
    'head/head-oval': .55, 'head/head-scale-vert-incr': .30, 'head/head-scale-horiz-decr': .25, 'head/head-fat-decr': .25, 'forehead/forehead-scale-vert-incr': .25, 'forehead/forehead-temple-decr': .15, 'cheek/*cheek-bones-incr': .35, 'cheek/*cheek-volume-decr': .25,
    'eyebrows/eyebrows-trans-down': .15, 'eyes/*eye-scale-incr': .38, 'eyes/*eye-corner2-up': .45, 'eyes/*eye-eyefold-up': .15, 'eyes/*eye-height2-decr': .10,
    'nose/nose-scale-vert-incr': .42, 'nose/nose-hump-incr': .55, 'nose/nose-width1-decr': .20, 'nose/nose-width2-decr': .25, 'nose/nose-scale-depth-incr': .25, 'nose/nose-point-down': .10, 'nose/nose-point-width-decr': .25, 'nose/nose-nostrils-width-incr': .15,
    'mouth/mouth-scale-horiz-incr': .38, 'mouth/mouth-lowerlip-volume-incr': .55, 'mouth/mouth-lowerlip-height-incr': .25, 'mouth/mouth-upperlip-volume-incr': .20, 'mouth/mouth-cupidsbow-incr': .30,
    'chin/chin-width-decr': .45, 'chin/chin-triangle': .35, 'chin/chin-height-incr': .15, 'chin/chin-bones-decr': .30, 'ears/*ear-scale-decr': .15, 'ears/*ear-lobe-incr': .20, 'neck/neck-scale-vert-incr': .15})

# Olive, browned by one harvest after another; straight dark brows
SKIN = dict(tone=(164, 116, 82), freckles=.10, brow=dict(thick=1.18, up=-.0004, arch=-.0008, tilt=.0030, n=820, full=.95, long=1.05), hair=[.0125, .0085, .0066], root=[.0050, .0036, .0030], lips=([.185, .070, .052], [.262, .108, .080]), red=1.0, lids=1.25)


def marks(M, K): K.age_lines(M, .16, brow=.7, eyes=1.3, mouth=.7, neck=.8); K.weather(M, .60, 10, .5)


LOOK = dict(sex='f', iris=[[.0120, .0062, .0038], [.0370, .0165, .0074]], tones=[.0062, .0045, .0039, .0150, .0100, .0076])
HAIR = dict(style='long-waves', line='F')
