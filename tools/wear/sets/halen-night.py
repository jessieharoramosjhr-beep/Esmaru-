"""What Halen Reed has on when he watches at night (Jessie's first sheet of him, 29 Dec 2026, docs/concepts/halen/night-watch.jpg: front, side, back, three quarters).

Bare-chested [J]. A cloak of dark goat's hide with its long hair on, over the left shoulder only, held by a bone peg on his breast, torn at the foot, with a piece of skin dyed with red ochre sewn on over the arm [J]; a strap from under
his right arm to that shoulder [J]; a skirt of thin worn skin in two rags, one over the other, and a darker piece wrapped over it aslant with a row of ochre diamonds along its edge [J]; a sash, a plaited cord belt with two ends, and
on it what he fishes with: net, coil of cord, bone net needle, a bag [J]; two wrist bands, a little bone fish on a cord, sandals laced up the shin [J].
Hide, plant cord, bone, ochre: what the finds have [S, docs/CLOTHING.md, docs/research/FIRST-ISLANDERS-FACES.md]. The diamonds are the picture's; nothing here is copied from a painted cave or a seal [G]. No metal, no wool, no linen."""
from cut import Fabric
import solids, gear, numpy as np
# He was cut to and hung on the body he had until late on 29 Dec 2026; then he grew to 182 cm and a man's trunk (../people/cast/halen-reed.py, tall) and the finished drape went onto it with his skin (tools/people/README.md, "a body made larger"). So the pattern keeps the tape it was
# cut with (CUT), and whatever is put on at a height in the world goes up with him (up)
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'people')); from cast import CAST; from types import SimpleNamespace
GREW = np.array(CAST['halen-reed'].HIGH) * 100; up_ = lambda y: float(np.interp(y, *GREW.T)); CUT = SimpleNamespace(waist_y=109.020, armpit_y=132.956, neck=53.319, shoulder=39.310, hip=88.183, hip_y=83.020, neck_y=None)
from body import S as cut_step
WHO = 'halen-reed'
FINE, LEARN, NEAR, FAR = 1.0, False, 9000, 2600
JSON = {'sweat': .3, 'salt': .35}
OPEN = up_(66) / 100  # m: a skirt is open below; so far up his legs are drawn under it (pack.py, hidden)
CLOSED, SKIN_TO = (up_(60) / 100, up_(103.5) / 100), .022
FOR = ['watch']          # nothing in the game asks for this yet: he wears it when a scene says so. Every day and in his sleep he has the tunic (halen-plain)


def rags(P, deep, step_, seed, tooth=.5):
    """an edge as it is after years: P = [(x, y), ...] in, the same line torn, in tongues about step_ cm wide and up to `deep` cm long"""
    g = np.random.default_rng(seed); P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(3, int(d[-1] / step_)); t = np.linspace(0, d[-1], 2 * n + 1)[1:-1]; t = t + g.normal(0, step_ * .13, len(t)); q = np.stack([np.interp(t, d, P[:, i]) for i in (0, 1)], 1)
    a = np.stack([np.interp(np.clip(t + 2, 0, d[-1]), d, P[:, i]) - np.interp(np.clip(t - 2, 0, d[-1]), d, P[:, i]) for i in (0, 1)], 1); a /= np.linalg.norm(a, axis=1, keepdims=True); nn = np.stack([a[:, 1], -a[:, 0]], 1); h = np.where(np.arange(len(t)) % 2 == 0, g.uniform(tooth, 1., len(t)), -g.uniform(.0, .55, len(t))) * deep; return [tuple(v) for v in q + nn * h[:, None]]


