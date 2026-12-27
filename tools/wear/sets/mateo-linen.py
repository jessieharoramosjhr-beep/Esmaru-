"""Mateo's linen breeches: what he has on when everything else is off. Jessie's own sheet (docs/concepts/mateo/body-sheet.png): loose undyed linen gathered on a cord at the waist,
the cord tied in front with two hanging ends, full in the leg, gathered again into a band under the knee, a seam down the outer side.

Of that kind were the zaraguelles, wide linen breeches on a cord, of southern and Moorish make (docs/research/CASTILIAN-DRESS.md, "Linen next to the skin"). Cut simply, as linen was: one
length of cloth for each leg, taken in at neither waist nor knee but gathered there; the two legs joined before and behind; deep in the seat, so a man can squat in them."""
from cut import Fabric
import blocks, solids, numpy as np
WHO = 'mateo'
FINE, NEAR, FAR = .62, 10000, 2800
JSON = {'sweat': .30, 'salt': .5, 'see': [.46, .74, .62], 'skin': [.20, .105, .062]}      # see: wet, it lets the skin through a little, only between these heights (his thighs) and only where it lies on them; skin: that skin's colour (linear)
JOIN = .004
CLOSED, SKIN_TO = (.418, 1.030), .008                                   # from under the cord into the band under the knee it is closed all round: no skin is drawn there, so none can come through


