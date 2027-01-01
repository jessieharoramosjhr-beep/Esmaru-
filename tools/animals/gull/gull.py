"""The yellow-legged gull of these shores (Larus michahellis atlantis, gaviota patiamarilla), from numbers to files:
    cd tools/animals/gull && python3 -B gull.py ../../../game/characters/animals     # about a minute. --shape: only the models
It writes gull.json, gull.bin, gull-adult.jpg, gull-young.jpg, gull-relief.jpg. The game side is source/main/055zzzzzzzzt2-gulls.js (HH.gull16).

A gull's wing has nearly the turnstone's proportions, 2.8 times as large. So it is built by the turnstone's own builder (../turnstone) in the turnstone's size, with everything that makes it a gull laid over
that: the rings of its body, the folded wing, every feather's place and colours, bill, eye, webbed feet; SIZE brings it to life size in the shader. Measured on a side view from the islands (docs/research/GULLS.md,
"How it was measured"): px and py below are read off that picture, .65 mm each, px from the bill to the tail, py from above down, the ground at 530, the feet at 390. No photograph goes in."""
import sys, os, json, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'turnstone'))
import shape as S, paint as P, mesh as M
from paint import C, sm, mix, noise, feather, outline, splat, rect, metric
SIZE = 2.8; ALL = (S, P, M)
def put(**k):
    """the same name in all three of the turnstone's files"""
    for n, v in k.items():
        for m in ALL: setattr(m, n, v)
OX, OY = 230., 220.                                     # the builder's grid has its feet at 620 and its ground at 750
K = .00065 / SIZE; zz = lambda px: (np.asarray(px, float) - 620) * K; yy = lambda py: (750 - np.asarray(py, float)) * K
g = lambda a: np.asarray(a, float) + np.array([OX, OY])    # points read off the picture
# ---------------------------------------------------------------- the shape
# rings from the root of the tail to the bill: back point, belly point, half the width in mm (life size), how square
R_ = np.array([
 [690, 322, 695, 362, 9, 2], [668, 306, 674, 371, 17, 2], [640, 290, 645, 382, 26, 2], [600, 270, 605, 393, 36, 2.05], [555, 250, 558, 403, 46, 2.1], [505, 228, 505, 410, 54, 2.15], [460, 210, 455, 413, 59, 2.2],
 [420, 197, 405, 407, 62, 2.2], [385, 184, 355, 393, 62, 2.2], [360, 172, 308, 368, 60, 2.15], [345, 160, 268, 334, 56, 2.1], [338, 147, 236, 295, 51, 2.05], [334, 133, 212, 253, 45, 2], [331, 119, 199, 214, 39, 2], [329, 106, 199, 184, 34.5, 2],
 [325, 93, 207, 162, 31, 2], [317, 79, 214, 147, 29, 2], [305, 67, 218, 138.5, 28, 2], [288, 57.5, 220, 133.5, 27, 2], [270, 53, 220.5, 131, 26, 2], [252, 54, 219.5, 129.5, 24.3, 2], [236, 61, 218, 128.5, 21, 2], [222, 73, 216, 127.5, 16.5, 2],
 [212, 85, 213.5, 127, 12, 2], [204, 96, 210, 126.5, 8.6, 2]])
R_[:, [0, 2]] += OX; R_[:, [1, 3]] += OY; R_[:, 4] /= SIZE
S.LAID, S.BODY = R_, R_.copy(); S._t = np.linspace(0, len(R_) - 1, 4001); _b = S.catmull(R_, S._t)
S._len = np.r_[0, np.cumsum(.5 * (np.hypot(np.diff(_b[:, 0]), np.diff(_b[:, 1])) + np.hypot(np.diff(_b[:, 2]), np.diff(_b[:, 3]))) + .25 * np.hypot(np.diff(_b[:, 0] + _b[:, 2]), np.diff(_b[:, 1] + _b[:, 3])))]; S._len /= S._len[-1]
def body(s, th):
    gx, gy, x = S._on(R_, s, th); x = x * .001; gx_, gy_ = gx - OX, gy - OY
    # the brow stands over the eye and makes the gull's stern look; the cheek is full; a flat crown
    x = x * (1 + .10 * np.exp(-((gx_ - 250) / 26) ** 2 - ((gy_ - 74) / 7) ** 2) - .07 * np.exp(-((gx_ - 255) / 15) ** 2 - ((gy_ - 87) / 9) ** 2) + .05 * np.exp(-((gx_ - 272) / 26) ** 2 - ((gy_ - 104) / 14) ** 2)); return np.stack([x, yy(gy), zz(gx)], -1)
