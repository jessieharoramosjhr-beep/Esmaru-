"""One head for all the photos of somebody: marks and outlines are read off each photo in picture elements, every photo gets its own angle, place and size, and the head gets one smooth, even-sided shift that brings it
onto all of them at once.

Why: Jessie, 29 Dec 2026, of Halen Reed: "he should look exactly like in the photos, compare from every angle in the photos I provided". Laid over a photo as if that were an exact front or side view, a model is corrected
wrongly: his "half turned" photo is turned 26 degrees and not 45, his head is tilted in each of them, and in one he lifts his chin. How deep a head is cannot be read from its side view alone (`deep` below). The photos are measured, never used as pictures.

In the cast file:   PHOTOS = dict(<view>=dict(start=(yaw, pitch, roll), size=mm to a picture element, at=(x, y) of the point between the pupils, middle=(x, y) the outline is seen from, outline=[(x, y), ...]))
                    MARKS = dict(<name>=(where on the head, {view: (x, y)}, {view: (x, y)}, how sure in mm))        the first dict: his left side or the middle; the second: his right
                    JAW = ([(out, up), ...] on the head, view, [(x, y), ...])                                      an edge that is no outline
  where: ('m', up) the middle line, ('f', out, up) seen from the front, ('s', forward, up) seen from his left, ('eye', out, up[, forward]) goes with the eyeball, ('ear',) the outermost point; mm from the middle between his eyeballs
  python tools/people/photofit.py <head without the shift.npz> <slug>       solves, prints what is left over, writes cast/<slug>-fit.npz, which carry() applies as the last thing face() does
                    NECK = {view: [([(x, y), ...] a stretch of the neck's or the shoulder's outline, (x, y) which way is outside), ...]}
  python tools/people/photofit.py neck <finished body.npz> <slug>          the same for neck, nape and the slope of the shoulders, once the body stands; neck() in build() applies it. Solve the head first, then the neck
The shift is a sum of soft bumps (60, 22 and 10 mm wide) on some 230 points of the head, each as small as the photos allow."""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); AMP = [(6., 60.), (3.5, 22.), (1.8, 10.)]; M_ = np.array([-1., 1, 1]); D_ = 1900.          # millimetres from the camera
S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


def kern(A, B): d2 = ((A[:, None] - B[None]) ** 2).sum(-1); return sum(a * a * np.exp(-d2 / (2 * l * l)) for a, l in AMP)


def field(w, X):
    """the shift at places X, mm from the middle between the eyeballs as they lay before; nothing from the collar down"""
    C, a = w['C'], w['a']; o = np.zeros_like(X); k = np.flatnonzero(X[:, 1] > -178)
    for i in range(0, len(k), 4000): j = k[i:i + 4000]; p, q = kern(X[j], C), kern(X[j], C * M_); o[j] = np.c_[(p - q) @ a[:, 0], (p + q) @ a[:, 1:]]
    return o * S(-178, -128, X[:, 1])[:, None]


def load(slug): f = f'{HERE}/cast/{slug}-fit.npz'; return np.load(f) if os.path.exists(f) and not os.environ.get('NOFIT') else None


def whole(w, X, E):
    """field(), but a ball and all that lies close round it go as one piece, so the lids keep lying on it"""
    F, Fe = field(w, X), field(w, E)
    for e, f in zip(E, Fe): t = ((1 - S(16, 30, np.linalg.norm((X - e) * [1, 1.05, 1], axis=1))) * (X[:, 2] > e[2] - 14))[:, None]; F = F * (1 - t) + f * t
    return F, Fe


def deep(q, X):
    """before the photos: how far the ears, the corners of the jaw and the skull over them go back from the face, mm (the back of the head goes a third of it). A side photo alone can't tell a short head from one that is turned a little towards you:
    left free, the fit took Halen's profile for a head turned 76 degrees, and he came out 14 mm short from ear to nose ("it doesn't come out long enough from the side", Jessie, 29 Dec 2026)"""
    y, z = X[:, 1], X[:, 2]; o = np.zeros_like(X); o[:, 2] = -q * (S(8, -72, z) - .67 * S(-88, -178, z)) * S(-178, -128, y); return o


