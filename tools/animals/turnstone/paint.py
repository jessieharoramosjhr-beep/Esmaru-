"""The ruddy turnstone's feathers, painted one by one. Three sheets of the same lay: winter dress, breeding dress, and the relief (r how high a feather stands there, g how much light reaches it,
b in which order the feathers change dress, 0 first). No photograph goes in: what the feathers look like was read off pictures and written down here as numbers (docs/research/TURNSTONES.md).
  python3 paint.py OUT [size]      size 2048: the size the sheets are painted at; they are saved at half of it"""
import numpy as np, sys, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shape import *
N = int(sys.argv[2]) if len(sys.argv) > 2 and __name__ == '__main__' else 2048
U = N / 2048
# where on the sheet: x, y, w, h (of 2048)
LAY = dict(body=(0, 0, 1536, 1024), wing=(0, 1024, 1024, 512), wingL=(1024, 1024, 1024, 512), tiles=(1536, 0, 512, 1024), remex=(0, 1536, 1280, 384), bill=(1280, 1536, 384, 256), leg=(1664, 1536, 384, 256), rect=(1280, 1792, 768, 256))
TILE = (128, 256)   # one feather for itself; four beside each other, four rows
rng = np.random.RandomState(7)
W = np.zeros((N, N, 3), np.float32); S = np.zeros((N, N, 3), np.float32); H = np.zeros((N, N), np.float32); A = np.ones((N, N), np.float32); O = np.zeros((N, N), np.float32)
W[:] = S[:] = .8
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mix(a, b, t):
    """between two colours (last axis 3) or two plain fields"""
    a, b, t = np.asarray(a), np.asarray(b), np.asarray(t)
    if t.ndim and (a.ndim and a.shape[-1] == 3 or b.ndim and b.shape[-1] == 3) and not (t.shape[-1] == 1 and t.ndim > 1): t = t[..., None]
    return a + (b - a) * t
C = lambda *v: np.array(v, np.float32)
_n = rng.rand(512, 512).astype(np.float32)
def noise(u, v):
    """soft noise, one bump a unit"""
    u = np.asarray(u, float); v = np.asarray(v, float); i = np.floor(u).astype(int); j = np.floor(v).astype(int); f = u - i; g = v - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); q = lambda a, b: _n[a & 511, b & 511]
    return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g
def poly(px, py, pts, soft):
    """1 inside, 0 outside, soft over so many units"""
    p = np.asarray(pts, float); q = np.roll(p, -1, 0); X = np.asarray(px, float)[..., None]; Y = np.asarray(py, float)[..., None]; dx = q[:, 0] - p[:, 0]; dy = q[:, 1] - p[:, 1]
    t = np.clip(((X - p[:, 0]) * dx + (Y - p[:, 1]) * dy) / (dx * dx + dy * dy), 0, 1); d = np.sqrt(np.min((X - p[:, 0] - t * dx) ** 2 + (Y - p[:, 1] - t * dy) ** 2, -1))
    c = ((p[:, 1] > Y) != (q[:, 1] > Y)) & (X < dx * (Y - p[:, 1]) / np.where(dy == 0, 1e-9, dy) + p[:, 0]); ins = np.sum(c, -1) % 2; return sm(-soft, soft, np.where(ins, d, -d))
def line(px, py, pts, w, soft):
    p = np.asarray(pts, float); X = np.asarray(px, float)[..., None]; Y = np.asarray(py, float)[..., None]; a, b = p[:-1], p[1:]; dx = b[:, 0] - a[:, 0]; dy = b[:, 1] - a[:, 1]
    t = np.clip(((X - a[:, 0]) * dx + (Y - a[:, 1]) * dy) / (dx * dx + dy * dy), 0, 1); r = np.sqrt((X - a[:, 0] - t * dx) ** 2 + (Y - a[:, 1] - t * dy) ** 2) - (np.asarray(w)[:-1] + (np.asarray(w)[1:] - np.asarray(w)[:-1]) * t); return sm(soft, -soft, np.min(r, -1))

