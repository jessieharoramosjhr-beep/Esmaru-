"""One of the cast, packed for the game: game/characters/people/<slug>.json, .bin and three pictures. Same file layout as Lisuna's
(tools/leads/export.py says what every byte is), so one shader draws them all (LEADSKIN16, 055zzz7a; PEOPLE16, 055zzz7b).

Lashes and brow hairs are grown on Lisuna's head, where the lids and brows are known by number, and carried over: every hair goes with
the bit of skin it stands in, turned the way that skin is turned on this face.
  MESHOPT=<folder of meshoptimizer> python tools/people/pack.py <lisuna.npz> <template.npz> <folder of persons> <dumps> <grooms> <slug>...
                                                                                                     (numpy, scipy, Pillow, bpy; node)"""
import base64, hashlib, subprocess, tempfile, os, sys
ME = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ME); sys.path.insert(0, os.path.join(ME, '..', 'leads'))
from export import *
from scipy.spatial import cKDTree
OUT_ = os.path.normpath(ME + '/../../game/characters/people') + '/'
# the eyes: outer and inner colour of the iris, and of the white if theirs is not everyone's; lash and brow colour (linear light); sex for the sculpted hands
from cast import CAST
LOOK = {k: p.LOOK for k, p in CAST.items()}      # each person's own: cast/<name>.py


def carried(hairs, lash, t, z):
    """hairs grown on Lisuna's head, on this one"""
    A, B, FA, FB, K = t['hP'], z['P'][:len(t['hP'])], t['hF'].reshape(-1, 6, 3), z['F'][:len(t['hP'])].reshape(-1, 6, 3), z['K']; sk = t['hI'][(t['hpart'][t['hI']] == 0).all(1)]; tree = BVHTree.FromPolygons(A.tolist(), sk.tolist()); out = []
    def at(p):
        h = tree.find_nearest(Vector(p)); q = sk[h[2]]; w = np.linalg.lstsq(np.r_[A[q].T, [[1, 1, 1]]], np.r_[np.array(h[0]), 1], rcond=None)[0].clip(0, 1); return q, w / w.sum()
    def turn(q, w): U, s, V = np.linalg.svd((w[:, None, None] * K[q]).sum(0)); return U @ V * np.clip(s.mean(), .85, 1.2)
    for n, (X, D, wd, tone, op) in enumerate(hairs):
        D = D.reshape(-1, 6, 3)
        if n < lash: q, w = at(X[0]); R = turn(q, w); f = (w[:, None, None] * FA[q]).sum(0); X2 = w @ B[q] + (X - w @ A[q]) @ R.T; D2 = (w[:, None, None] * FB[q]).sum(0) + (D - f) @ R.T
        else:
            X2, D2 = [], []
            for x, d in zip(X, D): q, w = at(x); R = turn(q, w); X2.append(w @ B[q] + R @ (x - w @ A[q])); D2.append((w[:, None, None] * FB[q]).sum(0) + (d - (w[:, None, None] * FA[q]).sum(0)) @ R.T)
            X2, D2 = np.array(X2), np.array(D2)
        out.append((X2, D2, wd, tone, op))
    return out, lash


def shorter(fine, k):
    """a man's lashes: k = (length of the upper ones, of the lower ones, width), as shares of Lisuna's. Everybody else keeps hers"""
    if not k: return fine          # k[3], if given: mm by which the lower ones start below the wet edge of the lid (on a lid that was raised their roots stood in the white of the eye, a row of dots)
    hairs, lash = fine; out = []
    for n, (X, D, wd, tone, op) in enumerate(hairs):
        if n < lash: f = k[0] if X[-1][1] > X[0][1] - .0006 else k[1]; X = X[0] + (X - X[0]) * f; D = D[0] + (D - D[0]) * f; wd = wd * k[2]; X = X + ([0, -k[3] * 1e-3, k[3] * .3e-3] if len(k) > 3 and f == k[1] else 0.)
        out.append((X, D, wd, tone, op))
    return out, lash


