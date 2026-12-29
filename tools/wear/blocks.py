"""Pattern blocks drawn from a person's measures, to start a set from: everything here returns pieces a tailor can go on working with.
All lengths in cm. Add your own corners by drawing your own outline; these are only the ordinary cuts."""
import numpy as np
import body as BD
from cut import curve, length, even


def bodice(S, B, cloth, layer=2, ease=13., long=36., flare=9., neck=1.0, front_neck=7.5, back_neck=2.4, shoulder=.5, armhole=2.5, waist=0., open_front=False, slope=3.6, name='', slit=0., gape=.25, vent=0., vent_x=.5, side=None, up=1., yoke=0.):
    """front and back in one length from the shoulder to `long` cm below the waist. waist: taken in there (cm all round). side: cm the front is wider than the back on each side, the same at chest and waist, so that both edges of the side seam run alike (without it: as the tape finds them). up: cm the garment is longer between shoulder and waist than the body (less: it is drawn smooth) open_front: two front halves -> (left, right, back)"""
    w = B.waist_y; hem = w - long; sh = B.shoulder / 2 + shoulder; nk = B.neck / 6.283 + neck; F, K = w + B.front_len + up, w + B.back_len + up; ap = B.armpit_y - armhole; hem = ap - yoke if yoke else hem      # yoke: it ends this many cm under the arm, for linen that is only seen at the neck
    df, dw = (B.chest_front - B.chest / 2) / 2, np.clip((B.waist_front - B.waist / 2) / 2, -2, 2); df, dw = (df, dw) if side is None else (side, side)
    def sides(front):                                                                     # the side seams hang under the arm: whoever has more of the chest in front gets the wider front
        sg = 1 if front else -1; c = B.chest / 4 + ease / 4 + sg * df; wi = B.chest / 4 + ease / 4 - 1. - waist / 4 + sg * dw; hp = max(c + .4, B.hip / 4 + ease / 5)
        if yoke: return [('uL', c, ap), ('hL', c, hem)]
        return [('uL', c, ap), (wi, w + 4), (wi, w - 1), (hp + flare * .30, w - min(22, long * .6)), ('hL', hp + flare, hem)] if long > 26 else [('uL', c, ap), (wi, w + 5), ('hL', wi + (flare * long / 30 if long > 0 else 0), hem)]
    arm = [(sh - 1.4, ap + 7.5), ('sL', sh, F - slope)]; armb = [(sh - .5, ap + 7.5), ('sL', sh, K - slope)]; m = lambda P: [(p[0].replace('L', 'R'), -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in P[::-1]]
    nf, nb = [('nL', nk, F), (nk * .80, F - front_neck * .62)], [('nL', nk, K), (nk * .62, K - back_neck * .8)]
    half = lambda a, n, low, dn, front: [('h', 0, hem - dn), *sides(front)[::-1], *a, *n, ('n', 0, low)]
    bk = half(armb, nb, K - back_neck, .5, False)
    def slits(o):                                                                             # vent: the hem is cut open twice up to this height, for gores
        if not vent: return o
        h, hL = o[0], o[1]; x = hL[1] * vent_x; cut_ = lambda s, y: [('%s1' % s, x + .15, y), ('%s2' % s, x, vent), ('%s3' % s, x - .15, y)]; e = lambda q: h[2] + (hL[2] - h[2]) * (q / hL[1])
        return [h, *[(n_, a_, b_) for n_, a_, b_ in cut_('l', e(x))[::-1]], *o[1:]]
    bk = slits(bk); mb = [q for q in m(bk[1:-1])]; mb = [((q[0].replace('l', 'r') if q[0][0] == 'l' else q[0]), *q[1:]) if len(q) == 3 else q for q in mb]
    back = S.piece(name + 'back', cloth, [*bk[:-1], (0, K - back_neck), *mb], at=180, layer=layer)
    fr = slits(half(arm, nf, F - front_neck, .7, True)); mf = [((q[0].replace('l', 'r') if q[0][0] == 'l' else q[0]), *q[1:]) if len(q) == 3 else q for q in m(fr[1:-1])]
    if open_front:
        l = S.piece(name + 'front L', cloth, fr, at=0, layer=layer); r = S.piece(name + 'front R', cloth, [(p[0], -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in fr], at=0, layer=layer, flip=True); S.sew(l['hL-uL'], back['uR-hR']); S.sew(r['hL-uL'], back['hL-uL']); S.sew(l['sL-nL'], back['nR-sR']); S.sew(r['sL-nL'], back['sL-nL']); return l, r, back
    mid = [(0, F - front_neck)] if not slit else [('vL', gape, F - front_neck), ('v', 0, F - front_neck - slit), ('vR', -gape, F - front_neck)]      # slit: cut open down the breast from the neck, cm
    front = S.piece(name + 'front', cloth, [*fr[:-1], *mid, *mf], at=0, layer=layer); front.neck_y = F - front_neck;
    for q in (front, back): q.vent_y = vent; q.vent_edges = dict(l=('l2-l1', 'l3-l2'), r=('r2-r3', 'r1-r2'))
    S.sew(front['hL-uL'], back['uR-hR']); S.sew(front['uR-hR'], back['hL-uL']); S.sew(front['sL-nL'], back['nR-sR']); S.sew(front['nR-sR'], back['sL-nL']); return front, back


def yoke(S, B, cloth, layer=1, neck=1.1, front_neck=7.2, back_neck=1.8, shoulder=-4., slit=9., gape=1., deep=14., wide=9., slope=3.6, name='shirt ', **o):
    """what one sees of a shirt under a close doublet: its neck and the two cloths that hang from it on breast and back, `deep` cm under the neckline, `wide` cm to each side at their lower edge.
    The rest of the shirt lies under the doublet for good; left out, it cannot crumple in the armpits and work its way through the doublet. -> front, back, for collar()"""
    w = B.waist_y; F, K = w + B.front_len + 1., w + B.back_len + 1.; nk = B.neck / 6.283 + neck; sh = B.shoulder / 2 + shoulder; m = lambda P: [(p[0].replace('L', 'R'), -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in P[::-1]]; f0, b0 = F - front_neck, K - back_neck
    front = [('hL', wide, f0 - deep), ('sL', sh, F - slope), ('nL', nk, F), (nk * .80, F - front_neck * .62), ('vL', gape, f0)]; back = [('hL', wide + 2, b0 - deep), ('sL', sh, K - slope), ('nL', nk, K), (nk * .62, K - back_neck * .8)]
    f = S.piece(name + 'front', cloth, [*front, ('v', 0, f0 - slit), *m(front)], at=0, layer=layer, **o); b = S.piece(name + 'back', cloth, [*back, (0, b0), *m(back)], at=180, layer=layer, **o); f.neck_y = f0; S.sew(f['sL-nL'], b['nR-sR']); S.sew(f['nR-sR'], b['sL-nL']); return f, b


def sleeves(S, B, cloth, front, back, layer=2, ease=9., cuff=5., long=4., name='sleeve', full=1.02, elbow=None, right=None):
    """a pair of sleeves for the armholes of bodice(). The cap is as long as the armhole; `right`: the right front if the front is open"""
    fr = right or front; fe = ('uL-sL', 'uL-sL' if right else 'sR-uR'); af, ab = length(front.edges['uL-sL']), length(back.edges['sR-uR']); hw = B.bicep / 2 + ease / 2; L = B.arm + long; cw = B.wrist / 2 + cuff / 2; ew = elbow and B.elbow / 2 + elbow / 2
    cap = lambda h: [(hw, -h), (hw * .62, -h * .52), (hw * .30, -h * .10), (0, 0)]
    def find(need):
        lo, hi = 4., 26.
        for _ in range(40): h = (lo + hi) / 2; q = curve(cap(h) + [(0, -99)], [True, False, False, True, True])[0]; lo, hi = (h, hi) if length(q) < need else (lo, h)
        return h
    h = find((af + ab) / 2 * full); el = [] if not elbow else [(ew, -B.elbow_at)]
    P = [('t', 0, 0), (-hw * .30, -h * .10), (-hw * .62, -h * .52), ('uf', -hw, -h), *[(-x, y) for x, y in el], ('cf', -cw, -L), ('cb', cw, -L), *el, ('ub', hw, -h), (hw * .62, -h * .52), (hw * .30, -h * .10)]
    l, r = S.pair(name, cloth, P, on='arm', layer=layer); S.sew(l['uf-cf'], l['cb-ub']); S.sew(r['uf-cf'], r['cb-ub']); S.sew(l['t-uf'], front['uL-sL']); S.sew(l['ub-t'], back['sR-uR']); S.sew(r['t-uf'], fr[fe[1]]); S.sew(r['ub-t'], back['uL-sL']); return l, r


def hose(S, B, cloth, layer=1, ease=1.0, long=1.5, waist=-2., knee=None, close=None, foot=0., **o):
    """joined hose: one piece for each leg, sewn behind the leg and, above the crotch, to its neighbour before and behind. knee: height where short breeches end.
    close: [(height, ease), ...] cm, from the thigh down: the leg's own girth is taken at each of these heights, so the hose follow calf and shank instead of hanging straight past them; foot: how much
    the lower edge is hollowed at the seam (a leg that gets thinner needs less length at the seam than down its middle, and what is too long there lumps along the inner calf)"""
    cr, w = B.crotch_y - 2.5, B.waist_y + waist; e = ease / 2; th, kn, cf, an = B.thigh / 2 + e, B.knee / 2 + e, B.calf / 2 + e, B.ankle / 2 + e + .5; ya = B.ankle_y + 3 - long; yk = B.knee_y; hp = B.hip / 4 + e + .5; wa = B.waist / 4 + 1.2; yc = B.ankle_y + (yk - B.ankle_y) * .70
    lf, lb = ([(-kn, yk), (-cf, yc), ('af', -an, ya)], [('ab', an, ya), (cf, yc), (kn, yk)]) if knee is None else ([('af', -kn - e, knee)], [('ab', kn + e, knee)])
    # x > 0 is behind for the left leg. The seat needs cloth from front to back between the legs: the two points at the crotch reach out for it
    xf, xb = hp + .050 * B.hip, hp + .100 * B.hip; hy = max(B.hip_y, cr + 6.5)
    if close:
        g = [(B.tape(B.p, B.legged['L'], (B.O[BD.LEG['L'][0], 0], y * .01, 0), (0, 1, 0))[0] * 50 + q / 2, y) for y, q in close]; down = [(-x, y) for x, y in g] + [('af', -g[-1][0] - .1, ya + foot)]
        P = [('wf', -wa, w), (-hp * .99, hy + 5), (-hp * 1.0, hy), (-hp - .012 * B.hip, cr + 2.2), ('cf', -xf, cr), *down, (0, ya), ('ab', g[-1][0] + .1, ya + foot), *g[::-1], ('cb', xb, cr), (hp + .040 * B.hip, cr + 2.8), (hp * 1.03, hy), (hp * 1.02, hy + 6), ('wb', wa, w + 3.5)]
    else: P = [('wf', -wa, w), (-hp * .99, hy + 5), (-hp * 1.0, hy), (-hp - .012 * B.hip, cr + 2.2), ('cf', -xf, cr), (-th * 1.0, cr - 9), (-(th * .62 + kn * .38), cr - 19), *lf, *lb, (th * .62 + kn * .38, cr - 19), (th * 1.0, cr - 9), ('cb', xb, cr), (hp + .040 * B.hip, cr + 2.8), (hp * 1.03, hy), (hp * 1.02, hy + 6), ('wb', wa, w + 3.5)]
    l, r = S.pair('leg', cloth, P, on='leg', layer=layer, **o); S.sew(l['cf-af'], l['ab-cb']); S.sew(r['cf-af'], r['ab-cb']); S.sew(l['wf-cf'], r['wf-cf']); S.sew(l['cb-wb'], r['cb-wb']); S.belt(w - .8, 2.4, press=160., layers=(layer, layer)); return l, r


def skirt(S, B, cloth, top, hem, wide, panels=4, layer=2, full=1.0, seam_at=0., name='skirt', waist=None, ease=8.):
    """a skirt of equal gores from height `top` down to `hem`; wide: the hem all round; full: how much is gathered at the top (1 = none); over the hips it is never narrower than they are and `ease` cm -> the gores; their edges: 'a-b' hem, 'b-c' left side, 'c-d' top, 'd-a' right side"""
    g = (waist or B.waist + 6) * full / panels / 2; k = wide / panels / 2; hy = B.hip_y; hk = (B.hip + ease) / panels / 2; at_ = lambda y: g + (k - g) * (top - y) / (top - hem); out = []; hip = lambda s: [] if not hem + 12 < hy < top - 4 or at_(hy) >= hk else [(s * (g + (hk - g) * .62), top - (top - hy) * .42), (s * hk, hy), (s * max(hk + 1, at_(hy - 14)), hy - 14)][::1 if s < 0 else -1]
    for i in range(panels): out.append(S.piece(f'{name} {i + 1}', cloth, [('a', -k, hem), (0, hem - (k - g) * .10), ('b', k, hem), *hip(1), ('c', g, top), ('d', -g, top), *hip(-1)], at=seam_at + 360 / panels * i, layer=layer))
    for a, b in zip(out, out[1:] + out[:1]): S.sew(a['b-c'], b['d-a'])
    return out


def points(S, B, hose, front, back, n=3, down=2.4, long=1.2):
    """hose (left, right) laced to the front and back of a doublet, `n` points on each quarter; down: cm under the waist"""
    y = B.waist_y - down
    for q, s in zip(hose, (1, -1)):
        a = abs(q.width(y)[0]); f = np.linspace(.04, .92, n)
        for p, side in ((front, -1), (back, 1)): w = p.width(y + .3)[1]; S.lace(q, p, [((s * side * a * t, y), (-side * s * w * (1 - t), y + .3)) for t in f], long)


def waist_seam(S, front, back, gores, kind='seam'):
    """four gores (seam_at=45) under the lower edge of a front and a back from bodice(long=0)"""
    for g, e in zip(gores, (front['h-hL'], back['hR-h'], back['h-hL'], front['hR-h'])): S.sew(g['c-d'], e, kind)


def band(S, B, cloth, on, y, high, round_, layer=3, name='band', at=0., flare=0.):
    """a straight strip closed to a ring (collar, cuff, waistband): edges 'a-b' lower, 'c-d' upper; closed at `at` + 180"""
    k = round_ / 2; p = S.piece(name, cloth, [('a', -k, y), ('b', k, y), ('c', k + flare, y + high), ('d', -k - flare, y + high)], on=on, at=at, layer=layer); S.sew(p['b-c'], p['d-a']); return p


def cone(centre, top, angle0=0., spread=360., steep=None):
    """`where` for things cut from a circle (cloak, cape, crown of a cap): the outline is drawn flat, round the point (0, 0); y up = away from the centre at the front.
    centre: place (cm) of that point over the head or neck, top: how far below it the ring of radius r0 stands is worked out from the opening"""
    def f(W, U, p):
        r = np.hypot(U[:, 0], U[:, 1]); a = np.arctan2(U[:, 0], U[:, 1]); s = np.radians(spread) / p.o.get('sector', 2 * np.pi); s_ = min(1., 1 / s) if steep is None else np.sin(np.radians(steep)); b = a * s + np.radians(angle0); o = np.array(centre, float) * .01
        return o + np.stack([np.sin(b) * r * s_, -r * np.sqrt(max(0, 1 - s_ ** 2)), np.cos(b) * r * s_], 1) * .01
    return f


def collar(S, B, cloth, front, back, layer, high=3., out=0., gap=0., name='collar', fall=0., **o):
    """a band standing on the neckline of bodice(slit=...), open in front where the slit is. high: cm, out: how much longer its upper edge is than its lower one"""
    a, b = length(front.edges['nL-vL']), length(back.edges['nR-nL'] if 'nR-nL' in back.edges else back.edges['nL-nR']); k = a + b / 2
    def stand(W, U, q):                                                                        # round the neck itself, above the shoulders; the two ends come down in front to where the neckline is
        o, Y, e0, e1, ys, R = W.tab['neck']; g = B.neck + 6.28 * (gap or .5 + .55 * layer); y = 5.2 + U[:, 1]; d = np.clip((np.abs(U[:, 0]) - b / 2) / a, 0, 1); X = W.spot('neck', np.clip(y, 4, 12), U[:, 0] / max(g, 2 * k + 2.) + .5, np.full(len(U), g), .3)
        return X + Y * ((y - np.clip(y, 4, 12)) * .01)[:, None] - Y * (.055 * d ** 1.3)[:, None] + e0 * (.030 * d ** 1.3)[:, None]
    p = S.piece(name, cloth, [('e0', -k, 0), ('s0', -b / 2, 0), ('s1', b / 2, 0), ('e1', k, 0), ('t1', k + out / 2, high - .3), (k * .5, high + fall), (0, high + fall), (-k * .5, high + fall), ('t0', -k - out / 2, high - .3)], on='neck', at=180, layer=layer, where=stand, **o)
    bk = 'nR-nL' if 'nR-nL' in back.edges else 'nL-nR'
    S.sew(p['s0-s1'], back[bk]); S.sew(p['e0-s0'], front['nL-vL']); S.sew(p['s1-e1'], front['vR-nR']); return p


def coat(S, B, cloth, layer=3, ease=20., hem=68., flare=7., open_at=9., neck=2.6, back_neck=2.2, shoulder=1.2, armhole=5., belt=None, slope=3.4, gap=3.4, back_belt=None, back_hem=None, back_long=1.3, open_belt=None, open_hem=None, front_belt=None, front_hem=None, name='coat '):
    """an open coat without sleeves, its two fronts hanging free: S.belt(..., over=(left.name, right.name)) ties
    the back in and leaves the fronts alone; the side seams are open for `gap` cm either side of the height `belt`, where the strap goes in. open_at: cm from the middle to a front edge (open_belt, open_hem: the same at the belt and at the hem);
    back_belt, back_hem: half the width of the back under the belt and at the hem (little more under the belt than the body there: small even gathers); front_belt, front_hem: how far from the middle the side edge of a front runs there (a coat cut in at the waist: else it hangs straight from the chest, and he looks as broad as his chest all the way down); back_long: cm the back is longer than the body's (more of it hangs over the belt) -> (left, right, back)"""
    w = B.waist_y; y0 = w - 3 if belt is None else belt; F, K = w + B.front_len + 1.3, w + B.back_len + back_long; sh = B.shoulder / 2 + shoulder; nk = B.neck / 6.283 + neck; ap = B.armpit_y - armhole; df = (B.chest_front - B.chest / 2) / 2
    cf, cb = B.chest / 4 + ease / 4 + df * .7, B.chest / 4 + ease / 4 - df * .7; wf, wb = cf - 3., cb - 2.; hf, hb = max(cf, B.hip / 4 + ease / 4) + 1., max(cb, B.hip / 4 + ease / 4) + 2.
    side = lambda u, m, h: [('uL', u, ap), (m + .8, w + 10), ('bL', m, y0 + gap), ('cL', m, y0 - gap), (h + flare * .35, y0 - 18), ('hL', h + flare, hem)]
    ob = open_at if open_belt is None else open_belt; sf = side(cf, wf, hf) if front_belt is None else [('uL', cf, ap), (front_belt + 1.2, w + 10), ('bL', front_belt, y0 + gap), ('cL', front_belt, y0 - gap), (front_belt * .5 + front_hem * .5 + .8, y0 - 16), ('hL', front_hem, hem)]; f = [('h', open_at + 1.2 if open_hem is None else open_hem, hem - .4), *sf[::-1], (sh - 1.3, ap + 8.5), ('sL', sh, F - slope), ('nL', nk, F), (nk + .1, F - 7), (open_at - .3, F - 19), (ob, w + 2)]
    bk_ = side(cb, wb, hb) if back_belt is None else [('uL', cb, ap), (back_belt + 1.2, w + 10), ('bL', back_belt, y0 + gap), ('cL', back_belt, y0 - gap), (back_belt * .55 + (back_hem or hb + flare) * .45 + .8, y0 - 16), ('hL', back_hem or hb + flare, hem)]
    b = [*bk_[::-1], (sh - .4, ap + 8.5), ('sL', sh, K - slope), ('nL', nk, K), (nk * .62, K - back_neck * .8)]; m = lambda P: [(p[0].replace('L', 'R'), -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in P[::-1]]
    l = S.piece(name + 'front L', cloth, f, at=0, layer=layer, open='middle'); r = S.piece(name + 'front R', cloth, [(p[0], -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in f], at=0, layer=layer, flip=True, open='middle')
    back = S.piece(name + 'back', cloth, [*b, (0, K - back_neck), *m(b), (0, hem - .6)], at=180, layer=layer); back.top = K - back_neck
    for q, s, e in ((l, 'R', ('uR-bR', 'cR-hR')), (r, 'L', ('bL-uL', 'hL-cL'))): S.sew(q['bL-uL'], back[e[0]]); S.sew(q['hL-cL'], back[e[1]])
    S.sew(l['sL-nL'], back['nR-sR']); S.sew(r['sL-nL'], back['sL-nL']); return l, r, back


def shoulder_caps(S, B, cloth, front, back, right, layer=3, ease=17., deep=17., full=1.06, arch=False, name='shoulder cap', **o):
    """two deep caps over the shoulders instead of sleeves: sewn into the whole armhole, widest over the arm, running out to nothing under it. arch: the edge stands `deep` cm down the arm and falls from
    there before and behind to the foot of a deep armhole, instead of hanging lowest over the arm"""
    need = (length(front.edges['uL-sL']) + length(back.edges['sR-uR'])) / 2 * full; hw = B.bicep / 2 + ease / 2; cap = lambda h: [(hw, -h), (hw * .62, -h * .55), (hw * .30, -h * .12), (0, 0)]; lo, hi = 1., 26.
    for _ in range(40): h = (lo + hi) / 2; q = curve(cap(h) + [(0, -99)], [True, False, False, True, True])[0]; lo, hi = (h, hi) if length(q) < need else (lo, h)
    d = max(deep, h + 5) if not arch else deep; lo = [(-hw * .80, -h - (d - h) * .55), (-hw * .42, -d * .97)] if not arch else [(-hw * .80, -d - (h - d) * .70), (-hw * .45, -d - (h - d) * .22)]
    P = [('t', 0, 0), (-hw * .30, -h * .12), (-hw * .62, -h * .55), ('uf', -hw, -h), *lo, (0, -d), *[(-x, y) for x, y in lo[::-1]], ('ub', hw, -h), (hw * .62, -h * .55), (hw * .30, -h * .12)]
    l, r = S.pair(name, cloth, P, on='arm', layer=layer, **o); S.sew(l['t-uf'], front['uL-sL']); S.sew(l['ub-t'], back['sR-uR']); S.sew(r['t-uf'], right['uL-sL']); S.sew(r['ub-t'], back['uL-sL']); return l, r
