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

# the opening of his eyes, millimetres out from the middle of the face and up from the middle of the ball: long and heavy lidded, but the whole lower half of the iris is seen, and the outer corner stands two millimetres higher than the inner one,
# as in both front pictures. The first ones had both corners at one height and the lid half down over the iris: he looked tired and flat ("He looks like the model, but he doesn't look handsome", Jessie, 29 Dec 2026)
UP = np.array([(16.4, -5.1), (17.2, -4.6), (18.4, -3.7), (19.8, -2.4), (21.6, -.8), (24, 1.3), (27, 2.7), (30, 3.2), (33, 3.15), (36, 2.6), (39, 1.7), (41.6, .65), (44, -.45), (46.4, -1.6), (49.2, -3.0)])
LO = np.array([(16.4, -5.4), (17.2, -5.5), (18.8, -5.6), (21.2, -5.6), (24.5, -5.65), (28, -5.6), (31.5, -5.4), (35, -4.9), (38.5, -4.2), (41.5, -3.5), (44., -2.9), (46.4, -2.5), (49.2, -3.1)])
FOLD = [(19., 2.6, 0), (21.5, 2.6, .35), (24, 2.4, .6), (30, 2.2, .7), (36, 1.7, .6), (42, 1.5, .45), (46, 1.6, .2), (48, 1.8, 0)]          # the crease of the upper lid: how far over its edge, how deep (../canthus.py)
MEET = [(0, -69.9), (4, -69.5), (8, -69.3), (13, -69.5), (18, -69.9), (22, -70.2), (25, -70.4), (28, -70.6)]          # where his lips meet


# His nose (../nose.py). Jessie, 29 Dec 2026: "Make sure to give extra attention to his eyes and nose. I really don't want him to look like white or Spanish." So it is a North African nose: the root low and broad between
# the eyes, the ridge wide and rounded and not a blade, a full round tip that stands out no further than the wings are strong, wide wings with thick edges and wide nostrils. Length and place as on the sheet (docs/HALEN.md)
def nose_of(N, root):
    root = [(v, z - .9) for v, z in root]
    return dict(N, side=[*root, (0, -.4), (-3, .8), (-6, 2.4), (-9, 4.4), (-12, 6.7), (-16, 9.8), (-20, 12.8), (-24, 15.8), (-27, 17.9), (-30, 19.5), (-33, 20.2), (-37, 19.2), (-41, 16.4)],
        top=[(6, 8.2), (3, 6.9), (0, 5.8), (-4, 4.8), (-9, 4.2), (-14, 4.2), (-19, 4.7), (-24, 5.4), (-30, 5.4), (-36, 4.4)], walls=[(6, .95), (0, .66), (-8, .60), (-16, .64), (-22, .60), (-28, .44), (-36, .36)], edge=3.6, roof_to=-38., foot=-47.2,
        tip=dict(u=3.3, v=-33.4, z=14.3, r=6.3), soft_tip=9., wing=dict(at=(12.3, -38.2, 1.6), r=(12.0, 8.6, 6.6), yaw=37, groove=(3.1, 6.)),
        rim=[(18.4, -46.0), (16.9, -42.2), (15.2, -39.7), (13.2, -39.0), (11, -39.0), (8, -39.7), (4, -41.8), (0, -44.0), (-3, -45.6), (-7, -46.4)], column=[(-36.6, 14.7, 5.7), (-40.9, 11.4, 5.1), (-43.2, 6.8, 3.9), (-43.2, 3., 3.9)],
        nostril=[(4.5, 8.6), (6.0, 12.8), (9.6, 12.6), (13.6, 8.8), (15.0, 3.8), (13.0, .2), (8.4, .2), (5.0, 3.8)], bed=[(6, 9), (0, 10), (-8, 11.5), (-16, 16.5), (-24, 21), (-33, 24), (-41, 23.5), (-45, 20), (-51, 13)], cheek=[(4, 5.), (-10, 5.), (-22, 4.2), (-29, 1.8), (-39, .9), (-43, 1.4), (-47, 3)])