def spread_over(P, own):
    """a value for every point of him from one that was worked out before his body got its finer mesh: the first points are the same ones in the same order, the new ones lie between them"""
    n = len(own); r = np.ones(len(P)); r[:n] = own[:len(P)]
    if n < len(P): d, j = cKDTree(P[:n]).query(P[n:], k=3); w = 1 / (d + 1e-4); r[n:] = (own[j] * w).sum(1) / w.sum(1)
    return r


def mouth_dark(z, least=.08):
    """how much of the light outside reaches into the mouth: all of it on the inside of the lips, hardly any at the throat. Without this the tongue, which fills an
    open mouth from the teeth back, was as bright as a cheek from end to end: a flat pink wall with a hard edge of shadow across it (Hesa and Tavi speaking, 26 Dec)"""
    k = np.ones(len(z['P'])); q = np.where(z['part'] == 3)[0]
    if not len(q): return k
    lip = z['P'][q, 2].max(); dark = lambda p, a, b: 1 - (1 - least) * smoothstep(a, b, lip - p[:, 2]); rim = z['P'][:int(z['nh'])][z['part'][:int(z['nh'])] == 0]; far = cKDTree(rim[cKDTree(z['P'][q]).query(rim)[0] < 1e-4]).query(z['P'][q])[0]; k[q] = (1 - (1 - least) * smoothstep(.003, .015, far)) ** 2; z['x_tongue_lit'] = dark(z['x_tongue_P'], .018, .050) * .8; return k


def tuck_mouth(z, room=.0010, most=.008):
    """the bag behind the lips is everybody's, stretched to each face: on a man with hollow cheeks and a wide smile (Diego) a few of its points came out through the skin beside the nose, as two black holes.
    A point beside or above the lips that nothing hides from the front when he smiles or purses his lips goes back through the skin by as much, and its neighbours half as far. Who has none keeps every point"""
    nh = int(z['nh']); I, F, part = z['I'], z['F'], z['part']; T = I[(I < nh).all(1) & (part[I] == 0).all(1)].tolist(); P = z['P'].astype(float); q = np.where(part[:nh] == 3)[0]
    if not len(q): return 0
    L, moved, names = I[(part[I] == 3).all(1)], set(), [str(n) for n in z['names']]; ways = [Vector(d).normalized() for d in ((0, 0, 1), (.66, 0, .75), (-.66, 0, .75))]
    for _ in range(4):
        push = np.zeros((len(P), 3))
        for k, much in ((names.index('smile'), 1.), (names.index('smile'), .75), (names.index('smile'), .45), (names.index('pucker'), 1.)):
            X = P + F[:, k] * much; t = BVHTree.FromPolygons(X.tolist(), T); lip = X[q][np.argmax(X[q, 2])]
            for i in q[(X[q, 2] > lip[2] - .045) & ((abs(X[q, 0]) > .024) | (X[q, 1] > lip[1] + .004))]:
                p = Vector(X[i])
                if sum(t.ray_cast(p + d * .0001, d, .10)[0] is None for d in ways) < 2: continue
                back = [(h, d) for d in ways for h in (t.ray_cast(p, -d, most)[3],) if h is not None]
                if back: h, d = min(back, key=lambda b: b[0]); push[i] = max(push[i], -np.array(d) * (h + room), key=np.linalg.norm)
        hit = np.where(push.any(1))[0]
        if not len(hit): break
        moved |= set(hit.tolist()); near = np.intersect1d(np.setdiff1d(np.unique(L[np.isin(L, hit).any(1)]), hit), q)
        for i in near: j = np.intersect1d(np.unique(L[(L == i).any(1)]), hit); push[i] = push[j].mean(0) / 2
        P += push
    z['P'] = P.astype(z['P'].dtype)
    if moved: print('   inside of the mouth:', len(moved), 'points put back behind the skin')
    return len(moved)


