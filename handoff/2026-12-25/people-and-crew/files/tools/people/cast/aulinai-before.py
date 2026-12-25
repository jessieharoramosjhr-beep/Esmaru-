"""Aulinai, 19, Lisuna's friend since they were small (source/main/055zzzb, 055zzzc; game/story). She has no card in cast.json and is not on Jessie's
sheet of the fifteen; what the story says of her is all there is, and it is a good deal: the two of them climbed the same trees, she tied knots with her
teeth, she "used to put her whole face in the spring and come up laughing", she threaded tiny holed shells in her hair, "two sets of feet and one laugh".

This is the living Aulinai, brown as the rest of them, kept for flashbacks (Jessie, 24 Dec 2026: "Keep the brown model too just in case we do
flashbacks"). In the story as it is played she came back Pale: aulinai.py. The same face in every feature, so when that one was corrected
(25 Dec 2026: Keilan by features, not only by skin) this one was too; its first look is in the history of the repository. The hunger is still in it: a
flashback to the good years wants fuller cheeks and no rings under the eyes (cheek volume, lids, dust)."""

import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# Not Lisuna's face, and nobody's sister: a small heart of a face, wide at the cheekbones and narrowing to a rounded chin; long eyes that turn up at the
# outside under low, dark, nearly straight brows; a nose with a straight bridge, a round tip that does not lift and full wings; a wide mouth made for laughing, the ghost of a
# dimple either side; a small chin on a thin neck; ears that stand out a little. Over it, hunger: the cheeks have gone in under the bones. Her features say where she is from, whatever her skin is
# (Jessie, 24 Dec 2026, of another face: "looks like a white woman with brown skin"): no scooped bridge, no button nose (docs/research/PEOPLE-LOOK.md).
FACE = dict(eth={'caucasian': .44, 'african': .56}, sex=.0, age=25, own={
    'head/head-age-decr': .75, 'head/head-oval': .10, 'head/head-round': .08, 'head/head-invertedtriangular': .42, 'head/head-fat-decr': .25, 'cheek/*cheek-bones-incr': .60, 'cheek/*cheek-trans-up': .30, 'cheek/*cheek-volume-decr': .14, 'cheek/*cheek-inner-decr': .12,
    'eyes/*eye-scale-incr': .34, 'eyes/*eye-height2-decr': .30, 'eyes/*eye-corner1-up': .62, 'eyes/*eye-trans-out': .10,
    'nose/nose-greek-incr': .14, 'nose/nose-scale-depth-decr': .10, 'nose/nose-width3-incr': .47, 'nose/nose-width2-incr': .12, 'nose/nose-point-width-incr': .24, 'nose/nose-point-down': .36, 'nose/nose-hump-incr': .34, 'mouth/mouth-scale-horiz-incr': .40, 'mouth/mouth-scale-depth-decr': .04, 'mouth/mouth-lowerlip-volume-incr': .15, 'mouth/mouth-cupidsbow-incr': .22,
    'mouth/mouth-dimples-in': .20, 'mouth/mouth-angles-up': .44, 'mouth/mouth-trans-up': .10, 'chin/chin-width-decr': .50, 'chin/chin-triangle': .12, 'chin/chin-prominent-incr': .15, 'chin/chin-height-decr': .30, 'chin/chin-jaw-drop-decr': .25, 'ears/*ear-wing-incr': .22, 'neck/measure-neck-circ-decr': .45, 'neck/neck-scale-horiz-decr': .70, 'neck/neck-scale-depth-decr': .40})
UNFOLD = 'soft'       # person.py lays the small folds under her jaw flat and eases the line where jaw and throat meet: on so thin a neck it was ragged

# ---------- skin (../skin.py) ----------
# As brown as the rest of them, gone a little yellow and ashen with hunger; a few freckles from a life outdoors; dark under the eyes; dry lips.
SKIN = dict(tone=(130, 92, 62), freckles=.12, brow=dict(thick=1.0, up=-.0011, arch=-.0005, tilt=-.0002, outer=-.0015, n=820, full=.72, long=1.0), hair=[.0105, .0074, .0060], root=[.0100, .0070, .0056], under=4.5, lips=([.120, .044, .028], [.172, .068, .045]), red=.45, lids=1.7, dust=.9)


def marks(M, K):
    a, S, g2 = M.a, K.S, K.g2; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; K.age_lines(M, .10, brow=.3, eyes=1.6, mouth=.8, neck=.3); K.weather(M, .70, 10, .10)
    M.spots(100, (g2(ax, y, 0, 1.480, .016, .015) + g2(ax, y, .030, 1.480, .017, .012) + .25 * g2(ax, y, .046, 1.492, .014, .018) + .12 * g2(ax, y, 0, 1.546, .035, .014)) * a['clear'], size=(.0006, .0013), dark=.55)      # freckles
    M.R += (.075 * S(1.522, 1.540, y) + .055 * g2(ax, y, .034, 1.482, .022, .020) + .04) * sk * (1 - a['lip']) + a['lip'] * .10        # no oil on a face that has not eaten: dust, and dry skin
    near = (1 - S(.0085, .011, a['dl'])) * sk; wet = (1 - S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.225, .098, .068]) - np.log([.43, .165, .13])); inner = (1 - S(.0205, .0225, ax)) * near * (1 - S(.8, 2., a['out_e'])) * .7 * (1 - wet); M.c += inner[:, None] * (np.log([.27, .110, .080]) - np.log([.46, .15, .12]))      # the wet rim of the lids: brown-rose, not pale salmon
    M.c += (g2(ax, y, .0270, 1.4396, .0024, .0020) * S(-.03, .02, z) * (1 - a['lip']))[:, None] * [-.32, -.38, -.40] + (g2(x, y, .0275, 1.4384, .0030, .0027) * S(-.03, .02, z) * (1 - a['lip']))[:, None] * [-.55, -.55, -.52]      # the corners of the mouth lie in shade, they are no bright spots; the left one folds deeper and caught the light
    deep = (1 - S(.42, .75, a['ao'])) * S(.10, .5, -a['N'][:, 1]) * S(.002, .004, ax) * (1 - S(.0165, .0185, ax)) * S(1.4575, 1.4595, y) * (1 - S(1.470, 1.473, y)) * S(.055, .06, z) * sk; M.c += deep[:, None] * [-.55, -.25, -.22]      # the inside of the nostrils: dark, not red-brown
    q = (1 - a['lip']) * S(.0172, .0185, ax) * (1 - S(.0275, .0290, ax)) * (1 - S(.0014, .0026, np.abs(y - 1.4400))) * (1 - S(.45, .60, a['ao'])); M.c += q[:, None] * (np.log([.115, .040, .030]) - np.log(K.lin(np.array(SKIN['tone']) / 255.)))       # the inside of the lips, right into the corners
    K.scar(M, [(-.0112, 1.4083), (-.0064, 1.4060), (-.0010, 1.4066)], wide=.45, pale=.30, deep=.04)      # from a branch that did not hold


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0090, .0058, .0042], [.0170, .0098, .0062]], tones=[.0066, .0048, .0040, .0092, .0066, .0054])
HAIR = dict(style='temple-plaits', line='F', body=.80, edge=7.5, near=.060, root=.0060, crown=7, top=.013, turn=.078, look=dict(root=[.0062, .0048, .0040], tip=[.0128, .0090, .0068]))      # near black, in a closer wave; hunger thins it
