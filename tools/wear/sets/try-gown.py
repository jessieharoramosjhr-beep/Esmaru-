"""For trying the tools, nobody wears it: a gown of gores over a linen shift with gathered sleeves, a girdle, an apron, ankle boots."""
import os
from cut import Fabric
import blocks, solids
WHO = os.environ.get('WEAR_WHO', 'hesa')


def cut(S, B):
    blue, lin, raw, lea, sole = Fabric('blue wool', 'fulled', dye=(.030, .045, .095), wear=.5, weight=360, bend=3.2), Fabric('white linen', 'linen', dye=(.52, .49, .42), wear=.3), Fabric('undyed linen', 'linen', dye=(.36, .30, .21), wear=.5, weight=210, bend=2.), Fabric('brown leather', 'leather', dye=(.06, .03, .016)), Fabric('sole', 'leather', dye=(.02, .012, .008)); w = B.waist_y
    S.part('shift'); f, b = blocks.bodice(S, B, lin, layer=1, ease=9, long=14, flare=6, waist=14, neck=1.6, front_neck=9, name='shift '); blocks.sleeves(S, B, lin, f, b, layer=1, ease=12, cuff=7, long=3, name='shift sleeve')
    S.part('gown'); f, b = blocks.bodice(S, B, blue, layer=2, ease=7, long=0, flare=0, neck=3.4, front_neck=12, back_neck=5, shoulder=-1.5, waist=B.chest - B.waist - 2, name='gown '); tw = 2 * (abs(f.width(w + .1)[1] - f.width(w + .1)[0]))
    g = blocks.skirt(S, B, blue, w, 9., 250, panels=4, layer=2, full=1.0, waist=tw, seam_at=45, name='gore')
    blocks.waist_seam(S, f, b, g); S.belt(w, 2.2, press=300)
    y = w - .5; S.solid(solids.belt, y, lea, 'gown', width=2.2, thick=2., tail=26, tail_at=6, metal=Fabric('brass', 'metal', dye=(.42, .27, .09)))
    f.line([(0, w + 1), (0, w + 24)], 'seam'); S.solid(solids.lacing, 'gown front', 'gown front', [(-1.1, w + d) for d in (22, 18, 14, 10, 6)], [(1.1, w + d) for d in (22, 18, 14, 10, 6)], Fabric('lace', 'cord', dye=(.2, .17, .11)), 'gown')
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, lea, 'shoes', top=16.5, sole=sole, tie=lea)