# ---------------------------------------------------------------- where on the bird is what (px, py: seen from the side; ax: mm from the middle)
WHITE = C(.866, .850, .900); BLACK = C(.060, .053, .056); CHEST = C(.445, .258, .165); CHESTL = C(.68, .46, .29); BRN = C(.222, .188, .160); BRNM = C(.340, .294, .250); FRI = C(.555, .505, .455); DKBR = C(.108, .093, .087)
def marks(px, py, ax, wide=0.):
    edge = np.interp(py, [225, 262, 300, 350, 400, 446, 476, 498, 514], [442, 414, 428, 434, 431, 420, 400, 368, 308]) + wide * np.interp(py, [240, 290, 340, 430, 480, 505], [0, 20, 42, 46, 34, 10]) - 88 * np.exp(-(ax / 7.0) ** 2) + 9 * np.sin(py * .11 + ax) * (ax > 9)
    m = {}
    band = sm(5, -5, px - edge) * sm(236, 262, py + np.maximum(0, px - 300) * .25)
    wedge = poly(px, py, [(400, 214), (352, 240), (300, 264), (274, 290), (264, 330), (276, 366), (300, 392), (318, 366), (328, 322), (350, 287), (384, 252), (408, 230)], 7)
    neck = line(px, py, [(222, 300), (262, 274), (312, 246), (360, 222), (396, 203)], [26, 17, 11, 9, 6], 5)   # the dark band that goes up from the breast behind the cheek
    throat = poly(px, py, [(150, 236), (176, 240), (204, 247), (224, 262), (228, 286), (214, 304), (196, 312), (170, 262)], 5) * sm(10.5, 7, ax + 3 * np.sin(py * .2))
    head = sm(6, -6, np.maximum(px - (404 - np.maximum(0, py - 170) * .9), py - np.interp(px, [150, 200, 230, 262, 312, 360, 396], [250, 255, 262, 262, 236, 212, 196]))) * (1 - neck)
    side = sm(262, 280, px) * sm(412, 398, px) * sm(150, 175, py) * sm(290, 268, py)   # the side of the neck: brown in winter, white in the breeding dress
    lore = np.maximum(line(px, py, [(149, 176), (176, 166), (206, 171)], [6.5, 6, 11], 3.5), line(px, py, [(206, 173), (222, 172)], [17, 16], 4))
    lore = np.maximum(lore, line(px, py, [(152, 172), (158, 160)], [6, 4], 4) * sm(6, 3.5, ax))
    malar = poly(px, py, [(188, 184), (246, 190), (238, 226), (228, 262), (236, 290), (206, 300), (198, 262), (196, 232), (202, 208)], 5)
    whisk = line(px, py, [(152, 236), (176, 238), (204, 246)], [2.5, 3, 5], 3)
    crown = sm(148, 132, py + np.maximum(0, px - 260) * -.12) * (px < 372); ear = line(px, py, [(300, 134), (318, 128)], [6, 6], 4)
    up = sm(268, 240, py) * sm(380, 400, px); m.update(side=side, band=band, wedge=wedge, neck=neck, throat=throat, head=head, lore=lore, malar=np.maximum(malar, whisk), crown=crown, ear=ear, back=up)
    m['low'] = sm(610, 650, px + 6 * np.sin(ax * 1.1) - ax * 2.0) * up; m['rump'] = sm(905, 925, px - ax * 1.6) * sm(1092, 1066, px + ax * 4.2) * up
    return m