def under_clothes(z, J, deep=.0035, most=.028):
    """skin that clothes cover is drawn in a few millimetres, and further where it would stand out through them: the game's clothes were cut to
    another body. The edge of what is covered stays where it is, so neck, wrists and shins keep their shape; and so does the ring where the body meets the head, even under a
    collar: it went in up to a centimetre there and the neck stood on the shoulders like a pipe (the crew, 26 Dec)"""
    v = np.frombuffer(base64.b64decode(J['v']), '<f4').reshape(-1, 16).astype(float); O = np.array([o[:3] for o in J['O']], float); b0, b2, w2, mat = np.floor(v[:, 9] + .02).astype(int), np.round(v[:, 10]).astype(int), v[:, 11], np.round(v[:, 12]).astype(int) % 32
    sec = (w2 > .5) & (b2 != b0) & (b2 >= 0) & (b2 < len(O)); bone = np.where(sec, b2, b0).clip(0, len(O) - 1); T = ((v[:, :3] + np.where(sec[:, None], v[:, 13:16], 0) + O[bone]) * G).reshape(-1, 3, 3); T = T[np.isin(mat.reshape(-1, 3), (1, 3, 15)).all(1)]
    T = T[np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) > 1e-9]; tree = BVHTree.FromPolygons(T.reshape(-1, 3).tolist(), np.arange(len(T) * 3).reshape(-1, 3).tolist()); P, N, nh = z['P'].astype(float), z['N'], int(z['nh']); over = np.zeros(len(P)); cov = np.zeros(len(P), bool)
    for i in range(nh, len(P)):
        p, n = Vector(P[i]), Vector(N[i]); out = tree.ray_cast(p + n * .0002, n, .060)[3]; inn = tree.ray_cast(p, -n, most)[3]
        if inn is not None and (out is None or inn < out): over[i] = inn + .0025; cov[i] = True      # the cloth runs just inside the skin here
        elif out is not None: over[i] = max(0., deep - out) + deep * .6; cov[i] = True
    body = np.arange(nh, len(P)); open_ = np.r_[body[~cov[body]], np.where(z['part'][:nh] == 0)[0]]; d = cKDTree(P[open_]).query(P[body])[0]; w = np.zeros(len(P)); w[body] = smoothstep(.003, .020, d); f, inv = weld(P); k = np.zeros(len(f)); np.maximum.at(k, inv, over.clip(0, most) * w); m = Smoother(len(f), inv[z['I']]); k = np.maximum(m.run(k[:, None], np.ones(len(f)), 3, .5)[:, 0], k * .8)[inv]
    z['P'] = (P - N * k[:, None]).astype(z['P'].dtype); print('   under clothes', int(cov.sum()), 'points, drawn in by', (k[cov].mean() * 1000).round(1), 'mm, at most', (k.max() * 1000).round(1)); return cov


def lighter(P, I, target, error, lifted=None):
    """lifted: where the points stand with the arms up (x_lift, shoulder/put.py). A list made from the hanging arm alone leaves out what the shoulder is round with when it lifts"""
    d = tempfile.mkdtemp(); P.astype('<f4').tofile(d + '/p'); I.astype('<u4').tofile(d + '/i'); more = []
    if lifted is not None: lifted.astype('<f4').tofile(d + '/l'); more = [d + '/l']
    print('  ', subprocess.run(['node', ME + '/lod.mjs', d + '/p', d + '/i', str(target), str(error), d + '/o', *more], check=True, capture_output=True, text=True).stdout.strip()); return np.fromfile(d + '/o', '<u4').astype(int).reshape(-1, 3)


