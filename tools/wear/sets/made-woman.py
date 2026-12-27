"""What a woman of the settlers has on, 1495: for anybody made in the creator (055zzz7f), so it is cut on the middle of all made bodies (one-f, tools/creator/README.md) and carried over to each of them in the game.

From the skin out (docs/research/CASTILIAN-DRESS.md §5): a linen shift with long sleeves, seen at the neck and at the wrists [S]; over it a saya of fulled wool, close at the breast and laced in front, long, stopping above
the ankle as country women's did [S]; an apron of undyed linen, which comes off [S]; low shoes [S]. The dyes in here are the undyed browns; who wears it brings her own (WEAR16.dyes) [G]."""
from cut import Fabric
import blocks, solids
WHO = 'one-f'
FINE, LEARN = .85, False
JSON = {'sweat': .3}


def cut(S, B):
    lin = Fabric('linen', 'linen', dye=(.37, .32, .235), wear=.45, weight=190, bend=1.8, hem=1., trans=.2); wool = Fabric('fulled wool', 'fulled', dye=(.098, .058, .030), dye2=(.170, .112, .066), wear=.55, weight=400, bend=3.4, hem=1.8, mend=.2)
    raw = Fabric('undyed linen', 'linen', dye=(.29, .235, .155), wear=.7, weight=230, bend=2.2, hem=1.2, mend=.3); lea = Fabric('brown leather', 'leatherworn', dye=(.050, .024, .012), dye2=(.095, .050, .026), wear=.6); sole = Fabric('sole', 'leather', dye=(.022, .014, .009)); lace = Fabric('lace', 'cord', dye=(.16, .12, .07))
    w = B.waist_y; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends')
    S.part('shift'); f, b = blocks.bodice(S, B, lin, layer=1, ease=7, long=12, flare=5, waist=12, neck=1.6, front_neck=8.6, back_neck=2.4, slit=7, gape=.8, name='shift '); blocks.sleeves(S, B, lin, f, b, layer=1, ease=9, cuff=5.5, long=17, name='shift sleeve')
    S.part('saya'); f, b = blocks.bodice(S, B, wool, layer=2, ease=6, long=0, flare=0, neck=2.2, front_neck=10.4, back_neck=3.6, shoulder=0., waist=26., name='saya '); blocks.sleeves(S, B, wool, f, b, layer=2, ease=10, cuff=8, long=9, name='saya sleeve')
    tw = 2 * (abs(f.width(w + .1)[1] - f.width(w + .1)[0])); g = blocks.skirt(S, B, wool, w, B.ankle_y + 3., 250, panels=4, layer=2, full=1.0, waist=tw, seam_at=45, name='gore'); blocks.waist_seam(S, f, b, g); S.belt(w, 2.2, press=300)
    f.line([(0, w + 1), (0, w + 22)], 'seam'); S.solid(solids.lacing, 'saya front', 'saya front', [(-1.1, w + d) for d in (21, 17.4, 13.8, 10.2, 6.6)], [(1.1, w + d) for d in (21, 17.4, 13.8, 10.2, 6.6)], lace, 'saya')
    # the apron hangs from a band that goes round the waist and is tied behind: what holds it up is the band, not the pleats
    S.part('apron', off=True); hem = B.knee_y - 14; k = B.waist * .27; r = (B.waist + 9) / 2; y = w - 1.2; bf = S.piece('apron band front', raw, [('a', -k, y - 1.6), ('b', k, y - 1.6), ('c', k, y + 1.6), ('d', -k, y + 1.6)], on='torso', layer=3); q = r - k
    bb = S.piece('apron band back', raw, [('a', -q, y - 1.6), ('b', q, y - 1.6), ('c', q, y + 1.6), ('d', -q, y + 1.6)], on='torso', at=180, layer=3); S.sew(bf['b-c'], bb['d-a']); S.sew(bf['d-a'], bb['b-c'])
    a = S.piece('apron', raw, [('a', -k * 1.5, hem), ('b', k * 1.5, hem), (k * 1.36, B.hip_y), ('c', k * 1.12, y - 1.6), ('d', -k * 1.12, y - 1.6), (-k * 1.36, B.hip_y)], on='torso', layer=3, crumple=(1.2, 7.)); a.gathers('c-d', 13, (3., 9.), 2., 8., (0, -1), 3); S.sew(a['c-d'], bf['a-b'], 'plain'); S.hold(bf, bb)
    S.part('shoes')
    for q in 'LR': S.solid(solids.boot, q, lea, 'shoes', top=11., sole=sole, tie=lea)