def dress(px, py, ax, r, r2):
    """a feather's own colours in winter and in the breeding dress: ground, shaft streak, edge; how wide the edge (part of the width), how much of it, how much streak"""
    m = marks(px, py, ax); n = len(px); w = {}; s = {}
    def blank(c): return dict(base=np.tile(c, (n, 1)).astype(np.float32), dark=np.tile(c * .8, (n, 1)).astype(np.float32), edge=np.tile(c, (n, 1)).astype(np.float32), ew=np.full(n, .2, np.float32), ea=np.zeros(n, np.float32), sa=np.full(n, .12, np.float32))
    w = blank(WHITE); s = blank(WHITE)
    def put(d, k, base, dark, edge, ew, ea, sa):
        k = np.clip(k, 0, 1)
        for nme, v in (('base', base), ('dark', dark), ('edge', edge)): d[nme] = mix(d[nme], np.asarray(v, np.float32), k)
        for nme, v in (('ew', ew), ('ea', ea), ('sa', sa)): d[nme] = d[nme] + (v - d[nme]) * k
    t = (.80 + .42 * r)[:, None]; hard = lambda k, q=.76: (k > .5 + q * (r2 - .5)).astype(float); neat = lambda k: hard(k, .30)   # each feather is one or the other: that is what makes the edges ragged
    B = hard(np.maximum(m['band'], m['neck'])); mb = marks(px, py, ax, 1.)['band']      # in the breeding dress the black goes on nearly to the wing
    # winter: the breast is dark brown, nearly black in two bars, paler and mottled between them, with pale flecks
    pale = hard(m['wedge'] * .85); fl = (r2 > .80)
    put(w, B, DKBR * t, DKBR * .7, DKBR * 1.9, .16, .25 + .35 * r, .35); put(w, B * pale, mix(BRNM * .80, C(.47, .425, .375), (.75 * r)), BRN * .8, C(.60, .56, .51), .26, .45, .85); far = (px > 300).astype(float); put(w, B * (r2 > .80 + .08 * far) * (1 - pale), mix(DKBR, BRNM, (.35 + .45 * r) * (1 - .55 * far)), DKBR, mix(C(.50, .45, .40), C(.30, .255, .22), far), .24, .5 - .2 * far, .6)
    put(s, neat(np.maximum(mb, m['neck'])), BLACK * t, BLACK * .8, BLACK * 1.5, .15, .2, .2); put(s, neat(m['wedge']), WHITE, WHITE * .92, WHITE, .2, 0, .1)
    # the back: dark feathers with a narrow pale hem; breeding: black with chestnut in long bands
    K_ = hard(m['back']); put(w, K_, BRN * t, BRN * .66, FRI * (.80 + .3 * r)[:, None], .17, .80, .6); red = ((ax > 5.5) & (ax < 13) | (r > .82)).astype(float); put(s, K_, BLACK * t, BLACK * .8, CHESTL, .15, .30, .3); put(s, K_ * red, CHEST * t, BLACK * 1.5, CHESTL, .22, .5, .45)
    lo = hard(m['low']); put(w, lo, WHITE, WHITE * .94, WHITE, .2, 0, .06); put(s, lo, WHITE, WHITE * .94, WHITE, .2, 0, .06); ru = hard(m['rump']); put(w, ru, BLACK * 1.35, BLACK, BLACK * 2.2, .15, .3, .3); put(s, ru, BLACK * 1.2, BLACK, BLACK * 2, .15, .3, .3)
    # the head
    hd = hard(m['head']); nk = hard(m['side']) * (1 - hd); put(w, nk, mix(BRNM * .9, C(.42, .375, .325), .5 * r) * (.80 + .3 * r2)[:, None], DKBR * 1.1, C(.56, .50, .43), .25, .55, .8); put(w, hd, mix(BRNM * 1.0, C(.52, .47, .41), .80 * r) * (.80 + .4 * r2)[:, None], DKBR * 1.15, C(.63, .58, .52), .28, .50, 1.0)
    cr = hd * hard(m['crown']); put(w, cr, BRN * 1.30 * t, DKBR * .85, C(.54, .485, .42), .24, .50, 1.0)
    dk = hd * hard(np.maximum(m['lore'] * .9, m['malar'] * .45)); put(w, dk, DKBR * 1.35 * t, DKBR, BRNM * 1.05, .2, .35, .5)
    ck = hd * hard(poly(px, py, [(156, 184), (190, 186), (200, 206), (192, 232), (158, 232)], 6) * .8); put(w, ck, C(.545, .50, .455) * t, BRNM, C(.68, .64, .60), .25, .5, .5)   # paler round the bill
    su = hd * hard(poly(px, py, [(196, 148), (236, 142), (292, 146), (330, 164), (322, 178), (280, 162), (238, 156)], 6) * .8); put(w, su, C(.53, .485, .435) * t, BRNM * .9, C(.66, .615, .56), .25, .5, .7)   # and a pale brow
    ea = hd * hard(poly(px, py, [(240, 172), (300, 168), (322, 196), (286, 222), (246, 212)], 10) * .75); put(w, ea, BRN * 1.05 * t, DKBR, BRNM * 1.2, .2, .4, .6)
    th = neat(m['throat']); put(w, th, C(.90, .89, .875), C(.55, .51, .47), WHITE, .3, .5, .20 + .5 * (r > .7)); put(s, th, WHITE, WHITE * .9, WHITE, .2, 0, .1)
    put(s, hd, WHITE * (.95 + .05 * r)[:, None], WHITE * .82, WHITE, .2, 0, .15); put(s, cr, mix(WHITE, C(.80, .76, .70), .5 * r), BLACK * 1.3, WHITE, .3, .6, .95 * (r2 > .12)); bl = neat(m['head']) * neat(np.maximum(np.maximum(m['lore'], m['malar']), m['ear'])); put(s, bl, BLACK * t, BLACK, BLACK * 1.4, .15, .2, .2)
    # nape: buff where the crown meets the back
    return w, s

