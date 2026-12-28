"""Hesa Moss, 24, Keilan, granddaughter of Soren Moss, sister of Tavi (docs/THE-SISTERS.md, docs/research/two-sisters.md): taken by a ship at ten,
fourteen years a servant in Castilian houses. The taller and older of the two. A lighter brown, a long oval face with a soft jaw, large dark eyes set wide and
short of sleep, a short nose broad in the wings, a very full mouth; long dark waves to the chest, a braid at each side tied behind. Watchful and quiet: she looks
at hands and mouths more than at eyes (Jessie, 22 Dec 2026: she is autistic); her face rests, and is never blank or sad because of it. Jessie, 25 Dec 2026: new
people, and only "the features and stuff like that" of the old ones. The sisters changed faces, skin and hair that evening (Jessie: "Switch their models, in the
story Hesa is autistic and is taken advantage of and chosen for marriage because of how she looks"): this face was first made as Tavi's. It is Gil who chooses her
for it; nothing here says that one sister is beautiful and the other plain. Her height and body, shape() below, stayed her own."""
import numpy as np

# ---------- the shape of the face (../faces.py): a mix of the base's grown heads, then their own features ----------
# A long oval with a soft jaw and a small round chin; large dark eyes set wide, the lids a little heavy with too little sleep; the Moss nose, broad in the
# wings and round at the tip, but short, with a low bridge; a very full mouth. She is the elder, so there is little of the child left in the round of the brow (head-age-decr). (eye-corner1 is the outer corner of the eye, eye-corner2 the inner one.)
FACE = dict(eth={'caucasian': .41, 'african': .43, 'asian': .16}, sex=.0, age=27, own={
    'head/head-oval': .68, 'head/head-scale-vert-incr': .15, 'head/head-scale-horiz-decr': .10, 'head/head-age-decr': .08, 'cheek/*cheek-bones-incr': .46, 'cheek/*cheek-volume-incr': .10,
    'eyes/*eye-trans-out': .66, 'eyes/*eye-scale-incr': .80, 'eyes/*eye-corner1-up': .23, 'eyes/*eye-eyefold-down': .20, 'eyes/*eye-epicanthus-in': .15, 'eyes/*eye-bag-incr': .18, 'eyebrows/eyebrows-trans-up': .15, 'eyebrows/eyebrows-angle-up': .15,
    'nose/nose-scale-vert-decr': .34, 'nose/nose-width3-incr': .54, 'nose/nose-flaring-incr': .25, 'nose/nose-point-width-incr': .34, 'nose/nose-width2-incr': .16, 'nose/nose-scale-depth-decr': .12, 'nose/nose-curve-concave': .16, 'nose/nose-base-up': .10,
    'mouth/mouth-upperlip-volume-incr': .45, 'mouth/mouth-lowerlip-volume-incr': .52, 'mouth/mouth-scale-vert-incr': .30, 'mouth/mouth-scale-horiz-incr': .32, 'mouth/mouth-cupidsbow-incr': .20,
    'chin/chin-width-decr': .20, 'chin/chin-height-incr': .22, 'chin/chin-bones-decr': .30,
    'ears/*ear-lobe-incr': .22, 'ears/*ear-shape-round': .30, 'ears/*ear-wing-incr': .06})      # lids, nose root and ears are her sister's too (tavi.py)
UNFOLD = 'soft'

# ---------- skin (../skin.py) ----------
SKIN = dict(tone=(123, 80, 52), freckles=.10, brow=dict(thick=1.02, up=-.0007, arch=.0008, tilt=.0002, outer=-.0010, tail=(.42, .0011), n=800, full=.82, long=1.02), hair=[.018, .0120, .0090], root=[.0165, .0112, .0086], lips=([.128, .044, .027], [.185, .069, .042]), red=.5, lids=1.35, even=.5)


def full_lips(M, K):
    """the lips' own colour right into the corners, where the painter leaves two spots of bare skin between them; dry there, or a corner of the mouth is one white glint"""
    a = M.a; c0, c1 = a['corners']; tone = np.array(SKIN['tone']) / 255.; w = K.S(c0 - .0004, c0 + .0022, a['x']) * K.S(c1 + .0004, c1 - .0022, a['x']) * (1 - K.S(.0010, .0026, np.abs(a['y'] - a['line'](a['x'])))) * (a['z'] > .02) * a['sk'] * (1 - a['lip'])
    M.c += w[:, None] * np.log(np.array(SKIN['lips'][0]) * .62 / ((tone + .055) / 1.055) ** 2.4); M.R += .25 * w


def marks(M, K):
    a = M.a; x, y, z, ax, sk = a['x'], a['y'], a['z'], a['ax'], a['sk']; face = K.S(-.02, .03, z) * sk * a['clear']; r = np.random.default_rng(21)
    K.age_lines(M, .12, brow=.4, eyes=1.35, mouth=.75, neck=.5); K.weather(M, .62, 16, .18)
    # too little sleep: a brown shade in the hollow from the inner corner and under the lid, a little violet in it, stronger on her right
    for sg, w in ((-1, 1.12), (1, .92)): t = K.g2(x * sg, y, .0245, 1.4915, .0085, .0052) + .75 * K.g2(x * sg, y, .0335, 1.4900, .0090, .0045); M.c += (t.clip(0, 1) * face * w)[:, None] * [-.20, -.27, -.19]
    # brown skin is never one brown: darker round the mouth, on the lids and at the temples, warmer over the bones of the cheeks and the bridge of the nose
    n = K.noise3(a['P'] + 5.3, .011, 71); M.c += ((K.g2(ax, y, .026, 1.4300, .013, .014) * .55 + K.g2(ax, y, .060, 1.515, .012, .022) * .5 + .22 * n) * face)[:, None] * [-.10, -.14, -.15]; M.c += ((K.g2(ax, y, .043, 1.4790, .017, .012) + .7 * K.g2(ax, y, 0, 1.4860, .009, .018)) * face)[:, None] * [.055, .015, -.02]
    full_lips(M, K); M.spots(5, (K.g2(ax, y, .040, 1.465, .020, .030) + .5 * (y < 1.40)) * sk * K.S(-.02, .02, z), (.0006, .0012), .9)       # a few small moles, none where her sister has hers


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
LOOK = dict(sex='f', iris=[[.0125, .0070, .0044], [.0360, .0160, .0070]], tones=[.0070, .0050, .0042, .0150, .0100, .0078], white=[.350, .292, .232])
HAIR = dict(style='waves-plaited-back', line='F', gown=.013, look=dict(root=[.0092, .0062, .0046], tip=[.0245, .0145, .0090], cord=[.105, .085, .058]))


def shape(P, W, O):
    """seat, hips and thighs brought in from the old model's 131 cm to a natural, full 113 cm (decided by the lead, 25 Dec: the old model is not a base; her gown is sewn on this body)"""
    S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); s, d = .83, .93
    hip, knee, waist = O[7][1], O[8][1], O[11][1]; arm = W[:, [3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)]].sum(1); y = P[:, 1]
    k = S(waist + .10, hip + .02, y) * S(knee + .06, hip - .16, y) * (1 - S(.02, .30, arm)); out = P.copy(); out[:, 0] *= 1 - (1 - s) * k
    c = np.median(P[(abs(y - hip) < .05) & (arm < .1), 2]); c = c + (O[8][2] - c) * S(hip, hip - .20, y) * .5; out[:, 2] = c + (P[:, 2] - c) * (1 - (1 - d) * k); return out
