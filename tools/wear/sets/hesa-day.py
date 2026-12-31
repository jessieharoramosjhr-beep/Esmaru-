"""Hesa's clothes: "of a good house", never "in chains" (docs/research/CASTILIAN-DRESS.md, sections 5 to 8; docs/THE-SISTERS.md).
The gown of a woman who runs a kitchen: woad blue wool, laced in front with one cord over a linen shift with full sleeves, a coarse apron tied on under a narrow leather girdle with an iron buckle, ankle shoes.
It was cut for her and has been made over as she grew: let out at both sides (a strip of the blue that was inside the seam and never faded) and let down at the hem (the old crease still shows a hand above
the new edge). Washed often, worn pale at the folds, dirty where it meets the ground. The apron is a part of its own and comes off."""
from cut import Fabric
import blocks, solids
WHO = 'hesa'
FINE, NEAR, FAR = 1.0, 14000, 4200
CLOSED = (.37, 1.28)      # m: gown and shift are closed all round from the breast to the shin: nothing of her is ever drawn in there
SLEEVES = (.125, 1.387)      # m: and so are the sleeves, and the shift under the arms
SOLIDFAR = .25      # shoes, girdle and lace keep a quarter of their triangles past five metres
JOIN = .004


def cut(S, B):
    lin = Fabric('cream linen', 'linen', dye=(.47, .42, .325), wear=.4, weight=190, bend=1.2, hem=.6, trans=.3); tow = Fabric('tow linen', 'linen', dye=(.33, .265, .175), dye2=(.26, .20, .125), wear=.6, weight=230, bend=1.9, hem=1.8, salt=.12, trans=.15, weave=.12, mend=.05)
    blu = Fabric('woad blue wool', 'fulled', dye=(.036, .060, .108), dye2=(.090, .120, .168), wear=.65, weight=400, bend=3.6, thick=1.3, hem=1.6, salt=.12, sheen=.12); new = Fabric('unfaded blue', 'fulled', dye=(.020, .036, .074), dye2=(.05, .07, .11), wear=.25, weight=400, bend=3.6, thick=1.3, hem=1.6, salt=.12, sheen=.10)
    lea = Fabric('shoe leather', 'leatherworn', dye=(.050, .026, .014), dye2=(.105, .062, .036), wear=.7); gir = Fabric('girdle leather', 'leatherworn', dye=(.045, .020, .010), dye2=(.105, .055, .028), wear=.6); sole = Fabric('sole', 'leather', dye=(.022, .014, .009)); iron = Fabric('iron', 'metal', dye=(.125, .12, .115), rough=.5); lace = Fabric('lace', 'cord', dye=(.20, .165, .11))
    w = B.waist_y; y = w - .6
    S.learn = w; S.slow = 130; S.wear = (); S.under = 1.8; S.under_by = .0042
    S.part('shift'); sf, sb, _, _ = blocks.shift(S, B, lin)
    S.part('gown'); f, b, g, ys = blocks.saya(S, B, blu, hem=8., wide=288., letout=(new, 2.8), armhole=5.2, back_full=1.75); S.belt(y, 2.4, press=380., layers=(1, 3)); blocks.tuck_in(S, (sf, sb), (f, b))
    for q in g: q.line([(q.width(12.2)[0], 12.2), (0, 11.0), (q.width(12.2)[1], 12.2)], 'fold', smooth=True, width=3, height=.8)      # let down once: the old crease of the hem
    S.solid(solids.lacing, 'gown front', 'gown front', [(1.0, v) for v in ys], [(-1.0, v) for v in ys], lace, 'gown', r=1.6, loop=2.4, end=7., spiral=True, afar='flat')
    S.solid(solids.eyelets, blocks.sleeve_points(f, b), lace, 'gown')
    S.part('girdle'); S.solid(solids.belt, y, gir, 'girdle', width=2.0, thick=2.4, tail=20, tail_at=9, metal=iron)
    S.part('apron', off=True); blocks.apron(S, B, tow, y + .3, g, to=(f, b))
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, lea, 'shoes', top=13., sole=sole, ease=2.2, point=.6, around=22, tie=lace)

FOR = ['work', 'feast', 'sleep', 'cold']
JSON = {'skirt': 1}