# ---------------------------------------------------------------- one feather
def outline(al): return np.where(al < .55, sm(-.12, .50, al) ** .6, np.sqrt(np.clip(1 - ((al - .55) / .45) ** 2, 0, 1)))
def feather(al, ac, L, Wd, w, s, seed, soft=1., split=.5, kind=''):
    """al along it (0 root, 1 tip), ac across (-1 .. 1). Gives both dresses' colours, its height, light, and how much of it is there"""
    half = Wd / 2; fr = noise(al * L / .0011 + seed * 31, np.sign(ac) * 7 + seed * 5) - .5; wv = outline(al) * (1 + .10 * split * fr)
    if kind == 'rag': wv = outline(al) * (1 + .5 * fr + .55 * (noise(al * L / .00036 + np.abs(ac) * 1.5 + seed * 57, np.sign(ac) * 5 + seed * 3) - .55) * sm(.3, .7, al)); al = np.clip(al + .22 * (noise(ac * half / .00030 + seed * 91, seed * 7) - .5) * sm(.5, .8, al), 0, 1)      # where dark meets white: the ends part into points
    ed = (wv - np.abs(ac)) * half      # metres to the edge; the edge is not quite even: barbs come apart
    tipd = np.where(al > .55, np.minimum(ed, (1 - al) * L * 1.1 + 1e-9), ed)
    q = al * L - np.abs(ac) * half * 1.25; b1 = noise(q / .00030 + seed * 77, np.abs(ac) * 1.6 + np.sign(ac) * 9 + seed); b2 = noise(q / .00085 + seed * 13, np.abs(ac) * 1.1 + np.sign(ac) * 5); gap = sm(.80, .95, b2) * sm(.25, .9, np.abs(ac)) * split * sm(.2, .6, al)
    shaft = np.exp(-(ac * half / (.00016 + .00012 * (1 - al))) ** 2) * sm(1.02, .8, al)
    def col(d):
        ew = d['ew'] * half * 2; e = sm(ew * 1.25, ew * .40, tipd) * d['ea'] * sm(.18, .45, al) * np.clip(.25 + 1.05 * noise(al * 6 + seed * 171, np.sign(ac) * 3 + seed * 47), 0, 1); st = np.exp(-(ac / (.20 + .52 * al)) ** 2) * d['sa'] * (.45 + .55 * sm(.35, .75, al)); c = mix(np.broadcast_to(d['base'], al.shape + (3,)), d['dark'], st); c = mix(c, d['dark'] * .8, shaft * min(1, d['sa'] * 1.1))
        if 'ter' in d: c = mix(c, d['ter'][0], d['ter'][1](al, ac))
        return mix(c, d['edge'], e)
    cw, cs = col(w), col(s); tone = (.88 + .24 * b1 - .10 * gap)[..., None]; base = (.74 + .26 * sm(.05, .55, al))[..., None]; lum = lambda c: np.mean(c, -1, keepdims=True); k = 1 - .62 * sm(.5, .9, lum(cw)); k2 = 1 - .62 * sm(.5, .9, lum(cs))   # white is hardly shaded by its barbs
    cw = cw * (1 + (tone * base - 1) * k); cs = cs * (1 + (tone * base - 1) * k2)
    h = .30 + .34 * al + .24 * np.sqrt(np.clip(1 - (ac / np.maximum(wv, .05)) ** 2, 0, 1)) + .10 * (b1 - .5) - .12 * gap + .05 * shaft; ao = .62 + .38 * sm(.0, .5, al) - .10 * gap
    return cw, cs, h, ao, ed
def rect(n): x, y, w, h = LAY[n]; return int(x * U), int(y * U), int(w * U), int(h * U)
def splat(nme, u, v, du, dv, ang, L, Wd, w, s, soft=1., split=.5, wrapv=True, seed=None, kind='', order=None):
    """lay one feather on a part of the sheet: its root at u, v (0..1), du and dv metres to one unit there; ang 0: toward smaller u, pi/2: toward greater v"""
    X, Y, RW, RH = rect(nme); cx, cy = u * RW, v * RH; sx, sy = du / RW, dv / RH    # metres to a pixel
    ca, sa = -np.cos(ang), np.sin(ang); hx = (abs(ca) * L + abs(sa) * Wd / 2) / sx + 2; hy = (abs(sa) * L + abs(ca) * Wd / 2) / sy + 2; mx = ca * L / 2 / sx; my = sa * L / 2 / sy
    hx = abs(mx) + (abs(sa) * Wd / 2) / sx + 2; hy = abs(my) + (abs(ca) * Wd / 2) / sy + 2; i0, i1 = int(np.floor(cx + mx - hx)), int(np.ceil(cx + mx + hx)); j0, j1 = int(np.floor(cy + my - hy)), int(np.ceil(cy + my + hy))
    i0, i1 = max(0, i0), min(RW, i1)
    if not wrapv: j0, j1 = max(0, j0), min(RH, j1)
    if i1 <= i0 or j1 <= j0 or j1 - j0 > RH: return
    gx, gy = np.meshgrid(np.arange(i0, i1) + .5 - cx, np.arange(j0, j1) + .5 - cy); mxm, mym = gx * sx, gy * sy; al = (mxm * ca + mym * sa) / L; ac = (-mxm * sa + mym * ca) / (Wd / 2); ok = (al > -.05) & (al < 1.05) & (np.abs(ac) < 1.2)
    if not ok.any(): return
    seed = rng.rand() if seed is None else seed; cw, cs, h, ao, ed = feather(np.clip(al, 0, 1), ac, L, Wd, w, s, seed, soft, split, kind)
    if kind == 'down':      # white side and belly: soft and silky, no hard edges, but every feather is there: greyer toward its root, fine hairs that run along it and part toward the tip, the next one in its shade
        q = noise(ac * Wd / .00034 + seed * 50, al * 2.2 + seed * 9) * .55 + noise(ac * Wd / .00090 + seed * 23, al * 1.4 + seed * 4) * .45; h = .46 + (h - .50) * .55 + .24 * (q - .5) * sm(.05, .5, al); ao = .84 + .16 * sm(.0, .75, al) - .10 * sm(.55, .25, q) * sm(.1, .5, al)
        k = (.80 + .20 * sm(.05, .85, al)) * (1 - .11 * sm(.62, .20, q)); k = k[..., None] * mix(C(.985, .985, 1.0), C(1, 1, 1), sm(.8, .98, k)); cw = cw * k; cs = cs * k
    px = max(sx, sy); a = sm(-.35 * px, px * .9 * soft, ed) * (al > 0) * (al < 1) * sm(0, .10, al); jj = (np.arange(j0, j1) % RH) + Y; ii = np.arange(i0, i1) + X; ix = np.ix_(jj, ii); a3 = a[..., None].astype(np.float32)
    W[ix] += (cw - W[ix]) * a3; S[ix] += (cs - S[ix]) * a3; H[ix] += (h - H[ix]) * a; A[ix] = A[ix] * (1 - a) + ao * a
    # the feather under it lies in its shade, close to the edge
    sh = sm(px * 6, 0, np.abs(ed + px * 1.5)) * (1 - a) * (al > .3) * (al < 1.05); A[ix] *= 1 - (.13 if kind == 'down' else .22) * sh; O[ix] += ((seed if order is None else order) - O[ix]) * (a > .5)

