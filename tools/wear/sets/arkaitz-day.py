"""Arkaitz's everyday clothes, on watch: the hired crossbowman, 35, a Basque (cast.json; the casting sheet handoff/2026-12-26/crew/arkaitz.md, part 5).

From the skin out: a coarse linen shirt; dark grey hose, the right knee patched on the outside because he kneels on it to shoot; a tan fustian doublet with a low stiff collar and whole sleeves, dark at the
armholes from sweat and iron; THE BRIGANDINE, canvas and small plates faced in black fustian gone grey, rivets in threes, three straps in front (plates.py); over it a broad belt with a flat quiver at the
right, a plain long knife at the left and a small pouch behind. Cowhide ankle boots laced with cord, a close felt cap pulled down to the brows. The plates make a box on a thin man: below it the hose show
how thin his legs are. Not here yet: the crossbow, the iron hook, the cloak, the helmet, and the three other states of his sheet (camp, night, boat)."""
from cut import Fabric
import blocks, solids, plates
WHO = 'arkaitz'
FINE = .9
CLOSED, JOIN, SKIN_TO = (.20, .95), .004, .012          # m: from the calf to the belt his hose are closed all round
JSON = {'sweat': .4}
SLEEVES = (.105, -.08)          # m: no skin inside the sleeves (pack.hidden)


def cut(S, B):
    lin = Fabric('coarse linen', 'linen', dye=(.360, .305, .210), wear=.6, weight=210, bend=1.4, trans=.15); hos = Fabric('dark grey twill', 'twill', dye=(.047, .036, .028), dye2=(.106, .084, .065), wear=.55, mend=.3, snug=1)
    dou = Fabric('tan fustian', 'fustian', dye=(.270, .133, .042), dye2=(.371, .223, .093), wear=.6, hem=1.2, mend=.3, snug=1); bla = Fabric('black fustian over plates', 'fustian', dye=(.048, .045, .042), dye2=(.122, .107, .089), wear=.7, weight=900, snug=1)
    lea = Fabric('belt leather', 'leatherworn', dye=(.062, .027, .013), dye2=(.125, .070, .040), wear=.65, snug=1); boot = Fabric('cowhide', 'leatherworn', dye=(.055, .025, .013), dye2=(.125, .072, .040), wear=.75, snug=1); sole = Fabric('sole', 'leather', dye=(.024, .015, .010), snug=1)
    iron = Fabric('iron', 'metal', dye=(.162, .150, .133), rough=.55, snug=1); horn = Fabric('horn', 'horn', dye=(.20, .15, .085), snug=1); fel = Fabric('felt cap', 'fulled', dye=(.030, .023, .019), dye2=(.084, .065, .048), wear=.6, weight=480)
    thong = Fabric('thong', 'cord', dye=(.075, .045, .022), snug=1); gre = Fabric('grey patch', 'twill', dye=(.105, .095, .080), wear=.6, snug=1); thr = Fabric('waxed thread', 'cord', dye=(.16, .115, .060), snug=1)
    w = B.waist_y; S.slow, S.fresh, S.under = 130, True, 1.1; S.under_by, S.under_rim = .003, .3; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends', 'kneel', 'climb', 'crouch')          # the reasons are in diego-day.py
    S.part('hose'); hs = blocks.hose(S, B, hos, layer=1, ease=1.8); S.belt(w - 2.8, 4.5, press=1100., layers=(1, 1))
    S.part('shirt'); f, b = blocks.yoke(S, B, lin, neck=1.4, front_neck=7.4, back_neck=1.8, slit=8.5, gape=1.2); blocks.collar(S, B, lin, f, b, 1, high=2.4, out=.8, name='shirt band')
    S.part('doublet'); f2, b2 = blocks.bodice(S, B, dou, layer=2, ease=5, long=14, flare=.8, waist=1., neck=1.9, front_neck=8.8, back_neck=2.3, slit=9, gape=1.2, name='doublet '); blocks.collar(S, B, dou, f2, b2, 2, high=3.2, out=2.0, name='doublet collar'); blocks.sleeves(S, B, dou, f2, b2, layer=2, ease=6.5, cuff=3., long=1.8, elbow=6., name='doublet sleeve')
    blocks.points(S, B, hs, f2, b2)          # laced to the doublet, as hose were: his hips are too narrow to hold them, and in the fine cloth they slid to the thighs
    S.belt(w - 3., 2.6, press=420., layers=(1, 2)); n = f2.neck_y; S.solid(solids.lacing, 'doublet front', 'doublet front', [(1.2, n - 2.2), (1.1, n - 5.4)], [(-1.2, n - 2.2), (-1.1, n - 5.4)], thong, 'doublet', r=1.4, loop=2.2, end=6.)
    S.part('brigandine'); plates.brigandine_on(S, B, bla, 'brigandine', lea, iron, lea)
    y = w - 1.; S.girt = (1, 2, 9); S.solid(solids.belt, y, lea, 'brigandine', width=4., thick=3., tail=14, tail_at=9, metal=iron)
    S.solid(solids.pouch, y, -62, lea, 'brigandine', width=10., high=24., deep=4., flap=.30); S.solid(solids.dagger, y, 58, lea, 'brigandine', grip=horn, metal=iron, long=26.); S.solid(solids.pouch, y, 158, lea, 'brigandine', width=10., high=9., deep=3.2, metal=iron)
    S.solid(solids.patch, 'leg R', (0., B.knee_y + 1.), (10., 12.), gre, 'hose', thr, turn=-4., seed=6)
    S.part('cap', off=True); S.solid(solids.cap, fel, 'cap', front=3.4, slope=.30, brim=2.6, high=1.6, flop=(.004, -.010), tilt=.03)
    S.part('boots')
    for q in 'LR': S.solid(solids.boot, q, boot, 'boots', top=14., sole=lea, ease=2.4, tie=thong)
