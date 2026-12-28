"""Battista's everyday clothes: Genoese pilot and trader, 42 (cast.json; the casting sheet handoff/2026-12-26/crew/battista.md, part 5).

From the skin out: a good linen shirt gone grey at the band; dark brown twill hose, the right knee sagging; a close black-brown fustian doublet with buttons to the waist; THE COAT, the best cloth in the
company, an open gown to a hand below the knee, wide in the shoulder, its broad collar and cuffs turned to show a lining of faded brick red. Dyed deep blue once: sun and salt have made its shoulders
grey-green, three white tide lines stand at the hem and it swings like a board. Over the doublet a belt with a brass buckle, purse at the left, keys at the right; a pale knitted cap set back so that the
square hairline shows; low black shoes with a strap. [S] salt on indigo, belt purses with metal rims; [G] the coat's cut: no picture of a Genoese merchant's dress of the 1490s was found."""
from cut import Fabric
import blocks, solids
WHO = 'battista'
FINE = .9
CLOSED, JOIN, SKIN_TO = (.20, .95), .004, .012          # m: from the calf to the belt his hose are closed all round
JSON = {'sweat': .35}
SLEEVES = (.105, -.10)          # m: no skin inside the sleeves (pack.hidden)


def cut(S, B):
    lin = Fabric('fine linen', 'linen', dye=(.40, .36, .285), wear=.6, weight=140, bend=1.1, trans=.3); hos = Fabric('dark brown twill', 'twill', dye=(.040, .030, .022), dye2=(.090, .068, .050), wear=.5, mend=.35, snug=1)
    dou = Fabric('black-brown fustian', 'fustian', dye=(.030, .026, .024), dye2=(.075, .068, .060), wear=.6, hem=1.2, snug=1); coa = Fabric('merchant coat', 'fulled', dye=(.035, .049, .067), dye2=(.087, .118, .132), wear=.75, weight=430, bend=8., thick=1.6, hem=1.6, mend=.3, salt=1., sheen=.12)
    red = Fabric('brick lining', 'fulled', dye=(.130, .051, .035), dye2=(.19, .09, .062), wear=.6, weight=430, bend=6., thick=1.6, hem=1.2); fel = Fabric('pale knitted cap', 'fulled', dye=(.192, .184, .163), dye2=(.280, .258, .219), wear=.6, weight=460)
    lea = Fabric('belt leather', 'leatherworn', dye=(.046, .021, .010), dye2=(.105, .058, .030), wear=.6, snug=1); shoe = Fabric('black leather', 'leatherworn', dye=(.016, .013, .011), dye2=(.060, .050, .042), wear=.7, snug=1); sole = Fabric('sole', 'leather', dye=(.024, .015, .010), snug=1)
    brass = Fabric('brass', 'metal', dye=(.36, .235, .085), rough=.42, snug=1); iron = Fabric('iron', 'metal', dye=(.105, .10, .095), rough=.55, snug=1); horn = Fabric('horn', 'horn', dye=(.20, .15, .085), snug=1); wax = Fabric('waxed thread', 'cord', dye=(.16, .115, .060))
    w = B.waist_y; S.robe, S.robed = w - 3., (3,); S.slow, S.fresh, S.under = 130, True, 1.6; S.ride, S.under_by, S.under_rim, S.deep = True, .0035, .3, (.13, 9.); S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends', 'kneel', 'climb', 'crouch')          # the reasons are in diego-day.py
    S.part('hose'); hs = blocks.hose(S, B, hos, layer=1, ease=2.6); S.belt(w - 2.8, 4.5, press=1100., layers=(1, 1))
    S.part('shirt'); f, b = blocks.yoke(S, B, lin, neck=1.4, front_neck=7.2, back_neck=1.8, slit=8.5, gape=1.6); blocks.collar(S, B, lin, f, b, 1, high=3.0, out=1.2, name='shirt band')
    S.part('doublet'); f2, b2 = blocks.bodice(S, B, dou, layer=2, ease=4.8, long=14, flare=.8, waist=1., neck=1.9, front_neck=9.2, back_neck=2.3, slit=7, gape=1.4, name='doublet '); blocks.collar(S, B, dou, f2, b2, 2, high=2.8, out=2.2, name='doublet collar'); blocks.sleeves(S, B, dou, f2, b2, layer=2, ease=5., cuff=3., long=2., elbow=5., name='doublet sleeve')
    blocks.points(S, B, hs, f2, b2)          # laced to the doublet, as hose were: without them they slid off his hips and left the belly bare
    y = w - 3.2; S.belt(y, 3.2, press=420., layers=(1, 2)); S.solid(solids.belt, y, lea, 'doublet', layers=(1, 2), width=3., thick=2.8, tail=13, tail_at=9, metal=brass)
    S.solid(solids.button, 'doublet front', [(.0, w + v) for v in (19.5, 15.6, 11.7, 7.8, 3.9, 0.)], horn, 'doublet', r=6.5, high=5.)
    S.girt = (1, 2); S.solid(solids.pouch, y, 46, lea, 'doublet', width=12., high=11., deep=3.2, metal=brass)
    # the coat: wide shoulders, straight down to a hand below the knee; the cuffs turned back over the lining
    # always worn: what may be taken off cannot hide the doublet under it, which then came through at the shoulders in every reach
    S.part('coat'); l, r, bk = blocks.coat(S, B, coa, layer=3, ease=22., hem=B.knee_y - 9., flare=6., open_at=8., open_belt=9., open_hem=10.5, neck=3.2, shoulder=2.8, armhole=7., gap=.2, back_long=.6); sl, sr = blocks.sleeves(S, B, coa, l, bk, layer=3, ease=17., cuff=14., long=-4., name='coat sleeve', right=r)
    S.solid(solids.stitches, 'coat sleeve L', [[(-3., -(B.arm * .58)), (1.5, -(B.arm * .70))]], wax, 'coat', long=.9, gap=.6, r=.8, uneven=.2, seed=3)
    S.part('ring'); S.solid(solids.earring, 'R', brass, 'ring')          # the gold ring in his right ear (cast.json); the buckle's metal: a twelfth cloth for so small a thing is not worth it
    S.part('cap', off=True); S.solid(solids.cap, fel, 'cap', front=7.2, slope=.40, brim=3.4, high=2.2, flop=(.012, -.018), tilt=.04)
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, shoe, 'shoes', top=8.5, sole=sole, ease=2.2, tie=shoe)