# the folded wing: its upper edge on the back, its lower edge on the flank; px, py, mm from the middle, for both
WING = np.array([[338, 163, 7, 259, 284, 59], [385, 175, 3.5, 284, 338, 65], [440, 191, 2, 345, 376, 67.5], [500, 208, 1.2, 415, 394, 65.5], [560, 230, .9, 485, 393, 59], [620, 258, .9, 560, 382, 49], [680, 285, 1.4, 630, 368, 37.5],
 [735, 310, 2.4, 700, 358, 26], [795, 333, 4, 780, 356, 15], [860, 359, 6, 858, 366, 9]], float)
WING[:, [0, 3]] += OX; WING[:, [1, 4]] += OY; WING[:, [2, 5]] /= SIZE
put(K=K, zz=zz, yy=yy, body=body, LAID=S.LAID, BODY=S.BODY, L1=.0320, L2=.0238, HIP=(.0098, .0440, .0035), head=lambda a, b: (np.asarray(a, float), np.asarray(b, float)), beak=lambda a, b: (np.asarray(a, float), np.asarray(b, float)), EYE=(257. + OX, 85.5 + OY))
S.WING = WING; S.SKULL = (0., float(yy(96 + OY)), float(zz(290 + OX)))
def feathers():
    """kind, where its root lies (seen from the side), how it points (degrees below the wing's own line), long, wide (mm in the builder's size), how high it lies over the others, which of its kind"""
    F = []; R = np.random.RandomState(12); j = lambda v: (R.rand() - .5) * v; at = lambda x, y: (x + OX, y + OY)
    for i, tip in enumerate([853, 831, 807, 784, 762, 742]): F.append(('prim', *at(640 - i * 4, 326 - i * 2), -1 + i * 1.2, (tip - 640 + i * 4) * .65 / SIZE, 11, .12 + .12 * i, i))
    for i in range(8): F.append(('sec', *at(430 + i * 26, 374 - i * 3), 4 - i, 40, 13, .35 + .02 * i, 0))
    for i, (px, py, L, W) in enumerate([(610, 346, 27, 15), (598, 330, 30, 16.5), (584, 312, 33, 17), (572, 294, 34, 17), (560, 276, 33, 16.5), (552, 260, 30, 15.5)]): F.append(('tert', *at(px, py), 2 + i * .8, L, W, 1.0 + i * .28, i))
    for i in range(11): F.append(('great', *at(322 + i * 27 + j(5), 346 + 14 * np.sin(i / 10 * 3.1) - i * 2 + j(4)), 24 - i * 2 + j(5), 23 + j(2.5), 13.5 + j(1.2), 1.5 + .04 * (10 - i), i))
    for i in range(11): F.append(('med', *at(300 + i * 27 + j(5), 312 + 10 * np.sin(i / 10 * 3.1) - i * .6 + j(4)), 22 - i * 1.5 + j(5), 16 + j(1.5), 12 + j(1), 2.0 + .04 * (10 - i), i))
    for r in range(-2, 0):   # under the shoulder's feathers: what shows between them and the wing is grey, not the white of the flank
        for i in range(11): F.append(('less', *at(322 + i * 25 + (r % 2) * 12 + j(5), 188 - r * 21 + i * 4.2 + j(4)), 18 - i * .8 + j(5), 13 + j(1), 12 + j(1), 2.3, i))
    for r in range(3):
        for i in range(10): F.append(('less', *at(274 + i * 26 + r * 12 + j(6), 284 - r * 20 - i * 1.0 + j(5)), 22 - i * 1.4 + j(6), 11.5 + j(1.5), 9.6 + j(1), 2.4 + r * .2 + .03 * (9 - i), i))
    for r in range(8):
        n = [8, 8, 8, 8, 8, 8, 8, 8][r]
        for i in range(n): f = i / (n - 1); a = .02 + f * (.40 - r * .004) + (r % 2) * .024 + j(.012); b = [.60, .52, .44, .36, .28, .20, .125, .055][r] - .02 * np.sin(f * 3.14) + j(.02); F.append(('scap', a, b, 12 - f * 8 - r * 1.3 + j(5), 14 + f * (11 - r * .4) + j(1.6), 11 + f * 3.4 + j(1), 2.9 + r * .17 + (1 - f) * .5, 3 if f > .84 and r < 6 else R.randint(3)))
    return F
