"""Rows of braids: hair braided tight along the scalp from the brow over the crown, gathered low at the nape in short braids. Made for Ndambi (../../people/cast/ndambi.py),
kept for anyone. An eyewitness on the Senegal in 1455 saw the women make "well-made braids, tied in different ways" of hair that was not long (docs/research/NDAMBI-AND-YUSUF.md).
How it is built, from the style guide by Black artists named there: the partings are clean lines of skin; the hair between two partings lies flat and runs back INTO its braid from both
sides; a braid starts thin at the hairline, fills, and tapers; the edges are never even; the hair is matt, with a broken sheen.
  rows: how many on each side of the middle parting; wide: a braid where it is fullest, metres; gap: the bare line of a parting, metres; tail: how far the braids hang below the nape;
  worn: how long ago it was braided (0 this morning, 1 some weeks: short hairs stand up out of the rows)"""
from groom import *


def lane(H, a, front, end, squeeze, n=160):
    """from the brow over the crown to the nape, at an even distance from the middle: directions. a: degrees out from the middle; squeeze: how much the rows draw together at the nape"""
    t = np.linspace(front, end, n); s = np.linspace(0, 1, n); al = a * DEG * (1 - squeeze * S(.62, 1., s)); return np.stack([np.sin(al), np.cos(al) * np.cos(t), np.cos(al) * np.sin(t)], 1)


def begins(H, a):
    """where a row starts: the angle down from the crown at which it meets the hairline"""
    t = np.linspace(88, -20, 400) * DEG; al = a * DEG; d = np.stack([0 * t + np.sin(al), np.cos(al) * np.cos(t), np.cos(al) * np.sin(t)], 1); az, th = angles(d); inside = th < H.hairline(az) - .3 * DEG; return t[np.argmax(inside)]


def tress(M, x, n, W, pitch, rows, seed, around=6, far=False):
    """three strands under and over along x. W: width along it. Lighter than strips.braid, and the strands go in under one another as they do in a braid worked upward from the scalp"""
    f, t, L = resample(x, rows); T = unit(np.gradient(gaussian_filter1d(f, 1.5, axis=0, mode='nearest'), axis=0)); N = along(x, n, rows, 0); N = unit(gaussian_filter1d(unit(N - T * dot(N, T)), 2, axis=0, mode='nearest')); B = np.cross(T, N); w = np.interp(t, np.linspace(0, 1, len(W)), W); r = np.random.default_rng(seed)
    ph = np.cumsum(np.r_[0, np.diff(t) * L] / (w * pitch).clip(1e-4)) * TAU + r.uniform(0, TAU)
    if not far: tube(M, f, (N, B), w * .24, w * .15, 4, .11, rows, 4, layer=1)
    for k in range(3):
        p = ph + TAU * k / 3; c = f + B * (np.sin(p) * w * .25)[:, None] + N * (-np.cos(2 * p) * w * .105)[:, None]; Tk = unit(np.gradient(c, axis=0)); Nk = unit(N + B * (np.sin(p) * .55)[:, None]); Nk = unit(Nk - Tk * dot(Nk, Tk)); tube(M, c, (Nk, np.cross(Tk, Nk)), w * .270, w * .205, 5, .085, rows, around, layer=5, v0=k * .31 + seed * .17)
    return f, N, B, w


def coiled(P, r, b, dr, l, R, turns, half=(.000016, .000028), rows=8):
    """one short coiled hair that stands on its own"""
    s = np.linspace(0, 1, rows)[:, None]; e1 = unit(np.cross(dr, [.3, .8, .5])); e2 = np.cross(dr, e1); f = s * TAU * turns + r.uniform(0, 6); wire(P.M, b + dr * l * s + (e1 * np.cos(f) + e2 * np.sin(f)) * R * np.minimum(s * 2.5, 1), r.uniform(*half), rows, H=P.H, out=dr)