BONES = [
    # the two C's at the sides of the bridge (Jessie, 29 Dec 2026: "you could see, like, 2, like, C's curve into the photo when it's closed up, but then when you look at our photos, it just looks like a straight nose bridge").
    # Each begins under the head of the brow, comes in beside the corner of the eye, where the bridge is narrowest, and goes out again along the nose into the cheek: the edge that takes the light, and behind it the hollow
    ([(10.5, 11), (8.0, 6), (6.2, 0), (5.2, -7), (5.0, -13), (5.8, -20), (7.0, -26)], .7, 1.7, 35), ([(13.5, 7), (11.2, 3), (10.6, -2), (11.4, -7), (14, -12), (18, -17), (22.5, -21)], -1.7, 2.7, 25),
    ([(4, 14), (12, 12.5), (22, 13), (32, 14.5), (41, 13)], 2.4, 5.2, 35),       # the bone of the brow, low and heavy
    ([(14, 8), (22, 7), (30, 7.6), (38, 7.5), (44, 4.5)], .8, 4.6, 35),         # and the skin that hangs from it close over the lid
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


def clear(P0, eyes0, P, eyes, bay):
    """no point of a lid inside the ball it lies on that did not lie in it on the shared head; the bed of the inner corner (bay) goes down into it on purpose"""
    for a, b in zip(eyes0, eyes):
        was = np.linalg.norm(P0 - a[:3], axis=1) - a[3]; v = P - b[:3]; d = np.linalg.norm(v, axis=1); m = (was > -5e-5) & (d < b[3] + 2e-5) & ~bay; P[m] = b[:3] + v[m] / d[m, None] * (b[3] + 2e-5)
        if m.any(): print('lid points lifted out of the ball:', int(m.sum()))


def raise_lid(P, I, eyes, part, by=.9):
    """the lower lid .9 mm higher, fading out over the bag under it: on the face photo it covers the foot of the iris (4.2 mm under the pupil, his stood 5.1), which is half of why he looked startled beside it. It rides on the ball as it goes"""
    import sculpt as K; cols = np.arange(20.25, 48.5, .75) / 1000
    for e in eyes:
        s = np.sign(e[0]); a = K.opening(P, I, e, s, cols); ok = ~np.isnan(a[:, 0]); x, y = P[:, 0] * s, P[:, 1] - e[1]; lo, mid = np.interp(x, cols[ok], a[ok, 1]), np.interp(x, cols[ok], a[ok].mean(1)); f = np.flatnonzero((x > .012) & (x < .056) & (P[:, 2] > e[2] - .002) & (y < mid + .0005) & (y > -.024) & (part == 0))
        w = K.S(.0185, .0245, x[f]) * (1 - K.S(.0425, .0495, x[f])) * (1 - K.S(-.0003, .0005, (y - mid)[f])) * np.exp(-(np.maximum(lo - y, 0)[f] / .0065) ** 2); v = P[f] - e[:3]; l = np.linalg.norm(v, axis=1); q = v + np.c_[0 * w, by * w / 1000, 0 * w]; near = 1 - K.S(.0012, .0045, l - e[3]); m = np.linalg.norm(q, axis=1); P[f] = e[:3] + q * (1 + near * (l / m - 1))[:, None]


def lean(x, v, z):
    """how far his nose has gone to his left at a place, mm. x, v from the pupils, z forward of the root. Jessie, 29 Dec 2026: "his nose is a little crooked, kind of like going to the side a little bit [...] You have to make it a little bit crooked, like in the reference." Read off the
    face photo and the first portrait, less the turn and tilt of the head in each: straight down to the end of the bone, then over to his left, 2.8 mm at the most just over the tip; the column and the wings stay in the middle, as in Jessie's own drawing on the face photo"""
    u = np.abs(x); S = lambda a, b, q: (lambda t: t * t * (3 - 2 * t))(np.clip((q - a) / (b - a), 0, 1)); ridge = np.interp(v, [-48, -46.7, -44, -40.4, -36, -30, -24, -16, -8, 0], [10.5, 14, 18, 22, 23.6, 22, 17, 12, 6, 6])
    return np.interp(v, [-55, -48, -46, -43, -40, -36, -31, -24, -16, -8, 0, 7], [0, .1, .3, .9, 1.7, 2.5, 2.7, 2.2, 1.5, .8, .3, 0]) * np.where(v > -12, S(15, 5, u), 1) * (.06 * S(27, 19, u) + .94 * S(.20, .90, z / ridge)) * (z > -14) * (u < 30)


# the line of his nose from the side as Jessie drew it over mine on the side photo (29 Dec 2026: "I corrected your outline"): height and how far forward of the pupils, mm. The line it was fitted to before lay up to 1.3 mm outside, on the light edge the lens makes. The line they drew on his right side in the portrait stands a little straighter; .3 mm of it is in here
PROFILE = [(4, 34.3), (2, 33.9), (0, 33.8), (-2, 34.2), (-4, 35.1), (-6, 36.5), (-8, 38.3), (-10, 40.0), (-12, 41.4), (-14, 42.8), (-16, 44.0), (-18, 45.2), (-20, 46.6), (-22, 48.0), (-24, 49.6), (-26, 51.3), (-28, 52.9), (-30, 54.4), (-32, 55.6), (-34, 56.2), (-36, 56.4), (-38, 56.3), (-40, 55.9)]


def soft_bag(P, I, eyes, part):
    """under the outer half of the lower lid: on the shared head the lid stood 4.5 mm out over the cheek and ended in a corner 8 mm lower, so that whole patch looked down at the ground and stood there grey, with a hard line round it, like a pouch sewn on.
    On the photos the skin runs from the lid to the cheekbone in one soft slope with a small roll in it"""
    import sculpt as K; from scipy.interpolate import griddata; S = K.S; u, v, z = np.abs(P[:, 0]) * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000; U = np.arange(20., 58, 1.)
    for sg in (1, -1):
        k = (P[:, 0] * sg > 0) & (part == 0) & (u > 14) & (u < 64) & (v < 3) & (v > -36) & (P[:, 2] > eyes[0, 2] - .012) & (np.linalg.norm(P - eyes[0 if eyes[0, 0] * sg > 0 else 1, :3], axis=1) > .0129); lid = np.interp(U, LO[:, 0], LO[:, 1]) - 1.6; at = lambda V: griddata(np.c_[u, v][k], z[k], np.c_[U, V], 'linear'); a_, b_ = at(lid), at(np.full(len(U), -25.)); a_, b_ = (np.convolve(np.pad(np.where(np.isnan(q), np.nanmean(q), q), 3, mode='edge'), np.ones(7) / 7, 'valid') for q in (a_, b_))
        t = np.clip((v - np.interp(u, U, lid)) / (-25. - np.interp(u, U, lid)), 0, 1); want = np.interp(u, U, a_) * (1 - t) + np.interp(u, U, b_) * t + .5 * np.exp(-((v + 9.) / 2.6) ** 2) - .25 * np.exp(-((v + 14.) / 2.4) ** 2)
        P[:, 2] += k * S(0, .12, t) * S(1, .85, t) * S(23, 31, u) * S(56, 50, u) * np.maximum(want - z, 0) / 1000
    K.ease(P, I, .6 * S(26, 33, u) * S(56, 50, u) * S(-7., -9.5, v) * S(-27, -23, v) * (part == 0), 6)


def last_nose(P, I, eyes, part, say=False):
    """the nose once more, on the head that already lies on his photos. Why: Jessie, 29 Dec 2026, with two drawings on the photos: "His nose it's wrong, he has a dent at the bottom on yours that he doesn't have". The solids of nose_of met in a pinch between tip and column, and the column hung
    under it as a knob. Here the whole underside is one sheet (`below`: out, forward, up), measured along Jessie's line: over one nostril, down round the column, up over the other; the wings are full, round, and end no higher than the column. From the side it has Jessie's own line (PROFILE)"""
    import sculpt as K, nose; h = type('H', (), dict(P=P, I=I, eyes=eyes, part=part)); mid = eyes[:, 2].mean() * 1000; own = np.array(PROFILE); top = np.array([11., 8, 5, 0]); pr = K.profile(h, top); r0 = float(pr[3])
    N = dict(nose.PROUD, side=[(float(v), float(z - r0)) for v, z in zip(top[:3], pr)] + [(float(v), float(z + mid - r0)) for v, z in own] + [(-41.6, 21.6), (-44., 18.8), (-46.4, 14.5), (-48.2, 10.5)],
        top=[(6, 8.6), (3, 7.2), (0, 6.0), (-4, 5.0), (-9, 4.4), (-14, 4.4), (-19, 4.7), (-24, 5.0), (-30, 5.0), (-36, 4.6), (-40, 4.), (-44, 3.4), (-48, 3)], walls=[(6, .90), (0, .50), (-8, .47), (-13, .52), (-17, .58), (-22, .60), (-28, .57), (-33, .50), (-38, .45), (-48, .44)], edge=5., roof_to=-60., foot=-49.,
        tip=dict(u=2.8, v=-36., z=15.2, r=6.2), soft_tip=7., wing=dict(at=(12.3, -38.2, .6), r=(11.7, 9.9, 8.3), yaw=28, groove=(3., 9.)),
        below=[(0, 24, -38.6), (0, 22.4, -40.4), (0, 21, -42), (0, 19.2, -43.6), (0, 17, -44.9), (0, 14.5, -46.2), (0, 10.5, -46.9), (0, 5, -47.1), (0, 0, -48.2), (3.4, 21.5, -41.6), (3.4, 18.5, -43.8), (3.4, 14.5, -45.6), (3.4, 10, -46.7), (3.4, 5, -46.9), (3.4, 0, -47.8),
            # his nostril and the edge of the wing as Jessie drew them on the side photo: low line, rim, down to the wing's foot, and what lies outside of them
            (5.2, 14.4, -43.2), (5.2, 9.7, -44.2), (5.6, 5.6, -44.1), (9, 2.4, -43.2), (13, 1.8, -43.), (15.8, 2.2, -43.4), (7, 15.6, -42.2), (9, 14.8, -41.), (12, 12.6, -40.3), (15.8, 8.8, -40.1), (18., 5.2, -40.9), (18.2, 2.2, -42.), (17.6, .8, -43.8), (16.4, 0, -45.2),
            (8, 20, -41.2), (12, 18, -40.), (16, 13, -39.9), (19., 8.6, -40.4), (20., 4.6, -41.3), (20, .6, -42.3), (19.8, -1.7, -43.6), (19.4, -3.8, -44.8), (19.2, -5.2, -45.2), (20.8, -6.6, -43.2), (18., -3.6, -46.1), (17.2, -2.2, -46.5), (16, -1.2, -46.6), (24, -4, -41), (14.4, -.2, -46.5), (14.5, -4, -48), (12.8, .6, -46.2), (9, .2, -46.), (6, 1.6, -46.5), (9, -3.4, -48)], moat=(3.5, 2.), roll=2.4,
        rim=[(24, -41), (14, -41.5), (9, -41.5), (3, -42.8), (0, -43.2), (-7, -46.)], rounds=60, nostril=[(4.6, 9.4), (5.5, 12.8), (8.2, 13.6), (12., 11.8), (14.9, 8.7), (15.8, 5.9), (14.8, 3.8), (9.8, 3.4), (5.5, 5.2)],
        bed=[(6, 9), (0, 10.5), (-8, 12.8), (-16, 17.5), (-24, 21), (-33, 24), (-41, 23.5), (-45, 20), (-51, 13)], cheek=[(4, 4.5), (-10, 4.5), (-22, 4.2), (-28, 2.4), (-33, .6), (-43, .6), (-46, 1.6), (-48, 3)])
    nose.build(P, I, eyes, part, N, say=say); u, v = np.abs(P[:, 0]) * 1000, (P[:, 1] - eyes[0, 1]) * 1000; S = K.S
    K.ease(P, I, .8 * (S(10, 13, u) * S(25, 20, u) * S(-6.2, -8.0, v) * S(-25, -19, v) + S(10, 12, u) * S(15.5, 14, u) * S(-8.0, -6.2, v) * S(5, 1, v)) * (part == 0), 12)          # the sides of the bridge run out into the cheek without a step
    for a_, n_ in ((.5 * S(9, 6, u) * S(-5, -8, v) * S(-37, -32, v), 5), (.6 * S(12.5, 14.5, u) * S(27, 23, u) * S(-45.6, -47., v) * S(-55, -52, v), 12)): K.ease(P, I, a_ * (part == 0) * (P[:, 2] * 1000 > r0 - 24), n_)
    # behind the nostril, down to the foot of the wing, the skin runs on without a fold: a dark fold there read as more nostril (Jessie: "it makes it look like there's gonna be more nostril under there")
    w = P[:, 2] * 1000 - r0; K.ease(P, I, .85 * S(10., 13.5, u) * S(22., 20., u) * S(-42.4, -44., v) * S(-51, -48., v) * S(-9, -5.5, w) * S(3.6, 1.6, w) * (part == 0), 26); K.ease(P, I, .75 * S(9., 6.5, u) * S(-44.6, -46., v) * S(-51.5, -49., v) * S(12, 9, w) * (part == 0), 12)          # and the column runs out into the lip instead of ending in a corner
    # and the wing rounds in below, 20 mm out at -43.7 and 14 at -47: Jessie's arcs on the face photo. It stood down into the cheek like a leg
    P[:, 0] -= np.sign(P[:, 0]) * (2.1 * S(-42.8, -46.3, v) * S(-51.5, -47.6, v) * S(12.5, 18.5, u) * S(26, 20.5, u) * S(-9.5, -5.5, w) * S(9, 3, w)) * (part == 0) / 1000
    # between the brows and the top of the nose his face goes in a little (Jessie, 29 Dec 2026: "It kind of goes in a little bit. And you try to like do it too straight out"): the brow stands out a hair more over it
    v = (P[:, 1] - eyes[0, 1]) * 1000; P[:, 2] += .9 * S(5, 12, v) * S(32, 19, v) * S(20, 7, u) * (part == 0) * (P[:, 2] * 1000 > r0 - 12) / 1000
    vv = np.arange(6., -41, -1.); d = np.interp(vv, own[::-1, 0], own[::-1, 1] + mid) - K.profile(h, vv); d = np.convolve(np.pad(d, 2, mode='edge'), np.ones(5) / 5, 'valid') * S(6, 3, vv); v = (P[:, 1] - eyes[0, 1]) * 1000; ridge = np.interp(v, own[::-1, 0], own[::-1, 1]) + mid
    P[:, 2] += np.interp(v, vv[::-1], d[::-1]) * S(-46, -40, v) * S(14, 3, u) * S(12, 5, ridge - P[:, 2] * 1000) * (part == 0) / 1000          # and the ridge lies on the line itself
    # the little flat triangle over the front of each nostril, between tip and wing (Jessie's drawing on the face photo)
    u, v = np.abs(P[:, 0]) * 1000, (P[:, 1] - eyes[0, 1]) * 1000; w = P[:, 2] * 1000 - r0; P[:, 2] -= .8 * np.exp(-((u - 9.3) / 2.3) ** 2 - ((v + 37.8) / 2.8) ** 2) * S(8, 11, w) * (part == 0) / 1000
    P[:, 0] += lean(P[:, 0] * 1000, (P[:, 1] - eyes[0, 1]) * 1000, P[:, 2] * 1000 - r0) * (part == 0) / 1000


def mouth_line(P, I, eyes, part):
    """where his lips meet, brought onto the line of the face photo: it falls a little toward both corners, more on his right; on the shared head it lifted there and hooked down at the very end, which gave him a drawn-on pout. Both lips, and what lies behind them, go along"""
    import sculpt as K; S = K.S; own = (P - [0, eyes[0, 1], eyes[0, 2]]) * 1000; u, v, z = own.T
    was = np.array([(-36, -73), (-32.6, -72.3), (-30.7, -71.3), (-29., -70.3), (-26.9, -69.8), (-22.8, -70.), (-18.7, -70.3), (-12.5, -70.5), (-2.2, -70.5), (8.3, -70.7), (16.9, -70.7), (21.3, -70.4), (25.8, -70.3), (28.5, -70.8), (30.8, -72.1), (36, -73)]); to = np.array(MOUTH['seam'])
    q = np.arange(-40., 40.1, .5); d = np.interp(q, *to.T) - np.interp(q, *was.T); d *= S(37, 31, np.abs(q)); d = np.convolve(np.pad(d, 4, mode='edge'), np.ones(9) / 9, 'valid'); m = np.interp(u, *was.T)
    P[:, 1] += np.interp(u, q, d) * S(-13, -1.5, v - m) * S(10, 1.5, v - m) * S(-32, -14, z) * (part == 0) / 1000
    side = S(-15, -6, v - m) * S(13, 5, v - m) * S(-34, -16, z) * (part == 0); P[:, 0] += (4.6 * S(-13, -27, u) * S(-52, -34, u) - 1.6 * S(15, 28, u) * S(52, 35, u)) * side / 1000          # and the corners: the slit ran six millimetres wider than on the photo, most of it on his right


def full_lid(P, I, eyes, part):
    """the skin between brow and fold, over the outer half of the eye: his brow stood out over it like a roof, so no light came there but what the ground gives back, and it glowed orange. On the photos it is full: it swells out under the brow and comes down over the fold. Up to 2.4 mm forward"""
    import sculpt as K; S = K.S; own = (P - [0, eyes[0, 1], eyes[0, 2]]) * 1000; u, v, z = np.abs(own[:, 0]), own[:, 1], own[:, 2]
    for sg in (1, -1):
        low, fold = (np.interp(u, *np.array(LID[sg][k]).T) for k in ('low', 'fold')); t = (v - fold) / np.maximum(low - fold, 1.5); w = (own[:, 0] * sg > 0) * (part == 0) * (z > -30) * S(.0, .30, t) * S(1.7, .55, t) * S(23, 36, u) * S(58, 49, u); P[:, 2] += 2.4 * w / 1000; P[:, 1] -= .5 * w / 1000
        K.ease(P, I, .5 * w, 3)


BAG = ([15.5, 17, 20, 24, 28, 32, 37, 41, 44, 47, 50], [-4.9, -6.0, -8.1, -10.1, -11.1, -11.4, -10.5, -8.9, -7.4, -5.6, -3.8])          # the lower edge of the bag under each eye: how far out, how far under the pupil
CHEEK = [(11.2, 4.), (10.4, -1.5), (11.6, -7.2), (15., -11.6), (19.5, -15.3), (24.5, -18.6), (30.5, -22.4), (37., -27.)]          # the line from beside the nose out under the eye
FROWN = ((-5.6, -.10, 9., 24., .75), (6.0, .14, 8., 27., 1.))          # his two frown lines: where, lean, lower and upper end, how deep


def folds(at):
    """how deep each point lies in one of the lines Jessie drew, in shares of that line: the edge of the bags, the line under the eye, the two between the brows. at: millimetres from between the pupils on the shared head. Returns the three, as wide as asked for"""
    from scipy.spatial import cKDTree; import sculpt as K; S = K.S; u, v = np.abs(at[:, 0]), at[:, 1]; front = at[:, 2] > -12
    d = v - np.interp(u, *BAG); ends = S(15.5, 21.5, u) * S(46.5, 34., u) * front * np.where(at[:, 0] > 0, 1., .92)
    p = np.array(CHEEK); t = np.linspace(0, 7, 260); L = np.c_[[np.convolve(np.pad(np.interp(t, np.arange(8), p[:, i]), 14, mode='edge'), np.ones(29) / 29, 'valid') for i in (0, 1)]].T; D, i = cKDTree(L).query(np.c_[u, v]); f = np.interp(i / 259 * 7, [0, 1, 2, 3, 4, 5, 6, 7], [0, .55, .95, 1., .92, .75, .50, 0]) * front
    Q = [(np.abs(at[:, 0] - np.sign(x0) * (4.2 + 6.5 * np.clip((21 - v) / 13.5, 0, 1) ** 2.4)), S(lo - 2, lo + 5, v) * S(hi + 3, hi - 6, v) * front * k) for x0, lean_, lo, hi, k in FROWN]
    return (d, ends), (D, f), Q


def carve(P, I, eyes, part):
    """the lines of his face cut into the head. Jessie, 29 Dec 2026: "all those wrinkles that I had painted out, I didn't want you to paint it onto the model [...] I wanted you to carve it out from the model, not paint it on". They had been dark strokes with a groove of a third of a millimetre. Now the broad
    form is in the head itself, up to a millimetre deep, the crease at its bottom in the relief picture (under_eyes, frown), and no stroke lies on top: what one sees is the light"""
    import photofit, touch as T; at = photofit.undo((P - [0, eyes[0, 1], eyes[0, 2]]) * 1000, eyes, 'halen-reed'); at = at - np.c_[lean(at[:, 0], at[:, 1], at[:, 2] - 27.3), np.zeros((len(at), 2))]; (d, e), (D, f), Q = folds(at); g = lambda x, w: np.exp(-(x / w) ** 2)
    h = -e * (.85 * g(d, 1.7) - .55 * g(d - 3.4, 2.1)) - f * (.95 * g(D, 1.8)) - sum(k * .60 * g(q, 1.6) for q, k in Q); N = T.normals(P, I); N *= np.sign((N * (P - [0, eyes[0, 1], eyes[0, 2] - .09])).sum(1).mean()); P += N * (h * (part == 0) / 1000)[:, None]


def touch(P, I, eyes, part, say=False): P0 = P.copy(); soft_bag(P, I, eyes, part); full_lid(P, I, eyes, part); last_nose(P, I, eyes, part, say); mouth_line(P, I, eyes, part); carve(P, I, eyes, part); close(P0, P, part)          # ../touch.py: what is done to the finished head without making him again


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
    # the lid hangs low and thick toward the outside
    u, v, z = mm(); P[:, 1] -= .9 * S(22, 27, u) * S(47, 38, u) * g(v, 6.2, 2.6) * (z > eyes[0, 2] * 1000 - 4) * sk / 1000
    u, v, z = mm(); P[:, 2] += (1.5 * g(v, -78, 6.) + .8 * g(v, -63, 5.)) * (1 - S(12, 27, u)) * S(20, 34, z) * sk / 1000          # full lips
    import canthus; bay = canthus.build(P, I, eyes, part, UP, LO, fold=FOLD, say=say)          # the inner corner with what lies in it, and the crease of the lid
    close(P0, P, part)
    import photofit; photofit.carry(P, eyes, 'halen-reed'); raise_lid(P, I, eyes, part); touch(P, I, eyes, part, say)          # and all of it onto his photos (below)
    clear(P0, eyes0, P, eyes, bay)


# ---------- his photos (../photofit.py): what was read off docs/concepts/halen/face.jpg, in picture elements, so one head fits all three. Jessie, 29 Dec 2026: "he should look exactly like in the photos, compare from every angle"
PHOTOS = dict(
    front=dict(start=(0, 0, 0), size=.576, at=(281.5, 276), middle=(284, 340), outline=[(397, 300), (397.5, 315), (397, 330), (396.5, 345), (395.5, 360), (394.5, 375), (394, 390), (393.5, 400), (392, 410), (389.5, 420), (385.5, 430), (377, 440), (367, 450), (354, 459), (340, 468), (325, 475), (305, 480), (287, 482), (268, 480), (248, 475), (231, 468), (216, 459), (203, 450), (194, 440), (185, 430), (179, 420), (175, 410), (173, 400), (171.5, 390), (171, 375), (170.5, 360), (169.5, 345), (167.5, 330), (166, 315), (165.5, 300)]),
    side=dict(start=(-89.5, 0, 0), free=.008, size=.585, at=(1152, 274), middle=(1160, 330), outline=[(1127, 185), (1118, 200), (1111, 212), (1107, 221), (1104.5, 231), (1103, 240), (1105, 250), (1107, 258), (1104, 265), (1100, 270), (1092, 280), (1086, 290), (1079, 301), (1071, 310), (1067, 317), (1066.5, 322), (1068, 330), (1074, 337), (1082, 341.5), (1089, 344), (1087, 350), (1084, 358), (1082, 366), (1085, 375), (1092, 382), (1085, 389), (1084, 396), (1090, 402), (1095, 410), (1099, 418), (1095, 428), (1092, 437), (1091.5, 446), (1095, 454), (1103, 461), (1115, 465), (1132, 466.5), (1150, 466.5), (1168, 465), (1183, 462.5), (1194, 464)]),
    quarter=dict(start=(-34, 0, 0), size=.576, at=(692, 268), middle=(725, 350), free=.5, loose=1.25, outline=[(621, 310), (623, 325), (627, 340), (630, 354), (632.5, 368), (635, 381), (638, 395), (641, 410), (643.5, 425), (646, 437), (649, 447), (655, 455), (664, 461), (682, 464), (706, 466), (735, 465), (760, 460), (780, 454), (800, 446), (818, 438), (830, 430), (840, 418), (845, 406)]))
JAW = ([(57, -72), (54, -79), (50, -86), (45, -92), (39, -98)], 'side', [(1210, 452), (1230, 440), (1248, 429), (1260, 416), (1267, 402)])
MARKS = dict(
    glabella=(('m', 15), dict(front=(286, 250), side=(1103, 238), quarter=(680, 238)), {}, 2.), nasion=(('m', 4), dict(front=(286, 268), side=(1107, 258), quarter=(690, 262)), {}, 1.2), tip=(('m', -33), dict(front=(288, 330), side=(1066.5, 321)), {}, .8),
    under_nose=(('m', -46), dict(front=(287, 357), side=(1089, 344), quarter=(673, 341)), {}, .8), lip_top=(('m', -58.5), dict(front=(289, 381), side=(1083, 362), quarter=(671, 363)), {}, .7), lips_meet=(('m', -69.7), dict(front=(288, 398), side=(1092, 382), quarter=(674, 380)), {}, .7),
    low_lip=(('m', -76), dict(side=(1084, 394)), {}, .9), lip_foot=(('m', -79.5), dict(front=(287, 418), side=(1089, 402), quarter=(677, 402)), {}, 1.), fold=(('m', -87), dict(side=(1099, 417)), {}, 1.2), chin=(('m', -102), dict(side=(1092, 440)), {}, 1.2), under_chin=(('m', -112), dict(front=(287, 480), side=(1112, 464)), {}, 1.8),
    eye_in=(('eye', 18., -4.6), dict(front=(310, 282), quarter=(719, 271)), dict(front=(255, 283), quarter=(670, 267)), .9), eye_out=(('eye', 48.4, -2.7), dict(front=(367, 277), side=(1171, 272), quarter=(784, 271)), dict(front=(199, 281)), 1.4), lid=(('eye', 31, 2.5, 14), dict(side=(1140, 272)), {}, 1.5),
    brow_in=(('f', 10, 9), dict(front=(303, 262), quarter=(700, 248)), dict(front=(268, 262), quarter=(668, 247)), 1.2), brow_top=(('f', 42, 20), dict(front=(349, 242), quarter=(752, 232)), dict(front=(212, 243)), 1.6), brow_end=(('f', 60, 14), dict(front=(380, 253), side=(1182, 253), quarter=(796, 252)), dict(front=(182, 251)), 1.8),
    wing=(('f', 20.2, -38), dict(front=(320.5, 343), quarter=(715, 333)), dict(front=(251, 343)), .7), wing_back=(('s', 22.5, -35), dict(side=(1124, 330)), {}, 1.), wing_foot=(('f', 16.5, -45), dict(front=(312, 357), side=(1113, 343), quarter=(706, 341)), dict(front=(260, 357)), 1.1),
    mouth=(('f', 28, -71.2), dict(front=(337, 401), side=(1128, 389), quarter=(732, 388)), dict(front=(240, 404), quarter=(645, 381)), 1.), bow=(('f', 6, -57), dict(front=(298, 379), quarter=(681, 362)), dict(front=(280, 379), quarter=(664, 361)), .8), mole=(('f', 43, -17.3), dict(front=(358, 306), side=(1164, 303), quarter=(769, 302)), {}, 1.5),
    lobe=(('s', -79, -55), dict(front=(403, 374), side=(1290, 371), quarter=(865, 374)), dict(front=(168, 378)), 2.), ear_top=(('s', -84, 8.5), dict(side=(1325, 255)), {}, 2.), ear_back=(('s', -103, -10), dict(side=(1352, 285)), {}, 2.), ear_out=(('ear',), dict(front=(431, 318)), dict(front=(141, 322)), 2.))

# the three portraits of the night watch (docs/concepts/halen/night-watch.jpg, each picture element there; the frames start at 46, 332 and 617 across, 823 down): small, so they count for less, but they are what Jessie holds the game against. In the third he has
# turned his head away and lifted his chin (Jessie, 29 Dec 2026: "make sure that he's looking up. To that direction as well. Your angle is off"). {view: (his left or the middle, his right)}
WATCH = dict(
    front2=(dict(eye_out=(182, 103.5), eye_in=(153.5, 104.5), tip=(144, 123), under_nose=(145, 135), wing=(159, 127), lip_top=(145, 143.5), lips_meet=(145, 151), mouth=(167, 152), lip_foot=(146, 159), mole=(178.5, 116), brow_in=(150, 93)), dict(eye_out=(106, 104), eye_in=(134, 104.5), wing=(130, 127), mouth=(124.5, 152.5), brow_in=(137, 93))),
    side2=(dict(nasion=(216.5, 92.5), tip=(237, 115.5), under_nose=(229.5, 124.5), lip_top=(231.5, 132.5), lips_meet=(229.5, 140.5), lip_foot=(224.5, 153)), dict(mouth=(213, 143.5), wing_back=(214, 118), eye_out=(194, 93), brow_end=(195, 80), lobe=(143, 132), ear_back=(113.5, 105), ear_top=(125, 92))),
    quarter2=(dict(tip=(97, 121.5), eye_out=(157, 101), eye_in=(126.5, 99.5), under_nose=(103.5, 129), wing=(125.5, 125), lips_meet=(105, 146.5), mouth=(132, 151.5), lip_foot=(106, 157), mole=(153, 114.5), brow_in=(119, 84), brow_top=(147, 85), brow_end=(165, 95), lobe=(188, 149), ear_back=(210, 121)), dict(eye_in=(107, 98), eye_out=(86, 93), mouth=(91.5, 144))))
PHOTOS.update(
    front2=dict(start=(0, 0, 0), size=1.44, at=(144.5, 103), loose=1.7, middle=(145, 135), outline=[(194, 110), (194.5, 120), (194, 130), (193, 140), (191.5, 150), (190.5, 157), (188, 164), (184, 170), (177, 176), (170, 181), (163, 184.5), (155, 187), (145, 187.5), (135, 186.5), (127, 184), (120, 180), (112, 175), (106, 169.5), (101.5, 163), (100, 157), (98.5, 150), (97.5, 140), (96, 130), (94.5, 120), (94.5, 110)]),
    side2=dict(start=(89.5, 0, 0), free=.008, size=1.40, at=(202, 91), loose=1.7, middle=(195, 120), outline=[(216, 70), (219, 75), (220.5, 80), (218, 89), (217, 92), (220, 97), (225, 102), (231, 108), (236, 113), (237, 116), (235, 119.5), (231.5, 122), (229.5, 124.5), (231.5, 132.5), (230.5, 137), (229.5, 140.5), (230, 145), (228, 149), (224.5, 153), (227, 158), (229.5, 163), (230, 168), (229, 172), (225.5, 176), (221, 178), (213, 178), (205, 177.5), (197, 178.5)]),
    quarter2=dict(start=(-36, -8, 0), free=.15, nod=.3, lean=.12, size=1.40, at=(117, 97), loose=1.7, middle=(115, 140), outline=[(80, 105), (79, 112), (80, 120), (80.5, 128), (81, 136), (82, 145), (83, 152), (84.5, 160), (85.5, 168), (87, 175), (91, 181), (98, 184.5), (107, 187), (117, 188), (127, 187.5), (137, 185.5), (147, 183)]))
for v, (l, r) in WATCH.items():
    for n, q in l.items(): MARKS[n][1][v] = q
    for n, q in r.items(): MARKS[n][2][v] = q

# the neck: his three sheets do not agree on it (127 mm across in the face photo, 118 on the two of the whole man), so it stands between them
NECK = dict(v=[-120, -126, -132, -138, -145, -153, -162, -172, -184], x=[-66, -52, -38, -24, -12, 0, 12, 24, 38, 52, 66], paint=[          # up from the pupils and out, millimetres; what the paint must be there (logarithms)
    [(-1.45, -2.39, -3.00), (-1.46, -2.35, -2.95), (-1.67, -2.60, -3.24), (-1.78, -2.70, -3.39), (-1.77, -2.72, -3.43), (-1.66, -2.72, -3.33), (-1.60, -2.52, -3.14), (-1.54, -2.41, -3.03), (-1.42, -2.28, -2.81), (-1.21, -2.02, -2.53), (-1.24, -2.09, -2.63)],
    [(-1.54, -2.46, -3.11), (-1.50, -2.38, -2.97), (-1.66, -2.58, -3.16), (-1.80, -2.77, -3.41), (-1.85, -2.88, -3.54), (-1.70, -2.75, -3.36), (-1.67, -2.67, -3.26), (-1.61, -2.56, -3.12), (-1.45, -2.33, -2.81), (-1.28, -2.10, -2.59), (-1.36, -2.21, -2.80)],
    [(-1.68, -2.57, -3.29), (-1.47, -2.32, -2.90), (-1.62, -2.51, -3.09), (-1.86, -2.87, -3.49), (-1.90, -2.94, -3.61), (-1.74, -2.78, -3.41), (-1.70, -2.71, -3.31), (-1.68, -2.66, -3.23), (-1.44, -2.30, -2.80), (-1.24, -2.04, -2.54), (-1.47, -2.29, -2.95)],
    [(-1.80, -2.73, -3.54), (-1.42, -2.25, -2.85), (-1.42, -2.24, -2.80), (-1.83, -2.78, -3.43), (-1.94, -2.96, -3.65), (-1.83, -2.85, -3.52), (-1.75, -2.74, -3.37), (-1.65, -2.58, -3.17), (-1.26, -2.06, -2.56), (-1.19, -1.97, -2.50), (-1.59, -2.45, -3.19)],
    [(-1.96, -2.95, -3.92), (-1.53, -2.41, -3.11), (-1.33, -2.13, -2.69), (-1.61, -2.47, -3.10), (-1.85, -2.78, -3.46), (-1.90, -2.87, -3.58), (-1.73, -2.65, -3.30), (-1.43, -2.26, -2.83), (-1.11, -1.88, -2.38), (-1.32, -2.15, -2.78), (-1.74, -2.66, -3.54)],
    [(-2.05, -3.10, -4.20), (-1.79, -2.77, -3.74), (-1.59, -2.44, -3.18), (-1.78, -2.66, -3.36), (-1.86, -2.77, -3.45), (-1.86, -2.77, -3.46), (-1.80, -2.70, -3.37), (-1.63, -2.49, -3.14), (-1.32, -2.13, -2.77), (-1.62, -2.54, -3.42), (-1.85, -2.84, -3.84)],
    [(-1.87, -2.88, -3.92), (-1.85, -2.86, -3.90), (-1.71, -2.62, -3.52), (-1.84, -2.76, -3.59), (-1.98, -2.93, -3.76), (-1.91, -2.86, -3.64), (-1.95, -2.90, -3.71), (-1.84, -2.76, -3.59), (-1.71, -2.61, -3.51), (-1.85, -2.85, -3.89), (-1.87, -2.88, -3.92)],
    [(-1.63, -2.49, -3.35), (-1.69, -2.59, -3.51), (-1.58, -2.44, -3.26), (-1.62, -2.49, -3.27), (-1.84, -2.79, -3.62), (-1.88, -2.87, -3.72), (-1.84, -2.80, -3.63), (-1.62, -2.49, -3.27), (-1.58, -2.44, -3.26), (-1.69, -2.59, -3.51), (-1.63, -2.49, -3.35)],
    [(-1.47, -2.33, -3.19), (-1.58, -2.50, -3.44), (-1.46, -2.32, -3.16), (-1.40, -2.23, -3.01), (-1.45, -2.31, -3.14), (-1.51, -2.41, -3.29), (-1.46, -2.33, -3.16), (-1.40, -2.23, -3.01), (-1.46, -2.32, -3.16), (-1.58, -2.50, -3.44), (-1.47, -2.33, -3.19)]])


# ---------- how he smiles (../smile.py) ----------
# Jessie, 29 Dec 2026: "lol get the smile down", then a sheet on which he smiles. Off that picture, mm from the middle between the eyes: where a place lies when he is calm (out, up, forward) and how far it goes (out, up, forward). He hardly ever does it: "the first time we have seen him laugh"
SMILE_AT = dict(lids=(1.7, 2.2), lean=.03, points=[
    ((28.5, -73, 20.6), (6.2, 13., -5.)), ((0, -70, 42), (0, 4.6, -1.6)), ((0, -62, 48), (0, 5.2, -1.6)), ((7, -60.6, 46.5), (.9, 5.2, -1.9)), ((17, -64, 38), (2.9, 7.4, -3.2)), ((15, -71, 36), (2.8, 7.4, -3.)),      # corner, the line where the lips meet, the bow of the upper lip and its slope
    ((0, -82, 42.7), (0, 4.8, -1.2)), ((15, -80, 36), (2.6, 6.8, -2.6)), ((0, -92, 38), (0, 3.6, -.4)), ((0, -106, 36), (0, 1.2, 0)), ((22, -95, 27), (1.6, 4.2, -.8)), ((39.7, -70, 8.5), (7., 13.2, -1.)),                      # lower lip, under it, chin, the end of the moustache
    ((27, -52, 24), (3.6, 7.2, -.4)), ((33, -34, 17), (2.6, 6., 3.4)), ((41, -42, 9), (4., 8.2, 4.6)), ((46, -56, 1), (5.6, 9.4, 3.4)), ((52, -74, -10), (3.6, 7., 1.6)), ((56, -92, -20), (1.4, 2.6, .4)),                          # beside the fold, the apple of the cheek, the cheek under it, the jaw
    ((30, -18, 14.5), (.6, 3.2, 2.2)), ((44, -20, 7), (1.2, 4., 2.4)), ((56, -10, -4), (.4, 1.6, .5)), ((66, -30, -20), (.6, 1.6, .4)), ((21, -39, 29.5), (1.7, 2.2, .2)), ((17, -24, 24), (.4, 1.2, .5)), ((0, -47, 45), (0, .4, -.4)), ((10, 10, 37), (.2, 1.2, .1)), ((26, 14, 31), (.2, 1.6, .1)), ((42, 19, 21), (.2, 2.1, .1)), ((61, 13, -6), (0, 1.2, 0))])      # the brows lift a little, their arch the most; before that: under the eye, its outer corner, before the ear, the wing of the nose and beside it, under the nose


# ---------- skin (../skin.py) ----------
# A Reed's brown (Ivo 104 66 43, Willa 119 77 48), carried outdoors for ten years. Everything below is placed on his own face, in millimetres from the pupils (a['at']), as it was read off the sheet
# The tone was measured on Jessie's fifth picture, on white, where no wall colours the light: red to green 2.05, blue to green .52, in linear light. What stood here before (133, 86, 58) was a third redder: "the skin tone seems a bit off" (Jessie, 29 Dec 2026)
# Then Jessie saw him in play, 29 Dec 2026, 19:33: "His skin color looks way too light. Keep in mind that in the references, he's in light. So that's him lit up." True of every number taken off a photograph: it is skin times light, and the island's own light was laid on top of it again (his face came out at a lightness of 58 by day,
# where the photos have 53 to 62 under lamps). So the skin itself is a fifth darker in linear light, hue as measured, his face another seventh (TONES, 'all'), and the sun brings it up
SKIN = dict(tone=(137, 95, 63), freckles=.16, hair=[.0062, .0042, .0033], root=[.0072, .0046, .0036], lips=([.096, .037, .028], [.160, .058, .046]), red=.20, lids=1.05, pores=1.3, net=1.6, edge=.25, teeth=(1.34, 1.20, 1.18), gaps=.40, sun=1.05, dust=.25, scalp=dict(ears=False, parting=False),
    # his brows, each on the lines drawn along it on the face photo (Jessie's sketch of 29 Dec 2026 and mine after it): the close part is 6 mm high, thinnest beside the nose, its lower edge lifts off the eye; it was 8 and mirrored. The right one is fuller and arches higher
    brow=dict(thick=1.18, n=1950, full=.97, long=.90, rag=.20, inside=1.0, line={
        1: [(0.0132, 1.5174, 1.5243), (0.0170, 1.5181, 1.5252), (0.0207, 1.5195, 1.5264), (0.0245, 1.5212, 1.5281), (0.0282, 1.5226, 1.5298), (0.0320, 1.5239, 1.5311), (0.0357, 1.5250, 1.5322), (0.0395, 1.5254, 1.5323), (0.0432, 1.5252, 1.5316), (0.0470, 1.5243, 1.5300), (0.0507, 1.5231, 1.5278)],
        -1: [(0.0115, 1.5178, 1.5222), (0.0155, 1.5168, 1.5242), (0.0196, 1.5175, 1.5255), (0.0237, 1.5196, 1.5275), (0.0277, 1.5217, 1.5297), (0.0318, 1.5236, 1.5314), (0.0359, 1.5249, 1.5326), (0.0400, 1.5254, 1.5334), (0.0440, 1.5255, 1.5335), (0.0481, 1.5251, 1.5328), (0.0522, 1.5241, 1.5306)]},
        # nobody plucks them (Jessie, 29 Dec 2026: "Add the little hairs that go around the eyebrows because [...] he doesn't have perfectly done eyebrows or not plucked or anything"). Read off the face photo: a fan that stands up at the inner end, wider on his left; short fine ones along
        # the top; under the outer half long ones that hang free of it with skin between them; a few round the tail and between the brows. thin: there the close part opens. lit: those that catch the light, straw brown over the dark ones
        thin={1: (.030, .040, .72), -1: (.036, .046, .55)}, lit_as=[.235, .125, .058],
        more={1: [(30, .0052, .0098, 1.5158, -.0010, .0022, 116, 84, .0050, .0084, 3.23), (30, .0098, .0140, 1.5164, -.0012, .0018, 84, 58, .0054, .0084, 3.23), (54, .0300, .0500, 'lo', -.0034, .0006, 42, 30, .0052, .0090, 3.06), (26, .0410, .0520, 'lo', -.0062, -.0026, 34, 24, .0044, .0076, 2.29), (44, .0190, .0340, 'hi', -.0003, .0026, 22, -24, .0030, .0052, 1.70),
                  (26, .0340, .0500, 'hi', -.0006, .0014, -8, -34, .0034, .0058, 2.72), (9, .0490, .0545, 1.5262, -.0020, .0040, 108, 84, .0050, .0080, 1.70)],
              -1: [(20, .0066, .0110, 1.5172, -.0014, .0014, 104, 62, .0040, .0066, 2.89), (16, .0092, .0150, 1.5212, -.0010, .0018, 62, 12, .0044, .0070, 2.72), (58, .0330, .0530, 'lo', -.0036, .0006, 40, 26, .0052, .0092, 3.06), (30, .0420, .0540, 'lo', -.0070, -.0030, 34, 16, .0050, .0086, 2.21), (40, .0180, .0360, 'hi', -.0003, .0022, 20, -16, .0030, .0050, 1.61),
                   (24, .0380, .0520, 'hi', -.0006, .0012, -10, -36, .0034, .0056, 2.55), (12, .0515, .0560, 1.5262, -.0040, .0040, 112, 86, .0052, .0086, 1.78), (9, -.0036, .0052, 1.5185, -.0030, .0050, 118, 66, .0032, .0056, 1.44)]},
        lit={1: [(12, .0056, .0130, 1.5166, -.0008, .0026, 114, 62, .0046, .0072, 2.25), (15, .0320, .0510, 'lo', -.0044, .0006, 42, 28, .0044, .0074, 2.03), (7, .0340, .0440, 'hi', -.0022, -.0002, -4, -28, .0030, .0046, 1.65), (7, .0170, .0330, 'lo', .0016, .0050, 40, 26, .0028, .0050, 0.83)],
             -1: [(10, .0084, .0140, 1.5196, -.0010, .0032, 88, 14, .0044, .0070, 2.25), (14, .0350, .0540, 'lo', -.0050, .0004, 38, 20, .0044, .0074, 2.03), (8, .0370, .0480, 'hi', -.0022, -.0002, 6, -26, .0030, .0046, 1.65), (5, .0200, .0360, 'lo', .0016, .0050, 34, 20, .0028, .0050, 0.75)]}))
# (out, his left +; up from the pupils), half its width in mm, how dark: the one under the outer corner of his left eye everybody remembers; the rest are small
MOLES = [((43., -16.6), 1.45, 2.05), ((-52., -30.), .42, .5), ((-14., -57.), .35, .4), ((27., 32.), .40, .5), ((-36., 40.), .38, .45), ((50., -48.), .45, .5), ((-60., -78.), .5, .6), ((22., -124.), .7, .8), ((-9., -140.), .55, .7)]


def lin(c): c = np.array(c, float) / 255.; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


TASH = {1: ([(1.6, -50.), (3.4, -48.6), (6.9, -47.5), (11.6, -47.9), (15.9, -49.4), (19.9, -51.7), (23.6, -54.4), (27.2, -56.5), (30.7, -57.8), (34.2, -59.6), (37.1, -62.5), (39., -66.)],
            [(1.6, -51.5), (4.3, -53.5), (8.7, -55.5), (13.1, -57.2), (17.3, -59.1), (21.1, -61.7), (24.7, -64.5), (28.2, -66.7), (31.7, -67.8), (35.3, -68.6), (39., -69.4)]),
        -1: ([(1.6, -50.6), (3.6, -49.5), (6.9, -47.4), (11.3, -47.1), (15.6, -49.1), (19.6, -51.3), (23.3, -53.9), (26.8, -56.4), (30.2, -58.4), (33.6, -60.5), (36.9, -63.5), (39., -66.)],
             [(1.6, -51.6), (2.5, -52.2), (7.1, -54.9), (11.5, -56.6), (15.6, -58.4), (19.5, -60.0), (23.1, -63.5), (26.5, -67.0), (29.9, -68.6), (33.2, -69.4), (39., -70.2)])}          # his left, his right: its upper and its lower edge, read off the face photo


def beard_edge(y, z):
    """how far a place lies outside the lower edge of his beard, mm: the jawbone's edge, and on the chin its foot"""
    t = np.clip(np.asarray(z) / 14., 0, 1); t = t * t * (3 - 2 * t); return off_jaw(y, z) * (1 - t) + (-115. - y) * t


def beard_of(x, y, z):
    """how close his beard stands (0 to 1) at a point of his own face: two halves of a moustache with a bare groove between them, running down past the corners of the mouth; a tuft under the lip; a jaw and a chin
    that fill in at the edge and stay thin above it; bare under the corners of the mouth. Nobody trims it"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); u = np.abs(x); f = S(20, 34, z)
    # the moustache: two straight bands, measured on each side of the face photo: they go down past the corners of the mouth no lower than its line, end there in single hairs, and leave the edge of the lip free
    left = x > 1; top, low = (np.where(left, np.interp(x, *np.array(p).T), np.interp(-x, *np.array(q).T)) for p, q in zip(TASH[1], TASH[-1])); mid = np.abs(x + .3)
    lip = S(top + 2.0, top - 1.2, y) * S(low - 1.6, low + 1.4, y) * (.03 + .97 * S(np.where(left, 2.2, .9), np.where(left, 7.5, 5.2), mid)) * (1 - .30 * S(12, 6, mid) * left) * S(43, 34, u) * S(6, 20, z)
    tuft = (np.exp(-np.abs((x - 2.) / np.interp(y, [-95, -88, -81], [2.6, 4.2, 6.6])) ** 1.5) * .92 + .26 * np.exp(-((x - 1.) / 12.) ** 2) * S(-89, -82, y)) * S(-79.6, -81.4, y) * (.14 + .86 * S(-93.5, -83, y)) * S(-100, -94, y) * f
    line = np.interp(u, [0, 8, 16, 26, 34, 40, 46, 52, 58, 63, 67, 71], [-92, -93, -97, -98, -87, -71, -60, -50, -39, -26, -10, 6]); d = line - y          # how far under its upper line
    deep = np.where(u < 34, S(-1, 15, d), S(-3, 27, d)); edge = np.interp(u, [0, 14, 26, 38, 50, 58, 64], [-112, -112, -109, -104, -94, -84, -66]); jaw = (.05 * S(-22, -2, d) + .12 * S(-9, 9, d)) + np.interp(u, [22, 42], [.60, .24]) * deep + np.interp(u, [22, 42], [.44, .50]) * np.exp(-(np.minimum(off_jaw(y, z) + 3., 0) / 11.) ** 2) * S(20, 34, u) + .30 * np.exp(-((y - edge) / 9.) ** 2) * S(34, 20, u)
    o = beard_edge(y, z); jaw *= (1 - .90 * S(-1, 5, o)) * S(24, 10, o) * S(-82, -64, z) * (1 - S(70, 75, u)) * (1 - .30 * np.exp(-((x / 13.) ** 2 + ((y + 100) / 9.) ** 2)))
    return np.clip(np.maximum(np.maximum(lip, tuft), jaw), 0, 1)


def beard_hair(x, y, z):
    """where single hairs stand off the skin: the beard, but not its last millimetres over the jaw's edge. From there they hung down in front of the neck, and he looked run-down (Jessie, 29 Dec 2026: "the beard you gave him kinda gives, like, crackhead, like, the way it goes down to his neck")"""
    t = np.clip((-beard_edge(y, z) - 1.) / 5., 0, 1); return beard_of(x, y, z) * np.where(y < -88, t * t * (3 - 2 * t), 1.)


def between(M, K, n=11):
    """the few hairs over the root of the nose that keep his brows from quite ending"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['at']; r = np.random.default_rng(91); X, W = [], []
    for _ in range(n): u, v = r.uniform(-7.5, 7.5), r.uniform(7.5, 14.5); th = np.radians(90 - np.sign(u) * r.uniform(8, 40)); L = r.uniform(3.2, 6.); s = np.linspace(0, 1, 60); b = th - np.sign(u) * s * np.radians(r.uniform(5, 25)); X.append(np.c_[u + np.cumsum(np.cos(b)) * L / 60, v + np.cumsum(np.sin(b)) * L / 60]); W.append(r.uniform(.5, .95) * (1.1 - s ** 2))
    k = np.where((np.abs(Q[:, 0]) < 14) & (Q[:, 1] > 4) & (Q[:, 1] < 24) & (Q[:, 2] > 5) & a['sk'])[0]; D, i = cKDTree(np.concatenate(X)).query(Q[k, :2], distance_upper_bound=.4); ok = np.isfinite(D); w = np.exp(-(D[ok] / .085) ** 2) * np.concatenate(W)[i[ok]]; M.c[k[ok]] += w[:, None] * [-1.5, -1.5, -1.4]


# his mouth on the face photo, millimetres on his own head: the edge of the upper lip, where the lips meet, the edge of the lower one. Left and right are not alike: it hangs a little to his right
MOUTH = dict(up=[(-31.5, -71.8), (-28.5, -69.), (-25.4, -67.), (-23.3, -65.7), (-19.1, -63.9), (-14.9, -62.6), (-10.8, -61.4), (-6.7, -61.), (-2.5, -61.5), (1.1, -62.5), (4.8, -61.4), (7.9, -60.6), (12.2, -61.3), (16.5, -62.7), (20.8, -64.5), (25., -66.8), (28.9, -70.), (31.5, -72.)],
    seam=[(-34, -72.4), (-29.6, -72.6), (-25.5, -72.6), (-21.3, -71.8), (-17.2, -70.6), (-13., -69.9), (-8.9, -69.8), (-4.7, -69.8), (-.5, -69.7), (3.7, -69.9), (7.9, -69.8), (12.1, -69.9), (16.3, -70.7), (20.7, -71.5), (25., -72.1), (29.4, -72.1), (34, -72.)],
    low=[(-31.5, -72.6), (-28.6, -73.3), (-25.6, -75.1), (-23.5, -76.3), (-19.5, -78.4), (-15.4, -79.7), (-11.3, -80.4), (-3., -80.9), (5.4, -80.8), (11.7, -80.2), (16., -79.2), (20.3, -77.5), (24.8, -75.3), (28.8, -73.4), (31.5, -72.6)])
# and its colours: (mm out, up, logarithm of red, green, blue): what the paint must be for the game's light to show what the photo shows there. Upper lip, lower lip, the skin round them
LIP_UP = [(-26, -69.5, -3.03, -4.14, -5.05), (-20.2, -65.4, -2.73, -4.12, -5.14), (-11.9, -63.9, -2.42, -3.70, -4.18), (-5.7, -64, -1.92, -3.07, -3.36), (1.6, -65.7, -1.38, -2.40, -2.57), (7.9, -63.9, -1.74, -2.84, -3.15), (16.3, -66, -2.54, -4.01, -4.68), (22.8, -68.5, -3.02, -4.55, -5.48), (28, -70.8, -3.71, -4.69, -5.37), (-17.1, -68.6, -2.37, -3.75, -4.34), (-6.8, -68.4, -1.78, -3.04, -3.56), (5.7, -68.6, -2.06, -3.66, -4.21), (17.4, -69.2, -2.01, -3.41, -3.96)]
LIP_LOW = [(-28, -73, -2.98, -4.00, -4.86), (-23.5, -74.6, -3.14, -4.38, -4.87), (-17.3, -74.5, -2.65, -3.89, -4.10), (-11.1, -74.6, -2.00, -2.91, -2.82), (-4.9, -74.8, -1.54, -2.39, -2.16), (1.4, -74.9, -1.43, -2.24, -2.12), (7.6, -75.1, -1.11, -1.78, -1.65), (14, -75.2, -1.79, -2.77, -2.87), (21.5, -74.6, -2.04, -3.05, -3.24), (28, -73, -2.90, -3.95, -4.85), (-10.9, -71.3, -2.65, -4.05, -3.94), (0.5, -71.5, -2.65, -4.47, -4.41), (10, -71.5, -2.33, -3.51, -3.56), (-17.4, -78.4, -2.13, -3.24, -3.74), (-9.2, -79.4, -1.91, -3.04, -3.34), (0.2, -79.8, -1.37, -2.28, -2.56), (9.6, -79.4, -1.49, -2.50, -2.79), (18.2, -77.7, -1.61, -2.56, -2.99)]
LIP_SKIN = [(0.7, -56.9, -3.20, -4.33, -5.05), (-12, -59.5, -3.67, -4.69, -5.28), (13, -59.8, -1.75, -2.46, -3.12), (1.1, -61.3, -1.53, -2.27, -2.42), (-32.7, -70.7, -3.08, -3.97, -4.61), (32.7, -71.2, -3.65, -4.65, -5.22), (-31.8, -75.2, -2.43, -3.45, -4.30), (30.4, -75.6, -1.90, -2.92, -3.73), (-13.3, -82.4, -2.03, -2.97, -3.58), (-21.6, -80.3, -1.86, -2.92, -3.68), (13.8, -82.1, -1.77, -2.72, -3.37), (22.5, -79.4, -1.73, -2.63, -3.15), (-27, -66.3, -3.50, -4.30, -5.06), (26, -65.6, -2.45, -3.44, -4.16)]


def mouth(M, K):
    """his lips from nothing, on the lines and in the colours of the face photo (Jessie, 29 Dec 2026: "his lips have like very little detail compared to everything else on his face"). Upper lip: brown, matt, fine creases that spread like a fan, a small dark notch where the halves meet, a pale raised edge
    that draws the bow. Lower lip: mauve, dark red where it goes in under the upper one, lightest in the middle in upright ridges with deep creases between them, no two alike, running out into skin below and toward the corners"""
    from scipy.interpolate import PchipInterpolator as pc
    a = M.a; Q = a['own'](); P = a['P']; u, v, z = Q.T; S = K.S; n3 = K.noise3; up, seam, low = (pc(*np.array(MOUTH[k]).T, extrapolate=True)(u.clip(-33, 33)) for k in ('up', 'seam', 'low')); front = a['sk'] * S(14, 24, z) * S(36, 32, np.abs(u))
    old = a['lip'].astype(float); hi = np.where(old > .3, a['upper'].astype(float) > .5, v > seam); rag = .30 * n3(P, .0011, 401) + .25 * n3(P, .0030, 402); wide = np.maximum(up - low, .01); ends = S(.2, 2.6, wide)
    lip = np.where(hi, S(-.45, .55, up - v + rag), S(-1.1, .9, v - low + rag)) * ends * front; t = np.clip(np.where(hi, (v - seam) / np.maximum(up - seam, .4), (seam - v) / np.maximum(seam - low, .4)), 0, 1.2)
    def tone(q, wu, wv): q = np.array(q); w = np.exp(-((u[:, None] - q[:, 0]) / wu) ** 2 - ((v[:, None] - q[:, 1]) / wv) ** 2) + 1e-9 / (1 + (u[:, None] - q[:, 0]) ** 2 + (v[:, None] - q[:, 1]) ** 2); return w @ q[:, 2:] / w.sum(1, keepdims=True)
    near = np.where(front > 0)[0]; keep = (u, v); u, v = u[near], v[near]; U_, L_, K_ = tone(LIP_UP, 5.5, 2.4), tone(LIP_LOW, 4.8, 2.0), tone(LIP_SKIN, 8., 3.4); u, v = keep; T = np.zeros((a['n'], 3)); skin = T.copy(); T[near] = np.where(hi[near][:, None], U_, L_); skin[near] = K_
    skin += (.07 * n3(P, .0024, 403) + .06 * n3(P, .0010, 404))[:, None] * [1., 1.4, 1.5]
    r = np.random.default_rng(405); H = np.zeros(a['n']); c = u - .5; w_ = .22 * n3(P, .0034, 406) + .10 * n3(P, .0014, 407)
    def creases(part, spread, step, wide_, dark, light, deep, seed, bulge=0.):          # upright on the lip's own edge, so they spread like a fan
        q = np.random.default_rng(seed); s = c / (1 + spread * t) + w_ + bulge * np.sin(np.pi * t.clip(0, 1)) * np.sign(c) * S(5, 16, np.abs(c)); p = np.cumsum(step * q.uniform(.55, 1.5, 160)); p -= p[80]; i = np.clip(np.searchsorted(p, s), 1, 159); j = np.where(s - p[i - 1] < p[i] - s, i - 1, i); d = np.abs(s - p[j]); f = q.uniform(.15, 1., 160)[j]; a0, a1 = q.uniform(-.1, .30, 160)[j], q.uniform(.55, 1.1, 160)[j]; b = q.uniform(.75, 1.3, 160)[j] * wide_
        run = S(a0 - .08, a0 + .10, t) * S(a1 + .10, a1 - .16, t); g = np.exp(-(d / b) ** 2) * f * run * part; e = np.exp(-((d - 2.3 * b) / (1.5 * b)) ** 2) * f * run * part; return (-dark * g + light * e)[:, None] * [1., 1.18, 1.12], -deep * g + .35 * deep * e
    lo_, up_ = lip * ~hi, lip * hi; full = np.exp(-((u - 2.5) / 13.) ** 2)
    for part, args in ((lo_ * (.55 + .45 * full), (.13, 1.12, .19, .84, .40, .17, 411, .7)), (lo_, (.13, .52, .11, .42, .16, .07, 412, .7)), (up_, (.26, 1.35, .19, .58, .20, .12, 413)), (up_, (.26, .60, .11, .22, .06, .04, 414))): x_, y_ = creases(part, *args); T += x_; H += y_
    sheen = lo_ * np.exp(-((u - 3.) / 11.) ** 2) * np.exp(-((t - .42) / .26) ** 2); T += (sheen * (.20 + .34 * n3(P * [1, .35, 1], .0016, 415)))[:, None] * [1., 1.25, 1.35]
    T += (lip * .10 * n3(P, .0026, 416) + lip * .08 * n3(P, .0011, 417))[:, None] * [1., 1.35, 1.25]; dry = lo_ * S(.25, .75, n3(P * [1, 1.7, 1], .0014, 418)) * S(.15, .4, t); T += (.16 * dry)[:, None] * [.8, 1., 1.]          # dry flakes
    line = np.exp(-((v - seam) / np.interp(np.abs(u), [0, 20, 30], [.50, .56, .58])) ** 2) * ends * front; T += (.55 * line)[:, None] * [-1., -1.15, -1.1]; skin += (.50 * line)[:, None] * [-1., -1.1, -1.05]
    notch = up_ * np.exp(-((u - .6) / (1.3 - .55 * t)) ** 2) * S(.30, .02, t); T -= (.60 * notch)[:, None] * [1., 1.1, 1.1]; H -= .10 * notch
    roll = front * np.exp(-((v - up - .75 - rag * .5) / .58) ** 2) * S(16, 7, np.abs(u - .5)) * (.55 + .45 * S(6, 2, np.abs(u - 1.))); skin += roll[:, None] * [.32, .42, .48]; H += .10 * roll
    # the paint: lips on their lines, and round them, where the old ones reached farther, his own skin
    rim = front * np.maximum(old, np.where(v > seam, S(3.2, .8, v - up), S(5.5, 2.5, low - v))) * S(35, 30, np.abs(u)); rim = np.maximum(rim, .85 * front * (v > up) * S(8.5, 4., np.abs(u - .8)) * S(-47.5, -51., v)); w = np.maximum(lip, rim)[:, None]; T = T * lip[:, None] + skin * (1 - lip[:, None]); M.c += w * (T - a['now'] - M.c); M.H += H; M.R += .32 * old + .10 * lip * (1 - old) - .16 * sheen; a['lip'] = lip


def moles(M, K):
    a = M.a; P = a['P']; Q = a['at']; f = np.where(a['sk'])[0]
    # the one under his left eye stands alone on clean skin, 2.9 mm across as on the portrait. Jessie, 29 Dec 2026: "the little mole by his eye got all blurred out, and now it just looks like discoloration instead of the mole": it was smaller, freckles crowded round it, and from a step away they ran together with it
    at = MOLES[0][0]; c = f[np.argmin(((Q[f][:, :2] - at) ** 2).sum(1) + 1e4 * (Q[f][:, 2] < 0))]; d = np.linalg.norm(Q - Q[c], axis=1); T = a['now'] + M.c; ring = a['sk'] * (d > 6) * (d < 15) * (Q[:, 1] < at[1] + 6) > .5; w = (1 - K.S(5., 11., d)) * a['sk']; M.c -= (w * .80)[:, None] * (T - np.median(T[ring], 0))
    for i, (at, r, dark) in enumerate(MOLES):
        c = f[np.argmin(((Q[f][:, :2] - at) ** 2).sum(1) + 1e4 * (Q[f][:, 2] < 0))]; d = np.linalg.norm(Q - Q[c], axis=1) / r; k = d < 3; q = d[k] * (1 + .18 * K.noise3(P[k] + i, .0011, 41)); w = 1 - K.S(.62, 1.30, q)
        M.c[k] += (w * dark * (.86 + .22 * np.exp(-(q / .5) ** 2)))[:, None] * [-1.15, -1.45, -1.40] + ((1 - K.S(1.0, 2.1, q)) * dark * .10)[:, None] * [-.4, -1., -1.]; M.H[k] += .16 * dark * (1 - K.S(.2, 1.15, q)) * min(r, 1)


def freckles(M, K, n=1250):
    """sun freckles, not a child's: small, red-brown, uneven in size and strength, over the nose and the tops of the cheeks, fewer on the brow, hardly any below"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['at']; r = np.random.default_rng(271); g = lambda v, c, w: np.exp(-((v - c) / w) ** 2); u, v = np.abs(Q[:, 0]), Q[:, 1]
    p = (1.0 * g(u, 0, 13) * g(v, -20, 16) + .95 * g(u, 40, 19) * g(v, -19, 13) + .45 * g(u, 20, 16) * g(v, -24, 14) + .30 * g(u, 0, 46) * g(v, 40, 20) + .10 * (v > -100)) * a['clear'] * a['sk'] * (Q[:, 2] > -12) / np.maximum(a['ppm'], 1.5) ** 2 * (1 + .8 * K.noise3(a['P'], .010, 87)).clip(.15)
    p = p.clip(0); i = r.choice(len(Q), n, p=p / p.sum()); R = r.lognormal(np.log(.36), .42, n).clip(.16, 1.05); D, j = cKDTree(Q[i]).query(Q, k=3, distance_upper_bound=1.6); ok = np.isfinite(D); R_ = np.append(R, 1.)[j]; s = np.append(r.uniform(.25, 1., n), 0.)[j]; w = np.where(ok, (1 - K.S(.55, 1.25, D / R_ * (1 + .22 * K.noise3(a['P'], .0009, 88))[:, None])) * s, 0).max(1) * a['sk']
    M.c += (w * 1.30)[:, None] * [-.34, -.62, -.66]          # on the portrait one has to look for them: fewer and paler than they were


def bronze(M, K):
    """the sun's bronze round the outside of his face, and the rosier middle it frames. Jessie, 29 Dec 2026: "I feel like he has more bronze around his face. You didn't really paint that, and also he just has like more freckles on like the nose and like inner face area". Measured on the
    face photo and the portrait, patch by patch: red to green 1.6 and green to blue 1.55 at the temples, under the cheekbones and beside the nose, against 1.33 and 1.15 on tip and brow; ours was 1.45 and 1.37 everywhere, one even brown"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['at']; P = a['P']; S = K.S; g = lambda v, c, w: np.exp(-((v - c) / w) ** 2); u, v = np.abs(Q[:, 0]), Q[:, 1]; c = a['clear'] * a['sk'] * (Q[:, 2] > -45); n = .5 * K.noise3(P, .013, 401) + .35 * K.noise3(P, .0055, 402) + .2 * K.noise3(P, .0024, 403)
    rim = np.maximum(S(30, 56, u + 7 * n) * S(-6, 14, v), S(38, 63, u + 8 * n) * S(4, -14, v)); low = S(24, 46, u + 7 * n) * S(-32, -52, v + 6 * n) * S(-118, -100, v); top = S(44, 68, v + 7 * n) * .75; side = 1.05 * g(u, 12., 4.6) * S(3, -5, v) * S(-31, -24, v); mouth = .55 * g(u, 27, 8) * g(v, -58, 13); chin = .5 * S(-88, -100, v)
    b = np.maximum.reduce([rim, .85 * low, top, side, mouth, chin]) * (1 + .45 * n).clip(.4, 1.5) * c; M.c += b[:, None] * [-.34, -.46, -.58]          # "He needs to have like darkness around his face. That's kind of what I meant by the bronziness" (Jessie, the same hour)
    mid = np.maximum.reduce([g(u, 0, 7) * S(6, -4, v) * S(-46, -40, v), .7 * g(u, 27, 11) * g(v, -24, 9), .5 * g(u, 0, 26) * g(v, 42, 15)]) * (1 - .8 * np.clip(b, 0, 1)) * c; M.c += mid[:, None] * [.06, .01, .11]          # the middle, where wind and salt keep it raw: rosier, and so lighter against the bronze
    f1, f2, f3 = (K.noise3(P, s_, 404 + i) for i, s_ in enumerate((.0031, .0017, .0009))); k = (1.0 * g(u, 0, 15) * g(v, -20, 22) + 1.0 * g(u, 28, 16) * g(v, -26, 16) + .5 * g(u, 0, 40) * g(v, 40, 18)).clip(0, 1.1) * c; M.c += ((.10 * f1 + .13 * f2 + .09 * f3) * k)[:, None] * [.80, 1.90, 1.30]          # red blotches, a little on the purple side, as fine as a fingertip's grain
    # the freckles of nose and inner cheeks, by the hundred, most of them faint
    r = np.random.default_rng(405); m = 2100; p = (1.15 * g(u, 0, 14) * g(v, -19, 18) + .95 * g(u, 24, 12) * g(v, -22, 12) + .40 * g(u, 41, 15) * g(v, -21, 12) + .14 * g(u, 0, 34) * g(v, 38, 16)) * c / np.maximum(a['ppm'], 1.5) ** 2 * (1 + .7 * K.noise3(P, .0085, 406)).clip(.2); p = p.clip(0) * (v < 60)
    i = r.choice(len(Q), m, p=p / p.sum()); R = r.lognormal(np.log(.35), .32, m).clip(.20, .85); D, j = cKDTree(Q[i]).query(Q, k=3, distance_upper_bound=1.5); ok = np.isfinite(D); R_ = np.append(R, 1.)[j]; h = np.append(.22 + .78 * r.random(m) ** 1.7, 0.)[j]; w = np.where(ok, (1 - S(.50, 1.30, D / R_ * (1 + .25 * K.noise3(P, .0009, 407))[:, None])) * h, 0).max(1) * a['sk']; M.c += w[:, None] * [-.58, -1.05, -1.0]


# Jessie, 29 Dec 2026: "Just really try to get all the colors that he has in the reference in the model", "he kinda has some, like, redness, kinda like purple around his nose. He kinda has purplish redness throughout his face". The finished head was laid on the face photo, on the
# portrait and on his own picture in the game, and the colour of 2,300 points of skin read in all three. What was missing, place by place: name, where (mm out from the middle, mm above the pupils), how far it reaches, and how much red, green and blue there is more or less (natural log)
TONES = [('all', 0, 0, 0, 0, -0.54, -0.60, -0.55),
    ('tip', 0, -33, 9, 8, 0.73, 1.2, 1.52),
    ('bridge', 0, -13, 6, 11, 0.83, 0.93, 1.06),
    ('root', 0, 6, 8, 8, 0.55, 0.61, 0.57),
    ('side', 13, -14, 5, 10, 0.19, 0.09, -0.08),
    ('wing', 17, -34, 5, 7, 0.49, 0.66, 0.89),
    ('under', 9, -46.5, 10, 3.5, -0.72, -0.71, -0.45),
    ('glabella', 0, 22, 8, 8, 0.64, 0.69, 0.83),
    ('brow', 0, 50, 46, 27, 0.66, 0.80, 0.58), ('brow, middle', 0, 44, 16, 12, 0.03, 0.12, 0.45),          # one even brow. As two patches it had a dark gap on each side of the middle, which showed from a few steps away as a stain
    ('temple', 54, 32, 8, 16, -0.68, -0.72, -0.7),
    ('inner', 17, 0, 4, 7, -0.91, -0.84, -0.58),
    ('bag', 32, -8, 12, 3.2, -0.51, -0.55, -0.71),
    ('trough', 26, -15, 10, 5, -0.12, 0.05, 0.12),
    ('bone', 46, -20, 10, 9, 0.4, 0.64, 0.94),
    ('apple', 30, -27, 11, 9, 0.76, 0.94, 1.07),
    ('fold', 24, -42, 6, 9, 0.51, 0.82, 1.09),
    ('cheek', 40, -42, 11, 11, 0.47, 0.52, 0.44),
    ('outer', 59, -26, 8, 14, -0.08, 0.05, -0.02),
    ('hollow', 56, -52, 9, 12, 0.02, 0.19, 0.31),
    ('neck', 0, -132, 62, 30, -0.24, -0.17, -0.20), ('under the wing', 19.5, -45.2, 3.4, 3.2, .34, .16, .02), ('under the column', 0, -45.8, 4.6, 2.4, .24, .10, .0),
    ('throat', 0, -126, 22, 26, -0.3, -0.32, -0.28)]


def tones(M, K):
    a = M.a; Q = a['own'](); u, v = np.abs(Q[:, 0]), Q[:, 1]; m = a['sk'] * (1 - a['lip']) * K.S(-45, -15, Q[:, 2])
    back = a['sk'] * (1 - a['lip']) * K.S(-128, -58, Q[:, 2])          # his own tone goes round to the ear: ended at the cheek it left a pale strip behind the beard
    for name, x, y, w, h, *c in TONES: M.c += ((np.exp(-((u - x) / w) ** 2 - ((v - y) / h) ** 2) if w else K.S(-120, -85, v)) * (a['sk'] * K.S(-130, -70, Q[:, 2]) if name in ('neck', 'throat') else back if name == 'all' else m))[:, None] * np.array(c)          # body.py carries the neck's colour on into the shoulders over seven centimetres


LID = {1: dict(low=[(13, 7.0), (18.5, 6.8), (22.8, 6.8), (27, 7.3), (31.3, 8.0), (35.6, 8.9), (39.9, 9.8), (44.3, 10.), (53.4, 10.), (61.7, 10.3)], fold=[(14, -1.6), (16.7, .1), (18.8, 2.2), (20.9, 3.4), (24.1, 4.2), (27.3, 4.4), (31.6, 4.1), (35.8, 3.4), (40.1, 2.9), (43.4, 2.2), (46.7, .9), (50.1, -.8), (52.3, -2.2), (58, -5)], edge=[(14, -4.6), (16.1, -3.8), (18.8, -1.6), (22, .3), (25.2, 1.7), (28.4, 2.2), (32.6, 2.2), (36.9, 1.5), (40.2, .2), (44.7, -1.6), (49.1, -3.7), (58, -8)]),
       -1: dict(low=[(13, 7.3), (17.2, 6.5), (21.4, 6.5), (25.5, 7.), (29.7, 7.9), (33.9, 9.), (38.1, 9.9), (42.3, 10.5), (46.5, 10.9), (55, 11.6), (63.6, 13.)], fold=[(14, -2.6), (17.6, -.8), (20.8, 1.6), (23.4, 3.2), (26.6, 4.3), (29.7, 4.6), (34, 4.5), (38.2, 4.4), (42.4, 3.9), (46.7, 3.), (51, 1.7), (55.3, -.4), (60, -3)], edge=[(14, -5), (17.6, -3.8), (19.8, -2.8), (22.4, -1.2), (25.6, .4), (28.7, 2.1), (31.9, 3.1), (36.1, 3.2), (40.4, 2.4), (44.6, .7), (48.9, -1.), (53.2, -2.3), (60, -5)])}          # each eye by itself, on his own head: the lower edge of the brow, the crease of the lid, the lid's edge


LID_AT = [11, 13, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57]          # millimetres out
LID_UP = [.12, .85, 1.10, 1.28, 1.50, 2.0]          # and up: 0 at the lashes, 1 in the fold, 2 at the brow's lower edge
LID_TONE = {1: [[(-2.20, -3.38, -4.18), (-2.11, -3.14, -3.74), (-2.17, -3.10, -3.53), (-2.58, -3.71, -4.21), (-3.83, -5.02, -5.49), (-4.94, -5.93, -6.29), (-5.30, -6.16, -6.47), (-5.15, -5.96, -6.27), (-4.71, -5.73, -6.13), (-3.62, -4.85, -5.33), (-2.76, -3.99, -4.85), (-2.15, -3.28, -4.22), (-1.80, -2.76, -3.52)],
        [(-2.12, -3.21, -3.85), (-1.91, -2.81, -3.23), (-2.18, -2.97, -3.27), (-3.14, -3.91, -4.11), (-3.85, -4.57, -4.72), (-3.73, -4.48, -4.79), (-3.22, -4.03, -4.57), (-3.14, -3.96, -4.59), (-3.17, -4.01, -4.60), (-2.86, -3.78, -4.44), (-2.21, -3.26, -4.01), (-1.60, -2.48, -3.26), (-1.69, -2.61, -3.35)],
        [(-2.00, -3.02, -3.71), (-1.85, -2.74, -3.27), (-2.10, -2.92, -3.41), (-2.78, -3.62, -4.02), (-3.17, -4.00, -4.34), (-2.76, -3.65, -4.07), (-1.78, -2.69, -3.27), (-1.15, -2.04, -2.71), (-1.04, -1.86, -2.46), (-1.25, -1.96, -2.50), (-1.60, -2.40, -2.90), (-1.60, -2.40, -2.90), (-1.60, -2.40, -2.94)],
        [(-1.74, -2.74, -3.59), (-1.64, -2.59, -3.36), (-1.79, -2.71, -3.41), (-2.11, -3.03, -3.63), (-2.28, -3.18, -3.71), (-1.92, -2.83, -3.37), (-1.60, -2.50, -3.10), (-0.50, -1.10, -1.58), (-0.50, -1.05, -1.49), (-0.78, -1.26, -1.67), (-1.60, -2.40, -2.90), (-1.60, -2.40, -2.90), (-1.60, -2.40, -2.90)],
        [(-1.82, -2.96, -3.96), (-1.60, -2.64, -3.81), (-1.60, -2.50, -3.42), (-1.60, -2.50, -3.22), (-1.60, -2.50, -3.12), (-1.60, -2.50, -3.10), (-1.60, -2.50, -3.10), (-0.50, -0.95, -1.10), (-0.50, -0.95, -1.10), (-0.78, -1.20, -1.52), (-1.60, -2.40, -2.90), (-1.60, -2.40, -2.90), (-1.60, -2.40, -2.95)],
        [(-2.49, -3.43, -4.06), (-2.73, -3.76, -4.50), (-2.67, -3.82, -4.67), (-2.35, -3.63, -4.57), (-2.39, -3.70, -4.57), (-2.54, -3.79, -4.57), (-2.43, -3.55, -4.23), (-2.36, -3.41, -4.02), (-2.22, -3.15, -3.72), (-2.18, -2.98, -3.49), (-2.54, -3.38, -3.93), (-2.70, -3.61, -4.32), (-2.41, -3.37, -4.19)]],
    -1: [[(-2.73, -4.06, -5.03), (-2.70, -3.93, -4.83), (-2.53, -3.65, -4.31), (-2.70, -3.92, -4.43), (-3.15, -4.42, -4.97), (-4.02, -5.11, -5.67), (-4.63, -5.64, -6.17), (-4.61, -5.52, -6.06), (-4.27, -5.24, -5.85), (-3.81, -4.85, -5.59), (-3.35, -4.40, -5.29), (-2.60, -3.67, -4.59), (-2.41, -3.49, -4.36)],
        [(-2.78, -4.11, -5.19), (-2.66, -3.91, -4.82), (-2.15, -3.15, -3.77), (-2.00, -2.92, -3.43), (-2.70, -3.53, -4.00), (-3.10, -3.91, -4.35), (-2.71, -3.58, -4.09), (-2.19, -3.07, -3.68), (-2.41, -3.35, -4.02), (-3.02, -4.04, -4.76), (-3.04, -4.08, -4.88), (-2.53, -3.55, -4.45), (-2.12, -3.16, -4.01)],
        [(-2.68, -3.97, -4.99), (-2.68, -3.92, -4.88), (-2.42, -3.51, -4.24), (-2.42, -3.44, -4.03), (-2.91, -3.81, -4.27), (-2.77, -3.64, -4.04), (-1.99, -2.90, -3.38), (-1.29, -2.19, -2.77), (-1.15, -2.07, -2.67), (-1.30, -2.28, -3.01), (-1.60, -2.40, -3.30), (-1.60, -2.45, -3.40), (-1.65, -2.58, -3.41)],
        [(-2.32, -3.49, -4.37), (-2.41, -3.60, -4.52), (-2.22, -3.31, -4.10), (-2.12, -3.13, -3.82), (-2.25, -3.19, -3.78), (-1.94, -2.85, -3.42), (-1.60, -2.50, -3.10), (-0.70, -1.42, -1.90), (-0.78, -1.46, -1.92), (-1.00, -1.71, -2.23), (-1.60, -2.40, -2.90), (-1.60, -2.40, -2.97), (-1.79, -2.65, -3.33)],
        [(-2.11, -3.22, -4.02), (-2.06, -3.18, -4.11), (-1.68, -2.69, -3.59), (-1.60, -2.50, -3.32), (-1.60, -2.50, -3.22), (-1.60, -2.50, -3.10), (-1.60, -2.50, -3.10), (-0.74, -1.36, -1.79), (-1.01, -1.65, -2.04), (-1.46, -2.26, -2.72), (-1.82, -2.78, -3.36), (-2.01, -3.04, -3.73), (-2.11, -3.18, -3.96)],
        [(-1.60, -2.50, -3.15), (-1.60, -2.61, -3.43), (-1.81, -2.98, -3.85), (-2.12, -3.42, -4.31), (-2.33, -3.69, -4.60), (-2.55, -3.86, -4.73), (-2.97, -4.11, -4.85), (-3.04, -4.08, -4.74), (-2.96, -3.93, -4.58), (-3.28, -4.20, -4.78), (-3.43, -4.32, -4.93), (-3.26, -4.22, -4.99), (-2.87, -3.87, -4.81)]]}          # there, for his left and his right: what the paint must be (logarithms) for the game's light to show what the photo shows


def over_lids(M, K):
    """the skin between brow and lashes, place by place. Jessie, 29 Dec 2026: "look at the outlines that you did for the eyes and the eyebrows and see where the lighting hits in each place. It changes." It does: beside the nose the socket lies in brown dark, over the outer half the skin under the
    brow is as light as the temple, the fold is a thin dark line that ends before the lid does, the lid itself is light at its inner end, darkest over the iris and light again at the corner. Measured along those outlines, five heights and thirteen places on each eye"""
    if LID_TONE is None: return
    a = M.a; Q = a['own'](); u, v = np.abs(Q[:, 0]), Q[:, 1]; S = K.S; sk = a['sk'] * (Q[:, 2] > -20) * (1 - a['hairs'])
    for sg in (1, -1):
        L = LID[sg]; low, fold, edge = (np.interp(u, *np.array(L[k]).T) for k in ('low', 'fold', 'edge')); on = sk * (Q[:, 0] * sg > 0) * S(9.5, 13, u) * S(60, 54, u) * S(edge - .1, edge + .7, v) * S(low + 2.6, low - .4, v)
        h = np.where(v > fold, 1 + (v - fold) / np.maximum(low - fold, 1.), (v - edge) / np.maximum(fold - edge, .8)); T = np.array(LID_TONE[sg]); T = T + .38 * (np.percentile(T, 80, axis=(0, 1)) - T).clip(0); cT = np.median((a['now'] + M.c)[(a['sk'] > .5) & (np.abs(Q[:, 0]) > 28) & (np.abs(Q[:, 0]) < 46) & (Q[:, 1] > -34) & (Q[:, 1] < -20) & (Q[:, 2] > -20)], 0); L_ = lambda q: (q @ [.30, .59, .11])[..., None]; T = L_(T) + (cT - L_(cT)) + .40 * ((T - L_(T)) - (cT - L_(cT)));          # the photo's light round the eye, but not all of its dark: the game makes most of that itself, and twice over his eyes were black holes from a few steps away (Jessie, 29 Dec 2026: "he looks scary as hell")
        row = np.stack([np.stack([np.interp(u, LID_AT, T[k, :, c]) for c in range(3)], 1) for k in range(len(LID_UP))]); w = np.stack([np.interp(h, LID_UP, np.eye(len(LID_UP))[k]) for k in range(len(LID_UP))])
        M.c += on[:, None] * ((w[..., None] * row).sum(0) - a['now'] - M.c)


def nostril_black(M, K):
    """the openings black to their ends. Seen from the front a strip of skin a third of a millimetre wide, where the rim turns in, stood light before the dark; "the part where it starts to be shaded, just add a black under that" (Jessie, 29 Dec 2026)"""
    a = M.a; Q = a['own'](); u, v = np.abs(Q[:, 0]), Q[:, 1]; S = K.S; top = np.interp(u, [4.6, 5.9, 7.4, 9.5, 12.8, 14.5, 15.8, 16.6], [-43., -42., -41.3, -40.5, -39.8, -39.6, -40.2, -41.]); low = np.interp(u, [4.6, 5.5, 9, 13.2, 14.8, 15.8, 16.6], [-44.3, -44.1, -42.7, -42.4, -42.2, -41.4, -40.9])          # held against the face photo once more (29 Dec): 10 to 12 mm wide and 4 high seen from the front, softer toward the floor; at 14.5 by 6 they were two black ovals
    w = S(.35, -.35, v - top) * S(-.6, .9, v - low) * S(4.2, 5.6, u) * S(16.9, 15.6, u) * S(24, 28, Q[:, 2]) * a['sk']; M.c += w[:, None] * [-2.2, -2.4, -2.4]; M.R += .25 * w; M.H *= 1 - w


def sun_marks(M, K):
    """what ten years out of doors do to skin: it darkens unevenly, in patches with a ragged edge, most where the sun strikes (brow, temples, cheekbones, ridge of the nose, ears), and a few flat brown spots larger than freckles stay for good. Jessie, 29 Dec 2026: "there's certain parts of like unevenness
    around his skin where it kind of gets like darker, which I'm assuming is probably like sun damage, which would make sense at the time" (sources: docs/HALEN.md)"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['own'](); P = a['P']; S = K.S; g = lambda v, c, w: np.exp(-((v - c) / w) ** 2); u, v = np.abs(Q[:, 0]), Q[:, 1]; sk = a['sk'] * (1 - a['lip'])
    n = .55 * K.noise3(P, .0120, 501) + .40 * K.noise3(P, .0052, 502) + .28 * K.noise3(P, .0021, 503) + .12 * K.noise3(P, .0009, 504)
    where = np.maximum.reduce([.45 * g(v, 48, 22), 1.05 * g(u, 50, 15) * g(v, -10, 26), .75 * g(u, 30, 14) * g(v, -34, 14), .6 * g(u, 0, 13) * g(v, -12, 16), .7 * g(u, 52, 16) * g(v, -50, 20), .8 * S(-20, -45, Q[:, 2])]) * sk
    w = S(.12, .62, n) * where; M.c += w[:, None] * [-.19, -.29, -.35]; w = S(-.15, -.70, n) * where * .5; M.c += w[:, None] * [.05, .06, .04]
    r = np.random.default_rng(505); m = 46; p = (where * (v < 74) * (Q[:, 2] > -40) / np.maximum(a['ppm'], 1.5) ** 2).clip(0); i = r.choice(len(Q), m, p=p / p.sum()); R = r.uniform(.9, 2.3, m); D, j = cKDTree(Q[i]).query(Q, k=2, distance_upper_bound=4.); ok = np.isfinite(D); R_ = np.append(R, 1.)[j]; h = np.append(r.uniform(.35, 1., m), 0.)[j]; e = K.noise3(P, .0016, 506)[:, None]
    w = np.where(ok, (1 - S(.60, 1.15, D / R_ * (1 + .42 * e))) * h, 0).max(1) * sk * (1 + .3 * K.noise3(P, .0007, 507)); M.c += w[:, None] * [-.20, -.34, -.40]


def one_neck(M, K):
    """the neck in one colour from the jaw to the collar. Under the bone the paint had gone olive (hue 62) while the seam to the body's picture and all of him below it is a red brown (56): from the side a ragged border ran round his throat. The lowest centimetre gives how dark, the hue is his face's (the sheet: neck and cheek both 56), the rest is brought to it; pores and unevenness stay"""
    from scipy.ndimage import gaussian_filter as gf
    a = M.a; Q = a['at']; S = K.S; o = off_jaw(Q[:, 1], Q[:, 2]); T = a['now'] + M.c; on = a['sk'] * S(-34, -46, Q[:, 1]); w = a['sk'] * S(-58, -70, Q[:, 1]) * S(1.5, 7., o); low_ = (on > .5) & (Q[:, 1] < np.percentile(Q[on > .5][:, 1], 1.) + 9)
    W = a['S']; k = w > .001; s_ = 3. * float(np.median(a['ppm'][k])); ms = np.zeros((W, W)); ms[a['m']] = k; ms = np.maximum(gf(ms, s_), 1e-3); low = np.zeros_like(T)
    for i in range(3): im = np.zeros((W, W)); im[a['m']] = T[:, i] * k; low[:, i] = (gf(im, s_) / ms)[a['m']]
    M.c += w[:, None] * (np.median(T[low_], 0) + [.045, -.030, .010] - low)          # a little redder than it was: the sheet's neck has the hue of his face


def eyes_of(M, K):
    """dark lids and deep sockets: brown shade over the upper lid to the brow, darkest inside, and under the eye; the roots of the lashes a thin dark line above and hardly one below"""
    a = M.a; S, g = K.S, K.g2; ax, y, o, sk = a['ax'], a['y'], a['out_e'], a['sk']; near = (1 - S(.0085, .011, a['dl'])) * sk; up = y > np.interp(ax, [.018, .031, .045], [1.5035, 1.5042, 1.5050]); fade = S(.0190, .0240, ax); r = .86 + .14 * K.noise3(a['P'], .0009, 71)
    # `out_e` runs round the lid's thickness: up to about 1.9 it is the under side, which nobody sees. The dark line lay there, and he stood without lashes beside the photo. So: e = mm above the edge one sees
    m = near * up * (np.abs(o - 1.95) < .22) > .5; b = np.arange(.0190, .0480, .0012); yb = np.array([np.median(y[m & (np.abs(ax - v) < .0009)]) if (m & (np.abs(ax - v) < .0009)).sum() > 6 else np.nan for v in b]); ok = np.isfinite(yb); b, yb = np.r_[b[ok], .0560], np.r_[yb[ok], yb[ok][-1] - .0034]; e = (y - np.interp(ax, b, yb)) * 1000
    t_ = np.interp(ax, [.0180, .0215, .0270, .0340, .0420, .0475, .0540], [.15, .65, 1.0, 1.25, 1.6, 1.4, .15]) * r; root = 1 + .22 * K.noise3(a['P'] * [1, .35, .35], .00045, 73); far = S(.0480, .0500, ax); l = up * S(t_ + .60, t_ - .30, e) * np.where(far > .5, S(-1.6, -.5, e), 1.) * S(.0182, .0212, ax) * S(.0545, .0500, ax) * np.maximum(near, far * sk) * root
    M.c += l[:, None] * [-1.62, -1.78, -1.72]; M.R += .50 * l; M.H -= .05 * l
    q = (1.15 * g(ax, y, .0275, 1.5118, .0175, .0062) + 1.45 * g(ax, y, .0135, 1.5085, .0052, .0105)).clip(0, 1.6) * sk * S(.0, .03, a['z']) * (1 - a['base']); M.c += q[:, None] * [-.36, -.38, -.31]; M.R += .10 * q
    # the wet pink bed of the inner corner, a darker line where the half-moon fold ends at the white, and the wet edge of the lids (../canthus.py)
    import canthus; bed, rim = K.raster(a['UV'], a['I'][a['part'][a['I'][:, 0]] != 1], a['S'], a['S'], np.stack(canthus.pink(a['P0'], a['I'], a['part']), 1))[0][a['m']].T; bed, rim = bed * sk, rim * sk; w3 = K.noise3(a['P'], .0007, 97)
    M.c += bed[:, None] * [-.60, -.84, -.74] + (bed * w3)[:, None] * [.03, .10, .08] + (rim * (1 - bed))[:, None] * [-.62, -.82, -.74]; M.R -= .26 * bed - .14 * rim * (1 - bed); M.H += .012 * bed * w3
    c = np.interp(ax, [.0190, .0240, .0280, .0310, .0360, .0420, .0470, .0530], [3.9, 3.7, 3.0, 2.65, 2.7, 3.0, 3.2, 2.5]); q = up * sk * S(.0185, .0225, ax) * S(.0550, .0500, ax) * (e < 9); f = np.exp(-((e - c) / np.where(e > c, .60, .36)) ** 2) * q; M.c += f[:, None] * [-1.05, -1.24, -1.20]; M.H -= .22 * f; M.R += .12 * f; f = S(c + .9, c - .4, e) * S(-.4, .4, e) * q; M.c += f[:, None] * [-.40, -.52, -.50]          # the crease of the lid, a line one sees from across a room, and the band under it in its shade
    w = up * near * S(.45, -.25, e) * S(.0335, .0385, ax) * S(.0555, .0520, ax); M.c += w[:, None] * [-1.45, -1.55, -1.50]; M.R += .5 * w          # the under side of the lid toward the outer corner, which one sees there: a pale wet line ran along it
    # the lower lashes: on the photo they stand in small clumps, dark at the root, on skin that shows red between them
    # d: mm below the wet edge of the lid as he is now. Until 1.14.52 it was taken from `out_e`, which on his raised lid ran along the foot of the bag: the lashes stood there, a dashed line round a pouch
    q_ = a['own'](); uo, vo = np.abs(q_[:, 0]), q_[:, 1]; b = np.arange(20., 50., 1.); m = (rim > .5) & (vo < 1) & (q_[:, 2] > 0); yb = np.array([np.percentile(vo[m & (np.abs(uo - k_) < .8)], 3) if (m & (np.abs(uo - k_) < .8)).sum() > 12 else np.nan for k_ in b]); ok = np.isfinite(yb); assert ok.sum() > 12, 'no wet edge found'; yb = np.convolve(np.pad(np.interp(b, b[ok], yb[ok]), 2, mode='edge'), np.ones(5) / 5, 'valid'); d = np.interp(uo, b, yb) - vo
    w = .50 * np.exp(-((d - .25) / .42) ** 2) * (~up) * sk * S(.0235, .0330, ax) * S(.0500, .0470, ax) * root; M.c += w[:, None] * [-.80, -.88, -.82]; M.R += .15 * w
    k = np.arange(0, 80, .5); h = np.random.default_rng(37).random(len(k))
    x = ax * 1000 - .35 * d * S(28, 46, ax * 1000); t = np.interp(x, k, h); long = (1.3 + 1.6 * np.interp(x, k, np.roll(h, 11))) * S(.0235, .0330, ax); f = S(.50, .80, t) * S(-.5, .1, d) * S(long, long * .25, d) * S(.0225, .0280, ax) * S(.0500, .0470, ax) * sk * (~up); M.c += (.80 * f)[:, None] * [-.78, -.88, -.82]
    f = S(-.4, .2, d) * S(2.8, .8, d) * S(.0205, .0250, ax) * S(.0505, .0465, ax) * sk * (~up); M.c += f[:, None] * [-.24, -.36, -.30]
    n = 1 + .4 * K.noise3(a['P'], .006, 93); Q = a['at']
    t = np.exp(-((np.abs(Q[:, 0]) - 30) / 14.) ** 2 - ((Q[:, 1] + 9.5) / 4.6) ** 2) * (Q[:, 2] > -8) * sk; M.c += (.70 * t * n).clip(0, 1)[:, None] * [-.20, -.32, -.24]


def life(M, K):
    """not one even brown: burnt red-brown over nose, cheekbones and brow where the sun lands, sallow under the cheekbones and round the mouth; dry, with a shine only on nose and brow"""
    a = M.a; Q = a['at']; u, v = np.abs(Q[:, 0]), Q[:, 1]; g = lambda x, c, w: np.exp(-((x - c) / w) ** 2); c = a['clear'] * a['sk'] * (Q[:, 2] > -30); P = a['P']; n1, n2 = K.noise3(P, .011, 72), K.noise3(P, .0045, 73)
    w = (1.0 * g(u, 0, 7.5) * g(v, -26, 20) + .42 * g(u, 42, 18) * g(v, -20, 13) + .22 * g(u, 0, 44) * g(v, 42, 20)) * (1 + .45 * n1 + .30 * n2); M.c += (w * c)[:, None] * [.17, .09, .12]; M.c += ((.24 * n1 + .22 * n2) * c)[:, None] * [-.03, -.10, -.09]
    h = (g(u, 50, 13) * g(v, -50, 20) + .5 * g(u, 24, 12) * g(v, -88, 11) + .55 * g(u, 60, 12) * g(v, 8, 26)) * c; M.c += h[:, None] * [-.06, -.11, -.19]
    M.c += (g(u, 11.5, 4.) * g(v, -17, 15) * c)[:, None] * [-.10, -.17, -.29]          # the sides of the nose: orange brown beside the pink light of the ridge
    M.R += c * (.10 * g(u, 0, 50) * g(v, 45, 22) + .07 + .09 * n2 + .10 * g(u, 50, 16) * g(v, -50, 24)); M.H += c * (.014 * K.noise3(P, .0011, 74) + .012 * K.noise3(P, .0019, 75))
    # the grain: held against the portrait patch by patch, brow and cheeks had half its fine light and dark (a spread of .036 of the tone against .050 to .10). Small dry flecks, darker lows between them, and a surface that breaks up the shine
    f1, f2, f3 = K.noise3(P, .0026, 76), K.noise3(P, .0013, 77), K.noise3(P, .0007, 78); k = c * (.75 + .45 * g(u, 40, 26) * g(v, -28, 26) + .25 * g(v, 42, 22)); q = .092 * f1 + .080 * f2 + .050 * f3; M.c += (q * k)[:, None] * [.86, 1.05, 1.12]; M.H += k * (.034 * f1 + .040 * f2 + .030 * f3); M.R += k * (.05 + .05 * f1 - .03 * f3)          # the relief makes it skin: matte paint on a smooth form still looks like a doll, the light slides over it


def under_eyes(M, K):
    """the bags under his eyes and the line beside his nose, traced off the face photo and the portrait in mm (Jessie, 29 Dec 2026: "his under eye bags are a little bit more enunciated in the reference photo", "a wrinkle that's going starting from the nose, kind of going
    down under the eye"). A soft roll under the lashes with a crisp lower edge 11 mm under the pupil; and from the root of the nose, past the inner corner, a line that leaves the C beside the nose and runs out over the cheek"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['at']; u, v = np.abs(Q[:, 0]), Q[:, 1]; S = K.S; c = a['sk'] * (Q[:, 2] > -12); side = np.where(Q[:, 0] > 0, 1., .92); n = 1 + .35 * K.noise3(a['P'], .0042, 191)
    arc = np.interp(u, *BAG); d = v - arc - .25 * K.noise3(a['P'], .0050, 192); ends = S(15.5, 21.5, u) * S(46.5, 34., u) * c * side
    w = np.where(d > 0, np.exp(-(d / 1.15) ** 2), np.exp(-(d / .95) ** 2)) * ends * n; M.H -= .42 * w          # the crease itself: relief, no stroke of paint
    w = S(-1.0, 1.4, d) * S(11, 7, d) * ends * n; M.c += w[:, None] * [-.42, -.50, -.30]          # the skin over it is thin: redder and darker than the cheek. (It ends at the lashes. Without the second bound it ran on over the sides of his forehead as a stain)
    w = np.exp(-((d - 2.9) / 1.5) ** 2) * ends; M.H += .26 * w; M.c += w[:, None] * [.10, .08, .11]; w = np.exp(-((d + 3.2) / 2.6) ** 2) * ends * S(46, 34, u); M.c += w[:, None] * [-.03, -.04, .10]          # where it stands out, and the pale cheek it lies on
    p = np.array(CHEEK); t = np.linspace(0, 7, 260); L = np.c_[[np.convolve(np.pad(np.interp(t, np.arange(8), p[:, i]), 14, mode='edge'), np.ones(29) / 29, 'valid') for i in (0, 1)]].T
    k = np.where((u < 40) & (v < 9) & (v > -30) & (c > 0))[0]; D, i = cKDTree(L).query(np.c_[u[k], v[k]]); f = np.interp(i / 259 * 7, [0, 1, 2, 3, 4, 5, 6, 7], [0, .55, .95, 1., .92, .75, .50, 0]) * n[k]; w = np.exp(-(D / .72) ** 2) * f; q = np.exp(-(D / 2.6) ** 2) * f
    M.H[k] -= .50 * w + .14 * q          # relief only


def wing_edge(M, K):
    """where the wing of his nose meets the cheek, along the arc Jessie drew on the side photo (29 Dec 2026): a groove in the relief alone. No colour: "you keep trying to draw the shading", and the light finds the groove by itself"""
    from scipy.spatial import cKDTree
    a = M.a; Q = a['own'](); p = np.array([(4.5, -30.4), (3.2, -30.1), (-1.2, -30.), (-4.5, -31.6), (-6.9, -32.9), (-8.2, -35.1), (-9., -37.9), (-9., -40.4), (-7.5, -42.9), (-5.8, -44.9), (-3.6, -46.3), (-1.4, -46.6), (.2, -46.4)]); t = np.linspace(0, len(p) - 1, 300); L = np.c_[[np.convolve(np.pad(np.interp(t, np.arange(len(p)), p[:, i]), 12, mode='edge'), np.ones(25) / 25, 'valid') for i in (0, 1)]].T
    u, f = np.abs(Q[:, 0]), Q[:, 2] - 33.8; k = np.where((u > 10) & (u < 23.5) & (Q[:, 1] < -26) & (Q[:, 1] > -50) & (f > -13) & (f < 9) & a['sk'])[0]; d, i = cKDTree(L).query(np.c_[f[k], Q[k, 1]]); g = np.interp(i / 299, [0, .2, .45, .62, .85, 1], [0, .25, .6, 1., .9, 0]) * K.S(23.5, 22., u[k]); M.H[k] -= g * (.85 * np.exp(-(d / .55) ** 2) + .35 * np.exp(-(d / 1.6) ** 2))
    # and in under the nostril, where the foot of the wing curls toward the column (the ends of both arcs on Jessie's drawing of the face photo)
    t = np.linspace(0, 1, 200); L = np.c_[np.interp(t, [0, .25, .6, 1], [19.7, 17.6, 14.2, 11.]), np.interp(t, [0, .25, .6, 1], [-44.6, -46.5, -47.2, -46.9])]; k = np.where((u > 8) & (u < 22) & (Q[:, 1] < -43) & (Q[:, 1] > -51) & (f > -12) & (f < 5) & a['sk'])[0]; d, i = cKDTree(L).query(np.c_[u[k], Q[k, 1]]); g = np.interp(i / 199, [0, .25, .6, 1], [.8, .9, .55, 0]); M.H[k] -= g * (.55 * np.exp(-(d / .6) ** 2) + .30 * np.exp(-(d / 1.7) ** 2))


def frown(M, K):
    """two short upright creases between the brows, his left one deeper: ten years of looking into sun and wind. At rest a thin shade and a shallow groove, no more: he is 27. They lie where the folds of his frown come (uFrown16, 055zzz7a), so that these deepen and no second pair appears"""
    a = M.a; Q = a['at']; v = Q[:, 1]
    for x0, lean, lo, hi, k in FROWN: d = Q[:, 0] - np.sign(x0) * (4.2 + 6.5 * np.clip((21 - v) / 13.5, 0, 1) ** 2.4 + .4 * K.noise3(a['P'], .004, 96)); w = np.exp(-(d / .75) ** 2) * K.S(lo - 2, lo + 5, v) * K.S(hi + 3, hi - 6, v) * (Q[:, 2] > 0) * a['sk'] * k; s = np.exp(-(d / 2.6) ** 2) * K.S(lo - 2, lo + 5, v) * K.S(hi + 3, hi - 6, v) * (Q[:, 2] > 0) * a['sk'] * k; M.H -= .42 * w + .10 * s


UNLIT = .42          # how much of the painted light and dark stays


def unlit(M, K):
    """what was measured on photographs has the photograph's own light in it: the shade beside the nose, under the eyes, at the temples. Painted on, the game shades it a second time, and from a few steps away he had black holes for eyes. Jessie, 29 Dec 2026: "he looks scary as hell",
    then "Is the paint interfering with the lighting?" It was: without any light his nose's sides, bags and temples were a quarter to a third as bright as his cheeks. So the slow part of light and dark (wider than a freckle) is brought back to a third of itself, and hue stays as it is: bronze, purple, red"""
    from scipy.ndimage import gaussian_filter as gf
    a = M.a; Q = a['own'](); u, v = np.abs(Q[:, 0]), Q[:, 1]; S = K.S; Y = M.c @ [.30, .59, .11]; w = a['sk'] * S(-60, -30, Q[:, 2]) * S(-112, -92, v); W = a['S']; s = 2.6 * float(np.median(a['ppm'][w > .5])); im, ms = np.zeros((W, W)), np.zeros((W, W)); im[a['m']] = Y * (w > .01); ms[a['m']] = w > .01
    low = (gf(im, s) / np.maximum(gf(ms, s), 1e-3))[a['m']]; ref = np.median(Y[(w > .5) & (u > 26) & (u < 46) & (v > -34) & (v < -18)]); M.c -= ((1 - UNLIT) * w * (low - ref) * (1 - .4 * a['lip']))[:, None]


RING = np.array([.90, .765, .835])          # the skin under his eyes against his cheek: red, green, blue


def rings(M, K):
    """the colour under his eyes, as pigment. Jessie, 29 Dec 2026: "add back the discoloration from under his eyes, but don't add any shading. Just like how he would have it". On the photo the skin there is redder and less yellow than his cheek (red 1.19, green .94, blue .81 of the cheek's hue), from the lashes down over the bag and
    round the inner corner. "Only color back though what's gonna look good in the natural lighting": so the skin there is brought to a given colour, a little darker than his cheek and a little mauve (RING), with soft ends and an unevenness of its own, whatever dark the photograph had left; pores and freckles stay, and nothing follows the form"""
    from scipy.ndimage import gaussian_filter as gf
    a = M.a; Q = a['at']; u, v = np.abs(Q[:, 0]), Q[:, 1]; S = K.S; d = v - np.interp(u, *BAG); T = a['now'] + M.c; on = a['sk'] * (Q[:, 2] > -14)
    w = np.maximum(S(-4.5, 1.5, d) * S(13, 9.5, d) * S(12, 21, u) * S(52, 37, u), .85 * np.exp(-((u - 17) / 5.5) ** 2 - ((v + 7) / 7) ** 2)) * on; ck = np.median(T[(on > .5) & (u > 28) & (u < 46) & (v > -34) & (v < -20)], 0)
    W = a['S']; k = (w > .001) | ((on > .5) & (u < 60) & (v > -30) & (v < 6)); s_ = 1.5 * float(np.median(a['ppm'][k])); ms = np.zeros((W, W)); ms[a['m']] = k; ms = np.maximum(gf(ms, s_), 1e-3); low = np.zeros_like(T)
    for i in range(3): im = np.zeros((W, W)); im[a['m']] = T[:, i] * k; low[:, i] = (gf(im, s_) / ms)[a['m']]
    n = 1 + .30 * K.noise3(a['P'], .0048, 611) + .15 * K.noise3(a['P'], .0016, 612); M.c += w[:, None] * (ck + np.log(RING) * n[:, None] - low)


def marks(M, K):
    import beards, company, nose; a = M.a; a['at'] = Q = a['at'] - np.c_[lean(a['at'][:, 0], a['at'][:, 1], a['at'][:, 2] - 27.3), np.zeros((len(a['at']), 2))]          # painted as if it were straight, so the paint leans with it
    K.age_lines(M, .30, brow=.7, eyes=.55, mouth=.35, neck=.5); K.weather(M, 1.0, 14, .28); life(M, K); bronze(M, K); tones(M, K); sun_marks(M, K); freckles(M, K); eyes_of(M, K); under_eyes(M, K); frown(M, K)
    over_lids(M, K); mouth(M, K); M.c += a['lip'][:, None] * [-.28, -.34, -.38]          # lips are given in colours of their own, so they go down with the skin
    ear = K.S(64, 70, np.abs(Q[:, 0])) * K.S(-76, -62, Q[:, 1]) * K.S(16, 4, Q[:, 1]) * K.S(-135, -122, Q[:, 2]) * K.S(-70, -80, Q[:, 2]); M.c += ear[:, None] * [-.12, -.18, -.26]; unlit(M, K); rings(M, K); one_neck(M, K)          # under all that hair the ears lie half in the dark, and they burn first: brown and red, not the pale orange of the cheek
    zone = beard_of(*Q.T) * (1 + .34 * K.noise3(a['P'], .0060, 90) * (np.abs(Q[:, 0]) > 20)).clip(.4, 1.2); only = lambda q: beards.beard(M, K, dict(grey=0.), SKIN['tone'], long=q[1], n=q[2], shade=q[3], col=(.0042, .0026, .0018), seed=q[4], zone=lambda *_: q[0].clip(0, 1), wild=q[5], bold=q[6])
    up = Q[:, 1] > np.interp(np.abs(Q[:, 0]), [0, 28, 40], [-70, -72.5, -77]); mid = np.exp(-(Q[:, 0] / 9.) ** 2) * K.S(-99, -91, Q[:, 1]) * (Q[:, 1] < -78); lip = zone * up * (np.abs(Q[:, 0]) < 44) * (Q[:, 2] > 6); [only(q) for q in ((lip * (1 + .60 * K.noise3(a['P'], .0030, 94) + .75 * K.noise3(a['P'], .0013, 95)).clip(.2, 1.2), .0088, 1600, .60, 27, .42, 1.4), ((zone * mid * (1 + .8 * K.noise3(a['P'], .0021, 96))).clip(0, 1.1), .0062, 330, .40, 28, .60, 1.5), ((zone * (1 - np.sign(lip)) * (1 - .9 * mid)).clip(0) ** 1.1, .0064, 14000, .50, 29, .46, 1.25))]
    nose.dark(M, K, wide=1., edge=(1.35, 1.0)); wing_edge(M, K); between(M, K); moles(M, K); nostril_black(M, K)
    over = np.zeros(a['n']); u = np.abs(a['x'])
    for sg, l_ in SKIN['brow']['line'].items(): l_ = np.array(l_); lo, hi = (np.interp(u, l_[:, 0], l_[:, i]) for i in (1, 2)); over = np.maximum(over, K.S(lo - .0006, lo + .0010, a['y']) * K.S(hi + .0006, hi - .0010, a['y']) * K.S(l_[0, 0] - .001, l_[0, 0] + .004, u) * K.S(l_[-1, 0] + .001, l_[-1, 0] - .005, u) * (1 - .8 * K.S(SKIN['brow']['thin'][sg][0], SKIN['brow']['thin'][sg][1], u) * K.S(.55, .25, (a['y'] - lo) / np.maximum(hi - lo, .001))) * (a['z'] > 0) * a['sk'] * (a['x'] * sg > 0))
    M.R += .28 * np.maximum(zone.clip(0, 1), over); M.c += (over * .92)[:, None] * [-.66, -.62, -.57]          # hair does not shine like skin: with the skin's gloss on it a dark beard looks grey in the sun
    K.scar(M, [(.0205, 1.5475), (.0262, 1.5510), (.0300, 1.5560)], wide=.55, pale=.22, deep=.10)          # an old one over the left brow: driftwood, in the dark


# ---------- the skin below the head (../paint_body.py) and the body (../mateo_body.py: he stands on Mateo's bones, so the same hand makes him) ----------
# The sun has been on all of him, not on forearms only. Scars as on the sheet: over the right breast from the collar bone, both upper arms, the left side of the belly; and the one he doesn't explain, on the inside of the left forearm:
# his brother drank there once (docs/HALEN.md). arm: his left 1 or right -1, (height, angle round the limb: 0 front, 90 outer side, 180 back); trunk: (height, metres beside the middle); then half its width, how deep in mm, how pale, and how red still
# brown: what the sun does to red, green and blue; with the shared numbers his arms came out more yellow than his face by day (hue 70 against 61; the sheet has one brown, 60)
BODY = dict(brown=(-.20, -.28, -.22), tan=.90, hue=dict(upper=(-.03, -.09, -.22), fore=(0., .03, -.18), leg=(-.14, -.17, -.10), foot=(-.42, -.34, -.22)), dust=.95, mottle=.85, nip=1.9, dull=.07, navel_at=(8.4, 6.6), veins=1.75, moles=38, freckles=460, hair=1.05, folds=1., seed=2727, nipple=(.0995, 1.296), areola=(.0088, .0112), navel=1.092, linen=(-.022, -.150), wrap=(64, 46, 34),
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


ARM = [(1.38, 1., 1.), (1.34, .985, .97), (1.30, .965, .93), (1.26, .95, .915), (1.22, .935, .895), (1.18, .915, .885), (1.14, .935, .915), (1.10, .96, .93), (1.06, .975, .95), (1.02, .99, .98), (.97, 1., 1.)]


def slim(P, W, O):
    """where his arms go in along their length: (height, share across, share front to back). Jessie, 29 Dec 2026: "his arms and his body shape looks really crazy in gameplay [...] not crazy in a good way". Held out as on the T-pose picture they were right; hanging, the elbow was as
    thick as the biceps, so each arm looked like one tube. It measured 29.5 cm round the elbow, 33 round the upper arm, 29 round the forearm; on the outfit's sheet, and on a lean man of 171 cm who works with his arms, it is about 26.5, 31 and 27.5. P, O in metres; returns new places"""
    limb = W[:, [3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)]].sum(1); Q = P.copy(); y = P[:, 1]; A = np.array(ARM)[::-1]; kx, kz = np.interp(y, A[:, 0], A[:, 1]), np.interp(y, A[:, 0], A[:, 2])
    for sg in (1, -1):
        m = (P[:, 0] * sg > .10) & (limb > .02); yy = np.arange(.90, 1.42, .02); c = []          # the middle of the arm at each height, from its own points
        for h in yy: q = P[m & (limb > .6) & (np.abs(y - h) < .014)]; c.append([(q[:, 0].min() + q[:, 0].max()) / 2, (q[:, 2].min() + q[:, 2].max()) / 2] if len(q) > 5 else [np.nan] * 2)
        c = np.array(c); ok = np.isfinite(c[:, 0]); cx, cz = (np.interp(y[m], yy[ok], c[ok, i]) for i in (0, 1)); w = limb[m].clip(0, 1); Q[m, 0] += (P[m, 0] - cx) * (kx[m] - 1) * w; Q[m, 2] += (P[m, 2] - cz) * (kz[m] - 1) * w
    return Q


def ears(P, eyes):
    """his ears a little closer to the head, mm: beside the portraits they stood out 4% too far. P, eyes in metres; returns new places"""
    import sculpt as K; X = P * 1000 - [0, *eyes[:, 1:3].mean(0) * 1000]; x, y, z = np.abs(X[:, 0]), X[:, 1], X[:, 2]; m = K.S(62, 82, x) * K.S(-78, -60, y) * K.S(26, 12, y) * K.S(-52, -66, z) * K.S(-122, -104, z); Q = P.copy(); Q[:, 0] -= np.sign(P[:, 0]) * m * .0025; return Q


JAWBONE = np.array([(24, -109), (14, -113), (2, -114), (-10, -113), (-20, -110.5), (-33, -104.5), (-45, -97.5), (-55, -90.5), (-62.5, -83), (-67.5, -74), (-71, -63), (-73, -52), (-74, -40)], float)          # the lower edge of his jaw on the side portrait, from under the chin to the ear: millimetres from between the eyes, z forward and y up


def off_jaw(y, z):
    """how far a place lies outside the jawbone's edge as you see it from the side, mm: below it and behind it more than 0, on the cheek less"""
    A, B = JAWBONE[:-1], JAWBONE[1:]; p = np.stack([np.ravel(z), np.ravel(y)], 1); best = np.full(len(p), 1e9); side = np.zeros(len(p))
    for a, b in zip(A, B):
        d = b - a; t = (((p - a) @ d) / (d @ d)).clip(0, 1); r = p - a - t[:, None] * d; l = np.linalg.norm(r, axis=1); k = l < best; best[k] = l[k]; side[k] = (d[1] * r[:, 0] - d[0] * r[:, 1] < 0)[k] * 2. - 1
    return (best * side).reshape(np.shape(y))


def jaw(P, eyes):
    """the edge of his jaw. Jessie, 29 Dec 2026: "his jawline and his chin looks kind of fucked up. Like in the reference, it looks more pronounced". The outline was right, but from the side the cheek ran on into the neck without a break: no hollow under the bone, none behind its corner.
    So the skin under the edge goes in, most a finger's breadth below it, and the edge itself stands out a little. "It looks more like square than the reference": from the front the corners between jaw and chin stood 2 mm outside the portrait's outline, and that has his beard on it, so they come in 3.6 mm. P, eyes in metres; returns new places"""
    import sculpt as K; X = P * 1000 - [0, *eyes[:, 1:3].mean(0) * 1000]; u, y, z = np.abs(X[:, 0]), X[:, 1], X[:, 2]; d = off_jaw(y, z); S = K.S
    side = S(12, 30, u) * S(-22, -40, y) * S(-104, -84, z) * (1 - S(-60, -69, z) * S(-74, -63, y)); taper = S(-74, -94, y) * S(7, 24, u) * S(18, 5, d) * S(-82, -66, z); hollow = S(-1.5, 10, d) * S(40, 13, d) * np.interp(z, [-85, -70, -58, -35, -10, 10], [3.0, 5.0, 6.2, 5.6, 3.4, 0]); rim = np.exp(-((d + 3.) / 5.) ** 2) * np.interp(z, [-74, -66, -50, -20, 5, 20], [.4, 1.5, 1.3, 1.2, .8, 0])
    Q = P.copy(); Q[:, 0] += np.sign(P[:, 0]) * (side * (rim - hollow) - 3.6 * taper) * .001; Q[:, 1] += (side * hollow * .35 * S(34, 14, d) + 1.2 * taper) * .001; return Q


# Jessie's own lines of his skull, drawn through the hair on the side and the three-quarter portrait (29 Dec 2026). The portraits don't agree to the millimetre on where eyes and profile lie, so this is the middle of both, as it lies round a middle 80 mm behind the eyes: degrees (0 forward, 90 up, 180 back), and how far the bare skull has to go out (+) or in (-), millimetres
SKULL = np.array([(30, 0), (38, .4), (44, .6), (50, 1.4), (56, 2.4), (62, 4.4), (68, 6.2), (74, 8.0), (80, 9.2), (86, 9.4), (92, 8.6), (98, 6.4), (104, 3.0), (110, -.8), (116, -3.4), (122, -4.2), (128, -6.2), (134, -8.4), (140, -10.8), (146, -13.0), (152, -14.8), (158, -16.0), (164, -16.6), (170, -17.0), (176, -17.0), (182, -16.4), (188, -14.8), (194, -12.4), (200, -9.4), (206, -6.4), (212, -3.4), (218, -1.0), (224, 1.0), (230, 2.4), (236, 2.0), (244, .6), (250, 0), (390, 0)], float)


def skull(P, eyes):
    """his skull as Jessie drew it: "his head [...] looks too wide, and maybe needs to be like longer". Under the hair ours was about 8 mm too low on top and 17 mm too long at the back. Nothing in front of the hairline moves. P, eyes in metres; returns new places"""
    import sculpt as K; X = P * 1000 - [0, *eyes[:, 1:3].mean(0) * 1000]; y, z = X[:, 1], X[:, 2] + 80; r = np.hypot(y, z); a = np.degrees(np.arctan2(y, z)) % 360; a = np.where(a < 30, a + 360, a); m = np.interp(a, *SKULL.T) * (r / 108.).clip(0, 1.15) ** 2 * K.S(-122, -88, y)
    Q = P.copy(); q = m / np.maximum(r, 1) * .001; Q[:, 1] += y * q; Q[:, 2] += z * q; return Q


def cheeks(P, eyes):
    """the sides of his face between eye and mouth, and the ears with them. On Jessie's outline of the three-quarter portrait (29 Dec 2026) the far cheek stood 5 mm outside the line, on the front portrait 2 to 4 mm. P, eyes in metres; returns new places"""
    import sculpt as K; X = P * 1000 - [0, *eyes[:, 1:3].mean(0) * 1000]; u, y, z = np.abs(X[:, 0]), X[:, 1], X[:, 2]; e = K.S(-18, -8, y); m = np.interp(y, [-86, -68, -50, -20, -4, 14, 40], [0, 1.6, 3.2, 3.6, 3.0, 1.8, 0]) * K.S(0, 1, (u - 34 - 18 * e) / (24 - 8 * e)) * K.S(-138, -104, z)
    Q = P.copy(); Q[:, 0] -= np.sign(P[:, 0]) * m * .001; return Q


def last(P, eyes):
    """the last hand on the whole head, in metres: ears, cheeks, jaw, skull"""
    return skull(jaw(cheeks(ears(P, eyes), eyes), eyes), eyes)


def build(P, W, O):
    """what is his and not Mateo's, on the finished body in metres: neck, shoulders, trunk and limbs brought onto his photos (../photofit.py)"""
    import photofit; return slim(photofit.body(photofit.neck(P, 'halen-reed'), W, 'halen-reed'), W, O)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='m', sharp=1, under=.55, lash=(1.0, .75, 1.3, 1.45), iris=[[.0034, .0017, .0007], [.0047, .0023, .0010]], irisR=.0056, glint=1, white=[.074, .064, .062], fill=.75, rest=[.12, .18, .10], clean=.9, dry=.6, wide=1, frown=1, smile=.46, wings=.35, tones=[.0060, .0042, .0034, .0110, .0068, .0050])
