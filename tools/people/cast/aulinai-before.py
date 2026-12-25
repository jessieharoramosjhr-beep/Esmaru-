"""Aulinai, 19, Lisuna's friend since they were small (source/main/055zzzb, 055zzzc; game/story). She has no card in cast.json and is not on Jessie's
sheet of the fifteen; what the story says of her is all there is, and it is a good deal: the two of them climbed the same trees, she tied knots with her
teeth, she "used to put her whole face in the spring and come up laughing", she threaded tiny holed shells in her hair, "two sets of feet and one laugh".

This is the living Aulinai, brown as the rest of them, kept for flashbacks (Jessie, 24 Dec 2026: "Keep the brown model too just in case we do
flashbacks"). In the story as it is played she came back Pale: aulinai.py. Kept exactly as Jessie saw her, so the hunger is still in this face; a
flashback to the good years wants fuller cheeks and no rings under the eyes (cheek volume, lids, dust)."""

import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# Not Lisuna's face, and nobody's sister: a small heart of a face, wide at the cheekbones and narrow at the chin; eyes that turn up at the outside under
# high quick brows; a short nose that tips up; a wide mouth made for laughing, a dimple either side; ears that stand out a little. Over it, hunger: the
# cheeks have gone in under the bones.
FACE = dict(eth={'caucasian': .48, 'african': .52}, sex=.0, age=25, own={
    'head/head-age-decr': .45, 'head/head-oval': .20, 'head/head-round': .08, 'head/head-invertedtriangular': .45, 'head/head-fat-decr': .18, 'cheek/*cheek-bones-incr': .60, 'cheek/*cheek-trans-up': .30, 'cheek/*cheek-volume-decr': .14, 'cheek/*cheek-inner-decr': .12,
    'eyes/*eye-scale-incr': .44, 'eyes/*eye-height2-decr': .30, 'eyes/*eye-corner2-up': .38, 'eyes/*eye-trans-out': .10, 'eyebrows/eyebrows-trans-up': .16, 'eyebrows/eyebrows-angle-up': .10,
    'nose/nose-scale-vert-decr': .24, 'nose/nose-point-up': .26, 'nose/nose-curve-concave': .20, 'nose/nose-volume-decr': .18, 'nose/nose-width1-decr': .10, 'mouth/mouth-scale-horiz-incr': .40, 'mouth/mouth-scale-depth-decr': .36, 'mouth/mouth-lowerlip-volume-incr': .06, 'mouth/mouth-cupidsbow-incr': .22,
    'mouth/mouth-dimples-in': .42, 'mouth/mouth-angles-up': .60, 'mouth/mouth-trans-up': .10, 'chin/chin-width-decr': .60, 'chin/chin-triangle': .12, 'chin/chin-prominent-incr': .40, 'chin/chin-height-decr': .06, 'ears/*ear-wing-incr': .22, 'neck/measure-neck-circ-decr': .10})

# ---------- skin (../skin.py) ----------
# As brown as the rest of them, gone a little yellow and ashen with hunger; freckles across the nose from a life outdoors; dark under the eyes; dry lips.
SKIN = dict(tone=(130, 92, 62), freckles=.42, brow=dict(thick=.80, up=.0006, arch=.0015, tilt=.0008, n=600, full=.76, long=.95), hair=[.020, .0128, .0095], root=[.0170, .0110, .0084], lips=([0.140, 0.052, 0.038], [0.205, 0.082, 0.060]), red=.45, lids=1.7, dust=.9)


def marks(M, K):
    a, S, g2 = M.a, K.S, K.g2; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; K.age_lines(M, .10, brow=.3, eyes=1.6, mouth=.8, neck=.3); K.weather(M, .70, 10, .10)
    M.spots(260, (g2(ax, y, 0, 1.480, .016, .015) + g2(ax, y, .030, 1.480, .017, .012) + .25 * g2(ax, y, .046, 1.492, .014, .018) + .12 * g2(ax, y, 0, 1.546, .035, .014)) * a['clear'], size=(.0006, .0013), dark=.85)      # freckles
    M.R += (.075 * S(1.522, 1.540, y) + .055 * g2(ax, y, .034, 1.482, .022, .020) + .04) * sk * (1 - a['lip'])        # no oil on a face that has not eaten: dust, and dry skin
    q = (1 - a['lip']) * S(.0172, .0185, ax) * (1 - S(.0262, .0274, ax)) * (1 - S(.0014, .0026, np.abs(y - 1.4400))) * (1 - S(.34, .46, a['ao'])); M.c += q[:, None] * (np.log([.115, .040, .030]) - np.log(K.lin(np.array(SKIN['tone']) / 255.)))       # the inside of the lips, right into the corners
    K.scar(M, [(-.0092, 1.4075), (-.0062, 1.4058), (-.0030, 1.4062)], wide=.75, pale=.42, deep=.18)      # from a branch that did not hold


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0190, .0100, .0050], [.0640, .0280, .0100]], tones=[.0068, .0049, .0041, .0165, .0106, .0080])
HAIR = dict(style='temple-plaits', line='F', body=.60)                 # hunger thins the hair
