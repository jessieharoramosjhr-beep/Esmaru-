"""The person inside the clothes: their skin, their joints, any pose, and a tailor's measures in centimetres.

Everything in tools/wear uses the axes of the people's own files (work2/<slug>.npz): faces +z, their left hand is on +x, y up, metres. pack.py turns it to
the game's axes (x and z the other way) at the very end. `slug` is a person of tools/people; WEAR_BODIES is the folder with their .npz files."""
import numpy as np, os, json
from scipy.spatial import ConvexHull
from scipy.spatial.transform import Rotation

BODIES = os.environ.get('WEAR_BODIES', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../people/work'))
G = np.array([-1., 1., -1.])
PAR = [-1, 12, 14, 16, 3, 17, 5, 0, 7, 0, 9, 0, 11, 1, 13, 2, 1, 1, 4, 18, 6, 20, 8, 22, 10, 24]     # the game's own rig (RIG97), the 26 joints the clothes use
ORDER = [0, 11, 12, 1, 13, 14, 2, 15, 16, 3, 4, 18, 19, 17, 5, 6, 20, 21, 7, 8, 22, 23, 9, 10, 24, 25]
HALF = ((3, 4), (5, 6), (0, 7), (0, 9), (7, 8), (9, 10)); SEWN = 26 + len(HALF); NJ = SEWN + 20      # joints 26 to 31 (055zzz7k): elbow, hip and knee, left and right, each turned half way from the one bone to the other, as in his skin (055zzz7q). Only a body
#                                                                                      whose file has weights for them (WH, tools/people/anatomy.py) uses them; its clothes then bend just as its skin does, and nothing comes through at a bent hip or knee
# joints 32 to 51: the ten of each shoulder, left and right in turn (tools/people/shoulder). They lift collar bone, blade and armpit with the arm; shirt and coat hang on them as the skin under them does, and rise with it. A body without them (no x_girdle in its file) has its chest there
ARM, LEG = {'L': (3, 4, 18, 19), 'R': (5, 6, 20, 21)}, {'L': (7, 8, 22, 23), 'R': (9, 10, 24, 25)}
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def rot(v):
    """turning by the vector v, degrees"""
    v = np.radians(np.asarray(v, float)); a = np.linalg.norm(v)
    if a < 1e-9: return np.eye(3)
    k = v / a; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def limbs(armL=0, armR=0, fwdL=0, fwdR=0, elL=0, elR=0, legL=0, legR=0, hipL=0, hipR=0, knL=0, knR=0, bend=0, side=0, turn=0, head=0, lean=0, ankL=0, ankR=0, clav=0, twL=0, twR=0):
    """a pose in words, degrees: arm = lifted sideways, fwd = lifted forward, el = elbow bent, leg = thigh out sideways, hip = thigh forward, kn = knee bent,
    bend = back bent forward, side, turn = back sideways / round, lean = the whole body forward, clav = shoulders lifted. Joint number -> turning."""
    p = {0: (lean, 0, 0), 11: (bend * .3, turn * .3, side * .3), 12: (bend * .35, turn * .35, side * .35), 1: (bend * .35, turn * .35, side * .35), 13: (head * .4, 0, 0), 14: (head * .3, 0, 0), 2: (head * .3, 0, 0)}
    for s, a, f, e, l, h, k, an, t, up, fo, sh, foot, cl in ((1, armL, fwdL, elL, legL, hipL, knL, ankL, twL, 3, 4, 7, 22, 16), (-1, armR, fwdR, elR, legR, hipR, knR, ankR, twR, 5, 6, 9, 24, 17)):
        lift = max(0., max(a, f) - 60) * .28 + clav; p[cl] = (0, 0, s * lift); p[up] = ('M', rot((0, 0, s * (a - (lift if a > f else 0)))) @ rot((-(f - (lift if f >= a else 0)), 0, 0)) @ rot((0, s * t, 0)))
        p[fo] = (-e, 0, 0); p[sh] = ('M', rot((-h, 0, 0)) @ rot((0, 0, s * l))); p[sh + 1] = (k, 0, 0); p[foot] = (an, 0, 0)
    return p


REST = {}
IDLE = limbs(armL=20, armR=20, elL=12, elR=12, legL=2.5, legR=2.5)                 # how the game's people stand: the clothes are finished in this pose
SEW = limbs(armL=52, armR=52, legL=7, legR=7)                                      # arms out, legs apart: how they are put on
POSES = {'stand': IDLE, 'arms up': limbs(armL=125, armR=125, elL=15, elR=15, legL=2, legR=2), 'reach': limbs(fwdL=85, fwdR=70, armL=8, armR=8, elL=12, elR=30, bend=8, legL=3, legR=3),
         'sit': limbs(hipL=84, hipR=84, knL=84, knR=84, legL=7, legR=7, armL=10, armR=10, fwdL=22, fwdR=22, elL=48, elR=48, bend=8), 'crouch': limbs(hipL=88, hipR=62, knL=105, knR=100, legL=8, legR=8, bend=26, lean=12, fwdL=35, fwdR=20, elL=55, elR=60, armL=12, armR=12, ankL=-22, ankR=10),
         'run left': limbs(hipL=52, hipR=-22, knL=62, knR=42, fwdL=-32, fwdR=38, elL=82, elR=85, armL=10, armR=10, bend=8, turn=10, lean=6), 'run right': limbs(hipR=52, hipL=-22, knR=62, knL=42, fwdR=-32, fwdL=38, elL=85, elR=82, armL=10, armR=10, bend=8, turn=-10, lean=6),
         'climb': limbs(fwdL=140, armL=22, elL=25, fwdR=78, armR=14, elR=70, hipL=72, knL=86, hipR=8, knR=16, legL=14, legR=8, bend=4), 'bend': limbs(bend=62, lean=22, hipL=20, hipR=20, knL=14, knR=14, fwdL=72, fwdR=72, elL=10, elR=10, armL=8, armR=8),
         'kneel': limbs(hipL=8, hipR=78, knL=100, knR=92, legL=5, legR=6, bend=12, armL=12, armR=12, fwdR=30, elR=50, fwdL=20, elL=40, ankL=30), 'lie': limbs(armL=28, armR=16, elL=20, elR=30, legL=8, legR=5, knL=10, hipL=8),
         'carry': limbs(fwdL=42, fwdR=42, armL=14, armR=14, elL=82, elR=82, twL=-12, twR=-12, bend=-3, legL=3, legR=3)}


def mix(a, b, t):
    """between two poses (0..1), joint by joint"""
    M = lambda q: q[1] if isinstance(q[0], str) else rot(q); out = {}
    for k in set(a) | set(b):
        A, B = M(a.get(k, (0, 0, 0))), M(b.get(k, (0, 0, 0))); R = A.T @ B; an = np.arccos(np.clip((np.trace(R) - 1) / 2, -1, 1))
        if an < 1e-7: out[k] = ('M', A); continue
        ax = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]) / (2 * np.sin(an)); out[k] = ('M', A @ rot(np.degrees(an) * t * ax))
    return out


