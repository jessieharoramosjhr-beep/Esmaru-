"""The Castilian raider who kills Avela, 34 in Ralena's memory of the raid (055zzzl). He came for people to sell, by sea, at night, in a small boat; he has done it before and leaves rowing. No name, nobody's
likeness, made up from docs/research/CASTILIAN-PEOPLE.md. A man and not a mask: what is frightening is how ordinary he is. Jessie, 28 Dec 2026: "Also make the raider using the same tools"."""

# A lean, long-jawed face: a high-bridged nose once broken and set by nobody, narrow eyes under a straight bone of brow, thin lips, a hard chin, hollows under the cheekbones
FACE = dict(eth={'caucasian': .90, 'african': .08, 'asian': .02}, sex=1., age=39, own={
    'head/head-rectangular': .32, 'head/head-diamond': .20, 'head/head-fat-decr': .38, 'head/head-scale-vert-incr': .12, 'cheek/*cheek-bones-incr': .42, 'cheek/*cheek-volume-decr': .46, 'cheek/*cheek-inner-decr': .22, 'forehead/forehead-temple-decr': .16,
    'eyebrows/eyebrows-trans-down': .26, 'eyebrows/eyebrows-trans-forward': .30, 'eyes/*eye-height2-decr': .28, 'eyes/*eye-trans-in': .10, 'eyes/*eye-eyefold-down': .26, 'eyes/*eye-bag-incr': .34, 'eyes/*eye-corner2-down': .06,
    'nose/nose-scale-vert-incr': .34, 'nose/nose-hump-incr': .46, 'nose/nose-width1-incr': .16, 'nose/nose-width2-decr': .06, 'nose/nose-point-down': .20, 'nose/nose-scale-depth-incr': .14,
    'mouth/mouth-upperlip-volume-decr': .24, 'mouth/mouth-lowerlip-volume-decr': .10, 'mouth/mouth-scale-horiz-incr': .10, 'mouth/mouth-angles-down': .14, 'mouth/mouth-laugh-lines-in': .36,
    'chin/chin-prominent-incr': .22, 'chin/chin-bones-incr': .32, 'chin/chin-width-incr': .10, 'chin/chin-height-incr': .16, 'ears/*ear-wing-incr': .22, 'ears/*ear-scale-incr': .12})

# an Andalusian sailor's skin, burnt over olive, cracked at the eyes from glare; brows gone rusty at the ends; five days of beard; a healed cut through the left brow
SKIN = dict(tone=(166, 116, 84), freckles=.12, brow=dict(thick=1.12, up=-.0012, arch=-.0010, tilt=-.0010, n=800, full=.86, long=1.10), hair=[.0220, .0140, .0100], root=[.0090, .0062, .0050], lips=([.200, .086, .066], [.268, .122, .096]), red=1.7, lids=1.15, sun=.9, under=1.6)


# five days at sea without a barber, up on the cheeks and down the throat (../beards.py)
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4575, 1.4580, 1.4640, 1.4780, 1.4970, 1.5150, 1.5180], soft=(.0030, .0190), low=1.360, bare=.50, grey=.12)


def marks(M, K):
    import beards
    K.age_lines(M, .46, brow=1.2, eyes=1.4, mouth=1.0, neck=1.0); K.weather(M, 1.05, 46, .8); beards.beard(M, K, BEARD, SKIN['tone'], long=.0036, n=19000, shade=.55, col=(.0200, .0128, .0092), seed=3401)
    K.scar(M, [(-.0330, 1.5330), (-.0342, 1.5250), (-.0350, 1.5170), (-.0362, 1.5080)], wide=1.1, pale=.55, deep=.35)


LOOK = dict(sex='m', iris=[[.0240, .0220, .0130], [.0800, .0660, .0360]], tones=[.0110, .0076, .0060, .0260, .0165, .0112])
# only hair the character creator has (Jessie, 28 Dec 2026: "Just use the hair that's in the character creation. Don't be giving them no new hair")
HAIR = dict(style='cropped', line='M')