BEARD = dict(at=beard_hair, long=.0056, lip=.6, hairs=560, over=-.85)          # over: how much closer the single hairs stand over the lip than elsewhere. In the light they shine brown, on the portrait it is black: so most of it is painted there
# the hairs on his body (../../hair/body.py): his pictures show a bare chest, and forearms, shins and calves with hair on them that the sun has been at. Armpits and the few under the navel are a grown man's [G]
BODYHAIR = dict(much=.95, long=1., thick=1., where=dict(chest=0., belly=.22, pit=.70, back=0., upper=.5, fore=1.0, thigh=.7, shin=1.05), tones=[[.0085, .0046, .0030], [.0120, .0062, .0036], [.0310, .0145, .0072]], seed=2712, most=30000)
LINE = [[0, 44.5], [8, 41.6], [14, 39.2], [20, 38.8], [26, 39.9], [32, 44], [38, 53], [44, 57.5], [50, 61.6], [58, 66], [66, 76], [76, 94], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]]          # his own hairline, off the photo: high corners beside a low middle. On everybody's (LINE_M) it lay up to a centimetre too low, and Jessie saw it at once: "you need to either pull the hair back or make the forehead bigger" (29 Dec 2026)
HAIR = dict(style='half-tied-curls', line=LINE, beard=BEARD, look=dict(cord=[.046, .021, .0100]))          # the strip of hide he ties it with: tan, the colour of the thongs in his tunic