def undeep(q, X):
    Y = X.copy()
    for _ in range(14): Y = X - deep(q, Y)
    return Y


def broad(q, X):
    """after the photos: a head as broad as it looks to people. q: how much broader everything gets (share), the skull over the ears on top of that (mm to each side), ears and jaw corners further back (mm). X: mm from the middle
    between the pupils. No photo shows a skull under its hair, and a photo taken from close by makes every face narrow: Jessie, 29 Dec 2026, of Halen Reed: "I think the head is too, like, it's not wide enough\""""
    x, y, z = X.T; g = S(-180, -122, y); o = np.zeros_like(X)
    o[:, 0] = x * (q[0] * g + q[1] / 72. * np.exp(-((y - 42) / 46.) ** 2) * S(15, -65, z)); return o + deep(q[2], X)


def broad_(q, X, E):
    """broad(), but a ball and its lids go as one piece"""
    F, Fe = broad(q, X), broad(q, E)
    for e, f in zip(E, Fe): t = ((1 - S(17, 34, np.linalg.norm((X - e) * [1, 1.05, 1], axis=1))) * (X[:, 2] > e[2] - 14))[:, None]; F = F * (1 - t) + f * t
    return F, Fe


def carry(P, eyes, slug):
    """P (metres) and eyes changed in place"""
    w = load(slug)
    if w is None: return
    if 'deep' in w: P += deep(float(w['deep']), P * 1000 - [0, *eyes[:, 1:3].mean(0) * 1000]) / 1000          # 0 at the eyes and in front of them
    E = eyes[:, :3] * 1000; mid = np.array([0, *E.mean(0)[1:]]); F, Fe = whole(w, P * 1000 - mid, E - mid); P += F / 1000; eyes[:, :3] += Fe / 1000; print('onto the photos: moved by at most %.1f mm' % np.linalg.norm(F, axis=1).max())
    if 'broad' in w: E = eyes[:, :3] * 1000; mid = np.array([0, *E.mean(0)[1:]]); F, Fe = broad_(w['broad'], P * 1000 - mid, E - mid); P += F / 1000; eyes[:, :3] += Fe / 1000; print('and broader: moved by at most %.1f mm' % np.linalg.norm(F, axis=1).max())


def undo(at, eyes, slug):
    """where a place of the finished head (mm out, up and forward of the pupils: `at` of skin.py, `own` of groom.py) lay before the shift: beard, freckles and brows are given for that head"""
    w = load(slug)
    if w is None: return at
    E1 = np.array([[abs(eyes[0, 0]) * 1000, 0, 0.], [-abs(eyes[0, 0]) * 1000, 0, 0]]); E0 = E1.copy()
    if 'broad' in w:
        for _ in range(12): E0 = E1 - broad(w['broad'], E0)
        X = at.copy()
        for _ in range(8): X = at - broad_(w['broad'], X, E0)[0]
        at, E1 = X, E0.copy()
    for _ in range(12): E0 = E1 - field(w, E0) + field(w, E0)[:, :] * [0, 1, 1]          # the frame goes up and forward with the balls; only out and in is left
    f = field(w, E0)[0] * [0, 1, 1]; X = at.copy()
    for _ in range(8): X = at + f - whole(w, X, E0)[0]
    return undeep(float(w['deep']), X) if 'deep' in w else X


