"""Mateo's own body, set on his own joints: Jessie's sheet of him (docs/concepts/mateo/body-sheet.png, four views in linen breeches) says 1.70 to 1.73 m, lean,
athletic, young, sturdy, a head that goes 7.8 times into his height.

Why a tool of its own: everybody else stands on the bones the game makes from its shared body, so that body fits them. Mateo stands on the bones of
game/characters/don-alvaro/model.json (every pose, weapon and first-person view of his is made for them), and those lie elsewhere: arms out from the hip,
legs apart, the spine at the back. So the shared body (public domain, game/mh-data.js) is mixed anew for him, each limb is carried to his own joints, and
its widths are drawn to the widths measured on the sheet. Only the shared body is used; nothing of the supplied figure.
Writes the body into his dump (tools/people/dump.cjs), which person.py reads; what is finer than this mesh (muscles, collar bones) is in cast/mateo.py.
  node   tools/people/mateo_body.cjs <work/mhb.json>
  python tools/people/mateo_body.py <work/mhb.json> <work/template-bare.npz> <dumps/mateo.json>        the body, into the dump
  python tools/people/mateo_body.py body <work/mateo-bare.npz> <work/mateo.npz>                        only the second half of make: muscles, bones and the finer mesh (anatomy.py), and form.npy
  python tools/people/mateo_body.py make <work/template-bare.npz> <dumps/mateo.json> <work/mateo.npz>   the whole person, in place of person.py: his chin lies lower than
      his head joint (person.py sets every chin on the joint), so person.py is given a copy of the dump with that joint at the chin, and the true joint goes back in after"""
import base64, json, os, subprocess, sys, tempfile
import numpy as np
b64 = lambda s, t: np.frombuffer(base64.b64decode(s), t); G = np.array([-1., 1., -1.]); S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
MIX = {'macro/caucasian-male-young': .94, 'macro/african-male-young': .06, 'uni/male-young-maxmuscle-averageweight': .78, 'uni/male-young-averagemuscle-minweight': .30, 'torso/torso-vshape-incr': .30, 'torso/torso-muscle-pectoral-incr': .05}
HEAD, DROP = .2107, -.0235        # chin to crown, and how far under his head joint the chin lies (metres)
PX = 1.72 / 1177                  # the sheet: one picture element of ref/body.png in metres; the soles stand at 1205
# measured on the sheet: height, width of the trunk between the arms; of one upper arm and forearm; of one lower leg from the front and from the side
TRUNK = [(1.293, .292), (1.249, .286), (1.205, .270), (1.161, .254), (1.118, .243), (1.074, .243), (1.030, .254), (.985, .280), (.930, .304), (.86, .312)]
ARM = [(1.30, .098), (1.25, .096), (1.205, .088), (1.150, .082), (1.118, .084), (1.074, .087), (1.030, .080), (.985, .064), (.942, .0520), (.915, .0520)]
LEGX = [(.62, .128), (.54, .112), (.46, .113), (.375, .1225), (.33, .118), (.285, .095), (.241, .080), (.197, .067), (.153, .0585), (.11, .064)]
LEGZ = [(.62, .140), (.54, .122), (.46, .122), (.375, .1235), (.33, .119), (.285, .102), (.241, .092), (.197, .083), (.153, .0765), (.11, .085)]


def body(mhb):
    P = b64(mhb['pos'], '<f4').reshape(-1, 3).astype(float); J = {k: np.array(v, float) for k, v in mhb['J'].items()}
    for n, w in MIX.items():
        v = mhb['t'][n]; P[b64(v[0], '<u2').astype(int)] += b64(v[1], '<i2' if v[3] == 16 else 'i1').reshape(-1, 3) * v[2] * w
        for q, d in mhb['JT'].get(n, {}).items(): J[q] += np.array(d) * w
    return P, J


def carry(a, b, A, B):
    """the straight way from the piece of limb a-b to A-B: turned the shortest way, stretched along itself only"""
    u, U = b - a, B - A; l, m = np.linalg.norm(u), np.linalg.norm(U); u, U = u / l, U / m; v = np.cross(u, U); c = u @ U; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); R = np.eye(3) + K + K @ K / (1 + c)
    return lambda P: A + ((P - a) + ((P - a) @ u)[:, None] * u * (m / l - 1)) @ R.T


