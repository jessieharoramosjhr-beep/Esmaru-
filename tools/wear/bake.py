"""The draped cloth as a light mesh, and everything the light mesh cannot hold (small folds, seams, stitches, hems) as one relief picture.

    python tools/wear/bake.py <set>      reads $WEAR_WORK/<set>/drape.npz, writes light.npz and <set>-fold.jpg (red, green: relief; blue: shade in the creases)

Both nets are the same pattern pieces, so a place on the pattern is the same place on both and nothing has to be guessed. What always lies hidden under
another garment is left out before the net is made lighter."""
import numpy as np, os, subprocess, sys, tempfile
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from scipy.signal import fftconvolve
from PIL import Image
import cut
from cut import C, f8, i4, WORK, Net, even
from body import Body, IDLE, S as step

ME = os.path.dirname(os.path.abspath(__file__)); NODE = os.environ.get('NODE', 'node')
os.environ.setdefault('MESHOPT', os.path.join(ME, 'node_modules/meshoptimizer'))
mean = lambda of, a: np.stack([np.bincount(of, a[:, k]) for k in range(a.shape[1])], 1) / np.bincount(of)[:, None]


def covered(st, z, X, N, T, pc, under=None):
    """1 for points that never show: right under another garment that is always worn, and well inside its edges (S.under: cm; a bodice laced tight does not slide, so there it may be less)"""
    off = {q['name'] for q in st.parts if q['off']}; P = st.pieces; lay, reg = z['layer'], z['region']; hid = np.zeros(len(X), bool); always = np.array([p.part not in off for p in P])
    D = np.array([[.0, .0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]])
    deep = getattr(st, 'deep', None)          # S.deep = (metres, cm): under a wide open gown. How far above the trunk it may hang and still hide what is under it; how far in from its edges it hides the back of the thighs (from in front one sees them, so only the back)
    for l in np.unique(lay):
        me = np.where((lay == l) & ~np.isin(pc, [i for i, p in enumerate(P) if p.o.get('keep')]))[0]; ov = T[(lay[T[:, 0]] > l) & always[pc[T[:, 0]]]]
        if not len(me) or not len(ov): continue
        n = N[me]; a = np.cross(n, [0, 0, 1.]); a[np.linalg.norm(a, axis=1) < .1] = [1, 0, 0]; a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(n, a); ok = np.ones(len(me), bool)
        for u, v in D:
            r = n + a * u + b * v; t, w, d = cut.rays(X[me] - n * .002, r, X, ov, .16 if deep else .05); hit = t >= 0; q = ov[np.maximum(t, 0)]; rim = (z['rim'][q] * w).sum(1); leg = reg[me] >= 3; back = leg & (n[:, 2] < -.35) & bool(deep); ok &= hit & (rim > np.where(back, deep[1] if deep else 24., np.where(leg, 24., under or getattr(st, 'under', None) or 4.5))) & (d < np.where(back, .16, np.where(leg, .03, deep[0] if deep else .05)))
        hid[me[ok]] = True
    return hid


def pack_pieces(R, size, gap=5):
    """R: outlines as point clouds (metres) with triangles. A place for each on one square picture, all at the same scale: -> texels per metre, turns, corners"""
    g = 256; k = size // g; area = sum(abs(cut.cr2(q[t[:, 1]] - q[t[:, 0]], q[t[:, 2]] - q[t[:, 0]])).sum() / 2 for q, t in R); order = sorted(range(len(R)), key=lambda i: -np.ptp(R[i][0], 0).max() * np.ptp(R[i][0], 0).min() ** .5)
    def mask(i, s, turn):
        q, t = R[i]; q = q - q.min(0); q = np.stack([q[:, 1], q[:, 0].max() - q[:, 0]], 1) if turn else q; e = q * s / k; w, h = np.ceil(e.max(0) + 2 * gap / k).astype(int) + 1; tri, bb = np.zeros((h * 2, w * 2), np.int32), np.zeros((h * 2, w * 2, 3), np.float32); C('q_raster', int(w * 2), int(h * 2), len(e), f8((e + gap / k) * 2), len(t), i4(t), tri, bb)
        m = (tri >= 0).reshape(h, 2, w, 2).any((1, 3)); m2 = m.copy(); m2[1:] |= m[:-1]; m2[:-1] |= m[1:]; m2[:, 1:] |= m[:, :-1]; m2[:, :-1] |= m[:, 1:]; return m2
    def fit(s):
        F = np.zeros((g, g)); out = {}
        for i in order:
            best = None
            for turn in (0, 1):
                m = mask(i, s, turn); h, w = m.shape
                if h > g or w > g: continue
                c = fftconvolve(F, m[::-1, ::-1].astype(float), 'valid') < .5; ys, xs = np.where(c)
                if len(ys): j = (ys * 1. + xs * .35 + (ys + h) * .4).argmin(); v = ys[j] + h * .9 + xs[j] * .2; best = min(best, (v, turn, ys[j], xs[j]), key=lambda e: e[0]) if best else (v, turn, ys[j], xs[j])
            if best is None: return None
            _, turn, y, x = best; m = mask(i, s, turn); F[y:y + m.shape[0], x:x + m.shape[1]] += m; out[i] = (turn, x * k + gap, y * k + gap)
        return out
    lo, hi, got = 0, size / area ** .5, None; s = hi * .8
    for _ in range(9):
        r = fit(s)
        if r: got, lo = (s, r), s
        else: hi = s
        s = (lo + hi) / 2
    return got


