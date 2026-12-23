#!/usr/bin/env python3
"""Sculpt Jessie's hand once, offline, and bake it for the game (docs/HANDS.md).

    pip install numpy scipy scikit-image fast-simplification xatlas pillow
    python3 tools/hands/bake-hand.py            # writes source/main/055uz-hand-mesh-data.js and game/characters/hands/*.jpg
    python3 tools/hands/bake-hand.py --preview DIR [--quick]

The hand is a signed distance field on the skeleton 055v already uses (measured from Jessie's photos and videos), so the
fingers, webs, thenar pad and wrist are one skin. It is modelled with the fingers a little apart and a little bent, then
unposed to the rig's straight bind pose through the same two-bone skinning the game applies. Two sculpts come out of one
description: `f`, Jessie's own, and `m`, a masculine version (broader palm and joints, thicker fingers, heavier knuckles,
tendons and veins, squarer tips and nails). Fine skin (creases, knuckle folds, nail edges, palm lines, pores, veins) is a
height map, so a close-up reads as skin and a far body costs nothing.
Coordinates: a right hand hanging down, fingers -y, palm toward -x, thumb forward (-z). The left hand is its mirror.
"""
import argparse, base64, json, os, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
# 055v's own figures: keep in step with PH, RAD, KNY, KNZ, thumbDir there.
PH = [[.046, .032, .027], [.040, .025, .019], [.045, .029, .021], [.042, .027, .020], [.033, .020, .018]]
RAD = [[.0125, .0104, .0094, .0080], [.0093, .0083, .0074, .0066], [.0096, .0086, .0076, .0068], [.0090, .0080, .0071, .0064], [.0080, .0071, .0064, .0058]]
KNY = [0, .086, .090, .084, .076]; KNZ = [0, -.0285, -.0095, .0095, .027]
WR = (.0185, .026); TOP = .0198
SEX = {
    'f': dict(r=.965, tip=.95, joint=.05, knuck=.0011, tendon=.00035, vein=.00022, thenar=1.0, palm=1.0, nail=.74, nlen=1.06, square=0., depth=1.0),
    'm': dict(r=1.10, tip=1.07, joint=.13, knuck=.0024, tendon=.0008, vein=.0007, thenar=1.10, palm=1.09, nail=.82, nlen=.98, square=1., depth=1.07),
}
nrm = lambda v: np.asarray(v, float) / (np.linalg.norm(v) or 1)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
THUMB = nrm([-.34, -.80, -.50])


def joints():
    out = []
    p = np.array([-.006, -.020, -.021]); j = [p]
    for k in range(3): p = p + THUMB * PH[0][k]; j.append(p)
    out.append(j)
    for f in range(1, 5):
        p = np.array([0, -KNY[f], KNZ[f]]); j = [p]
        for k in range(3): p = p + np.array([0, -PH[f][k], 0]); j.append(p)
        out.append(j)
    return out


J = joints()


def rot(ax, a):
    x, y, z = ax; c, s = np.cos(a), np.sin(a); t = 1 - c
    return np.array([[t*x*x+c, t*x*y-s*z, t*x*z+s*y], [t*x*y+s*z, t*y*y+c, t*y*z-s*x], [t*x*z-s*y, t*y*z+s*x, t*z*z+c]])


G = nrm([-.5, -.4, 1]); AXF = nrm(np.cross(THUMB, G)); AXA = nrm(np.cross(THUMB, [-1, 0, 0]))


def fk(pose):
    """World matrices (R, t) for bones 0 forearm, 1 hand, 2.. fifteen finger bones; t maps the bone's own origin."""
    R = [np.eye(3), np.eye(3)]; T = [np.zeros(3), np.zeros(3)]
    for f in range(5):
        pr, pt, prev = np.eye(3), np.zeros(3), np.zeros(3)
        for k in range(3):
            a = pose[f]
            if f == 0: L = rot(AXF, a[k + 1]) if k else rot(AXA, a[1]) @ rot(AXF, a[0])
            else: L = (rot([1, 0, 0], a[3]) if not k else np.eye(3)) @ rot([0, 0, 1], -a[k])
            pt = pt + pr @ (J[f][k] - prev); pr = pr @ L; prev = J[f][k]; R.append(pr); T.append(pt)
    return np.array(R), np.array(T)


ORG = np.array([[0, 0, 0], [0, 0, 0]] + [J[f][k] for f in range(5) for k in range(3)])
MODEL = [[-.18, -.12, .16, .14], [.16, .26, .16, .20], [.17, .28, .17, .04], [.17, .28, .17, -.12], [.16, .27, .17, -.29]]
R0, T0 = fk(MODEL)


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)


smax = lambda a, b, k: -smin(-a, -b, k)


def seg(P, A, B, ra, rb):
    d = B - A; L2 = d @ d; t = np.clip(((P - A) @ d) / L2, 0, 1)
    q = P - (A + t[:, None] * d); return np.linalg.norm(q, axis=1) - (ra + (rb - ra) * t)


def ell(P, C, S, M=None):
    q = P - C
    if M is not None: q = q @ M
    S = np.asarray(S); k0 = np.linalg.norm(q / S, axis=1); k1 = np.linalg.norm(q / S**2, axis=1) + 1e-9
    return k0 * (k0 - 1) / k1