# ---------- a grown man's body, and tall ----------
# Jessie, 29 Dec 2026, late: "His body looks like a kid, though." "Make him as tall as you could reasonably make him." "Going accordingly to the research." On the tape he had a boy's trunk under a man's head: waist 68 cm, ribs 26 to 30 cm across, wrists 15. His trunk had been
# matched to the picture with the arms held out, where he is slighter than on the sheet of his tunic. So: 182 cm (docs/HALEN.md: tall on Fuerteventura, not a wonder), the head as it is, and the measures of a lean hunter of that height who has always worked: chest about 100, waist 78, thigh 57,
# wrist 17. Heights in metres on the body as it was; across and front to back as shares.
HIGH = [(0, 0), (.055, .057), (.109, .114), (.300, .322), (.495, .531), (.720, .773), (.930, .996), (.986, 1.055), (1.115, 1.189), (1.309, 1.389), (1.415, 1.498), (1.450, 1.5345), (1.490, 1.5768), (1.512, 1.602)]          # above the last: the head and its neck go up with it, unchanged
GIRTH = dict(H=1.052, shH=1.09, waH=1.14, hipH=1.12, chD=1.12, waD=1.16, uaR=1.06, faR=1.13, thR=1.10, knR=1.04, calfR=1.07, neckR=1.02, waM16=1.16, waZ16=1.1, legR16=(1.10, 1.05, 1.07, 1.09, 1.11))          # what the dump's own measures grew by (tools/people/grow.py); lengths come from the joints
TRUNK = [(.80, 1.09, 1.08), (.90, 1.10, 1.09), (.986, 1.13, 1.13), (1.03, 1.145, 1.155), (1.07, 1.145, 1.17), (1.115, 1.14, 1.18), (1.16, 1.14, 1.17), (1.20, 1.14, 1.15), (1.243, 1.13, 1.14), (1.286, 1.12, 1.13), (1.329, 1.115, 1.12), (1.372, 1.10, 1.12), (1.402, 1.09, 1.10), (1.431, 1.08, 1.07), (1.460, 1.05, 1.035), (1.490, 1.015, 1.01), (1.512, 1., 1.)]
LEG = [(0, 1.08, 1.075), (.05, 1.09, 1.075), (.09, 1.13, 1.08), (.136, 1.12, 1.08), (.18, 1.04, 1.04), (.225, .99, 1.02), (.283, .97, .98), (.341, .97, .965), (.379, .985, .965), (.418, 1.005, .985), (.455, 1.01, 1.01), (.495, 1.03, 1.045), (.545, 1.055, 1.05), (.62, 1.09, 1.08), (.713, 1.11, 1.10), (.82, 1.11, 1.09), (.93, 1.10, 1.09)]
ARM2 = [(.72, 1.07, 1.07), (.918, 1.09, 1.10), (.936, 1.11, 1.12), (.98, 1.10, 1.12), (1.05, 1.08, 1.09), (1.10, 1.04, 1.05), (1.14, 1.04, 1.04), (1.182, 1.05, 1.05), (1.22, 1.07, 1.07), (1.298, 1.06, 1.06), (1.36, 1.07, 1.07), (1.42, 1.07, 1.08), (1.46, 1.06, 1.06)]
JOIN = dict(shoulder=1.093, reach=1.062, hip=1.10, foot=1.045)          # how much further out the shoulder joints stand; how much longer the arms are; the hip joints; the feet