def widths(P, T, k, y, ax):
    """how wide the points k lie along ax at each height y, cut straight through the triangles"""
    T = T[k[T].all(1)]; E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); a, b = P[E[:, 0]], P[E[:, 1]]; out = []
    for h in y:
        x = (a[:, 1] > h) != (b[:, 1] > h); r = a[x] + (b[x] - a[x]) * ((h - a[x, 1]) / (b[x, 1] - a[x, 1]))[:, None]; out.append((r[:, ax].min(), r[:, ax].max()) if len(r) > 2 else (np.nan, np.nan))
    return np.array(out)


def main(mhb, tpl, dump):
    M = json.load(open(mhb)); t = np.load(tpl, allow_pickle=True); D = json.load(open(dump)); W = t['bW']; T = t['bI0']; P, J = body(M); O = np.array(D['O'][:26], float) * G; k = 1.72 / 17.33; foot = P[:, 1].min(); to = lambda p: np.array([p[..., 0], p[..., 1] - foot, p[..., 2]]).T * k if p.ndim > 1 else np.array([p[0], p[1] - foot, p[2]]) * k; P = to(P); J = {n: to(v) for n, v in J.items()}
    # the trunk: heights read off the sheet (crotch, hip, navel, nipples, shoulder, pit of the throat), and its middle between the spine at the back and the chest
    A = np.array([(-.1, -.1), (.836, .842), (J['hpL'][1], .926), (1.058, 1.088), (1.272, 1.296), (J['shL'][1], 1.372), (1.41, 1.414), (1.507, 1.477), (2, 1.97)]); Z = np.array([(.80, -.012), (.93, -.012), (1.09, -.016), (1.30, -.024), (1.42, -.034), (1.50, -.030)])
    mid = J['hpL'][2] * .5 + J['shL'][2] * .5; y = np.interp(P[:, 1], *A.T); y = y + 0; trunk = np.stack([P[:, 0], y, P[:, 2] - mid + np.interp(y, *Z.T)], 1); V = trunk.copy(); tot = np.zeros(len(P)); acc = np.zeros_like(P)
    for q, sg, (a, e, w, tw, h, kn, an, toe) in (('L', 1, (3, 4, 19, 18, 7, 8, 22, 23)), ('R', -1, (5, 6, 21, 20, 9, 10, 24, 25))):
        f0 = 26 if sg > 0 else 41; sh, el, wr, hp, k_, a_ = (J[n + q] for n in ('sh', 'el', 'wr', 'hp', 'kn', 'an')); down = np.array([0, -.03, 0]); SH = np.array([sg * .182, 1.370, O[a][2] * .75 - .010]); EL = O[e] + [sg * .004, -.013, 0]; WR = O[w].copy(); HP = np.array([sg * .094, .926, -.014]); KN = O[kn] + [0, -.002, .004]; AN = np.array([O[an][0] - sg * .012, .082, O[an][2] + .002]); a0 = np.array([a_[0], .072, a_[2]])
        for bones, go in (((a,), carry(sh, el, SH, EL)), ((e, tw, w, *range(f0, f0 + 15)), carry(el, wr, EL, WR)), ((h,), carry(hp, k_, HP, KN)), ((kn,), carry(k_, a0, KN, AN))): c = W[:, bones].sum(1); acc += c[:, None] * go(P); tot += c
        c = W[:, (an, toe)].sum(1); r = np.radians(9) * sg; F = (P - a0); F = np.stack([F[:, 0] * np.cos(r) + F[:, 2] * np.sin(r), F[:, 1] * .082 / .072, -F[:, 0] * np.sin(r) + F[:, 2] * np.cos(r)], 1); acc += c[:, None] * (F + AN); tot += c       # the feet turn out a little
    V = acc + (1 - tot)[:, None] * trunk; limb = W[:, [3, 4, 18, 19, *range(26, 41)]].sum(1), W[:, [5, 6, 20, 21, *range(41, 56)]].sum(1); arm = limb[0] + limb[1]; leg = W[:, [7, 8, 22, 23, 9, 10, 24, 25]].sum(1)
    # widths from the sheet
    hv = t['hv']; h, w = np.array([q for q in TRUNK]).T; r = widths(V, T, arm < .30, h, 0); f = w / (r[:, 1] - r[:, 0]); print('trunk drawn by', f.round(2)); i = np.argsort(h); g = np.interp(V[:, 1], h[i], f[i]); g = np.where(V[:, 1] > 1.30, 1 + (g - 1) * (1 - S(1.30, 1.40, V[:, 1])), g); V[:, 0] *= 1 + (g - 1) * (1 - S(.2, .6, arm)) * S(.70, .88, V[:, 1])
    def line(ax, y0, A, B, C):
        """the middle of a limb at each height"""
        return np.interp(y0, [C[1], B[1], A[1]], [C[ax], B[ax], A[ax]])
    for s, sg in ((0, 1), (1, -1)):
        q = limb[s]; e, w0, sh = (4, 19, 3) if sg > 0 else (6, 21, 5)
        for _ in range(3):
            h, w = np.array(ARM).T; r = widths(V, T, q > .5, h, 0); f = w / (r[:, 1] - r[:, 0]); c = r.mean(1); rz = widths(V, T, q > .5, h, 2); i = np.argsort(h); a = S(.35, .75, q) * (1 - S(1.30, 1.38, V[:, 1])); V[:, 0] += a * (V[:, 0] - np.interp(V[:, 1], h[i], c[i])) * (np.interp(V[:, 1], h[i], f[i]) - 1); d = w * np.interp(h, [.92, .98, 1.07, 1.13, 1.20, 1.30], [.80, .92, 1.0, 1.02, 1.16, 1.20]); fz = d / (rz[:, 1] - rz[:, 0]); V[:, 2] += a * (V[:, 2] - np.interp(V[:, 1], h[i], rz.mean(1)[i])) * (np.interp(V[:, 1], h[i], fz[i]) - 1)
        print('arm', f.round(2), fz.round(2), 'middle x', c.round(3)); lg = W[:, [7, 8, 22] if sg > 0 else [9, 10, 24]].sum(1)
        for ax, L in ((0, LEGX), (2, LEGZ)): h, w = np.array(L).T; r = widths(V, T, lg > .5, h, ax); f = w / (r[:, 1] - r[:, 0]); i = np.argsort(h); a = S(.4, .8, lg) * (1 - S(.60, .74, V[:, 1])) * S(.075, .125, V[:, 1]); V[:, ax] += a * (V[:, ax] - np.interp(V[:, 1], h[i], r.mean(1)[i])) * (np.interp(V[:, 1], h[i], f[i]) - 1); print('leg', 'xyz'[ax], f.round(2))
    V[:, 1] -= V[:, 1].min(); ring = hv >= 0; print('neck ring: wide', np.ptp(V[ring, 0]).round(4), 'deep', np.ptp(V[ring, 2]).round(4), 'height', V[ring, 1].min().round(3), V[ring, 1].max().round(3), 'middle', V[ring].mean(0).round(4))
    D['B'] = base64.b64encode((V * G).astype('<f4').tobytes()).decode(); D['BF'] = [1., 0., 0.]; el = lambda j: (O[j] + [0, -.013, 0]).tolist(); D['BJ'] = dict(D['BJ'], elL=el(4), elR=el(6), wrL=O[19].tolist(), wrR=O[21].tolist()); D['D']['headH'] = HEAD / .985; D['chinDrop'] = DROP; D['ownBody'] = 1
    json.dump(D, open(dump, 'w'))