def tri(P, A, B, C):
    """distance to a triangle (for the skin between thumb and palm)"""
    ba, cb, ac = B - A, C - B, A - C; n = np.cross(ba, ac)
    pa, pb, pc = P - A, P - B, P - C
    ins = (np.sign(pa @ np.cross(ba, n)) + np.sign(pb @ np.cross(cb, n)) + np.sign(pc @ np.cross(ac, n))) < 2
    e = lambda p, d: ((d[None] * np.clip(p @ d / (d @ d), 0, 1)[:, None] - p)**2).sum(1)
    return np.sqrt(np.where(ins, np.minimum(np.minimum(e(pa, ba), e(pb, cb)), e(pc, ac)), (pa @ n)**2 / (n @ n)))


def frame(f, k):
    i = 2 + f * 3 + k; R = R0[i]
    d = R @ (THUMB if f == 0 else np.array([0, -1., 0])); u = R @ np.array([-1., 0, 0]); u = nrm(u - d * (u @ d))
    if f == 0: g = R @ G; u = nrm(g - d * (g @ d)); u = nrm(u * .62 + nrm((R @ np.array([-1., 0, 0])) - d * ((R @ np.array([-1., 0, 0])) @ d)) * .38)
    return T0[i], d, u, np.cross(d, u)


FR = [[frame(f, k) for k in range(3)] for f in range(5)]


def digit(P, f, s):
    """one finger or the thumb, from its own joints"""
    r = np.array(RAD[f]) * s['r']; r[3] *= s['tip'] / s['r'] if s['square'] else s['tip'] / s['r'] * .965; L = PH[f]; out = None
    for k in range(3):
        o, d, u, v = FR[f][k]; q = P - o; a, b, c = q @ d, q @ u, q @ v
        r0, r1 = r[k], r[k + 1]
        ln = L[k] if k < 2 else L[2] - r1 * (.80 if s['square'] else .92)
        t = np.clip(a / ln, 0, 1); rad = r0 + (r1 - r0) * t
        ax = np.where(a < 0, a, np.where(a > ln, a - ln, 0))
        e = 2.0 + (.55 if s['square'] and k == 2 else .12 if k == 2 else 0)
        flat = np.where(b < 0, 1.09 if k < 2 else 1.16, 1.0 / s['depth'] if k < 2 else .96)      # the back is flatter than the pad
        cr = (np.abs(b * flat)**e + np.abs(c * (.985 if k == 2 else 1.0))**e)**(1 / e)
        g = np.hypot(cr, ax) - rad
        # flesh between the creases on the palm side
        g = smin(g, ell(np.stack([a, b, c], 1), [L[k] * (.50 if k < 2 else .56), r1 * .30, 0], [L[k] * (.44 if k < 2 else .44), r1 * .92, r1 * .90]), .0030)
        if k:   # the joint is wider than the bone either side of it, and stands up on the back
            for sd in (-1, 1): g = smin(g, ell(np.stack([a, b, c], 1), [0, -r0 * .08, sd * r0 * .30], [r0 * 1.25, r0 * .80, r0 * (.70 + s['joint'])]), .004)
        out = g if out is None else smin(out, g, .0025)
    return out


def body(P, s, parts=False):
    """the whole hand; also each digit's own distance, for the skinning"""
    dg = [digit(P, f, s) for f in range(5)]
    pw = s['palm']; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    # wrist and palm
    q = sm(.004, -.050, y); wx, wz = WR[0] * (1 - .30 * q), WR[1] * (1 + .22 * q); wrist = smax((np.sqrt((x / wx)**2 + (z / wz)**2) - 1) * wx, -(y + .052), .030)
    g = wrist
    for f in range(1, 5):
        c = np.array([.0015, -.010, KNZ[f] * .62]); m = np.array([.0005, -KNY[f] + .002, KNZ[f] * pw])
        g = smin(g, seg(P * [1, 1, 1], c, m, .0118 * s['depth'], .0098 * s['r']), .008)
    g = smin(g, ell(P, np.array([-.0015, -.050, .001]), [.0125 * s['depth'], .046, .0365 * pw]), .010)
    # pads: thumb side, little-finger side, and the row under the fingers
    M = np.stack([np.cross(np.cross(THUMB, [1, 0, 0]), THUMB), THUMB, nrm(np.cross(THUMB, [1, 0, 0]))], 1); M[:, 0] = nrm(M[:, 0])
    g = smin(g, ell(P, np.array([-.0085, -.040, -.0165]), np.array([.0115, .0285, .0155]) * s['thenar'], M), .011)
    g = smin(g, ell(P, np.array([-.0062, -.044, .0205 * pw]), np.array([.0112, .0345, .0125]) * s['thenar']), .010)
    for f in range(1, 4):
        c = (np.array([0, -KNY[f], KNZ[f]]) + np.array([0, -KNY[f + 1], KNZ[f + 1]])) / 2
        g = smin(g, ell(P, c + [-.0052, -.0005, 0], [.0072 * s['depth'], .0125, .0095]), .006)
    for f in range(1, 5):   # knuckles on the back
        g = smin(g, ell(P, np.array([.0032 + s['knuck'], -KNY[f] + .0005, KNZ[f]]), [.0086, .0105, .0078 * s['r']]), .0055)
    palm = g
    t0, t1 = T0[2], T0[3]   # the thumb's root joint and knuckle, posed
    web = tri(P, T0[1] + [-.002, -.030, -.014], t1 + (t0 - t1) * .10, T0[5] + [-.0005, -.004, .001]) - .0036
    g = smin(g, dg[0], .011); g = smin(g, web, .010)
    fing = None
    for f in range(1, 5):
        k = .0075; g2 = smin(palm, dg[f], k); fing = dg[f] if fing is None else np.minimum(fing, dg[f]); g = np.minimum(g, smin(g, dg[f], k))
    for f in range(1, 4):   # the webs between the fingers, a third of the way up the first bones
        o, d, u, v = FR[f][0]; o2, d2, u2, v2 = FR[f + 1][0]
        a, b = o + d * PH[f][0] * .30 + u * .0010, o2 + d2 * PH[f + 1][0] * .34 + u2 * .0010
        g = smin(g, seg(P, a, b, .0046, .0046), .0045)
    return (g, dg, palm) if parts else g