def _soft(x, T, c):
    from scipy.interpolate import PchipInterpolator as pc; T = np.array(T, float); return pc(T[:, 0], T[:, c])(np.clip(x, T[0, 0], T[-1, 0]))


def tall(X, w, O):
    """places X (points of the body, of the clothes on it, or joints) of the body as it was finished, on the grown one. w: (share that is arm, share that is leg) of each; O: his joints before, whose depth is counted the other way (minus is forward) than the skin's. Metres. The head only goes up."""
    O = np.asarray(O, float) * [1, 1, -1]; x, y, z = X.T; arm, leg = np.clip(w[0], 0, 1), np.clip(w[1], 0, 1); top = np.array(HIGH[-1]); Y = np.where(y > top[0], y + top[1] - top[0], _soft(y, HIGH, 1)); up = lambda v: float(np.where(v > top[0], v + top[1] - top[0], _soft(v, HIGH, 1)))
    zc = np.interp(y, [.80, .93, 1.03, 1.115, 1.243, 1.329, 1.402, 1.46, 1.512], ZMID); T = np.stack([x * _soft(y, TRUNK, 1), Y, zc + (z - zc) * _soft(y, TRUNK, 2)], 1)
    s = np.where(x >= 0, 1., -1.); q = np.where(x >= 0, 0, 2)          # his left (+) and his right
    # arms: about the line shoulder, elbow, wrist; everything beyond the wrist goes with the hand, a little larger
    sh, el, wr = O[5 - q], O[6 - q], O[21 - q]; knots = np.stack([wr[:, 1], el[:, 1], sh[:, 1]], 1); line = np.stack([wr, el, sh], 1); t1 = ((y - knots[:, 0]) / (knots[:, 1] - knots[:, 0])); t2 = ((y - knots[:, 1]) / (knots[:, 2] - knots[:, 1])).clip(0, 1); lo = y < knots[:, 1]
    ax = np.where(lo[:, None], line[:, 0] + (line[:, 1] - line[:, 0]) * t1[:, None], line[:, 1] + (line[:, 2] - line[:, 1]) * t2[:, None]); ax[:, 1] = 0
    ax = np.where((y < knots[:, 0])[:, None], wr * [1, 0, 1], ax); root = sh * [JOIN['shoulder'], 0, 1]; base = root + (ax - sh * [1, 0, 1]) * JOIN['reach']; ys = up(O[5][1]) + (y - sh[:, 1]) * JOIN['reach']; ys = np.where(y > sh[:, 1], Y, ys)
    A = np.stack([base[:, 0] + (x - ax[:, 0]) * _soft(y, ARM2, 1), ys, base[:, 2] + (z - ax[:, 2]) * _soft(y, ARM2, 2)], 1)
    # legs: about the line hip, knee, ankle
    hp, kn, an = O[9 - q], O[10 - q], O[24 - q]; lo = y < kn[:, 1]; t1 = ((y - an[:, 1]) / (kn[:, 1] - an[:, 1])).clip(0, 1); t2 = ((y - kn[:, 1]) / (hp[:, 1] - kn[:, 1])).clip(0, 1); lx = np.where(lo[:, None], an + (kn - an) * t1[:, None], kn + (hp - kn) * t2[:, None])
    out = np.interp(y, [an[0, 1], kn[0, 1], hp[0, 1]], [JOIN['foot'], 1.07, JOIN['hip']]); L = np.stack([lx[:, 0] * out + (x - lx[:, 0]) * _soft(y, LEG, 1), Y, lx[:, 2] + (z - lx[:, 2]) * _soft(y, LEG, 2)], 1)
    body = np.where((y > top[0])[:, None], np.stack([x, Y, z], 1), T); trunk = 1 - np.clip(arm + leg, 0, 1); n = np.maximum(arm + leg, 1.); return body * trunk[:, None] + A * (arm / n)[:, None] + L * (leg / n)[:, None]


