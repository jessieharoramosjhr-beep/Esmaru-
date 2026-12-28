"""Fray Tomas's clothes: "a robe mended many times" (cast.json). A Franciscan of 45 who has lost weight, keeper of the company's Book, 1495.
Jessie, 28 Dec 2026: "Yes do the crew as you work on the eagle eye".

From the skin out (docs/research/CASTILIAN-CREW.md, CASTILIAN-DRESS.md): a second tunic of undyed grey wool, of which one sees the neck, the wrists and a line under the hem; the habit, coarse
fulled wool of dark fleece, not dyed, cut in one from the shoulder to the ground with gores let into the sides, no seam at the waist, sleeves wide enough to hide his hands in; the cape to the elbow
with the hood lying behind the neck, closed with one wooden toggle; a rope as thick as a finger, once round on top of the belly, three knots in its longer end; bare feet in sandals.
It hangs from the shoulders and touches him again only at the belly: from behind a bell."""
import numpy as np
from cut import Fabric
import body as BD
import blocks, solids
import os
WHO = os.environ.get('WEAR_WHO', 'fray-tomas')
FINE = .95
JSON = {'sweat': .35, 'salt': .3}


def robe(S, B, cloth, layer, ease, hem, flare, gore, top, neck, front_neck, back_neck, shoulder, armhole, name, slope=3.6, up=1., folds=9):
    """a habit as it was made: a front and a back nearly straight from shoulder to ground, and one long wedge let into each side from `top` (cm above the ground) down, `gore` cm wide at its foot.
    The foot of each piece is part of a circle, so it hangs level."""
    w = B.waist_y; sh, nk = B.shoulder / 2 + shoulder, B.neck / 6.283 + neck; ap = B.armpit_y - armhole; F, K = w + B.front_len + up, w + B.back_len + up; c = max(B.chest / 4 + ease / 4, B.hip / 4 + ease / 5); out = []
    for nm, at, Y, low, a0, a1 in (('front', 0, F, front_neck, sh - 1.4, .62), ('back', 180, K, back_neck, sh - .5, .8)):
        x = c + flare; rise = flare ** 2 / (2 * (top - hem)); L = [('hL', x, hem + rise), ('gL', c + flare * .12, top), ('uL', c, ap), (a0, ap + 7.5), ('sL', sh, Y - slope), ('nL', nk, Y), (nk * (.80 if at == 0 else .62), Y - low * a1)]
        m = [(q[0].replace('L', 'R'), -q[1], q[2]) if len(q) == 3 else (-q[0], q[1]) for q in L[::-1]]; out.append(S.piece(name + nm, cloth, [(0, hem), *L, (0, Y - low), *m], at=at, layer=layer, folds=folds))
    f, b = out; f.neck_y = F - front_neck; S.sew(f['sL-nL'], b['nR-sR']); S.sew(f['nR-sR'], b['sL-nL']); S.sew(f['gL-uL'], b['uR-gR']); S.sew(f['uR-gR'], b['gL-uL']); r = (gore / 2) ** 2 / (2 * (top - hem))
    for q, at, p0, p1 in (('L', 90, f, b), ('R', -90, b, f)):
        g = S.piece(name + 'gore ' + q, cloth, [('a', -gore / 2, hem + r), (0, hem), ('b', gore / 2, hem + r), ('c', .4, top), ('d', -.4, top)], at=at, layer=layer, folds=folds); S.sew(g['b-c'], p1['gR-hR']); S.sew(g['d-a'], p0['hL-gL'])
    return f, b


def over_head(cone, z, r0, wide=1.35, fore=2.5):
    """put on over the head: the hole is held open while it comes down over the shoulder flaps of what is under it, which still stand up then.
    Mirrored: blocks.cone lays a piece with its outside down, and a layer whose outside is inside goes under the one it should lie on"""
    def f(W, U, p):
        X = cone(W, U * [-1, 1], p); k = np.clip((np.hypot(U[:, 0], U[:, 1]) - r0) / 14., 0, 1)[:, None]; g = wide + (1 - wide) * k; c = np.array([0, 0, z * .01]); d = np.array([0, 0, fore * .01]) * (1 - k); X[:, [0, 2]] = (c + (X - c) * g + d)[:, [0, 2]]; return X
    return f


