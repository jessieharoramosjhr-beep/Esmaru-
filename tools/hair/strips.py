"""Hair, step 3: from locks to what the game draws.

A lock becomes a narrow curved strip (a slice of a tube, so light rolls over it) that carries part of the strand picture; a
single hair becomes a ribbon that always faces the eye; a braid is three flattened ropes that pass over and under one another.
Then every point learns how open it lies (hair under hair is dark), which simulated guide strands move it, and the head and
neck learn how much hair shades them. Written as one file a person: game/characters/hair/<name>.bin and .json.

A point is 24 bytes: place 3 x 16 bit in a box, openness 8, single hair's half width 8 (0 on a strip); along the strand 3 x 8
and lock number 8; outward 3 x 8 and how far along 8; picture place 2 x 16; guide a, guide b, how much of b, what it is.
Used by tools/hair/lisuna.py and tools/hair/people.py.                                        (numpy, scipy)"""
import json, numpy as np
from drape import *
COLS = 8; WIRE = .0016; LAYERS = 8                                                   # strips in the picture; the widest single hair (half width), metres
HAIR, CLOTH, CORD, CARD = 0, 1, 2, 3; HALF = .016                                       # CARD: a card that turns on its own middle line to face the eye (ringlets.py), and the widest of them (half width)


class Mesh:
    def __init__(s): s.p, s.t, s.n, s.uv, s.wid, s.lock, s.along, s.kind, s.I, s.layer, s.half, s.k, s.nl = [], [], [], [], [], [], [], [], [], [], [], 0, 0

    def add(s, P, T, N, U, V, along, tri, wid=0., kind=HAIR, layer=0., half=None):
        """a grid of points a strip: P (rows, across, 3). half: from each point to the middle line of its card, for cards that turn to the eye (ringlets.py)"""
        n = P.shape[0] * P.shape[1]; s.p.append(P.reshape(-1, 3)); s.t.append(T.reshape(-1, 3)); s.n.append(N.reshape(-1, 3)); s.uv.append(np.stack([U.ravel(), V.ravel()], 1)); s.along.append(np.broadcast_to(along, P.shape[:2]).ravel()); s.wid.append(np.broadcast_to(wid, P.shape[:2]).ravel()); s.lock.append(np.full(n, s.nl)); s.half.append(np.zeros((n, 3)) if half is None else half.reshape(-1, 3)); s.kind.append(np.full(n, kind)); s.I.append(tri + s.k); s.layer.append(np.full(len(tri), layer)); s.k += n; s.nl += 1

    def done(s):
        s.P, s.T, s.N, s.UV = (np.concatenate(a).astype(float) for a in (s.p, s.t, s.n, s.uv)); s.W, s.A = np.concatenate(s.wid).astype(float), np.concatenate(s.along).astype(float); s.K, s.L, s.HW = np.concatenate(s.kind), np.concatenate(s.lock), np.concatenate(s.half); s.T, s.N = unit(s.T), unit(s.N); L = np.concatenate(s.layer); s.I = np.concatenate(s.I)[np.argsort(L, kind='stable')]; return s


def grid(r, a): i = np.arange(r - 1)[:, None] * a + np.arange(a - 1)[None]; i = i.ravel(); return np.concatenate([np.stack([i, i + a, i + 1], 1), np.stack([i + 1, i + a, i + a + 1], 1)])


def resample(x, r, bias=0.):
    """r points along one curve; bias > 0 puts more of them near the root"""
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; t = np.linspace(0, 1, r); t = t ** (1 + bias); s = t * L[-1]; return np.stack([np.interp(s, L, x[:, c]) for c in range(3)], 1), t, L[-1]