ZMID = [.012, .003, .013, .016, 0., -.007, -.024, -.024, -.010]          # the middle of his trunk front to back at those heights, off his own sections


def strength(P):
    """how much of the "strong" state of his body (anatomy.states) he has for good: "he's a very skilled hunter" (Jessie, 29 Dec 2026). Shoulders, back, thighs and calves most; chest and stomach less, as agreed that morning ("a somewhat flatter chest and a stomach that is lean and firm"). P: places in metres on the body as it was"""
    y, z = P[:, 1], P[:, 2]; front = 1 / (1 + np.exp(-(z - .035) / .012)) * (np.abs(P[:, 0]) < .175); belly = np.exp(-((y - 1.13) / .11) ** 2) * front; chest = np.exp(-((y - 1.33) / .07) ** 2) * front; return .68 - .36 * belly - .22 * chest


def neck_even(P, skin):
    """the ledge round his neck, where the head's skin meets the body's, blended out (Jessie circled it on the bare clay, 29 Dec 2026: "Blend this out"). Every place on the neck goes to where the skin a finger's breadth above and below it says it should be; across the neck nothing is evened out,
    so the two long muscles and the hollow between them stay. P: places in metres on the body as it was, skin: which of them are outer skin; returns new places"""
    from scipy.spatial import cKDTree
    near = skin & (P[:, 1] > 1.385) & (P[:, 1] < 1.56) & (np.hypot(P[:, 0], P[:, 2] + .012) < .175); chin = (P[:, 2] > np.interp(P[:, 1], [1.486, 1.500, 1.515], [.075, .058, .035])) & (P[:, 1] > 1.486); use = np.flatnonzero(near & ~chin)
    zc = lambda y: np.interp(y, [1.40, 1.46, 1.50, 1.55], [-.020, -.012, .000, .004]); q = P[use]; dx, dz = q[:, 0], q[:, 2] - zc(q[:, 1]); r, a = np.hypot(dx, dz), np.arctan2(dx, dz); arc = .065; Q = P.copy(); y = q[:, 1]
    U = np.stack([a * arc, y], 1); wrap = np.concatenate([U, U + [2 * np.pi * arc, 0], U - [2 * np.pi * arc, 0]]); R = np.tile(r, 3); s1, s2, s3 = .0042, .0135, .0030; T = cKDTree(wrap / [s1, s2]); out = r.copy()
    top = np.interp(np.abs(a), [0, .5, 1.1, 2., 3.15], [1.494, 1.500, 1.515, 1.525, 1.530]); w = np.clip((y - 1.412) / .022, 0, 1) * np.clip((top - y) / .014, 0, 1); w = w * w * (3 - 2 * w)
    for i in np.flatnonzero(w > 0):
        j = np.array(T.query_ball_point(U[i] / [s1, s2], 2.6)); d = wrap[j] - U[i]; g = np.exp(-.5 * ((d[:, 0] / s1) ** 2 + (d[:, 1] / s2) ** 2)); A = np.stack([np.ones(len(j)), d[:, 1], d[:, 0]], 1); big = np.linalg.lstsq(A.T @ (A * g[:, None]) + 1e-9 * np.eye(3), A.T @ (g * R[j]), rcond=None)[0][0]
        g = np.exp(-.5 * ((d[:, 0] / s3) ** 2 + (d[:, 1] / s3) ** 2)); own = np.linalg.lstsq(A.T @ (A * g[:, None]) + 1e-9 * np.eye(3), A.T @ (g * R[j]), rcond=None)[0][0]; out[i] = r[i] + w[i] * (big - own)
    k = (out / np.maximum(r, 1e-6))[:, None]; c = np.stack([0 * y, zc(y)], 1); Q[use[:, None], [0, 2]] = c + (q[:, [0, 2]] - c) * k; return Q


