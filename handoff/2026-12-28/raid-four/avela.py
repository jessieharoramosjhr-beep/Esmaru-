"""Avela, Ralena's husband, Lisuna's father, 27 in Ralena's memory of the raid (055zzzl). He could "fight like crazy" and was killed from behind (docs/LISUNA.md); in the memory he is first seen laughing
beside his canoe. Ralena knows his silhouette through the mist, and on Lisuna's birthday it is his half smile she sees on her daughter. Jessie, 28 Dec 2026: "Also make a model using the tools from
character customization for Avela, and ralenas sister and husband to make it faster, using default clothing (keilan)"."""

# A third of his daughter's head is his. High cheekbones, a firm square chin, level brows over open eyes, a straight nose with real width at the wings, a wide mouth that rests on its way to a smile
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=1., age=28, of=.24, own={
    'head/head-oval': .22, 'head/head-square': .20, 'head/head-fat-decr': .15, 'cheek/*cheek-bones-incr': .52, 'cheek/*cheek-volume-decr': .22, 'chin/chin-bones-incr': .38, 'chin/chin-prominent-incr': .24, 'chin/chin-width-incr': .16, 'chin/chin-height-incr': .10,
    'eyes/*eye-scale-incr': .26, 'eyes/*eye-corner2-up': .12, 'eyebrows/eyebrows-trans-down': .20, 'eyebrows/eyebrows-trans-forward': .20,
    'nose/nose-scale-vert-incr': .16, 'nose/nose-width3-incr': .10, 'nose/nose-hump-incr': .10, 'mouth/mouth-scale-horiz-incr': .22, 'mouth/mouth-angles-up': .42, 'mouth/mouth-dimples-in': .30, 'mouth/mouth-lowerlip-volume-incr': .18, 'neck/measure-neck-circ-incr': .14})

# warm brown, darker from the sea than his wife; thick level brows; a beard he keeps short
SKIN = dict(tone=(118, 77, 49), freckles=.06, brow=dict(thick=1.20, up=-.0012, arch=.0002, tilt=-.0006, n=900, full=.93, long=1.10), hair=[.0150, .0098, .0074], root=[.0072, .0050, .0040], lips=([.116, .046, .034], [.168, .067, .048]), red=.6, lids=1.0)


def marks(M, K): K.age_lines(M, .20, brow=.8, eyes=1.25, mouth=.95, neck=.6); K.weather(M, .75, 22, .20); K.stubble(M, 1., col=(.0120, .0082, .0064), long=.0024, dens=.95); K.undercoat(M, .62, (.0120, .0082, .0064))


LOOK = dict(sex='m', iris=[[.0165, .0086, .0047], [.0490, .0210, .0084]], tones=[.0066, .0048, .0040, .0150, .0098, .0074])
HAIR = dict(style='shoulder-curls', line='M')