# ---------- fine skin, in metres of height, and the masks for colour ----------
def noise(P, sc, seed=0):
    q = P * sc + seed * 17.13; i = np.floor(q).astype(np.int64); f = q - i; f = f * f * (3 - 2 * f); out = 0
    def h(a, b, c): n = (a * 374761393 + b * 668265263 + c * 2147483647 + seed * 974711) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                out = out + w * h(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz)
    return out


def curve(P, pts):
    """distance to a polyline and how far along it, for palm lines and veins"""
    best = np.full(len(P), 9.); at = np.zeros(len(P)); pts = np.array(pts, float); n = len(pts) - 1
    for i in range(n):
        d = pts[i + 1] - pts[i]; t = np.clip(((P - pts[i]) @ d) / (d @ d), 0, 1); e = np.linalg.norm(P - pts[i] - t[:, None] * d, axis=1)
        m = e < best; best[m] = e[m]; at[m] = (i + t[m]) / n
    return best, at


def folds(P, a, c, r, gap, seed):
    """the loose skin over a joint: lines across it, bowed to meet at the sides, no two alike"""
    ring = np.abs(a + (noise(P, 330, seed) - .5) * .0016) + .30 * c * c / r; line = np.cos(ring / gap * np.pi + (noise(P, 700, seed + 9) - .5) * 1.6)
    line = np.sign(line) * np.abs(line)**.8 * (.25 + .75 * noise(P, 520, seed + 21)); return line * sm(r * 1.05, r * .25, np.hypot(a, c * .75)), ring


