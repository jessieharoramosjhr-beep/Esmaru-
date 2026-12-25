"""Aulinai, 19, Lisuna's friend since they were small (source/main/055zzzb, 055zzzc; game/story). She has no card in cast.json and is not on Jessie's
sheet of the fifteen; what the story says of her is all there is, and it is a good deal: the two of them climbed the same trees, she tied knots with her
teeth, she "used to put her whole face in the spring and come up laughing", she threaded tiny holed shells in her hair, "two sets of feet and one laugh".
Then she went missing
and came back Pale (docs/LISUNA.md): starving, chalk white, still herself. She has one line, in the ravine ("You cut it."). She leads Lisuna down to the ship."""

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
# One of the Pale. Jessie, 24 Dec 2026, of her: "make sure aulinai has pale skin". A quarter of her own brown is left, the rest is chalk, as the game turns
# anyone (turnedDNA, 011): not a fair skin with blood in it but a brown one the blood has gone out of. Grey and violet where it lies thin over bone (round
# the eyes, the temples, under the cheekbones), veins showing, dry lips with a little of their brown-rose left, a freckle or two. What keeps her Keilan is
# what the Pale does not take: near-black hair, strong dark brows, dark brown eyes and her own bones. Earth on her feet.
# root goes below nothing on purpose: under the thickest hair the painter still leaves 7 parts in 100 of bare skin, and of chalk that is enough to make the whole scalp grey.
SKIN = dict(tone=(186, 174, 164), ref=.16, freckles=.08, brow=dict(thick=1.0, up=-.0011, arch=-.0005, tilt=-.0002, outer=-.0015, n=820, full=.72, long=1.0), hair=[.0105, .0074, .0060], root=[-.0160, -.0150, -.0135], under=4.5, lips=([.190, .124, .110], [.248, .168, .147]), red=0., lids=.35, pores=.8, sun=.08, age=.5, dust=.9, wrap=(112, 62, 34))


