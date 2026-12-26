"""Curly hair, step 2 and 3: a picture of single locks and small curls, and the strips that carry it.

White curls cannot be made of bands of combed hair (strips.py, atlas.py): every band is one flat thing that catches the light by itself, and a head of them reads
as wood shavings. Nor of ringlets painted whole: short ones that lie over one another show only pieces of a turn, and read as chips. A curl is a LOCK, two or three
millimetres of hairs that stay together, winding through the air; what one sees of it is that lock coming round, going behind itself and leaving a hole one looks
through. So here the lock itself is painted, straight, hair by hair (forty hairs, some of them leaving it), and card() lays it along the real winding way of every
curl on a narrow strip that turns to face the eye at each of its points: a round lock looks the same from all sides. The hole, the turn behind and the next curl
under it are then really there. Under those lie small curls painted whole, for depth, and mats of short curly hair on the skin.
The picture (curls.jpg) has two halves. Upper: red, how light a hair is and how deep it lies; green, the hair's own number; blue, how much of the pixel is hair.
Lower, the same places: which way the hair runs there (across, along, toward the eye). What is where: CELLS (from, to across the picture; from, to down its half).
Used by styles that ask for it (thin-curls.py); every other style keeps strands.jpg. STRAND16 (055zzz6za) reads "pic" in the hair's file.
  python tools/hair/ringlets.py <out folder>                                              (numpy, scipy, Pillow)"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drape import *
from strips import *
SIZE, SS, WIDE, LONG = 1024, 4, .012, .048                                          # the picture, how much finer it is painted, an eighth of it in metres of hair, and its half
PITCH = dict(ring1=.0125, ring2=.0095, ring3=.0140, ring4=.0080, ring5=.0110, ring6=.0155)      # one turn of each painted curl, metres along it
CELLS = {**{f'lock{k + 1}': (k / 16, (k + 1) / 16, 0, 1) for k in range(6)}, **{f'ring{k + 1}': ((3 + k // 2) / 8, (4 + k // 2) / 8, (k % 2) * .5, (k % 2) * .5 + .5) for k in range(6)}, 'mat': (6 / 8, 7 / 8, 0, 1), 'few1': (14 / 16, 15 / 16, 0, .5), 'few2': (15 / 16, 1, 0, .5), 'few3': (14 / 16, 15 / 16, .5, 1), 'few4': (15 / 16, 1, .5, 1)}
COVER = np.array([.66, .58, .40, .42, .42, .42, .60, .12])                          # how much of a strip is hair, by eighth of the picture
def smooth(r, shape, k):
    """slow random wander along each hair, about -1 to 1"""
    e = int(4 * k) + 1; return gaussian_filter1d(r.normal(0, 1, (shape[0], shape[1] + 2 * e)), k, axis=1)[:, e:-e] * np.sqrt(2 * np.sqrt(np.pi) * k)

def paint(hairs, w, h, px):
    """hairs: (x, y, z, half width, tone, number, how solid) along each, metres, y down the picture, z toward the eye. The nearest hair wins"""
    W, H = w * SS, h * SS; f = SS / px; P = [[] for _ in range(8)]
    for x, y, z, hw, tone, num, a in hairs:
        d = np.stack([np.gradient(x), np.gradient(y), np.gradient(z)], 1); L = np.linalg.norm(d, axis=1); n = int(L.sum() * f / .7) + 2; s = np.r_[0, np.cumsum((L[1:] + L[:-1]) / 2)]; t = np.linspace(0, s[-1], n); g = lambda v: np.interp(t, s, np.broadcast_to(v, len(x)))
        X, Y, Z = g(x) * f, g(y) * f, g(z); D = unit(np.stack([g(d[:, 0]), g(d[:, 1]), g(d[:, 2])], 1)); D = D * np.where(D[:, 1:2] < 0, -1, 1); R = g(hw) * f; T = g(tone); al = g(a); q = unit(np.stack([-D[:, 1], D[:, 0]], 1) + 1e-6)
        for o in np.arange(-3, 3.01, .7):                                            # across the hair
            k = (np.abs(o) <= R) & (al > .02); e = np.sqrt(np.clip(1 - (o / np.maximum(R, .5)) ** 2, 0, 1)); i = (X + q[:, 0] * o).astype(int) + (Y + q[:, 1] * o).astype(int) * W; k &= (X + q[:, 0] * o >= 0) & (X + q[:, 0] * o < W) & (Y + q[:, 1] * o >= 0) & (Y + q[:, 1] * o < H)
            for l, v in zip(P, (i, Z + e * R / f, T * (.80 + .20 * e), np.full(n, num), D[:, 0], D[:, 1], D[:, 2], al)): l.append(v[k])
    i, Z, T, N, dx, dy, dz, al = (np.concatenate(l) for l in P); i = i.astype(int); keep = np.random.default_rng(3).random(len(i)) < al; i, Z, T, N, dx, dy, dz = (v[keep] for v in (i, Z, T, N, dx, dy, dz)); o = np.argsort(Z, kind='stable'); im = np.zeros((W * H, 7)); im[i[o]] = np.stack([T, N, np.ones(len(T)), dx, dy, dz, Z], 1)[o]; return im.reshape(H, W, 7)


def finish(im, deep=1., reach=.0022, floor=.24, px=None):
    """light in the depth of the curl, then down to the size of the picture; where there is no hair the colours of the nearest hair run on, so nothing pale or dark bleeds in"""
    k = reach * SS / px; z, c = im[..., 6], im[..., 2]; m = gaussian_filter(np.where(c > 0, z, 0), k, mode='constant') / np.maximum(gaussian_filter(c, k, mode='constant'), .03); top = gaussian_filter(np.where(c > 0, np.maximum(z, m), m), k * .5, mode='nearest'); d = np.clip(top - z, 0, 1) / .0040
    im[..., 0] *= floor + (1 - floor) * np.exp(-1.4 * deep * d ** 1.15); H, W = c.shape; g = im[..., :6].reshape(H // SS, SS, W // SS, SS, 6).transpose(0, 2, 1, 3, 4).reshape(H // SS, W // SS, SS * SS, 6); a = g[..., 2:3]; s = a.sum(2); v = np.concatenate([(g[..., :2] * a).sum(2), (g[..., 3:] * a).sum(2)], 2); cov = s / (SS * SS); r = np.where(s > 0, v / np.maximum(s, 1e-6), 0); num = v * 1.; w = s * 1.
    out = r; done = s > .5
    for q in (1.5, 4, 12, 40): f = gaussian_filter(num, (q, q, 0), mode='nearest') / np.maximum(gaussian_filter(w, (q, q, 0), mode='nearest'), 1e-9); ok = gaussian_filter(w, (q, q, 0), mode='nearest') > 1e-4; out = np.where(~done & ok, f, out); done |= ok
    out[~done[..., 0]] = [.7, .5, 0, 1, 0]; return np.concatenate([out[..., :2], cov, unit(out[..., 2:]) * .5 + .5], 2)


def lock(seed, n=40, wide=.0040, body=.0011, thick=(.000026, .000038), stray=6, split=0., own=.35, tip=.55, root=.55, parts=6, gap=.50):
    """one lock, straight: thin wisps of hairs that lie side by side with a little light between them (parts, gap), cross, let go of one another toward the end and stop
    at different lengths. body: half its thickness; split: how far it parts into two; stray: hairs that keep their distance; own: how much each wanders.
    Drawn half as wide again as it is, so a hair is a pixel"""
    r = np.random.default_rng(seed); m = 360; s = np.linspace(0, 1, m); out = []; y = .0006 + (LONG - .0012) * s; w1, w2, w3 = smooth(r, (n + stray, m), 70), smooth(r, (n + stray, m), 24), smooth(r, (n + stray, m), 70); ax = smooth(r, (1, m), 80)[0] * .00016; X = 1.5
    g = (root + (1 - root) * S(0, .16, s)) * (1 - (1 - tip) * S(.72, 1., s)); a = r.uniform(0, TAU, parts); q = np.sqrt((np.arange(parts) + .5) / parts); a = np.arange(parts) * 2.4 + a[0]; cx, cz, cw, ct = np.cos(a) * q, np.sin(a) * q * .8, smooth(r, (parts, m), 60) * .42, r.uniform(.46, 1., parts); share = r.dirichlet(np.full(parts, 3.)); of = r.choice(parts, n, p=share); size = gap / np.sqrt(parts)
    for i in range(n + stray):
        free = i >= n; p = of[i] if not free else 0; e = r.normal(0, 1, 2) * size
        if free: b = r.uniform(0, TAU); d = r.uniform(1.1, 1.75); x0, z0 = np.cos(b) * d, np.sin(b) * d * .8
        else: x0, z0 = cx[p] + e[0], cz[p] + e[1]
        x = ax + ((x0 + (w1[i] * own * (1.4 if free else .55) + w2[i] * .08) + (0 if free else cw[p])) * g + split * np.sign(x0) * S(.25, .8, s)) * body; x = np.tanh(x / (wide * .46)) * wide * .46
        end = 1 - .45 * r.random() ** 1.6; a0 = r.uniform(0, .3) if free else (r.uniform(0, .25) if r.random() < .2 else -1); z = (z0 + w3[i] * .3) * g * body
        out.append((wide * X / 2 + x * X, y, z, r.uniform(*thick) * X * (1 - .5 * S(end - .22, end, s)) * (s <= end) * (s >= a0), r.uniform(.66, 1.) * (1 if free else ct[p]), r.random(), (1 - S(end - .06, end, s)) * (S(a0, a0 + .05, s) if a0 >= 0 else 1)))
    return out


def singles(seed, n=5, wide=.0040, long=LONG, thick=(.000021, .000030)):
    """a few hairs side by side, each its own way, each its own length"""
    r = np.random.default_rng(seed); m = 300; s = np.linspace(0, 1, m); X = 1.5; out = []; a, b = r.permutation((np.arange(n) + .5) / n * 2 - 1), r.permutation((np.arange(n) + .5) / n * 2 - 1)
    for i in range(n):
        k = S(.05, r.uniform(.6, 1.), s); x = (a[i] * .45 * (1 - k) + b[i] * r.uniform(.7, 1.) * k + smooth(r, (1, m), 50)[0] * .30 * S(0, .25, s) + smooth(r, (1, m), 20)[0] * .07) * wide * .5; x = np.tanh(x / (wide * .45)) * wide * .45; end = r.uniform(.45, 1.); a0 = r.uniform(0, .15)
        out.append((wide * X / 2 + x * X, .0006 + (long - .0012) * s, smooth(r, (1, m), 60)[0] * .0004, r.uniform(*thick) * X * (1 - .6 * S(end - .35, end, s)) * (s <= end) * (s >= a0), r.uniform(.88, 1.), r.random(), 1 - S(end - .10, end, s)))
    return out


def ring(seed, n, R, turn, long=.0222, top=.0008, thick=(.000028, .000040), band=.34, frizz=9, tip=.75, part=.45, root=.16, wide=WIDE, open_=.1, second=.35):
    """a small curl seen from the side: one lock (and a thinner one beside it: second) winding so loosely that one looks through it. R: how wide; turn: how far one
    turn climbs; band: how far the hairs of the lock lie apart round the turn (radians); part: how much they let go toward the end; frizz: hairs out of step"""
    r = np.random.default_rng(seed); m = 300; s = np.linspace(0, 1, m); y = top + long * s; out = []; ax = np.tanh(smooth(r, (2, m), m * .22) * .8) * .0011 * S(0, .25, s); breathe = 1 + .16 * smooth(r, (1, m), m * .12)[0]; pace = np.cumsum(1 + .28 * smooth(r, (1, m), m * .14)[0]); pace = pace / pace[-1] * long / turn
    G = S(0, root, s) * (1 - (1 - tip) * S(.62, 1., s)) * (1 + open_ * S(.3, 1., s)) * breathe; k0 = r.uniform(0, TAU); fit = lambda x: wide / 2 + np.tanh((x - wide / 2) / (wide * .485)) * wide * .485
    for j, cnt in enumerate((n, int(n * second))):
        lead = k0 + j * r.uniform(.9, 1.5) + .4 * smooth(r, (1, m), m * .16)[0]; o = r.normal(0, band * (.8 if j else 1), cnt); rho = (1 + r.normal(0, .10, cnt)) * (1.10 if j else 1); w1, w2 = smooth(r, (cnt, m), m * .12), smooth(r, (cnt, m), m * .04); end = 1 - .35 * r.random(cnt) ** 1.6
        for i in range(cnt):
            loose = part * S(.25, 1., s); ph = lead + pace * TAU + o[i] * (.75 + 1.1 * loose) + w1[i] * (.08 + .5 * loose) + w2[i] * .04; q = R * G * (rho[i] + w1[(i + 7) % cnt] * (.05 + .18 * loose)); e = y + w2[(i + 3) % cnt] * .00012 * S(0, .1, s); a = end[i]
            out.append((fit(wide / 2 + ax[0] + np.sin(ph) * q), e, ax[1] + np.cos(ph) * q, r.uniform(*thick) * (1 - .5 * S(a - .18, a, s)) * (s <= a), r.uniform(.68, 1.), r.random(), 1 - S(a - .05, a, s)))
    for i in range(frizz):
        a, b = r.uniform(0, .45), r.uniform(.6, 1.); q = R * G * r.uniform(.7, 1.45) * (1 + .22 * smooth(r, (1, m), m * .08)[0]); ph = r.uniform(0, TAU) + pace * TAU * r.uniform(.5, 1.3) + .9 * smooth(r, (1, m), m * .10)[0]
        out.append((fit(wide / 2 + ax[0] + np.sin(ph) * q), y, ax[1] + np.cos(ph) * q, r.uniform(thick[0] * .8, thick[1] * .85) * (s >= a) * (s <= b), r.uniform(.75, 1.), r.random(), S(a, a + .05, s) * (1 - S(b - .10, b, s))))
    return out


def mat(seed, n=430, wide=WIDE, tall=LONG):
    """short curly hair lying every way, thinning out raggedly to all four sides, so one piece melts into the next"""
    r = np.random.default_rng(seed); out = []; m = 150; s = np.linspace(0, 1, m); locks = 120
    for k in range(locks):
        e = r.normal(0, .42); c = np.array([wide * (.5 + .36 * np.tanh(e)), tall * (.08 + .84 * (k + r.random()) / locks)]); a = r.normal(np.pi / 2, .75); R = r.uniform(.0014, .0032); L = r.uniform(.007, .016); turns = L / r.uniform(.0075, .0130); h = r.choice([-1, 1]); z = r.uniform(-.0018, .0014) * (1 - .4 * abs(e)); ph0 = r.uniform(0, TAU); u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)]); bend = r.normal(0, .35); far = max(abs(c[0] / wide * 2 - 1) * 1.15, abs(c[1] / tall * 2 - 1)); share = 1 - .85 * S(.30, .95, far)
        for i in range(max(int(n / locks * r.uniform(.5, 1.6) * share), 1)):
            ph = ph0 + h * TAU * turns * s + r.normal(0, .34) + .6 * smooth(r, (1, m), 22)[0]; q = R * r.uniform(.80, 1.2) * S(0, .2, s); t = (s - .5) * L; x = c[0] + u[0] * t + v[0] * (np.sin(ph) * q + bend * t * t * 60) + r.normal(0, .0003); y = c[1] + u[1] * t + v[1] * (np.sin(ph) * q + bend * t * t * 60) + r.normal(0, .0003); b = r.uniform(.6, 1.); g = r.uniform(0, .0022)
            out.append((x, y, z + np.cos(ph) * q * .8, np.where((s < b) & (x > .0003) & (x < wide - .0003), r.uniform(.000028, .000040), 0) * (1 - .5 * S(b - .2, b, s)), r.uniform(.42, .78), r.random(), S(0, .10, s) * (1 - S(b - .10, b, s)) * S(g, g + .0012, np.minimum(np.minimum(x, wide - x), np.minimum(y - .001, tall - .001 - y)))))
    return out


def card(M, H, x, cell, half, rows=7, out=None, mirror=False, layer=5., v=(0., 1.), turn=True, bulge=.22, roll=0., thin=None, bend=None, across=3, round_=0., bends=0.):
    """a piece of the picture along the curve x. half: half its width, metres; mirror: wound the other way; turn: it faces the eye at every one of its points; if not, it
    lies as it is laid (the mat on the skin). thin: a share of the width, at the points of x. bend: which way is outward from the middle of the turn (at the points of
    x), for a lock that winds: STRAND16 bends the hairs between two rows of points along the arc they leave out, so eight rows a turn make a round ring. across, round_,
    bends (for one that lies as it is laid): points across it; how far its light turns from edge to edge, as on a rope (1) or a flat band (0); how much closer its rows lie where it turns"""
    u0, u1, a, b = CELLS[cell]; a, b = a + (b - a) * v[0], a + (b - a) * v[1]; o = bend if bend is not None else x - H.C if out is None else out; o = np.broadcast_to(o, x.shape); o = along(x, o, rows, 0); wd = half * (np.ones(rows) if thin is None else along(x, thin, rows, 0)); rise = np.zeros(rows)
    if bend is None and bends:
        f, _, L = resample(x, 160); e = unit(np.diff(f, axis=0)); a_ = np.r_[0, np.arccos(np.clip((e[1:] * e[:-1]).sum(1), -1, 1)), 0]; a_ = gaussian_filter1d(a_, 4, mode='nearest') ** .5; c = np.r_[0, np.cumsum((a_[1:] + a_[:-1]) / 2)]; s = np.linspace(0, 1, 160); c = bends * c / max(c[-1], 1e-6) + (1 - bends) * s; t = np.interp(np.linspace(0, 1, rows), c, s)
        at = lambda v, z: np.stack([np.interp(z, np.linspace(0, 1, len(v)), v[:, k]) for k in range(3)], 1); T = unit(at(f, np.minimum(t + .012, 1)) - at(f, np.maximum(t - .012, 0))); n = len(x); x = at(f, t); o = at(o, t); wd = half * (np.ones(rows) if thin is None else np.interp(t, np.linspace(0, 1, n), thin))
    elif bend is None: x, t, L = resample(x, rows); T = unit(np.gradient(x, axis=0))
    else:                                                                             # rows of points close together where the lock turns sharply, far apart where it runs on
        f, _, L = resample(gaussian_filter1d(x, 1.3, axis=0, mode='nearest'), 160); e = unit(np.diff(f, axis=0)); a_ = np.r_[0, np.arccos(np.clip((e[1:] * e[:-1]).sum(1), -1, 1)), 0]; a_ = gaussian_filter1d(a_, 3, mode='nearest'); c = np.r_[0, np.cumsum((a_[1:] + a_[:-1]) / 2)]; s = np.linspace(0, 1, 160); c = .78 * c / max(c[-1], 1e-6) + .22 * s
        t = np.interp(np.linspace(0, 1, rows), c, s); at = lambda z: np.stack([np.interp(z, s, f[:, k]) for k in range(3)], 1); x = at(t); o = at(t) * 0 + np.stack([np.interp(t, np.linspace(0, 1, len(o)), o[:, k]) for k in range(3)], 1); T = unit(at(np.minimum(t + .012, 1)) - at(np.maximum(t - .012, 0)))
        w = at((t[1:] + t[:-1]) / 2) - (x[1:] + x[:-1]) / 2; w = np.concatenate([w[:1], (w[1:] + w[:-1]) / 2, w[-1:]]); w = w - T * dot(w, T); rise = np.linalg.norm(w, axis=1); o = w + unit(o) * .00004
    N = unit(o - T * dot(o, T)); B = np.cross(T, N)
    if roll: N, B = N * np.cos(roll) + B * np.sin(roll), B * np.cos(roll) - N * np.sin(roll)
    k = 2 if turn else across; u = np.linspace(-1, 1, k); e = B[:, None] * (u[None, :, None] * wd[:, None, None]); P = x[:, None] + e + (0 if turn else N[:, None] * ((1 - u[None, :, None] ** 2) * bulge * wd[:, None, None])); w = u * (-1 if mirror else 1); U = u0 + (u1 - u0) * (.02 + .96 * (w * .5 + .5)); code = np.full(rows, 2. if mirror else 0.)
    if turn:                                                                          # which side of its strip a point is on, and: how far one turn climbs in the picture (a painted curl), or how far the hair arches over the straight line between two rows (a lock)
        if cell in PITCH: lev = np.full(rows, 14 + int(round((PITCH[cell] * 1000 - 8) / 1.5)))
        elif bend is None: lev = np.zeros(rows)
        else: lev = np.clip(np.round(rise / .00006), 0, 13); code += np.arange(rows) % 2
        kind = ((214 + 2 * lev)[:, None] + (w > 0)[None]).ravel() / 85.
    else: kind = HAIR
    V = np.clip((a + (b - a) * t) * .5, .0006, .4985) + .5 * code
    Nn = unit(N[:, None] + B[:, None] * (u[None, :, None] * round_)) if round_ and not turn else np.broadcast_to(N[:, None], P.shape)
    M.add(P, np.broadcast_to(T[:, None], P.shape), Nn, np.broadcast_to(U, P.shape[:2]), np.broadcast_to(V[:, None], P.shape[:2]), t[:, None], grid(rows, k), kind=kind, layer=layer, half=-e if turn else None); return L


PIC = dict(n='curls', turn=round(.001 / LONG * .5, 6), half=HALF, dense=round(1 / (WIDE * 8), 2))      # what STRAND16 has to know of it


def picture():
    px = LONG / (SIZE // 2); h = SIZE // 2; f = lambda hairs, w, **k: finish(paint(hairs, w, h, px), px=px, **k); low = lambda H: [(x, y + LONG / 2, *q) for x, y, *q in H]; side = lambda H, d: [(x + d, *q) for x, *q in H]
    L = dict(deep=1.4, reach=.0010, floor=.25); G = dict(deep=.9, floor=.26); few = lambda sd, n: [(x, y * .5, *q) for x, y, *q in singles(sd, n)]
    return np.concatenate([
        f(lock(11, 40, body=.00125, parts=7), 64, **L), f(lock(12, 34, body=.0013, stray=8, own=.5, parts=6), 64, **L), f(lock(13, 38, body=.0012, split=.55, parts=6), 64, **L), f(lock(14, 26, body=.0012, stray=9, own=.65, tip=.8, parts=7), 64, **L), f(lock(15, 15, body=.0010, stray=5, own=.6, tip=.6, parts=4), 64, **L), f(lock(16, 10, body=.0012, stray=5, own=.9, tip=.9, parts=5), 64, **L),
        f(ring(21, 40, .0040, PITCH['ring1']) + low(ring(22, 34, .0031, PITCH['ring2'], band=.40)), 128, **G), f(ring(23, 38, .0046, PITCH['ring3'], band=.30) + low(ring(24, 36, .0026, PITCH['ring4'], band=.46, part=.7)), 128, **G), f(ring(25, 24, .0038, PITCH['ring5'], band=.42, part=.9, frizz=14) + low(ring(26, 34, .0050, PITCH['ring6'], band=.28, second=.6)), 128, **G),
        f(mat(19), 128, deep=.7, floor=.55), f(few(31, 4) + side(few(32, 3), .006) + low(few(33, 5) + side(few(34, 2), .006)), 128, floor=.6)], 1)


def main(out):
    from PIL import Image
    a = picture(); im = (np.clip(np.concatenate([a[..., :3], a[..., 3:]], 0), 0, 1) * 255 + .5).astype('u1'); Image.fromarray(im).save(out + '/curls.jpg', quality=90, subsampling=0); Image.fromarray(im).resize((SIZE // 2, SIZE // 2), Image.LANCZOS).save(out + '/curls-512.jpg', quality=90, subsampling=0); return a


if __name__ == '__main__': a = main(sys.argv[1]); print(a.shape, 'filled', [a[24:-24, k * 128:(k + 1) * 128, 2].mean().round(2) for k in range(8)])