def skin(P, N, dg, s):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; own = np.argmin(np.stack(dg, 1), 1); dmin = np.min(np.stack(dg, 1), 1)
    palmar = -N[:, 0].copy(); H = np.zeros(len(P)); dark = np.zeros(len(P)); nail = np.zeros(len(P)); red = np.zeros(len(P))
    onfinger = np.zeros(len(P)); g = lambda v, w: np.exp(-(v / w)**2)
    for f in range(5):
        m = own == f; nn = N[m]; pp = P[m]
        if not m.any(): continue
        h = np.zeros(m.sum()); dk = np.zeros(m.sum()); nl = np.zeros(m.sum()); rd = np.zeros(m.sum()); near = sm(.0012, -.0002, dg[f][m]); pal = np.zeros(m.sum()); wsum = np.zeros(m.sum()) + 1e-6
        for k in range(3):
            o, d, u, v = FR[f][k]; q = pp - o; a, b, c = q @ d, q @ u, q @ v; r0, r1, L = RAD[f][k], RAD[f][k + 1], PH[f][k]
            pu = nn @ u; inb = sm(-.006, .002, a) * sm(L + .006, L - .002, a); pal += pu * inb; wsum += inb
            onfinger[m] = np.maximum(onfinger[m], near * sm(.2 * L if k == 0 else -1, .5 * L if k == 0 else -.9, a))
            ps, ds = sm(.05, .55, pu), sm(-.05, -.6, pu); wob = (noise(pp, 420, f + k * 7) - .5) * .0011
            if k == 0 and f:   # the crease where the finger leaves the palm
                e = a - L * .43 + wob; h -= ps * .00042 * g(e, .00055); dk += ps * g(e, .0010) * .8
            if k:              # flexion creases under the joint, folds over it
                for off, w in ((0, 1.), (-.0021 if k == 1 else -.0016, .55 if k == 1 else .3)):
                    e = a - off + wob; h -= ps * .00040 * w * g(e, .0005); dk += ps * g(e, .0009) * .8 * w
                rr = r0 * 1.0; fold, ring = folds(pp, a, c, rr, .0013 if k == 1 else .0011, f * 3 + k); amp = .00030 if k == 1 else .00014
                h += ds * amp * fold; dk += ds * np.clip(-fold, 0, 1) * (.26 if k == 1 else .15); rd += ds * sm(rr * 1.5, rr * .1, ring) * (.42 if k == 1 else .22)
            if k == 2:
                rt = r1 * (s['tip']); hw = rt * s['nail'] * (1.12 if f == 0 else 1.0); n0 = L * (.43 if s['square'] else .40); n1 = L * (.985 if s['nlen'] < 1 else 1.03)
                w = np.abs(c) / hw; e0 = n0 + (.0016 * (w**2)); top = sm(-.02, -.22, pu)
                inside = np.minimum(np.minimum((1 - w) * hw, a - e0), n1 - a + .0009 * 0) ; pl = sm(-.00005, .00025, inside) * top
                bed = np.minimum(np.minimum((1.0 - w) * hw, a - e0), 9)
                h += pl * .00026 - sm(-.10, -.34, pu) * .00034 * g(np.minimum((1 - w) * hw, a - e0) + .00035, .00042) * (a > n0 - .0015) * sm(L * .93, L * .80, a)
                edge = sm(n1 - .0013, n1 - .0008, a) * pl; lun = pl * sm(.0022, .0012, np.hypot((a - e0) * 1.0, c * .55)) * (1 if f < 3 else .5)
                nl = np.maximum(nl, pl); rd = np.where(pl > .5, 0, rd); dk = np.where(pl > .5, 0, dk); dk -= edge * .55 + lun * .22
                pad = ps * sm(L * .2, L * .5, a); rd += pad * .55   # blood in the fingertips
                h += pad * .00004 * np.cos(np.hypot(a - L * .55, c * 1.1) / .00026 * 1.0) * .6
        H[m] += h; dark[m] += dk; nail[m] = nl; red[m] += rd; pal /= wsum; palmar[m] = palmar[m] * (1 - onfinger[m]) + pal * onfinger[m]
    off = 1 - onfinger; ps, ds = sm(.15, .7, -N[:, 0]) * off, sm(.1, .6, N[:, 0]) * off
    wob = (noise(P, 260, 3) - .5) * .0016; q = P.copy(); q[:, 0] = 0
    lines = [([[0, -.078, -.031], [0, -.066, -.020], [0, -.050, -.0085], [0, -.032, -.0035], [0, -.014, -.0045]], .0006, 1.),      # round the thumb pad
             ([[0, -.0765, -.0315], [0, -.069, -.018], [0, -.0615, -.002], [0, -.051, .014], [0, -.0455, .024]], .0005, .85),    # across the middle
             ([[0, -.0905, -.0165], [0, -.0815, -.009], [0, -.0735, .004], [0, -.0675, .019], [0, -.0655, .0335]], .0005, .85),  # under the fingers
             ([[0, -.030, .0015], [0, -.048, .0025], [0, -.066, .0015]], .0003, .35)]
    for pts, depth, w in lines:
        e, at = curve(q + np.stack([wob * 0, wob, wob], 1), pts); fade = sm(0, .1, at) * sm(1, .8, at) * .8 + .2
        H -= ps * depth * .8 * g(e, .0006) * fade * w; dark += ps * g(e, .0011) * fade * w * .85
    for yy, w in ((.0035, 1.), (.0085, .6)):   # the wrist's own creases
        e = y - yy + wob + z * z * 3; H -= sm(.1, .6, -N[:, 0]) * .0003 * w * g(e, .0006); dark += sm(.1, .6, -N[:, 0]) * g(e, .001) * .5 * w
    H += ps * .00004 * (noise(P, 900, 9) - .5) * 2
    for f in range(1, 5):   # tendons to the knuckles, folds over the knuckles
        e, at = curve(q, [[0, -.006, KNZ[f] * .30], [0, -.045, KNZ[f] * .66], [0, -KNY[f] + .006, KNZ[f]]]); H += ds * s['tendon'] * g(e, .0021) * sm(.02, .35, at)
        a, c = -(y + KNY[f]), z - KNZ[f]; fold, ring = folds(P, a, c, .0095, .0017, f + 40)
        H += ds * .00009 * fold; dark += ds * np.clip(-fold, 0, 1) * .09; red += ds * sm(.013, .002, np.hypot(a, c)) * .36
    vein = np.zeros(len(P))
    for pts in ([[0, .012, -.012], [0, -.018, -.013], [0, -.036, -.019], [0, -.056, -.0185], [0, -.074, -.0195]], [[0, -.030, -.017], [0, -.046, -.004], [0, -.062, .0005], [0, -.078, .0005]],
                [[0, .010, .012], [0, -.020, .013], [0, -.043, .0115], [0, -.060, .0185], [0, -.072, .0185]], [[0, -.043, .0115], [0, -.052, .003], [0, -.062, .0005]]):
        e, at = curve(q + np.stack([wob * 0, (noise(P, 55, 31) - .5) * .005, (noise(P, 60, 32) - .5) * .006], 1), pts); w = ds * g(e, .0016) * sm(0, .12, at) * sm(1, .85, at); H += s['vein'] * w * (1 - vein); vein = np.maximum(vein, w)
    # the fine diamond grain on the back, pores
    c1, c2 = np.sin((y * .8 + z * 1.0) * 5200 + noise(P, 500, 5) * 5), np.sin((y * .8 - z * 1.0) * 5000 + noise(P, 480, 6) * 5)
    H += (1 - nail) * sm(.2, -.4, palmar) * .000035 * (np.minimum(c1, c2)) + (1 - nail) * .00003 * (noise(P, 1500, 11) - .5)
    return dict(H=H, dark=np.clip(dark, -1, 1), nail=nail, red=np.clip(red, 0, 1), palmar=palmar, vein=vein)