# the neck's own muscles, carved (Jessie, 29 Dec 2026: "his face is kind of muscular, so like make sure the neck [...] it's kind of muscular without it looking like fat"). Read off his build sheet (docs/concepts/halen/build.jpg): as wide as his jaw, two cords from behind the ears to the pit of the throat,
# collar bones with hollows above them. Places on the neck: degrees round it from the front, height in metres on the body as it was; then half the width and how far it stands out, mm
CORD = [(114, 1.548, 13, 3.9), (101, 1.53, 13, 6.5), (83, 1.507, 12, 8.5), (63, 1.485, 10, 9.0), (44, 1.463, 8, 9.2), (27, 1.442, 6.2, 9.2), (15, 1.427, 5.0, 8.2), (9, 1.417, 4.6, 4.0)]          # the long muscle, down to its tendon at the breastbone
CORD2 = [(66, 1.483, 7, 0.75), (57, 1.462, 8, 3.3), (49, 1.443, 8.5, 4.2), (43, 1.43, 8, 3.0)]          # its second head, to the collar bone
HOLLOW = [(0, 1.4195, 10.5, 10, -5.4), (33, 1.436, 6, 9, -3.2), (29, 1.478, 8.5, 18, -7.0), (74, 1.4385, 19, 12, -8.06), (88, 1.468, 10, 14, -4.6)]          # degrees, height, half width and half height mm, depth: pit of the throat, between the two heads, beside the windpipe, above the collar bone, behind the long muscle
THROAT = [(0, 1.4770, 9.5, 13.5, 8.4), (0, 1.462, 8, 4, 1.55), (0, 1.446, 9, 14, 2.17), (104, 1.485, 26, 34, 1.26), (138, 1.476, 26, 30, 1.05), (104, 1.449, 20, 12, 0.84)]          # Adam's apple, the ring under it, the windpipe; the breadth of the neck and the hood muscle behind it down to the shoulders
CLAV = [(.020, 1.4085), (.045, 1.413), (.075, 1.419), (.105, 1.427), (.135, 1.436), (.160, 1.442)]          # the collar bone from the front, x and height


