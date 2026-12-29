"""The husband of Ralena's sister, 28 in the memory of the raid (055zzzl): he takes Ralena round the ribs from behind and carries her off while she fights him. No name yet: that is Jessie's to give.
Jessie, 28 Dec 2026: "Also make a model using the tools from character customization for Avela, and ralenas sister and husband to make it faster, using default clothing (keilan)"."""

# A heavy-boned young man: a broad head on a strong neck, eyes far apart, a short wide nose, a full mouth, a round chin; nobody would take him for Avela's brother, even in fog
FACE = dict(eth={'caucasian': .44, 'african': .56}, sex=1., age=29, own={
    'head/head-square': .40, 'head/head-round': .34, 'head/head-scale-horiz-incr': .24, 'head/head-scale-vert-decr': .20, 'head/head-fat-incr': .22, 'cheek/*cheek-volume-incr': .12, 'cheek/*cheek-bones-incr': .30, 'forehead/forehead-scale-vert-incr': .12,
    'eyes/*eye-trans-out': .22, 'eyes/*eye-scale-decr': .12, 'eyes/*eye-eyefold-convex': .20, 'eyes/*eye-corner1-down': .12, 'eyes/*eye-eyefold-down': .16, 'eyebrows/eyebrows-trans-forward': .22, 'eyebrows/eyebrows-angle-up': .12,
    'nose/nose-scale-vert-decr': .26, 'nose/nose-width2-incr': .34, 'nose/nose-width3-incr': .36, 'nose/nose-point-width-incr': .40, 'nose/nose-flaring-incr': .24, 'nose/nose-curve-concave': .12, 'mouth/mouth-upperlip-volume-incr': .24, 'mouth/mouth-lowerlip-volume-incr': .26, 'mouth/mouth-scale-horiz-incr': .08,
    'chin/chin-width-incr': .40, 'chin/chin-bones-incr': .16, 'chin/chin-height-decr': .08, 'ears/*ear-wing-incr': .18, 'neck/measure-neck-circ-incr': .26})

# the deepest brown of the four, red-brown on nose and cheekbones; heavy brows; a few days without the blade
SKIN = dict(tone=(100, 64, 42), freckles=.03, brow=dict(thick=1.26, up=-.0006, arch=-.0006, tilt=-.0008, n=900, full=.92, long=1.05), hair=[.0140, .0094, .0072], root=[.0052, .0037, .0030], lips=([.094, .039, .030], [.136, .056, .042]), red=.6, lids=.95)


# a few days without the blade, bare under the corners of the mouth
BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4630, 1.4622, 1.4598, 1.4540, 1.4490, 1.4520, 1.4640, 1.4850, 1.5120, 1.5180], soft=(.0030, .0190), low=1.386, bare=.62)


def marks(M, K):
    import beards; K.age_lines(M, .20, brow=1.0, eyes=.9, mouth=.7, neck=.7); K.weather(M, .70, 18, .15); beards.beard(M, K, BEARD, SKIN['tone'], long=.0026, n=15000, shade=.46, col=(.0082, .0056, .0046), seed=2801, dense=.8)


LOOK = dict(sex='m', iris=[[.0110, .0066, .0044], [.0290, .0135, .0064]], tones=[.0062, .0046, .0040, .0132, .0090, .0070])
# only hair the character creator has (Jessie, 28 Dec 2026: "Just use the hair that's in the character creation. Don't be giving them no new hair")
HAIR = dict(style='close-curls', line='M', beard=dict(BEARD, long=.0050))