def grad(P, fn, e=2.5e-4):
    o = np.zeros_like(P)
    for i in range(3):
        d = np.zeros(3); d[i] = e; o[:, i] = fn(P + d) - fn(P - d)
    return o / (np.linalg.norm(o, axis=1, keepdims=True) + 1e-12)


def weights(P, dg):
    """two bones a vertex, with their share: what the game's body shader can carry"""
    n = len(P); b, b2, w = np.ones(n, int), np.ones(n, int), np.zeros(n)
    D = np.stack(dg, 1); y = P[:, 1]
    own = np.argmin(D[:, 1:], 1) + 1; srt = np.sort(D[:, 1:], 1); nb = np.argsort(D[:, 1:], 1)[:, 1] + 1; dom = sm(.0004, .0085, srt[:, 1] - srt[:, 0])
    tw = -y / .09
    for f in range(1, 5):
        m = own == f; p = P[m]
        o, d, u, v = FR[f][0]; q = p - o; md = nrm(d + np.array([0, -1., 0])); h = q @ md; pal = sm(-.2, .8, (q @ u) / .009)
        near = sm(.012, .004, dg[f][m]); wm = sm(-.0095, .0125, h - pal * .005) * near; bb, bb2, ww = np.ones(m.sum(), int), np.full(m.sum(), 2 + f * 3), wm
        far = (wm > .999) & (h < PH[f][0] * .7); mix = .5 * (1 - dom[m]) * sm(.0125 + .005 * pal, .0165 + .005 * pal, h)   # past the knuckle the web is half of each finger
        bb = np.where(far, 2 + f * 3, bb); bb2 = np.where(far, 2 + nb[m] * 3, bb2); ww = np.where(far, mix, ww)
        for k in (1, 2):
            o1, d1, _, _ = FR[f][k]; h1 = (p - o1) @ nrm(d1 + FR[f][k - 1][1]); rr = RAD[f][k]; s = sm(-rr * .80, rr * .80, h1); z = h1 > -rr * .80
            bb = np.where(z, 2 + f * 3 + k - 1, bb); bb2 = np.where(z, 2 + f * 3 + k, bb2); ww = np.where(z, s, ww)
        b[m], b2[m], w[m] = bb, bb2, ww
    # the thumb: its metacarpal carries the pad and pulls the web
    t0, t1 = T0[2], T0[3]; dt = t1 - t0; tt = np.clip(((P - t0) @ dt) / (dt @ dt), 0, 1); e = np.linalg.norm(P - t0 - tt[:, None] * dt, axis=1) ; ax = ((P - t0) @ dt) / np.linalg.norm(dt)
    thumb = (D[:, 0] < D[:, 1:].min(1)); wt = sm(-.012, .020, ax) * sm(.0265, .0115, e) * sm(.13, .30, tw)
    fw = np.where((b == 1) & (b2 >= 5), w, np.where(b >= 5, 1., 0)); use = (wt > fw) | (thumb & (ax > .02)); both = (b == 1) & ~use
    w[both] = np.maximum(w[both] - wt[both], 0); b[use], b2[use], w[use] = 1, 2, np.where(thumb & (ax > .02), wt, np.maximum(wt - fw, 0))[use]
    m = thumb & (((P - T0[3]) @ nrm(FR[0][1][1] + FR[0][0][1])) > -RAD[0][1] * .8); p = P[m]
    if m.any():
        bb, bb2, ww = np.ones(m.sum(), int), np.full(m.sum(), 2), np.ones(m.sum())
        for k in (1, 2):
            h1 = (p - T0[2 + k]) @ nrm(FR[0][k][1] + FR[0][k - 1][1]); rr = RAD[0][k]; z = h1 > -rr * .8
            bb = np.where(z, 2 + k - 1, bb); bb2 = np.where(z, 2 + k, bb2); ww = np.where(z, sm(-rr * .8, rr * .8, h1), ww)
        b[m], b2[m], w[m] = bb, bb2, ww
    m = tw < .14; b[m], b2[m], w[m] = 1, 0, (.35 + .3 * sm(0, -.22, tw) - .35 * sm(0, .14, tw))[m]
    sw = w > .5; b[sw], b2[sw], w[sw] = b2[sw], b[sw].copy(), 1 - w[sw]
    return b, b2, np.clip(w, 0, 1)


def pose_pts(V, b, b2, w, R, T, N=None):
    f = lambda bb: np.einsum('nij,nj->ni', R[bb], V - ORG[bb]) + T[bb]
    out = f(b) * (1 - w)[:, None] + f(b2) * w[:, None]
    if N is None: return out
    nn = np.einsum('nij,nj->ni', R[b], N) * (1 - w)[:, None] + np.einsum('nij,nj->ni', R[b2], N) * w[:, None]
    return out, nn / (np.linalg.norm(nn, axis=1, keepdims=True) + 1e-12)