def along(x, a, r, bias):
    """a value or direction known at the points of a curve, at r points along it"""
    a = np.asarray(a, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; t = np.linspace(0, 1, r) ** (1 + bias) * L[-1]; return np.interp(t, L, a) if a.ndim == 1 else np.stack([np.interp(t, L, a[:, c]) for c in range(a.shape[1])], 1)


def strip(M, H, x, width, col, rows=20, across=5, bulge=.28, roll=0., out=None, lift=0., v=(.0, .988), layer=0., bias=.35, side=1., kind=HAIR, smooth=2., mass=0.):
    """one lock as a curved strip. width: (root, middle, tip) in metres; roll: lean of the strip about the lock, radians; out:
    which way is outward, at the points of x (the head's own way out if not given); mass: how much it is lit as part of the whole head
    or beard and not as a strip of its own (short hair whose every strip catches the light by itself looks like scales); v: from where
    to where down the picture, or (start, halfway, end): a short lock that still has to end in points must reach the picture's end"""
    roll = np.full(rows, roll) if np.ndim(roll) == 0 else along(x, roll, rows, bias); out = None if out is None else along(x, out, rows, bias); x, t, L = resample(x, rows, bias); T = unit(np.gradient(x, axis=0)); c = H.C; o = x - c; low = S(.02, -.05, o[:, 1])[:, None]; o = unit(o * np.concatenate([np.ones_like(low), 1 - low, np.ones_like(low)], 1)) if out is None else out
    if smooth: o = gaussian_filter1d(o, smooth, axis=0, mode='nearest')
    N = unit(o - T * dot(o, T)); N0 = N; B = np.cross(T, N); a = roll[:, None]; N, B = N * np.cos(a) + B * np.sin(a), B * np.cos(a) - N * np.sin(a)
    w = np.interp(t, [0, .04, .30, .70, 1], [width[0], mix(width[0], width[1], .35), width[1], mix(width[1], width[2], .35), width[2]]); u = np.linspace(-1, 1, across)
    P = x[:, None] + B[:, None] * (u[None, :, None] * w[:, None, None] * .5) + N[:, None] * ((1 - u[None, :, None] ** 2) * bulge * w[:, None, None] * .5 + lift - bulge * .25 * w[:, None, None]); Nn = unit((N * (1 - mass) + N0 * mass)[:, None] + B[:, None] * (u[None, :, None] * bulge * 1.7 * (1 - mass)))
    U = (col + .02 + .96 * (u * side * .5 + .5)) / COLS; M.add(P, np.broadcast_to(T[:, None], P.shape), Nn, np.broadcast_to(U, P.shape[:2]), np.broadcast_to((v[0] + (v[1] - v[0]) * t if len(v) == 2 else np.interp(t, [0, .5, 1], v))[:, None], P.shape[:2]), t[:, None], grid(rows, across), kind=kind, layer=layer); return L


def wire(M, x, half, rows=6, out=None, H=None, layer=9., bias=0.):
    """one single hair, a ribbon turned to the eye by the game. half: its half width at the root, metres"""
    x, t, L = resample(x, rows, bias); T = unit(np.gradient(x, axis=0)); N = unit(x - H.C) if out is None else out; N = unit(N - T * dot(N, T)); P = np.repeat(x[:, None], 2, 1); wd = half * (1 - .75 * t ** 2.2); U = np.broadcast_to(np.array([0., 1.]), (rows, 2))
    M.add(P, np.repeat(T[:, None], 2, 1), np.repeat(N[:, None], 2, 1), U, np.repeat(t[:, None], 2, 1), t[:, None], grid(rows, 2), wid=wd[:, None], layer=layer)


def tube(M, x, frame, a, b, col, vlen, rows, around=7, layer=5., v0=0., kind=HAIR, turns=1., ends=(0, 0)):
    """a flattened rope: x its middle, frame (N, B) rows; a, b its half axes along B and N (by row)"""
    N, B = frame; T = unit(np.gradient(x, axis=0)); th = np.linspace(0, TAU, around); ca, sa = np.cos(th)[None, :, None], np.sin(th)[None, :, None]; a, b = np.broadcast_to(a, (rows,))[:, None, None], np.broadcast_to(b, (rows,))[:, None, None]
    P = x[:, None] + B[:, None] * ca * a + N[:, None] * sa * b; Nn = unit(B[:, None] * ca / a + N[:, None] * sa / b); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; tri = np.abs((np.linspace(0, turns, around) + .25) % 1 * 2 - 1); U = (col + .06 + .88 * tri) / COLS
    M.add(P, np.broadcast_to(T[:, None], P.shape), Nn, np.broadcast_to(U, P.shape[:2]), np.broadcast_to((v0 + L / vlen)[:, None], P.shape[:2]), np.broadcast_to(np.linspace(0, 1, rows)[:, None], P.shape[:2]), grid(rows, around), kind=kind, layer=layer)


def braid(M, H, path, width, out, pitch=2.6, rows=84, tie=.022, tuft=.05, seed=1, col=5, flat=.62, end=True):
    """a three-strand plait along a path. width: (top, bottom) across it; pitch: how long one full turn is, in widths. Each strand
    swings side to side once a turn and dips under twice: x = sin(p), z = sin(2p), a third of a turn apart"""
    x, t, L = resample(path, rows); T = unit(np.gradient(gaussian_filter1d(x, 2, axis=0, mode='nearest'), axis=0)); o = np.broadcast_to(out, x.shape) if np.ndim(out) == 1 else along(path, out, rows, 0); N = unit(gaussian_filter1d(unit(o - T * dot(o, T)), 2, axis=0, mode='nearest')); N = unit(N - T * dot(N, T)); B = np.cross(T, N); W = mix(width[0], width[1], t ** .8)
    turns = L / (np.mean(W) * pitch); ph = TAU * np.cumsum(np.r_[0, np.diff(t)] / (W / W.mean())); ph = ph / ph[-1] * TAU * turns; r = np.random.default_rng(seed); cut = 1 - (tie + 0) / L if end else 2.
    tube(M, x, (N, B), W * .20, W * .13, 4, .16, rows, 6, layer=0)      # its dark middle, so no light comes through where the strands cross
    for k in range(3):
        p = ph + TAU * k / 3; g = S(0, .05, t) ; amp = W * .27 * mix(.55, 1, g); c = x + B * (np.sin(p) * amp)[:, None] + N * (np.sin(2 * p) * W * .135)[:, None]; lean = np.cos(p) * .62; Nk = unit(N * np.cos(lean * .5)[:, None] + B * np.sin(-np.sin(p) * .75)[:, None]); Tk = unit(np.gradient(c, axis=0)); Nk = unit(Nk - Tk * dot(Nk, Tk)); Bk = np.cross(Tk, Nk)
        thin = 1 - .45 * S(cut - .05, cut, t); tube(M, c, (Nk, Bk), W * .285 * thin, W * .285 * flat * thin * 1.12, col, .16, rows, 8, layer=5, v0=k * .31)
        for _ in range(14):                                                # short hairs that have worked loose from the plait
            i = r.integers(3, rows - 12); q = c[i:i + 9] + Nk[i:i + 9] * (W[i:i + 9] * .285 * flat + np.linspace(0, r.uniform(.003, .012), 9) ** 1.0)[:, None] + Bk[i:i + 9] * r.normal(0, .3) * W[i] * .3; wire(M, q, .00007, 5, H=H, out=Nk[i:i + 9][::2])
    if not end: return x, N, B, W
    e = x[-1]; d = T[-1]; i = int(np.argmin(np.abs(t - cut))); y = x[max(i - 3, 0):min(i + 4, rows)]; tube(M, resample(y, 6)[0], (np.repeat(N[i:i + 1], 6, 0), np.repeat(B[i:i + 1], 6, 0)), W[i] * .36, W[i] * .30, 7, .05, 6, 10, layer=7, kind=CORD)
    for k in range(9):                                                     # the loose end below the tie
        a = TAU * k / 9 + r.uniform(-.3, .3); s = np.linspace(0, 1, 12)[:, None]; l = tuft * r.uniform(.75, 1.15); dr = unit(B[-1] * np.cos(a) + N[-1] * np.sin(a)); q = x[i] + d * (l + tie * .5) * s + dr * (W[-1] * (.10 + .30 * np.sin(s * 2.0) * (1 - .55 * s))) + np.array([0, -1., 0]) * (s ** 2 * l * .25); strip(M, H, q, (W[-1] * .45, W[-1] * .62, W[-1] * .25), 1 if k % 2 else 2, rows=8, across=3, out=np.repeat(dr[None], len(q), 0), layer=6, v=(.30, .985), bias=0, smooth=0)
    return x, N, B, W


def openness(M, H, cell=.005, reach=.055, dirs=26, dense=1.0, extra=None, cov=None):
    """how much of the sky each point sees through the rest of the hair, and past the head and body; and the same for other
    points (extra: places, outward) with the hair alone, for the shade it throws on skin"""
    big = M.K >= 0; A, B, C = (M.P[M.I[:, k]] for k in range(3)); keep = M.W[M.I[:, 0]] == 0; A, B, C = A[keep], B[keep], C[keep]; cov = np.array([.9, .8, .6, .35, .95, 1., .5, 1.] if cov is None else cov)[np.minimum((M.UV[M.I[keep, 0], 0] * COLS).astype(int), 7)]; area = np.linalg.norm(np.cross(B - A, C - A), axis=1) / 2; r = np.random.default_rng(2); n = 260000; k = r.choice(len(A), n, p=area / area.sum()); u, v = r.random((2, n, 1)); f = u + v > 1; u, v = np.where(f, 1 - u, u), np.where(f, 1 - v, v); q = A[k] + (B[k] - A[k]) * u + (C[k] - A[k]) * v
    lo = np.minimum(M.P.min(0), H.P.min(0) if extra is None else np.minimum(H.P.min(0), extra[0].min(0))) - .06; lo[1] = min(M.P[:, 1].min(), 9) - .06; hi = M.P.max(0) + .06; sh = np.ceil((hi - lo) / cell).astype(int); D = np.zeros(sh, 'f4'); i = ((q - lo) / cell).astype(int); ok = ((i >= 0) & (i < sh)).all(1); np.add.at(D, tuple(i[ok].T), (cov[k] * area.sum() / n / cell ** 2)[ok]); D = gaussian_filter(D, .7) * dense
    g = np.arange(dirs) + .5; ph = np.arccos(1 - 2 * g / dirs); th = np.pi * (1 + 5 ** .5) * g; dv = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); steps = np.arange(1, 10) * reach / 9
    def solid(p): d = p - H.C; rr = np.linalg.norm(d, axis=-1); return (rr < H.rad(d / np.maximum(rr, 1e-6)[..., None]) - .003) & (d[..., 1] > -.085 * H.K)
    def see(P, N, body, start):
        out = np.zeros(len(P)); W = np.zeros(len(P))
        for d in dv:
            w = np.clip((N @ d) * .5 + .5, 0, 1) ** 1.5 * (.75 + .5 * max(d[1], 0)); tau = np.zeros(len(P)); block = np.zeros(len(P), bool)
            for s in steps: p = P + N * start + d * s; j = ((p - lo) / cell - .5); tau += map_coordinates(D, j.T, order=1, mode='constant') * (steps[0] / cell); block |= solid(p) if body else False
            out += w * np.where(block, 0, np.exp(-tau * .55)); W += w
        return out / W
    oc = see(M.P, M.N, True, .0025); return oc if extra is None else (oc, see(extra[0], extra[1], False, .004))