def mouth(z):
    """the corners of the mouth drawn smooth (the face's fit leaves a bead of the lining outside the skin there), and a smile that keeps the lips on each other:
    close to the lip line both lips move with the mean of what lies round them"""
    from scipy.sparse import coo_matrix, diags; from scipy.spatial import cKDTree
    n = int(z['nh']); P = z['P']; F = z['F']; CORNER_, LINE_ = P[CORNER].copy(), P[list(LINE)].copy(); I = z['I'][(z['I'] < n).all(1)]; _, one, inv = np.unique(np.round(P[:n] / 2e-5).astype(int), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); m = len(one); T = inv[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (m, m)).tocsr(); A.data[:] = 1; A = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; Q = P[one].copy()
    w = np.maximum(*[np.exp(-(np.linalg.norm((Q - [sg * CORNER_[0], CORNER_[1], CORNER_[2]]) * [1, 1, .8], axis=1) / .0032) ** 2) for sg in (1, -1)]); w[w < .02] = 0
    for i in range(14): Q += (w * .6)[:, None] * (A @ Q - Q)
    P[:n] = Q[inv]; f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros((m, 3)); [np.add.at(N, inv[I[:, k]], f) for k in range(3)]; N = N[inv]; k = np.where(w[inv] > 0)[0]; z['N'][k] = N[k] / np.maximum(np.linalg.norm(N[k], axis=1), 1e-12)[:, None]
    line = np.array([(sg * x, y, zz) for sg in (1, -1) for x, y, zz in LINE_]); lx = np.linspace(-.027, .027, 60); o = np.argsort(line[:, 0]); ln = np.stack([lx, np.interp(lx, line[o, 0], line[o, 1]), np.interp(lx, line[o, 0], line[o, 2])], 1); d = cKDTree(ln).query(Q)[0]; near = np.where(d < .020)[0]; t = cKDTree(Q); ff = F[one, 2]; new = ff.copy()
    for i in near: j = np.array(t.query_ball_point(Q[i], .0085)); g = np.exp(-((Q[j] - Q[i]) ** 2).sum(1) / (2 * .0034 ** 2)); new[i] = (g[:, None] * ff[j]).sum(0) / g.sum()
    b = np.exp(-(np.maximum(d - .0035, 0) / .0065) ** 2)[:, None]; F[:n, 2] = (ff + (new - ff) * b)[inv]