def unpose(P, N, b, b2, w):
    M = R0[b] * (1 - w)[:, None, None] + R0[b2] * w[:, None, None]
    t = (T0[b] - np.einsum('nij,nj->ni', R0[b], ORG[b])) * (1 - w)[:, None] + (T0[b2] - np.einsum('nij,nj->ni', R0[b2], ORG[b2])) * w[:, None]
    V = np.linalg.solve(M, (P - t)[:, :, None])[:, :, 0]; n = np.einsum('nji,nj->ni', M, N); return V, n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


def sculpt(s, h):
    from skimage import measure
    lo, hi = np.array([-.075, -.200, -.085]), np.array([.030, TOP + 3 * h, .060]); n = np.ceil((hi - lo) / h).astype(int)
    ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; vol = np.empty(n, np.float32)
    Y, Z = np.meshgrid(ax[1], ax[2], indexing='ij')
    for i in range(0, n[0], 6):
        X = ax[0][i:i + 6]; P = np.stack([np.repeat(X, Y.size), np.tile(Y.ravel(), len(X)), np.tile(Z.ravel(), len(X))], 1); vol[i:i + 6] = body(P, s).reshape(len(X), n[1], n[2])
    V, F, _, _ = measure.marching_cubes(vol, 0, spacing=(h, h, h)); V = V + lo
    for _ in range(2):   # onto the surface itself
        N = grad(V, lambda q: body(q, s)); V = V - N * body(V, s)[:, None]
    keep = (V[F][:, :, 1] < TOP).any(1); F = F[keep]; V[:, 1] = np.minimum(V[:, 1], TOP)
    lab = components(len(V), F); big = np.bincount(lab[F[:, 0]]).argmax(); F = F[lab[F[:, 0]] == big]
    return compact(V, F)


def components(n, F):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.r_[F[:, :2], F[:, 1:]]; return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False)[1]


def compact(V, F):
    u, inv = np.unique(F.ravel(), return_inverse=True); return V[u], inv.reshape(-1, 3)


def lod(V, F, s, target):
    import fast_simplification as fs
    v, f = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_count=target, agg=3) if target < len(F) else (V, F)
    v = v.astype(float); rim = v[:, 1] > TOP - 1e-4
    for _ in range(3):
        N = grad(v, lambda q: body(q, s)); d = body(v, s); v = v - N * np.clip(d, -.002, .002)[:, None]
    v[rim, 1] = TOP
    v, f = compact(v, f.astype(int)); N = grad(v, lambda q: body(q, s))
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); flip = (fn * N[f].sum(1)).sum(1) < 0; f[flip] = f[flip][:, ::-1]
    return v, f, N


def relax(f, b, b2, w):
    """a vertex whose bones disagree with all its neighbours' sticks out as a spike when the hand moves: give it theirs"""
    from scipy.sparse import coo_matrix
    n = len(b); W = np.zeros((n, 17)); at = np.arange(n); np.add.at(W, (at, b), 1 - w); np.add.at(W, (at, b2), w)
    e = np.r_[f[:, :2], f[:, 1:], f[:, [2, 0]]]; A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); A.data[:] = 1; deg = np.asarray(A.sum(1))
    for it in range(6):
        M = A @ W / deg; k = np.clip((np.abs(W - M).sum(1) - .55) / .5, .12, 1)[:, None]; W = W * (1 - k) + M * k
        o = np.argsort(-W, 1); keep = np.zeros_like(W); keep[at, o[:, 0]] = W[at, o[:, 0]]; keep[at, o[:, 1]] = W[at, o[:, 1]]; W = keep / keep.sum(1, keepdims=True)
    o = np.argsort(-W, 1); return o[:, 0], o[:, 1], W[at, o[:, 1]]


def finish(v, f, N, s):
    _, dg, _ = body(v, s, True); b, b2, w = relax(f, *weights(v, dg)); V, n = unpose(v, N, b, b2, w); k = skin(v, N, dg, s); return dict(V=V, F=f, N=n, b=b, b2=b2, w=w, k=k, P=v, PN=N)


