"""Lisuna, step 3: paint her skin. Reads the working file of lisuna_body.py, writes two square pictures of her head:
colour (skin.png) and relief (skin-n.png: the bend of the surface in red and green, how rough it is in blue).

From Jessie's reference (tools/leads/lisuna/ref_alb.npz: only its face, with the picture's own light taken out): the skin
tone and where it is redder or yellower, the shape and colour of both lips, the brows' shape, and where the freckles are.
The reference shows about 0.7 pixels a millimetre, so everything finer is drawn here at 6 to 9 pixels a millimetre, at the
size it has on a real face: pores (denser on the nose and beside it), freckles with uneven edges, brows hair by hair, lip
creases, the wet rim of the lids, the roots of the lashes.
  python tools/leads/lisuna_skin.py <work.npz> <out folder>      (numpy, scipy, Pillow)

Everyone else is painted by the same code on the same mesh (tools/people/skin.py): what differs is in Look."""
import sys
from leadkit import *
from skinmap import SIZE, PATCH
from PIL import Image
from scipy.ndimage import gaussian_filter as GF, map_coordinates, binary_erosion
from scipy.spatial import cKDTree
SKIN = np.array([152, 103, 72]) / 255                                     # her skin tone, sRGB: the golden brown of the reference's neck, arms and body (hue 56 to 61 in Lab). Her cheeks alone are redder (48), and a tone taken from them turned all of her pink
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
S = smoothstep; rng = np.random.default_rng(1478)
g2 = lambda x, y, cx, cy, rx, ry=None: np.exp(-((x - cx) / rx) ** 2 - ((y - cy) / (ry or rx)) ** 2)


class Look:
    """what differs from one face to the next. The defaults are Lisuna's"""
    seed = 1478; tone = SKIN; ref = 1.; freckles = 1.; spread = 0.          # ref: how much of the reference's own colour zones; spread: moves the noise, so no two skins are alike
    lips = ([.345, .102, .091], [.500, .156, .140]); lip = 1.               # upper and lower lip; how far their colour stands off the skin
    brow = None; hair = [.0165, .0105, .0080]; root = [.0135, .0092, .0072] # brow: None for the reference's own; the colour of brow hairs and of hair at the root
    lids = 1.; red = 1.; pores = 1.; net = 1.; veins = 0.
    roots = more = after = None                                             # functions: hair roots; lines, spots, scars and beard (before the relief); last changes


LATTICE = GF(np.random.default_rng(99).normal(size=(72, 72, 72)).astype('f4'), .55, mode='wrap'); LATTICE /= np.abs(LATTICE).std() * 3.2


def noise3(P, size, seed):
    """smooth noise over space, about -1 to 1, with lumps of the given size (metres): the same on both sides of any seam. Two lattices,
    each turned its own way: one lattice square to her body showed as a faint checker on her shins"""
    r = np.random.default_rng(seed); out = 0.
    for _ in range(2): R = np.linalg.qr(r.normal(size=(3, 3)))[0]; u = P @ R.T / size + r.uniform(0, 72, 3); f = np.floor(u); t = u - f; u = (f + t * t * (3 - 2 * t)) % 71.999; out = out + map_coordinates(LATTICE, [u[:, k] for k in range(3)], order=1, mode='grid-wrap', output='f4').astype(float)
    return (out * .8).clip(-1.2, 1.2)


class Ref:
    """the reference's face, sampled at points on hers"""
    def __init__(s):
        r = np.load(HERE + '/lisuna/ref_alb.npz', allow_pickle=True); s.gx, s.gy, s.lm = r['gx'], r['gy'], r['lm']; s.X, s.Y = np.meshgrid(s.gx, s.gy); s.raw, s.alb = r['raw'].astype(float), r['alb'].astype(float); s.skin, s.lips, s.browm = r['skin'], r['lips'], r['brow']; med = r['med']
        L = np.log(np.clip(s.alb / med, .2, 4)); k = s.skin.astype(float); nb = lambda a, d: GF(a * k, d * 2) / (GF(k, d * 2) + 1e-3)
        lum = L.mean(2); s.k = np.clip(GF(k, 5), 0, 1); s.low = np.stack([nb(L[..., c], 3.5) for c in range(3)], 2); ll = s.low.mean(2, keepdims=True); s.low = np.clip((s.low - ll) * .8, [-.015, -.09, -.12], [.07, .012, .012]) + np.clip(ll * .35, -.08, .05)
        s.mid = np.stack([nb(L[..., c], .9) - nb(L[..., c], 3.5) for c in range(3)], 2); fr = nb(lum, .45) - nb(lum, 2.); s.spots = np.where(s.skin, -fr, 0)
        a = s.raw.mean(2); s.dark = 1 - a / np.maximum(GF(np.where(s.skin, a, 0), 16) / (GF(k, 16) + 1e-3), .02)
    def at(s, img, x, y, o=1): c = [(s.gy[0] - y) / (s.gy[0] - s.gy[1]), (x - s.gx[0]) / (s.gx[1] - s.gx[0])]; return np.stack([map_coordinates(img[..., k], c, order=o, mode='nearest') for k in range(img.shape[2])], -1) if img.ndim == 3 else map_coordinates(img, c, order=o, mode='nearest')