CORNER, LINE = 8293, (494, 12014, 9534, 2618, 8293)      # points of the shared mesh: the left corner of the mouth, and where the lips meet from the middle out to it


def light(z):
    """how open each point is to the sky, measured once more on the finished face: before mouth() a bead of the lining lay over the corners, and they stayed black"""
    import person; from types import SimpleNamespace as O; o = O(P=z['P'], I=z['I'], N=z['N'], W=z['W']); person.Body.light(o); z['ao'], z['cone'] = o.ao, o.cone


def make(tpl, dump, out):
    D = json.load(open(dump)); true = D['O'][2][1]; D['O'][2][1] = true + D['chinDrop']; here = os.path.dirname(os.path.abspath(__file__)); slug = os.path.basename(dump)[:-5]          # mateo, or whoever stands on his bones (cast/halen-reed.py)
    with tempfile.TemporaryDirectory() as w:
        low = f'{w}/{slug}.json'; json.dump(D, open(low, 'w')); subprocess.run([sys.executable, here + '/person.py', tpl, low, out], check=True)
    z = dict(np.load(out, allow_pickle=True)); z['O'][2][1] = true; sys.path.insert(0, here); import sculpt, unlap; from cast import CAST; sculpt.blink(z, CAST[slug].UP, CAST[slug].LO); mouth(z); light(z); z, _ = unlap.unlap(z); np.savez_compressed(out[:-4] + '-bare.npz', **z); body_on(out[:-4] + '-bare.npz', out, slug); finish(out, slug)


def body_on(bare, out, slug='mateo'):
    """the second half, on its own: his person with the head finished and the body still rough in, the finished one out, with <out's folder>/form.npy (what the mesh leaves out, for body.py) beside it"""
    here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); import anatomy; z = dict(np.load(bare, allow_pickle=True)); from cast import CAST; z, st, man, P = anatomy.on(z, own=getattr(CAST[slug], 'MAN', None)); light(z)
    if os.path.exists(here + '/body_uv.py'): from body_uv import relay; z['UV'] = relay(z['P'], z['I'], z['UV'])       # hips and thighs laid true to shape in the picture
    z.update(anatomy.states(z, st, man, P)); np.savez_compressed(out, **z); np.save(os.path.join(os.path.dirname(out) or '.', 'form.npy'), anatomy.relief(z, st, P).astype('f2'))



