#!/usr/bin/env python3
"""Where the muscles of each face sit, read off the heads themselves, for the studio (source/studio/12-muscles.js).
   python3 tools/photo/landmarks.py          writes game/studio/faces.json (one line a head, metres in rest space: x to their left < 0, y up, front of the face at the smallest z)
A head tells it by its own shape and by its six shapes: where a smile moves most are the corners of the mouth, where the lids meet the eyes, where 'brow in' moves most the inner ends of the brows."""
import json, glob, os, sys
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game')
def head(js, bn, skin, n):
    b = np.frombuffer(open(bn, 'rb').read(), np.uint8)[skin[0]:skin[0] + skin[1]].reshape(-1, 48); P = b[:, :12].copy().view(np.float32).reshape(-1, 3); m = b[:, 28:40].copy().view(np.int8).astype(np.float32).reshape(-1, 12) / 127.
    K = b[:, 40:44] / 255.; return P, m, K
def marks(P, m, K, eyes, lip, hd):
    ex = abs(eyes[1][0] - eyes[0][0]) / 2; ey = (eyes[0][1] + eyes[1][1]) / 2; ez = (eyes[0][2] + eyes[1][2]) / 2; L = {'head': [round(v, 5) for v in hd]}
    f = P[:, 2] < ez + .035; f &= (P[:, 1] > lip[1] - .09) & (P[:, 1] < ey + .10) & (np.abs(P[:, 0]) < .085)
    out = f & (K[:, 0] > -1)
    def front(x, y, r=.004, u=1.):   # the skin in front at (x, y)
        d = np.hypot(P[:, 0] - x, (P[:, 1] - y) * u); q = out & (d < r)
        while not q.any(): r *= 1.4; q = out & (d < r)
        return float(P[q, 2].min())
    # corners of the mouth: the smile moves them most
    s = np.linalg.norm(m[:, 4:7], axis=1); c = []
    for sd in (-1, 1):
        q = f & (P[:, 0] * sd > .012) & (np.abs(P[:, 1] - lip[1]) < .02) & (P[:, 2] < lip[2] + .03); w = np.where(q, s, 0) ** 6; c.append((P * w[:, None]).sum(0) / w.sum())
    cx = (abs(c[0][0]) + abs(c[1][0])) / 2; my = (c[0][1] + c[1][1]) / 2
    # the line between the lips: where the jaw takes the lower one down and leaves the upper
    q = f & (np.abs(P[:, 0]) < .006) & (np.abs(P[:, 1] - lip[1]) < .014) & (P[:, 2] < lip[2] + .010); jy = m[q, 2]; Y = P[q, 1]; lo = Y[jy < -.12]; up = Y[jy > -.05]; line = float((lo.max() + up.min()) / 2) if len(lo) and len(up) else lip[1]
    line = float(np.clip(line, lip[1] - .008, lip[1] + .008)); L['mouth'] = [round(float(v), 4) for v in (cx, my, (c[0][2] + c[1][2]) / 2)]; L['line'] = round(line, 4)
    mid = lambda a, b, n=60: [(y, front(0, y, .003)) for y in np.linspace(a, b, n)]
    nose = min(mid(line + .012, ey - .008), key=lambda t: t[1]); L['nose'] = [0, round(float(nose[0]), 4), round(nose[1], 4)]
    prof = mid(line - .055, line - .016); chin = min(prof, key=lambda t: t[1] + abs(t[0] - (line - .036)) * .12); L['chin'] = [0, round(float(chin[0]), 4), round(chin[1], 4)]
    wy = nose[0] - .003; wx = ex * .50; L['wing'] = [round(wx, 4), round(float(wy), 4), round(float(front(wx, wy)), 4)]
    b = np.abs(m[:, 9]); q = f & (P[:, 1] > ey) & (P[:, 1] < ey + .05); w = np.where(q & (P[:, 0] > 0), b, 0) ** 6; bi = (P * w[:, None]).sum(0) / w.sum(); L['browIn'] = [round(ex * .46, 4), round(float(bi[1] - .001), 4), round(float(front(ex * .46, bi[1] - .001)), 4)]
    b = np.abs(m[:, 7]); w = np.where(q & (P[:, 0] > 0), b, 0) ** 6; bm = (P * w[:, None]).sum(0) / w.sum(); L['brow'] = [round(ex * 1.02, 4), round(float(bi[1] + .002), 4), round(float(front(ex * 1.02, bi[1] + .002)), 4)]; L['browOut'] = [round(ex * 1.52, 4), round(float(bi[1] - .001), 4), round(float(front(ex * 1.52, bi[1] - .001)), 4)]
    L['eye'] = [round(ex, 4), round(ey, 4), round(ez, 4), round(eyes[0][3], 4)]; r = eyes[0][3]
    L['lidUp'] = [round(ex, 4), round(ey + r * .42, 4), round(float(front(ex, ey + r * .42)), 4)]; L['lidLow'] = [round(ex, 4), round(ey - r * .48, 4), round(float(front(ex, ey - r * .48)), 4)]
    ax = ex * 1.12; ay = (ey + my) / 2 + .002; L['cheek'] = [round(ax, 4), round(ay, 4), round(float(front(ax, ay)), 4)]; hx = cx * 1.35; L['hollow'] = [round(hx + .012, 4), round(my + .006, 4), round(float(front(hx + .012, my + .006)), 4)]
    jx = cx + .030; jy2 = my - .012; q = (np.abs(P[:, 1] - jy2) < .008) & (P[:, 0] > 0) & (P[:, 2] < ez + .075) & (P[:, 2] > ez + .03); L['jaw'] = [round(float(P[q, 0].max()), 4) if q.any() else round(jx, 4), round(jy2, 4), round(ez + .052, 4)]
    fy = ey + .058; L['fore'] = [round(ex * .35, 4), round(fy, 4), round(float(front(ex * .35, fy)), 4)]
    return L
out = {}
G = lambda *a: os.path.join(ROOT, 'characters', *a)
for f in sorted(glob.glob(G('people', '*.json'))):
    J = json.load(open(f))
    if 'eyes' not in J: continue
    n = os.path.basename(f)[:-5]; P, m, K = head(J, f[:-5] + '.bin', J['blocks']['skin'], J['head']); out[n] = marks(P, m, K, J['eyes'], J['lipM'], J['origins'][2])
J = json.load(open(G('lisuna', 'lead.json'))); bl = J['blocks'].get('skin') or J['blocks'].get('head') or list(J['blocks'].values())[0]; P, m, K = head(J, G('lisuna', 'lead.bin'), bl, 0); out['lisuna'] = marks(P, m, K, J['eyes'], [.014, 1.441, -.070, .018], J['origins'][2])
os.makedirs(os.path.join(ROOT, 'studio'), exist_ok=True); open(os.path.join(ROOT, 'studio', 'faces.json'), 'w').write('{\n' + ',\n'.join('"%s":%s' % (k, json.dumps(v, default=lambda o: round(float(o), 4), separators=(',', ':'))) for k, v in out.items()) + '\n}\n'); print(len(out), 'heads')
if '-v' in sys.argv:
    for k, v in out.items(): print(k, v)