pick = lambda d, i: {k: v[i] for k, v in d.items()}
def body_feathers():
    s = .004; rows = []
    while s < .995:
        r = ring(s); px = (r[0] + r[2]) / 2; ms, mt, _, _, _ = metric(body, np.array([s]), np.array([1.6])); L0 = np.interp(px, [150, 175, 230, 300, 350, 390, 440, 560, 900, 1150], [.0014, .0017, .0023, .0030, .0040, .0052, .0068, .0086, .0095, .0115]); circ = np.sum(np.linalg.norm(np.diff(body(s, np.linspace(0, 6.2832, 97)), axis=0), axis=1)); rows.append((s, L0, circ, ms[0])); s += L0 * .36 / ms[0]
    out = []
    for i, (s, L0, circ, ms) in enumerate(rows):
        n = max(8, int(circ / (L0 * .50))); o = rng.rand(); k = np.arange(n); th = ((k + o + (rng.rand(n) - .5) * .5) / n) * 2 * np.pi; ss = np.clip(s + (rng.rand(n) - .5) * L0 * .4 / ms, .002, .996); out.append(np.stack([ss, th % (2 * np.pi), np.full(n, L0)], -1))
    F = np.concatenate(out); F = F[np.argsort(F[:, 0] + (rng.rand(len(F)) - .5) * .008)]; px, py, ax = flat(F[:, 0], F[:, 1])
    ds, dt, nn, du, dv = metric(body, F[:, 0], F[:, 1]); d0 = metric(body, F[:, 0], np.full(len(F), np.pi / 2))[0]; ds = np.maximum(ds, .62 * d0); r, r2 = rng.rand(len(F)), rng.rand(len(F)); px, py, ax = flat(np.clip(F[:, 0] - .66 * F[:, 2] / ds, .001, .999), F[:, 1]); w, s = dress(px, py, ax, r, r2)
    for i in range(len(F)):
        L = F[i, 2] * (.88 + .3 * rng.rand()); side = np.sin(F[i, 1]); droop = np.where(py[i] < 300, .20, .06) * np.sign(side) * min(1, abs(side) * 1.6); wd = L * np.interp(L, [.0015, .003, .008], [.62, .66, .80])
        white = w['base'][i].mean() > .8; down = white and px[i] > 330; splat('body', F[i, 0], F[i, 1] / 2 / np.pi, ds[i], dt[i] * 2 * np.pi, droop + (rng.rand() - .5) * .28, L * (1.45 if down else 1.2), wd * (.62 if down else 1), pick(w, i), pick(s, i), kind='down' if down else 'rag' if 330 < px[i] < 500 and py[i] > 235 else '', soft=2.4 if down else 1.15, split=.9 if L < .005 else .6, order=.15 + .7 * r[i])
    return len(F)