def hung(V, z, high, low, joint):
    """the body's own weights (WH: 26 bones and the joints between them, in the places 26 to 55; anatomy.py, shoulder/) in place of the plain ones. The first of a point's four is always one of the 26: the game reads what part of him it is from that one. Where that is written down (x_part, limbs() below) a point may hang on four joints of the shoulder and nothing else: with the smallest of them given up for a bone, the skin stood up to 24 mm beside its place"""
    W = z['WH'].astype(float).copy(); y = z['P'][:, 1]; c = lambda v: np.clip(v, 0, 1); wh = np.where(y > joint + .018, .35 * c((joint + .04 - y) / .022), .35 + .3 * c((joint + .018 - y) / .018)); wt = c((high - y) / (high - low)) * (1 - wh)
    for f, t, h in ((4, 18, 19), (6, 20, 21)): w = W[:, f] + W[:, t] + W[:, h]; W[:, h] = w * wh; W[:, t] = w * wt; W[:, f] = w * (1 - wh - wt)
    W = np.maximum(W - np.sort(W, 1)[:, -5:-4], 0); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); r = np.arange(len(o)); part = np.argmax(z['W'], 1)
    k = np.where((o < 26) & (q > 0), q, -1); told = z['x_part'] >= 0 if 'x_part' in z else np.zeros(len(o), bool); no = (k.max(1) < 1) & ~told; o[no, 3] = part[no]; big = np.argmax(q * (np.arange(4) < 3), 1); q[r[no], 3] = 1; q[r[no], big[no]] = 255 - q[no][:, :3].sum(1) + q[r[no], big[no]] - 1; k = np.where((o < 26) & (q > 0), q, -1).argmax(1)
    for a in (o, q): a[r, 0], a[r, k] = a[r, k].copy(), a[r, 0].copy()
    o = np.where(q > 0, o, 0); assert (q.sum(1) == 255).all() and ((o[:, 0] < 26) | told).all(); V['j'][:len(o)] = o; V['w'][:len(o)] = q


def fades(V, z, unit):
    """which way the skin of the shoulder faces when the arm is up (shoulder/face.py): how the shares of a point's four joints change along the skin, an arrow of three signed bytes for each, in the twelve bytes that hold the face's own movements on his head and nothing on his shoulders"""
    FJ, FA = z['x_fade_j'], z['x_fade']; G = np.array([-1., 1, -1]); n = len(FJ); M = np.zeros((n, 12)); lost = 0.
    for i in np.where((FJ >= 0).any(1))[0]:
        o, q = V['j'][i], V['w'][i]
        if not (((FJ[i] > 25) & (FJ[i] < 30)) | (FJ[i] > 35)).any(): continue
        for j, g in sorted(zip(FJ[i], FA[i]), key=lambda x: -abs(x[1]).max()):
            if j < 0 or not g.any(): continue
            k = np.where((o == j) & (q > 0))[0]
            if not len(k):      # a joint that carries nothing here and its neighbour there: it takes an empty place
                k = [m for m in range(1, 4) if q[m] == 0 and not M[i, 3 * m:3 * m + 3].any()]
                if not k: lost = max(lost, abs(g).max()); continue
                o[k[0]] = j
            M[i, 3 * k[0]:3 * k[0] + 3] = np.round(g * G / unit)
    k = M.any(1); assert not V['e'][:n][k].any(), 'a point of the shoulder moves with the face'; V['e'][:n][k] = M[k].clip(-127, 127)
    print('   faces its own way:', int(k.sum()), 'points; an arrow of', round(float(lost), 1), 'had no place')


def limbs(V, part):
    """which limb a point is part of the game reads from the heaviest of its real bones. Where the shoulder's own joints (shoulder/) have changed that, it is written down: for each bone the points that are still its, each as its distance from the one before"""
    n = len(part); o, w = V['j'][:n].astype(int), V['w'][:n].astype(int); q = np.where((o < 26) & (w > 0), w, -1); now = np.where(q.max(1) < 0, -1, o[np.arange(n), q.argmax(1)]); out = {}      # -1: no bone at all has a share in it. The game took such points for a hand
    for b in np.unique(part[(now != part) & (part >= 0)]): i = np.where((now != part) & (part == b))[0]; out[int(b)] = np.diff(i, prepend=0).tolist()
    return out


