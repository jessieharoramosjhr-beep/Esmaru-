"""The ruddy turnstone's three models (walked up to, a few steps off, far away), written the way the game's shader wants them.
One corner is 20 bytes: place (3 x int16, .01 mm) and a fourth number, the way out (3 x int8) and the shade it stands in, four bytes that say what it is, where on the sheet (2 x uint16).
 part 0  trunk and head: the fourth number is how much it goes with the head (0 .. 1)      2  tail: k2 which feather (0 .. 11)      4  lower half of the bill
 part 6 / 9  right / left leg: k2 0 lower leg above the heel, 1 below it, 2 toes; the place is measured from the joint, y along it      7 / 8  open wing: (across, along, up), the fourth number where on the arm (0 .. 3), k2 which way it points when open, k3 folded
 stuff (k1): 0 feather, 1 horn, 2 eye, 3 the leg's skin, 4 a feather of the open wing, 6 a loose soft feather whose end is parted into hairs, 7 the same in front of the wing, gone in the breeding dress, when the black reaches that far (5 is the game's: a stone)"""
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shape as G
from shape import *
from paint import LAY, TILE, KINDS, outline, EYE
G.WING = WING = np.vstack([G.WING, [[1420, 143, 3.6, 1420, 150, 3.7]]])   # the wing's end goes on in a straight line, so that a long feather has something to lie on
Af = 9 / 10.                                                        # where the real end is on that longer wing
wing_ = lambda a, b: G.wing(np.asarray(a, float) * 1., b)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
ARM = (.034, .046, .036); SHO = (.0185, float(yy(208)), float(zz(452))); TAIL = (0., float(yy(258)), float(zz(1015))); GAPE = (0., float(yy(G.beak(150, 216)[1])), float(zz(G.beak(150, 216)[0]))); TIP = (0., float(yy(G.beak(30, 255)[1])), float(zz(G.beak(30, 255)[0])))

class Sink:
    def __init__(s): s.P, s.N, s.K, s.U, s.I, s.n = [], [], [], [], [], 0
    def grid(s, P, N, W, K, UV, flip=False, close=False):
        """P: rows x cols x 3"""
        r, c = P.shape[:2]; f = lambda a, d: np.broadcast_to(np.asarray(a, float), (r, c, d) if d > 1 else (r, c)).reshape(-1, d); b = s.n; s.P.append(np.c_[f(P, 3), f(W, 1)]); s.N.append(f(N, 4)); s.K.append(f(K, 4)); s.U.append(f(UV, 2)); i, j = np.meshgrid(np.arange(r - 1), np.arange(c - 1), indexing='ij'); a = b + i * c + j; q = np.stack([a, a + 1, a + c, a + 1, a + c + 1, a + c], -1).reshape(-1, 3); s.I.append(q[:, ::-1] if flip else q); s.n += r * c
    def tri(s, a): s.I.append(np.asarray(a).reshape(-1, 3))
    def out(s): return tuple(np.concatenate(v) for v in (s.P, s.N, s.K, s.U, s.I))
def uv(nme, u, v, inset=3):
    x, y, w, h = LAY[nme]; return np.stack(np.broadcast_arrays((x + inset + np.asarray(u) * (w - 2 * inset)) / 2048, (y + inset + np.asarray(v) * (h - 2 * inset)) / 2048), -1)
