"""What Ndambi has on when she comes ashore, 1495: her own cloth, the one thing she kept (docs/research/NDAMBI-AND-YUSUF.md, "Cloth").

Two wrappers of cotton woven in strips and sewn edge to edge, undyed with thin faded indigo lines [S, Cadamosto; the Tellem cloths]. The strips lie round the body: four or five of them, each a span wide, are as high as
she is from waist to shin [G]. The lower one goes round her once and half again and is held by its own rolled edge. The upper goes round under the right arm, close above the bust, and its corners
are tied on the left shoulder; she wears it always [B]. A torn strip of the same is wound round her hair. Barefoot; no jewellery, no amulets: they were cut off [B]. Darned by her. The sea has dried in it: salt at the hems."""
from cut import Fabric
import solids, numpy as np
WHO = 'ndambi'
FINE = .72
JSON = {'sweat': .25, 'salt': 1.0}
CLOSED, SKIN_TO = (.40, 1.22), .020


def cut(S, B):
    cot = Fabric('strip-woven cotton', 'strip', dye=(.385, .318, .222), dye2=(.058, .088, .165), wear=.45, hem=.5, mend=.32, trans=.18)
    w = B.waist_y; S.still = True; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends')
    # the lower: from her left side (under) across the front, round the right, behind, back to her left, and once more across the front (over). Its free edge hangs before the right thigh
    top, hem = w - 1., 25.; hip = B.hip + 5.; wa = B.waist + 6.; y1 = B.hip_y + 3
    H = lambda q: float(np.interp(q, [hem, B.knee_y, y1, w - 9, top], [hip + 7., hip + 3., hip, (hip + wa) / 2 + 3., wa]))      # all the way round, at height q
    k = lambda q: H(q) / 4; side = lambda sg, d=0.: [(sg * (k(q) - d), q) for q in (B.knee_y, y1, w - 9)][::1 if sg > 0 else -1]
    S.part('lower')
    under = S.piece('wrap under', cot, [('a', -k(hem), hem), ('b', k(hem) - 3, hem), *side(1, 3.), ('c', k(top) - 3, top), ('d', -k(top), top), *side(-1)], on='torso', at=0, layer=1)
    back = S.piece('wrap behind', cot, [('a', -k(hem), hem), ('b', k(hem), hem), *side(1), ('c', k(top), top), ('d', -k(top), top), *side(-1)], on='torso', at=180, layer=1)
    S.sew(under['d-a'], back['b-c'], hidden=True)                                                      # her right side
    e = lambda q: -k(q) * np.interp(q, [hem, top], [.60, .30])                                         # where the free edge runs: it slants, as a cloth pulled up at the waist does
    over = S.piece('wrap over', cot, [('a', e(hem), hem + 1.4), ('b', k(hem), hem - .2), *side(1), ('c', k(top), top), ('d', e(top), top)], on='torso', at=0, layer=2)
    S.sew(over['b-c'], back['d-a'], hidden=True)                                                       # her left side
    for p, n, s in ((back, 12, 1), (over, 9, 2)): p.gathers('c-d', n, (6., 20.), 2.4, 11., (0, -1), s)
    S.belt(top - 1.2, 3., press=700., layers=(1, 2))                                                   # rolled over at the waist and tucked in. It is narrower than her hips, so it cannot slip off
    # the upper: round her under the right arm, close above the bust, its two corners tied together on the left shoulder
    S.part('upper'); F, K = w + B.front_len + 1.2, w + B.back_len + 1.2; ap = B.armpit_y; low = w - 19.; cf, cb = B.chest_front / 2 + 1.6, (B.chest - B.chest_front) / 2 + 1.6; nk, sh = B.neck / 6.283 + .8, B.shoulder / 2 - 1.
    hf = lambda q, c: float(np.interp(q, [low, w - 6, w + 4, ap - 4], [B.hip / 4 + 4.4, c - .4, c - .6, c])); sd = lambda sg, c: [(sg * hf(w - 6, c), w - 6), (sg * hf(w + 4, c), w + 4)]
    front = S.piece('upper front', cot, [('hR', -hf(low, cf), low), ('hL', hf(low, cf), low), *sd(1, cf), ('uL', cf, ap - 4.), (sh - .6, ap + 7), ('sL', sh, F - 3.6), ('nL', nk, F), (nk - 4.6, F - 5.6), (-5.5, F - 9.6), (-14.5, F - 13.), ('uR', -cf, ap - 2.6), *sd(-1, cf)[::-1]], on='torso', at=0, layer=3)
    behind = S.piece('upper behind', cot, [('hL', hf(low, cb), low - .6), ('hR', -hf(low, cb), low - .6), *sd(-1, cb), ('uR', -cb, ap - 4.), (-sh + .4, ap + 7), ('sR', -sh, K - 3.6), ('nR', -nk, K), (-nk + 4.4, K - 5.2), (5.5, K - 10.5), (13., K - 14.5), ('uL', cb, ap - 2.6), *sd(1, cb)[::-1]][::-1], on='torso', at=180, layer=3)
    S.sew(front['hL-uL'], behind['uR-hR'], hidden=True); S.sew(front['uR-hR'], behind['hL-uL'], hidden=True); S.sew(front['sL-nL'], behind['nR-sR'], 'plain', hidden=True)
    S.belt(ap + 1.2, 4.2, press=160., layers=(3, 3), tilt=.16)
    front.gathers('sL-nL', 7, (6., 20.), 2.8, 9., (-.5, -.86), 3); behind.gathers('nR-sR', 7, (6., 17.), 2.8, 9., (.45, -.9), 4)
