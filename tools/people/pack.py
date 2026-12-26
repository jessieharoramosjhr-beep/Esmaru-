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
    if not k: return fine
    hairs, lash = fine; out = []
    for n, (X, D, wd, tone, op) in enumerate(hairs):
        if n < lash: f = k[0] if X[-1][1] > X[0][1] - .0006 else k[1]; X = X[0] + (X - X[0]) * f; D = D[0] + (D - D[0]) * f; wd = wd * k[2]
        out.append((X, D, wd, tone, op))
    return out, lash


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
        for k in (names.index('smile'), names.index('pucker')):
            X = P + F[:, k]; t = BVHTree.FromPolygons(X.tolist(), T); lip = X[q][np.argmax(X[q, 2])]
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


def lighter(P, I, target, error):
    d = tempfile.mkdtemp(); P.astype('<f4').tofile(d + '/p'); I.astype('<u4').tofile(d + '/i'); print('  ', subprocess.run(['node', ME + '/lod.mjs', d + '/p', d + '/i', str(target), str(error), d + '/o'], check=True, capture_output=True, text=True).stdout.strip()); return np.fromfile(d + '/o', '<u4').astype(int).reshape(-1, 3)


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


def person(L, t, folder, dumps, grooms, slug, brow=260):
    z = dict(np.load(f'{folder}/{slug}.npz', allow_pickle=True)); pics = f'{folder}/{slug}/'; nh, O = int(z['nh']), z['O'].astype(float); J = json.load(open(f'{dumps}/{slug}.json')); W = z['W'].copy(); W[:, 19] += W[:, 26:41].sum(1); W[:, 21] += W[:, 41:56].sum(1); z['W'] = W[:, :26]
    tuck_mouth(z); under_clothes(z, J); shade = np.ones(len(z['P'])); f = f'{grooms}/{slug}-shade.npy'; own = np.load(f) if os.path.exists(f) else shade; shade[:len(own)] = own; shade *= mouth_dark(z); z['x_teeth_at'], z['x_tongue_at'] = t['x_teeth_P'], t['x_tongue_P']; cut = float(z['cut']); high = lambda b: (0, O[b][1], 0)
    V, I, head, sc = skin_block(z, None, shade, dict(elbow=high(4), wrist=high(19)), O[19][1] + cut, np.concatenate([t['hP'], z['P'][nh:]])); mid = z['eyes'][:, :3].mean(0) + [0, 0, .04 - t['eyes'][:, 2].mean()]; mid[0] = 0; E, EI = eye_block(z, *((34, 64) if LOOK[slug].get('sharp') else (18, 28)), mid=mid)
    if 'calm' in LOOK[slug]: print('   neck evened out,', calm(V, I, *LOOK[slug]['calm']), 'points')
    fine = shorter(carried(*hair_list(L, np.load(pics + 'brows.npz'), brow), t, z), LOOK[slug].get('lash')); H, HI, hs, nl, count = pack_hairs(*fine); wr, ring = cuffs(z, O, pics + 'body.png'); P = V['p'].astype(float); a, b = I[:head // 3], I[head // 3:]; la, lb = lighter(P, a, 7600, .0016), lighter(P, b, 4200, .0030)
    blocks, at, data = {}, 0, b''
    for nm, q in (('skin', V), ('skinI', I.astype('<u2')), ('farI', np.concatenate([la, lb]).astype('<u2')), ('eye', E), ('eyeI', EI.astype('<u2')), ('hair', H), ('hairI', HI.astype('<u2'))): q = q.tobytes(); q += b'\0' * (-len(q) % 4); blocks[nm] = [at, len(q)]; data += q; at += len(q)
    r = lambda v: [round(float(x), 5) for x in v]; look = LOOK[slug]; q = np.argmin(((t['hP'] - [[-.032, 1.499, .056]]) ** 2).sum(1)); q2 = np.argmin(((t['hP'] - [[-.014, 1.441, .070]]) ** 2).sum(1)); K = float(z['skull'][3]) / .982; gr = skin_tone(pics)
    js = dict(version=1, who=slug, origins=[r(o) for o in O[:26]], blocks=blocks, head=head, n=int(I.size), farHead=int(la.size), far=int(la.size + lb.size), eyes=[r(np.r_[e[:3] * G, e[3]]) for e in z['eyes']], eyeIndices=int(EI.size), fine=dict(indices=int(HI.size), lash=nl, hairs=count), morph=[round(s, 6) for s in sc], fineMorph=[round(s, 6) for s in hs],
              hands=dict(sex=look['sex'], wr=wr, ring=ring, sk=[round(float(v), 3) for v in np.mean(ring, (0, 1))]), dims={k: round(float(v), 4) for k, v in J['D'].items() if isinstance(v, (int, float))}, iris=look['iris'], tones=look['tones'], **({'white': look['white']} if 'white' in look else {}), eyeM=r([*(z['P'][q] * G), .043 * K]), lipM=r([*(z['P'][q2] * G), .018 * K]), tone=gr)
    os.makedirs(OUT_, exist_ok=True)
    for nm, src, k in (('skin', 'skin.png', 91), ('bend', 'skin-n.png', 92), ('body', 'body.png', 88)): im = Image.open(pics + src).convert('RGB').resize((1024, 1024), Image.LANCZOS); im.save(f'{OUT_}{slug}-{nm}.jpg', quality=k, subsampling=0, optimize=True); print(' ', nm, os.path.getsize(f'{OUT_}{slug}-{nm}.jpg') // 1024, 'KB', end='')
    if look.get('sharp'):      # one of the leads: the face twice as fine for screens that have room for it (Lisuna has the same)
        for nm, src, k in (('skin', 'skin.png', 88), ('bend', 'skin-n.png', 88)): Image.open(pics + src).convert('RGB').save(f'{OUT_}{slug}-{nm}-2k.jpg', quality=k, subsampling=0, optimize=True); print('  sharp', nm, os.path.getsize(f'{OUT_}{slug}-{nm}-2k.jpg') // 1024, 'KB', end='')
        js['sharp'] = 1
    # a returning player keeps pictures by address (sw.js), so a changed picture gets a new one: the page asks for <name>.jpg?v=<pics>
    js['pics'] = hashlib.sha1(b''.join(open(f'{OUT_}{slug}-{nm}.jpg', 'rb').read() for nm in ('skin', 'bend', 'body'))).hexdigest()[:8]
    open(f'{OUT_}{slug}.bin', 'wb').write(data); json.dump(js, open(f'{OUT_}{slug}.json', 'w'), separators=(',', ':')); print(slug, 'points', len(V), 'triangles', I.size // 3, 'fine hairs', count, len(data) // 1024, 'KB')
    print()


def skin_tone(pics): im = np.asarray(Image.open(pics + 'body.png').convert('RGB').resize((64, 64))) / 255.; return [round(float(v), 3) for v in np.median(im.reshape(-1, 3), 0)]


if __name__ == '__main__':
    L = dict(np.load(sys.argv[1], allow_pickle=True)); t = dict(np.load(sys.argv[2], allow_pickle=True))
    for s in sys.argv[6:]: person(L, t, *sys.argv[3:6], s)