def crumple(q, seed, high, much):
    """linen that has been wrung out, dried and slept in: sharp creases from a hand's breadth down to a finger's, each with one steep and one long side, running into each other, and the soft unevenness between them.
    q: cm on the pattern; high: mm; much: creases on every 100 square cm"""
    rng = np.random.default_rng(seed); h = np.zeros(len(q)); lo, hi = q.min(0), q.max(0)
    for i in range(int(much * np.prod(hi - lo) / 100)):
        L = rng.choice([1.6, 3., 5.5, 10., 16.], p=[.24, .30, .26, .14, .06]) * rng.uniform(.7, 1.3); p = lo + (hi - lo) * rng.uniform(0, 1, 2); a = rng.normal(0, .75) + (np.pi / 2 if rng.uniform() < .4 else 0); u = np.array([np.cos(a), np.sin(a)]); v = np.array([-u[1], u[0]])
        d = q - p; k = np.where(np.abs(d).max(1) < L * .5 + 2)[0]; x, y = d[k] @ u, d[k] @ v; f = np.clip(1 - (2 * x / L) ** 2, 0, 1) ** .8; y = y - rng.normal(0, .10) * L * (2 * x / L) ** 2 - .05 * np.sin(x * rng.uniform(2, 5)); w = rng.uniform(.10, .20) * L ** .45; s = rng.choice([-1, 1]); y = y * s
        h[k] += rng.choice([1, 1, -.7]) * rng.uniform(.4, 1.) * L ** .4 * .5 * f * np.where(y > 0, np.exp(-y / (2.6 * w)), np.exp(-(y / w) ** 2))
    g = np.pad(rng.normal(size=(48, 48)), 4, mode='wrap'); u = (q / 1.9 + 7.) % 48; h += .22 * map_coordinates(g, [u[:, 1] + 4, u[:, 0] + 4], order=3, mode='nearest'); return h * high


def small_pleats(q, line, n, long, high, wide, to, seed):
    """see Piece.gathers"""
    rng = np.random.default_rng(seed); L = even(line, 400); h = np.zeros(len(q)); to = np.array(to, float); across = np.array([-to[1], to[0]])
    for i in range(n):
        p = L[int(np.clip((i + .5 + rng.uniform(-.34, .34)) / n, 0, .999) * 400)]; long_ = rng.uniform(*long) if rng.uniform() < .7 else long[0] * rng.uniform(.6, 1.1); hh = high * rng.uniform(.55, 1.15); w = wide * .1 * rng.uniform(.7, 1.25); lean, bow = rng.normal(0, .05), rng.normal(0, .25)
        a = (q - p) @ to; k = np.where((a > -1.) & (a < long_))[0]; a = a[k]; c = (q[k] - p) @ across - lean * a - bow * np.sin(a / long_ * 3.); m = np.abs(c) < 3.2 * w; k, a, c = k[m], a[m], c[m]; f = np.clip(a / long_, 0, 1); ww = w * (.7 + .55 * f)
        h[k] += hh * (1 - f) ** 1.25 * (np.exp(-(c / ww) ** 2) - .42 * np.exp(-((np.abs(c) - 1.7 * ww) / (.75 * ww)) ** 2))
    return h


