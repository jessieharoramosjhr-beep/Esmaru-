"""Ralena's sister, 25 in the memory of the raid (055zzzl): she runs out after her, holds her by the arm and will not let go. She has since died (docs/LISUNA-FIRST-NIGHT.md). No name yet: that is
Jessie's to give. Jessie, 28 Dec 2026: "Also make a model using the tools from character customization for Avela, and ralenas sister and husband to make it faster, using default clothing (keilan)"."""

# Her sister's cheekbones and straight nose in a shorter, rounder face; bigger eyes, a smaller chin, fuller in the cheek; seven years younger
FACE = dict(eth={'caucasian': .50, 'african': .50}, sex=.0, age=25, of=.34, own={
    'head/head-round': .28, 'head/head-scale-vert-decr': .10, 'cheek/*cheek-bones-incr': .48, 'cheek/*cheek-volume-incr': .14, 'cheek/*cheek-trans-up': .12, 'chin/chin-width-decr': .22, 'chin/chin-height-decr': .16, 'chin/chin-prominent-incr': .06,
    'eyes/*eye-scale-incr': .42, 'eyes/*eye-trans-out': .10, 'eyes/*eye-corner2-down': .14, 'eyebrows/eyebrows-angle-up': .22, 'mouth/mouth-upperlip-volume-incr': .20, 'mouth/mouth-lowerlip-volume-incr': .26, 'mouth/mouth-cupidsbow-incr': .22,
    'nose/nose-scale-vert-decr': .06, 'nose/nose-width3-incr': .14, 'nose/nose-point-width-incr': .20, 'nose/nose-point-up': .08})

# a shade lighter and more golden than her sister; soft brows; freckles over the nose from days on the shore
SKIN = dict(tone=(140, 95, 63), wrap=(92, 62, 38), freckles=.30, brow=dict(thick=.98, up=.0004, arch=.0012, tilt=-.0016, n=720, full=.84, long=1.0), hair=[.0200, .0130, .0098], root=[.0170, .0112, .0085], lips=([.158, .056, .041], [.226, .086, .062]), red=.7, lids=1.2)


def marks(M, K): K.age_lines(M, .10, brow=.8, eyes=.9, mouth=.7, neck=.4); K.weather(M, .60, 20, .20)


LOOK = dict(sex='f', iris=[[.0190, .0098, .0052], [.0560, .0245, .0095]], tones=[.0074, .0053, .0044, .0180, .0116, .0088])
# only hair the character creator has (Jessie, 28 Dec 2026: "Just use the hair that's in the character creation"), and hers is Ralena's: "Her sister should have the hairstyle that [Ralena] has now as an elder".
# Combed straight back, bound low with a woven band, one thick braid down her back; dark, she is twenty-five
HAIR = dict(style='slick-braid', line='F', look=dict(root=[.0100, .0066, .0050], tip=[.0235, .0146, .0098], grey=0))
