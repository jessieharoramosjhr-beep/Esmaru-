"""What Halen Reed has on when he watches at night (Jessie's first sheet of him, 29 Dec 2026, docs/concepts/halen/night-watch.jpg: front, side, back, three quarters).

Bare-chested [J]. A cloak of dark goat's hide with its long hair on, over the left shoulder only, held by a bone peg on his breast, torn at the foot, with a piece of skin dyed with red ochre sewn on over the arm [J]; a strap from under
his right arm to that shoulder [J]; a skirt of thin worn skin in two rags, one over the other, and a darker piece wrapped over it aslant with a row of ochre diamonds along its edge [J]; a sash, a plaited cord belt with two ends, and
on it what he fishes with: net, coil of cord, bone net needle, a bag [J]; two wrist bands, a little bone fish on a cord, sandals laced up the shin [J].
Hide, plant cord, bone, ochre: what the finds have [S, docs/CLOTHING.md, docs/research/FIRST-ISLANDERS-FACES.md]. The diamonds are the picture's; nothing here is copied from a painted cave or a seal [G]. No metal, no wool, no linen."""
from cut import Fabric
import solids, gear, numpy as np
WHO = 'halen-reed'
FINE, LEARN, NEAR, FAR = 1.0, False, 9000, 2600
JSON = {'sweat': .3, 'salt': .35}
OPEN = .66  # m: a skirt is open below; so far up his legs are drawn under it (pack.py, hidden)
CLOSED, SKIN_TO = (.60, 1.035), .022
FOR = ['watch']          # nothing in the game asks for this yet: he wears it when a scene says so. Every day and in his sleep he has the tunic (halen-plain)


def rags(P, deep, step_, seed, tooth=.5):
    """an edge as it is after years: P = [(x, y), ...] in, the same line torn, in tongues about step_ cm wide and up to `deep` cm long"""
    g = np.random.default_rng(seed); P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(3, int(d[-1] / step_)); t = np.linspace(0, d[-1], 2 * n + 1)[1:-1]; t = t + g.normal(0, step_ * .13, len(t)); q = np.stack([np.interp(t, d, P[:, i]) for i in (0, 1)], 1)
    a = np.stack([np.interp(np.clip(t + 2, 0, d[-1]), d, P[:, i]) - np.interp(np.clip(t - 2, 0, d[-1]), d, P[:, i]) for i in (0, 1)], 1); a /= np.linalg.norm(a, axis=1, keepdims=True); nn = np.stack([a[:, 1], -a[:, 0]], 1); h = np.where(np.arange(len(t)) % 2 == 0, g.uniform(tooth, 1., len(t)), -g.uniform(.0, .55, len(t))) * deep; return [tuple(v) for v in q + nn * h[:, None]]