# ---------------------------------------------------------------- the wing's own feathers: what each kind looks like. k picks between a few of a kind
def style(kind, k, r):
    d = lambda base, dark, edge, ew, ea, sa, **o: dict(base=C(*base), dark=C(*dark), edge=C(*edge), ew=ew, ea=ea, sa=sa, **o); t = .86 + .30 * r; T = lambda c: tuple(np.asarray(c) * t); br, dk, fr = (.350, .300, .252), (.128, .108, .096), (.655, .605, .54)
    if kind == 'prim': c = d(T((.108, .088, .080)), (.06, .05, .05), (.36, .31, .27), .06, .55, .4); return c, dict(c)
    if kind == 'sec': c = d(T((.150, .122, .108)), (.08, .065, .06), (.70, .67, .62), .09, .7, .4); return c, dict(c)
    if kind == 'tert': return d(T((.322, .272, .226)), (.142, .117, .101), (.63, .575, .50), .075, .75, .78), d(T((.250, .180, .140)), (.065, .052, .050), (.66, .47, .33), .13, .85, .9)
    if kind == 'great':
        w = d(T(br), dk, (.72, .665, .585) if k % 3 else (.86, .83, .78), .10, .90, .62); return w, (d(T((.455, .285, .180)), (.075, .055, .052), (.80, .67, .52), .10, .8, .95) if k % 3 != 1 else d(T((.17, .115, .09)), (.055, .045, .045), (.76, .58, .41), .13, .9, .75))
    if kind == 'med':
        w = d(T(br), dk, fr if k % 4 else (.88, .86, .82), .12, .92, .75); return w, (d(T((.440, .255, .155)), (.07, .05, .048), (.76, .59, .43), .12, .75, .95) if k % 2 else d(T((.085, .068, .064)), (.045, .04, .042), (.66, .43, .27), .15, .85, .5))
    if kind == 'less': return d(T((.300, .256, .215)), (.12, .10, .090), fr, .14, .7, .8), (d(T((.42, .235, .140)), (.07, .055, .052), (.66, .47, .32), .15, .6, .7) if k % 3 == 0 else d(T((.075, .062, .060)), (.045, .04, .042), (.36, .21, .13), .15, .6, .3))
    if kind == 'scap':
        w = d(T((.325, .277, .232)), (.108, .090, .081), fr if k % 5 else (.84, .81, .76), .105, .85, 1.0)
        if k % 3 == 0: s = d(T((.435, .250, .158)), (.08, .055, .050), (.72, .53, .37), .11, .6, .55)
        elif k % 3 == 1: s = d(T((.085, .068, .064)), (.045, .04, .042), (.62, .32, .15), .14, .85, .3)
        else: s = d(T((.400, .235, .150)), (.050, .042, .046), (.74, .57, .42), .12, .75, 1.15)
        return w, s
    if kind in ('white', 'flank'): c = d(WHITE, WHITE * .93, WHITE * 1.02, .2, 0, .06); return c, dict(c)
    if kind == 'black': return d(T((.128, .106, .096)), (.08, .068, .064), (.27, .225, .19), .15, .5, .4), d(T((.062, .055, .058)), (.045, .04, .044), (.10, .088, .088), .15, .3, .2)
    if kind == 'bar':   # a great covert of the open wing: brown with a broad white end; they make the bar
        ter = (np.array([.93, .93, .925]), lambda al, ac: sm(.50, .62, al + .10 * np.abs(ac) + .04 * (r - .5))); a, b = style('great', 1, r); a = dict(a, ter=ter, ea=0); return a, dict(a)