class Body:
    def __init__(s, slug):
        z = np.load(f'{BODIES}/{slug}.npz', allow_pickle=True); s.slug, s.P, s.N, s.I, s.part = slug, z['P'].astype(float), z['N'].astype(float), z['I'].astype(np.int32), z['part'].astype(int); W = z['W'].astype(float).copy()
        W[:, 19] += W[:, 26:41].sum(1); W[:, 21] += W[:, 41:56].sum(1); s.W = np.pad(W[:, :26], ((0, 0), (0, len(HALF)))); s.W /= s.W.sum(1, keepdims=True); s.halves = 'WH' in z.files
        if s.halves: H = z['WH'].astype(float); H /= H.sum(1, keepdims=True); own = np.c_[H[:, :26], H[:, 30:30 + len(HALF)]]; s.W = own + s.W * (1 - own.sum(1, keepdims=True)); full = np.c_[own, np.zeros((len(H), 20))]      # s.W: what the shoulders' own joints have, given to the plain bones: tells an arm from a trunk
        s.girdle = json.loads(str(z['x_girdle'])) if s.halves and 'x_girdle' in z.files else None
        if s.girdle: full[:, SEWN:] = H[:, np.array(s.girdle['slot']).T.ravel()]
        s.O = z['O'][:26] * G; s.O = np.concatenate([s.O, s.O[[b for _, b in HALF]], np.repeat(s.O[1:2], 20, 0)])
        s.help = None
        if s.halves and not s.girdle:
            # a body fresh from anatomy.py, whose shoulders nobody has worked out: its skin hangs on two plain helpers a side, blade and shoulder, that rise and roll with the arm. They take the first four of the twenty places
            import sys; sys.path.insert(1, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'people')); import anatomy
            s.help = anatomy.helpers(s.O[:26])[:4]; full[:, SEWN:SEWN + 4] = H[:, 26:30]; s.O[SEWN:SEWN + 4] = [h[3] for h in s.help]
        s.skin = np.isin(s.part[s.I[:, 0]], (0, 1)); used = np.unique(s.I[s.skin]); s.of = used; m = np.full(len(s.P), -1); m[used] = np.arange(len(used)); s.T = m[s.I[s.skin]].astype(np.int32); s.p, s.w0, s.n = s.P[used], s.W[used], s.N[used]; s.W = full if s.girdle or s.help else np.pad(s.W, ((0, 0), (0, 20))); s.W /= s.W.sum(1, keepdims=True); s.w = s.W[used]; s.w26 = s.w0[:, :26].copy()   # the skin alone; w26: with every half joint shared between its two bones, for telling an arm from a trunk
        for k, (a, b) in enumerate(HALF): s.w26[:, a] += s.w0[:, 26 + k] * .5; s.w26[:, b] += s.w0[:, 26 + k] * .5
        s.measure()

    def mats(s, pose):
        """joint number -> (3 x 4) from the rest pose to this one"""
        R, T = np.zeros((26, 3, 3)), np.zeros((26, 3))
        for j in ORDER:
            q = pose.get(j, (0, 0, 0)); L = q[1] if isinstance(q[0], str) else rot(q); p = PAR[j]
            if p < 0: R[j], T[j] = L, s.O[j]
            else: R[j] = R[p] @ L; T[j] = T[p] + R[p] @ (s.O[j] - s.O[p])
        M = np.concatenate([R, (T - np.einsum('jab,jb->ja', R, s.O[:26]))[:, :, None]], 2)
        for a, b in HALF: r = Rotation.from_matrix(R[a] @ Rotation.from_rotvec(Rotation.from_matrix(R[a].T @ R[b]).as_rotvec() * .5).as_matrix()).as_matrix(); M = np.concatenate([M, np.c_[r, T[b] - r @ s.O[b]][None]])
        return np.concatenate([M, s.shoulders(R, T)])

    def shoulders(s, R, T):
        """where the twenty joints of the shoulders go, as BODYJOINT16 (055zzz7q) reckons it in the game: the arm's turn against the chest is compared with some fifty worked out beforehand (`at`), and the nearest of them, blended, say"""
        out = np.repeat(np.c_[R[1], T[1] - R[1] @ s.O[1]][None], 20, 0); g = s.girdle
        for i, (p, c, f, at, up) in enumerate(s.help or []):          # write() in 055zzz7q, the four in front
            r = Rotation.from_matrix(R[p].T @ R[c]).as_rotvec(); ease = lambda x: S(.5, 2.4, x); u = up[3] * ease(abs(r[0])); A = R[p] @ Rotation.from_rotvec([0, 0, u]).as_matrix() @ Rotation.from_rotvec(r * f).as_matrix()
            out[i] = np.c_[A, (1 - f) * (T[p] + R[p] @ (at - s.O[p])) + f * (T[c] + R[c] @ (at - s.O[c])) + R[p] @ np.array(up[:3]) * ease(np.linalg.norm(r)) - A @ at]
        if not g: return out
        F = np.diag(G); at = np.reshape(g['at'], (-1, 3, 3)); tab = np.reshape(g['free'], (len(g['f']), 1 + len(at), 12)) * g['unit']
        for q, a in enumerate((3, 5)):                              # the table is his left side in the game's axes; the right one in a mirror
            m = np.diag([1. - 2 * q, 1, 1]) @ F; r = m @ R[1].T @ R[a] @ m; v = m @ (R[1].T @ (T[a] - T[1]) + s.O[1]); o = m @ s.O[a]; ph = np.r_[1, np.sqrt(np.maximum(3 - np.einsum('ab,nab->n', r, at), 0) + g['soft'] ** 2)]
            for j, f in enumerate(g['f']): D = (ph @ tab[j]).reshape(3, 4) + f * np.c_[r, v - r @ o] + (1 - f) * np.eye(3, 4); t = m @ D[:, :3] @ m; out[2 * j + q] = np.c_[R[1] @ t, R[1] @ (m @ D[:, 3] - s.O[1]) + T[1]]
        return out

    def put(s, pose, P=None, W=None):
        M = s.mats(pose); P, W = (s.p, s.w) if P is None else (P, W); A = np.einsum('ij,jab->iab', W, M); return np.einsum('iab,ib->ia', A[:, :, :3], P) + A[:, :, 3]

    def back(s, pose, X, W, N=None):
        """from a pose back to the rest pose, for points with weights W"""
        A = np.einsum('ij,jab->iab', W, s.mats(pose)); Ri = np.linalg.inv(A[:, :, :3]); out = np.einsum('iab,ib->ia', Ri, X - A[:, :, 3])
        if N is None: return out
        n = np.einsum('iba,ib->ia', A[:, :, :3], N); return out, n / np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12)

    def turn(s, pose, N, W):
        A = np.einsum('ij,jab->iab', W, s.mats(pose)); n = np.einsum('iab,ib->ia', np.linalg.inv(A[:, :, :3]).transpose(0, 2, 1), N); return n / np.linalg.norm(n, axis=1, keepdims=True).clip(1e-12)

    # ---- the tape measure
    def slice(s, P, keep, o, n):
        """where a plane cuts the skin: points"""
        T = s.T[keep[s.T].all(1)]; d = (P - o) @ n; a = d[T]; out = []
        for i, j in ((0, 1), (1, 2), (2, 0)):
            c = (a[:, i] > 0) != (a[:, j] > 0); t = (a[c, i] / (a[c, i] - a[c, j]))[:, None]; out.append(P[T[c, i]] * (1 - t) + P[T[c, j]] * t)
        return np.concatenate(out)

    def tape(s, P, keep, o, n):
        """a tape drawn tight round it: length, and its corners as a closed line"""
        q = s.slice(P, keep, np.asarray(o, float), np.asarray(n, float))
        if len(q) < 8: return 0., None
        u = np.cross(n, [0, 0, 1.] if abs(n[2]) < .8 else [1., 0, 0]); u /= np.linalg.norm(u); v = np.cross(n, u); h = ConvexHull(np.stack([q @ u, q @ v], 1)); c = q[h.vertices]; return float(np.linalg.norm(c - np.roll(c, -1, 0), axis=1).sum()), c

    def measure(s):
        w, O = s.w26, s.O; arm = w[:, [3, 4, 5, 6, 18, 19, 20, 21]].sum(1); s.torso = arm < .55; s.armed = {q: w[:, list(ARM[q])].sum(1) > .3 for q in 'LR'}; s.legged = {q: w[:, list(LEG[q])].sum(1) > .3 for q in 'LR'}
        body = s.p[:, 1] < O[2, 1]; Y = lambda y: s.tape(s.p, s.torso & body, (0, y, 0), (0, 1, 0))[0]; up = np.array([0, 1., 0]); m = s.m = {}
        ys = np.arange(O[7, 1] - .12, O[13, 1] + .02, .01); g = np.array([Y(y) for y in ys]); m['H'] = s.p[:, 1].max()
        k = (ys > O[0, 1] + .03) & (ys < O[1, 1] + .16); m['waist_y'] = ys[k][g[k].argmin()]; m['waist'] = g[k].min(); k = (ys > O[7, 1] - .11) & (ys < m['waist_y'] - .05); m['hip_y'] = ys[k][g[k].argmax()]; m['hip'] = g[k].max()
        k = (ys > m['waist_y'] + .08) & (ys < O[3, 1] - .04); front = np.array([s.p[s.torso & (abs(s.p[:, 1] - y) < .008)][:, 2].max() for y in ys]); m['chest_y'] = ys[k][front[k].argmax()]; m['chest'] = g[k].max()
        in_ = s.torso & (abs(s.p[:, 0]) < .012); below = s.p[in_ & (s.p[:, 1] > O[7, 1] - .16) & (s.p[:, 1] < O[7, 1] + .05)]; m['crotch_y'] = below[:, 1].min()
        m['neck_y'] = O[13, 1] + .30 * (O[14, 1] - O[13, 1]); m['nape_y'] = m['neck_y'] + .02; m['neck'] = min(s.tape(s.p, s.torso, O[14] + np.array([0, d, 0]), (0, .97, -.24))[0] or 9 for d in (-.01, 0, .01, .02, .03, .04)); m['knee_y'], m['ankle_y'] = O[8, 1], O[22, 1]
        m['shoulder_y'], m['shoulder'] = O[3, 1], 2 * abs(O[3, 0]); m['armpit_y'] = O[3, 1] - .085
        # over the chest and the back, from the point where neck and shoulder meet down to the waist, the tape held tight
        x = .52 * abs(O[3, 0]); a = s.p[s.torso & (abs(abs(s.p[:, 0]) - x) < .012) & (s.p[:, 1] > m['waist_y']) & (s.p[:, 1] < O[14, 1] + .012)]; h = ConvexHull(a[:, 1:]); c = a[h.vertices][:, 1:]; top = c[:, 0].argmax(); s.top = c[top]; ways = {}
        for step_ in (1, -1):                                                              # down either side of the hull, as far as the waist
            q = [c[top]]; i = top
            while q[-1][0] > c[:, 0].min() + .006: i = (i + step_) % len(c); q.append(c[i])
            if q[-2][0] < c[:, 0].min() + .03 and abs(q[-1][1] - q[-2][1]) > abs(q[-1][0] - q[-2][0]): q.pop()
            q = np.array(q); ways[q[:, 1].mean()] = np.linalg.norm(np.diff(q, axis=0), axis=1).sum()
        m['back_len'], m['front_len'] = (ways[k_] for k_ in sorted(ways))
        for q in 'LR':
            i, j, e = ARM[q][0], ARM[q][1], ARM[q][3]; L = O[e] - O[i]; T = lambda f: s.tape(s.p, s.armed[q] & body, O[i] + L * f, L / np.linalg.norm(L))[0]; m['arm'], m['elbow_at'] = np.linalg.norm(L), np.linalg.norm(O[j] - O[i]); m['bicep'] = T(.34); m['elbow'] = T(m['elbow_at'] / m['arm']); m['forearm'] = T(.66); m['wrist'] = T(.955)
            a, b = LEG[q][0], LEG[q][2]; R = lambda y: s.tape(s.p, s.legged[q], (O[a, 0], y, 0), (0, 1, 0))[0]; m['thigh'] = R(m['crotch_y'] - .03); m['knee'] = R(m['knee_y']); m['calf'] = max(R(m['ankle_y'] + (m['knee_y'] - m['ankle_y']) * f) for f in (.6, .68, .76)); m['ankle'] = R(m['ankle_y'] + .03); m['shank'] = R(m['ankle_y'] + (m['knee_y'] - m['ankle_y']) * .35)
        for nm in ('chest', 'waist'):                                                      # the share of the tape before the side seam (under the shoulder joint)
            c = s.tape(s.p, s.torso & body, (0, m['chest_y'] if nm == 'chest' else m['waist_y'], 0), (0, 1, 0))[1]; c = np.concatenate([c + (np.roll(c, -1, 0) - c) * t for t in np.linspace(0, 1, 60)[:-1]]); f = c[c[:, 2] > O[3, 2]]; f = f[f[:, 0].argsort()]; b_ = c[c[:, 2] <= O[3, 2]]; b_ = b_[b_[:, 0].argsort()]; o_ = lambda q: (lambda a: np.linalg.norm(np.diff(q[a], axis=0), axis=1).sum())(np.argsort(np.arctan2(q[:, 0], (q[:, 2] - O[3, 2])))) ; l1, l2 = o_(f), np.linalg.norm(np.diff(b_[np.argsort(np.arctan2(b_[:, 0], O[3, 2] - b_[:, 2]))], axis=0), axis=1).sum(); m[nm + '_front'] = m[nm] * l1 / (l1 + l2)
        for k, v in m.items(): m[k] = float(v) * 100; setattr(s, k, m[k])


if __name__ == '__main__':
    import sys
    for a in sys.argv[1:]: b = Body(a); print(a, {k: round(v, 1) for k, v in b.m.items()})