def bake_map(m, s, size):
    """height and masks at every texel, evaluated on the sculpted surface itself"""
    import xatlas
    vm, idx, uv = xatlas.parametrize(m['P'].astype(np.float32), m['F'].astype(np.uint32), m['PN'].astype(np.float32))
    for k in ('V', 'N', 'b', 'b2', 'w', 'P', 'PN'): m[k] = m[k][vm]
    m['k'] = {k: v[vm] for k, v in m['k'].items()}; m['F'] = idx.astype(int); m['uv'] = uv
    pos = np.zeros((size, size, 3)); nor = np.zeros((size, size, 3)); cov = np.zeros((size, size), bool); U = uv * size - .5
    for t in m['F']:
        p = U[t]; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 2, size)
        X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); A = np.array([[p[0, 0] - p[2, 0], p[1, 0] - p[2, 0]], [p[0, 1] - p[2, 1], p[1, 1] - p[2, 1]]]); det = np.linalg.det(A)
        if abs(det) < 1e-9: continue
        q = np.linalg.inv(A) @ np.stack([X.ravel() - p[2, 0], Y.ravel() - p[2, 1]]); B = np.stack([q[0], q[1], 1 - q[0] - q[1]], 1); e = -.75 / max(np.sqrt(abs(det)), 1.)
        ok = (B > min(e, -.02)).all(1); xs, ys, B = X.ravel()[ok], Y.ravel()[ok], B[ok]; new = ~cov[ys, xs] | (B > 0).all(1)
        xs, ys, B = xs[new], ys[new], B[new]; pos[ys, xs] = B @ m['P'][t]; nor[ys, xs] = B @ m['PN'][t]; cov[ys, xs] = True
    P = pos[cov]; N = nor[cov]
    for _ in range(2):
        N = grad(P, lambda q: body(q, s)); P = P - N * np.clip(body(P, s), -.001, .001)[:, None]
    _, dg, _ = body(P, s, True); k = skin(P, N, dg, s); out = np.zeros((size, size, 3))
    out[cov, 0] = np.clip(.5 + .5 * sm(.0, .75, k['palmar']) - .42 * np.clip(k['dark'], -1, 1) * 1.0, 0, 1)     # tone: back .5, palm 1, creases lower
    out[cov, 1] = np.clip(.55 + k['H'] / .0022, 0, 1)                                                             # height, 2.2 mm full scale
    out[cov, 2] = np.where(k['nail'] > .5, .78 + .22 * np.clip(-k['dark'], 0, 1), .46 * k['red'] * (1 - k['vein'] * .0))
    from scipy.ndimage import distance_transform_edt
    i = distance_transform_edt(~cov, return_distances=False, return_indices=True); return out[i[0], i[1]]


# ---------- a small picture of it, for the eye ----------
def shade(m, pose, view, W=520, tex=None, scale=2600, skinc=(.62, .40, .28), centre=None):
    R, T = fk(pose); P, N = pose_pts(m['V'], m['b'], m['b2'], m['w'], R, T, m['N'])
    f = nrm(view); r = nrm(np.cross([0, 1, 0], f)) if abs(f[1]) < .95 else np.array([0, 0, 1.]); u = np.cross(f, r); c = centre if centre is not None else np.array([-.01, -.085, -.01])
    q = P - c; X, Y, Z = W / 2 + q @ r * scale, W / 2 - q @ u * scale, q @ f; zb = np.full((W, W), -9.); im = np.full((W, W, 3), .16); nb = np.zeros((W, W, 3)); pb = np.zeros((W, W, 3)); uvb = np.zeros((W, W, 2)); mk = np.zeros((W, W, 4)); hit = np.zeros((W, W), bool)
    K = np.stack([sm(0, .75, m['k']['palmar']), m['k']['dark'], m['k']['nail'], m['k']['red']], 1); uv = m.get('uv', np.zeros((len(P), 2)))
    for t in m['F']:
        x, y = X[t], Y[t]; x0, x1, y0, y1 = int(max(x.min(), 0)), int(min(x.max() + 2, W)), int(max(y.min(), 0)), int(min(y.max() + 2, W))
        if x0 >= x1 or y0 >= y1: continue
        d = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
        if abs(d) < 1e-9: continue
        gx, gy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); w1 = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / d; w2 = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / d; w0 = 1 - w1 - w2
        z = w0 * Z[t[0]] + w1 * Z[t[1]] + w2 * Z[t[2]]; ok = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6) & (z > zb[gy, gx])
        yy, xx = gy[ok], gx[ok]; B = np.stack([w0[ok], w1[ok], w2[ok]], 1); zb[yy, xx] = z[ok]; nb[yy, xx] = B @ N[t]; pb[yy, xx] = B @ P[t]; uvb[yy, xx] = B @ uv[t]; mk[yy, xx] = B @ K[t]; hit[yy, xx] = True
    n = nb / (np.linalg.norm(nb, axis=2, keepdims=True) + 1e-9)
    if tex is not None:
        S = tex.shape[0]; uu = np.clip(uvb * S - .5, 0, S - 1.01); i = uu.astype(int); fr = uu - i; g = lambda dy, dx: tex[i[..., 1] + dy, i[..., 0] + dx]
        tx = (g(0, 0) * (1 - fr[..., :1]) + g(0, 1) * fr[..., :1]) * (1 - fr[..., 1:]) + (g(1, 0) * (1 - fr[..., :1]) + g(1, 1) * fr[..., :1]) * fr[..., 1:]
        h = tx[..., 1] * .0022; px = 1 / scale; dx = np.gradient(h, axis=1) / px; dy = np.gradient(h, axis=0) / px; bad = np.abs(np.gradient(uvb[..., 0], axis=1)) + np.abs(np.gradient(uvb[..., 0], axis=0)) > .03; dx[bad] = 0; dy[bad] = 0
        n = n - (r * dx[..., None] - u * dy[..., None]) * 1.0; n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-9
        pal = np.clip((tx[..., 0] - .5) * 2, -1, 1); nl = tx[..., 2] > .62; rd = np.where(nl, 0, tx[..., 2] / .46)
    else: pal = mk[..., 0] - mk[..., 1] * .5; nl = mk[..., 2] > .5; rd = mk[..., 3]
    sk = np.array(skinc); col = np.where(pal[..., None] > 0, sk + (sk * [1.16, 1.12, 1.14] + .03 - sk) * pal[..., None], sk * (1 + pal[..., None] * [.35, .5, .55])); col = col * (1 + rd[..., None] * np.array([.05, -.10, -.09]))
    col = np.where(nl[..., None], sk * .55 + np.array([.87, .64, .60]) * .45 + np.clip(tx[..., 2:3] - .8, 0, 1) * 1.2 if tex is not None else sk * .55 + np.array([.87, .64, .6]) * .45, col)
    l = nrm(f * .55 + u * .75 + r * .5); df = np.clip((n @ l + .2) / 1.2, 0, 1); hv = nrm(l + f); sp = np.clip(n @ hv, 0, 1)**38 * .16 + np.where(nl, np.clip(n @ hv, 0, 1)**90 * .35, 0)
    im[hit] = (col * (df * .95 + .22)[..., None] + sp[..., None])[hit]; return (np.clip(im, 0, 1)**(1 / 1.35) * 255).astype(np.uint8)


