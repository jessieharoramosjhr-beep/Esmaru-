"""The brows of every giver as real hairs that can stand on any face: game/characters/parts/gNN-brow.bin.

Why: "different ... eyes, noses", every feature picked by its photo (Jessie, 25 Dec 2026). Brows are hair, so they are drawn as hair, lying on the
skin and lifted off it by up to a millimetre, as on our people (tools/people/pack.py). The painted brow under them (gNN-brow.jpg: R the hairs drawn on
the skin, G the soft shade beneath) is the same brow, hair for hair. Shape and fullness of each giver's: their own file (tools/people/cast, SKIN brow).

  python tools/creator/brows.py <lisuna.npz> <template-bare.npz> <work: twins.py's folder> all | sets | gNN | bN ...      after twins.py and parts.py, then parts.py again
The file: 16 bytes a point: place 3 x i16 (x .00002 m) on that giver's own head as it stands in parts.bin; u16 the head point nearest the root of its hair;
along the hair and which side of the ribbon 4 x i8; half width (x .2 micrometres), place on the hair 0 to 255, tone (128 = the brow's own), see-through 4 x u8.
Then the triangles, u16. How many of each: parts.json, givers[k].brow."""
import sys; sys.dont_write_bytecode = True
from kit import *
from scipy.spatial import cKDTree
# brows that are nobody's, for the rest of the row: our people's differ in fullness and in the bone under them, little in shape. Metres; what each number does:
# tools/leads/lisuna_skin.py, brow_hairs. They stand on nobody's head (the mean of parts.bin)
SETS = [('b1', 'straight and heavy', dict(thick=1.25, arch=-.0034, tilt=.0062, n=900, full=.95, long=1.05)), ('b2', 'high arch', dict(thick=.78, arch=.0046, up=.0010, n=600, full=.9)), ('b3', 'thin line', dict(thick=.42, arch=.0016, n=300, full=.85, long=.8)),
        ('b4', 'close to each other', dict(thick=1.12, inner=-.0078, arch=-.0010, n=980, full=.92)), ('b5', 'short', dict(thick=.95, outer=-.0130, tilt=.0030, n=480, full=.85, long=.85)), ('b6', 'rising outward', dict(thick=.85, tilt=.0105, arch=.0010, n=640, full=.9)),
        ('b7', 'falling outward', dict(thick=.95, tilt=-.0058, arch=-.0012, n=640, full=.85)), ('b8', 'bushy', dict(thick=1.55, long=1.42, up=.0006, n=980, full=.98))]
MOST = 230                                           # hairs a brow: beside the painted ones enough to stand up against the light
PT = np.dtype([('p', '<i2', 3), ('h', '<u2'), ('t', 'i1', 3), ('s', 'i1'), ('k', 'u1', 4)])