def uvt(k, u, v): x, y, w, h = LAY['tiles']; return np.stack(np.broadcast_arrays((x + (k % 4 + .02 + .96 * np.asarray(u)) * TILE[0]) / 2048, (y + (k // 4 + .012 + .976 * np.asarray(v)) * TILE[1]) / 2048), -1)
def nrm(P, flip=1):
    du = np.gradient(P, axis=0); dv = np.gradient(P, axis=1); n = np.cross(du, dv); return flip * n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-12)
ao4 = lambda n, a: np.concatenate([n, np.broadcast_to(np.asarray(a, float), n.shape[:-1])[..., None]], -1)

def follow(st, th):
    """how much a spot of the trunk goes with the head: from nothing behind the shoulders to all of it at the cheek, the nape a little sooner than the breast. Every feather that lies there goes along"""
    w = smooth(7.6, 16.6, st); return np.clip(w + .10 * np.sin(np.pi * w) * np.cos(th), 0, 1)
_g = np.meshgrid(np.linspace(4., 24, 121), np.linspace(-np.pi, np.pi, 73), indexing='ij'); _q = body(np.interp(_g[0], G._t, G._len), _g[1]).reshape(-1, 3); _w = follow(*_g).ravel()
def follows(P):
    """the same for feathers that lie on it: what the nearest spot of the trunk does"""
    o = np.zeros(len(P)); k = np.where(P[:, 2] < zz(560))[0]
    for i in range(0, len(k), 400): j = k[i:i + 400]; o[j] = _w[np.argmin(((P[j, None] - _q[None]) ** 2).sum(-1), 1)]
    return o
def lay(S, side, s, th, an, L, Wd, lift, rise, uvf, seed, na=5, nc=3, tip=.16, bow=.06, ao=(.62, 1.), stuff=0):
    """a feather that lies on the trunk itself: its root at s, th; an: 0 toward the tail, greater: downward; it stands `lift` over the skin at its root and rises toward its tip"""
    al = np.linspace(0, 1, na); c = np.linspace(-1, 1, nc); AL, AC = np.meshgrid(al, c, indexing='ij'); wv = np.maximum(np.interp(al, [0, .2, .5, .8, 1], [.6, .85, 1, .95, .62]) if stuff > 5 else outline(al), tip); s_, t_ = np.full(na, float(s)), np.full(na, float(th)); A = np.zeros((na, nc)); B = np.zeros((na, nc))
    for k in range(na):
        if k: du, dv, _, _, _ = metric(body, np.array([np.clip(s_[k - 1], .003, .997)]), np.array([t_[k - 1]])); d = (al[k] - al[k - 1]) * L; s_[k] = s_[k - 1] - np.cos(an) * d / du[0]; t_[k] = t_[k - 1] + np.sin(an) * d / dv[0]
        du, dv, _, _, _ = metric(body, np.array([np.clip(s_[k], .003, .997)]), np.array([t_[k]])); o = c * wv[k] * Wd / 2; A[k] = s_[k] + np.sin(an) * o / du[0]; B[k] = t_[k] + np.cos(an) * o / dv[0]
    A = np.clip(A, .003, .997); P = body(A, B); _, _, n, _, _ = metric(body, A, B); n = n * np.sign(np.sum(n * (P - np.array([0, .072, 0]) * [1, 1, 0] - [0, 0, 1] * P), -1, keepdims=True) + 1e-12)
    P = P + n * (lift + rise * AL ** 1.4 - bow * Wd * AC ** 2 - .0008 * (1 - smooth(0, .3, AL)))[..., None]; nn = nrm(P); nn = nn * np.sign(np.sum(nn * n, -1, keepdims=True) + 1e-12); nn = nn * .6 + n * .4; nn /= np.linalg.norm(nn, axis=-1, keepdims=True); u = .5 + .5 * np.clip(AC * wv[:, None], -1, 1)
    if side < 0: P = P * [-1, 1, 1]; nn = nn * [-1, 1, 1]; u = 1 - u
    S.grid(P, ao4(nn, ao[0] + (ao[1] - ao[0]) * smooth(0, .6, AL)), -1, [0, stuff, 0, seed], uvf(u, .03 + .94 * AL), flip=side < 0)
def spot(px, py, T=None):
    """s, th of the trunk's right side that is seen from the side at px, py"""
    global _sp
    if '_sp' not in globals(): a, b = np.meshgrid(np.linspace(.004, .996, 400), np.linspace(0, np.pi, 181), indexing='ij'); P = body(a, b); _sp = (a.ravel(), b.ravel(), P[..., 2].ravel() / K + 620, 750 - P[..., 1].ravel() / K)
    i = np.argmin((_sp[2] - px) ** 2 + (_sp[3] - py) ** 2); return _sp[0][i], _sp[1][i]
def mantle(S, side):
    """from the neck's small feathers to the long ones of the shoulder: rows that grow, lie on the neck itself and reach over the first of the shoulder's. With them there is no edge where the one ends and the other begins"""
    R = np.random.RandomState(21 if side > 0 else 22); rows = [(12.6, 3.6, .0002), (12.0, 4.4, .0004), (11.35, 5.4, .0006), (10.7, 6.6, .0009), (10.1, 7.8, .0013), (9.6, 9.0, .0017), (9.2, 9.8, .0021)]
    for r, (st, L, li) in reversed(list(enumerate(rows))):
        n = [13, 12, 11, 10, 9, 8, 7][r]
        for i in range(n):
            th = .04 + [1.12, 1.12, 1.08, 1.02, .95, .88, .84][r] * (i + .5 * (r % 2) + (R.rand() - .5) * .35) / n; l = L * .001 * (.88 + .28 * R.rand()); k = 14 if r < 2 or R.rand() < .3 - .05 * r else [0, 1, 1, 2][R.randint(4)] if r > 4 and th > .35 else 1
            lay(S, side, np.interp(st + (R.rand() - .5) * .3, G._t, G._len), th, .10 + .30 * np.sin(th) + (R.rand() - .5) * .35, l, l * (.66 + .1 * R.rand()), li * (1 - .55 * max(0, th - .55)), .0004, lambda u, v, k=k: uvt(k, u, v), int(R.rand() * 180) + 40, na=5 if r > 2 else 4)
def loose(S, side):
    """the long soft white feathers of the side: they hang over the front of the wing and, from below, over its lower edge, each a few fine points"""
    R = np.random.RandomState(31 if side > 0 else 32); w = lambda u, v: uvt(13, .5 + (u - .5) * .8, v)
    def tuft(px, py, an, L, lift, rise, k=2, Wd=.0050, stuff=6):
        s, th = spot(px, py)
        for j in range(k): f = j - (k - 1) / 2; lay(S, side, s, th, np.radians(an + f * 20 + (R.rand() - .5) * 14), L * (.9 + .25 * R.rand()) * .001, Wd * (.8 + .5 * R.rand()), lift + .0002 * j, rise, w, int(R.rand() * 200) + 28, na=5, tip=.02, ao=(.58, 1.), stuff=stuff)
    for r in range(4):      # before the wing: rows from under the breast's dark edge, back and down over the bend
        for i in range(9): f = (i + .5 * (r % 2)) / 8.5; tuft(394 + r * 15 + 34 * f + (R.rand() - .5) * 10, 238 + 104 * f + (R.rand() - .5) * 8, 18 + 24 * f, 9.5 + 3.5 * f, .0007 + .0002 * r, .0010 + .0010 * (r > 1), stuff=7 if r < 3 else 6)
    for i in range(24):     # under it: from the flank backward and up over the lower edge, many in front and ever fewer behind
        f = (i / 23) ** 1.5; x = 440 + 360 * f; low = np.interp(x, G.WING[:, 3], G.WING[:, 4]); tuft(x + (R.rand() - .5) * 12, low + 22 + 12 * R.rand(), -8 - 16 * R.rand(), 11 + 4 * R.rand(), .0009, .0018 + .0010 * R.rand())
def body_(S, rows, cols):
    st = np.interp(np.linspace(0, 1, rows), np.linspace(0, 1, 9), [0, 2.4, 5, 8, 10.6, 14, 17.4, 21, 24]); s = np.array([s_of(v) for v in st]); s[0] = 0; s[-1] = 1; th = np.linspace(0, 2 * np.pi, cols + 1); A, B = np.meshgrid(s, th, indexing='ij'); P = body(A, B); _, _, n, _, _ = metric(body, np.clip(A, .003, .997), B, 2e-3); n = -n if (n[rows // 2, cols // 4, 0] < 0) else n
    w = follow(st[:, None], B); under = .46 + .54 * smooth(-1, .45, n[..., 1]); S.grid(P, ao4(n, under), w, [0, 0, 0, 60], uv('body', A, B / 2 / np.pi)); return s
def shell(S, rows, cols, side, drop):
    a = np.linspace(0, 1, rows) ** 1.0 * Af; b = np.linspace(0, 1, cols); A, B = np.meshgrid(a, b, indexing='ij'); P = wing_(A, B); _, _, n, _, _ = metric(wing_, np.clip(A, .004, .99), np.clip(B, .01, .99), 3e-3); n = n * np.sign(n[..., :1] + 1e-9)
    up = -drop + (.0010 if not drop else 0) * smooth(0, .15, B) - .0013 * (1 - smooth(0, .11, A)); P = P + n * np.asarray(up)[..., None]; P[:, -1] -= n[:, -1] * .0012; P[0] -= n[0] * .0010
    if side < 0: P = P * [-1, 1, 1]; n = n * [-1, 1, 1]
    S.grid(P, ao4(n, .8 + .2 * (1 - B)), -1, [0, 0, 0, 90], uv('wing' if side > 0 else 'wingL', A / Af, B), flip=side < 0)
def shoulder(S, rows, cols, side):
    """in flight the long shoulder feathers still lie along the back, left and right of its white stripe"""
    a = np.linspace(.02, .50, rows); b = np.linspace(.21, .58, cols); A, B = np.meshgrid(a, b, indexing='ij'); A = np.where(A > .4, A - .10 * np.abs(B - .30) / .2, A); P = wing_(A * Af, B); _, _, n, _, _ = metric(wing_, np.clip(A * Af, .004, .99), B, 3e-3); n = n * np.sign(n[..., :1] + 1e-9); P = P - n * .0012
    if side < 0: P = P * [-1, 1, 1]; n = n * [-1, 1, 1]
    S.grid(P, ao4(n, .95), -1, [0, 0, 0, 90], uv('wing' if side > 0 else 'wingL', A, B), flip=side < 0)
def pick_tile(kind, i):
    ks = [k for k, n in enumerate(KINDS) if n == (kind if kind != 'flank' else 'white')]; return ks[i % len(ks)]
def plumes(S, side, keep=None):
    """every feather of the folded wing and the shoulder as a curved leaf of its own"""
    F = feathers(); cnt = {}; R = np.random.RandomState(5 if side > 0 else 6)
    for kind, px, py, deg, L, Wd, hh, i in sorted(F if keep is None else filter(keep, F), key=lambda f: f[6]):
        if kind == 'flank': continue      # loose() has them
        q = 0 if kind in ('prim', 'tert', 'sec') else 1; L *= .001 * (1 + q * .26 * (R.rand() - .4)); Wd *= .001 * (1 + q * .22 * (R.rand() - .4)); a, b = wing_at_(px, py); big = kind in ('prim', 'tert', 'sec'); na, nc = (8, 5) if big else (6, 5); al = np.linspace(0, 1, na) ** .9; al[-1] = .985; al[-2] = max(al[-2], .90) if na > 6 else al[-2]
        c = np.linspace(-1, 1, nc); AL, AC = np.meshgrid(al, c, indexing='ij'); wv = np.maximum(outline(AL), .16) ; wv[-1] = np.sqrt(1 - .985 ** 2) + .12; an = np.radians(deg + (R.rand() - .5) * (4 if big else 13)); aa = np.full(na, a); bb = np.full(na, b); A = np.zeros((na, nc)); B = np.zeros((na, nc))
        for k in range(na):
            if k:
                du, dv, _, _, _ = metric(wing_, np.array([aa[k - 1]]), np.array([np.clip(bb[k - 1], .02, .99)])); d = (al[k] - al[k - 1]) * L; aa[k] = aa[k - 1] + np.cos(an) * d / du[0]; bb[k] = bb[k - 1] + np.sin(an) * d / dv[0]
            du, dv, _, _, _ = metric(wing_, np.array([min(aa[k], .985)]), np.array([np.clip(bb[k], .02, .99)])); o = c * wv[k] * Wd / 2; A[k] = aa[k] + np.sin(an) * o / du[0] * -1; B[k] = bb[k] + np.cos(an) * o / dv[0]
        B = np.minimum(B, 1.22); Bc = np.clip(B, -.02, 1.0); P = wing_(np.minimum(A, .995), Bc); _, _, n, _, _ = metric(wing_, np.clip(A, .004, .985), np.clip(Bc, .02, .98), 3e-3); n = n * np.sign(n[..., :1] + 1e-9)
        ex = (B - Bc)[..., None]; dn = np.array([0, -1., 0]); P = P + dn * np.maximum(ex, 0) * .036 + n * -.012 * np.maximum(ex, 0)
        lift = hh * .00036 - .0002 + (.0009 if kind in ('scap', 'med', 'less', 'great', 'flank') else .0006) * AL ** 1.5 - (AC ** 2) * Wd * (.050 if big else .075) - .0009 * (1 - smooth(0, .3, AL)); lift = lift - .0016 * (1 - smooth(.0, .115, A)); P = P + n * lift[..., None]; nn = nrm(P, 1); nn = nn * np.sign(np.sum(nn * n, -1, keepdims=True) + 1e-12); k = pick_tile(kind, i)
        ao = .60 + .40 * smooth(.0, .55, AL); lx = AC * (wv / 1.05); u = .5 + .5 * np.clip(AC * wv / 1.05, -1, 1); v = np.clip((AL * 1.0 + .02) / 1.04, .02, .985)
        if side < 0: P = P * [-1, 1, 1]; nn = nn * [-1, 1, 1]; u = 1 - u
        S.grid(P, ao4(nn, ao), -1, [0, 0, 0, int(R.rand() * 200) + 28], uvt(k, u, v), flip=side < 0)
def wing_at_(px, py):
    if px < 2: return px * Af, py
    A, B = np.meshgrid(np.linspace(0, .97, 194), np.linspace(0, 1, 91), indexing='ij'); P = wing_(A, B); X = P[..., 2] / K + 620; Q = 750 - P[..., 1] / K; i = np.argmin((X - px) ** 2 + (Q - py) ** 2); return A.flat[i], B.flat[i]
def bill(S, rows, cols):
    f = np.linspace(0, 1, rows) ** .85; ridge = np.c_[np.interp(f, [0, .5, .85, 1], [152, 90, 47, 30]), np.interp(f, [0, .5, .85, 1], [187.5, 223, 246, 254])]; cut = np.c_[np.interp(f, [0, .5, .85, 1], [151, 90, 48, 30.5]), np.interp(f, [0, .5, .85, 1], [217, 236, 250.6, 255.8])]; low = np.c_[np.interp(f, [0, .4, .7, .92, 1], [153, 104, 66, 40, 33]), np.interp(f, [0, .4, .7, .92, 1], [241.5, 249.5, 254, 256.6, 257])]; wd = np.interp(f, [0, .15, .5, .85, 1], [4.2, 3.35, 1.95, 1.15, .62]) * .001; ridge, cut, low = (np.stack(G.beak(q[:, 0], q[:, 1]), -1) for q in (ridge, cut, low))
    t = np.linspace(-1, 1, cols); base = np.array([s_of(23.6)])
    for up in (1, 0):
        A = ridge if up else low; q = np.abs(t); h = np.cos(q * np.pi / 2) ** .80; X = np.sin(t * np.pi / 2) * wd[:, None] * (1 if up else .94); px = cut[:, :1] + (A - cut)[:, :1] * h; py = cut[:, 1:] + (A - cut)[:, 1:] * h; P = np.stack([X, yy(py), zz(px)], -1); n = nrm(P); c = (P - np.stack([0 * X, yy(cut[:, 1:]) + 0 * X, zz(cut[:, :1]) + 0 * X], -1)); n = n * np.sign(np.mean(np.sum(n * c, -1)) + 1e-12); v = .02 + .46 * q if up else .98 - .46 * q
        if up: S.grid(P, ao4(n, 1), 1, [0, 1, 0, 0], uv('bill', f[:, None] + 0 * q, v))
        else: S.grid(P - np.array(GAPE), ao4(n, .8), 1, [4, 1, 0, 0], uv('bill', f[:, None] + 0 * q, v), flip=True)
        if rows > 5:   # what is seen when it opens: the flat inside of each half
            E = np.stack([np.stack([-wd, yy(cut[:, 1]), zz(cut[:, 0])], -1), np.stack([wd, yy(cut[:, 1]), zz(cut[:, 0])], -1)], 1); E = E if up else E - np.array(GAPE); S.grid(E, np.broadcast_to([0, -1. if up else 1., 0, .5], E.shape[:2] + (4,)), 1, [0 if up else 4, 1, 0, 1], uv('bill', f[:, None] + np.zeros((1, 2)), .8))
def eyes(S, rings, segs):
    s_, t_ = np.meshgrid(np.linspace(.8, .99, 200), np.linspace(.3, 1.9, 240), indexing='ij'); Q = body(s_, t_); gx, gy, _ = G.flat(s_, t_); i = np.argmin((gx - EYE[0]) ** 2 + (gy - EYE[1]) ** 2); c = Q.reshape(-1, 3)[i]; _, _, n, _, _ = metric(body, np.array([s_.flat[i]]), np.array([t_.flat[i]])); n = n[0] * np.sign(n[0][0]); n = n * [1, .55, .75]; n /= np.linalg.norm(n); a = np.cross([0, 1., 0], n); a /= np.linalg.norm(a); b = np.cross(n, a); R = 2.6e-3
    for side in (1, -1):
        r = np.linspace(0, 1, rings + 1)[:, None]; g = np.linspace(0, 2 * np.pi, segs + 1)[None]; h = .0009 * np.sqrt(np.clip(1 - (r * .97) ** 2, 0, 1)) ** 1.1 - .00030; P = c + R * r[..., None] * (np.cos(g)[..., None] * a + np.sin(g)[..., None] * b) + (h + 0 * g)[..., None] * n; N = n + 1.05 * r[..., None] * (np.cos(g)[..., None] * a + np.sin(g)[..., None] * b); N = N / np.linalg.norm(N, axis=-1, keepdims=True); m = np.array([side, 1, 1.]); S.grid(P * m, ao4(N * m, 1), 1, [0, 2, 0, 0], np.stack([.5 + .5 * r * np.cos(g), .5 + .5 * r * np.sin(g)], -1), flip=side < 0)
def tail(S, na, nc):
    """twelve feathers, or one leaf for each side"""
    for j in range(12):
        k = min(j, 11 - j); i = 5 - k; L = .0500 - .0006 * i; Wd = .0118; al = np.linspace(.0, .985, na); c = np.linspace(-1, 1, nc); AL, AC = np.meshgrid(al, c, indexing='ij'); wv = np.maximum(outline(AL), .3); wv[-1] = .42; y = .00022 * (5 - i) + .0006 * AL ** 2 - AC ** 2 * .0006 * (AL + .2) + (AC * (1 if j < 6 else -1)) * .00045; P = np.stack([AC * wv * Wd / 2, y, AL * L], -1); n = nrm(P); n = n * np.sign(n[..., 1:2]); u = .5 + .5 * np.clip(AC * wv, -1, 1); u = u if j >= 6 else 1 - u; S.grid(P, ao4(n, .75 + .25 * AL), 0, [2, 4, j * 20, 40 + j * 12], uv('rect', (i + .03 + .94 * u) / 6, AL * .99, 1))
def leg(S, side, seg, rows, toes=1):
    part = 6 if side > 0 else 9; g = np.linspace(0, 2 * np.pi, seg + 1); ox, oz = np.sin(g), -np.cos(g)    # begins in front
    def tube(ys, rx, rz, cz, sg, stuff, uvf, w=0, ao=1., rag=0., tone=0.):
        ys, rx, rz, cz = map(np.asarray, (ys, rx, rz, cz)); P = np.stack([ox * rx[:, None], ys[:, None] + 0 * ox, oz * rz[:, None] + cz[:, None]], -1); n = np.stack([ox + 0 * ys[:, None], 0 * ox + 0 * ys[:, None], oz + 0 * ys[:, None]], -1); P[-1, :, 1] += rag * np.where(np.arange(len(g)) % 2, 1, -.4) * (np.arange(len(g)) < len(g) - 1); P[-1, -1] = P[-1, 0]; KK = np.zeros(P.shape[:2] + (4,)); KK[:] = [part, stuff, sg, 0]; KK[..., 3] = np.asarray(tone)[..., None] if np.ndim(tone) else tone; S.grid(P, ao4(n, np.asarray(ao)[..., None] if np.ndim(ao) else ao), w, KK, uvf(ys))
    # what shows above the heel: soft white feathers that hang down the leg from the belly, tuft by tuft, then a finger's breadth of bare leg
    U1 = L1 / .034; R = np.random.RandomState(side + 5)
    if toes:
        tube([-.004, .003, .009, .0145, .0185], [.0086, .0080, .0056, .0034, .0019], [.0130, .0112, .0076, .0046, .0025], [-.001, 0, 0, 0, 0], 0, 0, lambda y: uvt(13, .1 + .8 * np.abs(g / np.pi - 1), np.clip(y[:, None] / .045 + .25, .1, .95)), ao=[.4, .42, .42, .42, .4], tone=[110, 105, 95, 80, 60])
        for q in range(18 if seg > 5 else 7):
            a = q * 2.4 + R.rand() * .5; y0 = .0070 + .0070 * R.rand(); L = .0075 + .0040 * R.rand(); al = np.linspace(0, 1, 4)[:, None]; ac = np.array([-1., 0, 1])[None]; wd = (.0038 + .0014 * R.rand()) * np.interp(al, [0, .4, .8, 1], [.8, 1, .85, .5]) / 2; r_ = np.interp(y0 + al * L, [.003, .009, .0145, .0195, .026], [.0084, .0062, .0038, .0026, .0026]) + .0004 + .0010 * al ** 2; ca, sa = np.sin(a), -np.cos(a)
            P = np.stack([ca * r_ + -sa * ac * wd, y0 + al * L + 0 * ac, 1.35 * sa * r_ + ca * ac * wd], -1); n = np.broadcast_to([ca, .15, sa], P.shape); S.grid(P, ao4(n, .36 + .24 * al + 0 * ac), 0, [part, 6 if seg > 5 else 0, 0, int(30 + 190 * R.rand())], uvt(13, .5 + .4 * ac, .1 + .85 * al))
    lv = lambda v0, v1: (lambda y: uv('leg', g / 2 / np.pi, v0 + (v1 - v0) * (y[:, None] - y[0]) / (y[-1] - y[0])))
    if toes: tube(np.array([.011, .022, .028, .0322, .0355]) * U1, [.0017, .0018, .0021, .0027, .0022], [.0021, .0022, .0026, .0034, .0027], [0, 0, 0, .0001, .0002], 0, 3, lv(.0, .16))
    else: tube(np.array([.004, .014, .020, .0355]) * U1, [.0074, .0050, .0024, .0024], [.0100, .0066, .0030, .0030], [0, 0, 0, 0], 0, 0, lambda y: uvt(13, .1 + .8 * np.abs(g / np.pi - 1), np.clip(y[:, None] / .045 + .25, .1, .95)), tone=[100, 60, 10, 5]); tube(np.array([.013, .0355]) * U1, [.0026, .0026], [.0032, .0032], [0, 0], 0, 3, lv(.0, .16))   # far off: one for each
    y = np.linspace(0, 1, rows); tube(y * L2, np.interp(y, [0, .06, .16, .5, .88, 1], [.0023, .0027, .00195, .00168, .00190, .00260]), np.interp(y, [0, .06, .16, .5, .88, 1], [.0029, .0035, .00265, .00225, .00235, .00260]), np.interp(y, [0, .1, 1], [.0003, .0003, 0]), 1, 3, lv(.02, .70))
    # toes lie along -z; three forward, the short one behind stands a little higher
    for k, (an, L, r0, y0) in enumerate([(0, .0245, .00190, .0018), (-34, .0205, .00172, .0017), (36, .0212, .00172, .0017), (170, .0086, .00130, .0046)]):
        an = np.radians(an * side if k < 3 else an * side); n = 9 if toes and k < 3 else 6 if toes else 3; f = np.linspace(0, 1, n); m = max(4, seg - 2) if toes else 3; h = np.linspace(0, 2 * np.pi, m + 1); pad = 1 + .16 * np.cos(f * 2 * np.pi * (3 if k == 0 else 2.5)); claw = smooth(.78, .84, f); r = r0 * np.interp(f, [0, .1, .76, .84, 1], [1.22, 1.05, .80, .46, .05]) * (pad if toes else 1); y = np.interp(f, [0, .2, .76, .87, 1], [y0 + .0010, r0 * .95, r0 * .78, r0 * 1.15, r0 * .12]) if k < 3 else np.interp(f, [0, .6, .8, 1], [y0 + .0008, .0030, .0020, .0002])
        z = f * L; d = np.array([-np.sin(an) * -1, 0, -np.cos(an)]); q = np.array([np.cos(an), 0, np.sin(an) * 1.]); q = np.array([-d[2], 0, d[0]]); P = z[:, None, None] * d + (np.cos(h) * r[:, None] * 1.06)[..., None] * q + ((np.sin(h) * r[:, None]) + y[:, None])[..., None] * np.array([0, 1., 0]); N = np.cos(h)[None, :, None] * q + np.sin(h)[None, :, None] * np.array([0, 1., 0]) + 0 * P; U = uv('leg', .5 + (h / 2 / np.pi - .25), .72 + .26 * f[:, None]) if 0 else uv('leg', np.abs(((h / 2 / np.pi - .25) + .5) % 1 - .5) * .9, .70 + .28 * f[:, None]); KK = np.zeros(P.shape[:2] + (4,)); KK[:] = [part, 3, 2, 0]; KK[..., 3] = claw[:, None] * 255; S.grid(P, ao4(N, .72 + .28 * np.clip(np.sin(h), 0, 1)[None] + 0 * f[:, None]), z[:, None] / .03, KK, U)
# ---------------------------------------------------------------- the open wing: leaves that hang on the arm. t: where on it (0 shoulder, 1 elbow, 2 wrist, 3 the hand's end); an: the way they point when it is open, from straight back (0) to outward (90)
def leaf(S, part, t, an, d0, L, Wd, y0, tilt, uvf, na, nc, seed, cam=.05, tx=0.):
    al = np.linspace(0, .985, na); c = np.linspace(-1, 1, nc); AL, AC = np.meshgrid(al, c, indexing='ij'); wv = np.maximum(outline(AL), .45); wv[-1] = .36; D = d0 + AL * L; Y = y0 + AC * tilt - cam * L * (AL ** 2) * .5 - AC ** 2 * Wd * .05; P = np.stack([AC * wv * Wd / 2, D, Y], -1); n = np.stack([-0 * AC - tilt / (Wd / 2) + AC * .18, cam * AL, 0 * AC + 1], -1); n = n / np.linalg.norm(n, axis=-1, keepdims=True); S.grid(P, ao4(n, .62 + .38 * smooth(0, .5, AL)), (t + tx * AC) / 3, [part, 4, an / 90 * 200 + 27, seed], uvf(.5 + .5 * np.clip(AC * wv, -1, 1), AL))
def open_wing(S, part, lod):
    R = np.random.RandomState(3); fine = lod == 0; na, nc = (7, 3) if fine else (3, 3) if lod == 1 else (2, 2)
    if lod < 2:
        for i in range(22):
            hand = i < 10; f = i / 9 if hand else (i - 10) / 11; t = 3.0 - .95 * f if hand else 1.96 - 1.10 * f; an = np.interp(i, [0, 1, 3, 6, 9, 12, 16, 21], [84, 79, 67, 49, 33, 22, 12, 3]); L = np.interp(i, [0, 1, 2, 4, 6, 9, 12, 21], [.110, .110, .106, .094, .083, .070, .063, .060]); w = np.interp(i, [0, 1, 4, 9, 21], [.0098, .0108, .0125, .0140, .0150])
            leaf(S, part, t, an, -.004, L + .004, w, -.0010 + .00004 * i, .0011, lambda u, v, i=i: uv('remex', (i + .04 + .92 * u) / 22, v * .985, 0), na, nc, 40 + i * 7, cam=.10)
        for i in range(3): leaf(S, part, .78 - i * .26, 4 - i * 4, -.003, .050 - i * .004, .0165, .0012 + .0004 * i, .0008, lambda u, v: uvt(10, u, v), na, nc, 60 + i * 30, cam=.10)
        n = 12 if fine else 6
        for i in range(n if fine else 5): f = i / ((n if fine else 5) - 1); leaf(S, part, 2.94 - .9 * f, 80 - 46 * f, -.002, .030 - .003 * f, .0085 if fine else .016, .0004, .0009, lambda u, v: uvt(11, u, v), 4 if fine else 2, nc, 50 + i * 11, cam=.06)   # over the hand
        for i in range(n): f = i / (n - 1); leaf(S, part, 1.98 - 1.70 * f, 26 - 24 * f, .001, .0285, .0125 if fine else .021, .0011, .0009, lambda u, v: uvt(15, u, v), 5 if fine else 2, nc, 30 + i * 17, cam=.05)          # the row with the white ends: the bar
        for i in range(n): f = i / (n - 1); leaf(S, part, 2.05 - 1.78 * f, 24 - 24 * f, -.0015, .0205, .0118 if fine else .021, .0019, .0008, lambda u, v, i=i: uvt(6 + i % 2, u, v), 4 if fine else 2, nc, 44 + i * 15, cam=.05)
        for r in range(2 if fine else 1):
            for i in range(n): f = i / (n - 1); leaf(S, part, (2.12 if r == 0 else 2.2) - 1.86 * f, 22 - 22 * f, -.0045 - r * .0038, .0150 if fine else .019, .0118 if fine else .021, .0025 + r * .0004, .0007, lambda u, v, i=i: uvt(8 + i % 2, u, v), 4 if fine else 2, nc, 38 + i * 16, cam=.12)
        for i in range(3): leaf(S, part, 2.12 + i * .10, 62 + i * 6, -.0035, .024 - i * .003, .0085, .0024 + i * .0004, .0006, lambda u, v: uvt(11, u, v), 3, nc, 70 + i * 20)      # the thumb
        for i in range(4 if fine else 2): leaf(S, part, .02 + i * (.10 if fine else .2), -2, -.010, .046 - i * .003, .0115 if fine else .018, .0030, .0004, lambda u, v: uvt(13, u, v), 5 if fine else 2, nc, 80 + i * 20, cam=.06)       # white where it joins the back
        # the front edge, rounded: skin and small feathers over the arm
        ts = np.linspace(.06, 3.0, 15 if fine else 6); g = np.linspace(-1, 1, 5 if fine else 3); T, C_ = np.meshgrid(ts, g, indexing='ij'); th = np.interp(T, [0, 1, 2, 3], [.0042, .0032, .0028, .0010]); P = np.stack([0 * T, -.0055 * np.interp(T, [0, .4, 1, 1.7, 2, 3], [1, 2.4, 3.2, 2.0, 1.1, .5]) + .010 * np.abs(C_) ** 1.6, C_ * th + .0006], -1); n = np.stack([0 * T, -(1 - np.abs(C_)), C_ * 1.2], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); S.grid(P, ao4(n, 1), T / 3, [part, 4, 27 + 10, 90], uvt(8, .25 + .5 * (T * 2.6 % 1), .45 + .3 * np.abs(C_)))
    else:
        t = np.array([.05, 1, 2, 2.5, 3.0]); A = np.array([0, 5, 26, 58, 80.]); LL = np.array([.055, .058, .066, .083, .104]); d = np.array([-.012, .018, 1.]); T, D = np.meshgrid(t, d, indexing='ij'); dd = np.where(D > .9, LL[:, None], D); P = np.stack([0 * T, dd, 0 * T], -1); tu = np.clip(1 - (T - 1) / 2, 0, 1) * .99
        for k in (0, 1):
            K_ = np.zeros((5, 2, 4)); K_[:] = [part, 4, 0, 90]; K_[..., 2] = (A / 90 * 200 + 27)[:, None]; S.grid(P[:, k:k + 2], np.broadcast_to([0, 0, 1, 1.], (5, 2, 4)), T[:, k:k + 2] / 3, K_, uvt(8, [.5, .5], [.4, .6]) + 0 * T[:, :2, None] if k == 0 else uv('remex', tu[:, 1:], [[.36, .98]]))
def build():
    """for each model: first what only a standing bird shows, then what every bird has, then what only a flying one shows"""
    V, I, L, base = [], [], [], 0
    for lod in range(3):
        S = Sink(); cut = [0]; tot = lambda: sum(len(q) for q in S.I) * 3
        if lod == 0:
            for side in (1, -1): shell(S, 16, 9, side, .0008)
            for side in (1, -1): plumes(S, side); mantle(S, side); loose(S, side)
        elif lod == 1:
            for side in (1, -1): shell(S, 13, 6, side, 0)
        else:
            for side in (1, -1): shell(S, 5, 3, side, 0)
        cut.append(tot()); body_(S, *[(50, 30), (24, 14), (10, 7)][lod]); bill(S, *[(10, 9), (4, 5), (2, 3)][lod])
        if lod < 2: eyes(S, *[(5, 14), (1, 6)][lod])
        if lod < 2: tail(S, *[(6, 3), (2, 2)][lod])
        else: S.grid(np.array([[[-.007, .001, .01], [.007, .001, .01]], [[-.008, .001, .053], [.008, .001, .053]]]), np.broadcast_to([0, 1., 0, .9], (2, 2, 4)), 0, [2, 4, 110, 50], uv('rect', [[.05, .30], [.05, .30]], [[.3, .3], [.97, .97]]))
        for side in (1, -1): leg(S, side, *[(8, 9), (4, 3), (3, 2)][lod], toes=lod < 2)
        cut.append(tot())
        for side in (1, -1): shoulder(S, *[(9, 6), (5, 3), (2, 2)][lod], side)
        if lod == 0:
            for side in (1, -1): plumes(S, side, lambda f: f[0] == 'scap' and .195 < f[2])
        for part in (7, 8): open_wing(S, part, lod)
        cut.append(tot()); P, N, Kk, Uu, Ii = S.out(); k = np.where(P[:, 3] < -.5)[0]; P[k, 3] = follows(P[k, :3]); assert len(P) < 65536; q = np.zeros(len(P), dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('k', 'u1', 4), ('u', '<u2', 2)]); q['p'][:, :3] = np.clip(np.round(P[:, :3] * 1e5), -32767, 32767); q['p'][:, 3] = np.round(np.clip(P[:, 3], 0, 1) * 32767); q['n'] = np.round(np.clip(N, -1, 1) * 127); q['k'] = np.clip(np.round(Kk), 0, 255); q['u'] = np.round(np.clip(Uu, 0, 1) * 65535); V.append(q); I.append(Ii.astype('<u2').ravel()); L.append(dict(v=len(q), i=Ii.size, cut=cut))
    return V, I, L
if __name__ == '__main__':
    V, I, L = build(); print(L)
