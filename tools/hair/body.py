"""Real hairs on somebody's body: chest, the line down the belly, armpits, forearms, shins, a few on the back. One command:

  python tools/hair/body.py <slug>            writes game/characters/people/<slug>-bodyhair.bin (055zzz7r BODYHAIR16 draws it)
  python tools/hair/body.py <slug> look       also a picture of where they stand (<slug>-bodyhair.png beside this command's folder)

It reads the packed body (game/characters/people/<slug>.json and .bin), so it is run after tools/people/pack.py, and again whenever the body is packed again: a hair is tied to a triangle of the skin by
the numbers of its three points. The file says how many points the skin had; the game leaves the hairs out when that is not so.

Where they grow, how close, how long, how thick and which way they lie comes from hairfield() in tools/people/paint_body.py, the same rule that paints their roots; a person asks for more or less, and for
another colour, with BODYHAIR in their cast file (WHO below; Halen Reed's is an example). Research and gaps: docs/research/BODY-ANATOMY.md, section D.

What a hair is in the file, six bytes: where in its triangle it stands (two), which way it lies (its angle from the triangle's first edge), how long (.15 mm steps), how thick (.25 micrometre steps),
and how much it bends sideways and stands off (four bits each). The game makes everything else out of that and the skin itself: the normal, how round the body is there, the bones that carry it.
Hairs do not stand at random: a follicle keeps its distance from the next. So roots are thrown and kept only where no other stands nearer than about two thirds of the usual gap.

File: 'BH01', length of the header (u32), header (JSON, padded to 4 bytes), then triangles (three u16 point numbers, u8 hairs on it, u8 nothing), region after region, then hairs in the same order.
Lengths in metres; the packed body's axes (x his right, y up, z behind him)."""
import json, os, struct, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); PEOPLE = os.path.join(HERE, '..', 'people'); sys.path[:0] = [PEOPLE, os.path.join(HERE, '..', 'leads')]
OUT = os.path.normpath(os.path.join(HERE, '../../game/characters/people')) + '/'
G = np.array([-1., 1., -1.])
# much: how many, against the field, and where: the same part by part; long, thick: against it; tones: linear light, the shaft of the trunk's hair and of the limbs' (the sun has been at those), and their tips; grey: share of white ones
WHO = dict(much=1., long=1., thick=1., where=dict(chest=1.40, belly=1.75, pit=.75, back=.9, upper=.8, fore=1.15, thigh=.72, shin=.92), tones=[[.0104, .0051, .0030], [.0140, .0070, .0040], [.027, .0135, .0072]], grey=0., seed=1476, most=46000)
# the parts that are drawn or left out one by one, with the joint that carries most of each
PARTS = [('breast', 1), ('back', 1), ('pitL', 3), ('pitR', 5), ('upperL', 3), ('upperR', 5), ('foreL', 4), ('foreR', 6), ('thighL', 7), ('thighR', 9), ('shinL', 8), ('shinR', 10)]