put(feathers=feathers)
# ---------------------------------------------------------------- the colours: an old bird's first, then a bird in its first winter
WH, GR, BL, BR, PA = C(.855, .855, .870), C(.285, .288, .312), C(.055, .053, .058), C(.300, .262, .225), C(.70, .665, .61)
def ramp(px): return np.interp(px, R_[::-1, 0], R_[::-1, 1]), np.interp(px, R_[::-1, 2], R_[::-1, 3])
def dress(px, py, ax, r, r2):
    n = len(px); x, y = px - OX, py - OY; top, low = ramp(px); t = (py - top) / np.maximum(low - top, 1)
    d = lambda c: dict(base=np.tile(c, (n, 1)).astype(np.float32), dark=np.tile(c * .9, (n, 1)).astype(np.float32), edge=np.tile(c, (n, 1)).astype(np.float32), ew=np.full(n, .2, np.float32), ea=np.zeros(n, np.float32), sa=np.full(n, .05, np.float32)); w, s = d(WH), d(WH)
    def lay(q, k, base, dark, edge, ew, ea, sa):
        k = np.clip(k, 0, 1)
        for nme, v in (('base', base), ('dark', dark), ('edge', edge)): q[nme] = mix(q[nme], np.asarray(v, np.float32), k)
        for nme, v in (('ew', ew), ('ea', ea), ('sa', sa)): q[nme] = q[nme] + (v - q[nme]) * k
    hard = lambda k: (k > .5 + .5 * (r2 - .5)).astype(float); tn = (.93 + .14 * r)[:, None]
    back = hard(sm(330, 342, x) * sm(606, 592, x) * sm(.33, .23, t) + sm(338, 352, x) * sm(480, 440, x) * sm(.52, .42, t) * sm(.20, .26, t)); lay(w, back, GR * tn, GR * .9, GR * 1.12, .12, .5, .2)
    # the young one: dirty white, streaked brown on head, neck and sides, a dark mask round the eye, the back brown with pale hems
    st = sm(200, 240, x) * sm(640, 500, x); be = sm(.95, .55, t); k = st * (.35 + .65 * be) * (.30 + .70 * r); lay(s, k, mix(WH * .96, BR * 1.55, (.55 * r2)), BR * 1.1, WH, .30, .7, 1.1 * (.3 + .7 * r)); lay(s, np.exp(-((x - 268) / 20) ** 2 - ((y - 88) / 12) ** 2) * .8, BR * 1.05, BR * .7, BR * 1.5, .2, .3, .5)
    lay(s, back, BR * tn, BR * .6, PA * (.85 + .25 * r)[:, None], .16, .9, .7); lay(s, hard(sm(600, 620, x)) * (r2 > .72), WH * .93, BR * 1.1, WH, .2, .3, .9); return w, s
def body_feathers():
    s = .004; rows = []
    while s < .995:
        r = S.ring(s); px = (r[0] + r[2]) / 2 - OX; ms, _, _, _, _ = metric(body, np.array([s]), np.array([1.6])); L0 = np.interp(px, [205, 225, 255, 290, 320, 360, 420, 560, 700], [.0015, .0019, .0027, .0036, .0050, .0074, .0100, .0116, .0130]); circ = np.sum(np.linalg.norm(np.diff(body(s, np.linspace(0, 6.2832, 97)), axis=0), axis=1)); rows.append((s, L0, circ, ms[0])); s += L0 * .36 / ms[0]
    out = []; rng = P.rng
    for s, L0, circ, ms in rows: n = max(8, int(circ / (L0 * .50))); k = np.arange(n); th = ((k + rng.rand() + (rng.rand(n) - .5) * .5) / n) * 2 * np.pi; ss = np.clip(s + (rng.rand(n) - .5) * L0 * .4 / ms, .002, .996); out.append(np.stack([ss, th % (2 * np.pi), np.full(n, L0)], -1))
    F = np.concatenate(out); F = F[np.argsort(F[:, 0] + (rng.rand(len(F)) - .5) * .008)]; ds, dt, _, _, _ = metric(body, F[:, 0], F[:, 1]); d0 = metric(body, F[:, 0], np.full(len(F), np.pi / 2))[0]; ds = np.maximum(ds, .62 * d0); r, r2 = rng.rand(len(F)), rng.rand(len(F)); px, py, ax = S.flat(np.clip(F[:, 0] - .66 * F[:, 2] / ds, .001, .999), F[:, 1]); w, s = dress(px, py, ax, r, r2)
    for i in range(len(F)): L = F[i, 2] * (.88 + .3 * rng.rand()); side = np.sin(F[i, 1]); droop = .14 * np.sign(side) * min(1, abs(side) * 1.6); down = w['base'][i].mean() > .8; splat('body', F[i, 0], F[i, 1] / 2 / np.pi, ds[i], dt[i] * 2 * np.pi, droop + (rng.rand() - .5) * .26, L * (1.4 if down else 1.2), L * .66 * (.75 if down else 1), P.pick(w, i), P.pick(s, i), kind='down' if down else '', soft=2.4 if down else 1.15, split=.6, order=.15 + .7 * r[i])
    return len(F)
