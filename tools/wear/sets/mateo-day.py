"""What Mateo (Don Alvaro, pc.founder) steps off the ship in. Jessie, 25 Dec 2026, asked which clothes he comes ashore in: "His usual clothes".
They are exactly docs/concepts/mateo/outfit-sheet.png: a white linen shirt frilled at neck and wrist; a madder-red wool doublet, cut close, its seams stitched, cloth buttons down the breast
and along the forearms, its short skirts in panels open in front; an open brown-green wool coat without sleeves, with deep caps over the shoulders, to the middle of the thigh; a brown belt
with a brass buckle, a pouch on his right and a dagger on his left; dark brown hose with a stitched seam down the front; ankle boots tied with a thong; the soft dark brown cap.

From the skin out (docs/research/CASTILIAN-DRESS.md, sections 2 and 8): the belt lies over the coat across his back, goes in through a slit in each side seam and lies over the doublet in
front, so the coat's fronts hang free. The hose are cut on the bias and do not spring back: rings at the ankle, a bag at the knee. A mule driver has worn all this on the road."""
from cut import Fabric, length as cutlen
import blocks, solids, numpy as np
WHO = 'mateo'
FINE, NEAR, FAR = 1.0, 14000, 4200
LEARN = False          # in the nine poses of LEARN the close layers drag each other out of place (sleeves 10-20 cm): he is cut standing, like gil-day
JSON = {'sweat': .35, 'behind': (.79, 1.06, .15, .02)}      # behind: from the hem of the doublet to his waist, this far to the sides, from here to the back, its skirts are drawn only without the coat (under.py)
CUFF = 'white linen'  # what is gathered at his wrists: its pleats are laid down round them (pack.py, cuffs)
PIT = (1.0, 1.36, .05, .012)  # m: under his arms, between these heights, this far from the middle and no further to the front, the doublet is closed all round (under.py, pit)
CLOSED = (-1., 1.02)  # m: joined hose and the boots under them, closed all round from the sole to the waist
JOIN = .004          # m: the patches of his skin are one skin, so what the hose, the doublet and the boots cover is not drawn (pack.py, hidden)