def drawn(L, wk, who):
    """each brow drawn on the head everyone's picture is painted on: work/gNN/brows.npz (the hairs), brow.npy (the picture, 1024)"""
    import bare, lisuna_skin as K; W = bare.SIZE; head = L['part'][L['I'][:, 0]] != 1; im, m = raster(L['UV'], L['I'][head], W, W, np.c_[L['P'], L['N'], L['part']]); q = im[m]; n = q[:, 3:6] / (np.linalg.norm(q[:, 3:6], axis=1, keepdims=True) + 1e-9); fr = smoothstep(-.05, .35, n[:, 2]) * (np.round(q[:, 6]) == 0); ref = K.Ref(); x, y = q[:, 0].astype(float), q[:, 1].astype(float)
    for g in who:
        own = dict((i, d) for i, _, d in SETS).get(g) or bare.painter.WHO.get(bare.WHO[g], {}).get('brow'); lk = type('L', (K.Look,), {}); lk.brow = own or dict(thick=.9, n=700); K.rng = np.random.default_rng(bare.SEED); s = [K.brow_hairs(ref, k, lk) for k in (-1, 1)]; os.makedirs(f'{wk}/{g}', exist_ok=True); np.savez_compressed(f'{wk}/{g}/brows.npz', right=np.stack(s[0][2]).astype('f4'), left=np.stack(s[1][2]).astype('f4')); out = []
        for v in ((1 - np.exp(-2.5 * sum(k[0].at(x, y) for k in s))) * fr, sum(k[0].at(x, y, k[0].b).clip(0, 1) for k in s).clip(0, 1) * fr): a = np.zeros((W, W), 'f4'); a[m] = v; out.append(a.reshape(1024, W // 1024, 1024, W // 1024).mean((1, 3)))
        np.save(f'{wk}/{g}/brow.npy', np.stack(out + [out[0] * 0], 2)); print(g, 'brow drawn,', s[0][1], 'hairs a side', flush=True)


def one(L, t, M, s0, wk, g):
    import pack; z = dict(np.load(f'{wk}/{"nobody" if g[0] == "b" else g}.npz', allow_pickle=True)); br = np.load(f'{wk}/{g}/brows.npz'); D = np.load(f'{wk}/frame.npz'); bare = dict(L, eyes=np.zeros((0, 4)))      # no eyes: no lashes, those are everyone's own from the shared body
    hairs, _ = pack.hair_list(bare, br, MOST); hairs, _ = pack.carried(hairs, 0, t, z); f, s, _ = sim((z['P'][:NH] - z['O'][2]) * G, M, s0); tree = cKDTree((D['M'] if g[0] == 'b' else D[g])[s0 > 0]); own = np.where(s0 > 0)[0]; V, I, n = [], [], 0
    for X, _, w, tone, op in hairs:
        q = np.linspace(0, len(X) - 1, 4).round().astype(int); X = f((X[q] - z['O'][2]) * G); d = np.gradient(X, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-12; root = own[tree.query(X[0])[1]]
        for side in (-1, 1): v = np.zeros(4, PT); v['p'] = np.round(X / UNIT); v['h'] = root; v['t'] = np.round(d * 127); v['s'] = side * 127; v['k'] = np.round(np.stack([np.broadcast_to(w, len(hairs[0][0]))[q] * s * 5e6, np.linspace(0, 255, 4), np.full(4, tone * 128), np.broadcast_to(op, len(hairs[0][0]))[q] * 255], 1)).clip(0, 255); V.append(v)
        a = n + np.arange(3); I.append(np.stack([a, a + 4, a + 1, a + 1, a + 4, a + 5], 1)); n += 8
    V, I = np.concatenate(V), np.concatenate(I).ravel().astype('<u2'); far = tree.query(V['p'] * UNIT)[0].max() * 1000; raw = V.tobytes() + I.tobytes(); open(OUT + f'{g}-brow.bin', 'wb').write(raw); print(g, len(hairs), 'hairs', len(raw) // 1024, 'KB, furthest from a point of the skin %.1f mm' % far, flush=True); return dict(n=len(V), ni=len(I))


BOX = None                                           # where the brows lie in the head's picture [u0, v0, u1, v1], v down, the same for everybody: from the first run, all givers together


def painted(wk, box):
    """the painted brows (bare.py left them in the work folder), cut out of the head's picture: parts/gNN-brow.jpg"""
    from PIL import Image
    for f in sorted(glob.glob(f'{wk}/[gb][0-9]*/brow.npy')):
        a = np.load(f); g = f.split('/')[-2]; u0, v0, u1, v1 = [int(round(q * 1024)) for q in box]; out = np.ones(a.shape[:2], bool); out[v0:v1, u0:u1] = 0; lost = a[..., 0][out].max(); o = OUT + f'{g}-brow.jpg'; Image.fromarray((a[v0:v1, u0:u1].clip(0, 1) * 255 + .5).astype('u1')).save(o, quality=88, subsampling=0, optimize=True); print(g, 'painted brow', os.path.getsize(o) // 1024, 'KB, left outside the box at most %.2f' % lost)


if __name__ == '__main__':
    lis, tpl, wk, *who = sys.argv[1:]; L = dict(np.load(lis, allow_pickle=True)); t = dict(np.load(tpl, allow_pickle=True)); D = np.load(f'{wk}/frame.npz'); s0 = (D['part'] == 0) * 1.; f = f'{wk}/brows.json'; J = json.load(open(f)) if os.path.exists(f) else {}
    who = [a for q in who for a in (([a for a, _, _ in GIVERS] if q == 'all' else [a for a, _, _ in SETS] if q == 'sets' else [q]))]; drawn(L, wk, who)
    for g in who: J[g] = one(L, t, D['M'], s0, wk, g); json.dump(J, open(f, 'w'))
    J['box'] = BOX or J.get('box'); q = [np.argwhere(np.load(f)[..., 0] > .03) for f in glob.glob(f'{wk}/[gb][0-9]*/brow.npy')]
    if not J['box'] and q: a, b = np.min([k.min(0) for k in q], 0) - 14, np.max([k.max(0) for k in q], 0) + 15; J['box'] = [round(float(v) / 1024, 6) for v in ((a[1] // 8) * 8, (a[0] // 8) * 8, -(-b[1] // 8) * 8, -(-b[0] // 8) * 8)]
    if J['box']: painted(wk, J['box']); json.dump(J, open(f, 'w')); print('box', J['box'])
