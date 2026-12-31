"""The ruddy turnstone's shape. Everything is measured off side views of living birds (docs/research/TURNSTONES.md, "How it was measured"): the numbers below
are read on a grid laid over such a picture, one unit = .175 mm, the bill's 22.5 mm giving the scale. px runs from the bill to the tail, py from above down.
In the game: x to its right, y up, z toward its tail, metres, the ground at y = 0, z = 0 between its feet."""
import numpy as np
K = .000175
zz = lambda px: (np.asarray(px, float) - 620) * K
yy = lambda py: (750 - np.asarray(py, float)) * K
HIP = (.0115, .0560, .0035)        # where a leg leaves the trunk; the trunk turns about the middle between the two
# the grid was laid over a bird stretched thin and tall. Beside birds that stand at ease its head is a sixth too small: so the head is made larger about the neck's root, and the bill keeps its length
HC, HS = (330., 215.), 1.18
def head(px, py): return HC[0] + (np.asarray(px, float) - HC[0]) * HS, HC[1] + (np.asarray(py, float) - HC[1]) * HS
def beak(px, py): x, y = head(px, py); x0, y0 = head(152., 215.); return x0 + (x - x0) * .93, y0 + (y - y0) * np.where(x < x0, .95, 1.)
SKULL = (0., float(yy(head(292, 187)[1])), float(zz(head(292, 187)[0])))   # what the head turns about
L1, L2 = .031, .0265               # knee to ankle, ankle to toes

# rings from the root of the tail to the bill: back point, belly point, half the width in mm, how square. LAID: as read off the grid; the feathers' colours are written down by the places on it
LAID = np.array([
 [1150, 226, 1168, 250, 5.5, 2.0], [1105, 222, 1118, 274, 8.5, 2.0], [1050, 217, 1052, 316, 12, 2.0], [980, 210, 985, 364, 17, 2.05], [900, 193, 905, 418, 22, 2.1], [800, 166, 815, 470, 26.5, 2.15],
 [700, 150, 712, 506, 29.4, 2.2], [600, 145, 605, 522, 30.6, 2.25], [510, 147, 500, 516, 30.4, 2.25], [440, 155, 405, 492, 29, 2.2], [396, 167, 328, 446, 26.6, 2.15], [377, 170, 268, 397, 23.2, 2.1],
 [370, 164, 234, 354, 20, 2.05], [363, 154, 216, 314, 17.2, 2.0], [353, 141, 207, 283, 15.0, 2.0], [339, 126, 196, 262, 13.9, 2.0], [318, 111, 185, 250, 13.3, 2.0], [290, 101, 176, 244, 13.0, 2.0], [258, 98.5, 168, 241, 12.5, 2.0],
 [228, 102, 162, 239.5, 11.4, 2.0], [201, 114, 158, 239, 9.6, 2.0], [180, 131, 155.5, 239, 7.6, 2.0], [165, 152, 153.5, 239, 5.7, 2.0], [155, 173, 152.5, 239.5, 4.3, 2.0], [149.5, 190, 152, 240.5, 3.3, 2.0]])
# the same rings as they are built: a deep breast that comes straight down under the bill, a neck as thick as the head is long that runs into breast and back without a step, a fuller belly
BODY = LAID.copy(); BODY[3:15, :5] = [[980, 210, 985, 372, 17.2], [900, 192, 905, 434, 22.6], [800, 165, 815, 492, 27.4], [700, 149, 712, 532, 30.6], [600, 144, 596, 547, 32.0], [508, 145, 470, 540, 31.9], [440, 146, 345, 512, 31.0], [400, 141, 246, 463, 29.0],
 [380, 135, 194, 418, 25.6], [367, 129, 168, 376, 23.0], [358, 123, 159, 338, 20.8], [350, 116, 160.5, 306, 18.9]]