white = lambda a, b=1.01: (np.array([.90, .90, .91]), lambda al, ac: sm(a - .02, a + .02, al + .05 * np.abs(ac)) * sm(b + .015, b - .015, al))
def style(kind, k, r):
    d = lambda base, dark, edge, ew, ea, sa, **o: dict(base=C(*base), dark=C(*dark), edge=C(*edge), ew=ew, ea=ea, sa=sa, **o); t = .95 + .10 * r; T = lambda c, q=1.: tuple(np.asarray(c) * t * q)
    grey = lambda q=1., e=1.10, ea=.34, **o: d(T(GR, q), GR * .86, GR * e, .09, ea, .22, **o); brown = lambda q=1., ew=.13, **o: d(T(BR, q), BR * .55, PA, ew, .92, .75, **o)
    if kind == 'prim': return d(T(BL), BL * .8, BL * 1.5, .05, .3, .3, ter=white(.955)), d(T((.105, .090, .080)), (.07, .06, .055), (.40, .35, .30), .05, .5, .3)
    if kind == 'sec': return grey(1., ter=white(.88)), brown(.75)
    if kind == 'tert': return grey(.97, ter=white(.80)), brown(.72, .10)
    if kind == 'great': return grey(1.02), brown(1.0, .14)
    if kind in ('med', 'less'): return grey(1. + .04 * (k % 2)), brown(1.02, .17)
    if kind == 'scap': return (grey(1., ter=white(.955)) if k == 5 else grey([.97, 1.02, 1.0][k % 3])), brown([.9, 1.05, .8][k % 3], .14)
    if kind in ('white', 'flank'): c = d(WH, WH * .96, WH, .2, 0, .04); return c, d(WH * .95, BR * 1.3, WH, .2, .2, .55 * r)
    if kind == 'black': return grey(1.), brown(.8)
    if kind == 'bar': return grey(1.0), brown(1.05, .14)
VARY = [0, 1, 2, 5, 1, 2, 1, 2, 0, 1, 0, 0, 0, 0, 0, 0]
def sheet_rows(nme, n, L, Wd, of):
    X, Y, RW, RH = rect(nme); cw = RW / n
    for i in range(n): x0, x1 = int(round(i * cw)), int(round((i + 1) * cw)); q = np.arange(x0, x1) + .5; gx, gy = np.meshgrid((q - (x0 + x1) / 2) / ((x1 - x0) / 2) * 1.03, (np.arange(RH) + .5) / RH); al = np.clip(gy, 0, .995); lm = np.maximum(outline(al), .05); w, s = of(i); a, b, h, ao, ed = feather(al, np.clip(gx, -lm, lm), L(i), Wd, w, s, P.rng.rand(), split=.35); sl = np.s_[Y:Y + RH, X + x0:X + x1]; P.W[sl] = a; P.S[sl] = b; P.H[sl] = h; P.A[sl] = ao; P.O[sl] = .5
def remiges():
    """22 feathers of the open wing: 0 the outermost of the hand .. 9, then 12 of the arm. Black toward the end, less and less inward; each ends in a white spot; a big white mirror on the first, a small one on the second; the arm's all end white: the wing's white rear edge"""
    lim = [.16, .30, .46, .58, .69, .79, .885, 1.3, 1.3, 1.3]
    def of(i):
        r = P.rng.rand(); d = lambda base, **o: dict(base=C(*base), dark=C(*base) * .88, edge=C(*base) * 1.2, ew=.06, ea=.4, sa=.25, **o); young = dict(d(np.asarray(C(.098, .084, .076)) * (1 + .9 * min(1, max(0, i - 2) / 6))), edge=C(.48, .43, .37), ew=.07, ea=.3 + .5 * (i > 5))
        if i > 9: return d(GR * (.97 + .06 * r), ter=white(.80 - .01 * (i - 10))), dict(young, edge=PA, ew=.10, ea=.8)
        L = lim[i]
        def ends(al, ac): tip = sm(.962, .978, al + .02 * np.abs(ac)) if i < 7 else sm(.90, .94, al + .05 * np.abs(ac)); return np.maximum(tip, sm(.775, .79, al) * sm(.895, .88, al) if i == 0 else sm(.835, .85, al) * sm(.905, .89, al) * sm(-.05, .05, ac) if i == 1 else np.maximum(tip, .85 * sm(L - .075, L - .03, al) * sm(L + .01, L - .01, al) * (i > 2)))
        black = lambda al, ac: sm(L - .03, L + .03, al - .20 * (ac > .05) * sm(.9, .4, al) * (i < 4) + .03 * np.abs(ac)); q = d(GR * (.97 + .06 * r)); q['base'] = GR; f0 = dict(q, ter=(BL, black)); return dict(f0, two=(np.array([.90, .90, .91]), ends)), young
    global feather; was = P.feather
    def both(al, ac, L, Wd, w, s, seed, **k):   # black over the grey, and then the white over the black
        a, b, h, ao, ed = was(al, ac, L, Wd, w, s, seed, **k)
        if 'two' in w: a = mix(a, w['two'][0] * (.93 + .07 * ao[..., None]), w['two'][1](al, ac))
        return a, b, h, ao, ed
    feather = both; sheet_rows('remex', 22, lambda i: .105 - i * .0045 if i < 10 else .060 - (i - 10) * .0008, .013, of); feather = was
    band = (C(.085, .074, .068), lambda al, ac: sm(.60, .68, al - .05 * np.abs(ac)) * sm(.965, .95, al + .03 * np.abs(ac)) * (.75 + .25 * sm(.7, .8, al))); base = dict(base=WH, dark=WH * .95, edge=WH, ew=.1, ea=0, sa=.05); sheet_rows('rect', 6, lambda i: .052, .013, lambda i: (dict(base), dict(base, ter=band)))