def relief(st, z, pc, U, texp, texU):
    """seams, hems and stitches as a height (metres) for every texel; texp: piece, texU: place on the pattern in cm"""
    H = np.zeros(len(texp)); G = lambda d, w: np.exp(-(d / w) ** 2)
    for i, p in enumerate(st.pieces):
        m = np.where(texp == i)[0]
        if not len(m): continue
        q = texU[m]; h = np.zeros(len(m)); f = p.cloth; th = f.thick; kinds = {}
        for (a, ea), (b, eb), kind, o in st.seams:
            for side, (s, e) in enumerate(((a, ea), (b, eb))):
                if s is p and not o.get('hidden'): kinds[e] = (kind, side, o)
        for e, line in p.edges.items():
            n = max(20, int(cut.length(line) / .08)); d, j = cKDTree(even(line, n)).query(q, distance_upper_bound=3.2); k = np.isfinite(d); d, s = d[k], j[k] * cut.length(line) / n
            rng = np.random.default_rng(len(e) * 7 + i); wob = np.interp(s, np.linspace(0, max(s.max() if len(s) else 1, 1), 40), rng.normal(size=40)); stitch = lambda at, stp, dep, w: -dep * G(d - at - .02 * wob, w) * (.55 + .45 * np.cos(6.2832 * s / stp))
            if e in kinds:
                kind, side, o = kinds[e]
                if kind == 'plain': h[k] += -.25 * th * G(d, .10); continue
                h[k] += -.55 * th * G(d, .11) + .22 * th * (1 - step(.75, 1.05, d)) * (1 if side == 0 or kind == 'felled' else .35) + .05 * th * G(d, .8) * np.sin(6.2832 * s / 1.3 + 2 * wob)      # the ditch, the turned-in cloth under it, the slight pucker
                if kind in ('felled', 'welt'): h[k] += stitch(.32 if kind == 'welt' else .75, .38, .35 * th, .055)
            elif not p.o.get('raw'):
                w = f.hem; h[k] += .55 * th * (1 - step(w - .12, w + .12, d)) - .5 * th * (1 - step(0, .16, d)) + stitch(w - .22, .55, .4 * th, .06) + .10 * th * G(d - w * .6, w * .6) * np.sin(6.2832 * s / 1.7 + 2.5 * wob)      # turned in and sewn down
        for e, *o in p.o.get('gathers', []): h += small_pleats(q, p.edges[e], *o)
        if p.o.get('crumple'): h += crumple(q, 11 + i, *p.o['crumple'])
        for line, kind, o in p.lines:
            n = max(8, int(cut.length(line) / .08)); d, j = cKDTree(even(line, n)).query(q, distance_upper_bound=2.); k = np.isfinite(d); d, s = d[k], j[k] * cut.length(line) / n; hh = o.get('height', .8 * th) * 1.; w = o.get('width', 3.) * .1
            if kind == 'stitch': h[k] += -.45 * hh * G(d, .055) * (.5 + .5 * np.cos(6.2832 * s / (o.get('step', 4.) * .1)))
            elif kind == 'quilt': h[k] += -hh * G(d, w) + -.3 * hh * G(d, .06) * np.cos(6.2832 * s / (o.get('step', 5.) * .1))
            elif kind == 'seam': h[k] += -.55 * th * G(d, .11) + .2 * th * (1 - step(.7, 1., d))
            elif kind in ('fold', 'cord', 'mend'): h[k] += hh * G(d, w)
        H[m] = h * 1e-3
    return H