POSES = {
    'rest': [[.05, -.4, .55, .25], [.30, .55, .25, .05], [.36, .68, .30, .015], [.42, .78, .34, -.02], [.50, .85, .38, -.07]],
    'open': [[-.55, -.2, .1, .05], [.04, .05, .03, .26], [.03, .05, .03, .05], [.04, .06, .03, -.12], [.06, .08, .04, -.32]],
    'fist': [[-.15, .2, 1.2, .8], [1.55, 1.85, 1.15, 0], [1.6, 1.88, 1.15, 0], [1.62, 1.9, 1.15, 0], [1.65, 1.9, 1.15, -.03]],
    'grip': [[-.3, .25, 1.3, .9], [1.05, 1.25, .62, 0], [1.12, 1.32, .66, 0], [1.18, 1.38, .70, 0], [1.25, 1.42, .72, -.02]],
}


def sheet(m, tex, path):
    from PIL import Image
    views = [('open', [1, .15, -.15]), ('open', [-1, .1, -.1]), ('rest', [.75, .15, -.8]), ('rest', [-.6, .1, -.9]), ('fist', [.6, .3, -.9]), ('fist', [-.9, .1, -.5]), ('grip', [.9, .2, .3]), ('open', [.1, .1, -1])]
    ims = [Image.fromarray(shade(m, POSES[p], v, tex=tex)) for p, v in views]; o = Image.new('RGB', (520 * 4, 520 * 2)); [o.paste(i, (520 * (k % 4), 520 * (k // 4))) for k, i in enumerate(ims)]; o.save(path, quality=92)


def pack(m):
    n = len(m['V']); q = lambda a, d: np.asarray(a).astype(d).tobytes(); k = m['k']
    cols = np.stack([sm(0, .75, k['palmar']), np.clip(k['dark'] * .5 + .5, 0, 1), k['nail'], k['red']], 1)
    raw = q(np.round(m['V'] / 1e-5), '<i2') + (q(np.round(m['uv'] * 65535), '<u2') if 'uv' in m else b'') + q(m['F'].ravel(), '<u2') + q(np.round(m['N'] * 127), 'i1') + q(np.round(cols * 255), 'u1') + q(m['b'], 'u1') + q(m['b2'], 'u1') + q(np.round(m['w'] * 255), 'u1')
    return dict(n=n, t=len(m['F']), uv=int('uv' in m), d=base64.b64encode(raw).decode())


def one(job):
    """both sizes of one hand; run side by side"""
    from PIL import Image
    key, preview, quick, h, size = job; s = SEX[key]; t = time.time(); V, F = sculpt(s, h); print(key, 'sculpt', len(V), len(F), round(time.time() - t, 1), flush=True); data = []
    for i, n in enumerate((6400,) if quick else (6400, 1700, 820)):
        m = finish(*lod(V, F, s, n), s); tex = None
        if i == 0:
            tex = bake_map(m, s, size); print(key, 'map', round(time.time() - t, 1), flush=True)
            if not quick: os.makedirs(f'{ROOT}/game/characters/hands', exist_ok=True); Image.fromarray(np.round(tex * 255).astype(np.uint8)).save(f'{ROOT}/game/characters/hands/{key}.jpg', quality=88, subsampling=0)
        if preview: os.makedirs(preview, exist_ok=True); sheet(m, tex, f'{preview}/hand-{key}-{i}.jpg')
        data.append(pack(m)); print(key, i, len(m['V']), len(m['F']), round(time.time() - t, 1), flush=True)
    return key, data


def main():
    from multiprocessing import Pool
    ap = argparse.ArgumentParser(); ap.add_argument('--preview'); ap.add_argument('--quick', action='store_true', help='rough, pictures only'); a = ap.parse_args()
    with Pool(2) as p: data = dict(p.map(one, [(k, a.preview, a.quick, .0014 if a.quick else .0010, 512 if a.quick else 1024) for k in 'fm']))
    if a.quick: return
    with open(f'{ROOT}/source/main/055uz-hand-mesh-data.js', 'w') as o:
        o.write('/* The hand itself, baked by tools/hands/bake-hand.py from the joints measured off Jessie\'s photos and videos (docs/HANDS.md).\n   f: Jessie\'s hand; m: a masculine version of it. Three sizes each: close, body, far. Do not edit by hand. */\nconst HAND_MESH_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')


if __name__ == '__main__': main()