def marks(M, K):
    a, S, g2 = M.a, K.S, K.g2; x, y, z, ax, sk, P = a['x'], a['y'], a['z'], a['ax'], a['sk'], a['P']; skin = sk * (1 - a['lip']); front = S(-.03, .02, z); K.age_lines(M, .10, brow=.3, eyes=1.6, mouth=.8, neck=.3); K.weather(M, .10); c0 = M.c.copy()
    M.spots(90, (g2(ax, y, 0, 1.480, .016, .015) + g2(ax, y, .030, 1.480, .017, .012) + .25 * g2(ax, y, .046, 1.492, .014, .018) + .12 * g2(ax, y, 0, 1.546, .035, .014)) * a['clear'], size=(.0006, .0013), dark=.45); M.c = c0 + (M.c - c0) * [1.15, .80, .64]      # a few freckles, hardly seen now
    # thin skin over bone, and no blood under it: violet in the sockets, colder and greyer at the temples, under the cheekbones, beside the nose, along the jaw
    soft = 1 + .30 * K.noise3(P, .009, 41) + .15 * K.noise3(P, .003, 42); under = g2(ax, y, .0300, 1.4925, .0160, .0062) + .9 * g2(ax, y, .0185, 1.5000, .0050, .0085) + .55 * g2(ax, y, .0330, 1.5155, .0170, .0050) + .45 * g2(ax, y, .0470, 1.5010, .0060, .0090)
    hollow = .85 * g2(ax, y, .0470, 1.4530, .0130, .0150) + .75 * g2(ax, y, .0600, 1.5240, .0110, .0170) + .35 * g2(ax, y, .0170, 1.4720, .0045, .0090) + .30 * g2(ax, y, .0, 1.4240, .0130, .0035)
    M.c += ((under.clip(0, 1.1) * soft) * skin * front)[:, None] * [-.36, -.43, -.27] + ((hollow * soft) * skin)[:, None] * [-.23, -.23, -.15]
    ear = S(.066, .078, ax) * np.exp(-((y - 1.497) / .030) ** 4) * sk; wing = g2(ax, y, .0145, 1.4680, .0040, .0050) * S(.055, .065, z); M.c += ((.9 * ear + .8 * wing) * skin)[:, None] * [-.20, -.18, -.11]
    v = lambda size, seed, thin: np.clip(1 - np.abs(K.noise3(P * [1, .55, 1], size, seed) + .25 * K.noise3(P, size * .3, seed + 1)) * thin, 0, 1) ** 1.4      # veins, blue-green, blurred by the skin over them
    M.c += ((v(.020, 34, 6.5) * g2(ax, y, .0600, 1.5270, .0120, .0200) + .8 * v(.024, 36, 8.) * (1 - S(1.385, 1.402, y)) * S(.012, .030, ax) + .35 * v(.014, 38, 6.) * under.clip(0, 1)) * skin)[:, None] * [-.26, -.10, -.08]
    near = (1 - S(.0085, .011, a['dl'])) * sk; wet = (1 - S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.240, .150, .135]) - np.log([.43, .165, .13])); inner = (1 - S(.0205, .0225, ax)) * near * (1 - S(.8, 2., a['out_e'])) * .7 * (1 - wet); M.c += inner[:, None] * (np.log([.33, .18, .165]) - np.log([.46, .15, .12]))      # the rims of the lids: no red in them
    M.R += (.075 * S(1.522, 1.540, y) + .055 * g2(ax, y, .034, 1.482, .022, .020) + .05) * skin        # no oil on a face that has not eaten: dust, and dry skin
    dry = K.noise3(P * [1, .35, 1], .0016, 51); crack = np.clip(1 - np.abs(K.noise3(P * [1, .22, 1], .0014, 52)) * 7, 0, 1) ** 1.5 * a['lip'] * S(.12, .4, a['t']); M.R += a['lip'] * .17; M.H -= .045 * crack; M.c += (crack * .4)[:, None] * [-.34, -.42, -.38] + (np.clip(dry - .25, 0, 1) * a['lip'] * S(.25, .6, a['t']))[:, None] * [.22, .30, .28]      # dry, cracked, the old skin lifting in flakes
    deep = (1 - S(.42, .75, a['ao'])) * S(.10, .5, -a['N'][:, 1]) * S(.002, .004, ax) * (1 - S(.0165, .0185, ax)) * S(1.4575, 1.4595, y) * (1 - S(1.470, 1.473, y)) * S(.055, .06, z) * sk; M.c += deep[:, None] * [-.85, -.45, -.40]      # the inside of the nostrils: dark, not red-brown
    M.c += (g2(ax, y, .0270, 1.4396, .0024, .0020) * front * (1 - a['lip']))[:, None] * [-.30, -.32, -.30] + (g2(x, y, .0275, 1.4384, .0030, .0027) * front * (1 - a['lip']))[:, None] * [-.42, -.44, -.42]      # the corners of the mouth lie in shade, they are no pale spots; the left one folds deeper and caught the light
    q = (1 - a['lip']) * S(.0172, .0185, ax) * (1 - S(.0275, .0290, ax)) * (1 - S(.0014, .0026, np.abs(y - 1.4400))) * (1 - S(.45, .60, a['ao'])); M.c += q[:, None] * (np.log([.100, .055, .052]) - np.log(K.lin(np.array(SKIN['tone']) / 255.)))       # the inside of the lips, right into the corners
    K.scar(M, [(-.0112, 1.4083), (-.0064, 1.4060), (-.0010, 1.4066)], wide=.45, pale=.15, deep=.04)      # from a branch that did not hold


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0082, .0056, .0043], [.0145, .0090, .0062]], tones=[.0066, .0048, .0040, .0092, .0066, .0054])
HAIR = dict(style='temple-plaits', line='F', body=.75, edge=7.5, near=.060, root=.0060, crown=7, top=.013, turn=.078, look=dict(root=[.0062, .0048, .0040], tip=[.0128, .0090, .0068]))      # near black, in a closer wave; hunger thins it