def cut(S, B):
    lin = Fabric('white linen', 'linen', dye=(.50, .46, .385), wear=.35, weight=150, bend=1.1, hem=.6, trans=.35)
    # the dyes are measured on the drawing (docs/concepts/mateo/outfit-sheet.png): each cloth's light against that of the linen beside it, 26 Dec 2026
    red = Fabric('madder wool', 'fulled', dye=(0.068, 0.0165, 0.0115), dye2=(.215, .078, .056), wear=0.6, weight=320, bend=14., thick=1.3, hem=1.4, sheen=.12)      # sheen: low, or the fibres' pale shine turns the dark dyes grey in the game's light
    grn = Fabric('brown-green wool', 'fulled', dye=(0.048, 0.033, 0.019), dye2=(.125, .100, .062), wear=0.6, weight=400, bend=14., thick=1.5, hem=1.8, sheen=.12)
    hos = Fabric('dark brown twill', 'twill', dye=(0.032, 0.0155, 0.011), dye2=(.090, .058, .042), wear=0.38, sheen=.04)
    fel = Fabric('fulled cap', 'fulled', dye=(0.043, 0.02, 0.0135), dye2=(.085, .055, .042), wear=0.25, weight=480, sheen=.06)
    lea = Fabric('boot leather', 'leatherworn', dye=(.046, .024, .013), dye2=(.105, .062, .036), wear=.6); bel = Fabric('belt leather', 'leatherworn', dye=(.052, .022, .010), dye2=(.120, .060, .030), wear=.6)
    sole = Fabric('sole', 'leather', dye=(.024, .015, .010)); brass = Fabric('brass', 'metal', dye=(.36, .235, .085), rough=.42); iron = Fabric('steel', 'metal', dye=(.30, .29, .275), rough=.38); thong = Fabric('thong', 'cord', dye=(.060, .032, .016)); grip = Fabric('grip', 'leather', dye=(.030, .016, .010))
    w = B.waist_y; y = w - 4.
    # the hose, laced to the doublet with points: without them they slide off lean hips. Cut on the bias and to the leg itself, a little loose only over the knee; what is too long stands in rings above the boot
    S.part('hose'); hs = l, r = blocks.hose(S, B, hos, layer=1, ease=.4, long=1.6, foot=1.2, grain=45., hips=B.crotch_y + 2., push=(12.5, 26., 1.6), close=[(70, .2), (65, .0), (60, .2), (55, .7), (50, .8), (45, .3), (40, .0), (35, .0), (30, .0), (25, .8), (20, 1.4), (15, 1.2)])
    for k in ('legL', 'legR'): S.belt(14.6, 4., press=700., layers=(1, 1), on=k)        # the boot
    for q in (l, r): x = lambda v, q=q: q.width(v)[0 if q is l else 1] * .50; q.line([(x(v), v) for v in (B.crotch_y - 4, 66, 58, 50, 40, 30, 20)], 'stitch', smooth=True)
    # the shirt: seen at the neck and the wrists only
    S.part('shirt'); sh_, b = blocks.yoke(S, B, lin, neck=1.4, front_neck=7.2, back_neck=1.8, slit=8.5, gape=2.0); blocks.collar(S, B, lin, sh_, b, 1, high=3.0, out=1.5, fall=.0, name='shirt band', bend=.5)
    # the doublet: close in the body, no collar, open a hand's breadth at the neck
    S.part('doublet'); f, b = blocks.bodice(S, B, red, layer=2, ease=4.5, long=3.5, flare=0., waist=38., neck=2.0, front_neck=9.4, back_neck=2.4, shoulder=.4, armhole=3., slit=6.5, gape=1.5, side=3.5, up=-.2, name='doublet '); sl, sr = blocks.sleeves(S, B, red, f, b, layer=2, ease=3.6, cuff=2.2, long=2.4, elbow=4., name='doublet sleeve')
    n = f.neck_y; f.line([(.9, n - 7), (.9, w - 3.4)], 'stitch'); f.line([(0, n - 6.5), (0, w - 3.4)], 'seam')
    for s in (-1, 1): f.line([(s * 13.5, w - 3.4), (s * 13.2, w + 9), (s * 14.5, w + 19), (s * 17.0, w + 30)], 'stitch', smooth=True); b.line([(s * 8.5, w - 3.4), (s * 9.2, w + 10), (s * 12.5, w + 24), (s * 16.5, w + 33)], 'stitch', smooth=True)
    b.line([(0, w - 3.4), (0, w + 40)], 'seam')
    # frills at the wrist: linen gathered into the doublet's cuff
    L = -(B.arm + 2.4); cw = B.wrist / 2 + 1.1
    for q, s in (('L', sl), ('R', sr)): c = S.piece('shirt frill ' + q, lin, [('a', -cw - 2.2, L - 1.7), (0, L - 2.7), ('b', cw + 2.2, L - 1.7), ('c', cw, L), ('d', -cw, L)], on='arm' + q, layer=2, raw=True); S.sew(c['b-c'], c['d-a']); S.sew(c['c-d'], s['cf-cb'], 'plain')
    for q, s in ((sl, 1), (sr, -1)): q.line([(s * -3.5, -7), (s * -4.2, -B.elbow_at), (s * -3.4, L + .3)], 'stitch', smooth=True)
    n = sh_.neck_y; S.lace(sh_, f, [((x, n - 13.), (x, n - 13.)) for x in (-8, 0, 8)] + [((s * x, n - y_), (s * (x + 1.3), n - y_)) for s in (-1, 1) for x, y_ in ((7.2, -4.), (1.7, 1.5), (.6, 6.))], .7)      # the shirt is held in the doublet's neck and does not turn round in it
    blocks.points(S, B, hs, f, b)
    # its skirts: panels, sewn at the sides and behind, open in front
    top = w - 3.5; g = []; tops = [cutlen(p.edges['h-hL']) / 2 for p in (f, b, b, f)]; k = 97 / 8; hk = (B.hip + 5) / 8; hy = B.hip_y; hem = 79.5
    for i, hw in enumerate(tops): a, b_ = (4.5 if i == q else 0. for q in (0, 3)); g.append(S.piece(f'skirt {i + 1}', red, [('a', a - k, hem), (0, hem - .5), ('b', k - b_, hem), (hk - b_ * .5, hy), ('c', hw, top), ('d', -hw, top), (a * .5 - hk, hy)], at=45 + 90 * i, layer=2))      # the two in front fall apart from the buckle down
    for a, c in ((0, 1), (1, 2), (2, 3)): S.sew(g[a]['b-c'], g[c]['d-a'])
    blocks.waist_seam(S, f, b, g)
    for q in g: q.line([(0, top - 1), (0, hem + .3)], 'stitch')
    # the coat
    S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends')      # sleeves this close creep up from the wrist when the net is taken through the poses (7-17 cm)
    S.shake = .2; S.apart = (.55, 22.); S.ride = True; S.press = [('doublet', 'coat', .003)]; S.hug = ('hose', .33, .47, .005); S.part('coat', off=True); l, r, bk = blocks.coat(S, B, grn, layer=3, ease=5.0, hem=68., flare=0., open_at=9.5, open_belt=10.5, open_hem=12.5, belt=y, back_belt=16., back_hem=25.5, front_belt=21.5, front_hem=27., back_long=-.4, shoulder=.2, armhole=9.); blocks.shoulder_caps(S, B, grn, l, bk, r, layer=3, ease=9.5, deep=12.5, arch=True); S.lace(bk, b, [((x, y + .6), (x * (b.width(w - 3.)[1] - 1.) / 15.4, w - 3.)) for x in np.linspace(-15.4, 15.4, 9)], 1.)      # the folds of its back are laid evenly under the belt
    bk.line([(0, 68.5), (0, bk.top - .5)], 'seam')
    for s in (-1, 1): bk.line([(s * 11., 68.5), (s * 10., w), (s * 12., w + 24), (s * 15., w + 37)], 'seam', smooth=True)
    S.belt(w - 3.2, 3., press=900., layers=(1, 1)); free = (l.name, r.name); S.baste(l['nL-h'], r['nL-h'], 27.); S.belt(y, 4., press=520., layers=(1, 3), over=free, taut=.3)
    S.part('belt'); S.solid(solids.belt, y, bel, 'belt', width=3.8, thick=3.2, tail=13, tail_at=8, metal=brass, over=free)
    S.solid(solids.button, 'doublet front', [(.0, w + v) for v in (22.4, 18.2, 14., 9.8, 5.6, 1.4)], red, 'doublet', r=8., high=6.5)
    for q, s in (('doublet sleeve L', 1), ('doublet sleeve R', -1)): S.solid(solids.button, q, [(s * 4.6, L + v) for v in (1.4, 4., 6.6, 9.2, 11.8, 14.4)], red, 'doublet', r=5.6, high=5.)
    S.solid(solids.pouch, y, -34, bel, 'belt', width=13., high=14.5, deep=4.6, whole=True)
    S.solid(solids.dagger, y, 37, bel, 'belt', grip=grip, metal=iron, long=27., tilt=9., clear=True)
    S.part('cap', off=True); S.solid(solids.bonnet, fel, 'cap')
    S.part('boots')
    for q in 'LR': S.solid(solids.boot, q, lea, 'boots', top=19.5, sole=sole, ease=2.4, loose=1.2, point=2.4, tie=thong)