def solve(head, slug):
    from scipy.optimize import least_squares
    sys.path.insert(0, HERE); from cast import CAST; c = CAST[slug]; z = np.load(head, allow_pickle=True); nh = int(z['nh']); P = z['P'][:nh] * 1000; e = z['eyes'][:, :3] * 1000; mid = np.array([0, *e.mean(0)[1:]]); P = P - mid; I = z['I']; part = z['part'][:nh]; T = I[(I < nh).all(1)]; T = T[part[T[:, 0]] == 0]; eye = np.array([np.abs(e[:, 0]).mean(), 0, 0]); B = P[T]

    def ray(ax, a, b):
        i, j, k = (0, 1, 2) if ax == 'f' else (2, 1, 0); A = B[..., [i, j]]; near = (np.abs(A - [a, b]).min(1) < 14).all(1); A, Q = A[near], B[near]; v0, v1, v2 = A[:, 0], A[:, 1], A[:, 2]; den = (v1[:, 1] - v2[:, 1]) * (v0[:, 0] - v2[:, 0]) + (v2[:, 0] - v1[:, 0]) * (v0[:, 1] - v2[:, 1]); den = np.where(np.abs(den) < 1e-9, 1e-9, den)
        l0 = ((v1[:, 1] - v2[:, 1]) * (a - v2[:, 0]) + (v2[:, 0] - v1[:, 0]) * (b - v2[:, 1])) / den; l1 = ((v2[:, 1] - v0[:, 1]) * (a - v2[:, 0]) + (v0[:, 0] - v2[:, 0]) * (b - v2[:, 1])) / den; L = np.c_[l0, l1, 1 - l0 - l1]; ok = (L >= -.01).all(1); p = (Q * L[:, :, None]).sum(1)[ok]; return p[np.argmax(p[:, k])]

    def place(w):
        """the point, and how it stands off the eyeball if it goes with that"""
        k, *q = w
        if k == 'm': return np.array([0, q[0], max(ray('f', u, q[0])[2] for u in (0., .3, -.3))]), None
        if k == 'eye': return eye.copy(), np.array([q[0], q[1], q[2] if len(q) > 2 else ray('f', *q)[2]]) - eye
        if k == 'ear': return P[np.argmax(np.where(P[:, 1] < 15, P[:, 0], 0))], None
        return ray(k, *q), None
    names = list(c.MARKS); X0, off = zip(*[place(c.MARKS[n][0]) for n in names]); X0 = np.array(X0); off = np.array([np.zeros(3) if o is None else o for o in off]); jaw = np.array([ray('f', *q) for q in c.JAW[0]]); dp = getattr(c, 'DEEP', 0.); X0, P, jaw = (v + deep(dp, v) for v in (X0, P, jaw))
    # the points that carry the shift: the marks, and more spread over the head, closer on the face
    k = np.flatnonzero((part == 0) & (P[:, 1] > -150) & (P[:, 0] >= -.5)); Q = P[k]; close = np.where((Q[:, 2] > -10) & (Q[:, 1] < 30), 2.2, 1.); C = list(X0); D = np.min([np.linalg.norm(Q - q, axis=1) for q in C], 0)
    for _ in range(190): i = np.argmax(D * close); C.append(Q[i]); D = np.minimum(D, np.linalg.norm(Q - Q[i], axis=1))
    C = np.array(C); C[np.abs(C[:, 0]) < 1, 0] = 0; n = len(C); basis = lambda A: (lambda p, q: (p - q, p + q))(kern(A, C), kern(A, C * M_)); kx, ky = basis(C); Lx, Ly = (np.linalg.cholesky(v + np.eye(n) * .036) for v in (kx, ky)); rows = lambda A: tuple(np.linalg.solve(L, b.T).T for L, b in zip((Lx, Ly), basis(A))); moved = lambda R, g: np.c_[R[0] @ g[:, 0], R[1] @ g[:, 1:]]

    def rot(yaw, pit, rol):
        cy, sy, cp, sp, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(pit), np.sin(pit), np.cos(rol), np.sin(rol); return np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    def cam(q, X): Y = X @ rot(*q[:3]).T; k = D_ / (D_ - Y[:, 2]) / q[5]; return np.c_[q[3] + Y[:, 0] * k, q[4] - Y[:, 1] * k]
    F = c.PHOTOS; pose = {v: np.array([*np.radians(f['start']), *f['at'], f['size']]) for v, f in F.items()}; first = {v: p.copy() for v, p in pose.items()}; g = np.zeros((n, 3)); Rl = rows(X0); O = [(v, i, sd, np.array(a, float), c.MARKS[m][3] * F[v].get('loose', 1)) for i, m in enumerate(names) for sd, q in ((1, c.MARKS[m][1]), (-1, c.MARKS[m][2])) for v, a in q.items()]
    skin = (part == 0) & (P[:, 1] > -135); face = np.flatnonzero(skin & (P[:, 1] > np.interp(P[:, 2], [-75, -60, 25, 60], [-62, -90, -121, -121])) & (np.abs(P[:, 0]) < 71) & (P[:, 2] > -78)); line = np.flatnonzero(skin & (np.abs(P[:, 0]) < 9) & (P[:, 2] > -35)); base = dict(face=P[face], line=P[line], jaw=jaw); R = {k: rows(v) for k, v in base.items()}

    def outline(v, X):
        """for each stretch of the drawn line the head's own outermost point, seen from the middle of the face"""
        L = np.array(F[v]['outline'], float); uv = cam(pose[v], X) - F[v]['middle']; a = np.arctan2(uv[:, 1], uv[:, 0]); r = np.hypot(*uv.T); l = L - F[v]['middle']
        for k, t in enumerate(np.arctan2(l[:, 1], l[:, 0])):
            m = np.flatnonzero(np.abs((a - t + np.pi) % (2 * np.pi) - np.pi) < .028)
            if len(m): t = L[min(k + 1, len(L) - 1)] - L[max(k - 1, 0)]; yield m[np.argmax(r[m])], L[k], np.array([-t[1], t[0]]) / np.linalg.norm(t)
    for it in range(14):
        XL = X0 + off + moved(Rl, g); X = {k: v + moved(R[k], g) for k, v in base.items()}; con = [(v, w, i, a, nn, .9 * F[v].get('loose', 1)) for v in F for w in ('line' if abs(first[v][0]) > 1.2 else 'face',) for i, a, nn in outline(v, X[w])]
        v = c.JAW[1]; L = np.array(c.JAW[2], float); d = L[1:] - L[:-1]
        for i, p in enumerate(cam(pose[v], X['jaw'])): t = (((p - L[:-1]) * d).sum(1) / (d * d).sum(1)).clip(0, 1); q = L[:-1] + t[:, None] * d; j = np.argmin(((p - q) ** 2).sum(1)); con.append((v, 'jaw', i, q[j], np.array([-d[j, 1], d[j, 0]]) / np.linalg.norm(d[j]), 1.6))
        for v in F:          # the photo's angle, for the head as it is
            l = [(XL[i] * [sd, 1, 1], a, w) for vv, i, sd, a, w in O if vv == v]; o = [(X[k][i], a, nn, w) for vv, k, i, a, nn, w in con if vv == v]; Xl, al, wl = (np.array(q) for q in zip(*l)); Xc, ac, nc, wc = (np.array(q) for q in zip(*o)); K, p0, free = F[v]['size'], first[v], F[v].get('free', .12)
            res = lambda q: np.r_[((cam(q, Xl) - al) * K / wl[:, None]).ravel(), ((cam(q, Xc) - ac) * nc).sum(1) * K / wc, (q[0] - p0[0]) / free, (q[1] - p0[1]) / F[v].get('nod', .12), (q[2] - p0[2]) / F[v].get('lean', .06), (q[5] / K - 1) / .03]; pose[v] = least_squares(res, pose[v], loss='soft_l1', f_scale=2.5, x_scale=[.05, .05, .05, 3, 3, .01]).x
        A, b = [], []          # the head, for the angles as they are
        def add(v, x, r, sd, a, w, nn=None):
            q = pose[v]; Rm = rot(*q[:3]); Y = Rm @ (x * [sd, 1, 1]); k = D_ / (D_ - Y[2]); J = np.array([[k, 0, Y[0] * k / (D_ - Y[2])], [0, -k, -Y[1] * k / (D_ - Y[2])]]) @ Rm * [sd, 1, 1]; e = (a - cam(q, (x * [sd, 1, 1])[None])[0]) * q[5]
            if nn is not None: J, e = nn[None] @ J, np.array([nn @ e])
            h = (1 + (np.linalg.norm(e) / w / 2.5) ** 2) ** -.25 / w; [(A.append(np.r_[J[j, 0] * r[0], J[j, 1] * r[1], J[j, 2] * r[1]] * h), b.append(e[j] * h)) for j in range(len(e))]
        for v, i, sd, a, w in O: add(v, XL[i], (Rl[0][i], Rl[1][i]), sd, a, w)
        for v, k, i, a, nn, w in con: add(v, X[k][i], (R[k][0][i], R[k][1][i]), 1, a, w, nn)
        A = np.array(A); g += .8 * (np.linalg.solve(A.T @ A + np.eye(3 * n), A.T @ (np.array(b) + A @ g.T.ravel())).reshape(3, n).T - g)
    XL = X0 + off + moved(Rl, g); X = {k: v + moved(R[k], g) for k, v in base.items()}; print('photo: yaw, pitch, roll in degrees, place, size', *('\n  %-6s %6.1f %6.1f %6.1f   %7.1f %6.1f  %.4f   outline off by %.2f mm, at most %.2f' % (v, *np.degrees(q[:3]), *q[3:], *(lambda d: (d.mean(), d.max()))(np.array([abs(nn @ (cam(q, X[k][i][None])[0] - a)) * q[5] for vv, k, i, a, nn, w in con if vv == v]))) for v, q in pose.items()))
    for i, m in enumerate(names): print('  %-10s moved %5.1f %5.1f %5.1f   left over (across, up):' % (m, *moved(Rl, g)[i]), '  '.join('%s%s %.1f %.1f' % (v, '' if sd > 0 else ' right', *(lambda d: (d[0], -d[1]))((cam(pose[v], (XL[i] * [sd, 1, 1])[None])[0] - a) * pose[v][5])) for v, j, sd, a, w in O if j == i))
    a = np.c_[np.linalg.solve(Lx.T, g[:, 0]), np.linalg.solve(Ly.T, g[:, 1:])]; np.savez_compressed(f'{HERE}/cast/{slug}-fit.npz', C=C.astype('f4'), a=a, mid=mid, deep=dp, **({'broad': np.array(c.BROAD, float)} if hasattr(c, 'BROAD') else {}), **{'pose_' + v: q for v, q in pose.items()})