def cut(S, B):
    lin = Fabric('undyed linen', 'linen', dye=(.285, .205, .14), dye2=(.40, .315, .225), wear=.45, weight=205, bend=3.4, thick=.55, hem=1.0, trans=.35)
    dbl = Fabric('undyed linen, doubled', 'linen', dye=(.280, .200, .135), dye2=(.40, .315, .225), wear=.6, weight=400, bend=7., thick=1.1, hem=.5, trans=.15)
    cord = Fabric('linen cord', 'cord', dye=(.185, .115, .060), dye2=(.30, .205, .12), wear=.5)
    # every number below is measured on him; on another body the heights move with waist, crotch and knee, the widths with hips and calf, so anybody can have them cut
    Y = lambda v: float(np.interp(v, [0, 49.5, 77., 110.], [0, B.knee_y, B.crotch_y, B.waist_y])); wx, bx, kx = B.hip / 85.8, (B.waist / 65.6 + B.hip / 85.8) / 2, B.calf / 38.4
    y, t = Y(102.9), -.10                                                      # the cord: height at the middle of his body, and how much lower it runs in front
    cr, cuff, high, more = Y(77.5), Y(41.2), 3.4, 9.5                            # crotch; lower edge of the band under the knee, how high it is; how much too long the leg is (it falls over the band)
    top = lambda z: y - .5 + t * z; b0 = cuff + high - more
    # the leg: x > 0 is behind on the left one
    P = [('wf', -24.6, top(9.5)), (-24.7, Y(97)), (-24.9, Y(89)), (-25.8, Y(82.5)), ('cf', -29.2, cr), (-28.0, Y(70)), (-26.6, Y(58)), (-25.0, Y(48)), ('af', -22.6, b0), ('ab', 22.6, b0), (25.6, Y(48)), (27.8, Y(58)), (30.6, Y(70)), ('cb', 34.0, cr), (28.8, Y(83.5)), (26.6, Y(90)), (25.8, Y(98)), ('wb', 25.4, top(-7.5) + 1.4), (12, top(-5) + .8), (0, top(0) + .3), (-12, top(6))]; P = [(*p[:-2], p[-2] * wx, p[-1]) for p in P]
    S.part('linen'); l, r = S.pair('linen leg', lin, P, on='leg', layer=1, gap=4.2, push=(cuff + high, Y(64.), more), crumple=(1.5, 6.))
    S.sew(l['cf-af'], l['ab-cb'], 'felled'); S.sew(r['cf-af'], r['ab-cb'], 'felled'); S.sew(l['wf-cf'], r['wf-cf'], 'felled'); S.sew(l['cb-wb'], r['cb-wb'], 'felled')
    for q in (l, r): q.line([(0, top(0) - 2), (0, b0 + .5)], 'seam')
    l.line([(-22.6 * wx, top(9) - 1), (-22.8 * wx, Y(90)), (-23.6 * wx, Y(86)), (-26.2 * wx, Y(83.6))], 'stitch', smooth=True)      # the slit in front, closed
    for q, s in ((l, 1), (r, 2)): q.gathers('wb-wf', 21, (6., 24.), 2.6, 8.5, (0, -1), s); q.gathers('af-ab', 17, (3., 9.), 2.2, 8., (0, 1), s + 4)
    # what the cord draws in: a narrow strip as long as his waist, the legs gathered into it from below and the frill standing above it. The cord itself lies over it
    g = 68. / 4 * bx; f = 21.5 * bx; ang = lambda s, x, k: s * (.25 + x / k * .25)
    def ring(s, k, off, gap):                                              # lies slanting, lower in front
        return lambda W, U, p: W.spot('torso', U[:, 1] + t * 9 * np.cos(2 * np.pi * (.25 + s * U[:, 0] / k * .25)) + off, s * .25 + U[:, 0] / k * .25, np.full(len(U), 0.), gap)
    tape = [S.piece('drawn waist ' + n, dbl, [('a', -g, y - .45), ('b', g, y - .45), ('c', g, y + .45), ('d', -g, y + .45)], on='torso', layer=1, at=90 * s, where=ring(s, g, 0, .9)) for n, s in (('L', 1), ('R', -1))]
    frill = [S.piece('frill ' + n, lin, [('a', -f, y + .5), ('b', f, y + .5), ('c', f, y + 3.2), ('d', -f, y + 3.2)], on='torso', layer=1, at=90 * s, where=ring(s, f, .3, 2.), crumple=(.8, 8.)).gathers('a-b', 15, (2.6, 4.2), 2.0, 7., (0, 1), 7 + s) for n, s in (('L', 1), ('R', -1))]
    for q, a, b, s in zip((l, r), tape, frill, (1, -1)): S.sew(q['wb-wf'], a['a-b'], 'plain', hidden=True); S.sew(a['c-d'], b['a-b'], 'plain', hidden=True)
    for a in (tape, frill): S.sew(a[0]['b-c'], a[1]['d-a'], 'plain'); S.sew(a[0]['d-a'], a[1]['b-c'], 'plain')
    # the bands under the knee: a strip folded double, the leg gathered into it
    k = 39.4 / 2 * kx; yc = cuff + high / 2
    for s, q in ((1, l), (-1, r)):
        on = 'legL' if s > 0 else 'legR'
        stand = lambda W, U, p, on=on: W.spot(on, U[:, 1] - B.ankle_y, U[:, 0] / (2 * k), np.full(len(U), 2 * k), .4)
        c = S.piece('knee band ' + 'LR'[s < 0], dbl, [('a', -k, cuff), ('b', k, cuff), ('c', k, cuff + high), ('d', -k, cuff + high)], on=on, layer=1, where=stand)
        S.sew(c['b-c'], c['d-a'], 'plain'); S.sew(c['c-d'], q['af-ab'], 'seam'); S.hold(c, off=2.2, edge='c-d'); S.hold(c, off=4.5, edge='a-b'); c.line([(-k, cuff + high - .5), (k, cuff + high - .5)], 'stitch')
    S.hold(*tape)                                                          # a cord drawn in over the hip bones and tied does not slip
    S.calm = [([(l, 'af-ab'), (r, 'af-ab')], 9., 16)]; S.ruffle = (frill, .0026, 2.9); S.roll = ((l, r), 7.5); S.iron = (l, r); S.fall = (.08, .6)                                                     # what is too long in the leg lies in rolls over the band, not in ripples up the thigh
    S.solid(solids.drawcord, y, cord, 'linen', thick=8.4, tilt=t, layers=(1, 1))
