"""What Ndambi has on when she comes ashore, 1495: her own cloth, the one thing she kept (docs/research/NDAMBI-AND-YUSUF.md, "Cloth").

Two wrappers of cotton woven in strips and sewn edge to edge, undyed with thin faded indigo lines [S, Cadamosto; the Tellem cloths]. The strips lie round the body: four or five of them, each a span wide, are as high as
she is from waist to shin [G]. The lower one goes round her once and half again and is held by its own rolled edge. The upper goes round under the right arm and its two corners are knotted on the left shoulder; she wears it
always [B]. A torn strip of the same is wound round her hair. Barefoot; no jewellery, no amulets: they were cut off [B]. Darned by her. The sea has dried in it: salt at the hems."""
from cut import Fabric
import solids, numpy as np
WHO = 'ndambi'
FINE = .72
JSON = {'sweat': .25, 'salt': 1.0}
LAYERS = [('wrap under', 'wrap over', 'wrap under', 1.2), ('lower', 'upper', 'lower', 1.2)]
CLOSED, SKIN_TO = (.40, 1.24), .020


def cut(S, B):
    cot = Fabric('strip-woven cotton', 'strip', dye=(.385, .318, .222), dye2=(.058, .088, .165), wear=.45, hem=.5, mend=.32, trans=.18)
    w = B.waist_y; S.still = True
    # the lower: laid round from her left side across the front, right, behind, back to her left (under), and from there once more across the front (over). Its free edge hangs before the right thigh
    top, hem = w - 1., 25.; hip = B.hip + 7.; wa = B.waist + 13.; y1 = B.hip_y + 3
    def half(share, y):   # half the width of a piece that covers `share` of the way round, at height y
        g = np.interp(y, [hem, B.knee_y, y1, w - 9, top], [hip + 11., hip + 6., hip, (hip + wa) / 2 + 3., wa]); return g * share / 2
    S.part('lower'); H = lambda q: float(half(1., q))
    for name, at in (('wrap under', 0), ('wrap behind', 180)):
        k = lambda q: H(q) / 2; p = S.piece(name, cot, [('a', -k(hem), hem), ('b', k(hem), hem), (k(B.knee_y), B.knee_y), (k(y1), y1), (k(w - 9), w - 9), ('c', k(top), top), ('d', -k(top), top), (-k(w - 9), w - 9), (-k(y1), y1), (-k(B.knee_y), B.knee_y)], on='torso', at=at, layer=1, part='lower')
        if at: back = p
        else: under = p
    S.sew(under['b-c'], back['d-a'], hidden=True); S.sew(under['d-a'], back['b-c'], hidden=True)
    k = lambda q: H(q) / 2 + .6; e = lambda q: -H(q) / 2 * np.interp(q, [hem, top], [.62, .30])                 # where the free edge runs: it slants, as a cloth pulled up at the waist does
    over = S.piece('wrap over', cot, [('a', e(hem), hem + 1.2), ('b', k(hem), hem - .2), (k(B.knee_y), B.knee_y), (k(y1), y1), (k(w - 9), w - 9), ('c', k(top), top), ('d', e(top), top)], on='torso', at=0, layer=2, part='lower')
    S.sew(over['b-c'], back['d-a'], hidden=True)
    for p, n, s in ((back, 12, 1), (over, 9, 2)): p.gathers('c-d', n, (6., 20.), 2.4, 11., (0, -1), s)
    S.belt(top - 1.2, 2.6, press=900., layers=(1, 2))
    S.solid(solids.rolled, top - .4, cot, 'lower', thick=13., tuck=(28, 9.))
    # the upper: front and back, open at neither side; its two upper corners go into the knot
    S.part('upper'); F, K = w + B.front_len + 1.5, w + B.back_len + 1.5; ap = B.armpit_y; df = (B.chest_front - B.chest / 2) / 2; E_ = 13.; cf, cb = B.chest / 4 + E_ / 4 + df, B.chest / 4 + E_ / 4 - df; low = B.hip_y + 1.; hf = max(cf, B.hip / 4 + 4.2)
    nk, sh = 6.4, 15.6                                                                                 # the corner of the cloth between neck and shoulder, before it is drawn together
    front = S.piece('upper front', cot, [('hR', -hf - .8, low - 1.5), ('hL', hf + .8, low), (cf - .6, w + 1), ('uL', cf, ap - 3.5), (sh + .2, ap + 7), ('sL', sh, F - 3.2), ('nL', nk, F - .4), (2.0, F - 6.6), (-5.5, F - 13.2), ('uR', -cf + .2, ap - .6), (-cf + .6, w + 1)], on='torso', at=0, layer=3)
    back_ = S.piece('upper back', cot, [('hL', hf + .8, low - 1.5), ('hR', -hf - .8, low), (-cb + .6, w + 1), ('uR', -cb, ap - 3.5), (-sh - .2, ap + 7), ('sR', -sh, K - 3.2), ('nR', -nk, K - .4), (-2.0, K - 6.), (5.5, K - 11.5), ('uL', cb - .2, ap - .6), (cb - .6, w + 1)], on='torso', at=180, layer=3)
    for p in (front, back_): p.o['hem'] = .5
    S.sew(front['hL-uL'], back_['hR-uR'], hidden=True); S.sew(front['uR-hR'], back_['uL-hL'], hidden=True)
    a = 2.7; knot = S.piece('upper knot', cot, [('a', -a, -1.4), ('b', a, -1.4), ('c', a, 1.4), ('d', -a, 1.4)], on='armL', at=0, layer=3, raw=True, where=lambda W, U, p: shoulder(B, U))
    S.sew(front['sL-nL'], knot['a-b'], 'plain', hidden=True, turn=False); S.sew(back_['sR-nR'], knot['c-d'], 'plain', hidden=True)
    for p, ed in ((front, 'sL-nL'), (back_, 'sR-nR')): p.gathers(ed, 8, (5., 17.), 2.6, 9., (-.45 if p is front else .45, -.9), 5)


def shoulder(B, U):
    """over the top of the left shoulder: x along from the neck outwards, y from front to back"""
    o = B.O[13] * [1, 0, 1]; c = np.array([.105, (B.shoulder_y + 4.8) / 100, B.O[3][2] - .002]); return c + np.stack([U[:, 0] * .01, -.0015 * U[:, 1] ** 2 * .1 - U[:, 0] * .002, -U[:, 1] * .01], 1)