def cut(S, B):
    fur = Fabric("the skin of an old goat's hide", 'leatherworn', dye=(.0046, .0028, .0020), dye2=(.0130, .0074, .0050), sheen=.0, rough=.97, wear=.4, hem=.2, weight=1100, bend=9., thick=2.6, shear=420, mu=.5)
    coat = Fabric("a goat's long hair", 'fur', dye=(.0056, .0026, .0015), dye2=(.0290, .0134, .0072), wear=1.)          # nearly black, the ends brown where the sun had them [J, the picture]
    red = Fabric('skin dyed with red ochre', 'leatherworn', dye=(.0265, .0092, .0066), dye2=(.0660, .0320, .0225), wear=.6, rough=.86); ochre = Fabric('ochre cord', 'cord', dye=(.330, .105, .016), dye2=(.44, .19, .055), wear=.4)
    skirt = Fabric('thin worn skin', 'leatherworn', dye=(.0215, .0112, .0070), dye2=(.0370, .0198, .0124), wear=.42, rough=.93, weight=380, thick=1.3, bend=3.4, shear=130, hem=.2); dark = Fabric('dark worn skin', 'leatherworn', dye=(.0060, .0039, .0032), dye2=(.0200, .0122, .0086), wear=.5, rough=.90, weight=480, thick=1.6, bend=6., shear=170, hem=.3)
    rope = Fabric('cord of rush', 'cord', dye=(.098, .052, .022), dye2=(.180, .104, .050), wear=.5); bone = Fabric('bone', 'horn', dye=(.112, .068, .034), dye2=(.200, .134, .074), wear=.4, rough=.5); strap = Fabric('old leather', 'leather', dye=(.0170, .0088, .0060), dye2=(.045, .0245, .0160), wear=.6, rough=.72)
    bagskin = Fabric('goatskin bag', 'leather', dye=(.0250, .0130, .0082), dye2=(.055, .031, .020), wear=.5, rough=.80); lace = Fabric('dark leather', 'leatherworn', dye=(.030, .0150, .0085), dye2=(.085, .046, .026), wear=.6, rough=.62); sole = bagskin
    rolled = Fabric('sash of soft skin', 'leatherworn', dye=(.0112, .0062, .0046), dye2=(.030, .0168, .0118), wear=.45, rough=.94)
    w = CUT.waist_y; top = w - 4.; S.still, S.settle = True, (200, 2); S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends'); hy = CUT.hip_y
    # the skirt and the shorter rag over it: each a front and a back, a little fuller than he is, gathered by the belt
    def round_(name, cloth, layer, tw, hw, ew, hem, deep, step_, seed):
        out = []
        for nm, at, k in (('front', 0, 0), ('back', 180, 1)): out.append(S.piece(name + nm, cloth, [('hR', -ew, hem), *rags([(-ew, hem), (ew, hem)], deep, step_, seed + k, .15), ('hL', ew, hem), (hw + (ew - hw) * .5, (hem + hy) / 2), (hw, hy + 2), ('tL', tw, top), ('tR', -tw, top), (-hw, hy + 2), (-hw - (ew - hw) * .5, (hem + hy) / 2)], on='torso', at=at, layer=layer, raw=True))
        f, b = out; S.sew(f['hL-tL'], b['tR-hR'], hidden=True); S.sew(f['tR-hR'], b['hL-tL'], hidden=True); return f, b
    S.part('skirt'); tw, hw, ew = 21.6, 27.2, 36.5; s1, s2 = round_('skirt ', skirt, 1, tw, hw, ew, 50.5, 2.6, 4.6, 3)
    for p, q in ((s1, 1), (s2, 2)): p.gathers('tL-tR', 15, (14., 40.), 4.2, 13., (0, -1), q)
    S.belt(up_(top - 4.), 8., press=480., layers=(1, 1)); S.skirt = dict(top=up_(top - 6), full=up_(hy - 12), hips=.55, even=12); S.pleats = dict(pieces=('skirt front', 'skirt back'), n=16, deep=.043, top=top - 9, full=60., flat=[('skirt front', 17., 58., 6.), *[('skirt ' + q, x_, 50.5, 5.) for q in ('front', 'back') for x_ in (-ew, ew)]])
    # over it, following it: a shorter rag on his left side, and the darker piece wrapped aslant
    e_ = lambda q: float(np.interp(q, [50.5, (50.5 + hy) / 2, hy + 2, top], [ew, (ew + hw) / 2, hw, tw])); side = lambda sg, a, b: [(sg * e_(q), q) for q in np.linspace(a, b, 5)[1:-1]]; rm = 66.5; low, up = 55., 87.
    dg = [(-e_(low + 2.4), low + 2.4), (-e_(low) + 5., low + 1.6), (-16., low + 9.), (10., low + 21.), (e_(up), up)]; bk = [(-e_(up), up), (0., 72.), (e_(low) - 7., low + 4.), (e_(low + 2.4), low + 2.4)]
    wrapped = lambda k, x, y: cut_step(0., 5., np.interp(x, *np.array([dg, bk][k]).T) - y)          # the rag's folds begin where the wrap ends
    S.solid(gear.sheet, 'rag', skirt, 'skirt', {'skirt front': [('a', -9., rm), *rags([(-9., rm), (e_(rm), rm)], 4.6, 5.2, 9, .15), ('b', e_(rm), rm), *side(1, rm, top), ('c', tw, top), ('d', -7., top)], 'skirt back': [('b', -e_(rm), rm), *rags([(-e_(rm), rm), (7., rm)], 4.6, 5.2, 10, .15), ('a', 7., rm), ('d', 5., top), ('c', -tw, top), *side(-1, top, rm)]}, off=3., folds=(9, 17., 90., 0.), flare=9., seams=('b-c', 'c-b'), seed=2, swell=wrapped, even=9)
    S.part('wrap'); S.solid(gear.sheet, 'wrap', dark, 'wrap', {'skirt front': [('hR', *dg[0]), *rags(dg, .55, 3.2, 21), ('hL', *dg[-1]), *side(1, up, top), ('tL', tw, top), ('tR', -tw, top), *side(-1, top, low + 2.4)], 'skirt back': [('hL', *bk[0]), *rags(bk, 1.6, 4.4, 23), ('hR', *bk[-1]), *side(1, low + 2.4, top), ('tR', tw, top), ('tL', -tw, top), *side(-1, top, up)]}, off=5., even=34, folds=(9, 5., 30., .45), flare=5., seams=('hL-tL', 'tL-hL', 'tR-hR', 'hR-tR'), seed=3)
    # the cloak: cut from a circle round his neck, drawn as it lies on the ground: angle from his front towards his left, cm from the middle of the neck
    k = .86; r0 = 9.6; pol = lambda a, r: (-r * np.sin(np.radians(a) * k), r * np.cos(np.radians(a) * k)); P = B.put(__import__('body').SEW); q = P[(abs(P[:, 1] * 100 - B.neck_y) < 1.) & (abs(P[:, 0]) < .07)]; zc = (q[:, 2].max() + q[:, 2].min()) / 2; steep = np.radians(64.); c0 = np.array([0, B.neck_y * .01 + .045 + r0 * .01 * np.cos(steep), zc])
    def where(W_, U, p):
        # over the shoulder it lies as flat as the cut, from a hand's breadth behind it on it already hangs: let go from flat it swung for seconds before it came to rest
        r = np.hypot(U[:, 0], U[:, 1]); b_ = np.arctan2(-U[:, 0], U[:, 1]); b_ = np.where(b_ < -1.2, b_ + 2 * np.pi, b_) / k; back = np.clip((np.degrees(b_) - 100) / 22, 0, 1); bend = 28. + 14. * (1 - back); flat = np.minimum(r, bend); rest = r - flat; lean = np.radians(np.where(back > 0, 9., 64.) * back + 64. * (1 - back))
        out = flat * np.sin(steep) + rest * np.sin(lean); down = flat * np.cos(steep) + rest * np.cos(lean); return c0 + np.stack([np.sin(b_) * out, -down, np.cos(b_) * out], 1) * .01
    hem = [pol(*v) for v in ((121, 100), (126, 124), (133, 134), (143, 119), (154, 111), (165, 103), (175, 92))]; arm = [pol(*v) for v in ((20, 18.5), (40, 27), (60, 38), (82, 42), (97, 44), (109, 60))]
    S.part('cloak'); c = S.piece('cloak', fur, [('nF', *pol(20, r0)), ('fF', *arm[0]), *arm[1:-1], ('aS', *arm[-1]), *rags([arm[-1], hem[0]], 1.6, 8.5, 31, .2), ('hS', *hem[0]), *rags(hem, 6.0, 9.5, 33, .3), ('hB', *hem[-1]), *rags([hem[-1], pol(186, 45), pol(203, 22)], 1.2, 7., 35, .2), ('bB', *pol(205, 19)), ('nB', *pol(207, r0)), *[pol(a, r0) for a in (180, 150, 120, 90, 60, 38)]], where=where, layer=2, raw=True, sector=np.radians(187 * k))
    S.hold(c, off=1.6, edge='nB-nF'); S.even = {2: 11.}; S.hangs = dict(layer=2, top=B.shoulder_y - 27, soft=16., chest=.55)
    # what lies on it all
    S.part('strap'); S.solid(gear.chest_strap, (-18.4, up_(111.5)), (14.8, up_(139.0)), strap, ochre, 'strap', under=[2])
    S.part('gear'); S.solid(gear.sash, up_(top - 9.5), up_(top + .6), rolled, 'gear', turns=5, thick=14., layers=[1, 3])
    S.solid(gear.rope_belt, up_(top - 10.), 24., rope, 'gear', layers=[1, 3], r=4.8)
    S.solid(gear.knot, up_(top - 9.6), 24., rope, 'gear', size=1.35, r=5.6, layers=[1, 3], out=5.); S.solid(gear.net_on, up_(top - 9.6), -136., -26., 42., rope, 'gear', mesh=4.0, r=2.3, gather=.44, layers=[1, 3], lift=3.); S.solid(gear.coil, up_(top - 7.5), -48., rope, 'gear', wide=13., high=18., r=2.3, layers=[1, 3], out=7.); S.solid(gear.needle, up_(top - 7.5), -31., bone, rope, 'gear', layers=[1, 3], out=17., long=14., tip=33.); S.solid(gear.bag, up_(top - 9.), 50., bagskin, rope, ochre, 'gear', layers=[1, 3], r=6.5, high=15., drop=6.)
    S.solid(gear.diamonds, 'wrap skirt front', [(-e_(low + 5) + .6, low + 5.4), (-15.6, low + 13.4), (9.6, low + 25.2), (e_(up + 4) - .6, up + 3.8)], ochre, rope, 'wrap', high=5.0, wide=5.4, r=3.4, between=2.0, rails=(-1,)); S.solid(gear.fringe, 'wrap skirt front', 'hR-hL', .0, .34, rope, 'wrap', long=8.5, step_=.46, r=1.7)
    S.solid(solids.patch, 'skirt front', (17., 58.), (9., 9.), red, 'skirt', ochre, turn=4., n=11, seed=5, stitch=(.8, .85, .7), inset=.985, whip=True)
    # the red piece over his arm: two squares set on their corners, one looks to the front and one to the back [J, the picture: seen from both sides]
    tn1, tn2 = 45. + 70 * k, 45. + 108 * k          # a corner straight down, away from the neck
    red1, red2 = pol(70, 33.5), pol(108, 34.5); away = pol(95, 4.); one = lambda q, tn, x, y, m: np.maximum(np.abs((x - q[0]) * np.cos(tn) + (y - q[1]) * np.sin(tn)), np.abs((y - q[1]) * np.cos(tn) - (x - q[0]) * np.sin(tn))) < m; sq = lambda x, y, m: one(red1, np.radians(tn1), x, y, m) | one(red2, np.radians(tn2), x, y, m)
    for q, tn, sd in ((red1, tn1, 7), (red2, tn2, 8)): S.solid(solids.patch, 'cloak', q, (18., 18.), red, 'cloak', rope, turn=tn, high=12., n=14, seed=sd, stitch=(1.3, 1.15, 1.25), inset=.985, whip=True, level=30, over=14.)
    for q, tn, sd, at_ in ((red1, tn1, 3, 2.6), (red2, tn2, 4, -3.4)): R_ = np.array([[np.cos(np.radians(tn)), np.sin(np.radians(tn))], [-np.sin(np.radians(tn)), np.cos(np.radians(tn))]]); S.solid(gear.tear, 'cloak', [tuple(np.array(q) + (np.array(v) + [at_, 0]) @ R_) for v in ((-1.5, 8.), (.6, 3.), (-.4, -2.), (1.2, -7.6))], rope, 'cloak', wide=2.2, step_=1.3, r=1.25, out=14.5, seed=sd)
    r_ = lambda x, y: np.hypot(x, y); S.solid(gear.shag, 'cloak', coat, 'cloak', gap=lambda x, y: np.interp(r_(x, y), [22, 45, 70, 110], [1.7, 2.0, 2.7, 2.9]), long=lambda x, y: np.interp(r_(x, y), [18, 40, 62, 110], [9.5, 8.5, 5.0, 5.5]), away=away, bare=lambda x, y: sq(x, y, 8.0) | (r_(x, y) < 21.), over=lambda x, y: .006 * sq(x, y, 10.), wide=2.7, blades=2, rows=2, lift=.010, own_light=.45)
    peg = pol(36, 19.)
    # the mane: round the neck of the hide it stands up by itself, thick; from there its locks fall over the shoulder and the top of the red piece
    ag = lambda x, y: np.degrees(np.arctan2(-x, y) % (2 * np.pi)) / k; raise_ = lambda x, y: .058 * cut_step(9.0, 14.5, r_(x, y)) * (1 - cut_step(15., 24., r_(x, y))) * cut_step(21., 36., ag(x, y)) * (1 - cut_step(186., 206., ag(x, y)))
    S.solid(gear.cushion, 'cloak', fur, 'cloak', lambda u, v: pol(21. + 185. * u, 9.75 + 14.5 * v), raise_)
    S.solid(gear.shag, 'cloak', coat, 'cloak', gap=lambda x, y: np.interp(r_(x, y), [10, 22], [1.1, 1.4]), long=lambda x, y: np.interp(r_(x, y), [10, 22], [9.0, 9.0]) - 2.2 * (sq(x, y, 13.)), away=away, bare=lambda x, y: (r_(x, y) > 22.) | (r_(x, y) < 10.2) | (np.hypot(x - peg[0], y - peg[1]) < 1.7), base=raise_, wide=2.1, blades=5, rows=5, spread=1.7, seed=15, lift=.020, up=.048, stand=.045, reach=60., own_light=.45, wild=2.)
    S.solid(gear.toggle, 'cloak', peg, bone, lace, 'cloak', long=12.5, r=6.6, out=66.)
    S.solid(gear.tear, 'cloak', [pol(158, 58), pol(163, 66), pol(158, 73), pol(163, 82)], ochre, 'cloak', out=9.); S.solid(gear.tear, 'cloak', [pol(140, 70), pol(144, 79)], ochre, 'cloak', out=9., seed=18)
    S.part('neck'); S.solid(gear.necklace, lace, bone, 'neck', low=(-.6, up_(136.3)), side=7.4, back=up_(144.5), r=2.3); S.part('wrists')
    for q in 'LR': S.solid(gear.wristband, q, dark, ochre, 'wrists', low=1.0, high=7.6)
    S.part('shoes')
    for q in 'LR': S.solid(solids.sandal, q, lace, 'shoes', sole=sole, high=tuple(up_(q) for q in (13.8, 16.4, 19.2, 22.0)))