class Sheet:
    """a flat sheet in front of her face, fine enough for single hairs, sampled onto the skin afterwards"""
    def __init__(s, x0, x1, y0, y1, px): s.x0, s.y1, s.px = x0, y1, px * 1000; s.w, s.h = int((x1 - x0) * s.px), int((y1 - y0) * s.px); s.a = np.zeros((s.h, s.w))
    def splat(s, x, y, w):
        u, v = (x - s.x0) * s.px - .5, (s.y1 - y) * s.px - .5; i, j = np.floor(u).astype(int), np.floor(v).astype(int); fu, fv = u - i, v - j
        for a, b, k in ((0, 0, (1 - fu) * (1 - fv)), (1, 0, fu * (1 - fv)), (0, 1, (1 - fu) * fv), (1, 1, fu * fv)): q = (i + a >= 0) & (i + a < s.w) & (j + b >= 0) & (j + b < s.h); np.add.at(s.a, ((j + b)[q], (i + a)[q]), (w * k)[q])
    def at(s, x, y, a=None): return map_coordinates(s.a if a is None else a, [(s.y1 - y) * s.px - .5, (x - s.x0) * s.px - .5], order=1, mode='constant')


def brow_hairs(ref, side, look=Look):
    """one brow drawn hair by hair: near the nose the hairs stand up, then they lean over and lie along the brow; the upper
    ones lean down and the lower ones up, so they meet along its ridge"""
    lm = ref.lm; up = lm[[70, 63, 105, 66, 107] if side < 0 else [300, 293, 334, 296, 336]]; lo = lm[[46, 53, 52, 65, 55] if side < 0 else [276, 283, 282, 295, 285]]; o = np.argsort(np.abs(up[:, 0])); up = up[o]; lo = lo[np.argsort(np.abs(lo[:, 0]))]; ax = np.abs
    x0, x1 = ax(up[0, 0]) - .0035, ax(up[-1, 0]) + .003; sh = Sheet(-.075, .075, 1.505, 1.555, 18); hU = pchip(ax(up[:, 0]), up[:, 1]); hL = pchip(ax(lo[:, 0]), lo[:, 1]); n = 0; X, Y, W, C = [], [], [], []; b_ = look.brow
    if b_: x0, x1 = x0 + b_.get('inner', 0.), x1 + b_.get('outer', 0.); hT, hB = hU, hL; mid = lambda a: (hT(a) + hB(a)) / 2 + b_.get('up', 0.) + b_.get('arch', 0.) * np.exp(-((a - x0 - (x1 - x0) * .62) / ((x1 - x0) * .3)) ** 2) + b_.get('tilt', 0.) * ((a - x0) / (x1 - x0) - .5); tl = b_.get('tail', (0., 0.)); far = lambda a: S(.55, 1.05, (a - x0) / (x1 - x0)); mid0 = mid; mid = lambda a: mid0(a) - tl[1] * far(a); half = lambda a: (hT(a) - hB(a)) / 2 * b_.get('thick', 1.) * (1 - tl[0] * far(a)); hU = lambda a: mid(a) + half(a); hL = lambda a: mid(a) - half(a)   # tail: how much thinner and lower its outer end is
    if b_ and 'line' in b_: q_ = b_['line']; q_ = np.array(q_[side] if isinstance(q_, dict) else q_, float); x0, x1 = q_[0, 0], q_[-1, 0]; hL, hU = pchip(q_[:, 0], q_[:, 1]), pchip(q_[:, 0], q_[:, 2])          # line: a brow all of their own: how far out, its lower and its upper edge; {-1: .., 1: ..}: each side its own (no man's two brows are alike)
    rag = b_.get('rag', 0.) if b_ else 0.          # rag: how much its edge breaks up into single hairs
    for _ in range(16000):
        t = rng.random(); a = x0 + (x1 - x0) * t; T, B = hU(a), hL(a); m, hh = (T + B) / 2, max((T - B) / 2, .0012) * (b_.get('inside', 1.10) if b_ else 1.10); v = rng.uniform(-1.0, 1.0); y = m + v * hh * (1 + rag * rng.normal() if rag else 1); d = ref.at(ref.dark, np.array([side * a]), np.array([y]), 1)[0]; keep = (np.clip((d - .10) / .32, 0, 1) if not b_ else (1 - .75 * np.abs(v) ** 3) * (1 - S(.72, 1.05, t) * .7) * b_.get('full', .9)) * S(-.03, .15, t) ** .7
        if b_ and 'thin' in b_: q_ = b_['thin'].get(side); keep *= 1 - q_[2] * S(q_[0], q_[1], a) * S(.35, -.35, v) if q_ else 1          # thin: {side: (from, to, how much)}: how far out its lower half opens into single hairs
        if rng.random() > keep: continue
        n += 1
        if n > (980 if not b_ else b_.get('n', 980)): break
        a_ = min(a, x0 + (x1 - x0) * .84) if b_ and 'tail' in b_ else a; slope = np.arctan2(hU(a_ + .002) + hL(a_ + .002) - hU(a_ - .002) - hL(a_ - .002), .008); lean = np.radians(np.interp(t, [0, .12, .3, .6, 1], [72, 60, 40, 22, 10])); th = slope + lean * (1 - .35 * max(v, 0)) - np.radians(np.interp(t, [0, .35, 1], [0, 10, 14])) * max(v, 0) * 1.6 + rng.normal(0, .10 + .12 * (1 - S(0, .2, t)))
        L = np.interp(t, [0, .2, .55, 1], [.0050, .0078, .0080, .0052]) * rng.uniform(.7, 1.1) * (b_.get('long', 1.) if b_ else 1); s = np.linspace(0, 1, 150); b = th - s * np.radians(rng.uniform(10, 26)) * np.sign(max(v, -.2) + .25); st = L / 150; px = a + np.cumsum(np.cos(b)) * st; py = y + np.cumsum(np.sin(b)) * st - L * .3 * np.sin(th)
        w = np.clip(1.15 - s ** 2.2, .1, 1) * S(0, .06, s + .02) * rng.uniform(.7, 1.25); X.append(side * px); Y.append(py); W.append(w); C.append(np.stack([side * px, py], 1))
    for m_, a0, a1, edge, d0, d1, w0, w1, l0, l1, k_ in (b_.get('more', {}).get(side, ()) if b_ else ()):          # single hairs outside the brow itself: how many, from .. to (metres out), beside which edge ('lo' or 'hi'; a height), how far off it (metres), which way (degrees up from straight out), how long, how strong
        for _ in range(m_): a = rng.uniform(a0, a1); q = float(np.clip(a, x0, x1)); y = (hL(q) if edge == 'lo' else hU(q) if edge == 'hi' else edge) + rng.uniform(d0, d1); L = rng.uniform(l0, l1); s = np.linspace(0, 1, 150); th = np.radians(np.interp(a, [a0, a1], [w0, w1]) + rng.normal(0, 7)); b = th - s * np.radians(rng.uniform(4, 24)); X.append(side * (a + np.cumsum(np.cos(b)) * L / 150)); Y.append(y + np.cumsum(np.sin(b)) * L / 150); W.append(np.clip(1.1 - s ** 2, .05, 1) * S(0, .1, s + .02) * k_ * rng.uniform(.5, 1.2)); C.append(np.stack([X[-1], Y[-1]], 1)); n += 1
    sh.lit = Sheet(sh.x0, -sh.x0, 1.505, 1.555, 18)
    for m_, a0, a1, edge, d0, d1, w0, w1, l0, l1, k_ in (b_.get('lit', {}).get(side, ()) if b_ else ()):          # the same way: hairs that catch the light, drawn over the dark ones
        for _ in range(m_): a = rng.uniform(a0, a1); q = float(np.clip(a, x0, x1)); y = (hL(q) if edge == 'lo' else hU(q) if edge == 'hi' else edge) + rng.uniform(d0, d1); L = rng.uniform(l0, l1); s = np.linspace(0, 1, 150); th = np.radians(np.interp(a, [a0, a1], [w0, w1]) + rng.normal(0, 7)); b = th - s * np.radians(rng.uniform(4, 24)); sh.lit.splat(side * (a + np.cumsum(np.cos(b)) * L / 150), y + np.cumsum(np.sin(b)) * L / 150, np.sin(np.pi * s ** .8).clip(.05) * k_ * rng.uniform(.4, 1.2) * .30)
    sh.lit = GF(sh.lit.a, .55) if b_ and 'lit' in b_ else None
    X, Y, W = map(np.concatenate, (X, Y, W)); sh.splat(X, Y, W * .30 * 18 / 18); sh.b = GF(sh.a, 16); sh.b /= np.percentile(sh.b[sh.b > sh.b.max() * .05], 90); sh.a = GF(sh.a, .55); return sh, n, C