def cuffs(z, O, pic):
    """the ring each forearm ends in, and the skin's colour round it"""
    P, UV, im = z['P'], z['UV'], np.asarray(Image.open(pic).convert('RGB')) / 255.; W, wr, ring = im.shape[0], [], []; arm = z['W'][:, [4, 6, 18, 19, 20, 21]].sum(1) > .5
    for h in (19, 21):
        o = O[h] * G; q = z['ring']; q = q[np.sign(P[q, 0]) == np.sign(o[0])]; a, b = P[q].min(0), P[q].max(0); wr.append(dict(cx=0, cz=0, rx=round(float(b[0] - a[0]) / 2, 5), rz=round(float(b[2] - a[2]) / 2, 5)))
        s = np.sign(o[0]); q = np.where((P[:, 1] > o[1] + .009) & (P[:, 1] < o[1] + .035) & (np.sign(P[:, 0]) == s) & arm)[0]; dx, dz = (P[q, 0] - o[0]) * s, -(P[q, 2] - o[2]); k = np.floor((np.arctan2(dz, dx) / (2 * np.pi) + 1) % 1 * 12).astype(int); col = im[np.clip(((1 - UV[q, 1]) * W).astype(int), 0, W - 1), np.clip((UV[q, 0] * W).astype(int), 0, W - 1)]
        ring.append([[round(float(v), 3) for v in (np.median(col[k == j], 0) if (k == j).any() else np.median(col, 0))] for j in range(12)])
    return wr, ring


def calm(V, I, low, high):
    """the sides of the neck, between two heights: the cords there were pulled out of a coarse net and bend the light within a millimetre or two, which shows as a wet streak on dry skin.
    Which way the skin faces is evened out with its neighbours; its shape stays"""
    P, N = V['p'].astype(float), V['n'][:, :3].astype(float) / 127; _, one, inv = np.unique(np.round(P * 20000).astype(int), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); Q, T = P[one], inv[I.reshape(-1, 3).astype(int)]; s = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
    w = s(low, low + .02, Q[:, 1]) * s(high, high - .02, Q[:, 1]) * s(.020, .030, abs(Q[:, 0])) * s(.10, .09, abs(Q[:, 0])) * s(-.062, -.045, Q[:, 2]); M = np.zeros_like(Q); np.add.at(M, inv, N); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]; M = unit(M)
    E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]; c = np.maximum(np.bincount(E.ravel(), minlength=len(Q)), 1)[:, None]
    for _ in range(10): a = np.zeros_like(M); np.add.at(a, E[:, 0], M[E[:, 1]]); np.add.at(a, E[:, 1], M[E[:, 0]]); M = unit(M + (a / c - M) * (.6 * w)[:, None])
    k = w[inv] > 0; V['n'][k, :3] = np.round(M[inv][k] * 127).astype(V['n'].dtype); return int(k.sum())


def frown(z, most=.85):
    """a frown of their own in place of the shared field for the inner ends of the brows (F, column 4). That one was made for sorrow: played backwards it only slants the brows, so the game stopped it at a fifth, and nobody with a model of their own could frown
    (Jessie, 29 Dec 2026: "when he's making that expression ... his eyebrows arch a little bit more than what you show in yours"). Measured on Halen's portrait against his calm face: the inner ends go 2.5 mm down and 2.3 mm towards each other, the outer half
    rises 2.3, so that the arch peaks two thirds of the way out. The same field the other way round is sorrow: inner ends up, outer ends down. LOOK's `frown` turns it on, with the folds that belong to it (uFrown16 in 055zzz7a)"""
    n = len(z['F']); F = z['F'].reshape(n, 6, 3); P = z['P'][:n]; e = z['eyes'][:, :3].mean(0); q = (P - e) * 1000; u, v = np.abs(q[:, 0]), q[:, 1]; S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    up = S(-3, 5, v) * S(46, 24, v) * S(-34, -20, q[:, 2]); F[:, 4] = 0; F[:, 4, 0] = np.sign(q[:, 0]) * 2.3 * S(2.5, 9, u) * S(40, 16, u) * up; F[:, 4, 1] = (2.5 * np.exp(-((u - 9) / 14) ** 2) - 2.3 * S(27, 44, u) * S(74, 52, u)) * up; F[:, 4] /= most * 1000; z['F'] = F.reshape(z['F'].shape)