def load(slug, d=OUT):
    J = json.load(open(d + slug + '.json')); b = open(d + slug + '.bin', 'rb').read(); cut = lambda n: b[J['blocks'][n][0]:J['blocks'][n][0] + J['blocks'][n][1]]; v = np.frombuffer(cut('skin'), 'u1').reshape(-1, 48)
    P = v[:, :12].copy().view('<f4').reshape(-1, 3).astype(float); N = v[:, 12:16].copy().view('i1')[:, :3] / 127.; I = np.frombuffer(cut('skinI'), '<u2').reshape(-1, 3).astype(int)[J['head'] // 3:]
    j, w = v[:, 20:24].astype(int), v[:, 24:28] / 255.; J['uv'] = v[:, 16:20].copy().view('<u2') / 65535.; of = np.arange(56); h = J.get('helperOf')
    if h: of[26:26 + len(h)] = h
    W = np.zeros((len(P), 26)); np.add.at(W, (np.repeat(np.arange(len(P)), 4), of[j].ravel().clip(0, 25)), w.ravel()); return J, P, N, W, I


def linen(slug, uv, d=OUT):
    """where his body's picture shows the linen he always wears: cloth has half the colour of skin. No hair is made there"""
    from PIL import Image
    a = np.asarray(Image.open(d + slug + '-body.jpg').convert('RGB')).astype(float); h, w = a.shape[:2]; c = a[(uv[:, 1] * (h - 1)).astype(int).clip(0, h - 1), (uv[:, 0] * (w - 1)).astype(int).clip(0, w - 1)]; return (c.max(1) - c.min(1)) / c.max(1).clip(1) < .37


def part_of(P, W):
    """0 to 11, the numbers of PARTS; P in the packed axes (x negative is his left arm, joints 3 and 4)"""
    left = P[:, 0] < 0; arm, leg = W[:, [3, 4, 5, 6, 18, 19, 20, 21]].sum(1), W[:, [7, 8, 9, 10, 22, 23, 24, 25]].sum(1); low = W[:, [4, 6, 18, 19, 20, 21]].sum(1); shin = W[:, [8, 10, 22, 23, 24, 25]].sum(1); r = np.where(P[:, 2] < .045, 0, 1)
    pit = (np.abs(np.abs(P[:, 0]) - .147) < .034) & (np.abs(P[:, 1] - 1.315) < .055) & (P[:, 2] > .005); a = np.where(low > .5, np.where(left, 6, 7), np.where(left, 4, 5)); g = np.where(shin > .5, np.where(left, 10, 11), np.where(left, 8, 9))
    r = np.where(arm > .5, a, r); r = np.where((leg > .5) & (P[:, 1] < .93), g, r); return np.where(pit, np.where(left, 2, 3), r)


def region(P, W):
    """the names of WHO's `where` for points of the body: chest, belly, pit, back, upper, fore, thigh, shin, as numbers; the chest hands over to the belly between 1.20 and 1.24 m"""
    p = part_of(P, W); return np.select([p == 0, p == 1, p <= 3, p <= 5, p <= 7, p <= 9], [np.where(P[:, 1] > 1.22, 0, 1), 3, 2, 4, 5, 6], 7)


def chest_way(P, N, lie, r):
    """on the chest hairs run in from the breasts toward the middle and meet there in a crest; above the node on the breastbone they turn up, below it down [S: the streams of the chest meet over the
    breastbone, hair above the node points up, below it down]. In the crest itself they cross from both sides [G], or a bare parting shows there"""
    x, y = P[:, 0], P[:, 1]; ax = np.abs(x); mid = np.exp(-(ax / .020) ** 2); up = np.tanh((y - 1.335) / .035); t = np.c_[-np.sign(x) * (1 - .15 * mid) + mid * r.normal(0, 1.1, len(x)), np.where(up > 0, .55, .75) * up - .12 + mid * r.normal(0, .5, len(x)), 0 * x]
    t -= N * (t * N).sum(1, keepdims=True); t /= np.linalg.norm(t, axis=1, keepdims=True); k = ((y - 1.215) / .04).clip(0, 1)[:, None]; o = lie * (1 - k) + t * k; return o / np.linalg.norm(o, axis=1, keepdims=True)


def grow(slug):
    import paint_body as bp; from scipy.spatial import cKDTree
    C_ = __import__('cast').CAST.get(slug); o = {**WHO, **getattr(C_, 'BODYHAIR', getattr(C_, 'HAIR', {}))}; where = np.array([{**WHO['where'], **o['where']}[k] for k in ('chest', 'belly', 'pit', 'back', 'upper', 'fore', 'thigh', 'shin')]); r = np.random.default_rng(o['seed']); J, P, N, W, I = load(slug); O = np.array(J['origins'], float) * G; body = np.unique(I); frame = bp.Frame(P[body] * G, W[body], O)
    A = P[I]; e1, e2 = A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]; c = np.cross(e1, e2); area = np.linalg.norm(c, axis=1) / 2 * 1e4; fl = c / (np.linalg.norm(c, axis=1, keepdims=True) + 1e-15); fl *= np.sign((fl * N[I].mean(1)).sum(1, keepdims=True))
    field = lambda p, n, w: bp.hairfield(p * G, n * G, w, O, frame, 1.)
    cloth = linen(slug, J['uv'])[I].any(1) & (A.mean(1)[:, 1] > .8); dens = np.where(cloth, 0, field(A.mean(1), fl, W[I].mean(1))['dens'] * o['much'] * where[region(A.mean(1), W[I].mean(1))]); want = dens * area * 2.1; k = np.floor(want + r.random(len(want))).astype(int); t = np.repeat(np.arange(len(I)), k); r.shuffle(t); b = r.random((len(t), 2)); b = np.where(b.sum(1, keepdims=True) > 1, 1 - b, b)
    w3 = np.c_[1 - b.sum(1), b]; at = (A[t] * w3[:, :, None]).sum(1); n = (N[I[t]] * w3[:, :, None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True); wt = (W[I[t]] * w3[:, :, None]).sum(1); h = field(at, n, wt); reg = region(at, wt); d0 = h['dens'] * o['much'] * where[reg]
    # a root keeps its distance: thrown one after another, kept where none stands too near
    gap = .60 / np.sqrt(np.maximum(d0, .05)) * .01; tree = cKDTree(at); keep = np.zeros(len(t), bool); gone = d0 < .12
    for i in range(len(t)):
        if gone[i]: continue
        keep[i] = True; gone[tree.query_ball_point(at[i], gap[i])] = True
    q = np.where(keep)[0]; thin = q[r.random(len(q)) < min(1., o['most'] / len(q))]; q = thin; t, b, at, n = t[q], b[q], at[q], n[q]; part = part_of(at, (W[I[t]] * w3[q][:, :, None]).sum(1)); L0, T0, curl, lie, reg = h['len'][q], h['thick'][q], h['curl'][q], h['dir'][q] * G, reg[q]; lie = np.where((reg == 0)[:, None], chest_way(at, n, lie, r), lie)
    T0 = T0 * np.where(reg <= 2, 1.35, 1.24); L0 = np.where(reg == 2, L0 * .82, L0)      # the trunk's hairs are as thick as those of the head, forearms and shins have thinner ones [S: section D]
    m = len(q); trunk = part <= 3
    # no hair is as long as the next: each is somewhere in its growing time, and one in eight is a young one
    old = np.where(r.random(m) < .13, r.uniform(.15, .45, m), r.beta(3.2, 1.7, m) * .85 + .32); long = L0 * old * o['long'] * 1e-3; thick = T0 * (.62 + .45 * old.clip(0, 1)) * r.uniform(.82, 1.16, m) * o['thick']
    side = np.cross(n, lie); sway = r.normal(0, 1, m) * np.where(reg == 0, .50, np.where(trunk, .34, .20)) + .10 * np.sin(at[:, 1] * 210 + at[:, 0] * 160); lie = lie * np.cos(sway)[:, None] + side * np.sin(sway)[:, None]
    # hairs that stand together lean together: a slow drift over a centimetre or two, on top of each one's own
    e = e1[t] - n * (e1[t] * n).sum(1, keepdims=True); e /= np.linalg.norm(e, axis=1, keepdims=True); f = np.cross(n, e); ang = np.arctan2((lie * f).sum(1), (lie * e).sum(1))
    bend = np.clip(r.normal(0, 1, m) * (.35 + 1.25 * curl), -3, 3); lift = np.clip(np.where(trunk, .30 + .22 * r.random(m), .13 + .20 * r.random(m)) + .20 * curl * r.random(m), 0, 1); lift = np.where((part == 2) | (part == 3), lift * .8, lift)
    hair = np.zeros((m, 6), 'u1'); hair[:, 0], hair[:, 1] = np.round(b[:, 0] * 254).clip(0, 254), np.round(b[:, 1] * 254).clip(0, 254); s = hair[:, 0].astype(int) + hair[:, 1]; hair[:, 1] = np.where(s > 254, 254 - hair[:, 0], hair[:, 1])
    hair[:, 2] = np.round(ang / (2 * np.pi) * 256).astype(int) % 256; hair[:, 3] = np.round(long / .00015).clip(4, 255); hair[:, 4] = np.round(thick / 2 / .25).clip(8, 255); hair[:, 5] = (np.round((bend + 3) / 6 * 15).clip(0, 15).astype(int) << 4) | np.round(lift * 15).clip(0, 15).astype(int)
    srt = np.lexsort((r.random(m), t, part)); t, part, hair, at, lie, long = t[srt], part[srt], hair[srt], at[srt], lie[srt], long[srt]
    tris, regs = [], []
    for p, (name, bone) in enumerate(PARTS):
        a = np.where(part == p)[0]; u, c = np.unique(t[a], return_counts=True); u = np.repeat(u, (c + 254) // 255); assert c.max(initial=0) < 255
        for x, y in zip(np.unique(t[a]), c): tris.append((*I[x], y))
        mid = (at[a].min(0) + at[a].max(0)) / 2 if len(a) else np.zeros(3); regs.append(dict(name=name, bone=bone, tris=len(c), hairs=len(a), at=[round(float(v), 4) for v in mid], r=round(float(np.linalg.norm(at[a] - mid, axis=1).max()) if len(a) else 0, 4)))
    head = dict(who=slug, points=len(P), hairs=m, tris=len(tris), parts=regs, tones=o['tones'], grey=o['grey'], hands=[round(o['much'], 2), round(o['long'], 2), round(o['thick'], 2)]); js = json.dumps(head, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    out = b'BH01' + struct.pack('<I', len(js)) + js + b''.join(struct.pack('<HHHBB', int(a), int(b_), int(c_), int(k_), 0) for a, b_, c_, k_ in tris) + hair.tobytes(); open(OUT + slug + '-bodyhair.bin', 'wb').write(out)
    print(slug, m, 'hairs on', len(tris), 'triangles,', len(out) // 1024, 'KB;', ', '.join(f"{g['name']} {g['hairs']}" for g in regs)); print('  length mm 5/50/95 %:', np.round(np.percentile(long * 1e3, [5, 50, 95]), 1), ' thickness um:', np.round(np.percentile(hair[:, 4] * .5, [5, 50, 95]), 0)); return at, lie, long, part, P, I


def look(slug, got, to):
    from PIL import Image, ImageDraw
    at, lie, long, part, P, I = got; W, H, s = 1500, 1000, 560; im = Image.new('RGB', (W, H), (190, 150, 120)); d = ImageDraw.Draw(im)
    for k, (ax, sg) in enumerate((((0, 1), -1), ((0, 1), 1), ((2, 1), -1))):
        dep = at[:, 2] * sg if k < 2 else -at[:, 0]; vis = dep > (-.02 if k < 2 else 0)
        for i in np.where(vis)[0]: u, v = at[i, ax[0]] * (-sg if k < 2 else 1), at[i, 1]; e = at[i] + lie[i] * long[i]; x, y = e[ax[0]] * (-sg if k < 2 else 1), e[1]; cx = 250 + 500 * k; d.line((cx + u * s, H - 40 - v * s, cx + x * s, H - 40 - y * s), fill=(40, 25, 18))
    im.save(to)


if __name__ == '__main__':
    got = grow(sys.argv[1])
    f = OUT + sys.argv[1] + '.json'; J_ = json.load(open(f))          # so the game knows there is a file to ask for (Mateo's own module asks by itself)
    if sys.argv[1] != 'mateo' and not J_.get('bodyhair'): t_ = open(f).read(); i_ = t_.rindex('}'); open(f, 'w').write(t_[:i_] + ',"bodyhair":1' + t_[i_:])
    if 'look' in sys.argv[2:]: look(sys.argv[1], got, sys.argv[-1] if sys.argv[-1].endswith('.png') else sys.argv[1] + '-bodyhair.png')