def short(P, W, O, k):
    """his forearms k times as long as the bones he stands on: wrist and hand come up towards the elbow along the bone, the skin between with them (pack.py tells the game: dims.fa)"""
    if k == 1: return P, O
    P, O = P.copy(), O.copy()
    for e, w, fore, hand in ((4, 19, 18, range(26, 41)), (6, 21, 20, range(41, 56))):
        d = (O[e] - O[w]) * (1 - k); t = lambda y: np.clip((O[e][1] - y) / (O[e][1] - O[w][1]), 0, 1); own = W[:, [e, w, fore, *hand]].sum(1) + W[:, e - 1]; q = own > .5; u = t(P[q, 1]); P[q] += (u * u * (3 - 2 * u) * .25 + u * .75)[:, None] * d; O[fore] = O[fore] + d * t(O[fore][1]); wr = O[w].copy(); O[w] = wr + d
        for h in hand: O[h] = O[h] + d
    return P, O


def finish(out, slug):
    """whoever stands on Mateo's bones and is not Mateo: build() in their cast file changes the finished body (places in metres, weights, joints); the light on every point and the way it faces are measured anew"""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cast import CAST; own = getattr(CAST[slug], 'build', None)
    if not own: return
    z = dict(np.load(out, allow_pickle=True)); P = z['P'] if 'P_raw' not in z else z['P_raw']; Q, O_ = short(own(P, z['W'], z['O'] * G), z['W'], z['O_raw' if 'O_raw' in z else 'O'] * G, 1. if os.environ.get('NOBODY') else getattr(CAST[slug], 'FOREARM', 1.)); I = z['I']; _, one, inv = np.unique(np.round(P / 2e-5).astype(int), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    def normals(X): f = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); N = np.zeros((len(one), 3)); [np.add.at(N, inv[I[:, k]], f) for k in range(3)]; return (N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None])[inv]
    import scipy.sparse as sp      # what he has more than Mateo swells evenly from place to place: the difference is evened out over some 15 mm of skin, the head stays as it is
    t = inv[I]; e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); A = sp.csr_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(one),) * 2); A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; d = (Q - P)[one]; p = P[one]; fix = (z['part'][one] != 0) | (p[:, 1] > 1.53)
    for _ in range(30): d = np.where(fix[:, None], d, .5 * d + .5 * (A @ d))
    q = p.copy(); k = (np.exp(-((p[:, 1] - 1.418) / .016) ** 2) * np.exp(-((np.abs(p[:, 0]) - .085) / .045) ** 2) * (p[:, 2] > -.02)).clip(0, 1)[:, None]      # the little beads the muscles' ends left in the pit over the collar bone
    for _ in range(14): q = q + .6 * k * (A @ q - q); q = q - .52 * k * (A @ q - q)
    Q = (q + d)[inv]
    # which way the skin faces starts from the untouched ones (N_raw): this may run again on the same file, and must not tilt them twice
    z['N_raw'] = z['N_raw' if 'N_raw' in z else 'N'].copy(); N = z['N_raw'] + normals(Q) - normals(P); z['N'] = N / np.linalg.norm(N, axis=1)[:, None]; z['O_raw'] = z['O_raw' if 'O_raw' in z else 'O']; z['O'] = O_ * G; z['P_raw'], z['P'] = P, Q; light(z); np.savez_compressed(out, **z); print('his own build: moved by at most %.1f mm' % (np.linalg.norm(Q - P, axis=1).max() * 1000))


if __name__ == '__main__': {'make': lambda: make(*sys.argv[2:5]), 'finish': lambda: finish(*sys.argv[2:4]), 'body': lambda: body_on(*sys.argv[2:5])}.get(sys.argv[1], lambda: main(*sys.argv[1:4]))()