def main(work, out): paint(np.load(work, allow_pickle=True), out, Look, work)


def paint(z, out, look=Look, work=None):
    """z: the finished head (places, triangles, texture places ...), always Lisuna's, whose anatomy everyone's picture is painted on"""
    global rng; rng = np.random.default_rng(look.seed); P0, I, UV, part, N0, ao0, eyes = z['P'], z['I'], z['UV'], z['part'], z['N'], z['ao'], z['eyes']; os.makedirs(out, exist_ok=True); ref = Ref(); W = SIZE; head = part[I[:, 0]] != 1
    im, m = raster(UV, I[head], W, W, np.concatenate([P0, N0, ao0[:, None], part[:, None]], 1)); Q = im[m]; P, N, ao, pt = Q[:, :3].astype(float), Q[:, 3:6].astype(float), Q[:, 6].astype(float), np.round(Q[:, 7]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; x, y, zz = P.T; ax = np.abs(x); n = len(P); sk = pt == 0; Pn = P + look.spread
    # pixels a millimetre at each texel, from the map itself
    gy_, gx_ = np.gradient(GF(im[..., 0], 1.5)), None; J = np.zeros((W, W))
    for c in range(3): a, b = np.gradient(im[..., c].astype(float)); J += a * a + b * b
    ppm = np.where(m & binary_erosion(m, iterations=2), 1 / np.sqrt(np.maximum(J / 2, 1e-12)) / 1000, 6.); ppm = np.clip(GF(ppm, 4), 1.5, 14)
    fr = S(-.05, .35, N[:, 2]) * sk                                       # how squarely the reference saw this point
    f = lambda img, o=1: ref.at(img, x, y, o)
    # ---- colour: her tone, the reference's zones, then uneven blood and pigment at three sizes
    k = np.clip(f(ref.k), 0, 1) * fr; zone = (1 - S(1.548, 1.566, y)) * (1 - S(.046, .060, ax)); low = (f(ref.low) + ref.at(ref.low, -x, y)) / 2 * .6 + f(ref.low) * .4; col = np.log(lin(np.asarray(look.tone, float))) + low * (k * zone)[:, None] * .7 * look.ref + f(ref.mid) * (k * zone * .8 * (look.ref >= 1))[:, None]
    blood, pig = noise3(Pn, .011, 1) * .6 + noise3(Pn, .0045, 2) * .4, noise3(Pn, .016, 3) * .5 + noise3(Pn, .0025, 4) * .3 + noise3(Pn, .0011, 5) * .2; col += blood[:, None] * [.018, -.030, -.026] + pig[:, None] * [-.020, -.034, -.045]
    cheek = g2(ax, y, .043, 1.474, .019, .016) * S(.0, .03, zz); nose = g2(ax, y, 0, 1.474, .013, .010) * S(.07, .085, zz); chin = g2(ax, y, 0, 1.408, .014, .009) * S(.03, .06, zz); ear = S(.068, .080, ax) * np.exp(-(np.maximum(np.abs(y - 1.497) - .022, 0) / .012) ** 2) * sk
    for w, c in ((cheek, [.022, -.082, -.062]), (nose, [.030, -.105, -.085]), (chin, [.01, -.035, -.03]), (ear, [.04, -.12, -.10])): col += w[:, None] * np.array(c) * look.red
    neck = (1 - S(1.375, 1.405, y)) * sk; col += neck[:, None] * [-.035, -.045, -.05]
    # ---- the lids: a little browner, the crease, the lash roots, the wet pink rim, the pink inner corner
    H = np.zeros(n); rough = np.full(n, .50); e = [np.linalg.norm(P - q[:3], axis=1) - q[3] for q in eyes]; e = np.minimum(*e); eb = I[head & (part[I[:, 0]] == 0)][:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2); f0, inv = weld(P0); eb, cn = np.unique(np.sort(inv[eb], axis=1), axis=0, return_counts=True); rim = P0[f0][np.unique(eb[cn == 1])]; lid = rim[(np.abs(rim[:, 1] - 1.505) < .009) & (rim[:, 2] > .035)]
    eye = eyes[0][:3] * [0, 1, 1] + [np.abs(eyes[:, 0]).mean(), 0, 0]; around = np.exp(-(((ax - eye[0]) / .0215) ** 2 + ((y - eye[1]) / .0125) ** 2) ** 1.5) * sk; col += around[:, None] * np.array([-.10, -.17, -.17]) * look.lids
    dl = cKDTree(lid).query(P, distance_upper_bound=.02)[0]; dl = np.where(np.isfinite(dl), dl, .02); near = (1 - S(.0085, .011, dl)) * sk; above = y > np.interp(ax, [.018, .031, .045], [1.5035, 1.5042, 1.5050]); inner = 1 - S(.0205, .0225, ax); out_e = e * 1000   # millimetres out from the eyeball: 0 is where the lid touches it, 1 to 2 its front edge
    roots = np.where(above, 1.45 * np.exp(-((out_e - 1.55) / .66) ** 2), .62 * np.exp(-((out_e - 1.05) / .27) ** 2)) * near * (1 - inner); spk = .80 + .20 * noise3(Pn * [2.4, .5, .5], .0007, 8); col += (roots * spk)[:, None] * [-1.15, -1.1, -1.0]
    crease = np.exp(-((y - np.interp(ax, [.017, .024, .032, .040, .047], [1.5085, 1.5140, 1.5158, 1.5135, 1.5085])) / .0011) ** 2) * S(.017, .021, ax) * (1 - S(.043, .048, ax)) * S(.03, .04, zz) * sk; col += crease[:, None] * [-.13, -.20, -.20]
    wet = (1 - S(.30, .75, out_e)) * near; col = col * (1 - wet[:, None]) + wet[:, None] * np.log([.43, .165, .13]); caruncle = inner * near * (1 - S(.8, 2., out_e)); col = col * (1 - caruncle[:, None] * .7) + caruncle[:, None] * .7 * np.log([.46, .15, .12]); rough -= .24 * np.exp(-(out_e / .9) ** 2) * near
    # ---- brows
    bro, base, lit, count, curves = np.zeros(n), np.zeros(n), np.zeros(n), [], []
    for s in (-1, 1): sh, c, cv = brow_hairs(ref, s, look); bro += sh.at(x, y) * fr; base += sh.at(x, y, sh.b).clip(0, 1) * fr; lit += 0 if sh.lit is None else sh.at(x, y, sh.lit) * fr; count.append(c); curves.append(np.stack(cv))
    np.savez_compressed(out + '/brows.npz', right=curves[0].astype('f4'), left=curves[1].astype('f4'))
    col += (base * 1.05)[:, None] * [-.95, -1.18, -1.22]; hair = 1 - np.exp(-2.5 * bro); col = np.log(np.exp(col) * (1 - hair[:, None]) + hair[:, None] * np.asarray(look.hair)); lit = 1 - np.exp(-2.5 * lit); col = np.log(np.exp(col) * (1 - lit[:, None]) + lit[:, None] * np.asarray((look.brow or {}).get('lit_as', look.hair))); hair = np.maximum(hair, lit); H += .035 * hair; rough += .06 * hair
    # ---- lips: both of them, out to the edge. The jaw tells the lower from the upper; "meet" is where they touch, seen from the front
    lm = ref.lm; U = lm[[61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291]]; D = lm[[61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291]]; J0 = np.linalg.norm(z['F'].reshape(-1, 6, 3)[:, list(z['names']).index('jaw')], axis=1); reg = (np.abs(P0[:, 0]) < .030) & (np.abs(P0[:, 1] - 1.440) < .02) & (P0[:, 2] > .045) & (part == 0); lowv = J0 > .45 * J0[reg].max(); seen = reg & (ao0 > .5) & (np.abs(P0[:, 1] - 1.4405) < .0045)
    mx = np.linspace(-.0255, .0255, 35); my = []
    for q in mx: a = seen & (np.abs(P0[:, 0] - q) < .0022); u, d = P0[a & ~lowv, 1], P0[a & lowv, 1]; my.append((u.min() + d.max()) / 2 if len(u) and len(d) else np.nan)
    my = np.array(my); ok = ~np.isnan(my); my = GF(np.interp(mx, mx[ok], my[ok]), 1.3); line = lambda q: np.interp(q, mx, my); cx0, cx1 = lm[61, 0] - .0004, lm[291, 0] + .0004; print('lips meet at', np.round(my[::6] * 1000, 1), 'corners', np.round([cx0 * 1000, cx1 * 1000], 1))
    low1 = raster(UV, I[head], W, W, J0[:, None])[0][..., 0][m] > .45 * J0[reg].max(); fit = lambda K: (lambda k: pchip(k[:, 0], k[:, 1]))(np.r_[[[cx0, line(cx0)]], K[1:-1], [[cx1, line(cx1)]]]); xc = np.clip(x, cx0, cx1); yu, yd, yl = fit(U)(xc) + .0004, fit(D)(xc) - .0002, line(xc); off = np.where((x < cx0) | (x > cx1), np.maximum(cx0 - x, x - cx1), 0); front = S(.045, .052, zz) * sk
    jag = noise3(Pn, .0016, 11) * .00016; upper = ~low1; edge = np.where(upper, yu - y, y - yd) - off * 1.5 + jag; lip = S(-.00055, .00045, edge) * front * (1 - S(-.0002, .0006, off)) * np.where(np.abs(xc) > .019, np.where(upper, S(-.0011, -.0003, y - yl), S(-.0011, -.0003, yl - y)), 1); t = np.where(upper, (y - yl) / np.maximum(yu - yl, .001), (yl - y) / np.maximum(yl - yd, .001)); within = 1 - S(.18, .50, ao); t = np.clip(np.where(within > .5, 0, t), 0, 1.2)   # 0 where the lips meet, 1 at the edge
    sx = x * (1 - .34 * t * np.where(upper, .8, 1)) * 1000; wob = noise3(Pn, .0022, 12) * .35; line1 = lambda q, s, sd: (lambda r: np.interp(q, np.linspace(-32, 32, len(r)), r))(GF(np.random.default_rng(sd).normal(size=1600), s) * np.sqrt(s) * 1.9)
    cr = np.clip(1 - np.abs(line1(sx + wob, 9, 5)) * 2.6, 0, 1) ** 1.6 * .8 + np.clip(1 - np.abs(line1(sx * 1.02 + wob + 7, 5, 6)) * 2.2, 0, 1) ** 2 * .5; cr *= S(.02, .25, t) * (1 - S(.78, 1.02, t)) * (.6 + .4 * noise3(Pn, .005, 13))
    tone = np.where(upper[:, None], np.log(look.lips[0]), np.log(look.lips[1])); tone = tone + (1 - S(0, .34, t))[:, None] * [-.08, -.26, -.18] + (S(.7, 1.05, t) * .5)[:, None] * [-.02, .05, -.02] + (noise3(Pn, .0035, 14) * .5 + noise3(Pn, .0012, 15) * .5)[:, None] * [.035, .06, .06] - (cr * .20)[:, None] * [.8, 1.15, 1.05] + within[:, None] * [-.45, -.75, -.7]
    col = col * (1 - lip[:, None]) + tone * lip[:, None]; roll = np.exp(-((edge + .0009) / .0008) ** 2) * front * np.where(upper, 1, .35); col += roll[:, None] * [.075, .085, .08]; H += .05 * roll - .060 * cr * lip + .02 * lip * noise3(Pn, .0009, 16); rough = rough * (1 - lip) + lip * (.36 + .10 * cr)
    corner = g2(ax, y, (cx1 - cx0) / 2 - .0002, line(cx1), .0022, .0016) * front; col += corner[:, None] * [-.20, -.28, -.26]
    # ---- nostrils and ear canals
    deep = (1 - S(.42, .75, ao)) * S(.25, .65, -N[:, 1]) * S(.002, .004, ax) * (1 - S(.0145, .0165, ax)) * S(1.4585, 1.4605, y) * (1 - S(1.470, 1.473, y)) * S(.055, .06, zz); col += (deep * sk)[:, None] * [-1.0, -1.5, -1.5]; canal = (1 - S(.10, .30, ao)) * ear; col += canal[:, None] * [-.5, -.8, -.8]
    flat = lambda v: (lambda a: (a.__setitem__(m, v), a)[1])(np.zeros((W, W)))
    # ---- freckles: the reference's own, sharpened, then small ones scattered where hers are thickest
    clear = (1 - lip) * (1 - S(.15, .5, base)) * S(.003, .006, dl) * (1 - roots) * fr; spots = ref.spots; pk = np.argwhere((spots == map_max(spots, 5)) & (spots > .032) & (np.hypot(ref.X / .060, (ref.Y - 1.480) / .030) < 1)); tree = cKDTree(np.where((fr > .3)[:, None], P[:, :2], 9)); idx = np.argwhere(m); F, near = np.zeros((W, W)), GF((spots > .03).astype(float), 9)
    own = [(ref.gx[b], ref.gy[a], np.clip(spots[a, b] / .17, .12, .50), rng.uniform(.24, .56)) for a, b in pk]; w = (near * np.exp(-np.hypot(ref.X / .046, (ref.Y - 1.480) / .020) ** 3)).ravel(); q = rng.choice(len(w), 3600, p=w / w.sum()); own += [(ref.X.ravel()[i] + rng.normal(0, .0006), ref.Y.ravel()[i] + rng.normal(0, .0006), rng.uniform(.08, .52) * rng.uniform(.3, 1), rng.uniform(.10, .30)) for i in q]
    for fx, fy, s, r in own:
        d, i = tree.query([fx, fy])
        if d > .0015 or look.freckles < 1 and rng.random() > look.freckles: continue
        a, b = idx[i]; R = r * ppm[a, b]; h = int(np.ceil(R * 2.6)) + 1; A, B = np.mgrid[-h:h + 1, -h:h + 1]; th = np.arctan2(A, B); c = rng.uniform(0, 6.28, 3); d = np.hypot(A * rng.uniform(.8, 1.25), B) / (R * (1 + .12 * np.sin(2 * th + c[0]) + .07 * np.sin(3 * th + c[1]))); v = s * (1 - S(.0, 1.9, d)); a0, b0 = a - h, b - h
        if a0 < 0 or b0 < 0 or a0 + 2 * h + 1 > W or b0 + 2 * h + 1 > W: continue
        F[a0:a0 + 2 * h + 1, b0:b0 + 2 * h + 1] = np.maximum(F[a0:a0 + 2 * h + 1, b0:b0 + 2 * h + 1], v)
    fk = F[m] * clear; col += fk[:, None] * [-.36, -.55, -.62]
    mott = (g2(ax, y, .040, 1.474, .024, .018) + g2(ax, y, 0, 1.474, .014, .014) + .6 * g2(ax, y, 0, 1.408, .02, .012)).clip(0, 1) * clear; mn = noise3(Pn, .0030, 51) * .55 + noise3(Pn, .0014, 52) * .75; col += (mott * np.clip(mn, -.75, 1.1))[:, None] * np.array([-.075, -.150, -.150]) * (.5 + .5 * min(look.freckles, 1))   # patches of more and less pigment, light ones between the dark: brown, not red
    # ---- pores: jittered, thickest on the nose and beside it, none on lids and lips
    dens = np.clip(.26 + .75 * g2(ax, y, 0, 1.476, .017, .022) + .60 * g2(ax, y, .026, 1.472, .016, .020) + .35 * g2(ax, y, 0, 1.552, .036, .018) + .40 * g2(ax, y, 0, 1.412, .018, .012), 0, 1) * clear * S(.12, .3, ao); cell = 4.6; gy, gx = np.mgrid[0:W / cell, 0:W / cell]; c = np.stack([gy.ravel(), gx.ravel()], 1) * cell + rng.uniform(0, cell, (gy.size, 2)); c = c[(c < W - 6).all(1) & (c > 5).all(1)]; a, b = np.round(c).astype(int).T; dm = flat(dens); keep = rng.random(len(c)) < dm[a, b] * .92; c, a, b = c[keep], a[keep], b[keep]
    size = rng.uniform(.075, .135, len(c)) * ppm[a, b] * (.8 + .5 * dm[a, b]); size = np.maximum(size, .55); dep = rng.uniform(.4, 1, len(c)) * (.5 + .7 * dm[a, b]); po = np.zeros((W, W))
    for i in range(-4, 5):
        for j in range(-4, 5): np.maximum.at(po, (a + i, b + j), dep * np.exp(-((a + i - c[:, 0]) ** 2 + (b + j - c[:, 1]) ** 2) / (2 * size ** 2)))
    pr = po[m]; col += pr[:, None] * np.array([-.15, -.23, -.24]) * look.pores; print('brow hairs', count, 'freckles', len(own), 'pores', len(c))
    # ---- relief (millimetres): pores, the fine net of skin lines, a slow unevenness; then the bend it gives the surface
    net = GF(rng.normal(size=(W, W)), [.8, 1.5]) * 2.2 + GF(rng.normal(size=(W, W)), [1.5, .8]) * 2.2; H += (-.050 * pr * look.pores + (.0085 * net[m] * look.net + .015 * noise3(Pn, .0013, 21) + .020 * noise3(Pn, .0032, 22)) * clear.clip(.25) * (1 - lip) - .012 * fk * 0) * sk; rings = sum(np.exp(-((y - (h0 + 6. * x * x)) / .0009) ** 2) for h0 in (1.352, 1.336)) * S(-.02, .02, zz) * neck; H -= .05 * rings
    if look.more: at = dict(P=P, N=N, x=x, y=y, z=zz, ax=ax, ao=ao, sk=sk, lip=lip, edge=edge, upper=upper, t=t, clear=clear, base=base, hairs=hair, now=col, dl=dl, out_e=out_e, ppm=ppm[m], n=n, m=m, line=line, corners=(cx0, cx1), P0=P0, I=I, part=part, N0=N0, rng=rng, S=SIZE, UV=UV); dc, dH, dr = look.more(at); col += dc; H += dH; rough += dr
    Hm = grow(flat(H), m); da, db = np.gradient(GF(Hm, .35)); nx, ny = -db * ppm, da * ppm; nz = 1 / np.sqrt(1 + nx * nx + ny * ny); nx, ny = nx * nz, ny * nz   # u to the right, v up
    oil = .06 * g2(ax, y, 0, 1.55, .035, .02) + .10 * nose + .05 * g2(ax, y, 0, 1.408, .014, .01); rough += (-oil + .05 * pr + .03 * noise3(Pn, .006, 23) + .02 * net[m] * .3) * sk * (1 - lip); rough += .06 * neck
    # ---- the roots of her hair: the scalp dark under it, the hairline thinning out, a line of skin at the parting
    rt = np.zeros(n); q = np.where(sk & (y > 1.37))[0]
    if look.roots: rt[q] = look.roots(im[m][q], q, m, I[head], noise3)
    else: sys.path.insert(0, HERE + '/../hair'); import lisuna as groom; from roots import roots; hd = groom.head(work); groom.groom(hd); rt[q] = roots(hd, groom.groom.o, P[q], noise3)
    col = np.log(np.exp(col) * (1 - rt[:, None] * .93) + rt[:, None] * .93 * np.asarray(look.root)); rough = rough * (1 - rt) + .62 * rt
    # ---- mouth, teeth, tongue, sockets
    c3 = np.exp(col)
    for tag, c in ((2, [.30, .115, .09]), (3, [.16, .035, .03])): c3[pt == tag] = c
    rough[pt > 1] = .3; C = np.zeros((W, W, 3)); C[m] = c3; mm = m.copy(); A = np.zeros((W, W)); A[m] = rough; yy, xx = np.mgrid[0:W, 0:W]; v_ = (W - 1 - yy + .5)
    for nm, c in (('teeth', [.60, .53, .42]), ('tongue', [.21, .062, .055]), ('lash', [.012, .008, .006])): a, b, c1, d = PATCH[nm]; q = (xx >= a) & (xx < c1) & (v_ >= b) & (v_ < d); C[q] = np.array(c) * (1 + .06 * (GF(rng.normal(size=(W, W)), 6)[q] * 12)[:, None]).clip(.7, 1.3); A[q] = .22 if nm != 'lash' else .5; mm |= q
    # each crown in its cell: yellower at the neck, greyer and clearer at the biting edge, dark where it meets the next; then the scalloped gum
    a, b, c1, d = PATCH['teeth']; q = (xx >= a) & (xx < c1) & (v_ >= b) & (v_ < d); cu, cv = (xx[q] + .5 - a) / (c1 - a) * 6, (v_[q] - b) / (d - b) * 2; tn = cu.astype(int); u, v = ((cu % 1) - .5) / .46, ((cv % 1) - .03) / .94; hue = np.random.default_rng(3).normal(0, .03, (2, 6))[(cv.astype(int)).clip(0, 1), tn.clip(0, 5)]
    en = np.array([.50, .425, .315]) * (1 + hue)[:, None] * (1 - S(.30, .72, v)[:, None] * [.06, .20, .38]); en = en * (1 - ((1 - S(.0, .20, v)) * (tn < 3))[:, None] * np.array([.30, .16, .02]) * getattr(look, 'edge', 1.)) * getattr(look, 'teeth', 1.); en *= (1 - getattr(look, 'gaps', .62) * S(.78, 1.0, np.abs(u)))[:, None]; gu = S(-.02, .02, v - (.76 - .13 * u * u)); C[q] = en * (1 - gu[:, None]) + np.array([.36, .125, .115]) * gu[:, None] * (1 - .35 * np.exp(-((v - (.76 - .13 * u * u)) / .03) ** 2))[:, None]; A[q] = .17 + .12 * gu
    C = np.clip(srgb(grow(C, mm)), 0, 1); A = np.clip(grow(A, mm), .08, 1); a, b, k = BODYSKIN; i, j, k = int(b * W), int(a * W), int(k * W); nx[i:i + k, j:j + k], ny[i:i + k, j:j + k], A[i:i + k, j:j + k] = bodyskin(k); Image.fromarray((C * 255 + .5).astype('u1')).save(out + '/skin.png'); Image.fromarray((np.stack([nx * .5 + .5, ny * .5 + .5, A], 2).clip(0, 1) * 255 + .5).astype('u1')).save(out + '/skin-n.png')
    q = sk & (fr > .5) & (lip < .1); print('mean skin sRGB', (srgb(c3[q].mean(0)) * 255).round(), 'px/mm on the face', np.median(ppm[m][q]).round(1), 'steepest bend', np.percentile(np.hypot(nx, ny)[m], [50, 95, 99.5]).round(3))


BODYSKIN = (.765, .543, .208)      # an empty corner of the head's bend picture: where it starts (across, down) and how wide it is


def bodyskin(n, px=9.7, seed=5):
    """the skin of the neck, chest, arms and legs, to be repeated over them (uGrain in LEADSKIN16): small facets between fine crossing lines, a
    follicle every two millimetres, a slow unevenness. px: picture points to a millimetre. Wraps round, so it has no edge"""
    r = np.random.default_rng(seed); wrap = dict(mode='wrap'); L = n / px; yy, xx = (np.mgrid[0:n, 0:n] + .5) / px; soft = lambda k: (lambda a: a / a.std())(GF(r.normal(size=(n, n)), k * px, **wrap)); xx, yy = xx + soft(.55) * .10, yy + soft(.55) * .10; q = np.stack([(yy * 1.22).ravel(), xx.ravel()], 1)
    def cells(m): c = r.uniform(0, 1, (int(L * L * 1.22 / m ** 2), 2)) * [L * 1.22, L]; c = np.concatenate([c + [i * L * 1.22, j * L] for i in (-1, 0, 1) for j in (-1, 0, 1)]); d = cKDTree(c).query(q, k=2, workers=2)[0]; return (d[:, 1] - d[:, 0]).reshape(n, n)
    h = -.034 * np.exp(-(cells(.95) / .11) ** 2) * (.75 + .25 * soft(1.6)).clip(.2, 1.4) - .016 * np.exp(-(cells(.46) / .08) ** 2) + .010 * soft(.9) + .016 * soft(2.6); c = r.uniform(0, L, (int(L * L / 4.2), 2)); c = np.concatenate([c + [i * L, j * L] for i in (-1, 0, 1) for j in (-1, 0, 1)]); d = cKDTree(c).query(np.stack([yy.ravel(), xx.ravel()], 1), workers=2)[0].reshape(n, n); h += .030 * np.exp(-(d / .26) ** 2) - .055 * np.exp(-(d / .085) ** 2)
    h = GF(h, .5, **wrap); da, db = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 * px, (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 * px; nx, ny = -db, da; nz = 1 / np.sqrt(1 + nx * nx + ny * ny); return nx * nz, ny * nz, np.clip(.50 + .035 * soft(1.8) + .02 * soft(.5) - .3 * np.minimum(h, 0), .3, .75)


def map_max(a, r): from scipy.ndimage import maximum_filter; return maximum_filter(a, r)


if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