def neck_muscle(P, N, skin):
    """carves them: new places. N: which way the skin faces, evened out over a finger's breadth"""
    zc = lambda y: np.interp(y, [1.40, 1.46, 1.50, 1.55], [-.020, -.012, .000, .004]); x, y, z = P.T; near = skin & (y > 1.36) & (y < 1.575) & (np.abs(x) < .19); d = np.zeros(len(P)); a = np.abs(np.arctan2(x, z - zc(y))); R = .063; S = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    chin = S((y - np.interp(np.degrees(a), [0, 20, 40, 70, 100, 180], [1.486, 1.490, 1.500, 1.514, 1.545, 1.56])) / np.interp(a, [0, .5], [.018, .010]))
    def cord(C, sharp):
        C = np.array(C, float); u = np.stack([np.radians(C[:, 0]) * R, C[:, 1]], 1); q = np.stack([a * R, y], 1); best = np.full(len(P), 9.); o = np.zeros(len(P))
        for i in range(len(C) - 1):
            e = u[i + 1] - u[i]; t = ((q - u[i]) @ e / (e @ e)); t = np.clip(t, 0, 1); v = q - u[i] - t[:, None] * e; l = np.linalg.norm(v, axis=1); side = np.sign(v[:, 0] * e[1] - v[:, 1] * e[0]); w = (C[i, 2] + (C[i + 1, 2] - C[i, 2]) * t) * 1e-3 * np.where(side * np.sign(e[1]) < 0, sharp, 1.15); h = C[i, 3] + (C[i + 1, 3] - C[i, 3]) * t; k = l < best; best = np.where(k, l, best); o = np.where(k, h * np.exp(-(l / w) ** 2 * .9 - (l / w / 1.35) ** 4), o)
        return o
    c1, c2 = cord(CORD, .82), cord(CORD2, 1.); d += (c1 ** 3 + c2 ** 3) ** (1 / 3)
    for D, yy, w, h, k in HOLLOW + THROAT: u, v = (a - np.radians(D)) * R / (w * 1e-3), (y - yy) / (h * 1e-3); d += k * np.exp(-.5 * (u * u + v * v) * 1.3)
    d *= 1 - chin; cy = np.interp(np.abs(x), *np.array(CLAV).T); ends = S((np.abs(x) - .012) / .012) * S((.172 - np.abs(x)) / .030) * S((z + .045) / .03); d += 2.6 * np.exp(-((y - cy) / .0062) ** 2) * ends - 1.6 * np.exp(-((y - cy + .0165) / .009) ** 2) * ends * S((np.abs(x) - .03) / .03)
    from scipy.spatial import cKDTree; q = np.flatnonzero(near); dd, j = cKDTree(P[q]).query(P[q], 48); w = np.exp(-.5 * (dd / .0026) ** 2); d[q] = (d[q][j] * w).sum(1) / w.sum(1)          # nothing finer than his skin has points for
    return P + N * (d * near * 1e-3)[:, None]


NECK_LINE = [(1.505, None), (1.512, .188), (1.520, .1700), (1.530, .1500), (1.540, .1315), (1.550, .1135), (1.560, .0950), (1.566, .0845), (1.572, .0755), (1.578, .0693), (1.585, .0660), (1.595, .0648), (1.605, .0650), (1.615, None)]          # half his outline from the front, metres, on the grown body: the sheet's own (docs/concepts/halen/plain-tunic.jpg, beside him at one scale). None: as it is


def neck_line(P, skin):
    """a neck, and then the one muscle down to the shoulders. Jessie, 29 Dec 2026: "His neck is not that wide, like, it should be his neck, and then that one muscle that connects you to the shoulders". His neck ran out to the shoulders straight from the jaw, 18 cm across where the sheet has
    13: a wedge. On the sheet its sides stand upright until two centimetres under the chin and only there the hood muscle begins. Every level is drawn in to NECK_LINE, the outline all the way, the middle not at all. After tall(); returns what does it to any place"""
    y = np.array([a for a, b in NECK_LINE]); S = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); L = np.arange(1.49, 1.635, .0025); q = P[skin & (P[:, 1] > 1.47) & (P[:, 1] < 1.65)]; own = np.array([np.abs(q[np.abs(q[:, 1] - l) < .003, 0]).max() for l in L]); k = np.exp(-.5 * (np.arange(-4, 5) / 1.6) ** 2); own = np.convolve(np.pad(own, 4, 'edge'), k / k.sum(), 'valid')
    goal = np.array([np.interp(a, L, own) if b is None else b for a, b in NECK_LINE]); less = np.clip(own - np.interp(L, y, goal), 0, None) * S((L - y[0]) / .008) * S((y[-1] - L) / .008); less = np.convolve(np.pad(less, 4, 'edge'), k / k.sum(), 'valid')
    def f(X):
        X = np.asarray(X, float).copy(); h = np.interp(X[:, 1], L, own); d = np.interp(X[:, 1], L, less); t = np.abs(X[:, 0]) / h; X[:, 0] -= np.sign(X[:, 0]) * d * np.clip(t, 0, 1.15) ** 1.35; return X
    return f


def limbs_of(W):
    """(arm, leg) shares of each point from its 56 weights"""
    return np.stack([W[:, [3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)]].sum(1), W[:, [7, 8, 9, 10, 22, 23, 24, 25]].sum(1)])


def tall_joints(O):
    """his joints on the grown body: 26 and the fingers' thirty"""
    w = np.zeros((2, len(O))); w[0, [3, 4, 5, 6, 18, 19, 20, 21, *range(26, len(O))]] = 1; w[1, [7, 8, 9, 10, 22, 23, 24, 25]] = 1; return tall(np.asarray(O, float) * [1, 1, -1], w, O) * [1, 1, -1]