def round_neck(S, B, cloth, layer, inner, long, name, up=12., sector=330., steep=66., back=None, **o):
    """cut from a circle with a hole for the neck, in two halves sewn on the shoulders: `inner` cm round the neck, `long` cm from there to the edge in front, `back` behind"""
    half = np.radians(sector / 4); r0 = inner / np.radians(sector); P = B.put(BD.SEW); q = P[(abs(P[:, 1] * 100 - B.neck_y) < 1.) & (abs(P[:, 0]) < .07)]; z = (q[:, 2].max() + q[:, 2].min()) * 50; top = B.neck_y + up + r0 * np.cos(np.radians(steep)); out = []; back = back or long; mid = (long + back) / 2
    at = lambda r, a: (r * np.sin(a), r * np.cos(a)); A = np.linspace(1, -1, 9)
    for nm, turn, L in (('front', 0., long), ('back', 180., back)):
        edge = [at(r0 + L + (mid - L) * abs(t) ** 1.6, t * half) for t in A]; hole = [at(r0, t * half) for t in A[::-1]]
        out.append(S.piece(name + nm, cloth, [('oL', *edge[0]), *edge[1:-1], ('oR', *edge[-1]), ('nR', *hole[0]), *hole[1:-1], ('nL', *hole[-1])], where=over_head(blocks.cone((0, top, z), 0, turn, 180., steep), z, r0), sector=2 * half, layer=layer, **o))
    f, b = out; S.sew(f['oR-nR'], b['nL-oL']); S.sew(f['nL-oL'], b['oR-nR']); return f, b


def cut(S, B):
    tun = Fabric('second tunic', 'twill', dye=(.180, .150, .120), wear=.7, hem=1.4)
    hab = Fabric('habit', 'fulled', dye=(.079, .060, .045), dye2=(.135, .109, .084), wear=.8, weight=520, bend=4., hem=2., mend=.6, salt=.35)
    cap = Fabric('cape', 'fulled', dye=(.069, .053, .040), dye2=(.118, .095, .073), wear=.7, weight=500, bend=4., hem=1.6, mend=.3)
    rope = Fabric('rope', 'cord', dye=(.36, .31, .22), dye2=(.22, .18, .12), wear=.7); wood = Fabric('olive wood', 'horn', dye=(.085, .050, .026)); lea = Fabric('sandal leather', 'leatherworn', dye=(.060, .030, .014), dye2=(.110, .062, .032), wear=.8)
    w = B.waist_y; S.learn, S.slow, S.wear = w - 14., 130, ()          # what hangs below the hips learns to walk, kneel and climb from his legs; the rest stays as it was sewn
    # in truth it reaches to mid-calf; under a habit to the ground nobody sees it, so it ends at the waist: neck and sleeves are what shows
    S.part('tunic'); f, b = blocks.bodice(S, B, tun, layer=1, ease=8, long=2., flare=0, neck=1.2, front_neck=7.6, back_neck=2.0, armhole=3., name='tunic '); blocks.sleeves(S, B, tun, f, b, layer=1, ease=9, cuff=4.5, long=.5, name='tunic sleeve')
    # two and a half metres round the hem, and nothing taken in at the waist: from shoulder to ground it hangs straight
    S.part('habit'); f, b = robe(S, B, hab, 2, 22., 2.5, 5., 52., w - 6., 2.4, 9.0, 3.0, 1.5, 6., 'habit '); blocks.sleeves(S, B, hab, f, b, layer=2, ease=22, cuff=17., long=3., name='habit sleeve')
    y = w + 2.; S.belt(y, 1.8, press=750)
    S.solid(solids.drawcord, y, rope, 'habit', thick=12., ends=((26., 46.), (31., 58.)), knot=1.3, turns=.030)
    S.part('cape', off=True); nk = B.neck + 13.; round_neck(S, B, cap, 3, nk, 37., 'cape '); round_neck(S, B, cap, 4, nk + 1., 9., 'hood ', up=15., back=25.)