def gate(X):
    """where the neck may move: from under the jaw and the hair line behind down to the collar and out to the shoulders, nothing beyond"""
    v, z, u = X[:, 1], X[:, 2], np.abs(X[:, 0]); j, k = np.interp(z, [-150, -100, -66, -48, 25, 60], [-22, -22, -30, -80, -119, -121]), np.interp(z, [-66, -48], [62, 24]); return S(j + 1, j - k, v) * S(-250, -196, v) * S(228, 140, u)


def turn(yaw, pit, rol): cy, sy, cp, sp, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(pit), np.sin(pit), np.cos(rol), np.sin(rol); return np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])


PIVOT = np.array([0, -105., -85.])
def posed(X, q):
    """the head as it is held in a photo, and under it the chest, which stays upright: whoever lifts the chin bends the neck. q: yaw, pitch, roll of the head (and, if there are seven, the yaw of the chest). Returns the places, and how each turns"""
    R, C = turn(*q[:3]), turn(q[6] if len(q) > 6 else q[0], 0, 0); s = S(-66, -190, X[:, 1])[:, None]; return (1 - s) * (X @ R.T) + s * ((X - PIVOT) @ C.T + R @ PIVOT), (1 - s)[..., None] * R + s[..., None] * C


NAMP = [(9., 55.), (5., 22.)]
def nkern(A, B): d2 = ((A[:, None] - B[None]) ** 2).sum(-1); return sum(a * a * np.exp(-d2 / (2 * l * l)) for a, l in NAMP)


