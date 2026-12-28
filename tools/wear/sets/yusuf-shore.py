"""What Yusuf has on when he comes ashore, 1495 (docs/research/NDAMBI-AND-YUSUF.md, "Clothes"). None of it was made for him but one thing.

An old dark sayo of frieze, handed down from a broader man [S*, what enslaved men in Andalusia wore; the runaway of 1534: "an old dark sayo, old dark hose"]: the shoulders fall over his own, the sleeves are turned back twice, and
what is too wide is drawn in by a rope for a belt [G]. Under it a coarse shirt [S]. Old breeches of brown fustian, wide, to below the knee [G]. Bare legs and feet [G]. His own: a narrow strip of white linen wound round his head, as his father
wore it; he takes it off when the friar comes [G], so it is a part that comes off. Dark wool, faded by the sun at the shoulders, and salt where the sea dried."""
from cut import Fabric, length as cutlen
import blocks, solids, numpy as np
WHO = 'yusuf'
FINE, LEARN = .80, False
JSON = {'sweat': .3, 'salt': 1.0}
LAYERS = [('shirt', 'sayo', 'shirt', 1.2)]


def cut(S, B):
    fri = Fabric('old dark frieze', 'fulled', dye=(.030, .029, .033), dye2=(.105, .090, .072), wear=.80, weight=470, bend=3.8, hem=1.8, mend=.55); lin = Fabric('coarse linen', 'linen', dye=(.270, .215, .142), wear=.7, weight=215, bend=1.8, hem=1., trans=.12)
    fus = Fabric('brown fustian', 'fustian', dye=(.066, .043, .025), dye2=(.135, .098, .064), wear=.8, weight=300, bend=2.8, hem=1.4, mend=.45); rope = Fabric('esparto rope', 'cord', dye=(.215, .158, .082), dye2=(.32, .25, .15), wear=.5)
    w = B.waist_y; S.still = True; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends')
    # the breeches: wide, tied at the waist, their edge hanging open under the knee
    S.part('breeches'); blocks.hose(S, B, fus, layer=1, ease=13., knee=B.knee_y - 7.5); S.belt(w - 2.8, 4.5, press=1100., layers=(1, 1))
    S.part('shirt'); f, b = blocks.bodice(S, B, lin, layer=1, ease=5, yoke=5., shoulder=-3.5, armhole=7., neck=1.7, front_neck=8.6, back_neck=2.0, slit=10, gape=1.3, name='shirt '); blocks.collar(S, B, lin, f, b, 1, high=2.6, out=1.2, name='shirt band')
    # the sayo, cut for somebody with twenty centimetres more round the chest: long in the shoulder, deep in the armhole, and everything too much is under the rope
    top = w - 1.5; S.part('sayo'); f, b = blocks.bodice(S, B, fri, layer=3, ease=24, long=1.5, flare=0., waist=0., neck=2.4, front_neck=10.4, back_neck=3.0, shoulder=3.4, armhole=6.0, slit=15, gape=2.4, name=''); l, r = blocks.sleeves(S, B, fri, f, b, layer=3, ease=16, cuff=11., long=3.5, full=1.0)
    L = -(B.arm + 3.5); cw = lambda y: B.wrist / 2 + 5.5 + (y - L) * .06                              # turned back twice: two folds round the end of the sleeve
    for q in (l, r):
        for d in (4.6, 9.4): q.line([(-cw(L + d), L + d), (0, L + d - .3), (cw(L + d), L + d)], 'fold', width=5., height=2.6)
        q.line([(-cw(L + 4.), L + 4.1), (0, L + 3.8), (cw(L + 4.), L + 4.1)], 'seam')
    tw = 2 * sum(cutlen(p.edges[k]) for p, k in ((f, 'h-hL'), (b, 'h-hL'))); g = blocks.skirt(S, B, fri, top, B.knee_y + 5., 168, panels=4, layer=3, full=1.0, waist=tw, seam_at=45, name='gore'); blocks.waist_seam(S, f, b, g)
    S.belt(w - 3., 3.0, press=460)
    S.solid(solids.drawcord, w - 3., rope, 'sayo', thick=11., tilt=.04, layers=(3, 3), ends=((-9., 17.), (11., 13.)))