def bill_leg():
    """u 0 at the face .. 1 the tip; v 0 along the ridge .. .5 the upper half's edge, .5 .. 1 the lower half. Deep yellow, the red spot on the lower half where it is deepest, a paler cutting edge and tip; the young one's is black with a flesh-coloured root"""
    X, Y, RW, RH = rect('bill'); u, v = np.meshgrid((np.arange(RW) + .5) / RW, (np.arange(RH) + .5) / RH); n = noise(u * 30, v * 9) * .5 + noise(u * 110, v * 26) * .5; c = mix(np.broadcast_to(C(.83, .545, .075), u.shape + (3,)), C(.90, .66, .17), .25 * n + .5 * sm(.55, .95, u)); c = mix(c, C(.90, .76, .42), .6 * sm(.90, 1., u) + .35 * np.exp(-((v - .48) / .035) ** 2))
    red = np.exp(-(((u - .70) / .135) ** 2 + ((v - .80) / .20) ** 2) ** 1.6) + .45 * np.exp(-((u - .76) / .12) ** 2 - ((v - .44) / .06) ** 2); c = mix(c, C(.735, .085, .035), np.clip(red * (1.0 + .3 * (n - .5)), 0, 1)); nos = np.exp(-((v - .31) / .022) ** 2) * sm(.30, .34, u) * sm(.50, .46, u); gro = np.exp(-((v - .29) / .06) ** 2) * sm(.20, .3, u) * sm(.62, .5, u); c = c * (1 - .86 * nos - .16 * gro)[..., None]
    y = mix(np.broadcast_to(C(.085, .074, .070), u.shape + (3,)), C(.42, .31, .25), sm(.38, .05, u) * (.35 + .65 * sm(.5, .7, v))) * (.85 + .3 * n)[..., None]; y = y * (1 - .7 * nos)[..., None]; sl = np.s_[Y:Y + RH, X:X + RW]; P.W[sl] = c; P.S[sl] = y; P.H[sl] = .5 + .10 * (noise(u * 22, v * 50) - .5) - .35 * nos - .10 * gro; P.A[sl] = 1 - .5 * nos; P.O[sl] = .5
    # leg and web: plates in front, a net behind; the web finer
    X, Y, RW, RH = rect('leg'); u, v = np.meshgrid((np.arange(RW) + .5) / RW, (np.arange(RH) + .5) / RH); fr = np.abs((u + .5) % 1 - .5) * 2; pl = np.abs((v * 40 + .4 * noise(u * 5, v * 40)) % 1 - .5) * 2; r_ = np.floor(v * 64); hx = np.abs((u * 16 + .5 * (r_ % 2)) % 1 - .5) * 2; hy = np.abs((v * 64) % 1 - .5) * 2; net = np.maximum(sm(.78, .98, hx), sm(.72, .97, hy)); q = mix(sm(.80, .98, pl), net, sm(.30, .46, fr)); n = noise(u * 7, v * 22)
    c = mix(np.broadcast_to(C(.800, .530, .105), u.shape + (3,)), C(.865, .640, .215), n); c = mix(c, C(.50, .30, .08), .50 * q); y = mix(np.broadcast_to(C(.60, .47, .42), u.shape + (3,)), C(.68, .55, .49), n); y = mix(y, C(.36, .27, .24), .5 * q); sl = np.s_[Y:Y + RH, X:X + RW]; P.W[sl] = c; P.S[sl] = y; P.H[sl] = .62 - .36 * q; P.A[sl] = 1 - .3 * q; P.O[sl] = .5
def face():
    """the line of the gape: from the bill's root back under the front of the eye, thin and dark, red at its end in an old bird"""
    X, Y, RW, RH = rect('body'); u = (np.arange(int(RW * .74), RW) + .5) / RW; v = (np.arange(RH) + .5) / RH; uu, vv = np.meshgrid(u, v); px, py, ax = S.flat(uu, vv * 2 * np.pi); x, y = px - OX, py - OY; ln = P.line(x, y, [(203, 115.5), (218, 115.8), (231, 114.5)], [1.0, .9, .5], .8) * (ax > 2); ix = np.ix_(np.arange(RH) + Y, np.arange(int(RW * .74), RW) + X)
    for A_, c in ((P.W, C(.40, .13, .07)), (P.S, C(.15, .12, .11))): A_[ix] = mix(A_[ix], c, .85 * ln)
