"""Gil's everyday clothes: "Thick neck, broken nose, short beard going grey at the chin, axe hands" (cast.json), a woodcutter from Castile, 1495.
Jessie, 25 Dec 2026: "work on his clothing. Make sure that the lighting, that the realism looks amazing on the clothing". The red stays: it is how one knows him.

From the skin out (docs/research/CASTILIAN-DRESS.md): a coarse linen shirt with a neckband; an old fustian doublet, dull brown, of which one sees the collar and the forearms;
over it a sayo of madder wool to above the knee, pulled on over the head, laced at the neck with a thong, its sleeves pushed up for work; hose of black-brown wool; cowhide boots to the
knee, one top turned down; a belt under the belly with a purse and a horn-handled knife. He works in it: elbow and shoulder are patched, the hem is frayed and stained.
Jessie, 25 Dec 2026: "Make Gil skinny from not eating but still stocky with a beer belly from over drinking". It was all made for him when he ate: the sleeves hang wide on thin arms and the
hose bag at the knee, and only the belly fills the front, with the belt gone down under it. B.waist_y is that place, the narrowest under the belly."""
from cut import Fabric, length as cutlen
import blocks, solids
WHO = 'gil'
FINE, LEARN = .85, False          # he is cut standing only: limbs this thin swing through the cloth when the net is taken through the poses, and it creeps down over his hips
JSON = {'sweat': .45}


def cut(S, B):
    lin = Fabric('coarse linen', 'linen', dye=(.235, .185, .120), wear=.6, weight=210, bend=1.8, hem=1., trans=.15); fus = Fabric('brown fustian', 'fustian', dye=(.070, .036, .017), dye2=(.130, .080, .044), wear=.75, hem=1.2, mend=.35)
    red = Fabric('madder wool', 'fulled', dye=(.128, .021, .013), dye2=(.215, .066, .044), wear=.75, weight=450, bend=3.6, hem=1.8, mend=.35); hos = Fabric('black-brown twill', 'twill', dye=(.022, .015, .011), dye2=(.075, .057, .044), wear=.55, mend=.3)
    fel = Fabric('fulled cap', 'fulled', dye=(.058, .027, .012), dye2=(.105, .060, .032), wear=.7, weight=520)
    lea = Fabric('cowhide', 'leatherworn', dye=(.044, .019, .008), dye2=(.092, .046, .022), wear=.7); bel = Fabric('belt leather', 'leatherworn', dye=(.030, .013, .006), dye2=(.080, .042, .021), wear=.7); sole = Fabric('sole', 'leather', dye=(.022, .014, .009)); iron = Fabric('iron', 'metal', dye=(.105, .10, .095), rough=.55); horn = Fabric('horn', 'horn', dye=(.20, .15, .085)); thong = Fabric('thong', 'cord', dye=(.075, .040, .018))
    w = B.waist_y; hem = 60.
    S.part('hose'); blocks.hose(S, B, hos, layer=1, ease=3.4, knee=33.)
    S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends')
    S.belt(w - 2.8, 4.5, press=1100., layers=(1, 1))              # laced to the doublet with points, as hose were: without them they slide off hips this thin
    # the shirt is seen at the neck and at the wrists only: a yoke without sleeves, and a band of linen caught in the doublet's cuff
    S.part('shirt'); f, b = blocks.bodice(S, B, lin, layer=1, ease=3, long=2, flare=0, waist=2, shoulder=-4., armhole=7., neck=1.5, front_neck=8.0, back_neck=2.0, slit=9, gape=.9, name='shirt '); blocks.collar(S, B, lin, f, b, 1, high=3.9, out=.8, name='shirt band')
    S.part('doublet'); f, b = blocks.bodice(S, B, fus, layer=2, ease=6, long=2, flare=0, waist=2, neck=1.7, front_neck=8.6, back_neck=2.2, slit=10, gape=1.2, name='doublet '); blocks.collar(S, B, fus, f, b, 2, high=3.2, out=2.6, name='doublet collar'); l, r = blocks.sleeves(S, B, fus, f, b, layer=2, ease=11, cuff=5.4, long=2.2, elbow=8, name='doublet sleeve')
    L = -(B.arm + 2.2); cw = B.wrist / 2 + 2.7
    for q, s in (('L', l), ('R', r)): c = S.piece('shirt cuff ' + q, lin, [('a', -cw - .5, L - 2.3), ('b', cw + .5, L - 2.3), ('c', cw, L), ('d', -cw, L)], on='arm' + q, layer=2, raw=True); S.sew(c['b-c'], c['d-a']); S.sew(c['c-d'], s['cf-cb'], 'plain')
    # the sayo: a body to the belt, and a skirt of four gores (nesgas) sewn to it where the belt will hide the seam; the body is cut wide and is drawn in by the belt alone
    top = w - 1.5; S.part('sayo'); f, b = blocks.bodice(S, B, red, layer=3, ease=13, long=1.5, flare=0., waist=0., neck=2.6, front_neck=10.2, back_neck=3.2, armhole=4.0, slit=13, gape=1.4, name=''); blocks.sleeves(S, B, red, f, b, layer=3, ease=15, cuff=13, long=-11, name='sleeve')
    tw = 2 * sum(cutlen(p.edges[k]) for p, k in ((f, 'h-hL'), (b, 'h-hL'))); g = blocks.skirt(S, B, red, top, hem, 172, panels=4, layer=3, full=1.0, waist=tw, seam_at=45, name='gore'); blocks.waist_seam(S, f, b, g)
    y = w - 3.; S.belt(y, 3.6, press=420, tilt=0.); n = f.neck_y
    S.solid(solids.belt, y, bel, 'sayo', width=3.4, thick=3.0, tail=15, tail_at=9, metal=iron)
    S.solid(solids.lacing, 'front', 'front', [(1.5, n - 2.2), (1.3, n - 5.4), (1.2, n - 8.6), (1.1, n - 11.6)], [(-1.5, n - 2.2), (-1.3, n - 5.4), (-1.2, n - 8.6), (-1.1, n - 11.6)], thong, 'sayo', r=1.5, loop=2.4, end=7.)
    S.solid(solids.pouch, y, -68, lea, 'sayo', width=11.5, high=12.5, deep=4.2)
    S.solid(solids.dagger, y, 74, lea, 'sayo', grip=horn, metal=iron, long=21., tilt=10.)
    S.part('cap', off=True); S.solid(solids.cap, fel, 'cap')
    S.part('boots')
    for q in 'LR': S.solid(solids.boot, q, lea, 'boots', top=44 if q == 'R' else 41, sole=sole, ease=4.5, loose=5., point=1.0, cuff=0 if q == 'R' else 4.5, tie=None)