def cut(S, B):
    fur = Fabric("a goat's hide with its long hair", 'hide', dye=(.0058, .0034, .0024), dye2=(.0210, .0118, .0076), sheen=.14, wear=.4, hem=.2, weight=1100, bend=9.)
    red = Fabric('skin dyed with red ochre', 'leatherworn', dye=(.040, .0082, .0046), dye2=(.088, .025, .0135), wear=.55, rough=.86); ochre = Fabric('ochre cord', 'cord', dye=(.360, .128, .020), dye2=(.46, .22, .07), wear=.4)
    skirt = Fabric('thin worn skin', 'leatherworn', dye=(.047, .0225, .0112), dye2=(.094, .051, .028), wear=.6, rough=.90, weight=380, thick=1.3, bend=3.4, shear=130, hem=.2); dark = Fabric('dark worn skin', 'leatherworn', dye=(.0125, .0082, .0064), dye2=(.040, .026, .0185), wear=.5, rough=.90, weight=480, thick=1.6, bend=6., shear=170, hem=.3)
    rope = Fabric('cord of rush', 'cord', dye=(.150, .086, .037), dye2=(.250, .158, .080), wear=.5); bone = Fabric('bone', 'horn', dye=(.112, .070, .035), dye2=(.215, .148, .084), wear=.4, rough=.5); strap = Fabric('old leather', 'leatherworn', dye=(.032, .0150, .0092), dye2=(.082, .043, .027), wear=.55, rough=.66)
    bagskin = Fabric('goatskin bag', 'leatherworn', dye=(.054, .0275, .0160), dye2=(.112, .064, .039), wear=.5, rough=.74); lace = Fabric('dark leather', 'leatherworn', dye=(.052, .026, .013), dye2=(.130, .074, .040), wear=.6, rough=.62); sole = Fabric('sole', 'leather', dye=(.040, .021, .011), dye2=(.11, .065, .036), wear=.7)
    rolled = Fabric('sash of soft skin', 'leatherworn', dye=(.0160, .0098, .0070), dye2=(.044, .027, .019), wear=.5, rough=.92)
    w = B.waist_y; top = w - 4.; S.still, S.settle = True, (200, 2); S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends'); hy = B.hip_y
    # the skirt and the shorter rag over it: each a front and a back, a little fuller than he is, gathered by the belt
    def round_(name, cloth, layer, tw, hw, ew, hem, deep, step_, seed):
        out = []
        for nm, at, k in (('front', 0, 0), ('back', 180, 1)): out.append(S.piece(name + nm, cloth, [('hR', -ew, hem), *rags([(-ew, hem), (ew, hem)], deep, step_, seed + k, .15), ('hL', ew, hem), (hw + (ew - hw) * .5, (hem + hy) / 2), (hw, hy + 2), ('tL', tw, top), ('tR', -tw, top), (-hw, hy + 2), (-hw - (ew - hw) * .5, (hem + hy) / 2)], on='torso', at=at, layer=layer, raw=True))
        f, b = out; S.sew(f['hL-tL'], b['tR-hR'], hidden=True); S.sew(f['tR-hR'], b['hL-tL'], hidden=True); return f, b
    S.part('skirt'); tw, hw, ew = 21.6, 27.2, 36.5; s1, s2 = round_('skirt ', skirt, 1, tw, hw, ew, 50.5, 2.6, 4.6, 3)
    for p, q in ((s1, 1), (s2, 2)): p.gathers('tL-tR', 15, (14., 40.), 4.2, 13., (0, -1), q)
    S.belt(top - 4., 8., press=480., layers=(1, 1)); S.skirt = dict(top=top - 6, full=hy - 12, hips=.55, even=12)
    # over it, following it: a shorter rag on his left side, and the darker piece wrapped aslant
    e_ = lambda q: float(np.interp(q, [50.5, (50.5 + hy) / 2, hy + 2, top], [ew, (ew + hw) / 2, hw, tw])); side = lambda sg, a, b: [(sg * e_(q), q) for q in np.linspace(a, b, 5)[1:-1]]; rm = 66.5; low, up = 53.5, 87.
    S.solid(gear.sheet, 'rag', skirt, 'skirt', {'skirt front': [('a', -9., rm), *rags([(-9., rm), (e_(rm), rm)], 4.6, 5.2, 9, .15), ('b', e_(rm), rm), *side(1, rm, top), ('c', tw, top), ('d', -7., top)], 'skirt back': [('b', -e_(rm), rm), *rags([(-e_(rm), rm), (7., rm)], 4.6, 5.2, 10, .15), ('a', 7., rm), ('d', 5., top), ('c', -tw, top), *side(-1, top, rm)]}, off=3., folds=(9, 8., 24., 0.), flare=9., seams=('b-c', 'c-b'), seed=2)
    dg = [(-e_(low), low), (-16., low + 9.), (10., low + 21.), (e_(up), up)]; bk = [(-e_(up), up), (0., 72.), (e_(low), low)]
    S.part('wrap'); S.solid(gear.sheet, 'wrap', dark, 'wrap', {'skirt front': [('hR', *dg[0]), *rags(dg, .55, 3.2, 21), ('hL', *dg[-1]), *side(1, up, top), ('tL', tw, top), ('tR', -tw, top), *side(-1, top, low)], 'skirt back': [('hL', *bk[0]), *rags(bk, 1.6, 4.4, 23), ('hR', *bk[-1]), *side(1, low, top), ('tR', tw, top), ('tL', -tw, top), *side(-1, top, up)]}, off=5., even=34, folds=(9, 5., 30., .45), flare=5., seams=('hL-tL', 'tL-hL', 'tR-hR', 'hR-tR'), seed=3)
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
    S.part('strap'); S.solid(gear.chest_strap, (-16.5, 111.5), (13.5, 139.0), strap, ochre, 'strap', under=[2])
    S.part('gear'); S.solid(gear.sash, top - 9.5, top + .6, rolled, 'gear', turns=5, thick=14., layers=[1, 3])
    S.solid(solids.plait_belt, top - 10.6, rope, 'gear', width=2.3, rows=1, thick=9., at=24., layers=[1, 3], ends=((-3., 37., -.6), (5., 39., 1.0)), tail=1.6, pitch=.022)
    S.solid(gear.knot, top - 9.6, 24., rope, 'gear', layers=[1, 3], out=5.); S.solid(gear.net_on, top - 9.6, -122., -30., 36., rope, 'gear', r=1.8, layers=[1, 3]); S.solid(gear.coil, top - 8., -50., rope, 'gear', layers=[1, 3], out=5.); S.solid(gear.needle, top - 7.5, -31., bone, rope, 'gear', layers=[1, 3], out=17., long=14., tip=33.); S.solid(gear.bag, top - 9., 50., bagskin, rope, ochre, 'gear', layers=[1, 3], r=6.5, high=15., drop=6.)
    S.solid(gear.diamonds, 'wrap skirt front', [(-e_(low + 5) + .6, low + 5.4), (-15.6, low + 13.4), (9.6, low + 25.2), (e_(up + 4) - .6, up + 3.8)], ochre, rope, 'wrap', high=5.0, wide=6.8, r=2.3, between=2.2); S.solid(gear.fringe, 'wrap skirt front', 'hR-hL', .0, .40, rope, 'wrap')
    S.solid(solids.patch, 'skirt front', (17., 58.), (9., 9.), red, 'skirt', ochre, turn=4., n=11, seed=5, stitch=(.8, .85, .7), inset=.985, whip=True)
    mid = pol(80, 32.5); away = pol(95, 4.); sq = lambda x, y, m: np.maximum(np.abs((x - mid[0]) * np.cos(.75) + (y - mid[1]) * np.sin(.75)), np.abs((y - mid[1]) * np.cos(.75) - (x - mid[0]) * np.sin(.75))) < m
    S.solid(solids.patch, 'cloak', mid, (18.5, 18.5), red, 'cloak', ochre, turn=43., high=7., n=15, seed=7, stitch=(1.15, 1.15, 1.0), inset=.985, whip=True)
    r_ = lambda x, y: np.hypot(x, y); S.solid(gear.shag, 'cloak', fur, 'cloak', gap=lambda x, y: np.interp(r_(x, y), [22, 50, 110], [1.7, 2.1, 2.4]), long=lambda x, y: np.interp(r_(x, y), [18, 40, 110], [9.5, 8.5, 8.0]), away=away, bare=lambda x, y: sq(x, y, 8.6) | (r_(x, y) < 19.), over=lambda x, y: .008 * sq(x, y, 15.), wide=.72)
    peg = pol(36, 19.)
    # the mane: from the neck of the hide, longest and thickest, stands up off the shoulder and falls over the top of the red piece
    S.solid(gear.shag, 'cloak', fur, 'cloak', gap=lambda x, y: np.interp(r_(x, y), [9, 24], [1.15, 1.75]), long=lambda x, y: np.interp(r_(x, y), [9, 24], [10.5, 13.0]), away=away, bare=lambda x, y: (r_(x, y) > 23.5) | (r_(x, y) < 11.) | (np.hypot(x - peg[0], y - peg[1]) < 1.7), over=lambda x, y: .008 * sq(x, y, 13.), wide=.85, blades=5, spread=1.5, seed=15, lift=.019, reach=60.)
    S.solid(gear.toggle, 'cloak', peg, bone, rope, 'cloak', out=24.)
    S.part('neck'); S.solid(gear.necklace, lace, bone, 'neck', low=(-.6, 136.3), side=7.0, r=1.7); S.part('wrists')
    for q in 'LR': S.solid(gear.wristband, q, dark, ochre, 'wrists', low=1.0, high=7.6)
    S.part('shoes')
    for q in 'LR': S.solid(solids.sandal, q, lace, 'shoes', sole=sole, high=(13.8, 16.4, 19.2, 22.0))