OWN = lambda slug: ([-1. if LOOK[slug].get('frown') else -.2] if LOOK[slug].get('frown') or LOOK[slug].get('smile') else []) + ([LOOK[slug]['smile']] if LOOK[slug].get('smile') else [])      # morph's seventh and eighth numbers (055zzz7a, api.morph)
def person(L, t, folder, dumps, grooms, slug, brow=260):
    z = dict(np.load(f'{folder}/{slug}.npz', allow_pickle=True)); pics = f'{folder}/{slug}/'; nh, O = int(z['nh']), z['O'].astype(float); J = json.load(open(f'{dumps}/{slug}.json')); W = z['W'].copy(); W[:, 19] += W[:, 26:41].sum(1); W[:, 21] += W[:, 41:56].sum(1); z['W'] = W[:, :26]
    if LOOK[slug].get('frown'): frown(z)
    if hasattr(CAST[slug], 'SMILE_AT'): import smile; smile.own(z, CAST[slug].SMILE_AT)
    tuck_mouth(z)
    if 'WH' not in z: under_clothes(z, J)      # a body of its own (anatomy.py) is shown bare: his clothes are fitted to it, not it to them. The old way drew his shins and hips in by up to 2.5 cm
    shade = np.ones(len(z['P'])); f = f'{grooms}/{slug}-shade.npy'; own = np.load(f) if os.path.exists(f) else shade; shade = spread_over(z['P'], own) * mouth_dark(z); z['x_teeth_at'], z['x_tongue_at'] = t['x_teeth_P'], t['x_tongue_P']; cut = float(z['cut']); high = lambda b: (0, O[b][1], 0)
    V, I, head, sc = skin_block(z, None, shade, dict(elbow=high(4), wrist=high(19)), O[19][1] + cut, np.concatenate([t['hP'], z['P'][nh:]])); mid = z['eyes'][:, :3].mean(0) + [0, 0, .04 - t['eyes'][:, 2].mean()]; mid[0] = 0; E, EI = eye_block(z, *((34, 64) if LOOK[slug].get('sharp') else (18, 28)), mid=mid, under=LOOK[slug].get('under', 0.))
    if 'wings' in LOOK[slug]: q = np.abs(V['p'][:nh, 0]) < .030; V['k'][:nh, 1] = np.where(q, V['k'][:nh, 1] * LOOK[slug]['wings'], V['k'][:nh, 1])          # how much light comes through the wings of the nose, as a share of everyone's: full brown skin lets hardly any through, his glowed orange
    if 'WH' in z: hung(V, z, high(4)[1], O[19][1] + cut, high(19)[1])
    if 'calm' in LOOK[slug]: print('   neck evened out,', calm(V, I, *LOOK[slug]['calm']), 'points')
    fine = shorter(carried(*hair_list(L, np.load(pics + 'brows.npz'), brow), t, z), LOOK[slug].get('lash')); H, HI, hs, nl, count = pack_hairs(*fine); wr, ring = cuffs(z, O, pics + 'body.png'); P = V['p'].astype(float); a, b = I[:head // 3], I[head // 3:]; lift = z['x_lift'] if 'x_lift' in z else None; lift = lift if lift is None else np.pad(lift, ((0, len(P) - len(lift)), (0, 0))); la = lighter(P, a, 7600, .0016); throat = np.zeros(len(b), bool) if not LOOK[slug].get('throat') else (np.abs(P[b].mean(1)[:, 1] - (O[13][1] + O[2][1]) / 2 + .015) < .068) & (np.abs(P[b].mean(1)[:, 0]) < .115); worked = bool(throat.any()); lb = lighter(P, b[~throat], 8500 if worked else 4200, .0012 if worked else .0030) if lift is None else lighter(P, b[~throat], 8500 if worked else 5000, .0024 if worked else .0060, lift)
    if throat.any(): lb = np.concatenate([lb, lighter(P, b[throat], 1500, .0008)])          # a worked neck keeps its form from two metres off: made lighter with the rest of him, one long edge ran straight across his throat, and his shoulder had corners (Halen, 29 Dec 2026)
    if 'x_fade' in z: fades(V, z, json.loads(str(z['x_girdle']))['fade'] / 127)
    if 'x_shape' in z: j_ = V['j']; own = ((j_ > 25) & (j_ < 30) | (j_ > 35)).any(1); sh = np.zeros((len(V), 12), 'i1'); sh[:len(z['x_shape'])] = z['x_shape'].reshape(-1, 12); own = np.where(own)[0]; own = own[np.sort(np.unique(np.frombuffer(V['p'][own].astype('<f4').tobytes(), 'V12'), return_index=True)[1])]; print('   shapes of the shoulders:', len(own), 'points,', int((sh.any(1) & ~((j_ > 25) & (j_ < 30) | (j_ > 35)).any(1)).sum()), 'without a joint of theirs')      # only for the points that hang on the shoulders' joints, in their order; points that lie in the same place have the same (055zzz7l)
    lay, js_lay = [], None
    if 'L_fat' in z:      # his other states (anatomy.states), three signed bytes a point and state, for the body's points only
        D = [z['L_' + k][nh:] * G for k in ('fat', 'thin', 'strong')]; sc3 = [max(float(np.abs(d).max()), 1e-6) / 127 for d in D]; lay = [('layers', np.concatenate([np.round(d / c) for d, c in zip(D, sc3)], 1).astype('i1'))]; js_lay = dict({'from': nh}, n=len(D[0]), scale=[round(c, 9) for c in sc3], soft=[[s, c[0], c[1], -c[2], *w, m[0], m[1], -m[2]] for s, k in enumerate(('fat', 'thin')) for c, w, m in __import__('anatomy').FIELD[k]])
    blocks, at, data = {}, 0, b''
    for nm, q in (('skin', V), ('skinI', I.astype('<u2')), ('farI', np.concatenate([la, lb]).astype('<u2')), *((('phoneI', lighter(P, b, 25500, .0012).astype('<u2')),) if len(b) > 26000 else ()), ('eye', E), ('eyeI', EI.astype('<u2')), ('hair', H), ('hairI', HI.astype('<u2')), *lay, *((('shape', sh[own]),) if 'x_shape' in z else ())): q = q.tobytes(); q += b'\0' * (-len(q) % 4); blocks[nm] = [at, len(q)]; data += q; at += len(q)
    r = lambda v: [round(float(x), 5) for x in v]; look = LOOK[slug]; q = np.argmin(((t['hP'] - [[-.032, 1.499, .056]]) ** 2).sum(1)); q2 = np.argmin(((t['hP'] - [[-.014, 1.441, .070]]) ** 2).sum(1)); K = float(z['skull'][3]) / .982; gr = skin_tone(pics)
    js = dict(version=1, who=slug, origins=[r(o) for o in O[:26]], blocks=blocks, head=head, n=int(I.size), farHead=int(la.size), far=int(la.size + lb.size), eyes=[r(np.r_[e[:3] * G, e[3]]) for e in z['eyes']], eyeIndices=int(EI.size), fine=dict(indices=int(HI.size), lash=nl, hairs=count), morph=[round(s, 6) for s in sc] + OWN(slug), fineMorph=[round(s, 6) for s in hs] + OWN(slug),
              hands=dict(sex=look['sex'], wr=wr, ring=ring, sk=[round(float(v), 3) for v in np.mean(ring, (0, 1))]), dims={k: round(float(v), 4) for k, v in J['D'].items() if isinstance(v, (int, float))}, iris=look['iris'], tones=look['tones'], **{k: look[k] for k in ('white', 'dry', 'wide', 'glint', 'frown', 'smile', 'irisR', 'fill', 'rest', 'clean') if k in look}, eyeM=r([*(z['P'][q] * G), .043 * K]), lipM=r([*(z['P'][q2] * G), .018 * K]), tone=gr)
    if 'WH' in z: import anatomy; hp = anatomy.helpers(O * G); js.update(phone=blocks['phoneI'][1] // 6 * 3 if 'phoneI' in blocks else 0, helpers=[r(h[3] * G) for h in hp], helperOf=[int(h[1]) for h in hp], joints=[[int(h[0]), int(h[1]), h[2], round(-h[4][0], 4), h[4][1], round(-h[4][2], 4), round(-h[4][3], 4)] for h in hp]);
    if 'x_girdle' in z: gd = json.loads(str(z['x_girdle'])); js['helperOf'] += [3, 5] * 10; js['girdle'] = gd; gd['limb'] = limbs(V, z['x_part'])      # the shoulders' own joints and where they go for every way of holding the arm (shoulder/)
    js.update({'layers': js_lay} if js_lay else {})
    os.makedirs(OUT_, exist_ok=True)
    for nm, src, k in (('skin', 'skin.png', 91), ('bend', 'skin-n.png', 92), ('body', 'body.png', 88)): im = Image.open(pics + src).convert('RGB').resize((1024, 1024), Image.LANCZOS); im.save(f'{OUT_}{slug}-{nm}.jpg', quality=k, subsampling=0, optimize=True); print(' ', nm, os.path.getsize(f'{OUT_}{slug}-{nm}.jpg') // 1024, 'KB', end='')
    if look.get('sharp'):      # one of the leads: the face twice as fine for screens that have room for it (Lisuna has the same)
        for nm, src, k in (('skin', 'skin.png', 88), ('bend', 'skin-n.png', 88)): Image.open(pics + src).convert('RGB').save(f'{OUT_}{slug}-{nm}-2k.jpg', quality=k, subsampling=0, optimize=True); print('  sharp', nm, os.path.getsize(f'{OUT_}{slug}-{nm}-2k.jpg') // 1024, 'KB', end='')
        js['sharp'] = 1
    own = []
    if os.path.exists(pics + 'body-n.png'): import paint_body; paint_body.pictures(pics, OUT_ + slug); js['bodypics'] = 1; own = ['bodybend']      # the body's own relief, and its colour twice as fine
    # a returning player keeps pictures by address (sw.js), so a changed picture gets a new one: the page asks for <name>.jpg?v=<pics>
    js['pics'] = hashlib.sha1(b''.join(open(f'{OUT_}{slug}-{nm}.jpg', 'rb').read() for nm in ('skin', 'bend', 'body', *own)) + data).hexdigest()[:8]
    open(f'{OUT_}{slug}.bin', 'wb').write(data); json.dump(js, open(f'{OUT_}{slug}.json', 'w'), separators=(',', ':')); print(slug, 'points', len(V), 'triangles', I.size // 3, 'fine hairs', count, len(data) // 1024, 'KB')
    print()


def skin_tone(pics): im = np.asarray(Image.open(pics + 'body.png').convert('RGB').resize((64, 64))) / 255.; return [round(float(v), 3) for v in np.median(im.reshape(-1, 3), 0)]


if __name__ == '__main__':
    L = dict(np.load(sys.argv[1], allow_pickle=True)); t = dict(np.load(sys.argv[2], allow_pickle=True))
    for s in sys.argv[6:]: person(L, t, *sys.argv[3:6], s)