def grow(P, look={}, rows=6, wide=.0118, gap=.0024, tail=.085, squeeze=.50, worn=.55, **opt):
    H, K, C, r = P.H, P.K, P.C, P.rng; O = P.O * FLIP; sh = O[3]; half = 76. / (rows * 2); mids = np.array([(2 * i + 1) * half for i in range(rows)]); A = H.on_scalp(direction(np.array([0.]), np.array([47 * DEG])))[0]; B0 = H.on_scalp(direction(np.array([np.pi]), np.array([118 * DEG])))[0]
    low = lambda a: nape - abs(a) * .20 * DEG; nape = -116 * DEG; P.groom = dict(part=(A, B0), mid=True, rows=[H.on_scalp(lane(H, b * sd, begins(H, b * sd), low(b), squeeze)) for b in 2 * half * np.arange(rows) for sd in ((1, -1) if b else (1,))], gap=gap * K); G = []; own, fown = {}, {}; tie = H.on_scalp(direction(np.array([np.pi]), np.array([121 * DEG])))[0] + np.array([0, -.004, -.0150]) * K; heads = []
    for sd in (1, -1):
        for i, a in enumerate(mids):
            a = a * sd; crook = r.normal(0, .45); f0 = begins(H, a); d = lane(H, a + crook, f0, low(a), squeeze); wob = gaussian_filter1d(r.normal(0, 1, len(d)), 14) * .012; d = unit(d + np.stack([wob * np.abs(d[:, 1]), 0 * wob, 0 * wob], 1)); s = np.linspace(0, 1, len(d))
            x = H.on_scalp(d); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; W = wide * K * np.interp(L / L[-1], [0, .05, .16, .45, .85, 1.], [.34, .55, .82, 1., .92, .74]); x = H.C + d * (np.linalg.norm(x - C, axis=1) + W * .20 + .0006 * K)[:, None]; n = unit(x - C)
            # below the nape: every braid leaves the skin, comes to the tie and hangs from it with the rest
            j = i * 2 + (sd < 0); q = np.array([sd * (.0035 + .0052 * (i % 3)), .0045 * ((j % 4) - 1.5) * .6, -.0040 * (i // 3)]) * K; fall_ = tail * K * r.uniform(.82, 1.12); y = spline([x[-1], mix(x[-1], tie + q, .55) + np.array([0, .001, -.004]) * K, tie + q, tie + q * 1.5 + np.array([0, -.35 * fall_, -.004 * K]), tie + q * 2.1 + np.array([0, -fall_, .002 * K])], 60)[1:]; ny = unit(np.stack([y[:, 0] * .6, 0 * y[:, 0], y[:, 2] * 0 - .05], 1) + [0, 0, -.6]); path = np.concatenate([x, y]); nrm = unit(gaussian_filter1d(np.concatenate([n, ny]), 4, axis=0, mode='nearest'))
            Ly = np.linalg.norm(np.diff(y, axis=0), axis=1).sum(); tot = L[-1] + Ly; g = np.r_[L, L[-1] + np.linspace(0, Ly, len(y) + 1)[1:]] / tot; Wp = np.r_[W, W[-1] * np.interp(np.linspace(0, 1, len(y)), [0, .5, 1], [1, .86, .52])]; lin = np.linspace(0, 1, 200); Wl = np.interp(lin, g, Wp); l0, m0 = P.M.nl, P.far.nl
            tress(P.M, path, nrm, Wl, 2.05, int(tot / K / .0030), 40 + j); tress(P.far, path, nrm, Wl, 2.05, int(tot / K / .0062), 40 + j, around=4, far=True); heads.append((x, n, W, a, d, y))
            e = y[-1]; de = unit(y[-1] - y[-4])                                            # its end: wound off with its own hair, a few coils sticking out
            for k in range(16): coiled(P, r, e - de * r.uniform(0, .010) * K + r.normal(0, .0012, 3) * K, unit(de + r.normal(0, .45, 3)), r.uniform(.005, .014) * K, r.uniform(.0008, .0020) * K, r.uniform(1.2, 2.6), rows=10)
    # ---- the hair between the partings: flat on the skin, from the parting back and in under its braid
    for x, n, W, a, d, y in heads:
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; sgn = np.sign(a); i = int(round(abs(a) / half - 1) // 2); cross = unit(np.cross(np.gradient(x, axis=0), n))                # cross: which way out from the braid
        for side in (1, -1):
            m = int(L[-1] / K / .0066)
            for k in range(m):
                u = (k + r.uniform(.1, .9)) / m; h = int(np.interp(u * L[-1], L, np.arange(len(x)))); out = 1 if (cross[h] * [1, 0, 0]).sum() * sgn > 0 else -1; al = a + side * sgn * half * (1 if not (side > 0 and i == rows - 1) else 2.); s = h / (len(x) - 1); sq = 1 - squeeze * S(.62, 1., s); w_ = np.arcsin(np.clip(d[h][0], -1, 1)) / DEG; dl = (side * sgn * (half if not (side > 0 and i == rows - 1) else half * 2.3) * sq) * DEG                  # the parting beside this place
                t = np.arctan2(d[h][2], d[h][1]); lean = r.uniform(.045, .075) + .02 * (u < .06); back = 1 if u > .04 else .3; t0 = t + lean * back; an = np.arcsin(np.clip(d[h][0], -1, 1)); edge = gap * .5 * K / .1 * (1 + .5 * r.normal(0, .35)); tgt = an + dl - np.sign(dl) * edge; v = np.linspace(0, 1, 9); aa = tgt + (an - tgt) * v; tt = t0 + (t - t0) * v ** 1.25; q = np.stack([np.sin(aa), np.cos(aa) * np.cos(tt), np.cos(aa) * np.sin(tt)], 1); az, th = angles(q[:1])
                if th[0] > H.hairline(az)[0] + 1.0 * DEG:                                    # it would start on the brow or the neck: only from where hair grows
                    ok = angles(q)[1] < H.hairline(angles(q)[0]) + .4 * DEG
                    if ok.sum() < 4: continue
                    q = q[np.argmax(ok):]
                lift = np.interp(np.linspace(0, 1, len(q)), [0, .25, .75, 1], [.0002, .0007, .0018, .0026]) * K; p = H.on_scalp(unit(q)); p = C + unit(p - C) * (np.linalg.norm(p - C, axis=1) + lift)[:, None]; w = r.uniform(.8, 1.2) * K
                P.lock(p, (.0016 * w, .0034 * w, .0030 * w), r.choice([0, 1, 4]), 5, 3, layer=0 + r.uniform(0, .6), side=r.choice([-1, 1]), v=(0, .80), bulge=.22, smooth=0, bias=0, far=k % 3 == 0)
    # ---- the edges: short soft hairs that were never long enough for a braid, and what has worked loose since
    o = P.groom; edge_hairs(P, o, int(380 + 180 * worn), long=(.004, .013), back=.75, half=(.000014, .000024))
    nap = np.random.default_rng(12); az = nap.uniform(-104, 104, int(420 + 300 * worn)) * DEG; q = direction(az, H.hairline(az) + nap.uniform(-1.6, .7, len(az)) * DEG)
    for z in q: coiled(P, nap, H.on_scalp(z[None], .0004)[0], unit(z * .30 + np.array([0, .7, -.6]) + nap.normal(0, .3, 3)), nap.uniform(.003, .009) * K, nap.uniform(.0005, .0013) * K, nap.uniform(.8, 1.8))
    for x, n, W, a, d, y in heads:
        for k in range(int(26 * worn)):
            h = nap.integers(4, len(x) - 4); coiled(P, nap, x[h] + n[h] * W[h] * nap.uniform(.05, .22), unit(n[h] * nap.uniform(.4, 1.) + nap.normal(0, .5, 3)), nap.uniform(.003, .010) * K, nap.uniform(.0005, .0014) * K, nap.uniform(.7, 1.7), rows=7)
    # ---- the tie: a narrow strip of her own cloth, wound three times and knotted
    t = np.linspace(0, 1, 90)[:, None]; f = TAU * 3.2 * t; R = np.array([.0215, .0170]) * K; c = tie + np.array([0, -.004, -.004]) * K + np.array([1., 0, 0]) * np.cos(f) * R[0] + np.array([0, 0, 1.]) * np.sin(f) * R[1] + np.array([0, 1., 0]) * (t - .5) * .0125 * K; out = unit(np.array([1., 0, 0]) * np.cos(f) + np.array([0, 0, 1.]) * np.sin(f)); T = unit(np.gradient(c, axis=0)); tube(P.M, c, (out, np.cross(T, out)), .0034 * K, .0011 * K, 5, .05, 90, 6, layer=20, kind=CORD); tube(P.far, resample(c, 30)[0], (resample(out, 30)[0], np.cross(resample(T, 30)[0], resample(out, 30)[0])), .0034 * K, .0011 * K, 5, .05, 30, 4, layer=20, kind=CORD)
    still = C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still]; hd = lambda q: (np.array(q) * FLIP).round(3).tolist()
    write(P, P.out, {**dict(root=[.0052, .0040, .0034], tip=[.0110, .0078, .0060], grey=0, a=CREAM, b=BLUE, cord=[.34, .30, .23]), **look}, coll=[[2, *hd(C + [0, .002, .012]), *hd(C + [0, -.050 * K, .030 * K]), .105, 14, .04], [2, *hd(P.o + [0, -.03, -.005]), *hd(P.o + [0, -.07, -.010]), .070, 2, .03]])