def neck(P, slug):
    """P: the finished body in metres; its neck, nape and the slope of its shoulders brought onto the photos. Called by build() in the cast file; solved by  photofit.py neck <body.npz> <slug>"""
    w = load(slug)
    if w is None or 'nC' not in w or os.environ.get('NONECK'): return P
    X = P * 1000 - w['mid']; k = np.flatnonzero(gate(X) > 0); D = np.zeros_like(X); C, a = w['nC'], w['na']
    for i in range(0, len(k), 4000): j = k[i:i + 4000]; p, q = nkern(X[j], C), nkern(X[j], C * M_); D[j] = np.c_[(p - q) @ a[:, 0], (p + q) @ a[:, 1:]] * gate(X[j])[:, None]
    print('neck onto the photos: moved by at most %.1f mm' % np.linalg.norm(D, axis=1).max()); return P + D / 1000


def solve_neck(body, slug):
    sys.path.insert(0, HERE); from cast import CAST; c = CAST[slug]; c.CHEST = eval(os.environ['CHEST']) if 'CHEST' in os.environ else getattr(c, 'CHEST', {}); z = np.load(body, allow_pickle=True); P = (z['P_raw'] if 'P_raw' in z else z['P']) * 1000; w = dict(load(slug)); X = P - w['mid']; I = z['I'][(z['part'][z['I']] <= 1).all(1)]; k = (gate(X) > .02)[I].all(1); T = X[I[k]]; n = 5          # the skin of the neck, finely sampled
    b = np.array([(i, j, n - i - j) for i in range(n + 1) for j in range(n + 1 - i)]) / n; Q = np.einsum('kb,tbi->tki', b, T).reshape(-1, 3); Q = Q[np.unique(np.round(Q / 1.2), axis=0, return_index=True)[1]]; G = gate(Q); H = Q[Q[:, 0] >= -.5]; C = [H[0]]; D = np.linalg.norm(H - C[0], axis=1)
    for _ in range(150): i = np.argmax(D); C.append(H[i]); D = np.minimum(D, np.linalg.norm(H - H[i], axis=1))
    C = np.array(C); m = len(C); p, q = nkern(C, C), nkern(C, C * M_); Lx, Ly = (np.linalg.cholesky(v + np.eye(m) * .05) for v in (p - q, p + q)); p, q = nkern(Q, C), nkern(Q, C * M_); Rx, Ry = (np.linalg.solve(L, v.T).T * G[:, None] for L, v in ((Lx, p - q), (Ly, p + q))); g = np.zeros((m, 3)); mv = lambda: np.c_[Rx @ g[:, 0], Ry @ g[:, 1:]]

    pose = {v: np.r_[w['pose_' + v], np.radians(c.CHEST[v]) if v in getattr(c, 'CHEST', {}) else w['pose_' + v][0]] for v in c.NECK}
    # the collar bones, the pit of the throat and the hollows over them keep their places (held, not nailed): no outline shows them, and without this the chin's shift drew them down and heaped the skin into rings round the neck
    fix = np.flatnonzero((Q[:, 1] > -240) & (Q[:, 1] < -174) & (Q[:, 2] > -84) & (G > .05)); fix = fix[:: max(1, len(fix) // 90)]; hold = float(os.environ.get('HOLD', .5)); obs = []
    for v, lines in c.NECK.items():
        for L, away in lines:
            L = np.array(L, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; s_ = np.arange(0, t[-1], 6.); A = np.c_[np.interp(s_, t, L[:, 0]), np.interp(s_, t, L[:, 1])]; d = np.gradient(A, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; nn = np.c_[-d[:, 1], d[:, 0]]; nn *= np.sign((nn * away).sum(1))[:, None]; obs += [(v, a, e, o) for a, e, o in zip(A, d, nn)]
    for it in range(12):
        Y = Q + mv(); uv = {}
        for v in c.NECK: q_ = pose[v]; y, R = posed(Y, q_); k = D_ / (D_ - y[:, 2]) / q_[5]; uv[v] = np.c_[q_[3] + y[:, 0] * k, q_[4] - y[:, 1] * k], R, D_ / (D_ - y[:, 2]), y
        A, B, left = [], [], []
        for v, a, e, o in obs:
            q_, (p, R, k, y) = pose[v], uv[v]; r = p - a; near = np.flatnonzero((np.abs(r @ e) < 4) & (np.abs(r @ o) < 45)); 
            if not len(near): continue
            i = near[np.argmax(r[near] @ o)]; f = -(r[i] @ o) * q_[5]
            if G[i] < .45: continue          # out there the shoulder belongs to the body
            J = np.array([[k[i], 0, y[i, 0] * k[i] / (D_ - y[i, 2])], [0, -k[i], -y[i, 1] * k[i] / (D_ - y[i, 2])]]) @ R[i]; J = o @ J; h = 1 / 1.2 / (1 + (f / 14) ** 2) ** .5; A.append(np.r_[J[0] * Rx[i], J[1] * Ry[i], J[2] * Ry[i]] * h); B.append(f * h); left.append((v, *a, f))
        now = mv()
        for i in fix:
            for ax_, r_ in enumerate((Rx[i], Ry[i], Ry[i])): J = np.zeros(3 * m); J[ax_ * m:(ax_ + 1) * m] = r_ * hold; A.append(J); B.append(-now[i, ax_] * hold)
        A, B = np.array(A), np.array(B); g += .8 * (np.linalg.solve(A.T @ A + np.eye(3 * m), A.T @ (B + A @ g.T.ravel())).reshape(3, m).T - g)
        if it in (0, 11): print('neck: the outline is off by', {v: '%.1f mm, at most %.1f' % (np.abs([l[3] for l in left if l[0] == v]).mean(), np.abs([l[3] for l in left if l[0] == v]).max()) for v in c.NECK})
    print('moved by at most %.1f mm, on the whole %.1f' % (np.linalg.norm(mv(), axis=1).max(), np.sqrt((mv() ** 2).sum(1).mean())))
    if os.environ.get('TRY'): return
    w.update(**{'chest_' + v: q[6] for v, q in pose.items()}, nC=C, na=np.c_[np.linalg.solve(Lx.T, g[:, 0]), np.linalg.solve(Ly.T, g[:, 1:])]); np.savez_compressed(f'{HERE}/cast/{slug}-fit.npz', **w)


# ---- the body: the same for outlines of the whole man, each photo with its own stance (solved by bodyfit.py)
BAMP = [(9., 60.), (5., 26.)]
def bkern(A, B): d2 = ((A[:, None] - B[None]) ** 2).sum(-1); return sum(a * a * np.exp(-d2 / (2 * l * l)) for a, l in BAMP)
ARMS = [3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)]


def bodygate(X, arm):
    """X in metres, soles at 0. The neck has its own shift, wrists and feet stay as they are"""
    y, u = X[:, 1], np.abs(X[:, 0]); return S(.10, .16, y) * np.where(arm > .5, S(.930, .965, y), 1) * (1 - S(1.40, 1.45, y) * S(.150, .110, u))


def body(P, W, slug):
    """P: the finished body in metres, W its bone weights; called by build() after neck()"""
    w = load(slug)
    if w is None or 'bC' not in w or os.environ.get('NOBODY'): return P
    arm = W[:, ARMS].sum(1); X = np.c_[P * 1000, 150 * arm.clip(0, 1)]; G = bodygate(P, arm); k = np.flatnonzero((G > 0) & (P[:, 1] < 1.52)); D = np.zeros_like(P); C, a, m = w['bC'], w['ba'], np.array([-1, 1, 1, 1.])
    for i in range(0, len(k), 3000): j = k[i:i + 3000]; p, q = bkern(X[j], C), bkern(X[j], C * m); D[j] = np.c_[(p - q) @ a[:, 0], (p + q) @ a[:, 1:]] * G[j][:, None]
    print('body onto the photos: moved by at most %.1f mm' % np.linalg.norm(D, axis=1).max()); return P + D / 1000


if __name__ == '__main__': solve_neck(*sys.argv[2:4]) if sys.argv[1] == 'neck' else solve(*sys.argv[1:3])
