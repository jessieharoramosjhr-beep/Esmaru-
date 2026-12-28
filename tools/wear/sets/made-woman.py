"""What a woman of the settlers has on, 1495: for anybody made in the creator (055zzz7f), so it is cut on the middle of all made bodies (one-f, tools/creator/README.md) and carried over to each of them in the game.

From the skin out (docs/research/CASTILIAN-DRESS.md §5): a linen shift with long sleeves, seen at the neck and at the wrists [S]; over it a saya of fulled wool, close at the breast and laced in front, long, stopping above
the ankle as country women's did [S]; an apron of undyed linen, which comes off [S]; low shoes [S]. The dyes in here are the undyed browns; who wears it brings her own (WEAR16.dyes) [G]."""
from cut import Fabric, length as cutlen
import blocks, solids
WHO = 'one-f'
FINE, LEARN = .85, False
JSON = {'sweat': .3}
LAYERS = [('shift', 'saya', 'shift', 1.2), ('saya', 'apron', 'apron', 2.)]      # tools/wear/layers.py: inner, outer, which one gives way, millimetres between


def cut(S, B):
    lin = Fabric('linen', 'linen', dye=(.37, .32, .235), wear=.45, weight=190, bend=1.8, hem=1., trans=.2); wool = Fabric('fulled wool', 'fulled', dye=(.098, .058, .030), dye2=(.170, .112, .066), wear=.55, weight=400, bend=3.4, hem=1.8, mend=.2)
    raw = Fabric('undyed linen', 'linen', dye=(.29, .235, .155), wear=.7, weight=230, bend=2.2, hem=1.2, mend=.3); lea = Fabric('brown leather', 'leatherworn', dye=(.050, .024, .012), dye2=(.095, .050, .026), wear=.6); sole = Fabric('sole', 'leather', dye=(.022, .014, .009)); lace = Fabric('lace', 'cord', dye=(.16, .12, .07))
    w = B.waist_y; S.still = True; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends')
    # the shift is seen at the neck and at the wrists: a yoke, and a band of linen caught in the sleeve's cuff. A second pair of sleeves under the first only pushed both up the arm
    S.part('shift'); f, b = blocks.bodice(S, B, lin, layer=1, ease=4, yoke=1.5, shoulder=-3., armhole=4., neck=1.6, front_neck=8.6, back_neck=2.4, slit=7, gape=.8, name='shift ')
    S.part('saya'); top = w - 1.5; f, b = blocks.bodice(S, B, wool, layer=2, ease=9, long=1.5, flare=0, neck=2.2, front_neck=10.4, back_neck=3.6, shoulder=1.0, waist=24., name='saya '); l, r = blocks.sleeves(S, B, wool, f, b, layer=2, ease=14, cuff=8, long=11.5, name='saya sleeve')
    L = -(B.arm + 11.5); cw = B.wrist / 2 + 4.
    for q, s in (('L', l), ('R', r)): c = S.piece('shift cuff ' + q, lin, [('a', -cw - .5, L - 2.6), ('b', cw + .5, L - 2.6), ('c', cw, L), ('d', -cw, L)], on='arm' + q, layer=2, raw=True); S.sew(c['b-c'], c['d-a']); S.sew(c['c-d'], s['cf-cb'], 'plain')
    tw = 2 * sum(cutlen(p.edges[k]) for p, k in ((f, 'h-hL'), (b, 'h-hL'))); g = blocks.skirt(S, B, wool, top, B.ankle_y + 3., 250, panels=4, layer=2, full=1.0, waist=tw, seam_at=45, name='gore'); blocks.waist_seam(S, f, b, g); S.belt(w - 1.5, 3., press=420)
    f.line([(0, w + 1), (0, w + 22)], 'seam'); S.solid(solids.lacing, 'saya front', 'saya front', [(-1.1, w + d) for d in (21, 17.4, 13.8, 10.2, 6.6)], [(1.1, w + d) for d in (21, 17.4, 13.8, 10.2, 6.6)], lace, 'saya')
    # the apron hangs from a band that goes round the waist and is tied behind. As cloth of its own that band got caught on the sleeves; so it is laid round as a belt is, and the apron's head is held under it
    S.part('apron'); hem = B.knee_y - 14; k = B.waist * .27; y = w - 1.2; bf = S.piece('apron band front', raw, [('a', -k, y - 1.6), ('b', k, y - 1.6), ('c', k, y + 1.6), ('d', -k, y + 1.6)], on='torso', layer=3)
    a = S.piece('apron', raw, [('a', -k * 1.5, hem), ('b', k * 1.5, hem), (k * 1.36, B.hip_y), ('c', k * 1.12, y - 1.6), ('d', -k * 1.12, y - 1.6), (-k * 1.36, B.hip_y)], on='torso', layer=3, crumple=(1.2, 7.)); a.gathers('c-d', 13, (3., 9.), 2., 8., (0, -1), 3); S.sew(a['c-d'], bf['a-b'], 'plain'); S.hold(bf)
    S.solid(solids.belt, y, raw, 'apron', width=2.8, thick=1.6, gap=.0006)      # its band, tied behind
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, lea, 'shoes', top=11., sole=sole, tie=lea)
