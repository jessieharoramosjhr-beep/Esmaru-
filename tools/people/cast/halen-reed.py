"""Halen Reed, 27, who lives alone beside the Pale Ones' caves because his brother is in there (docs/HALEN.md; Jessie's page of 28 Dec 2026, "Halen Reed: the man by the caves").

Jessie, 29 Dec 2026, with four picture sheets (docs/concepts/halen): "Let's begin making his model". And, while it was being made: "He should for his people, but he also shouldn't ... it literally
explains his backstory. He has been not around them." So he has a Reed's bones and a Reed's brown, and ten years alone on top: more sun and salt than anyone in the village, a beard nobody
trims, hair he ties back himself, scars nobody asks about. The sheets show the look to aim for; nothing of them is in here but measures, taken off them by eye and ruler."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# The shares were found by laying the shared head on 34 marks of the front and the side view (least squares); own/halen-reed is one wide, gentle warp for what they could not say (at most 4 mm)
FACE = dict(eth={'caucasian': .66, 'african': .34}, sex=1., age=27, size=1.0573, own={
    'chin/chin-prognathism-incr': 0.5, 'chin/chin-prominent-incr': 0.5, 'eyes/*eye-trans-down': 0.5, 'nose/nose-trans-up': 0.5, 'nose/nose-point-up': 0.5,
    'mouth/mouth-angles-down': 0.5, 'head/head-scale-vert-decr': 0.5, 'eyebrows/eyebrows-trans-backward': 0.5, 'eyes/*eye-scale-incr': 0.44,
    'mouth/mouth-upperlip-width-incr': 0.4, 'nose/nose-base-up': 0.39, 'forehead/forehead-trans-backward': 0.37, 'nose/nose-curve-convex': 0.3,
    'mouth/mouth-scale-horiz-incr': 0.29, 'mouth/mouth-upperlip-middle-up': 0.29, 'head/head-fat-incr': 0.21, 'mouth/mouth-upperlip-height-incr': 0.2,
    'nose/nose-trans-forward': 0.19, 'forehead/forehead-temple-incr': 0.18, 'mouth/mouth-trans-forward': 0.18, 'chin/chin-bones-decr': 0.17,
    'head/head-scale-horiz-decr': 0.16, 'eyes/*eye-trans-in': 0.15, 'chin/chin-height-decr': 0.14, 'chin/chin-height-incr': 0.14,
    'nose/nose-greek-incr': 0.12, 'cheek/*cheek-volume-incr': 0.12, 'cheek/*cheek-bones-incr': 0.12, 'eyebrows/eyebrows-trans-forward': 0.11,
    'mouth/mouth-trans-up': 0.1, 'nose/nose-compression-uncompress': 0.06, 'head/head-square': 0.06, 'head/head-rectangular': 0.05,
    'nose/nose-scale-vert-decr': 0.05, 'mouth/mouth-scale-vert-incr': 0.05, 'nose/nose-scale-depth-incr': 0.04, 'mouth/mouth-lowerlip-volume-decr': 0.04,
    'ears/*ear-scale-incr': 0.6, 'ears/*ear-scale-vert-incr': 0.4, 'ears/*ear-trans-down': 0.32, 'ears/*ear-trans-forward': 0.28, 'ears/*ear-lobe-decr': 0.55, 'own/halen-reed': 1.})

# the opening of his eyes, millimetres out from the middle of the face and up from the middle of the ball: long, heavy lidded, both corners at one height; the upper lid lies over a third of the iris
UP = np.array([(17.4, -4.3), (18.4, -3.9), (19.8, -2.7), (21.6, -1.1), (24, .7), (27, 2.0), (30, 2.45), (33, 2.25), (36, 1.6), (39, .55), (41.6, -.6), (44, -1.9), (46., -3.0), (48.6, -5.0)])
LO = np.array([(17.4, -4.5), (18.8, -5.0), (21.2, -5.5), (24.5, -5.8), (28, -5.95), (31.5, -5.85), (35, -5.35), (38.5, -4.6), (41.5, -3.95), (44., -3.45), (46., -3.25), (48.6, -5.1)])
MEET = [(0, -69.9), (4, -69.5), (8, -69.3), (13, -69.5), (18, -69.9), (22, -70.2), (25, -70.4), (28, -70.6)]          # where his lips meet


# His nose (../nose.py). Jessie, 29 Dec 2026: "Make sure to give extra attention to his eyes and nose. I really don't want him to look like white or Spanish." So it is a North African nose: the root low and broad between
# the eyes, the ridge wide and rounded and not a blade, a full round tip that stands out no further than the wings are strong, wide wings with thick edges and wide nostrils. Length and place as on the sheet (docs/HALEN.md)
def nose_of(N, root):
    root = [(v, z - .9) for v, z in root]
    return dict(N, side=[*root, (0, -.4), (-3, .8), (-6, 2.4), (-9, 4.4), (-12, 6.7), (-16, 9.8), (-20, 12.8), (-24, 15.8), (-27, 17.9), (-30, 19.5), (-33, 20.2), (-37, 19.2), (-41, 16.4)],
        top=[(4, 6.8), (0, 5.5), (-4, 5.1), (-9, 5.2), (-14, 5.5), (-20, 5.6), (-25, 5.4), (-30, 5.0), (-36, 4.4)], walls=[(4, 1.2), (0, .92), (-8, .80), (-16, .72), (-22, .60), (-28, .44), (-36, .36)], edge=5.0, roof_to=-38., foot=-47.2,
        tip=dict(u=3.3, v=-33.4, z=14.3, r=6.3), soft_tip=9., wing=dict(at=(12.3, -38.2, 1.6), r=(12.0, 8.6, 6.6), yaw=37, groove=(3.1, 6.)),
        rim=[(18.4, -46.0), (16.9, -42.2), (15.2, -39.7), (13.2, -39.0), (11, -39.0), (8, -39.7), (4, -41.8), (0, -44.0), (-3, -45.6), (-7, -46.4)], column=[(-36.6, 14.7, 5.7), (-40.9, 11.4, 5.1), (-43.2, 6.8, 3.9), (-43.2, 3., 3.9)],
        nostril=[(4.5, 8.6), (6.0, 12.8), (9.6, 12.6), (13.6, 8.8), (15.0, 3.8), (13.0, .2), (8.4, .2), (5.0, 3.8)], bed=[(6, 9), (0, 10), (-8, 11.5), (-16, 16.5), (-24, 21), (-33, 24), (-41, 23.5), (-45, 20), (-51, 13)], cheek=[(4, 5.), (-10, 5.), (-22, 4.2), (-29, 1.8), (-39, .9), (-43, 1.4), (-47, 3)])


BONES = [
    ([(4, 14), (12, 12.5), (22, 13), (32, 14.5), (41, 13)], 2.4, 5.2, 35),       # the bone of the brow, low and heavy
    ([(14, 8), (22, 7), (30, 7.6), (38, 7.5), (44, 4.5)], 1.7, 3.6, 35),         # and the skin that hangs from it close over the lid
    ([(38, -21), (47, -18), (56, -14), (63, -9)], 1.4, 6.0, 28),                 # the cheekbone
    ([(60, -32), (52, -40), (45, -50), (40, -60)], -1.0, 10., 22),               # the flat plane under it
    ([(57, -52), (56, -66)], .8, 8.0, 5),                                        # the chewing muscle
    ([(57, -72), (50, -86), (39, -98), (26, -108)], 1.3, 4.0, 0),                # the edge of the jaw
    ([(12, -104)], .9, 6.0, 60), ([(0, -90), (13, -90.5)], -1.2, 4.0, 60),       # the chin's two corners, the fold over it
    ([(60, 24), (60, 38)], -.8, 13., 5)]                                         # the temple


def close(P0, P, part):
    """the lining of the mouth, and whatever else meets the skin at one line, goes along where only the skin was moved: it stood .8 mm off his lips at the corners (tools/creator/check.py found it, 29 Dec 2026)"""
    from scipy.spatial import cKDTree
    sk, no = np.flatnonzero(part == 0), np.flatnonzero(part == 3); d, k = cKDTree(P0[sk]).query(P0[no]); on = d < 2e-5
    if not on.any(): return
    rim = no[on]; by = P[sk[k[on]]] - P[rim]; d, k = cKDTree(P0[rim]).query(P0[no], k=6); w = 1 / (d + 1e-6) ** 2; P[no] += (by[k] * (w / w.sum(1, keepdims=True))[..., None]).sum(1) * np.exp(-(d[:, :1] / .005) ** 2)


def clear(P0, eyes0, P, eyes):
    """no point of a lid inside the ball it lies on that did not lie in it on the shared head"""
    for a, b in zip(eyes0, eyes):
        was = np.linalg.norm(P0 - a[:3], axis=1) - a[3]; v = P - b[:3]; d = np.linalg.norm(v, axis=1); m = (was > -5e-5) & (d < b[3] + 2e-5); P[m] = b[:3] + v[m] / d[m, None] * (b[3] + 2e-5)
        if m.any(): print('lid points lifted out of the ball:', int(m.sum()))


def face(P, I, eyes, part, say=False):
    """the last hand on the finished head (../sculpt.py); P and eyes are changed in place, in metres"""
    import sculpt as K, nose; S, g = K.S, K.g; P0, eyes0 = P.copy(), eyes.copy(); sk = part == 0; x, y, z = P.T; sg = np.sign(x); hd = P[:, 1] > eyes[0, 1] - .175
    mm = lambda: (np.abs(P[:, 0]) * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000)
    # 62.5 mm from pupil to pupil, and what lies round each eye along with it
    e = eyes[0].copy(); out = .03125 - e[0]; d = np.sqrt((np.abs(x) - e[0]) ** 2 + ((y - e[1]) * 1.1) ** 2 + ((z - e[2] - .012) * .8) ** 2); P[:, 0] += sg * out * (1 - S(.015, .036, d)) * S(.007, .0165, np.abs(x)) * (z > -.01); eyes[:, 0] += np.sign(eyes[:, 0]) * out
    K.lids(P, I, eyes, np.where((d < .036)[:, None], P.copy(), P0), np.c_[eyes[:, 0], eyes0[:, 1:]], sk, UP, LO, say=say); Q = P.copy(); K.under_eyes(Q, I, eyes, sk, LO); P[:] += (Q - P) * .7
    h = type('H', (), dict(P=P, I=I, eyes=eyes, part=part)); top = np.array([13., 9, 6, 3, 0]); pr = K.profile(h, top); nose.build(P, I, eyes, part, nose_of(nose.PROUD, [(v_, float(r - pr[4])) for v_, r in zip(top[:4], pr)]), say=say); nose.bend(P, eyes, part, 1.)
    u, v, z = mm(); K.ease(P, I, .8 * S(11, 14, u) * S(25, 20, u) * S(-6.4, -8.2, v) * S(-24, -17, v) * sk, 14)          # from the side of the nose into the hollow under the inner corner without a crease
    low = eyes.copy(); low[:, 1] -= .0045; K.lips(P, I, low, part, [(a, b + 4.5) for a, b in MEET], say=say)          # K.lips looks for a mouth 58 to 72 mm under the eyes; his lies lower
    u, v, z = mm(); edge = np.interp(u, [0, 7, 14, 20, 27], [-59.5, -56.8, -59.5, -63, -69]); P[:, 1] -= 1.3 * np.exp(-((v - edge) / 5.6) ** 2) * (1 - S(20, 29, u)) * S(20, 34, z) * sk / 1000          # the red of the upper lip ends lower than on the shared head
    K.bones(P, I, eyes, part, BONES)
    # the fold of the upper lid runs down over the inner corner (three skulls in four of the fifty had the bone for it), and the lid itself hangs low and thick
    u, v, z = mm(); P[:, 1] -= (1.5 * g(u, 20.5, 3.4) * g(v, 1.6, 3.0) + .9 * S(22, 27, u) * S(47, 38, u) * g(v, 6.2, 2.6)) * (z > eyes[0, 2] * 1000 - 4) * sk / 1000; P[:, 2] += .7 * g(u, 19.5, 3.0) * g(v, .4, 3.4) * (z > eyes[0, 2] * 1000 - 2) * sk / 1000
    u, v, z = mm(); P[:, 2] += (1.5 * g(v, -78, 6.) + .8 * g(v, -63, 5.)) * (1 - S(12, 27, u)) * S(20, 34, z) * sk / 1000          # full lips
    close(P0, P, part)
    import photofit; photofit.carry(P, eyes, 'halen-reed')          # and all of it onto his photos (below)
    clear(P0, eyes0, P, eyes)


# ---------- his photos (../photofit.py): what was read off docs/concepts/halen/face.jpg, in picture elements, so one head fits all three. Jessie, 29 Dec 2026: "he should look exactly like in the photos, compare from every angle"
PHOTOS = dict(
    front=dict(start=(0, 0, 0), size=.576, at=(281.5, 276), middle=(284, 340), outline=[(397, 300), (397.5, 315), (397, 330), (396.5, 345), (395.5, 360), (394.5, 375), (394, 390), (393.5, 400), (392, 410), (389.5, 420), (385.5, 430), (377, 440), (367, 450), (354, 459), (340, 468), (325, 475), (305, 480), (287, 482), (268, 480), (248, 475), (231, 468), (216, 459), (203, 450), (194, 440), (185, 430), (179, 420), (175, 410), (173, 400), (171.5, 390), (171, 375), (170.5, 360), (169.5, 345), (167.5, 330), (166, 315), (165.5, 300)]),
    side=dict(start=(-90, 0, 0), size=.585, at=(1152, 274), middle=(1160, 330), outline=[(1127, 185), (1118, 200), (1111, 212), (1107, 221), (1104.5, 231), (1103, 240), (1105, 250), (1107, 258), (1104, 265), (1100, 270), (1092, 280), (1086, 290), (1079, 301), (1071, 310), (1067, 317), (1066.5, 322), (1068, 330), (1074, 337), (1082, 341.5), (1089, 344), (1087, 350), (1084, 358), (1082, 366), (1085, 375), (1092, 382), (1085, 389), (1084, 396), (1090, 402), (1095, 410), (1099, 418), (1095, 428), (1092, 437), (1091.5, 446), (1095, 454), (1103, 461), (1115, 465), (1132, 466.5), (1150, 466.5), (1168, 465), (1183, 462.5), (1194, 464)]),
    quarter=dict(start=(-34, 0, 0), size=.576, at=(692, 268), middle=(725, 350), free=.5, loose=1.25, outline=[(621, 310), (623, 325), (627, 340), (630, 354), (632.5, 368), (635, 381), (638, 395), (641, 410), (643.5, 425), (646, 437), (649, 447), (655, 455), (664, 461), (682, 464), (706, 466), (735, 465), (760, 460), (780, 454), (800, 446), (818, 438), (830, 430), (840, 418), (845, 406)]))
JAW = ([(57, -72), (54, -79), (50, -86), (45, -92), (39, -98)], 'side', [(1210, 452), (1230, 440), (1248, 429), (1260, 416), (1267, 402)])
MARKS = dict(
    glabella=(('m', 15), dict(front=(286, 250), side=(1103, 238), quarter=(680, 238)), {}, 2.), nasion=(('m', 4), dict(front=(286, 268), side=(1107, 258), quarter=(690, 262)), {}, 1.2), tip=(('m', -33), dict(front=(288, 330), side=(1066.5, 321)), {}, .8),
    under_nose=(('m', -46), dict(front=(287, 357), side=(1089, 344), quarter=(673, 341)), {}, .8), lip_top=(('m', -58.5), dict(front=(289, 381), side=(1083, 362), quarter=(671, 363)), {}, .7), lips_meet=(('m', -69.7), dict(front=(288, 398), side=(1092, 382), quarter=(674, 380)), {}, .7),
    low_lip=(('m', -76), dict(side=(1084, 394)), {}, .9), lip_foot=(('m', -79.5), dict(front=(287, 418), side=(1089, 402), quarter=(677, 402)), {}, 1.), fold=(('m', -87), dict(side=(1099, 417)), {}, 1.2), chin=(('m', -102), dict(side=(1092, 440)), {}, 1.2), under_chin=(('m', -112), dict(front=(287, 480), side=(1112, 464)), {}, 1.8),
    eye_in=(('eye', 18., -4.5), dict(front=(310, 282), quarter=(719, 271)), dict(front=(255, 283), quarter=(670, 267)), .9), eye_out=(('eye', 47.5, -3.6), dict(front=(367, 277), side=(1171, 272), quarter=(784, 271)), dict(front=(199, 281)), 1.4), lid=(('eye', 31, 2.5, 14), dict(side=(1140, 272)), {}, 1.5),
    brow_in=(('f', 10, 9), dict(front=(303, 262), quarter=(700, 248)), dict(front=(268, 262), quarter=(668, 247)), 1.2), brow_top=(('f', 42, 20), dict(front=(349, 242), quarter=(752, 232)), dict(front=(212, 243)), 1.6), brow_end=(('f', 60, 14), dict(front=(380, 253), side=(1182, 253), quarter=(796, 252)), dict(front=(182, 251)), 1.8),
    wing=(('f', 20.2, -38), dict(front=(320.5, 343), quarter=(715, 333)), dict(front=(251, 343)), .7), wing_back=(('s', 22.5, -35), dict(side=(1124, 330)), {}, 1.), wing_foot=(('f', 16.5, -45), dict(front=(312, 357), side=(1113, 343), quarter=(706, 341)), dict(front=(260, 357)), 1.1),
    mouth=(('f', 28, -71.2), dict(front=(337, 401), side=(1128, 389), quarter=(732, 388)), dict(front=(240, 404), quarter=(645, 381)), 1.), bow=(('f', 6, -57), dict(front=(298, 379), quarter=(681, 362)), dict(front=(280, 379), quarter=(664, 361)), .8), mole=(('f', 43, -17.3), dict(front=(358, 306), side=(1164, 303), quarter=(769, 302)), {}, 1.5),
    lobe=(('s', -79, -55), dict(front=(403, 374), side=(1290, 371), quarter=(865, 374)), dict(front=(168, 378)), 2.), ear_top=(('s', -84, 8.5), dict(side=(1325, 255)), {}, 2.), ear_back=(('s', -103, -10), dict(side=(1352, 285)), {}, 2.), ear_out=(('ear',), dict(front=(431, 318)), dict(front=(141, 322)), 2.))

# the neck: his three sheets do not agree on it (127 mm across in the face photo, 118 on the two of the whole man), so it stands between them
NECK = dict(
    front=[([(178.5, 440), (178.5, 462), (178, 480), (170.5, 491), (152, 507), (134.5, 518.5), (101.8, 534.5), (69, 552.7), (40, 572)], (-1, -.6)), ([(387, 440), (387.6, 462), (388.5, 481), (400, 493.5), (425.5, 507.6), (447, 518.5)], (1, -.6))],
    quarter=[([(664, 472), (664, 487), (645, 502.5), (624, 516.6), (598, 531.4), (564.5, 548.5), (535, 565)], (-1, -.6)), ([(874, 437), (877, 463), (882, 480), (896, 496), (921, 510), (935.7, 518.8)], (1, -.6))],
    side=[([(1203, 482.8), (1211, 496), (1222, 509), (1228, 524), (1231.6, 550.4), (1234.6, 573), (1234.6, 592), (1229, 610.5), (1215, 624), (1201.6, 648), (1186.5, 674)], (-1, .2)), ([(1417, 445), (1425.5, 464), (1436.8, 482.8), (1453, 505), (1472, 528), (1492, 550)], (1, -.6))])
CHEST = dict(quarter=-10, side=-90)          # which way his chest faces in each photo, degrees (the head turns on it): found by trying, the angles at which the neck needs to move least and all three outlines close to half a millimetre


# ---------- skin (../skin.py) ----------
# A Reed's brown (Ivo 104 66 43, Willa 119 77 48), carried outdoors for ten years. Everything below is placed on his own face, in millimetres from the pupils (a['at']), as it was read off the sheet
# The tone was measured on Jessie's fifth picture, on white, where no wall colours the light: red to green 2.05, blue to green .52, in linear light. What stood here before (133, 86, 58) was a third redder: "the skin tone seems a bit off" (Jessie, 29 Dec 2026)
SKIN = dict(tone=(152, 106, 72), freckles=.16, hair=[.0062, .0042, .0033], root=[.0072, .0046, .0036], lips=([.168, .070, .050], [.246, .110, .087]), red=.20, lids=1.05, pores=1.3, net=1.6, sun=1.05, dust=.25, scalp=dict(ears=False, parting=False),
    brow=dict(thick=1., n=1650, full=.97, long=1.12, rag=.26, line=[(.0086, 1.5165, 1.5227), (.0127, 1.5172, 1.5250), (.0156, 1.5188, 1.5257), (.0186, 1.5204, 1.5268), (.0228, 1.5223, 1.5284), (.0274, 1.5237, 1.5301), (.0321, 1.5242, 1.5316), (.0371, 1.5243, 1.5323), (.0423, 1.5239, 1.5310), (.0477, 1.5226, 1.5286), (.0522, 1.5213, 1.5260), (.0555, 1.5203, 1.5228)]))
# (out, his left +; up from the pupils), half its width in mm, how dark: the one under the outer corner of his left eye everybody remembers; the rest are small
MOLES = [((43., -16.6), 1.05, 1.6), ((-52., -30.), .42, .5), ((-14., -57.), .35, .4), ((27., 32.), .40, .5), ((-36., 40.), .38, .45), ((50., -48.), .45, .5), ((-60., -78.), .5, .6), ((22., -124.), .7, .8), ((-9., -140.), .55, .7)]


def lin(c): c = np.array(c, float) / 255.; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def beard_of(x, y, z):
    """how close his beard stands (0 to 1) at a point of his own face: two halves of a moustache with a bare groove between them, running down past the corners of the mouth; a tuft under the lip; a jaw and a chin
    that fill in at the edge and stay thin above it; bare under the corners of the mouth. Nobody trims it"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); u = np.abs(x); f = S(20, 34, z)
    top = np.interp(u, [0, 5, 12.6, 21, 30, 35.6, 40], [-47.4, -47.8, -50.9, -56.4, -61.0, -66.0, -70.5]); low = np.interp(u, [0, 5, 10, 15.5, 21, 28, 34.5, 40], [-57, -58.0, -60.4, -62.6, -65.8, -70.4, -73.4, -76]); lip = S(top + 2.6, top - 3.6, y) * S(low - 2.6, low + 2.0, y) * (.08 + .92 * S(.4, 7.5, u)) * (1 - .35 * S(28, 40, u)) * (1 - S(28.5, 35.5, u)) * S(6, 20, z)
    tuft = np.exp(-np.abs(x / np.interp(y, [-92, -86, -79], [2.4, 4.6, 10.5])) ** 1.6) * S(-76.6, -79.6, y) * S(-90.5, -82, y) * f
    line = np.interp(u, [0, 8, 16, 26, 34, 40, 46, 52, 58, 63, 67, 71], [-92, -93, -97, -98, -87, -71, -60, -50, -39, -26, -10, 6]); under = np.interp(u, [0, 20, 40, 60], [-138, -136, -128, -114]); d = line - y          # how far under its upper line
    deep = np.where(u < 34, S(-1, 15, d), S(-3, 27, d)); edge = np.interp(u, [0, 14, 26, 38, 50, 58, 64], [-112, -112, -109, -104, -94, -84, -66]); jaw = .16 * S(-6, 6, d) + .58 * deep + .30 * np.exp(-((y - edge) / 9.) ** 2)
    jaw *= S(under - 8, under + 14, y) * S(-46, -22, z) * (1 - S(68, 73, u)) * (1 - .35 * np.exp(-((x / 10.) ** 2 + ((y + 101) / 7.) ** 2)))
    return np.clip(np.maximum(np.maximum(lip, tuft), jaw), 0, 1)


