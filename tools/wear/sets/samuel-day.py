"""Samuel's everyday clothes: physician and translator, 46, a Jew who left Castile in 1492 (cast.json; the casting sheet handoff/2026-12-26/crew/samuel.md, part 5).

From the skin out: a linen shirt, the whitest in camp because it is washed; black-brown hose, bagged at the knee from kneeling by beds; an old fustian doublet, rust gone brown, its cuffs shiny with
ink; the gown, fulled wool once black and now brown-black, open in front, tied at the throat with one cord, wide straight sleeves, its hem at mid-calf with a white salt line. It touches him at nape
and shoulders only and falls straight. On his belt, under the gown: pen case and ink-horn at the right, the scrip with bandages at the left. A square of linen round his neck, a soft round cap, tall
soft boots. [S] long gowns of physicians and lettered men (docs/research/CASTILIAN-DRESS.md); [G] the rest. No badge, nothing that marks him: his clothes should let him pass, and that is their purpose."""
from cut import Fabric
import blocks, solids
WHO = 'samuel'
FINE = .9
CLOSED, JOIN, SKIN_TO = (.20, .95), .004, .012          # m: from the calf to the belt his hose are closed all round
JSON = {'sweat': .3}
SLEEVES = (.105, -.10)          # m: no skin inside the sleeves (pack.hidden)


def cut(S, B):
    lin = Fabric('washed linen', 'linen', dye=(.480, .440, .355), wear=.45, weight=140, bend=1.1, trans=.25); hos = Fabric('estamena', 'twill', dye=(.026, .021, .017), dye2=(.070, .056, .046), wear=.55, mend=.3, snug=1)
    dou = Fabric('rust fustian', 'fustian', dye=(.120, .052, .030), dye2=(.255, .112, .058), wear=.7, hem=1.2, mend=.3, snug=1); gow = Fabric('brown-black gown', 'fulled', dye=(.025, .018, .015), dye2=(.058, .040, .030), wear=.75, weight=460, bend=4.2, thick=1.5, hem=2., mend=.25, salt=.8)
    fel = Fabric('fulled cap', 'fulled', dye=(.017, .014, .012), dye2=(.050, .034, .024), wear=.6, weight=480); lea = Fabric('belt leather', 'leatherworn', dye=(.040, .019, .009), dye2=(.090, .050, .026), wear=.65, snug=1); boot = Fabric('borcegui', 'leatherworn', dye=(.050, .024, .011), dye2=(.110, .062, .033), wear=.7, snug=1)
    sole = Fabric('sole', 'leather', dye=(.024, .015, .010), snug=1); horn = Fabric('horn', 'horn', dye=(.20, .15, .085), snug=1); iron = Fabric('iron', 'metal', dye=(.105, .10, .095), rough=.55, snug=1); cord = Fabric('black cord', 'cord', dye=(.020, .015, .012)); thong = Fabric('thong', 'cord', dye=(.075, .045, .022), snug=1); brown = Fabric('brown patch', 'twill', dye=(.060, .036, .022), wear=.6, snug=1); thr = Fabric('fine thread', 'cord', dye=(.050, .035, .025), snug=1)
    w = B.waist_y; S.robe, S.robed = w - 3., (3,); S.slow, S.fresh, S.under = 130, True, 1.6; S.ride, S.under_by, S.under_rim, S.deep = True, .0035, .3, (.13, 9.); S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends', 'kneel', 'climb', 'crouch')          # the reasons are in diego-day.py
    S.part('hose'); hs = blocks.hose(S, B, hos, layer=1, ease=3.4); S.belt(w - 2.8, 4.5, press=1100., layers=(1, 1))
    S.part('shirt'); f, b = blocks.yoke(S, B, lin, neck=1.4, front_neck=7.4, back_neck=1.8, slit=8.5, gape=1.2); blocks.collar(S, B, lin, f, b, 1, high=2.6, out=.6, name='shirt band')
    S.part('doublet'); f2, b2 = blocks.bodice(S, B, dou, layer=2, ease=7, long=14, flare=1., waist=1., neck=1.9, front_neck=8.8, back_neck=2.3, slit=11, gape=1.2, name='doublet '); blocks.collar(S, B, dou, f2, b2, 2, high=3.0, out=3.0, name='doublet collar'); blocks.sleeves(S, B, dou, f2, b2, layer=2, ease=6.5, cuff=3.4, long=1.8, elbow=6.5, name='doublet sleeve')
    blocks.points(S, B, hs, f2, b2)          # laced to the doublet, as hose were: without them they slid off his hips and left the belly bare
    y = w - 3.; S.belt(y, 2.6, press=420., layers=(1, 2)); S.solid(solids.belt, y, lea, 'doublet', layers=(1, 2), width=2.2, thick=2.6, tail=12, tail_at=8, metal=iron); n = f2.neck_y
    S.solid(solids.lacing, 'doublet front', 'doublet front', [(1.2, n - 2.2), (1.1, n - 5.4), (1.0, n - 8.6)], [(-1.2, n - 2.2), (-1.1, n - 5.4), (-1.0, n - 8.6)], thong, 'doublet', r=1.4, loop=2.2, end=6.)
    S.girt = (1, 2); S.solid(solids.pouch, y, 50, lea, 'doublet', width=15., high=12., deep=3.6, whole=True); S.solid(solids.pouch, y, -46, lea, 'doublet', width=4.2, high=15., deep=2.6, flap=.28)
    # the gown: from the shoulders straight down to mid-calf, open in front
    # always worn: what may be taken off cannot hide the doublet under it, which then came through at the shoulders in every reach
    S.part('gown'); l, r, bk = blocks.coat(S, B, gow, layer=3, ease=26., hem=30., flare=11., open_at=5.5, open_belt=6.5, open_hem=8., neck=2.4, shoulder=2.4, armhole=7., gap=.2, back_long=.6); blocks.sleeves(S, B, gow, l, bk, layer=3, ease=22., cuff=19., long=-1., name='gown sleeve', right=r)
    # it holds by itself on broader shoulders than his: one cord at the throat, and two stitches to the doublet at the nape and on each shoulder, as his sheet says it is worn
    k = B.neck / 6.283 + 2.4; F, K = w + B.front_len + 1.3, w + B.back_len + .6; S.lace(l, f2, [((k + v, F - 2.2 - v * .5), (k + v, F - 2.2 - v * .5)) for v in (1.2, 4.6)], .5); S.lace(r, f2, [((-k - v, F - 2.2 - v * .5), (-k - v, F - 2.2 - v * .5)) for v in (1.2, 4.6)], .5); S.lace(bk, b2, [((x, K - 4.6), (x, K - 4.6)) for x in (-9., -4., 4., 9.)], .5)
    S.solid(solids.patch, 'leg L', (0., B.knee_y + 2.), (9., 10.), brown, 'hose', thr, turn=3., seed=4)
    S.part('cap', off=True); S.solid(solids.bonnet, fel, 'cap', over=(1.6, 2.6), sag=(.4, 1.4), high=3.4)
    S.part('boots')
    for q in 'LR': S.solid(solids.boot, q, boot, 'boots', top=33., sole=sole, ease=3.2, loose=5., point=.6)
