"""Lina Fen, 81, keeper of the second hearth, healer (Jessie's fifteen: "Keeper, second hearth. Elder keeper and healer"). "Very small, stooped, cropped white
hair, herb tie at her belt, eyes still sharp"; "Slow, clinical, unexpectedly funny" (game/story/cast.json). Fifty years beside carriers with cloth, smoke and
sleeping apart; the oldest woman of the village. Her face follows a reference Jessie supplied for her (24 and 25
Dec 2026), measured, slim, and then grown old. Jessie: the old are old."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# A low round skull, short behind. A broad straight root to a soft wide nose, dark eyes set close under low brows that rise outward, a full lower lip and corners
# that rest turned up, high cheekbones. Eighty-one years on that: slim, hollow under the bones, the lids heavy, the ears long.
FACE = dict(eth={'caucasian': 0.39, 'african': 0.31, 'asian': 0.30}, sex=.0, age=66, own={
    'head/head-scale-horiz-incr': .13, 'head/head-scale-depth-decr': .07, 'head/head-round': .11, 'head/head-diamond': .04, 'head/head-oval': .05, 'head/head-back-scale-depth-decr': .48, 'head/head-square': .06, 'head/head-fat-decr': .38, 'head/head-age-incr': .75,
    'forehead/forehead-scale-vert-decr': .34,
    'cheek/*cheek-bones-incr': .42, 'cheek/*cheek-volume-decr': .34, 'cheek/*cheek-inner-decr': .05,
    'nose/nose-flaring-incr': .07, 'nose/nose-nostrils-width-incr': .12, 'nose/nose-scale-depth-incr': .03, 'nose/nose-scale-horiz-incr': .13, 'nose/nose-scale-vert-incr': .02, 'nose/nose-septumangle-decr': .04, 'nose/nose-volume-incr': .12, 'nose/nose-width3-incr': .15, 'nose/nose-base-down': .04, 'nose/nose-curve-convex': .05, 'nose/nose-point-up': .19, 'nose/nose-trans-up': .03, 'nose/nose-trans-backward': .10, 'nose/nose-nostrils-angle-down': .04,
    'eyes/*eye-scale-decr': .30, 'eyes/*eye-height1-decr': .20, 'eyes/*eye-height2-decr': .30, 'eyes/*eye-height3-decr': .14, 'eyes/*eye-corner1-down': .15, 'eyes/*eye-corner2-down': .03, 'eyes/*eye-epicanthus-out': .06, 'eyes/*eye-eyefold-up': .05, 'eyes/*eye-push1-in': .26, 'eyes/*eye-push2-in': .11, 'eyes/*eye-trans-down': .09, 'eyes/*eye-trans-in': .18, 'eyes/*eye-bag-incr': .16, 'eyes/*eye-eyefold-down': .48,
    'eyebrows/eyebrows-trans-up': .14, 'eyebrows/eyebrows-trans-backward': .04,
    'mouth/mouth-cupidsbow-incr': .02, 'mouth/mouth-lowerlip-height-decr': .07, 'mouth/mouth-lowerlip-volume-incr': .37, 'mouth/mouth-lowerlip-width-decr': .09, 'mouth/mouth-scale-depth-decr': .04, 'mouth/mouth-scale-vert-decr': .26, 'mouth/mouth-upperlip-volume-incr': .39, 'mouth/mouth-upperlip-width-incr': .11, 'mouth/mouth-angles-up': .21, 'mouth/mouth-trans-forward': .08, 'mouth/mouth-trans-down': .04, 'mouth/mouth-upperlip-middle-down': .08, 'mouth/mouth-lowerlip-ext-down': .07, 'mouth/mouth-upperlip-ext-down': .02, 'mouth/mouth-laugh-lines-in': .10, 'mouth/mouth-scale-horiz-decr': .03, 'mouth/mouth-upperlip-height-incr': .08,
    'chin/chin-bones-decr': .48, 'chin/chin-jaw-drop-decr': .03, 'chin/chin-prognathism-incr': .07, 'chin/chin-prominent-decr': .03, 'chin/chin-width-decr': .55, 'chin/chin-triangle': .12, 'chin/chin-height-decr': .06,
    'ears/*ear-lobe-incr': .45, 'ears/*ear-rot-backward': .30, 'ears/*ear-shape-round': .20, 'ears/*ear-scale-incr': .10,
    'neck/neck-scale-horiz-decr': .45, 'neck/neck-scale-depth-decr': .30})

# ---------- skin (../skin.py) ----------
# brown and golden, among the lighter of them, thin and dry as old leaves over the bones, freckled with age at the temples and the scalp
SKIN = dict(tone=(131, 88, 57), freckles=.06, brow=dict(thick=.66, up=.0004, arch=.0024, tilt=.0036, n=400, full=.66, long=.86), hair=[.150, .122, .094], root=[.100, .070, .048], lips=([.132, .045, .027], [.182, .064, .038]), pores=1.2, net=1.6, red=.35, age=1.10, sun=.70, spots=110, lids=1.35)


def marks(M, K):
    """fine lines everywhere, laid over one another like paper that was folded often: round the eyes from looking closely, down the upper lip, across the
    cheeks where nothing fills them any more; the brow lined high up, where it lifts when she has heard something foolish"""
    r, a = M.r, M.a; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; cv = K.curve; face = K.S(-.02, .03, z) * sk * a['clear']
    for k, (dy, L, b, d) in enumerate(((.0040, .013, 34, .5), (.0018, .017, 18, .75), (-.0002, .018, 1, .8), (-.0024, .018, -16, .75), (-.0046, .016, -32, .6))):
        t = np.radians(b); p = np.array([.0490 + .0005 * (k % 2), 1.5032 + dy]); u = np.array([np.cos(t), np.sin(t)]); v = np.array([-u[1], u[0]]); M.line(cv(p, p + u * L * .5 - v * L * .06, p + u * L + v * L * .03), d * .70, .66, fade=(.10, .50)); q = p + u * L * r.uniform(.45, .65); M.line(cv(q, q + (u * .9 + v * r.choice([-.3, .3])) * L * .40), d * .30, .48, fade=(.2, .5))
    for k in range(5): M.line(cv((.0425 + k * .0034, 1.4860 - k * .0016), (.0465 + k * .0031, 1.4770 - k * .0032), (.0470 + k * .0026, 1.4660 - k * .0040)), .20 * r.uniform(.7, 1.15), .90, wob=.0010, red=.5)
    for k in range(4): M.line(cv((.0325 + k * .0040, 1.4530 - k * .0006), (.0348 + k * .0040, 1.4430 - k * .0004), (.0340 + k * .0036, 1.4320 + k * .0014)), (.28, .22, .17, .12)[k], .90, wob=.0009, red=.5)
    for h, l, d, w in ((1.5440, .026, .34, 1.35), (1.5505, .034, .46, 1.60), (1.5572, .034, .46, 1.65), (1.5640, .029, .36, 1.55), (1.5702, .019, .22, 1.40)):
        q = r.uniform(-.004, .004); M.line(cv((-l + q, h - .0020), (-l * .55 + q, h + .0011), (q, h + .0002), (l * .55 + q, h + .0011), (l + q, h - .0020)), d, w, both=False, wob=.0010, red=.45, fade=(.32, .32))
    for k in range(6): M.line(cv((.0500 + k * .0024, 1.4740 - k * .0010), (.0480 + k * .0026, 1.4600 - k * .0012), (.0440 + k * .0030, 1.4440 - k * .0006)), .24 * r.uniform(.6, 1.2), .95, wob=.0014, red=.3)      # long soft folds down the side of the cheek to the jaw
    for q in np.linspace(-.0170, .0170, 12): q = q + r.uniform(-.0007, .0007); M.line(cv((q, 1.4494 - .0022 * (abs(q) / .018) ** 1.5), (q * 1.06 + r.normal(0, .0004), 1.4494 + r.uniform(.0045, .0085))), .07 * r.uniform(.5, 1.2), .50, both=False, wob=.0003, red=.3)      # fine lines over the lip
    for h, w in ((1.4040, .036), (1.3960, .044), (1.3870, .046), (1.3790, .044)): q = r.uniform(-.004, .004); M.line(cv((-w + q, h + .005), (-w * .4 + q, h - .001), (w * .4 + q, h - .001), (w + q, h + .005)), .26 * r.uniform(.8, 1.2), 1.5, both=False, wob=.0010, red=.2)      # rings of the neck
    K.age_lines(M, 1.40, brow=.12, eyes=1.05, mouth=.55, neck=.80)
    M.crepe((K.g2(ax, y, .044, 1.466, .023, .032) * face).clip(0, 1), .130, .0016, (.30, .95), 101); M.crepe((K.g2(ax, y, .046, 1.460, .021, .028) * face).clip(0, 1), .100, .0014, (.86, -.5), 102); M.crepe((K.g2(ax, y, .052, 1.500, .013, .016) * face).clip(0, 1), .11, .0010, (1, .1), 103); M.crepe((K.S(1.530, 1.540, y) * face).clip(0, 1), .060, .0014, (1, .05), 104); M.crepe((K.g2(ax, y, .0, 1.424, .020, .010) * face).clip(0, 1), .060, .0011, (.3, 1), 105)
    M.R += .16 * a['lip'] + .10 * K.S(1.525, 1.545, y) * sk * a['clear']; K.weather(M, .75, 0, .0); M.spots(130, (K.g2(ax, y, .050, 1.488, .018, .028) + .9 * K.S(1.530, 1.55, y)) * a['clear'] * K.S(-.03, .02, z), size=(.0010, .0036), dark=.62)
    k = 1 - K.S(.02, .30, a['lip']); M.c[:, 1] = np.where(k > .5, np.maximum(M.c[:, 1], M.c[:, 0] * 1.05 - .02), M.c[:, 1]); M.c[:, 2] = np.where(k > .5, np.maximum(M.c[:, 2], M.c[:, 0] * 1.18 - .05), M.c[:, 2])      # folds are brown in the shade, never red: red reads as blood
    near = (1 - K.S(.0085, .011, a['dl'])) * sk; wet = (1 - K.S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.230, .095, .066]) - np.log([.43, .165, .13]))      # the lower lid's rim: brown rose in the shade of the lashes, not a bright line
    # her beauty marks: one raised above the corner of the mouth on her right side, a few small ones
    for mx, my, w, d, h in ((-.0290, 1.4565, .00190, 1.35, .38), (-.0345, 1.4325, .00075, .75, .10), (.0085, 1.4275, .00070, .70, .08), (.0005, 1.5585, .00080, .70, .08), (.0440, 1.4700, .00070, .60, .06), (-.0560, 1.4620, .00080, .65, .08)):
        k = 1 - K.S(.55, 1.15, np.hypot(x - mx, y - my) / w * (1 + .10 * np.sin(np.arctan2(y - my, x - mx) * 3 + mx * 900))); k = k * (z > 0) * sk; M.c += (k * d)[:, None] * [-1.05, -1.30, -1.25]; M.H += h * k; M.R += .12 * k


# how she smiles: lips closed, the corners up more than out, the cheeks up under the eyes, a fold beside the mouth (../person.py)
SMILE = dict(mouthSmile=.60, mouthUpperUp=.55, mouthDimple=.30, cheekSquint=.75, noseSneer=.18, mouthShrugUpper=.22, cheekPuff=.22)
UNFOLD = 'soft'       # person.py lays the small folds under her jaw flat, and eases the line where jaw and throat meet


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
# very dark brown, a little lighter toward the rim; lashes dark, brows silver over dark roots
LOOK = dict(sex='f', iris=[[.0100, .0052, .0028], [.0240, .0108, .0048]], tones=[.030, .024, .019, .165, .138, .108])
# curly (Jessie, 24 Dec 2026: "Make Lina's hair curly"): short, white and thin with her years, wound in loose rings. Before that she wore thin-crop, which stays among the styles
HAIR = dict(style='thin-curls', line=[[0, 45.5], [12, 45], [25, 44.5], [38, 45.5], [48, 51], [58, 62], [67, 73], [76, 88], [84, 95], [92, 92], [100, 83], [108, 89], [116, 105], [124, 118], [145, 131], [180, 135]])