def paint(out):
    from PIL import Image
    sl = P.LAY['body']; x, y, w, h = sl; P.W[:] = P.S[:] = .8; put_ = np.s_[int(y * P.U):int((y + h) * P.U), int((x + w * .975) * P.U):int((x + w) * P.U)]; P.W[put_] = C(.80, .52, .09); P.S[put_] = C(.2, .16, .14)
    P.style, P.VARY, P.dress = style, VARY, dress; n = body_feathers(); P.tiles(); under = P.C
    for nme, sd in (('wing', 1), ('wingL', 2)): wing_sheet(nme, sd)
    remiges(); bill_leg(); face(); clean(); m = P.N // 2; save = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((m, m), Image.LANCZOS).save(f, quality=q, subsampling=0)
    save(P.W, out + '/gull-adult.jpg', 88); save(P.S, out + '/gull-young.jpg', 88); save(np.stack([P.H, P.A, P.O], -1), out + '/gull-relief.jpg', 86); print('feathers', n, [os.path.getsize(out + '/gull-%s.jpg' % k) for k in ('adult', 'young', 'relief')])
def clean():
    """a gull's white is clean from any distance: the shade between its white feathers is kept low"""
    w = P.sm(.50, .66, P.W.min(-1)); w[int(P.LAY['bill'][1] * P.U):, int(P.LAY['bill'][0] * P.U):] *= 0; k = w[..., None]; P.W[:] = P.W + (WH * 1.01 - P.W) * .55 * k; P.A[:] = P.A + (1 - P.A) * .72 * w; P.H[:] = P.H + (.5 - P.H) * .78 * w
def wing_sheet(nme, seed):
    X, Y, RW, RH = rect(nme); sl = np.s_[Y:Y + RH, X:X + RW]; P.W[sl] = GR * .8; P.S[sl] = BR * .7; P.H[sl] = .2; P.A[sl] = .55; R = np.random.RandomState(seed)
    for kind, px, py, deg, L, Wd, hh, i in sorted(feathers(), key=lambda f: f[6]): a, b = S.wing_at(px, py); du, dv, _, _, _ = metric(S.wing, np.array([a]), np.array([b])); w, s = style(kind, 5 if kind == 'scap' and i == 3 else i + seed, R.rand()); splat(nme, a, b, du[0], dv[0], np.pi - np.radians(deg), L * .001, Wd * .001, w, s, wrapv=False, split=.5, order=.1 + .8 * R.rand())
# ---------------------------------------------------------------- the models
Z = lambda px: float(zz(px + OX)); Yy = lambda py: float(yy(py + OY))
M.G.WING = np.vstack([WING, [[905 + OX, 379 + OY, 7 / SIZE, 905 + OX, 383 + OY, 7.4 / SIZE]]]); M.WING = M.G.WING; M.Af = 9 / 10.
M.ARM = (.0430, .0520, .0360); M.SHO = (.0165, Yy(222), Z(345)); M.TAIL = (0., Yy(338), Z(560)); M.GAPE = (0., Yy(116), Z(206)); M.TIP = (0., Yy(133), Z(134))
_g = np.meshgrid(np.linspace(4., 24, 121), np.linspace(-np.pi, np.pi, 73), indexing='ij'); M._q = body(np.interp(_g[0], S._t, S._len), _g[1]).reshape(-1, 3); M._w = M.follow(*_g).ravel(); M.zz = lambda px: zz(470 + OX) if px == 560 else zz(px)   # (560: how far back the neck's feathers are looked for)
sin, cos, pi = np.sin, np.cos, np.pi; uv, uvt, nrm, ao4 = M.uv, M.uvt, M.nrm, M.ao4
def bill(Q, rows, cols):
    f = np.linspace(0, 1, rows) ** .85; I = lambda t, p: np.c_[np.interp(f, t, [q[0] for q in p]), np.interp(f, t, [q[1] for q in p])]
    ridge = I([0, .3, .6, .85, .95, 1], [(201, 96.5), (178, 99), (157, 105), (141, 116), (135, 125.5), (133.5, 135)]); cut = I([0, .5, .85, 1], [(204, 115), (170, 119.5), (146, 125), (135, 133.5)]); low = I([0, .4, .68, .9, 1], [(208, 128), (178, 133), (160, 141), (145, 137), (136.5, 133.5)]); wd = np.interp(f, [0, .2, .5, .8, .93, 1], [8.4, 7.0, 5.2, 3.6, 2.4, .8]) * .001 / SIZE; t = np.linspace(-1, 1, cols)
    ridge, cut, low = g(ridge), g(cut), g(low)
    for up in (1, 0):
        A = ridge if up else low; q = np.abs(t); h = cos(q * pi / 2) ** .80; X = sin(t * pi / 2) * wd[:, None] * (1 if up else .92); px = cut[:, :1] + (A - cut)[:, :1] * h; py = cut[:, 1:] + (A - cut)[:, 1:] * h; Pp = np.stack([X, yy(py), zz(px)], -1); n = nrm(Pp); c = Pp - np.stack([0 * X, yy(cut[:, 1:]) + 0 * X, zz(cut[:, :1]) + 0 * X], -1); n = n * np.sign(np.mean(np.sum(n * c, -1)) + 1e-12); v = .02 + .46 * q if up else .98 - .46 * q
        if up: Q.grid(Pp, ao4(n, 1), 1, [0, 1, 0, 0], uv('bill', f[:, None] + 0 * q, v))
        else: Q.grid(Pp - np.array(M.GAPE), ao4(n, .85), 1, [4, 1, 0, 0], uv('bill', f[:, None] + 0 * q, v), flip=True)
        if rows > 5: E = np.stack([np.stack([-wd, yy(cut[:, 1]), zz(cut[:, 0])], -1), np.stack([wd, yy(cut[:, 1]), zz(cut[:, 0])], -1)], 1); E = E if up else E - np.array(M.GAPE); Q.grid(E, np.broadcast_to([0, -1. if up else 1., 0, .5], E.shape[:2] + (4,)), 1, [0 if up else 4, 1, 0, 1], uv('bill', f[:, None] + np.zeros((1, 2)), .8))
