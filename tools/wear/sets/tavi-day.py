"""Tavi's clothes: "of a good house", never "in chains" (docs/research/CASTILIAN-DRESS.md, sections 5 to 8; docs/THE-SISTERS.md).
The same tailor's pattern as her sister's, and another garment: a madder-red gown, the clearest of the three reds in the household, laced in front with one cord over a linen shift; no apron. It was somebody
else's first and longer: the skirt has been cut off and sewn on again (a seam right round it, a hand and a half above the hem), and under the right arm, where it wore through, there is a patch of the same
wool that has not faded. In the hem on her left she has sewn a folded PAPER, by a small light and in a hurry: a stiff oblong in the soft cloth, and thread that does not match, in stitches no two alike."""
from cut import Fabric
import blocks, solids, numpy as np
WHO = 'tavi'
FINE, NEAR, FAR = 1.0, 14000, 4200
CLOSED = (.35, 1.23)      # m: gown and shift are closed all round from the breast to the shin: nothing of her is ever drawn in there
SLEEVES = (.125, 1.334)      # m: and so are the sleeves, and the shift under the arms
SOLIDFAR = .25      # shoes, girdle and lace keep a quarter of their triangles past five metres
JOIN = .004


def cut(S, B):
    lin = Fabric('cream linen', 'linen', dye=(.47, .42, .325), wear=.45, weight=190, bend=1.2, hem=.6, trans=.25)
    red = Fabric('madder red wool', 'fulled', dye=(.150, .021, .014), dye2=(.250, .072, .046), wear=.5, weight=400, bend=3.6, thick=1.3, hem=1.6, salt=.12, sheen=.12); new = Fabric('unfaded madder', 'fulled', dye=(.125, .018, .012), dye2=(.17, .04, .028), wear=.2, weight=400, bend=3.6, thick=1.3, hem=1.6, salt=.12, sheen=.10)
    lea = Fabric('shoe leather', 'leatherworn', dye=(.058, .031, .017), dye2=(.115, .068, .040), wear=.75); gir = Fabric('girdle leather', 'leatherworn', dye=(.060, .028, .014), dye2=(.125, .066, .035), wear=.65); sole = Fabric('sole', 'leather', dye=(.022, .014, .009)); iron = Fabric('iron', 'metal', dye=(.125, .12, .115), rough=.5)
    lace = Fabric('lace', 'cord', dye=(.105, .024, .017)); thread = Fabric('new thread', 'cord', dye=(.46, .41, .31))
    w = B.waist_y; y = w - .6; hem = 8.
    S.learn = w; S.slow = 130; S.wear = (); S.under = 1.8; S.under_by = .0042
    S.part('shift'); sf, sb, _, _ = blocks.shift(S, B, lin)
    S.part('gown'); f, b, g, ys = blocks.saya(S, B, red, hem=hem, wide=270., seam_down=hem + 27.); S.belt(y, 2.4, press=380., layers=(1, 3)); blocks.tuck_in(S, (sf, sb), (f, b))
    # the paper, folded to 9 by 5 cm, in the hem on her left: where the cloth hangs flat round it, between two folds
    x0, x1, v0, v1 = -22., -13., hem - .2, hem + 5.; g[0].line([(x0, v0 + .6), (x0, v1), (x1, v1), (x1, v0 + .6)], 'fold', width=2.5, height=.8)
    S.solid(solids.stitches, 'gown gore 1', [[(x0 - .4, v0 + 1.), (x0 - .3, v1 + .3), (x1 + .4, v1 + .5), (x1 + .5, v0 + .9)]], thread, 'gown', long=.62, gap=.5, uneven=.5, seed=5)
    S.solid(solids.patch, 'gown front', (-f.width(B.armpit_y - 7)[1] + 3.6, B.armpit_y - 7.5), (5.6, 7.4), new, 'gown', thread, turn=7.)
    S.solid(solids.lacing, 'gown front', 'gown front', [(1.0, v) for v in ys], [(-1.0, v) for v in ys], lace, 'gown', r=1.6, loop=2.4, end=7., spiral=True, afar='flat')
    S.solid(solids.eyelets, blocks.sleeve_points(f, b), lace, 'gown')
    S.part('girdle'); S.solid(solids.belt, y, gir, 'girdle', width=2.0, thick=2.4, tail=17, tail_at=9, metal=iron)
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, lea, 'shoes', top=12., sole=sole, ease=2.2, point=.6, around=22, tie=lea)

FOR = ['work', 'feast', 'sleep', 'cold']
JSON = {'skirt': 1}