BODY[4:12, 4] *= [1.02, 1.05, 1.07, 1.08, 1.08, 1.07, 1.05, 1.02]
for _i in (0, 2): BODY[15:, _i], BODY[15:, _i + 1] = head(LAID[15:, _i], LAID[15:, _i + 1])
BODY[15:, 4] = LAID[15:, 4] * [1.24, 1.19, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15, 1.15]; BODY[15, 2:4] = 166, 277
def catmull(P, t):
    P = np.asarray(P, float); n = len(P); t = np.clip(np.asarray(t, float), 0, n - 1 - 1e-9); i = t.astype(int); f = (t - i)[..., None]
    g = lambda k: P[np.clip(i + k, 0, n - 1)]
    a, b, c, d = g(-1), g(0), g(1), g(2)
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
_t = np.linspace(0, len(BODY) - 1, 4001); _b = catmull(BODY, _t)
_len = np.r_[0, np.cumsum(.5 * (np.hypot(np.diff(_b[:, 0]), np.diff(_b[:, 1])) + np.hypot(np.diff(_b[:, 2]), np.diff(_b[:, 3]))) + .25 * np.hypot(np.diff(_b[:, 0] + _b[:, 2]), np.diff(_b[:, 1] + _b[:, 3])))]
_len /= _len[-1]
def ring(s): return catmull(LAID, np.interp(s, _len, _t))
def s_of(station): return float(np.interp(station, _t, _len))
def st_of(s): return np.interp(s, _len, _t)
def _on(T, s, th):
    s, th = np.broadcast_arrays(np.asarray(s, float), np.asarray(th, float)); r = catmull(T, np.interp(s, _len, _t)); c, q = np.cos(th), np.sin(th); e = 2 / r[..., 5]; c = np.sign(c) * np.abs(c) ** e; q = np.sign(q) * np.abs(q) ** e
    return (r[..., 0] + r[..., 2]) / 2 + (r[..., 0] - r[..., 2]) / 2 * c, (r[..., 1] + r[..., 3]) / 2 + (r[..., 1] - r[..., 3]) / 2 * c, r[..., 4] * q
def flat(s, th):
    """the same spot on the grid that the colours are written on: px, py, mm from the middle"""
    px, py, x = _on(LAID, s, th); return px, py, np.abs(x)
def body(s, th):
    """s 0 the tail's root .. 1 the bill; th 0 along the back, pi/2 its right side, pi the belly"""
    gx, gy, _ = _on(LAID, s, th); px, py, x = _on(BODY, s, th); x = x * .001
    # the brow stands over the eye, the cheek under it is full, and between the breast's two halves runs a shallow furrow
    ax = np.abs(x); x = x * (1 + .05 * np.exp(-((gx - 205) / 45) ** 2 - ((gy - 150) / 13) ** 2) - .10 * np.exp(-((gx - 206) / 22) ** 2 - ((gy - 174) / 15) ** 2) + .05 * np.exp(-((gx - 255) / 50) ** 2 - ((gy - 205) / 24) ** 2))
    f = np.exp(-(ax / .005) ** 2) * np.exp(-((gx - 250) / 60) ** 2 - ((gy - 380) / 60) ** 2) * 5; px = px + f * .7; py = py - f * .5
    return np.stack([x, yy(py), zz(px)], -1)

# the folded wing: its upper edge along the middle of the back, its lower edge on the flank. px, py, mm from the middle, for both
WING = np.array([[412, 146, 4, 424, 264, 31.6], [470, 140, 2.0, 474, 306, 34.9], [560, 135, .6, 560, 338, 36.6], [680, 136, .2, 680, 353, 35.9], [800, 152, .1, 800, 356, 32.3], [900, 183, .1, 900, 348, 26.2],
 [985, 193, .1, 985, 306, 19.4], [1080, 186, .2, 1080, 268, 13.6], [1180, 172, 1.4, 1180, 226, 8.6], [1295, 158, 2.4, 1295, 178, 5.0]])
def wing(a, b):
    a, b = np.broadcast_arrays(np.asarray(a, float), np.asarray(b, float)); r = catmull(WING, a * (len(WING) - 1)); f = b * np.pi / 2
    u = np.sign(f) * np.abs(np.sin(f)) ** .92; v = 1 - np.cos(f)
    px = r[..., 0] + (r[..., 3] - r[..., 0]) * b; return np.stack([(r[..., 2] + (r[..., 5] - r[..., 2]) * u) * .001, yy(r[..., 1] + (r[..., 4] - r[..., 1]) * v), zz(px)], -1)