def eyes(Q, rings, segs):
    s_, t_ = np.meshgrid(np.linspace(.8, .99, 260), np.linspace(.3, 1.9, 300), indexing='ij'); B = body(s_, t_); gx, gy, _ = S.flat(s_, t_); i = np.argmin((gx - P.EYE[0]) ** 2 + (gy - P.EYE[1]) ** 2); c = B.reshape(-1, 3)[i]; _, _, n, _, _ = metric(body, np.array([s_.flat[i]]), np.array([t_.flat[i]])); n = n[0] * np.sign(n[0][0]); n = n * [1, .5, .8]; n /= np.linalg.norm(n); a = np.cross([0, 1., 0], n); a /= np.linalg.norm(a); b = np.cross(n, a); R = 6.0e-3 / SIZE
    for side in (1, -1): r = np.linspace(0, 1, rings + 1)[:, None]; q = np.linspace(0, 2 * pi, segs + 1)[None]; h = R * (.34 * np.sqrt(np.clip(1 - (r * .97) ** 2, 0, 1)) ** 1.1 - .10); Pp = c + R * r[..., None] * (cos(q)[..., None] * a + sin(q)[..., None] * b) + (h + 0 * q)[..., None] * n; N = n + 1.0 * r[..., None] * (cos(q)[..., None] * a + sin(q)[..., None] * b); N = N / np.linalg.norm(N, axis=-1, keepdims=True); m = np.array([side, 1, 1.]); Q.grid(Pp * m, ao4(N * m, 1), 1, [0, 2, 0, 0], np.stack([.5 + .5 * r * cos(q), .5 + .5 * r * sin(q)], -1), flip=side < 0)
def loose(Q, side):
    """soft white feathers of the breast and the flank that hang over the bend of the wing and, from below, over its lower edge"""
    R = np.random.RandomState(31 if side > 0 else 32); w = lambda u, v: uvt(13, .5 + (u - .5) * .8, v)
    def tuft(x, y, an, L, lift, rise, Wd=.0052):
        s, th = M.spot(x + OX, y + OY)
        for j in range(2): f = j - .5; M.lay(Q, side, s, th, np.radians(an + f * 20 + (R.rand() - .5) * 14), L * (.9 + .25 * R.rand()) * .001, Wd * (.8 + .5 * R.rand()), lift + .0002 * j, rise, w, int(R.rand() * 200) + 28, na=5, tip=.02, ao=(.66, 1.), stuff=6)
    for r in range(3):
        for i in range(10): f = (i + .5 * (r % 2)) / 9.5; tuft(262 + r * 10 + 12 * f ** 2 * 3 + (R.rand() - .5) * 8, 232 + 104 * f + (R.rand() - .5) * 8, 16 + 24 * f, 9 + 3 * f, .0006 + .0002 * r, .0010)
    for i in range(26): f = (i / 25) ** 1.3; x = 300 + 240 * f; y = np.interp(x + OX, WING[:, 3], WING[:, 4]) - OY; tuft(x + (R.rand() - .5) * 10, y + 14 + 9 * R.rand(), -6 - 14 * R.rand(), 11 + 4 * R.rand(), .0009, .0016 + .0008 * R.rand())