def guides(M, G):
    """tie every point to its two nearest guide strands. G (g, k, 3) in the same axes: a point's height along the hair picks where"""
    n = len(M.P); g, k, _ = G.shape
    if g == 1: f = np.stack([np.interp(np.linspace(0, k - 1, 60), np.arange(k), G[0, :, c]) for c in range(3)], 1); z = np.zeros(n, int); return z, z, np.zeros(n), cKDTree(f).query(M.P)[1] / 59
    fine = np.stack([np.stack([np.interp(np.linspace(0, k - 1, 40), np.arange(k), G[i, :, c]) for c in range(3)], 1) for i in range(g)]); d = np.stack([cKDTree(f).query(M.P)[0] for f in fine], 1); o = np.argsort(d, 1)[:, :2]; da, db = np.take_along_axis(d, o, 1).T; w = np.clip(.5 * (da / np.maximum(db, 1e-4)) ** 2, 0, .5)
    al = np.empty(n)
    for i in range(g): q = o[:, 0] == i; al[q] = cKDTree(fine[i]).query(M.P[q])[1] / 39 if q.any() else 0
    # one lock, one pair of guides: the pair most of its lower half would pick, or a strip would tear between two of them
    order = np.argsort(M.L, kind='stable'); cut = np.flatnonzero(np.diff(M.L[order])) + 1
    for q in np.split(order, cut):
        far = q[np.argsort(al[q])[len(q) // 2:]]; a = np.bincount(o[far, 0], minlength=g).argmax(); m = d[far].mean(0); m2 = m.copy(); m2[a] = 9; b = int(m2.argmin()); o[q, 0], o[q, 1] = a, b; w[q] = np.clip(.5 * (m[a] / max(m[b], 1e-4)) ** 2, 0, .5); al[q] = cKDTree(fine[a]).query(M.P[q])[1] / 39
    return o[:, 0], o[:, 1], w, al


def pack(path, name, M, oc, gd, G, meta, far=None, flip=True):
    """write one person. flip: from the tools' axes to the game's (x and z change sign)"""
    F = np.array([-1., 1., -1.]) if flip else np.ones(3); out, idx, info = [], [], {}; mid = lambda M: M.P + (M.HW if getattr(M, 'HW', None) is not None else 0); P = mid(M) if far is None else np.concatenate([mid(M), mid(far[0])]); lo, hi = (P * F).min(0) - 1e-4, (P * F).max(0) + 1e-4
    q8 = lambda v: np.clip(np.round(v * 127), -127, 127).astype('i1'); u8 = lambda v: np.clip(np.round(v * 255), 0, 255).astype('u1')
    def part(M, oc, gd):
        n = len(M.P); r = np.random.default_rng(9); num = r.random(M.nl + 1)[M.L]; num = .5 + (num - .5) * getattr(M, 'calm', 1.); V = np.zeros(n, dtype=[('p', '<u2', 3), ('o', 'u1'), ('w', 'u1'), ('t', 'i1', 3), ('l', 'i1'), ('n', 'i1', 3), ('a', 'i1'), ('uv', '<u2', 2), ('g', 'u1', 4)])
        assert len(M.P) < 65536, 'too many points for one mesh: %d' % len(M.P); V['p'] = np.round((mid(M) * F - lo) / (hi - lo) * 65535); V['o'] = u8(oc); V['w'] = np.clip(np.round(M.W / WIRE * 255), M.W > 0, 255); turn = M.K > 2.5; V['w'][turn] = np.clip(np.round(np.linalg.norm(M.HW[turn], axis=1) / HALF * 255), 1, 255); V['t'] = q8(M.T * F); V['l'] = q8(num * 2 - 1); V['n'] = q8(M.N * F); V['a'] = q8(M.A * 2 - 1); V['uv'][:, 0] = np.round(np.clip(M.UV[:, 0], 0, 1) * 65535); V['uv'][:, 1] = np.round(M.UV[:, 1] % 4 / 4 * 65535) if False else np.round(np.clip(M.UV[:, 1] / 4, 0, 1) * 65535)
        V['g'] = np.stack([gd[0], gd[1], np.round(gd[2] * 255), np.round(M.K * 85)], 1); along = gd[3]; V['a'] = q8(along * 2 - 1)
        # from the innermost lock to the outermost, in up to LAYERS runs: the game draws solid hair from the outside in, so what is hidden costs nothing, and soft edges from the inside out
        mean = np.bincount(M.L, oc, M.nl) / np.maximum(np.bincount(M.L, minlength=M.nl), 1); mean[np.bincount(M.L, M.W, M.nl) > 0] += 2; key = mean[M.L[M.I[:, 0]]]; o = np.argsort(key, kind='stable'); I = M.I[o]; cut = [0]
        for k in range(1, LAYERS + 1): c = min(int(round(len(I) * k / LAYERS)), len(I)); c = c if c >= len(I) else int(np.searchsorted(key[o], key[o][c])); cut += [c] if c > cut[-1] else []
        cut += [len(I)] if cut[-1] < len(I) else []; return V.tobytes(), I.astype('<u2').tobytes(), [c * 3 for c in cut]
    a, i, info['nearRuns'] = part(M, oc, gd); info['near'] = [len(M.P), len(M.I) * 3]; b = a + i
    if far is not None: a2, i2, info['farRuns'] = part(*far); info['far'] = [len(far[0].P), len(far[0].I) * 3]; b += a2 + i2
    J = dict(version=2, box=[lo.round(5).tolist(), hi.round(5).tolist()], **info, stride=24, wire=WIRE, **meta)
    more = {k: J.pop(k) for k in ('nb', 'hold', 'most', 'pace', 'jaw') if k in J}         # which guides rub on which, how stiff they are, how far and how fast they may leave their place, and the one the jaw carries
    if G is not None: J['guides'] = dict(G=int(G.shape[0]), N=int(G.shape[1]), rest=(G * F).round(4).reshape(-1).tolist(), **more)
    open(f'{path}/{name}.bin', 'wb').write(b); json.dump(J, open(f'{path}/{name}.json', 'w'), separators=(',', ':')); return len(b)