def metric(f, u, v, h=1e-3):
    """how many metres one unit of u and of v are there, and the way out"""
    du = (f(u + h, v) - f(u - h, v)) / (2 * h); dv = (f(u, v + h) - f(u, v - h)) / (2 * h); n = np.cross(du, dv); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-12)
    return np.linalg.norm(du, axis=-1), np.linalg.norm(dv, axis=-1), n, du, dv
def wing_at(px, py):
    """the place (a, b) of the folded wing that is seen from the side at px, py (or that is given at once: px 0 .. 1)"""
    if px < 2: return px, py
    A, B = np.meshgrid(np.linspace(0, 1, 181), np.linspace(0, 1, 91), indexing='ij'); P = wing(A, B); X = P[..., 2] / K + 620; Q = 750 - P[..., 1] / K
    i = np.argmin((X - px) ** 2 + (Q - py) ** 2); return A.flat[i], B.flat[i]

# the wing's feathers. Each: kind, where its root lies (px, py seen from the side), how it points (degrees below level, toward the tail), long, wide (mm), how high it lies over the ones below (mm)
def feathers():
    F = []; n_ = {}; R = np.random.RandomState(11); j = lambda v: (R.rand() - .5) * v
    for i in range(6): F.append(('prim', 965 - i * 9, 250 + i * 5, -14 + i * 2.0, 60 - i * 5.2, 9.5, .15 + .12 * i))
    for i in range(8): F.append(('sec', 700 + i * 24, 296 + i * 2.5, 6 - i * 1.5, 42, 12, .4 + .02 * i))
    # tertials: the longest reaches nearly to the tips
    for i, (px, py, d, L, W) in enumerate([(872, 268, -5, 40, 14), (850, 247, -7, 45, 14.5), (824, 224, -7, 47, 15), (800, 202, -5, 43, 15), (786, 183, 0, 35, 14), (.43, .115, 0, 30, 12), (.40, .06, 0, 28, 11)]): F.append(('tert', px, py, d, L, W, 1.0 + i * .30))
    for i in range(10): F.append(('great', 488 + i * 39 + j(6), 286 + 9 * np.sin(i / 9 * 3.1) + j(4), 31 - i * 2.5 + j(7), 23.5 + i * .5 + j(3), 12.8 + j(1.2), 1.5 + .04 * (9 - i)))
    for i in range(10): F.append(('med', 474 + i * 36 + j(6), 252 + 6 * np.sin(i / 9 * 3.1) + j(4), 25 - i * 1.6 + j(5), 15.5 + j(1.5), 11 + j(1), 2.0 + .04 * (9 - i)))
    for r in range(2):
        for i in range(9 - r): F.append(('less', 424 + i * 31 + r * 14 + j(7), 228 - r * 22 + j(6), 24 - i * 1.4 + j(6), 11 + j(1.5), 9.2 + j(1), 2.4 + r * .25 + .03 * (9 - i)))
    # shoulder feathers: rows that hang from the back over the wing, the hindmost the longest
    for r in range(8):
        n = [8, 8, 8, 8, 8, 8, 9, 9][r]
        for i in range(n):
            f = i / (n - 1); a = .015 + f * (.395 - r * .006) + (r % 2) * .022 + j(.012); b = [.60, .52, .44, .36, .28, .20, .125, .055][r] - .02 * np.sin(f * 3.14) + j(.022)
            F.append(('scap', a, b, 15 - f * 8 - r * 1.7 + j(6), 11 + f * (9 - r * .35) + j(1.4), 9.2 + f * 2.2 + j(1), 2.9 + r * .17 + (1 - f) * .5, [1, 2, 0, 0, 3, 1, 1, 2][r] if R.rand() < .75 else R.randint(4)))
    # the white side feathers that lie over the bend of the wing in front
    for i in range(15): f = i / 14; F.append(('flank', 398 + 26 * np.sin(f * 2.4) + j(12), 248 + 84 * f + j(5), 26 + 24 * f + j(18), 10 + 3 * f + j(3), 6.0 + j(1), 4.2 + .4 * (1 - f)))
    out = []
    for f in F:   # which look of its kind: the shoulder in rows (black, then a chestnut band, then black in the breeding dress), the rest in turn
        k = n_[f[0]] = n_.get(f[0], -1) + 1; out.append(tuple(f[:7]) + ((f[7] if len(f) > 7 else k),))
    return out