def leg(Q, side, seg, rows, toes=1):
    """the builder's leg with a shorter shank and the feathers ending sooner, and a foot of three toes with a web between them"""
    cut = len(Q.P); old(Q, side, seg, rows, toes=toes); part = 6 if side > 0 else 9
    for k in range(cut, len(Q.P)):        # its toes are left out: this foot has its own
        if Q.K[k][0, 2] == 2 and Q.K[k][0, 1] == 3: Q.P[k][:] *= [0, 0, 0, 1]
    T_ = [(0, .0212), (-27, .0190), (29, .0196), (172, .0042)]; d_ = []; n = 9 if seg > 5 else 4; f = np.linspace(0, 1, n)
    for k, (an, L) in enumerate(T_):
        an = np.radians(an * side); d = np.array([sin(an), 0, -cos(an)]); q = np.array([-d[2], 0, d[0]]); d_.append((d, L)); m = max(4, seg - 2) if toes else 3; h = np.linspace(0, 2 * pi, m + 1); r0 = .00150 if k < 3 else .0011; r = r0 * np.interp(f, [0, .1, .84, .90, 1], [1.3, 1.1, .72, .52, .05]) * (1 + .14 * cos(f * 2 * pi * 3)); y0 = .0009 if k < 3 else .0040; y = np.interp(f, [0, .15, .84, .92, 1], [.0030, r0 * .9, r0 * .7, r0 * 1.0, r0 * .1]) if k < 3 else np.interp(f, [0, 1], [.0042, .0030]); Pp = (f * L)[:, None, None] * d + (cos(h) * r[:, None])[..., None] * q + (sin(h) * r[:, None] + y[:, None])[..., None] * np.array([0, 1., 0]); N = cos(h)[None, :, None] * q + sin(h)[None, :, None] * np.array([0, 1., 0]) + 0 * Pp; KK = np.zeros(Pp.shape[:2] + (4,)); KK[:] = [part, 3, 2, 0]; KK[..., 3] = (M.smooth(.86, .90, f) * 255)[:, None]; Q.grid(Pp, ao4(N, .72 + .28 * np.clip(sin(h), 0, 1)), 0, KK, uv('leg', np.abs(((h / 2 / pi - .25) + .5) % 1 - .5) * .9, .70 + .28 * f[:, None]))
    w = np.linspace(0, 1, 5 if seg > 5 else 3); fa = np.linspace(.06, 1, 6 if seg > 5 else 3)
    for a, b in ((1, 0), (0, 2)): (da, La), (db, Lb) = d_[a], d_[b]; W_, F_ = np.meshgrid(w, fa, indexing='xy'); end = .86 - .16 * sin(pi * W_); Pp = (da * La)[None, None] * (1 - W_)[..., None] + (db * Lb)[None, None] * W_[..., None]; Pp = Pp * (F_ * end)[..., None]; Pp[..., 1] = np.interp(F_, [0, .2, 1], [.0026, .0013, .0007]) - .0003 * sin(pi * W_); Q.grid(Pp, np.broadcast_to([0, 1., 0, .9], Pp.shape[:2] + (4,)), 0, [part, 3, 2, 0], uv('leg', .25 + .5 * W_, .30 + .35 * F_))
opened = M.open_wing
def open_wing(Q, part, lod):
    """the builder's open wing; a gull is grey where the turnstone is white (by the back) and black (over the hand)"""
    def tile(k, u, v):
        q = uvt({11: 8, 13: 1}.get(k, k), u, v); v = np.asarray(v)
        if k == 8 and v.ndim == 2 and v.shape[1] > 2 and abs(v[:, 0] - .75).max() < 1e-6: h = v.shape[1] // 2; q[:, :h] = uvt(13, u, v)[:, :h]      # the front edge: white from below
        return q
    M.uvt = tile; opened(Q, part, lod); M.uvt = uvt
M.open_wing = open_wing
old = M.leg; M.bill, M.eyes, M.loose, M.leg = bill, eyes, loose, leg
def mantle(Q, side): pass      # a gull's grey begins at once, where its white neck ends
M.mantle = mantle
laid = M.plumes
def plumes(Q, side, want=None): laid(Q, side, want and (lambda f: f[0] == 'scap' and f[2] < .30))      # in the air only those along the back: under a raised wing its side is white
M.plumes = plumes
if __name__ == '__main__':
    out = sys.argv[1]
    if '--shape' not in sys.argv: paint(out)
    V, I, L = M.build(); b = b''; at = []
    for v, i, l in zip(V, I, L): a = len(b); b += v.tobytes(); b += b'\0' * (-len(b) % 4); c = len(b); b += i.tobytes(); b += b'\0' * (-len(b) % 4); at.append(dict(v=a, n=l['v'], i=c, m=l['i'], cut=l['cut']))
    r = lambda q: [round(float(x), 5) for x in q]
    json.dump(dict(bytes=20, size=SIZE, lod=at, hip=r(M.HIP), skull=r(S.SKULL), leg=[M.L1, M.L2], arm=r(M.ARM), sho=r(M.SHO), tail=r(M.TAIL), gape=r(M.GAPE), tip=r(M.TIP)), open(out + '/gull.json', 'w'), separators=(',', ':')); open(out + '/gull.bin', 'wb').write(b); print(len(b), [(a['n'], a['m'] // 3) for a in at])
