"""What a man of the settlers has on, 1495: for anybody made in the creator (055zzz7f), so it is cut on the middle of all made bodies (one-m, tools/creator/README.md) and carried over to each of them in the game.

From the skin out (docs/research/CASTILIAN-DRESS.md): a linen shirt with a neckband [S]; a fustian doublet, close, the hose laced to it at the waist [S]; hose of twilled wool [S]; over it a sayo of fulled wool to
above the knee, pulled on over the head and belted [S]; ankle-high shoes [S]. The doublet is not in the cut: under a sayo nobody sees it, and cloth nobody sees only comes through in a lifted arm [G]. The dyes in here are the undyed browns; who wears it brings his own (WEAR16.dyes) [G]."""
from cut import Fabric, length as cutlen
import blocks, solids
WHO = 'one-m'
FINE, LEARN = .85, False
JSON = {'sweat': .35}
LAYERS = [('shirt', 'sayo', 'shirt', 1.2)]      # tools/wear/layers.py


def cut(S, B):
    lin = Fabric('coarse linen', 'linen', dye=(.235, .185, .120), wear=.6, weight=210, bend=1.8, hem=1., trans=.15); fus = Fabric('brown fustian', 'fustian', dye=(.070, .036, .017), dye2=(.130, .080, .044), wear=.75, hem=1.2, mend=.35)
    red = Fabric('fulled wool', 'fulled', dye=(.098, .058, .030), dye2=(.170, .112, .066), wear=.6, weight=450, bend=3.6, hem=1.8, mend=.35); hos = Fabric('black-brown twill', 'twill', dye=(.022, .015, .011), dye2=(.075, .057, .044), wear=.55, mend=.3)
    lea = Fabric('cowhide', 'leatherworn', dye=(.044, .019, .008), dye2=(.092, .046, .022), wear=.7); bel = Fabric('belt leather', 'leatherworn', dye=(.030, .013, .006), dye2=(.080, .042, .021), wear=.7); sole = Fabric('sole', 'leather', dye=(.022, .014, .009)); iron = Fabric('iron', 'metal', dye=(.105, .10, .095), rough=.55); thong = Fabric('thong', 'cord', dye=(.075, .040, .018))
    w = B.waist_y; hem = 60.
    S.part('hose'); blocks.hose(S, B, hos, layer=1, ease=2.0)
    S.still = True; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends')
    S.belt(w - 2.8, 4.5, press=1100., layers=(1, 1))              # laced to the doublet with points, as hose were
    # the shirt is seen at the neck and at the wrists only: a yoke without sleeves, and a band of linen caught in the sleeve's cuff
    S.part('shirt'); f, b = blocks.bodice(S, B, lin, layer=1, ease=3, yoke=5., shoulder=-4., armhole=7., neck=1.5, front_neck=8.0, back_neck=2.0, slit=9, gape=.9, name='shirt '); blocks.collar(S, B, lin, f, b, 1, high=3.9, out=.8, name='shirt band')
    # the sayo: a body to the belt, and a skirt of four gores (nesgas) sewn to it where the belt will hide the seam; the body is cut wide and is drawn in by the belt alone
    top = w - 1.5; S.part('sayo'); f, b = blocks.bodice(S, B, red, layer=3, ease=13, long=1.5, flare=0., waist=0., neck=2.6, front_neck=10.2, back_neck=3.2, armhole=4.0, slit=13, gape=1.4, name=''); l, r = blocks.sleeves(S, B, red, f, b, layer=3, ease=13, cuff=7.4, long=11.5, name='sleeve')
    L = -(B.arm + 11.5); cw = B.wrist / 2 + 3.7
    for q, s in (('L', l), ('R', r)): c = S.piece('shirt cuff ' + q, lin, [('a', -cw - .5, L - 2.3), ('b', cw + .5, L - 2.3), ('c', cw, L), ('d', -cw, L)], on='arm' + q, layer=3, raw=True); S.sew(c['b-c'], c['d-a']); S.sew(c['c-d'], s['cf-cb'], 'plain')
    tw = 2 * sum(cutlen(p.edges[k]) for p, k in ((f, 'h-hL'), (b, 'h-hL'))); g = blocks.skirt(S, B, red, top, hem, 196, panels=4, layer=3, full=1.0, waist=tw, seam_at=45, name='gore'); blocks.waist_seam(S, f, b, g)
    y = w - 3.; S.belt(y, 3.6, press=420, tilt=0.); n = f.neck_y
    S.solid(solids.belt, y, bel, 'sayo', width=3.4, thick=3.0, tail=15, tail_at=9, metal=iron)
    S.solid(solids.lacing, 'front', 'front', [(1.5, n - 2.2), (1.3, n - 5.4), (1.2, n - 8.6), (1.1, n - 11.6)], [(-1.5, n - 2.2), (-1.3, n - 5.4), (-1.2, n - 8.6), (-1.1, n - 11.6)], thong, 'sayo', r=1.5, loop=2.4, end=7.)
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, lea, 'shoes', top=15.5, sole=sole, tie=lea)