KINDS = ['scap', 'scap', 'scap', 'scap', 'great', 'great', 'med', 'med', 'less', 'less', 'tert', 'prim', 'sec', 'white', 'black', 'bar']   # the sixteen feathers painted for themselves
VARY = [0, 1, 2, 5, 1, 2, 1, 2, 0, 1, 0, 0, 0, 0, 0, 0]; SIZE = dict(scap=(17, 11), great=(23, 12.5), med=(15.5, 11), less=(11, 9.2), tert=(45, 14.5), prim=(55, 9.5), sec=(42, 12), white=(14, 10), black=(9, 7.5), bar=(22, 11))
def tiles():
    X, Y, RW, RH = rect('tiles'); tw, th = int(TILE[0] * U), int(TILE[1] * U)
    for k, kind in enumerate(KINDS):
        L, Wd = (v * .001 for v in SIZE[kind]); gx, gy = np.meshgrid(((np.arange(tw) + .5) / tw - .5) * 2.10, ((np.arange(th) + .5) / th) * 1.04 - .02); r = .5; w, s = style(kind, VARY[k], r)
        al = np.clip(gy, .0, .995); lim = np.maximum(outline(al) * .985, .02); ac = np.clip(gx, -lim, lim); cw, cs, h, ao, ed = feather(al, ac, L, Wd, w, s, .13 + k * .071, split=.4 if kind in ('prim', 'sec', 'tert') else .7); x0 = X + (k % 4) * tw; y0 = Y + (k // 4) * th; W[y0:y0 + th, x0:x0 + tw] = cw; S[y0:y0 + th, x0:x0 + tw] = cs; H[y0:y0 + th, x0:x0 + tw] = h; A[y0:y0 + th, x0:x0 + tw] = ao; O[y0:y0 + th, x0:x0 + tw] = .5
def wing_sheet(nme, seed):
    X, Y, RW, RH = rect(nme); W[Y:Y + RH, X:X + RW] = C(.25, .20, .165); S[Y:Y + RH, X:X + RW] = C(.14, .095, .08); H[Y:Y + RH, X:X + RW] = .2; A[Y:Y + RH, X:X + RW] = .55; R = np.random.RandomState(seed); F = sorted(feathers(), key=lambda f: f[6]); cnt = {}
    for kind, px, py, deg, L, Wd, hh, sel in F:
        i = sel; a, b = wing_at(px, py); du, dv, _, _, _ = metric(wing, np.array([a]), np.array([b])); w, s = style(kind, VARY[KINDS.index('scap') + i % 4] if kind == 'scap' else i + seed, R.rand()); splat(nme, a, b, du[0], dv[0], np.pi - np.radians(deg), L * .001, Wd * .001, w, s, wrapv=False, split=.6, order=.1 + .8 * R.rand())
# ---------------------------------------------------------------- the open wing's flight feathers, side by side: 10 of the hand (0 the outermost) and 12 of the arm
def remiges():
    X, Y, RW, RH = rect('remex'); n = 22; cw_ = RW / n
    for i in range(n):
        x0, x1 = int(round(i * cw_)), int(round((i + 1) * cw_)); g = np.arange(x0, x1) + .5; gx, gy = np.meshgrid((g - (x0 + x1) / 2) / ((x1 - x0) / 2) * 1.03, (np.arange(RH) + .5) / RH); L = (.092 - i * .0045 if i < 10 else .046 - (i - 10) * .0008); Wd = .012; r = rng.rand(); base = C(.125, .102, .092) * (1 + .5 * min(1, i / 9)) * (.9 + .2 * r)
        # white: along the shaft and the inner side of the outer ones; the inner ones of the hand are white from the root on, the arm's too, the last of them nearly all
        if i < 10: lim = np.interp(i, [0, 3, 6, 9], [.0, .28, .46, .53]); wh = lambda al, ac, lim=lim, i=i: np.maximum(sm(lim + .07, lim - .05, al + .10 * np.abs(ac) - (.16 if i > 2 else .05) * (ac > .1)), np.exp(-(ac / .10) ** 2) * sm(.92, .5, al) * .9)
        else: lim = np.interp(i, [10, 14, 17, 19, 21], [.56, .57, .64, .82, 1.05]); wh = lambda al, ac, lim=lim: sm(lim + .08, lim - .05, al + .08 * np.abs(ac))
        d = dict(base=base, dark=base * .6, edge=C(.72, .69, .65), ew=.10, ea=.75 if i > 5 else .25, sa=.35, ter=(np.array([.94, .94, .935]), wh)); al = np.clip(gy, 0, .995); lm = np.maximum(outline(al), .05); a, b, h, ao, ed = feather(al, np.clip(gx, -lm, lm), L, Wd, d, d, r, split=.35)
        W[Y:Y + RH, X + x0:X + x1] = a; S[Y:Y + RH, X + x0:X + x1] = b; H[Y:Y + RH, X + x0:X + x1] = h; A[Y:Y + RH, X + x0:X + x1] = ao; O[Y:Y + RH, X + x0:X + x1] = .5
    # the tail: white at the root, a black band, white ends. Six for one side (0 the middle one, with the least white)
    X, Y, RW, RH = rect('rect'); n = 6; cw_ = RW / n
    for i in range(n):
        x0, x1 = int(round(i * cw_)), int(round((i + 1) * cw_)); g = np.arange(x0, x1) + .5; gx, gy = np.meshgrid((g - (x0 + x1) / 2) / ((x1 - x0) / 2) * 1.03, (np.arange(RH) + .5) / RH); lo = [.40, .46, .50, .54, .60, .70][i]; hi = [.965, .955, .945, .935, .92, .90][i]
        blk = lambda al, ac, lo=lo, hi=hi: sm(lo - .05, lo + .06, al - .06 * np.abs(ac)) * sm(hi + .02, hi - .02, al + .035 * np.abs(ac)); d = dict(base=C(.94, .94, .935), dark=C(.88, .88, .88), edge=C(.94, .94, .935), ew=.1, ea=0, sa=.08, ter=(np.array([.080, .068, .066]), blk)); al = np.clip(gy, 0, .995); lm = np.maximum(outline(al), .05); a, b, h, ao, ed = feather(al, np.clip(gx, -lm, lm), .052, .012, d, d, rng.rand(), split=.4)
        W[Y:Y + RH, X + x0:X + x1] = a; S[Y:Y + RH, X + x0:X + x1] = b; H[Y:Y + RH, X + x0:X + x1] = h; A[Y:Y + RH, X + x0:X + x1] = ao; O[Y:Y + RH, X + x0:X + x1] = .5
# ---------------------------------------------------------------- horn and skin
def bill_leg():
    X, Y, RW, RH = rect('bill'); u, v = np.meshgrid((np.arange(RW) + .5) / RW, (np.arange(RH) + .5) / RH)   # u 0 at the face .. 1 the tip; v 0 along the ridge .. .5 the lower edge of the upper half, .5 .. 1 the lower half
    n = noise(u * 60, v * 9) * .5 + noise(u * 160, v * 22) * .3 + noise(u * 18, v * 5) * .2; c = mix(np.broadcast_to(C(.150, .137, .135), u.shape + (3,)), C(.245, .222, .212), n * sm(.9, .1, u)); c = c * (.86 + .22 * noise(u * 9, v * 40))[..., None]
    nos = np.exp(-((v - .285) / .030) ** 2) * sm(.10, .16, u) * sm(.36, .28, u); gro = np.exp(-((v - .27) / .07) ** 2) * sm(.05, .12, u) * sm(.62, .40, u); c = c * (1 - .80 * nos - .22 * gro)[..., None]; low = np.exp(-((v - .80) / .16) ** 2) * sm(.55, .05, u); c = mix(c, C(.33, .275, .245), .45 * low)
    W[Y:Y + RH, X:X + RW] = c; S[Y:Y + RH, X:X + RW] = c * .72; H[Y:Y + RH, X:X + RW] = .5 + .18 * (noise(u * 26, v * 60) - .5) - .35 * nos - .15 * gro; A[Y:Y + RH, X:X + RW] = 1 - .5 * nos; O[Y:Y + RH, X:X + RW] = .5
    # the leg: u round it, 0 in front; v from the heel joint (0) to the toes' ends (1). Broad plates in front, a net of small ones at the back and sides
    X, Y, RW, RH = rect('leg'); u, v = np.meshgrid((np.arange(RW) + .5) / RW, (np.arange(RH) + .5) / RH); fr = np.abs((u + .5) % 1 - .5) * 2; pl = np.abs((v * 34 + .4 * noise(u * 5, v * 40)) % 1 - .5) * 2; r_ = np.floor(v * 46); hx = np.abs((u * 12 + .5 * (r_ % 2)) % 1 - .5) * 2; hy = np.abs((v * 46) % 1 - .5) * 2; net = np.maximum(sm(.78, .98, hx), sm(.72, .97, hy)); pla = sm(.80, .98, pl); g = mix(pla, net, sm(.30, .46, fr))
    n = noise(u * 7, v * 22); c = mix(np.broadcast_to(C(.735, .335, .160), u.shape + (3,)), C(.84, .455, .250), n); c = mix(c, C(.44, .165, .090), .70 * g); c = mix(c, C(.54, .215, .125), .6 * sm(.5, .9, noise(u * 3 + 9, v * 6)))
    W[Y:Y + RH, X:X + RW] = c; S[Y:Y + RH, X:X + RW] = c * C(1.06, .84, .66); H[Y:Y + RH, X:X + RW] = .62 - .42 * g; A[Y:Y + RH, X:X + RW] = 1 - .35 * g; O[Y:Y + RH, X:X + RW] = .5
def eyering():
    """the eye lies in feathers: their short tips stand round it like lashes, dark, with a thin pale lid that shows only here and there above and below. Laid over the face"""
    X, Y, RW, RH = rect('body'); u = (np.arange(int(RW * .78), RW) + .5) / RW; v = (np.arange(RH) + .5) / RH; uu, vv = np.meshgrid(u, v); px, py, ax = flat(uu, vv * 2 * np.pi); r = np.hypot((px - EYE[0]) / 1.05, py - EYE[1]); an = np.arctan2(py - EYE[1], px - EYE[0]); ok = (r < 30) & (ax > 4)
    side = (vv > .5) * 7.; ray = noise(an * 9 + 40 + side, r * .22 + side); big = noise(an * 2.4 + 90 + side * 3, 3. + side); rr = r + (ray - .5) * 2.6 + (big - .5) * 1.6      # nowhere a clean circle
    lid = .46 * np.exp(-((rr - 14.2) / 1.25) ** 2) * sm(.20, .85, np.abs(np.sin(an + .15))) * sm(.25, .70, big) * (.45 + .55 * ray); rim = .62 * np.exp(-((rr - 15.6) / 3.0) ** 2) * (.55 + .45 * ray); ins = sm(14.2, 12.6, rr); ix = np.ix_(np.arange(RH) + Y, (np.arange(int(RW * .78), RW)) + X)
    for M_, pal, dk in ((W, C(.60, .555, .50), C(.105, .088, .080)), (S, C(.50, .48, .46), C(.055, .05, .052))): c = M_[ix]; c = mix(c, dk, rim * ok); c = mix(c, pal, lid * ok); c = mix(c, C(.045, .037, .035), ins * ok); M_[ix] = c
    h = H[ix]; H[ix] = np.where(ok, h + .25 * lid + .22 * (ray - .5) * np.exp(-((r - 17) / 5) ** 2) - .3 * ins, h)
EYE = (211, 173)
def main(out):
    x, y, w, h = LAY['body']; W[int(y * U):int((y + h) * U), int((x + w * .97) * U):int((x + w) * U)] = C(.20, .175, .16); S[int(y * U):int((y + h) * U), int((x + w * .97) * U):int((x + w) * U)] = C(.12, .11, .11)      # the skin at the root of the bill
    n = body_feathers(); tiles(); wing_sheet('wing', 1); wing_sheet('wingL', 2); remiges(); bill_leg(); eyering(); M = N // 2
    save = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((M, M), Image.BOX if N > 2048 else Image.LANCZOS).save(f, quality=q, subsampling=0)
    x, y, w, h = LAY['leg']; keep = W[int(y * U):int((y + h) * U), int(x * U):int((x + w) * U)].copy(); W[:] = W * mix(C(.985, .965, 1.045), C(1, 1, 1), sm(.46, .62, W.min(-1))[..., None]); W[int(y * U):int((y + h) * U), int(x * U):int((x + w) * U)] = keep      # the winter browns are greyish, not olive
    save(W, out + '/turnstone-winter.jpg', 88); save(S, out + '/turnstone-breeding.jpg', 88); save(np.stack([H, A, O], -1), out + '/turnstone-relief.jpg', 86); print('feathers', n, [os.path.getsize(out + '/turnstone-%s.jpg' % k) for k in ('winter', 'breeding', 'relief')])
if __name__ == '__main__': main(sys.argv[1])