def between(M, K, n=11):
    """the few hairs over the root of the nose that keep his brows from quite ending"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['at']; r = np.random.default_rng(91); X, W = [], []
    for _ in range(n): u, v = r.uniform(-7.5, 7.5), r.uniform(7.5, 14.5); th = np.radians(90 - np.sign(u) * r.uniform(8, 40)); L = r.uniform(3.2, 6.); s = np.linspace(0, 1, 60); b = th - np.sign(u) * s * np.radians(r.uniform(5, 25)); X.append(np.c_[u + np.cumsum(np.cos(b)) * L / 60, v + np.cumsum(np.sin(b)) * L / 60]); W.append(r.uniform(.5, .95) * (1.1 - s ** 2))
    k = np.where((np.abs(Q[:, 0]) < 14) & (Q[:, 1] > 4) & (Q[:, 1] < 24) & (Q[:, 2] > 5) & a['sk'])[0]; D, i = cKDTree(np.concatenate(X)).query(Q[k, :2], distance_upper_bound=.4); ok = np.isfinite(D); w = np.exp(-(D[ok] / .085) ** 2) * np.concatenate(W)[i[ok]]; M.c[k[ok]] += w[:, None] * [-1.5, -1.5, -1.4]


def dry_lips(M, K):
    """ten years of wind, salt and sun, and nobody to keep them soft for: dull, with fine creases across the lower lip and pale dry edges between them. They shone as if wet (Jessie's face sheet: no gloss on them at all)"""
    a = M.a; l = a['lip'].astype(float); low = l * (1 - a['upper'].astype(float)); n = K.noise3(a['P'] * [1, .35, 1], .0030, 341); M.R += .36 * l
    for w, k, sd in ((.0017, .052, 342), (.0011, .032, 343)): c = (1 - np.abs(np.sin((a['x'] + .0016 * K.noise3(a['P'] * [1, .3, 1], .0036, sd)) * np.pi / w))) ** 6 * (.45 + .9 * n.clip(-.4, 1)); M.H -= k * c * (low + .5 * (l - low)); M.c -= (.13 * c * l)[:, None] * [1., 1.15, 1.1]
    f = low * K.S(.10, .55, K.noise3(a['P'] * [1, 1.6, 1], .0016, 344)); M.c += (.10 * f)[:, None] * [.8, 1., 1.]; M.R += .06 * f
    M.c += (low * .13)[:, None] * [-.9, -1., -1.]; M.H += low * (.030 * K.noise3(a['P'], .0021, 345) + .022 * K.noise3(a['P'], .0010, 346))          # beside his cheek the lower lip is .83 as light on the portrait; it was .90


def moles(M, K):
    a = M.a; P = a['P']; Q = a['at']; f = np.where(a['sk'])[0]
    for i, (at, r, dark) in enumerate(MOLES):
        c = f[np.argmin(((Q[f][:, :2] - at) ** 2).sum(1) + 1e4 * (Q[f][:, 2] < 0))]; d = np.linalg.norm(Q - Q[c], axis=1) / r; k = d < 3; q = d[k] * (1 + .18 * K.noise3(P[k] + i, .0011, 41)); w = 1 - K.S(.62, 1.30, q)
        M.c[k] += (w * dark * (.86 + .22 * np.exp(-(q / .5) ** 2)))[:, None] * [-1.15, -1.45, -1.40] + ((1 - K.S(1.0, 2.1, q)) * dark * .10)[:, None] * [-.4, -1., -1.]; M.H[k] += .16 * dark * (1 - K.S(.2, 1.15, q)) * min(r, 1)


def freckles(M, K, n=950):
    """sun freckles, not a child's: small, red-brown, uneven in size and strength, over the nose and the tops of the cheeks, fewer on the brow, hardly any below"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['at']; r = np.random.default_rng(271); g = lambda v, c, w: np.exp(-((v - c) / w) ** 2); u, v = np.abs(Q[:, 0]), Q[:, 1]
    p = (1.0 * g(u, 0, 13) * g(v, -20, 16) + .95 * g(u, 40, 19) * g(v, -19, 13) + .45 * g(u, 20, 16) * g(v, -24, 14) + .30 * g(u, 0, 46) * g(v, 40, 20) + .10 * (v > -100)) * a['clear'] * a['sk'] * (Q[:, 2] > -12) / np.maximum(a['ppm'], 1.5) ** 2 * (1 + .8 * K.noise3(a['P'], .010, 87)).clip(.15)
    p = p.clip(0); i = r.choice(len(Q), n, p=p / p.sum()); R = r.lognormal(np.log(.36), .42, n).clip(.16, 1.05); D, j = cKDTree(Q[i]).query(Q, k=3, distance_upper_bound=1.6); ok = np.isfinite(D); R_ = np.append(R, 1.)[j]; s = np.append(r.uniform(.25, 1., n), 0.)[j]; w = np.where(ok, (1 - K.S(.55, 1.25, D / R_ * (1 + .22 * K.noise3(a['P'], .0009, 88))[:, None])) * s, 0).max(1) * a['sk']
    M.c += (w * 1.05)[:, None] * [-.34, -.62, -.66]          # on the portrait one has to look for them: fewer and paler than they were


def eyes_of(M, K):
    """dark lids and deep sockets: brown shade over the upper lid to the brow, darkest inside, and under the eye; the roots of the lashes a thin dark line above and hardly one below"""
    a = M.a; S, g = K.S, K.g2; ax, y, o, sk = a['ax'], a['y'], a['out_e'], a['sk']; near = (1 - S(.0085, .011, a['dl'])) * sk; up = y > np.interp(ax, [.018, .031, .045], [1.5035, 1.5042, 1.5050]); fade = S(.0190, .0240, ax); r = .86 + .14 * K.noise3(a['P'], .0009, 71)
    l = np.where(up, .62 * np.exp(-((o - 1.25) / .95) ** 2) * (1 + .3 * S(.030, .042, ax)), .17 * np.exp(-((o - 1.15) / .50) ** 2) * S(.024, .036, ax)) * near * fade * r; M.c += l[:, None] * [-1.15, -1.25, -1.15]; M.R += .15 * l
    q = (1.15 * g(ax, y, .0275, 1.5118, .0175, .0062) + .95 * g(ax, y, .0150, 1.5110, .0062, .0095)).clip(0, 1.3) * sk * S(.0, .03, a['z']) * (1 - a['base']); M.c += q[:, None] * [-.24, -.33, -.33]; M.R += .10 * q
    f = np.exp(-((o - np.interp(ax, [.018, .032, .046], [3.6, 3.0, 3.4])) / .50) ** 2) * up * near * S(.0185, .0225, ax); M.c += f[:, None] * [-.26, -.36, -.35]; n = 1 + .4 * K.noise3(a['P'], .006, 93); Q = a['at']
    t = np.exp(-((np.abs(Q[:, 0]) - 30) / 14.) ** 2 - ((Q[:, 1] + 9.5) / 4.6) ** 2) * (Q[:, 2] > -8) * sk; M.c += (.85 * t * n).clip(0, 1)[:, None] * [-.22, -.32, -.26]


def life(M, K):
    """not one even brown: burnt red-brown over nose, cheekbones and brow where the sun lands, sallow under the cheekbones and round the mouth; dry, with a shine only on nose and brow"""
    a = M.a; Q = a['at']; u, v = np.abs(Q[:, 0]), Q[:, 1]; g = lambda x, c, w: np.exp(-((x - c) / w) ** 2); c = a['clear'] * a['sk'] * (Q[:, 2] > -30); P = a['P']; n1, n2 = K.noise3(P, .011, 72), K.noise3(P, .0045, 73)
    w = (1.0 * g(u, 0, 7.5) * g(v, -26, 20) + .42 * g(u, 42, 18) * g(v, -20, 13) + .22 * g(u, 0, 44) * g(v, 42, 20)) * (1 + .45 * n1 + .30 * n2); M.c += (w * c)[:, None] * [.17, .09, .12]; M.c += ((.24 * n1 + .22 * n2) * c)[:, None] * [-.03, -.10, -.09]
    h = (g(u, 50, 13) * g(v, -50, 20) + .5 * g(u, 24, 12) * g(v, -88, 11) + .55 * g(u, 60, 12) * g(v, 8, 26)) * c; M.c += h[:, None] * [-.06, -.11, -.19]
    M.c += (g(u, 11.5, 4.) * g(v, -17, 15) * c)[:, None] * [-.10, -.17, -.29]          # the sides of the nose: orange brown beside the pink light of the ridge
    M.R += c * (.10 * g(u, 0, 50) * g(v, 45, 22) + .07 + .09 * n2 + .10 * g(u, 50, 16) * g(v, -50, 24)); M.H += c * (.014 * K.noise3(P, .0011, 74) + .012 * K.noise3(P, .0019, 75))
    # the grain: held against the portrait patch by patch, brow and cheeks had half its fine light and dark (a spread of .036 of the tone against .050 to .10). Small dry flecks, darker lows between them, and a surface that breaks up the shine
    f1, f2, f3 = K.noise3(P, .0026, 76), K.noise3(P, .0013, 77), K.noise3(P, .0007, 78); k = c * (.75 + .45 * g(u, 40, 26) * g(v, -28, 26) + .25 * g(v, 42, 22)); q = .070 * f1 + .062 * f2 + .040 * f3; M.c += (q * k)[:, None] * [.86, 1.05, 1.12]; M.H += k * (.034 * f1 + .040 * f2 + .030 * f3); M.R += k * (.05 + .05 * f1 - .03 * f3)          # the relief makes it skin: matte paint on a smooth form still looks like a doll, the light slides over it


def frown(M, K):
    """two short upright creases between the brows, his left one deeper: ten years of looking into sun and wind. Thin shade and a shallow groove, no more: he is 27"""
    a = M.a; Q = a['at']; v = Q[:, 1]
    for x0, lean, lo, hi, k in ((-5.6, -.10, 9., 24., .75), (6.0, .14, 8., 27., 1.)): d = Q[:, 0] - (x0 + lean * (v - 16) + .5 * K.noise3(a['P'], .004, 96)); w = np.exp(-(d / .75) ** 2) * K.S(lo - 2, lo + 5, v) * K.S(hi + 3, hi - 6, v) * (Q[:, 2] > 0) * a['sk'] * k; s = np.exp(-(d / 2.6) ** 2) * K.S(lo - 2, lo + 5, v) * K.S(hi + 3, hi - 6, v) * (Q[:, 2] > 0) * a['sk'] * k; M.c += (.42 * w + .14 * s)[:, None] * [-.75, -1., -1.05]; M.H -= .22 * w


def slit(M, K):
    """seen from the front his nostrils are two dark slits that rise from the column outward: the shadow behind the front edge, beside the column"""
    a = M.a; Q = a['at']; u, v = np.abs(Q[:, 0]), Q[:, 1]; S = K.S; z = Q[:, 2]; e = np.interp(u, [3, 5, 8, 11, 14, 16], [-43.9, -43.2, -42.0, -41.1, -40.5, -40.6]); under = np.clip(-a['N'][:, 1], 0, 1); w = np.exp(-((v - e) / 1.25) ** 4) * S(3.6, 5.4, u) * S(16.6, 14.4, u) * S(z.max() - 7.5, z.max() - 9.5, z) * (z > 0) * a['sk']; M.c += (w * .85)[:, None] * [-1.3, -1.7, -1.7]


def crease(M, K):
    """where the wings of his nose meet the cheek: a thin warm shadow from over the wing round to its foot, as on the sheet"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['at']; p = np.array([(13.2, -30.6), (16.6, -31.6), (19.2, -34.2), (20.2, -38.), (19.4, -42.), (16.8, -45.2)]); t = np.linspace(0, 5, 160); L = np.c_[[np.interp(t, np.arange(6), p[:, i]) for i in (0, 1)]].T; L = np.c_[[np.convolve(np.pad(L[:, i], 12, mode='edge'), np.ones(25) / 25, 'valid') for i in (0, 1)]].T; k = np.where((np.abs(Q[:, 0]) > 9) & (np.abs(Q[:, 0]) < 27) & (Q[:, 1] < -24) & (Q[:, 1] > -52) & (Q[:, 2] > 4) & a['sk'])[0]
    d, i = cKDTree(L).query(np.c_[np.abs(Q[k, 0]), Q[k, 1]]); u = i / 159; w = (np.exp(-(d / .75) ** 2) + .45 * np.exp(-(d / 2.4) ** 2)) * np.interp(u, [0, .25, .5, .85, 1], [0, .35, .8, 1., .5]); M.c[k] += w[:, None] * [-.34, -.50, -.52]


def marks(M, K):
    import beards, company, nose; a = M.a; Q = a['at']
    K.age_lines(M, .30, brow=.7, eyes=.55, mouth=.35, neck=.5); K.weather(M, 1.0, 14, .28); life(M, K); freckles(M, K); eyes_of(M, K); frown(M, K)
    zone = beard_of(*Q.T) * (1 + .55 * K.noise3(a['P'], .0060, 90) * (np.abs(Q[:, 0]) > 20)).clip(.25, 1.2); only = lambda q: beards.beard(M, K, dict(grey=0.), SKIN['tone'], long=q[1], n=q[2], shade=q[3], col=(.0042, .0026, .0018), seed=q[4], zone=lambda *_: q[0].clip(0, 1), wild=q[5], bold=q[6])
    up = Q[:, 1] > np.interp(np.abs(Q[:, 0]), [0, 28, 40], [-70, -72.5, -77]); mid = np.exp(-(Q[:, 0] / 9.) ** 2) * (Q[:, 1] > -92) * (Q[:, 1] < -78); lip = zone * up * (np.abs(Q[:, 0]) < 44) * (Q[:, 2] > 6); [only(q) for q in ((lip * (1 + .45 * K.noise3(a['P'], .0032, 94) + .5 * K.noise3(a['P'], .0014, 95)).clip(.2, 1.2), .0085, 2100, 1.35, 27, .55, 1.2), (zone * mid, .0060, 330, .55, 28, .50, 1.5), ((zone * (1 - np.sign(lip)) * (1 - mid)).clip(0) ** 1.25, .0070, 15000, .80, 29, .42, 1.45))]
    company.lips(M, K, SKIN, .14, .02, .06, ragged=.9, wet=.12, hairs=((.007, .0045, .0035), 170), seed=27); dry_lips(M, K); nose.dark(M, K, wide=.45); slit(M, K); between(M, K); moles(M, K)
    L_ = np.array(SKIN['brow']['line'], float); u = np.abs(a['x']); lo, hi = (np.interp(u, L_[:, 0], L_[:, i]) for i in (1, 2)); over = K.S(lo - .0012, lo + .0010, a['y']) * K.S(hi + .0012, hi - .0010, a['y']) * K.S(L_[0, 0] - .001, L_[0, 0] + .003, u) * K.S(L_[-1, 0] + .001, L_[-1, 0] - .003, u) * (a['z'] > 0) * a['sk']; M.R += .28 * np.maximum(zone.clip(0, 1), over); M.c += (over * .72)[:, None] * [-.66, -.62, -.57]; crease(M, K)          # hair does not shine like skin: with the skin's gloss on it a dark beard looks grey in the sun
    K.scar(M, [(.0205, 1.5475), (.0262, 1.5510), (.0300, 1.5560)], wide=.55, pale=.22, deep=.10)          # an old one over the left brow: driftwood, in the dark


# ---------- the skin below the head (../paint_body.py) and the body (../mateo_body.py: he stands on Mateo's bones, so the same hand makes him) ----------
# The sun has been on all of him, not on forearms only. Scars as on the sheet: over the right breast from the collar bone, both upper arms, the left side of the belly; and the one he doesn't explain, on the inside of the left forearm:
# his brother drank there once (docs/HALEN.md). arm: his left 1 or right -1, (height, angle round the limb: 0 front, 90 outer side, 180 back); trunk: (height, metres beside the middle); then half its width, how deep in mm, how pale, and how red still
BODY = dict(tan=.75, dust=.22, mottle=.42, nip=1.9, dull=.07, navel_at=(8.4, 6.6), veins=1.15, moles=30, freckles=170, hair=1.05, folds=1., seed=2727, nipple=(.0995, 1.296), areola=(.0088, .0112), navel=1.092, linen=(-.022, -.150), wrap=(64, 46, 34),
            scars=[('arm', -1, [(1.300, 20), (1.284, 34), (1.270, 50)], .0010, .10, .9), ('arm', -1, [(1.212, 62), (1.196, 70)], .0008, .08, .8), ('arm', 1, [(1.236, 38), (1.218, 30), (1.204, 34)], .0009, .09, .8), ('arm', -1, [(1.010, 80), (.994, 90)], .0008, .07, .8),
                   ('arm', 1, [(1.004, -62), (.996, -40), (.984, -26)], .0022, .16, 1.), ('arm', 1, [(.972, -66), (.966, -44), (.970, -24)], .0020, .14, 1.), ('leg', 1, [(.395, 12), (.372, 8), (.352, 14)], .0011, .10, .8), ('leg', -1, [(.255, 40), (.243, 34)], .0009, .08, .8),
                   ('trunk', -1, [(1.374, .101), (1.362, .082), (1.349, .060), (1.333, .038)], .0014, .34, -.45, 2.7), ('trunk', -1, [(1.360, .092), (1.352, .081)], .0009, .14, -.2, 1.3), ('trunk', -1, [(1.386, .150), (1.399, .137), (1.410, .124)], .0012, .20, -.2, 1.5),
                   ('trunk', 1, [(1.152, .088), (1.138, .100), (1.126, .108)], .0012, .20, -.1, 1.3), ('trunk', 1, [(1.352, .046), (1.344, .058)], .0009, .12, -.1, 1.0)])


# His build (../anatomy.py), read off the plain outfit's sheet (docs/concepts/halen/plain-tunic.jpg: front, side and back, one picture element 1.86 mm) as shares of Mateo's measures at each height. Asked whether a body like the
# photos' was likely, and offered "the size and outline from your photos, a flatter chest, a stomach that is lean and firm instead of deeply cut: a body got from work, not from a gym", Jessie wrote "Ok let's do your pick" (29 Dec 2026).
# What ten years of climbing, hauling nets and splitting wood do make: shoulders, back, forearms, calves
MAN = dict(TRUNK=[(1.46, 1.03, 1., 1.05), (1.40, 1.02, 1., 1.05), (1.34, 1.03, 1.01, 1.05), (1.30, 1.055, 1.01, 1.05), (1.24, 1.058, 1.01, 1.05), (1.19, 1.05, 1.02, 1.04), (1.113, 1.07, 1.02, 1.03), (1.04, 1.05, 1.02, 1.03), (.96, 1.03, 1.02, 1.03), (.90, 1.03, 1.02, 1.03)],
    ARMS=[(1.42, 1.04, 1.05), (1.36, 1.09, 1.07), (1.287, 1.12, 1.08), (1.262, 1.095, 1.07), (1.24, 1.05, 1.06), (1.215, 1.03, 1.05), (1.19, 1.07, 1.06), (1.165, 1.14, 1.09), (1.14, 1.14, 1.10), (1.10, 1.10, 1.10), (1.06, 1.085, 1.09), (1.02, 1.05, 1.06), (.96, 1.05, 1.05), (.92, 1.05, 1.05)],
    LEGS=[(.90, 1.03, 1.03), (.80, 1.05, 1.04), (.60, 1.05, 1.05), (.49, 1.01, 1.05), (.44, .97, 1.05), (.40, 1.02, 1.06), (.36, 1.07, 1.07), (.32, 1.09, 1.07), (.265, 1.11, 1.08), (.20, 1.10, 1.08), (.12, 1.08, 1.05)],
    muscle=dict(breast=.90, belly=.98, back=1.25, arm=1.32, leg=1.28), fat=.84)
FOREARM = .92          # shorter than Mateo's: .81 of them on the T-pose picture, .95 on the outfit's sheet; and a man of 171 cm has about 25 cm from elbow to wrist


def build(P, W, O):
    """what is his and not Mateo's, on the finished body in metres: neck, shoulders, trunk and limbs brought onto his photos (../photofit.py)"""
    import photofit; return photofit.body(photofit.neck(P, 'halen-reed'), W, 'halen-reed')


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', sharp=1, lash=(.85, .55, .85), iris=[[.0052, .0029, .0019], [.0165, .0076, .0037]], white=[.225, .180, .145], dry=.6, tones=[.0060, .0042, .0034, .0110, .0068, .0050])
BEARD = dict(at=beard_of, long=.0082, lip=1.0, hairs=1500, over=-.6)          # over: how much closer the single hairs stand over the lip than elsewhere. In the light they shine brown, on the portrait it is black: so most of it is painted there
# the hairs on his body (../../hair/body.py): his pictures show a bare chest, and forearms, shins and calves with hair on them that the sun has been at. Armpits and the few under the navel are a grown man's [G]
BODYHAIR = dict(much=.95, long=1., thick=1., where=dict(chest=0., belly=.22, pit=.70, back=0., upper=.5, fore=1.0, thigh=.7, shin=1.05), tones=[[.0085, .0046, .0030], [.0120, .0062, .0036], [.0310, .0145, .0072]], seed=2712, most=30000)
HAIR = dict(style='half-tied-curls', line='M', tall=1.38, curl=1.25, low=107., beard=BEARD, look=dict(cord=[.082, .036, .016]))          # the strip of hide he ties it with: tan, the colour of the thongs in his tunic
