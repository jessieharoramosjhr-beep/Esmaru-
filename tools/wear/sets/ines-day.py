"""Inés's everyday clothes: baker and builder of households, 31, a widow from Jerez (cast.json; the casting sheet handoff/2026-12-26/crew/ines.md, part 5).

From the skin out: a linen shift, its sleeves rolled above the elbow; an undyed wool underskirt to the ankle bone; a wine-brown gown without sleeves, laced in front with one cord, its skirt a hand
shorter than the skirt beneath. [G] It was her madder-red wedding gown; when he died she had it dyed dark with walnut, and the red has been coming back at seams and hem ever since. A tow-linen apron
with a burn hole; a narrow girdle holed one place tighter; a small knife and a linen purse at her left, because the right hand has to pass; a kerchief over brow and ears, tied at the nape; low shoes.
[S] gowns laced in front over the shift, head cloths of married women (docs/research/CASTILIAN-DRESS.md); [G] the dyeing over."""
from cut import Fabric
import blocks, solids
import numpy as np
WHO = 'ines'
FINE = .85
JSON = {'sweat': .4}
SLEEVES = (.125, .10)          # m: no skin inside the sleeves (pack.hidden)
STANCE = 1.5
CLOSED = (.24, .95)          # m: two skirts closed all round


def cut(S, B):
    lin = Fabric('shift linen', 'linen', dye=(.385, .325, .235), wear=.6, weight=190, bend=1.5, hem=1., trans=.15); tow = Fabric('tow linen', 'linen', dye=(.300, .230, .135), dye2=(.38, .32, .22), wear=.75, weight=230, bend=2.2, hem=1.2, mend=.35)
    wool = Fabric('undyed wool', 'twill', dye=(.270, .190, .105), dye2=(.34, .26, .165), wear=.6, weight=380, bend=3.2, hem=2.); gown = Fabric('walnut over madder', 'fulled', dye=(.080, .024, .023), dye2=(.185, .050, .036), wear=.75, weight=420, bend=3.6, hem=1.8, mend=.35)
    lea = Fabric('girdle leather', 'leatherworn', dye=(.052, .024, .012), dye2=(.105, .058, .032), wear=.7); shoe = Fabric('shoe leather', 'leatherworn', dye=(.060, .030, .016), dye2=(.155, .090, .048), wear=.75); sole = Fabric('sole', 'leather', dye=(.024, .015, .010)); iron = Fabric('iron', 'metal', dye=(.105, .10, .095), rough=.55); horn = Fabric('horn', 'horn', dye=(.20, .15, .085))
    cord = Fabric('cord', 'cord', dye=(.20, .165, .105)); dark = Fabric('dark thread', 'cord', dye=(.035, .016, .013))
    apr = Fabric('apron linen', 'linen', dye=(.300, .230, .135), dye2=(.38, .32, .22), wear=.75, weight=230, bend=2.2, hem=1.2, mend=.35); apr.over = 1          # over: its band lies on the gown's gathers, which came through it all round the back
    w = B.waist_y; S.learn, S.robe, S.slow, S.wear, S.still, S.under = w - 12., w - 3., 110, (), True, 1.2; S.under_by, S.under_rim, S.deep = .003, .3, (.16, 5.)
    # the shift: seen at the neck and on the upper arms only
    S.part('shift'); f1, b1 = blocks.bodice(S, B, lin, layer=1, ease=4., long=0., flare=0., waist=B.chest - B.waist - 4., up=1.2, neck=3.0, front_neck=10.2, back_neck=4.0, shoulder=0., armhole=3.5, name='shift '); blocks.sleeves(S, B, lin, f1, b1, layer=1, ease=9., cuff=B.elbow - B.wrist + 5., long=-(B.arm * .42), name='shift sleeve')
    # the gown, laced over the shift
    S.part('gown'); f, b, g, ys = blocks.saya(S, B, gown, hem=19., wide=235., layer=2, ease=2.5, waist=4., neck=3.6, front_neck=11.6, back_neck=5., shoulder=.4, folds=9); blocks.tuck_in(S, (f1, b1), (f, b))
    S.solid(solids.lacing, 'gown front', 'gown front', [(-.9, y) for y in ys], [(.9, y) for y in ys], cord, 'gown', r=1.4, loop=2.6, end=8., spiral=True)
    S.part('underskirt'); S.solid(solids.underhem, [q.name for q in g], wool, 'underskirt', drop=8.5)          # the underskirt a hand longer than the gown
    S.part('apron')          # never off: the gown under it would be drawn whole and come through it at every step
    a, band = blocks.apron(S, B, apr, w - 2.4, g, to=(f, b), layer=3, wide=60., long=w - 34., front=40.)
    y = w - .6; S.belt(y, 2.4, press=420., layers=(1, 3)); S.solid(solids.belt, y, lea, 'gown', width=2.6, thick=2.3, tail=17, tail_at=11, metal=iron)
    S.solid(solids.dagger, y, 70, lea, 'gown', grip=horn, metal=iron, long=11., tilt=8., pommel=False); S.solid(solids.pouch, y, 48, apr, 'gown', width=9., high=10.5, deep=3.2)
    S.solid(solids.patch, 'gown front', (7.5, w + 13.), (6.5, 6.5), gown, 'gown', dark, turn=3., seed=4); S.solid(solids.stitches, 'gown back', [[(-9., w + 2.4), (0., w + 2.2), (9., w + 2.5)]], dark, 'gown', long=.5, gap=.45, uneven=.2, seed=5)
    S.solid(solids.patch, 'apron', (-13., w - 34.), (7., 5.5), lin, 'apron', cord, turn=-5., seed=8)
    S.part('kerchief', off=True); S.solid(solids.kerchief, apr, 'kerchief')
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, shoe, 'shoes', top=10.5, sole=lea, tie=lea, ease=2.4, loose=1.)
