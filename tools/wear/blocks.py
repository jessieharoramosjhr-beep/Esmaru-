"""Pattern blocks drawn from a person's measures, to start a set from: everything here returns pieces a tailor can go on working with.
All lengths in cm. Add your own corners by drawing your own outline; these are only the ordinary cuts."""
import numpy as np
import body as BD
from cut import curve, length, even


def bodice(S, B, cloth, layer=2, ease=13., long=36., flare=9., neck=1.0, front_neck=7.5, back_neck=2.4, shoulder=.5, armhole=2.5, waist=0., open_front=False, slope=3.6, name='', slit=0., gape=.25, vent=0., vent_x=.5, side=None, up=1., sides=True, mid_back=False, yoke=0.):
    """front and back in one length from the shoulder to `long` cm below the waist. waist: taken in there (cm all round). side: cm the front is wider than the back on each side, the same at chest and waist, so that both edges of the side seam run alike (without it: as the tape finds them). sides=False: the side seams are left open for a strip between them; mid_back: a corner 'nM' in the middle of the back neckline. up: cm the garment is longer between shoulder and waist than the body (less: it is drawn smooth) open_front: two front halves -> (left, right, back)"""
    w = B.waist_y; hem = w - long; sh = B.shoulder / 2 + shoulder; nk = B.neck / 6.283 + neck; F, K = w + B.front_len + up, w + B.back_len + up; ap = B.armpit_y - armhole; hem = ap - yoke if yoke else hem      # yoke: it ends this many cm under the arm, for linen that is only seen at the neck
    df, dw = (B.chest_front - B.chest / 2) / 2, np.clip((B.waist_front - B.waist / 2) / 2, -2, 2); df, dw = (df, dw) if side is None else (side, side)
    def side_(front):                                                                     # the side seams hang under the arm: whoever has more of the chest in front gets the wider front
        sg = 1 if front else -1; c = B.chest / 4 + ease / 4 + sg * df; wi = B.chest / 4 + ease / 4 - 1. - waist / 4 + sg * dw; hp = max(c + .4, B.hip / 4 + ease / 5)
        if yoke: return [('uL', c, ap), ('hL', c, hem)]
        return [('uL', c, ap), (wi, w + 4), (wi, w - 1), (hp + flare * .30, w - min(22, long * .6)), ('hL', hp + flare, hem)] if long > 26 else [('uL', c, ap), (wi, w + 5), ('hL', wi + (flare * long / 30 if long > 0 else 0), hem)]
    arm = [(sh - 1.4, ap + 7.5), ('sL', sh, F - slope)]; armb = [(sh - .5, ap + 7.5), ('sL', sh, K - slope)]; m = lambda P: [(p[0].replace('L', 'R'), -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in P[::-1]]
    nf, nb = [('nL', nk, F), (nk * .80, F - front_neck * .62)], [('nL', nk, K), (nk * .62, K - back_neck * .8)]
    half = lambda a, n, low, dn, front: [('h', 0, hem - dn), *side_(front)[::-1], *a, *n, ('n', 0, low)]
    bk = half(armb, nb, K - back_neck, .5, False)
    def slits(o):                                                                             # vent: the hem is cut open twice up to this height, for gores
        if not vent: return o
        h, hL = o[0], o[1]; x = hL[1] * vent_x; cut_ = lambda s, y: [('%s1' % s, x + .15, y), ('%s2' % s, x, vent), ('%s3' % s, x - .15, y)]; e = lambda q: h[2] + (hL[2] - h[2]) * (q / hL[1])
        return [h, *[(n_, a_, b_) for n_, a_, b_ in cut_('l', e(x))[::-1]], *o[1:]]
    bk = slits(bk); mb = [q for q in m(bk[1:-1])]; mb = [((q[0].replace('l', 'r') if q[0][0] == 'l' else q[0]), *q[1:]) if len(q) == 3 else q for q in mb]
    back = S.piece(name + 'back', cloth, [*bk[:-1], ('nM', 0, K - back_neck) if mid_back else (0, K - back_neck), *mb], at=180, layer=layer)
    fr = slits(half(arm, nf, F - front_neck, .7, True)); mf = [((q[0].replace('l', 'r') if q[0][0] == 'l' else q[0]), *q[1:]) if len(q) == 3 else q for q in m(fr[1:-1])]
    if open_front:
        l = S.piece(name + 'front L', cloth, fr, at=0, layer=layer); r = S.piece(name + 'front R', cloth, [(p[0], -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in fr], at=0, layer=layer, flip=True); S.sew(l['hL-uL'], back['uR-hR']); S.sew(r['hL-uL'], back['hL-uL']); S.sew(l['sL-nL'], back['nR-sR']); S.sew(r['sL-nL'], back['sL-nL']); return l, r, back
    mid = [(0, F - front_neck)] if not slit else [('vL', gape, F - front_neck), ('v', 0, F - front_neck - slit), ('vR', -gape, F - front_neck)]      # slit: cut open down the breast from the neck, cm
    front = S.piece(name + 'front', cloth, [*fr[:-1], *mid, *mf], at=0, layer=layer); front.neck_y = F - front_neck;
    for q in (front, back): q.vent_y = vent; q.vent_edges = dict(l=('l2-l1', 'l3-l2'), r=('r2-r3', 'r1-r2'))
    if sides: S.sew(front['hL-uL'], back['uR-hR']); S.sew(front['uR-hR'], back['hL-uL'])
    S.sew(front['sL-nL'], back['nR-sR']); S.sew(front['nR-sR'], back['sL-nL']); return front, back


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


# ------------------------------------------------------------------------------------------------ women's dress (docs/research/CASTILIAN-DRESS.md, sections 5 and 7)
def shift(S, B, cloth, ease=8., waist=9., neck=4.4, front_neck=13.6, back_neck=5.3, band_=54., drop=8.2, shoulder=2.5, round_=43., wrist=35., cuff=3., sleeve=9., name='shift '):
    """a woman's shift (camisa): the neck cut wide and drawn up on a narrow band, full straight sleeves gathered into wristbands. Below the waist nothing of it is ever seen, so there it ends (tuck_in);
    waist: cm it is wider there than the body. band_: length of the neckband, drop: cm it lies lower in front than behind; round_: how full the sleeves are over the arm, wrist: at their lower end before gathering, cuff: cm the wristband
    is wider than the wrist, sleeve: cm the sleeves are too long -> front, back, sleeves, wristbands"""
    f, b = bodice(S, B, cloth, layer=1, ease=ease, long=0., flare=0., waist=B.chest + ease - 4 - (B.waist + waist), up=2.2, neck=neck, front_neck=front_neck, back_neck=back_neck, shoulder=shoulder, armhole=3.5, mid_back=True, name=name)
    def ring(W, U, q):                                                                         # round the root of the neck, over the shoulders, sinking in front to where the neckline lies
        o, Y, e0, e1, ys, R = W.tab['neck']; t = U[:, 0] / band_; d = .5 + .5 * np.cos(2 * np.pi * t); X = W.spot('neck', np.full(len(U), 3.), t, np.full(len(U), band_ + 5.), 1.); return X + Y * (U[:, 1] * .01 - .012 - drop * .0082 * d ** 1.4)[:, None] + e0 * (.024 * d ** 1.4)[:, None]
    k = band_ / 2; a = length(f.edges['nL-nR']); c = length(b.edges['nL-nM']) * 2; m = k * a / (a + c)
    n = S.piece(name + 'neckband', cloth, [('a', -k, 0), ('f0', -m, 0), ('f1', m, 0), ('b', k, 0), ('c', k, .9), ('d', -k, .9)], on='neck', at=0, layer=1, where=ring, bend=1.)
    S.sew(n['b-c'], n['d-a'], 'plain'); S.sew(n['f0-f1'], f['nL-nR'], 'plain'); S.sew(n['f1-b'], b['nM-nR'], 'plain'); S.sew(n['a-f0'], b['nL-nM'], 'plain')
    L = B.arm + sleeve - 2.2; hw, cw = round_ / 2, wrist / 2; af, ab = length(f.edges['uL-sL']), length(b.edges['sR-uR']); cap = lambda h: [(hw, -h), (hw * .62, -h * .52), (hw * .30, -h * .10), (0, 0)]; lo, hi = 1., 26.
    for _ in range(40): h = (lo + hi) / 2; q = curve(cap(h) + [(0, -99)], [True, False, False, True, True])[0]; lo, hi = (h, hi) if length(q) < (af + ab) / 2 * 1.02 else (lo, h)
    P = [('t', 0, 0), (-hw * .30, -h * .10), (-hw * .62, -h * .52), ('uf', -hw, -h), ('cf', -cw, -L), ('cb', cw, -L), ('ub', hw, -h), (hw * .62, -h * .52), (hw * .30, -h * .10)]; l, r = S.pair(name + 'sleeve', cloth, P, on='arm', layer=1); cuffs = []
    for s, q, e in ((l, 'L', ('uL-sL', 'sR-uR')), (r, 'R', ('sR-uR', 'uL-sL'))):
        S.sew(s['uf-cf'], s['cb-ub'], 'felled'); S.sew(s['t-uf'], f[e[0]], 'felled'); S.sew(s['ub-t'], b[e[1]], 'felled'); w = (B.wrist + cuff) / 2; c = S.piece(name + 'wristband ' + q, cloth, [('a', -w, -L - 2.2), ('b', w, -L - 2.2), ('c', w, -L), ('d', -w, -L)], on='arm' + q, layer=1, bend=2.); S.sew(c['b-c'], c['d-a'], 'plain'); S.sew(c['c-d'], s['cf-cb'], 'plain'); cuffs.append(c)
        S.belt(B.O[BD.ARM[q][3], 1] * 100 + 2.6, 3.4, press=300., layers=(1, 1), on='arm' + q)          # buttoned: the band stays on the wrist and does not slide over the hand
    return f, b, (l, r), cuffs




def sleeve_points(front, back, at=(.50, .72, .90)):
    """pairs of worked holes along the upper half of both armholes, where a pair of sleeves is tied on for church and winter -> places for solids.eyelets"""
    out = []
    for p in (front, back):
        for e, s in (('uL-sL', 1), ('sR-uR', -1)):
            q = p.edges[e]; q = q if s > 0 else q[::-1]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
            for t in at:
                for k in (-.55, .55): v = t * d[-1] + k; c = np.array([np.interp(v, d, q[:, 0]), np.interp(v, d, q[:, 1])]); g = np.array([np.interp(v + .2, d, q[:, 0]), np.interp(v + .2, d, q[:, 1])]) - c; n = np.array([g[1], -g[0]]); n = n / np.linalg.norm(n) * np.sign(-c[0] * n[0] or 1); out.append((p.name, *(c + n * 1.0)))
    return out


def tuck_in(S, under, over):
    """the shift ends in the waist seam of the gown over it. In truth it reaches to the calf and its weight keeps it down; cut off here (nobody sees more of it) it would ride up and bunch behind the lacing"""
    for a, b in zip(under, over):
        for e in ('h-hL', 'hR-h'): S.sew(a[e], b[e], 'plain', hidden=True)


def saya(S, B, cloth, hem=8., wide=256., layer=2, ease=3.5, waist=5., neck=3.5, front_neck=10.5, back_neck=5., shoulder=.6, armhole=3.4, up=1.4, open_to=1.2, gap=1.4, step_=2.3, front_full=1.2, back_full=2.0, seat=26., letout=None, seam_down=0., folds=11, name='gown '):
    """a servant's gown: close at shoulders, breast and ribs, laced in front with one cord over the shift, no sleeves; its skirt of four gores sewn on at the waist, nearly flat in front, in deep folds behind.
    ease: cm over the breast before it is laced, waist: the same at the waist; open_to: cm above the waist where the opening ends, gap: how far apart the lacing holds the two edges, step_: cm from eyelet to
    eyelet; seat: cm the skirt is wider over the hips behind than they are, so that its folds begin at the waist; letout: (cloth, cm) a strip of the unfaded cloth from inside the seam that shows at each side since it was let out; seam_down: height of a seam right round the skirt (cut down from a longer one)
    -> front, back, gores, heights of the eyelets"""
    w = B.waist_y; slit = B.front_len + up - front_neck - open_to; d = letout[1] / 2 if letout else 0.
    f, b = bodice(S, B, cloth, layer=layer, ease=ease - 4 * d, long=0., flare=0., waist=B.chest + ease - 4 - (B.waist + waist), neck=neck, front_neck=front_neck, back_neck=back_neck, shoulder=shoulder, armhole=armhole, slit=slit, gape=gap * .5, up=up, name=name, sides=not letout)
    ys = np.arange(f.neck_y - 1.2, w + open_to + 1.2, -step_); S.lace(f, f, [((.9, y), (-.9, y)) for y in ys], gap + 1.6)
    top, k = w, wide / 8; tops = [length(p.edges['h-hL']) for p in (f, b, b, f)]; g = []
    for i, (t, full) in enumerate(zip(tops, (front_full, back_full, back_full, front_full))):
        a = t * full / 2; hk = (B.hip + (seat if full == back_full else seat * .35)) / 8; kk = k * (1.10 if full == back_full else .90); at_ = lambda y: a + (kk - a) * (top - y) / (top - hem); hy = B.hip_y; hp = lambda s: [] if at_(hy) >= hk else [(s * (a + (hk - a) * .62), top - (top - hy) * .42), (s * hk, hy), (s * max(hk + 1, at_(hy - 14)), hy - 14)][::1 if s < 0 else -1]
        q = S.piece(f'{name}gore {i + 1}', cloth, [('a', -kk, hem), (0, hem - (kk - a) * .09), ('b', kk, hem), *hp(1), ('c', a, top), ('d', -a, top), *hp(-1)], at=45 + 90 * i, layer=layer, folds=folds); g.append(q)
        if seam_down: x = q.width(seam_down)[1]; q.line([(-x, seam_down), (0, seam_down - (kk - a) * .07), (x, seam_down)], 'seam', smooth=True)
    S.sew(g[1]['b-c'], g[2]['d-a']); S.sew(g[3]['b-c'], g[0]['d-a'])
    strip = {}
    if not letout: S.sew(g[0]['b-c'], g[1]['d-a']); S.sew(g[2]['b-c'], g[3]['d-a'])
    else:
        tx = next(p[1] for p in f.outline if p[0] == 'uL'); tb = next(p[1] for p in b.outline if p[0] == 'uL'); el = lambda *q: sum(length(a.edges[e]) for a, e in q) / len(q); lo, hi = top - el((g[0], 'b-c'), (g[1], 'd-a')), top + el((f, 'hL-uL'), (b, 'uR-hR')); at = 360 * (tx + d) / (2 * (tx + tb) + 4 * d)
        for s, q in ((1, 'L'), (-1, 'R')):                                                      # x > 0 lies further round to the left: behind on the left side, in front on the right
            p = S.piece(name + 'let out ' + q, letout[0], [('a', -d, lo), ('b', d, lo), ('m', d, top), ('c', d, hi), ('e', -d, hi), ('n', -d, top)], at=s * at, layer=layer, folds=folds); p.line([(0, lo), (0, hi)], 'seam'); strip[q] = p
            fr, bk = (('e-n', 'n-a'), ('m-c', 'b-m')) if s > 0 else (('m-c', 'b-m'), ('e-n', 'n-a')); S.sew(p[fr[0]], f['hL-uL' if s > 0 else 'uR-hR']); S.sew(p[bk[0]], b['uR-hR' if s > 0 else 'hL-uL']); S.sew(p[fr[1]], g[0 if s > 0 else 3]['b-c' if s > 0 else 'd-a']); S.sew(p[bk[1]], g[1 if s > 0 else 2]['d-a' if s > 0 else 'b-c'])
    # edge to edge round the ring: cloth that overlaps before it is sewn ends in a hard ridge at the seam
    ring = [g[0], *([strip['L']] if strip else []), g[1], g[2], *([strip['R']] if strip else []), g[3]]; wd = [(lambda q: q[1] - q[0])(p.width(hem + 4.)) for p in ring]; run = np.cumsum([0] + wd)
    for p, v, x in zip(ring, wd, run): p.o['low'] = (x + v / 2) / run[-1] * 360; p.o['low'] -= 360 * (p.o['low'] - p.at > 180); p.at = p.at if p in strip.values() else p.o['low']
    waist_seam(S, f, b, g); return f, b, g, ys


def apron(S, B, cloth, y, gores, to=None, layer=3, wide=68., long=78., front=44., high=2.8, ease=3.5, name='apron'):
    """one width of coarse linen gathered into a band that goes right round and is tied behind, under the girdle; y: height of the band's lower edge. Its sides are the woven edges.
    to: (front, back) of the gown it is tied over: the band stays where it was tied -> the cloth, the band"""
    k = (B.waist + ease) / 2; b = S.piece(name + ' band', cloth, [('a', -k, y), ('p', -front / 2, y), ('q', front / 2, y), ('b', k, y), ('c', k, y + high), ('d', -k, y + high)], at=0, layer=layer); S.sew(b['b-c'], b['d-a'], 'plain')
    if to:
        v = y + high * .7 + .5; q = [p.width(v) for p in to]; all_ = sum(c[1] - c[0] for c in q)
        for i, p in enumerate(to): S.lace(b, p, [((((.5 * i + x / all_ + .5) % 1 - .5) * 2 * k, y + high * .7), (x, v)) for x in np.linspace(q[i][0] + 1, q[i][1] - 1, 13)], .8)
    a = S.piece(name, cloth, [('a', -wide / 2, y - long), ('b', wide / 2, y - long), ('c', wide / 2 - 1, y), ('d', -wide / 2 + 1, y)], at=0, layer=layer, folds=0, skirt=lambda v: sum((lambda q: q[1] - q[0] if q else 0)(p.width(max(v, 9.))) for p in gores)); S.sew(a['c-d'], b['p-q'], 'seam')
    for x in (-wide / 6, wide / 6): a.line([(x, y - 2), (x, y - long + 1)], 'fold', width=5, height=.5)       # it lay folded in a chest
    for v in (.36, .70): a.line([(-wide / 2, y - long * v), (wide / 2, y - long * v)], 'fold', width=5, height=.5)
    return a, b