def bake(name, size=2048, near=None, far=None, log=print):
    M = cut.load(name); B = Body(M.WHO); st = cut.Set(name, B); M.cut(st, B); z = dict(np.load(f'{WORK}/{name}/drape.npz')); X, U, T, pc, of = (z[k] for k in ('X', 'U', 'T', 'pc', 'of')); near = near or getattr(M, 'NEAR', 11000); far = far or getattr(M, 'FAR', near // 3)
    w0 = of[T]; n0 = cut.normals(mean(of, X), w0); N = n0[of]; hid = covered(st, z, X, N, T, pc)
    if getattr(st, 'shell', None) is not None: import pack, plates; hid |= plates.under(st, B, z, X, N, pack.weights(B, st, z, X)[0][of])          # plates.py: stiff, so nothing under it is ever seen
    keep = ~hid[T].all(1); log('  hidden under other clothes:', round(100 * (1 - keep.mean())), 'percent')
    A = T[keep]; d = tempfile.mkdtemp(); X.astype('<f4').tofile(d + '/p'); N.astype('<f4').tofile(d + '/n'); A.astype('<u4').tofile(d + '/i'); log('  ' + subprocess.run([NODE, ME + '/lod.mjs', d + '/p', d + '/n', d + '/i', d + '/o', str(near), str(far), '.012'], check=True, capture_output=True, text=True).stdout.strip().replace('\n', '; '))
    r = np.fromfile(d + '/o', '<u4'); c0, c1 = int(r[0]), int(r[1]); L0, L1 = r[2:2 + c0].reshape(-1, 3).astype(int), r[2 + c0:2 + c0 + c1].reshape(-1, 3).astype(int)
    if getattr(st, 'learn', None): L1 = L1[~covered(st, z, X, N, T, pc, .4)[L1].all(1)]      # from afar the shift is a few big triangles: under the gown's edge they would come through it
    import pack, solids; W, sway, gapD = pack.weights(B, st, z, X); st.swayed = sway[of]; mats = []; [mats.append(p.cloth) for p in st.pieces if p.cloth not in mats]; S0 = solids.make(st, B, z, X, W[of], mats, [q['name'] for q in st.parts], log); charts = [(q, *c) for q in S0 for c in q.get('charts', [])]
    # a picture of all the pieces that show, and of the straps and shoes that asked for room
    ids = [i for i in range(len(st.pieces)) if (pc[A[:, 0]] == i).any()]; R = []
    for i in ids: t = A[pc[A[:, 0]] == i]; u, inv = np.unique(t, return_inverse=True); R.append((U[u] * .01, inv.reshape(-1, 3)))
    for q, idx, t, _, _ in charts: m = np.zeros(len(q['X']), int); m[idx] = np.arange(len(idx)); R.append((q['U'][idx], m[t]))
    s, spots = pack_pieces(R, size); uv = np.zeros((len(X), 2)); log('  picture:', round(1000 / s, 2), 'mm a texel')
    for k, i in enumerate(ids): turn, x, y = spots[k]; m = pc == i; q = U[m] * .01; lo = R[k][0].min(0); q = q - lo; q = np.stack([q[:, 1], np.ptp(R[k][0][:, 0]) - q[:, 0]], 1) if turn else q; uv[m] = q * s + [x, y]
    cuv = []
    for k, (q, idx, t, _, _) in enumerate(charts): turn, x, y = spots[len(ids) + k]; u, tt = R[len(ids) + k]; lo = u.min(0); g = u - lo; g = np.stack([g[:, 1], np.ptp(u[:, 0]) - g[:, 0]], 1) if turn else g; cuv.append(g * s + [x, y])
    ld, bd = np.zeros((size, size), np.int32), np.zeros((size, size, 3), np.float32); C('q_raster', size, size, len(uv), f8(uv), len(A), i4(A), ld, bd); ll, bl = np.zeros((size, size), np.int32), np.zeros((size, size, 3), np.float32); C('q_raster', size, size, len(uv), f8(uv), len(L0), i4(L0), ll, bl)
    # normals of the light net (its own, seams joined), and which way the picture runs on it
    lw = of[L0]; ln = cut.normals(mean(of, X), lw, len(n0))[of]; ln = np.where((np.linalg.norm(ln, axis=1) > .5)[:, None], ln, N); e1, e2 = X[L0[:, 1]] - X[L0[:, 0]], X[L0[:, 2]] - X[L0[:, 0]]; a, b = uv[L0[:, 1]] - uv[L0[:, 0]], uv[L0[:, 2]] - uv[L0[:, 0]]; det = cut.cr2(a, b); det = np.where(abs(det) < 1e-9, 1e-9, det); tu = (e1 * b[:, 1:] - e2 * a[:, 1:]) / det[:, None]; tan = np.zeros_like(X)
    for j in range(3): np.add.at(tan, L0[:, j], tu * abs(det)[:, None])
    tan -= ln * (tan * ln).sum(1, keepdims=True); tan /= np.linalg.norm(tan, axis=1, keepdims=True).clip(1e-12); tv = (e2 * a[:, :1] - e1 * b[:, :1]) / det[:, None]; hand = np.zeros(len(X)); [np.add.at(hand, L0[:, j], (np.cross(ln[L0[:, j]], tan[L0[:, j]]) * tv).sum(1) * abs(det)) for j in range(3)]; hand = np.where(hand < 0, -1., 1.)
    at = (ld >= 0) & (ll >= 0); it, wt = ld[at], bd[at].astype(float); jt, vt = ll[at], bl[at].astype(float); take = lambda a, t, w: np.einsum('ij,ijk->ik', w, a[t]); unit = lambda a: a / np.linalg.norm(a, axis=1, keepdims=True).clip(1e-12)
    nd, nl, tl, hl = unit(take(N, A[it], wt)), unit(take(ln, L0[jt], vt)), take(tan, L0[jt], vt), hand[L0[jt, 0]]; tl = unit(tl - nl * (tl * nl).sum(1, keepdims=True)); bt = np.cross(nl, tl) * hl[:, None]
    texU = take(U, A[it], wt); H = np.zeros((size, size)); H[at] = relief(st, z, pc, U, pc[A[it, 0]], texU); far_, idx = distance_transform_edt(~at, return_indices=True); H = H[idx[0], idx[1]]; H = gaussian_filter(H, .6); gy, gx = np.gradient(H); gx, gy = gx[at] * s, gy[at] * s
    q = np.stack([(nd * tl).sum(1) - gx, (nd * bt).sum(1) - gy, (nd * nl).sum(1).clip(.12)], 1); q = unit(q)
    # shade: what a crease loses that the points themselves do not already know
    P0 = mean(of, X); BP = B.put(IDLE); allp, allt = np.concatenate([P0, BP]), np.concatenate([w0, B.T + len(P0)]); lay = z['layer']; small = np.ones(len(X))
    for ly in np.unique(lay): m = lay == ly; small[m] = cut.open_air(X[m] + N[m] * 3e-4, N[m], P0, w0[lay[T[:, 0]] == ly], .035, 40)      # its own folds only: what lies over it the points know (wide)
    wide = cut.open_air(P0 + n0 * 6e-4, n0, allp, allt, .30, 48)[of]; rim = 1 - step(1.4, 3.2, z['rim']); small = np.maximum(small, .55 * rim); wide = np.maximum(wide, .40 * rim)      # an edge that looks out from under another garment (the band of a shift) was here and there just under it when it was draped, and would keep a black spot
    shade = take(small[:, None], A[it], wt)[:, 0].clip(.12, 1) ** 1.15; hs = gaussian_filter(H, 2.2) - H; shade = shade * (1 - (hs[at] * 1100).clip(0, .45))
    pic = np.zeros((size, size, 3)); pic[at] = np.stack([.5 + .5 * q[:, 0], .5 + .5 * q[:, 1], shade], 1); have = at.copy()
    for (q, ix, t, rel, dark), g, (u, tt) in zip(charts, cuv, R[len(ids):]):                      # straps and shoes: their relief is drawn, not draped
        lc, bc = np.zeros((size, size), np.int32), np.zeros((size, size, 3), np.float32); C('q_raster', size, size, len(g), f8(g), len(tt), i4(tt), lc, bc); m = lc >= 0; a = np.einsum('ij,ijk->ik', bc[m], u[tt[lc[m]]]); e = .5 / s; gu = (rel(a[:, 0] + e, a[:, 1]) - rel(a[:, 0] - e, a[:, 1])) / (2 * e); gv = (rel(a[:, 0], a[:, 1] + e) - rel(a[:, 0], a[:, 1] - e)) / (2 * e); hh = rel(a[:, 0], a[:, 1]); hh = .92 + .08 * np.clip(hh / .0006, -1, 0) * 4 if dark is None else dark(a[:, 0], a[:, 1]); ln_ = 1 / np.sqrt(1 + gu ** 2 + gv ** 2)
        du = np.linalg.lstsq(np.c_[u - u.mean(0), np.ones(len(u))], g, rcond=None)[0][:2] / s; nu, nv = -(gu * du[0, 0] + gv * du[1, 0]) * ln_, -(gu * du[0, 1] + gv * du[1, 1]) * ln_; pic[m] = np.stack([.5 + .5 * nu, .5 + .5 * nv, np.clip(hh, .2, 1)], 1); have |= m; q.setdefault('F', np.full((len(q['X']), 2), np.nan))[ix] = g / size
        T_, e1, e2 = t, q['X'][t[:, 1]] - q['X'][t[:, 0]], q['X'][t[:, 2]] - q['X'][t[:, 0]]
    far_, idx = distance_transform_edt(~have, return_indices=True); pic = pic[idx[0], idx[1]]; pic[far_ > 24] = [.5, .5, 1]; pic[-8:, -8:] = [.5, .5, 1]; F0 = [q.get('F', np.full((len(q['X']), 2), np.nan)) for q in S0]; out = f'{WORK}/{name}/{name}-fold.jpg'; Image.fromarray((pic * 255 + .5).clip(0, 255).astype(np.uint8)).save(out, quality=93, subsampling=0)
    np.savez(f'{WORK}/{name}/light.npz', W=W, sway=sway, gapD=gapD, solidF=np.concatenate(F0) if F0 else np.zeros((0, 2)), L0=L0, L1=L1, uv=uv / size, tan=tan, hand=hand, ln=ln, wide=wide, hid=hid, keep=keep, size=size, texel=1 / s); log('  light net', len(L0), 'and', len(L1), 'triangles,', len(np.unique(L0)), 'points'); return out


if __name__ == '__main__': sys.path.insert(0, ME); bake(sys.argv[1])
